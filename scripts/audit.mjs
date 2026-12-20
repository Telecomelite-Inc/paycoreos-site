const base = process.env.BASE || "http://127.0.0.1:8787";
const banned = /maverick|kurv|nexio|nuvei|disputifier/i;
const failures = [];
function fail(msg) { failures.push(msg); console.error("FAIL", msg); }
function ok(msg) { console.log("OK", msg); }

const pages = ["/", "/call-centers", "/ecommerce", "/retail", "/restaurants", "/switching", "/startups", "/declined", "/dispute-defense", "/services", "/apply", "/about", "/book", "/contact", "/privacy", "/terms", "/application-fee"];
const html = {};
for (const path of pages) {
  const res = await fetch(base + path);
  const text = await res.text();
  html[path] = text;
  if (res.status !== 200) fail(`${path} status ${res.status}`);
  const h1s = text.match(/<h1[\s>]/g) || [];
  if (h1s.length !== 1) fail(`${path} has ${h1s.length} h1 tags`);
  for (const tag of ["<title>", 'name="description"', 'rel="canonical"', 'property="og:title"', 'property="og:description"', 'property="og:url"']) {
    if (!text.includes(tag)) fail(`${path} missing ${tag}`);
  }
  const footer = text.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)?.[0] || "";
  if (!footer) fail(`${path} missing footer`);
  if (!footer.includes('href="/contact"')) fail(`${path} footer missing contact link`);
  if (!footer.includes("PaycoreOS LLC, 3670 Maguire Blvd, Suite 370, Orlando, FL 32803, office@paycoreos.com.")) {
    fail(`${path} missing footer identity`);
  }
  if (/1809 E Broadway|Oviedo|info@paycoreos\.com/.test(text)) fail(`${path} still shows the old address or email`);
  if (/Telecom Elite|a DBA of/i.test(text)) fail(`${path} still names the old company`);
  if (path === "/contact") {
    if (!text.includes("(407) 270-2502") || !text.includes('href="tel:+14072702502"')) fail("contact page missing the phone number");
  } else if (/\(407\) 270-2502|tel:/.test(text)) {
    fail(`${path} shows the phone number outside /contact`);
  }
  if (/>\s*Call us\b|Call PaycoreOS/i.test(text)) fail(`${path} still has a Call us CTA`);
  const header = text.match(/<header class="site-header[\s\S]*?<\/header>/)?.[0] || "";
  if (!header.includes('href="/book"') || !header.includes("Book an appointment")) fail(`${path} header missing Book an appointment`);
  if (banned.test(text)) fail(`${path} names a supplier`);
  if (/stripe|js\.stripe|pk_live|pk_test/i.test(text)) fail(`${path} mentions Stripe`);
  if (/\sstyle="/.test(text)) fail(`${path} has an inline style attribute (blocked by the CSP)`);
  const plain = text.replace(/<[^>]+>/g, "");
  const calcBlocks = text.match(/<section[^>]*data-calc-section[\s\S]*?<\/section>/g) || [];
  for (const block of calcBlocks) {
    if (!block.includes("Estimate only.") || !/not a quote/i.test(block)) fail(`${path} calculator missing the estimate-only disclaimer`);
    if (!block.includes('href="/book"') || !/href="\/apply/.test(block)) fail(`${path} calculator missing apply or book CTA`);
  }
  const outsideCalc = text.replace(/<section[^>]*data-calc-section[\s\S]*?<\/section>/g, "");
  const boardingPages = new Set(["/about", "/call-centers", "/ecommerce", "/retail", "/restaurants", "/switching", "/startups", "/declined"]);
  if (/(^|[^\d.])98%/.test(plain) && !boardingPages.has(path)) fail(`${path} has 98%`);
  if (boardingPages.has(path) && path !== "/about" && !plain.includes("98% boarding success across hundreds of applications since 2013")) {
    fail(`${path} has 98% without the basis`);
  }
  if (path !== "/apply" && path !== "/about" && /\d+(\.\d+)?%/.test(outsideCalc.replace(/<[^>]+>/g, "").replace(/98%/g, ""))) fail(`${path} has a percent outside the calculator`);
}
if (!html["/about"].replace(/<[^>]+>/g, "").includes("98% boarding success across hundreds of applications since 2013")) fail("about missing 98% basis");
for (const path of ["/", "/services", "/ecommerce", "/retail", "/restaurants", "/switching"]) {
  if (!html[path].includes("data-calc-section")) fail(`${path} missing the savings calculator`);
}
for (const path of ["/call-centers", "/startups", "/declined", "/dispute-defense", "/about", "/contact"]) {
  if (html[path].includes("data-calc-section")) fail(`${path} should not show the savings calculator`);
}
const RATE_LINE = "We don't publish fixed rates. Your rate depends on underwriting. The calculator uses an example rate to show potential savings.";
for (const path of ["/services", "/switching"]) {
  if (!html[path].replace(/&#39;|&#x27;|&apos;/g, "'").includes(RATE_LINE)) fail(`${path} missing the fixed-rates line`);
}
if (/publish a processing rate|quote a processing rate/i.test(Object.values(html).join("\n"))) fail("old processing-rate wording is still on a page");
if (!/<h1[^>]*>Payments infrastructure that accepts, settles and defends\.<\/h1>/.test(html["/"])) fail("home h1");
if (!html["/"].includes("<title>PaycoreOS | Payments infrastructure that accepts, settles and defends</title>")) fail("home title");
if (!/Processing, point of sale, and dispute defense for/.test(html["/"])) fail("home subline should name the three services");
for (const path of ["/", "/services", "/ecommerce", "/call-centers"]) {
  if (!html[path].includes("Authorize.Net") || !html[path].includes("NMI")) fail(`${path} missing gateways`);
  if (!/gateway/i.test(html[path])) fail(`${path} missing gateway`);
}
if (/Authorize\.Net processor|NMI processor/i.test(Object.values(html).join("\n"))) fail("gateway called a processor");
const FAQ_BLOCK = /<section[^>]*data-faq[\s\S]*?<\/section>|<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"FAQPage"[\s\S]*?<\/script>/g;
if (/high-risk|offshore|nutra|quantic|0\.38|94%/i.test(Object.values(html).join("\n").replace(FAQ_BLOCK, ""))) fail("old marketing claim is still on a public page (high-risk is allowed only in the FAQ)");
{
  const faqPages = ["/call-centers", "/declined", "/dispute-defense", "/services"];
  for (const path of pages) {
    const has = html[path].includes("data-faq");
    if (faqPages.includes(path) !== has) fail(`${path} ${has ? "should not have" : "is missing"} the high-risk FAQ`);
  }
  for (const path of faqPages) {
    const block = html[path].match(/<section[^>]*data-faq[\s\S]*?<\/section>/)?.[0] || "";
    const questions = [...block.matchAll(/<summary><span>([^<]+)<\/span>/g)].map((m) => m[1].replace(/&#39;/g, "'").replace(/&amp;/g, "&"));
    if (questions.length !== 10) fail(`${path} FAQ should have 10 questions, has ${questions.length}`);
    if ((block.match(/<details class="faq-item"/g) || []).length !== 10) fail(`${path} FAQ items should be details elements`);
    const text = block.replace(/<[^>]+>/g, " ");
    if (/\d+(\.\d+)?\s*%|guarantee|promise(?! of approval| that funds)/i.test(text)) fail(`${path} FAQ has a percent, a guarantee, or a promise`);
    if (/\$\s*\d/.test(text)) fail(`${path} FAQ quotes a dollar amount`);
    const ld = [...html[path].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "FAQPage");
    if (!ld) fail(`${path} missing FAQPage structured data`);
    else if (JSON.stringify(ld.mainEntity.map((q) => q.name)) !== JSON.stringify(questions)) fail(`${path} FAQPage data does not match the visible questions`);
  }
}
{
  const hero = html["/"].match(/<header class="hero-home">[\s\S]*?<div class="hero-base">/)?.[0] || "";
  const trust = hero.match(/<ul class="trust-row[^"]*" data-trust[\s\S]*?<\/ul>/)?.[0] || "";
  const labels = [...trust.matchAll(/<span>([^<]+)<\/span><\/li>/g)].map((m) => m[1]);
  if (JSON.stringify(labels) !== JSON.stringify(["Funding in 24–72 hours", "Dedicated rep, real person"])) fail(`home trust row should be exactly the two approved signals, got ${JSON.stringify(labels)}`);
  if (/\bPCI\b|certified|certification|accredit|badge/i.test(Object.values(html).join("\n").replace(/<[^>]+>/g, " "))) fail("a certification or badge claim is on a public page");
}
for (const path of pages) {
  const has = html[path].includes("data-statement-review");
  const want = ["/", "/services", "/switching"].includes(path);
  if (want !== has) fail(`${path} ${has ? "should not have" : "is missing"} the statement review CTA`);
  if (!has) continue;
  const block = html[path].match(/<section[^>]*data-statement-review[\s\S]*?<\/section>/)?.[0] || "";
  if (!block.includes("Get a free statement review") || !block.includes('href="/book?topic=statement-review"')) fail(`${path} statement review CTA copy or link`);
  if (/type="file"|<form/i.test(block)) fail(`${path} statement review must be a booking link, not an upload`);
}
{
  const res = await fetch(base + "/book?topic=statement-review");
  const book = await res.text();
  if (res.status !== 200 || !/<h1[^>]*>Book a free statement review<\/h1>/.test(book)) fail("/book?topic=statement-review heading");
  if (/<iframe/i.test(book) || /type="file"/.test(book)) fail("/book?topic=statement-review has an iframe or an upload");
  if (!/href="https:\/\/calendar\.app\.google\/[^"]+" target="_blank" rel="noopener noreferrer" data-booking-link/.test(book)) fail("/book?topic=statement-review should link out to the booking page in a new tab");
  if (!book.includes('rel="canonical" href="https://paycoreos.com/book"')) fail("/book?topic=statement-review canonical");
  if (!/data-review-note>When you book, type “Statement review” in the notes so we can prepare\.<\/p>\s*<a class="btn-p btn-lg"[^>]*data-booking-link/.test(book)) fail("/book?topic=statement-review missing the notes line next to the booking button");
  if ((await (await fetch(base + "/book")).text()).includes("data-review-note")) fail("/book shows the statement review notes line without the topic");
}
const ld = html["/"].match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!ld) fail("json-ld script missing");
else {
  const data = JSON.parse(ld[1]);
  if (data["@type"] !== "ProfessionalService") fail("json-ld type");
  if (!data.email || !data.address) fail("json-ld contact");
  if (data.telephone) fail("json-ld shows the phone number");
  if (data.email !== "office@paycoreos.com" || !JSON.stringify(data.address).includes("3670 Maguire Blvd") || data.address.postalCode !== "32803") fail("json-ld address or email");
  if (data.legalName !== "PaycoreOS LLC" || data.parentOrganization) fail("json-ld legal name");
  const names = JSON.stringify(data);
  if (banned.test(names)) fail("json-ld names a supplier");
  if (!names.includes("Authorize.Net gateway") || !names.includes("NMI gateway") || !names.includes("Dispute defense")) fail("json-ld services");
  if (!names.includes("Applications after a bank decline")) fail("json-ld missing bank-decline service");
  if (/aggregateRating|reviewCount|ratingValue/i.test(names)) fail("json-ld has a rating");
}
for (const path of pages) {
  const canon = path === "/" ? "https://paycoreos.com/" : `https://paycoreos.com${path}`;
  if (!html[path].includes(`rel="canonical" href="${canon}"`)) fail(`${path} canonical`);
}
if (!html["/"].includes("application/ld+json")) fail("home missing json-ld");
if (/aggregateRating|reviewCount|ratingValue/i.test(html["/"])) fail("home has a rating");
if (!html["/dispute-defense"].includes("MID") || !html["/dispute-defense"].includes("CAID")) fail("defense page missing MID/CAID");
if (html["/dispute-defense"].includes("Start a processing application")) fail("upsell is on the defense page");
if (!html["/switching"].includes("Already processing? Bring your statement.")) fail("switching h1");
if (!html["/call-centers"].includes("Card-not-present processing for call centers")) fail("call center h1");
if (!/<h1[^>]*>Declined by a big bank\?<\/h1>/.test(html["/declined"])) fail("declined h1");
if (!html["/declined"].includes("PaycoreOS still submits the application. Most underwriting decisions within 24–72 business hours. That is not a promise of approval.")) fail("declined support line");
if (!html["/declined"].includes("declined=1")) fail("declined page does not link into apply");
if (!html["/declined"].includes("$39")) fail("declined page missing fee");
if (/guaranteed approval|guaranteed placement/i.test(html["/declined"])) fail("declined page promises approval");
const landing = ["/call-centers", "/ecommerce", "/retail", "/restaurants", "/switching", "/startups", "/declined", "/dispute-defense"];
for (const path of landing) {
  if (!html[path].includes("<h2>How it works</h2>")) fail(`${path} missing how it works`);
  if (!html[path].includes("Tell us how you take payments") || !html[path].includes("We review the file") || !html[path].includes("We call you")) {
    fail(`${path} missing the three steps`);
  }
  if (!html[path].includes('href="/application-fee"') && !html[path].includes("application-fee?")) fail(`${path} fee sentence missing link`);
  if ((html[path].match(/class="btn-p btn-lg"/g) || []).length !== 2) fail(`${path} should have Apply at the top and again after the story`);
  if (!html[path].includes('class="btn-s btn-lg" href="/book"')) fail(`${path} missing Book an appointment button`);
  if (html[path].includes("fee-box")) fail(`${path} still has the fee policy block`);
  if (/guaranteed approval|guaranteed placement|beat any quote/i.test(html[path])) fail(`${path} overclaims`);
  if (!html[path].includes("Want a read on the file first?")) fail(`${path} missing the call link`);
}
if (html["/dispute-defense"].includes("98%")) fail("defense page has 98%");
if (html["/dispute-defense"].includes("Start a processing application")) fail("upsell is on the defense page");
if (!html["/"].includes('href="/declined"') && !html["/"].includes("href=\"/declined?")) fail("home missing declined path");
if (!html["/"].includes("Merchant processing")) fail("home missing eyebrow");
{
  const biz = html["/"].match(/<div class="biz on-dark reveal" data-biz>[\s\S]*?<p class="home-also/)?.[0] || "";
  if (!biz) fail("home missing the business switcher");
  const slugs = { "call-centers": "/call-centers", ecommerce: "/ecommerce", retail: "/retail", restaurants: "/restaurants", "dispute-defense": "/dispute-defense", declined: "/declined" };
  for (const [slug, href] of Object.entries(slugs)) {
    if (!new RegExp(`<a class="biz-tab[^"]*" id="biz-tab-${slug}" href="${href}"`).test(biz)) fail(`business switcher tab ${slug} is not a link to ${href}`);
    if (!biz.includes(`id="biz-panel-${slug}"`)) fail(`business switcher missing panel ${slug}`);
    if (!new RegExp(`id="biz-panel-${slug}"[\\s\\S]*?<a class="btn-p biz-cta" href="${href}"`).test(biz)) fail(`business switcher panel ${slug} CTA does not link to ${href}`);
  }
  if ((biz.match(/class="biz-panel is-active"/g) || []).length !== 1) fail("business switcher should render exactly one active panel");
  for (const name of ["Call centers", "Online stores", "Retail", "Restaurants", "Dispute defense", "Declined by a big bank"]) if (!biz.includes(`<span class="biz-name">${name}</span>`)) fail(`business switcher missing ${name}`);
  if (/\d+%|\$\d/.test(biz.replace(/<[^>]+>/g, " "))) fail("business switcher shows a number or price");
  const js = await (await fetch(base + "/site.js")).text();
  if (!js.includes("var ROTATE_MS = 3000;")) fail("business switcher should rotate every 3000 ms");
  if (!/if \(!reduce && canObserve\) \{\s*auto = true;/.test(js)) fail("business switcher must not auto-rotate under reduced motion");
}
{
  const topics = { "/call-centers": "Call centers", "/ecommerce": "Online stores", "/retail": "Retail", "/restaurants": "Restaurants", "/switching": "Already processing", "/startups": "New businesses", "/declined": "Declined by a bank", "/dispute-defense": "Dispute defense" };
  for (const [path, topic] of Object.entries(topics)) {
    if (!html[path].includes(`<p class="eyebrow rise">${topic}</p>`)) fail(`${path} hero eyebrow should be the page topic`);
  }
  if (!html["/"].includes("<b>Experience since 2013</b>")) fail("home pill should read Experience since 2013");
  if (!html["/about"].includes("<title>About PaycoreOS | Experience since 2013</title>")) fail("about title should read Experience since 2013");
  for (const path of pages) {
    const text = html[path];
    const plain = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    if (/class="eyebrow[^"]*"[^>]*>[^<]*since 2013/i.test(text) || /PaycoreOS · since 2013/i.test(text)) fail(`${path} has a since-2013 eyebrow`);
    if (/<b>Since 2013<\/b>/.test(text)) fail(`${path} has the old Since 2013 pill`);
    if (/(founded|established|incorporated|formed|registered) (in )?2013|PaycoreOS LLC,? (a team )?(at this|has been|since) [^.]*2013|PaycoreOS has done this work since 2013/i.test(plain)) fail(`${path} implies the LLC dates to 2013`);
    if (/<title>[^<]*LLC[^<]*2013/.test(text)) fail(`${path} title ties the LLC to 2013`);
    if (/Team experience/i.test(text)) fail(`${path} still says Team experience`);
  }
  const privacy = html["/privacy"].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  for (const line of [
    "Appointments are booked on our Google Calendar booking page",
    "By booking a time, sending a contact message, or submitting the application, you agree that PaycoreOS may contact you by phone or email about that request.",
    "We do not record calls unless we ask at the start of the call and you agree.",
  ]) {
    if (!privacy.includes(line)) fail(`privacy missing: ${line}`);
  }
  if (/checked the box|boxes start unchecked|turned on in our admin/i.test(privacy)) fail("privacy still describes the old booking checkboxes");
  for (const path of ["/privacy", "/terms", "/application-fee"]) {
    if (!html[path].includes("PaycoreOS LLC")) fail(`${path} missing PaycoreOS LLC`);
    if (/pending registration|not yet registered|being registered|document number|\bEIN\b|Sunbiz/i.test(html[path])) fail(`${path} mentions registration status or numbers`);
  }
  if (!html["/"].includes("PaycoreOS calls to go over the file. The call is about 20 minutes.")) fail("home We call you step missing the call length");
  if ((html["/"].match(/<dl class="fact-row[\s\S]*?<\/dl>/)?.[0].match(/<div><dt>/g) || []).length !== 4) fail("home fact row should have four cards");
  if (!html["/"].includes("Minutes for the call that goes over the file")) fail("home missing the call minutes fact card");
  {
    const cb = html["/call-centers"].match(/<section[^>]*data-chargeback-defense[\s\S]*?<\/section>\s*(?=<section|<aside|<div class="cta|$)/)?.[0] || "";
    if (!cb) fail("call centers missing the chargeback defense section");
    else {
      if (!cb.includes('href="/dispute-defense"')) fail("chargeback section missing the dispute defense link");
      if (!cb.includes('href="/book"')) fail("chargeback section missing the booking CTA");
      for (const tool of ["Visa Order Insight", "Rapid Dispute Resolution", "Mastercard Ethoca Alerts", "Compelling Evidence 3.0"]) {
        if (!cb.includes(tool)) fail(`chargeback section missing ${tool}`);
      }
      if (!cb.includes("Example data") || !cb.includes("not a real merchant")) fail("chargeback example card is not labelled as example data");
      const outsideCard = cb.replace(/<div class="dash dash-cb-card[\s\S]*?<\/section>\s*<\/div>/, "").replace(/<[^>]+>/g, " ");
      if (/\d+(\.\d+)?%|\$\s?\d|win rate|success rate|guarantee/i.test(outsideCard)) fail("chargeback section states a number, fee or guarantee");
    }
    if ((html["/call-centers"].match(/Dispute tools you can add/g) || []).length) fail("call centers still repeats the old dispute tools block");
  }
  const { readFileSync } = await import("node:fs");
  const config = readFileSync(new URL("../src/config.ts", import.meta.url), "utf8");
  if (/TODO\(PENDING\)[^\n]*\n[^\n]*legal|being registered on Sunbiz/.test(config)) fail("config still gates the legal pages on registration");
  if (!/Counsel should review/.test(config)) fail("config missing the counsel review note");
}
{
  const hero = html["/"].match(/<header class="hero-home">[\s\S]*?<div class="hero-base">/)?.[0] || "";
  if (!hero.includes("data-dash-live")) fail("home hero missing the live dashboard demo");
  if (!hero.includes("Example data") || !hero.includes("not a real merchant")) fail("home hero dashboard is not labelled as example data");
  if (!hero.includes("data-dash-pause")) fail("home hero dashboard has no pause control");
  if (!/role="region" aria-label="Example merchant dashboard/.test(hero)) fail("home hero dashboard missing its region label");
  if (!hero.includes("Underwriting: live") || !hero.includes("Merchant portal: live")) fail("home hero missing status chips");
  if (!hero.includes("Gateway: Authorize.Net or NMI") || hero.includes("Gateways:")) fail("home hero gateway chip should read 'Gateway: Authorize.Net or NMI'");
  if (/<img[^>]*portal/i.test(hero)) fail("home hero dashboard should not be a static image");
  const dashJs = await fetch(base + "/dashboard.js");
  if (dashJs.status !== 200 || !(await dashJs.text()).includes("prefers-reduced-motion")) fail("dashboard.js missing or ignores reduced motion");
}
if ((html["/"].match(/class="btn-p btn-lg"/g) || []).length !== 2) fail("home should have Apply in the hero and the closing band");
if (!html["/"].includes("Want a read on the file first?")) fail("home missing call line");
if ((html["/"].match(/class="btn-s btn-lg" href="\/book"/g) || []).length !== 2) fail("home should offer Book an appointment in the hero and the closing band");
const homeFooter = html["/"].match(/<footer class="site-footer">[\s\S]*?<\/footer>/)?.[0] || "";
if (/which company receives/i.test(homeFooter)) fail("homepage footer shows the processor sentence");
const homeVisible = html["/"].replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
if (/\(407\) 270-2502|which company receives the file/i.test(homeVisible)) fail("homepage shows the phone or processor sentence");
const declinedApply = await (await fetch(base + "/apply?vertical=ecommerce&declined=1")).text();
if (!declinedApply.includes("Were you declined by a bank?")) fail("apply missing bank-decline question");
if (!declinedApply.includes('name="f_declined_by_bank" value="yes" checked')) fail("declined=1 did not select yes");
if (!declinedApply.includes("Which bank?")) fail("declined=1 missing bank name");
if (!declinedApply.includes('name="file_decline_notice"')) fail("declined=1 missing optional notice");
if (/name="file_decline_notice"[^>]*required/.test(declinedApply)) fail("decline notice is required");
if (banned.test(declinedApply)) fail("declined apply names a supplier");
for (const label of ["Business info", "Owner info", "Processing details", "Review &amp; submit"]) {
  if (!declinedApply.includes(label)) fail(`apply stepper missing ${label}`);
}
for (const step of ["1", "2", "3", "4"]) {
  if (!declinedApply.includes(`data-step="${step}"`)) fail(`apply missing step ${step}`);
}
if ((declinedApply.match(/<form\b[^>]*id="application-form"/g) || []).length !== 1) fail("apply should keep one application form");
for (const name of ["category", "buyer", "email", "password", "password_confirm", "agree", "f_legal_business_name", "f_contact_name", "file_government_id"]) {
  if (!declinedApply.includes(`name="${name}"`)) fail(`apply missing ${name}`);
}
const thanks = await fetch(base + "/thank-you");
const thanksHtml = await thanks.text();
if (thanks.status !== 200) fail(`thank-you status ${thanks.status}`);
if (!thanksHtml.includes("noindex")) fail("thank-you missing noindex");
if (!thanksHtml.includes("The $39 application fee is not collected here.")) fail("thank-you missing fee note");
if (thanksHtml.includes("fee_paid") || thanksHtml.includes("Page not found")) fail("thank-you looks like a missing page or a payment");
if (banned.test(thanksHtml)) fail("thank-you names a supplier");

const robots = await (await fetch(base + "/robots.txt")).text();
for (const agent of ["Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot"]) {
  if (!robots.includes(`User-agent: ${agent}`)) fail(`robots missing ${agent}`);
}
for (const path of ["/thank-you", "/admin", "/portal"]) {
  if (!robots.includes(`Disallow: ${path}`)) fail(`robots missing disallow ${path}`);
}
const sitemap = await (await fetch(base + "/sitemap.xml")).text();
for (const path of pages) {
  const loc = path === "/" ? "https://paycoreos.com/" : `https://paycoreos.com${path}`;
  if (!sitemap.includes(`<loc>${loc}</loc>`)) fail(`sitemap missing ${loc}`);
}
if (/thank-you|\/admin|\/portal/.test(sitemap)) fail("sitemap lists a private url");
const llms = await (await fetch(base + "/llms.txt")).text();
if (banned.test(llms)) fail("llms names a supplier");
if (!llms.includes("office@paycoreos.com") || !llms.includes("3670 Maguire Blvd, Suite 370, Orlando, FL 32803")) fail("llms missing contact");
if (/Telecom Elite/.test(llms)) fail("llms names the old company");
if (/\(407\) 270-2502/.test(llms)) fail("llms shows the phone number");
if (/\d+(\.\d+)?%/.test(llms)) fail("llms has a percent");

const tracked = await fetch(base + "/restaurants?gclid=g-1&utm_source=google&fbclid=f-1&li_fat_id=l-1");
const cookie = (tracked.headers.getSetCookie?.() || []).join(";");
if (!cookie.includes("paycore_attr") || !cookie.includes("g-1")) fail("click id cookie missing");

const form = new FormData();
form.set("category", "dispute-defense");
form.set("email", "merchant-audit@example.com");
form.set("password", "portal-password-1");
form.set("password_confirm", "portal-password-1");
form.set("agree", "yes");
form.set("gclid", "g-1");
form.set("utm_source", "google");
form.set("fbclid", "f-1");
form.set("li_fat_id", "l-1");
const fields = {
  legal_business_name: "Audit Cafe LLC",
  contact_name: "Ada Audit",
  phone: "407-555-0100",
  business_address: "1 Main St",
  city: "Oviedo",
  state: "FL",
  zip: "32765",
  accepts_cards: "yes",
  merchant_processor: "Square",
  descriptor: "AUDIT CAFE",
  mid: "MID123456",
  caid: "CAID987",
  website_url: "https://audit.example",
};
for (const [key, value] of Object.entries(fields)) form.set("f_" + key, value);
form.set("f_declined_by_bank", "no");
form.append("f_defense_tools", "order_insight");
form.append("f_defense_tools", "ethoca_alerts");
const submitted = await fetch(base + "/apply", { method: "POST", body: form, redirect: "manual" });
if (submitted.status !== 303) {
  const err = await submitted.text();
  fail(`defense submit status ${submitted.status} ${err.slice(0, 500)}`);
} else {
  const loc = submitted.headers.get("location");
  const session = (submitted.headers.getSetCookie?.() || []).find((c) => c.startsWith("paycore_session="));
  if (!session) fail("no session cookie");
  if (!loc?.startsWith("/apply/fee")) fail(`fee redirect ${loc}`);
  const fee = await fetch(base + loc, { headers: { cookie: session.split(";")[0] } });
  const feeHtml = await fee.text();
  if (fee.status !== 200) fail(`fee page ${fee.status}`);
  if (!feeHtml.includes("disabled") || !/Pay \$39/.test(feeHtml)) fail("pay button missing");
  if (feeHtml.includes("fee_paid")) fail("fee page contains fee_paid");
  if (!feeHtml.includes("application_submitted")) fail("submitted event missing");
  if (!feeHtml.includes("PaycoreOS will call to go over the file.")) fail("confirmation missing callback");
  if (banned.test(feeHtml)) fail("fee page names a supplier");
  const portal = await fetch(base + "/portal", { headers: { cookie: session.split(";")[0] } });
  const portalHtml = await portal.text();
  if (portal.status !== 200) fail(`portal ${portal.status}`);
  if (banned.test(portalHtml)) fail("portal names a supplier");
  for (const part of ["Application status", "Account", "Activity", "Volume", "Deposits", "Chargebacks and disputes", "Statements", "Merchant ID (MID)"]) {
    if (!portalHtml.includes(part)) fail(`portal dashboard missing ${part}`);
  }
  if (!portalHtml.includes("MID123456")) fail("portal dashboard does not show the MID the merchant gave");
  if (!portalHtml.includes("Audit Cafe LLC")) fail("portal dashboard does not show the real business name");
  const proc = portalHtml.match(/<section class="dash-processing[\s\S]*$/)?.[0] || "";
  if (!proc.includes("is-example") || !proc.includes("Example data") || !proc.includes("not your account")) fail("portal processing figures are not labelled as example data");
  if (/\sstyle="/.test(portalHtml)) fail("portal has an inline style attribute");
  const ref = loc.split("ref=")[1];
  const appPage = await fetch(base + "/portal/app/" + ref, { headers: { cookie: session.split(";")[0] } });
  const appHtml = await appPage.text();
  if (!appHtml.includes("Start a processing application")) fail("portal missing defense upsell");
  if (!appHtml.includes("Square") || !appHtml.includes("MID123456")) fail("portal missing merchant answers");
  if (banned.test(appHtml)) fail("application page names a supplier");
  ok("defense application " + ref);

  const adminForm = new FormData();
  adminForm.set("email", "admin@paycoreos.com");
  adminForm.set("password", process.env.ADMIN_PASSWORD || "");
  const adminLogin = await fetch(base + "/admin/login", { method: "POST", body: adminForm, redirect: "manual" });
  const adminCookie = (adminLogin.headers.getSetCookie?.() || []).find((c) => c.startsWith("paycore_session="));
  if (!adminCookie || adminLogin.status !== 303) fail(`admin login ${adminLogin.status}`);
  else {
    const cookieHeader = adminCookie.split(";")[0];
    const detail = await fetch(base + "/admin/applications/" + ref, { headers: { cookie: cookieHeader } });
    const detailHtml = await detail.text();
    if (!detailHtml.includes("Callback:") || !detailHtml.includes("PaycoreOS will call to go over the file.")) fail("admin missing callback flag");
    if (!detailHtml.includes("Disputifier")) fail("admin cannot see Disputifier");
    const id = detailHtml.match(/name="processor_id"[\s\S]*?<option value="(proc_disputifier)"/)?.[1]
      || detailHtml.match(/value="(proc_disputifier)"/)?.[1];
    if (!id) fail("disputifier option missing");
    const push = new FormData();
    push.set("processor_id", id);
    push.set("push_target", "manual-defense-1");
    push.set("mark_submitted", "yes");
    const pushed = await fetch(base + "/admin/applications/" + ref + "/push", { method: "POST", body: push, headers: { cookie: cookieHeader }, redirect: "manual" });
    if (pushed.status < 300 || pushed.status > 399) fail(`push ${pushed.status}`);
    const note = new FormData();
    note.set("body", "Internal only: file is with Disputifier.");
    await fetch(base + "/admin/applications/" + ref + "/note", { method: "POST", body: note, headers: { cookie: cookieHeader }, redirect: "manual" });
    const update = new FormData();
    update.set("body", "We have the file and will write if we need a document.");
    await fetch(base + "/admin/applications/" + ref + "/update", { method: "POST", body: update, headers: { cookie: cookieHeader }, redirect: "manual" });
    const after = await fetch(base + "/portal/app/" + ref, { headers: { cookie: session.split(";")[0] } });
    const afterHtml = await after.text();
    if (banned.test(afterHtml)) fail("merchant saw a supplier after admin push");
    if (!afterHtml.includes("We have the file and will write if we need a document.")) fail("merchant missed the visible update");
    if (!afterHtml.includes("Submitted")) fail("submitted status missing on the portal");
    const dashAfter = await (await fetch(base + "/portal", { headers: { cookie: session.split(";")[0] } })).text();
    if (!/class="light-chip is-live"[^>]*data-dash-chip><i aria-hidden="true"><\/i><span>Submitted</.test(dashAfter)) fail("portal dashboard status chip did not move to Submitted");
    if (!/<li class="is-current" data-stage="2">/.test(dashAfter)) fail("portal timeline did not move to the Submitted stage");
    if (banned.test(dashAfter)) fail("portal dashboard names a supplier after admin push");
    const field = new FormData();
    field.set("key", "audit_note");
    field.set("label", "Extra retail note");
    field.set("help_text", "Added in admin without a code change.");
    field.set("field_type", "text");
    field.set("section", "screening");
    field.set("categories", "retail");
    field.set("sort_order", "500");
    field.set("active", "yes");
    const added = await fetch(base + "/admin/fields", { method: "POST", body: field, headers: { cookie: cookieHeader }, redirect: "manual" });
    if (added.status < 300 || added.status > 399) fail(`add field ${added.status}`);
    const retail = await (await fetch(base + "/apply?vertical=retail&buyer=first")).text();
    if (!retail.includes("Extra retail note")) fail("new field did not show on the apply form");
    const fieldList = await (await fetch(base + "/admin/fields", { headers: { cookie: cookieHeader } })).text();
    const fieldId = fieldList.match(/href="\/admin\/fields\/(fld_[^"]+)"[^>]*>Extra retail note/)?.[1];
    if (!fieldId) fail("new field missing in admin");
    else await fetch(base + "/admin/fields/" + fieldId + "/delete", { method: "POST", headers: { cookie: cookieHeader } });
    if (afterHtml.includes("Internal only")) fail("internal note leaked");
    if (afterHtml.includes("manual-defense-1")) fail("push target leaked");
    const outbox = await fetch(base + "/admin/outbox", { headers: { cookie: cookieHeader } });
    const outHtml = await outbox.text();
    if (!outHtml.includes("queued") || !outHtml.includes("office@paycoreos.com")) fail("outbox missing queued mail");
    if (!outHtml.includes("Nothing is delivered") && !outHtml.includes("not being sent") && !outHtml.includes("Real email stays off")) {
      fail("outbox does not say delivery is off");
    }
    ok("admin push stayed off the portal");
  }
}

const missing = new FormData();
missing.set("category", "call-centers");
missing.set("buyer", "existing");
missing.set("email", "callcenter-audit@example.com");
missing.set("password", "portal-password-1");
missing.set("password_confirm", "portal-password-1");
missing.set("agree", "yes");
missing.set("f_legal_business_name", "Call Co");
missing.set("f_contact_name", "Cam Caller");
missing.set("f_phone", "407-555-0199");
missing.set("f_business_address", "2 Main");
missing.set("f_city", "Oviedo");
missing.set("f_state", "FL");
missing.set("f_zip", "32765");
missing.set("f_ein", "12-3456789");
missing.append("f_how_accepted", "phone");
missing.set("f_card_or_ach", "card");
missing.append("f_phone_tools", "virtual_terminal");
missing.set("f_gateway_choice", "authorizenet");
missing.set("f_swipe_band", "under_70");
missing.set("f_website_url", "https://call.example");
missing.set("f_website_username", "owner");
missing.set("f_website_password", "site-pass");
missing.set("f_declined_by_bank", "no");
const denied = await fetch(base + "/apply", { method: "POST", body: missing });
const deniedHtml = await denied.text();
if (denied.status !== 400) fail(`call center without files status ${denied.status}`);
if (!deniedHtml.includes("Agreements") || !deniedHtml.includes("Scripts") || !deniedHtml.includes("Articles")) fail("call center did not require the three files");
if (banned.test(deniedHtml)) fail("call center form names a supplier");
if (!deniedHtml.includes("Authorize.Net gateway")) fail("call center form missing Authorize.Net");

const contact = new FormData();
contact.set("name", "Pat Contact");
contact.set("email", "pat@example.com");
contact.set("phone", "407-555-0133");
contact.set("message", "Please call me about retail.");
const sent = await fetch(base + "/contact", { method: "POST", body: contact, redirect: "manual" });
if (sent.status < 300 || sent.status > 399) fail(`contact ${sent.status}`);
const received = await (await fetch(base + "/contact?received=1")).text();
if (!received.includes("We saved your message")) fail("contact confirmation missing");
if ((html["/contact"].match(/<form\b/g) || []).length !== 1) fail("contact should have one form");
if (!html["/contact"].includes('name="topic"')) fail("contact missing reason selector");
if (!html["/contact"].includes('id="book"')) fail("contact missing booking pointer");
if (!html["/contact"].includes('href="/book"')) fail("contact missing book link");
if (!html["/contact"].includes("Already take cards") || !html["/contact"].includes("A bank declined them")) fail("contact call form missing card status");
if (!html["/contact"].includes("Rough monthly card volume")) fail("contact call form missing volume");
if (/<iframe|calendly|calendar\.google/i.test(html["/contact"])) fail("contact embeds a calendar");
if (/no calendar|booking link/i.test(html["/contact"])) fail("contact mentions a missing calendar");
const call = new FormData();
call.set("name", "Casey Caller");
call.set("phone", "407-555-0166");
call.set("email", "casey@example.com");
call.set("sells", "retail");
call.set("card_status", "declined");
call.set("monthly_volume", "10k-50k");
const called = await fetch(base + "/contact/call", { method: "POST", body: call, redirect: "manual" });
if (called.status < 300 || called.status > 399) fail(`call request ${called.status}`);
const booked = await (await fetch(base + "/contact?booked=1")).text();
if (!booked.includes("PaycoreOS will call. The call is about 20 minutes.")) fail("call confirmation missing");
{
  const callThanks = await (await fetch(base + "/thank-you?for=call")).text();
  if (!callThanks.includes("PaycoreOS will call. The call is about 20 minutes.")) fail("thank-you call confirmation missing");
}
if (/no calendar|booking link/i.test(booked)) fail("call page mentions a missing calendar");
if (booked.includes("fee_paid") || booked.includes('data-paycore-also="fee_paid"')) fail("call request fired fee_paid");
if (/<iframe|calendly/i.test(booked)) fail("call confirmation embeds a calendar");

const declinedForm = new FormData();
declinedForm.set("category", "dispute-defense");
declinedForm.set("declined", "1");
declinedForm.set("email", "declined-audit@example.com");
declinedForm.set("password", "portal-password-1");
declinedForm.set("password_confirm", "portal-password-1");
declinedForm.set("agree", "yes");
declinedForm.set("f_declined_by_bank", "yes");
declinedForm.set("f_legal_business_name", "Declined Audit LLC");
declinedForm.set("f_contact_name", "Dee Clined");
declinedForm.set("f_phone", "407-555-0144");
declinedForm.set("f_business_address", "9 Main St");
declinedForm.set("f_city", "Oviedo");
declinedForm.set("f_state", "FL");
declinedForm.set("f_zip", "32765");
declinedForm.set("f_accepts_cards", "yes");
declinedForm.set("f_merchant_processor", "Square");
declinedForm.set("f_descriptor", "DECLINED AUDIT");
declinedForm.set("f_mid", "MID555");
declinedForm.set("f_caid", "CAID555");
declinedForm.set("f_website_url", "https://declined.example");
declinedForm.append("f_defense_tools", "order_insight");
const missingBank = await fetch(base + "/apply", { method: "POST", body: declinedForm, redirect: "manual" });
const missingBankHtml = await missingBank.text();
if (missingBank.status !== 400 || !missingBankHtml.includes("Which bank?")) fail(`bank name not required ${missingBank.status}`);
declinedForm.set("f_declined_bank", "Example National Bank");
const declinedSubmit = await fetch(base + "/apply", { method: "POST", body: declinedForm, redirect: "manual" });
if (declinedSubmit.status !== 303) {
  const err = await declinedSubmit.text();
  fail(`declined submit ${declinedSubmit.status} ${err.slice(0, 400)}`);
} else {
  const loc = declinedSubmit.headers.get("location") || "";
  const ref = loc.split("ref=")[1];
  const session = (declinedSubmit.headers.getSetCookie?.() || []).find((c) => c.startsWith("paycore_session="));
  const portalHtml = await (await fetch(base + "/portal/app/" + ref, { headers: { cookie: session.split(";")[0] } })).text();
  if (!portalHtml.includes("Example National Bank")) fail("portal missing the bank the merchant named");
  if (banned.test(portalHtml)) fail("declined portal names a supplier");
  const adminForm = new FormData();
  adminForm.set("email", "admin@paycoreos.com");
  adminForm.set("password", process.env.ADMIN_PASSWORD || "");
  const adminLogin = await fetch(base + "/admin/login", { method: "POST", body: adminForm, redirect: "manual" });
  const adminCookie = (adminLogin.headers.getSetCookie?.() || []).find((c) => c.startsWith("paycore_session="));
  const detailHtml = await (await fetch(base + "/admin/applications/" + ref, { headers: { cookie: adminCookie.split(";")[0] } })).text();
  if (!detailHtml.includes("Declined by a bank:") || !detailHtml.includes(">Yes<") || !detailHtml.includes("Example National Bank")) {
    fail("admin missing declined-by-bank flag");
  }
  if (!detailHtml.includes("Callback:")) fail("declined application missing callback flag");
  const messages = await (await fetch(base + "/admin/messages", { headers: { cookie: adminCookie.split(";")[0] } })).text();
  if (!messages.includes("Casey Caller") || !messages.includes("A bank declined them") || !messages.includes("$10,000 to $50,000")) {
    fail("admin missing call request");
  }
  if (messages.includes("fee_paid")) fail("call request stored as fee_paid");
  ok("declined application " + ref);
}

const bookPage = html["/book"];
if (!bookPage.includes("Book an appointment with PaycoreOS")) fail("book page heading");
const bookLink = bookPage.match(/<a[^>]*data-booking-link[^>]*>/)?.[0] || "";
if (!bookLink.includes('href="https://calendar.app.google/Lwcvrj17m8RUbNB89"')) fail("book page missing the Google Calendar booking link");
if (!bookLink.includes('target="_blank"') || !bookLink.includes("noopener")) fail("booking link should open in a new tab with noopener");
if (/<iframe/i.test(bookPage)) fail("book page should not frame the booking link (Safari refuses it)");
if (/data-placeholder|TODO|todo-note/.test(bookPage)) fail("book page still shows the placeholder");
if (/calendly/i.test(bookPage)) fail("book page uses Calendly");
const bookCsp = (await fetch(base + "/book")).headers.get("content-security-policy") || "";
if (bookCsp.includes("frame-src")) fail("CSP still allows frames that are no longer used");
{
  const adminForm = new FormData();
  adminForm.set("email", "admin@paycoreos.com");
  adminForm.set("password", process.env.ADMIN_PASSWORD || "");
  const adminLogin = await fetch(base + "/admin/login", { method: "POST", body: adminForm, redirect: "manual" });
  const adminCookie = (adminLogin.headers.getSetCookie?.() || []).find((c) => c.startsWith("paycore_session="));
  if (!adminCookie) fail("admin login for bookings failed");
  else {
    const adminBookings = await fetch(base + "/admin/bookings", { headers: { cookie: adminCookie.split(";")[0] } });
    if (adminBookings.status !== 200) fail(`admin bookings ${adminBookings.status}`);
    if (!(await adminBookings.text()).includes("BOOKING_URL")) fail("admin bookings does not explain BOOKING_URL");
  }
}
const merged = new FormData();
merged.set("name", "Morgan Message");
merged.set("email", "morgan@example.com");
merged.set("phone", "407-555-0188");
merged.set("topic", "question");
merged.set("message", "Where do I send a statement?");
const mergedSent = await fetch(base + "/contact", { method: "POST", body: merged, redirect: "manual" });
const mergedLoc = mergedSent.headers.get("location") || "";
if (!mergedLoc.includes("/thank-you?for=message")) fail(`merged contact redirect ${mergedSent.status} ${mergedLoc}`);
else {
  const mergedThanks = await (await fetch(base + mergedLoc)).text();
  if (!mergedThanks.includes("We saved your message")) fail("merged contact confirmation missing");
}

if (failures.length) {
  console.error(`\n${failures.length} failures`);
  process.exit(1);
}
console.log("\nAll checks passed");

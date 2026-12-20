import { withQuery } from "./attr";
import { savingsCalculator } from "./calculator";
import { TRUST_SIGNALS, type TrustSignal } from "./config";
import { exampleChargebacksCard, heroDashboard } from "./dashboard";
import { highRiskFaq } from "./faq";
import { ARROW, pageHero } from "./layout";
import { pageSeo, type PageSeo } from "./seo";
import { categoryLabel, COMPANY, EMAIL, esc, feeBox, LOCALITY, PHONE_DISPLAY, PHONE_TEL, STREET } from "./util";

function picture(src: string, sizes: string): string {
  const small = src.replace(/\.webp$/, "-480.webp");
  return `src="${esc(src)}" srcset="${esc(small)} 480w, ${esc(src)} 960w" sizes="${sizes}"`;
}

function ctaBand(apply: (href: string) => string, opts: { title: string; applyHref: string; fee?: boolean }): string {
  return `<section class="cta-wrap">
    <div class="cta-container">
      <div class="cta-band reveal">
        <h2>${opts.title}</h2>
        <p class="lede">Want a read on the file first?</p>
        <div class="home-cta">
          <a class="btn-p btn-lg" href="${esc(opts.applyHref)}">Apply ${ARROW}</a>
          <a class="btn-s btn-lg" href="${esc(apply("/book"))}">Book an appointment</a>
        </div>
        ${opts.fee === false ? "" : `<p class="home-fee"><a href="${esc(apply("/application-fee"))}">The application fee is $39.</a></p>`}
      </div>
    </div>
  </section>`;
}

function storyRows(html: string): string {
  return html
    .split(/(?=<h2[\s>])/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const m = block.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
      return m
        ? `<div class="story-row reveal">${m[1]}<div class="story-body">${m[2]}</div></div>`
        : `<div class="story-row reveal"><div></div><div class="story-body">${block}</div></div>`;
    })
    .join("");
}

function offerPage(
  apply: (href: string) => string,
  opts: { eyebrow: string; h1: string; sub: string; applyHref: string; image: string; alt: string; painTitle: string; pain: string; story: string; boarding?: boolean; calculator?: boolean; review?: boolean; faq?: boolean; chargebacks?: boolean; params?: URLSearchParams },
): string {
  const href = esc(opts.applyHref);
  const proof =
    opts.boarding === false
      ? `<p class="proof-lead">${COMPANY} is run by a team that has done this work since 2013.</p>`
      : `<p class="proof-lead">${COMPANY} is run by a team that has done this work since 2013.</p>
    <div><p><strong>${count(98, { suffix: "%" })} boarding success across hundreds of applications since 2013.</strong> That figure counts boarding outcomes on applications the team handled in that period. It is not a promise that the next application is approved.</p></div>`;
  return `<header class="land-hero">
    <div class="land-hero-inner">
      <div class="land-copy">
        <p class="eyebrow rise">${esc(opts.eyebrow)}</p>
        <h1 class="rise rise-1">${opts.h1}</h1>
        <p class="land-sub rise rise-2">${opts.sub}</p>
        <div class="hero-actions rise rise-3">
          <a class="btn-p btn-lg" href="${href}">Apply ${ARROW}</a>
          <a class="btn-s btn-lg" href="${esc(apply("/book"))}">Book an appointment</a>
        </div>
        <p class="home-fee rise rise-3"><a href="${esc(apply("/application-fee"))}">The application fee is $39.</a></p>
      </div>
      <figure class="land-figure settle">
        <img ${picture(opts.image, "(max-width: 999px) 92vw, 560px")} alt="${esc(opts.alt)}" width="960" height="720" fetchpriority="high">
      </figure>
    </div>
  </header>
  <section class="proof-band section tight land-proof">
    <div class="container proof-inner reveal">${proof}</div>
  </section>
  <section class="section land-pain">
    <div class="container split-head reveal">
      <h2>${opts.painTitle}</h2>
      <div>${opts.pain}</div>
    </div>
  </section>
  <section class="section alt land-steps">
    <div class="container">
      <div class="section-head reveal"><p class="eyebrow">Process</p><h2>How it works</h2></div>
      ${STEPS(apply)}
    </div>
  </section>
  <section class="section land-story">
    <div class="container story">${storyRows(opts.story)}</div>
  </section>
  ${opts.calculator ? savingsCalculator({ apply, applyHref: opts.applyHref, params: opts.params, alt: true }) : ""}
  ${opts.review ? statementReview(apply, true) : ""}
  ${opts.chargebacks ? chargebackDefense(apply) : ""}
  ${opts.faq ? highRiskFaq({ bookHref: apply("/book"), alt: !opts.chargebacks }) : ""}
  ${ctaBand(apply, { title: "Start the application", applyHref: opts.applyHref })}`;
}

function chargebackDefense(apply: (href: string) => string): string {
  return `<section class="section alt cb-section" id="chargeback-defense" data-chargeback-defense aria-labelledby="cb-h">
    <div class="container cb-grid">
      <div class="cb-copy reveal">
        <p class="eyebrow">Chargeback defense</p>
        <h2 id="cb-h">Prevent and fight chargebacks on phone sales</h2>
        <p class="lede">When the card is not present, as with phone sales, underwriters expect more chargebacks. You can add Visa and Mastercard dispute tools to the account, so more disputes are settled before they become chargebacks.</p>
        <div class="cb-steps">
          <div>
            <h3>Prevent</h3>
            <ul class="cb-list">
              <li>Keep your descriptor recognizable so customers know the charge.</li>
              <li>Refund quickly when a customer asks.</li>
              <li>Keep good records. The form already asks for the agreements and scripts your agents use.</li>
              <li>Use dispute tools such as Visa Order Insight, Rapid Dispute Resolution, and Mastercard Ethoca Alerts to settle disputes before they become chargebacks.</li>
            </ul>
          </div>
          <div>
            <h3>Fight</h3>
            <ul class="cb-list">
              <li>A chargeback comes with a date to respond by.</li>
              <li>Answer it with the records you kept: the agreement, the script, and the order.</li>
              <li>Ask for the tools that fit the account. Compelling Evidence 3.0 is on the list below.</li>
            </ul>
          </div>
        </div>
        <h3 class="cb-tools-h">Visa and Mastercard dispute tools you can add</h3>
        ${TOOLS}
        <p class="cb-note">Already accept cards on another account? Dispute defense is its own application. It does not open a new processing account.</p>
        <div class="cb-actions">
          <a class="btn-p" href="${esc(apply("/book"))}">Book an appointment ${ARROW}</a>
          <a class="text-link" href="${esc(apply("/dispute-defense"))}">Dispute defense for businesses that already accept cards ${ARROW}</a>
        </div>
      </div>
      <figure class="cb-visual reveal">
        ${exampleChargebacksCard(new Date())}
        <div class="cb-tools-card" aria-hidden="true">${VISUAL_DEFENSE}</div>
        <figcaption>The chargebacks card from the merchant portal. Example data, not a real merchant.</figcaption>
      </figure>
    </div>
  </section>`;
}

const REVIEW_ICON = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4"/><path d="M14 3v5h5v2"/><path d="M8.5 9h3M8.5 13h3"/><circle cx="16.5" cy="16.5" r="3.5"/><path d="m19 19 2 2"/></svg>`;

function statementReview(apply: (href: string) => string, alt = false): string {
  return `<section class="section review-section${alt ? " alt" : ""}" data-statement-review aria-labelledby="review-h">
    <div class="container">
      <div class="review-card on-dark reveal">
        <span class="review-icon" aria-hidden="true">${REVIEW_ICON}</span>
        <div class="review-copy">
          <p class="eyebrow">Statement review</p>
          <h2 id="review-h">Get a free statement review</h2>
          <p>Book a call, bring your latest processing statement, and we'll show you what you're really paying.</p>
        </div>
        <div class="review-actions">
          <a class="btn-p review-btn" href="${esc(apply("/book?topic=statement-review"))}">Book a statement review ${ARROW}</a>
          <p class="review-note">It's a call. Nothing is uploaded on this site.</p>
        </div>
      </div>
    </div>
  </section>`;
}

const TRUST_ICONS: Record<NonNullable<TrustSignal["icon"]>, string> = {
  clock: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>`,
  rep: `<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>`,
  shield: `<path d="M12 3 19 6v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6Z"/><path d="m9 12 2 2 4-4"/>`,
};

function trustRow(): string {
  if (!TRUST_SIGNALS.length) return "";
  const items = TRUST_SIGNALS.map((signal) => {
    const media = signal.image
      ? `<img class="trust-badge" src="${esc(signal.image)}" alt="${esc(signal.alt ?? "")}" width="28" height="28">`
      : `<span class="trust-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${TRUST_ICONS[signal.icon ?? "shield"]}</svg></span>`;
    const inner = `${media}<span>${esc(signal.label)}</span>`;
    return `<li>${signal.href ? `<a href="${esc(signal.href)}">${inner}</a>` : inner}</li>`;
  }).join("");
  return `<ul class="trust-row rise rise-3" data-trust aria-label="Why businesses choose PaycoreOS">${items}</ul>`;
}

const TOOLS = `<ul class="tool-list">
  <li>Visa Order Insight</li>
  <li>Rapid Dispute Resolution</li>
  <li>Cardholder Dispute Resolution Network</li>
  <li>Resolve</li>
  <li>Compelling Evidence 3.0</li>
  <li>Mastercard Ethoca Alerts</li>
  <li>Ethoca Consumer Clarity</li>
</ul>`;

export const CALL_SELLS = [
  ["call-center", "Call center"],
  ["online-store", "Online store"],
  ["retail", "Retail"],
  ["restaurant", "Restaurant"],
  ["dispute-defense", "Dispute defense"],
] as const;

export const CALL_CARD = [
  ["already", "Already take cards"],
  ["declined", "A bank declined them"],
] as const;

export const CONTACT_TOPICS = [
  ["question", "A general question"],
  ["application", "A question about an application"],
  ["merchant", "I am already a merchant"],
  ["call", "Request a call about my file"],
] as const;

export const CALL_VOLUME = [
  ["under-10k", "Under $10,000"],
  ["10k-50k", "$10,000 to $50,000"],
  ["50k-250k", "$50,000 to $250,000"],
  ["over-250k", "Over $250,000"],
  ["not-sure", "Not sure yet"],
] as const;

export function callChoice(list: readonly (readonly [string, string])[], value: string): string | null {
  return list.find(([key]) => key === value)?.[1] ?? null;
}

export function marketingMain(path: string, url: URL, contactReceived: boolean): string | null {
  const apply = (href: string) => withQuery(href, url);
  switch (path) {
    case "/":
      return homePage(apply, url.searchParams);
    case "/call-centers":
      return offerPage(apply, {
        eyebrow: "Call centers",
        h1: "Card-not-present processing for call centers",
        sub: "For a floor that takes the card over the phone, not at a counter.",
        applyHref: apply("/apply?vertical=call-centers"),
        faq: true,
        image: "/assets/home/home-call-centers.webp",
        alt: "Call center agents wearing headsets",
        painTitle: "The card is on the phone",
        pain: `<p>The agent needs a virtual terminal, an invoice, or a payment link while the caller is still on the line. A counter swipe account is the wrong file for that.</p>`,
        story: `<h2>What this application includes</h2>
        <p>Phone acceptance: a virtual terminal, an invoice, a QR code, and payment links. Online checkout can be added if you also run a cart. PaycoreOS resells the Authorize.Net gateway and the NMI gateway. They are gateways, not processors. Choosing one does not tell you which company receives the file.</p>
        <h2>Files the form will not skip</h2>
        <ul class="plain">
          <li>Agreements the call center uses.</li>
          <li>Scripts the agents read.</li>
          <li>Articles of incorporation or organization.</li>
        </ul>`,
        chargebacks: true,
      });
    case "/ecommerce":
      return offerPage(apply, {
        eyebrow: "Online stores",
        h1: "Gateway, checkout, and chargeback defense for online stores",
        sub: "For a store that takes the card on the website, and wants a dispute tool before the chargeback.",
        applyHref: apply("/apply?vertical=ecommerce"),
        calculator: true,
        params: url.searchParams,
        image: "/assets/home/home-ecommerce.webp",
        alt: "Boxes packed for an online store",
        painTitle: "Checkout, then the chargeback",
        pain: `<p>The store needs a gateway or hosted checkout, and a way to answer an order the cardholder does not recognize. Recurring billing is on the same form if you bill again.</p>`,
        story: `<h2>The gateway</h2>
        <p>PaycoreOS resells the Authorize.Net gateway and the NMI gateway. A gateway sends the payment. It is not a processor, and choosing one does not tell you which company receives the file.</p>
        <p>The form also asks about the cart, a virtual terminal, invoices, and the website. If most sales are not in person, it asks for a login so the review can see the store.</p>
        <h2>Dispute tools</h2>
        ${TOOLS}`,
      });
    case "/retail":
      return offerPage(apply, {
        eyebrow: "Retail",
        h1: "In-person processing and POS for retail",
        sub: "For a counter, a handheld, or tap to pay on the floor.",
        applyHref: apply("/apply?vertical=retail"),
        calculator: true,
        params: url.searchParams,
        image: "/assets/home/home-retail.webp",
        alt: "Retail counter with folded goods and a card reader",
        painTitle: "The line at the counter",
        pain: `<p>The card is taken where the goods are. A counter terminal, a handheld, or tap to pay on a phone. Phone or online can be added if you also sell that way.</p>`,
        story: `<h2>What you can ask for</h2>
        <p>In-person cards. Bank payments if you want them. EBT, and an FNS number if you take EBT.</p>
        <p>A Clover terminal you already own can be connected. PaycoreOS does not ship a new Clover unit. The portal shows the choice you made, such as handheld or counter. It does not name a supplier.</p>`,
      });
    case "/restaurants":
      return offerPage(apply, {
        eyebrow: "Restaurants",
        h1: "Restaurant processing and handheld checkout",
        sub: "For a table or a counter, where the card is taken next to the guest.",
        applyHref: apply("/apply?vertical=restaurants"),
        calculator: true,
        params: url.searchParams,
        image: "/assets/home/home-restaurants.webp",
        alt: "Server holding a handheld card reader in a restaurant",
        painTitle: "Checkout where the guest is sitting",
        pain: `<p>A handheld at the table, or a terminal at the counter. The same application as every other business. You say how the card is taken.</p>`,
        story: `<h2>At the table or the counter</h2>
        <p>A handheld, a counter terminal, or tap to pay. A Clover terminal you already own can be connected. PaycoreOS does not ship a new Clover unit. If you take EBT, the form asks for the FNS number.</p>`,
      });
    case "/switching":
      return offerPage(apply, {
        eyebrow: "Already processing",
        h1: "Already processing? Bring your statement.",
        sub: "For a call center, online store, retailer, or restaurant that already accepts cards.",
        applyHref: apply("/apply?buyer=existing"),
        calculator: true,
        review: true,
        params: url.searchParams,
        image: "/assets/home/home-take-payment.webp",
        alt: "Hand tapping a card on an unbranded reader",
        painTitle: "The statement is the file",
        pain: `<p>Bring the processing statement with the application. PaycoreOS reads it with the rest of the file. We don't publish fixed rates. Your rate depends on underwriting. The calculator uses an example rate to show potential savings.</p>`,
        story: `<h2>Choose the business</h2>
        <div class="card-grid">
          ${["call-centers", "ecommerce", "retail", "restaurants"]
            .map((value) => `<a class="card tilt" href="${esc(apply(`/apply?vertical=${value}&buyer=existing`))}"><h3>${categoryLabel(value)}</h3><p>I already accept cards.</p></a>`)
            .join("")}
        </div>`,
      });
    case "/declined":
      return offerPage(apply, {
        eyebrow: "Declined by a bank",
        h1: "Declined by a big bank?",
        sub: "PaycoreOS still submits the application. Most underwriting decisions within 24–72 business hours. That is not a promise of approval.",
        applyHref: apply("/apply?declined=1"),
        faq: true,
        image: "/assets/home/home-declined.webp",
        alt: "Shop owner holding a plain envelope",
        painTitle: "The bank said no",
        pain: `<p>A decline from a big bank does not close the PaycoreOS application. You still choose the business. The form asks which bank, and you may upload the notice. The notice is optional. That is not a promise of approval.</p>`,
        story: `<h2 id="business">Choose the business</h2>
        <p>The application is still for a call center, an online store, retail, a restaurant, or dispute defense.</p>
        <div class="card-grid">
          <a class="card tilt" href="${esc(apply("/apply?vertical=call-centers&declined=1"))}"><h3>Call center</h3><p>Card-not-present processing.</p></a>
          <a class="card tilt" href="${esc(apply("/apply?vertical=ecommerce&declined=1"))}"><h3>Online store</h3><p>Gateway and checkout.</p></a>
          <a class="card tilt" href="${esc(apply("/apply?vertical=retail&declined=1"))}"><h3>Retail</h3><p>In-person processing and POS.</p></a>
          <a class="card tilt" href="${esc(apply("/apply?vertical=restaurants&declined=1"))}"><h3>Restaurant</h3><p>Restaurant processing and handheld checkout.</p></a>
          <a class="card tilt" href="${esc(apply("/apply?category=dispute-defense&declined=1"))}"><h3>Dispute defense</h3><p>For a business that already accepts cards. This does not open a processing account.</p></a>
        </div>`,
      });
    case "/startups":
      return offerPage(apply, {
        eyebrow: "New businesses",
        h1: "First merchant account for a new business",
        sub: "For a call center, online store, retailer, or restaurant that has not taken cards yet.",
        applyHref: apply("/apply?buyer=first"),
        image: "/assets/home/home-pos.webp",
        alt: "Unbranded counter terminal and handheld reader",
        painTitle: "No processing statements yet",
        pain: `<p>A first account still needs a legal entity, a business bank account, and an owner ID. You do not need card statements if you have never accepted cards. The fee is not an approval.</p>`,
        story: `<h2>Before you start</h2>
        <ul class="plain">
          <li>A legal entity.</li>
          <li>A business bank account.</li>
          <li>An owner ID.</li>
        </ul>
        <p>Bank statements, formation papers, a photo ID, and a voided check or bank letter are on the form.</p>
        <div class="card-grid">
          ${["call-centers", "ecommerce", "retail", "restaurants"]
            .map((value) => `<a class="card tilt" href="${esc(apply(`/apply?vertical=${value}&buyer=first`))}"><h3>${categoryLabel(value)}</h3><p>This is my first merchant account.</p></a>`)
            .join("")}
        </div>`,
      });
    case "/dispute-defense":
      return offerPage(apply, {
        eyebrow: "Dispute defense",
        h1: "Dispute defense for businesses that already accept cards",
        sub: "For a business that already accepts cards and wants Visa and Mastercard dispute tools. This does not open a new processing account.",
        applyHref: apply("/apply?category=dispute-defense"),
        faq: true,
        image: "/assets/home/home-dispute.webp",
        alt: "Business owner reviewing dispute paperwork",
        painTitle: "The chargeback on cards you already take",
        pain: `<p>This file is for dispute tools on the account you already have. It asks for the MID and the CAID. It does not open a processing account, and it does not tell you which company enrolls the tools.</p>`,
        story: `<h2>What the form asks</h2>
        <ul class="plain">
          <li>Legal business name, contact, phone, email, and business address.</li>
          <li>Confirmation that you already accept cards.</li>
          <li>Your current processor and the descriptor customers see.</li>
          <li>Your merchant ID (MID) and card acceptor ID (CAID).</li>
          <li>Your website.</li>
          <li>Which tools you want.</li>
          <li>Processing statements or chargeback reports, if you have them. Those files are optional.</li>
        </ul>
        <h2>Tools</h2>
        ${TOOLS}
        <p>If the business is also a call center, the form requires agreements, scripts, and articles of incorporation or organization. A processing application is not on this form. After you enroll, the merchant portal can offer one. You do not have to take it.</p>`,
        boarding: false,
      });
    case "/services":
      return servicesPage(apply, url.searchParams);
    case "/about":
      return aboutPage(apply);
    case "/contact":
      return contactMain(url, { received: contactReceived });
    case "/application-fee":
      return `${pageHero({
        eyebrow: "Application fee",
        h1: "The $39 application fee",
        lede: "The fee is $39. It is the same for call centers, online stores, retail, restaurants, businesses that already process, new businesses, and dispute defense.",
        aside: `<div class="hero-card price-card">
          <p class="hero-index-label">Application fee</p>
          <p class="price">$39</p>
          <p>The fee is not collected until the fee account is ready.</p>
        </div>`,
      })}
      <section class="section">
        <div class="container story">
          ${storyRows(`<h2>When it is charged</h2>
          <p>After the form is complete, and only after you have seen the fee language. Not before the form. The pay button on the application is off. If you do not see a way to pay, we are not charging you. The fee is not collected until the fee account is ready.</p>
          <h2>When it is not refunded</h2>
          <ul class="dash">
            <li>You are declined.</li>
            <li>You stop responding.</li>
            <li>You cancel after we are able to submit the application.</li>
            <li>We ask for a document or an answer we need in order to review or submit, and you do not provide it.</li>
          </ul>
          <p>Not sending that document or answer is the same as stopping. If we make the request and you do not respond for 10 business days, that counts as you stopping, and the fee is not refunded.</p>
          <h2>When it is refunded</h2>
          <p>Only when we cannot submit for a reason on our side. We make that refund within 10 business days after it is clear we cannot submit. A decline is not a refund.</p>
          <p>The full terms are on the <a href="/terms">terms page</a>. Customer payments for your business are not taken through this fee.</p>`)}
        </div>
      </section>
      <section class="section alt">
        <div class="container">
          <div class="svc-fee flush reveal">
            <div>
              <h2>The fee language</h2>
              <p><a href="${esc(apply("/contact"))}">Questions about the fee?</a> Book an appointment if you want to talk it through.</p>
              <div class="hero-actions start">
                <a class="btn-p" href="${esc(apply("/apply"))}">Apply ${ARROW}</a>
                <a class="btn-s" href="${esc(apply("/book"))}">Book an appointment</a>
              </div>
            </div>
            ${feeBox()}
          </div>
        </div>
      </section>`;
    default:
      return null;
  }
}

const SVC_ICONS: Record<string, string> = {
  take: `<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>`,
  bill: `<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>`,
  gateway: `<path d="M4 8h13l-3-3M20 16H7l3 3"/>`,
  person: `<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 7h6M9 17h6"/><circle cx="12" cy="12" r="1.6"/>`,
  pricing: `<path d="M3.5 12.5 11.5 4.5H19.5V12.5L11.5 20.5Z"/><circle cx="15.5" cy="8.5" r="1.4"/>`,
  defense: `<path d="M12 3 19 6v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6Z"/><path d="m9 12 2 2 4-4"/>`,
  clock: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>`,
  file: `<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>`,
};

function svcIcon(name: string): string {
  return `<span class="svc-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SVC_ICONS[name]}</svg></span>`;
}

const SERVICES_INDEX: readonly (readonly [string, string])[] = [
  ["take", "Take the payment"],
  ["bill", "Bill again"],
  ["gateway", "Authorize.Net gateway and NMI gateway"],
  ["person", "In person"],
  ["pricing", "Pricing programs"],
  ["defense", "Dispute defense"],
];

function servicesPage(apply: (href: string) => string, params: URLSearchParams): string {
  return `${pageHero({
    eyebrow: COMPANY,
    h1: "Merchant processing, gateways, point of sale, and dispute defense",
    lede: "Capabilities only. We match the account, the gateway or terminal, and dispute defense to the way you take payments. We don't publish fixed rates. Your rate depends on underwriting. The calculator uses an example rate to show potential savings.",
    actions: `<a class="btn-p btn-lg" href="${esc(apply("/apply"))}">Apply ${ARROW}</a><a class="btn-s btn-lg" href="${esc(apply("/book"))}">Book an appointment</a>`,
    aside: `<nav class="hero-index" aria-label="On this page">
      <p class="hero-index-label">On this page</p>
      <ol>${SERVICES_INDEX.map(([id, label]) => `<li><a class="hero-index-link" href="#svc-${id}">${svcIcon(id)}<span>${label}</span></a></li>`).join("")}</ol>
    </nav>`,
  })}
  <section class="section alt">
    <div class="container">
      <div class="svc-grid">
        <article class="svc-card tilt reveal" id="svc-take">
          ${svcIcon("take")}<h2>Take the payment</h2>
          <p>Card payments in person, online, and by phone. Bank payments (ACH). A virtual terminal. A payment gateway and hosted checkout. Payment links.</p>
        </article>
        <article class="svc-card tilt reveal" id="svc-bill">
          ${svcIcon("bill")}<h2>Bill again</h2>
          <p>Invoices by email or text. Recurring and subscription billing. Card on file.</p>
        </article>
        <article class="svc-card wide tilt reveal" id="svc-gateway">
          ${svcIcon("gateway")}<h2>Authorize.Net gateway and NMI gateway</h2>
          <p>PaycoreOS offers both gateways and is a reseller of both. They are for call centers and online stores, where a gateway is the product. A gateway is not a processor. Choosing Authorize.Net or NMI does not name the company that receives your application. We do not tell you which company that is.</p>
        </article>
        <article class="svc-card tilt reveal" id="svc-person">
          ${svcIcon("person")}<h2>In person</h2>
          <p>Counter terminal, handheld terminal, and tap to pay on a phone. A Clover terminal the business already owns can be connected. PaycoreOS does not ship a new Clover unit.</p>
        </article>
        <article class="svc-card tilt reveal" id="svc-pricing">
          ${svcIcon("pricing")}<h2>Pricing programs</h2>
          <p>Surcharging and dual pricing are programs a business can ask about. No percent is quoted here.</p>
        </article>
        <article class="svc-card wide ink reveal" id="svc-defense">
          <div>
            ${svcIcon("defense")}<h2>Dispute defense</h2>
            <p>Dispute defense is its own service for a business that already accepts cards. It is not a substitute for a processing application, and it does not open one.</p>
            <p><a class="text-link" href="${esc(apply("/dispute-defense"))}">Dispute defense for businesses that already accept cards ${ARROW}</a></p>
          </div>
          ${TOOLS}
        </article>
      </div>
      <div class="svc-fee reveal">
        <div>
          <h2>The application fee</h2>
          <p><a class="text-link" href="${esc(apply("/application-fee"))}">How the $39 fee works ${ARROW}</a></p>
        </div>
        ${feeBox()}
      </div>
    </div>
  </section>
  ${savingsCalculator({ apply, applyHref: apply("/apply"), params })}
  ${statementReview(apply)}
  ${highRiskFaq({ bookHref: apply("/book"), alt: true })}
  ${ctaBand(apply, { title: "Start the application", applyHref: apply("/apply"), fee: false })}`;
}

function aboutPage(apply: (href: string) => string): string {
  return `${pageHero({
    eyebrow: COMPANY,
    h1: "About PaycoreOS",
    lede: `${COMPANY} is run by a team that has been at this since 2013. The work is the same shape it has always been: get the account approved, then defend it so the account stays open.`,
    actions: `<a class="btn-p btn-lg" href="${esc(apply("/apply"))}">Apply ${ARROW}</a><a class="btn-s btn-lg" href="${esc(apply("/book"))}">Book an appointment</a>`,
    aside: `<div class="hero-card">
      <p class="hero-index-label">Office</p>
      <p class="hero-card-lead">${COMPANY}</p>
      <p>${STREET}<br>${LOCALITY}</p>
      <p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
    </div>`,
  })}
  <section class="proof-band section tight">
    <div class="container proof-inner reveal">
      <p class="proof-lead"><span class="mono">${count(98, { suffix: "%" })}</span> boarding success across hundreds of applications since 2013.</p>
      <div><p>That figure counts boarding outcomes on applications the team handled in that period. It is not a promise that the next application is approved.</p></div>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="section-head reveal"><p class="eyebrow">How the work is done</p><h2>Approved, then defended</h2></div>
      <div class="svc-grid three">
        <article class="svc-card tilt reveal">
          ${svcIcon("clock")}<h3>Underwriting pace</h3>
          <p>Most files get an underwriting answer within 24 to 72 business hours. That is the usual pace. It is not a promise that yours will, and it is not a promise that the answer will be yes.</p>
        </article>
        <article class="svc-card tilt reveal">
          ${svcIcon("gateway")}<h3>Gateways</h3>
          <p>For phone payments and online checkout, PaycoreOS resells the Authorize.Net gateway and the NMI gateway. Those are gateways, not the company that underwrites the account.</p>
        </article>
        <article class="svc-card tilt reveal">
          ${svcIcon("file")}<h3>A file for your business</h3>
          <p>There is no one-size-fits-all account. The form asks how you take payments. A person submits the file. The merchant portal never names the company that received it.</p>
        </article>
      </div>
    </div>
  </section>
  ${ctaBand(apply, { title: "Start the application", applyHref: apply("/apply") })}`;
}

type Business = {
  slug: string;
  href: string;
  image: string;
  alt: string;
  name: string;
  copy: string;
  cta: string;
  tagsLabel: string;
  tags: string[];
};

const BUSINESSES: Business[] = [
  {
    slug: "call-centers",
    href: "/call-centers",
    image: "/assets/home/home-call-centers.webp",
    alt: "Call center agents wearing headsets",
    name: "Call centers",
    copy: "Take card payments over the phone, with a virtual terminal and invoicing.",
    cta: "Explore call centers",
    tagsLabel: "What you can ask for",
    tags: ["Virtual terminal", "Invoices", "Payment links", "QR code", "Authorize.Net or NMI gateway", "Visa and Mastercard dispute tools"],
  },
  {
    slug: "ecommerce",
    href: "/ecommerce",
    image: "/assets/home/home-ecommerce.webp",
    alt: "Boxes packed for an online store",
    name: "Online stores",
    copy: "Add a gateway, checkout, and chargeback defense for the store.",
    cta: "Explore online stores",
    tagsLabel: "What you can ask for",
    tags: ["Authorize.Net or NMI gateway", "Hosted checkout", "Recurring billing", "Virtual terminal", "Invoices", "Dispute tools"],
  },
  {
    slug: "retail",
    href: "/retail",
    image: "/assets/home/home-retail.webp",
    alt: "Retail counter with folded goods and a card reader",
    name: "Retail",
    copy: "Take cards at the counter, on a handheld, or with tap to pay.",
    cta: "Explore retail",
    tagsLabel: "What you can ask for",
    tags: ["Counter terminal", "Handheld", "Tap to pay on a phone", "Bank payments", "EBT", "Connect a Clover you already own"],
  },
  {
    slug: "restaurants",
    href: "/restaurants",
    image: "/assets/home/home-restaurants.webp",
    alt: "Server holding a handheld card reader in a restaurant",
    name: "Restaurants",
    copy: "Check out at the table or the counter with a handheld.",
    cta: "Explore restaurants",
    tagsLabel: "What you can ask for",
    tags: ["Handheld at the table", "Counter terminal", "Tap to pay", "Connect a Clover you already own", "EBT"],
  },
  {
    slug: "dispute-defense",
    href: "/dispute-defense",
    image: "/assets/home/home-dispute.webp",
    alt: "Business owner reviewing dispute paperwork",
    name: "Dispute defense",
    copy: "For a business that already accepts cards and wants dispute tools.",
    cta: "Explore dispute defense",
    tagsLabel: "Dispute tools you can add",
    tags: ["Visa Order Insight", "Rapid Dispute Resolution", "Cardholder Dispute Resolution Network", "Resolve", "Compelling Evidence 3.0", "Mastercard Ethoca Alerts", "Ethoca Consumer Clarity"],
  },
  {
    slug: "declined",
    href: "/declined",
    image: "/assets/home/home-declined.webp",
    alt: "Shop owner holding a plain envelope",
    name: "Declined by a big bank",
    copy: "A bank decline does not stop the PaycoreOS application.",
    cta: "Explore bank declines",
    tagsLabel: "You can still apply as",
    tags: ["Call center", "Online store", "Retail", "Restaurant", "Dispute defense"],
  },
];

function businessSwitcher(apply: (href: string) => string): string {
  const total = String(BUSINESSES.length).padStart(2, "0");
  const tabs = BUSINESSES.map(
    (b, i) => `<li><a class="biz-tab${i === 0 ? " is-active" : ""}" id="biz-tab-${b.slug}" href="${esc(apply(b.href))}" data-biz-tab="${b.slug}"><span class="biz-num mono" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><span class="biz-name">${esc(b.name)}</span>${ARROW}</a></li>`,
  ).join("");
  const panels = BUSINESSES.map(
    (b, i) => `<div class="biz-panel${i === 0 ? " is-active" : ""}" id="biz-panel-${b.slug}" data-biz-panel="${b.slug}">
          <div class="biz-media">
            <img ${picture(b.image, "(max-width: 960px) 92vw, 760px")} alt="${esc(b.alt)}" width="960" height="720" loading="lazy" decoding="async">
            <span class="biz-meta mono" aria-hidden="true"><b>${String(i + 1).padStart(2, "0")}</b> / ${total}<span>${esc(b.href)}</span></span>
          </div>
          <div class="biz-body">
            <h3>${esc(b.name)}</h3>
            <p class="biz-copy">${esc(b.copy)}</p>
            <p class="biz-label mono" id="biz-label-${b.slug}">${esc(b.tagsLabel)}</p>
            <ul class="biz-tags" aria-labelledby="biz-label-${b.slug}">${b.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
            <a class="btn-p biz-cta" href="${esc(apply(b.href))}">${esc(b.cta)} ${ARROW}</a>
          </div>
        </div>`,
  ).join("");
  return `<div class="biz on-dark reveal" data-biz>
        <div class="biz-nav">
          <div class="biz-nav-head"><span class="biz-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="mono" aria-hidden="true">Businesses · ${total}</span></div>
          <ul class="biz-tabs" data-biz-tabs aria-label="Business types">${tabs}</ul>
          <p class="biz-nav-foot">The same application for every business. You say how the card is taken.</p>
        </div>
        <div class="biz-stage">${panels}</div>
      </div>`;
}

function productBlock(visual: string, tone: string, title: string, href: string, copy: string, wide = false): string {
  return `<article class="product tilt reveal${wide ? " wide" : ""}">
    <div class="product-visual ${tone}" aria-hidden="true">${visual}</div>
    <div class="product-body">
      <h3><a href="${esc(href)}">${esc(title)}</a></h3>
      <p>${esc(copy)}</p>
    </div>
  </article>`;
}

const NFC = `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12M15.5 3.5a12 12 0 0 1 0 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;

const VISUAL_TAKE = `<div class="ui">
  <div class="ui-card">
    <div class="ui-title">New payment <span class="ui-tag">Virtual terminal</span></div>
    <div class="ui-seg"><span>In person</span><span>Online</span><span class="on">Phone</span></div>
    <div class="ui-field"><span>Card number</span><span>•••• ••••</span></div>
    <div class="ui-field"><span>Expiry · CVC</span><span>•• / ••</span></div>
    <span class="ui-btn">Take payment</span>
  </div>
</div>`;

const VISUAL_BILL = `<div class="ui">
  <div class="ui-card">
    <div class="ui-title">Invoice <span class="ui-tag">Recurring</span></div>
    <div class="ui-line w80"></div><div class="ui-line w60"></div><div class="ui-line w40"></div>
    <div class="ui-seg two gap-top"><span class="on">Email</span><span>Text</span></div>
    <div class="ui-row gap-top-sm"><span>Card on file</span><span class="ui-toggle on"></span></div>
    <span class="ui-btn">Send invoice</span>
  </div>
</div>`;

const VISUAL_POS = `<div class="ui-terminal">
  <div class="scr"><small>Handheld</small><b>Tap to pay</b><div class="nfc">${NFC}</div></div>
  <div class="keys"><i></i><i></i><i></i><i></i><i></i><i></i></div>
</div>`;

const VISUAL_DEFENSE = `<div class="ui">
  <div class="ui-card">
    <div class="ui-title">Dispute tools <span class="ui-tag ink">Visa · Mastercard</span></div>
    <div class="ui-row"><span>Visa Order Insight</span><span class="ui-toggle on"></span></div>
    <div class="ui-row"><span>Rapid Dispute Resolution</span><span class="ui-toggle on"></span></div>
    <div class="ui-row"><span>Mastercard Ethoca Alerts</span><span class="ui-toggle on"></span></div>
    <div class="ui-row"><span>Compelling Evidence 3.0</span><span class="ui-toggle"></span></div>
  </div>
</div>`;

const VISUAL_GATEWAY = `<div class="ui">
  <div class="ui-card">
    <div class="ui-title">Hosted checkout <span class="ui-tag">Gateway</span></div>
    <div class="ui-seg two"><span class="on">Authorize.Net</span><span>NMI</span></div>
    <div class="ui-field"><span>Name on card</span><span></span></div>
    <div class="ui-field"><span>Card number</span><span>•••• ••••</span></div>
    <span class="ui-btn lime">Checkout</span>
  </div>
</div>`;

function homePage(apply: (href: string) => string, params: URLSearchParams): string {
  return `<header class="hero-home">
    <div class="hero-home-copy">
      <p class="hero-pill rise"><b>Experience since 2013</b><span>Merchant processing</span></p>
      <h1 class="rise rise-1">Payments infrastructure that accepts, settles and defends.</h1>
      <p class="home-sub rise rise-2">Processing, point of sale, and dispute defense for call centers, online stores, retailers, and restaurants. Already processing, just starting, or declined by a big bank.</p>
      <div class="home-cta rise rise-3">
        <a class="btn-p btn-lg" href="${esc(apply("/apply"))}">Apply ${ARROW}</a>
        <a class="btn-s btn-lg" href="${esc(apply("/book"))}">Book an appointment</a>
      </div>
      <p class="home-fee rise rise-3">The application fee is $39.</p>
      ${trustRow()}
      <ul class="hero-chips rise rise-3" aria-label="Service status">
        <li>${lightChip("Underwriting: live", "live")}</li>
        <li>${lightChip("Merchant portal: live", "live")}</li>
        <li>${lightChip("Gateway: Authorize.Net or NMI", "idle")}</li>
      </ul>
    </div>
    <div class="hero-visual settle">
      ${heroDashboard(new Date())}
      <p class="dash-caption"><span class="demo-tag">Example data</span> A live demo of the PaycoreOS merchant dashboard. The business and every figure are examples, not a real merchant.</p>
    </div>
    <div class="hero-base"></div>
  </header>
  <section class="section after-hero">
    <div class="container">
      <div class="section-head reveal"><p class="eyebrow">Solutions</p><h2>Choose the business</h2></div>
      ${businessSwitcher(apply)}
      <p class="home-also reveal"><span>Already processing? <a href="${esc(apply("/switching"))}">Bring your statement.</a></span> <span>New business? <a href="${esc(apply("/startups"))}">Open a first merchant account.</a></span></p>
    </div>
  </section>
  <section class="section alt home-products">
    <div class="container">
      <div class="section-head reveal"><p class="eyebrow">Products</p><h2>What you can add</h2></div>
      <div class="bento">
        ${productBlock(VISUAL_TAKE, "mist", "Take the payment", apply("/services"), "Cards in person, online, and by phone. Bank payments, a virtual terminal, and payment links.", true)}
        ${productBlock(VISUAL_BILL, "", "Bill again", apply("/services"), "Send an invoice by email or text, bill on a schedule, and keep a card on file.", true)}
        ${productBlock(VISUAL_POS, "dark", "In-person point of sale", apply("/retail"), "A counter terminal, a handheld, or tap to pay on a phone. A Clover terminal you already own can be connected.")}
        ${productBlock(VISUAL_DEFENSE, "lime", "Dispute defense", apply("/dispute-defense"), "Visa and Mastercard dispute tools for a business that already accepts cards. This does not open a new processing account.")}
        ${productBlock(VISUAL_GATEWAY, "mist", "Authorize.Net and NMI", apply("/services"), "PaycoreOS resells the Authorize.Net gateway and the NMI gateway for checkout and hosted payments.")}
      </div>
    </div>
  </section>
  ${savingsCalculator({ apply, applyHref: apply("/apply"), params })}
  ${statementReview(apply)}
  <section class="section alt">
    <div class="container">
      <div class="section-head reveal"><p class="eyebrow">Process</p><h2>How it works</h2></div>
      ${STEPS(apply)}
      <dl class="fact-row reveal">
        <div><dt>Experience since</dt><dd class="mono">${count(2013, { from: 2000 })}</dd></div>
        <div><dt>Business hours for most underwriting decisions. Not a promise of approval.</dt><dd class="mono">${count(24)}–${count(72)}</dd></div>
        <div><dt>Application fee</dt><dd class="mono">${count(39, { prefix: "$" })}</dd></div>
        <div><dt>Minutes for the call that goes over the file</dt><dd class="mono">${count(20)}</dd></div>
      </dl>
    </div>
  </section>
  ${ctaBand(apply, { title: "Start the application", applyHref: apply("/apply") })}`;
}

function STEPS(apply: (href: string) => string): string {
  return `<ol class="step-list" data-steps>
        <li><h3>Tell us how you take payments</h3><p>The form matches the business. You say what you sell and how the card is taken.</p></li>
        <li><h3>We review the file</h3><p>Most underwriting decisions within 24–72 business hours. That is the usual pace. It is not a promise of approval.</p></li>
        <li><h3>We call you</h3><p>PaycoreOS calls to go over the file. The call is about 20 minutes. <a href="${esc(apply("/book"))}">Book an appointment</a>.</p></li>
      </ol>`;
}

function count(n: number, opts: { from?: number; prefix?: string; suffix?: string } = {}): string {
  const text = `${opts.prefix ?? ""}${n}${opts.suffix ?? ""}`;
  return `<span class="count" data-count="${n}"${opts.from !== undefined ? ` data-from="${opts.from}"` : ""}${opts.prefix ? ` data-prefix="${esc(opts.prefix)}"` : ""}${opts.suffix ? ` data-suffix="${esc(opts.suffix)}"` : ""}>${esc(text)}</span>`;
}

function lightChip(label: string, tone: string): string {
  return `<span class="light-chip is-${tone}"><i aria-hidden="true"></i><span>${esc(label)}</span></span>`;
}

function options(list: readonly (readonly [string, string])[], selected: string): string {
  return list
    .map(([key, label]) => `<option value="${esc(key)}"${key === selected ? " selected" : ""}>${esc(label)}</option>`)
    .join("");
}

export function contactMain(
  url: URL,
  state: { received?: boolean; booked?: boolean; errors?: string[]; values?: Record<string, string> },
): string {
  const values = state.values || {};
  const showCall = values.topic === "call";
  const errors = state.errors?.length
    ? `<div class="errors" role="alert"><p>Fix the form before it can be sent.</p><ul>${state.errors.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div>`
    : "";
  const booked = url.searchParams.get("booked") === "1" || state.booked;
  const received = state.received
    ? '<p class="ok" role="status">We saved your message. Email from this site is not being sent yet. If you need an answer sooner, <a href="/book">book an appointment</a>.</p>'
    : "";
  const bookedNote = booked ? '<p class="ok" role="status">PaycoreOS will call. The call is about 20 minutes.</p>' : "";
  return `${pageHero({
    eyebrow: "Contact",
    h1: "Contact PaycoreOS",
    lede: "Send one message. Choose a reason. If you want PaycoreOS to call about the file, pick that reason. To choose the time yourself, book an appointment.",
  })}
  <section class="section">
    <div class="container contact-grid">
      <div class="form-card">
        <h2>Send a message</h2>
        ${received}
        ${bookedNote}
        ${errors}
        <form id="contact-form" class="stack-form" method="post" action="/contact">
          <div class="form-row">
            <label>Name<input name="name" required autocomplete="name" value="${esc(values.name || "")}"></label>
            <label>Email<input name="email" type="email" required autocomplete="email" value="${esc(values.email || "")}"></label>
          </div>
          <div class="form-row">
            <label>Phone<input name="phone" type="tel" autocomplete="tel" value="${esc(values.phone || "")}"${showCall ? " required" : ""}></label>
            <label>Reason
              <select name="topic" required>
                <option value="">Choose</option>
                ${options(CONTACT_TOPICS, values.topic || "")}
              </select>
            </label>
          </div>
          <fieldset id="call-fields" class="call-fields"${showCall ? "" : " hidden"}>
            <label>What do you sell?
              <select name="sells"${showCall ? " required" : ""}>
                <option value="">Choose</option>
                ${options(CALL_SELLS, values.sells || "")}
              </select>
            </label>
            <label>Already taking cards, or did a bank decline the file?
              <select name="card_status"${showCall ? " required" : ""}>
                <option value="">Choose</option>
                ${options(CALL_CARD, values.card_status || "")}
              </select>
            </label>
            <label>Rough monthly card volume
              <select name="monthly_volume"${showCall ? " required" : ""}>
                <option value="">Choose</option>
                ${options(CALL_VOLUME, values.monthly_volume || "")}
              </select>
            </label>
          </fieldset>
          <label>Message<span class="help">Required unless you are requesting a call.</span><textarea name="message"${showCall ? "" : " required"}>${esc(values.message || "")}</textarea></label>
          <div><button class="btn-p btn-lg" type="submit">${showCall ? "Request a call" : "Send message"}</button></div>
        </form>
      </div>
      <aside class="contact-side">
        <section id="book" class="book-card">
          <h2>Want a set time?</h2>
          <p>Book an appointment and pick an open time on the PaycoreOS booking page.</p>
          <a class="btn-p btn-lg" href="/book">Book an appointment ${ARROW}</a>
        </section>
        <div class="contact-facts">
          <div class="contact-phone"><p class="k">Phone</p><a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></div>
          <div><p class="k">Email</p><a href="mailto:${EMAIL}">${EMAIL}</a></div>
          <div><p class="k">Address</p><span>${COMPANY}<br>${STREET}<br>${LOCALITY}</span></div>
        </div>
      </aside>
    </div>
  </section>
  <script src="/contact.js" defer></script>`;
}

export function seoOrThrow(path: string): PageSeo {
  const seo = pageSeo(path);
  if (!seo) throw new Error(`missing seo for ${path}`);
  return seo;
}

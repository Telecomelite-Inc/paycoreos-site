import { ADDRESS, COMPANY, EMAIL, LOCALITY, STREET } from "./config";
import { pageHero } from "./layout";

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/&amp;|\$/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function legalPage(opts: { title: string; effective: string; intro: string; body: string }): string {
  const toc: [string, string][] = [];
  const body = opts.body.replace(/<h2>(.*?)<\/h2>/g, (_, text: string) => {
    const id = slug(text);
    toc.push([id, text]);
    return `<h2 id="${id}">${text}</h2>`;
  });
  const list = `<ol>${toc.map(([id, text]) => `<li><a href="#${id}">${text}</a></li>`).join("")}</ol>`;
  return `${pageHero({
    eyebrow: COMPANY,
    h1: opts.title,
    lede: opts.intro,
    extra: `<p class="legal-effective">${opts.effective}</p>
    <p class="legal-meta"><span>${ADDRESS}</span><a href="mailto:${EMAIL}">${EMAIL}</a><a href="/contact">Contact page</a></p>`,
  })}
  <section class="section legal-section">
    <div class="container legal-layout">
      <nav class="legal-toc" aria-label="On this page"><p class="legal-toc-label">On this page</p>${list}</nav>
      <details class="legal-toc-mobile"><summary>On this page</summary>${list}</details>
      <article class="prose legal">${body}</article>
    </div>
  </section>`;
}

export function privacyHtml(): string {
  return legalPage({
    title: "Privacy policy",
    effective: "Effective October 23, 2026. Last updated December 15, 2026: appointments are booked on Google Calendar, and the contact and recording language changed to match.",
    intro: "This page says what we collect when you use paycoreos.com, what we do with it, and what we do not do with it. The application fee is covered in the terms, not here.",
    body: `  <h2>Who we are</h2>
  <p>PaycoreOS is operated by ${COMPANY}. When this policy says "we," it means that company. The address and email above, and the phone on the contact page, are the ones to use. The address is a public business address.</p>
  <h2>The application</h2>
  <p>When you apply, we collect what you type and what you upload.</p>
  <p>That includes your name, the business name, contact details, address, tax information you choose to enter, how you take payments, and the category you pick (call center, online store, retail, restaurant, or dispute defense). It includes whether you already accept cards or this is your first account.</p>
  <p>If you apply only for dispute defense, we also collect the name of the processor you use today, your merchant ID (MID), your card acceptor ID (CAID), the descriptor your customers see on their card statement, your website, which Visa and Mastercard tools you ask for, and any processing statements or chargeback reports you upload. That processor name is yours. It is not the company we use, and we do not show you which company we use.</p>
  <p>It includes files you upload. For a call center, the form requires agreements, scripts, and articles of incorporation or organization. Other verticals may ask for a photo ID, a voided check or bank letter, bank statements, processing statements, and formation papers. If we later ask for another file, that file is part of the same application.</p>
  <p>We use this to review the business and to submit the application. We choose the company that receives the file. We do not tell you which one has it. We do not put that company's name in your portal, in your status emails, or in ticket replies.</p>
  <p>We do not sell the application. We do not upload the application, the files, the processor name you gave us, the descriptor, the MID, the CAID, or your contact list into Meta, Google, or LinkedIn as an ad audience.</p>
  <h2>The merchant portal, tickets, and email</h2>
  <p>After you apply, the portal shows a timeline, lets you upload more files, and lets you open a ticket.</p>
  <p>If you write to us, or we write to you, we keep that message. That includes tickets and email about the application.</p>
  <p>When something on your timeline changes in a way you are meant to see, we email you from an address on our domain, paycoreos.com. Notes our staff keep for themselves are not emailed and do not show on your timeline. Email delivery is marked and stored. It is sent when the inbox is ready.</p>
  <h2>Contact messages and appointments</h2>
  <p>If you use the contact form, we store your name, email, phone if you enter one, the reason you chose, and your message. A request for a call also stores what you sell, whether you already take cards or a bank declined the file, and a rough monthly card volume.</p>
  <p>Appointments are booked on our Google Calendar booking page, which opens in a new tab. You give your name, email, phone, and any note on that page, and the booking goes to our calendar. Google runs that page, and Google's privacy policy covers what Google collects there.</p>
  <p>By booking a time, sending a contact message, or submitting the application, you agree that PaycoreOS may contact you by phone or email about that request.</p>
  <p>We do not record calls unless we ask at the start of the call and you agree.</p>
  <h2>The $39 fee</h2>
  <p>If you pay the application fee, the payment company that runs checkout receives the card details. We receive the result: paid or not paid, the amount, and a reference number we can match to your application. Do not send us a card number by email or in a ticket.</p>
  <p>The fee is for our review and submission. It is not your customer processing. The terms explain when it is refunded. The pay button stays off, and the fee is not collected, until the fee account is ready.</p>
  <h2>Cookies, ads, and click ids</h2>
  <p>We advertise. Meta, Google, and LinkedIn may set cookies or similar storage when you visit a page, including restaurant and retail pages. This site does not install their tags yet. It does store the click ids those networks add to the address bar, so we can tell which ad led to an application. The ones we keep are:</p>
  <ul>
    <li>Google: gclid, gbraid, and wbraid</li>
    <li>Meta: fbclid</li>
    <li>LinkedIn: li_fat_id</li>
    <li>Campaign tags: utm_source, utm_medium, utm_campaign, utm_content, and utm_term</li>
  </ul>
  <p>We store those with the application, including on every landing page, so they are still there if you move from the ad page to the form.</p>
  <p>The pages name these steps so an ad tag can hook them later: the page you viewed, the vertical you chose, that you started the application, that you submitted the form, and that the fee was paid. We do not send them your uploaded files, your tax id, your bank documents, your scripts, or your agreements. The fee-paid step does not run while the pay button is off.</p>
  <p>We do not build an ad audience out of people who applied. Retargeting uses a visit to the site, not a list we upload of applicants.</p>
  <p>You can block cookies in your browser. The application still works. Blocking cookies can stop the ad networks from measuring the visit. It does not remove an application you already sent.</p>
  <h2>Who else sees information</h2>
  <p>We share an application with the company we assign, so they can underwrite it. You will not be told which company that is.</p>
  <p>We share the fee with the company that collects the $39, once that account exists. That is either our own fee account or, if we use one, a merchant account that belongs to ${COMPANY} and is approved for this charge. It is not an account in your name. No card is collected while the pay button is off.</p>
  <p>We use email on our own domain to send the messages described above.</p>
  <p>Appointment details you enter on the booking page are held by Google, which runs our calendar.</p>
  <p>We share a page event and a click id with Meta, Google, or LinkedIn when those tags are installed, as described above. We do not share the application file with them. The tags are not on this site yet.</p>
  <p>If a bank, a card network, or a government office requires a record, we will provide what that request actually covers. We do not volunteer your file for marketing.</p>
  <h2>How long we keep it</h2>
  <p>We keep the application, uploads, tickets, and emails for as long as the account is open and for as long as we need them to answer a dispute about the fee or the submission. Click ids are kept with the application so we can report the sale against the ad. If you want a copy of what we hold, or you want us to delete a file we no longer need, email ${EMAIL} or call the number on the <a href="/contact">contact page</a>. We cannot delete a record we still need in order to finish a submission you asked us to make, or to answer a fee dispute.</p>
  <h2>Security</h2>
  <p>Use a password you do not use anywhere else for the portal. Do not email card numbers. We limit the portal to the person on the application. Staff notes that name the company receiving the file stay off your screen.</p>
  <h2>Changes</h2>
  <p>If we change this policy, we will put the new date at the top of this page. The version you can read here is the current one.</p>
  <h2>Contact</h2>
  <p>${COMPANY}<br>${STREET}<br>${LOCALITY}<br><a href="mailto:${EMAIL}">${EMAIL}</a><br>Phone: see the <a href="/contact">contact page</a></p>`,
  });
}

export function termsHtml(): string {
  return legalPage({
    title: "Terms of use",
    effective: "Effective October 23, 2026. Last updated December 15, 2026: the rate language under No guaranteed result.",
    intro: "These terms cover the website, the application, the $39 fee, and the merchant portal. The privacy policy says what we do with your information. If you apply, you agree to both.",
    body: `  <h2>The service</h2>
  <p>PaycoreOS reviews a merchant application and submits it. We place processing, a gateway or virtual terminal, point of sale, invoicing, and Visa and Mastercard dispute tools when they fit the way you take payments. The Authorize.Net gateway and the NMI gateway are gateways PaycoreOS resells. They are not the company that underwrites the account.</p>
  <p>We choose the company that receives the application. We do not tell you which company has it. The portal, status messages, and emails will not name that company. Asking us to name it is not part of the service.</p>
  <p>We do not guarantee approval. We do not guarantee a lower rate, a savings amount, or a processing price. A processing price, if you are approved, comes from the company on that account. It is not set by these terms.</p>
  <p>Most files get an underwriting answer within 24 to 72 business hours. That is our usual pace. It is not a promise that yours will, and it is not a promise that the answer will be yes.</p>
  <h2>The application</h2>
  <p>You must give information that is true and current. You must have the right to send every file you upload. For a call center, the application is not complete until you upload agreements, scripts, and articles of incorporation or organization.</p>
  <p>You will also tell us whether you already accept cards or this is your first merchant account, and which category the application is in. The categories are call centers, online stores, retail, restaurants, and dispute defense for a business that already accepts cards and is not asking us to open a new processing account.</p>
  <p>For dispute defense we ask who you are, that you already accept cards, the name of the processor you use today, your merchant ID (MID), your card acceptor ID (CAID), the descriptor your customers see, your website, which Visa and Mastercard tools you want, and any statements or chargeback reports you already have. We do not tell you which company we use to enroll those tools. Call-center agreements, scripts, and articles are required on a dispute-defense application only if the business is also a call center.</p>
  <p>Submitting the form saves it. It does not by itself pay the fee, and it does not by itself mean the file has been sent.</p>
  <h2>The $39 application fee</h2>
  <p>The fee is $39. It is the same for call centers, online stores, retail, restaurants, businesses that already process, new businesses, and dispute defense.</p>
  <p>We charge it after the form is complete, and only after you have seen this fee language. We do not charge it before the form.</p>
  <p>The fee pays for review and for submission. It is not a processing rate. It is not a deposit on hardware. It is not your merchant account. Payments your own customers make are not run through this fee.</p>
  <p>The fee is not refunded if:</p>
  <ul>
    <li>you are declined</li>
    <li>you stop responding</li>
    <li>you cancel after we are able to submit the application</li>
    <li>we ask for a document or an answer we need in order to review or submit the application, and you do not provide it</li>
  </ul>
  <p>Not sending that document or answer is the same as stopping responding. If we make the request and you do not respond for 10 business days, that counts as you stopping, and the fee is not refunded.</p>
  <p>The fee is refunded only when we cannot submit for a reason on our side. We make that refund within 10 business days after it is clear we cannot submit. A decline is not a refund. Silence after a request we needed is not a refund. If we can submit and you disappear, that is not a refund either.</p>
  <p>The pay button is off until our fee account is ready to take the charge. If you do not see a way to pay, we are not charging you. The fee is not collected until the fee account is ready.</p>
  <p>The card charge, when the fee account is ready, is made by ${COMPANY}. The statement description is intended to read as a PaycoreOS application fee. Checkout shows the amount before you pay.</p>
  <h2>No guaranteed result</h2>
  <p>Approval, reserves, funding speed, and whether a dispute tool can be turned on all depend on the file and on the company that receives it. We don't publish fixed rates. Your rate depends on underwriting. The savings calculator on some pages uses an example rate to show potential savings. That example is not a quote, not an offer, and not the rate your business will get. Nothing on the website is a promise of those outcomes. A time such as 24 to 72 business hours describes our usual pace. It is not a guarantee.</p>
  <h2>The portal</h2>
  <p>After you apply, you get a portal. It shows the timeline, accepts uploads, and lets you open a ticket.</p>
  <p>We email you from an address on paycoreos.com when a merchant-visible update is posted. Those messages are stored and marked to send. Internal notes are not emailed and do not appear on the timeline.</p>
  <p>You will keep the login to yourself. You will not use the portal to send card numbers.</p>
  <h2>Acceptable use</h2>
  <p>Do not send an application for a business you do not represent. Do not upload a file you do not have rights to. Do not try to break the site, the portal, or another merchant's application.</p>
  <p>We can refuse a file we cannot submit, or close a portal that is being misused. If we refuse before we can submit, the refund rule above applies. If we have already submitted, the fee stands.</p>
  <h2>The site</h2>
  <p>The pages are for businesses. They are not an offer of a consumer loan, a consumer card, or a rate. Ads must match the page they open. If an ad and a page ever disagree, the page and these terms control.</p>
  <h2>Florida law</h2>
  <p>These terms are governed by the laws of the State of Florida. Disputes about these terms are heard in the state courts of Florida. We are located at ${ADDRESS}, and you may also reach us by phone at the number on the <a href="/contact">contact page</a>.</p>
  <h2>Changes</h2>
  <p>If we change these terms, we will change the date at the top. The fee amount and the refund rule do not change for an application you already paid, unless we are giving you a refund the old rule did not require.</p>
  <h2>Contact</h2>
  <p>${COMPANY}<br>${STREET}<br>${LOCALITY}<br><a href="mailto:${EMAIL}">${EMAIL}</a><br>Phone: see the <a href="/contact">contact page</a></p>`,
  });
}

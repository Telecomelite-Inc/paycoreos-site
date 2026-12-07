import { esc } from "./util";

// Questions high-risk merchants ask. General answers only: no reserve amounts,
// ratio thresholds, prices, or promises. Anything PaycoreOS-specific says it
// depends on underwriting. The same text feeds the page and the FAQPage data.
export type FaqItem = { q: string; a: readonly string[] };

export const HIGH_RISK_FAQ: readonly FaqItem[] = [
  {
    q: "What makes a business high-risk?",
    a: [
      "High-risk is a label underwriters use when they expect more chargebacks, refunds, or losses on an account. It describes the risk the processor takes on. It is not a judgment of your business.",
      "Common reasons: the card is not present, as with phone or online sales; recurring or subscription billing; payment taken well before the product or service is delivered; large average tickets; an industry with a history of disputes; a past chargeback problem; or a new business with no processing history. No single reason decides the file. Underwriting looks at the whole application.",
    ],
  },
  {
    q: "Why was I declined or shut down by another processor?",
    a: [
      "Common reasons: the business type is outside what that bank or processor accepts; chargebacks or refunds ran higher than they allow; volume or ticket size changed sharply from what was approved; the business sold something that was not on the application; or a document was missing. Some large banks do not accept certain business types at all.",
      "A decline from a big bank does not close the PaycoreOS application. The form asks which bank, and you may upload the notice. The notice is optional. If an account was closed, the closure letter and your recent statements help explain what happened. That is not a promise of approval.",
    ],
  },
  {
    q: "What is a rolling reserve, and why do processors require it?",
    a: [
      "A rolling reserve is money held back from each deposit for a set period, then released on a rolling schedule. It protects the processor if chargebacks or refunds arrive after the business can no longer cover them.",
      "Reserves are common for card-not-present, subscription, and future-delivery businesses, and for accounts with a chargeback history. Whether an account has a reserve, how much is held, and for how long depend on underwriting and on the company that approves the account.",
    ],
  },
  {
    q: "Why do processors hold or freeze funds, and how can I avoid it?",
    a: [
      "A processor may hold deposits when activity looks different from what was approved: a sudden jump in volume, a much larger ticket than usual, a spike in refunds or chargebacks, or sales of something that was not on the application. Funds can also be held while the processor waits for a document.",
      "To lower the chance of a hold, give underwriting your real expected volume and average ticket, tell PaycoreOS before a big sale or a seasonal jump, keep your descriptor recognizable so customers know the charge, answer document requests quickly, and use dispute tools so fewer disputes become chargebacks. None of this is a promise that funds will never be held.",
    ],
  },
  {
    q: "How long does approval take?",
    a: [
      "Most underwriting decisions come within 24–72 business hours. That is the usual pace. It is not a promise of approval, and some files take longer, especially when a document is missing.",
      "PaycoreOS calls to go over the file. Sending every document with the application is the best way to avoid a delay.",
    ],
  },
  {
    q: "What documents do I need?",
    a: [
      "The form asks for what your type of business needs. Common items: formation papers, such as articles of incorporation or organization; a business bank account, with bank statements and a voided check or bank letter; a government photo ID for the owner; and recent processing statements if you already accept cards, plus chargeback reports if you have them.",
      "A call center also sends the agreements it uses and the scripts its agents read. An online store gives its website, and a login if most sales are not in person, so the review can see the store.",
    ],
  },
  {
    q: "What is a chargeback ratio, and why does it matter?",
    a: [
      "A chargeback ratio compares the chargebacks on an account in a month with its transactions in that month. Card networks and processors each define it a little differently.",
      "Visa and Mastercard run monitoring programs. An account that goes over their thresholds can face fines, a reserve, or closure, and processors set limits of their own. Clear descriptors, quick refunds when a customer asks, good records, and dispute tools such as Visa Order Insight, Rapid Dispute Resolution, and Mastercard Ethoca Alerts help settle disputes before they become chargebacks.",
    ],
  },
  {
    q: "Are rates higher for high-risk businesses? Why?",
    a: [
      "Often, yes. Pricing reflects the risk the processor takes on: more chargebacks, more refunds, and more chance of loss when the card is not present or the business bills in advance. Some accounts also carry a reserve.",
      "We don't publish fixed rates. Your rate depends on underwriting. The savings calculator on this site uses an example rate. It is not a quote, and it does not reflect pricing for a high-risk account.",
    ],
  },
  {
    q: "What is the MATCH list (TMF)? Can I still get approved?",
    a: [
      "MATCH (Member Alert to Control High-risk Merchants) is a Mastercard database of businesses and owners whose merchant accounts were closed for specific reasons, such as excessive chargebacks, fraud, or a breach of card rules. It used to be called the Terminated Merchant File (TMF). A listing generally stays on file for five years unless it is removed sooner.",
      "A listing makes approval much harder, and many processors will not accept a listed business. Tell PaycoreOS about a listing up front, with the reason and any documents. Whether a listed business can be placed depends on underwriting. That is not a promise of approval.",
    ],
  },
  {
    q: "What contract terms and early termination fees should I watch for?",
    a: [
      "Read the merchant agreement before you sign. Look at the length of the term and whether it renews automatically; any early termination fee and how it is calculated; any liquidated damages clause; reserve terms and when held funds are released after the account closes; monthly minimums and other recurring fees; equipment leases, which are often separate contracts; and how much notice you must give to close the account.",
      "The terms on your account depend on the company that approves it, and you see them before you sign. Ask on the call if anything is unclear.",
    ],
  },
];

export const FAQ_PATHS = new Set(["/call-centers", "/declined", "/dispute-defense", "/services"]);

const CHEVRON = `<svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

export function highRiskFaq(opts: { bookHref: string; alt?: boolean }): string {
  return `<section class="section faq-section${opts.alt ? " alt" : ""}" id="faq" data-faq aria-labelledby="faq-h">
    <div class="container faq-wrap">
      <div class="faq-head reveal">
        <p class="eyebrow">FAQ</p>
        <h2 id="faq-h">Questions high-risk merchants ask</h2>
        <p class="lede">General answers about how underwriting works. Anything specific to your business depends on underwriting.</p>
        <p class="faq-more">Have a question that isn't here? <a href="${esc(opts.bookHref)}">Book an appointment</a>.</p>
      </div>
      <div class="faq-list">
        ${HIGH_RISK_FAQ.map(
          (item, i) => `<details class="faq-item" id="faq-${i + 1}">
          <summary><span>${esc(item.q)}</span>${CHEVRON}</summary>
          <div class="faq-a">${item.a.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        </details>`,
        ).join("")}
      </div>
    </div>
  </section>`;
}

export function faqJsonLd(): unknown {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HIGH_RISK_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a.join(" ") },
    })),
  };
}

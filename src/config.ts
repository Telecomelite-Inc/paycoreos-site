// Business contact details and the booking link. Every page reads these from here.

// TODO(PENDING): PaycoreOS LLC is being registered on Sunbiz. The legal pages
// (/privacy, /terms, /application-fee) go live only once the LLC is registered.
export const COMPANY = "PaycoreOS LLC";

// Ryan's Google Calendar "all booking pages" share link. /book opens it in a new tab:
// the short link answers with X-Frame-Options: SAMEORIGIN, so Safari refuses to frame it.
export const BOOKING_URL = "https://calendar.app.google/Lwcvrj17m8RUbNB89";

// Ryan's Google Voice number. Shown only on /contact.
export const PHONE_DISPLAY = "(407) 270-2502";
export const PHONE_TEL = "+14072702502";

export const EMAIL = "office@paycoreos.com";

export const STREET = "3670 Maguire Blvd, Suite 370";
export const CITY = "Orlando";
export const REGION = "FL";
export const POSTAL_CODE = "32803";
export const LOCALITY = `${CITY}, ${REGION} ${POSTAL_CODE}`;
export const ADDRESS = `${STREET}, ${LOCALITY}`;

// The statement review is a booked call, not an upload. It uses the same Google
// Calendar link as /book unless a separate appointment schedule is set here.
export const STATEMENT_REVIEW_BOOKING_URL = BOOKING_URL;

// Trust row under the homepage hero buttons. Add only signals Ryan has approved.
// A certification or badge (for example PCI) goes here once it is confirmed: set
// `image` to a file under /assets/badges and `alt` to the certification's name.
export type TrustSignal = { label: string; icon?: "clock" | "rep" | "shield"; image?: string; alt?: string; href?: string };
export const TRUST_SIGNALS: readonly TrustSignal[] = [
  { label: "Funding in 24–72 hours", icon: "clock" },
  { label: "Dedicated rep, no call center", icon: "rep" },
];

// Savings calculator (home, /services, and the processing landing pages except
// /call-centers). Approved by Ryan as EXAMPLE comparison rates for an estimate
// only. They are not a quote, not an offer, and not a PaycoreOS rate.
export const CALC_EXAMPLE_RATE_PERCENT = 2.39;
export const CALC_EXAMPLE_PER_TXN_CENTS = 10;
// Starting values in the calculator inputs. The merchant replaces them.
export const CALC_DEFAULT_VOLUME = 40000;
export const CALC_DEFAULT_TICKET = 50;
export const CALC_DEFAULT_RATE_PERCENT = 3.1;

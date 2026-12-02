// Business contact details and the booking link. Every page reads these from here.

// TODO(PENDING): PaycoreOS LLC is being registered on Sunbiz. The legal pages
// (/privacy, /terms, /application-fee) go live only once the LLC is registered.
export const COMPANY = "PaycoreOS LLC";

// TODO(MISSING): Ryan's Google Calendar appointment-schedule link
// (Google Calendar > Appointment schedule > Share > Website embed > Inline, copy the
// https://calendar.google.com/calendar/appointments/schedules/... src). A
// https://calendar.app.google/... share link also works. The CSP frame-src in
// src/index.ts allows both hosts. Until this is a real link, /book shows a placeholder.
export const BOOKING_URL = "TODO_GOOGLE_CALENDAR_APPOINTMENT_SCHEDULE_URL";

export function bookingConfigured(): boolean {
  return /^https:\/\/(calendar\.google\.com|calendar\.app\.google)\//.test(BOOKING_URL);
}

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

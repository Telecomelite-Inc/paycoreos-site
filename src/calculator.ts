import { ARROW } from "./layout";
import {
  CALC_DEFAULT_RATE_PERCENT,
  CALC_DEFAULT_TICKET,
  CALC_DEFAULT_VOLUME,
  CALC_EXAMPLE_PER_TXN_CENTS,
  CALC_EXAMPLE_RATE_PERCENT,
} from "./config";
import { esc } from "./util";

export type Estimate = { currentCents: number; exampleCents: number; monthlyCents: number; annualCents: number };

// Must match estimate() in public/site.js.
export function estimate(volume: number, ticket: number, ratePercent: number): Estimate {
  const current = volume * (ratePercent / 100);
  const txns = ticket > 0 ? volume / ticket : 0;
  const example = volume * (CALC_EXAMPLE_RATE_PERCENT / 100) + txns * (CALC_EXAMPLE_PER_TXN_CENTS / 100);
  const monthly = Math.max(0, current - example);
  return {
    currentCents: Math.round(current * 100),
    exampleCents: Math.round(example * 100),
    monthlyCents: Math.round(monthly * 100),
    annualCents: Math.round(monthly * 1200),
  };
}

function wholeDollars(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Math.round(cents / 100));
}

function num(value: string | null, fallback: number, min: number, max: number): number {
  if (value === null) return fallback;
  const n = Number(String(value).replace(/[$,%\s]/g, ""));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function plain(n: number): string {
  return Number.isInteger(n) ? n.toLocaleString("en-US") : n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export const CALC_EXAMPLE_LINE = `${CALC_EXAMPLE_RATE_PERCENT}% + $${(CALC_EXAMPLE_PER_TXN_CENTS / 100).toFixed(2)} per transaction`;

export function savingsCalculator(opts: { apply: (href: string) => string; applyHref: string; params?: URLSearchParams; alt?: boolean }): string {
  const q = opts.params;
  const volume = num(q?.get("cv") ?? null, CALC_DEFAULT_VOLUME, 0, 50_000_000);
  const ticket = num(q?.get("ct") ?? null, CALC_DEFAULT_TICKET, 1, 1_000_000);
  const rate = num(q?.get("cr") ?? null, CALC_DEFAULT_RATE_PERCENT, 0, 20);
  const e = estimate(volume, ticket, rate);
  const top = Math.max(e.currentCents, e.exampleCents, 1);
  const pct = (cents: number) => ((cents / top) * 100).toFixed(1);
  const none = e.monthlyCents === 0;
  return `<section class="section calc-section${opts.alt ? " alt" : ""}" id="savings" data-calc-section aria-labelledby="calc-h">
    <div class="container calc-wrap">
      <div class="calc-copy reveal">
        <p class="eyebrow">Savings calculator</p>
        <h2 id="calc-h">Estimate what you could save</h2>
        <p class="calc-lede">Enter your monthly card volume, your average ticket, and the effective rate on your last statement. The estimate updates as you type.</p>
        <ol class="calc-how">
          <li><b>Your cost now</b><span>Monthly volume × your current effective rate.</span></li>
          <li><b>Example cost</b><span>${CALC_EXAMPLE_RATE_PERCENT}% of monthly volume, plus $${(CALC_EXAMPLE_PER_TXN_CENTS / 100).toFixed(2)} for each transaction (volume ÷ average ticket).</span></li>
          <li><b>The difference</b><span>Shown per month and per year.</span></li>
        </ol>
        <p class="calc-disclaimer"><strong>Estimate only.</strong> The comparison uses an example rate of ${esc(CALC_EXAMPLE_LINE)}. It is not a quote, not an offer, and not the rate your business will get. Pricing depends on underwriting and on how you take payments.</p>
      </div>
      <form class="calc-card reveal" method="get" action="#savings" data-calc data-rate="${CALC_EXAMPLE_RATE_PERCENT}" data-per="${CALC_EXAMPLE_PER_TXN_CENTS}" novalidate>
        <div class="calc-fields">
          <label class="calc-field calc-volume">Monthly card volume
            <span class="calc-input"><span class="calc-affix" aria-hidden="true">$</span><input name="cv" inputmode="decimal" autocomplete="off" value="${esc(plain(volume))}" aria-describedby="calc-volume-help"></span>
            <input class="calc-range" type="range" min="1000" max="500000" step="1000" value="${Math.min(500000, Math.max(1000, Math.round(volume / 1000) * 1000))}" aria-label="Monthly card volume slider" data-calc-range tabindex="-1">
            <span class="help" id="calc-volume-help">Total card sales in a typical month.</span>
          </label>
          <label class="calc-field">Average ticket
            <span class="calc-input"><span class="calc-affix" aria-hidden="true">$</span><input name="ct" inputmode="decimal" autocomplete="off" value="${esc(plain(ticket))}"></span>
          </label>
          <label class="calc-field">Current effective rate
            <span class="calc-input"><input name="cr" inputmode="decimal" autocomplete="off" value="${esc(plain(rate))}" aria-describedby="calc-rate-help"><span class="calc-affix" aria-hidden="true">%</span></span>
            <span class="help" id="calc-rate-help">Total fees divided by total volume.</span>
          </label>
        </div>
        <div class="calc-result">
          <div class="calc-out calc-out-main"><span>Estimated monthly saving</span><output class="mono" name="monthly" aria-live="off" data-out="monthly">${esc(wholeDollars(e.monthlyCents))}</output></div>
          <div class="calc-out"><span>Estimated annual saving</span><output class="mono" name="annual" aria-live="off" data-out="annual">${esc(wholeDollars(e.annualCents))}</output></div>
          <div class="calc-bars" aria-hidden="true">
            <div class="calc-bar"><span>Your cost now</span><svg width="100%" height="10"><rect class="track" width="100%" height="10" rx="5"></rect><rect class="cur" width="${pct(e.currentCents)}%" height="10" rx="5" data-bar="current"></rect></svg><b class="mono" data-out="current">${esc(wholeDollars(e.currentCents))}/mo</b></div>
            <div class="calc-bar"><span>Example cost</span><svg width="100%" height="10"><rect class="track" width="100%" height="10" rx="5"></rect><rect class="ex" width="${pct(e.exampleCents)}%" height="10" rx="5" data-bar="example"></rect></svg><b class="mono" data-out="example">${esc(wholeDollars(e.exampleCents))}/mo</b></div>
          </div>
          <p class="calc-none" data-calc-none${none ? "" : " hidden"}>At these numbers the example rate does not show a saving. Bring a statement to an appointment and we will read it with you.</p>
          <p class="sr-only" aria-live="polite" data-calc-say></p>
          <button class="btn-s btn-sm calc-submit" type="submit">Update the estimate</button>
        </div>
        <div class="calc-cta">
          <a class="btn-p" href="${esc(opts.applyHref)}">Apply ${ARROW}</a>
          <a class="btn-s" href="${esc(opts.apply("/book"))}">Book an appointment</a>
        </div>
        <p class="calc-foot">Estimate only. Not a quote.</p>
      </form>
    </div>
  </section>`;
}

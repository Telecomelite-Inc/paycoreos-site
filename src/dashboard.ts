// Merchant dashboard component. The portal (/portal) and the homepage hero demo
// render from the same panel functions and the same CSS; the hero adds window
// chrome, view tabs and /dashboard.js animation.

import { exampleSnapshot, type DisputeRow, type ProcessorSnapshot, type TxnRow, type VolumeDay } from "./processorData";
import { esc } from "./util";

export type Tone = "live" | "ok" | "warn" | "bad" | "idle";
export type StageState = "done" | "current" | "attention" | "declined" | "todo";
export type Stage = { label: string; note: string; state: StageState; when: string | null };
export type AccountFact = { label: string; value: string; mono?: boolean; muted?: boolean };
export type ActivityItem = { when: string; body: string };

export type DashboardModel = {
  example: boolean;
  business: string;
  ref: string;
  subtitle: string;
  status: { label: string; tone: Tone };
  stages: Stage[];
  account: AccountFact[];
  activity: ActivityItem[];
  processing: ProcessorSnapshot;
  processingNote: string;
};

const TZ = "America/New_York";

export function money(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function shortDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric" }).format(d);
}

function monthLabel(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" }).format(d);
}

function timeAgo(iso: string, now: Date): string {
  const mins = Math.max(1, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins} min`;
  return `${Math.round(mins / 60)} hr`;
}

// Stage order for the merchant-facing timeline. Status keys come from the
// statuses table (src/seed.ts); unknown keys fall back to "received".
const STAGE_INDEX: Record<string, number> = {
  received: 0,
  fee_pending: 0,
  fee_paid: 0,
  in_review: 1,
  waiting_on_document: 1,
  submitted: 2,
  approved: 3,
  declined: 3,
};

export function statusTone(key: string): Tone {
  if (key === "approved") return "ok";
  if (key === "declined") return "bad";
  if (key === "waiting_on_document") return "warn";
  return "live";
}

export function stagesFor(key: string, dates: (string | null)[] = []): Stage[] {
  const at = STAGE_INDEX[key] ?? 0;
  const decided = key === "approved" || key === "declined";
  const base: [string, string][] = [
    ["Received", "We have the application."],
    ["Underwriting review", key === "waiting_on_document" ? "We need a document or an answer." : "PaycoreOS is reviewing the file."],
    ["Submitted", "The application has been submitted."],
    [key === "declined" ? "Declined" : key === "approved" ? "Approved" : "Decision", key === "declined" ? "A decline is not a refund." : key === "approved" ? "The application was approved." : "Approval or decline."],
  ];
  return base.map(([label, note], i) => {
    let state: StageState = "todo";
    if (i < at || (decided && i === at)) state = "done";
    else if (i === at) state = "current";
    if (i === at && key === "waiting_on_document") state = "attention";
    if (i === at && key === "declined") state = "declined";
    return { label, note, state, when: dates[i] ?? null };
  });
}

function chip(label: string, tone: Tone, attrs = ""): string {
  return `<span class="light-chip is-${tone}"${attrs}><i aria-hidden="true"></i><span>${esc(label)}</span></span>`;
}

function exampleTag(): string {
  return `<span class="demo-tag">Example data</span>`;
}

type TitleTag = "h2" | "h3" | "p";

function cardHead(title: string, right = "", tag: TitleTag = "h3"): string {
  return `<header class="dash-card-head"><${tag} class="dash-card-title">${esc(title)}</${tag}>${right}</header>`;
}

function statusCard(m: DashboardModel, tag: TitleTag): string {
  const items = m.stages
    .map(
      (s, i) => `<li class="is-${s.state}" data-stage="${i}"><span class="stage-dot" aria-hidden="true"></span><div class="stage-text"><b>${esc(s.label)}</b><span class="stage-note">${esc(s.note)}</span></div>${
        s.when ? `<time class="mono">${esc(shortDate(s.when))}</time>` : `<span class="stage-when mono" aria-hidden="true">—</span>`
      }</li>`,
    )
    .join("");
  return `<section class="dash-card dash-status" data-dash-status>
    ${cardHead("Application status", chip(m.status.label, m.status.tone, " data-dash-chip"), tag)}
    <ol class="dash-stages">${items}</ol>
  </section>`;
}

function accountCard(m: DashboardModel): string {
  const rows = m.account
    .map((f) => `<div><dt>${esc(f.label)}</dt><dd class="${f.mono ? "mono" : ""}${f.muted ? " is-muted" : ""}">${esc(f.value)}</dd></div>`)
    .join("");
  return `<section class="dash-card dash-account">${cardHead("Account", "", "h2")}<dl class="dash-facts">${rows}</dl></section>`;
}

function kpis(p: ProcessorSnapshot, example: boolean): string {
  const total = p.volume.reduce((sum, d) => sum + d.cents, 0);
  const count = p.volume.reduce((sum, d) => sum + d.count, 0);
  const next = p.deposits.find((d) => d.status === "scheduled") || p.deposits[0];
  const open = p.disputes.filter((d) => d.status === "needs_response" || d.status === "under_review").length;
  const tile = (label: string, value: string, extra: string, attrs = "") =>
    `<div class="kpi"><span class="kpi-label">${label}</span><b class="kpi-value mono"${attrs}>${value}</b>${extra}</div>`;
  return `<div class="dash-kpis">
    ${tile(`Gross volume · ${p.volume.length} days`, esc(money(total)), "", ` data-kpi="volume" data-cents="${total}"`)}
    ${tile("Payments", esc(count.toLocaleString("en-US")), "", ` data-kpi="count" data-n="${count}"`)}
    ${next ? tile("Next deposit", esc(money(next.amountCents)), `<span class="kpi-sub mono">${esc(shortDate(next.date))}</span>`) : ""}
    ${tile("Open disputes", String(open), "", ` data-kpi="disputes" data-n="${open}"`)}
  </div>`;
}

function chart(days: VolumeDay[], example: boolean, tag: TitleTag): string {
  const max = Math.max(...days.map((d) => d.cents), 1) * 1.15;
  const slot = 100 / days.length;
  const bars = days
    .map((d, i) => {
      const h = (d.cents / max) * 100;
      return `<rect class="bar${i === days.length - 1 ? " is-today" : ""}" x="${(i * slot + slot * 0.18).toFixed(2)}%" width="${(slot * 0.64).toFixed(2)}%" y="${(100 - h).toFixed(2)}%" height="${h.toFixed(2)}%" rx="3" data-label="${esc(shortDate(d.date))}" data-value="${esc(money(d.cents))}" data-cents="${d.cents}"></rect>`;
    })
    .join("");
  const grid = [25, 50, 75].map((y) => `<line x1="0" x2="100%" y1="${y}%" y2="${y}%"></line>`).join("");
  const total = days.reduce((s, d) => s + d.cents, 0);
  const label = `Daily card volume for the last ${days.length} days${example ? ", example data" : ""}. Total ${money(total)}.`;
  return `<section class="dash-card dash-chart-card">
    ${cardHead("Volume", `<span class="dash-sub">Last ${days.length} days</span>`, tag)}
    <div class="dash-chart" data-dash-chart data-max="${Math.round(max)}">
      <svg role="img" aria-label="${esc(label)}" width="100%" height="100%" focusable="false"><g class="grid">${grid}</g><g class="bars">${bars}</g></svg>
      <div class="dash-tip" hidden></div>
    </div>
    <div class="dash-axis mono" aria-hidden="true"><span>${esc(shortDate(days[0].date))}</span><span>${esc(shortDate(days[days.length - 1].date))}</span></div>
  </section>`;
}

function txnRow(t: TxnRow, now: Date): string {
  return `<li class="txn"><span class="txn-brand" aria-hidden="true">${esc(t.brand.slice(0, 4))}</span><span class="txn-main"><b class="mono">${esc(money(t.amountCents))}</b><span>${esc(t.method)} · ${esc(t.brand)} <span class="mono">•••• ${esc(t.last4)}</span></span></span><span class="txn-status ${t.status === "approved" ? "is-ok" : "is-idle"}">${t.status === "approved" ? "Approved" : "Refunded"}</span><time class="mono">${esc(timeAgo(t.when, now))}</time></li>`;
}

function feed(p: ProcessorSnapshot, now: Date, limit: number, example: boolean, tag: TitleTag): string {
  return `<section class="dash-card dash-feed">
    ${cardHead("Latest payments", example ? exampleTag() : chip("Live", "live"), tag)}
    <ul class="txn-list" data-dash-feed>${p.transactions.slice(0, limit).map((t) => txnRow(t, now)).join("")}</ul>
  </section>`;
}

const DEPOSIT_TONE: Record<string, Tone> = { paid: "ok", pending: "live", scheduled: "idle" };
const DEPOSIT_LABEL: Record<string, string> = { paid: "Paid", pending: "In transit", scheduled: "Scheduled" };

function deposits(p: ProcessorSnapshot, example: boolean, tag: TitleTag): string {
  const rows = p.deposits
    .map(
      (d) =>
        `<tr><td class="mono">${esc(d.id)}</td><td>${esc(shortDate(d.date))}</td><td class="mono">${d.txnCount}</td><td>${chip(DEPOSIT_LABEL[d.status], DEPOSIT_TONE[d.status])}</td><td class="num mono">${esc(money(d.amountCents))}</td></tr>`,
    )
    .join("");
  return `<section class="dash-card dash-deposits">
    ${cardHead("Deposits", example ? exampleTag() : "", tag)}
    <div class="dash-table-wrap"><table class="dash-table"><thead><tr><th scope="col">Deposit</th><th scope="col">Date</th><th scope="col">Payments</th><th scope="col">Status</th><th scope="col" class="num">Amount</th></tr></thead><tbody>${rows}</tbody></table></div>
  </section>`;
}

const DISPUTE_TONE: Record<DisputeRow["status"], Tone> = { needs_response: "warn", under_review: "live", won: "ok", lost: "bad" };
const DISPUTE_LABEL: Record<DisputeRow["status"], string> = { needs_response: "Needs response", under_review: "Under review", won: "Won", lost: "Lost" };

function disputes(p: ProcessorSnapshot, example: boolean, tag: TitleTag, limit = 10, title = "Chargebacks and disputes"): string {
  const items = p.disputes
    .slice(0, limit)
    .map(
      (d) => `<li data-dispute="${esc(d.id)}"><div class="dispute-main"><b class="mono">${esc(d.id)}</b><span>${esc(d.reason)} · ${esc(d.card)} · opened ${esc(shortDate(d.opened))}${
        d.due ? ` · respond by <span class="mono">${esc(shortDate(d.due))}</span>` : ""
      }</span></div><b class="dispute-amt mono">${esc(money(d.amountCents))}</b>${chip(DISPUTE_LABEL[d.status], DISPUTE_TONE[d.status], " data-dispute-chip")}</li>`,
    )
    .join("");
  return `<section class="dash-card dash-disputes">
    ${cardHead(title, example ? exampleTag() : "", tag)}
    <ul class="dispute-list">${items}</ul>
  </section>`;
}

function statements(p: ProcessorSnapshot, example: boolean, tag: TitleTag): string {
  const items = p.statements
    .map(
      (s) => `<li><span class="stmt-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg></span><span class="stmt-main"><b>${esc(monthLabel(s.period))}</b><span class="mono">${esc(s.id)}</span></span>${
        s.href ? `<a class="btn-s btn-sm" href="${esc(s.href)}">Download</a>` : `<span class="stmt-na">${example ? "Example" : "Not ready"}</span>`
      }</li>`,
    )
    .join("");
  return `<section class="dash-card dash-statements">
    ${cardHead("Statements", example ? exampleTag() : "", tag)}
    <ul class="stmt-list">${items}</ul>
  </section>`;
}

function activity(items: ActivityItem[]): string {
  const list = items.length
    ? items
        .slice(-6)
        .reverse()
        .map((a) => `<li><time class="mono">${esc(shortDate(a.when))}</time><p>${esc(a.body)}</p></li>`)
        .join("")
    : `<li><p>Application received.</p></li>`;
  return `<section class="dash-card dash-activity">${cardHead("Activity", "", "h2")}<ol class="dash-activity-list">${list}</ol></section>`;
}

// Portal layout: every panel visible in a grid.
export function portalDashboard(m: DashboardModel, now: Date): string {
  const p = m.processing;
  const ex = p.source === "example";
  return `<div class="dash dash-portal" data-dash>
    <div class="dash-row dash-row-top">
      <div class="dash-col">${statusCard(m, "h2")}${activity(m.activity)}</div>
      ${accountCard(m)}
    </div>
    <section class="dash-processing${ex ? " is-example" : ""}" aria-labelledby="dash-proc-h">
      <div class="dash-proc-head">
        <h2 id="dash-proc-h">Processing</h2>
        ${ex ? `<p class="dash-example">${exampleTag()}<span>${esc(m.processingNote)}</span></p>` : ""}
      </div>
      ${kpis(p, ex)}
      <div class="dash-row dash-row-chart">
        ${chart(p.volume, ex, "h3")}
        ${feed(p, now, 5, ex, "h3")}
      </div>
      <div class="dash-row dash-row-money">
        ${deposits(p, ex, "h3")}
        ${disputes(p, ex, "h3")}
      </div>
      ${statements(p, ex, "h3")}
    </section>
  </div>`;
}

const HERO_TABS: [string, string][] = [
  ["overview", "Overview"],
  ["deposits", "Deposits"],
  ["disputes", "Disputes"],
  ["statements", "Statements"],
];

const TAB_ICONS: Record<string, string> = {
  overview: `<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>`,
  deposits: `<path d="M4 10h16M6 10v7M10 10v7M14 10v7M18 10v7M3 20h18M12 3l9 5H3Z"/>`,
  disputes: `<path d="M12 3 19 6v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6Z"/>`,
  statements: `<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/>`,
};

export function exampleDashboardModel(now: Date): DashboardModel {
  const day = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
  return {
    example: true,
    business: "Example Coffee Co.",
    ref: "PC-EX4821",
    subtitle: "Retail · counter and handheld",
    status: { label: "Submitted", tone: "live" },
    stages: stagesFor("submitted", [day(3), day(2), day(1), null]),
    account: [],
    activity: [],
    processing: exampleSnapshot(now, 14),
    processingNote: "",
  };
}

// Homepage hero: the same panels inside window chrome, with view tabs.
export function exampleChargebacksCard(now: Date): string {
  return `<div class="dash dash-cb-card" role="region" aria-label="Example chargebacks card with example data">${disputes(exampleSnapshot(now), true, "p", 3, "Chargebacks")}</div>`;
}

export function heroDashboard(now: Date): string {
  const m = exampleDashboardModel(now);
  const p = m.processing;
  const tabs = HERO_TABS.map(
    ([id, label], i) =>
      `<button type="button" role="tab" id="dash-tab-${id}" aria-controls="dash-panel-${id}" aria-selected="${i === 0}"${i === 0 ? "" : ' tabindex="-1"'}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_ICONS[id]}</svg><span>${label}</span></button>`,
  ).join("");
  const panel = (id: string, body: string, first = false) =>
    `<div class="dash-panel" role="tabpanel" id="dash-panel-${id}" aria-labelledby="dash-tab-${id}"${first ? "" : " hidden"}>${body}</div>`;
  return `<div class="dash dash-hero" data-dash data-dash-live role="region" aria-label="Example merchant dashboard with example data">
    <div class="dash-bar">
      <span class="dash-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="dash-url mono" aria-hidden="true">paycoreos.com/portal</span>
      <span class="dash-bar-end">${exampleTag()}<button class="dash-pause" type="button" data-dash-pause aria-pressed="false" hidden><span class="sr-only">Pause the demo</span><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path class="i-play" d="M7 4.5v15l12-7.5Z" fill="currentColor"/></svg></button></span>
    </div>
    <div class="dash-body">
      <aside class="dash-side">
        <p class="dash-brand">Paycore<span>OS</span></p>
        <div class="dash-tabs" role="tablist" aria-label="Dashboard views">${tabs}</div>
        <p class="dash-side-chip">${chip("Underwriting: live", "live")}</p>
      </aside>
      <div class="dash-main" data-dash-main>
        <div class="dash-head">
          <div><p class="dash-kicker">${esc(m.subtitle)}</p><p class="dash-title">${esc(m.business)} <span class="mono">${esc(m.ref)}</span></p></div>
          ${chip(`Underwriting: ${m.status.label}`, m.status.tone, " data-dash-headchip")}
        </div>
        ${panel(
          "overview",
          `${kpis(p, true)}
          <div class="dash-grid">
            <div class="dash-col">${chart(p.volume, true, "p")}${feed(p, now, 4, true, "p")}</div>
            <div class="dash-col">${statusCard(m, "p")}${disputes(p, true, "p", 2, "Chargebacks")}</div>
          </div>`,
          true,
        )}
        ${panel("deposits", deposits(p, true, "p"))}
        ${panel("disputes", disputes(p, true, "p"))}
        ${panel("statements", statements(p, true, "p"))}
      </div>
    </div>
  </div>`;
}

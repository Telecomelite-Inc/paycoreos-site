// Processor data for the merchant dashboard: deposits, transactions, volume,
// disputes, statements and the merchant ID.
//
// No processor is connected yet, so every snapshot comes from `exampleAdapter`
// and is marked `source: "example"`. The dashboard labels those figures as
// example data on every card. To go live, add an adapter that implements
// `ProcessorAdapter` against the processor's reporting API (keyed by the
// application's processor_id and push_target, which only the admin side sees),
// return `source: "live"`, and select it in `processorAdapterFor`.
// Processor names must never reach the portal or public HTML.

import type { Env } from "./types";

export type TxnRow = { id: string; when: string; amountCents: number; brand: string; last4: string; method: string; status: "approved" | "refunded" };
export type DepositRow = { id: string; date: string; amountCents: number; txnCount: number; status: "paid" | "pending" | "scheduled" };
export type DisputeRow = {
  id: string;
  opened: string;
  amountCents: number;
  reason: string;
  card: string;
  status: "needs_response" | "under_review" | "won" | "lost";
  due: string | null;
};
export type StatementRow = { id: string; period: string; href: string | null };
export type VolumeDay = { date: string; cents: number; count: number };

export type ProcessorSnapshot = {
  source: "example" | "live";
  mid: string | null;
  volume: VolumeDay[];
  transactions: TxnRow[];
  deposits: DepositRow[];
  disputes: DisputeRow[];
  statements: StatementRow[];
};

export type AdapterInput = { applicationId: string; approved: boolean; now: Date; days?: number };

export interface ProcessorAdapter {
  snapshot(input: AdapterInput): Promise<ProcessorSnapshot>;
}

const DAY = 86_400_000;

function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function businessDaysBack(now: Date, n: number): Date {
  const d = new Date(now.getTime());
  let left = n;
  while (left > 0) {
    d.setTime(d.getTime() - DAY);
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) left--;
  }
  return d;
}

const BRANDS = ["Visa", "Mastercard", "Amex", "Discover"];
const METHODS = ["Tap", "Chip", "Online", "Phone"];

// Deterministic example data, so the same page shows the same figures on reload.
export function exampleSnapshot(now: Date, days = 14, seed = 2013): ProcessorSnapshot {
  const rand = seeded(seed);
  const volume: VolumeDay[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * DAY);
    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
    const base = weekend ? 1250 : 1750;
    const cents = Math.round((base + rand() * 950) * 100);
    volume.push({ date: isoDay(date), cents, count: Math.round(cents / 100 / (38 + rand() * 14)) });
  }
  const transactions: TxnRow[] = [];
  for (let i = 0; i < 6; i++) {
    transactions.push({
      id: `EX-TX-${String(48210 - i * 7)}`,
      when: new Date(now.getTime() - (i * 23 + 4) * 60_000).toISOString(),
      amountCents: Math.round((18 + rand() * 92) * 100),
      brand: BRANDS[Math.floor(rand() * BRANDS.length)],
      last4: String(1000 + Math.floor(rand() * 8999)),
      method: METHODS[Math.floor(rand() * METHODS.length)],
      status: i === 4 ? "refunded" : "approved",
    });
  }
  const deposits: DepositRow[] = [];
  for (let i = 0; i < 5; i++) {
    const date = i === 0 ? new Date(now.getTime() + DAY) : businessDaysBack(now, i);
    const day = volume[Math.max(0, volume.length - 1 - i)];
    deposits.push({
      id: `EX-DEP-${String(1042 - i)}`,
      date: isoDay(date),
      amountCents: Math.round(day.cents * 0.97),
      txnCount: day.count,
      status: i === 0 ? "scheduled" : i === 1 ? "pending" : "paid",
    });
  }
  const disputes: DisputeRow[] = [
    { id: "EX-CB-2291", opened: isoDay(new Date(now.getTime() - 3 * DAY)), amountCents: 12_850, reason: "Not recognized", card: "Visa", status: "under_review", due: isoDay(new Date(now.getTime() + 9 * DAY)) },
    { id: "EX-CB-2284", opened: isoDay(new Date(now.getTime() - 6 * DAY)), amountCents: 6_420, reason: "Not received", card: "Mastercard", status: "needs_response", due: isoDay(new Date(now.getTime() + 4 * DAY)) },
    { id: "EX-CB-2263", opened: isoDay(new Date(now.getTime() - 19 * DAY)), amountCents: 3_975, reason: "Duplicate", card: "Visa", status: "won", due: null },
  ];
  const statements: StatementRow[] = [];
  for (let i = 1; i <= 3; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    statements.push({ id: `EX-ST-${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}`, period: isoDay(d), href: null });
  }
  return { source: "example", mid: "EX-0000-4821", volume, transactions, deposits, disputes, statements };
}

export const exampleAdapter: ProcessorAdapter = {
  async snapshot(input) {
    return exampleSnapshot(input.now, input.days ?? 30);
  },
};

export function processorAdapterFor(_env: Env): ProcessorAdapter {
  return exampleAdapter;
}

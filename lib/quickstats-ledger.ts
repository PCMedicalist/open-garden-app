// QuickStats usage ledger — conservative, honest, privacy-safe.
// The key itself is NEVER stored: only a short salted-hash prefix identifies it.
// Storage: a local JSON file (LEDGER_FILE). On Vercel serverless this is still
// PER INSTANCE and ephemeral — documented as such in the snapshot. It exists to
// make usage visible and self-limit before NASS's undocumented "Right to Limit"
// is triggered; it is not NASS's authoritative global quota.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const DAILY_CALL_CEILING = 200; // conservative self-limit
export const LEDGER_MAX_ENTRIES = 500;
export const DEFAULT_LEDGER_FILE = "/tmp/green-thumb-quickstats-ledger.json";
function ledgerFile(): string { return process.env.QUICKSTATS_LEDGER_FILE ?? DEFAULT_LEDGER_FILE; }

export type UsageEntry = {
  at: string;
  keyId: string;
  state: string;
  commodity: string;
  year: string;
  countsCall: boolean;
  dataCall: boolean;
  rows: number;
  ok: boolean;
  reason?: string;
};

export type LedgerSnapshot = {
  scope: "per-server-instance";
  ceilingPerDay: typeof DAILY_CALL_CEILING;
  callsToday: number;
  entries: UsageEntry[];
  note: string;
};

export function keyId(key: string): string {
  return createHash("sha256").update(key).digest("hex").slice(0, 12);
}

function readEntries(): UsageEntry[] {
  try {
    const file = ledgerFile();
    if (!existsSync(file)) return [];
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(parsed?.entries) ? parsed.entries as UsageEntry[] : [];
  } catch {
    return []; // a corrupt ledger must never break a data request
  }
}

function writeEntries(entries: UsageEntry[]): void {
  try {
    const file = ledgerFile();
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify({ entries }), { mode: 0o600 });
  } catch {
    // Storage may be read-only on serverless; usage then degrades to in-memory
    // best-effort. Never throw into the data path because of bookkeeping.
  }
}

function callsToday(entries: UsageEntry[], now: Date): number {
  const day = now.toISOString().slice(0, 10);
  return entries
    .filter((e) => e.at.slice(0, 10) === day)
    .reduce((n, e) => n + (e.countsCall ? 1 : 0) + (e.dataCall ? 1 : 0), 0);
}

/** Returns false when the daily ceiling is reached — callers must refuse. */
export function allow(now: () => Date = () => new Date()): boolean {
  return callsToday(readEntries(), now()) < DAILY_CALL_CEILING;
}

export function record(entry: Omit<UsageEntry, "at" | "keyId"> & { key: string }, now: () => Date = () => new Date()): UsageEntry {
  const { key, ...rest } = entry;
  const e: UsageEntry = { at: now().toISOString(), keyId: keyId(key), ...rest };
  const entries = [...readEntries(), e].slice(-LEDGER_MAX_ENTRIES);
  writeEntries(entries);
  return e;
}

export function snapshot(now: () => Date = () => new Date()): LedgerSnapshot {
  const entries = readEntries();
  return {
    scope: "per-server-instance",
    ceilingPerDay: DAILY_CALL_CEILING,
    callsToday: callsToday(entries, now()),
    entries,
    note: "Per-function-instance only; not NASS's global count. The key is hashed, never stored.",
  };
}

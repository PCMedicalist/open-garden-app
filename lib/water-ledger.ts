// Water-use ledger — PURE logic. Weekly totals from grower-recorded litres only.
// planned vs actual is a distinction the GROWER makes; we never infer it.

import type { JournalEntry } from "./journal";

export type WeekTotal = {
  week: string;          // ISO week label, e.g. "2026-W23"
  weekStart: string;     // ISO date of Monday
  plannedLitres: number;
  actualLitres: number;
  entries: number;
};

/** Monday-start UTC week key — deterministic regardless of browser locale. */
export function isoWeek(at: string): { week: string; weekStart: string } {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) throw new Error(`invalid timestamp: ${at}`);
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = date.getUTCDay() || 7; // Mon=1..Sun=7
  date.setUTCDate(date.getUTCDate() - day + 1); // back to Monday
  const year = date.getUTCFullYear();
  const thursday = new Date(date); thursday.setUTCDate(thursday.getUTCDate() + 3);
  const firstThursday = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 4));
  const weekNum = 1 + Math.round((thursday.getTime() - firstThursday.getTime()) / 604800000);
  return { week: `${year}-W${String(weekNum).padStart(2, "0")}`, weekStart: date.toISOString().slice(0, 10) };
}

/** Only watering entries with a recorded amount contribute. No estimate, no fill. */
export function weeklyWaterTotals(entries: JournalEntry[]): WeekTotal[] {
  const map = new Map<string, WeekTotal>();
  for (const e of entries) {
    if (e.kind !== "watering" || e.amountLitres === undefined) continue;
    const { week, weekStart } = isoWeek(e.at);
    let row = map.get(week);
    if (!row) { row = { week, weekStart, plannedLitres: 0, actualLitres: 0, entries: 0 }; map.set(week, row); }
    row.entries += 1;
    if (e.waterIntent === "planned") row.plannedLitres += e.amountLitres;
    else row.actualLitres += e.amountLitres; // "actual" OR legacy entries with no intent
  }
  return [...map.values()].sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}

export type WaterSummary = {
  totalPlanned: number;
  totalActual: number;
  weeks: number;
  entries: number;
  reasonCounts: Record<string, number>;
};

export function waterSummary(entries: JournalEntry[]): WaterSummary {
  const reasonCounts: Record<string, number> = {};
  let totalPlanned = 0, totalActual = 0, entriesCount = 0;
  for (const e of entries) {
    if (e.kind !== "watering" || e.amountLitres === undefined) continue;
    entriesCount += 1;
    if (e.waterIntent === "planned") totalPlanned += e.amountLitres; else totalActual += e.amountLitres;
    if (e.waterReason?.trim()) { const r = e.waterReason.trim(); reasonCounts[r] = (reasonCounts[r] ?? 0) + 1; }
  }
  return { totalPlanned, totalActual, weeks: weeklyWaterTotals(entries).length, entries: entriesCount, reasonCounts };
}

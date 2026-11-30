import { test } from "node:test";
import * as assert from "node:assert/strict";
import { isoWeek, waterSummary, weeklyWaterTotals } from "../lib/water-ledger";
import type { JournalEntry } from "../lib/journal";

const e = (over: Partial<JournalEntry>): JournalEntry => ({
  id: Math.random().toString(36), at: "2026-06-03T10:00:00Z", kind: "watering", crop: "Tomato", note: "", ...over,
});

test("ISO week is deterministic Monday-start", () => {
  assert.deepEqual(isoWeek("2026-06-03T10:00:00Z"), { week: "2026-W23", weekStart: "2026-06-01" });
  assert.deepEqual(isoWeek("2026-06-07T23:59:00Z"), { week: "2026-W23", weekStart: "2026-06-01" });
  assert.deepEqual(isoWeek("2026-06-08T00:01:00Z"), { week: "2026-W24", weekStart: "2026-06-08" });
});

test("weekly totals separate planned from actual; no invented litres", () => {
  const rows = weeklyWaterTotals([
    e({ at: "2026-06-03T10:00:00Z", amountLitres: 12, waterIntent: "actual" }),
    e({ at: "2026-06-04T10:00:00Z", amountLitres: 8, waterIntent: "planned", waterReason: "dry week" }),
    e({ at: "2026-06-10T10:00:00Z", amountLitres: 5 }), // legacy, no intent => actual
    e({ at: "2026-06-11T10:00:00Z" }), // no litres => ignored entirely
  ]);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { week: "2026-W23", weekStart: "2026-06-01", plannedLitres: 8, actualLitres: 12, entries: 2 });
  assert.deepEqual(rows[1], { week: "2026-W24", weekStart: "2026-06-08", plannedLitres: 0, actualLitres: 5, entries: 1 });
});

test("summary counts only recorded reasons and keeps planned/actual distinct", () => {
  const s = waterSummary([
    e({ amountLitres: 12, waterIntent: "actual", waterReason: "dry week" }),
    e({ amountLitres: 8, waterIntent: "planned", waterReason: "dry week" }),
    e({ amountLitres: 4, waterIntent: "actual" }),
    e({ amountLitres: 99, kind: "harvest" }),
  ]);
  assert.deepEqual(s, { totalPlanned: 8, totalActual: 16, weeks: 1, entries: 3, reasonCounts: { "dry week": 2 } });
});

test("empty ledger yields empty honest totals", () => {
  assert.deepEqual(weeklyWaterTotals([]), []);
  assert.deepEqual(waterSummary([]), { totalPlanned: 0, totalActual: 0, weeks: 0, entries: 0, reasonCounts: {} });
});

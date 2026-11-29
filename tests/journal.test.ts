import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  exportJournal, importJournal, isEntry, journalStats, KINDS, makeId, parseJournal, sortNewest,
  STORAGE_KEY, type JournalEntry,
} from "../lib/journal";

const at = (d: string) => new Date(d);
const entry = (over: Partial<JournalEntry> = {}): JournalEntry => ({
  id: "a", at: "2026-11-27T10:00:00.000Z", kind: "watering", crop: "Tomato", note: "10 L at the base",
  amountLitres: 10, ...over,
});

test("validation rejects bad records instead of silently dropping them", () => {
  assert.ok(isEntry(entry()));
  assert.ok(!isEntry({ id: "x", at: "not-a-date", kind: "note", crop: "", note: "" }));
  assert.ok(!isEntry({ id: "x", at: "2026-01-01T00:00:00Z", kind: "bogus", crop: "", note: "" }));
  assert.ok(!isEntry(entry({ amountLitres: -5 })));
  assert.ok(!isEntry(entry({ areaSquareMetres: 0 })));
});

test("parseJournal fails loudly on malformed stored data", () => {
  assert.deepEqual(parseJournal(null), []);
  assert.throws(() => parseJournal("{}"), /must be a JSON array/);
  assert.throws(() => parseJournal(JSON.stringify([{ nonsense: 1 }])), /invalid journal record/);
});

test("stats compute only from entered values, never invented ones", () => {
  const s = journalStats([
    entry(), entry({ id: "b", kind: "harvest", amountLitres: undefined, note: "2 kg picked" }),
    entry({ id: "c", kind: "watering", amountLitres: 5.5, crop: "Basil" }),
  ]);
  assert.equal(s.total, 3);
  assert.equal(s.waterLitres, 15.5);
  assert.equal(s.harvestCount, 1);
  assert.deepEqual(s.crops, ["Basil", "Tomato"]);
  assert.equal(KINDS.length, 5);
});

test("export/import round-trip preserves records and carries a real schema tag", () => {
  const now = at("2026-11-28T12:00:00.000Z");
  const rows = [entry(), entry({ id: "b", at: "2026-11-26T08:00:00.000Z", kind: "note" })];
  const doc = JSON.parse(exportJournal(rows, () => now));
  assert.equal(doc.schema, "green-thumb-journal-v1");
  assert.equal(doc.exportedAt, "2026-11-28T12:00:00.000Z");
  assert.deepEqual(importJournal(JSON.stringify(doc)).map((e) => e.id), ["a", "b"]);
  assert.deepEqual(importJournal(JSON.stringify(rows)).length, 2);
});

test("newest-first sort and honest id generator", () => {
  const rows = [entry({ id: "old", at: "2026-01-01T00:00:00Z" }), entry({ id: "new", at: "2026-11-01T00:00:00Z" })];
  assert.deepEqual(sortNewest(rows).map((e) => e.id), ["new", "old"]);
  assert.match(makeId(() => at("2026-11-27T00:00:00Z")), /^[a-z0-9]+-[a-z0-9]+$/);
  assert.equal(STORAGE_KEY, "green-thumb-journal-v1");
});

import { test } from "node:test";
import * as assert from "node:assert/strict";
import type { JournalEntry } from "../lib/journal";
import {
  exportRecords, harvestStats, isHarvest, isSeedLot, parseList, seasonComparison, yearlyYield,
  type HarvestRecord,
} from "../lib/season";

const harvest = (o: Partial<HarvestRecord> = {}): HarvestRecord => ({
  id: "h1", at: "2026-08-01T10:00:00Z", crop: "Tomato", bed: "Bed 2", weightKg: 4, count: 12,
  areaSquareMetres: 2, note: "first picking", ...o,
});

test("harvest validation rejects invented or malformed values", () => {
  assert.ok(isHarvest(harvest()));
  assert.ok(!isHarvest(harvest({ weightKg: -1 })));
  assert.ok(!isHarvest(harvest({ areaSquareMetres: 0 })));
  assert.ok(!isHarvest(harvest({ crop: "" })));
  assert.ok(!isHarvest(harvest({ count: -3 })));
});

test("yield per area is null when no area was recorded — never estimated", () => {
  const stats = harvestStats([
    harvest(), harvest({ id: "h2", weightKg: 2, count: 6, areaSquareMetres: undefined }),
    harvest({ id: "h3", crop: "Basil", weightKg: 0.5, areaSquareMetres: 1 }),
  ]);
  assert.equal(stats.length, 2);
  const tomato = stats.find((x) => x.crop === "Tomato")!;
  const basil = stats.find((x) => x.crop === "Basil")!;
  assert.equal(tomato.totalKg, 6);
  assert.equal(tomato.totalCount, 18);
  assert.equal(tomato.kgPerSquareMetre, null); // area missing on one record → no false yield
  assert.equal(tomato.areaRecords, 1);
  assert.equal(basil.kgPerSquareMetre, 0.5);
});

test("season comparison derives only from real journal records", () => {
  const rows: JournalEntry[] = [
    { id: "a", at: "2025-06-01T00:00:00Z", kind: "watering", crop: "Tomato", note: "", amountLitres: 10 },
    { id: "b", at: "2025-06-02T00:00:00Z", kind: "observation", crop: "Tomato", note: "" },
    { id: "c", at: "2026-06-01T00:00:00Z", kind: "watering", crop: "Basil", note: "", amountLitres: 25 },
  ];
  const s = seasonComparison(rows);
  assert.deepEqual(s.map((r) => r.year), [2025, 2026]);
  assert.equal(s[0].litres, 10);
  assert.equal(s[0].observations, 1);
  assert.equal(s[1].litres, 25);
  assert.deepEqual(seasonComparison([]), []);
});

test("seed lots validate and round-trip with a real export time", () => {
  const lot = { id: "s1", crop: "Tomato", variety: "Sungold", source: "Local seed library", lotCode: "T-26", season: "2026", germinationNote: "Sown indoors" };
  assert.ok(isSeedLot(lot));
  assert.ok(!isSeedLot({ ...lot, crop: undefined }));
  assert.equal(parseList<typeof lot>(JSON.stringify([lot]), isSeedLot, "seeds").length, 1);
  assert.throws(() => parseList("{}", isSeedLot, "seeds"), /must be a JSON array/);
  const doc = JSON.parse(exportRecords([lot], "green-thumb-seeds-v1", () => new Date("2026-11-28T00:00:00Z")));
  assert.equal(doc.schema, "green-thumb-seeds-v1");
  assert.equal(doc.exportedAt, "2026-11-28T00:00:00.000Z");
});

test("yearly yield only reports a ratio when every harvest that year has area", () => {
  const yr = yearlyYield([
    { id: "a", at: "2025-07-01T00:00:00Z", crop: "Tomato", bed: "", note: "", weightKg: 10, areaSquareMetres: 2 },
    { id: "b", at: "2025-07-02T00:00:00Z", crop: "Tomato", bed: "", note: "", weightKg: 5, areaSquareMetres: 2 },
    { id: "c", at: "2026-07-01T00:00:00Z", crop: "Tomato", bed: "", note: "", weightKg: 8 },
  ]);
  assert.equal(yr.length, 2);
  assert.deepEqual(yr[0], { year: 2025, totalKg: 15, areaRecords: 2, harvests: 2, kgPerSquareMetre: 3.75 });
  assert.deepEqual(yr[1], { year: 2026, totalKg: 8, areaRecords: 0, harvests: 1, kgPerSquareMetre: null });
});

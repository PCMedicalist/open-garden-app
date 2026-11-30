import { test } from "node:test";
import * as assert from "node:assert/strict";
import { costPerHarvest, costSummary, COST_KEY, exportCosts, isCost, parseCosts } from "../lib/costs";

const cost = (over: Record<string, unknown> = {}) => ({
  id: "c1", at: "2026-05-01T10:00:00Z", crop: "Tomato", item: "seed", amount: 12, note: "own units", ...over,
});

test("cost records validate; malformed data fails loudly", () => {
  assert.equal(isCost(cost()), true);
  assert.equal(isCost(cost({ amount: -1 })), false);
  assert.equal(isCost(cost({ crop: "" })), false);
  assert.throws(() => parseCosts("{}"), /must be a JSON array/);
  assert.throws(() => parseCosts(JSON.stringify([cost({ amount: "12" })])), /invalid/);
});

test("export carries schema tag and no assumed currency", () => {
  const doc = JSON.parse(exportCosts([cost()]));
  assert.equal(doc.schema, "green-thumb-costs-v1");
  assert.match(doc.note, /Currency is whatever the grower used/);
  assert.equal(COST_KEY, "green-thumb-costs-v1");
});

test("cost per kg uses only recorded costs and recorded harvest weights", () => {
  const rows = costPerHarvest(
    [cost(), cost({ id: "c2", item: "compost", amount: 18 })],
    [{ crop: "Tomato", weightKg: 10 }, { crop: "Bean", weightKg: 2 }]
  );
  assert.deepEqual(rows, [
    { crop: "Bean", totalCost: 0, items: 0, harvestKg: 2, costPerKg: null },
    { crop: "Tomato", totalCost: 30, items: 2, harvestKg: 10, costPerKg: 3 },
  ]);
});

test("a crop with costs but no harvest never reports zero cost per kg", () => {
  const rows = costPerHarvest([cost()], []);
  assert.deepEqual(rows, [{ crop: "Tomato", totalCost: 12, items: 1, harvestKg: null, costPerKg: null }]);
  assert.deepEqual(costSummary([cost(), cost({ id: "c2", item: "compost", amount: 8 })]), { total: 2, amount: 20, items: ["compost", "seed"] });
});

import { test } from "node:test";
import * as assert from "node:assert/strict";
import { filterInventory, INVENTORY, inventoryStats, PHASE_LABELS } from "../lib/inventory";

test("inventory covers all six supplied categories with unique ids", () => {
  assert.equal(INVENTORY.length, 49);
  assert.equal(new Set(INVENTORY.map(i => i.id)).size, INVENTORY.length);
  const stats = inventoryStats();
  assert.equal(stats.byCategory.length, 6);
  assert.ok(stats.byCategory.every(c => c.count > 0));
});

test("every item has measurement, application and a labelled phase", () => {
  for (const i of INVENTORY) {
    assert.ok(i.measures.length > 0, i.id);
    assert.ok(i.application.length > 0, i.id);
    assert.ok(PHASE_LABELS[i.phase], `${i.id} has unlabelled phase ${i.phase}`);
  }
});

test("operator cautions are preserved, not softened", () => {
  const npk = INVENTORY.find(i => i.id === "npk-probe")!;
  assert.equal(npk.phase, 0);
  assert.match(npk.caution!, /independently validated/i);
  const ec = INVENTORY.find(i => i.id === "ec-meter")!;
  assert.match(ec.caution!, /NOT a direct measurement/i);
  const drone = INVENTORY.find(i => i.id === "multispectral")!;
  assert.match(drone.caution!, /cannot reliably identify/i);
});

test("filters work by category and phase", () => {
  assert.equal(filterInventory("water", "all").length, INVENTORY.filter(i => i.category === "water").length);
  assert.ok(filterInventory("all", 1).every(i => i.phase === 1));
  assert.ok(filterInventory("soil", 0).every(i => i.category === "soil" && i.phase === 0));
});

test("GDD model is marked as already shipped in the app", () => {
  const gdd = INVENTORY.find(i => i.id === "gdd-model")!;
  assert.match(gdd.application, /Already in Green Thumb/i);
});

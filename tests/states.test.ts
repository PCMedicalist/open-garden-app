import { test } from "node:test";
import * as assert from "node:assert/strict";
import { findStateByName, STATE_BY_CODE, STATE_CENTERS, STATES } from "../lib/states";

test("all 50 states are present, unique and sorted by code", () => {
  assert.equal(STATES.length, 50);
  assert.equal(new Set(STATES.map(s => s.code)).size, 50);
  assert.deepEqual([...STATES.map(s => s.code)].sort(), STATES.map(s => s.code));
});

test("every state has a verified NASS URL and a map center", () => {
  for (const s of STATES) {
    assert.match(s.nassUrl, /^https:\/\/www\.nass\.usda\.gov\/Statistics_by_State\//);
    assert.ok(s.nassUrl.endsWith("/index.php"));
    const c = STATE_CENTERS[s.code];
    assert.ok(c && Math.abs(c.latitude) <= 90 && Math.abs(c.longitude) <= 180, `${s.code} center invalid`);
  }
});

test("multi-word state names map to underscore URLs", () => {
  assert.equal(findStateByName("new york")?.code, "NY");
  assert.equal(STATE_BY_CODE["NY"].nassUrl.includes("New_York"), true);
  assert.equal(STATE_BY_CODE["ND"].nassUrl.includes("North_Dakota"), true);
  assert.equal(findStateByName("not a state"), undefined);
});

test("only Texas claims a local dataset", () => {
  assert.deepEqual(STATES.filter(s => s.hasLocalDataset).map(s => s.code), ["TX"]);
});

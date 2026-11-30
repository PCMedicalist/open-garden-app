import { test } from "node:test";
import * as assert from "node:assert/strict";
import { isDone, parseDone, progress, SETUP_KEY, SETUP_STEPS } from "../lib/hardware-setup";

test("checklist steps are grounded and unique", () => {
  const ids = SETUP_STEPS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(SETUP_STEPS.length >= 6);
  for (const s of SETUP_STEPS) { assert.ok(s.title && s.detail && s.sensorClass); }
});

test("progress counts only known ids and never exceeds total", () => {
  const p = progress(["curve", "depths", "bogus-id"]);
  assert.deepEqual(p, {
    completed: 2, total: SETUP_STEPS.length,
    percent: Math.round((2 / SETUP_STEPS.length) * 100),
    byClass: { "soil-moisture": 2, "air-humidity": 0, general: 0, safety: 0 },
  });
});

test("storage validation rejects unknown ids loudly", () => {
  assert.equal(isDone(["curve", "lab"]), true);
  assert.equal(isDone(["curve", "not-a-step"]), false);
  assert.equal(isDone("curve"), false);
  assert.deepEqual(parseDone(null), []);
  assert.throws(() => parseDone('["not-a-step"]'), /invalid/);
  assert.equal(SETUP_KEY, "green-thumb-hardware-setup-v1");
});

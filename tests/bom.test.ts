import { test } from "node:test";
import * as assert from "node:assert/strict";
import { bomTotals, buildBom, PILOT_DEFAULTS, validateBom } from "../lib/bom";

test("pilot defaults produce the operator's recipe", () => {
  const lines = buildBom(PILOT_DEFAULTS);
  const probes = lines.find(l => l.item.includes("Soil-moisture probes"))!;
  assert.equal(probes.quantity, 6); // 3 zones x 2 depths
  assert.ok(lines.some(l => l.item === "Weather station" && l.quantity === 1));
  assert.ok(lines.some(l => l.item === "Flow meter" && l.quantity === 3));
  assert.ok(lines.some(l => l.item.includes("Laboratory soil baseline")));
  assert.equal(bomTotals(lines).sensorProbes, 6);
});

test("quantities scale with grower inputs", () => {
  const lines = buildBom({ ...PILOT_DEFAULTS, zones: 2, moistureDepthsPerZone: 3, irrigationZones: 5, includeCamera: true });
  assert.equal(lines.find(l => l.item.includes("Soil-moisture probes"))!.quantity, 6);
  assert.equal(lines.find(l => l.item === "Flow meter")!.quantity, 5);
  assert.ok(lines.some(l => l.item.includes("Fixed RGB field camera")));
});

test("invalid inputs fail loudly instead of inventing quantities", () => {
  assert.throws(() => buildBom({ ...PILOT_DEFAULTS, zones: -1 }), /zones/);
  assert.throws(() => buildBom({ ...PILOT_DEFAULTS, moistureDepthsPerZone: 1.5 }), /must be/);
  assert.deepEqual(validateBom(PILOT_DEFAULTS), []);
});

test("no prices or currency are present in the BOM", () => {
  const text = JSON.stringify(buildBom(PILOT_DEFAULTS));
  assert.ok(!/[$€£]|\bprice\b|\bcost\b/i.test(text));
});

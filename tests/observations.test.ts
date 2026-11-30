import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  exportObservations, isObservation, observationSummary, OBS_KEY, parseObservations, validateObservation,
} from "../lib/observations";

const row = (over: Record<string, unknown> = {}) => ({
  id: "o1", at: "2026-07-02T10:00:00Z", crop: "Tomato", bed: "Bed 2",
  symptom: "yellow spots on lower leaves", count: 3, actionTaken: "removed one leaf, watching", ...over,
});

test("valid observations pass validation", () => {
  assert.equal(isObservation(row()), true);
  assert.equal(validateObservation(row()), null);
});

test("diagnosis or treatment wording is rejected — no advice creeps in", () => {
  assert.match(validateObservation(row({ symptom: "spray with fungicide" })) ?? "", /observations only/);
  assert.match(validateObservation(row({ actionTaken: "applied pesticide at label dose" })) ?? "", /observations only/);
  assert.match(validateObservation(row({ symptom: "blight is confirmed" })) ?? "", /observations only/);
});

test("malformed counts and missing fields fail loudly", () => {
  assert.equal(isObservation(row({ count: -1 })), false);
  assert.equal(isObservation(row({ count: "3" })), false);
  assert.equal(isObservation(row({ symptom: "" })), false);
  assert.throws(() => parseObservations("{}"), /must be a JSON array/);
  assert.throws(() => parseObservations(JSON.stringify([row({ count: -1 })])), /invalid/);
});

test("export is tagged and summary counts only recorded observations", () => {
  const doc = JSON.parse(exportObservations([row(), row({ id: "o2", crop: "Bean", count: 2 })]));
  assert.equal(doc.schema, "green-thumb-observations-v1");
  assert.match(doc.note, /Not a diagnosis/);
  assert.deepEqual(observationSummary(doc.observations), {
    total: 2, plantsCounted: 5, crops: ["Bean", "Tomato"], byCrop: { Tomato: 1, Bean: 1 },
  });
  assert.equal(OBS_KEY, "green-thumb-observations-v1");
});

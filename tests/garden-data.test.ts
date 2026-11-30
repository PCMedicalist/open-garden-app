import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  DATA_KEY, SCHEMA, emptyCollections, type Envelope, isEnvelope, mergeEnvelope, migrateLegacy, parseEnvelope,
  serializeEnvelope, totalRecords,
} from "../lib/garden-data";
import { STORAGE_KEY } from "../lib/journal";
import { PLANTING_KEY, MOISTURE_KEY } from "../lib/garden-tools";
import { HARVEST_KEY, SEED_KEY } from "../lib/season";
import { OBS_KEY } from "../lib/observations";
import { COST_KEY } from "../lib/costs";
import { SETUP_KEY } from "../lib/hardware-setup";

const legacy = {
  [STORAGE_KEY]: JSON.stringify([{ id: "j1", at: "2026-06-01T10:00:00Z", kind: "watering", crop: "Tomato", note: "watered", amountLitres: 12, waterIntent: "actual" }]),
  [PLANTING_KEY]: JSON.stringify({ lastFrost: "2026-04-20", firstFrost: "2026-10-25", crops: [] }),
  [MOISTURE_KEY]: JSON.stringify([{ id: "m1", sensorId: "s1", depthCm: 10, volumetricPct: 28, observedAt: "2026-06-01T10:00:00Z" }]),
  [HARVEST_KEY]: JSON.stringify([{ id: "h1", at: "2026-07-01T00:00:00Z", crop: "Tomato", bed: "", note: "", weightKg: 5 }]),
  [SEED_KEY]: JSON.stringify([{ id: "s1", crop: "Tomato", variety: "", source: "", lotCode: "", season: "", germinationNote: "" }]),
  [OBS_KEY]: JSON.stringify([{ id: "o1", at: "2026-07-02T00:00:00Z", crop: "Tomato", bed: "", symptom: "spots", count: 2, actionTaken: "" }]),
  [COST_KEY]: JSON.stringify([{ id: "c1", at: "2026-05-01T00:00:00Z", crop: "Tomato", item: "seed", amount: 10, note: "" }]),
  [SETUP_KEY]: JSON.stringify(["curve", "depths"]),
};
const read = (k: string) => legacy[k] ?? null;

test("migration reads all eight stores without deleting them", () => {
  const before = Object.values(legacy);
  const { envelope, report } = migrateLegacy(read);
  assert.equal(envelope.schema, SCHEMA);
  assert.equal(totalRecords(envelope), 8); // 1 each, frost + checklist wrapped as records
  assert.deepEqual(Object.values(legacy), before, "legacy stores must be untouched");
  assert.deepEqual(report, {
    journal: "migrated 1 record(s)", planting: "migrated 1 record(s)", moisture: "migrated 1 record(s)",
    harvests: "migrated 1 record(s)", seeds: "migrated 1 record(s)", observations: "migrated 1 record(s)",
    costs: "migrated 1 record(s)", setup: "migrated 1 record(s)",
  });
});

test("malformed legacy store is reported and skipped, not silently dropped", () => {
  const { envelope, report } = migrateLegacy((k) => k === OBS_KEY ? "not json" : read(k));
  assert.match(report.observations, /SKIPPED/);
  assert.equal(envelope.data.observations.length, 0);
  assert.equal(totalRecords(envelope), 7);
});

test("envelope validates strictly and rejects unknown versions", () => {
  const { envelope } = migrateLegacy(read);
  const text = serializeEnvelope(envelope);
  assert.equal(isEnvelope(JSON.parse(text)), true);
  assert.deepEqual(parseEnvelope(text), envelope);
  const bad = JSON.parse(text); bad.schema = "green-thumb-data-v9";
  assert.throws(() => parseEnvelope(JSON.stringify(bad)), /not a valid Green Thumb data file/);
  assert.throws(() => serializeEnvelope({ ...envelope, schema: "x" } as never), /refusing to export/);
  assert.equal(DATA_KEY, "green-thumb-data-v1");
});

test("merge adds new ids, skips identical, and surfaces conflicts honestly", () => {
  const { envelope } = migrateLegacy(read);
  const incoming = structuredClone(envelope);
  incoming.data.journal.push({ id: "j2", at: "2026-06-02T10:00:00Z", kind: "note", crop: "Bean", note: "new" });
  incoming.data.journal[0] = { ...incoming.data.journal[0], note: "edited elsewhere" };
  const r = mergeEnvelope(envelope, incoming);
  assert.equal(r.added, 1);
  assert.equal(r.skippedIdentical, 7);
  assert.deepEqual(r.conflicts, [{ collection: "journal", id: "j1", reason: "ids match but contents differ — local version kept" }]);
  assert.match((r.merged.data.journal[0] as { note: string }).note, /watered/, "local version must win");
  assert.equal(totalRecords(r.merged), 9);
  assert.equal(totalRecords(envelope), 8, "merge must not mutate the inputs");
});

test("empty migration is a valid portable envelope", () => {
  const env: Envelope = { schema: SCHEMA, exportedAt: new Date().toISOString(), note: "", data: emptyCollections() };
  assert.equal(isEnvelope(env), true);
  assert.equal(totalRecords(env), 0);
});

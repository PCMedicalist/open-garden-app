import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  depthStats, eventOffsets, exportSoilReadings, isFrostDates, isSoilReading, parseSoilReadings,
  seasonSummary, type FrostDates, type SoilReading,
} from "../lib/garden-tools";

const dates: FrostDates = { lastFrost: "2026-04-15", firstFrost: "2026-10-20" };
const reading = (o: Partial<SoilReading> = {}): SoilReading => ({
  sensorId: "soil-10cm", observedAt: "2026-06-01T09:00:00Z", depthCm: 10, volumetricPct: 28, ...o,
});

test("frost validation rejects impossible or malformed dates", () => {
  assert.ok(isFrostDates(dates));
  assert.ok(!isFrostDates({ lastFrost: "04/15/2026", firstFrost: "2026-10-20" }));
  assert.ok(!isFrostDates({ lastFrost: "not-a-date", firstFrost: "2026-10-20" }));
});

test("season summary computes from real grower dates only", () => {
  const s = seasonSummary(dates, () => new Date("2026-06-01T12:00:00Z"));
  assert.equal(s.seasonLengthDays, 188);
  assert.equal(s.daysUntilLastFrost, -47);
  assert.equal(s.daysUntilFirstFrost, 141);
  assert.equal(s.phase, "growing season");
  assert.throws(() => seasonSummary({ lastFrost: "2026-10-20", firstFrost: "2026-04-15" }), /after last frost/);
});

test("event offsets are relative to grower-entered frost dates", () => {
  const e = eventOffsets({ id: "1", crop: "Tomato", date: "2026-05-01", note: "transplanted" }, dates);
  assert.equal(e.fromLastFrost, 16);
  assert.equal(e.fromFirstFrost, -172);
});

test("soil contract mirrors core GroundMoisture bounds", () => {
  assert.ok(isSoilReading(reading()));
  assert.ok(!isSoilReading(reading({ depthCm: 0 })));
  assert.ok(!isSoilReading(reading({ volumetricPct: 101 })));
  assert.ok(!isSoilReading(reading({ sensorId: "" })));
  assert.throws(() => parseSoilReadings("{}"), /must be a JSON array/);
  assert.throws(() => parseSoilReadings(JSON.stringify([{ bad: 1 }])), /invalid reading/);
});

test("depth stats average only real readings and report honest trends", () => {
  const rows = [
    reading({ observedAt: "2026-06-01T09:00:00Z", volumetricPct: 28 }),
    reading({ observedAt: "2026-06-02T09:00:00Z", volumetricPct: 24 }),
    reading({ depthCm: 30, observedAt: "2026-06-02T09:00:00Z", volumetricPct: 35 }),
  ];
  const s = depthStats(rows);
  assert.equal(s.length, 2);
  assert.equal(s[0].depthCm, 10);
  assert.equal(s[0].averagePct, 26);
  assert.equal(s[0].latestPct, 24);
  assert.equal(s[0].trendPct, -4);
  assert.equal(s[1].trendPct, null);
});

test("export carries schema and real export time, no identity", () => {
  const doc = JSON.parse(exportSoilReadings([reading()], () => new Date("2026-11-28T00:00:00Z")));
  assert.equal(doc.schema, "green-thumb-soil-v1");
  assert.equal(doc.exportedAt, "2026-11-28T00:00:00.000Z");
  assert.equal(doc.readings[0].depthCm, 10);
});

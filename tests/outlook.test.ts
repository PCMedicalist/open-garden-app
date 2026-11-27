import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  buildOutlook, DEFAULT_CROP, fromOpenMeteoDaily, growingDegreeDays, outlookApiUrl, waterDeficit,
  type DailyWeather,
} from "../lib/outlook";

const DAYS: DailyWeather[] = [
  { date: "2026-11-27", tMaxC: 20, tMinC: 3.1, rainMm: 0, sunshineHours: 10.2, windKmh: 16.7 },
  { date: "2026-11-28", tMaxC: 24, tMinC: 5.9, rainMm: 3, sunshineHours: 10.2, windKmh: 21.7 },
  { date: "2026-11-29", tMaxC: 18.6, tMinC: -2, rainMm: 0.5, sunshineHours: 9.9, windKmh: 27.9 },
];

const PAYLOAD = {
  daily: {
    time: ["2026-11-27", "2026-11-28"],
    temperature_2m_max: [20, 24],
    temperature_2m_min: [3.1, 5.9],
    precipitation_sum: [0, 3],
    sunshine_duration: [36617.17, 36574.5],
    wind_speed_10m_max: [16.7, 21.7],
  },
};

test("daily payload parses seconds to hours and rejects short arrays", () => {
  const days = fromOpenMeteoDaily(PAYLOAD);
  assert.equal(days.length, 2);
  assert.equal(days[0].sunshineHours, 10.2);
  assert.equal(days[1].rainMm, 3);
  assert.throws(() => fromOpenMeteoDaily({ daily: { time: ["x"], temperature_2m_max: [1] } }), /missing required arrays/);
});

test("GDD clamps below base and above ceiling", () => {
  assert.equal(growingDegreeDays(DAYS[0], 10, 30), 1.6);
  assert.equal(growingDegreeDays({ ...DAYS[0], tMaxC: 4, tMinC: 2 }, 10, 30), 0);
  assert.equal(growingDegreeDays({ ...DAYS[0], tMaxC: 45, tMinC: 40 }, 10, 30), 20);
  assert.throws(() => growingDegreeDays(DAYS[0], 30, 10), /ceiling > base/);
});

test("water budget never goes negative and never invents rain", () => {
  assert.equal(waterDeficit(0, 3), 3);
  assert.equal(waterDeficit(5, 3), 0);
  assert.throws(() => waterDeficit(-1, 3), /must be non-negative/);
});

test("outlook totals, frost flags and sources are honest", () => {
  const result = buildOutlook(DAYS, DEFAULT_CROP, { zip: "78701", place: "Austin", state: "TX", latitude: 30.27, longitude: -97.74 });
  assert.equal(result.days.length, 3);
  assert.equal(result.days[0].tMaxC, 20);
  assert.equal(result.days[0].tMinC, 3.1);
  assert.equal(result.frostDays, 1);
  assert.equal(result.totalRainMm, 3.5);
  assert.equal(result.totalDeficitMm, 3 + 0 + 2.5);
  assert.equal(result.measured, false);
  assert.ok(result.sources.some(s => s === "zip:78701"));
});

test("frost threshold follows the grower, not a hardcoded crop", () => {
  const warm = buildOutlook(DAYS, { ...DEFAULT_CROP, frostToleranceC: -5 }, null);
  assert.equal(warm.frostDays, 0);
});

test("API URL uses only verified daily fields", () => {
  const url = outlookApiUrl({ latitude: 30.2672, longitude: -97.7431 });
  for (const f of ["temperature_2m_max", "temperature_2m_min", "precipitation_sum", "sunshine_duration", "wind_speed_10m_max"]) {
    assert.ok(url.includes(f));
  }
  assert.ok(!url.includes("et0"));
});

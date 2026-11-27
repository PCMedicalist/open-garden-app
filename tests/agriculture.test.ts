import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  DEFAULT_POLICY, averageMoisture, formatTemperature, fromOpenMeteo, fromZipPayload,
  planWatering, toFahrenheit, validateWeather,
  type SoilReading, type WeatherInput,
} from "../lib/agriculture";

const weather: WeatherInput = {
  observedAt: "2026-11-27T12:00:00Z",
  source: "open-meteo",
  temperatureC: 24.5,
  humidityPct: 58,
  rainfallForecastMm: 0.4,
};
const soil: SoilReading[] = [
  { sensorId: "soil-10cm", depthCm: 10, volumetricPct: 28 },
  { sensorId: "soil-30cm", depthCm: 30, volumetricPct: 33 },
];

test("weather validation accepts a good snapshot", () => {
  assert.deepEqual(validateWeather(weather), []);
});

test("weather validation rejects out-of-range humidity", () => {
  const bad = { ...weather, humidityPct: 140 };
  assert.ok(validateWeather(bad).some((e) => e.includes("humidity")));
});

test("average moisture matches the Python fixture (30.5%)", () => {
  assert.equal(averageMoisture(soil), 30.5);
});

test("planning emits a 9 min / 27 L plan with cited evidence", () => {
  const plan = planWatering(weather, soil);
  assert.equal(plan.durationMin, 9);
  assert.equal(plan.volumeL, 27);
  assert.equal(plan.measured, false);
  assert.deepEqual(plan.evidence, ["soil-10cm", "soil-30cm", "weather:open-meteo"]);
});

test("rain forecast defers watering", () => {
  const plan = planWatering({ ...weather, rainfallForecastMm: 5 }, soil);
  assert.equal(plan.durationMin, 0);
  assert.ok(plan.rationale.includes("Forecast"));
});

test("adequate moisture defers watering", () => {
  const wet: SoilReading[] = [{ sensorId: "soil-10cm", depthCm: 10, volumetricPct: 40 }];
  assert.equal(planWatering(weather, wet).durationMin, 0);
});

test("empty soil readings fail loudly", () => {
  assert.throws(() => planWatering(weather, []), /at least one/);
});

test("Open-Meteo payload maps to contract", () => {
  const w = fromOpenMeteo({
    current: { time: "2026-11-27T04:45", temperature_2m: 3.4, relative_humidity_2m: 82 },
    daily: { precipitation_sum: [0] },
  });
  assert.equal(w.temperatureC, 3.4);
  assert.equal(w.humidityPct, 82);
  assert.equal(w.rainfallForecastMm, 0);
  assert.equal(w.source, "open-meteo");
  assert.ok(w.observedAt.includes("T"));
});

test("incomplete Open-Meteo payload fails loudly", () => {
  assert.throws(() => fromOpenMeteo({ current: { temperature_2m: 3.4 } }), /missing/);
});

test("policy bounds are respected", () => {
  const tiny = { ...DEFAULT_POLICY, maxDurationMin: 2 };
  const plan = planWatering(weather, soil, tiny);
  assert.ok(plan.durationMin <= 2);
  assert.ok(plan.volumeL <= 2 * tiny.maxLitersPerMin);
});

test("Fahrenheit conversion matches known anchors", () => {
  assert.equal(toFahrenheit(0), 32);
  assert.equal(toFahrenheit(100), 212);
  assert.equal(toFahrenheit(-40), -40);
  assert.equal(toFahrenheit(3.4), 38.1);
});

test("temperature display shows both scales", () => {
  assert.equal(formatTemperature(3.4), "3.4°C / 38.1°F");
});

test("ZIP payload maps to location", () => {
  const z = fromZipPayload({
    "post code": "78701",
    places: [{ "place name": "Austin", "state abbreviation": "TX", latitude: "30.2713", longitude: "-97.7426" }],
  });
  assert.equal(z.zip, "78701");
  assert.equal(z.place, "Austin");
  assert.equal(z.state, "TX");
  assert.equal(z.latitude, 30.2713);
});

test("malformed ZIP payload fails loudly", () => {
  assert.throws(() => fromZipPayload({ places: [] }), /valid coordinates/);
  assert.throws(() => fromZipPayload({ places: [{ latitude: "999", longitude: "0" }] }), /valid coordinates/);
});

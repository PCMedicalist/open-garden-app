import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  assertWithinLimit, buildCountUrl, buildDataUrl, MAX_RECORDS, parseAcreage, parseCount, readKey,
} from "../lib/quickstats";

test("key is read only from server env, never inlined", () => {
  assert.equal(readKey({}), null);
  assert.equal(readKey({ QUICKSTATS_API_KEY: "   " }), null);
  assert.equal(readKey({ QUICKSTATS_API_KEY: " real-key " }), "real-key");
  assert.equal(readKey({ NASS_QUICK_STATS: "nass-key" }), "nass-key");
  assert.equal(readKey({ QUICKSTATS_API_KEY: "", NASS_QUICK_STATS: "fallback" }), "fallback");
});

test("URLs put the key in the query and never expose it in code", () => {
  const count = buildCountUrl("secret", { commodity_desc: "CORN", state_alpha: "IA" });
  const data = buildDataUrl("secret", { commodity_desc: "CORN", state_alpha: "IA" });
  assert.match(count, /^https:\/\/quickstats\.nass\.usda\.gov\/api\/get_counts\/\?/);
  assert.match(count, /key=secret/);
  assert.match(data, /\/api_GET\/\?/);
  assert.match(data, /format=JSON/);
});

test("parseCount handles documented shapes and fails loudly otherwise", () => {
  assert.deepEqual(parseCount({ count: 12 }), { available: true, count: 12 });
  assert.deepEqual(parseCount({ Count: "7" }), { available: true, count: 7 });
  assert.deepEqual(parseCount({}), { available: false, reason: "no count field in response" });
});

test("50,000-record guard rejects oversized requests", () => {
  assert.equal(MAX_RECORDS, 50000);
  assert.doesNotThrow(() => assertWithinLimit(50000));
  assert.throws(() => assertWithinLimit(50001), /narrow the filters/);
});

test("acreage parser keeps real values and rejects malformed rows", () => {
  const rows = parseAcreage({ data: [{
    State: "IOWA", County: "POLK", Year: 2024, Commodity: "CORN", "Statistic Description": "ACRE PLANTED", Value: 120000, Unit: "ACRES",
  }]});
  assert.equal(rows[0].value, 120000);
  assert.equal(rows[0].statistic, "ACRE PLANTED");
  assert.equal(rows[0].county, "POLK");
  assert.throws(() => parseAcreage({ data: [{ Year: 2024 }] }), /invalid value/);
  assert.throws(() => parseAcreage({ nope: 1 }), /no data array/);
});

test("retry constants are bounded", async () => {
  const q = await import("../lib/quickstats");
  assert.equal(q.QUICKSTATS_ATTEMPTS, 2);
  assert.ok(q.QUICKSTATS_RETRY_DELAY_MS <= 2000);
  assert.ok(q.QUICKSTATS_TIMEOUT_MS <= 15000);
});

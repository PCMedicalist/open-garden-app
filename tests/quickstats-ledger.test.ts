import { test } from "node:test";
import * as assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "gt-ledger-"));
process.env.QUICKSTATS_LEDGER_FILE = join(dir, "ledger.json");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { allow, DAILY_CALL_CEILING, keyId, record, snapshot } = require("../lib/quickstats-ledger") as typeof import("../lib/quickstats-ledger");
const { writeFileSync } = require("node:fs") as typeof import("node:fs");
function reset() { writeFileSync(process.env.QUICKSTATS_LEDGER_FILE!, JSON.stringify({ entries: [] })); }

test("key is hashed to a short id, never stored or returned verbatim", () => {
  const id = keyId("my-secret-key");
  assert.match(id, /^[0-9a-f]{12}$/);
  assert.ok(!id.includes("secret"));
});

test("ledger records real fields with an injected clock and no key", () => {
  reset();
  const at = new Date("2026-11-27T12:00:00.000Z");
  const e = record({ key: "k", state: "IA", commodity: "CORN", year: "2024", countsCall: true, dataCall: true, rows: 3, ok: true }, () => at);
  assert.equal(e.at, "2026-11-27T12:00:00.000Z");
  assert.equal(e.keyId, keyId("k"));
  assert.ok(!JSON.stringify(e).includes('"key"'));
});

test("callsToday counts both upstream calls and resets on a new day", () => {
  reset();
  const day1 = new Date("2026-11-27T23:59:00.000Z");
  record({ key: "k", state: "IA", commodity: "CORN", year: "2024", countsCall: true, dataCall: true, rows: 0, ok: false, reason: "timeout" }, () => day1);
  assert.equal(snapshot(() => day1).callsToday, 2);
  const day2 = new Date("2026-11-28T00:01:00.000Z");
  assert.equal(snapshot(() => day2).callsToday, 0);
  assert.equal(allow(() => day2), true);
});

test("daily ceiling refuses further calls and is configurable via constant", () => {
  reset();
  assert.ok(DAILY_CALL_CEILING > 0 && DAILY_CALL_CEILING <= 500);
  const at = new Date("2026-11-29T12:00:00.000Z");
  for (let i = 0; i < DAILY_CALL_CEILING / 2; i++) {
    record({ key: "k", state: "IA", commodity: "CORN", year: "2024", countsCall: true, dataCall: true, rows: 1, ok: true }, () => at);
  }
  assert.equal(snapshot(() => at).callsToday, DAILY_CALL_CEILING);
  assert.equal(allow(() => at), false);
});

test("snapshot is labelled per-instance and contains no key material", () => {
  reset();
  const at = new Date("2026-11-30T12:00:00.000Z");
  record({ key: "super-secret", state: "IA", commodity: "CORN", year: "2024", countsCall: true, dataCall: false, rows: 0, ok: true }, () => at);
  const s = JSON.stringify(snapshot(() => at));
  assert.ok(s.includes("per-server-instance"));
  assert.ok(!s.includes("super-secret"));
});

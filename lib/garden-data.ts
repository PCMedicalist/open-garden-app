// Unified Green Thumb data envelope — one versioned, portable record.
// PURE logic: no localStorage, no network, no DOM. Storage is injected so the
// same code runs in the browser, in tests, and in a future sync worker.
//
// Design rules (honest by construction):
//   * every collection is an array of records with a stable `id`;
//   * migration reads the 8 legacy stores but NEVER deletes or edits them;
//   * import merges by id: identical records are skipped, different ones are
//     recorded as conflicts for the grower to see — never silently overwritten;
//   * unknown schema versions fail loudly. No guesses, no invented data.

import { isEntry, parseJournal, STORAGE_KEY, type JournalEntry } from "./journal";
import {
  isFrostDates, isSoilReading, parseSoilReadings, PLANTING_KEY, MOISTURE_KEY,
  type FrostDates, type SoilReading,
} from "./garden-tools";
import {
  isHarvest, isSeedLot, parseList, HARVEST_KEY, SEED_KEY,
  type HarvestRecord, type SeedLot,
} from "./season";
import { isObservation, parseObservations, OBS_KEY, type Observation } from "./observations";
import { isCost, parseCosts, COST_KEY, type CostEntry } from "./costs";
import { isDone, parseDone, SETUP_KEY } from "./hardware-setup";

export const DATA_KEY = "green-thumb-data-v1";
export const SCHEMA = "green-thumb-data-v1";

export type Collections = {
  journal: JournalEntry[];
  planting: FrostDates[];
  moisture: SoilReading[];
  harvests: HarvestRecord[];
  seeds: SeedLot[];
  observations: Observation[];
  costs: CostEntry[];
  setup: { id: string; done: string[] }[];
};

export type Envelope = {
  schema: typeof SCHEMA;
  exportedAt: string;
  note: string;
  data: Collections;
};

export type ReadStore = (key: string) => string | null;

export const emptyCollections = (): Collections => ({
  journal: [], planting: [], moisture: [], harvests: [], seeds: [], observations: [], costs: [], setup: [],
});

function idOf(v: unknown): string | null {
  if (!v || typeof v !== "object") return null;
  const id = (v as Record<string, unknown>).id;
  return typeof id === "string" && id ? id : null;
}

/**
 * Read the eight legacy localStorage keys into one envelope. Legacy stores are
 * left untouched — rollback is simply using them again. Bad records are
 * reported, never silently dropped: the caller sees the migration report.
 */
export function migrateLegacy(read: ReadStore): { envelope: Envelope; report: Record<string, string> } {
  const data = emptyCollections();
  const report: Record<string, string> = {};

  const collect = <T>(key: string, label: string, parse: () => T[]): T[] => {
    const raw = read(key);
    if (!raw || !raw.trim()) { report[label] = "no legacy data"; return []; }
    try {
      const rows = parse();
      report[label] = `migrated ${rows.length} record(s)`;
      return rows;
    } catch (e) {
      report[label] = `SKIPPED — ${e instanceof Error ? e.message : "unreadable"}`;
      return [];
    }
  };

  data.journal = collect(STORAGE_KEY, "journal", () => parseJournal(read(STORAGE_KEY)));
  data.planting = collect(PLANTING_KEY, "planting", () => {
    // Frost dates is a single object, not an array — give it a stable id.
    const parsed = JSON.parse(read(PLANTING_KEY) ?? "null");
    if (parsed && !isFrostDates(parsed)) throw new Error("invalid frost dates");
    return parsed ? [{ ...parsed, id: "frost-dates" }] : [];
  });
  data.moisture = collect(MOISTURE_KEY, "moisture", () => parseSoilReadings(read(MOISTURE_KEY)));
  data.harvests = collect(HARVEST_KEY, "harvests", () => parseList<HarvestRecord>(read(HARVEST_KEY), isHarvest, "harvest"));
  data.seeds = collect(SEED_KEY, "seeds", () => parseList<SeedLot>(read(SEED_KEY), isSeedLot, "seeds"));
  data.observations = collect(OBS_KEY, "observations", () => parseObservations(read(OBS_KEY)));
  data.costs = collect(COST_KEY, "costs", () => parseCosts(read(COST_KEY)));
  data.setup = collect(SETUP_KEY, "setup", () => {
    const done = parseDone(read(SETUP_KEY));
    return done.length ? [{ id: "checklist", done }] : [];
  });

  return {
    envelope: { schema: SCHEMA, exportedAt: new Date().toISOString(), note: "Grower-entered records only. Not agronomic advice. No identity or financial institution data.", data },
    report,
  };
}

export function isEnvelope(v: unknown): v is Envelope {
  if (!v || typeof v !== "object") return false;
  const e = v as Record<string, unknown>;
  if (e.schema !== SCHEMA || typeof e.exportedAt !== "string" || Number.isNaN(Date.parse(e.exportedAt))) return false;
  const d = e.data as Record<string, unknown> | undefined;
  if (!d || typeof d !== "object") return false;
  const keys: (keyof Collections)[] = ["journal", "planting", "moisture", "harvests", "seeds", "observations", "costs", "setup"];
  if (!keys.every((k) => Array.isArray(d[k]))) return false;
  const guards: Record<string, (v: unknown) => boolean> = {
    journal: isEntry, planting: (v) => isFrostDates(v) && !!idOf(v), moisture: isSoilReading,
    harvests: isHarvest, seeds: isSeedLot, observations: isObservation, costs: isCost,
    setup: (v) => { const o = v as Record<string, unknown> | null; return !!o && typeof o.id === "string" && isDone(o.done); },
  };
  return keys.every((k) => ((d[k] as unknown[]) as unknown[]).every((row) => guards[k](row)));
}

export function parseEnvelope(raw: string): Envelope {
  const parsed: unknown = JSON.parse(raw);
  if (!isEnvelope(parsed)) throw new Error("not a valid Green Thumb data file — import aborted");
  return parsed;
}

export function serializeEnvelope(env: Envelope): string {
  if (!isEnvelope(env)) throw new Error("refusing to export invalid data");
  return JSON.stringify(env, null, 2);
}

export type MergeResult = {
  merged: Envelope;
  added: number;
  skippedIdentical: number;
  conflicts: { collection: string; id: string; reason: string }[];
};

/**
 * Merge incoming records into the current envelope by id. An unchanged record
 * is skipped; a different record with the same id is a CONFLICT — the current
 * version wins locally and the conflict is reported for the grower to inspect.
 * Nothing is guessed and nothing is silently overwritten.
 */
export function mergeEnvelope(current: Envelope, incoming: Envelope): MergeResult {
  const out: Envelope = {
    ...current,
    data: Object.fromEntries(Object.keys(current.data).map((k) => [k, [...(current.data as unknown as Record<string, unknown[]>)[k]]])) as unknown as Collections,
  };
  let added = 0, skippedIdentical = 0;
  const conflicts: MergeResult["conflicts"] = [];

  for (const key of Object.keys(incoming.data) as (keyof Collections)[]) {
    const target = (out.data as unknown as Record<string, unknown[]>)[key];
    const byId = new Map(target.map((row) => [idOf(row), row]));
    for (const row of (incoming.data as unknown as Record<string, unknown[]>)[key]) {
      const id = idOf(row);
      if (!id) { conflicts.push({ collection: key, id: "(missing id)", reason: "record has no stable id" }); continue; }
      const existing = byId.get(id);
      if (!existing) {
        target.push(row); byId.set(id, row); added += 1; continue;
      }
      if (JSON.stringify(existing) === JSON.stringify(row)) { skippedIdentical += 1; continue; }
      conflicts.push({ collection: key, id, reason: "ids match but contents differ — local version kept" });
    }
  }
  return { merged: out, added, skippedIdentical, conflicts };
}

export function totalRecords(env: Envelope): number {
  return Object.values(env.data).reduce((n, rows) => n + rows.length, 0);
}

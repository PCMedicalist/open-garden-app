// Season comparison / harvest recorder / seed inventory — PURE logic.
// HONESTY: all figures come from grower-entered records. Yield-per-area is only
// computed when BOTH weight and area were entered; otherwise it is null, never
// estimated. Season comparison reads the existing journal only.

import { journalStats, type JournalEntry } from "./journal";

export const HARVEST_KEY = "green-thumb-harvest-v1";
export const SEED_KEY = "green-thumb-seeds-v1";

export type HarvestRecord = {
  id: string;
  at: string;          // ISO timestamp
  crop: string;
  bed: string;
  weightKg: number;    // grower-entered, >= 0
  count?: number;      // grower-entered, >= 0
  areaSquareMetres?: number; // > 0, only if entered
  note: string;
};

export type SeedLot = {
  id: string;
  crop: string;
  variety: string;
  source: string;       // grower-entered supplier, no prices
  lotCode: string;
  season: string;       // grower-entered, e.g. "2026"
  germinationNote: string;
};

export function isHarvest(v: unknown): v is HarvestRecord {
  if (!v || typeof v !== "object") return false;
  const h = v as Record<string, unknown>;
  if (typeof h.id !== "string" || !h.id) return false;
  if (typeof h.at !== "string" || Number.isNaN(Date.parse(h.at))) return false;
  if (typeof h.crop !== "string" || !h.crop.trim()) return false;
  if (typeof h.bed !== "string" || typeof h.note !== "string") return false;
  if (typeof h.weightKg !== "number" || !Number.isFinite(h.weightKg) || h.weightKg < 0) return false;
  if (h.count !== undefined && (typeof h.count !== "number" || !Number.isFinite(h.count) || h.count < 0)) return false;
  if (h.areaSquareMetres !== undefined && (typeof h.areaSquareMetres !== "number" || !Number.isFinite(h.areaSquareMetres) || h.areaSquareMetres <= 0)) return false;
  return true;
}

export function isSeedLot(v: unknown): v is SeedLot {
  if (!v || typeof v !== "object") return false;
  const s = v as Record<string, unknown>;
  return typeof s.id === "string" && !!s.id &&
    ["crop", "variety", "source", "lotCode", "season", "germinationNote"].every((k) => typeof s[k] === "string");
}

export function parseList<T>(raw: string | null, guard: (v: unknown) => v is T, label: string): T[] {
  if (!raw || !raw.trim()) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error(`${label} must be a JSON array`);
  const bad = parsed.filter((x) => !guard(x));
  if (bad.length) throw new Error(`${bad.length} invalid ${label} record(s) — import aborted`);
  return parsed as T[];
}

export function exportRecords<T>(records: T[], schema: string, now: () => Date = () => new Date()): string {
  return JSON.stringify({ schema, exportedAt: now().toISOString(), note: "Grower-entered only. Not agronomic advice.", records }, null, 2);
}

export type HarvestStat = {
  crop: string;
  harvests: number;
  totalKg: number;
  totalCount: number;
  totalAreaSquareMetres: number;
  kgPerSquareMetre: number | null; // null unless area recorded on ALL harvests of this crop
  areaRecords: number;             // how many records contributed area
};

/** Per-crop totals. Yield-per-area is null when no area was entered — no invention. */
export function harvestStats(records: HarvestRecord[]): HarvestStat[] {
  const byCrop = new Map<string, HarvestRecord[]>();
  for (const r of records) {
    const list = byCrop.get(r.crop) ?? [];
    list.push(r); byCrop.set(r.crop, list);
  }
  return [...byCrop.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([crop, list]) => {
    const totalKg = list.reduce((s, r) => s + r.weightKg, 0);
    const totalCount = list.reduce((s, r) => s + (r.count ?? 0), 0);
    const totalAreaSquareMetres = list.reduce((s, r) => s + (r.areaSquareMetres ?? 0), 0);
    return {
      crop, harvests: list.length,
      totalKg: Math.round(totalKg * 100) / 100,
      totalCount,
      totalAreaSquareMetres: Math.round(totalAreaSquareMetres * 100) / 100,
      // Only compute a yield when EVERY harvest for the crop has an area.
      // Otherwise the ratio would silently mix measured and unmeasured beds.
      kgPerSquareMetre: list.every((r) => r.areaSquareMetres !== undefined) && totalAreaSquareMetres > 0
        ? Math.round((totalKg / totalAreaSquareMetres) * 1000) / 1000 : null,
      areaRecords: list.filter((r) => r.areaSquareMetres !== undefined).length,
    };
  });
}

export type SeasonRow = {
  year: number;
  entries: number;
  waterings: number;
  litres: number;
  observations: number;
};

/** Compare years from the existing journal. Years with no records are omitted. */
export function seasonComparison(entries: JournalEntry[]): SeasonRow[] {
  const byYear = new Map<number, JournalEntry[]>();
  for (const e of entries) {
    const y = new Date(e.at).getUTCFullYear();
    const list = byYear.get(y) ?? []; list.push(e); byYear.set(y, list);
  }
  return [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, list]) => {
    const s = journalStats(list);
    return { year, entries: s.total, waterings: s.byKind.watering, litres: s.waterLitres, observations: s.byKind.observation };
  });
}

// ---- Phase B: cross-year yield comparison --------------------------------
export type YearYield = {
  year: number;
  totalKg: number;
  areaRecords: number;
  harvests: number;
  kgPerSquareMetre: number | null; // null unless EVERY harvest for that year has an area
};

/**
 * Cross-year yield from the HARVEST records. A year only appears if it has at
 * least one real harvest; a yield ratio only appears if every harvest that year
 * recorded an area. No interpolation, no estimates, no derived weights.
 */
export function yearlyYield(harvests: HarvestRecord[]): YearYield[] {
  const byYear = new Map<number, HarvestRecord[]>();
  for (const h of harvests) {
    const y = new Date(h.at).getUTCFullYear();
    if (Number.isNaN(y)) continue;
    const list = byYear.get(y) ?? [];
    list.push(h); byYear.set(y, list);
  }
  return [...byYear.entries()].map(([year, list]) => {
    const totalKg = list.reduce((sum, r) => sum + (Number.isFinite(r.weightKg) ? r.weightKg : 0), 0);
    const areaRecords = list.filter((r) => r.areaSquareMetres !== undefined).length;
    const totalArea = list.reduce((s, r) => s + (r.areaSquareMetres ?? 0), 0);
    return {
      year, totalKg, areaRecords, harvests: list.length,
      kgPerSquareMetre: areaRecords === list.length && totalArea > 0 ? totalKg / totalArea : null,
    };
  }).sort((a, b) => a.year - b.year);
}

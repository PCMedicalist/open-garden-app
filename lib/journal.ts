// Garden journal + water ledger — PURE logic, no DOM, no network.
// All records are grower-entered. Nothing is agronomic advice, nothing is
// transmitted. Storage/export are explicit so the UI can stay honest.

export type JournalKind = "planting" | "observation" | "watering" | "harvest" | "note";

export type JournalEntry = {
  id: string;
  at: string;              // ISO timestamp — real, from the grower's clock
  kind: JournalKind;
  crop: string;
  note: string;
  amountLitres?: number;   // watering/harvest only; never invented
  areaSquareMetres?: number; // optional, for honest yield-per-area math
  waterIntent?: "planned" | "actual"; // watering only — was it a plan or what happened
  waterReason?: string;    // grower's own reason, never generated
};

export const KINDS: JournalKind[] = ["planting", "observation", "watering", "harvest", "note"];
export const STORAGE_KEY = "green-thumb-journal-v1";

export function isEntry(v: unknown): v is JournalEntry {
  if (!v || typeof v !== "object") return false;
  const e = v as Record<string, unknown>;
  if (typeof e.id !== "string" || !e.id) return false;
  if (typeof e.at !== "string" || Number.isNaN(Date.parse(e.at))) return false;
  if (typeof e.kind !== "string" || !KINDS.includes(e.kind as JournalKind)) return false;
  if (typeof e.crop !== "string" || typeof e.note !== "string") return false;
  if (e.amountLitres !== undefined && (typeof e.amountLitres !== "number" || !Number.isFinite(e.amountLitres) || e.amountLitres < 0)) return false;
  if (e.areaSquareMetres !== undefined && (typeof e.areaSquareMetres !== "number" || !Number.isFinite(e.areaSquareMetres) || e.areaSquareMetres <= 0)) return false;
  if (e.waterIntent !== undefined && e.waterIntent !== "planned" && e.waterIntent !== "actual") return false;
  if (e.waterReason !== undefined && typeof e.waterReason !== "string") return false;
  return true;
}

/** Parse stored JSON. Fails loudly on malformed data — never silently drops records. */
export function parseJournal(raw: string | null): JournalEntry[] {
  if (!raw || !raw.trim()) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("journal must be a JSON array");
  const bad = parsed.filter((e) => !isEntry(e));
  if (bad.length) throw new Error(`${bad.length} invalid journal record(s) — import aborted`);
  return parsed as JournalEntry[];
}

export function sortNewest(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function makeId(now: () => Date = () => new Date()): string {
  return `${now().getTime().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export type JournalStats = {
  total: number;
  byKind: Record<JournalKind, number>;
  waterLitres: number;
  harvestCount: number;
  crops: string[];
};

export function journalStats(entries: JournalEntry[]): JournalStats {
  const byKind = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<JournalKind, number>;
  let waterLitres = 0;
  const crops = new Set<string>();
  for (const e of entries) {
    byKind[e.kind] += 1;
    if (e.kind === "watering" && e.amountLitres !== undefined) waterLitres += e.amountLitres;
    if (e.kind === "harvest") crops.add(e.crop);
    if (e.crop.trim()) crops.add(e.crop.trim());
  }
  return { total: entries.length, byKind, waterLitres, harvestCount: byKind.harvest, crops: [...crops].sort() };
}

/** Export format carries a schema tag and real export time. No secrets, no identity. */
export function exportJournal(entries: JournalEntry[], now: () => Date = () => new Date()): string {
  return JSON.stringify({
    schema: "green-thumb-journal-v1",
    exportedAt: now().toISOString(),
    note: "Grower-entered records only. Not agronomic advice. No personal identity stored.",
    entries: sortNewest(entries),
  }, null, 2);
}

/** Import accepts either the export envelope or a bare array. */
export function importJournal(raw: string): JournalEntry[] {
  const parsed: unknown = JSON.parse(raw);
  const arr = Array.isArray(parsed)
    ? parsed
    : (parsed && typeof parsed === "object" && Array.isArray((parsed as { entries?: unknown }).entries)
        ? (parsed as { entries: unknown[] }).entries
        : null);
  if (!arr) throw new Error("no journal entries found in file");
  const bad = arr.filter((e) => !isEntry(e));
  if (bad.length) throw new Error(`${bad.length} invalid record(s) — import aborted`);
  return sortNewest(arr as JournalEntry[]);
}

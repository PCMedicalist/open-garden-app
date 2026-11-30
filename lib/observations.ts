// Pest/disease OBSERVATION log — PURE logic. Strictly non-diagnostic.
// Records symptoms and counts the grower saw. It never names a cause, never
// suggests a treatment, and never interprets an image. That is deliberate:
// diagnosis and pesticide advice are out of scope and safety/licensing-gated.

export type Observation = {
  id: string;
  at: string;          // ISO time from the grower's clock
  crop: string;
  bed: string;
  symptom: string;     // grower's own words, e.g. "yellow spots on lower leaves"
  count: number;       // how many plants/leaves the grower counted; >= 0
  actionTaken: string; // grower's own note, never a recommendation
};

export const OBS_KEY = "green-thumb-observations-v1";

// Words that would turn an observation into a diagnosis or a treatment claim.
// We reject them at input so the log cannot quietly become advice.
const DIAGNOSIS_WORDS = /\b(cure|treat|diagnos\w*|pesticide|fungicide|herbicide|apply|spray|dose|infected|disease is|blight is|rate is)\b/i;

export function isObservation(v: unknown): v is Observation {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return typeof o.id === "string" && !!o.id
    && typeof o.at === "string" && !Number.isNaN(Date.parse(o.at))
    && typeof o.crop === "string" && !!o.crop.trim()
    && typeof o.bed === "string"
    && typeof o.symptom === "string" && !!o.symptom.trim()
    && typeof o.count === "number" && Number.isFinite(o.count) && o.count >= 0
    && typeof o.actionTaken === "string";
}

/** Returns a rejection reason, or null when the entry is a valid observation. */
export function validateObservation(v: unknown): string | null {
  if (!isObservation(v)) return "Crop, symptom and a count of zero or more are required.";
  const text = `${(v as Observation).symptom} ${(v as Observation).actionTaken}`;
  if (DIAGNOSIS_WORDS.test(text))
    return "This log records observations only. Remove treatment or diagnosis wording — it is out of scope here.";
  return null;
}

export function parseObservations(raw: string | null): Observation[] {
  if (!raw || !raw.trim()) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("observations must be a JSON array");
  const bad = parsed.filter((e) => !isObservation(e));
  if (bad.length) throw new Error(`${bad.length} invalid observation(s) — import aborted`);
  return (parsed as Observation[]).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function exportObservations(rows: Observation[]): string {
  return JSON.stringify({
    schema: "green-thumb-observations-v1",
    note: "Grower-entered observations only. Not a diagnosis, not a treatment recommendation, not agronomic advice.",
    exportedAt: new Date().toISOString(),
    observations: rows,
  }, null, 2);
}

export type ObservationSummary = {
  total: number;
  plantsCounted: number;
  crops: string[];
  byCrop: Record<string, number>;
};

export function observationSummary(rows: Observation[]): ObservationSummary {
  const byCrop: Record<string, number> = {};
  let plantsCounted = 0;
  for (const r of rows) {
    byCrop[r.crop] = (byCrop[r.crop] ?? 0) + 1;
    plantsCounted += r.count;
  }
  return { total: rows.length, plantsCounted, crops: Object.keys(byCrop).sort(), byCrop };
}

// Planting calendar + soil-moisture tracker — PURE logic, no DOM/network.
// HONESTY: no invented crop calendar, no agronomic advice. All dates, thresholds
// and readings are entered by the grower. The soil contract mirrors
// garden_os.contracts.GroundMoisture (sensor_id, observed_at, depth_cm,
// volumetric_pct) from the core library exactly.

export const PLANTING_KEY = "green-thumb-planting-v1";
export const MOISTURE_KEY = "green-thumb-moisture-v1";

export type FrostDates = {
  lastFrost: string;   // ISO date (YYYY-MM-DD), grower-entered
  firstFrost: string;  // ISO date (YYYY-MM-DD), grower-entered
};

export type PlantingEvent = {
  id: string;
  crop: string;
  date: string;        // ISO date, grower-entered
  note: string;
};

const DAY = 86_400_000;

function parseDay(s: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error("dates must be YYYY-MM-DD");
  const t = Date.parse(`${s}T00:00:00Z`);
  if (Number.isNaN(t)) throw new Error(`invalid date: ${s}`);
  return t;
}

export function isFrostDates(v: unknown): v is FrostDates {
  if (!v || typeof v !== "object") return false;
  const d = v as Record<string, unknown>;
  if (typeof d.lastFrost !== "string" || typeof d.firstFrost !== "string") return false;
  try { parseDay(d.lastFrost); parseDay(d.firstFrost); return true; } catch { return false; }
}

export function seasonSummary(dates: FrostDates, now: () => Date = () => new Date()) {
  const last = parseDay(dates.lastFrost);
  const first = parseDay(dates.firstFrost);
  if (first <= last) throw new Error("first frost must be after last frost");
  const days = Math.round((first - last) / DAY);
  const today = parseDay(now().toISOString().slice(0, 10));
  const toLast = Math.round((last - today) / DAY);
  const toFirst = Math.round((first - today) / DAY);
  return {
    seasonLengthDays: days,
    daysUntilLastFrost: toLast,
    daysUntilFirstFrost: toFirst,
    phase: today < last ? "before last frost" : today > first ? "after first frost" : "growing season",
  };
}

/** Days from a grower's event to each frost date. Negative = before that frost. */
export function eventOffsets(event: PlantingEvent, dates: FrostDates) {
  const e = parseDay(event.date);
  return {
    fromLastFrost: Math.round((e - parseDay(dates.lastFrost)) / DAY),
    fromFirstFrost: Math.round((e - parseDay(dates.firstFrost)) / DAY),
  };
}

export type SoilReading = {
  sensorId: string;       // mirrors GroundMoisture.sensor_id
  observedAt: string;     // mirrors GroundMoisture.observed_at (ISO)
  depthCm: number;        // mirrors GroundMoisture.depth_cm (>0)
  volumetricPct: number;  // mirrors GroundMoisture.volumetric_pct (0..100)
};

export function isSoilReading(v: unknown): v is SoilReading {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return typeof r.sensorId === "string" && !!r.sensorId &&
    typeof r.observedAt === "string" && !Number.isNaN(Date.parse(r.observedAt)) &&
    typeof r.depthCm === "number" && Number.isFinite(r.depthCm) && r.depthCm > 0 &&
    typeof r.volumetricPct === "number" && Number.isFinite(r.volumetricPct) &&
    r.volumetricPct >= 0 && r.volumetricPct <= 100;
}

export function parseSoilReadings(raw: string | null): SoilReading[] {
  if (!raw || !raw.trim()) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("readings must be a JSON array");
  const bad = parsed.filter((r) => !isSoilReading(r));
  if (bad.length) throw new Error(`${bad.length} invalid reading(s) — import aborted`);
  return parsed as SoilReading[];
}

export type DepthStat = {
  depthCm: number;
  readings: number;
  averagePct: number;
  latestPct: number;
  trendPct: number | null;  // latest - previous at same depth; null if <2 readings
};

/** Per-depth stats. Only real entered readings; averages never extrapolated. */
export function depthStats(readings: SoilReading[]): DepthStat[] {
  const byDepth = new Map<number, SoilReading[]>();
  for (const r of readings) {
    const list = byDepth.get(r.depthCm) ?? [];
    list.push(r);
    byDepth.set(r.depthCm, list);
  }
  return [...byDepth.entries()].sort((a, b) => a[0] - b[0]).map(([depthCm, list]) => {
    const ordered = [...list].sort((a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt));
    const values = ordered.map((r) => r.volumetricPct);
    const avg = values.reduce((s, v) => s + v, 0) / values.length;
    return {
      depthCm, readings: values.length,
      averagePct: Math.round(avg * 10) / 10,
      latestPct: values[values.length - 1],
      trendPct: values.length >= 2 ? Math.round((values[values.length - 1] - values[values.length - 2]) * 10) / 10 : null,
    };
  });
}

export function exportSoilReadings(readings: SoilReading[], now: () => Date = () => new Date()): string {
  return JSON.stringify({
    schema: "green-thumb-soil-v1",
    note: "Grower-entered sensor readings. Contract: garden_os.contracts.GroundMoisture.",
    exportedAt: now().toISOString(),
    readings,
  }, null, 2);
}

// Seven-day field outlook — PURE functions, no network, no side effects.
// All inputs are user-supplied or come from verified Open-Meteo daily fields.
// Nothing here is agronomic advice: thresholds belong to the grower.

import type { ZipLocation } from "./agriculture";

export type DailyWeather = {
  date: string; // YYYY-MM-DD
  tMaxC: number;
  tMinC: number;
  rainMm: number;
  sunshineHours: number;
  windKmh: number;
};

export type CropThresholds = {
  label: string;
  gddBaseC: number;  // base temp for growing degree days
  gddCeilingC: number; // upper cutoff (avoids improbable heat inflation)
  frostToleranceC: number; // crop damage threshold
  dailyWaterMm: number; // grower's own estimate of crop water need
};

export const DEFAULT_CROP: CropThresholds = {
  label: "Custom crop",
  gddBaseC: 10,
  gddCeilingC: 30,
  frostToleranceC: 0,
  dailyWaterMm: 3,
};

export type DayOutlook = {
  date: string;
  tMaxC: number; // daily high, Celsius
  tMinC: number; // daily low, Celsius
  gdd: number;
  frostRisk: boolean;
  sunshineHours: number;
  windKmh: number;
  rainMm: number;
  waterDeficitMm: number;
};

export type FieldOutlook = {
  crop: string;
  days: DayOutlook[];
  totalGdd: number;
  frostDays: number;
  totalRainMm: number;
  totalDeficitMm: number;
  sources: string[];
  measured: false;
};

/** Open-Meteo daily JSON -> typed days. Fails loudly on malformed payloads. */
export function fromOpenMeteoDaily(payload: unknown): DailyWeather[] {
  if (!payload || typeof payload !== "object") throw new Error("invalid Open-Meteo daily payload");
  const p = payload as {
    daily?: {
      time?: string[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      precipitation_sum?: number[];
      sunshine_duration?: number[];
      wind_speed_10m_max?: number[];
    };
  };
  const d = p.daily;
  if (!d || !Array.isArray(d.time) || !Array.isArray(d.temperature_2m_max) ||
      !Array.isArray(d.temperature_2m_min) || !Array.isArray(d.precipitation_sum) ||
      !Array.isArray(d.sunshine_duration) || !Array.isArray(d.wind_speed_10m_max)) {
    throw new Error("Open-Meteo daily payload missing required arrays");
  }
  const n = d.time.length;
  if (n === 0 || [d.temperature_2m_max, d.temperature_2m_min, d.precipitation_sum, d.sunshine_duration, d.wind_speed_10m_max].some(a => a.length !== n)) {
    throw new Error("Open-Meteo daily arrays are empty or mismatched");
  }
  return d.time.map((date, i) => {
    const tMaxC = d.temperature_2m_max![i], tMinC = d.temperature_2m_min![i];
    const rainMm = d.precipitation_sum![i], sunS = d.sunshine_duration![i], windKmh = d.wind_speed_10m_max![i];
    if (![tMaxC, tMinC, rainMm, sunS, windKmh].every(Number.isFinite)) {
      throw new Error(`non-finite value in daily record ${date}`);
    }
    return {
      date,
      tMaxC,
      tMinC,
      rainMm,
      sunshineHours: Math.round((sunS / 3600) * 10) / 10,
      windKmh,
    };
  });
}

/** Standard GDD with a ceiling: ((max+min)/2) - base, clamped to [0, ceiling-base]. */
export function growingDegreeDays(day: DailyWeather, baseC: number, ceilingC: number): number {
  if (!Number.isFinite(baseC) || !Number.isFinite(ceilingC) || ceilingC <= baseC) {
    throw new Error("GDD requires ceiling > base");
  }
  const mean = (day.tMaxC + day.tMinC) / 2;
  const raw = mean - baseC;
  return Math.max(0, Math.min(ceilingC - baseC, Math.round(raw * 10) / 10));
}

/**
 * Grower-defined water budget. This is a heuristic, NOT evapotranspiration:
 * deficit = max(0, own daily water need - forecast rain).
 */
export function waterDeficit(rainMm: number, dailyWaterMm: number): number {
  if (!Number.isFinite(rainMm) || rainMm < 0 || !Number.isFinite(dailyWaterMm) || dailyWaterMm < 0) {
    throw new Error("rain and daily water need must be non-negative numbers");
  }
  return Math.max(0, Math.round((dailyWaterMm - rainMm) * 10) / 10);
}

export function buildOutlook(days: DailyWeather[], crop: CropThresholds, where: ZipLocation | null): FieldOutlook {
  if (!days.length) throw new Error("at least one day required");
  if (!Number.isFinite(crop.frostToleranceC) || !Number.isFinite(crop.dailyWaterMm)) {
    throw new Error("crop thresholds must be finite");
  }
  const out: DayOutlook[] = days.map((day) => ({
    date: day.date,
    tMaxC: day.tMaxC,
    tMinC: day.tMinC,
    gdd: growingDegreeDays(day, crop.gddBaseC, crop.gddCeilingC),
    frostRisk: day.tMinC <= crop.frostToleranceC,
    sunshineHours: day.sunshineHours,
    windKmh: day.windKmh,
    rainMm: day.rainMm,
    waterDeficitMm: waterDeficit(day.rainMm, crop.dailyWaterMm),
  }));
  return {
    crop: crop.label,
    days: out,
    totalGdd: Math.round(out.reduce((s, d) => s + d.gdd, 0) * 10) / 10,
    frostDays: out.filter(d => d.frostRisk).length,
    totalRainMm: Math.round(out.reduce((s, d) => s + d.rainMm, 0) * 10) / 10,
    totalDeficitMm: Math.round(out.reduce((s, d) => s + d.waterDeficitMm, 0) * 10) / 10,
    sources: ["open-meteo:daily", where ? `zip:${where.zip}` : "coordinates"],
    measured: false,
  };
}

export function outlookApiUrl(loc: { latitude: number; longitude: number }, days = 7): string {
  const params = new URLSearchParams({
    latitude: String(loc.latitude),
    longitude: String(loc.longitude),
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,sunshine_duration,wind_speed_10m_max",
    timezone: "auto",
    forecast_days: String(days),
  });
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
}

// Shared agriculture logic — mirrors open-garden-os Python contracts.
// Pure functions, no network, no side effects. Every decision cites evidence.

export type WateringPolicy = {
  targetMoisturePct: number;
  rainThresholdMm: number;
  maxDurationMin: number;
  maxLitersPerMin: number;
};

export const DEFAULT_POLICY: WateringPolicy = {
  targetMoisturePct: 35,
  rainThresholdMm: 2,
  maxDurationMin: 60,
  maxLitersPerMin: 3,
};

export type WeatherInput = {
  observedAt: string;
  source: string;
  temperatureC: number;
  humidityPct: number;
  rainfallForecastMm: number;
};

export type SoilReading = { sensorId: string; depthCm: number; volumetricPct: number };

export type WateringPlan = {
  durationMin: number;
  volumeL: number;
  rationale: string;
  evidence: string[];
  source: "rule-engine" | "open-meteo";
  measured: false;
};

export function validateWeather(w: WeatherInput): string[] {
  const errors: string[] = [];
  if (!w.observedAt) errors.push("observedAt required");
  if (!w.source) errors.push("source required");
  if (!Number.isFinite(w.temperatureC)) errors.push("temperatureC must be finite");
  if (!Number.isFinite(w.humidityPct) || w.humidityPct < 0 || w.humidityPct > 100) errors.push("humidityPct out of range");
  if (!Number.isFinite(w.rainfallForecastMm) || w.rainfallForecastMm < 0) errors.push("rainfallForecastMm must be >= 0");
  return errors;
}

export function averageMoisture(readings: SoilReading[]): number {
  if (!readings.length) throw new Error("at least one soil reading required");
  return readings.reduce((s, r) => s + r.volumetricPct, 0) / readings.length;
}

export function planWatering(
  weather: WeatherInput,
  readings: SoilReading[],
  policy: WateringPolicy = DEFAULT_POLICY,
): WateringPlan {
  const errors = validateWeather(weather);
  if (errors.length) throw new Error(`invalid weather: ${errors.join(", ")}`);
  const avg = averageMoisture(readings);
  const evidence = [...readings.map((r) => r.sensorId), `weather:${weather.source}`];
  if (weather.rainfallForecastMm >= policy.rainThresholdMm) {
    return {
      durationMin: 0,
      volumeL: 0,
      rationale: `Forecast ${weather.rainfallForecastMm}mm meets the ${policy.rainThresholdMm}mm deferral threshold.`,
      evidence,
      source: "open-meteo",
      measured: false,
    };
  }
  if (avg >= policy.targetMoisturePct) {
    return {
      durationMin: 0,
      volumeL: 0,
      rationale: `Mean soil moisture ${avg.toFixed(1)}% is at or above the ${policy.targetMoisturePct}% target.`,
      evidence,
      source: "open-meteo",
      measured: false,
    };
  }
  const durationMin = Math.min(policy.maxDurationMin, Math.round((policy.targetMoisturePct - avg) * 2 * 10) / 10);
  return {
    durationMin,
    volumeL: Math.round(durationMin * policy.maxLitersPerMin * 10) / 10,
    rationale: `Demonstration heuristic: ${(policy.targetMoisturePct - avg).toFixed(1)} percentage-point deficit at 2 min per point.`,
    evidence,
    source: "open-meteo",
    measured: false,
  };
}

// Open-Meteo JSON -> our WeatherInput. Fails loudly on missing fields.
export function fromOpenMeteo(payload: unknown): WeatherInput {
  if (!payload || typeof payload !== "object") throw new Error("invalid Open-Meteo payload");
  const p = payload as {
    current?: { time?: string; temperature_2m?: number; relative_humidity_2m?: number };
    daily?: { precipitation_sum?: number[] };
  };
  const t = p.current?.temperature_2m;
  const h = p.current?.relative_humidity_2m;
  const rain = p.daily?.precipitation_sum?.[0];
  if (t === undefined || h === undefined || rain === undefined) {
    throw new Error("Open-Meteo payload missing temperature, humidity, or precipitation");
  }
  let observedAt = p.current?.time || new Date().toISOString();
  if (!observedAt.includes("T")) observedAt = `${observedAt}T00:00:00Z`;
  return {
    observedAt,
    source: "open-meteo",
    temperatureC: t,
    humidityPct: h,
    rainfallForecastMm: rain,
  };
}

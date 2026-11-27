"use client";

import { useState } from "react";
import { fromOpenMeteo, planWatering, type SoilReading, type WeatherInput } from "@/lib/agriculture";

const DEFAULT_LAT = "30.2672";
const DEFAULT_LON = "-97.7431";

type LoadState = "idle" | "loading" | "ready" | "error";

export function WeatherPlanner() {
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lon, setLon] = useState(DEFAULT_LON);
  const [state, setState] = useState<LoadState>("idle");
  const [weather, setWeather] = useState<WeatherInput | null>(null);
  const [error, setError] = useState("");
  const [moisture, setMoisture] = useState("28,33");
  const [plan, setPlan] = useState<ReturnType<typeof planWatering> | null>(null);

  async function load() {
    setState("loading");
    setError("");
    setPlan(null);
    try {
      const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: "temperature_2m,relative_humidity_2m",
        daily: "precipitation_sum",
        forecast_days: "1",
        timezone: "auto",
      });
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
      if (!res.ok) throw new Error(`weather service returned ${res.status}`);
      const w = fromOpenMeteo(await res.json());
      setWeather(w);
      setState("ready");
    } catch (e) {
      setError(e instanceof Error ? e.message : "unknown error");
      setState("error");
    }
  }

  function runPlan() {
    if (!weather) return;
    const values = moisture.split(",").map((s) => Number(s.trim()));
    const depths = [10, 30];
    if (values.some((v) => !Number.isFinite(v) || v < 0 || v > 100)) {
      setError("Moisture values must be numbers between 0 and 100, comma-separated.");
      return;
    }
    setError("");
    const readings: SoilReading[] = values.map((v, i) => ({
      sensorId: `soil-${depths[i] ?? i * 10}cm`,
      depthCm: depths[i] ?? (i + 1) * 10,
      volumetricPct: v,
    }));
    setPlan(planWatering(weather, readings));
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="card">
        <h2 className="text-xl font-semibold text-[#00cfff]">1 · Live weather</h2>
        <p className="mt-2 text-sm text-[#aabac3]">
          Keyless Open-Meteo data. Your coordinates go to the provider — round them if privacy matters.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm">
            Latitude
            <input className="mt-1 w-full rounded bg-[#121821] border border-white/15 px-3 py-2" value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal" />
          </label>
          <label className="text-sm">
            Longitude
            <input className="mt-1 w-full rounded bg-[#121821] border border-white/15 px-3 py-2" value={lon} onChange={(e) => setLon(e.target.value)} inputMode="decimal" />
          </label>
        </div>
        <button onClick={load} disabled={state === "loading"} className="mt-4 rounded-md bg-[#00cfff] px-5 py-2 font-semibold text-[#05070b] disabled:opacity-50">
          {state === "loading" ? "Loading…" : "Fetch live weather"}
        </button>
        {state === "ready" && weather && (
          <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
            <div className="rounded border border-white/10 p-3">
              <dt className="text-[#aabac3] text-xs">Temp</dt>
              <dd className="text-lg font-bold text-[#00cfff]">{weather.temperatureC}°C</dd>
            </div>
            <div className="rounded border border-white/10 p-3">
              <dt className="text-[#aabac3] text-xs">Humidity</dt>
              <dd className="text-lg font-bold text-[#00cfff]">{weather.humidityPct}%</dd>
            </div>
            <div className="rounded border border-white/10 p-3">
              <dt className="text-[#aabac3] text-xs">Rain forecast</dt>
              <dd className="text-lg font-bold text-[#00cfff]">{weather.rainfallForecastMm} mm</dd>
            </div>
          </dl>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-[#00cfff]">2 · Watering plan</h2>
        <p className="mt-2 text-sm text-[#aabac3]">
          Enter volumetric soil moisture at 10 cm and 30 cm. Demonstration heuristic only — not agronomic advice.
        </p>
        <label className="mt-4 block text-sm">
          Moisture % (comma-separated)
          <input className="mt-1 w-full rounded bg-[#121821] border border-white/15 px-3 py-2" value={moisture} onChange={(e) => setMoisture(e.target.value)} />
        </label>
        <button onClick={runPlan} disabled={!weather} className="mt-4 rounded-md border border-[#7a5cff] px-5 py-2 font-semibold text-[#7a5cff] disabled:opacity-40">
          Build plan
        </button>
        {plan && (
          <div className="mt-4 rounded border border-white/10 bg-[#05070b] p-4 text-sm">
            <p className="text-xs uppercase tracking-widest text-[#22e0a1]">Plan only · measured: false</p>
            <p className="mt-2 text-2xl font-bold">{plan.durationMin} min <span className="text-base text-[#aabac3]">/ {plan.volumeL} L</span></p>
            <p className="mt-2 text-[#e6edf7]/80">{plan.rationale}</p>
            <p className="mt-2 text-xs text-[#aabac3]">Evidence: {plan.evidence.join(", ")}</p>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-[#ff6b81]">Error: {error}</p>}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  fromOpenMeteo, fromZipPayload, formatTemperature, planWatering,
  type SoilReading, type WeatherInput,
} from "@/lib/agriculture";

const DEFAULT_ZIP = "78701";

type LoadState = "idle" | "loading" | "ready" | "error";

export function WeatherPlanner() {
  const [zip, setZip] = useState(DEFAULT_ZIP);
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [where, setWhere] = useState("");
  const [state, setState] = useState<LoadState>("idle");
  const [weather, setWeather] = useState<WeatherInput | null>(null);
  const [error, setError] = useState("");
  const [moisture, setMoisture] = useState("28,33");
  const [plan, setPlan] = useState<ReturnType<typeof planWatering> | null>(null);

  async function load() {
    setState("loading");
    setError("");
    setPlan(null);
    setWhere("");
    try {
      let latitude = lat.trim();
      let longitude = lon.trim();
      if (zip.trim()) {
        if (!/^\d{5}$/.test(zip.trim())) throw new Error("ZIP must be exactly 5 digits");
        const res = await fetch(`https://api.zippopotam.us/us/${zip.trim()}`);
        if (res.status === 404) throw new Error(`ZIP ${zip.trim()} not found`);
        if (!res.ok) throw new Error(`ZIP lookup returned ${res.status}`);
        const loc = fromZipPayload(await res.json());
        latitude = String(loc.latitude);
        longitude = String(loc.longitude);
        setWhere(`${loc.place}, ${loc.state} ${loc.zip}`);
      } else if (!latitude || !longitude) {
        throw new Error("enter a ZIP code, or both latitude and longitude");
      }
      const params = new URLSearchParams({
        latitude,
        longitude,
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
        <h2 className="text-xl font-semibold text-[#159447]">1 · Live weather</h2>
        <p className="mt-2 text-sm text-[#4d6b52]">
          Enter a five-digit United States postal code, or fall back to latitude and longitude. Keyless services: zippopotam.us for postal code lookup,
          Open-Meteo for weather. Coordinates go to those providers — no sensor data is sent.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm">
            Postal code (United States)
            <input className="mt-1 w-full rounded bg-[#e3f1dc] border border-[#17361f]/30 px-3 py-2" value={zip} onChange={(e) => setZip(e.target.value)} inputMode="numeric" maxLength={5} placeholder="78701" />
          </label>
          <label className="text-sm">
            Temperature unit
            <span className="mt-1 block w-full rounded bg-[#e3f1dc] border border-[#17361f]/30 px-3 py-2 text-[#4d6b52]">°C and °F shown</span>
          </label>
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-[#1aa85a]">Use latitude / longitude instead</summary>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-sm">
              Latitude
              <input className="mt-1 w-full rounded bg-[#e3f1dc] border border-[#17361f]/30 px-3 py-2" value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal" placeholder="30.2672" />
            </label>
            <label className="text-sm">
              Longitude
              <input className="mt-1 w-full rounded bg-[#e3f1dc] border border-[#17361f]/30 px-3 py-2" value={lon} onChange={(e) => setLon(e.target.value)} inputMode="decimal" placeholder="-97.7431" />
            </label>
          </div>
        </details>
        <p className="mt-2 text-xs text-[#4d6b52]">Leave ZIP empty to use the coordinates above. If both are given, ZIP wins.</p>
        <button onClick={load} disabled={state === "loading"} className="mt-4 rounded-md bg-[#159447] px-5 py-2 font-semibold text-[#f6fbf4] disabled:opacity-50">
          {state === "loading" ? "Loading…" : "Fetch live weather"}
        </button>
        {state === "ready" && weather && (
          <div>
            {where && <p className="mt-3 text-sm text-[#0e7a3d]">📍 {where}</p>}
            <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded border border-[#159447]/20 p-3">
                <dt className="text-[#4d6b52] text-xs">Temperature</dt>
                <dd className="text-base font-bold text-[#159447]">{formatTemperature(weather.temperatureC)}</dd>
              </div>
              <div className="rounded border border-[#159447]/20 p-3">
                <dt className="text-[#4d6b52] text-xs">Humidity</dt>
                <dd className="text-lg font-bold text-[#159447]">{weather.humidityPct}%</dd>
              </div>
              <div className="rounded border border-[#159447]/20 p-3">
                <dt className="text-[#4d6b52] text-xs">Rain forecast</dt>
                <dd className="text-lg font-bold text-[#159447]">{weather.rainfallForecastMm} mm</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-[#159447]">2 · Watering plan</h2>
        <p className="mt-2 text-sm text-[#4d6b52]">
          Enter volumetric soil moisture at 10 cm and 30 cm. Demonstration heuristic only — not agronomic advice.
        </p>
        <label className="mt-4 block text-sm">
          Moisture % (comma-separated)
          <input className="mt-1 w-full rounded bg-[#e3f1dc] border border-[#17361f]/30 px-3 py-2" value={moisture} onChange={(e) => setMoisture(e.target.value)} />
        </label>
        <button onClick={runPlan} disabled={!weather} className="mt-4 rounded-md border border-[#d98324] px-5 py-2 font-semibold text-[#d98324] disabled:opacity-40">
          Build plan
        </button>
        {plan && (
          <div className="mt-4 rounded border border-[#159447]/20 bg-[#f6fbf4] p-4 text-sm">
            <p className="text-xs uppercase tracking-widest text-[#0e7a3d]">Plan only · measured: false</p>
            <p className="mt-2 text-2xl font-bold">{plan.durationMin} min <span className="text-base text-[#4d6b52]">/ {plan.volumeL} L</span></p>
            <p className="mt-2 text-[#17361f]/80">{plan.rationale}</p>
            <p className="mt-2 text-xs text-[#4d6b52]">Evidence: {plan.evidence.join(", ")}</p>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-[#c2413a]">Error: {error}</p>}
      </div>
    </div>
  );
}

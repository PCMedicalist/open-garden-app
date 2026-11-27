"use client";

import { useState } from "react";
import { formatTemperature, fromZipPayload, type ZipLocation } from "@/lib/agriculture";
import { STATE_BY_CODE as STATES_BY_CODE, STATE_CENTERS, STATES as ALL_STATES } from "@/lib/states";
import {
  buildOutlook, DEFAULT_CROP, fromOpenMeteoDaily, outlookApiUrl,
  type CropThresholds, type FieldOutlook,
} from "@/lib/outlook";

export default function OutlookTool() {
  const [stateCode, setStateCode] = useState("TX");
  const [zip, setZip] = useState("78701");
  const [useZip, setUseZip] = useState(true);
  const [crop, setCrop] = useState<CropThresholds>(DEFAULT_CROP);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<FieldOutlook | null>(null);
  const [where, setWhere] = useState("");

  async function load() {
    setState("loading"); setError(""); setResult(null); setWhere("");
    try {
      let loc: ZipLocation;
      if (useZip) {
        const zr = await fetch(`https://api.zippopotam.us/us/${encodeURIComponent(zip.trim())}`);
        if (!zr.ok) throw new Error(zr.status === 404 ? "Postal code not found" : `Postal code lookup failed (${zr.status})`);
        loc = fromZipPayload(await zr.json());
        const expected = STATES_BY_CODE[stateCode];
        if (loc.state !== stateCode) {
          throw new Error(`Postal code ${loc.zip} is in ${loc.state}, not ${expected.name}. Pick the matching state.`);
        }
        setWhere(`${loc.place}, ${loc.state} ${loc.zip}`);
      } else {
        const center = STATE_CENTERS[stateCode];
        const info = STATES_BY_CODE[stateCode];
        if (!center || !info) throw new Error("unknown state");
        loc = {
          zip: "", place: `${info.name} (map center)`, state: stateCode,
          latitude: center.latitude, longitude: center.longitude,
        };
        setWhere(`${info.name} — approximate map center, not a farm location`);
      }
      const wr = await fetch(outlookApiUrl(loc));
      if (!wr.ok) throw new Error(`weather fetch failed (${wr.status})`);
      const days = fromOpenMeteoDaily(await wr.json());
      setResult(buildOutlook(days, crop, useZip ? loc : null));
      setState("ready");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setState("error");
    }
  }

  function setNum(key: keyof CropThresholds, value: string) {
    const n = Number(value);
    setCrop((c) => ({ ...c, [key]: typeof c[key] === "number" && Number.isFinite(n) ? n : c[key] } as CropThresholds));
  }

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">Seven-day field outlook</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        Enter a five-digit United States postal code, or pick a state map center, and set your own crop
        thresholds. Green Thumb fetches seven days of real forecast data and shows growing degree days,
        frost risk, and a simple rain-versus-need budget. Every temperature appears in both Celsius
        and Fahrenheit. You set the thresholds — this is not agronomic advice.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">
          <span className="block text-[#4d6b52]">State — all fifty supported</span>
          <select className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2"
            value={stateCode} onChange={(e) => setStateCode(e.target.value)}>
            {ALL_STATES.map((st) => <option key={st.code} value={st.code}>{st.name}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="block text-[#4d6b52]">Location mode</span>
          <select className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2"
            value={useZip ? "zip" : "center"} onChange={(e) => setUseZip(e.target.value === "zip")}>
            <option value="zip">Exact postal code</option>
            <option value="center">State map center (approximate)</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="block text-[#4d6b52]">Postal code (United States) {!useZip && "— ignored in map-center mode"}</span>
          <input className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2 disabled:opacity-40" value={zip}
            onChange={(e) => setZip(e.target.value)} inputMode="numeric" maxLength={5} disabled={!useZip} />
        </label>
        <label className="text-sm">
          <span className="block text-[#4d6b52]">Crop label</span>
          <input className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2" value={crop.label}
            onChange={(e) => setCrop((c) => ({ ...c, label: e.target.value }))} />
        </label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Growing degree days base temperature in Celsius</span>
          <input type="number" className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2"
            value={crop.gddBaseC} onChange={(e) => setNum("gddBaseC", e.target.value)} /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Growing degree days ceiling temperature in Celsius</span>
          <input type="number" className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2"
            value={crop.gddCeilingC} onChange={(e) => setNum("gddCeilingC", e.target.value)} /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Frost damage below this temperature in Celsius</span>
          <input type="number" className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2"
            value={crop.frostToleranceC} onChange={(e) => setNum("frostToleranceC", e.target.value)} /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Your water need (millimeters per day)</span>
          <input type="number" className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2"
            value={crop.dailyWaterMm} onChange={(e) => setNum("dailyWaterMm", e.target.value)} /></label>
      </div>

      <button type="button" onClick={load} disabled={state === "loading"}
        className="mt-4 rounded-lg border-2 border-[#0e7a3d]/60 bg-[#0e7a3d]/10 px-5 py-2 text-sm font-bold text-[#0e7a3d] hover:bg-[#0e7a3d]/20 disabled:opacity-50">
        {state === "loading" ? "Loading seven days…" : "Build seven-day outlook"}
      </button>

      {state === "error" && <p className="mt-3 text-sm text-[#c2413a]">Could not build outlook: {error}</p>}

      {state === "ready" && result && (
        <div>
          <p className="mt-4 text-sm text-[#0e7a3d]">📍 {where}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
            <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Total growing degree days</span><strong>{result.totalGdd}</strong></div>
            <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Frost-risk days</span><strong>{result.frostDays}</strong></div>
            <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Forecast rain (millimeters)</span><strong>{result.totalRainMm}</strong></div>
            <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Rain deficit (millimeters)</span><strong>{result.totalDeficitMm}</strong></div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[#4d6b52]">
                <tr>
                  <th className="py-2">Date</th>
                  <th>High / low temperature</th>
                  <th>Growing degree days</th>
                  <th>Frost risk</th>
                  <th>Rain (millimeters)</th>
                  <th>Deficit (millimeters)</th>
                  <th>Sun (hours)</th>
                  <th>Wind (kilometers per hour)</th>
                </tr>
              </thead>
              <tbody>
                {result.days.map((d) => (
                  <tr key={d.date} className="border-t border-[#159447]/20">
                    <td className="py-2">{d.date}</td>
                    <td className="whitespace-nowrap">
                      {formatTemperature(d.tMaxC)}<br />
                      <span className="text-[#4d6b52]">{formatTemperature(d.tMinC)} low</span>
                    </td>
                    <td>{d.gdd}</td>
                    <td>{d.frostRisk ? "⚠ risk" : "None"}</td>
                    <td>{d.rainMm}</td>
                    <td>{d.waterDeficitMm}</td>
                    <td>{d.sunshineHours}</td>
                    <td>{d.windKmh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[#4d6b52]/90">
            Growing degree days = maximum of zero, or the ceiling minus the base, whichever is smaller, applied to
            the average of the daily high and low minus the base temperature. Deficit = maximum of zero, your water
            need minus forecast rain. Both are transparent calculations over real forecast values — this is NOT
            agronomic advice, evapotranspiration, or a planting recommendation. Sources: Open-Meteo daily forecast;
            postal code resolved by zippopotam.us. The formulas are shown rather than attributed to an external guide —
            no extension-service citation was verified for them, so none is claimed. Thresholds are yours to set.
          </p>
        </div>
      )}
    </div>
  );
}

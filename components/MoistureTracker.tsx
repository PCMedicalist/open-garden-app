"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  depthStats, exportSoilReadings, isSoilReading, MOISTURE_KEY, parseSoilReadings,
  type SoilReading,
} from "@/lib/garden-tools";

export default function MoistureTracker() {
  const [readings, setReadings] = useState<SoilReading[]>([]);
  const [error, setError] = useState("");
  const [sensor, setSensor] = useState("");
  const [depth, setDepth] = useState("10");
  const [pct, setPct] = useState("");
  const [when, setWhen] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { setReadings(parseSoilReadings(localStorage.getItem(MOISTURE_KEY))); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read saved readings"); }
  }, []);

  function persist(next: SoilReading[]) {
    setReadings(next);
    localStorage.setItem(MOISTURE_KEY, JSON.stringify(next));
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const r: SoilReading = {
      sensorId: sensor.trim(), depthCm: Number(depth), volumetricPct: Number(pct),
      observedAt: when ? new Date(when).toISOString() : new Date().toISOString(),
    };
    if (!isSoilReading(r)) { setError("Check fields: sensor id required, depth > 0, moisture 0–100, valid date."); return; }
    persist([r, ...readings]); setPct(""); setError("");
  }

  function download() {
    const blob = new Blob([exportSoilReadings(readings)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "green-thumb-soil-readings.json"; a.click(); URL.revokeObjectURL(url);
  }

  const stats = useMemo(() => depthStats(readings), [readings]);

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">Soil moisture by depth</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        Enter readings from your own sensors. The contract matches the core library&apos;s
        <code> GroundMoisture</code> (sensor id, observed time, depth in centimetres, volumetric percent).
        No reading is generated or filled in for you.
      </p>

      <form onSubmit={add} className="mt-5 grid gap-3 md:grid-cols-4">
        <label className="text-sm"><span className="block text-[#4d6b52]">Sensor id</span>
          <input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={sensor} onChange={(e) => setSensor(e.target.value)} placeholder="e.g. soil-10cm" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Depth (cm)</span>
          <input type="number" min="0.1" step="any" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={depth} onChange={(e) => setDepth(e.target.value)} /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Volumetric moisture (%)</span>
          <input type="number" min="0" max="100" step="0.1" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="e.g. 28.4" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Observed at (optional)</span>
          <input type="datetime-local" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
        <div className="flex items-end md:col-span-4"><button className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white hover:bg-[#0e7a3d]">Add reading</button></div>
      </form>
      {error && <p className="mt-2 text-sm text-[#c2413a]">{error}</p>}

      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <button onClick={download} disabled={!readings.length} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Export JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12]">Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          try {
            const doc = JSON.parse(await f.text());
            const rows = Array.isArray(doc) ? doc : doc.readings;
            const parsed = parseSoilReadings(JSON.stringify(rows));
            persist(parsed); setError("");
          } catch (err) { setError(err instanceof Error ? err.message : "Import failed"); }
          e.target.value = "";
        }} />
        <button onClick={() => { if (confirm("Delete all locally saved readings?")) { persist([]); setError(""); } }} disabled={!readings.length} className="rounded-lg border-2 border-[#c2413a]/50 px-4 py-2 font-bold text-[#c2413a] disabled:opacity-40">Clear all</button>
      </div>

      {stats.length > 0 && (
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.depthCm} className="rounded-lg border border-[#159447]/25 bg-white/70 p-4">
              <div className="flex items-baseline justify-between"><h3 className="font-bold">{s.depthCm} cm</h3><span className="text-xs text-[#4d6b52]">{s.readings} reading{s.readings === 1 ? "" : "s"}</span></div>
              <p className="mt-2 text-sm">Average <strong>{s.averagePct}%</strong> · Latest <strong>{s.latestPct}%</strong></p>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#e3f1dc]"><div className="h-full rounded-full bg-[#159447]" style={{ width: `${Math.max(0, Math.min(100, s.averagePct))}%` }} /></div>
              <p className="mt-2 text-xs text-[#4d6b52]">Trend (last two): {s.trendPct === null ? "not enough readings" : `${s.trendPct > 0 ? "+" : ""}${s.trendPct} percentage points`}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 overflow-x-auto">
        <table>
          <thead><tr><th>Observed at</th><th>Sensor</th><th>Depth</th><th>Volumetric %</th><th /></tr></thead>
          <tbody>{[...readings].sort((a,b) => Date.parse(b.observedAt) - Date.parse(a.observedAt)).map((r, i) => (
            <tr key={`${r.sensorId}-${r.observedAt}-${i}`}><td className="whitespace-nowrap">{new Date(r.observedAt).toLocaleString()}</td><td>{r.sensorId}</td><td>{r.depthCm} cm</td><td>{r.volumetricPct}%</td>
              <td><button className="text-[#c2413a] underline" onClick={() => persist(readings.filter((_, j) => j !== readings.indexOf(r)))}>Delete</button></td></tr>
          ))}</tbody>
        </table>
        {!readings.length && <p className="py-6 text-center text-sm text-[#4d6b52]">No readings yet — add your first sensor observation above.</p>}
      </div>
      <p className="mt-3 text-xs text-[#4d6b52]/90">Readings stay in this browser. The bars show only your entered values, never an estimated or invented moisture level. Not agronomic advice.</p>
    </div>
  );
}

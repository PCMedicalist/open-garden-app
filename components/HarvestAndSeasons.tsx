"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { JournalEntry } from "@/lib/journal";
import { STORAGE_KEY } from "@/lib/journal";
import {
  exportRecords, harvestStats, isHarvest, parseList, seasonComparison,
  HARVEST_KEY, yearlyYield, type HarvestRecord,
} from "@/lib/season";
import SeasonChart from "@/components/SeasonChart";

export default function HarvestAndSeasons() {
  const [harvests, setHarvests] = useState<HarvestRecord[]>([]);
  const [years, setYears] = useState<ReturnType<typeof seasonComparison>>([]);
  const [yieldRows, setYieldRows] = useState<ReturnType<typeof yearlyYield>>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ crop: "", bed: "", weightKg: "", count: "", area: "", note: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setHarvests(parseList<HarvestRecord>(localStorage.getItem(HARVEST_KEY), isHarvest, "harvest"));
      const journal = parseList<JournalEntry>(localStorage.getItem(STORAGE_KEY), (v): v is JournalEntry => {
        if (!v || typeof v !== "object") return false;
        const e = v as Record<string, unknown>;
        return typeof e.id === "string" && typeof e.at === "string" && typeof e.kind === "string" && typeof e.crop === "string" && typeof e.note === "string";
      }, "journal");
      setYears(seasonComparison(journal));
      setYieldRows(yearlyYield(harvests));
    } catch { setError("Saved data could not be read — start again."); }
  }, []);

  useEffect(() => { setYieldRows(yearlyYield(harvests)); }, [harvests]);

  function persist(next: HarvestRecord[]) {
    setHarvests(next);
    localStorage.setItem(HARVEST_KEY, JSON.stringify(next));
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const rec: HarvestRecord = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      at: new Date().toISOString(),
      crop: form.crop.trim(), bed: form.bed.trim(), note: form.note.trim(),
      weightKg: Number(form.weightKg),
      ...(form.count ? { count: Number(form.count) } : {}),
      ...(form.area ? { areaSquareMetres: Number(form.area) } : {}),
    };
    if (!isHarvest(rec)) { setError("Crop and a weight of zero or more are required; area must be positive if given."); return; }
    persist([rec, ...harvests]);
    setForm({ crop: "", bed: "", weightKg: "", count: "", area: "", note: "" });
    setError("");
  }

  const stats = useMemo(() => harvestStats(harvests), [harvests]);

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">What you harvested</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        Enter weight and count yourself. Yield per square metre is shown <strong>only</strong> when every
        harvest you logged for that crop has an area — otherwise it reads &ldquo;not recorded&rdquo; rather than guessing.
      </p>

      <form onSubmit={add} className="mt-5 grid gap-3 md:grid-cols-3">
        <label className="text-sm"><span className="block text-[#4d6b52]">Crop</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} placeholder="e.g. Tomato" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Bed or plot</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.bed} onChange={(e) => setForm({ ...form, bed: e.target.value })} placeholder="e.g. Bed 2" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Weight (kg)</span><input type="number" min="0" step="any" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} placeholder="e.g. 4.5" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Count (optional)</span><input type="number" min="0" step="any" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} placeholder="e.g. 12" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Area (m², optional)</span><input type="number" min="0.1" step="any" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="e.g. 2" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Your note</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. first picking" /></label>
        <div className="flex items-end md:col-span-3"><button className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white hover:bg-[#0e7a3d]">Add harvest</button></div>
      </form>
      {error && <p className="mt-2 text-sm text-[#c2413a]">{error}</p>}

      {stats.length > 0 && (
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.crop} className="rounded-lg border border-[#159447]/25 bg-white/70 p-4">
              <h3 className="font-bold">{s.crop}</h3>
              <p className="mt-1 text-sm">{s.totalKg} kg · {s.totalCount} counted · {s.harvests} harvest{s.harvests === 1 ? "" : "s"}</p>
              <p className="mt-1 text-sm text-[#4d6b52]">Yield per m²: {s.kgPerSquareMetre === null ? `not recorded (${s.areaRecords}/${s.harvests} with area)` : `${s.kgPerSquareMetre} kg/m²`}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 overflow-x-auto">
        <table>
          <thead><tr><th>Date</th><th>Crop</th><th>Bed</th><th>kg</th><th>Count</th><th>Area</th><th /></tr></thead>
          <tbody>{[...harvests].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((h) => (
            <tr key={h.id}><td className="whitespace-nowrap">{new Date(h.at).toLocaleString()}</td><td>{h.crop}</td><td>{h.bed || "—"}</td><td>{h.weightKg}</td><td>{h.count ?? "—"}</td><td>{h.areaSquareMetres ? `${h.areaSquareMetres} m²` : "—"}</td>
              <td><button className="text-[#c2413a] underline" onClick={() => persist(harvests.filter((x) => x.id !== h.id))}>Delete</button></td></tr>
          ))}</tbody>
        </table>
        {!harvests.length && <p className="py-6 text-center text-sm text-[#4d6b52]">No harvests logged yet.</p>}
      </div>

      <h3 className="mt-8 text-lg font-bold">Season comparison (from your journal)</h3>
      <p className="mt-1 text-sm text-[#4d6b52]">Years with no journal records are not shown — nothing is filled in.</p>
      {years.length > 0 ? (
        <div className="mt-4 overflow-x-auto"><table>
          <thead><tr><th>Year</th><th>Records</th><th>Waterings</th><th>Litres</th><th>Observations</th></tr></thead>
          <tbody>{years.map((y) => <tr key={y.year}><td>{y.year}</td><td>{y.entries}</td><td>{y.waterings}</td><td>{y.litres}</td><td>{y.observations}</td></tr>)}</tbody>
        </table></div>
      ) : <p className="mt-3 text-sm text-[#4d6b52]">Add entries in the garden journal to see year-by-year comparisons here.</p>}

      <SeasonChart data={yieldRows} />
      {yieldRows.length > 0 && (
        <div className="mt-4 overflow-x-auto"><table>
          <thead><tr><th>Year</th><th>Harvests</th><th>Total kg</th><th>Harvests with area</th><th>Yield per m²</th></tr></thead>
          <tbody>{yieldRows.map((y) => <tr key={y.year}><td>{y.year}</td><td>{y.harvests}</td><td>{y.totalKg}</td><td>{y.areaRecords}/{y.harvests}</td><td>{y.kgPerSquareMetre === null ? "not recorded" : `${y.kgPerSquareMetre.toFixed(2)} kg/m²`}</td></tr>)}</tbody>
        </table></div>
      )}

      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <button onClick={() => { const blob = new Blob([exportRecords(harvests, "green-thumb-harvest-v1")], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "green-thumb-harvests.json"; a.click(); URL.revokeObjectURL(url); }} disabled={!harvests.length} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Export JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12]">Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          try {
            const doc = JSON.parse(await f.text());
            const rows = Array.isArray(doc) ? doc : doc.records;
            persist(parseList<HarvestRecord>(JSON.stringify(rows), isHarvest, "harvest")); setError("");
          } catch (err) { setError(err instanceof Error ? err.message : "Import failed"); }
          e.target.value = "";
        }} />
      </div>
      <p className="mt-3 text-xs text-[#4d6b52]/90">Harvest records stay in this browser. Nothing here is agronomic advice.</p>
    </div>
  );
}

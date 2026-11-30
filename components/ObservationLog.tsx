"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  exportObservations, observationSummary, OBS_KEY, parseObservations, validateObservation, type Observation,
} from "@/lib/observations";

export default function ObservationLog() {
  const [rows, setRows] = useState<Observation[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ crop: "", bed: "", symptom: "", count: "", actionTaken: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { setRows(parseObservations(localStorage.getItem(OBS_KEY))); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read saved observations"); }
  }, []);

  function persist(next: Observation[]) { setRows(next); localStorage.setItem(OBS_KEY, JSON.stringify(next)); }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const rec: Observation = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      at: new Date().toISOString(), crop: form.crop.trim(), bed: form.bed.trim(),
      symptom: form.symptom.trim(), count: Number(form.count), actionTaken: form.actionTaken.trim(),
    };
    const reason = validateObservation(rec);
    if (reason) { setError(reason); return; }
    persist([rec, ...rows]);
    setForm({ crop: "", bed: "", symptom: "", count: "", actionTaken: "" }); setError("");
  }

  const summary = useMemo(() => observationSummary(rows), [rows]);

  return (
    <div className="mt-8 card">
      <div className="rounded-lg border-l-4 border-[#d98324] bg-[#fff6e4] p-3 text-sm text-[#a35b12]">
        <strong>Observations only, never a diagnosis.</strong> Describe what you saw and how many. This tool never identifies a pest or disease,
        never recommends a treatment, and never reads images. Confirm causes with scouting, lab or tissue tests, and keep all chemical use with a licensed professional.
      </div>

      <h2 className="mt-6 text-xl font-bold">Log what you observed</h2>
      <form onSubmit={add} className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm"><span className="block text-[#4d6b52]">Crop</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} placeholder="e.g. Tomato" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Bed or plot</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.bed} onChange={(e) => setForm({ ...form, bed: e.target.value })} placeholder="e.g. Bed 2" /></label>
        <label className="text-sm md:col-span-2"><span className="block text-[#4d6b52]">Symptom in your own words (no diagnosis)</span><textarea rows={2} className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.symptom} onChange={(e) => setForm({ ...form, symptom: e.target.value })} placeholder="e.g. yellow spots on lower leaves" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">How many plants or leaves you counted</span><input type="number" min="0" step="any" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} placeholder="e.g. 3" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Your action note (if any)</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.actionTaken} onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} placeholder="e.g. removed one leaf, watching" /></label>
        <div className="flex items-end md:col-span-2"><button className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white">Add observation</button></div>
      </form>
      {error && <p className="mt-2 text-sm text-[#c2413a]">{error}</p>}

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Observations</span><strong>{summary.total}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Plants/leaves counted</span><strong>{summary.plantsCounted}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Crops</span><strong>{summary.crops.length}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">By crop</span><strong className="text-xs">{summary.crops.map((c) => `${c}: ${summary.byCrop[c]}`).join(", ") || "—"}</strong></div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <button onClick={() => { const blob = new Blob([exportObservations(rows)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "green-thumb-observations.json"; a.click(); URL.revokeObjectURL(url); }} disabled={!rows.length} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Export JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12]">Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          try { const doc = JSON.parse(await f.text()); const arr = Array.isArray(doc) ? doc : doc.observations; persist(parseObservations(JSON.stringify(arr))); setError(""); }
          catch (err) { setError(err instanceof Error ? err.message : "Import failed"); }
          e.target.value = "";
        }} />
      </div>

      <div className="mt-5 overflow-x-auto">
        <table>
          <thead><tr><th>Date</th><th>Crop</th><th>Bed</th><th>What you saw</th><th>Count</th><th>Your action note</th><th /></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><td className="whitespace-nowrap">{new Date(r.at).toLocaleString()}</td><td>{r.crop}</td><td>{r.bed || "—"}</td><td>{r.symptom}</td><td>{r.count}</td><td>{r.actionTaken || "—"}</td>
            <td><button className="text-[#c2413a] underline" onClick={() => persist(rows.filter((x) => x.id !== r.id))}>Delete</button></td></tr>)}</tbody>
        </table>
        {!rows.length && <p className="py-6 text-center text-sm text-[#4d6b52]">No observations logged yet.</p>}
      </div>
      <p className="mt-3 text-xs text-[#4d6b52]/90">These records stay in this browser. Export first if you want to keep them. Nothing here is a diagnosis or treatment advice.</p>
    </div>
  );
}

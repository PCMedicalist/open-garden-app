"use client";

import { useEffect, useRef, useState } from "react";
import { exportRecords, isSeedLot, parseList, SEED_KEY, type SeedLot } from "@/lib/season";

export default function SeedInventory() {
  const [lots, setLots] = useState<SeedLot[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ crop: "", variety: "", source: "", lotCode: "", season: "", germinationNote: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { setLots(parseList<SeedLot>(localStorage.getItem(SEED_KEY), isSeedLot, "seed")); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read saved seed lots"); }
  }, []);

  function persist(next: SeedLot[]) { setLots(next); localStorage.setItem(SEED_KEY, JSON.stringify(next)); }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const lot: SeedLot = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      crop: form.crop.trim(), variety: form.variety.trim(), source: form.source.trim(),
      lotCode: form.lotCode.trim(), season: form.season.trim(), germinationNote: form.germinationNote.trim(),
    };
    if (!isSeedLot(lot)) { setError("Check the fields — no value is generated for you."); return; }
    persist([lot, ...lots]);
    setForm({ crop: "", variety: "", source: "", lotCode: "", season: "", germinationNote: "" });
    setError("");
  }

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">Seed lots and varieties</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        Track what you actually bought, saved or received. No prices, no affiliate links, no database — records stay in this browser and export as JSON.
      </p>

      <form onSubmit={add} className="mt-5 grid gap-3 md:grid-cols-3">
        <label className="text-sm"><span className="block text-[#4d6b52]">Crop</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} placeholder="e.g. Tomato" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Variety</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.variety} onChange={(e) => setForm({ ...form, variety: e.target.value })} placeholder="e.g. Sungold" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Source you chose</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="e.g. local seed library" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Lot code</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.lotCode} onChange={(e) => setForm({ ...form, lotCode: e.target.value })} placeholder="e.g. T-26" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Season</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} placeholder="e.g. 2026" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Germination note (yours)</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.germinationNote} onChange={(e) => setForm({ ...form, germinationNote: e.target.value })} placeholder="e.g. sown indoors, 6 of 8" /></label>
        <div className="flex items-end md:col-span-3"><button className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white hover:bg-[#0e7a3d]">Add seed lot</button></div>
      </form>
      {error && <p className="mt-2 text-sm text-[#c2413a]">{error}</p>}

      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <button onClick={() => { const blob = new Blob([exportRecords(lots, "green-thumb-seeds-v1")], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "green-thumb-seeds.json"; a.click(); URL.revokeObjectURL(url); }} disabled={!lots.length} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Export JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12]">Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          try { const doc = JSON.parse(await f.text()); persist(parseList<SeedLot>(JSON.stringify(Array.isArray(doc) ? doc : doc.records), isSeedLot, "seed")); setError(""); }
          catch (err) { setError(err instanceof Error ? err.message : "Import failed"); }
          e.target.value = "";
        }} />
        <button onClick={() => { if (confirm("Delete all locally saved seed lots?")) { persist([]); setError(""); } }} disabled={!lots.length} className="rounded-lg border-2 border-[#c2413a]/50 px-4 py-2 font-bold text-[#c2413a] disabled:opacity-40">Clear all</button>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table>
          <thead><tr><th>Crop</th><th>Variety</th><th>Source</th><th>Lot</th><th>Season</th><th>Germination note</th><th /></tr></thead>
          <tbody>{lots.map((l) => <tr key={l.id}><td>{l.crop}</td><td>{l.variety || "—"}</td><td>{l.source || "—"}</td><td>{l.lotCode || "—"}</td><td>{l.season || "—"}</td><td>{l.germinationNote || "—"}</td>
            <td><button className="text-[#c2413a] underline" onClick={() => persist(lots.filter((x) => x.id !== l.id))}>Delete</button></td></tr>)}</tbody>
        </table>
        {!lots.length && <p className="py-6 text-center text-sm text-[#4d6b52]">No seed lots yet — add one above.</p>}
      </div>
      <p className="mt-3 text-xs text-[#4d6b52]/90">Seed records stay in this browser. Clearing site data removes them; export first if you want to keep them.</p>
    </div>
  );
}

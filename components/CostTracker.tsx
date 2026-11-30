"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { costPerHarvest, costSummary, COST_KEY, exportCosts, isCost, parseCosts, type CostEntry } from "@/lib/costs";
import type { HarvestRecord } from "@/lib/season";
import { HARVEST_KEY, parseList } from "@/lib/season";

export default function CostTracker() {
  const [rows, setRows] = useState<CostEntry[]>([]);
  const [harvests, setHarvests] = useState<HarvestRecord[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ crop: "", item: "", amount: "", note: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setRows(parseCosts(localStorage.getItem(COST_KEY)));
      setHarvests(parseList<HarvestRecord>(localStorage.getItem(HARVEST_KEY), (v): v is HarvestRecord => {
        if (!v || typeof v !== "object") return false;
        const h = v as Record<string, unknown>;
        return typeof h.id === "string" && typeof h.at === "string" && typeof h.crop === "string" && typeof h.weightKg === "number";
      }, "harvest"));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not read saved costs"); }
  }, []);

  function persist(next: CostEntry[]) { setRows(next); localStorage.setItem(COST_KEY, JSON.stringify(next)); }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const rec: CostEntry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      at: new Date().toISOString(), crop: form.crop.trim(), item: form.item.trim(),
      amount: Number(form.amount), note: form.note.trim(),
    };
    if (!isCost(rec)) { setError("Crop, item and an amount of zero or more are required."); return; }
    persist([rec, ...rows]); setForm({ crop: "", item: "", amount: "", note: "" }); setError("");
  }

  const summary = useMemo(() => costSummary(rows), [rows]);
  const perCrop = useMemo(() => costPerHarvest(rows, harvests.map((h) => ({ crop: h.crop, weightKg: h.weightKg }))), [rows, harvests]);

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">Input costs</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        Enter costs in whatever currency you use — we never assume or convert one, fetch a price, or send anything anywhere. Cost per kg appears only for a crop where you recorded both costs and harvest weight.
      </p>

      <form onSubmit={add} className="mt-5 grid gap-3 md:grid-cols-2">
        <label className="text-sm"><span className="block text-[#4d6b52]">Crop</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} placeholder="e.g. Tomato" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Item</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} placeholder="e.g. seed, compost" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Amount (your own units)</span><input type="number" min="0" step="any" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="e.g. 12" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Note (optional)</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. local shop" /></label>
        <div className="flex items-end md:col-span-2"><button className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white">Add cost</button></div>
      </form>
      {error && <p className="mt-2 text-sm text-[#c2413a]">{error}</p>}

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm md:grid-cols-3">
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Cost entries</span><strong>{summary.total}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Total (your units)</span><strong>{summary.amount}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Items</span><strong className="text-xs">{summary.items.join(", ") || "—"}</strong></div>
      </div>

      <h3 className="mt-6 text-lg font-bold">Cost per harvest, by crop</h3>
      <p className="mt-1 text-xs text-[#4d6b52]">Weights come from your harvest records. A missing side shows &ldquo;not recorded&rdquo; — never zero.</p>
      {perCrop.length > 0 ? (
        <div className="mt-3 overflow-x-auto"><table>
          <thead><tr><th>Crop</th><th>Costs (your units)</th><th>Items</th><th>Harvest weight (kg)</th><th>Cost per kg</th></tr></thead>
          <tbody>{perCrop.map((r) => <tr key={r.crop}><td>{r.crop}</td><td>{r.totalCost}</td><td>{r.items}</td><td>{r.harvestKg === null ? "not recorded" : `${r.harvestKg} kg`}</td>
            <td>{r.costPerKg === null ? "not recorded" : `${r.costPerKg.toFixed(2)} / kg`}</td></tr>)}</tbody>
        </table></div>
      ) : <p className="mt-3 text-sm text-[#4d6b52]">Add a cost or a harvest record to see this comparison.</p>}

      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <button onClick={() => { const blob = new Blob([exportCosts(rows)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "green-thumb-costs.json"; a.click(); URL.revokeObjectURL(url); }} disabled={!rows.length} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Export JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12]">Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          try { const doc = JSON.parse(await f.text()); persist(parseCosts(JSON.stringify(Array.isArray(doc) ? doc : doc.costs))); setError(""); }
          catch (err) { setError(err instanceof Error ? err.message : "Import failed"); }
          e.target.value = "";
        }} />
      </div>

      <div className="mt-5 overflow-x-auto">
        <table><thead><tr><th>Date</th><th>Crop</th><th>Item</th><th>Amount</th><th>Note</th><th /></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><td className="whitespace-nowrap">{new Date(r.at).toLocaleString()}</td><td>{r.crop}</td><td>{r.item}</td><td>{r.amount}</td><td>{r.note || "—"}</td>
            <td><button className="text-[#c2413a] underline" onClick={() => persist(rows.filter((x) => x.id !== r.id))}>Delete</button></td></tr>)}</tbody>
        </table>
        {!rows.length && <p className="py-6 text-center text-sm text-[#4d6b52]">No costs logged yet.</p>}
      </div>
      <p className="mt-3 text-xs text-[#4d6b52]/90">Costs stay in this browser. Export first if you want to keep them. No financial data is transmitted.</p>
    </div>
  );
}

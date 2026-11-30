"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  exportJournal, importJournal, journalStats, KINDS, makeId, parseJournal, sortNewest,
  STORAGE_KEY, type JournalEntry, type JournalKind,
} from "@/lib/journal";
import { waterSummary, weeklyWaterTotals } from "@/lib/water-ledger";

const KIND_LABELS: Record<JournalKind, string> = {
  planting: "Planting", observation: "Observation", watering: "Watering", harvest: "Harvest", note: "Note",
};

export default function GardenJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [kind, setKind] = useState<JournalKind>("observation");
  const [crop, setCrop] = useState("");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [intent, setIntent] = useState<"planned" | "actual">("actual");
  const [reason, setReason] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setEntries(parseJournal(localStorage.getItem(STORAGE_KEY)));
      setState("ready");
    } catch (e) {
      setState("error");
      setError(e instanceof Error ? e.message : "Could not read saved journal");
    }
  }, []);

  function persist(next: JournalEntry[]) {
    setEntries(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sortNewest(next)));
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!crop.trim() || !note.trim()) { setError("Crop and note are required."); return; }
    const entry: JournalEntry = {
      id: makeId(), at: new Date().toISOString(), kind, crop: crop.trim(), note: note.trim(),
      ...((kind === "watering" || kind === "harvest") && amount.trim()
        ? { amountLitres: Math.max(0, Number(amount) || 0) }
        : {}),
      ...(kind === "watering" ? { waterIntent: intent, ...(reason.trim() ? { waterReason: reason.trim() } : {}) } : {}),
    };
    persist([entry, ...entries]);
    setCrop(""); setNote(""); setAmount(""); setReason(""); setError("");
  }

  function download() {
    const blob = new Blob([exportJournal(entries)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "green-thumb-journal.json"; a.click();
    URL.revokeObjectURL(url);
  }

  async function upload(file: File) {
    try {
      const imported = importJournal(await file.text());
      persist(imported);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed");
    }
  }

  const stats = useMemo(() => journalStats(entries), [entries]);
  const water = useMemo(() => waterSummary(entries), [entries]);
  const weeks = useMemo(() => weeklyWaterTotals(entries), [entries]);

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">Garden journal &amp; water ledger</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        Record plantings, observations, watering and harvests. Everything stays in this browser&apos;s local
        storage — nothing is uploaded, no account is needed, and no value is guessed for you. Export your
        records as JSON any time.
      </p>

      {state === "error" && (
        <div className="mt-4 rounded-lg bg-[#fff6e4] p-3 text-sm text-[#a35b12]">
          Saved journal could not be read: {error}
          <button className="ml-3 underline" onClick={() => { localStorage.removeItem(STORAGE_KEY); setEntries([]); setState("ready"); setError(""); }}>
            Clear and start fresh
          </button>
        </div>
      )}

      <form onSubmit={add} className="mt-5 grid gap-3 md:grid-cols-2">
        <label className="text-sm"><span className="block text-[#4d6b52]">Record type</span>
          <select className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" value={kind} onChange={(e) => setKind(e.target.value as JournalKind)}>
            {KINDS.map((k) => <option key={k} value={k}>{KIND_LABELS[k]}</option>)}
          </select></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Crop or bed</span>
          <input className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="e.g. Tomato, Bed 2" /></label>
        <label className="text-sm md:col-span-2"><span className="block text-[#4d6b52]">What happened? (your own words)</span>
          <textarea className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Watered at the base after a dry week" /></label>
        {(kind === "watering" || kind === "harvest") && (
          <label className="text-sm"><span className="block text-[#4d6b52]">Litres applied (optional, enter your own)</span>
            <input type="number" min="0" step="any" className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        )}
        {kind === "watering" && (
          <>
            <label className="text-sm"><span className="block text-[#4d6b52]">Was this planned or actual?</span>
              <select className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" value={intent} onChange={(e) => setIntent(e.target.value as "planned" | "actual")}>
                <option value="actual">Actual — it happened</option>
                <option value="planned">Planned — a plan only</option>
              </select></label>
            <label className="text-sm"><span className="block text-[#4d6b52]">Your reason (optional)</span>
              <input className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. dry week, new seedlings" /></label>
          </>
        )}
        <div className="flex items-end">
          <button type="submit" className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white hover:bg-[#0e7a3d]">Add record</button>
        </div>
      </form>
      {error && <p className="mt-2 text-sm text-[#c2413a]">{error}</p>}

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Records</span><strong>{stats.total}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Waterings</span><strong>{stats.byKind.watering}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Litres applied</span><strong>{stats.waterLitres}</strong></div>
        <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Harvests</span><strong>{stats.harvestCount}</strong></div>
      </div>


      <div className="mt-6 rounded-lg border border-[#159447]/25 bg-[#eef7e9] p-4">
        <h3 className="font-bold">Water-use ledger</h3>
        <p className="mt-1 text-xs text-[#4d6b52]">
          Weekly totals come only from litres you recorded. Planned and actual water are never mixed into one figure.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <div><span className="block text-[#4d6b52]">Planned</span><strong>{water.totalPlanned} L</strong></div>
          <div><span className="block text-[#4d6b52]">Actual</span><strong>{water.totalActual} L</strong></div>
          <div><span className="block text-[#4d6b52]">Weeks with records</span><strong>{water.weeks}</strong></div>
          <div><span className="block text-[#4d6b52]">Water entries</span><strong>{water.entries}</strong></div>
        </div>
        {Object.keys(water.reasonCounts).length > 0 && (
          <p className="mt-3 text-xs text-[#4d6b52]">Your reasons: {Object.entries(water.reasonCounts).map(([r, n]) => `${r} (${n})`).join(", ")}</p>
        )}
        {weeks.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table><thead><tr><th>Week starting</th><th>Planned</th><th>Actual</th><th>Entries</th></tr></thead>
              <tbody>{weeks.map((w) => <tr key={w.week}><td>{w.weekStart} <span className="text-[#4d6b52]">({w.week})</span></td><td>{w.plannedLitres} L</td><td>{w.actualLitres} L</td><td>{w.entries}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        <button onClick={download} disabled={!entries.length} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Export JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12]">Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
        <button onClick={() => { if (confirm("Delete all locally saved records? This cannot be undone.")) { persist([]); setError(""); } }} disabled={!entries.length} className="rounded-lg border-2 border-[#c2413a]/50 px-4 py-2 font-bold text-[#c2413a] disabled:opacity-40">Clear all</button>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table>
          <thead><tr><th>Date and time</th><th>Type</th><th>Crop or bed</th><th>Note</th><th>Litres</th><th>Intent</th><th /></tr></thead>
          <tbody>{sortNewest(entries).map((e) => (
            <tr key={e.id}>
              <td className="whitespace-nowrap">{new Date(e.at).toLocaleString()}</td>
              <td>{KIND_LABELS[e.kind]}</td>
              <td>{e.crop}</td>
              <td>{e.note}</td>
              <td>{e.amountLitres ?? "—"}</td>
              <td>{e.kind === "watering" ? (e.waterIntent === "planned" ? "planned" : "actual") : "—"}</td>
              <td><button className="text-[#c2413a] underline" onClick={() => persist(entries.filter((x) => x.id !== e.id))}>Delete</button></td>
            </tr>
          ))}</tbody>
        </table>
        {!entries.length && <p className="py-6 text-center text-sm text-[#4d6b52]">No records yet — add your first observation above.</p>}
      </div>
      <p className="mt-3 text-xs text-[#4d6b52]/90">
        Your records live only in this browser. Clearing site data removes them; export first if you want to keep them.
        Nothing here is agronomic advice or a diagnosis.
      </p>
    </div>
  );
}

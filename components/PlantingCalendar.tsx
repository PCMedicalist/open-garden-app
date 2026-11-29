"use client";

import { useEffect, useMemo, useState } from "react";
import {
  eventOffsets, isFrostDates, PLANTING_KEY, seasonSummary, type FrostDates, type PlantingEvent,
} from "@/lib/garden-tools";

export default function PlantingCalendar() {
  const [dates, setDates] = useState<FrostDates | null>(null);
  const [events, setEvents] = useState<PlantingEvent[]>([]);
  const [error, setError] = useState("");
  const [last, setLast] = useState("");
  const [first, setFirst] = useState("");
  const [crop, setCrop] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PLANTING_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (isFrostDates(data.dates)) { setDates(data.dates); setLast(data.dates.lastFrost); setFirst(data.dates.firstFrost); }
      if (Array.isArray(data.events)) setEvents(data.events.filter((e: PlantingEvent) => e && e.id && e.date && e.crop));
    } catch { setError("Saved calendar could not be read — start again."); }
  }, []);

  function persist(nextDates: FrostDates | null, nextEvents: PlantingEvent[]) {
    setDates(nextDates); setEvents(nextEvents);
    localStorage.setItem(PLANTING_KEY, JSON.stringify({ dates: nextDates, events: nextEvents }));
  }

  function saveDates(e: React.FormEvent) {
    e.preventDefault();
    try {
      const candidate = { lastFrost: last, firstFrost: first };
      seasonSummary(candidate); // validates order + format
      persist(candidate, events); setError("");
    } catch (err) { setError(err instanceof Error ? err.message : "Invalid dates"); }
  }

  function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!dates) { setError("Save your frost dates first."); return; }
    if (!crop.trim() || !date) { setError("Crop and date are required."); return; }
    try { eventOffsets({ id: "x", crop, date, note }, dates); } catch (err) { setError(err instanceof Error ? err.message : "Invalid date"); return; }
    const ev: PlantingEvent = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, crop: crop.trim(), date, note: note.trim() };
    persist(dates, [ev, ...events]); setCrop(""); setDate(""); setNote(""); setError("");
  }

  const summary = useMemo(() => { try { return dates ? seasonSummary(dates) : null; } catch { return null; } }, [dates]);

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">Your planting timeline</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">You enter your own frost dates from a source you trust. Nothing is pulled from a generic crop calendar, and no planting date is suggested to you.</p>

      <form onSubmit={saveDates} className="mt-5 grid gap-3 md:grid-cols-2">
        <label className="text-sm"><span className="block text-[#4d6b52]">Last spring frost (your observation or local record)</span>
          <input type="date" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={last} onChange={(e) => setLast(e.target.value)} required /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">First autumn frost (your observation or local record)</span>
          <input type="date" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={first} onChange={(e) => setFirst(e.target.value)} required /></label>
        <div className="flex items-end"><button className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white hover:bg-[#0e7a3d]">Save frost dates</button></div>
      </form>

      {summary && (
        <div className="mt-5 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Season length</span><strong>{summary.seasonLengthDays} days</strong></div>
          <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">To last frost</span><strong>{summary.daysUntilLastFrost} days</strong></div>
          <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">To first frost</span><strong>{summary.daysUntilFirstFrost} days</strong></div>
          <div className="rounded border border-[#159447]/20 p-3"><span className="block text-[#4d6b52]">Phase today</span><strong>{summary.phase}</strong></div>
        </div>
      )}
      {error && <p className="mt-3 text-sm text-[#c2413a]">{error}</p>}

      <form onSubmit={addEvent} className="mt-6 grid gap-3 border-t border-[#159447]/20 pt-5 md:grid-cols-3">
        <label className="text-sm"><span className="block text-[#4d6b52]">Crop or bed</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="e.g. Tomato" /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Date you chose</span><input type="date" className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="text-sm"><span className="block text-[#4d6b52]">Your note</span><input className="mt-1 w-full rounded border border-[#17361f]/30 bg-white p-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Started indoors" /></label>
        <div className="flex items-end md:col-span-3"><button className="rounded-lg bg-[#159447] px-5 py-2 text-sm font-bold text-white hover:bg-[#0e7a3d]">Add planting</button></div>
      </form>

      {events.length > 0 && dates && (
        <div className="mt-5 overflow-x-auto">
          <table>
            <thead><tr><th>Crop</th><th>Your date</th><th>From last frost</th><th>From first frost</th><th>Note</th><th /></tr></thead>
            <tbody>{events.map((ev) => {
              const off = eventOffsets(ev, dates);
              return <tr key={ev.id}><td>{ev.crop}</td><td className="whitespace-nowrap">{ev.date}</td><td>{off.fromLastFrost >= 0 ? "+" : ""}{off.fromLastFrost} d</td><td>{off.fromFirstFrost >= 0 ? "+" : ""}{off.fromFirstFrost} d</td><td>{ev.note || "—"}</td>
                <td><button className="text-[#c2413a] underline" onClick={() => persist(dates, events.filter((x) => x.id !== ev.id))}>Delete</button></td></tr>;
            })}</tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-[#4d6b52]/90">Offsets are arithmetic on the dates you entered. They are not a recommendation of when to plant.</p>
    </div>
  );
}

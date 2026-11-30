"use client";

import { useEffect, useState } from "react";
import { parseDone, progress, SETUP_KEY, SETUP_STEPS } from "@/lib/hardware-setup";

export default function SetupChecklist() {
  const [done, setDone] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    try { setDone(parseDone(localStorage.getItem(SETUP_KEY))); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read saved checklist"); }
  }, []);

  function toggle(id: string) {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next); localStorage.setItem(SETUP_KEY, JSON.stringify(next)); setError("");
  }

  const p = progress(done);

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">Sensor setup checklist</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        Grounded in the calibration guidance already published for this project — no product endorsements, no prices,
        no invented steps. Tick what you have actually done. Progress stays in this browser.
      </p>
      {error && <p className="mt-2 text-sm text-[#c2413a]">{error}</p>}

      <div className="mt-5 rounded-lg border border-[#159447]/25 bg-[#eef7e9] p-4">
        <div className="flex items-center justify-between text-sm font-bold">
          <span>{p.completed} of {p.total} steps complete</span><span>{p.percent}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={p.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Setup progress">
          <div className="h-full rounded-full bg-[#159447] transition-all" style={{ width: `${p.percent}%` }} />
        </div>
      </div>

      <ul className="mt-5 space-y-3">
        {SETUP_STEPS.map((s, i) => {
          const checked = done.includes(s.id);
          return (
            <li key={s.id}>
              <label className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${checked ? "border-[#159447] bg-[#eef7e9]" : "border-[#17361f]/20 bg-white"}`}>
                <input type="checkbox" checked={checked} onChange={() => toggle(s.id)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#159447]" aria-label={s.title} />
                <span>
                  <span className="block text-xs font-mono text-[#4d6b52]">{String(i + 1).padStart(2, "0")} · {s.sensorClass}</span>
                  <span className={`mt-1 block font-bold ${checked ? "text-[#0e7a3d] line-through" : "text-[#17361f]"}`}>{s.title}</span>
                  <span className="mt-1 block text-sm text-[#4d6b52]">{s.detail}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <button onClick={() => { if (confirm("Reset all checklist progress on this device?")) { setDone([]); localStorage.removeItem(SETUP_KEY); } }} disabled={!done.length}
          className="rounded-lg border-2 border-[#c2413a]/50 px-4 py-2 font-bold text-[#c2413a] disabled:opacity-40">Reset progress</button>
        <a href="/hardware/resources" className="rounded-lg border-2 border-[#159447]/50 px-4 py-2 font-bold text-[#0e7a3d]">Full calibration guidance →</a>
      </div>
      <p className="mt-3 text-xs text-[#4d6b52]/90">Green Thumb never controls pumps or valves. Any automation needs a separate human-reviewed safety layer with a manual override.</p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { STATE_BY_CODE, STATES } from "@/lib/states";

export default function StateResearch() {
  const [code, setCode] = useState("TX");
  const [query, setQuery] = useState("");
  const state = STATE_BY_CODE[code];
  const filtered = STATES.filter((s) =>
    s.name.toLowerCase().includes(query.trim().toLowerCase()) || s.code.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="mt-8 card">
      <h2 className="text-2xl font-bold">All 50 states · verified data sources</h2>
      <p className="mt-2 text-sm text-[#e6edf7]/80">
        Pick a state to see its official USDA NASS statistics page. We link to the source; we do not
        copy state figures we have not verified. Texas is the only state with a specific dataset
        reproduced here (USDA NASS 2025 planting intentions, 2026 wheat varieties).
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">
          <span className="block text-[#aabac3]">Filter states</span>
          <input className="mt-1 w-full rounded bg-[#0d131c] border border-white/15 p-2" value={query}
            onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or code" />
        </label>
        <label className="text-sm">
          <span className="block text-[#aabac3]">Selected state</span>
          <select className="mt-1 w-full rounded bg-[#0d131c] border border-white/15 p-2"
            value={code} onChange={(e) => setCode(e.target.value)}>
            {filtered.map((s) => <option key={s.code} value={s.code}>{s.name} ({s.code})</option>)}
          </select>
        </label>
      </div>

      <div className="mt-5 rounded-lg border border-[#22e0a1]/40 bg-[#22e0a1]/5 p-4">
        <h3 className="text-lg font-bold text-[#22e0a1]">{state.name}</h3>
        <p className="mt-1 text-sm text-[#e6edf7]/80">
          Official source: <a className="underline" href={state.nassUrl} target="_blank" rel="noopener noreferrer">USDA NASS — {state.name} statistics ↗</a>
        </p>
        {state.hasLocalDataset ? (
          <p className="mt-2 text-sm text-[#e6edf7]/80">
            Specific sourced figures are reproduced in the Texas section below — 2025 planting intentions and 2026 wheat varieties.
          </p>
        ) : (
          <>
          <p className="mt-2 text-sm text-[#aabac3]">
            No state-specific figures are reproduced here. Follow the official source above for current data — we will not publish numbers we have not checked.
          </p>
          <div className="mt-3 text-sm text-[#e6edf7]/80">
            <span className="font-semibold">What to check on the official page:</span>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>State planting intentions and final acreage (NASS Prospective Plantings / Crop Production)</li>
              <li>County-level yields and crop progress — useful for local variety and rotation decisions</li>
              <li>Your state&apos;s top field crops and vegetables, then confirm with your local land-grant extension office</li>
            </ul>
          </div>
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-[#aabac3]/80">{filtered.length} of {STATES.length} states shown.</p>
    </div>
  );
}

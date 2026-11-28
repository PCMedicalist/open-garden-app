"use client";

import { useEffect, useState } from "react";
import { STATE_BY_CODE, STATES } from "@/lib/states";

type QuickStatsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; count: number; rows: { commodity: string; statistic: string; value: number; unit: string; year: number; county: string | null }[] }
  | { status: "unavailable"; reason: string };

export default function StateResearch() {
  const [code, setCode] = useState("TX");
  const [query, setQuery] = useState("");
  const [commodity, setCommodity] = useState("CORN");
  const [statistic, setStatistic] = useState("ACRE PLANTED");
  const [year, setYear] = useState("2024");
  const [quickstats, setQuickstats] = useState<QuickStatsState>({ status: "idle" });
  const state = STATE_BY_CODE[code];
  const filtered = STATES.filter((s) =>
    s.name.toLowerCase().includes(query.trim().toLowerCase()) || s.code.toLowerCase().includes(query.trim().toLowerCase())
  );

  // Real QuickStats data only when a server-side key is configured. The route
  // returns 503 with an explicit reason otherwise — never fabricated numbers.
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setQuickstats({ status: "loading" });
      try {
        const res = await fetch(`/api/quickstats?state=${encodeURIComponent(code)}&commodity=${encodeURIComponent(commodity)}&statistic=${encodeURIComponent(statistic)}&year=${encodeURIComponent(year)}`);
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok || !data.available) {
          setQuickstats({ status: "unavailable", reason: data.reason ?? `request failed (${res.status})` });
          return;
        }
        setQuickstats({ status: "ready", count: data.count, rows: data.rows });
      } catch {
        if (!cancelled) setQuickstats({ status: "unavailable", reason: "QuickStats service unreachable" });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [code, commodity, statistic, year]);

  return (
    <div className="mt-8 card">
      <h2 className="text-2xl font-bold">All 50 states · verified data sources</h2>
      <p className="mt-2 text-sm text-[#17361f]/80">
        Pick a state to see its official USDA NASS statistics page. We link to the source; we do not
        copy state figures we have not verified. Texas is the only state with a specific dataset
        reproduced here (USDA NASS 2025 planting intentions, 2026 wheat varieties).
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">
          <span className="block text-[#4d6b52]">Filter states</span>
          <input className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2" value={query}
            onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or code" />
        </label>
        <label className="text-sm">
          <span className="block text-[#4d6b52]">Selected state</span>
          <select className="mt-1 w-full rounded bg-[#ffffff] border border-[#17361f]/30 p-2"
            value={code} onChange={(e) => setCode(e.target.value)}>
            {filtered.map((s) => <option key={s.code} value={s.code}>{s.name} ({s.code})</option>)}
          </select>
        </label>
      </div>

      <div className="mt-5 rounded-lg border border-[#0e7a3d]/40 bg-[#0e7a3d]/5 p-4">
        <h3 className="text-lg font-bold text-[#0e7a3d]">{state.name}</h3>
        <p className="mt-1 text-sm text-[#17361f]/80">
          Official source: <a className="underline" href={state.nassUrl} target="_blank" rel="noopener noreferrer">USDA NASS — {state.name} statistics ↗</a>
        </p>
        {state.hasLocalDataset && (
          <p className="mt-2 text-sm text-[#17361f]/80">
            Specific sourced figures are reproduced in the Texas section below — 2025 planting intentions and 2026 wheat varieties.
          </p>
        )}
        <p className="mt-2 text-sm text-[#4d6b52]">
          No hand-copied state figures here. Follow the official source above for current data — we will not publish numbers we have not checked.
        </p>
        <div className="mt-3 text-sm text-[#17361f]/80">
          <span className="font-semibold">What to check on the official page:</span>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>State planting intentions and final acreage (NASS Prospective Plantings / Crop Production)</li>
            <li>County-level yields and crop progress — useful for local variety and rotation decisions</li>
            <li>Your state&apos;s top field crops and vegetables, then confirm with your local land-grant extension office</li>
          </ul>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[#d98324]/40 bg-[#fff6e4] p-4">
        <h3 className="text-lg font-bold">Live QuickStats figures (optional)</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="text-sm"><span className="block text-[#4d6b52]">Commodity</span>
            <select className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" value={commodity} onChange={(e) => setCommodity(e.target.value)}>
              <option value="CORN">Corn</option><option value="SOYBEANS">Soybeans</option>
              <option value="WHEAT">Wheat</option><option value="COTTON">Cotton</option>
            </select></label>
          <label className="text-sm"><span className="block text-[#4d6b52]">Statistic</span>
            <select className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" value={statistic} onChange={(e) => setStatistic(e.target.value)}>
              <option value="ACRE PLANTED">Acre planted</option><option value="YIELD">Yield</option>
              <option value="ACRE HARVESTED">Acre harvested</option>
            </select></label>
          <label className="text-sm"><span className="block text-[#4d6b52]">Year</span>
            <input className="mt-1 w-full rounded bg-white border border-[#17361f]/30 p-2" type="number" min="1900" max="2030" value={year} onChange={(e) => setYear(e.target.value)} /></label>
        </div>
        <p className="mt-1 text-sm text-[#a35b12]">
          These rows come from USDA NASS QuickStats at request time, only when a server-side
          <code> QUICKSTATS_API_KEY </code> is configured. Nothing is shown if the key is missing — no placeholder values.
        </p>
        {quickstats.status === "loading" && <p className="mt-2 text-sm">Checking QuickStats…</p>}
        {quickstats.status === "unavailable" && (
          <p className="mt-2 text-sm">QuickStats data unavailable: {quickstats.reason}</p>
        )}
        {quickstats.status === "ready" && (
          <>
            <p className="mt-2 text-sm">{quickstats.count} rows returned for {state.name} — {commodity.toLowerCase()}, {statistic.toLowerCase()}, {year}.</p>
            <div className="mt-2 overflow-x-auto">
              <table>
                <thead><tr><th>County</th><th>Statistic</th><th>Value</th><th>Unit</th><th>Year</th></tr></thead>
                <tbody>{quickstats.rows.slice(0, 25).map((r, i) => (
                  <tr key={i}>
                    <td>{r.county ?? "State total"}</td><td>{r.statistic}</td>
                    <td>{r.value.toLocaleString()}</td><td>{r.unit}</td><td>{r.year}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

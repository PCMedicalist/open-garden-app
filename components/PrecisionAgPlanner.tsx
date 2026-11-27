"use client";

import { useMemo, useState } from "react";
import { bomTotals, buildBom, PILOT_DEFAULTS, type BomInputs } from "@/lib/bom";
import {
  CATEGORY_LABELS, filterInventory, INVENTORY, PHASE_LABELS,
  type InventoryCategory,
} from "@/lib/inventory";

const CATEGORIES = Object.keys(CATEGORY_LABELS) as InventoryCategory[];

export default function PrecisionAgPlanner() {
  const [category, setCategory] = useState<InventoryCategory | "all">("all");
  const [phase, setPhase] = useState<number | "all">("all");
  const [bom, setBom] = useState<BomInputs>(PILOT_DEFAULTS);
  const [bomError, setBomError] = useState("");

  const items = useMemo(() => filterInventory(category, phase), [category, phase]);
  const lines = useMemo(() => {
    try { setBomError(""); return buildBom(bom); }
    catch (e) { setBomError(e instanceof Error ? e.message : "Invalid inputs"); return []; }
  }, [bom]);
  const totals = bomTotals(lines);

  function num(key: keyof BomInputs, value: string) {
    const n = Number(value);
    setBom((b) => ({ ...b, [key]: Number.isFinite(n) ? n : b[key] } as BomInputs));
  }

  return (
    <>
      <section className="mt-8 card">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold">Inventory browser</h2>
          <span className="text-sm text-[#4d6b52]">{items.length} of {INVENTORY.length} items</span>
        </div>
        <p className="mt-2 text-sm text-[#4d6b52]">
          {INVENTORY.length} hardware classes and data capabilities from the precision-ag inventory —
          filter by category and deployment phase. Nothing here is a product endorsement or a price quote.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm"><span className="block text-[#4d6b52]">Category</span>
            <select className="mt-1 w-full" value={category} onChange={(e) => setCategory(e.target.value as InventoryCategory | "all")}>
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
            </select>
          </label>
          <label className="text-sm"><span className="block text-[#4d6b52]">Deployment phase</span>
            <select className="mt-1 w-full" value={String(phase)} onChange={(e) => setPhase(e.target.value === "all" ? "all" : Number(e.target.value))}>
              <option value="all">All phases</option>
              {[0, 1, 2, 3, 4].map((p) => <option key={p} value={p}>{PHASE_LABELS[p]}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table>
            <thead><tr><th>Equipment / capability</th><th>Measures</th><th>Application</th><th>Phase</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td className="font-semibold">
                    {i.name}
                    {i.caution && <p className="mt-1 max-w-xs text-xs font-normal text-[#a35b12]">⚠ {i.caution}</p>}
                  </td>
                  <td>{i.measures}</td>
                  <td>{i.application}</td>
                  <td className="whitespace-nowrap">{PHASE_LABELS[i.phase]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 card">
        <h2 className="text-xl font-bold">Pilot bill of materials</h2>
        <p className="mt-2 text-sm text-[#4d6b52]">
          Size the pilot to your acreage and layout. Quantities are computed from your inputs —
          prices are deliberately absent because they vary by region and vendor. The recipe starts with
          2–3 management zones, two root-zone depths per zone, one weather station, one flow meter per
          irrigation zone, and a soil laboratory baseline.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm"><span className="block text-[#4d6b52]">Management zones</span>
            <input className="mt-1 w-full" type="number" min="0" value={bom.zones} onChange={(e) => num("zones", e.target.value)} /></label>
          <label className="text-sm"><span className="block text-[#4d6b52]">Moisture depths per zone</span>
            <input className="mt-1 w-full" type="number" min="0" value={bom.moistureDepthsPerZone} onChange={(e) => num("moistureDepthsPerZone", e.target.value)} /></label>
          <label className="text-sm"><span className="block text-[#4d6b52]">Irrigation zones (flow meters)</span>
            <input className="mt-1 w-full" type="number" min="0" value={bom.irrigationZones} onChange={(e) => num("irrigationZones", e.target.value)} /></label>
          {([
            ["includeWeatherStation", "Weather station"], ["includeLabBaseline", "Soil laboratory baseline"],
            ["includeGateway", "LoRaWAN / cellular gateway"], ["includeCamera", "Fixed RGB camera per zone"],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm text-[#17361f]">
              <input type="checkbox" className="h-5 w-5" checked={bom[key] as boolean}
                onChange={(e) => setBom((b) => ({ ...b, [key]: e.target.checked }))} />
              {label}
            </label>
          ))}
        </div>
        {bomError && <p className="mt-3 text-sm text-[#c2413a]">Check inputs: {bomError}</p>}
        <div className="mt-5 overflow-x-auto">
          <table>
            <thead><tr><th>Item</th><th>Qty</th><th>Unit</th><th>Basis</th></tr></thead>
            <tbody>{lines.map((l) => (
              <tr key={l.item}><td className="font-semibold">{l.item}</td><td>{l.quantity}</td><td>{l.unit}</td><td className="text-[#4d6b52]">{l.basis}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-[#4d6b52]">
          {totals.lines} line items · {totals.sensorProbes} moisture probes. No pricing, no brands — size quantities first, then request local quotes.
        </p>
      </section>
    </>
  );
}

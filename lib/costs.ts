// Input cost tracker — PURE logic. Grower-entered amounts only. No prices are
// fetched, no financial data leaves the device, no currency is assumed.
// Cost-per-kg is computed ONLY from recorded costs and recorded harvest weights
// for the SAME crop — and is null when either side is missing.

export type CostEntry = {
  id: string;
  at: string;
  crop: string;
  item: string;       // grower's label, e.g. "seed", "compost"
  amount: number;     // in the grower's own currency units; >= 0
  note: string;
};

export type HarvestWeight = { crop: string; weightKg: number };

export const COST_KEY = "green-thumb-costs-v1";

export function isCost(v: unknown): v is CostEntry {
  if (!v || typeof v !== "object") return false;
  const c = v as Record<string, unknown>;
  return typeof c.id === "string" && !!c.id
    && typeof c.at === "string" && !Number.isNaN(Date.parse(c.at))
    && typeof c.crop === "string" && !!c.crop.trim()
    && typeof c.item === "string" && !!c.item.trim()
    && typeof c.amount === "number" && Number.isFinite(c.amount) && c.amount >= 0
    && typeof c.note === "string";
}

export function parseCosts(raw: string | null): CostEntry[] {
  if (!raw || !raw.trim()) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("costs must be a JSON array");
  const bad = parsed.filter((e) => !isCost(e));
  if (bad.length) throw new Error(`${bad.length} invalid cost record(s) — import aborted`);
  return (parsed as CostEntry[]).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function exportCosts(rows: CostEntry[]): string {
  return JSON.stringify({
    schema: "green-thumb-costs-v1",
    note: "Grower-entered costs only. Currency is whatever the grower used; no financial data is transmitted.",
    exportedAt: new Date().toISOString(),
    costs: rows,
  }, null, 2);
}

export type CropCost = {
  crop: string;
  totalCost: number;
  items: number;
  harvestKg: number | null;      // null when no harvest weight was recorded
  costPerKg: number | null;      // null unless BOTH cost and harvest exist
};

/**
 * Cost per kg by crop. Harvest weights come from the grower's own harvest
 * records. A crop with costs but no recorded harvest shows null — never zero.
 */
export function costPerHarvest(costs: CostEntry[], harvests: HarvestWeight[]): CropCost[] {
  const cropKeys = [...new Set([...costs.map((c) => c.crop), ...harvests.map((h) => h.crop)])].sort();
  return cropKeys.map((crop) => {
    const rows = costs.filter((c) => c.crop === crop);
    const totalCost = rows.reduce((s, c) => s + c.amount, 0);
    const weights = harvests.filter((h) => h.crop === crop);
    const harvestKg = weights.length ? weights.reduce((s, h) => s + h.weightKg, 0) : null;
    return {
      crop, totalCost, items: rows.length, harvestKg,
      costPerKg: totalCost > 0 && harvestKg !== null && harvestKg > 0 ? totalCost / harvestKg : null,
    };
  });
}

export function costSummary(rows: CostEntry[]) {
  return { total: rows.length, amount: rows.reduce((s, c) => s + c.amount, 0), items: [...new Set(rows.map((c) => c.item))].sort() };
}

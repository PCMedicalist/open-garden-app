// Bill-of-materials calculator for the operator's pilot recipe.
// Pure math: quantities from grower inputs, NO prices (they vary by region/vendor).

export type BomInputs = {
  zones: number;             // representative management zones (2-3 in pilot)
  moistureDepthsPerZone: number; // root-zone depths per zone (2 in pilot)
  irrigationZones: number;   // one flow meter per irrigation zone
  includeWeatherStation: boolean;
  includeLabBaseline: boolean;
  includeGateway: boolean;
  includeCamera: boolean;
};

export type BomLine = { item: string; quantity: number; unit: string; basis: string };

export const PILOT_DEFAULTS: BomInputs = {
  zones: 3,
  moistureDepthsPerZone: 2,
  irrigationZones: 3,
  includeWeatherStation: true,
  includeLabBaseline: true,
  includeGateway: true,
  includeCamera: false,
};

export function validateBom(i: BomInputs): string[] {
  const errors: string[] = [];
  for (const [k, v] of Object.entries(i)) {
    if (typeof v === "number" && (!Number.isInteger(v) || v < 0 || v > 1000)) errors.push(`${k} must be 0..1000 integer`);
  }
  return errors;
}

export function buildBom(i: BomInputs): BomLine[] {
  const errors = validateBom(i);
  if (errors.length) throw new Error(errors.join(", "));
  const lines: BomLine[] = [];
  if (i.zones > 0) lines.push({ item: "Management zones to map", quantity: i.zones, unit: "zones", basis: "pilot recipe: start with 2–3 representative zones" });
  if (i.includeLabBaseline) lines.push({ item: "Laboratory soil baseline sampling locations", quantity: i.zones, unit: "samples", basis: "collect baseline before installing permanent sensors" });
  if (i.zones > 0 && i.moistureDepthsPerZone > 0) {
    lines.push({
      item: "Soil-moisture probes (TDR/FDR)",
      quantity: i.zones * i.moistureDepthsPerZone,
      unit: "probes",
      basis: `${i.zones} zones × ${i.moistureDepthsPerZone} depths; calibrate against manual readings`,
    });
  }
  if (i.includeWeatherStation) lines.push({ item: "Weather station", quantity: 1, unit: "station", basis: "one per pilot for frost risk and water balance" });
  if (i.irrigationZones > 0) lines.push({ item: "Flow meter", quantity: i.irrigationZones, unit: "meters", basis: "one per irrigation zone" });
  if (i.includeGateway) lines.push({ item: "LoRaWAN gateway / cellular modem", quantity: 1, unit: "gateway", basis: "remote field backhaul; size coverage after zone mapping" });
  if (i.includeCamera) lines.push({ item: "Fixed RGB field camera", quantity: i.zones, unit: "cameras", basis: "one per representative zone; periodic drone surveys are separate" });
  return lines;
}

export function bomTotals(lines: BomLine[]) {
  const uniqueItems = new Set(lines.map(l => l.item)).size;
  const sensorProbes = lines.find(l => l.item.includes("Soil-moisture probes"))?.quantity ?? 0;
  return { lines: lines.length, uniqueItems, sensorProbes };
}

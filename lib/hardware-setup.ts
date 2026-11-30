// Hardware setup checklist — PURE logic. Steps are drawn verbatim in substance
// from the site's existing calibration guidance; no new claims, no product
// endorsements, no prices. Progress stays in this browser only.

export type SetupStep = {
  id: string;
  sensorClass: "soil-moisture" | "air-humidity" | "general" | "safety";
  title: string;
  detail: string;
};

export const SETUP_STEPS: SetupStep[] = [
  {
    id: "capacitive", sensorClass: "soil-moisture",
    title: "Choose a capacitive probe",
    detail: "Capacitive sensors avoid the corrosion problem of resistive probes. Brand compatibility is validated by data shape, not endorsement.",
  },
  {
    id: "curve", sensorClass: "soil-moisture",
    title: "Build your soil-specific calibration curve",
    detail: "Soil-moisture probes need soil-specific calibration. Record your own readings — the app never invents a curve for you.",
  },
  {
    id: "depths", sensorClass: "soil-moisture",
    title: "Install at representative depths and locations",
    detail: "Place moisture sensors at multiple root-zone depths and representative field locations. Depth is part of the data record, not an afterthought.",
  },
  {
    id: "id-time", sensorClass: "general",
    title: "Give each reading a stable ID and timestamp",
    detail: "Compatibility means data shape: a device is usable if it produces a number in the contract's units with a stable ID and timestamp.",
  },
  {
    id: "humidity", sensorClass: "air-humidity",
    title: "Verify humidity and temperature units",
    detail: "DHT22-class sensors or a local weather-station feed must report relative percent and temperature in the units the contract expects.",
  },
  {
    id: "lab", sensorClass: "general",
    title: "Use a lab soil test for the nutrient baseline",
    detail: "Electrical conductivity is not a direct measure of nitrogen, phosphorus or potassium. Use a laboratory soil test for the baseline.",
  },
  {
    id: "imagery", sensorClass: "general",
    title: "Treat imagery as a flag, not a diagnosis",
    detail: "Imagery and spectral indices flag areas to investigate — they cannot identify the cause by themselves. Confirm with scouting and tissue tests.",
  },
  {
    id: "safety", sensorClass: "safety",
    title: "Keep pumps and valves behind a human-reviewed layer",
    detail: "Green Thumb does not drive pumps or valves. Any automation must live behind a separate, human-reviewed safety layer with a manual override.",
  },
];

export const SETUP_KEY = "green-thumb-hardware-setup-v1";

export function isDone(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string" && SETUP_STEPS.some((s) => s.id === x));
}

export function parseDone(raw: string | null): string[] {
  if (!raw || !raw.trim()) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!isDone(parsed)) throw new Error("saved setup checklist is invalid — start fresh");
  return parsed;
}

export function progress(done: string[]) {
  const clean = done.filter((id) => SETUP_STEPS.some((s) => s.id === id));
  return {
    completed: clean.length,
    total: SETUP_STEPS.length,
    percent: Math.round((clean.length / SETUP_STEPS.length) * 100),
    byClass: Object.fromEntries(
      (["soil-moisture", "air-humidity", "general", "safety"] as const).map((c) => [
        c, SETUP_STEPS.filter((s) => s.sensorClass === c && clean.includes(s.id)).length,
      ])
    ),
  };
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Deployment sequence — pilot first",
  description: "Baseline, water, imaging, integration: the operator's deployment priority sequence for a precision-ag pilot, with safety and verification checkpoints.",
};

const phases = [
  {
    n: "1", title: "Establish the baseline",
    body: "Map field boundaries, soil zones, crop history, drainage and irrigation infrastructure. Collect laboratory soil samples before installing permanent sensors.",
    check: "Laboratory soil-health package establishes the baseline (physical, chemical and biological indicators).",
  },
  {
    n: "2", title: "Monitor water first",
    body: "Install multi-depth moisture probes, a weather station, flow meters and pressure sensors. Validate every reading against manual measurements.",
    check: "Sensors are calibrated and soil texture is accounted for before any schedule depends on them.",
  },
  {
    n: "3", title: "Add crop imaging",
    body: "Introduce fixed cameras and periodic drone surveys. Compare imagery with field scouting and tissue tests.",
    check: "Imagery flags areas to investigate — it does not by itself identify the cause.",
  },
  {
    n: "4", title: "Integrate the data",
    body: "Build dashboards for soil moisture, water consumption, crop development, nutrient trends and rotation history. Add alerts before enabling automated irrigation.",
    check: "Fail-safe manual overrides stay in place; automation never runs without human-reviewed rules.",
  },
];

export default function DeploymentPage() {
  return (
    <main>
      <p className="label">🧭 Deployment · pilot first</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">Sequence matters</h1>
      <p className="mt-4 max-w-3xl text-sm text-[#4d6b52]">
        Start with two or three representative management zones, moisture sensors at two root-zone depths
        per zone, one weather station, one flow meter per irrigation zone, and a soil laboratory baseline.
        Expand after a full growing cycle shows which measurements are actually valuable.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {phases.map((p) => (
          <article key={p.n} className="card">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#159447] text-lg font-bold text-white">{p.n}</span>
              <h2 className="text-xl font-bold">{p.title}</h2>
            </div>
            <p className="mt-3 text-sm text-[#17361f]/85">{p.body}</p>
            <p className="mt-3 rounded-lg bg-[#fff6e4] p-3 text-xs text-[#a35b12]">✓ {p.check}</p>
          </article>
        ))}
      </div>

      <section className="mt-10 card">
        <h2 className="text-2xl font-bold">Data architecture</h2>
        <p className="mt-2 text-sm text-[#17361f]/85">
          Field sensors feed a gateway, which sends data to a central platform for analysis, alerts and
          controlled irrigation. LoRaWAN gateways or cellular modems serve remote fields; industrial loggers
          handle SDI-12, Modbus, or RS-485; solar + batteries + weatherproof enclosures keep the site running.
          Global Positioning System enabled tablets capture scouting and sampling. Use a local server or database with backups and
          offline buffering — Green Thumb&apos;s local-first stance means that store is yours, not a vendor account.
        </p>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/hardware/inventory" className="text-[#0e7a3d] underline">← Inventory &amp; BOM</Link>
        <Link href="/hardware" className="text-[#0e7a3d] underline">Contract-level hardware →</Link>
      </div>
    </main>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hardware compatibility",
  description: "Sensor classes and controllers that map to Open Garden OS contracts — tier by tier.",
};

const rows = [
  ["GroundMoisture(depth_cm, volumetric_pct)", "Capacitive soil sensor at a known depth", "Adafruit STEMMA Soil Sensor (I2C capacitive); avoid resistive probes — they corrode"],
  ["AirHumidity(relative_pct, temperature_c)", "Digital humidity + temperature sensor", "DHT22-class or better; or a local weather station feed"],
  ["WeatherInput(rain, humidity, temperature)", "External weather data source", "Open-Meteo (keyless) — not a local sensor"],
  ["Geographic location (latitude, longitude, elevation, time zone)", "Global Positioning System module or manual entry", "Range-validated; round coordinates for privacy"],
  ["CameraOverlay(image_ref, annotations)", "Any camera + local inference", "USB / Pi camera / phone images; store references and bboxes, not photos"],
  ["VirtualizationManifest(scene, camera_poses)", "Local scene renderer", "three.js or local MuJoCo; digital twin lives outside git"],
];

export default function HardwarePage() {
  return (
    <main>
      <div className="mb-6 flex flex-wrap gap-3 text-sm">
        <a href="/hardware/inventory" className="font-semibold text-[#0e7a3d] underline">Precision-ag inventory + pilot BOM →</a>
        <a href="/hardware/resources" className="font-semibold text-[#0e7a3d] underline">Verified hardware resources →</a>
        <a href="/hardware/setup" className="font-semibold text-[#0e7a3d] underline">Interactive setup checklist →</a>
        <a href="/hardware/deployment" className="font-semibold text-[#0e7a3d] underline">Deployment sequence →</a>
      </div>
      <p className="label">🔌 Hardware · data-shape compatibility</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">What can feed the contracts</h1>
      <p className="mt-3 max-w-2xl text-sm text-[#4d6b52]">
        Compatibility means data shape, not brand: a device is usable if it produces a number in the contract&apos;s
        units, with a stable ID and timestamp. No product is endorsed; no prices quoted.{" "}
        <a href="https://github.com/PCMedicalist/open-garden-os/blob/main/docs/HARDWARE.md" target="_blank" rel="noopener noreferrer">Full guide ↗</a>
      </p>

      <div className="mt-8 overflow-x-auto card">
        <table>
          <thead><tr><th>Contract field</th><th>Device class</th><th>Notes</th></tr></thead>
          <tbody>{rows.map(([f, d, n]) => <tr key={f}><td className="font-mono text-xs">{f}</td><td>{d}</td><td>{n}</td></tr>)}</tbody>
        </table>
      </div>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          { t: "Seed", d: "Phone or laptop only. Manual logs, no sensors, zero cost." },
          { t: "Sprout", d: "ESP32-class controller or Pi-class SBC + capacitive soil sensors at 10/30 cm + humidity sensor." },
          { t: "Canopy", d: "Camera + local vision model + digital-twin renderer; LLM monitor needs ≥8192 verified context tokens." },
        ].map((x) => (
          <article key={x.t} className="card">
            <p className="label">{x.t}</p>
            <p className="mt-2 text-sm text-[#17361f]/80">{x.d}</p>
          </article>
        ))}
      </section>

      <section className="mt-12 card">
        <h2 className="text-2xl font-bold">Not supported yet</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#17361f]/80">
          <li>Direct pump/valve GPIO control — needs a separate human-reviewed safety layer.</li>
          <li>Cloud-only sensors that require an account as the only data path.</li>
          <li>Camera / drone analysis as a diagnosis — imagery flags areas to investigate, not causes. See the <a href="/hardware/inventory" className="underline">full inventory</a>.</li>
          <li>Any claim that a product is &ldquo;certified compatible&rdquo; — we validate data shape, not devices.</li>
        </ul>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hardware resources — verified links",
  description: "Verified protocol, controller, sensor and data-source references for the Open Garden OS hardware tiers. No product endorsements, no prices.",
};

// Every link below returned HTTP 200 when checked on 2026-11-28.
// Links are to standards bodies / official docs, not resellers.
const resources = [
  {
    group: "Sensor bus and field protocols",
    items: [
      { name: "Modbus — official organisation site", url: "https://modbus.org/", note: "Serial and TCP variants widely used by industrial data loggers; our inventory lists Modbus among logger interfaces." },
      { name: "LoRa Alliance — Long Range Wide Area Network specifications", url: "https://lora-alliance.org/", note: "Standards body for long-range field sensor backhaul; relevant to remote fields in the deployment architecture." },
      { name: "SDI-12 — sensor protocol name reference", url: "https://sdi-12.org/", note: "One of the interfaces listed for industrial data loggers. Verify availability in your region before specifying hardware." },
    ],
  },
  {
    group: "Controllers and sensors",
    items: [
      { name: "Espressif ESP32 official documentation", url: "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/", note: "Reference for the ESP32-class controller in the Sprout tier; local Wi-Fi publishing needs no cloud account." },
      { name: "Adafruit STEMMA Soil Sensor (product page)", url: "https://www.adafruit.com/product/4026", note: "Capacitive, inter-integrated circuit sensor cited in the compatibility guide as an example — not an endorsement." },
    ],
  },
  {
    group: "Power and field computing",
    items: [
      { name: "USB Power Delivery specification", url: "https://www.usb.org/document-library/usb-power-delivery", note: "Official specification for USB power negotiation — useful when sizing solar, battery and charge-controller setups for field controllers." },
      { name: "Open Garden OS core library", url: "https://github.com/PCMedicalist/open-garden-os", note: "The Apache-2.0 Python core with the data contracts, validators and baseline rules these hardware classes feed." },
    ],
  },
  {
    group: "Weather and environmental data",
    items: [
      { name: "Open-Meteo API documentation", url: "https://open-meteo.com/en/docs", note: "Keyless forecast provider used by the weather tool and the seven-day outlook; confirms the daily fields we consume." },
      { name: "National Aeronautics and Space Administration POWER data access", url: "https://power.larc.nasa.gov/", note: "Public meteorological and solar data for cross-checking local station records." },
      { name: "National Oceanic and Atmospheric Administration climate data", url: "https://www.ncei.noaa.gov/access/search/data-search/global-summary-of-the-day", note: "Official daily climate summaries for checking local weather-station records against a trusted source." },
      { name: "Food and Agriculture Organization AQUASTAT", url: "https://www.fao.org/aquastat/en/", note: "Global water and agriculture data — useful context for irrigation planning and water-budget comparisons." },
    ],
  },
];

export default function HardwareResourcesPage() {
  return (
    <main>
      <p className="label">🔌 Hardware · verified resources</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">Where to verify, not what to buy</h1>
      <p className="mt-4 max-w-3xl text-sm text-[#4d6b52]">
        These links point to standards bodies and official documentation, not shops. Every link was
        checked for an HTTP 200 response on 28 November 2026. No product is endorsed and no price is
        quoted — the compatibility rule in this project is about data shape and calibration,
        not brands.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {resources.map((section) => (
          <section key={section.group} className="card">
            <h2 className="text-xl font-bold">{section.group}</h2>
            <ul className="mt-3 space-y-3">
              {section.items.map((r) => (
                <li key={r.url} className="text-sm">
                  <a className="font-semibold text-[#0e7a3d] underline" href={r.url} target="_blank" rel="noopener noreferrer">{r.name} ↗</a>
                  <p className="mt-1 text-[#4d6b52]">{r.note}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-10 card">
        <h2 className="text-2xl font-bold">Calibration and placement reminders</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#17361f]/85">
          <li>Soil-moisture probes need soil-specific calibration. Capacitive sensors avoid the corrosion problem of resistive probes, but still need a calibration curve.</li>
          <li>Install moisture sensors at multiple root-zone depths and representative field locations. Depth is part of the data record, not an afterthought.</li>
          <li>Electrical conductivity is not a direct measure of nitrogen, phosphorus, or potassium. Use a laboratory soil test for the baseline.</li>
          <li>Imagery and spectral indices flag areas to investigate — they cannot identify the cause by themselves. Confirm with scouting and tissue tests.</li>
          <li>Green Thumb does not drive pumps or valves. Any automation must live behind a separate, human-reviewed safety layer with a manual override.</li>
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/hardware/inventory" className="text-[#0e7a3d] underline">← Inventory and pilot bill of materials</Link>
        <Link href="/hardware" className="text-[#0e7a3d] underline">Contract-level hardware map →</Link>
      </div>
    </main>
  );
}

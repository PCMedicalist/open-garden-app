import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research — Texas crops & home gardens",
  description: "Sourced USDA NASS 2025 Texas planting figures, 2026 wheat varieties, rotation proposal and home-garden varieties.",
};

const crops = [
  ["Upland cotton", "5.50 M acres", "−8%"],
  ["Winter wheat", "5.50 M acres", "unchanged"],
  ["Corn", "2.45 M acres", "+14%"],
  ["Sorghum", "1.90 M acres", "+12%"],
  ["Oats", "340 K acres", "−11%"],
  ["Pima cotton", "27 K acres", "−18%"],
];

const varieties = [
  ["TAM 204", "6.1%", "1"],
  ["TAM 112", "4.4%", "2"],
  ["TAM 114 / TAM 111", "4.1%", "3"],
  ["TAM 115", "3.2%", "5"],
  ["OK Corral", "2.8%", "6"],
  ["Winterhawk", "2.7%", "7"],
  ["Green Hammer", "2.4%", "8"],
  ["Showdown", "2.1%", "9"],
  ["Smith's Gold", "1.6%", "10"],
];

export default function ResearchPage() {
  return (
    <main>
      <p className="label">📊 Research · sourced</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">Texas crops &amp; home gardens</h1>
      <p className="mt-3 max-w-2xl text-sm text-[#4d6b52]">
        Cited facts about what growers reported — not recommendations, not our results. Verify locally before any planting decision.
      </p>
      <p className="mt-3 text-sm">
        <a href="/research/states" className="text-[#0e7a3d] underline">All 50 states → USDA NASS sources ↗</a>
      </p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Texas planting intentions · 2025</h2>
        <p className="mt-2 text-sm text-[#4d6b52]">
          USDA NASS Prospective Plantings, 31 Mar 2025 (March survey intentions, not final harvest).{" "}
          <a href="https://www.nass.usda.gov/sites/default/files/Statistics_by_State/Texas/Publications/Current_News_Release/2025_Rls/spr-plantings-2025.pdf" target="_blank" rel="noopener noreferrer">Source PDF ↗</a>
        </p>
        <div className="mt-4 overflow-x-auto card">
          <table>
            <thead><tr><th>Crop</th><th>Intended acres</th><th>vs 2024</th></tr></thead>
            <tbody>{crops.map(([n, a, d]) => <tr key={n}><td>{n}</td><td>{a}</td><td>{d}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Texas wheat varieties · 2026</h2>
        <p className="mt-2 text-sm text-[#4d6b52]">
          NASS + Texas A&amp;M AgriLife survey, Dec 2025–Jan 2026. TAM 204 moved from 5th to 1st.{" "}
          <a href="https://www.nass.usda.gov/sites/default/files/Statistics_by_State/Texas/Publications/Current_News_Release/2026_Rls/tx-wheat-variety-nass-2026%20final.pdf" target="_blank" rel="noopener noreferrer">Source PDF ↗</a>
        </p>
        <div className="mt-4 overflow-x-auto card">
          <table>
            <thead><tr><th>Variety</th><th>% of acres</th><th>Rank</th></tr></thead>
            <tbody>{varieties.map(([v, p, r]) => <tr key={v}><td>{v}</td><td>{p}</td><td>{r}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-[#17361f]/80">
          Class mix: Hard Red Winter 78.1%, Hard Red Spring 5.5%, Soft Red Winter 1.2%, White 0.2%, Unknown 15.0%.
        </p>
      </section>

      <section className="mt-12 card">
        <h2 className="text-2xl font-bold">Crop rotation · our proposal</h2>
        <p className="mt-2 text-sm text-[#17361f]/80">
          <span className="badge">Planned</span> The sources above publish what was planted — not a rotation schedule.
          These sequences are inputs to a digital twin, to be validated against local Extension guidance.
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[#17361f]/80">
          <li>High-plains demo graph: winter wheat → corn → sorghum → upland cotton.</li>
          <li>Home-garden demo: cool-season cole crops → warm-season fruiting → fall cole → winter soil-building cover.</li>
        </ul>
      </section>

      <section className="mt-12 card">
        <h2 className="text-2xl font-bold">Home garden varieties</h2>
        <p className="mt-2 text-sm text-[#17361f]/80">
          Texas A&amp;M AgriLife&apos;s{" "}
          <a href="https://agrilifeextension.tamu.edu/library/gardening/texas-home-vegetable-gardening-guide/" target="_blank" rel="noopener noreferrer">Home Vegetable Gardening Guide ↗</a>{" "}
          notes ~1 in 3 families gardens, mostly in urban areas; Texas gardeners can produce year-round. Varieties we model:
          cole crops (<a href="https://agrilifeextension.tamu.edu/asset-external/easy-gardening-cole-crops/" target="_blank" rel="noopener noreferrer">extension sheet ↗</a>),
          tomato, pepper, bean, lettuce. Suitability is county- and season-specific — check your local Extension office.
        </p>
      </section>

      <section className="mt-12 card">
        <h2 className="text-2xl font-bold">Almanacs · cited, not copied</h2>
        <p className="mt-2 text-sm text-[#17361f]/80">
          Two <strong>distinct</strong> publications are widely used reference material for long-range weather and
          planting dates — <a href="https://www.farmersalmanac.com/" target="_blank" rel="noopener noreferrer">Farmers&apos; Almanac ↗</a>{" "}
          (Almanac Publishing Co.) and{" "}
          <a href="https://www.almanac.com/" target="_blank" rel="noopener noreferrer">The Old Farmer&apos;s Almanac ↗</a>{" "}
          (Yankee Publishing Inc., <a href="https://www.almanac.com/gardening/planting-calendar" target="_blank" rel="noopener noreferrer">2026 Planting Calendar by ZIP code ↗</a>).
          Neither exposes a public JSON API (both <code>/api</code> paths return 404), and site terms restrict copying or
          redistributing their content — so we <strong>link and cite, never scrape</strong>.
        </p>
        <p className="mt-3 text-sm text-[#4d6b52]">
          You can enter your own frost-free dates from a source you consulted into the core library&apos;s
          <code> SeasonalContext</code>; it records the citation and reports informational status only.
          No source we checked publishes an independently verified accuracy metric for long-range predictions, so we
          describe these as widely used references — not &ldquo;highly accurate&rdquo; in a measured sense. Validate planting dates
          with your local Extension office. <span className="badge">Reference only</span>
        </p>
      </section>

      <section className="mt-12 card">
        <h2 className="text-2xl font-bold">Open Garden OS</h2>
        <p className="mt-2 text-sm text-[#17361f]/80">
          The three-tier open-source homeowner project this app supports — Seed (phone only), Sprout (sensors +
          AI watering reminders), Canopy (camera overlay + digital twin).{" "}
          <a href="https://github.com/PCMedicalist/open-garden-os" target="_blank" rel="noopener noreferrer">Core library on GitHub ↗</a>
        </p>
      </section>
    </main>
  );
}

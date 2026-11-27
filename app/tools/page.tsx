import type { Metadata } from "next";
import { WeatherPlanner } from "@/components/WeatherPlanner";

export const metadata: Metadata = {
  title: "Tools — weather & watering",
  description: "Keyless live weather lookup and an evidence-bound demonstration watering planner.",
};

export default function ToolsPage() {
  return (
    <main>
      <p className="label">🛠️ Tools · local-first</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">Weather &amp; watering planner</h1>
      <p className="mt-3 max-w-2xl text-sm text-[#4d6b52]">
        Look up live weather by United States postal code (or latitude and longitude) with no application programming interface key, then see how the same inputs our library uses produce a plan. Temperature is shown in both Celsius and Fahrenheit.
        Every plan cites its evidence and is marked <code>measured: false</code>. No values are saved, no account is needed.
      </p>
      <div className="mt-8">
        <WeatherPlanner />
      </div>
      <div className="mt-10 card">
        <h2 className="text-xl font-semibold">Go deeper · 7-day field outlook</h2>
        <p className="mt-2 text-sm text-[#17361f]/80">
          Need more than one day? The <a href="/outlook" className="text-[#0e7a3d] underline">7-day field outlook</a>
          pulls a week of real daily forecast data and shows growing degree days, frost-risk flags and a rain-vs-need
          budget — with thresholds you set and the formulas shown.
        </p>
      </div>
      <div className="mt-10 card">
        <h2 className="text-xl font-semibold">Boundaries</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#17361f]/80">
          <li>Demonstration heuristic only — not agronomic advice.</li>
          <li>No hardware control: this tool does not drive pumps or valves.</li>
          <li>A ZIP code is sent to zippopotam.us, then resolved coordinates go to Open-Meteo. No sensor data is sent.</li>
        </ul>
      </div>
    </main>
  );
}

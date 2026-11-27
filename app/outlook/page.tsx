import type { Metadata } from "next";
import Link from "next/link";
import OutlookTool from "@/components/OutlookTool";

export const metadata: Metadata = {
  title: "7-day field outlook",
  description: "A transparent seven-day field outlook from keyless Open-Meteo daily data — growing degree days, frost flags and a rain-vs-need budget with grower-set thresholds.",
};

export default function OutlookPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <p className="text-xs uppercase tracking-widest text-[#22e0a1] font-bold">Advanced tool</p>
      <h1 className="mt-3 text-4xl font-bold">7-day field outlook</h1>
      <p className="mt-4 max-w-3xl text-[#e6edf7]/80">
        The next step past a single weather reading. Green Thumb pulls seven real forecast days and
        turns them into growing degree days, frost-risk flags and a simple water budget — using
        thresholds you set, with the formula shown next to every result.
      </p>
      <OutlookTool />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/tools" className="text-[#22e0a1] underline">← Weather &amp; watering tools</Link>
        <Link href="/research" className="text-[#22e0a1] underline">Research &amp; sources →</Link>
      </div>
    </main>
  );
}

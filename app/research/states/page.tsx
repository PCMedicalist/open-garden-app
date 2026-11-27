import type { Metadata } from "next";
import Link from "next/link";
import StateResearch from "@/components/StateResearch";

export const metadata: Metadata = {
  title: "All 50 states — agriculture data sources",
  description: "A 50-state picker linking to each state's official USDA NASS statistics page. State-specific figures are only reproduced where verified.",
};

export default function StatesPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <p className="label">🗺️ All 50 states · sourced, not invented</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">State agriculture sources</h1>
      <p className="mt-4 max-w-3xl text-sm text-[#4d6b52]">
        Green Thumb&apos;s tools work anywhere in the United States — the seven-day outlook takes any state&apos;s postal code.
        For research data, pick a state below: every NASS link was checked (HTTP 200). We only
        reproduce specific figures where we have actually sourced them (Texas).
      </p>
      <StateResearch />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/research" className="text-[#0e7a3d] underline">← Texas research</Link>
        <Link href="/outlook" className="text-[#0e7a3d] underline">7-day field outlook →</Link>
      </div>
    </main>
  );
}

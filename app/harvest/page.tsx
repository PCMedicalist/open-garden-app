import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HarvestAndSeasons from "@/components/HarvestAndSeasons";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Harvest recorder and season comparison",
  description: "Record harvest weights and counts yourself, with yield per area only when you recorded the area. Compare years from your own journal.",
  alternates: { canonical: absoluteUrl("/harvest") },
  openGraph: { title: "Harvest recorder | Green Thumb", description: "Measured, not guessed.", images: [absoluteUrl("/images/harvest-basket.png")] },
};

export default function HarvestPage() {
  return (
    <main>
      <div className="hero mt-4">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <p className="label">🧺 Record → review · local-first</p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Harvest &amp; season review</h1>
            <p className="mt-3 text-sm text-[#4d6b52]">
              Weigh what you actually picked and compare years using your own journal records. Yield per area appears only when every harvest for that crop has an area you entered.
            </p>
          </div>
          <Image src="/images/harvest-basket.png" alt="Illustration of a harvest basket with vegetables and harvest-recording copy" width={1000} height={560} className="h-auto w-full rounded-2xl border-2 border-[#159447]/40" priority />
        </div>
      </div>
      <HarvestAndSeasons />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/journal" className="text-[#0e7a3d] underline">← Journal and water ledger</Link>
        <Link href="/seeds" className="text-[#0e7a3d] underline">Seed inventory →</Link>
      </div>
    </main>
  );
}

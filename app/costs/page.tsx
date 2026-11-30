import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CostTracker from "@/components/CostTracker";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Input cost tracker",
  description: "Track grower-entered costs and see cost per harvest — in your own currency units, on your device only, never transmitted.",
  alternates: { canonical: absoluteUrl("/costs") },
  openGraph: { title: "Input cost tracker | Green Thumb", description: "Know what a harvest cost you.", images: [absoluteUrl("/images/harvest-basket.png")] },
};

export default function CostsPage() {
  return (
    <main>
      <div className="hero mt-4">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <p className="label">💰 Record · local-first · your units</p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Input costs</h1>
            <p className="mt-3 text-sm text-[#4d6b52]">
              Enter what you actually spent, in whatever currency you use. Cost per kg is shown only when you have both costs and harvest weights recorded for the same crop.
            </p>
          </div>
          <Image src="/images/harvest-basket.png" alt="Illustration of a harvest basket with vegetables" width={1000} height={560} className="h-auto w-full rounded-2xl border-2 border-[#159447]/40" priority />
        </div>
      </div>
      <CostTracker />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/harvest" className="text-[#0e7a3d] underline">← Harvest and season review</Link>
        <Link href="/seeds" className="text-[#0e7a3d] underline">Seed inventory →</Link>
      </div>
    </main>
  );
}

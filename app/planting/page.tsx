import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PlantingCalendar from "@/components/PlantingCalendar";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Planting calendar",
  description: "A local-only planting timeline built from frost dates you enter. No generic crop calendar, no invented dates.",
  alternates: { canonical: absoluteUrl("/planting") },
  openGraph: { title: "Planting calendar | Green Thumb", description: "Your frost dates, your timeline.", images: [absoluteUrl("/images/planting-calendar.png")] },
};

export default function PlantingPage() {
  return (
    <main>
      <div className="hero mt-4">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <p className="label">📅 Decide · local-first</p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Planting calendar</h1>
            <p className="mt-3 text-sm text-[#4d6b52]">
              Enter the frost dates you have observed or sourced, add the planting dates you chose, and see the
              arithmetic between them. No generic calendar, no recommendation, nothing uploaded.
            </p>
          </div>
          <Image src="/images/planting-calendar.png" alt="Illustration of a season band, calendar grid and seedling for a local planting calendar" width={1000} height={560} className="h-auto w-full rounded-2xl border-2 border-[#159447]/40" priority />
        </div>
      </div>
      <PlantingCalendar />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/journal" className="text-[#0e7a3d] underline">← Journal and water ledger</Link>
        <Link href="/moisture" className="text-[#0e7a3d] underline">Soil moisture tracker →</Link>
      </div>
    </main>
  );
}

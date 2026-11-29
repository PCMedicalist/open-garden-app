import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SeedInventory from "@/components/SeedInventory";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Seed inventory",
  description: "Track seed lots, varieties, sources and germination notes — local only, no prices, exportable JSON.",
  alternates: { canonical: absoluteUrl("/seeds") },
  openGraph: { title: "Seed inventory | Green Thumb", description: "Know what you planted.", images: [absoluteUrl("/images/seed-inventory.png")] },
};

export default function SeedsPage() {
  return (
    <main>
      <div className="hero mt-4">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <p className="label">🌱 Record · local-first</p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Seed inventory</h1>
            <p className="mt-3 text-sm text-[#4d6b52]">
              Keep your own lots, varieties, sources and germination notes in one place. No prices, no affiliate links, no cloud sync.
            </p>
          </div>
          <Image src="/images/seed-inventory.png" alt="Illustration of four seed lot cards with seed-inventory copy" width={1000} height={560} className="h-auto w-full rounded-2xl border-2 border-[#159447]/40" priority />
        </div>
      </div>
      <SeedInventory />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/harvest" className="text-[#0e7a3d] underline">← Harvest and season review</Link>
        <Link href="/planting" className="text-[#0e7a3d] underline">Planting calendar →</Link>
      </div>
    </main>
  );
}

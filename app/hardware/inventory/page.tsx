import type { Metadata } from "next";
import Link from "next/link";
import PrecisionAgPlanner from "@/components/PrecisionAgPlanner";

export const metadata: Metadata = {
  title: "Precision-agriculture inventory and pilot bill of materials",
  description: "A structured precision-agriculture inventory across growth, water, soil, rotation, computing and deployment — plus a pilot bill-of-materials calculator with no invented prices.",
};

export default function InventoryPage() {
  return (
    <main>
      <p className="label">🔌 Precision agriculture · inventory</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">Sensors, data, and a pilot bill of materials</h1>
      <p className="mt-4 max-w-3xl text-sm text-[#4d6b52]">
        A complete system combines field sensors, water monitoring, laboratory soil analysis, crop imaging,
        and a farm-management platform. This inventory follows the operator&apos;s supplied briefing; cautions are
        preserved. Visual or spectral stress is not a diagnosis, electrical conductivity is not a nutrient test, and laboratory soil analysis
        is the baseline. Green Thumb sizes the pilot — it does not sell hardware.
      </p>
      <PrecisionAgPlanner />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/hardware" className="text-[#0e7a3d] underline">← Contract-level hardware map · <a href="/hardware/resources" className="underline">Verified resources</a></Link>
        <Link href="/hardware/deployment" className="text-[#0e7a3d] underline">Deployment sequence →</Link>
      </div>
    </main>
  );
}

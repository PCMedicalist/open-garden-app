import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import MoistureTracker from "@/components/MoistureTracker";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Soil moisture tracker",
  description: "A local-only soil moisture log using the core GroundMoisture contract: sensor, time, depth and volumetric percent.",
  alternates: { canonical: absoluteUrl("/moisture") },
  openGraph: { title: "Soil moisture tracker | Green Thumb", description: "Readings by depth, from your own sensors.", images: [absoluteUrl("/images/soil-depths.png")] },
};

export default function MoisturePage() {
  return (
    <main>
      <div className="hero mt-4">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <p className="label">💧 Observe · local-first</p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Soil moisture by depth</h1>
            <p className="mt-3 text-sm text-[#4d6b52]">
              Log your own sensor readings and see a running average and trend for each depth. The data contract
              matches the core library exactly. No value is estimated, no hardware is controlled.
            </p>
          </div>
          <Image src="/images/soil-depths.png" alt="Illustration of soil layers at 10, 20 and 30 centimetres with sensor markers and moisture bars" width={1000} height={560} className="h-auto w-full rounded-2xl border-2 border-[#159447]/40" priority />
        </div>
      </div>
      <MoistureTracker />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/planting" className="text-[#0e7a3d] underline">← Planting calendar</Link>
        <Link href="/hardware" className="text-[#0e7a3d] underline">Hardware and sensors →</Link>
      </div>
    </main>
  );
}

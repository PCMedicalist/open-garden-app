import type { Metadata } from "next";
import Link from "next/link";
import SetupChecklist from "@/components/SetupChecklist";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Hardware setup checklist",
  description: "An interactive, local-only sensor setup checklist grounded in the project's published calibration guidance. No endorsements, no prices.",
  alternates: { canonical: absoluteUrl("/hardware/setup") },
  openGraph: { title: "Hardware setup checklist | Green Thumb", description: "Grounded steps, ticked by you.", images: [absoluteUrl("/images/soil-depths.png")] },
};

export default function SetupPage() {
  return (
    <main>
      <div className="hero mt-4">
        <p className="label">🔌 Setup · local-only progress</p>
        <h1 className="mt-3 text-3xl font-bold md:text-4xl">Get your sensors ready</h1>
        <p className="mt-3 max-w-2xl text-sm text-[#4d6b52]">
          Work through the same calibration and placement guidance published for this project. Tick only what you have done; nothing is checked for you.
        </p>
      </div>
      <SetupChecklist />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/hardware" className="text-[#0e7a3d] underline">← Hardware compatibility map</Link>
        <Link href="/moisture" className="text-[#0e7a3d] underline">Soil moisture tracker →</Link>
      </div>
    </main>
  );
}

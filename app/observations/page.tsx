import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ObservationLog from "@/components/ObservationLog";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pest & disease observation log",
  description: "Record symptoms and counts you actually saw. Never a diagnosis, never a treatment recommendation — local only, exportable JSON.",
  alternates: { canonical: absoluteUrl("/observations") },
  openGraph: { title: "Observation log | Green Thumb", description: "Observe and record — never diagnose.", images: [absoluteUrl("/images/field-outlook.png")] },
};

export default function ObservationsPage() {
  return (
    <main>
      <div className="hero mt-4">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <p className="label">🔎 Observe · record · never diagnose</p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Observation log</h1>
            <p className="mt-3 text-sm text-[#4d6b52]">
              Note what you saw and how many. This tool never names a cause, never suggests a spray, and never reads images. Confirm causes with scouting or a lab.
            </p>
          </div>
          <Image src="/images/field-outlook.png" alt="Illustration of a field outlook chart with field-observation copy" width={1000} height={560} className="h-auto w-full rounded-2xl border-2 border-[#159447]/40" priority />
        </div>
      </div>
      <ObservationLog />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/journal" className="text-[#0e7a3d] underline">← Garden journal</Link>
        <Link href="/hardware/setup" className="text-[#0e7a3d] underline">Hardware setup →</Link>
      </div>
    </main>
  );
}

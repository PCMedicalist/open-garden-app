import type { Metadata } from "next";
import Link from "next/link";
import GardenJournal from "@/components/GardenJournal";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Garden journal and water ledger",
  description: "A local-only record of plantings, observations, watering and harvests. Nothing uploaded, no account, exportable JSON.",
  alternates: { canonical: absoluteUrl("/journal") },
  openGraph: {
    title: "Garden journal | Green Thumb",
    description: "Local-only garden records with an exportable water ledger.",
    url: absoluteUrl("/journal"),
  },
};

export default function JournalPage() {
  return (
    <main>
      <p className="label">📓 Journal · local-first</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">Your records stay yours</h1>
      <p className="mt-4 max-w-3xl text-sm text-[#4d6b52]">
        The journal is the foundation of the Green Thumb pipeline: observe, record, review, improve.
        Every entry is entered by you and stored only in this browser. The water ledger adds up only
        the litres you actually typed — nothing is estimated or inferred.
      </p>
      <GardenJournal />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/tools" className="text-[#0e7a3d] underline">← Tools and weather planner</Link>
        <Link href="/research" className="text-[#0e7a3d] underline">Research →</Link>
      </div>
    </main>
  );
}

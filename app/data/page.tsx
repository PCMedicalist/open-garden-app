import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import DataPortability from "@/components/DataPortability";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Your data, one file",
  description: "One versioned, portable envelope for all your Green Thumb records. Export, move to another device you control, and merge by id with visible conflicts.",
  alternates: { canonical: absoluteUrl("/data") },
  openGraph: { title: "Your data, one file | Green Thumb", description: "Portable by design. Local by default.", images: [absoluteUrl("/images/garden-journal.png")] },
};

export default function DataPage() {
  return (
    <main>
      <div className="hero mt-4">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <p className="label">📦 One record · portable · versioned</p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Your whole garden, one file</h1>
            <p className="mt-3 text-sm text-[#4d6b52]">
              Eight tools, one data envelope. Move your records between devices you control, merge by id, and see every conflict. No account, no cloud, no guessing.
            </p>
          </div>
          <Image src="/images/garden-journal.png" alt="Illustration of a dated field-notes journal" width={1000} height={560} className="h-auto w-full rounded-2xl border-2 border-[#159447]/40" priority />
        </div>
      </div>
      <DataPortability />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/journal" className="text-[#0e7a3d] underline">← Garden journal</Link>
        <Link href="/docs" className="text-[#0e7a3d] underline">Documentation →</Link>
      </div>
    </main>
  );
}

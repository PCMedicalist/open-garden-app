import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Green Thumb — local-first gardening tools",
  description: "Green Thumb: an open-source, evidence-bound gardening assistant for homeowners of every caliber — three tiers, no cloud dependency.",
};

const tiers = [
  {
    name: "Seed",
    hardware: "Phone or laptop only",
    items: ["manual garden log", "seasonal calendar helpers", "no account, no sensors"],
  },
  {
    name: "Sprout",
    hardware: "Soil + humidity sensors",
    items: ["watering plans from local rules", "weather-aware deferral", "optional local LLM check"],
  },
  {
    name: "Canopy",
    hardware: "Camera + digital twin",
    items: ["growth-stage overlays", "canopy cover notes", "virtualization manifest"],
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <p className="label">🌱 Local-first · Evidence-bound</p>
        <h1 className="mt-4 text-4xl md:text-5xl font-bold">Gardening tools that stay on your machine.</h1>
        <p className="mt-4 max-w-2xl text-[#e6edf7]/85">
          Green Thumb (built on Open Garden OS) turns sensor readings, weather and camera notes into honest plans. Every suggestion cites
          real inputs. Nothing here waters a plant for you, gives agronomic advice, or phones home.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/tools" className="rounded-md bg-[#00cfff] px-5 py-3 font-semibold text-[#05070b]" style={{ textDecoration: "none" }}>
            Open the tools →
          </Link>
          <Link href="/docs" className="rounded-md border border-[#7a5cff] px-5 py-3 font-semibold text-[#7a5cff]" style={{ textDecoration: "none" }}>
            Read the docs
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Three tiers, one data model</h2>
        <p className="mt-2 text-sm text-[#aabac3]">Start free. Add hardware only when you want to.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {tiers.map((t) => (
            <article key={t.name} className="card">
              <p className="label">{t.name}</p>
              <h3 className="mt-2 text-xl font-semibold">{t.hardware}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#e6edf7]/80">
                {t.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 card">
        <h2 className="text-2xl font-bold">Why evidence-bound matters</h2>
        <p className="mt-3 text-sm text-[#e6edf7]/80">
          The optional local-LLM monitor must cite sensor IDs that actually exist in your snapshot. Unknown IDs,
          invalid JSON, out-of-bounds schedules and inadequate model context all cause a hard failure — never a
          fabricated answer. Schedules are always marked <code>measured: false</code>: a plan is not a measured result.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Explore</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { href: "/tools", t: "Tools", d: "Live weather lookup and the watering planner." },
            { href: "/outlook", t: "7-day outlook", d: "GDD, frost flags and a rain-vs-need budget from real forecast days." },
            { href: "/research", t: "Research", d: "Sourced Texas 2025–26 data, rotation proposal, home varieties." },
            { href: "/hardware", t: "Hardware", d: "Compatible sensor classes mapped to the data contracts." },
            { href: "/docs", t: "Docs", d: "Architecture, privacy, quick start and contribution rules." },
          ].map((x) => (
            <Link key={x.href} href={x.href} className="card block" style={{ textDecoration: "none" }}>
              <h3 className="text-lg font-semibold text-[#00cfff]">{x.t}</h3>
              <p className="mt-2 text-sm text-[#e6edf7]/80">{x.d}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

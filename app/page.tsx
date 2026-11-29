import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Green Thumb — local-first gardening tools",
  description: "Green Thumb: an open-source, evidence-bound gardening assistant for homeowners of every caliber — three tiers, no cloud dependency.",
  alternates: { canonical: absoluteUrl("/") },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  name: "Green Thumb — frequently asked questions",
  mainEntity: [
    {
      "@type": "Question",
      name: "Does Green Thumb require an account or API key?",
      acceptedAnswer: { "@type": "Answer", text: "No. Weather comes from Open-Meteo and postal codes from zippopotam.us; both are public and keyless. An optional USDA NASS QuickStats key enables live state figures, but the core app needs no account or key." },
    },
    {
      "@type": "Question",
      name: "Does Green Thumb give agronomic advice or control irrigation hardware?",
      acceptedAnswer: { "@type": "Answer", text: "No. It is informational: calculations are shown with their inputs and are labelled as not agronomic advice. It does not drive pumps or valves; any automation needs a separate, human-reviewed safety layer." },
    },
    {
      "@type": "Question",
      name: "What does the seven-day field outlook show?",
      acceptedAnswer: { "@type": "Answer", text: "Seven days of real forecast data with high and low temperature in Celsius and Fahrenheit, growing degree days from grower-set thresholds, frost-risk flags, rain, a simple water-deficit budget, sunshine and wind." },
    },
    {
      "@type": "Question",
      name: "Is Green Thumb open source?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. The core library Open Garden OS and the app are Apache-2.0 licensed on GitHub under PCMedicalist. No personal garden data is stored or transmitted." },
    },
  ],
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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    <main>
      <section className="hero">
        <p className="label">🌱 Local-first · Evidence-bound</p>
        <h1 className="mt-4 text-4xl md:text-5xl font-bold">Gardening tools that stay on your machine.</h1>
        <p className="mt-4 max-w-2xl text-[#17361f]/85">
          Green Thumb (built on Open Garden OS) turns sensor readings, weather and camera notes into honest plans. Every suggestion cites
          real inputs. Nothing here waters a plant for you, gives agronomic advice, or phones home.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/tools" className="rounded-md bg-[#159447] px-5 py-3 font-semibold text-[#f6fbf4]" style={{ textDecoration: "none" }}>
            Open the tools →
          </Link>
          <Link href="/docs" className="rounded-md border border-[#d98324] px-5 py-3 font-semibold text-[#d98324]" style={{ textDecoration: "none" }}>
            Read the documentation
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Three tiers, one data model</h2>
        <p className="mt-2 text-sm text-[#4d6b52]">Start free. Add hardware only when you want to.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {tiers.map((t) => (
            <article key={t.name} className="card">
              <p className="label">{t.name}</p>
              <h3 className="mt-2 text-xl font-semibold">{t.hardware}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#17361f]/80">
                {t.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 card">
        <h2 className="text-2xl font-bold">Why evidence-bound matters</h2>
        <p className="mt-3 text-sm text-[#17361f]/80">
          The optional local-LLM monitor must cite sensor IDs that actually exist in your snapshot. Unknown IDs,
          invalid JSON, out-of-bounds schedules and inadequate model context all cause a hard failure — never a
          fabricated answer. Schedules are always marked <code>measured: false</code>: a plan is not a measured result.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Explore the tools</h2>
        <p className="mt-2 text-sm text-[#4d6b52]">Pick a card to see how each tool works. Every one is local-first and evidence-bound.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/tools", t: "Weather & watering", d: "Live weather by postal code and a transparent demonstration plan.", img: "/images/field-outlook.png", alt: "Seven-day field outlook chart with temperature bars" },
            { href: "/outlook", t: "Seven-day outlook", d: "Growing degree days, frost flags and a rain-versus-need budget.", img: "/images/field-outlook.png", alt: "Seven-day field outlook illustration" },
            { href: "/journal", t: "Garden journal", d: "Plantings, observations and a water ledger that stays in your browser.", img: "/images/garden-journal.png", alt: "Field notes card with dated observations" },
            { href: "/planting", t: "Planting calendar", d: "Your frost dates, your timeline — no invented crop tables.", img: "/images/planting-calendar.png", alt: "Season band and calendar grid with a seedling" },
            { href: "/moisture", t: "Soil moisture", d: "Sensor readings by depth with honest averages and trends.", img: "/images/soil-depths.png", alt: "Soil depth bands with sensor markers and moisture bars" },
            { href: "/harvest", t: "Harvest & seasons", d: "Weigh your picks and compare years from your own journal.", img: "/images/harvest-basket.png", alt: "Harvest basket with vegetables" },
            { href: "/seeds", t: "Seed inventory", d: "Track lots, sources and germination notes — no prices.", img: "/images/seed-inventory.png", alt: "Four seed lot cards" },
            { href: "/research", t: "Research", d: "All-50-state source picker and cited research notes.", img: "/images/season-comparison.png", alt: "Season comparison bar chart" },
            { href: "/hardware", t: "Hardware", d: "Sensor classes mapped to the core data contracts.", img: "/images/soil-depths.png", alt: "Soil sensor depth illustration" },
          ].map((x) => (
            <Link key={x.href} href={x.href} className="card block overflow-hidden transition-transform hover:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#159447]/50" style={{ textDecoration: "none" }}>
              <Image src={x.img} alt={x.alt} width={1000} height={560} className="h-36 w-full object-cover object-left" />
              <div className="p-4">
                <h3 className="text-lg font-semibold text-[#159447]">{x.t}</h3>
                <p className="mt-1 text-sm text-[#17361f]/80">{x.d}</p>
                <span className="mt-3 inline-block text-sm font-bold text-[#0e7a3d]">Learn more →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
    </>
  );
}

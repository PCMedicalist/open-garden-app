import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import {
  absoluteUrl, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, DEFAULT_TITLE,
  KEYWORDS, PARENT_BRAND, SITE_NAME, SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  keywords: KEYWORDS,
  category: "education",
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: absoluteUrl("/"),
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    siteName: SITE_NAME,
    images: [{ url: absoluteUrl(DEFAULT_OG_IMAGE), width: 1200, height: 630, alt: "Green Thumb — local-first gardening tools by Open Garden OS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

const webSiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: PARENT_BRAND,
  url: SITE_URL,
  description: DEFAULT_DESCRIPTION,
  inLanguage: "en-US",
  publisher: { "@type": "Organization", name: PARENT_BRAND, url: "https://github.com/PCMedicalist/open-garden-os" },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/tools?zip={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

// Mobile mini-app: explicit viewport, no forced zoom, theme matches the garden palette.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f6fbf4",
};

const nav = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/tools", label: "Tools", icon: "🛠️" },
  { href: "/outlook", label: "Outlook", icon: "📈" },
  { href: "/journal", label: "Journal", icon: "📓" },
  { href: "/planting", label: "Planting", icon: "📅" },
  { href: "/moisture", label: "Moisture", icon: "💧" },
  { href: "/observations", label: "Observations", icon: "🔎" },
  { href: "/harvest", label: "Harvest", icon: "🧺" },
  { href: "/costs", label: "Costs", icon: "💰" },
  { href: "/seeds", label: "Seeds", icon: "🌱" },
  { href: "/research", label: "Research", icon: "📚" },
  { href: "/hardware", label: "Hardware", icon: "🔌" },
  { href: "/data", label: "Your data", icon: "📦" },
  { href: "/docs", label: "Docs", icon: "📖" },
];

const tabs = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/tools", label: "Tools", icon: "🛠️" },
  { href: "/journal", label: "Journal", icon: "📓" },
  { href: "/harvest", label: "Harvest", icon: "🧺" },
  { href: "/research", label: "Research", icon: "📚" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }} />
        <header className="sticky top-0 z-50 border-b border-[#159447]/20 bg-[#f2f9ee]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 md:px-6 md:py-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-[#0e7a3d] no-underline">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#159447] text-lg shadow-sm">🌱</span>
              <span>Green Thumb</span>
            </Link>
            <nav className="hidden gap-1 text-sm md:flex" aria-label="Primary">
              {nav.map((n) => (
                <Link key={n.href} href={n.href}
                  className="rounded-lg px-3 py-2 font-semibold text-[#4d6b52] no-underline hover:bg-[#e3f1dc] hover:text-[#0e7a3d]">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        {children}

        {/* Mini-app bottom tabs — phones only */}
        <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#159447]/20 bg-[#ffffff]/95 backdrop-blur-md md:hidden"
          aria-label="Mobile">
          <div className="mx-auto grid max-w-lg grid-cols-5">
            {tabs.map((t) => (
              <Link key={t.href} href={t.href}
                className="flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#4d6b52] no-underline active:bg-[#e3f1dc]">
                <span className="text-lg" aria-hidden="true">{t.icon}</span>
                {t.label}
              </Link>
            ))}
          </div>
        </nav>

        <footer className="border-t border-[#159447]/15 px-6 py-8 pb-24 text-center text-xs font-medium text-[#17361f] md:pb-8">
          <p>Green Thumb by Open Garden OS · Apache-2.0 · Local-first, no account, no telemetry.</p>
          <p className="mt-2">Informational research tool — not agronomic advice. © 2026 PCMedicalist — All Rights Reserved</p>
          <p className="mt-2">
            <a href="https://github.com/PCMedicalist/open-garden-os">Core library ↗</a>
            <span className="mx-2 opacity-40">·</span>
            <a href="https://github.com/PCMedicalist/open-garden-app">This app on GitHub ↗</a>
          </p>
        </footer>
      </body>
    </html>
  );
}

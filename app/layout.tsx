import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Green Thumb",
    template: "%s | Green Thumb",
  },
  description:
    "Local-first, evidence-bound gardening tools by Open Garden OS. Weather-aware plans, research notes, and a tiered path for homeowners of every caliber.",
  openGraph: {
    title: "Green Thumb — Open Garden OS",
    description: "Local-first, evidence-bound gardening tools.",
    type: "website",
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
  { href: "/research", label: "Research", icon: "📚" },
  { href: "/hardware", label: "Hardware", icon: "🔌" },
  { href: "/docs", label: "Docs", icon: "📖" },
];

const tabs = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/tools", label: "Tools", icon: "🛠️" },
  { href: "/outlook", label: "Outlook", icon: "📈" },
  { href: "/research", label: "Research", icon: "📚" },
  { href: "/docs", label: "Docs", icon: "📖" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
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

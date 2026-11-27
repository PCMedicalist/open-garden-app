import type { Metadata } from "next";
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

const nav = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "Tools" },
  { href: "/research", label: "Research" },
  { href: "/hardware", label: "Hardware" },
  { href: "/docs", label: "Docs" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050a14]/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
            <Link href="/" className="font-bold tracking-wide text-[#00cfff]" style={{ textDecoration: "none" }}>
              🌱 GREEN THUMB
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm" aria-label="Primary">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="text-[#aabac3] hover:text-[#00cfff]">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-[#aabac3]">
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

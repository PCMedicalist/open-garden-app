"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const stats = [
  { label: "Keyless", value: "0 API keys", href: "/tools", tone: "text-[#0e7a3d]" },
  { label: "Forecast", value: "7 real days", href: "/outlook", tone: "text-[#a35b12]" },
  { label: "Local records", value: "100% yours", href: "/journal", tone: "text-[#0e7a3d]" },
];

export default function HeroShowcase() {
  const frame = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setActive((v) => (v + 1) % stats.length), 4200);
    return () => window.clearInterval(id);
  }, [reduced]);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType === "touch") return;
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    const nx = (e.clientX - box.left) / box.width - 0.5;
    const ny = (e.clientY - box.top) / box.height - 0.5;
    setOffset({ x: nx * 16, y: ny * 12 }); // subtle — never seasick
  }

  return (
    <section
      ref={frame}
      onPointerMove={onMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      className="hero hero-showcase relative mt-4 overflow-hidden"
      aria-label="Green Thumb introduction"
    >
      {/* Art layer — pointer parallax, never on touch or reduced-motion */}
      <div className="hero-art absolute inset-0" aria-hidden="true"
        style={{ transform: reduced ? "none" : `translate3d(${offset.x}px, ${offset.y}px, 0) scale(1.04)` }}>
        <Image src="/images/hero-garden.png" alt="" fill priority sizes="(max-width: 900px) 100vw, 1400px" className="object-cover object-right" />
      </div>
      <div className="hero-veil absolute inset-0" aria-hidden="true" />

      {/* Content layer — calm left column */}
      <div className="relative z-10 grid gap-8 px-2 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] md:px-6 md:py-12">
        <div className="max-w-2xl">
          <div className="hero-badge inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide">
            <span className="hero-pulse inline-block h-2.5 w-2.5 rounded-full bg-[#159447]" aria-hidden="true" />
            LOCAL-FIRST · EVIDENCE-BOUND · OPEN SOURCE
          </div>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl">
            Gardening tools that <span className="kinetic-title">stay on your machine.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-[#17361f]/85 md:text-lg">
            Turn your own sensor readings, weather and field notes into honest plans. Every figure cites a real input.
            Nothing here waters a plant, gives agronomic advice, or phones home.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/tools" className="hero-cta-primary rounded-lg px-6 py-3 font-bold" style={{ textDecoration: "none" }}>
              Open the tools <span aria-hidden="true">→</span>
            </Link>
            <Link href="/journal" className="hero-cta-secondary rounded-lg px-6 py-3 font-bold" style={{ textDecoration: "none" }}>
              Start your journal
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-2" aria-label="Quick facts">
            {stats.map((s, i) => (
              <Link key={s.label} href={s.href}
                className={`hero-chip glass rounded-full px-4 py-2 text-sm ${i === active ? "hero-chip-active" : ""}`}
                style={{ textDecoration: "none" }}
                onMouseEnter={() => !reduced && setActive(i)} onFocus={() => setActive(i)}>
                <span className={s.tone}>●</span> {s.value}
              </Link>
            ))}
          </div>
        </div>
        {/* Right column is deliberately airy on desktop — the art is the subject there */}
        <div className="hidden md:block" aria-hidden="true" />
      </div>

      <div className="hero-scroll absolute bottom-3 left-1/2 z-10 -translate-x-1/2 text-xs text-[#4d6b52]" aria-hidden="true">
        <span className="hero-scroll-dot inline-block" /> Explore below
      </div>
    </section>
  );
}

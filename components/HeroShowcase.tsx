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
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scroll, setScroll] = useState(0);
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

  // Scroll-driven depth: the plant drifts further than the sky as you move down.
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const box = frame.current?.getBoundingClientRect();
        if (box) setScroll(Math.max(0, Math.min(1, -box.top / Math.max(1, box.height))));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [reduced]);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType === "touch") return;
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    setPointer({
      x: (e.clientX - box.left) / box.width - 0.5,
      y: (e.clientY - box.top) / box.height - 0.5,
    });
  }

  // Each layer gets its own transform factor — real parallax depth.
  const layer = (factor: number, scrollFactor: number) =>
    reduced ? undefined : {
      transform: `translate3d(${(pointer.x * factor).toFixed(1)}px, ${(pointer.y * factor * 0.7 + scroll * scrollFactor).toFixed(1)}px, 0)`,
    };

  return (
    <section
      ref={frame}
      onPointerMove={onMove}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
      className="hero hero-showcase relative mt-4 overflow-hidden"
      aria-label="Green Thumb introduction"
    >
      {/* Background: slowest layer */}
      <div className="hero-layer hero-sky absolute inset-0" aria-hidden="true" style={layer(8, 10)}>
        <Image src="/images/hero-sky.png" alt="" fill priority sizes="(max-width: 900px) 100vw, 1400px" className="object-cover object-right" />
      </div>
      {/* Glass data cards: middle layer, faster than sky */}
      <div className="hero-layer hero-cards absolute inset-0" aria-hidden="true" style={layer(20, 22)}>
        <Image src="/images/hero-cards.png" alt="" fill sizes="(max-width: 900px) 100vw, 1400px" className="object-cover object-right" />
      </div>
      {/* The plant: foreground, most responsive + a gentle idle sway */}
      <div className="hero-layer hero-plant absolute inset-0" aria-hidden="true" style={layer(34, 38)}>
        <div className={`hero-sway ${reduced ? "" : "hero-sway-on"}`}>
          <Image src="/images/hero-plant.png" alt="" fill sizes="(max-width: 900px) 100vw, 1400px" className="object-cover object-right" />
        </div>
      </div>
      <div className="hero-veil absolute inset-0" aria-hidden="true" />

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
        <div className="hidden md:block" aria-hidden="true" />
      </div>

      <div className="hero-scroll absolute bottom-3 left-1/2 z-10 -translate-x-1/2 text-xs text-[#4d6b52]" aria-hidden="true">
        <span className="hero-scroll-dot inline-block" /> Scroll to grow
      </div>
    </section>
  );
}

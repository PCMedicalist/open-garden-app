// Accessible, data-driven SVG bar chart. No library, no fabricated points.
import type { YearYield } from "@/lib/season";

export default function SeasonChart({ data }: { data: YearYield[] }) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => d.totalKg), 0.0001);
  const W = 640, H = 240, pad = 28;
  const plotH = H - pad * 2;
  const step = W / data.length;
  const barW = Math.min(72, step * 0.6);

  return (
    <figure className="mt-4 rounded-lg border border-[#159447]/25 bg-white/70 p-4">
      <figcaption className="mb-3 text-sm font-bold">Harvest weight by year (kg you recorded)</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
        aria-label={`Bar chart of harvest weight by year: ${data.map((d) => `${d.year}, ${d.totalKg} kilograms`).join("; ")}`}>
        <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#0e7a3d" strokeWidth={2} />
        {data.map((d, i) => {
          const h = (d.totalKg / max) * plotH;
          const x = i * step + (step - barW) / 2;
          return (
            <g key={d.year}>
              <rect x={x} y={H - pad - h} width={barW} height={Math.max(1, h)} rx={8} fill={i % 2 ? "#d98324" : "#159447"} />
              <text x={x + barW / 2} y={H - pad - h - 8} textAnchor="middle" fontSize="14" fill="#17361f">{d.totalKg}</text>
              <text x={x + barW / 2} y={H - pad + 20} textAnchor="middle" fontSize="14" fill="#4d6b52">{d.year}</text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-xs text-[#4d6b52]">Years with no harvest records are not shown. No missing value is filled in.</p>
    </figure>
  );
}

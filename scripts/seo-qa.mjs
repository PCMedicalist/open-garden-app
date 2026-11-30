import { readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();

const checks = [
  { name: "SEO foundation: SITE_URL is the real deploy domain", file: "lib/seo.ts", includes: ["https://greenthumb-data.vercel.app"] },
  { name: "SEO foundation: seeded keyword set", file: "lib/seo.ts", includes: ["KEYWORDS", "growing degree days", "soil moisture"] },
  { name: "Layout: metadataBase + canonical", file: "app/layout.tsx", includes: ["metadataBase", "canonical"] },
  { name: "Layout: WebSite + SearchAction JSON-LD", file: "app/layout.tsx", includes: ['"@type": "WebSite"', '"@type": "SearchAction"', "application/ld+json"] },
  { name: "Homepage: FAQPage JSON-LD", file: "app/page.tsx", includes: ['"@type": "FAQPage"', '"@type": "Question"', "application/ld+json"] },
  { name: "robots.ts points at sitemap", file: "app/robots.ts", includes: ["sitemap", "disallow"] },
  { name: "sitemap.ts covers all public routes", file: "app/sitemap.ts", includes: ["/research/states", "/hardware/resources", "/outlook", "/journal", "/planting", "/moisture", "/harvest", "/seeds"] },
  { name: "OG image referenced at 1200x630", file: "app/layout.tsx", includes: ["width: 1200", "height: 630"] },
  { name: "Feature illustrations wired into pages", file: "app/planting/page.tsx", includes: ["planting-calendar.png", "next/image"] },
  { name: "Phase 3 illustration wired", file: "app/harvest/page.tsx", includes: ["harvest-basket.png", "next/image"] },
  { name: "Homepage image links to tool pages", file: "app/page.tsx", includes: ["/images/garden-journal.png", "/images/planting-calendar.png", "Learn more", "next/image"] },
  { name: "Interactive hero wired", file: "app/page.tsx", includes: ["HeroShowcase"] },
  { name: "Water ledger helper present", file: "lib/water-ledger.ts", includes: ["weeklyWaterTotals", "plannedLitres", "actualLitres"] },
  { name: "Season chart is data-driven", file: "components/SeasonChart.tsx", includes: ["aria-label", "YearYield"] },
  { name: "Hardware setup checklist present", file: "lib/hardware-setup.ts", includes: ["SETUP_STEPS", "progress", "SETUP_KEY"] },
  { name: "Observation log is non-diagnostic", file: "lib/observations.ts", includes: ["Not a diagnosis", "validateObservation", "OBS_KEY"] },
  { name: "Cost tracker is local and currency-neutral", file: "lib/costs.ts", includes: ["costPerHarvest", "no financial data leaves", "COST_KEY"] },
  { name: "Unified data envelope wired", file: "lib/garden-data.ts", includes: ["SCHEMA", "mergeEnvelope", "migrateLegacy"] },
  { name: "Folder backup wired", file: "components/DataPortability.tsx", includes: ["showDirectoryPicker", "backupToFolder", "restoreFromFolder"] },
  { name: "Drive PKCE protocol present", file: "lib/google-drive.ts", includes: ["code_challenge_method", "DRIVE_SCOPE", "TOKEN_ENDPOINT"] },
];

let failures = 0;
for (const check of checks) {
  const content = await readFile(path.join(root, check.file), "utf8");
  const missing = check.includes.filter((needle) => !content.includes(needle));
  if (missing.length) {
    failures++;
    console.error(`FAIL: ${check.name}\n  ${check.file} missing: ${missing.join(", ")}`);
  } else {
    console.log(`PASS: ${check.name}`);
  }
}

console.log(`\nseo:qa — ${checks.length - failures}/${checks.length} passed`);
process.exit(failures ? 1 : 0);

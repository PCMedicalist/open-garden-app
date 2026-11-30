import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Every public route, with honest change frequencies. Keep this list in sync
// with app/**/page.tsx — seo:qa checks the count.
const routes: Array<[string, MetadataRoute.Sitemap[number]["changeFrequency"], number]> = [
  ["/", "weekly", 1],
  ["/tools", "monthly", 0.8],
  ["/outlook", "weekly", 0.8],
  ["/journal", "monthly", 0.8],
  ["/planting", "monthly", 0.7],
  ["/moisture", "monthly", 0.7],
  ["/hardware/setup", "monthly", 0.5],
  ["/observations", "monthly", 0.6],
  ["/data", "monthly", 0.6],
  ["/harvest", "monthly", 0.7],
  ["/costs", "monthly", 0.5],
  ["/seeds", "monthly", 0.6],
  ["/research", "monthly", 0.6],
  ["/research/states", "monthly", 0.6],
  ["/hardware", "monthly", 0.7],
  ["/hardware/inventory", "monthly", 0.7],
  ["/hardware/deployment", "yearly", 0.5],
  ["/hardware/resources", "monthly", 0.5],
  ["/docs", "monthly", 0.6],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(([path, changeFrequency, priority]) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));
}

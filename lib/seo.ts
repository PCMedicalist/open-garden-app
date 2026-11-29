// Green Thumb SEO foundation. Mirrors the proven pcmedicalist-app pattern.
// SITE_URL MUST be the real deploy domain — canonical, Open Graph and JSON-LD
// all derive from it. Never use localhost or a preview URL here.

export const SITE_URL = "https://greenthumb-data.vercel.app";
export const SITE_NAME = "Green Thumb";
export const PARENT_BRAND = "Open Garden OS";
export const DEFAULT_TITLE = "Green Thumb | Local-first gardening tools by Open Garden OS";
export const DEFAULT_DESCRIPTION =
  "Local-first, evidence-bound gardening tools: live weather, seven-day field outlooks, soil and hardware planning. No account, no telemetry, no agronomic advice.";
export const DEFAULT_OG_IMAGE = "/images/og-image.png";

export const KEYWORDS = [
  "gardening tools",
  "local-first gardening",
  "precision agriculture",
  "soil health",
  "soil moisture",
  "irrigation planning",
  "growing degree days",
  "frost risk",
  "weather forecast gardening",
  "crop rotation planning",
  "farm hardware inventory",
  "open source gardening",
  "Open Garden OS",
  "Green Thumb",
];

export function absoluteUrl(path: string = "/"): string {
  return new URL(path, SITE_URL).toString();
}

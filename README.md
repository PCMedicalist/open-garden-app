# Green Thumb

Green Thumb is the web companion to [Open Garden OS](https://github.com/PCMedicalist/open-garden-os) — local-first gardening tools that run in your browser and keep your data on your machine. (Repository URL stays `open-garden-app` for stable links.)

## What it does

- **Live weather lookup** by US ZIP code (keyless zippopotam.us geocoding) or lat/lon, with keyless Open-Meteo weather. Temperature shows in both °C and °F.
- **Watering planner** using the same evidence-bound logic as the Python library: every plan cites real sensor IDs and is marked `measured: false`.
- **Research pages** with sourced USDA NASS 2025 Texas planting figures, 2026 wheat varieties, a clearly-labelled rotation proposal, and home-garden varieties from Texas A&M AgriLife.
- **Hardware guide** mapping sensor classes to the exact data contracts.
- **Docs** linking to the core library, privacy rules and contribution guidance.

**Not agronomic advice. No hardware control. No account. No telemetry. No garden data stored by this app.**

## Stack

Next.js 14 (App Router), React 18, TypeScript, Tailwind. No external runtime dependencies beyond the framework and Vercel analytics.

## Local development

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

Open http://localhost:3000. The weather tool needs network only when you click "Fetch live weather"; everything else works offline.

Live once Vercel auto-deploy is connected to this repo. Status is checked by build + clean-clone verification, not claimed here.

## Deploy

Push to `main` and Vercel builds automatically (the repo is configured for auto-deploy — no manual step). Build must pass locally first: `npm run build` → "Compiled successfully".

## Privacy

Coordinates you enter are sent to Open-Meteo for the weather request; no sensor values, camera data or identity are sent. The app stores nothing. See [PRIVACY.md](PRIVACY.md).

## Licence

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). © 2026 PCMedicalist — All Rights Reserved

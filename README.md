# 🌱 Green Thumb

**Gardening tools that stay on your machine.** No account. No telemetry. No "sign up to water your tomatoes."

Green Thumb is the web companion to [Open Garden OS](https://github.com/PCMedicalist/open-garden-os). It's an open-source, local-first gardening dashboard for homeowners of every caliber — from a single windowsill plant to a backyard with sensors and cameras. Built by [PCMedicalist](https://github.com/PCMedicalist), Apache-2.0, and wide open to contributors.

> **Real talk:** this is an early build (v0.1). The planner is a demonstration heuristic, not agronomic advice. It never controls pumps or valves. Everything says what it is — including what it isn't.

---

## ✨ What you can do right now

| Thing | What it actually does |
|---|---|
| 🌤️ **Live weather** | Any US ZIP with a state picker — real temperature in **°C *and* °F**, humidity, rain. Keyless APIs, no signup. |
| 📈 **7-day field outlook** | Any US state: a week of real daily forecast data → growing degree days, frost-risk flags and a rain-vs-need budget. You set the crop thresholds; the formulas are shown. |
| 🗺️ **50-state sources** | Every state links to its verified USDA NASS statistics page; only sourced figures (Texas) are reproduced. |
| 💧 **Watering planner** | Enter soil moisture at 10/30 cm → get a plan that cites the exact sensor IDs behind it, marked `measured: false`. |
| 📊 **Research** | Sourced USDA NASS 2025 Texas crop figures, 2026 wheat varieties, a clearly-labelled rotation proposal, and home-garden varieties from Texas A&M AgriLife. |
| 🔌 **Hardware map** | Which sensor classes map to which data fields — and what we deliberately don't support yet. |
| 🧭 **Almanacs** | Farmers' Almanac and The Old Farmer's Almanac, cited and linked — never scraped or copied. |

**No garden data is stored. Nothing about your plants leaves this app.**

---

## 🚀 30-second start

```bash
git clone https://github.com/PCMedicalist/open-garden-app.git
cd open-garden-app
npm ci
npm run dev
```

Open **http://localhost:3000** (the dev server address), type a postal code, hit *Fetch live weather*. That's the whole onboarding.

**No API key is needed for the core app.** Weather comes from Open-Meteo and postal codes from
zippopotam.us — both are public and keyless. See [`.env.example`](.env.example) for the full setup.

**Optional: real USDA state figures.** To enable live QuickStats figures on the state research page:
1. Agree to the NASS Terms of Service and register at https://quickstats.nass.usda.gov/api/ with a
   valid email address. The key is emailed to you and must be used on every future request.
2. Copy `.env.example` to `.env.local` and set `QUICKSTATS_API_KEY=your_key_here`.
3. In Vercel, add the same variable name (`QUICKSTATS_API_KEY` or `NASS_QUICK_STATS`) under the project's Environment Variables and redeploy.
The key stays server-side in `/api/quickstats`; it is never sent to the browser and never has a
`NEXT_PUBLIC_` prefix. Without a key the page says "QuickStats data unavailable" — it never shows
placeholder numbers. Requests call `get_counts` first (the API's 50,000-record limit) then `api_GET`,
with one bounded retry on transient failures. A usage ledger records hashed key ids, real timestamps
and call reasons at `/api/quickstats/usage` (safe to inspect — the key is never stored or returned),
with a conservative 200-call-per-day ceiling per server instance. The state research page lets you
choose commodity, statistic and year.

Before opening a PR, run the full gate:

```bash
npm run typecheck   # zero errors
npm test            # all tests, offline
npm run build       # must say "Compiled successfully"
```

---

## 🧠 How it works (the short version)

```
ZIP ──► zippopotam.us ──► coordinates ──► Open-Meteo ──► weather
                                                          │
soil sensors ──────────────────────────────────────────► plan
                                                          │
                                    evidence: ["soil-10cm", "weather:open-meteo"]
                                    measured: false
```

Every number in a plan traces back to an input. If an input is missing or out of range, the code **fails loudly** instead of inventing a value. That's the whole design philosophy in one sentence.

Three tiers, one data model — you never have to migrate when you add hardware:

- **Seed** — phone only, manual notes.
- **Sprout** — soil + humidity sensors, local watering plans.
- **Canopy** — camera overlays + a digital twin of your garden.

---

## 🦀 Why isn't this written in Rust?

Fair question, and worth an honest answer rather than a meme.

| Concern | Why TypeScript/Python won here | Where Rust *does* make sense later |
|---|---|---|
| **Target** | This is a browser UI deployed on Vercel. TypeScript runs in the browser and in Next.js with zero compile-to-JS step. | A native sensor gateway (ESP32-class / local daemon) reading serial/I²C, where memory safety + no GC pauses matter. |
| **Data resources** | Weather + ZIP come from public JSON APIs. The "data work" is validation and mapping, not heavy parsing. Python/TS handle that in a few lines with stdlib. | High-frequency sampling (many sensors at 50 Hz+) or a zero-dependency edge binary. |
| **Contributors** | A homeowner who wants to add a plant variety shouldn't need a Rust toolchain to send a PR. | Optional: a `green-thumb-edge` crate for local hardware, published separately. |
| **Honesty** | Using Rust to *look* fast while shipping a web app would be theater. | If we need it, we'll add it where it earns its keep — and say exactly why. |

**Short version:** Rust isn't excluded; it just hasn't earned a place in the data path *yet*. The contracts are language-agnostic (typed JSON + validation), so a Rust gateway can join later without changing anything here. If you want to build that crate, open an issue — that's a genuinely good first big contribution.

---

## 🤝 Want to contribute? You're the reason this exists

No gatekeeping, no "you must have 10 years of experience" energy. If you've ever killed a plant, you qualify.

**Good places to start:**
- 📱 Add your local Extension's frost dates as a *citation* (never copy almanac tables — see [docs/ALMANAC.md](https://github.com/PCMedicalist/open-garden-os/blob/main/docs/ALMANAC.md)).
- 🌡️ Add a Celsius/Fahrenheit preference without hiding either scale.
- 🧪 Write a test that breaks something — we'd rather find it than ship it.
- 📝 Fix copy that sounds like advice when it should sound like information.
- 🦀 Prototype the Rust sensor gateway in a separate repo, then tell us what the contract should be.

**House rules** (short, not legalese):
1. Local-first. No required API keys, accounts, or cloud data pipeline.
2. No personal garden data in commits. Synthetic fixtures only.
3. Add tests. `npm test` must stay green.
4. Cite sources; never present reported figures as our results or as advice.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the formal version.

---

## 🔐 Privacy, for real

- ZIP → `zippopotam.us`; resolved coordinates → `open-meteo.com`. That's the entire network footprint.
- No sensor values, camera images, or identity are sent anywhere.
- Nothing is sent or stored on a server — no cookies, no database, no account. The optional garden
  journal saves entries only in your browser's local storage and exports as JSON.
- Details: [PRIVACY.md](PRIVACY.md)

---

## 🗺️ Project family

- [Open Garden OS](https://github.com/PCMedicalist/open-garden-os) — the core Python library (contracts, scheduler, optional local-LLM monitor).
- **Green Thumb** — this web app. (Repo URL stays `open-garden-app` so existing links keep working.)
- Agriculture research notes (sourced Texas 2025–26 data and home-garden varieties) are kept in a private research portfolio; published figures are summarized on the **Research** page of this app.

---

## 📄 Licence

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). © 2026 PCMedicalist — All Rights Reserved

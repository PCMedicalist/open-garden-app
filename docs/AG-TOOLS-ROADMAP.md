# Green Thumb — growth-pipeline tool roadmap

Straight talk first: adding tools for the sake of tools is how ag apps become junk drawers. Each
proposal below must earn its place by moving a grower from **observation → decision → record →
review**. Everything stays local-first, keyless, and informational (not agronomic advice).

## The pipeline we are building toward

```
observe  →  interpret  →  decide  →  record  →  review  →  improve
 weather     GDD/frost    water      log        compare    next season
 soil       risk flags    budget     journal    seasons    variety notes
```

Shipped today: weather (ZIP + °C/°F), 7-day outlook (GDD, frost, rain budget), 50-state source
picker, tiered research, hardware map.

## Proposed tools — ranked by value / effort

| # | Tool | Pipeline stage | What it does (real inputs only) | Effort | Why now |
|---|------|----------------|--------------------------------|--------|---------|
| 1 | **Garden journal / log** | record → review | Local-only, date-stamped notes: plantings, watering, observations. No account, saved in `localStorage` with an explicit export/delete. | S | The single biggest missing stage. Ties every other tool together; zero new APIs. |
| 2 | **Planting calendar (user dates)** | decide | Grower enters their own frost dates + crop notes (from a cited source they chose). App computes days-to-frost and shows a simple timeline. No invented crop calendar. | S | Pairs with the Almanac registry already in core; uses verified user input only. |
| 3 | **Soil-moisture tracker** | observe → decide | Multiple sensor readings → per-depth chart, running average, trend. Reuses the core `SoilReading` contract. | M | Makes the watering planner's inputs visible and auditable. |
| 4 | **Water-use ledger** | record → review | Logs each planned/actual watering with litres + reason; weekly totals, no hardware control. | S | Closes the loop on the existing watering plan. |
| 5 | **Seed / variety inventory** | record → review | Track seed lots, sources, germination notes by season. | S | Low effort, high retention for home growers. |
| 6 | **Season comparison view** | review → improve | Compare this season's logs vs last (journal data only), with charts. | M | Requires the journal first — sequence matters. |
| 7 | **Pest / disease observation log** | observe → review | Photo-free symptom notes + counts; never diagnoses. | M | Good candidate after journal proves usage. |
| 8 | **Harvest yield recorder** | record → review | Weight/count per crop per bed; simple yield-per-area math. | S | Directly answers "did that variety work for me?" |
| 9 | **Input cost tracker** | review | Grower-entered costs → cost per harvest, no financial data leaves device. | M | Useful but secondary to biological records. |
| 10 | **Hardware sensor setup guide** | observe | Interactive wiring/calibration checklist per sensor class from `docs/HARDWARE.md`. | S | Converts the hardware page into an action. |

## Deferred / gated (do not fake)

- **Real state-by-state figures**: blocked on a verified data source (QuickStats needs a key). Never invent numbers.
- **GDD/ET publications**: no verified extension citation this session; formulas are shown inline instead.
- **Cation/anion lab interpretation, pesticide advice, planting prescriptions**: out of scope — health/safety and licensing concerns.
- **Cloud sync / accounts**: explicitly against the local-first design.

## Sequencing recommendation

1. **Now**: Garden journal + water ledger (one shared local store, exportable JSON). Everything downstream depends on recorded observations.
2. **Next**: Planting calendar from user-entered dates + soil-moisture tracker.
3. **Later**: Season comparison, harvest recorder, seed inventory.
4. **Only if demand**: pest log, cost tracker, hardware guide.

## Design direction (this cycle)

Bright, growing, mobile-first: a light garden palette (leaf green, sun yellow, soil brown accents)
on warm off-white, large touch targets, sticky bottom nav on phones, charts/cards that read as a
compact "mini app" rather than a dark developer dashboard. Reduced-motion and contrast preserved.

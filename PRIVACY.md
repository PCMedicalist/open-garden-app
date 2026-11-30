# Privacy

This web app is designed to need no account and keep no garden data.

- **No server storage**: nothing you type is sent to a server, cookie, or remote database.
- **Optional local journal**: if you use the garden journal, your entries are saved in this browser's
  `localStorage` under `green-thumb-journal-v1`, `green-thumb-planting-v1` (your frost dates and plantings) or `green-thumb-moisture-v1` (your sensor readings), `green-thumb-harvest-v1` (your harvest weights and counts) or `green-thumb-seeds-v1` (your seed lots), `green-thumb-observations-v1` (your symptom notes), `green-thumb-costs-v1` (your costs in your own units) or `green-thumb-hardware-setup-v1` (your checklist progress). They never leave the device, you can export them as
  JSON, and "Clear all" deletes them. Clearing site data also removes them.
- **Two outbound requests at most**: if you enter a ZIP code, it goes to zippopotam.us to resolve coordinates, then those coordinates go to Open-Meteo for weather (the 7-day outlook requests seven daily fields in the same single call). If you enter coordinates directly, only Open-Meteo is called. No sensor values, camera images, or identity are included.
- **No analytics of your inputs**: framework-level page analytics may record page views, not your coordinates or moisture values.
- **Round coordinates** to your city (~0.01°) if you prefer, or enter weather manually using the core library instead.

Do not submit real personal data through GitHub issues. See the core library's [PRIVACY.md](https://github.com/PCMedicalist/open-garden-os/blob/main/PRIVACY.md) for the full local-first data policy.

Apache-2.0 · © 2026 PCMedicalist — All Rights Reserved

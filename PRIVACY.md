# Privacy

This web app is designed to need no account and keep no garden data.

- **No storage**: nothing you type is saved to a server, cookie, or local database.
- **Two outbound requests at most**: if you enter a ZIP code, it goes to zippopotam.us to resolve coordinates, then those coordinates go to Open-Meteo for weather (the 7-day outlook requests seven daily fields in the same single call). If you enter coordinates directly, only Open-Meteo is called. No sensor values, camera images, or identity are included.
- **No analytics of your inputs**: framework-level page analytics may record page views, not your coordinates or moisture values.
- **Round coordinates** to your city (~0.01°) if you prefer, or enter weather manually using the core library instead.

Do not submit real personal data through GitHub issues. See the core library's [PRIVACY.md](https://github.com/PCMedicalist/open-garden-os/blob/main/PRIVACY.md) for the full local-first data policy.

Apache-2.0 · © 2026 PCMedicalist — All Rights Reserved

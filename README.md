# NL Toeslagen Estimator

Estimate Netherlands **Zorgtoeslag** (healthcare allowance) and **Huurtoeslag** (rent allowance) monthly amounts, income phase-out curves, rent caps, and Box 3 asset thresholds across **2025** and **2026** rules — 100% offline in your browser.

- **Applicable Region**: Netherlands (`NL`) — `(A)`-class region-specific regulatory estimator (`data-region="NL"`).
- **Live URL (pending GH release)**: `https://peterkuo.github.io/nl-toeslagen-check/`
- **Directory**: `https://peterkuo.github.io/webApps/`

## Features

- **2025 vs. 2026 Rules Toggle**: Compare 2025 (hard €900.07 rent cliff, under-23 youth threshold) against the **2026 Huurtoeslag reform** (hard rent ceiling removed and capped at €932.93, youth age lowered to 21, service costs excluded, linear 27%/22% income taper).
- **Zorgtoeslag & Huurtoeslag Together**: Shows combined monthly and annual estimate alongside individual breakdowns, Box 3 asset limits (€38,479 / €76,958 for rent; €146,011 / €184,633 for healthcare in 2026), and income ceilings.
- **Interactive Income Curve**: Inline SVG chart plots allowance vs. annual gross income (`€15k–€60k`) with direct click/drag scrubbing.
- **Offline & Private**: Zero external runtime requests, zero telemetry of inputs, single-file `offline.html` export (`Ctrl+S` / `⌘S`), and `nl` / `en` UI (`en` fallback).

## Disclaimer

For local estimation and educational comparison only using published Belastingdienst / Dienst Toeslagen 2025–2026 statutory parameters. Not official tax, financial, or legal advice — confirm final entitlement via *Mijn Toeslagen* on `belastingdienst.nl`.

## Privacy & Analytics

All income, rent, and asset inputs stay exclusively in your browser's `localStorage`. Only the hosted GitHub Pages entry records anonymous online page views via [GoatCounter](https://www.goatcounter.com/help/privacy) (never when running locally or offline).

## Development & Verification

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

# HANDOFF — nl-toeslagen-check

- **Status**: `PUBLISHED_UPGRADED` (`v003`, pushed to `origin/main`)
- **Updated**: `2027-01-01`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Oracles**: 34 independent hand-calculated Oracles (`tools/oracles/compact.json` → `tools/oracles/index.json`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs nl-toeslagen-check` (`0 error(s), 0 warn(s)`, CDP `overflow: false`)
- **Independent Jury 2.2 Audit**: **PASS 98/100 (Round 1, 0 P0 / 0 P1)**

## 2026 Statutory Fixes (T2-MEDIUM #19)
1. **Zorgtoeslag exact boundary eligibility**: Removed the artificial `< €24/yr` payout cutoff so exact statutory income bounds (`€40,857` single / `€51,142` partners) remain eligible (`zorgEligible=true`) with exact integer-cent monthly estimates (`€1.96/mo` single, `€1.97/mo` partners).
2. **Huurtoeslag youth `<21` hard rent cutoff**: Enforced the statutory `€498.20` hard rent cutoff for age `18–20` (`youth_18_20`, rent `€500.00` → `huurEligibleByCaps=false`, `huurMonthlyEur=0`), while preserving the 2026 Huurtoeslag reform capped-rent calculation exclusively for age `21+` (`adult_21plus`, `huurRentCapped2026=true`).
3. **Architecture**: Single-source-of-truth `tools/calculator-kit/descriptor.json` + compiled `calc.js` + trilingual `nl`/`en`/`zh-TW` UI + preserved 18-locale `tools/directory-names.json`.

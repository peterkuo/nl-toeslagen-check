# LAW-SPEC: Netherlands 2026 Toeslagen Eligibility (Zorgtoeslag & Huurtoeslag) (`nl-toeslagen-check`)

## 1. Metadata & Effective Window
- **App Slug**: `nl-toeslagen-check`
- **Jurisdiction**: Netherlands (NL — Belastingdienst / Dienst Toeslagen)
- **Statute / Scheme**: Wet op de zorgtoeslag & Wet op de huurtoeslag (2026 Thresholds — Zorgtoeslag Income <= €40,857 Single / <= €51,142 Partners, Wealth <= €146,011 / €184,633; Huurtoeslag Wealth <= €38,479 / €76,958 & Max Rekenhuur €932.93 / €498.20 Under-21)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Belastingdienst / Dienst Toeslagen | Zorgtoeslag 2026 — Inkomensgrenzen (€40.857 / €51.142) & Vermogensgrenzen (€146.011 / €184.633) | https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/kan-ik-zorgtoeslag-krijgen |
| S2 | Belastingdienst / Dienst Toeslagen | Huurtoeslag 2026 — Vermogensgrenzen (€38.479 / €76.958) & Maximale rekenhuur (€932,93 / €498,20 <21 jaar) | https://www.belastingdienst.nl/wps/wcm/connect/nl/huurtoeslag/content/kan-ik-huurtoeslag-krijgen |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `hasPartner` | boolean | `true` \| `false` | `false` | Determines single vs toeslagpartner income/wealth ceilings. |
| `annualToetsingsinkomenEur` | number | `>= 0` | `30000` | Combined household taxable income (*toetsingsinkomen*). |
| `box3WealthEur` | number | `>= 0` | `20000` | Combined Box 3 net wealth as of 1 January 2026. |
| `monthlyRekenhuurEur` | number | `>= 0` | `800` | Monthly eligible rent (*rekenhuur*) for Huurtoeslag check. |
| `under21` | boolean | `true` \| `false` | `false` | Age `< 21` uses lower max rent `€498.20` (vs `€932.93` for age `>= 21`). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Zorgtoeslag 2026 Eligibility Caps**:
   - Single: Income `<= €40,857` AND Wealth `<= €146,011`.
   - Partners: Combined Income `<= €51,142` AND Wealth `<= €184,633`.
2. **Huurtoeslag 2026 Eligibility Caps**:
   - Wealth: `<= €38,479` single / `<= €76,958` partners.
   - Max Rent (*rekenhuur*): `<= €932.93/mo` (age >= 21) or `<= €498.20/mo` (age < 21).

### 3.3 Exact Calculation Algorithm
```text
zorgIncomeCap = hasPartner ? 51142 : 40857
zorgWealthCap = hasPartner ? 184633 : 146011
zorgEligible = (annualToetsingsinkomenEur <= zorgIncomeCap) and (box3WealthEur <= zorgWealthCap)

huurWealthCap = hasPartner ? 76958 : 38479
huurRentCap = under21 ? 498.20 : 932.93
huurEligibleByCaps = (box3WealthEur <= huurWealthCap) and (monthlyRekenhuurEur <= huurRentCap)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Single income €40,857, wealth €100,000 -> Zorgtoeslag eligible true)**: `hasPartner=false, annualToetsingsinkomenEur=40857, box3WealthEur=100000, zorgEligible=true` (S1).
2. **Case 2 (Single income €40,858 -> Zorgtoeslag ineligible false)**: `hasPartner=false, annualToetsingsinkomenEur=40858, box3WealthEur=0, zorgEligible=false` (S1).
3. **Case 3 (Partners income €51,142, wealth €184,633 -> Zorgtoeslag eligible true)**: `hasPartner=true, annualToetsingsinkomenEur=51142, box3WealthEur=184633, zorgEligible=true` (S1).
4. **Case 4 (Single wealth €38,480 -> Huurtoeslag ineligible false, Zorgtoeslag still eligible if income <= €40,857)**: `hasPartner=false, annualToetsingsinkomenEur=30000, box3WealthEur=38480, monthlyRekenhuurEur=700, huurEligibleByCaps=false, zorgEligible=true` (S1, S2).
5. **Case 5 (Age 25 single, rent €932.93, wealth €38,479 -> Huurtoeslag caps pass; age 20 with rent €500 -> exceeds €498.20 cap -> false)**: `under21=false, monthlyRekenhuurEur=932.93, box3WealthEur=38479, huurEligibleByCaps=true` (S2).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `MED`): `calc.js` (`RULES[2026]`) matches all 2026 Zorgtoeslag and Huurtoeslag thresholds and Cases 2, 4, 5a, but `computeZorgtoeslag` returns `monthly=0` at exact boundary incomes `€40,857` and `€51,142` (Cases 1 and 3) due to the `< €24/yr` minimum payout rule, and `hardMaxRentCutoff=false` caps youth rent `€500` at `€498.20` returning `eligible` instead of `false` on Case 5b.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Netherlands 2026 Zorgtoeslag (€40,857/€51,142 income, €146,011/€184,633 wealth) and Huurtoeslag (€38,479/€76,958 wealth, €932.93/€498.20 rent) caps across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B11 NL-NO | `implementation-bug` | MISMATCH (MED): calc.js matches 2026 caps and Cases 2/4/5a, but returns monthly=0 at exact Zorgtoeslag income bounds (Cases 1/3, <€24/yr rule) and allows youth rent €500 via hardMaxRentCutoff=false (Case 5b). | S1, S2 |

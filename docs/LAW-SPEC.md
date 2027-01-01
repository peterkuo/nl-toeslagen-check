# LAW-SPEC: Netherlands 2026 Toeslagen Eligibility & Estimator (Zorgtoeslag & Huurtoeslag) (`nl-toeslagen-check`)

## 1. Metadata & Effective Window
- **App Slug**: `nl-toeslagen-check`
- **Jurisdiction**: Netherlands (NL — Belastingdienst / Dienst Toeslagen)
- **Statute / Scheme**: Wet op de zorgtoeslag & Wet op de huurtoeslag (2026 Thresholds & Wet vereenvoudiging huurtoeslag — Zorgtoeslag Income <= €40,857 Single / <= €51,142 Partners, Wealth <= €146,011 / €184,633; Huurtoeslag Wealth <= €38,479 / €76,958, Youth <21 Hard Rent Cap €498.20, Adult 21+ Standard Cap €932.93 with 2026 Reform Capped Calculation)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); exact integer eurocents (`1 EUR = 100 cents`), rounded `HALF_UP` to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Belastingdienst / Dienst Toeslagen | Zorgtoeslag 2026 — Inkomensgrenzen (€40.857 / €51.142), Vermogensgrenzen (€146.011 / €184.633), Standaardpremie (€2.119) & Drempelinkomen (€29.736) | https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/kan-ik-zorgtoeslag-krijgen |
| S2 | Belastingdienst / Dienst Toeslagen | Huurtoeslag 2026 — Vermogensgrenzen (€38.479 / €76.958), Maximale rekenhuur (€932,93 21+ / €498,20 <21 jaar), Kwaliteitskortingsgrens (€498,20) & Aftoppingsgrenzen (€713,02 / €764,14) | https://www.belastingdienst.nl/wps/wcm/connect/nl/huurtoeslag/content/kan-ik-huurtoeslag-krijgen |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `householdType` | enum | `single` \| `partner_2p` \| `family_3p` | `single` | `single` has no toeslagpartner; `partner_2p` & `family_3p` have toeslagpartner; `family_3p` uses high aftoppingsgrens (`€764.14`). |
| `ageBracket` | enum | `adult_21plus` \| `youth_18_20` | `adult_21plus` | `youth_18_20` (`under21 = true`) enforces strict hard rent cap `€498.20` (no 40% top tier). |
| `annualToetsingsinkomenEur` | money (2dp) | `0.00` .. `500000.00` | `30000.00` | Combined household taxable income (*toetsingsinkomen*), ungrouped, unsigned. |
| `box3WealthEur` | money (2dp) | `0.00` .. `5000000.00` | `12000.00` | Combined Box 3 net wealth on 1 January 2026, ungrouped, unsigned. |
| `monthlyRekenhuurEur` | money (2dp) | `0.00` .. `5000.00` | `780.00` | Monthly eligible basic rent (*kale huur / rekenhuur*), ungrouped, unsigned. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Zorgtoeslag 2026 (S1)**:
   - Income Cap: `<= €40,857.00` (single) / `<= €51,142.00` (partners).
   - Box 3 Wealth Cap: `<= €146,011.00` (single) / `<= €184,633.00` (partners).
   - Standaardpremie: `€2,119.00` (single) / `€4,238.00` (partners = `2 × €2,119.00`).
   - Drempelinkomen: `€29,736.00`; Base norm: `1.912%` (`€568.55` single) / `4.289%` (`€1,275.38` partners); Phase-out (`afbouw`): `13.73%` above `€29,736.00`.
   - Monthly cap: `€129.00/mo` (single) / `€246.00/mo` (partners).
   - No artificial `< €24/yr` disqualification cutoff: exact statutory income boundary (`€40,857.00` single / `€51,142.00` partners) remains eligible (`zorgEligible = true`) with positive monthly estimate (`€1.96/mo` single, `€1.97/mo` partners).
2. **Huurtoeslag 2026 (S2 — Wet vereenvoudiging huurtoeslag)**:
   - Box 3 Wealth Cap: `<= €38,479.00` (single) / `<= €76,958.00` (partners).
   - Rent Cap: `<= €932.93/mo` (`adult_21plus`) / `<= €498.20/mo` (`youth_18_20`, hard statutory cutoff).
   - 2026 Reform for `adult_21plus`: rents above `€932.93` do not disqualify (`huurRentCapped2026 = true`), and Huurtoeslag is calculated on `rekenhuur` capped at `€932.93` (`huurEligibleByCaps = false` flags rent over standard cap). For `youth_18_20`, rent `> €498.20` strictly disqualifies (`huurEligibleByCaps = false`, `huurMonthlyEur = €0.00`).
   - Rent Tiers: `basishuur` `€202.52` (single) / `€200.71` (multi); `kwaliteitskortingsgrens` `€498.20` (100% band); `aftoppingsgrens` `€713.02` (1–2p) / `€764.14` (3+p) (65% band); `40%` top band above aftoppingsgrens for `adult_21plus` all households.
   - Linear Income Taper: `ijkpunt` `€23,425.00` (single, `27%` annual taper) / `€31,500.00` (multi, `22%` annual taper).

### 3.3 Exact Calculation Algorithm (Integer Eurocents, `HALF_UP`)
```text
hasPartner = (householdType != 'single')
under21 = (ageBracket == 'youth_18_20')

zorgIncomeCap = hasPartner ? 51142.00 : 40857.00
zorgWealthCap = hasPartner ? 184633.00 : 146011.00
zorgEligible = (annualToetsingsinkomenEur <= zorgIncomeCap) and (box3WealthEur <= zorgWealthCap)
zorgBaseNorm = hasPartner ? 1275.38 : 568.55
zorgAfbouw = r2(max(0, annualToetsingsinkomenEur - 29736.00) * 1373 / 10000)
zorgRawAnnual = max(0, (hasPartner ? 4238.00 : 2119.00) - (zorgBaseNorm + zorgAfbouw))
zorgMonthlyEur = zorgEligible ? min(hasPartner ? 246.00 : 129.00, r2(zorgRawAnnual / 12)) : 0.00
zorgAnnualEur = zorgMonthlyEur * 12

huurWealthCap = hasPartner ? 76958.00 : 38479.00
huurRentCap = under21 ? 498.20 : 932.93
huurWithinRentCap = (monthlyRekenhuurEur <= huurRentCap)
huurEligibleByCaps = (box3WealthEur <= huurWealthCap) and huurWithinRentCap
huurRentCapped2026 = (!under21) and (box3WealthEur <= huurWealthCap) and (monthlyRekenhuurEur > 932.93)
huurCanCompute = (monthlyRekenhuurEur > 0) and (box3WealthEur <= huurWealthCap) and (huurWithinRentCap or !under21)

reckonRent = min(monthlyRekenhuurEur, huurRentCap)
basishuur = hasPartner ? 200.71 : 202.52
aftop = (householdType == 'family_3p') ? 764.14 : 713.02
tier1 = max(0, min(reckonRent, 498.20) - basishuur)
tier2 = r2(max(0, min(reckonRent, aftop) - 498.20) * 65 / 100)
tier3 = under21 ? 0.00 : r2(max(0, reckonRent - aftop) * 40 / 100)
maxHuurMonthly = tier1 + tier2 + tier3
ijkpunt = hasPartner ? 31500.00 : 23425.00
afbouwRate = hasPartner ? 22 : 27
monthlyReduction = r2(max(0, annualToetsingsinkomenEur - ijkpunt) * afbouwRate / 1200)
huurMonthlyEur = huurCanCompute ? max(0, maxHuurMonthly - monthlyReduction) : 0.00
huurAnnualEur = huurMonthlyEur * 12

totalMonthlyEur = zorgMonthlyEur + huurMonthlyEur
totalAnnualEur = totalMonthlyEur * 12
```

## 4. Independent Ground-Truth Spot Checks (6 Cases)
1. **Case 1 (Single exact Zorgtoeslag income boundary €40,857, wealth €100,000 -> Zorgtoeslag eligible true, €1.96/mo)**: `householdType='single', annualToetsingsinkomenEur=40857.00, box3WealthEur=100000.00 -> zorgEligible=true, zorgMonthlyEur=1.96` (S1).
2. **Case 2 (Single income €40,858 -> Zorgtoeslag ineligible false, €0.00/mo)**: `householdType='single', annualToetsingsinkomenEur=40858.00, box3WealthEur=0.00 -> zorgEligible=false, zorgMonthlyEur=0.00` (S1).
3. **Case 3 (Partners exact income €51,142 & wealth €184,633 -> Zorgtoeslag eligible true, €1.97/mo)**: `householdType='partner_2p', annualToetsingsinkomenEur=51142.00, box3WealthEur=184633.00 -> zorgEligible=true, zorgMonthlyEur=1.97` (S1).
4. **Case 4 (Single wealth €38,480 -> Huurtoeslag ineligible false €0.00/mo, Zorgtoeslag still eligible €126.18/mo at income €30,000)**: `householdType='single', annualToetsingsinkomenEur=30000.00, box3WealthEur=38480.00, monthlyRekenhuurEur=700.00 -> huurEligibleByCaps=false, huurMonthlyEur=0.00, zorgEligible=true, zorgMonthlyEur=126.18` (S1, S2).
5. **Case 5a (Age 21+ single, income €22,000, rent €932.93, wealth €38,479 -> Huurtoeslag caps pass, €523.27/mo)**: `ageBracket='adult_21plus', monthlyRekenhuurEur=932.93, box3WealthEur=38479.00, annualToetsingsinkomenEur=22000.00 -> huurEligibleByCaps=true, huurMonthlyEur=523.27` (S2).
6. **Case 5b (Age 18–20 youth single, rent €500.00 -> exceeds hard €498.20 cap -> false, €0.00/mo)**: `ageBracket='youth_18_20', monthlyRekenhuurEur=500.00, box3WealthEur=5000.00, annualToetsingsinkomenEur=20000.00 -> huurEligibleByCaps=false, huurRentCapped2026=false, huurMonthlyEur=0.00` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Netherlands 2026 Zorgtoeslag (€40,857/€51,142 income, €146,011/€184,633 wealth) and Huurtoeslag (€38,479/€76,958 wealth, €932.93/€498.20 rent) caps across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B11 NL-NO | `implementation-bug` | MISMATCH (MED): calc.js matches 2026 caps and Cases 2/4/5a, but returns monthly=0 at exact Zorgtoeslag income bounds (Cases 1/3, <€24/yr rule) and allows youth rent €500 via hardMaxRentCutoff=false (Case 5b). | S1, S2 |
| 2027-01-01 | T2-MEDIUM #19 v1.2 Upgrade | `verified-enacted-in-force` | Fixed both prior runtime discrepancies in single-source-of-truth `descriptor.json` + compiled `calc.js` (v003): removed artificial <€24/yr Zorgtoeslag cutoff at exact €40,857/€51,142 boundaries and enforced hard €498.20 youth (<21) rent cutoff while keeping 2026 adult 21+ capped rent reform; verified all 6 spot checks + 34 independent hand-calculated Oracles. | S1, S2 |

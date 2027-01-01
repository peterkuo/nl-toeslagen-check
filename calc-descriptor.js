'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nl-toeslagen-check",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NL",
    "jurisdiction": "Netherlands (Belastingdienst / Dienst Toeslagen)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Belastingdienst / Dienst Toeslagen (Netherlands)",
    "officialUrl": "https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/kan-ik-zorgtoeslag-krijgen",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Amsterdam",
    "sources": [
      "Belastingdienst / Dienst Toeslagen — Zorgtoeslag 2026: Inkomensgrenzen EUR 40,857 (single) / EUR 51,142 (partners), Vermogensgrenzen EUR 146,011 / EUR 184,633, Standaardpremie EUR 2,119, Drempelinkomen EUR 29,736, Max EUR 129/mo (single) / EUR 246/mo (partners).",
      "Belastingdienst / Dienst Toeslagen — Huurtoeslag 2026 (Wet vereenvoudiging huurtoeslag): Vermogensgrenzen EUR 38,479 / EUR 76,958, Max Rekenhuur EUR 932.93 (21+, reform caps rent above EUR 932.93) / EUR 498.20 (<21 hard cap), Kwaliteitskortingsgrens EUR 498.20, Aftoppingsgrenzen EUR 713.02 / EUR 764.14."
    ],
    "exclusions": [
      "Does not model special youth (<21) exemptions for tenants with a child or statutory disability.",
      "Does not include co-resident (medebewoners) separate income rules, Groen beleggen Box 3 exemptions, or Kinderopvangtoeslag / Kindgebonden budget."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact integer eurocents (1 EUR = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "Zorgtoeslag exact boundary incomes (EUR 40,857 single / EUR 51,142 partners) remain eligible without an artificial EUR 24/yr cutoff; Huurtoeslag youth (<21) rent above EUR 498.20 is strictly ineligible."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "nl-toeslagen-check-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "nl2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "householdType",
      "type": "enum",
      "options": [
        "single",
        "partner_2p",
        "family_3p"
      ],
      "default": "single",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ageBracket",
      "type": "enum",
      "options": [
        "adult_21plus",
        "youth_18_20"
      ],
      "default": "adult_21plus",
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualToetsingsinkomenEur",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "30000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "box3WealthEur",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "12000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyRekenhuurEur",
      "type": "money",
      "min": "0",
      "max": "500000",
      "default": "780.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "nl2026": {
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "twentyTwo": "22",
      "twentySeven": "27",
      "forty": "40",
      "sixtyFive": "65",
      "hundred": "100",
      "twelveHundred": "1200",
      "tenThousand": "10000",
      "zorgStandaardSingle": "211900",
      "zorgStandaardPartner": "423800",
      "zorgDrempel": "2973600",
      "zorgBaseNormSingle": "56855",
      "zorgBaseNormPartner": "127538",
      "zorgAfbouwBps": "1373",
      "zorgMaxMonthlySingle": "12900",
      "zorgMaxMonthlyPartner": "24600",
      "zorgIncomeCapSingle": "4085700",
      "zorgIncomeCapPartner": "5114200",
      "zorgWealthCapSingle": "14601100",
      "zorgWealthCapPartner": "18463300",
      "huurWealthCapSingle": "3847900",
      "huurWealthCapPartner": "7695800",
      "huurRentCapAdult": "93293",
      "huurRentCapYouth": "49820",
      "kwaliteitskortingsgrens": "49820",
      "aftoppingsgrensLow": "71302",
      "aftoppingsgrensHigh": "76414",
      "basishuurSingle": "20252",
      "basishuurMulti": "20071",
      "ijkpuntSingle": "2342500",
      "ijkpuntMulti": "3150000",
      "validHouseholdTable": {
        "single": "1",
        "partner_2p": "1",
        "family_3p": "1"
      },
      "hasPartnerTable": {
        "single": "0",
        "partner_2p": "1",
        "family_3p": "1"
      },
      "isFamilyTable": {
        "single": "0",
        "partner_2p": "0",
        "family_3p": "1"
      },
      "validAgeTable": {
        "adult_21plus": "1",
        "youth_18_20": "1"
      },
      "isYouthTable": {
        "adult_21plus": "0",
        "youth_18_20": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "hhValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validHouseholdTable",
        "$in.householdType"
      ]
    },
    {
      "id": "guardHousehold",
      "op": "round.clamp",
      "args": [
        "$n.hhValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "householdType"
    },
    {
      "id": "ageValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validAgeTable",
        "$in.ageBracket"
      ]
    },
    {
      "id": "guardAge",
      "op": "round.clamp",
      "args": [
        "$n.ageValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "ageBracket"
    },
    {
      "id": "guardIncome",
      "op": "round.clamp",
      "args": [
        "$in.annualToetsingsinkomenEur"
      ],
      "hardMin": "0",
      "hardMax": "50000000",
      "errorField": "annualToetsingsinkomenEur"
    },
    {
      "id": "guardWealth",
      "op": "round.clamp",
      "args": [
        "$in.box3WealthEur"
      ],
      "hardMin": "0",
      "hardMax": "500000000",
      "errorField": "box3WealthEur"
    },
    {
      "id": "guardRent",
      "op": "round.clamp",
      "args": [
        "$in.monthlyRekenhuurEur"
      ],
      "hardMin": "0",
      "hardMax": "500000",
      "errorField": "monthlyRekenhuurEur"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "hasPartnerNum",
      "op": "lookup.exact",
      "args": [
        "$p.hasPartnerTable",
        "$in.householdType"
      ],
      "requires": [
        "$n.guardHousehold"
      ]
    },
    {
      "id": "hasPartner",
      "op": "logic.eq",
      "args": [
        "$n.hasPartnerNum",
        "$p.one"
      ]
    },
    {
      "id": "isFamilyNum",
      "op": "lookup.exact",
      "args": [
        "$p.isFamilyTable",
        "$in.householdType"
      ],
      "requires": [
        "$n.guardHousehold"
      ]
    },
    {
      "id": "isFamily",
      "op": "logic.eq",
      "args": [
        "$n.isFamilyNum",
        "$p.one"
      ]
    },
    {
      "id": "isYouthNum",
      "op": "lookup.exact",
      "args": [
        "$p.isYouthTable",
        "$in.ageBracket"
      ],
      "requires": [
        "$n.guardAge"
      ]
    },
    {
      "id": "under21",
      "op": "logic.eq",
      "args": [
        "$n.isYouthNum",
        "$p.one"
      ]
    },
    {
      "id": "isAdult",
      "op": "logic.not",
      "args": [
        "$n.under21"
      ]
    },
    {
      "id": "zorgIncomeCapRaw",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.zorgIncomeCapPartner",
        "$p.zorgIncomeCapSingle"
      ]
    },
    {
      "id": "zorgIncomeCapEur",
      "op": "math.add",
      "args": [
        "$n.zorgIncomeCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "zorgWealthCapRaw",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.zorgWealthCapPartner",
        "$p.zorgWealthCapSingle"
      ]
    },
    {
      "id": "zorgWealthCapEur",
      "op": "math.add",
      "args": [
        "$n.zorgWealthCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "zorgIncomeOk",
      "op": "logic.lte",
      "args": [
        "$in.annualToetsingsinkomenEur",
        "$n.zorgIncomeCapEur"
      ],
      "requires": [
        "$n.guardIncome"
      ]
    },
    {
      "id": "zorgWealthOk",
      "op": "logic.lte",
      "args": [
        "$in.box3WealthEur",
        "$n.zorgWealthCapEur"
      ],
      "requires": [
        "$n.guardWealth"
      ]
    },
    {
      "id": "zorgEligible",
      "op": "logic.and",
      "args": [
        "$n.zorgIncomeOk",
        "$n.zorgWealthOk"
      ]
    },
    {
      "id": "zorgStandaard",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.zorgStandaardPartner",
        "$p.zorgStandaardSingle"
      ]
    },
    {
      "id": "zorgBaseNorm",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.zorgBaseNormPartner",
        "$p.zorgBaseNormSingle"
      ]
    },
    {
      "id": "zorgMaxMonthly",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.zorgMaxMonthlyPartner",
        "$p.zorgMaxMonthlySingle"
      ]
    },
    {
      "id": "zorgIncomeDiff",
      "op": "math.sub",
      "args": [
        "$in.annualToetsingsinkomenEur",
        "$p.zorgDrempel"
      ],
      "requires": [
        "$n.guardIncome"
      ]
    },
    {
      "id": "zorgIncomeExcess",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.zorgIncomeDiff"
      ]
    },
    {
      "id": "zorgAfbouw",
      "op": "math.mulDivRound",
      "args": [
        "$n.zorgIncomeExcess",
        "$p.zorgAfbouwBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "zorgNormpremie",
      "op": "math.add",
      "args": [
        "$n.zorgBaseNorm",
        "$n.zorgAfbouw"
      ]
    },
    {
      "id": "zorgDiffAnnual",
      "op": "math.sub",
      "args": [
        "$n.zorgStandaard",
        "$n.zorgNormpremie"
      ]
    },
    {
      "id": "zorgRawAnnual",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.zorgDiffAnnual"
      ]
    },
    {
      "id": "zorgUncappedMonthly",
      "op": "math.divRound",
      "args": [
        "$n.zorgRawAnnual",
        "$p.twelve"
      ]
    },
    {
      "id": "zorgCappedMonthly",
      "op": "math.min",
      "args": [
        "$n.zorgMaxMonthly",
        "$n.zorgUncappedMonthly"
      ]
    },
    {
      "id": "zorgMonthlyEur",
      "op": "logic.if",
      "args": [
        "$n.zorgEligible",
        "$n.zorgCappedMonthly",
        "$n.zeroVal"
      ]
    },
    {
      "id": "zorgAnnualEur",
      "op": "math.mul",
      "args": [
        "$n.zorgMonthlyEur",
        "$p.twelve"
      ]
    },
    {
      "id": "huurWealthCapRaw",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.huurWealthCapPartner",
        "$p.huurWealthCapSingle"
      ]
    },
    {
      "id": "huurWealthCapEur",
      "op": "math.add",
      "args": [
        "$n.huurWealthCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "huurRentCapRaw",
      "op": "logic.if",
      "args": [
        "$n.under21",
        "$p.huurRentCapYouth",
        "$p.huurRentCapAdult"
      ]
    },
    {
      "id": "huurRentCapEur",
      "op": "math.add",
      "args": [
        "$n.huurRentCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "huurWealthOk",
      "op": "logic.lte",
      "args": [
        "$in.box3WealthEur",
        "$n.huurWealthCapEur"
      ],
      "requires": [
        "$n.guardWealth"
      ]
    },
    {
      "id": "huurWithinRentCap",
      "op": "logic.lte",
      "args": [
        "$in.monthlyRekenhuurEur",
        "$n.huurRentCapEur"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "huurHasPositiveRent",
      "op": "logic.gt",
      "args": [
        "$in.monthlyRekenhuurEur",
        "$n.zeroVal"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "huurEligibleByCaps",
      "op": "logic.and",
      "args": [
        "$n.huurWealthOk",
        "$n.huurWithinRentCap"
      ]
    },
    {
      "id": "huurAboveRentCap",
      "op": "logic.not",
      "args": [
        "$n.huurWithinRentCap"
      ]
    },
    {
      "id": "huurRentCapped2026",
      "op": "logic.and",
      "args": [
        "$n.isAdult",
        "$n.huurWealthOk",
        "$n.huurAboveRentCap"
      ]
    },
    {
      "id": "huurRentAllowed",
      "op": "logic.or",
      "args": [
        "$n.huurWithinRentCap",
        "$n.isAdult"
      ]
    },
    {
      "id": "huurCanCompute",
      "op": "logic.and",
      "args": [
        "$n.huurHasPositiveRent",
        "$n.huurWealthOk",
        "$n.huurRentAllowed"
      ]
    },
    {
      "id": "reckonRentEur",
      "op": "math.min",
      "args": [
        "$in.monthlyRekenhuurEur",
        "$n.huurRentCapEur"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "basishuur",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.basishuurMulti",
        "$p.basishuurSingle"
      ]
    },
    {
      "id": "aftoppingsgrens",
      "op": "logic.if",
      "args": [
        "$n.isFamily",
        "$p.aftoppingsgrensHigh",
        "$p.aftoppingsgrensLow"
      ]
    },
    {
      "id": "tier1Top",
      "op": "math.min",
      "args": [
        "$n.reckonRentEur",
        "$p.kwaliteitskortingsgrens"
      ]
    },
    {
      "id": "tier1Diff",
      "op": "math.sub",
      "args": [
        "$n.tier1Top",
        "$n.basishuur"
      ]
    },
    {
      "id": "tier1Amount",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.tier1Diff"
      ]
    },
    {
      "id": "tier2Top",
      "op": "math.min",
      "args": [
        "$n.reckonRentEur",
        "$n.aftoppingsgrens"
      ]
    },
    {
      "id": "tier2Diff",
      "op": "math.sub",
      "args": [
        "$n.tier2Top",
        "$p.kwaliteitskortingsgrens"
      ]
    },
    {
      "id": "tier2Span",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.tier2Diff"
      ]
    },
    {
      "id": "tier2Amount",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier2Span",
        "$p.sixtyFive",
        "$p.hundred"
      ]
    },
    {
      "id": "tier3Diff",
      "op": "math.sub",
      "args": [
        "$n.reckonRentEur",
        "$n.aftoppingsgrens"
      ]
    },
    {
      "id": "tier3SpanRaw",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.tier3Diff"
      ]
    },
    {
      "id": "tier3AmountAdult",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier3SpanRaw",
        "$p.forty",
        "$p.hundred"
      ]
    },
    {
      "id": "tier3Amount",
      "op": "logic.if",
      "args": [
        "$n.isAdult",
        "$n.tier3AmountAdult",
        "$n.zeroVal"
      ]
    },
    {
      "id": "tier12Sum",
      "op": "math.add",
      "args": [
        "$n.tier1Amount",
        "$n.tier2Amount"
      ]
    },
    {
      "id": "maxHuurMonthly",
      "op": "math.add",
      "args": [
        "$n.tier12Sum",
        "$n.tier3Amount"
      ]
    },
    {
      "id": "huurIjkpunt",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.ijkpuntMulti",
        "$p.ijkpuntSingle"
      ]
    },
    {
      "id": "huurAfbouwRate",
      "op": "logic.if",
      "args": [
        "$n.hasPartner",
        "$p.twentyTwo",
        "$p.twentySeven"
      ]
    },
    {
      "id": "huurIncomeDiff",
      "op": "math.sub",
      "args": [
        "$in.annualToetsingsinkomenEur",
        "$n.huurIjkpunt"
      ],
      "requires": [
        "$n.guardIncome"
      ]
    },
    {
      "id": "huurIncomeExcess",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.huurIncomeDiff"
      ]
    },
    {
      "id": "huurMonthlyReduction",
      "op": "math.mulDivRound",
      "args": [
        "$n.huurIncomeExcess",
        "$n.huurAfbouwRate",
        "$p.twelveHundred"
      ]
    },
    {
      "id": "huurNetDiff",
      "op": "math.sub",
      "args": [
        "$n.maxHuurMonthly",
        "$n.huurMonthlyReduction"
      ]
    },
    {
      "id": "huurRawMonthly",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.huurNetDiff"
      ]
    },
    {
      "id": "huurMonthlyEur",
      "op": "logic.if",
      "args": [
        "$n.huurCanCompute",
        "$n.huurRawMonthly",
        "$n.zeroVal"
      ]
    },
    {
      "id": "huurAnnualEur",
      "op": "math.mul",
      "args": [
        "$n.huurMonthlyEur",
        "$p.twelve"
      ]
    },
    {
      "id": "totalMonthlyEur",
      "op": "math.add",
      "args": [
        "$n.zorgMonthlyEur",
        "$n.huurMonthlyEur"
      ]
    },
    {
      "id": "totalAnnualEur",
      "op": "math.mul",
      "args": [
        "$n.totalMonthlyEur",
        "$p.twelve"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalMonthlyEur",
      "ref": "$n.totalMonthlyEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "totalAnnualEur",
      "ref": "$n.totalAnnualEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "zorgMonthlyEur",
      "ref": "$n.zorgMonthlyEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "zorgAnnualEur",
      "ref": "$n.zorgAnnualEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "huurMonthlyEur",
      "ref": "$n.huurMonthlyEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "huurAnnualEur",
      "ref": "$n.huurAnnualEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "zorgIncomeCapEur",
      "ref": "$n.zorgIncomeCapEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "zorgWealthCapEur",
      "ref": "$n.zorgWealthCapEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "huurWealthCapEur",
      "ref": "$n.huurWealthCapEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "huurRentCapEur",
      "ref": "$n.huurRentCapEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "zorgEligible",
      "ref": "$n.zorgEligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "huurEligibleByCaps",
      "ref": "$n.huurEligibleByCaps",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "huurRentCapped2026",
      "ref": "$n.huurRentCapped2026",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

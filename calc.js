'use strict';

// Official Belastingdienst / Dienst Toeslagen 2025 & 2026 parameters (EUR).
const RULES = Object.freeze({
  2026: Object.freeze({
    year: 2026,
    zorg: Object.freeze({
      standaardpremie: 2119,
      drempelinkomen: 29736,
      normPctSingle: 0.01912,
      normPctPartner: 0.04289,
      afbouwPct: 0.13730,
      maxMonthlySingle: 129,
      maxMonthlyPartner: 246,
      maxIncomeSingle: 40857,
      maxIncomePartner: 51142,
      maxAssetsSingle: 146011,
      maxAssetsPartner: 184633
    }),
    huur: Object.freeze({
      hardMaxRentCutoff: false,
      youthAgeLimit: 21,
      maxRentAdult: 932.93,
      maxRentYouth: 498.20,
      kwaliteitskortingsgrens: 498.20,
      aftoppingsgrensLow: 713.02,
      aftoppingsgrensHigh: 764.14,
      topTierAllowedForAll: true,
      basishuurSingle: 202.52,
      basishuurMulti: 200.71,
      ijkpuntSingle: 23425,
      ijkpuntMulti: 31500,
      afbouwRateSingle: 0.27,
      afbouwRateMulti: 0.22,
      maxAssetsSingle: 38479,
      maxAssetsPartner: 76958
    })
  }),
  2025: Object.freeze({
    year: 2025,
    zorg: Object.freeze({
      standaardpremie: 2112.88,
      drempelinkomen: 28406,
      normPctSingle: 0.01896,
      normPctPartner: 0.04273,
      afbouwPct: 0.1370,
      maxMonthlySingle: 131,
      maxMonthlyPartner: 250,
      maxIncomeSingle: 39719,
      maxIncomePartner: 50206,
      maxAssetsSingle: 141896,
      maxAssetsPartner: 179429
    }),
    huur: Object.freeze({
      hardMaxRentCutoff: true,
      youthAgeLimit: 23,
      maxRentAdult: 900.07,
      maxRentYouth: 477.20,
      kwaliteitskortingsgrens: 477.20,
      aftoppingsgrensLow: 682.96,
      aftoppingsgrensHigh: 731.93,
      topTierAllowedForAll: false,
      basishuurSingle: 202.00,
      basishuurMulti: 200.00,
      ijkpuntSingle: 22400,
      ijkpuntMulti: 30400,
      afbouwRateSingle: 0.285,
      afbouwRateMulti: 0.235,
      maxAssetsSingle: 37395,
      maxAssetsPartner: 74790
    })
  })
});

const CHART_MIN = 15000;
const CHART_MAX = 60000;
const CHART_STEP = 1000;

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const year = Number(input.year) === 2025 ? 2025 : 2026;
  const household = ['single', 'partner', 'family'].includes(input.household) ? input.household : 'single';
  const ageGroup = input.ageGroup === 'youth' ? 'youth' : 'adult';
  const income = Math.round(clampNumber(input.income, 0, 120000, 30000));
  const rent = Math.round(clampNumber(input.rent, 0, 2500, 780) * 100) / 100;
  const assets = Math.round(clampNumber(input.assets, 0, 500000, 12000));
  return { year, household, ageGroup, income, rent, assets };
}

function computeZorgtoeslag(cfg, rule) {
  const z = rule.zorg;
  const hasPartner = cfg.household !== 'single';
  const maxIncome = hasPartner ? z.maxIncomePartner : z.maxIncomeSingle;
  const maxAssets = hasPartner ? z.maxAssetsPartner : z.maxAssetsSingle;
  const maxMonthly = hasPartner ? z.maxMonthlyPartner : z.maxMonthlySingle;

  if (cfg.assets > maxAssets) {
    return { monthly: 0, reason: 'assets', maxIncome, maxAssets, maxMonthly };
  }
  if (cfg.income > maxIncome) {
    return { monthly: 0, reason: 'income', maxIncome, maxAssets, maxMonthly };
  }

  const totalStandaard = hasPartner ? 2 * z.standaardpremie : z.standaardpremie;
  const normPct = hasPartner ? z.normPctPartner : z.normPctSingle;
  const baseNorm = normPct * z.drempelinkomen;
  const excess = Math.max(0, cfg.income - z.drempelinkomen);
  const normpremie = baseNorm + z.afbouwPct * excess;
  const annual = Math.max(0, totalStandaard - normpremie);

  if (annual < 24) {
    return { monthly: 0, reason: 'income', maxIncome, maxAssets, maxMonthly };
  }
  const monthly = Math.min(maxMonthly, Math.round(annual / 12));
  return { monthly, reason: 'eligible', maxIncome, maxAssets, maxMonthly };
}

function computeHuurtoeslag(cfg, rule) {
  const h = rule.huur;
  const hasPartner = cfg.household !== 'single';
  const maxRent = cfg.ageGroup === 'youth' ? h.maxRentYouth : h.maxRentAdult;
  const maxAssets = hasPartner ? h.maxAssetsPartner : h.maxAssetsSingle;
  const basishuur = hasPartner ? h.basishuurMulti : h.basishuurSingle;
  const aftop = cfg.household === 'family' ? h.aftoppingsgrensHigh : h.aftoppingsgrensLow;

  if (cfg.rent <= 0) {
    return { monthly: 0, reason: 'noRent', maxRent, maxAssets, rentCapped2026: false };
  }
  if (cfg.assets > maxAssets) {
    return { monthly: 0, reason: 'assets', maxRent, maxAssets, rentCapped2026: false };
  }
  if (h.hardMaxRentCutoff && cfg.rent > maxRent) {
    return { monthly: 0, reason: 'rentCap2025', maxRent, maxAssets, rentCapped2026: false };
  }

  const rentCapped2026 = !h.hardMaxRentCutoff && cfg.rent > maxRent;
  const reckonRent = Math.min(cfg.rent, maxRent);
  if (reckonRent <= basishuur) {
    return { monthly: 0, reason: 'lowRent', maxRent, maxAssets, rentCapped2026 };
  }

  const t1End = Math.min(reckonRent, h.kwaliteitskortingsgrens);
  const tier1 = Math.max(0, t1End - basishuur) * 1.00;

  const t2End = Math.min(reckonRent, aftop);
  const tier2 = Math.max(0, t2End - h.kwaliteitskortingsgrens) * 0.65;

  let tier3 = 0;
  if (cfg.ageGroup === 'adult' && (h.topTierAllowedForAll || !hasPartner)) {
    tier3 = Math.max(0, reckonRent - aftop) * 0.40;
  }

  const maxHuurMonthly = tier1 + tier2 + tier3;
  const ijkpunt = hasPartner ? h.ijkpuntMulti : h.ijkpuntSingle;
  const afbouwRate = hasPartner ? h.afbouwRateMulti : h.afbouwRateSingle;
  const monthlyReduction = (Math.max(0, cfg.income - ijkpunt) * afbouwRate) / 12;
  const netMonthly = Math.max(0, maxHuurMonthly - monthlyReduction);

  if (netMonthly < 2) {
    return { monthly: 0, reason: 'income', maxRent, maxAssets, rentCapped2026 };
  }
  return {
    monthly: Math.round(netMonthly),
    reason: 'eligible',
    maxRent,
    maxAssets,
    rentCapped2026
  };
}

function evaluateToeslagen(input = {}) {
  const cfg = normalizeConfig(input);
  const rule = RULES[cfg.year];
  const zorg = computeZorgtoeslag(cfg, rule);
  const huur = computeHuurtoeslag(cfg, rule);
  const totalMonthly = zorg.monthly + huur.monthly;

  let status = 'none';
  if (totalMonthly > 0) status = 'eligible';
  else if (zorg.reason === 'assets' && huur.reason === 'assets') status = 'assetsOver';
  else if (huur.reason === 'rentCap2025' && zorg.monthly === 0) status = 'rentCap2025';
  else status = 'none';

  return {
    config: cfg,
    rule,
    zorg,
    huur,
    totalMonthly,
    totalAnnual: totalMonthly * 12,
    status
  };
}

function buildIncomeCurve(input = {}) {
  const cfg = normalizeConfig(input);
  const points = [];
  for (let inc = CHART_MIN; inc <= CHART_MAX; inc += CHART_STEP) {
    const res = evaluateToeslagen({ ...cfg, income: inc });
    points.push({
      income: inc,
      zorg: res.zorg.monthly,
      huur: res.huur.monthly,
      total: res.totalMonthly
    });
  }
  return points;
}

if (typeof module !== 'undefined') {
  module.exports = {
    RULES,
    CHART_MIN,
    CHART_MAX,
    normalizeConfig,
    evaluateToeslagen,
    buildIncomeCurve
  };
}

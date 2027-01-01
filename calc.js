/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.nlToeslagenCheckCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('nl-toeslagen-check: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "nl-toeslagen-check-2026",
    region: "NL",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Belastingdienst / Dienst Toeslagen (Netherlands)",
    officialUrl: "https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/kan-ik-zorgtoeslag-krijgen",
    currency: "EUR",
    timeZone: "Europe/Amsterdam"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'nl-toeslagen-check-state-v2',
    mirrorV2: 'nl-toeslagen-check-mirror-v2',
    optIn: 'nl-toeslagen-check-optin-v2',
    optInGen: 'nl-toeslagen-check-optingen-v2',
    lang: 'nl-toeslagen-check-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "householdType": "single",
  "ageBracket": "adult_21plus",
  "annualToetsingsinkomenEur": "30000.00",
  "box3WealthEur": "12000.00",
  "monthlyRekenhuurEur": "780.00"
});

  const PRESETS = Object.freeze({
  "single30k": {
    "householdType": "single",
    "ageBracket": "adult_21plus",
    "annualToetsingsinkomenEur": "30000.00",
    "box3WealthEur": "12000.00",
    "monthlyRekenhuurEur": "780.00"
  },
  "partner45k": {
    "householdType": "partner_2p",
    "ageBracket": "adult_21plus",
    "annualToetsingsinkomenEur": "45000.00",
    "box3WealthEur": "30000.00",
    "monthlyRekenhuurEur": "880.00"
  },
  "youth20": {
    "householdType": "single",
    "ageBracket": "youth_18_20",
    "annualToetsingsinkomenEur": "20000.00",
    "box3WealthEur": "5000.00",
    "monthlyRekenhuurEur": "498.20"
  },
  "reform1100": {
    "householdType": "single",
    "ageBracket": "adult_21plus",
    "annualToetsingsinkomenEur": "25000.00",
    "box3WealthEur": "15000.00",
    "monthlyRekenhuurEur": "1100.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeNlToeslagenCheck: evaluate,
    evaluateRuntimeWithDrafts
  });
});

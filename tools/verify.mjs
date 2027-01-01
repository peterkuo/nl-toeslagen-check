import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="nl"[^>]*\bdata-region="NL"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msTotalVal"/);
  assert.match(html, /id="msZorgVal"/);
  assert.match(html, /id="msHuurVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual nl + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const nlKeys = Object.keys(messages.nl).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, nlKeys);
  assert.deepStrictEqual(zhKeys, nlKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.nl[field], `Missing nl.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.nl[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T2-MEDIUM statutory regression guards: exact Zorgtoeslag income boundaries & hard youth <21 rent cutoff', () => {
  const c1 = calc.computeNlToeslagenCheck({
    ...BASE_DEFAULTS,
    annualToetsingsinkomenEur: '40857.00',
    box3WealthEur: '100000.00'
  }, { evaluationDate: '2026-06-01' });
  assert.equal(c1.ok, true);
  assert.equal(c1.zorgEligible, true, 'Single exact €40,857 must remain Zorgtoeslag eligible');
  assert.equal(c1.zorgMonthlyEur, 196, 'Single exact €40,857 must return non-zero €1.96/mo (no <€24/yr cutoff)');

  const c3 = calc.computeNlToeslagenCheck({
    ...BASE_DEFAULTS,
    householdType: 'partner_2p',
    annualToetsingsinkomenEur: '51142.00',
    box3WealthEur: '184633.00',
    monthlyRekenhuurEur: '0.00'
  }, { evaluationDate: '2026-06-01' });
  assert.equal(c3.ok, true);
  assert.equal(c3.zorgEligible, true, 'Partners exact €51,142 & €184,633 must remain Zorgtoeslag eligible');
  assert.equal(c3.zorgMonthlyEur, 197, 'Partners exact €51,142 must return non-zero €1.97/mo');

  const c5b = calc.computeNlToeslagenCheck({
    ...BASE_DEFAULTS,
    ageBracket: 'youth_18_20',
    annualToetsingsinkomenEur: '20000.00',
    box3WealthEur: '5000.00',
    monthlyRekenhuurEur: '500.00'
  }, { evaluationDate: '2026-06-01' });
  assert.equal(c5b.ok, true);
  assert.equal(c5b.huurEligibleByCaps, false, 'Youth <21 rent €500.00 exceeds €498.20 hard cap');
  assert.equal(c5b.huurRentCapped2026, false, 'Youth <21 must NOT receive 2026 adult reform rent capping');
  assert.equal(c5b.huurMonthlyEur, 0, 'Youth <21 rent €500.00 must yield €0.00 Huurtoeslag');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeNlToeslagenCheck AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeNlToeslagenCheck(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal EUR, negatives, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);
  const badCases = [
    [{ ...BASE_DEFAULTS, householdType: 'couple' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, ageBracket: 'minor' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualToetsingsinkomenEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualToetsingsinkomenEur: '500000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualToetsingsinkomenEur: '30,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualToetsingsinkomenEur: '30000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, box3WealthEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, box3WealthEur: '5000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, box3WealthEur: '12,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRekenhuurEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRekenhuurEur: '5000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRekenhuurEur: '780.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeNlToeslagenCheck(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('nl-toeslagen-check', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/nl-toeslagen-check/');
  assert.equal(shell.getCleanShareUrl('nl-toeslagen-check', { protocol: 'https:', origin: 'https://example.test', pathname: '/nl-toeslagen-check/' }), 'https://example.test/nl-toeslagen-check/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, householdType: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeNlToeslagenCheck(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});

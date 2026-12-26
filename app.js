'use strict';

const el = id => document.getElementById(id);
const storageKey = 'nl-toeslagen-check.language';
const stateKey = 'nl-toeslagen-check.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  year: 2026,
  household: 'single',
  ageGroup: 'adult',
  income: 30000,
  rent: 780,
  assets: 12000
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtEuro(val, decimals = 0) {
  const num = Number(val) || 0;
  const loc = currentLang() === 'nl' ? 'nl-NL' : 'en-US';
  return '€' + num.toLocaleString(loc, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'nl-toeslagen-check', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    showToast(t.shareFailed);
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('toeslagenSvg');
  if (!svg) return;
  const W = 640;
  const H = 246;
  const pad = { top: 28, right: 20, bottom: 28, left: 50 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const points = buildIncomeCurve(state);
  const peak = Math.max(400, ...points.map(p => p.total));
  const maxY = Math.ceil(peak / 100) * 100;

  const xOf = inc => pad.left + ((Math.min(CHART_MAX, Math.max(CHART_MIN, inc)) - CHART_MIN) / (CHART_MAX - CHART_MIN)) * plotW;
  const yOf = val => pad.top + (1 - Math.min(maxY, Math.max(0, val)) / maxY) * plotH;

  const nodes = [];
  const stepY = maxY <= 600 ? 150 : 200;
  for (let v = 0; v <= maxY; v += stepY) {
    const y = yOf(v);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, '€' + v));
  }

  for (let inc = 15000; inc <= 60000; inc += 15000) {
    const x = xOf(inc);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, '€' + (inc / 1000) + 'k'));
  }

  // Zorgtoeslag income cutoff vertical line
  const zorgCap = result.zorg.maxIncome;
  if (zorgCap >= CHART_MIN && zorgCap <= CHART_MAX) {
    const zx = xOf(zorgCap);
    nodes.push(svgEl('line', {
      x1: zx, y1: pad.top, x2: zx, y2: H - pad.bottom,
      stroke: '#b87b22', 'stroke-width': 1.2, 'stroke-dasharray': '4 3'
    }));
    nodes.push(svgEl('text', {
      x: zx, y: 16, 'text-anchor': 'middle', fill: '#9a5b13', 'font-size': 10.5, 'font-weight': 600
    }, 'Zorg ' + fmtEuro(zorgCap)));
  }

  const linePts = key => points.map(p => `${xOf(p.income).toFixed(1)},${yOf(p[key]).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#b87b22', 'stroke-width': 1.8, 'stroke-dasharray': '5 3',
    'stroke-linejoin': 'round', points: linePts('zorg')
  }));
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#3b6e8c', 'stroke-width': 2,
    'stroke-linejoin': 'round', points: linePts('huur')
  }));
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.8,
    'stroke-linejoin': 'round', points: linePts('total')
  }));

  // Current income crosshair + dot
  const clampedInc = Math.min(CHART_MAX, Math.max(CHART_MIN, state.income));
  const ix = xOf(clampedInc);
  const iy = yOf(result.totalMonthly);
  nodes.push(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: iy, r: 5.5,
    fill: '#fffef9', stroke: '#252f28', 'stroke-width': 2.4
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const t = messages[currentLang()];
  const res = evaluateToeslagen(state);
  state = res.config;

  // Dynamic age button labels for 2026 (21) vs 2025 (23)
  el('ageAdultBtn').textContent = state.year === 2026 ? t.ageAdult2026 : t.ageAdult2025;
  el('ageYouthBtn').textContent = state.year === 2026 ? t.ageYouth2026 : t.ageYouth2025;

  // Hero card
  let pillStatus = 'none';
  let pillText = t.statusNone;
  if (res.zorg.reason === 'assets' && res.huur.reason === 'assets') {
    pillStatus = 'assetsOver';
    pillText = t.statusAssetsOver;
  } else if (res.huur.reason === 'rentCap2025' && res.zorg.monthly === 0) {
    pillStatus = 'rentCap2025';
    pillText = t.statusRentCap2025;
  } else if (res.totalMonthly > 0) {
    const hasCaveat = res.huur.rentCapped2026 || res.huur.reason === 'rentCap2025' || res.huur.reason === 'assets';
    pillStatus = hasCaveat ? 'partial' : 'eligible';
    pillText = hasCaveat ? t.statusPartial : t.statusEligible;
  }
  const pill = el('statusPill');
  pill.dataset.status = pillStatus;
  pill.textContent = pillText;

  el('totalMonthlyValue').textContent = fmtEuro(res.totalMonthly) + ' ' + t.perMonthUnit;
  el('totalAnnualValue').textContent = t.annualEquiv.replace('{annual}', Math.round(res.totalAnnual).toLocaleString(currentLang() === 'nl' ? 'nl-NL' : 'en-US'));

  el('zorgMonthlyValue').textContent = fmtEuro(res.zorg.monthly);
  const zCap = Math.round(res.zorg.maxIncome).toLocaleString(currentLang() === 'nl' ? 'nl-NL' : 'en-US');
  const zAssets = Math.round(res.zorg.maxAssets).toLocaleString(currentLang() === 'nl' ? 'nl-NL' : 'en-US');
  if (res.zorg.reason === 'assets') {
    el('zorgNote').textContent = t.zorgSubAssets.replace('{assets}', zAssets);
  } else if (res.zorg.reason === 'income') {
    el('zorgNote').textContent = t.zorgSubIncome.replace('{cap}', zCap);
  } else {
    el('zorgNote').textContent = t.zorgSubOk
      .replace('{max}', String(res.zorg.maxMonthly))
      .replace('{cap}', zCap);
  }

  el('huurMonthlyValue').textContent = fmtEuro(res.huur.monthly);
  const hRentCap = res.huur.maxRent.toFixed(2).replace('.', currentLang() === 'nl' ? ',' : '.');
  const hAssets = Math.round(res.huur.maxAssets).toLocaleString(currentLang() === 'nl' ? 'nl-NL' : 'en-US');
  if (res.huur.reason === 'noRent') el('huurNote').textContent = t.huurSubNoRent;
  else if (res.huur.reason === 'assets') el('huurNote').textContent = t.huurSubAssets.replace('{assets}', hAssets);
  else if (res.huur.reason === 'rentCap2025') el('huurNote').textContent = t.huurSubRent2025.replace('{rentCap}', hRentCap);
  else if (res.huur.reason === 'lowRent') el('huurNote').textContent = t.huurSubLowRent;
  else if (res.huur.reason === 'income') el('huurNote').textContent = t.huurSubIncome;
  else if (res.huur.rentCapped2026) el('huurNote').textContent = t.huurSubCapped2026.replace('{rentCap}', hRentCap);
  else el('huurNote').textContent = t.huurSubOk.replace('{rentCap}', hRentCap);

  // Segmented active states
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.year) === state.year));
  }
  for (const btn of document.querySelectorAll('[data-age]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.age === state.ageGroup));
  }
  for (const btn of document.querySelectorAll('[data-hh]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.hh === state.household));
  }

  // Inputs sync
  if (document.activeElement !== el('income')) el('income').value = String(state.income);
  el('incomeRange').value = String(Math.min(75000, state.income));
  if (document.activeElement !== el('rent')) el('rent').value = String(state.rent);
  el('rentRange').value = String(Math.min(1400, state.rent));
  if (document.activeElement !== el('assets')) el('assets').value = String(state.assets);

  // Threshold cells
  el('thZorgIncome').textContent = fmtEuro(res.zorg.maxIncome);
  el('thZorgAssets').textContent = fmtEuro(res.zorg.maxAssets);
  el('thHuurRent').textContent = fmtEuro(res.huur.maxRent, 2);
  el('thHuurAssets').textContent = fmtEuro(res.huur.maxAssets);

  renderChart(res);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, year: Number(btn.dataset.year) });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-age]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, ageGroup: btn.dataset.age });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-hh]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, household: btn.dataset.hh });
    saveState();
    render();
  };
}

function updateField(key, next) {
  state = normalizeConfig({ ...state, [key]: next });
  saveState();
  render();
}

el('incomeDown').onclick = () => updateField('income', Math.max(0, state.income - 1000));
el('incomeUp').onclick = () => updateField('income', Math.min(120000, state.income + 1000));
el('income').oninput = () => {
  const v = Number(el('income').value);
  if (Number.isFinite(v) && v >= 0) updateField('income', v);
};
el('income').onblur = () => { el('income').value = String(state.income); };
el('incomeRange').oninput = () => updateField('income', Number(el('incomeRange').value));

el('rentDown').onclick = () => updateField('rent', Math.max(0, state.rent - 25));
el('rentUp').onclick = () => updateField('rent', Math.min(2500, state.rent + 25));
el('rent').oninput = () => {
  const v = Number(el('rent').value);
  if (Number.isFinite(v) && v >= 0) updateField('rent', v);
};
el('rent').onblur = () => { el('rent').value = String(state.rent); };
el('rentRange').oninput = () => updateField('rent', Number(el('rentRange').value));

el('assetsDown').onclick = () => updateField('assets', Math.max(0, state.assets - 5000));
el('assetsUp').onclick = () => updateField('assets', Math.min(500000, state.assets + 5000));
el('assets').oninput = () => {
  const v = Number(el('assets').value);
  if (Number.isFinite(v) && v >= 0) updateField('assets', v);
};
el('assets').onblur = () => { el('assets').value = String(state.assets); };

// Direct pointer scrubbing on SVG chart
el('toeslagenSvg').addEventListener('pointerdown', e => {
  const svg = el('toeslagenSvg');
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((e.clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 50) / (640 - 50 - 20)));
  const inc = Math.round((CHART_MIN + ratio * (CHART_MAX - CHART_MIN)) / 500) * 500;
  updateField('income', inc);
});

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateToeslagen(state);
  const hhLabel = state.household === 'single' ? t.hhSingle : state.household === 'partner' ? t.hhPartner : t.hhFamily;
  const loc = code === 'nl' ? 'nl-NL' : 'en-US';
  const text = t.summaryTemplate
    .replace('{year}', String(state.year))
    .replace('{hh}', hhLabel)
    .replace('{income}', state.income.toLocaleString(loc))
    .replace('{rent}', state.rent.toLocaleString(loc))
    .replace('{assets}', state.assets.toLocaleString(loc))
    .replace('{zorg}', String(res.zorg.monthly))
    .replace('{huur}', String(res.huur.monthly))
    .replace('{total}', String(res.totalMonthly))
    .replace('{annual}', res.totalAnnual.toLocaleString(loc));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

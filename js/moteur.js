/* =====================================================================
   MATHS PREMIÈRE — MOTEUR COMMUN
   Sessions, saisie, vérification, bilan, historique, chrono, Type Bac,
   cours et navigation. Le contenu vient des modules de chapitre
   (js/chapitres/*.js), qui s'enregistrent avec App.registerChapter().

   Un module de chapitre fournit :
     id            identifiant (doit exister dans CATALOGUE ci-dessous)
     notions       { cle: { label, art, tip } }   notions suivies
     levels        { 1|2|3: { desc } }             textes des niveaux
     buildExercise(cfg)  cfg = { level } ou { notion }
                   → { tag, statement, parts: [étapes], correction }
     bac           sujets Type Bac
     cours         chapitres du cours
     notionCours   { notion: id du chapitre de cours }
     videoQuery    { notion: recherche YouTube }
     monkaPage     page du chapitre sur maths-et-tiques.fr
   ===================================================================== */

/* Les 9 chapitres du programme, dans l'ordre du menu */
const CATALOGUE = [
  { id: 'probas-cond', num: 1, title: 'Probabilités conditionnelles', short: 'Arbres, P_A(B), probabilités totales', color: '#0b7285',
    icon: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 11l10-5M7 13l10 5"/>' },
  { id: 'second-degre', num: 2, title: 'Second degré', short: 'Δ, racines, forme canonique, signe', color: '#5b4fe9',
    icon: '<path d="M3 4c2 10 5 15 9 15s7-5 9-15"/><line x1="3" y1="19" x2="21" y2="19"/>' },
  { id: 'suites', num: 3, title: 'Suites numériques', short: 'Arithmétiques, géométriques, variations', color: '#e8590c',
    icon: '<circle cx="4" cy="18" r="1.5"/><circle cx="9" cy="14" r="1.5"/><circle cx="14" cy="10" r="1.5"/><circle cx="19" cy="5" r="1.5"/>' },
  { id: 'derivation', num: 4, title: 'Dérivation', short: 'Nombre dérivé, tangente, variations', color: '#c2255c',
    icon: '<path d="M3 18c4 0 6-12 18-12"/><line x1="4" y1="20" x2="20" y2="8"/><circle cx="12" cy="14" r="1.5"/>' },
  { id: 'variables-aleatoires', num: 5, title: 'Variables aléatoires', short: 'Loi, espérance, variance, jeux', color: '#2b8a3e',
    icon: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/>' },
  { id: 'exponentielle', num: 6, title: 'Fonction exponentielle', short: 'Propriétés, dérivée, équations', color: '#b35c00',
    icon: '<path d="M3 19c6 0 10-1 13-5s4-9 5-11"/><line x1="3" y1="21" x2="21" y2="21"/>' },
  { id: 'trigonometrie', num: 7, title: 'Fonctions trigonométriques', short: 'Cercle, radians, cos et sin', color: '#1c7ed6',
    icon: '<circle cx="12" cy="12" r="8"/><line x1="12" y1="12" x2="18" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/>' },
  { id: 'produit-scalaire', num: 8, title: 'Produit scalaire', short: 'Calcul vectoriel, Al-Kashi', color: '#862e9c',
    icon: '<line x1="4" y1="19" x2="19" y2="19"/><line x1="4" y1="19" x2="14" y2="6"/><path d="M15 16l4 3-4 3M11 6l3 0 0 3"/>' },
  { id: 'geometrie-reperee', num: 9, title: 'Géométrie repérée', short: 'Droites, cercles, distances', color: '#5c940d',
    icon: '<line x1="3" y1="20" x2="21" y2="20"/><line x1="4" y1="3" x2="4" y2="21"/><circle cx="14" cy="11" r="5"/><line x1="6" y1="18" x2="20" y2="5"/>' },
];
const App = {
  chapters: {},
  registerChapter(mod) {
    const meta = CATALOGUE.find(c => c.id === mod.id);
    if (!meta) { console.error('Chapitre inconnu :', mod.id); return; }
    this.chapters[mod.id] = Object.assign({}, meta, mod);
  },
};
let CH = null;   // chapitre ouvert

/* =====================================================================
   1. FRACTIONS EXACTES
   ===================================================================== */
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
class F {
  constructor(n, d = 1) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
    if (this.n === 0) this.n = 0;
  }
  static of(x) { return x instanceof F ? x : new F(x); }
  add(o) { o = F.of(o); return new F(this.n * o.d + o.n * this.d, this.d * o.d); }
  mul(o) { o = F.of(o); return new F(this.n * o.n, this.d * o.d); }
  div(o) { o = F.of(o); return new F(this.n * o.d, this.d * o.n); }
  neg() { return new F(-this.n, this.d); }
  cmp(o) { o = F.of(o); return Math.sign(this.n * o.d - o.n * this.d); }
  eq(o) { return this.cmp(o) === 0; }
  val() { return this.n / this.d; }
}
function parseDec(t) {
  const mm = t.match(/^([+-]?)(\d*)(?:\.(\d*))?$/);
  if (!mm || (mm[2] + (mm[3] || '')) === '') return null;
  const frac = mm[3] || '';
  const n = parseInt((mm[2] || '0') + frac, 10);
  return new F(mm[1] === '-' ? -n : n, Math.pow(10, frac.length));
}
function parseNum(s) {
  if (s == null) return null;
  s = String(s).trim().replace(/[−–]/g, '-').replace(/,/g, '.').replace(/[\s()]/g, '');
  if (!s) return null;
  const parts = s.split('/');
  if (parts.length === 1) return parseDec(parts[0]);
  if (parts.length !== 2) return null;
  const p = parseDec(parts[0]), q = parseDec(parts[1]);
  if (!p || !q || q.n === 0) return null;
  return p.div(q);
}
function parseBound(s) {
  const t = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s/g, '').toLowerCase();
  const mm = t.match(/^([+-]?)(∞|inf|infini)$/);
  if (mm) return { inf: mm[1] === '-' ? -1 : 1 };
  const v = parseNum(t);
  return v ? { v } : null;
}

/* =====================================================================
   2. AFFICHAGE MATHÉMATIQUE
   ===================================================================== */
const M = '−';
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = randInt(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const I = n => (n < 0 ? M + (-n) : String(n));
const fr = (num, den) => `<span class="fr"><span>${num}</span><span>${den}</span></span>`;
function fmt(x) { x = F.of(x); return x.d === 1 ? I(x.n) : (x.n < 0 ? M : '') + fr(Math.abs(x.n), x.d); }
function par(x) { x = F.of(x); return x.n < 0 ? `(${fmt(x)})` : fmt(x); }
const m = s => `<span class="math">${s}</span>`;
/* vecteur avec sa flèche (chapitres de géométrie) */
const vec = s => `<span class="vec">${s}</span>`;

function polyTerms(terms) {
  let s = '';
  for (const [k, mono] of terms) {
    if (k === 0) continue;
    const abs = Math.abs(k);
    const body = (abs === 1 && mono) ? mono : abs + mono;
    s += s === '' ? (k < 0 ? M : '') + body : ` ${k < 0 ? M : '+'} ${body}`;
  }
  return s || '0';
}
const poly = (a, b, c) => polyTerms([[a, 'x²'], [b, 'x'], [c, '']]);
function sum(terms) {
  return terms.map((t, i) => {
    t = F.of(t);
    if (i === 0) return fmt(t);
    return (t.n < 0 ? ` ${M} ` : ' + ') + fmt(t.n < 0 ? t.neg() : t);
  }).join('');
}
const lin = r => r.n === 0 ? 'x' : `(x ${r.n > 0 ? M : '+'} ${fmt(r.n > 0 ? r : r.neg())})`;
const coefA = a => a === 1 ? '' : a === -1 ? M : I(a);
function factored(a, roots, square) {
  if (square) { const r = roots[0]; return coefA(a) + (r.n === 0 ? 'x²' : lin(r) + '²'); }
  const zero = roots.some(r => r.n === 0);
  return coefA(a) + (zero ? 'x' : '') + roots.filter(r => r.n !== 0).map(lin).join('');
}
function rawThenSimple(num, den) {
  const f = new F(num, den);
  const raw = fr(I(num), I(den));
  return (f.n === num && f.d === den) ? raw : `${raw} = ${fmt(f)}`;
}
function intervalStr(iv) {
  const L = iv.lo === null ? ']' + M + '∞' : (iv.lc ? '[' : ']') + fmt(iv.lo);
  const H = iv.hi === null ? '+∞[' : fmt(iv.hi) + (iv.hc ? ']' : '[');
  return `${L} ; ${H}`;
}

/* =====================================================================
   4. ÉTAPES DE CORRECTION
   ===================================================================== */
const step = (title, body) => `<div class="step"><h3>${title}</h3>${body}</div>`;
const line = s => `<div class="line">${s}</div>`;
const signA = a => (a > 0 ? '+' : M);

/* Tableau à deux lignes : xs = valeurs de la variable, row = signes / flèches / valeurs alignés */
function signTableRaw(xs, row, label = 'f(x)', v = 'x') {
  const cls = s => s === '+' ? 'p' : s === M ? 'm' : s === '0' ? 'z' : '';
  return `<div class="tw"><table class="signs">
    <tr><th>${v}</th>${xs.map(s => `<td>${s}</td>`).join('')}</tr>
    <tr><th>${label}</th>${row.map(s => `<td class="${cls(s)}">${s === '0' ? '<span>0</span>' : s}</td>`).join('')}</tr>
  </table></div>`;
}
/* Tableau de variations : bornes, extremum au milieu */
function varTable(lo, al, hi, ext, up, label = 'f') {
  const a1 = up ? '↘' : '↗', a2 = up ? '↗' : '↘';
  return signTableRaw([lo, '', al, '', hi], ['', a1, ext, a2, ''], label);
}
const finalBox = s => `<div class="final">${s}</div>`;

const LEVEL_NAMES = { 1: 'Facile', 2: 'Moyen', 3: 'Complet' };

/* =====================================================================
   6. COMPOSANTS DE SAISIE
   ===================================================================== */
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function mark(node, ok) { node.classList.remove('good', 'bad'); node.classList.add(ok ? 'good' : 'bad'); }
function field(ph = '?', cls = '') {
  const i = el(`<input class="field ${cls}" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="${ph}">`);
  return { el: i, input: i, get: () => parseNum(i.value), filled: () => i.value.trim() !== '' };
}
function labeled(label, f) { const w = el(`<label class="lf"><span class="math">${label}</span></label>`); w.append(f.el); return w; }
function choice(opts, cls = '') {
  const g = el(`<div class="pills ${cls}">${opts.map(o => `<button type="button" class="pill" data-v="${o.v}">${o.label}</button>`).join('')}</div>`);
  const api = { el: g, value: null, onChange: null };
  g.addEventListener('click', e => {
    const b = e.target.closest('.pill'); if (!b || b.disabled) return;
    g.querySelectorAll('.pill').forEach(x => x.classList.toggle('sel', x === b));
    api.value = b.dataset.v; if (api.onChange) api.onChange(api.value);
  });
  api.grade = correct => {
    correct = String(correct);
    g.querySelectorAll('.pill').forEach(b => {
      if (b.dataset.v === correct) b.classList.add('should');
      if (b.classList.contains('sel')) mark(b, b.dataset.v === correct);
    });
    return api.value === correct;
  };
  return api;
}
function body(...nodes) {
  const w = el('<div class="stepbody"></div>');
  nodes.forEach(n => { if (n) w.append(typeof n === 'string' ? el(n) : n); });
  return w;
}
const prompt = t => `<p class="prompt">${t}</p>`;
function matchMulti(vals, expected) {
  const used = [];
  return vals.map(v => {
    if (!v) return false;
    const j = expected.findIndex((e, k) => !used[k] && e.eq(v));
    if (j < 0) return false;
    used[j] = true; return true;
  });
}
const rootsText = R => R.roots.length === 2 ? `x₁ = ${fmt(R.roots[0])} et x₂ = ${fmt(R.roots[1])}`
                     : R.roots.length === 1 ? `x₀ = ${fmt(R.roots[0])}` : 'Aucune racine réelle';

function ivalEditor() {
  const e = el(`<div class="ival">
    <button type="button" class="br empty" aria-label="crochet gauche">?</button>
    <input class="field md" type="text" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="borne gauche" data-bound="lo">
    <span class="semi">;</span>
    <input class="field md" type="text" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="borne droite" data-bound="hi">
    <button type="button" class="br empty" aria-label="crochet droit">?</button>
  </div>`);
  const [lb, rb] = e.querySelectorAll('.br'), [lo, hi] = e.querySelectorAll('input');
  [lb, rb].forEach(b => b.addEventListener('click', () => {
    b.textContent = b.textContent === '[' ? ']' : '['; b.classList.remove('empty');
  }));
  return { el: e, read() {
    const L = parseBound(lo.value), H = parseBound(hi.value);
    const lv = lb.textContent, rv = rb.textContent;
    if (lv === '?' || rv === '?' || !L || !H) return null;
    if (L.inf === 1 || H.inf === -1) return null;
    return { lo: L.inf ? null : L.v, hi: H.inf ? null : H.v, lc: lv === '[', hc: rv === ']' };
  } };
}
function sameSet(A, B) {
  if (A.length !== B.length) return false;
  const key = iv => (iv.lo === null ? -Infinity : iv.lo.val());
  const a = [...A].sort((u, v) => key(u) - key(v)), b = [...B].sort((u, v) => key(u) - key(v));
  const bEq = (x, y) => (x === null && y === null) || (x !== null && y !== null && x.eq(y));
  return a.every((u, k) => bEq(u.lo, b[k].lo) && bEq(u.hi, b[k].hi) && u.lc === b[k].lc && u.hc === b[k].hc);
}
/* =====================================================================
   9. STOCKAGE
   ===================================================================== */
const store = {
  get(k, def) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
/* Clés : « mp:<chapitre>:<donnée> » pour ce qui dépend du chapitre,
   « mp:<donnée> » pour ce qui est commun (épreuve en cours, réglages IA, reprise). */
const K = (name, chap = CH && CH.id) => `mp:${chap}:${name}`;
let freeScores = null;   // chargé à l'entrée dans un chapitre
const getHistory = () => store.get(K('historique'), []);
const setHistory = h => store.set(K('historique'), h);
const notionKeys = () => Object.keys(CH.notions);

/* Reprise des données de l'ancienne version (second-degre.html) : copiées,
   jamais effacées, et seulement si la nouvelle clé n'existe pas encore. */
function migrateLegacy() {
  if (store.get('mp:migration-v1', false)) return;
  const copy = (from, to, fix = v => v) => {
    try {
      const raw = localStorage.getItem(from);
      if (raw != null && localStorage.getItem(to) == null) { const v = JSON.parse(raw); if (v != null) store.set(to, fix(v)); }
    } catch (e) {}
  };
  copy('historique2nd', 'mp:second-degre:historique');
  copy('scores2nd', 'mp:second-degre:scores');
  copy('coursVus', 'mp:second-degre:coursVus');
  copy('iaConfig', 'mp:iaConfig');
  copy('bacExam', 'mp:bacExam', v => Object.assign({ chap: 'second-degre' }, v));
  store.set('mp:migration-v1', true);
}

/* =====================================================================
   10. NAVIGATION
   ===================================================================== */
const $ = id => document.getElementById(id);
const app = { session: null, freeLevel: 1, ex: null, stepIdx: 0, phase: 'answer', lastInput: null };
const SESSION_LEN = 5;

function show(id) {
  closeSheet();
  document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
  document.querySelectorAll('.bottombar').forEach(b => { b.hidden = b.dataset.screen !== id; });
  document.body.classList.toggle('wide', id === 'bacCorr');
  // « Retour aux chapitres » : visible partout, sauf à l'accueil et pendant un exercice ou une épreuve
  // (on en sort alors par la croix, avec confirmation)
  $('chapBar').hidden = id === 'home' || id === 'quiz' || id === 'bacExam' || !CH;
  window.scrollTo(0, 0);
}
function sessionLabel(cfg) {
  return cfg.notion ? `Ciblée · ${CH.notions[cfg.notion].label}` : `Session · ${LEVEL_NAMES[cfg.level]}`;
}

/* ---------- Panneau du bas (retour, menus, confirmations) ---------- */
function openSheet({ tone = '', html, buttons = [], modal = false }) {
  const sh = $('sheet');
  sh.className = 'sheet ' + tone;
  $('sheetIn').innerHTML = html;
  buttons.forEach(b => {
    const btn = el(`<button type="button" class="btn ${b.cls || 'btn-primary'}">${b.label}</button>`);
    btn.addEventListener('click', b.onClick);
    $('sheetIn').append(btn);
  });
  $('backdrop').hidden = !modal;
  document.body.classList.add('sheet-open');
  const token = app.sheetToken = (app.sheetToken || 0) + 1;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (app.sheetToken === token) sh.classList.add('open'); }));
  app.sheetModal = modal;
}
function closeSheet() {
  app.sheetToken = (app.sheetToken || 0) + 1;
  app.sheetModal = false;
  $('sheet').classList.remove('open');
  $('backdrop').hidden = true;
  document.body.classList.remove('sheet-open');
  $('bottombar').classList.remove('covered');
}
$('backdrop').addEventListener('click', () => { if (app.sheetModal) closeSheet(); });

/* ---------- Sessions ---------- */
function startSession(cfg) { remember('session', cfg); app.session = { cfg, i: 0, results: [] }; show('quiz'); loadExercise(); }
function startFree() { remember('free'); app.session = null; show('quiz'); loadExercise(); }

/* Une équation trop large pour l'écran réduit sa police (jusqu'à 16 px) plutôt que de défiler */
function fitEquations(root) {
  root.querySelectorAll('.eq').forEach(eq => {
    eq.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(eq).fontSize);
    while (eq.scrollWidth > eq.clientWidth + 1 && fs > 16) { fs -= 1; eq.style.fontSize = fs + 'px'; }
  });
}

function visibleParts() { return app.ex.parts.filter(p => !(p.skip && p.skip())); }

function loadExercise() {
  const s = app.session;
  app.ex = CH.buildExercise(s ? s.cfg : { level: app.freeLevel });
  app.stepIdx = 0;
  closeSheet();
  $('moreBtn').hidden = !!s;
  $('enonce').innerHTML = `<span class="tag">${app.ex.tag}</span>${app.ex.statement}`;
  fitEquations($('enonce'));
  renderMeta();
  renderStep();
}
function renderMeta() {
  const s = app.session;
  if (s) $('qmeta').textContent = `${Math.min(s.i + 1, SESSION_LEN)}/${SESSION_LEN}`;
  else { const sc = freeScores[app.freeLevel]; $('qmeta').textContent = `✓ ${sc.ok}/${sc.n}`; }
}
function updateProgress(doneSteps) {
  const s = app.session, total = visibleParts().length || 1;
  const frac = Math.min(doneSteps / total, 1);
  $('pfill').style.width = `${100 * (s ? (s.i + frac) / SESSION_LEN : frac)}%`;
}

function renderStep() {
  const ex = app.ex;
  // sauter les étapes inutiles
  while (app.stepIdx < ex.parts.length && ex.parts[app.stepIdx].skip && ex.parts[app.stepIdx].skip()) app.stepIdx++;
  if (app.stepIdx >= ex.parts.length) { renderSummary(); return; }
  const p = ex.parts[app.stepIdx];
  const vis = visibleParts();
  const k = vis.indexOf(p) + 1;
  $('stepInfo').innerHTML = `<b>${p.title}${coursBtn(p.notion)}</b><span>Étape ${k} sur ${vis.length}</span>`;
  if (p.onShow) p.onShow();
  const card = $('stepcard');
  card.innerHTML = '';
  card.append(p.el);
  if (p.keys) {
    const kb = el(`<div class="keys">${p.keys.map(k2 => `<button type="button" class="key" data-key="${k2}">${k2}</button>`).join('')}</div>`);
    card.append(kb);
  }
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  app.phase = 'answer';
  updateProgress(vis.indexOf(p));
  setMain('Vérifier', 'btn-primary');
  refreshReady();
}
function setMain(label, cls) {
  const b = $('mainBtn'); b.textContent = label; b.className = 'btn ' + cls; b.disabled = false;
}
function refreshReady() {
  if (app.phase !== 'answer') return;
  const p = app.ex.parts[app.stepIdx];
  $('mainBtn').disabled = !(p && p.ready());
}

function verifyStep() {
  const p = app.ex.parts[app.stepIdx];
  if (!p.ready()) return;
  const ok = p.check();
  app.ex.results[app.stepIdx] = ok;
  $('stepcard').querySelectorAll('input, button').forEach(x => { x.disabled = true; });
  $('stepcard').querySelectorAll('.keys').forEach(x => x.remove());
  if (!ok) $('stepcard').querySelectorAll('.bad').forEach(x => { x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); });
  app.phase = 'feedback';
  const vis = visibleParts();
  updateProgress(vis.indexOf(p) + 1);
  const last = !vis.slice(vis.indexOf(p) + 1).length;
  openSheet({
    tone: ok ? 'good' : 'bad',
    html: ok
      ? `<div class="sheet-title"><span class="dot">✓</span>Bien joué !</div>`
      : `<div class="sheet-title"><span class="dot">✕</span>Pas tout à fait</div>
         <div class="sheet-body"><div class="lbl">Bonne réponse</div><div class="ans">${p.answer()}</div></div>`,
    buttons: [{ label: last ? 'Voir le résultat' : 'Continuer', cls: ok ? 'btn-good' : 'btn-bad', onClick: continueStep }],
  });
}
function continueStep() {
  closeSheet();
  app.stepIdx++;
  renderStep();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderSummary() {
  const ex = app.ex, s = app.session;
  const done = ex.parts.map((p, k) => ({ p, ok: ex.results[k] })).filter(x => x.ok !== null);
  const nOk = done.filter(x => x.ok).length, allOk = nOk === done.length;
  const notions = {};
  done.forEach(({ p, ok }) => { notions[p.notion] = (notions[p.notion] ?? true) && ok; });

  if (s) s.results.push({ ok: allOk, notions });
  else { const sc = freeScores[app.freeLevel]; sc.n++; if (allOk) sc.ok++; store.set(K('scores'), freeScores); }
  renderMeta();
  app.phase = 'summary';
  $('pfill').style.width = `${100 * (s ? (s.i + 1) / SESSION_LEN : 1)}%`;

  $('stepInfo').innerHTML = `<b>Résultat</b><span>${nOk}/${done.length} étape${done.length > 1 ? 's' : ''}</span>`;
  const card = $('stepcard');
  card.innerHTML = `
    <div class="result-head">
      <div class="result-icon ${allOk ? 'good' : 'bad'}">${allOk ? '✓' : '✕'}</div>
      <h2>${allOk ? 'Exercice réussi !' : nOk ? 'Presque !' : 'On revoit ça ensemble'}</h2>
      <p>${allOk ? 'Toutes les étapes sont justes.' : `${nOk} étape${nOk > 1 ? 's' : ''} juste${nOk > 1 ? 's' : ''} sur ${done.length}.`}</p>
    </div>
    <ul class="steplist">${done.map(({ p, ok }) => `<li><span>${p.title}${ok ? '' : coursBtn(p.notion)}</span><span class="${ok ? 'ok' : 'ko'}">${ok ? '✓' : '✕'}</span></li>`).join('')}</ul>
    <details class="corr"${allOk ? '' : ''}><summary>Voir la correction</summary><div class="corr-body">${ex.correction}</div></details>`;
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  setMain(s ? (s.i + 1 >= SESSION_LEN ? 'Voir le bilan' : 'Question suivante') : 'Question suivante', 'btn-primary');
}

function onMain() {
  if (app.phase === 'answer') verifyStep();
  else if (app.phase === 'feedback') continueStep();
  else if (app.phase === 'summary') {
    const s = app.session;
    if (!s) { loadExercise(); return; }
    s.i++;
    if (s.i >= SESSION_LEN) showBilan(); else { loadExercise(); window.scrollTo(0, 0); }
  }
}

/* ---------- Bilan ---------- */
function notionStats(results) {
  const st = {};
  results.forEach(r => Object.entries(r.notions).forEach(([k, ok]) => {
    st[k] = st[k] || { ok: 0, n: 0 };
    st[k].n++; if (ok) st[k].ok++;
  }));
  return st;
}
const pct = s => Math.round((100 * s.ok) / s.n);
function notionBars(st) {
  return notionKeys().filter(k => st[k]).map(k => {
    const p = pct(st[k]);
    return `<div class="nrow"><div class="nrow-top"><span>${CH.notions[k].label}</span>
      <span class="${p < 60 ? 'weak' : ''}">${st[k].ok}/${st[k].n} · ${p} %</span></div>
      <div class="bar"><div class="${p < 60 ? 'low' : ''}" style="width:${Math.max(p, 2)}%"></div></div></div>`;
  }).join('');
}
function adviceTitle(k, s) {
  const missed = s.n - s.ok, art = CH.notions[k].art;
  return s.n === 1 ? `Tu as raté ${art}` : `Tu as raté ${missed} fois sur ${s.n} ${art}`;
}
function ring(score, total, caption = 'exercices justes', text = `${score}/${total}`) {
  const C = 2 * Math.PI * 52, p = score / total;
  return `<div class="ring-wrap"><svg viewBox="0 0 120 120"><circle class="ring-bg" cx="60" cy="60" r="52"/>
    <circle class="ring-fg ${p === 1 ? 'full' : ''}" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - p)}"/></svg>
    <div class="ring-txt"><div><b>${text}</b><small>${caption}</small></div></div></div>`;
}
function animateRing(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const fg = root.querySelector('.ring-fg'); if (fg) fg.style.strokeDashoffset = fg.dataset.off;
  }));
}

function showBilan() {
  const s = app.session;
  const st = notionStats(s.results);
  const score = s.results.filter(r => r.ok).length;
  const hist = getHistory();
  hist.push({ date: new Date().toISOString(), level: s.cfg.level || null, notion: s.cfg.notion || null, score, total: SESSION_LEN, notions: st });
  setHistory(hist);

  const weak = notionKeys().filter(k => st[k] && pct(st[k]) < 60);
  const perfect = score === SESSION_LEN;
  const b = $('bilan');
  b.innerHTML = `
    <div class="nav-head"><button class="icon-btn" data-go="menu" type="button" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button><h2>Ton bilan</h2></div>
    <div class="card score-card">
      ${ring(score, SESSION_LEN)}
      <p class="caption">${sessionLabel(s.cfg)}</p>
      ${perfect ? '<div class="congrats">🎉 Parfait ! Tu maîtrises ces exercices.</div>' : ''}
    </div>
    <div class="section-title">Par notion</div>
    <div class="card">${notionBars(st)}</div>
    ${weak.length ? `<div class="section-title">À revoir</div>` + weak.map(k => `
      <div class="card advice">
        <h3>${adviceTitle(k, st[k])}</h3>
        <p>${CH.notions[k].tip}</p>
        <button class="cours-link" data-cours="${CH.notionCours[k]}" type="button">📖 Révise : ${chapById(CH.notionCours[k]).title} →</button>
        <button class="btn btn-soft" data-revise="${k}" type="button">Réviser cette notion</button>
      </div>`).join('')
      : (!perfect ? `<div class="section-title">À revoir</div><div class="card"><p>Aucune notion sous 60 %. Encore un petit effort pour le sans-faute !</p></div>` : '')}
    <div class="btn-row">
      <button class="btn btn-primary" id="againBtn" type="button">Refaire une session</button>
      <button class="btn btn-ghost" data-go="menu" type="button">Retour au menu</button>
    </div>`;
  $('againBtn').addEventListener('click', () => startSession(s.cfg));
  app.session = null;
  show('bilan');
  animateRing(b);
}

/* ---------- Historique ---------- */
function renderHistory() {
  const hist = getHistory();
  const h = $('history');
  let html = `<div class="nav-head"><button class="icon-btn" data-go="menu" type="button" aria-label="Retour"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 6 9 12 15 18"/></svg></button><h2>Historique</h2></div>`;
  if (!hist.length) {
    h.innerHTML = html + `<div class="card empty">Aucune session terminée pour l'instant.<br>Lance une nouvelle session pour commencer.</div>`;
    return;
  }
  const all = {};
  hist.forEach(e => Object.entries(e.notions).forEach(([k, s]) => {
    all[k] = all[k] || { ok: 0, n: 0 }; all[k].ok += s.ok; all[k].n += s.n;
  }));
  const weak = notionKeys().filter(k => all[k] && pct(all[k]) < 60);
  const sess = hist.filter(e => e.kind !== 'bac'), bacs = hist.filter(e => e.kind === 'bac');
  const totalEx = sess.reduce((t, e) => t + e.total, 0), totalOk = sess.reduce((t, e) => t + e.score, 0);
  const bacAvg = bacs.length ? bacs.reduce((t, e) => t + e.note, 0) / bacs.length : 0;
  html += `<p class="muted" style="padding:0 4px">${sess.length} session${sess.length > 1 ? 's' : ''} · ${totalOk}/${totalEx} exercices justes` +
    (bacs.length ? `<br>${bacs.length} épreuve${bacs.length > 1 ? 's' : ''} Type Bac · moyenne ${fmtNote(bacAvg)}/20` : '') + `</p>
    <div class="section-title">Réussite par notion</div>
    <div class="card">${notionBars(all)}
      <p class="small" style="margin-top:16px">${weak.length ? `Points faibles : <b style="color:var(--bad)">${weak.map(k => CH.notions[k].label).join(', ')}</b>` : 'Aucun point faible sous 60 %. 👍'}</p></div>
    <div class="section-title">Sessions</div>
    <div class="card" style="padding-top:8px;padding-bottom:8px">` +
    [...hist].reverse().map(e => {
      const d = new Date(e.date);
      const date = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      if (e.kind === 'bac') {
        return `<div class="hrow"><span class="hdot ${e.note < 10 ? 'low' : ''}"></span>
          <div class="tx"><b>Type Bac · ${e.title}</b><small>${date} · ${fmtDur(e.elapsed * 60)} sur ${fmtDur(e.duration * 60)}${e.ia ? ' · corrigé avec l\'IA' : ''}` +
          (e.missed && e.missed.length ? `<br>À revoir : ${e.missed.join(', ')}` : '') + `</small></div>
          <span class="sc-txt">${fmtNote(e.note)}/20</span></div>`;
      }
      const label = sessionLabel(e.notion ? { notion: e.notion } : { level: e.level });
      return `<div class="hrow"><span class="hdot ${e.score / e.total < 0.6 ? 'low' : ''}"></span>
        <div class="tx"><b>${label}</b><small>${date}</small></div><span class="sc-txt">${e.score}/${e.total}</span></div>`;
    }).join('') + `</div>
    <div class="btn-row"><button class="btn btn-ghost danger-link" id="clearBtn" type="button">Effacer l'historique</button></div>`;
  h.innerHTML = html;
  $('clearBtn').addEventListener('click', () => openSheet({
    modal: true,
    html: `<div class="sheet-title" style="color:var(--text)">Effacer l'historique ?</div>
           <div class="sheet-body muted">Toutes tes sessions seront supprimées. Tu ne pourras pas revenir en arrière.</div>`,
    buttons: [
      { label: 'Oui, tout effacer', cls: 'btn-bad', onClick: () => { setHistory([]); closeSheet(); renderHistory(); } },
      { label: 'Annuler', cls: 'btn-ghost', onClick: closeSheet },
    ],
  }));
}

/* ---------- Mode libre : menu discret ---------- */
function openFreeMenu() {
  const sc = freeScores[app.freeLevel];
  openSheet({
    modal: true,
    html: `<div class="sheet-title" style="color:var(--text)">Entraînement libre</div>
      <div class="sheet-body muted">Score : ${sc.ok}/${sc.n} exercices justes${sc.n ? ` (${Math.round(100 * sc.ok / sc.n)} %)` : ''}</div>
      <div class="seg-label">Niveau</div>
      <div class="pills" id="lvlPills">${[1, 2, 3].map(l => `<button type="button" class="pill ${l === app.freeLevel ? 'sel' : ''}" data-l="${l}">${LEVEL_NAMES[l]}</button>`).join('')}</div>`,
    buttons: [
      { label: 'Nouvelle question', cls: 'btn-primary', onClick: () => { closeSheet(); loadExercise(); } },
      { label: 'Remettre le score à zéro', cls: 'btn-ghost', onClick: () => { freeScores[app.freeLevel] = { ok: 0, n: 0 }; store.set(K('scores'), freeScores); renderMeta(); closeSheet(); } },
    ],
  });
  $('lvlPills').addEventListener('click', e => {
    const b = e.target.closest('.pill'); if (!b) return;
    app.freeLevel = +b.dataset.l; closeSheet(); loadExercise();
  });
}

/* =====================================================================
   11. ÉCOUTEURS
   ===================================================================== */
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.go) {
    const g = t.dataset.go;
    if (g === 'home') renderHome();
    else if (g === 'menu') { remember('menu'); renderChapterMenu(); show('menu'); }
    else if (g === 'free') startFree();
    else if (g === 'history') { renderHistory(); show('history'); }
    else if (g === 'bacList') { renderBacList(); show('bacList'); }
    else if (g === 'coursList') { renderCoursList(); show('coursList'); }
    else show(g);
  } else if (t.dataset.startLevel) startSession({ level: +t.dataset.startLevel });
  else if (t.dataset.startNotion) startSession({ notion: t.dataset.startNotion });
  else if (t.dataset.revise) startSession({ notion: t.dataset.revise });
});

// le bouton « Vérifier » s'active dès qu'une réponse est donnée
$('stepcard').addEventListener('input', refreshReady);
$('stepcard').addEventListener('click', () => setTimeout(refreshReady));
$('mainBtn').addEventListener('click', onMain);
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !$('quiz').hidden && $('coursModal').hidden) {
    const sheetBtn = $('sheet').classList.contains('open') && !app.sheetModal && $('sheetIn').querySelector('.btn');
    if (sheetBtn) { e.preventDefault(); sheetBtn.click(); }
    else if (!$('mainBtn').disabled && !app.sheetModal) { e.preventDefault(); onMain(); }
  }
});

// petit clavier d'appoint (−, /, ±∞) : le clavier numérique du téléphone n'a pas toujours ces touches
document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('field')) app.lastInput = e.target; });
document.addEventListener('pointerdown', e => { if (e.target.closest('.key')) e.preventDefault(); });
$('stepcard').addEventListener('click', e => {
  const k = e.target.closest('.key'); if (!k) return;
  const inp = app.lastInput && document.body.contains(app.lastInput) ? app.lastInput : $('stepcard').querySelector('.field:not(:disabled)');
  if (!inp || inp.disabled) return;
  const key = k.dataset.key;
  if (key.includes('∞')) inp.value = key;
  else {
    const st = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, st) + key + inp.value.slice(en);
    try { inp.setSelectionRange(st + key.length, st + key.length); } catch (err) {}
  }
  inp.focus();
  refreshReady();
});

$('quitBtn').addEventListener('click', () => {
  const s = app.session;
  if (s && (s.i > 0 || app.stepIdx > 0 || app.phase !== 'answer')) {
    openSheet({
      modal: true,
      html: `<div class="sheet-title" style="color:var(--text)">Quitter la session ?</div>
             <div class="sheet-body muted">Ta progression sur cette session sera perdue.</div>`,
      buttons: [
        { label: 'Continuer la session', cls: 'btn-primary', onClick: closeSheet },
        { label: 'Quitter', cls: 'btn-ghost danger-link', onClick: () => { app.session = null; show('menu'); } },
      ],
    });
    return;
  }
  app.session = null; show('menu');
});
$('moreBtn').addEventListener('click', openFreeMenu);

/* =====================================================================
   12. TYPE BAC — SUJETS
   Chaque question : num, pts, topic (affiché), notion (clé de NOTIONS ou null),
   q (énoncé), corr (correction détaillée), method (étapes), rappel (si notion null)
   ===================================================================== */
const P = s => `<p>${s}</p>`;
const EQ = s => `<span class="eqblock">${s}</span>`;
const R2 = String.fromCharCode(8730);   // √

const videoUrl = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent('maths et tiques Yvan Monka ' + q);

/* =====================================================================
   13. TYPE BAC — AFFICHAGE
   ===================================================================== */
function fmtDur(sec) {
  const mins = Math.round(sec / 60), h = Math.floor(mins / 60), mn = mins % 60;
  if (!h) return `${mn} min`;
  return mn ? `${h} h ${String(mn).padStart(2, '0')}` : `${h} h`;
}
const fmtNote = x => String(Math.round(x * 4) / 4).replace('.', ',');
const bacById = id => CH.bac.find(s => s.id === id);

function renderSujet(s) {
  return `<div class="sujet-head"><h2>${s.title}</h2><span class="sujet-meta">Durée conseillée : ${fmtDur(s.duration * 60)} · Barème sur 20</span></div>
    <div class="sujet-intro">${s.intro}</div>
    ${s.questions.map(q => `<div class="bq"><span class="bq-num">${q.num}</span><div>${q.q}</div><span class="bq-pts">${String(q.pts).replace('.', ',')} pt${q.pts > 1 ? 's' : ''}</span></div>`).join('')}
    <p class="sujet-foot">Total : ${s.questions.reduce((t, q) => t + q.pts, 0)} points</p>`;
}

function renderBacList() {
  $('bacList').innerHTML = `
    <div class="nav-head"><button class="icon-btn" data-go="menu" type="button" aria-label="Retour"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 6 9 12 15 18"/></svg></button><h2>Type Bac</h2></div>
    <p class="muted">Des sujets complets, chronométrés et notés sur 20. Prépare une feuille et un stylo.</p>
    <div class="list">${CH.bac.map(s => `
      <button class="tile" data-bac="${s.id}" type="button">
        <span class="ic"><b style="font-size:13px">${fmtDur(s.duration * 60).replace(' ', '&nbsp;')}</b></span>
        <span class="tx"><b>${s.title}</b><span class="tags">${s.tags.map(t => `<span class="tagchip">${t}</span>`).join('')}</span></span>
        <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 6 15 12 9 18"/></svg>
      </button>`).join('')}</div>`;
}

let bacDurChoice = null, bacCurrent = null;
function openSubject(id) {
  const s = bacById(id); if (!s) return;
  remember('bac', id);
  bacCurrent = s; bacDurChoice = s.duration;
  const opts = [...new Set([s.duration, 30, 60, 90, 120])].sort((a, b) => a - b);
  $('bacSubject').innerHTML = `
    <div class="nav-head"><button class="icon-btn" data-go="bacList" type="button" aria-label="Retour"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 6 9 12 15 18"/></svg></button><h2>Sujet</h2></div>
    <div class="card sujet">${renderSujet(s)}</div>
    <div class="btn-row"><button class="btn btn-soft" id="printBtn" type="button">Télécharger / Imprimer le sujet</button></div>
    <div class="section-title">Durée de l'épreuve</div>
    <div class="card"><div class="pills dur-pills" id="durPills">${opts.map(d => `<button type="button" class="pill ${d === s.duration ? 'sel' : ''}" data-d="${d}">${fmtDur(d * 60)}${d === s.duration ? '<small>conseillée</small>' : ''}</button>`).join('')}</div>
    <p class="hint">Un bip toutes les 30 minutes, un double bip 5 minutes avant la fin, une sonnerie à la fin. Monte le son !</p></div>`;
  $('durPills').addEventListener('click', e => {
    const b = e.target.closest('.pill'); if (!b) return;
    bacDurChoice = +b.dataset.d;
    $('durPills').querySelectorAll('.pill').forEach(x => x.classList.toggle('sel', x === b));
  });
  $('printBtn').addEventListener('click', () => printSujet(s));
  show('bacSubject');
}
function printSujet(s) {
  $('printArea').innerHTML = `<div class="sujet">${renderSujet(s)}</div>`;
  window.print();
}

/* =====================================================================
   14. TYPE BAC — CHRONO
   ===================================================================== */
let exam = null, tickTimer = null, wakeLock = null, audioCtx = null;
const saveExam = () => store.set('mp:bacExam', exam);

function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) {}
}
function tone(freq, dur, when = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + when;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
const beep = () => tone(880, 0.3);
const doubleBeep = () => { tone(988, 0.2); tone(988, 0.2, 0.35); };
const ringBell = () => { for (let i = 0; i < 5; i++) { tone(1047, 0.16, i * 0.4); tone(784, 0.2, i * 0.4 + 0.18); } };
document.addEventListener('pointerdown', () => { if (exam) ensureAudio(); });

async function keepAwake() {
  try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } } catch (e) {}
}
function releaseAwake() { try { if (wakeLock) wakeLock.release(); } catch (e) {} wakeLock = null; }
document.addEventListener('visibilitychange', () => { if (exam && exam.phase === 'exam' && document.visibilityState === 'visible') keepAwake(); });

let toastTimer = null;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4500);
}

function elapsedSec() {
  if (!exam) return 0;
  const now = exam.pausedAt ?? Date.now();
  return Math.max(0, (now - exam.start - exam.pausedMs) / 1000);
}
function fmtClock(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const h = Math.floor(sec / 3600), mn = Math.floor((sec % 3600) / 60), s = sec % 60;
  const pad = n => String(n).padStart(2, '0');
  return h ? `${h}:${pad(mn)}:${pad(s)}` : `${pad(mn)}:${pad(s)}`;
}
function examMarkers() {
  const list = [];
  for (let k = 1; k * 1800 < exam.dur; k++) list.push({ id: 'h' + k, at: k * 1800, fire: () => { beep(); toast(`${fmtDur(k * 1800)} écoulée${k === 2 ? '' : 's'} · il reste ${fmtDur(exam.dur - k * 1800)}`); } });
  if (exam.dur > 600) list.push({ id: 'five', at: exam.dur - 300, fire: () => { doubleBeep(); toast('Plus que 5 minutes !'); } });
  list.push({ id: 'end', at: exam.dur, fire: () => { ringBell(); timeUp(); } });
  return list;
}

function startExam(id, durMin) {
  ensureAudio();
  exam = { chap: CH.id, id, dur: durMin * 60, start: Date.now(), pausedAt: null, pausedMs: 0, fired: [], phase: 'exam' };
  saveExam();
  enterExam();
}
function enterExam(resumed) {
  const s = bacById(exam.id);
  $('examSujet').innerHTML = renderSujet(s);
  show('bacExam');
  keepAwake();
  // après un rechargement : les signaux déjà passés ne sonnent pas à nouveau
  if (resumed) { const el = elapsedSec(); examMarkers().forEach(mk => { if (mk.id !== 'end' && el - mk.at > 5 && !exam.fired.includes(mk.id)) exam.fired.push(mk.id); }); saveExam(); }
  clearInterval(tickTimer);
  tickTimer = setInterval(examTick, 250);
  examTick();
  if (resumed) toast(exam.pausedAt ? 'Épreuve en pause' : 'Le chrono a repris où il en était');
}
function examTick() {
  if (!exam || exam.phase !== 'exam') return;
  const el = elapsedSec(), rem = exam.dur - el;
  const t = $('timer');
  t.textContent = fmtClock(rem);
  t.classList.toggle('paused', !!exam.pausedAt);
  t.classList.toggle('low', !exam.pausedAt && rem <= 300);
  $('timerSub').textContent = exam.pausedAt ? 'En pause' : `${bacById(exam.id).title} · ${fmtDur(exam.dur)}`;
  $('pauseBtn').textContent = exam.pausedAt ? 'Reprendre' : 'Pause';
  $('tfill').style.width = `${Math.min(100, (100 * el) / exam.dur)}%`;
  if (exam.pausedAt) return;
  for (const mk of examMarkers()) {
    if (!exam.fired.includes(mk.id) && el >= mk.at) { exam.fired.push(mk.id); saveExam(); mk.fire(); }
  }
}
function togglePause() {
  if (!exam) return;
  ensureAudio();
  if (exam.pausedAt) { exam.pausedMs += Date.now() - exam.pausedAt; exam.pausedAt = null; }
  else exam.pausedAt = Date.now();
  saveExam(); examTick();
}
function timeUp() {
  openSheet({
    modal: true, tone: '',
    html: `<div class="sheet-title" style="color:var(--text)">⏰ Temps écoulé !</div><div class="sheet-body muted">Pose ton stylo. Prends ta copie en photo et passe à la correction.</div>`,
    buttons: [{ label: 'Passer à la correction', cls: 'btn-primary', onClick: () => finishExam() }],
  });
  app.sheetModal = false; // la sonnerie ne doit pas pouvoir être fermée par erreur en touchant le fond
}
function finishExam() {
  if (!exam) return;
  clearInterval(tickTimer); releaseAwake();
  exam.elapsed = Math.min(exam.dur, elapsedSec());
  exam.pausedAt = null;
  exam.phase = 'corr'; exam.grades = {};
  saveExam();
  openCorrection();
}
function abandonExam() {
  clearInterval(tickTimer); releaseAwake();
  exam = null; store.set('mp:bacExam', null);
  show('menu');
}
$('pauseBtn').addEventListener('click', togglePause);
$('stopBtn').addEventListener('click', () => openSheet({
  modal: true,
  html: `<div class="sheet-title" style="color:var(--text)">Arrêter l'épreuve ?</div><div class="sheet-body muted">Tu peux passer directement à la correction, ou abandonner sans note.</div>`,
  buttons: [
    { label: 'Passer à la correction', cls: 'btn-primary', onClick: () => { closeSheet(); finishExam(); } },
    { label: 'Continuer l\'épreuve', cls: 'btn-ghost', onClick: closeSheet },
    { label: 'Abandonner sans note', cls: 'btn-ghost danger-link', onClick: abandonExam },
  ],
}));
$('doneExamBtn').addEventListener('click', () => openSheet({
  modal: true,
  html: `<div class="sheet-title" style="color:var(--text)">Tu as terminé ?</div><div class="sheet-body muted">Le chrono s'arrête et la correction s'affiche.</div>`,
  buttons: [
    { label: 'Oui, voir la correction', cls: 'btn-primary', onClick: () => { closeSheet(); finishExam(); } },
    { label: 'Continuer l\'épreuve', cls: 'btn-ghost', onClick: closeSheet },
  ],
}));
$('startExamBtn').addEventListener('click', () => { if (bacCurrent) startExam(bacCurrent.id, bacDurChoice); });

/* =====================================================================
   15. TYPE BAC — CORRECTION ET AUTO-NOTATION
   ===================================================================== */
let bacPhotos = [], bacFiles = [];
const GRADE = { juste: 1, partiel: 0.5, faux: 0 };
function bacNote() {
  const s = bacById(exam.id);
  let pts = 0, n = 0;
  s.questions.forEach((q, i) => {
    const g = exam.grades[i]; if (!g) return;
    n++;
    // points proposés par l'IA tant que l'élève garde son verdict, sinon barème standard
    const ai = exam.aiPts && exam.aiPts[i];
    pts += ai != null ? ai : q.pts * GRADE[g];
  });
  return { pts, n, total: s.questions.length };
}
function helpBlock(q) {
  const tip = q.notion ? CH.notions[q.notion].tip : q.rappel;
  const vq = q.notion ? CH.videoQuery[q.notion] : q.topic;
  return `<div class="help">
    <h4>Rappel de cours</h4><p class="rappel">${tip}${q.notion ? `<br><button class="cours-link" data-cours="${CH.notionCours[q.notion]}" type="button">📖 Révise : ${chapById(CH.notionCours[q.notion]).title} →</button>` : ''}</p>
    <h4>Méthode pas à pas</h4><ol>${q.method.map(st => `<li>${st}</li>`).join('')}</ol>
    ${q.notion ? `<button class="btn btn-primary" data-train="${q.notion}" type="button">M'entraîner sur ça</button>` : ''}
    <a class="btn btn-soft" href="${videoUrl(vq)}" target="_blank" rel="noopener">▶ Vidéos d'Yvan Monka</a>
  </div>`;
}
function openCorrection() {
  const s = bacById(exam.id);
  bacPhotos.forEach(u => URL.revokeObjectURL(u)); bacPhotos = []; bacFiles = [];
  const c = $('bacCorr');
  c.innerHTML = `
    <div class="nav-head"><button class="icon-btn" id="corrClose" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button><h2>Correction</h2></div>
    <p class="muted" style="margin-bottom:16px">${s.title} · temps utilisé : ${fmtDur(exam.elapsed)} sur ${fmtDur(exam.dur)}</p>
    <div class="corr-layout" id="corrLayout">
      <div class="photos card" id="photos">
        <label class="btn btn-primary file-btn">📷 Envoyer ma copie
          <input type="file" accept="image/*" capture="environment" multiple id="photoInput"></label>
        <p class="photo-hint">Prends chaque page en photo : elle s'affiche ici pour comparer avec la correction. Elle reste sur ton téléphone, rien n'est envoyé.</p>
        <div id="photoList"></div>
        <div class="ai-card" id="aiCard"></div>
      </div>
      <div id="qList">${s.questions.map((q, i) => `
        <div class="card bcard" data-i="${i}">
          <div class="bcard-head"><b>Question ${q.num}</b><span>${q.pts} pt${q.pts > 1 ? 's' : ''} · ${q.topic}</span></div>
          <div class="qtxt">${q.q}</div>
          <div class="corr-steps">${q.corr}</div>
          <div class="pills grade" data-i="${i}">
            <button type="button" class="pill" data-g="juste">Juste</button>
            <button type="button" class="pill" data-g="partiel">Partiel</button>
            <button type="button" class="pill" data-g="faux">Faux</button>
          </div>
          <div class="ai-zone"></div>
          <div class="helpzone"></div>
        </div>`).join('')}</div>
    </div>`;
  // restaurer les notes déjà données (après rechargement)
  Object.entries(exam.grades || {}).forEach(([i, g]) => applyGrade(+i, g, true, true));
  $('photoInput').addEventListener('change', e => {
    [...e.target.files].forEach(f => {
      const u = URL.createObjectURL(f); bacPhotos.push(u); bacFiles.push(f);
      $('photoList').append(el(`<img src="${u}" alt="Photo de ma copie">`));
    });
    $('corrLayout').classList.toggle('has-photo', bacPhotos.length > 0);
    e.target.value = '';
    renderAiCard();
  });
  renderAiCard();
  if (exam.ai) setAiStatus(aiSummary(exam.ai), 'ok');
  $('qList').addEventListener('click', e => {
    const p = e.target.closest('.grade .pill');
    if (p) { applyGrade(+p.parentNode.dataset.i, p.dataset.g); return; }
    const t = e.target.closest('[data-train]');
    if (t) trainFromBac(t.dataset.train);
  });
  $('corrClose').addEventListener('click', () => leaveCorrection(() => show('menu')));
  $('saveBacBtn').onclick = saveBac;
  updateNote();
  show('bacCorr');
}
/* fromAI = verdict posé par l'IA (ou restauré) : on garde ses points.
   Sinon c'est l'élève qui change d'avis : on revient au barème standard. */
function applyGrade(i, g, silent, fromAI) {
  const changed = exam.grades[i] !== g;
  exam.grades[i] = g;
  if (!fromAI && changed && exam.aiPts && exam.aiPts[i] != null) { delete exam.aiPts[i]; (exam.aiEdited = exam.aiEdited || {})[i] = true; }
  const card = $('qList').querySelector(`.bcard[data-i="${i}"]`);
  card.querySelectorAll('.grade .pill').forEach(b => {
    b.classList.toggle('sel', b.dataset.g === g);
    b.classList.remove('g', 'p', 'b');
    if (b.dataset.g === g) b.classList.add(g === 'juste' ? 'g' : g === 'partiel' ? 'p' : 'b');
  });
  const q = bacById(exam.id).questions[i];
  card.querySelector('.helpzone').innerHTML = g === 'juste' ? '' : helpBlock(q);
  renderAiZone(i);
  if (!silent) saveExam();
  updateNote();
}

/* =====================================================================
   15 bis. CORRECTION PAR IA (via le Worker Cloudflare, clé API côté serveur)
   ===================================================================== */
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const iaConfig = () => store.get('mp:iaConfig', null);
const VERDICT_LABEL = { juste: 'juste', partiel: 'partiellement juste', faux: 'faux', absent: 'non trouvé sur ta copie' };

/* Texte brut d'un énoncé ou d'un corrigé (fractions et tableaux compris) pour l'IA */
function htmlToText(html) {
  const t = document.createElement('template'); t.innerHTML = html;
  // parenthèses sauf pour un nombre ou une lettre seule : −b/(2a), 49/8
  const wrap = s => (/^[−-]?(\d+|[A-Za-zα-ωΔ])$/.test(s.trim()) ? s.trim() : `(${s.trim()})`);
  t.content.querySelectorAll('.fr').forEach(f => { const [n, d] = f.children; f.replaceWith(`${wrap(n.textContent)}/${wrap(d.textContent)}`); });
  t.content.querySelectorAll('sub').forEach(s => s.replaceWith('_' + s.textContent));
  t.content.querySelectorAll('table').forEach(tb => {
    const rows = [...tb.rows].map(r => [...r.cells].map(c => c.textContent.trim() || '·').join(' | '));
    tb.replaceWith(` [tableau : ${rows.join(' ; ')}] `);
  });
  t.content.querySelectorAll('p, div, li').forEach(e => e.append(' '));
  return t.content.textContent.replace(/\s+/g, ' ').trim();
}
/* Photo réduite à 1600 px et recompressée en JPEG : envoi rapide, coût maîtrisé */
async function fileToJpeg(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { bmp = await createImageBitmap(file); }
  const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return { media_type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] };
}
function setAiStatus(html, kind = '') {
  const s = $('aiStatus'); if (!s) return;
  s.className = 'ai-status ' + kind; s.innerHTML = html;
}
function renderAiCard() {
  const c = $('aiCard'); if (!c) return;
  const cfg = iaConfig();
  const prev = $('aiStatus') ? $('aiStatus').outerHTML : '<p class="ai-status" id="aiStatus"></p>';
  c.innerHTML = `<h4>🤖 Correction automatique</h4>
    <p class="photo-hint">L'IA lit ta copie et propose un verdict et des points pour chaque question. Tes photos sont envoyées à Anthropic (Claude) pour être corrigées.</p>
    ${cfg
      ? `<button class="btn btn-primary" id="aiRun" type="button" ${bacFiles.length ? '' : 'disabled'}>Corriger ma copie avec l'IA</button>
         ${bacFiles.length ? '' : '<p class="photo-hint">Ajoute d\'abord la photo de ta copie.</p>'}
         <button class="link-btn small" id="aiCfg" type="button">Réglages du correcteur</button>`
      : `<button class="btn btn-soft" id="aiCfg" type="button">Configurer le correcteur IA</button>`}
    ${prev}`;
  $('aiCfg').addEventListener('click', openAiConfig);
  if ($('aiRun')) $('aiRun').addEventListener('click', runAI);
}
function openAiConfig() {
  const cfg = iaConfig() || { url: '', code: '' };
  openSheet({
    modal: true,
    html: `<div class="sheet-title" style="color:var(--text)">Correcteur IA</div>
      <div class="sheet-body muted">Indique l'adresse de ton Worker Cloudflare et le code d'accès choisi lors de sa mise en ligne (voir le guide). Ils restent enregistrés sur cet appareil.</div>
      <label class="cfg-field">Adresse du correcteur<input id="cfgUrl" type="url" placeholder="https://second-degre-correcteur.xxx.workers.dev" value="${esc(cfg.url)}" autocomplete="off"></label>
      <label class="cfg-field">Code d'accès<input id="cfgCode" type="password" placeholder="Code d'accès" value="${esc(cfg.code)}" autocomplete="off"></label>`,
    buttons: [
      { label: 'Enregistrer', cls: 'btn-primary', onClick: () => {
          const url = $('cfgUrl').value.trim(), code = $('cfgCode').value.trim();
          if (!/^https?:\/\//.test(url) || !code) { $('cfgUrl').focus(); return; }
          store.set('mp:iaConfig', { url, code }); closeSheet(); renderAiCard();
        } },
      ...(iaConfig() ? [{ label: 'Supprimer les réglages', cls: 'btn-ghost danger-link', onClick: () => { store.set('mp:iaConfig', null); closeSheet(); renderAiCard(); } }] : []),
      { label: 'Annuler', cls: 'btn-ghost', onClick: closeSheet },
    ],
  });
}
function aiSummary(r) {
  const note = bacNote();
  return (r.lisible ? '' : `<b>⚠️ Photo difficile à lire :</b> ${esc(r.probleme_photo || 'reprends-la plus nette.')}<br>`) +
    `<b>Note proposée par l'IA : ${fmtNote(note.pts)}/20.</b> ${esc(r.bilan)}<br><span class="muted">Vérifie chaque verdict avec le corrigé : tu peux le changer.</span>`;
}
function renderAiZone(i) {
  const card = $('qList') && $('qList').querySelector(`.bcard[data-i="${i}"]`);
  if (!card) return;
  const z = card.querySelector('.ai-zone');
  const r = exam.ai && exam.ai.questions[i];
  if (!r) { z.innerHTML = ''; return; }
  const q = bacById(exam.id).questions[i];
  const edited = exam.aiEdited && exam.aiEdited[i];
  z.innerHTML = `<div class="ai-verdict"><b>🤖 Avis de l'IA : ${VERDICT_LABEL[r.verdict] || r.verdict} · ${fmtNote(r.points)}/${q.pts} pt${q.pts > 1 ? 's' : ''}</b>
    ${r.erreur ? `<p>${esc(r.erreur)}</p>` : ''}${r.conseil ? `<p class="muted">💡 ${esc(r.conseil)}</p>` : ''}
    ${edited ? '<p class="muted small">Tu as changé ce verdict : la note utilise le barème standard.</p>' : ''}</div>`;
}
async function runAI() {
  const cfg = iaConfig(); if (!cfg || !bacFiles.length || !exam) return;
  const s = bacById(exam.id);
  const btn = $('aiRun'); btn.disabled = true;
  setAiStatus('<span class="spinner"></span>Préparation des photos…');
  try {
    if (bacFiles.length > 4) throw new Error('4 photos au maximum.');
    const images = await Promise.all(bacFiles.map(fileToJpeg));
    const body = {
      chapitre: CH.title, titre: s.title, enonce: htmlToText(s.intro), images,
      questions: s.questions.map(q => ({ num: q.num, points: q.pts, enonce: htmlToText(q.q), corrige: htmlToText(q.corr) })),
    };
    setAiStatus('<span class="spinner"></span>Correction en cours… (environ 30 s à 1 min)');
    const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 180000);
    let r;
    try {
      r = await fetch(cfg.url.replace(/\/+$/, '') + '/corriger', {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'X-Code-Acces': cfg.code },
        body: JSON.stringify(body),
      });
    } catch (e) {
      throw new Error(e.name === 'AbortError' ? 'Le correcteur met trop de temps à répondre. Réessaie.' : 'Impossible de joindre le correcteur : vérifie son adresse et ta connexion.');
    } finally { clearTimeout(to); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || `Le correcteur a répondu par une erreur (${r.status}).`);
    applyAI(j.result);
  } catch (e) {
    setAiStatus(esc(e.message), 'err');
  } finally {
    if ($('aiRun')) $('aiRun').disabled = !bacFiles.length;
  }
}
function applyAI(result) {
  exam.ai = result; exam.aiPts = {}; exam.aiEdited = {};
  result.questions.forEach((r, i) => {
    exam.aiPts[i] = r.points;
    applyGrade(i, r.verdict === 'absent' ? 'faux' : r.verdict, true, true);
  });
  saveExam(); updateNote();
  setAiStatus(aiSummary(result), 'ok');
}
function updateNote() {
  const { pts, n, total } = bacNote();
  $('noteLive').innerHTML = `${n ? fmtNote(pts) : '—'}/20<small>${n}/${total} question${n > 1 ? 's' : ''} notée${n > 1 ? 's' : ''}</small>`;
  $('saveBacBtn').disabled = n < total;
}
function bacResultEntry() {
  const s = bacById(exam.id);
  const notions = {}, missed = [];
  s.questions.forEach((q, i) => {
    const g = exam.grades[i];
    if (g !== 'juste' && !missed.includes(q.topic)) missed.push(q.topic);
    if (!q.notion) return;
    notions[q.notion] = notions[q.notion] || { ok: 0, n: 0 };
    notions[q.notion].n++; if (g === 'juste') notions[q.notion].ok++;
  });
  return { kind: 'bac', date: new Date().toISOString(), sujet: s.id, title: s.title,
           duration: exam.dur / 60, elapsed: Math.round(exam.elapsed / 60), note: bacNote().pts, total: 20, notions, missed, ia: !!exam.ai };
}
function saveBac() {
  if (!exam || bacNote().n < bacById(exam.id).questions.length) return;
  const entry = bacResultEntry();
  const hist = getHistory(); hist.push(entry); setHistory(hist);
  exam = null; store.set('mp:bacExam', null);
  showBacResult(entry);
}
function showBacResult(e) {
  const weak = notionKeys().filter(k => e.notions[k] && e.notions[k].ok < e.notions[k].n);
  const c = $('bacCorr');
  c.innerHTML = `
    <div class="nav-head"><button class="icon-btn" data-go="menu" type="button" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button><h2>Ta note</h2></div>
    <div style="max-width:560px;margin:0 auto">
      <div class="card score-card">${ring(e.note, 20, 'sur 20', fmtNote(e.note))}
        <p class="caption">${e.title} · ${fmtDur(e.elapsed * 60)}</p>
        ${e.note >= 16 ? '<div class="congrats">🎉 Excellent travail !</div>' : ''}</div>
      ${weak.length ? `<div class="section-title">À retravailler</div>` + weak.map(k => `
        <div class="card advice"><h3>${CH.notions[k].label}</h3><p>${CH.notions[k].tip}</p>
          <button class="cours-link" data-cours="${CH.notionCours[k]}" type="button">📖 Révise : ${chapById(CH.notionCours[k]).title} →</button>
          <button class="btn btn-soft" data-revise="${k}" type="button">M'entraîner sur ça</button></div>`).join('') : ''}
      <div class="btn-row">
        <button class="btn btn-primary" data-go="history" type="button">Voir l'historique</button>
        <button class="btn btn-ghost" data-go="menu" type="button">Retour au menu</button>
      </div>
    </div>`;
  document.querySelectorAll('.bottombar').forEach(b => { b.hidden = true; });
  document.body.classList.remove('wide');
  window.scrollTo(0, 0);
  animateRing(c);
}
/* Quitter la correction : proposer d'enregistrer si tout est noté */
function leaveCorrection(go) {
  const { n, total } = bacNote();
  openSheet({
    modal: true,
    html: `<div class="sheet-title" style="color:var(--text)">Quitter la correction ?</div><div class="sheet-body muted">${
      n < total ? `Ta note n'est pas encore enregistrée (${n}/${total} questions notées). Tu pourras reprendre la correction depuis le menu Type Bac.` : 'Ta note n\'est pas encore enregistrée.'}</div>`,
    buttons: [
      ...(n === total ? [{ label: 'Enregistrer puis continuer', cls: 'btn-primary', onClick: () => { const entry = bacResultEntry(); const h = getHistory(); h.push(entry); setHistory(h); exam = null; store.set('mp:bacExam', null); go(); } }] : []),
      { label: 'Quitter quand même', cls: n === total ? 'btn-ghost' : 'btn-primary', onClick: go },
      { label: 'Rester ici', cls: 'btn-ghost', onClick: closeSheet },
    ],
  });
}
function trainFromBac(notion) { leaveCorrection(() => startSession({ notion })); }

/* Reprendre une correction interrompue depuis la liste des sujets */
const _renderBacList = renderBacList;
renderBacList = function () {
  _renderBacList();
  const saved = exam || store.get('mp:bacExam', null);
  // une correction interrompue n'est proposée que dans son propre chapitre
  if (saved && saved.phase === 'corr' && (saved.chap || 'second-degre') === CH.id && bacById(saved.id)) {
    const s = bacById(saved.id);
    $('bacList').querySelector('.list').insertAdjacentHTML('beforebegin',
      `<button class="tile featured" id="resumeCorr" type="button" style="margin-bottom:12px"><span class="tx"><b>Reprendre la correction</b><small>${s.title}</small></span></button>`);
    $('resumeCorr').addEventListener('click', () => { exam = saved; openCorrection(); });
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-bac]'); if (b) openSubject(b.dataset.bac); });

/* =====================================================================
   17. COURS — OUTILS DE MISE EN FORME
   (le contenu est dans chaque module de chapitre ; vidéos : uniquement des
   liens relevés tels quels sur maths-et-tiques.fr et vérifiés sur YouTube)
   ===================================================================== */
const fbox = (title, math, note = '') => `<div class="fbox">${title ? `<div class="ftitle">${title}</div>` : ''}<div class="fmath">${math}</div>${note ? `<p>${note}</p>` : ''}</div>`;
const V = (id, title, desc) => ({ id, title, desc });
const chapById = id => CH.cours.find(c => c.id === id);
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

/* =====================================================================
   18. COURS — AFFICHAGE
   ===================================================================== */
const getSeen = () => store.get(K('coursVus'), []);
function markSeen(id) { const s = getSeen(); if (!s.includes(id)) { s.push(id); store.set(K('coursVus'), s); } }
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/δ/g, 'delta ').replace(/[α]/g, 'alpha ').replace(/[β]/g, 'beta ');
let coursIndex = null;
function buildCoursIndex() {
  coursIndex = CH.cours.map(c => ({
    id: c.id,
    head: norm(`${c.title} ${c.short} ${c.keywords}`),
    parts: {
      'Cours': norm(htmlToText(c.essentiel)),
      'Méthode': norm(c.methode.join(' ')),
      'Exemple': norm(htmlToText(c.exemple.enonce + c.exemple.steps)),
      'Erreurs fréquentes': norm(c.erreurs.map(e => `${e.faux} ${e.juste} ${e.pourquoi}`).join(' ')),
      'Vidéos': norm(c.videos.map(v => `${v.title} ${v.desc}`).join(' ')),
    },
  }));
}
function renderCoursList() {
  if (!coursIndex) buildCoursIndex();
  const q = norm($('coursSearch').value.trim());
  const tokens = q.split(/\s+/).filter(Boolean);
  const STOP = ['de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'en', 'au', 'aux', 'sur', 'avec', 'pour', 'quand'];
  const long = tokens.filter(w => w.length >= 2 && !STOP.includes(w));
  const words = long.length ? long : tokens;   // « x », « = » seuls ne filtrent rien d'utile
  const seen = getSeen();
  const rows = CH.cours.map(c => {
    const ix = coursIndex.find(x => x.id === c.id);
    if (!words.length) return { c };
    const all = ix.head + ' ' + Object.values(ix.parts).join(' ');
    if (!words.every(w => all.includes(w))) return null;
    const inHead = words.every(w => ix.head.includes(w));
    const full = Object.entries(ix.parts).filter(([, t]) => words.every(w => t.includes(w))).map(([k]) => k);
    const where = inHead ? '' : (full.length ? full : Object.entries(ix.parts).filter(([, t]) => words.some(w => t.includes(w))).map(([k]) => k)).slice(0, 2).join(', ');
    return { c, where, inHead };
  }).filter(Boolean).sort((a, b) => (b.inHead ? 1 : 0) - (a.inHead ? 1 : 0));
  $('coursTiles').innerHTML = rows.length ? rows.map(({ c, where }) => `
    <button class="tile" data-cours="${c.id}" type="button">
      <span class="ic num">${c.num}</span>
      <span class="tx"><b>${c.title}</b><small>${c.short}</small>${where ? `<span class="hit">Trouvé dans : ${where}</span>` : ''}</span>
      ${seen.includes(c.id) ? '<span class="seen" title="Déjà consulté" aria-label="Déjà consulté">✓</span>' : ''}
      <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 6 15 12 9 18"/></svg>
    </button>`).join('')
    : `<div class="card empty">Aucun chapitre ne parle de « ${esc($('coursSearch').value)} ».<br>Essaie « delta », « sommet » ou « crochets ».</div>`;
  $('coursSite').innerHTML = `Toutes les vidéos et fiches d'Yvan Monka : <a href="${CH.monkaPage}" target="_blank" rel="noopener">maths-et-tiques.fr · Première · ${CH.title}</a>`;
}
$('coursSearch').addEventListener('input', renderCoursList);

/* ctx : 'page' (navigation normale) ou l'écran d'où l'on ouvre la fenêtre (quiz, bilan, bacCorr…) */
function renderChapter(c, ctx) {
  const i = CH.cours.indexOf(c), prev = CH.cours[i - 1], next = CH.cours[i + 1];
  const t = c.train;
  const trainBtn = ctx === 'quiz'
    ? `<button class="btn btn-primary" data-close-cours type="button">Revenir à l'exercice</button>`
    : `<button class="btn btn-primary" data-train-cours="${c.id}" type="button">${t.level ? 'M\'entraîner : session complète' : 'M\'entraîner sur cette notion'}</button>`;
  return `
    <div class="chap-head"><span class="chap-kicker">Chapitre ${c.num} / ${CH.cours.length}</span><h2>${c.title}</h2><p>${c.short}</p></div>
    <div class="card chap-sec"><h3><span class="em">📘</span>L'essentiel</h3>${c.essentiel}</div>
    <div class="card chap-sec"><h3><span class="em">🧭</span>Comment faire</h3><ol class="steps">${c.methode.map(s => `<li>${s}</li>`).join('')}</ol></div>
    <div class="card chap-sec"><h3><span class="em">✍️</span>Exemple corrigé</h3><p class="ex-enonce">${c.exemple.enonce}</p><div class="ex-steps">${c.exemple.steps}</div></div>
    <div class="card chap-sec"><h3><span class="em">⚠️</span>Erreurs fréquentes</h3>${c.erreurs.map(e => `
      <div class="err"><div class="bad-l"><b>✕</b><span>${e.faux}</span></div><div class="good-l"><b>✓</b><span>${e.juste}</span></div><p>${e.pourquoi}</p></div>`).join('')}</div>
    <div class="card chap-sec"><h3><span class="em">🎯</span>À toi de jouer</h3><p>${c.exo.q}</p>
      <button class="btn btn-soft" data-reveal type="button" style="margin-top:12px">Voir la réponse</button>
      <div class="reveal-ans" hidden>${c.exo.r}</div></div>
    <div class="card chap-sec"><h3><span class="em">▶️</span>Vidéos d'Yvan Monka</h3>
      ${c.videos.map(v => `<a class="vcard" href="https://youtu.be/${v.id}" target="_blank" rel="noopener">
        <span class="play">▶</span><span><b>${v.title}</b><small>${v.desc}</small><small class="src">YouTube · Yvan Monka</small></span></a>`).join('')}
      <a class="vcard" href="${ytSearch(c.search)}" target="_blank" rel="noopener"><span class="play" style="background:var(--primary)">🔍</span>
        <span><b>Plus de vidéos sur ce thème</b><small>Recherche YouTube : « ${c.search} »</small></span></a>
      <a class="vcard" href="${CH.monkaPage}" target="_blank" rel="noopener"><span class="play" style="background:var(--good)">📄</span>
        <span><b>Fiches et exercices sur maths-et-tiques.fr</b><small>Chapitre « ${CH.title} » de Première</small></span></a>
    </div>
    <div class="btn-row">${trainBtn}</div>
    ${ctx === 'page' ? `<div class="chap-nav">
      ${prev ? `<button class="btn btn-soft" data-cours="${prev.id}" type="button">← ${prev.num}. ${prev.title.split(' ').slice(0, 3).join(' ')}</button>` : '<span></span>'}
      ${next ? `<button class="btn btn-soft" data-cours="${next.id}" type="button">${next.num}. ${next.title.split(' ').slice(0, 3).join(' ')} →</button>` : '<span></span>'}
    </div>` : ''}`;
}
function openChapter(id) {
  const c = chapById(id); if (!c) return;
  markSeen(id); remember('cours', id);
  $('coursChap').innerHTML = `<div class="nav-head"><button class="icon-btn" data-go="coursList" type="button" aria-label="Retour à la liste du cours"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 6 9 12 15 18"/></svg></button><h2 style="font-size:17px">Cours</h2></div>` + renderChapter(c, 'page');
  show('coursChap');
}
let coursCtx = null;
function openChapterModal(id, ctx) {
  const c = chapById(id); if (!c) return;
  markSeen(id); coursCtx = ctx;
  $('coursModalIn').innerHTML = `<div class="modal-bar"><button class="icon-btn" data-close-cours type="button" aria-label="Fermer le cours"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button><span>Cours · ${ctx === 'quiz' ? 'ton exercice t\'attend' : 'fermer pour revenir'}</span></div>` + renderChapter(c, ctx);
  $('coursModal').hidden = false; $('coursModal').scrollTop = 0;
  document.body.classList.add('modal-open');
}
function closeChapterModal() {
  $('coursModal').hidden = true; document.body.classList.remove('modal-open'); coursCtx = null;
}
function trainFromCours(id) {
  const t = chapById(id).train;
  const go = () => startSession(t.level ? { level: t.level } : { notion: t.notion });
  const ctx = coursCtx;
  closeChapterModal();
  if (ctx === 'bacCorr') leaveCorrection(go); else go();
}
const currentScreen = () => (document.querySelector('.screen:not([hidden])') || {}).id;
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cours]');
  if (c) {
    e.preventDefault();
    const inModal = !!c.closest('#coursModal');
    if (currentScreen() === 'coursList' || currentScreen() === 'coursChap') { if (inModal) closeChapterModal(); openChapter(c.dataset.cours); }
    else openChapterModal(c.dataset.cours, currentScreen());
    return;
  }
  if (e.target.closest('[data-close-cours]')) { closeChapterModal(); return; }
  const tr = e.target.closest('[data-train-cours]');
  if (tr) { trainFromCours(tr.dataset.trainCours); return; }
  const rv = e.target.closest('[data-reveal]');
  if (rv) { const a = rv.nextElementSibling; a.hidden = !a.hidden; rv.textContent = a.hidden ? 'Voir la réponse' : 'Masquer la réponse'; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('coursModal').hidden) closeChapterModal(); });
const coursBtn = notion => CH.notionCours[notion] ? `<button class="cours-chip" data-cours="${CH.notionCours[notion]}" type="button" aria-label="Revoir le cours">📖 Cours</button>` : '';

/* =====================================================================
   16. DÉMARRAGE : reprise d'une épreuve en cours
   ===================================================================== */
/* Code d'accès : le site ne contient que l'empreinte SHA-256 du code, jamais le code.
   Pour changer de code : node outils/nouveau-code.mjs (voir le README).
   C'est un filtre pour les visiteurs, pas une vraie sécurité : un site sans serveur
   peut toujours être contourné par quelqu'un d'outillé. */
const ACCESS_HASH = '23e6c89346d24e2cd15066c5c9d8b8f258e2d4aea7a0c4a7d7ca362e7d419ff1';
const ACCESS_KEY = 'mp:acces';
/* SHA-256 en JavaScript pur : marche aussi en file://, où crypto.subtle peut manquer */
function sha256(text) {
  const K2 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const bytes = Array.from(new TextEncoder().encode(text)), bitLen = bytes.length * 8;
  bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (bitLen >>> (i * 8)) & 0xff);
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < bytes.length; o += 64) {
    const w = new Array(64);
    for (let i = 0; i < 16; i++) w[i] = (bytes[o + 4 * i] << 24) | (bytes[o + 4 * i + 1] << 16) | (bytes[o + 4 * i + 2] << 8) | bytes[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K2[i] + w[i]) | 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
    h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
  }
  return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
/* majuscules, sans espaces ni tirets : « maths 7k4q » = « MATHS-7K4Q » */
const accessDigest = code => sha256('mp-acces:' + String(code).toUpperCase().replace(/[\s-]/g, ''));
function askAccess(then) {
  const gate = $('gate'), input = $('gateCode'), msg = $('gateMsg');
  gate.hidden = false; document.body.classList.add('locked');
  setTimeout(() => input.focus(), 50);
  $('gateForm').addEventListener('submit', e => {
    e.preventDefault();
    if (accessDigest(input.value) === ACCESS_HASH) {
      store.set(ACCESS_KEY, ACCESS_HASH);   // l'appareil ne redemandera plus, jusqu'au prochain changement de code
      gate.hidden = true; document.body.classList.remove('locked'); then();
    } else {
      msg.textContent = 'Code incorrect. Vérifie-le et réessaie.';
      input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); input.select();
    }
  });
}

/* Appelé par index.html, une fois le moteur et tous les chapitres chargés */
App.start = function () {
  if (store.get(ACCESS_KEY, null) === ACCESS_HASH) boot();
  else askAccess(boot);
};
function boot() {
  migrateLegacy();
  const saved = store.get('mp:bacExam', null);
  const chap = saved && App.chapters[saved.chap || 'second-degre'];
  if (saved && saved.phase === 'exam' && chap && chap.bac.find(s => s.id === saved.id)) {
    openChapterSilently(chap.id);
    exam = saved; enterExam(true); return;
  }
  renderHome();
}

/* =====================================================================
   19. ACCUEIL ET CHAPITRES
   ===================================================================== */
/* Ouvre un chapitre sans changer d'écran : charge son contenu et ses données */
function openChapterSilently(id) {
  CH = App.chapters[id];
  freeScores = store.get(K('scores'), null);
  if (!freeScores || !freeScores[1]) freeScores = { 1: { ok: 0, n: 0 }, 2: { ok: 0, n: 0 }, 3: { ok: 0, n: 0 } };
  app.freeLevel = 1;
  coursIndex = null;
  $('coursSearch').value = '';
  $('chapBarTitle').textContent = `${CH.num}. ${CH.title}`;
  document.documentElement.style.setProperty('--chap', CH.color);
}
function enterChapter(id) {
  if (!App.chapters[id]) { toast('Ce chapitre arrive bientôt !'); return; }
  openChapterSilently(id);
  remember('menu');
  renderChapterMenu();
  show('menu');
}

const MENU_TILES = [
  { go: 'levelPick', title: 'Nouvelle session', sub: '5 questions, puis ton bilan', featured: true, icon: '<polygon points="7 4 19 12 7 20 7 4"/>' },
  { go: 'free', title: 'Entraînement libre', sub: 'Des questions à l\'infini', icon: '<path d="M18.2 8.8a4.4 4.4 0 1 1 0 6.4L12 12 5.8 8.8a4.4 4.4 0 1 0 0 6.4L12 12z"/>' },
  { go: 'notionPick', title: 'Session ciblée', sub: '5 questions sur une notion', icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' },
  { go: 'history', title: 'Historique', sub: 'Tes sessions et tes points faibles', icon: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>' },
  { go: 'bacList', title: 'Type Bac', sub: 'Sujets chronométrés, corrigés, notés sur 20', icon: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><polyline points="14 3 14 8 19 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>' },
  { go: 'coursList', title: 'Cours', sub: 'Méthodes, exemples et vidéos', icon: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>' },
];
const svgIcon = inner => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const CHEV = '<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 6 15 12 9 18"/></svg>';

function renderChapterMenu() {
  $('menu').innerHTML = `
    <div class="hero chap-hero">
      <span class="chap-badge" style="background:${CH.color}">${svgIcon(CH.icon)}</span>
      <div><span class="chap-kicker">Chapitre ${CH.num}</span><h1>${CH.title}</h1><p>${CH.short}</p></div>
    </div>
    <div class="list">${MENU_TILES.map(t => `
      <button class="tile ${t.featured ? 'featured' : ''}" data-go="${t.go}" type="button">
        <span class="ic">${svgIcon(t.icon)}</span><span class="tx"><b>${t.title}</b><small>${t.sub}</small></span>${CHEV}
      </button>`).join('')}</div>`;
  $('levelTiles').innerHTML = [1, 2, 3].map(l => `
    <button class="tile" data-start-level="${l}" type="button"><span class="ic"><b>${l}</b></span>
      <span class="tx"><b>${LEVEL_NAMES[l]}</b><small>${CH.levels[l].desc}</small></span></button>`).join('');
  $('notionList').innerHTML = notionKeys().map(k =>
    `<button class="tile" data-start-notion="${k}" type="button"><span class="tx"><b>${CH.notions[k].label}</b></span>${CHEV}</button>`).join('');
}

/* ---------- Statistiques par chapitre ---------- */
function chapterStats(id) {
  const hist = store.get(K('historique', id), []);
  const notions = {};
  hist.forEach(e => Object.entries(e.notions || {}).forEach(([k, s]) => {
    notions[k] = notions[k] || { ok: 0, n: 0 }; notions[k].ok += s.ok; notions[k].n += s.n;
  }));
  const tot = Object.values(notions).reduce((t, s) => ({ ok: t.ok + s.ok, n: t.n + s.n }), { ok: 0, n: 0 });
  return { sessions: hist.length, notions, rate: tot.n ? tot.ok / tot.n : null };
}
function weakPoints(max = 3) {
  const list = [];
  Object.values(App.chapters).forEach(ch => {
    const st = chapterStats(ch.id);
    Object.entries(st.notions).forEach(([k, s]) => {
      if (s.n >= 2 && ch.notions[k] && s.ok / s.n < 0.75) list.push({ ch, k, s, p: s.ok / s.n });
    });
  });
  return list.sort((a, b) => a.p - b.p || b.s.n - a.s.n).slice(0, max);
}

/* ---------- « Reprendre là où je me suis arrêté » ---------- */
function remember(kind, data = null) {
  if (!CH) return;
  let label = '';
  if (kind === 'menu') label = 'Menu du chapitre';
  else if (kind === 'session') label = sessionLabel(data);
  else if (kind === 'free') label = 'Entraînement libre';
  else if (kind === 'cours') label = `Cours · ${(CH.cours.find(c => c.id === data) || {}).title || ''}`;
  else if (kind === 'bac') label = `Type Bac · ${(CH.bac.find(s => s.id === data) || {}).title || ''}`;
  store.set('mp:reprise', { chap: CH.id, kind, data, label, date: new Date().toISOString() });
}
function resume() {
  const r = store.get('mp:reprise', null); if (!r || !App.chapters[r.chap]) return;
  openChapterSilently(r.chap); renderChapterMenu();
  if (r.kind === 'session') startSession(r.data);
  else if (r.kind === 'free') startFree();
  else if (r.kind === 'cours') { renderCoursList(); openChapter(r.data); }
  else if (r.kind === 'bac') openSubject(r.data);
  else { remember('menu'); show('menu'); }
}
function sinceLabel(iso) {
  const min = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (min < 2) return 'à l\'instant';
  if (min < 60) return `il y a ${min} min`;
  if (min < 1440) return `il y a ${Math.round(min / 60)} h`;
  const d = Math.round(min / 1440); return d === 1 ? 'hier' : `il y a ${d} jours`;
}

function renderHome() {
  CH = null;
  const r = store.get('mp:reprise', null);
  const rch = r && App.chapters[r.chap];
  const weak = weakPoints();
  $('home').innerHTML = `
    <div class="hero"><h1>Maths · Première</h1><p>Spécialité mathématiques : entraînement, cours et sujets type bac.</p></div>
    ${rch ? `<button class="tile featured resume" id="resumeBtn" type="button">
        <span class="ic">${svgIcon('<polygon points="7 4 19 12 7 20 7 4"/>')}</span>
        <span class="tx"><b>Reprendre là où je me suis arrêté</b><small>${rch.title} · ${r.label} · ${sinceLabel(r.date)}</small></span>${CHEV}
      </button>` : ''}
    <div class="section-title">Mes points faibles</div>
    <div class="card weak-card">${weak.length ? weak.map(w => `
      <button class="weak-row" data-weak-chap="${w.ch.id}" data-weak-notion="${w.k}" type="button">
        <span class="wdot" style="background:${w.ch.color}"></span>
        <span class="tx"><b>${w.ch.notions[w.k].label}</b><small>${w.ch.title} · ${w.s.ok}/${w.s.n} réussies</small></span>
        <span class="wpct">${Math.round(100 * w.p)} %</span>
      </button>`).join('') + '<p class="hint" style="margin-top:8px">Touche une notion pour lancer une session ciblée.</p>'
      : '<p class="muted" style="margin:0">Pas encore de point faible repéré. Fais quelques sessions et ils apparaîtront ici.</p>'}</div>
    <div class="section-title">Chapitres</div>
    <div class="list">${CATALOGUE.map(c => {
      const ok = !!App.chapters[c.id];
      const st = ok ? chapterStats(c.id) : null;
      const p = st && st.rate != null ? Math.round(100 * st.rate) : null;
      return `<button class="tile chap-tile ${ok ? '' : 'soon'}" data-chap="${c.id}" type="button">
        <span class="ic" style="background:${c.color};color:#fff">${svgIcon(c.icon)}</span>
        <span class="tx"><span class="chap-num">Chapitre ${c.num}</span><b>${c.title}</b>
          ${ok ? `<span class="cbar"><span style="width:${p ?? 0}%;background:${c.color}"></span></span>
                  <small>${p == null ? 'Pas encore commencé' : `${p} % de réussite · ${st.sessions} session${st.sessions > 1 ? 's' : ''}`}</small>`
               : '<small class="soon-tag">Bientôt disponible</small>'}
        </span>${ok ? CHEV : ''}
      </button>`;
    }).join('')}</div>`;
  if ($('resumeBtn')) $('resumeBtn').addEventListener('click', resume);
  show('home');
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-chap]');
  if (c) { enterChapter(c.dataset.chap); return; }
  const w = e.target.closest('[data-weak-chap]');
  if (w) { openChapterSilently(w.dataset.weakChap); renderChapterMenu(); startSession({ notion: w.dataset.weakNotion }); }
});

/* =====================================================================
   20. ÉTAPES DE SAISIE COMMUNES AUX CHAPITRES
   Chaque étape : { notion, title, el, ready(), check(), answer(), keys?, _solve() }
   (_solve sert aux tests automatiques : il remplit la bonne réponse).
   ===================================================================== */
const fracTxt = f => { f = F.of(f); return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`; };

/* plusieurs champs numériques : fields = [{ label, expect }] */
function numPart({ notion, title, ask, fields, answer, hint = 'Valeur exacte : entier, décimal ou fraction.', show = fmt, keys = ['−', '/', ','] }) {
  const fs = fields.map(x => ({ ...x, f: field('?') }));
  const row = el('<div class="fields"></div>');
  fs.forEach(x => row.append(labeled(x.label, x.f)));
  return {
    notion, title, keys,
    el: body(prompt(ask), row, hint ? `<p class="hint">${hint}</p>` : null),
    ready: () => fs.some(x => x.f.filled()),
    check() { let ok = true; fs.forEach(x => { const v = x.f.get(); const o = !!v && v.eq(x.expect); mark(x.f.input, o); ok = ok && o; }); return ok; },
    answer: () => answer || fs.map(x => `${x.label} ${show(x.expect)}`).join(' ; '),
    _solve() { fs.forEach(x => { x.f.input.value = fracTxt(x.expect); }); },
  };
}
/* formule à trous : pieces = textes et champs { expect, after? } */
function formulaPart({ notion, title, ask, pieces, answer, hint, keys = ['−', '/', ','] }) {
  const row = el('<div class="facto-row"></div>');
  const fs = [];
  pieces.forEach(p => {
    if (typeof p === 'string') row.append(el(`<span class="grp">${p}</span>`));
    else { const f = field('?', 'sm'); fs.push({ ...p, f }); const g = el('<span class="grp"></span>'); g.append(f.el); if (p.after) g.append(el(`<span>${p.after}</span>`)); row.append(g); }
  });
  return {
    notion, title, keys,
    el: body(prompt(ask), row, hint ? `<p class="hint">${hint}</p>` : null),
    ready: () => fs.some(x => x.f.filled()),
    check() { let ok = true; fs.forEach(x => { const v = x.f.get(); const o = !!v && v.eq(x.expect); mark(x.f.input, o); ok = ok && o; }); return ok; },
    answer: () => answer,
    _solve() { fs.forEach(x => { x.f.input.value = fracTxt(x.expect); }); },
  };
}
/* choix parmi des pilules ; layout : '' (en ligne), 'stack' (empilées) ou 'modes' */
function choicePart({ notion, title, ask, opts, correct, answer, layout }) {
  const c = choice(opts, layout ?? (opts.length > 2 ? 'stack' : ''));
  return {
    notion, title, el: body(prompt(ask), c.el),
    ready: () => c.value !== null, check: () => c.grade(correct), answer: () => answer,
    _solve() { [...c.el.querySelectorAll('.pill')].find(b => b.dataset.v === correct).click(); },
  };
}
/* valeurs à trouver dans n'importe quel ordre (racines, solutions) */
function rootsPart(roots, { notion = 'variations', title = 'Annulation de f′', ask, labels } = {}) {
  const lab = labels || (roots.length > 1 ? roots.map((_, k) => `x${'₁₂₃₄'[k]} =`) : ['x =']);
  const fs = roots.map(() => field('?'));
  const row = el('<div class="fields"></div>');
  fs.forEach((f, k) => row.append(labeled(lab[k], f)));
  return {
    notion, title, keys: ['−', '/'],
    el: body(prompt(ask || `Pour quelle${roots.length > 1 ? 's' : ''} valeur${roots.length > 1 ? 's' : ''} ${m('f′(x)')} s'annule-t-elle ?`), row, roots.length > 1 ? '<p class="hint">Dans l\'ordre que tu veux.</p>' : null),
    ready: () => fs.some(f => f.filled()),
    check() { const res = matchMulti(fs.map(f => f.get()), roots); fs.forEach((f, k) => mark(f.input, res[k])); return res.every(Boolean); },
    answer: () => roots.map(fmt).join(' et '),
    _solve() { fs.forEach((f, k) => { f.input.value = fracTxt(roots[k]); }); },
  };
}
/* sens de variation sur chaque intervalle : sens = ['up' | 'down', …] */
function variationsPart(intervals, sens, { notion = 'variations', name = 'f' } = {}) {
  const chs = intervals.map(() => choice([{ v: 'up', label: '↗ croissante' }, { v: 'down', label: '↘ décroissante' }]));
  const rows = intervals.map((iv, k) => { const w = el(`<div class="block"><p class="q" style="margin-bottom:8px">Sur ${m(iv)}, ${name} est…</p></div>`); w.append(chs[k].el); return w; });
  return {
    notion, title: 'Variations',
    el: body(prompt(`Déduis-en les variations de ${name}.`), ...rows),
    ready: () => chs.every(c => c.value !== null),
    check() { let ok = true; chs.forEach((c, k) => { ok = c.grade(sens[k]) && ok; }); return ok; },
    answer: () => intervals.map((iv, k) => `${sens[k] === 'up' ? 'croissante' : 'décroissante'} sur ${iv}`).join(' ; '),
    _solve() { chs.forEach((c, k) => [...c.el.querySelectorAll('.pill')].find(b => b.dataset.v === sens[k]).click()); },
  };
}
/* tableau de variations à trois lignes : x, signe de la dérivée, flèches et valeurs */
function varTable3(xs, signs, fRow, d = 'f′(x)', f = 'f') {
  const cls = s => (s === '+' ? 'p' : s === M ? 'm' : s === '0' ? 'z' : '');
  const cell = s => `<td class="${cls(s)}">${s === '0' ? '<span>0</span>' : s}</td>`;
  return `<div class="tw"><table class="signs">
    <tr><th>x</th>${xs.map(s => `<td>${s}</td>`).join('')}</tr>
    <tr><th>${d}</th>${signs.map(cell).join('')}</tr>
    <tr><th>${f}</th>${fRow.map(s => `<td>${s}</td>`).join('')}</tr></table></div>`;
}
/* multiples de π : k est le coefficient (fraction), affiché 5π/6, −π, 0… */
function piTxt(k) {
  k = F.of(k); if (k.n === 0) return '0';
  const a = Math.abs(k.n), num = (a === 1 ? '' : a) + 'π';
  return (k.n < 0 ? M : '') + (k.d === 1 ? num : fr(num, k.d));
}
const piInput = k => { k = F.of(k); return k.n === 0 ? '0' : `${k.n === 1 ? '' : k.n === -1 ? '-' : k.n}π${k.d > 1 ? '/' + k.d : ''}`; };
/* lit « 5π/6 », « −π », « 2pi/3 », « 0 » ; renvoie le coefficient de π */
function parsePi(s) {
  const t = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(/pi/gi, 'π');
  if (t === '0') return new F(0);
  const mm = t.match(/^([+-]?)(\d*)π(?:\/(\d+))?$/) || t.match(/^([+-]?)(\d+)\/(\d+)π$/);
  if (!mm) return null;
  const n = mm[2] === '' ? 1 : +mm[2], d = mm[3] ? +mm[3] : 1;
  if (!d) return null;
  return new F(mm[1] === '-' ? -n : n, d);
}
/* champs d'angles en radians ; anyOrder : solutions dans n'importe quel ordre */
function piPart({ notion, title, ask, fields, anyOrder = false, hint = 'Écris avec π, par exemple 5π/6 ou −π/2.' }) {
  const fs = fields.map(x => { const f = field('?'); f.input.setAttribute('inputmode', 'text'); return { ...x, f }; });
  const row = el('<div class="fields"></div>');
  fs.forEach(x => row.append(labeled(x.label, x.f)));
  const vals = () => fs.map(x => parsePi(x.f.input.value));
  return {
    notion, title, keys: ['−', 'π', '/'],
    el: body(prompt(ask), row, `<p class="hint">${hint}${anyOrder && fs.length > 1 ? ' Dans l\'ordre que tu veux.' : ''}</p>`),
    ready: () => fs.some(x => x.f.filled()),
    check() {
      const v = vals();
      const res = anyOrder ? matchMulti(v, fs.map(x => F.of(x.expect))) : v.map((y, k) => !!y && y.eq(F.of(fs[k].expect)));
      fs.forEach((x, k) => mark(x.f.input, res[k])); return res.every(Boolean);
    },
    answer: () => fs.map(x => `${x.label} ${piTxt(x.expect)}`).join(' ; '),
    _solve() { fs.forEach(x => { x.f.input.value = piInput(x.expect); }); },
  };
}
App.ui = { numPart, formulaPart, choicePart, rootsPart, variationsPart, varTable3, fracTxt, piPart, piTxt, parsePi };

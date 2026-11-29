/* =====================================================================
   CHAPITRE 7 — TRIGONOMÉTRIE
   Notions : radians, mesure principale, valeurs remarquables,
   angles associés, fonctions cos et sin, équations.
   Les angles se saisissent avec π (5π/6) ; les valeurs avec √ se choisissent.
   ===================================================================== */
(function () {

  const { piPart, piTxt } = App.ui;
  const pi2 = fr('π', 2);
  const IV = { pi: `]${M}π ; π]` };

  /* ---------- Valeurs remarquables ---------- */
  const VALS = [
    { k: 'm1', v: -1, h: `${M}1` }, { k: 'mr3', v: -Math.sqrt(3) / 2, h: `${M}${fr('√3', 2)}` }, { k: 'mr2', v: -Math.SQRT2 / 2, h: `${M}${fr('√2', 2)}` },
    { k: 'mh', v: -0.5, h: `${M}${fr(1, 2)}` }, { k: '0', v: 0, h: '0' }, { k: 'h', v: 0.5, h: fr(1, 2) },
    { k: 'r2', v: Math.SQRT2 / 2, h: fr('√2', 2) }, { k: 'r3', v: Math.sqrt(3) / 2, h: fr('√3', 2) }, { k: '1', v: 1, h: '1' },
  ];
  const valOf = x => VALS.reduce((b, o) => (Math.abs(o.v - x) < Math.abs(b.v - x) ? o : b));
  const VK = Object.fromEntries(VALS.map(o => [o.k, o]));
  const cosK = c => valOf(Math.cos(Math.PI * F.of(c).val()));
  const sinK = c => valOf(Math.sin(Math.PI * F.of(c).val()));
  /* mesure principale (coefficient de π dans ]−1 ; 1]) */
  function principal(c) { c = F.of(c); let p = c.n % (2 * c.d); if (p > c.d) p -= 2 * c.d; if (p <= -c.d) p += 2 * c.d; return new F(p, c.d); }
  /* angles « remarquables » de ]−π ; π] */
  const ANGLES = [];
  [[1, 1], [1, 2], [-1, 2]].forEach(([n, d]) => ANGLES.push(new F(n, d)));
  [3, 4, 6].forEach(d => { for (let n = -d + 1; n < d; n++) if (n && gcd(n, d) === 1) ANGLES.push(new F(n, d)); });
  const quarter = c => { const x = Math.PI * F.of(c).val(); return { cs: Math.cos(x) > 1e-9 ? '&gt; 0' : Math.cos(x) < -1e-9 ? '&lt; 0' : '= 0', sn: Math.sin(x) > 1e-9 ? '&gt; 0' : Math.sin(x) < -1e-9 ? '&lt; 0' : '= 0' }; };
  /* angle de référence dans [0 ; π/2] */
  const refAngle = c => { let r = new F(Math.abs(F.of(c).n), F.of(c).d); if (r.cmp(new F(1, 2)) > 0) r = new F(1).add(r.neg()); return r; };

  /* =====================================================================
     GÉNÉRATEURS
     ===================================================================== */
  function genRadians() {
    const d = pick([2, 3, 4, 5, 6, 6, 9, 10, 12, 12]); let n; do { n = randInt(1, 2 * d - 1); } while (gcd(n, d) !== 1);
    const c = new F(n, d), deg = 180 * n / d;
    return { kind: Math.random() < 0.55 ? 'd2r' : 'r2d', c, deg };
  }
  function genPrincipal() {
    const d = pick([2, 3, 4, 6, 6]); let p; do { p = randInt(-d + 1, d); } while (gcd(p, d) !== 1);
    const t = pick([-3, -2, -1, 1, 2, 3, 4]);
    return { c: new F(p + 2 * d * t, d), p: new F(p, d), t };
  }
  function genValeurs(big) {
    const pool = ANGLES.filter(a => a.d > 2 || Math.random() < 0.3);
    const p = pick(pool), t = big ? pick([-2, -1, 1, 2]) : 0;
    const c = p.add(new F(2 * t));
    return { c, p, t, cos: cosK(p), sin: sinK(p) };
  }
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  const ASSOC = [
    { h: 'cos(−x)', f: (c, s) => c, why: 'cos(−x) = cos x' }, { h: 'sin(−x)', f: (c, s) => s.neg(), why: 'sin(−x) = −sin x' },
    { h: 'cos(π − x)', f: (c, s) => c.neg(), why: 'cos(π − x) = −cos x' }, { h: 'sin(π − x)', f: (c, s) => s, why: 'sin(π − x) = sin x' },
    { h: 'cos(π + x)', f: (c, s) => c.neg(), why: 'cos(π + x) = −cos x' }, { h: 'sin(π + x)', f: (c, s) => s.neg(), why: 'sin(π + x) = −sin x' },
    { h: `cos(${pi2} − x)`, f: (c, s) => s, why: `cos(${pi2} − x) = sin x` }, { h: `sin(${pi2} − x)`, f: (c, s) => c, why: `sin(${pi2} − x) = cos x` },
    { h: `cos(${pi2} + x)`, f: (c, s) => s.neg(), why: `cos(${pi2} + x) = −sin x` }, { h: `sin(${pi2} + x)`, f: (c, s) => c, why: `sin(${pi2} + x) = cos x` },
  ].map(o => ({ ...o, h: o.h.replace(/−/g, M), why: o.why.replace(/−/g, M) }));
  function genAssocies() {
    let [a, b, h] = pick(TRIPLES); if (Math.random() < 0.5) [a, b] = [b, a];
    const cs = new F(pick([1, -1]) * a, h), sn = new F(pick([1, -1]) * b, h);
    const qs = shuffle(ASSOC.slice()).slice(0, 2).map(q => ({ ...q, v: q.f(cs, sn) }));
    return { cs, sn, qs };
  }
  /* cos² + sin² = 1 : on donne cos x (ou sin x) et un intervalle qui fixe le signe de l'autre */
  function genPyth() {
    let [a, b, h] = pick(TRIPLES); if (Math.random() < 0.5) [a, b] = [b, a];
    const givenCos = Math.random() < 0.5, sg = pick([1, -1]), sOther = pick([1, -1]);
    const given = new F(sg * a, h), other = new F(sOther * b, h);
    let iv;
    if (givenCos) iv = sOther > 0 ? (sg > 0 ? `[0 ; ${pi2}]` : `[${pi2} ; π]`) : (sg > 0 ? `[${M}${pi2} ; 0]` : `[${M}π ; ${M}${pi2}]`);
    else iv = sOther > 0 ? (sg > 0 ? `[0 ; ${pi2}]` : `[${M}${pi2} ; 0]`) : (sg > 0 ? `[${pi2} ; π]` : `[${M}π ; ${M}${pi2}]`);
    const cs = givenCos ? given : other, sn = givenCos ? other : given;
    return { givenCos, given, other, iv, cs, sn, h };
  }
  /* parité */
  const PARITY = [
    { e: 'cos(3x)', v: 'paire', why: `f(${M}x) = cos(${M}3x) = cos(3x) = f(x)` },
    { e: 'x sin(x)', v: 'paire', why: `f(${M}x) = (${M}x) × sin(${M}x) = (${M}x) × (${M}sin x) = x sin x = f(x)` },
    { e: 'x² + cos(x)', v: 'paire', why: `f(${M}x) = (${M}x)² + cos(${M}x) = x² + cos x = f(x)` },
    { e: 'cos(x) − 1', v: 'paire', why: `f(${M}x) = cos(${M}x) ${M} 1 = cos x ${M} 1 = f(x)` },
    { e: 'sin(2x)', v: 'impaire', why: `f(${M}x) = sin(${M}2x) = ${M}sin(2x) = ${M}f(x)` },
    { e: 'x cos(x)', v: 'impaire', why: `f(${M}x) = (${M}x) × cos(${M}x) = ${M}x cos x = ${M}f(x)` },
    { e: 'sin(x) cos(x)', v: 'impaire', why: `f(${M}x) = sin(${M}x) cos(${M}x) = ${M}sin x cos x = ${M}f(x)` },
    { e: 'x³ + sin(x)', v: 'impaire', why: `f(${M}x) = ${M}x³ ${M} sin x = ${M}f(x)` },
    { e: 'sin(x) + cos(x)', v: 'ni', why: `f(${M}x) = ${M}sin x + cos x : ni f(x), ni ${M}f(x) (par exemple f(${pi2}) = 1 et f(${M}${pi2}) = ${M}1, mais f(0) = 1 ≠ 0)` },
    { e: '1 + sin(x)', v: 'ni', why: `f(${M}x) = 1 ${M} sin x : f(${pi2}) = 2 et f(${M}${pi2}) = 0, ni égaux ni opposés` },
    { e: 'cos(x) + x', v: 'ni', why: `f(${M}x) = cos x ${M} x : f(π) = π ${M} 1 et f(${M}π) = ${M}1 ${M} π, ni égaux ni opposés` },
  ].map(o => ({ ...o, e: o.e.replace(/−/g, M) }));
  function genFonction() {
    if (Math.random() < 0.5) return { kind: 'parite', ...pick(PARITY) };
    const k = pick([new F(2), new F(3), new F(4), new F(5), new F(1, 2), new F(1, 3), new F(2, 3)]), fn = pick(['cos', 'sin']);
    const kx = k.d === 1 ? `${k.n}x` : (k.n === 1 ? fr('x', k.d) : fr(`${k.n}x`, k.d));
    return { kind: 'periode', fn, k, kx, T: new F(2).div(k) };
  }
  /* équations cos x = a, sin x = a sur ]−π ; π] */
  const COS_ANG = { h: new F(1, 3), r2: new F(1, 4), r3: new F(1, 6), 0: new F(1, 2), mh: new F(2, 3), mr2: new F(3, 4), mr3: new F(5, 6) };
  const SIN_ANG = { h: new F(1, 6), r2: new F(1, 4), r3: new F(1, 3), 0: new F(0), mh: new F(-1, 6), mr2: new F(-1, 4), mr3: new F(-1, 3) };
  function genEquation() {
    const fn = pick(['cos', 'sin']), key = pick(Object.keys(COS_ANG));
    if (fn === 'cos') { const a = COS_ANG[key]; return { fn, key, a, sols: [a, a.neg()] }; }
    const a = SIN_ANG[key]; let b = new F(1).add(a.neg()); if (b.cmp(new F(1)) > 0) b = b.add(new F(-2));
    return { fn, key, a, sols: [a, b] };
  }

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    radians:    { label: 'Radians', art: 'les radians', tip: `${m('π rad = 180°')} : pour passer en radians, multiplie par ${m(fr('π', 180))} ; pour passer en degrés, remplace ${m('π')} par 180.` },
    principale: { label: 'Mesure principale', art: 'la mesure principale', tip: `La mesure principale est dans ${m(IV.pi)} : retire ou ajoute des tours complets ${m('2π')}, c'est-à-dire des multiples de ${m(fr('2dπ', 'd'))} pour un dénominateur d.` },
    valeurs:    { label: 'Valeurs remarquables', art: 'les valeurs remarquables', tip: `Retiens ${m(`cos(${fr('π', 3)}) = ${fr(1, 2)}`)}, ${m(`cos(${fr('π', 4)}) = ${fr('√2', 2)}`)}, ${m(`cos(${fr('π', 6)}) = ${fr('√3', 2)}`)}, puis utilise le quart de cercle pour les signes.` },
    associes:   { label: 'Angles associés', art: 'les angles associés', tip: `Pense au cercle : ${m('−x')} est le symétrique par rapport à l'axe des abscisses, ${m('π − x')} par rapport à l'axe des ordonnées, ${m('π + x')} par rapport à l'origine. Et ${m('cos²x + sin²x = 1')}.` },
    fonctions:  { label: 'Fonctions cos et sin', art: 'les fonctions cos et sin', tip: `cos est paire, sin est impaire, toutes deux de période ${m('2π')}. ${m('cos(kx)')} et ${m('sin(kx)')} ont pour période ${m(fr('2π', 'k'))}.` },
    equation:   { label: 'Équations', art: 'les équations', tip: `${m('cos x = cos a ⇔ x = a ou x = −a')} et ${m('sin x = sin a ⇔ x = a ou x = π − a')} (à ${m('2π')} près).` },
  };

  /* =====================================================================
     EXERCICES
     ===================================================================== */
  const valPart = (notion, title, ask, correct) => App.ui.choicePart({ notion, title, ask, opts: VALS.map(o => ({ v: o.k, label: o.h })), correct: correct.k, answer: correct.h, layout: 'num' });

  function radiansParts(g) {
    return g.kind === 'd2r'
      ? [piPart({ notion: 'radians', title: 'Conversion', ask: `Convertis ${m(`${g.deg}°`)} en radians.`, fields: [{ label: 'α =', expect: g.c }] })]
      : [App.ui.numPart({ notion: 'radians', title: 'Conversion', ask: `Convertis ${m(`${piTxt(g.c)} rad`)} en degrés.`, fields: [{ label: 'α (en °) =', expect: new F(g.deg) }], hint: null })];
  }
  const corrRadians = g => step('Conversion', `<p class="formula">${m('π rad = 180°')}</p>` + (g.kind === 'd2r'
    ? line(`${g.deg}° = ${g.deg} × ${fr('π', 180)} = ${piTxt(g.c)}`) : line(`${piTxt(g.c)} = ${fr(`${g.c.n} × 180`, g.c.d)} = ${g.deg}°`)));
  const principalPart = g => piPart({ notion: 'principale', title: 'Mesure principale', ask: `Donne la mesure principale de ${m(piTxt(g.c))}.`, fields: [{ label: 'α =', expect: g.p }] });
  const corrPrincipal = g => step('Mesure principale', P(`On ${g.t > 0 ? 'retire' : 'ajoute'} ${m(`${Math.abs(g.t) === 1 ? '' : Math.abs(g.t)} tour${Math.abs(g.t) > 1 ? 's' : ''}`)} de ${m('2π')} pour arriver dans ${m(IV.pi)} :`) +
    line(`${piTxt(g.c)} = ${piTxt(g.p)} ${g.t > 0 ? '+' : M} ${piTxt(new F(Math.abs(2 * g.t)))} ${g.p.d > 1 ? `(car ${piTxt(new F(Math.abs(2 * g.t)))} = ${fr(`${Math.abs(2 * g.t * g.p.d)}π`, g.p.d)})` : ''}`) + P(`${m(`${piTxt(g.p)} ∈ ${IV.pi}`)} : c'est la mesure principale.`));
  function valeursParts(g) {
    return [valPart('valeurs', 'Cosinus', `Que vaut ${m(`cos(${piTxt(g.c)})`)} ?`, g.cos), valPart('valeurs', 'Sinus', `Que vaut ${m(`sin(${piTxt(g.c)})`)} ?`, g.sin)];
  }
  function corrValeurs(g) {
    const r = refAngle(g.p), q = quarter(g.p);
    return step('Valeurs remarquables', (g.t ? line(`${piTxt(g.c)} = ${piTxt(g.p)} ${g.t > 0 ? '+' : M} ${piTxt(new F(Math.abs(2 * g.t)))} : même point du cercle que ${piTxt(g.p)}`) : '') +
      (g.p.n >= 0 && g.p.cmp(new F(1, 2)) <= 0 ? '' : P(`On se ramène à l'angle ${m(piTxt(r))} : ${m(`cos(${piTxt(r)}) = ${cosK(r).h}`)} et ${m(`sin(${piTxt(r)}) = ${sinK(r).h}`)}. Le point est dans la zone où ${m(`cos ${q.cs}`)} et ${m(`sin ${q.sn}`)}.`)) +
      line(`cos(${piTxt(g.c)}) = ${g.cos.h} ; sin(${piTxt(g.c)}) = ${g.sin.h}`));
  }
  const assocPart = g => App.ui.numPart({ notion: 'associes', title: 'Angles associés', ask: `On sait que ${m(`cos x = ${fmt(g.cs)}`)} et ${m(`sin x = ${fmt(g.sn)}`)}. Calcule :`, fields: g.qs.map(q => ({ label: `${q.h} =`, expect: q.v })), hint: 'Fraction, par exemple −5/13.' });
  const corrAssoc = g => step('Angles associés', g.qs.map(q => line(`${q.why} = ${fmt(q.v)}`)).join(''));
  const pythPart = g => App.ui.numPart({ notion: 'associes', title: 'cos² + sin² = 1', ask: `${m(`${g.givenCos ? 'cos' : 'sin'} x = ${fmt(g.given)}`)} et ${m(`x ∈ ${g.iv}`)}. Calcule ${m(`${g.givenCos ? 'sin' : 'cos'} x`)}.`,
    fields: [{ label: `${g.givenCos ? 'sin' : 'cos'} x =`, expect: g.other }], hint: 'Fraction, par exemple −5/13.' });
  function corrPyth(g) {
    const o = g.givenCos ? 'sin' : 'cos', gv = g.given, sq = gv.mul(gv), rest = new F(1).add(sq.neg());
    return step('cos² + sin² = 1', line(`${o}²x = 1 ${M} ${fr(`${gv.n * gv.n}`, gv.d * gv.d)} = ${fmt(rest)}`) + line(`${o} x = ${fr(Math.abs(g.other.n), g.other.d)} ou ${o} x = ${M}${fr(Math.abs(g.other.n), g.other.d)}`) +
      P(`Sur ${m(g.iv)}, ${m(`${o} x`)} est ${g.other.n > 0 ? 'positif' : 'négatif'} : ${m(`${o} x = ${fmt(g.other)}`)}.`));
  }
  function fonctionParts(g) {
    if (g.kind === 'parite') return [App.ui.choicePart({ notion: 'fonctions', title: 'Parité', ask: `${m(`f(x) = ${g.e}`)} sur ℝ. ${m('f')} est…`, opts: [{ v: 'paire', label: 'Paire' }, { v: 'impaire', label: 'Impaire' }, { v: 'ni', label: 'Ni paire ni impaire' }], correct: g.v, answer: g.v === 'ni' ? 'Ni paire ni impaire' : g.v[0].toUpperCase() + g.v.slice(1), layout: 'stack' })];
    return [piPart({ notion: 'fonctions', title: 'Période', ask: `Quelle est la période de ${m(`f(x) = ${g.fn}(${g.kx})`)} ?`, fields: [{ label: 'T =', expect: g.T }], hint: 'La plus petite période positive, avec π (par exemple 2π/3).' })];
  }
  const corrFonction = g => g.kind === 'parite'
    ? step('Parité', `<p class="formula">${m('cos(−x) = cos x')} ; ${m('sin(−x) = −sin x')}</p>` + line(g.why) + P(`${m('f')} est <b>${g.v === 'ni' ? 'ni paire ni impaire' : g.v}</b>.`))
    : step('Période', line(`f(x + T) = ${g.fn}(${g.kx} + ${piTxt(g.k.mul(g.T))}) = ${g.fn}(${g.kx}) = f(x)`) + P(`car ${m(`${g.fn}`)} est ${m('2π')}-périodique : ${m(`T = ${fr('2π', fmt(g.k))} = ${piTxt(g.T)}`)}.`));
  const eqPart = (g, v = 'x') => piPart({ notion: 'equation', title: 'Équation', ask: `Résous ${m(`${g.fn} ${v} = ${VK[g.key].h}`)} sur ${m(IV.pi)}.`, fields: g.sols.map((_, k) => ({ label: `${v}${'₁₂'[k]} =`, expect: g.sols[k] })), anyOrder: true });
  const corrEq = g => step('Équation', line(`${VK[g.key].h} = ${g.fn}(${piTxt(g.a)})`) +
    `<p class="formula">${m(g.fn === 'cos' ? 'cos x = cos a ⇔ x = a ou x = −a' : 'sin x = sin a ⇔ x = a ou x = π − a')} (à 2π près)</p>` +
    (g.fn === 'sin' && !g.sols[1].eq(new F(1).add(g.a.neg())) ? P(`${m(`π ${M} (${piTxt(g.a)})`)} sort de ${m(IV.pi)} : on retire ${m('2π')}.`) : '') +
    line(`S = {${g.sols.slice().sort((u, v) => u.cmp(v)).map(piTxt).join(' ; ')}}`));

  function buildExercise(cfg) {
    const n = cfg.notion;
    let x;
    if (!n && cfg.level === 1) { const r = genRadians(), p = genPrincipal();
      x = { tag: 'Radians et mesure principale', statement: `<div class="ctx"><p>Deux questions sur les mesures d'angles.</p></div>`, parts: [...radiansParts(r), principalPart(p)], correction: corrRadians(r) + corrPrincipal(p) }; }
    else if (!n && cfg.level === 2) { const v = genValeurs(Math.random() < 0.4), a = genAssocies();
      x = { tag: 'Valeurs et angles associés', statement: `<span class="eq">cos(${piTxt(v.c)}) ; sin(${piTxt(v.c)})</span>`, parts: [...valeursParts(v), assocPart(a)], correction: corrValeurs(v) + corrAssoc(a) }; }
    else if (!n) { const g = genPyth(), qs = shuffle(ASSOC.slice()).slice(0, 2).map(q => ({ ...q, v: q.f(g.cs, g.sn) })), e = genEquation();
      const a = { cs: g.cs, sn: g.sn, qs };
      x = { tag: 'Problème complet', statement: `<div class="ctx"><p>Soit ${m('x')} un réel de ${m(g.iv)} tel que :</p></div><span class="eq">${g.givenCos ? 'cos' : 'sin'} x = ${fmt(g.given)}</span><div class="ctx"><p>Puis, indépendamment, on résout une équation d'inconnue ${m('t')}.</p></div>`,
        parts: [pythPart(g), assocPart(a), eqPart(e, 't')], correction: corrPyth(g) + corrAssoc(a) + corrEq(e) }; }
    else if (n === 'radians') { const r = genRadians(); x = { tag: 'Radians', statement: `<span class="eq">${r.kind === 'd2r' ? `${r.deg}°` : `${piTxt(r.c)} rad`}</span>`, parts: radiansParts(r), correction: corrRadians(r) }; }
    else if (n === 'principale') { const p = genPrincipal(); x = { tag: 'Mesure principale', statement: `<span class="eq">${piTxt(p.c)}</span>`, parts: [principalPart(p)], correction: corrPrincipal(p) }; }
    else if (n === 'valeurs') { const v = genValeurs(Math.random() < 0.35); x = { tag: 'Valeurs remarquables', statement: `<span class="eq">cos(${piTxt(v.c)}) ; sin(${piTxt(v.c)})</span>`, parts: valeursParts(v), correction: corrValeurs(v) }; }
    else if (n === 'associes') { if (Math.random() < 0.5) { const a = genAssocies(); x = { tag: 'Angles associés', statement: `<span class="eq">cos x = ${fmt(a.cs)} ; sin x = ${fmt(a.sn)}</span>`, parts: [assocPart(a)], correction: corrAssoc(a) }; }
      else { const g = genPyth(); x = { tag: 'cos² + sin² = 1', statement: `<span class="eq">${g.givenCos ? 'cos' : 'sin'} x = ${fmt(g.given)}</span>`, parts: [pythPart(g)], correction: corrPyth(g) }; } }
    else if (n === 'fonctions') { const g = genFonction(); x = { tag: 'Fonctions cos et sin', statement: `<span class="eq">f(x) = ${g.kind === 'parite' ? g.e : `${g.fn}(${g.kx})`}</span>`, parts: fonctionParts(g), correction: corrFonction(g) }; }
    else { const e = genEquation(); x = { tag: 'Équation', statement: `<span class="eq">${e.fn} x = ${VK[e.key].h}</span>`, parts: [eqPart(e)], correction: corrEq(e) }; }
    x.results = x.parts.map(() => null);
    return x;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés)
     ===================================================================== */
  const smallTable = (xs, fs) => `<div class="tw"><table class="signs"><tr><th>x</th>${xs.map(s => `<td>${s}</td>`).join('')}</tr><tr><th>f</th>${fs.map(s => `<td>${s}</td>`).join('')}</tr></table></div>`;
  const BAC = [
    {
      id: 'cercle', title: 'Radians et cercle trigonométrique', duration: 30, tags: ['Radians', 'Mesure principale', 'Valeurs'],
      intro: P('Les questions sont indépendantes. Les valeurs doivent être exactes.'),
      questions: [
        { num: '1', pts: 3, topic: 'Radians', notion: 'radians', q: `Convertis ${m('150°')} en radians et ${m(`${fr('2π', 5)} rad`)} en degrés.`, corr: line(`150 × ${fr('π', 180)} = ${fr('5π', 6)}`) + line(`${fr('2 × 180', 5)} = 72°`), method: ['π rad = 180°.'] },
        { num: '2', pts: 4, topic: 'Mesure principale', notion: 'principale', q: `Donne la mesure principale de ${m(fr('29π', 6))} et de ${m(`${M}${fr('17π', 4)}`)}.`, corr: line(`${fr('29π', 6)} = ${fr('5π', 6)} + 4π → ${fr('5π', 6)}`) + line(`${M}${fr('17π', 4)} = ${M}${fr('π', 4)} ${M} 4π → ${M}${fr('π', 4)}`), method: ['Retire des tours complets (2π = 12π/6 = 8π/4).'] },
        { num: '3', pts: 4, topic: 'Valeurs', notion: 'valeurs', q: `Donne ${m(`cos(${fr('5π', 6)})`)} et ${m(`sin(${fr('5π', 6)})`)}.`, corr: line(`cos(${fr('5π', 6)}) = ${M}${fr('√3', 2)} ; sin(${fr('5π', 6)}) = ${fr(1, 2)}`), method: [`${fr('5π', 6)} = π ${M} ${fr('π', 6)} : symétrique de ${fr('π', 6)} par rapport à l'axe des ordonnées.`] },
        { num: '4', pts: 4, topic: 'Valeurs', notion: 'valeurs', q: `Donne ${m(`cos(${M}${fr('π', 4)})`)} et ${m(`sin(${M}${fr('π', 4)})`)}.`, corr: line(`cos(${M}${fr('π', 4)}) = ${fr('√2', 2)} ; sin(${M}${fr('π', 4)}) = ${M}${fr('√2', 2)}`), method: ['cos est paire, sin est impaire.'] },
        { num: '5', pts: 5, topic: 'Valeurs', notion: 'valeurs', q: `Déduis des questions 2 et 3 la valeur de ${m(`cos(${fr('29π', 6)})`)}.`, corr: line(`cos(${fr('29π', 6)}) = cos(${fr('5π', 6)} + 4π) = cos(${fr('5π', 6)}) = ${M}${fr('√3', 2)}`), method: ['cos est 2π-périodique.'] },
      ],
    },
    {
      id: 'associes', title: 'Angles associés', duration: 60, tags: ['cos² + sin² = 1', 'Angles associés'],
      intro: P(`Soit ${m('x')} un réel de ${m(`]${pi2} ; π[`)} tel que ${m(`sin x = ${fr(5, 13)}`)}.`),
      questions: [
        { num: '1', pts: 5, topic: 'cos² + sin² = 1', notion: 'associes', q: `Calcule ${m('cos x')}.`, corr: line(`cos²x = 1 ${M} ${fr(25, 169)} = ${fr(144, 169)}`) + P(`Sur ${m(`]${pi2} ; π[`)}, ${m('cos x &lt; 0')} : ${m(`cos x = ${M}${fr(12, 13)}`)}.`), method: ['cos²x + sin²x = 1.', 'Le signe vient de l\'intervalle.'] },
        { num: '2', pts: 6, topic: 'Angles associés', notion: 'associes', q: `Calcule ${m('cos(π − x)')}, ${m('sin(π + x)')} et ${m(`cos(${pi2} − x)`)}.`, corr: line(`cos(π ${M} x) = ${M}cos x = ${fr(12, 13)}`) + line(`sin(π + x) = ${M}sin x = ${M}${fr(5, 13)}`) + line(`cos(${pi2} ${M} x) = sin x = ${fr(5, 13)}`), method: ['Utilise les symétries du cercle.'] },
        { num: '3', pts: 4, topic: 'Angles associés', notion: 'associes', q: `Calcule ${m(`sin(x ${M} ${pi2})`)}.`, corr: line(`sin(x ${M} ${pi2}) = ${M}sin(${pi2} ${M} x) = ${M}cos x = ${fr(12, 13)}`), method: ['sin est impaire : sin(x − π/2) = −sin(π/2 − x).'] },
        { num: '4', pts: 5, topic: 'Calcul', notion: 'associes', q: `Simplifie ${m(`A = cos(π ${M} x) + sin(π + x) + cos(${M}x)`)}.`, corr: line(`A = ${M}cos x ${M} sin x + cos x = ${M}sin x = ${M}${fr(5, 13)}`), method: ['Exprime tout en fonction de cos x et sin x.'] },
      ],
    },
    {
      id: 'equations', title: 'Équations trigonométriques', duration: 60, tags: ['Équations', 'Valeurs remarquables'],
      intro: P('Les solutions doivent être données en valeurs exactes.'),
      questions: [
        { num: '1', pts: 4, topic: 'Équation', notion: 'equation', q: `Résous ${m(`cos x = ${fr(1, 2)}`)} sur ${m(IV.pi)}.`, corr: line(`cos x = cos(${fr('π', 3)}) ⇔ x = ${fr('π', 3)} ou x = ${M}${fr('π', 3)}`), method: ['cos x = cos a ⇔ x = a ou x = −a (à 2π près).'] },
        { num: '2', pts: 4, topic: 'Équation', notion: 'equation', q: `Résous ${m(`sin x = ${M}${fr('√2', 2)}`)} sur ${m(IV.pi)}.`, corr: line(`sin x = sin(${M}${fr('π', 4)}) ⇔ x = ${M}${fr('π', 4)} ou x = π + ${fr('π', 4)} = ${fr('5π', 4)}`) + P(`${m(fr('5π', 4))} n'est pas dans ${m(IV.pi)} : on retire ${m('2π')}, d'où ${m(`S = {${M}${fr('3π', 4)} ; ${M}${fr('π', 4)}}`)}.`), method: ['sin x = sin a ⇔ x = a ou x = π − a.'] },
        { num: '3', pts: 4, topic: 'Équation', notion: 'equation', q: `Résous ${m('2cos x + √3 = 0')} sur ${m(IV.pi)}.`, corr: line(`cos x = ${M}${fr('√3', 2)} = cos(${fr('5π', 6)}) ⇔ x = ${fr('5π', 6)} ou x = ${M}${fr('5π', 6)}`), method: ['Isole cos x.'] },
        { num: '4', pts: 4, topic: 'Équation', notion: 'equation', q: `Résous ${m(`cos x = ${fr(1, 2)}`)} sur ${m('[0 ; 2π[')}.`, corr: line(`x = ${fr('π', 3)} ou x = ${M}${fr('π', 3)} + 2π = ${fr('5π', 3)}`), method: ['Reprends la question 1 et ajoute 2π aux solutions négatives.'] },
        { num: '5', pts: 4, topic: 'Équation', notion: 'equation', q: `Résous ${m('2sin²x − 1 = 0')} sur ${m(IV.pi)}.`, corr: line(`sin²x = ${fr(1, 2)} ⇔ sin x = ${fr('√2', 2)} ou sin x = ${M}${fr('√2', 2)}`) + P(`${m(`S = {${M}${fr('3π', 4)} ; ${M}${fr('π', 4)} ; ${fr('π', 4)} ; ${fr('3π', 4)}}`)}`), method: [`${fr(1, 2)} = (${fr('√2', 2)})².`, 'Résous chaque équation.'] },
      ],
    },
    {
      id: 'fonctions', title: 'Étude de fonctions trigonométriques', duration: 60, tags: ['Parité', 'Périodicité', 'Variations'],
      intro: P(`On considère ${m('f(x) = cos(2x)')}, ${m('g(x) = sin(x) cos(x)')} et ${m('h(x) = x² cos(x)')}, définies sur ℝ.`),
      questions: [
        { num: '1', pts: 3, topic: 'Périodicité', notion: 'fonctions', q: `Montre que ${m('f')} est périodique de période ${m('π')}.`, corr: line('f(x + π) = cos(2x + 2π) = cos(2x) = f(x)'), method: ['cos est 2π-périodique.'] },
        { num: '2', pts: 4, topic: 'Parité', notion: 'fonctions', q: `Étudie la parité de ${m('f')}, ${m('g')} et ${m('h')}.`, corr: line(`f(${M}x) = cos(${M}2x) = f(x) : paire`) + line(`g(${M}x) = ${M}sin x cos x = ${M}g(x) : impaire`) + line(`h(${M}x) = x² cos x = h(x) : paire`), method: ['Calcule f(−x) et compare à f(x).'] },
        { num: '3', pts: 3, topic: 'Valeurs', notion: 'valeurs', q: `Calcule ${m(`f(${fr('π', 6)})`)}, ${m(`f(${fr('π', 4)})`)} et ${m(`f(${pi2})`)}.`, corr: line(`cos(${fr('π', 3)}) = ${fr(1, 2)} ; cos(${pi2}) = 0 ; cos(π) = ${M}1`), method: ['Calcule d\'abord 2x.'] },
        { num: '4', pts: 5, topic: 'Équation', notion: 'equation', q: `Résous ${m('f(x) = 0')} sur ${m('[0 ; π[')}.`, corr: line(`cos(2x) = 0 ⇔ 2x = ${pi2} + kπ`) + line(`⇔ x = ${fr('π', 4)} + k${pi2}`) + line(`S = {${fr('π', 4)} ; ${fr('3π', 4)}}`), method: ['Pose X = 2x.', 'cos X = 0 pour X = π/2 + kπ.'] },
        { num: '5', pts: 5, topic: 'Variations', notion: 'fonctions', q: `Justifie que ${m('f')} est décroissante sur ${m(`[0 ; ${pi2}]`)} et dresse son tableau de variations.`, corr: P(`Si ${m(`x ∈ [0 ; ${pi2}]`)}, alors ${m('2x ∈ [0 ; π]')}, où cos est décroissante.`) + smallTable(['0', '', pi2], ['1', '↘', `${M}1`]), method: ['cos est décroissante sur [0 ; π].'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos relevées sur maths-et-tiques.fr, section #6, vérifiées)
     ===================================================================== */
  const circle = (() => {
    const R = 80, cx = 100, cy = 100, pts = [[30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [0, '0'], [180, 'π']];
    const dots = pts.map(([deg, lab]) => { const a = deg * Math.PI / 180, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
      const lx = cx + (R + 16) * Math.cos(a), ly = cy - (R + 14) * Math.sin(a);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="currentColor"/><text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" font-size="11" text-anchor="middle" fill="currentColor">${lab}</text>`; }).join('');
    return `<svg viewBox="-10 -5 220 210" width="220" style="display:block;margin:8px auto;color:var(--text,#222)" role="img" aria-label="Cercle trigonométrique">
      <line x1="0" y1="100" x2="200" y2="100" stroke="currentColor" stroke-opacity=".35"/><line x1="100" y1="0" x2="100" y2="200" stroke="currentColor" stroke-opacity=".35"/>
      <circle cx="100" cy="100" r="${R}" fill="none" stroke="currentColor" stroke-width="1.5"/>${dots}</svg>`;
  })();
  const COURS = [
    {
      id: 'radians', title: 'Le cercle et les radians', short: 'Enrouler la droite sur le cercle', train: { notion: 'radians' },
      keywords: 'cercle trigonometrique radian degre conversion enroulement',
      essentiel: P(`Le cercle trigonométrique a pour rayon 1 et se parcourt dans le sens inverse des aiguilles d'une montre. Un tour complet mesure ${m('2π')} radians.`) + circle +
        fbox('Conversion', 'π rad = 180°', `Degrés → radians : × ${fr('π', 180)}. Radians → degrés : remplace π par 180.`),
      methode: ['Écris la proportion α / π = d / 180.', 'Simplifie la fraction obtenue.'],
      exemple: { enonce: `Convertis ${m('135°')} en radians.`, steps: line(`135 × ${fr('π', 180)} = ${fr('3π', 4)}`) },
      erreurs: [{ faux: `1 rad = 180°`, juste: 'π rad = 180°', pourquoi: 'Un radian vaut environ 57°.' }],
      exo: { q: `Convertis ${m(fr('7π', 6))} en degrés.`, r: line(`${fr('7 × 180', 6)} = 210°`) },
      videos: [V('wJjb3CSS3cg', 'Le cours sur la trigonométrie', 'Le cours complet en vidéo.'), V('-fu9bSBKM00', 'Passer du radian au degré et réciproquement', 'Les conversions pas à pas.'), V('7VAFJXLB9u0', 'Placer un point sur le cercle trigonométrique', 'Repérer un angle sur le cercle.')],
      search: 'yvan monka radian degré',
    },
    {
      id: 'principale', title: 'Mesure principale', short: 'Se ramener à ]−π ; π]', train: { notion: 'principale' },
      keywords: 'mesure principale angle tour 2pi modulo',
      essentiel: P(`Ajouter ou retirer ${m('2π')} (un tour) ne change pas le point du cercle. La <b>mesure principale</b> est l'unique mesure dans ${m(IV.pi)}.`) +
        fbox('Astuce', `2π = ${fr('4π', 2)} = ${fr('6π', 3)} = ${fr('8π', 4)} = ${fr('12π', 6)}`, 'Retire des multiples de ce nombre au numérateur.'),
      methode: ['Écris 2π avec le même dénominateur.', 'Retire (ou ajoute) des tours jusqu\'à tomber dans ]−π ; π].'],
      exemple: { enonce: `Mesure principale de ${m(fr('23π', 6))} ?`, steps: line(`${fr('23π', 6)} = ${M}${fr('π', 6)} + ${fr('24π', 6)} = ${M}${fr('π', 6)} + 4π → ${M}${fr('π', 6)}`) },
      erreurs: [{ faux: `mesure principale de ${fr('7π', 4)} : ${fr('3π', 4)}`, juste: `${M}${fr('π', 4)}`, pourquoi: 'On retire 2π = 8π/4, pas π.' }],
      exo: { q: `Mesure principale de ${m(`${M}${fr('11π', 3)}`)} ?`, r: line(`${M}${fr('11π', 3)} + ${fr('12π', 3)} = ${fr('π', 3)}`) },
      videos: [V('BODMdi2S3rY', 'Déterminer la mesure principale d\'un angle', 'La méthode.')],
      search: 'yvan monka mesure principale angle',
    },
    {
      id: 'valeurs', title: 'Cosinus, sinus et valeurs remarquables', short: 'Lire sur le cercle', train: { notion: 'valeurs' },
      keywords: 'cosinus sinus valeurs remarquables pi/6 pi/4 pi/3 cercle lire',
      essentiel: P(`Le point du cercle associé à ${m('x')} a pour coordonnées ${m('(cos x ; sin x)')}.`) +
        `<div class="tw"><table class="signs"><tr><th>x</th><td>0</td><td>${fr('π', 6)}</td><td>${fr('π', 4)}</td><td>${fr('π', 3)}</td><td>${pi2}</td></tr><tr><th>cos</th><td>1</td><td>${fr('√3', 2)}</td><td>${fr('√2', 2)}</td><td>${fr(1, 2)}</td><td>0</td></tr><tr><th>sin</th><td>0</td><td>${fr(1, 2)}</td><td>${fr('√2', 2)}</td><td>${fr('√3', 2)}</td><td>1</td></tr></table></div>`,
      methode: ['Ramène l\'angle à sa mesure principale.', 'Repère l\'angle de référence entre 0 et π/2.', 'Ajoute les signes selon le quart de cercle.'],
      exemple: { enonce: `${m(`cos(${fr('2π', 3)})`)} ?`, steps: P(`${m(fr('2π', 3))} = π ${M} ${m(fr('π', 3))} : symétrique de ${m(fr('π', 3))} par rapport à l'axe des ordonnées, donc ${m(`cos(${fr('2π', 3)}) = ${M}${fr(1, 2)}`)}.`) },
      erreurs: [{ faux: `cos(${fr('π', 3)}) = ${fr('√3', 2)}`, juste: `cos(${fr('π', 3)}) = ${fr(1, 2)}`, pourquoi: 'π/3 est proche de l\'axe des ordonnées : son cosinus est petit.' }],
      exo: { q: `${m(`sin(${M}${fr('5π', 6)})`)} ?`, r: line(`${M}${fr(1, 2)}`) },
      videos: [V('NGZKQf9eLyg', 'Lire une valeur sur le cercle trigonométrique', 'Lecture de cos et sin.'), V('m6tuif8ZpFY', 'Lire en radians des valeurs de cos et sin', 'Avec les angles en radians.'), V('1l3SzSamBRk', 'Lire en degrés des valeurs de cos et sin', 'Avec les angles en degrés.'), V('4R1i5Vj72Ls', 'Démonstration : cos(π/3) = 1/2 et sin(π/3) = √3/2', 'D\'où viennent ces valeurs.'), V('b2-EQupZUp8', 'Démonstration : sin(π/4) = √2/2', 'D\'où vient cette valeur.')],
      search: 'yvan monka valeurs remarquables cosinus sinus',
    },
    {
      id: 'associes', title: 'Angles associés', short: '−x, π − x, π + x, π/2 − x', train: { notion: 'associes' },
      keywords: 'angles associes symetrie cos sin pi-x pi+x -x pi/2 cos2+sin2=1',
      essentiel: fbox('Symétries', `cos(${M}x) = cos x ; sin(${M}x) = ${M}sin x`, '') + fbox('', `cos(π ${M} x) = ${M}cos x ; sin(π ${M} x) = sin x`) + fbox('', `cos(π + x) = ${M}cos x ; sin(π + x) = ${M}sin x`) +
        fbox('', `cos(${pi2} ${M} x) = sin x ; sin(${pi2} ${M} x) = cos x`) + fbox('Relation fondamentale', 'cos²x + sin²x = 1'),
      methode: ['Dessine le point de x sur le cercle, puis le point associé.', 'Lis le signe des coordonnées.', 'Pour trouver sin x à partir de cos x, utilise cos² + sin² = 1 et l\'intervalle.'],
      exemple: { enonce: `${m(`cos x = ${fr(3, 5)}`)}, ${m(`x ∈ [${M}π ; 0]`)} : ${m('sin x')} ?`, steps: line(`sin²x = 1 ${M} ${fr(9, 25)} = ${fr(16, 25)}, et sin x ≤ 0 : sin x = ${M}${fr(4, 5)}`) },
      erreurs: [{ faux: 'sin(π − x) = −sin x', juste: 'sin(π − x) = sin x', pourquoi: 'La symétrie par rapport à l\'axe des ordonnées conserve l\'ordonnée.' }],
      exo: { q: `${m(`cos x = ${M}${fr(5, 13)}`)}, ${m(`sin x = ${fr(12, 13)}`)}. ${m('cos(π + x)')} ?`, r: line(`${M}cos x = ${fr(5, 13)}`) },
      videos: [V('VfzFlEId56A', 'Calculer le cosinus d\'un angle connaissant son sinus', 'cos² + sin² = 1 en pratique.')],
      search: 'yvan monka angles associés',
    },
    {
      id: 'fonctions', title: 'Fonctions cosinus et sinus', short: 'Parité et périodicité', train: { notion: 'fonctions' },
      keywords: 'fonction cosinus sinus paire impaire periodique periode courbe',
      essentiel: fbox('Périodicité', 'cos(x + 2π) = cos x ; sin(x + 2π) = sin x', 'Les courbes se répètent tous les 2π.') +
        fbox('Parité', `cos(${M}x) = cos x (paire) ; sin(${M}x) = ${M}sin x (impaire)`, 'La courbe de cos est symétrique par rapport à l\'axe des ordonnées, celle de sin par rapport à l\'origine.') +
        P(`${m('cos(kx)')} et ${m('sin(kx)')} sont périodiques de période ${m(fr('2π', 'k'))}.`),
      methode: ['Pour la parité : calcule f(−x) et compare à f(x) et −f(x).', 'Pour la période T : vérifie f(x + T) = f(x).'],
      exemple: { enonce: `Parité de ${m('f(x) = x sin x')} ?`, steps: line(`f(${M}x) = (${M}x)(${M}sin x) = x sin x = f(x) : paire`) },
      erreurs: [{ faux: 'la période de cos(3x) est 6π', juste: fr('2π', 3), pourquoi: 'Le facteur k accélère : la période est divisée par k.' }],
      exo: { q: `Période de ${m(`sin(${fr('x', 2)})`)} ?`, r: line('T = 4π') },
      videos: [V('wJjb3CSS3cg', 'Le cours sur la trigonométrie', 'La partie sur les fonctions cos et sin.')],
      search: 'yvan monka fonctions cosinus sinus parité périodicité',
    },
    {
      id: 'equations', title: 'Équations trigonométriques', short: 'cos x = a, sin x = a', train: { notion: 'equation' },
      keywords: 'equation trigonometrique cos x = a sin x = a solutions',
      essentiel: fbox('cos', 'cos x = cos a ⇔ x = a ou x = −a', 'À 2π près.') + fbox('sin', 'sin x = sin a ⇔ x = a ou x = π − a', 'À 2π près.'),
      methode: ['Écris le nombre comme un cos ou un sin remarquable.', 'Applique la propriété.', 'Garde les solutions de l\'intervalle (retire ou ajoute 2π si besoin).'],
      exemple: { enonce: `${m(`sin x = ${fr(1, 2)}`)} sur ${m(IV.pi)}.`, steps: line(`x = ${fr('π', 6)} ou x = π ${M} ${fr('π', 6)} = ${fr('5π', 6)}`) },
      erreurs: [{ faux: `cos x = ${fr(1, 2)} ⇔ x = ${fr('π', 3)}`, juste: `x = ${fr('π', 3)} ou x = ${M}${fr('π', 3)}`, pourquoi: 'Il y a deux points du cercle de même abscisse.' }],
      exo: { q: `${m(`cos x = ${M}${fr('√2', 2)}`)} sur ${m(IV.pi)} ?`, r: line(`x = ${fr('3π', 4)} ou x = ${M}${fr('3π', 4)}`) },
      videos: [V('VbfA7HGIeLw', 'Résoudre une équation trigonométrique (1)', 'Premier exemple.'), V('NlV2zKJtvc8', 'Résoudre une équation trigonométrique (2)', 'Deuxième exemple.')],
      search: 'yvan monka équation trigonométrique',
    },
    {
      id: 'bilan', title: 'Bilan et QCM', short: 'Tout le chapitre en questions', train: { level: 3 },
      keywords: 'qcm bilan trigonometrie revision',
      essentiel: `<ul><li>${m('π rad = 180°')}.</li><li>Mesure principale dans ${m(IV.pi)}.</li><li>Valeurs remarquables en ${m(fr('π', 6))}, ${m(fr('π', 4))}, ${m(fr('π', 3))}.</li><li>Angles associés et ${m('cos²x + sin²x = 1')}.</li><li>cos paire, sin impaire, période ${m('2π')}.</li></ul>`,
      methode: ['Fais un dessin du cercle à chaque question.', 'Vérifie les signes avec le quart de cercle.'],
      exemple: { enonce: `${m(`cos(${fr('7π', 3)})`)} ?`, steps: line(`${fr('7π', 3)} = ${fr('π', 3)} + 2π : cos = ${fr(1, 2)}`) },
      erreurs: [{ faux: 'sin(π) = 1', juste: 'sin(π) = 0', pourquoi: 'Le point de π est (−1 ; 0).' }],
      exo: { q: `${m(`sin(${M}${pi2})`)} ?`, r: line(`${M}1`) },
      videos: [V('WuYZttCnZSs', 'QCM : la trigonométrie (1)', 'Pour te tester.'), V('fsNOAYYl8Pg', 'QCM : la trigonométrie (2)', 'Pour te tester encore.')],
      search: 'yvan monka qcm trigonométrie',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  App.registerChapter({
    id: 'trigonometrie',
    levels: { 1: { desc: 'Radians et mesure principale' }, 2: { desc: 'Valeurs remarquables et angles associés' }, 3: { desc: 'Problème complet avec équation' } },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { radians: 'radians', principale: 'principale', valeurs: 'valeurs', associes: 'associes', fonctions: 'fonctions', equation: 'equations' },
    videoQuery: { radians: 'radian degré', principale: 'mesure principale angle', valeurs: 'valeurs remarquables cosinus sinus', associes: 'angles associés', fonctions: 'fonctions cosinus sinus', equation: 'équation trigonométrique' },
    monkaPage: 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#6',
    _test: { genRadians, genPrincipal, genValeurs, genAssocies, genPyth, genFonction, genEquation, principal, cosK, sinK, VALS },
  });

})();

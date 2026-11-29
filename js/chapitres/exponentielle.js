/* =====================================================================
   CHAPITRE 6 — FONCTION EXPONENTIELLE
   Notions : propriétés algébriques, dérivée (e^x, e^(ax+b), produits),
   équations, inéquations, variations.
   Les résultats en e^… se saisissent par leur exposant ou leur coefficient.
   ===================================================================== */
(function () {

  /* ---------- Outils ---------- */
  const ex = s => `e<sup>${s}</sup>`;
  const lin = (a, b, v = 'x') => polyTerms([[a, v], [b, '']]);
  /* (ax + b)e^x, écrit sans parenthèses inutiles quand b = 0 */
  const fx = (a, b) => b === 0 ? polyTerms([[a, 'x' + ex('x')]]) : `(${lin(a, b)})${ex('x')}`;
  /* c·e^n écrit simplement : c pour n = 0, ce pour n = 1 */
  const extVal = (c, n) => n === 0 ? I(c) : polyTerms([[c, n === 1 ? 'e' : ex(I(n))]]);
  const nz = (a, b) => { let x; do { x = randInt(a, b); } while (x === 0); return x; };
  const OPS = ['<', '>', '≤', '≥'];
  const opH = o => ({ '<': '&lt;', '>': '&gt;', '≤': '≤', '≥': '≥' }[o]);
  const flip = o => ({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[o]);

  /* =====================================================================
     GÉNÉRATEURS
     ===================================================================== */
  /* propriétés : produit, quotient, puissance */
  function genProps() {
    const kind = pick(['pq', 'pow', 'var']);
    if (kind === 'pq') { const a = nz(-6, 7), b = nz(-6, 7), c = nz(-5, 6);
      return { kind, expr: fr(`${ex(I(a))} × ${ex(I(b))}`, ex(I(c))), exp: new F(a + b - c), detail: `${ex(I(a))} × ${ex(I(b))} = ${ex(I(a + b))} ; ${fr(ex(I(a + b)), ex(I(c)))} = ${ex(`${I(a + b)} − ${c < 0 ? `(${I(c)})` : c}`)} = ${ex(I(a + b - c))}` }; }
    if (kind === 'pow') { const a = nz(-4, 4), n = randInt(2, 4), b = nz(-6, 6);
      return { kind, expr: `(${ex(I(a))})<sup>${n}</sup> × ${ex(I(b))}`, exp: new F(a * n + b), detail: `(${ex(I(a))})<sup>${n}</sup> = ${ex(I(a * n))} ; ${ex(I(a * n))} × ${ex(I(b))} = ${ex(I(a * n + b))}` }; }
    const a = nz(-3, 4), b = randInt(-5, 5), c = nz(-3, 4), d = randInt(-5, 5);
    return { kind, expr: `${ex(lin(a, b))} × ${ex(lin(c, d))}`, A: new F(a + c), B: new F(b + d), detail: `${ex(lin(a, b))} × ${ex(lin(c, d))} = ${ex(`${lin(a, b)} + ${c < 0 || (c === 0 && d < 0) ? `(${lin(c, d)})` : lin(c, d)}`)} = ${ex(lin(a + c, b + d))}` };
  }
  /* dérivée : (ax + b)e^x, k e^(ax+b) + c x */
  function genDerivee() {
    if (Math.random() < 0.55) { const a = nz(-3, 3), b = randInt(-5, 5);
      return { kind: 'prod', a, b, def: `${fx(a, b)}`, P: new F(a), Q: new F(a + b) }; }
    const k = nz(-4, 5), a = nz(-3, 3), b = randInt(-4, 4), c = randInt(-5, 5);
    return { kind: 'comp', k, a, b, c, def: polyTerms([[k, ex(lin(a, b))], [c, 'x']]), K: new F(k * a), C: new F(c) };
  }
  /* équation : linéaire ou du second degré dans l'exposant */
  function genEquation() {
    if (Math.random() < 0.6) {
      let a, b, c, d; do { a = nz(-4, 5); c = nz(-4, 5); b = randInt(-6, 6); d = randInt(-6, 6); } while (a === c);
      return { kind: 'lin', a, b, c, d, sols: [new F(d - b, a - c)], txt: `${ex(lin(a, b))} = ${ex(lin(c, d))}` };
    }
    let r1, r2; do { r1 = randInt(-4, 5); r2 = randInt(-4, 5); } while (r1 === r2);
    // e^(x²) = e^((r1 + r2)x − r1·r2)
    return { kind: 'quad', r1, r2, sols: [new F(r1), new F(r2)], txt: `${ex('x²')} = ${ex(lin(r1 + r2, -r1 * r2))}` };
  }
  /* inéquation linéaire dans l'exposant */
  function genInequation() {
    let a, b, c, d; do { a = nz(-4, 5); c = nz(-4, 5); b = randInt(-6, 6); d = randInt(-6, 6); } while (a === c);
    const op = pick(OPS), k = new F(d - b, a - c), op2 = a - c > 0 ? op : flip(op);   // (a − c)x op (d − b)
    return { a, b, c, d, op, k, op2, txt: `${ex(lin(a, b))} ${opH(op)} ${ex(lin(c, d))}` };
  }
  /* étude de f(x) = (ax + b)e^x avec f′(x) = a(x − x0)e^x, x0 entier */
  function genEtude() {
    const a = pick([1, -1, 2, -2]), x0 = randInt(-3, 3), b = -a * (x0 + 1);
    const up = a > 0;
    return { a, b, x0, def: `${fx(a, b)}`, P: new F(a), Q: new F(a + b), sens: up ? ['down', 'up'] : ['up', 'down'],
      intervals: [`]−∞ ; ${I(x0)}]`, `[${I(x0)} ; +∞[`], ext: up ? 'min' : 'max', coef: new F(-a), f0: new F(b), fp0: new F(a + b) };
  }

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    proprietes:  { label: 'Propriétés algébriques', art: 'les propriétés de l\'exponentielle',
                   tip: `${m(`${ex('a')} × ${ex('b')} = ${ex('a + b')}`)}, ${m(`${fr(ex('a'), ex('b'))} = ${ex('a − b')}`)}, ${m(`(${ex('a')})<sup>n</sup> = ${ex('na')}`)}, ${m(`${ex('−a')} = ${fr(1, ex('a'))}`)} et ${m(`${ex('0')} = 1`)}.` },
    derivee:     { label: 'Dérivée', art: 'la dérivée',
                   tip: `${m(`(${ex('x')})′ = ${ex('x')}`)} et ${m(`(${ex('ax + b')})′ = a${ex('ax + b')}`)}. Pour un produit : ${m('(uv)′ = u′v + uv′')}, puis factorise par ${m(ex('x'))}.` },
    equation:    { label: 'Équations', art: 'les équations',
                   tip: `${m(`${ex('a')} = ${ex('b')} ⇔ a = b`)} : on égale les exposants, puis on résout. Une exponentielle n'est jamais nulle : ${m(`${ex('x')} = 0`)} n'a pas de solution.` },
    inequation:  { label: 'Inéquations', art: 'les inéquations',
                   tip: `${m(`${ex('a')} &lt; ${ex('b')} ⇔ a &lt; b`)} car l'exponentielle est strictement croissante. Attention en divisant par un nombre négatif : le sens change.` },
    variations:  { label: 'Variations', art: 'les variations',
                   tip: `${m(`${ex('x')} &gt; 0`)} pour tout ${m('x')} : le signe de ${m(`(ax + b)${ex('x')}`)} est celui de ${m('ax + b')}. Étudie donc le signe du facteur affine.` },
  };

  /* =====================================================================
     EXERCICES
     ===================================================================== */
  function propsExercise() {
    const g = genProps();
    if (g.kind === 'var') return { tag: 'Propriétés', statement: `<div class="ctx"><p>Écris sous la forme ${m(ex('ax + b'))} :</p></div><span class="eq">${g.expr}</span>`,
      parts: [numPart({ notion: 'proprietes', title: 'Exposant', ask: `Donne ${m('a')} et ${m('b')}.`, fields: [{ label: 'a =', expect: g.A }, { label: 'b =', expect: g.B }], hint: null })],
      correction: step('Produit', `<p class="formula">${m(`${ex('u')} × ${ex('v')} = ${ex('u + v')}`)}</p>` + line(g.detail)) };
    return { tag: 'Propriétés', statement: `<div class="ctx"><p>Écris sous la forme ${m(ex('n'))} :</p></div><span class="eq">${g.expr}</span>`,
      parts: [formulaPart({ notion: 'proprietes', title: 'Simplifier', ask: 'Complète l\'exposant.', pieces: ['= e^', { expect: g.exp }], answer: ex(I(g.exp.n)) })],
      correction: step('Propriétés', `<p class="formula">${m(`${ex('a')} × ${ex('b')} = ${ex('a + b')}`)} ; ${m(`${fr(ex('a'), ex('b'))} = ${ex('a − b')}`)} ; ${m(`(${ex('a')})<sup>n</sup> = ${ex('na')}`)}</p>` + line(g.detail)) };
  }
  function deriveeExercise() {
    const g = genDerivee();
    if (g.kind === 'prod') return { tag: 'Dérivée', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div><span class="eq">f(x) = ${g.def}</span>`,
      parts: [formulaPart({ notion: 'derivee', title: 'Dérivée', ask: `Calcule ${m('f′(x)')} et factorise par ${m(ex('x'))}.`,
        pieces: ['f′(x) = (', { expect: g.P, after: 'x' }, '+', { expect: g.Q }, `)${ex('x')}`], answer: `f′(x) = ${fx(g.a, g.a + g.b)}` })],
      correction: step('Dérivée d\'un produit', line(`u = ${lin(g.a, g.b)} ; u′ = ${I(g.a)} ; v = ${ex('x')} ; v′ = ${ex('x')}`) +
        line(`f′(x) = ${polyTerms([[g.a, ex('x')]])} + (${lin(g.a, g.b)})${ex('x')} = ${fx(g.a, g.a + g.b)}`)) };
    return { tag: 'Dérivée', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div><span class="eq">f(x) = ${g.def}</span>`,
      parts: [formulaPart({ notion: 'derivee', title: 'Dérivée', ask: `Calcule ${m('f′(x)')}.`,
        pieces: ['f′(x) =', { expect: g.K, after: ex(lin(g.a, g.b)) }, '+', { expect: g.C }], answer: `f′(x) = ${polyTerms([[g.k * g.a, ex(lin(g.a, g.b))], [g.c, '']])}`, hint: 'Un terme absent vaut 0.' })],
      correction: step('Dérivée', `<p class="formula">${m(`(${ex('ax + b')})′ = a${ex('ax + b')}`)}</p>` + line(`f′(x) = ${I(g.k)} × ${par(g.a)}${ex(lin(g.a, g.b))}${g.c ? ` ${g.c < 0 ? M : '+'} ${Math.abs(g.c)}` : ''} = ${polyTerms([[g.k * g.a, ex(lin(g.a, g.b))], [g.c, '']])}`)) };
  }
  function equationParts(g) {
    return g.kind === 'lin'
      ? [numPart({ notion: 'equation', title: 'Équation', ask: `Résous dans ℝ : ${m(g.txt)}.`, fields: [{ label: 'x =', expect: g.sols[0] }] })]
      : [rootsPart(g.sols, { notion: 'equation', title: 'Équation', ask: `Résous dans ℝ : ${m(g.txt)}.` })];
  }
  const corrEquation = g => step('Équation', `<p class="formula">${m(`${ex('a')} = ${ex('b')} ⇔ a = b`)}</p>` + (g.kind === 'lin'
    ? line(`${lin(g.a, g.b)} = ${lin(g.c, g.d)} ⇔ ${lin(g.a - g.c, 0)} = ${I(g.d - g.b)} ⇔ x = ${fmt(g.sols[0])}`)
    : line(`x² = ${lin(g.r1 + g.r2, -g.r1 * g.r2)} ⇔ ${polyTerms([[1, 'x²'], [-(g.r1 + g.r2), 'x'], [g.r1 * g.r2, '']])} = 0 ⇔ (x ${g.r1 < 0 ? '+' : M} ${Math.abs(g.r1)})(x ${g.r2 < 0 ? '+' : M} ${Math.abs(g.r2)}) = 0`.replace(/\(x [−+] 0\)/g, 'x')) +
      P(`${m(`S = {${[g.r1, g.r2].sort((u, v) => u - v).map(I).join(' ; ')}}`)}`)));
  function inequationPart(g) {
    const opts = [{ v: 'lt', label: `x ${opH(g.op2 === '≤' || g.op2 === '≥' ? '≤' : '<')} k` }, { v: 'gt', label: `x ${opH(g.op2 === '≤' || g.op2 === '≥' ? '≥' : '>')} k` }];
    const c = choice(opts), f = field('k');
    const row = el('<div class="fields"></div>'); row.append(labeled('k =', f));
    const correct = g.op2 === '<' || g.op2 === '≤' ? 'lt' : 'gt';
    return {
      notion: 'inequation', title: 'Inéquation', keys: ['−', '/'],
      el: body(prompt(`Résous dans ℝ : ${m(g.txt)}.`), el('<p class="q">Les solutions sont les réels tels que…</p>'), c.el, el('<div class="block"></div>'), row),
      ready: () => c.value !== null && f.filled(),
      check() { const o1 = c.grade(correct); const v = f.get(); const o2 = !!v && v.eq(g.k); mark(f.input, o2); return o1 && o2; },
      answer: () => `x ${opH(g.op2)} ${fmt(g.k)}`,
      _solve() { [...c.el.querySelectorAll('.pill')].find(b => b.dataset.v === correct).click(); f.input.value = fracTxt(g.k); },
    };
  }
  const corrInequation = g => step('Inéquation', P(`L'exponentielle est strictement croissante : on compare les exposants dans le même sens.`) +
    line(`${lin(g.a, g.b)} ${opH(g.op)} ${lin(g.c, g.d)} ⇔ ${lin(g.a - g.c, 0)} ${opH(g.op)} ${I(g.d - g.b)}`) +
    (g.a - g.c < 0 ? P(`On divise par ${m(I(g.a - g.c))} &lt; 0 : <b>le sens change</b>.`) : '') + line(`⇔ x ${opH(g.op2)} ${fmt(g.k)}`));
  function etudeParts(e, withTangent) {
    const c = choice([{ v: 'min', label: 'Minimum' }, { v: 'max', label: 'Maximum' }]);
    const coef = field('?'), row = el('<div class="facto-row"></div>');
    const g1 = el('<span class="grp"></span>'); g1.append(`f(${I(e.x0)}) =`); const g2 = el('<span class="grp"></span>'); g2.append(coef.el, el(`<span>${ex(I(e.x0))}</span>`)); row.append(g1, g2);
    const parts = [
      formulaPart({ notion: 'derivee', title: 'Dérivée', ask: `Calcule ${m('f′(x)')} sous la forme ${m(`(ax + b)${ex('x')}`)}.`, pieces: ['f′(x) = (', { expect: e.P, after: 'x' }, '+', { expect: e.Q }, `)${ex('x')}`], answer: `f′(x) = ${fx(e.a, e.a + e.b)}` }),
      variationsPart(e.intervals, e.sens),
      { notion: 'variations', title: 'Extremum', keys: ['−', '/'],
        el: body(prompt(`${m('f')} admet-elle un minimum ou un maximum en ${m(I(e.x0))} ? Que vaut-il ?`), c.el, el('<div class="block"></div>'), row),
        ready: () => c.value !== null && coef.filled(),
        check() { const o1 = c.grade(e.ext); const v = coef.get(); const o2 = !!v && v.eq(e.coef); mark(coef.input, o2); return o1 && o2; },
        answer: () => `${e.ext === 'min' ? 'Minimum' : 'Maximum'} : f(${I(e.x0)}) = ${extVal(e.coef.n, e.x0)}`,
        _solve() { [...c.el.querySelectorAll('.pill')].find(b => b.dataset.v === e.ext).click(); coef.input.value = fracTxt(e.coef); } },
    ];
    if (withTangent) parts.push(formulaPart({ notion: 'derivee', title: 'Tangente en 0', ask: 'Donne l\'équation de la tangente au point d\'abscisse 0.', pieces: ['y =', { expect: e.fp0, after: 'x' }, '+', { expect: e.f0 }], answer: `y = ${lin(e.a + e.b, e.b)}` }));
    return parts;
  }
  const corrEtude = (e, withTangent) => step('Dérivée', line(`f′(x) = ${polyTerms([[e.a, ex('x')]])} + (${lin(e.a, e.b)})${ex('x')} = ${fx(e.a, e.a + e.b)}`)) +
    step('Variations', P(`${m(`${ex('x')} &gt; 0`)} : ${m('f′(x)')} a le signe de ${m(lin(e.a, e.a + e.b))}, qui s'annule en ${m(I(e.x0))}.`) +
      varTable3([M + '∞', '', I(e.x0), '', '+∞'], ['', e.a > 0 ? M : '+', '0', e.a > 0 ? '+' : M, ''], ['', e.a > 0 ? '↘' : '↗', extVal(e.coef.n, e.x0), e.a > 0 ? '↗' : '↘', ''])) +
    step('Extremum', line(`f(${I(e.x0)}) = (${I(e.a)} × ${par(e.x0)} ${e.b < 0 ? M : '+'} ${Math.abs(e.b)})${ex(I(e.x0))} = ${extVal(e.coef.n, e.x0)}`) + P(`C'est un <b>${e.ext === 'min' ? 'minimum' : 'maximum'}</b>.`)) +
    (withTangent ? step('Tangente en 0', line(`f(0) = ${I(e.b)} ; f′(0) = ${I(e.a + e.b)} ; y = ${lin(e.a + e.b, e.b)}`)) : '');

  function buildExercise(cfg) {
    const n = cfg.notion;
    let x;
    if (!n && cfg.level === 1) x = propsExercise();
    else if (!n && cfg.level === 2) { const g = genEquation(), h = genInequation();
      x = { tag: 'Équation et inéquation', statement: `<div class="ctx"><p>Résous dans ℝ :</p></div><span class="eq">${g.txt}</span><span class="eq">${h.txt}</span>`,
        parts: [...equationParts(g), inequationPart(h)], correction: corrEquation(g) + corrInequation(h) }; }
    else if (!n || n === 'variations') { const e = genEtude(), full = !n;
      x = { tag: full ? 'Étude complète' : 'Variations', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div><span class="eq">f(x) = ${e.def}</span>`,
        parts: etudeParts(e, full), correction: corrEtude(e, full) }; }
    else if (n === 'proprietes') x = propsExercise();
    else if (n === 'derivee') x = deriveeExercise();
    else if (n === 'equation') { const g = genEquation(); x = { tag: 'Équation', statement: `<span class="eq">${g.txt}</span>`, parts: equationParts(g), correction: corrEquation(g) }; }
    else { const h = genInequation(); x = { tag: 'Inéquation', statement: `<span class="eq">${h.txt}</span>`, parts: [inequationPart(h)], correction: corrInequation(h) }; }
    x.results = x.parts.map(() => null);
    return x;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés)
     ===================================================================== */
  const BAC = [
    {
      id: 'calculs', title: 'Calculs avec l\'exponentielle', duration: 30, tags: ['Propriétés', 'Équations', 'Inéquations'],
      intro: P('Les questions sont indépendantes.'),
      questions: [
        { num: '1', pts: 3, topic: 'Propriétés', notion: 'proprietes', q: `Écris ${m(`A = ${fr(`${ex(5)} × ${ex('−2')}`, ex(4))}`)} sous la forme ${m(ex('n'))}.`, corr: line(`A = ${fr(ex(3), ex(4))} = ${ex('−1')}`), method: ['Additionne les exposants du produit, puis soustrais celui du dénominateur.'] },
        { num: '2', pts: 3, topic: 'Propriétés', notion: 'proprietes', q: `Simplifie ${m(`B = (${ex(3)})² × ${ex('−4')}`)}.`, corr: line(`B = ${ex(6)} × ${ex('−4')} = ${ex(2)}`), method: ['(e^a)^n = e^(na).'] },
        { num: '3', pts: 4, topic: 'Équation', notion: 'equation', q: `Résous ${m(`${ex('2x − 1')} = ${ex('x + 3')}`)}.`, corr: line('2x − 1 = x + 3 ⇔ x = 4'), method: ['Égale les exposants.'] },
        { num: '4', pts: 4, topic: 'Équation', notion: 'equation', q: `Résous ${m(`${ex('x²')} = ${ex('5x − 6')}`)}.`, corr: line('x² − 5x + 6 = 0 ⇔ (x − 2)(x − 3) = 0') + P(`${m('S = {2 ; 3}')}`), method: ['Égale les exposants.', 'Résous l\'équation du second degré obtenue.'] },
        { num: '5', pts: 4, topic: 'Inéquation', notion: 'inequation', q: `Résous ${m(`${ex('3x')} ≤ ${ex('x + 4')}`)}.`, corr: line('3x ≤ x + 4 ⇔ 2x ≤ 4 ⇔ x ≤ 2') + P(`${m('S = ]−∞ ; 2]')}`), method: ['L\'exponentielle est croissante : compare les exposants.'] },
        { num: '6', pts: 2, topic: 'Équation', notion: 'equation', q: `Résous ${m(`${ex('x')}(${ex('x')} − 1) = 0`)}.`, corr: P(`${m(`${ex('x')} ≠ 0`)}, donc ${m(`${ex('x')} = 1 = ${ex(0)}`)}, d'où ${m('x = 0')}.`), method: ['Produit nul, mais e^x ne s\'annule jamais.'] },
      ],
    },
    {
      id: 'etude', title: 'Étude d\'une fonction', duration: 60, tags: ['Dérivée', 'Variations', 'Tangente'],
      intro: P(`On considère ${m('f')} définie sur ℝ par ${m(`f(x) = (2x − 1)${ex('x')}`)}.`),
      questions: [
        { num: '1', pts: 4, topic: 'Dérivée', notion: 'derivee', q: `Montre que ${m(`f′(x) = (2x + 1)${ex('x')}`)}.`, corr: line(`f′(x) = 2${ex('x')} + (2x − 1)${ex('x')} = (2x + 1)${ex('x')}`), method: ['(uv)′ = u′v + uv′ avec u = 2x − 1 et v = e^x.'] },
        { num: '2', pts: 5, topic: 'Variations', notion: 'variations', q: `Étudie le signe de ${m('f′(x)')} et dresse le tableau de variations de ${m('f')}.`,
          corr: P(`${m(`${ex('x')} &gt; 0`)} : signe de ${m('2x + 1')}, nul en ${m(`−${fr(1, 2)}`)}.`) + varTable3([M + '∞', '', `${M}${fr(1, 2)}`, '', '+∞'], ['', M, '0', '+', ''], ['', '↘', `−2${ex(`−${fr(1, 2)}`)}`, '↗', '']),
          method: ['e^x est toujours positif.', 'Étudie le signe du facteur affine.'] },
        { num: '3', pts: 3, topic: 'Extremum', notion: 'variations', q: `Donne le minimum de ${m('f')}.`, corr: line(`f(−${fr(1, 2)}) = (−1 − 1)${ex(`−${fr(1, 2)}`)} = −2${ex(`−${fr(1, 2)}`)} = −${fr(2, '√e')}`), method: ['Calcule f en −1/2.'] },
        { num: '4', pts: 4, topic: 'Tangente', notion: 'derivee', q: 'Équation de la tangente au point d\'abscisse 0 ?', corr: line(`f(0) = −1 ; f′(0) = 1 ; y = x − 1`), method: ['y = f′(0)(x − 0) + f(0).'] },
        { num: '5', pts: 4, topic: 'Signe', notion: 'equation', q: `Résous ${m('f(x) = 0')}, puis donne le signe de ${m('f(x)')}.`, corr: P(`${m(`${ex('x')} ≠ 0`)} donc ${m('f(x) = 0 ⇔ 2x − 1 = 0 ⇔ x = ')}${m(fr(1, 2))}. ${m('f(x)')} a le signe de ${m('2x − 1')} : négatif avant ${m(fr(1, 2))}, positif après.`), method: ['Le signe de f est celui de 2x − 1.'] },
      ],
    },
    {
      id: 'medicament', title: 'Élimination d\'un médicament', duration: 60, tags: ['e^(kt)', 'Suite géométrique', 'Inéquation'],
      intro: P(`La concentration d'un médicament dans le sang (en mg/L) est modélisée par ${m(`C(t) = 20${ex('−0,5t')}`)}, où ${m('t ≥ 0')} est le temps en heures.`),
      questions: [
        { num: '1', pts: 2, topic: 'Valeur', notion: 'proprietes', q: 'Quelle est la concentration initiale ?', corr: line(`C(0) = 20${ex(0)} = 20 mg/L`), method: ['e^0 = 1.'] },
        { num: '2', pts: 4, topic: 'Dérivée', notion: 'derivee', q: `Calcule ${m('C′(t)')} et déduis-en le sens de variation de ${m('C')}.`, corr: line(`C′(t) = 20 × (−0,5)${ex('−0,5t')} = −10${ex('−0,5t')} &lt; 0`) + P('C est décroissante.'), method: ['(e^(kt))′ = k e^(kt).'] },
        { num: '3', pts: 5, topic: 'Propriétés', notion: 'proprietes', q: `Montre que ${m(`C(t + 2) = ${ex('−1')} × C(t)`)}.`, corr: line(`C(t + 2) = 20${ex('−0,5t − 1')} = 20${ex('−0,5t')} × ${ex('−1')} = ${ex('−1')}C(t)`), method: ['e^(a + b) = e^a × e^b.'] },
        { num: '4', pts: 4, topic: 'Suite géométrique', notion: null, q: `On pose ${m('u<sub>n</sub> = C(2n)')}. Quelle est la nature de la suite ${m('(u<sub>n</sub>)')} ?`, corr: P(`${m(`u<sub>n+1</sub> = C(2n + 2) = ${ex('−1')}u<sub>n</sub>`)} : géométrique de raison ${m(ex('−1'))} et de premier terme 20.`), method: ['Utilise la question 3.'], rappel: 'Une suite est géométrique si on passe d\'un terme au suivant en multipliant toujours par le même nombre.' },
        { num: '5', pts: 5, topic: 'Inéquation', notion: 'inequation', q: `Résous ${m(`C(t) ≥ 20${ex('−3')}`)}. Interprète.`, corr: line(`${ex('−0,5t')} ≥ ${ex('−3')} ⇔ −0,5t ≥ −3 ⇔ t ≤ 6`) + P('La concentration reste au-dessus de ce seuil pendant les 6 premières heures.'), method: ['Divise par 20, puis compare les exposants.', 'En divisant par −0,5, le sens change.'] },
      ],
    },
    {
      id: 'positions', title: 'Exponentielle et droites', duration: 60, tags: ['Variations', 'Inégalité', 'Extremum'],
      intro: P(`On considère ${m(`g(x) = ${ex('x')} − x`)} et ${m(`h(x) = ${ex('2x')} − 2${ex('x')}`)}, définies sur ℝ.`),
      questions: [
        { num: '1', pts: 4, topic: 'Dérivée', notion: 'derivee', q: `Calcule ${m('g′(x)')} et étudie son signe.`, corr: line(`g′(x) = ${ex('x')} − 1`) + P(`${m(`${ex('x')} − 1 &gt; 0 ⇔ ${ex('x')} &gt; ${ex(0)} ⇔ x &gt; 0`)}.`), method: ['Compare e^x à 1 = e^0.'] },
        { num: '2', pts: 4, topic: 'Variations', notion: 'variations', q: `Dresse le tableau de variations de ${m('g')}.`, corr: varTable3([M + '∞', '', '0', '', '+∞'], ['', M, '0', '+', ''], ['', '↘', '1', '↗', '']), method: ['Reporte le signe de g′.', 'g(0) = 1.'] },
        { num: '3', pts: 4, topic: 'Inégalité', notion: 'variations', q: `Déduis-en que ${m(`${ex('x')} &gt; x`)} pour tout réel ${m('x')}.`, corr: P(`Le minimum de ${m('g')} vaut 1 &gt; 0, donc ${m('g(x) &gt; 0')}, c'est-à-dire ${m(`${ex('x')} &gt; x`)}.`), method: ['Un minimum positif garantit que g est positive.'] },
        { num: '4', pts: 4, topic: 'Dérivée', notion: 'derivee', q: `Montre que ${m(`h′(x) = 2${ex('x')}(${ex('x')} − 1)`)}.`, corr: line(`h′(x) = 2${ex('2x')} − 2${ex('x')} = 2${ex('x')} × ${ex('x')} − 2${ex('x')} = 2${ex('x')}(${ex('x')} − 1)`), method: ['e^(2x) = e^x × e^x, puis factorise.'] },
        { num: '5', pts: 4, topic: 'Extremum', notion: 'variations', q: `Donne le minimum de ${m('h')}.`, corr: P(`${m('h′')} est négative pour ${m('x &lt; 0')}, positive pour ${m('x &gt; 0')} : minimum ${m(`h(0) = 1 − 2 = −1`)}.`), method: ['Signe de e^x − 1 comme pour g′.'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos relevées sur maths-et-tiques.fr, section #5, vérifiées)
     ===================================================================== */
  const COURS = [
    {
      id: 'definition', title: 'La fonction exponentielle', short: 'Définition et premières propriétés', train: { notion: 'proprietes' },
      keywords: 'exponentielle definition e nombre e f prime egale f f(0) = 1 positive',
      essentiel: P(`La fonction exponentielle est l'unique fonction dérivable sur ℝ telle que ${m('f′ = f')} et ${m('f(0) = 1')}. On note ${m(`exp(x) = ${ex('x')}`)}.`) +
        fbox('À retenir', `${ex(0)} = 1 &nbsp; ; &nbsp; ${ex(1)} = e ≈ 2,718 &nbsp; ; &nbsp; ${ex('x')} &gt; 0`, 'L\'exponentielle est strictement positive et strictement croissante sur ℝ.'),
      methode: ['Retiens e^0 = 1 et e^x > 0.', 'Utilise la croissance pour comparer des exponentielles.'],
      exemple: { enonce: `Compare ${m(ex(3))} et ${m(ex('2,9'))}.`, steps: P(`3 &gt; 2,9 et l'exponentielle est croissante : ${m(`${ex(3)} &gt; ${ex('2,9')}`)}.`) },
      erreurs: [{ faux: `${ex(0)} = 0`, juste: `${ex(0)} = 1`, pourquoi: 'Toute puissance d\'exposant 0 vaut 1.' }, { faux: `${ex('x')} = 0 a une solution`, juste: 'aucune solution', pourquoi: 'e^x est toujours strictement positif.' }],
      exo: { q: `Que vaut ${m(`${ex(0)} + ${ex(0)}`)} ?`, r: P('1 + 1 = 2.') },
      videos: [V('aD03wqgxexk', 'Le cours sur la fonction exponentielle', 'Le cours complet en vidéo.')],
      search: 'yvan monka fonction exponentielle cours',
    },
    {
      id: 'proprietes', title: 'Propriétés algébriques', short: 'Produits, quotients, puissances', train: { notion: 'proprietes' },
      keywords: 'proprietes algebriques produit quotient puissance exposant simplifier',
      essentiel: fbox('Produit', `${ex('a')} × ${ex('b')} = ${ex('a + b')}`) + fbox('Quotient et inverse', `${fr(ex('a'), ex('b'))} = ${ex('a − b')} &nbsp; ; &nbsp; ${ex('−a')} = ${fr(1, ex('a'))}`) + fbox('Puissance', `(${ex('a')})<sup>n</sup> = ${ex('na')}`),
      methode: ['Regroupe les produits en additionnant les exposants.', 'Soustrais l\'exposant du dénominateur.', 'Simplifie l\'exposant final.'],
      exemple: { enonce: `Simplifie ${m(fr(`${ex(4)} × ${ex('−1')}`, ex(2)))}.`, steps: line(`${fr(ex(3), ex(2))} = ${ex(1)} = e`) },
      erreurs: [{ faux: `${ex('a')} + ${ex('b')} = ${ex('a + b')}`, juste: `${ex('a')} × ${ex('b')} = ${ex('a + b')}`, pourquoi: 'La règle vaut pour un produit, pas pour une somme.' }, { faux: `(${ex(2)})<sup>3</sup> = ${ex(5)}`, juste: ex(6), pourquoi: 'Une puissance multiplie l\'exposant.' }],
      exo: { q: `Simplifie ${m(`(${ex('x')})² × ${ex('1 − x')}`)}.`, r: line(ex('x + 1')) },
      videos: [V('qDFjeFyA_OY', 'Appliquer les formules de l\'exponentielle', 'Les propriétés en action.'), V('q-IVbPIzSHs', 'Exercice : formules de l\'exponentielle', 'Un exercice corrigé.')],
      search: 'yvan monka propriétés exponentielle',
    },
    {
      id: 'derivee', title: 'Dérivée et exponentielle', short: 'e^x, e^(ax+b), produits', train: { notion: 'derivee' },
      keywords: 'derivee exponentielle e ax+b produit kt',
      essentiel: fbox('Dérivées', `(${ex('x')})′ = ${ex('x')} &nbsp; ; &nbsp; (${ex('ax + b')})′ = a${ex('ax + b')}`) + P(`Pour ${m(`(ax + b)${ex('x')}`)}, utilise ${m('(uv)′ = u′v + uv′')} puis factorise par ${m(ex('x'))}.`),
      methode: ['Repère la forme (produit, composée).', 'Applique la formule.', 'Factorise par l\'exponentielle.'],
      exemple: { enonce: `${m(`f(x) = (x + 3)${ex('x')}`)}.`, steps: line(`f′(x) = ${ex('x')} + (x + 3)${ex('x')} = (x + 4)${ex('x')}`) },
      erreurs: [{ faux: `(${ex('3x')})′ = ${ex('3x')}`, juste: `(${ex('3x')})′ = 3${ex('3x')}`, pourquoi: 'N\'oublie pas le coefficient a.' }],
      exo: { q: `Dérive ${m(`f(x) = 5${ex('−2x + 1')}`)}.`, r: line(`f′(x) = −10${ex('−2x + 1')}`) },
      videos: [V('XcMePHk6Ilk', 'Dériver une fonction exponentielle', 'La méthode.'), V('RlyFEcx5Y3E', 'Dériver une fonction avec e^(kt)', 'Le cas e^(kt).'), V('0hWFUhrypsM', 'Exercice : dériver avec des exponentielles', 'Un exercice corrigé.')],
      search: 'yvan monka dériver exponentielle',
    },
    {
      id: 'equations', title: 'Équations et inéquations', short: 'Comparer les exposants', train: { notion: 'equation' },
      keywords: 'equation inequation exponentielle egaler exposants croissante',
      essentiel: fbox('Équations', `${ex('a')} = ${ex('b')} ⇔ a = b`) + fbox('Inéquations', `${ex('a')} &lt; ${ex('b')} ⇔ a &lt; b`, 'Le sens est conservé, car l\'exponentielle est croissante.'),
      methode: ['Écris chaque membre sous la forme e^(…).', 'Compare les exposants (même sens pour une inéquation).', 'Résous l\'équation ou l\'inéquation obtenue.'],
      exemple: { enonce: `Résous ${m(`${ex('2x + 1')} &gt; ${ex('5 − x')}`)}.`, steps: line(`2x + 1 &gt; 5 − x ⇔ 3x &gt; 4 ⇔ x &gt; ${fr(4, 3)}`) },
      erreurs: [{ faux: `${ex('−2x')} &lt; ${ex(4)} ⇔ x &lt; −2`, juste: 'x &gt; −2', pourquoi: 'On divise par −2 : le sens de l\'inégalité change.' }, { faux: `${ex('x')} = −1 ⇔ x = …`, juste: 'aucune solution', pourquoi: 'Une exponentielle est toujours positive.' }],
      exo: { q: `Résous ${m(`${ex('x²')} = ${ex('x + 2')}`)}.`, r: line('x² − x − 2 = 0 ⇔ x = −1 ou x = 2') },
      videos: [V('dA73-HT-I_Y', 'Résoudre une équation avec des exponentielles', 'La méthode.'), V('d28Fb-zBe4Y', 'Résoudre une inéquation avec des exponentielles', 'La méthode.'), V('iPlKU7yZyRQ', 'Exercice : équation avec exponentielle', 'Un exercice corrigé.'), V('X6n4T9c9ww4', 'Exercice : inéquation avec exponentielle', 'Un exercice corrigé.')],
      search: 'yvan monka équation inéquation exponentielle',
    },
    {
      id: 'etude', title: 'Étudier une fonction', short: 'Signe, variations, extremum', train: { notion: 'variations' },
      keywords: 'etude fonction exponentielle variations signe extremum tableau',
      essentiel: P(`Comme ${m(`${ex('x')} &gt; 0`)}, le signe de ${m(`(ax + b)${ex('x')}`)} est celui de ${m('ax + b')} : on étudie un simple facteur affine.`) +
        varTable3([M + '∞', '', '−4', '', '+∞'], ['', M, '0', '+', ''], ['', '↘', `−${ex('−4')}`, '↗', '']) + P(`Exemple : ${m(`f(x) = (x + 3)${ex('x')}`)}, ${m(`f′(x) = (x + 4)${ex('x')}`)}.`),
      methode: ['Calcule f′ et factorise par e^x.', 'Étudie le signe du facteur restant.', 'Dresse le tableau et calcule l\'extremum.'],
      exemple: { enonce: `${m(`f(x) = (x + 3)${ex('x')}`)} : minimum ?`, steps: line(`f(−4) = (−4 + 3)${ex('−4')} = −${ex('−4')}`) },
      erreurs: [{ faux: `le signe de f′ dépend de ${ex('x')}`, juste: `${ex('x')} &gt; 0 ne change jamais le signe`, pourquoi: 'Seul le facteur affine compte.' }],
      exo: { q: `${m(`f(x) = (1 − x)${ex('x')}`)} : sens de variation ?`, r: line(`f′(x) = −x${ex('x')}`) + P('Croissante sur ]−∞ ; 0], décroissante sur [0 ; +∞[.') },
      videos: [V('_MA1aW8ldjo', 'Étudier une fonction avec exponentielle', 'Une étude complète.'), V('RA4ygCl3ViE', 'Position relative : exponentielle et droite y = x', 'Comparer e^x et x.')],
      search: 'yvan monka étude fonction exponentielle',
    },
    {
      id: 'pieges', title: 'Pièges à éviter', short: 'Les erreurs qui coûtent des points', train: { level: 3 },
      keywords: 'pieges erreurs exponentielle somme produit signe',
      essentiel: `<ul><li>${m(`${ex('a')} + ${ex('b')} ≠ ${ex('a + b')}`)} : seule la règle du produit existe.</li><li>${m(`${ex('x')} &gt; 0`)} : une exponentielle ne s'annule jamais.</li><li>${m(`(${ex('ax + b')})′ = a${ex('ax + b')}`)} : n'oublie pas le facteur a.</li><li>En divisant par un négatif, une inégalité change de sens.</li></ul>`,
      methode: ['Écris chaque étape de calcul d\'exposant.', 'Vérifie le signe des coefficients avant de diviser.', 'Contrôle avec x = 0 : e^0 = 1.'],
      exemple: { enonce: `Trouve l'erreur : « ${m(`${ex(2)} + ${ex(3)} = ${ex(5)}`)} ».`, steps: P(`Faux : ${m(`${ex(2)} × ${ex(3)} = ${ex(5)}`)}, mais une somme ne se simplifie pas.`) },
      erreurs: [{ faux: `${ex('x')} × ${ex('x')} = ${ex('x²')}`, juste: `${ex('x')} × ${ex('x')} = ${ex('2x')}`, pourquoi: 'On additionne les exposants : x + x = 2x.' }],
      exo: { q: `Trouve l'erreur : « ${m(`(${ex('2x')})′ = 2x${ex('2x − 1')}`)} ».`, r: P(`On ne dérive pas comme une puissance : ${m(`(${ex('2x')})′ = 2${ex('2x')}`)}.`) },
      videos: [V('iPlKU7yZyRQ', 'Exercice : résoudre une équation avec exponentielle', 'Pour t\'entraîner sur un exercice corrigé.')],
      search: 'yvan monka exponentielle exercices',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  App.registerChapter({
    id: 'exponentielle',
    levels: { 1: { desc: 'Propriétés algébriques' }, 2: { desc: 'Équations et inéquations' }, 3: { desc: 'Étude complète d\'une fonction' } },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { proprietes: 'proprietes', derivee: 'derivee', equation: 'equations', inequation: 'equations', variations: 'etude' },
    videoQuery: { proprietes: 'propriétés exponentielle', derivee: 'dériver exponentielle', equation: 'équation exponentielle', inequation: 'inéquation exponentielle', variations: 'étude fonction exponentielle' },
    monkaPage: 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#5',
    _test: { genProps, genDerivee, genEquation, genInequation, genEtude },
  });

})();

/* =====================================================================
   CHAPITRE 4 — DÉRIVATION
   Notions : nombre dérivé, tangente, dérivées usuelles, produit et
   quotient, signe de f′ et variations, extremums.
   Les expressions se saisissent sous forme de formules à trous
   (coefficients) ou de valeurs exactes ; tout est calculé avec F.
   ===================================================================== */
(function () {

  /* ---------- Outils ---------- */
  const PR = '′';                                        // prime
  const pw = (q, n) => { let r = new F(1); for (let k = 0; k < n; k++) r = r.mul(q); return r; };
  const txt = f => { f = F.of(f); return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`; };
  const poly = (...cs) => {                               // coefficients du plus haut degré au constant
    const deg = cs.length - 1, mono = d => (d === 0 ? '' : d === 1 ? 'x' : `x${['', '', '²', '³', '⁴'][d]}`);
    return polyTerms(cs.map((c, i) => [c, mono(deg - i)]));
  };
  const evalP = (cs, x) => cs.reduce((acc, c) => acc.mul(x).add(c), new F(0));
  const derivP = cs => { const deg = cs.length - 1; return cs.slice(0, -1).map((c, i) => c * (deg - i)); };
  /* somme de termes « riches » : { k, body } ; body peut être du HTML ; frac: dénominateur */
  function terms(list) {
    let s = '';
    list.filter(t => t.k !== 0).forEach(t => {
      const abs = Math.abs(t.k), neg = t.k < 0;
      const core = t.frac ? fr(abs, t.frac) : t.body ? (abs === 1 ? t.body : abs + t.body) : String(abs);
      s += s === '' ? (neg ? M : '') + core : ` ${neg ? M : '+'} ${core}`;
    });
    return s || '0';
  }
  const R2 = '√';

  /* ---------- Étapes de saisie ---------- */
  /* composants de saisie : ceux du moteur (js/moteur.js, section 20) */
  const rootsPart = (roots, notion = 'variations') => App.ui.rootsPart(roots, { notion });
  /* coefficients de f′ pour un polynôme */
  const derivFormula = (dcs, notion = 'usuelles') => {
    const deg = dcs.length - 1, mono = d => (d === 0 ? '' : d === 1 ? 'x' : `x${['', '', '²', '³'][d]}`);
    const pieces = [`f${PR}(x) =`];
    dcs.forEach((c, i) => { if (i) pieces.push('+'); pieces.push({ expect: new F(c), after: mono(deg - i) }); });
    return formulaPart({ notion, title: `Dérivée`, ask: `Calcule ${m(`f${PR}(x)`)}.`, pieces, answer: `f${PR}(x) = ${poly(...dcs)}`,
      hint: 'Un coefficient négatif s\'écrit avec son signe ; un terme absent vaut 0.' });
  };
  /* racines (ordre libre) */
  /* sens de variation sur chaque intervalle */
  /* quotient : f′(x) = □ / (cx + d)² */
  function quotientPart(num, den) {
    const f = field('?', 'sm');
    const row = el(`<div class="facto-row"><span class="grp">f${PR}(x) =</span><span class="fr"><span class="qnum"></span><span>(${den})²</span></span></div>`);
    row.querySelector('.qnum').append(f.el);
    return {
      notion: 'prodquot', title: 'Dérivée d\'un quotient', keys: ['−'],
      el: body(prompt(`Calcule ${m(`f${PR}(x)`)} et complète.`), row, `<p class="hint">Formule : ${m(`(${fr('u', 'v')})${PR} = ${fr(`u${PR}v − uv${PR}`, 'v²')}`)}</p>`),
      ready: () => f.filled(),
      check() { const v = f.get(); const ok = !!v && v.eq(num); mark(f.input, ok); return ok; },
      answer: () => `f${PR}(x) = ${fr(I(num), `(${den})²`)}`,
      _solve() { f.input.value = String(num); },
    };
  }

  /* ---------- Tableau de variations (x, f′, f) ---------- */

  /* =====================================================================
     GÉNÉRATEURS
     ===================================================================== */
  const nz = (a, b) => { let x; do { x = randInt(a, b); } while (x === 0); return x; };

  /* --- Dérivées usuelles --- */
  function genPoly() {
    const deg4 = Math.random() < 0.3;
    const cs = deg4 ? [pick([1, -1, 2]), nz(-3, 3), randInt(-6, 6), randInt(-9, 9), randInt(-9, 9)] : [nz(-2, 3), randInt(-5, 5), randInt(-9, 9), randInt(-9, 9)];
    return { cs, dcs: derivP(cs) };
  }
  function genMixte() {
    const a = nz(-6, 6), b = pick([2, 4, 6, -2, -4]), c = randInt(-3, 3), d = randInt(-5, 5), x0 = pick([1, 4, 9]);
    const s = Math.sqrt(x0);
    const val = new F(-a, x0 * x0).add(new F(b, 2 * s)).add(c);
    return { a, b, c, d, x0, val, def: terms([{ k: a, frac: 'x' }, { k: b, body: `${R2}x` }, { k: c, body: 'x' }, { k: d }]) };
  }
  /* --- Nombre dérivé (taux d'accroissement) --- */
  function genNombre() {
    if (Math.random() < 0.7) {
      const a = pick([1, -1, 2, -2, 3]), b = randInt(-5, 5), c = randInt(-5, 5), x0 = randInt(-3, 3);
      return { kind: 'quad', a, b, c, x0, cst: 2 * a * x0 + b, val: new F(2 * a * x0 + b) };
    }
    const k = nz(-6, 6), x0 = pick([1, 2, -1, -2, 3]);
    return { kind: 'inv', k, x0, val: new F(-k, x0 * x0) };
  }
  /* --- Tangente --- */
  function genTangente() {
    const kind = pick(['quad', 'quad', 'cubic', 'inv', 'sqrt']);
    let f, fp, def, x0;
    if (kind === 'quad') { const a = pick([1, -1, 2, -2]), b = randInt(-5, 5), c = randInt(-6, 6); x0 = randInt(-3, 3);
      f = x => new F(a * x * x + b * x + c); fp = x => new F(2 * a * x + b); def = poly(a, b, c); }
    else if (kind === 'cubic') { const b = randInt(-4, 4), c = randInt(-5, 5); x0 = randInt(-2, 2);
      f = x => new F(x ** 3 + b * x + c); fp = x => new F(3 * x * x + b); def = poly(1, 0, b, c); }
    else if (kind === 'inv') { const k = nz(-6, 6); x0 = pick([1, 2, -1, -2]);
      f = x => new F(k, x); fp = x => new F(-k, x * x); def = terms([{ k, frac: 'x' }]); }
    else { const k = pick([2, 4, 6]); x0 = pick([1, 4, 9]);
      f = x => new F(k * Math.sqrt(x)); fp = x => new F(k, 2 * Math.sqrt(x)); def = terms([{ k, body: `${R2}x` }]); }
    const y0 = f(x0), m0 = fp(x0), p0 = y0.add(m0.mul(x0).neg());
    return { kind, x0, y0, m0, p0, def };
  }
  /* --- Produit et quotient --- */
  function genProdQuot() {
    const kind = pick(['quot', 'quot', 'prod', 'prodsqrt']);
    if (kind === 'quot') {
      let a, b, c, d; do { a = randInt(1, 3); b = randInt(-5, 5); c = randInt(1, 3); d = nz(-5, 5); } while (a * d - b * c === 0);
      return { kind, a, b, c, d, num: a * d - b * c, den: poly(c, d), def: fr(poly(a, b), poly(c, d)) };
    }
    if (kind === 'prod') {
      const a = nz(-3, 3), b = randInt(-4, 4), c = nz(-2, 3), d = randInt(-5, 5);
      // (ax + b)(cx² + d) → f′(x) = 3ac x² + 2bc x + ad
      return { kind, a, b, c, d, dcs: [3 * a * c, 2 * b * c, a * d], def: `(${poly(a, b)})(${poly(c, 0, d)})` };
    }
    const a = nz(-3, 3), b = randInt(-4, 4), x0 = pick([1, 4, 9]), s = Math.sqrt(x0);
    // (ax + b)√x → f′(x0) = a√x0 + (a x0 + b) / (2√x0)
    return { kind, a, b, x0, val: new F(a * s).add(new F(a * x0 + b, 2 * s)), def: `(${poly(a, b)})${R2}x` };
  }
  /* --- Étude de fonction : degré 2 ou 3, racines de f′ entières --- */
  function genEtude(forceCubic = false) {
    if (forceCubic || Math.random() < 0.65) {
      let x1, x2; do { x1 = randInt(-3, 3); x2 = randInt(-3, 3); } while (x1 >= x2 || (x1 + x2) % 2 !== 0);
      const k = pick([1, -1, 2, -2]), d = randInt(-6, 6);
      const cs = [k, -3 * k * (x1 + x2) / 2, 3 * k * x1 * x2, d];
      const f = x => evalP(cs, x);
      const sens = k > 0 ? ['up', 'down', 'up'] : ['down', 'up', 'down'];
      return { deg: 3, cs, dcs: derivP(cs), roots: [new F(x1), new F(x2)], f, k, d, sens,
        intervals: [`]−∞ ; ${I(x1)}]`, `[${I(x1)} ; ${I(x2)}]`, `[${I(x2)} ; +∞[`],
        max: k > 0 ? { x: x1, y: f(x1) } : { x: x2, y: f(x2) }, min: k > 0 ? { x: x2, y: f(x2) } : { x: x1, y: f(x1) } };
    }
    const a = pick([1, -1, 2, -2, 3]), r = randInt(-4, 4), c = randInt(-6, 6);
    const cs = [a, -2 * a * r, c], f = x => evalP(cs, x);
    return { deg: 2, cs, dcs: derivP(cs), roots: [new F(r)], f, a, sens: a > 0 ? ['down', 'up'] : ['up', 'down'],
      intervals: [`]−∞ ; ${I(r)}]`, `[${I(r)} ; +∞[`], ext: { x: r, y: f(r), kind: a > 0 ? 'min' : 'max' } };
  }
  function etudeTable(e) {
    if (e.deg === 3) {
      const [x1, x2] = e.roots.map(fmt), s = e.k > 0 ? ['+', M, '+'] : [M, '+', M], ar = e.k > 0 ? ['↗', '↘', '↗'] : ['↘', '↗', '↘'];
      return varTable3([M + '∞', '', x1, '', x2, '', '+∞'], ['', s[0], '0', s[1], '0', s[2], ''], ['', ar[0], fmt(e.f(e.roots[0])), ar[1], fmt(e.f(e.roots[1])), ar[2], '']);
    }
    const s = e.a > 0 ? [M, '+'] : ['+', M], ar = e.a > 0 ? ['↘', '↗'] : ['↗', '↘'];
    return varTable3([M + '∞', '', fmt(e.roots[0]), '', '+∞'], ['', s[0], '0', s[1], ''], ['', ar[0], fmt(e.ext.y), ar[1], '']);
  }

  /* =====================================================================
     CORRECTIONS
     ===================================================================== */
  const corrPolyDeriv = (cs, dcs) => step('Dérivée', `<p class="formula">${m(`(x<sup>n</sup>)${PR} = nx<sup>n−1</sup>`)} ; la dérivée d'une constante est 0.</p>` +
    line(`f(x) = ${poly(...cs)}`) + line(`f${PR}(x) = ${poly(...dcs)}`));
  const corrEtude = e => {
    const dcs = e.dcs;
    let s = corrPolyDeriv(e.cs, dcs);
    if (e.deg === 3) {
      s += step('Signe de f′', line(`f${PR}(x) = ${poly(...dcs)} = ${I(3 * e.k)}(x ${e.roots[0].n < 0 ? '+' : M} ${Math.abs(e.roots[0].n)})(x ${e.roots[1].n < 0 ? '+' : M} ${Math.abs(e.roots[1].n)})`.replace('(x − 0)', 'x').replace('(x + 0)', 'x')) +
        P(`${m(`f${PR}`)} s'annule en ${m(fmt(e.roots[0]))} et ${m(fmt(e.roots[1]))} ; c'est un trinôme de coefficient ${m(I(3 * e.k))}, ${e.k > 0 ? 'positif' : 'négatif'} : signe de ce coefficient à l'extérieur des racines.`));
    } else {
      s += step('Signe de f′', line(`f${PR}(x) = ${poly(...dcs)} = 0 ⇔ x = ${fmt(e.roots[0])}`) + P(`${m(`f${PR}`)} est affine, de coefficient ${m(I(dcs[0]))} : ${dcs[0] > 0 ? 'négative puis positive' : 'positive puis négative'}.`));
    }
    s += step('Variations', P(`Si ${m(`f${PR}(x) &gt; 0`)} sur un intervalle, ${m('f')} y est croissante ; si ${m(`f${PR}(x) &lt; 0`)}, décroissante.`) + etudeTable(e));
    return s;
  };
  const corrExtremum = e => step('Extremums', e.deg === 3
    ? P(`Maximum local ${m(fmt(e.max.y))} atteint en ${m(`x = ${I(e.max.x)}`)} ; minimum local ${m(fmt(e.min.y))} atteint en ${m(`x = ${I(e.min.x)}`)}.`) +
      line(`f(${I(e.max.x)}) = ${fmt(e.max.y)} ; f(${I(e.min.x)}) = ${fmt(e.min.y)}`)
    : P(`${m(`f${PR}`)} s'annule en changeant de signe en ${m(fmt(e.ext.x))} : ${m('f')} admet un <b>${e.ext.kind === 'max' ? 'maximum' : 'minimum'}</b> égal à ${m(`f(${I(e.ext.x)}) = ${fmt(e.ext.y)}`)}.`));
  const corrTangente = t => step('Tangente', `<p class="formula">Formule : ${m(`y = f${PR}(a)(x − a) + f(a)`)}</p>` +
    line(`f(${I(t.x0)}) = ${fmt(t.y0)} ; f${PR}(${I(t.x0)}) = ${fmt(t.m0)}`) +
    line(`y = ${fmt(t.m0)}(x ${t.x0 < 0 ? '+' : M} ${Math.abs(t.x0)}) ${t.y0.n < 0 ? M : '+'} ${fmt(t.y0.n < 0 ? t.y0.neg() : t.y0)}`.replace('(x − 0)', 'x')) +
    line(`y = ${fmtLin(t.m0, t.p0)}`));
  function fmtLin(mm, p) {   // mx + p avec fractions
    const parts = [];
    if (mm.n !== 0) parts.push((mm.eq(1) ? '' : mm.eq(-1) ? M : fmt(mm)) + 'x');
    if (p.n !== 0 || !parts.length) parts.push(parts.length ? (p.n < 0 ? `${M} ${fmt(p.neg())}` : `+ ${fmt(p)}`) : fmt(p));
    return parts.join(' ');
  }

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    nombre:     { label: 'Nombre dérivé', art: 'le nombre dérivé',
                  tip: `${m(`f${PR}(a)`)} est la limite du taux d'accroissement ${m(fr('f(a + h) − f(a)', 'h'))} quand ${m('h')} tend vers 0 : simplifie le taux, puis remplace ${m('h')} par 0.` },
    tangente:   { label: 'Tangente', art: 'la tangente',
                  tip: `${m(`y = f${PR}(a)(x − a) + f(a)`)}. Calcule d'abord ${m('f(a)')} et ${m(`f${PR}(a)`)}, puis développe. Le coefficient directeur de la tangente est ${m(`f${PR}(a)`)}.` },
    usuelles:   { label: 'Dérivées usuelles', art: 'les dérivées usuelles',
                  tip: `${m(`(x<sup>n</sup>)${PR} = nx<sup>n−1</sup>`)}, ${m(`(${fr(1, 'x')})${PR} = −${fr(1, 'x²')}`)}, ${m(`(${R2}x)${PR} = ${fr(1, `2${R2}x`)}`)}, et la dérivée d'une constante est 0. On dérive une somme terme à terme.` },
    prodquot:   { label: 'Produit et quotient', art: 'les dérivées de produits et quotients',
                  tip: `${m(`(uv)${PR} = u${PR}v + uv${PR}`)} et ${m(`(${fr('u', 'v')})${PR} = ${fr(`u${PR}v − uv${PR}`, 'v²')}`)}. Écris d'abord ${m('u')}, ${m(`u${PR}`)}, ${m('v')}, ${m(`v${PR}`)}.` },
    variations: { label: 'Variations', art: 'les variations',
                  tip: `Étudie le signe de ${m(`f${PR}`)} : ${m(`f${PR} &gt; 0`)} ⇒ ${m('f')} croissante ; ${m(`f${PR} &lt; 0`)} ⇒ décroissante. Pour un trinôme ${m(`f${PR}`)}, signe de ${m('a')} à l'extérieur des racines.` },
    extremum:   { label: 'Extremums', art: 'les extremums',
                  tip: `Un extremum local se trouve où ${m(`f${PR}`)} s'annule <b>en changeant de signe</b> : + puis − → maximum ; − puis + → minimum. Sa valeur est ${m('f(a)')}.` },
  };

  /* =====================================================================
     CONSTRUCTION DES EXERCICES
     ===================================================================== */
  const fx = def => `<span class="eq">f(x) = ${def}</span>`;
  function usuellesExercise() {
    if (Math.random() < 0.6) {
      const g = genPoly();
      return { tag: 'Dériver', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div>${fx(poly(...g.cs))}`,
        parts: [derivFormula(g.dcs)], correction: corrPolyDeriv(g.cs, g.dcs) };
    }
    const g = genMixte();
    return { tag: 'Dériver', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ]0 ; +∞[ par :</p></div>${fx(g.def)}`,
      parts: [numPart({ notion: 'usuelles', title: 'Nombre dérivé', ask: `Calcule ${m(`f${PR}(${g.x0})`)}.`, fields: [{ label: `f${PR}(${g.x0}) =`, expect: g.val }] })],
      correction: step('Dérivée', `<p class="formula">${m(`(${fr(1, 'x')})${PR} = −${fr(1, 'x²')}`)}, ${m(`(${R2}x)${PR} = ${fr(1, `2${R2}x`)}`)}, ${m(`(x)${PR} = 1`)}, constante → 0.</p>` +
        line(`f${PR}(x) = ${terms([{ k: -g.a, frac: 'x²' }, { k: g.b / 2, frac: `${R2}x` }, { k: g.c }])}`) +
        line(`f${PR}(${g.x0}) = ${terms([{ k: -g.a, frac: g.x0 * g.x0 }, { k: g.b / 2, frac: Math.sqrt(g.x0) }, { k: g.c }])} = ${fmt(g.val)}`)) };
  }
  function nombreExercise() {
    const g = genNombre();
    if (g.kind === 'quad') {
      const def = poly(g.a, g.b, g.c);
      return { tag: 'Nombre dérivé', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par ${m(`f(x) = ${def}`)} et ${m('h ≠ 0')}.</p></div>`,
        parts: [
          formulaPart({ notion: 'nombre', title: 'Taux d\'accroissement', ask: `Simplifie le taux d'accroissement de ${m('f')} entre ${m(I(g.x0))} et ${m(`${I(g.x0)} + h`)}.`,
            pieces: [`${fr(`f(${I(g.x0)} + h) − f(${I(g.x0)})`, 'h')} =`, { expect: new F(g.cst) }, '+', { expect: new F(g.a), after: 'h' }], answer: terms([{ k: g.cst }, { k: g.a, body: 'h' }]) }),
          numPart({ notion: 'nombre', title: 'Nombre dérivé', ask: `Déduis-en ${m(`f${PR}(${I(g.x0)})`)}.`, fields: [{ label: `f${PR}(${I(g.x0)}) =`, expect: g.val }], hint: null }),
        ],
        correction: step('Taux d\'accroissement', line(`f(${I(g.x0)} + h) = ${g.a === 1 ? '' : g.a === -1 ? M : g.a}(${I(g.x0)} + h)² ${g.b < 0 ? M : '+'} ${Math.abs(g.b)}(${I(g.x0)} + h) ${g.c < 0 ? M : '+'} ${Math.abs(g.c)}`) +
          line(`f(${I(g.x0)} + h) − f(${I(g.x0)}) = ${terms([{ k: g.cst, body: 'h' }, { k: g.a, body: 'h²' }])}`) +
          line(`${fr(`f(${I(g.x0)} + h) − f(${I(g.x0)})`, 'h')} = ${terms([{ k: g.cst }, { k: g.a, body: 'h' }])}`)) +
          step('Limite', P(`Quand ${m('h')} tend vers 0, le taux tend vers ${m(I(g.cst))} : ${m(`f${PR}(${I(g.x0)}) = ${I(g.cst)}`)}.`)),
      };
    }
    return { tag: 'Nombre dérivé', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ* par ${m(`f(x) = ${terms([{ k: g.k, frac: 'x' }])}`)}.</p></div>`,
      parts: [numPart({ notion: 'nombre', title: 'Nombre dérivé', ask: `À l'aide du taux d'accroissement, détermine ${m(`f${PR}(${I(g.x0)})`)}.`, fields: [{ label: `f${PR}(${I(g.x0)}) =`, expect: g.val }] })],
      correction: step('Taux d\'accroissement', line(`${fr(`f(${I(g.x0)} + h) − f(${I(g.x0)})`, 'h')} = ${fr(`${fr(g.k, `${I(g.x0)} + h`)} − ${fr(g.k, I(g.x0))}`, 'h')} = ${fr(I(-g.k), `${I(g.x0)}(${I(g.x0)} + h)`)}`) +
        P(`Quand ${m('h')} tend vers 0 : ${m(`f${PR}(${I(g.x0)}) = ${fr(I(-g.k), g.x0 * g.x0)} = ${fmt(g.val)}`)}.`)) };
  }
  function tangenteExercise() {
    const t = genTangente();
    const dom = t.kind === 'inv' ? 'ℝ*' : t.kind === 'sqrt' ? '[0 ; +∞[' : 'ℝ';
    return { tag: 'Tangente', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ${m(dom)} par :</p></div>${fx(t.def)}<p class="sub">On cherche la tangente à la courbe au point d'abscisse ${m(`a = ${I(t.x0)}`)}.</p>`,
      parts: [
        numPart({ notion: 'tangente', title: 'Valeurs en a', ask: `Calcule ${m(`f(${I(t.x0)})`)} et ${m(`f${PR}(${I(t.x0)})`)}.`, fields: [{ label: `f(${I(t.x0)}) =`, expect: t.y0 }, { label: `f${PR}(${I(t.x0)}) =`, expect: t.m0 }] }),
        formulaPart({ notion: 'tangente', title: 'Équation', ask: 'Donne l\'équation réduite de la tangente.', pieces: ['y =', { expect: t.m0, after: 'x' }, '+', { expect: t.p0 }], answer: `y = ${fmtLin(t.m0, t.p0)}` }),
      ],
      correction: corrTangente(t) };
  }
  function prodquotExercise() {
    const g = genProdQuot();
    if (g.kind === 'quot') return { tag: 'Quotient', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur son ensemble de définition par :</p></div>${fx(g.def)}`,
      parts: [quotientPart(g.num, g.den)],
      correction: step('Dérivée d\'un quotient', line(`u = ${poly(g.a, g.b)} ; u${PR} = ${g.a} ; v = ${g.den} ; v${PR} = ${g.c}`) +
        line(`f${PR}(x) = ${fr(`${g.a}(${g.den}) − (${poly(g.a, g.b)}) × ${g.c}`, `(${g.den})²`)} = ${fr(I(g.num), `(${g.den})²`)}`)) };
    if (g.kind === 'prod') return { tag: 'Produit', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div>${fx(g.def)}`,
      parts: [derivFormula(g.dcs, 'prodquot')],
      correction: step('Dérivée d\'un produit', line(`u = ${poly(g.a, g.b)} ; u${PR} = ${g.a} ; v = ${poly(g.c, 0, g.d)} ; v${PR} = ${poly(2 * g.c, 0)}`) +
        line(`f${PR}(x) = ${g.a}(${poly(g.c, 0, g.d)}) + (${poly(g.a, g.b)}) × ${poly(2 * g.c, 0)}`) + line(`f${PR}(x) = ${poly(...g.dcs)}`)) };
    return { tag: 'Produit', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ]0 ; +∞[ par :</p></div>${fx(g.def)}`,
      parts: [numPart({ notion: 'prodquot', title: 'Nombre dérivé', ask: `Calcule ${m(`f${PR}(${g.x0})`)}.`, fields: [{ label: `f${PR}(${g.x0}) =`, expect: g.val }] })],
      correction: step('Dérivée d\'un produit', line(`u = ${poly(g.a, g.b)} ; u${PR} = ${g.a} ; v = ${R2}x ; v${PR} = ${fr(1, `2${R2}x`)}`) +
        line(`f${PR}(x) = ${g.a}${R2}x + ${fr(poly(g.a, g.b), `2${R2}x`)}`) +
        line(`f${PR}(${g.x0}) = ${g.a} × ${Math.sqrt(g.x0)} + ${fr(I(g.a * g.x0 + g.b), `2 × ${Math.sqrt(g.x0)}`)} = ${fmt(g.val)}`)) };
  }
  function variationsExercise() {
    const e = genEtude();
    return { tag: 'Variations', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div>${fx(poly(...e.cs))}`,
      parts: [derivFormula(e.dcs), rootsPart(e.roots), variationsPart(e.intervals, e.sens)], correction: corrEtude(e) };
  }
  function extremumParts(e) {
    if (e.deg === 3) return [
      numPart({ notion: 'extremum', title: 'Maximum local', ask: 'Donne le maximum local de f et la valeur où il est atteint.', fields: [{ label: 'x =', expect: new F(e.max.x) }, { label: 'f(x) =', expect: e.max.y }], hint: null }),
      numPart({ notion: 'extremum', title: 'Minimum local', ask: 'Donne le minimum local de f et la valeur où il est atteint.', fields: [{ label: 'x =', expect: new F(e.min.x) }, { label: 'f(x) =', expect: e.min.y }], hint: null }),
    ];
    const c = choice([{ v: 'max', label: 'Maximum' }, { v: 'min', label: 'Minimum' }]);
    return [
      { notion: 'extremum', title: 'Nature', el: body(prompt('f admet-elle un maximum ou un minimum ?'), c.el), ready: () => c.value !== null, check: () => c.grade(e.ext.kind),
        answer: () => (e.ext.kind === 'max' ? 'Un maximum' : 'Un minimum'), _solve() { [...c.el.querySelectorAll('.pill')].find(b => b.dataset.v === e.ext.kind).click(); } },
      numPart({ notion: 'extremum', title: 'Valeur', ask: 'Où est-il atteint, et que vaut-il ?', fields: [{ label: 'x =', expect: new F(e.ext.x) }, { label: 'f(x) =', expect: e.ext.y }], hint: null }),
    ];
  }
  function extremumExercise() {
    const e = genEtude();
    return { tag: 'Extremums', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div>${fx(poly(...e.cs))}<p class="sub">On donne ${m(`f${PR}(x) = ${poly(...e.dcs)}`)}.</p>`,
      parts: [rootsPart(e.roots, 'extremum'), ...extremumParts(e)], correction: corrEtude(e) + corrExtremum(e) };
  }
  function etudeExercise() {
    const e = genEtude(true);
    const t = { x0: 0, y0: e.f(0), m0: new F(e.dcs[2]), p0: e.f(0) };
    return { tag: 'Étude complète', statement: `<div class="ctx"><p>Soit ${m('f')} définie sur ℝ par :</p></div>${fx(poly(...e.cs))}`,
      parts: [derivFormula(e.dcs), rootsPart(e.roots), variationsPart(e.intervals, e.sens), ...extremumParts(e),
        formulaPart({ notion: 'tangente', title: 'Tangente en 0', ask: `Donne l'équation de la tangente à la courbe au point d'abscisse 0.`, pieces: ['y =', { expect: t.m0, after: 'x' }, '+', { expect: t.p0 }], answer: `y = ${fmtLin(t.m0, t.p0)}` })],
      correction: corrEtude(e) + corrExtremum(e) + corrTangente(t) };
  }

  function buildExercise(cfg) {
    const n = cfg.notion;
    let ex;
    if (!n) ex = cfg.level === 1 ? usuellesExercise() : cfg.level === 2 ? (Math.random() < 0.5 ? tangenteExercise() : prodquotExercise()) : etudeExercise();
    else ex = { nombre: nombreExercise, tangente: tangenteExercise, usuelles: usuellesExercise, prodquot: prodquotExercise, variations: variationsExercise, extremum: extremumExercise }[n]();
    ex.results = ex.parts.map(() => null);
    return ex;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés)
     ===================================================================== */
  const BAC = [
    {
      id: 'polynome', title: 'Étude d\'une fonction polynôme', duration: 60,
      tags: ['Dérivée', 'Variations', 'Tangente'],
      intro: P(`On considère la fonction ${m('f')} définie sur ${m('[−2 ; 5]')} par :`) + `<span class="eqblock">f(x) = x³ − 3x² − 9x + 5</span>`,
      questions: [
        { num: '1', pts: 3, topic: 'Dérivée', notion: 'usuelles', q: `Calcule ${m(`f${PR}(x)`)}.`, corr: line(`f${PR}(x) = 3x² − 6x − 9`), method: ['Dérive terme à terme : (x³)′ = 3x², (x²)′ = 2x.'] },
        { num: '2', pts: 3, topic: 'Signe de f′', notion: 'variations', q: `Montre que ${m(`f${PR}(x) = 3(x + 1)(x − 3)`)}, puis étudie son signe.`,
          corr: line(`3(x + 1)(x − 3) = 3(x² − 2x − 3) = 3x² − 6x − 9`) + P(`Trinôme de coefficient 3 &gt; 0, de racines −1 et 3 : positif à l'extérieur des racines, négatif entre.`),
          method: ['Développe la forme proposée pour vérifier.', 'Signe d\'un trinôme : signe de a à l\'extérieur des racines.'] },
        { num: '3', pts: 4, topic: 'Variations', notion: 'variations', q: `Dresse le tableau de variations de ${m('f')} sur ${m('[−2 ; 5]')}.`,
          corr: line('f(−2) = 3 ; f(−1) = 10 ; f(3) = −22 ; f(5) = 10') +
            varTable3(['−2', '', '−1', '', '3', '', '5'], ['', '+', '0', M, '0', '+', ''], ['3', '↗', '10', '↘', `${M}22`, '↗', '10']),
          method: ['Reporte le signe de f′ dans le tableau.', 'Calcule f aux bornes et aux valeurs où f′ s\'annule.'] },
        { num: '4', pts: 3, topic: 'Extremums', notion: 'extremum', q: `Donne les extremums locaux de ${m('f')}.`,
          corr: P(`Maximum local ${m('10')} en ${m('x = −1')} ; minimum local ${m('−22')} en ${m('x = 3')}.`), method: ['Là où f′ s\'annule en changeant de signe.'] },
        { num: '5', pts: 4, topic: 'Tangente', notion: 'tangente', q: `Détermine l'équation de la tangente à la courbe au point d'abscisse 0.`,
          corr: line(`f(0) = 5 ; f${PR}(0) = −9`) + line('y = −9(x − 0) + 5 = −9x + 5'), method: ['y = f′(a)(x − a) + f(a) avec a = 0.'] },
        { num: '6', pts: 3, topic: 'Inégalité', notion: 'variations', q: `Montre que pour tout ${m('x ∈ [−2 ; 5]')}, ${m('f(x) ≤ 10')}.`,
          corr: P(`D'après le tableau, le maximum de ${m('f')} sur ${m('[−2 ; 5]')} vaut 10 (atteint en −1 et en 5). Donc ${m('f(x) ≤ 10')}.`), method: ['Lis le plus grand nombre de la ligne de f dans le tableau.'] },
      ],
    },
    {
      id: 'boite', title: 'La boîte sans couvercle', duration: 60,
      tags: ['Optimisation', 'Produit', 'Variations'],
      intro: P(`Dans un carré de carton de 12 cm de côté, on découpe aux quatre coins un carré de côté ${m('x')} cm, puis on replie les bords pour former une boîte sans couvercle.`),
      questions: [
        { num: '1', pts: 3, topic: 'Modélisation', notion: null, q: `Justifie que ${m('x ∈ ]0 ; 6[')} et que le volume vaut ${m('V(x) = x(12 − 2x)²')}.`,
          corr: P(`Le fond est un carré de côté ${m('12 − 2x')} (on retire x de chaque côté), la hauteur est ${m('x')}. Il faut ${m('x &gt; 0')} et ${m('12 − 2x &gt; 0')}, soit ${m('x &lt; 6')}.`),
          method: ['Fais un schéma du patron.', 'Volume d\'un pavé = aire du fond × hauteur.'], rappel: 'Modéliser : exprimer la grandeur cherchée en fonction de x, et donner l\'intervalle où x a un sens.' },
        { num: '2', pts: 5, topic: 'Dérivée d\'un produit', notion: 'prodquot', q: `Montre que ${m(`V${PR}(x) = (12 − 2x)(12 − 6x)`)}.`,
          corr: line(`u = x ; u${PR} = 1 ; v = (12 − 2x)² ; v${PR} = 2 × (−2)(12 − 2x) = −4(12 − 2x)`) +
            line(`V${PR}(x) = (12 − 2x)² − 4x(12 − 2x) = (12 − 2x)(12 − 2x − 4x) = (12 − 2x)(12 − 6x)`),
          method: ['(uv)′ = u′v + uv′.', 'Pour v = (12 − 2x)², développe ou utilise (w²)′ = 2ww′.', 'Factorise par (12 − 2x).'] },
        { num: '3', pts: 5, topic: 'Variations', notion: 'variations', q: `Étudie le signe de ${m(`V${PR}(x)`)} sur ${m(']0 ; 6[')} et dresse le tableau de variations.`,
          corr: P(`Sur ${m(']0 ; 6[')}, ${m('12 − 2x &gt; 0')} ; ${m('12 − 6x')} est positif pour ${m('x &lt; 2')}, négatif pour ${m('x &gt; 2')}.`) +
            varTable3(['0', '', '2', '', '6'], ['', '+', '0', M, ''], ['', '↗', '128', '↘', '']),
          method: ['Étudie le signe de chaque facteur.', 'V(2) = 2 × 8² = 128.'] },
        { num: '4', pts: 4, topic: 'Optimisation', notion: 'extremum', q: 'Quelle valeur de x donne le volume maximal ? Quel est ce volume ?',
          corr: P(`Maximum en ${m('x = 2')} : ${m('V(2) = 2 × 8² = 128')} cm³.`), method: ['Le maximum est là où V′ passe de + à −.'] },
        { num: '5', pts: 3, topic: 'Interprétation', notion: null, q: 'Quelles sont alors les dimensions de la boîte ?',
          corr: P('Fond carré de 8 cm de côté, hauteur 2 cm.'), method: ['Remplace x = 2 dans 12 − 2x.'], rappel: 'Revenir à la situation : donner les dimensions concrètes.' },
      ],
    },
    {
      id: 'quotient', title: 'Une fonction quotient', duration: 60,
      tags: ['Quotient', 'Tangente', 'Variations'],
      intro: P(`On considère la fonction ${m('f')} définie sur ${m(']1 ; +∞[')} par ${m(`f(x) = ${fr('2x + 1', 'x − 1')}`)}.`),
      questions: [
        { num: '1', pts: 5, topic: 'Dérivée d\'un quotient', notion: 'prodquot', q: `Montre que ${m(`f${PR}(x) = ${fr(-3, '(x − 1)²')}`)}.`,
          corr: line(`u = 2x + 1 ; u${PR} = 2 ; v = x − 1 ; v${PR} = 1`) + line(`f${PR}(x) = ${fr('2(x − 1) − (2x + 1) × 1', '(x − 1)²')} = ${fr('−3', '(x − 1)²')}`), method: ['(u/v)′ = (u′v − uv′)/v².', 'Attention au signe moins devant (2x + 1).'] },
        { num: '2', pts: 3, topic: 'Variations', notion: 'variations', q: `Déduis-en le sens de variation de ${m('f')}.`,
          corr: P(`${m('(x − 1)² &gt; 0')} donc ${m(`f${PR}(x) &lt; 0`)} : ${m('f')} est <b>décroissante</b> sur ${m(']1 ; +∞[')}.`), method: ['Signe du numérateur (−3) et du dénominateur (un carré).'] },
        { num: '3', pts: 4, topic: 'Tangente', notion: 'tangente', q: 'Détermine l\'équation de la tangente au point d\'abscisse 2.',
          corr: line(`f(2) = 5 ; f${PR}(2) = −3`) + line('y = −3(x − 2) + 5 = −3x + 11'), method: ['Calcule f(2) et f′(2).', 'y = f′(a)(x − a) + f(a).'] },
        { num: '4', pts: 5, topic: 'Tangente parallèle', notion: 'tangente', q: `En quel point la tangente est-elle parallèle à la droite d'équation ${m(`y = −${fr(3, 4)}x`)} ?`,
          corr: line(`f${PR}(x) = −${fr(3, 4)} ⇔ (x − 1)² = 4 ⇔ x − 1 = 2 (car x &gt; 1) ⇔ x = 3`) + P(`Au point ${m(`(3 ; ${fr(7, 2)})`)}.`),
          method: ['Deux droites parallèles ont le même coefficient directeur.', 'Résous f′(x) = −3/4 sur ]1 ; +∞[.'] },
        { num: '5', pts: 3, topic: 'Calcul', notion: null, q: `Résous ${m('f(x) = 3')} sur ${m(']1 ; +∞[')}.`,
          corr: line('2x + 1 = 3(x − 1) ⇔ 2x + 1 = 3x − 3 ⇔ x = 4'), method: ['Multiplie par x − 1 (non nul sur l\'intervalle).'], rappel: 'Pour une équation avec un quotient : vérifie que le dénominateur ne s\'annule pas, puis multiplie.' },
      ],
    },
    {
      id: 'benefice', title: 'Le bénéfice d\'une usine', duration: 60,
      tags: ['Économie', 'Variations', 'Tangente'],
      intro: P(`Une usine produit ${m('x')} centaines d'objets par jour, avec ${m('x ∈ [0 ; 9]')}. Le coût de production, en milliers d'euros, est ${m('C(x) = x³ − 9x² + 30x')}. Chaque centaine d'objets est vendue 30 000 €.`),
      questions: [
        { num: '1', pts: 3, topic: 'Modélisation', notion: null, q: `Montre que le bénéfice est ${m('B(x) = −x³ + 9x²')}.`,
          corr: line('B(x) = 30x − (x³ − 9x² + 30x) = −x³ + 9x²'), method: ['Bénéfice = recette − coût, recette = 30x.'], rappel: 'Bénéfice = recette − coût.' },
        { num: '2', pts: 3, topic: 'Dérivée', notion: 'usuelles', q: `Calcule ${m(`B${PR}(x)`)} et factorise-la.`, corr: line(`B${PR}(x) = −3x² + 18x = −3x(x − 6)`), method: ['Dérive, puis factorise par −3x.'] },
        { num: '3', pts: 5, topic: 'Variations', notion: 'variations', q: `Dresse le tableau de variations de ${m('B')} sur ${m('[0 ; 9]')}.`,
          corr: varTable3(['0', '', '6', '', '9'], ['0', '+', '0', M, ''], ['0', '↗', '108', '↘', '0']) + P('B(0) = 0 ; B(6) = 108 ; B(9) = 0.'),
          method: ['Signe de −3x(x − 6) : trinôme de coefficient −3, racines 0 et 6.', 'Calcule B aux bornes et en 6.'] },
        { num: '4', pts: 3, topic: 'Extremum', notion: 'extremum', q: 'Quelle production maximise le bénéfice ? Quel est ce bénéfice ?', corr: P('600 objets ; bénéfice maximal 108 000 €.'), method: ['Le maximum de B est atteint en x = 6.', 'Attention aux unités.'] },
        { num: '5', pts: 3, topic: 'Nombre dérivé', notion: 'nombre', q: `Calcule ${m(`C${PR}(5)`)}. (Le coût marginal approche le coût d'une centaine supplémentaire.)`,
          corr: line(`C${PR}(x) = 3x² − 18x + 30 ; C${PR}(5) = 75 − 90 + 30 = 15`) + P('Environ 15 000 € pour passer de 500 à 600 objets.'), method: ['Dérive C, puis remplace x par 5.'] },
        { num: '6', pts: 3, topic: 'Tangente', notion: 'tangente', q: `Équation de la tangente à la courbe de ${m('C')} au point d'abscisse 3 ?`,
          corr: line(`C(3) = 36 ; C${PR}(3) = 3`) + line('y = 3(x − 3) + 36 = 3x + 27'), method: ['y = C′(3)(x − 3) + C(3).'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos relevées sur maths-et-tiques.fr, section #4, vérifiées)
     ===================================================================== */
  const COURS = [
    {
      id: 'nombre', title: 'Le nombre dérivé', short: 'Taux d\'accroissement et limite', train: { notion: 'nombre' },
      keywords: 'nombre derive taux accroissement limite h tend vers 0 derivable',
      essentiel: fbox('Taux d\'accroissement', fr('f(a + h) − f(a)', 'h')) +
        fbox('Nombre dérivé', `f${PR}(a) = lim<sub>h→0</sub> ${fr('f(a + h) − f(a)', 'h')}`, `Si cette limite existe et est finie, ${m('f')} est <b>dérivable</b> en ${m('a')}.`),
      methode: ['Calcule f(a + h) en développant.', 'Calcule f(a + h) − f(a) : les termes sans h disparaissent.', 'Divise par h et simplifie.', 'Fais tendre h vers 0.'],
      exemple: { enonce: `${m('f(x) = x²')} en ${m('a = 3')}.`, steps: line(`${fr('(3 + h)² − 9', 'h')} = ${fr('6h + h²', 'h')} = 6 + h`) + P(`Quand ${m('h')} tend vers 0 : ${m(`f${PR}(3) = 6`)}.`) },
      erreurs: [{ faux: '(3 + h)² = 9 + h²', juste: '(3 + h)² = 9 + 6h + h²', pourquoi: 'Identité remarquable : n\'oublie pas le double produit.' }],
      exo: { q: `${m('f(x) = 2x²')} : calcule ${m(`f${PR}(1)`)} avec le taux d'accroissement.`, r: line(`${fr('2(1 + h)² − 2', 'h')} = 4 + 2h`) + P(`${m(`f${PR}(1) = 4`)}`) },
      videos: [V('UmT0Gov6yyE', 'Calculer le nombre dérivé (1)', 'Avec le taux d\'accroissement.'), V('Iv5_mw1EYBE', 'Calculer le nombre dérivé (2)', 'Un deuxième exemple.'), V('5J97eYCh1m4', 'Exercice : calculer le nombre dérivé', 'Un exercice corrigé (niveau 1).')],
      search: 'yvan monka nombre dérivé',
    },
    {
      id: 'tangente', title: 'La tangente', short: 'y = f′(a)(x − a) + f(a)', train: { notion: 'tangente' },
      keywords: 'tangente equation coefficient directeur droite courbe point',
      essentiel: fbox('Équation de la tangente en a', `y = f${PR}(a)(x − a) + f(a)`, `Son coefficient directeur est ${m(`f${PR}(a)`)}. Tangente horizontale ⇔ ${m(`f${PR}(a) = 0`)}.`),
      methode: ['Calcule f(a).', 'Calcule f′(x), puis f′(a).', 'Remplace dans la formule.', 'Développe pour obtenir y = mx + p.'],
      exemple: { enonce: `${m('f(x) = x² − 3x')} en ${m('a = 2')}.`, steps: line(`f(2) = −2 ; f${PR}(x) = 2x − 3 ; f${PR}(2) = 1`) + line('y = 1(x − 2) − 2 = x − 4') },
      erreurs: [{ faux: `y = f${PR}(a)(x + a) + f(a)`, juste: `y = f${PR}(a)(x − a) + f(a)`, pourquoi: 'C\'est x − a. Si a = −2, on obtient x + 2.' }, { faux: `y = f(a)(x − a) + f${PR}(a)`, juste: `y = f${PR}(a)(x − a) + f(a)`, pourquoi: 'Le coefficient directeur est le nombre dérivé.' }],
      exo: { q: `${m('f(x) = x³')} : tangente en ${m('a = 1')} ?`, r: line(`f(1) = 1 ; f${PR}(1) = 3 ; y = 3(x − 1) + 1 = 3x − 2`) },
      videos: [V('fKEGoo50Xmo', 'Déterminer une équation de tangente', 'La méthode sur un exemple.'), V('bELc3OM9osQ', 'Déterminer l\'équation de la tangente (2)', 'Un deuxième exemple.'), V('Jj0ql6-o2Uo', 'Démonstration : équation de la tangente', 'D\'où vient la formule.'), V('9tWt9x4P3t0', 'Exercice : tangente horizontale', 'Trouver où f′(a) = 0.')],
      search: 'yvan monka équation tangente',
    },
    {
      id: 'usuelles', title: 'Dérivées usuelles', short: 'Le tableau à connaître', train: { notion: 'usuelles' },
      keywords: 'derivees usuelles x puissance n inverse racine carree constante somme',
      essentiel: `<div class="tw"><table class="signs"><tr><th>f(x)</th><td>k</td><td>x</td><td>x²</td><td>x<sup>n</sup></td><td>${fr(1, 'x')}</td><td>${R2}x</td></tr>
        <tr><th>f${PR}(x)</th><td>0</td><td>1</td><td>2x</td><td>nx<sup>n−1</sup></td><td>−${fr(1, 'x²')}</td><td>${fr(1, `2${R2}x`)}</td></tr></table></div>` +
        fbox('Somme et multiple', `(u + v)${PR} = u${PR} + v${PR} &nbsp; ; &nbsp; (ku)${PR} = ku${PR}`),
      methode: ['Repère chaque terme de la somme.', 'Dérive chaque terme avec le tableau.', 'Garde les coefficients devant.'],
      exemple: { enonce: `${m(`f(x) = 4x³ − 5x² + ${fr(3, 'x')}`)}.`, steps: line(`f${PR}(x) = 12x² − 10x − ${fr(3, 'x²')}`) },
      erreurs: [{ faux: '(x³)′ = 3x³', juste: '(x³)′ = 3x²', pourquoi: 'On abaisse l\'exposant d\'une unité.' }, { faux: '(7)′ = 7', juste: '(7)′ = 0', pourquoi: 'Une constante a une dérivée nulle.' }],
      exo: { q: `Dérive ${m(`f(x) = 2x⁴ − x + 6${R2}x`)}.`, r: line(`f${PR}(x) = 8x³ − 1 + ${fr(3, `${R2}x`)}`) },
      videos: [V('9Mann4wOGJA', 'Dériver les fonctions usuelles', 'Le tableau des dérivées en action.'), V('ehHoLK98Ht0', 'Dériver une fonction (1)', 'Premier exemple guidé.'), V('1fOGueiO_zk', 'Dériver une fonction (2)', 'Deuxième exemple guidé.'), V('-nRmE8yFSSg', 'Démonstration : dérivée de la fonction carré', 'Pourquoi (x²)′ = 2x.')],
      search: 'yvan monka dérivées usuelles',
    },
    {
      id: 'operations', title: 'Produit, quotient, f(ax + b)', short: 'Les formules de dérivation', train: { notion: 'prodquot' },
      keywords: 'produit quotient uv u/v derivee composee ax+b formule',
      essentiel: fbox('Produit', `(uv)${PR} = u${PR}v + uv${PR}`) + fbox('Quotient', `(${fr('u', 'v')})${PR} = ${fr(`u${PR}v − uv${PR}`, 'v²')}`) +
        fbox('Fonction composée', `(f(ax + b))${PR} = a f${PR}(ax + b)`, `Par exemple ${m(`((3x − 1)²)${PR} = 3 × 2(3x − 1) = 6(3x − 1)`)}.`),
      methode: ['Écris u, u′, v, v′ sur une ligne.', 'Applique la formule sans simplifier.', 'Développe et réduis, ou factorise si c\'est utile pour le signe.'],
      exemple: { enonce: `${m(`f(x) = ${fr('x + 2', '2x − 1')}`)}.`, steps: line(`u${PR} = 1 ; v${PR} = 2`) + line(`f${PR}(x) = ${fr('(2x − 1) − 2(x + 2)', '(2x − 1)²')} = ${fr(-5, '(2x − 1)²')}`) },
      erreurs: [{ faux: `(uv)${PR} = u${PR}v${PR}`, juste: `(uv)${PR} = u${PR}v + uv${PR}`, pourquoi: 'La dérivée d\'un produit n\'est pas le produit des dérivées.' },
        { faux: `(${fr('u', 'v')})${PR} = ${fr(`uv${PR} − u${PR}v`, 'v²')}`, juste: `${fr(`u${PR}v − uv${PR}`, 'v²')}`, pourquoi: 'L\'ordre compte : u′v en premier.' }],
      exo: { q: `Dérive ${m('f(x) = (x² + 1)(2x − 3)')}.`, r: line(`f${PR}(x) = 2x(2x − 3) + 2(x² + 1) = 6x² − 6x + 2`) },
      videos: [V('OMsZNNIIdrw', 'Dériver une fonction (3)', 'Un exemple guidé de dérivation.'), V('jOuC7aq3YkM', 'Dériver une fonction (4)', 'Un autre exemple guidé.'), V('-MfEczGz_6Y', 'Dériver une fonction (5)', 'Un dernier exemple guidé.'), V('PI4A8TLGnxE', 'Démonstration : (uv)′ = u′v + uv′', 'La preuve de la formule du produit.')],
      search: 'yvan monka dérivée produit quotient',
    },
    {
      id: 'variations', title: 'Signe de f′ et variations', short: 'Du signe de la dérivée au tableau', train: { notion: 'variations' },
      keywords: 'variations signe derivee croissante decroissante tableau de variations',
      essentiel: fbox('Théorème', `f${PR} &gt; 0 sur I ⇒ f croissante sur I`, `${m(`f${PR} &lt; 0`)} sur I ⇒ f décroissante sur I.`) +
        varTable3([M + '∞', '', '−1', '', '1', '', '+∞'], ['', '+', '0', M, '0', '+', ''], ['', '↗', '2', '↘', `${M}2`, '↗', '']) + P(`Exemple : ${m('f(x) = x³ − 3x')}, ${m(`f${PR}(x) = 3(x − 1)(x + 1)`)}.`),
      methode: ['Calcule f′(x).', 'Factorise f′ ou trouve ses racines.', 'Étudie le signe de f′ (tableau de signes).', 'Reporte les flèches et calcule les valeurs de f.'],
      exemple: { enonce: `${m('f(x) = x² − 4x + 1')}.`, steps: line(`f${PR}(x) = 2x − 4 = 0 ⇔ x = 2`) + P(`${m(`f${PR} &lt; 0`)} avant 2, ${m(`f${PR} &gt; 0`)} après : f décroissante puis croissante, minimum ${m('f(2) = −3')}.`) },
      erreurs: [{ faux: 'f′ croissante ⇒ f positive', juste: 'f′ positive ⇒ f croissante', pourquoi: 'C\'est le signe de f′ qui donne le sens de variation de f.' }],
      exo: { q: `${m('f(x) = −x² + 6x')} : variations ?`, r: line(`f${PR}(x) = −2x + 6 : positive pour x &lt; 3, négative après`) + P('Croissante sur ]−∞ ; 3], décroissante sur [3 ; +∞[.') },
      videos: [V('dPIlTNyBCiw', 'Comprendre : signe de la dérivée ↔ variations', 'Le lien entre f′ et le sens de variation.'), V('23_Ba3N0fu4', 'Étudier les variations d\'une fonction', 'La méthode complète.'), V('5NrV-TXme_8', 'Variations d\'une fonction rationnelle', 'Le cas d\'un quotient.'), V('EXTobPZzORo', 'Exercice : variations d\'une fonction', 'Un exercice corrigé (niveau 1).')],
      search: 'yvan monka variations fonction dérivée',
    },
    {
      id: 'extremums', title: 'Les extremums', short: 'Maximum et minimum locaux', train: { notion: 'extremum' },
      keywords: 'extremum maximum minimum local f prime s annule change de signe',
      essentiel: fbox('Théorème', `f${PR}(a) = 0 en changeant de signe ⇒ extremum en a`, `+ puis − : <b>maximum</b> ; − puis + : <b>minimum</b>. Sa valeur est ${m('f(a)')}.`),
      methode: ['Trouve les valeurs où f′ s\'annule.', 'Vérifie que f′ change de signe.', 'Calcule f en ces valeurs.'],
      exemple: { enonce: `${m('f(x) = x³ − 3x')}.`, steps: P(`${m(`f${PR}`)} s'annule en −1 (+ → −) et 1 (− → +) : maximum local ${m('f(−1) = 2')}, minimum local ${m('f(1) = −2')}.`) },
      erreurs: [{ faux: `f${PR}(a) = 0 ⇒ extremum`, juste: 'il faut aussi un changement de signe', pourquoi: 'f(x) = x³ : f′(0) = 0 mais pas d\'extremum en 0.' }],
      exo: { q: `${m('f(x) = 2x² − 8x + 3')} : extremum ?`, r: line(`f${PR}(x) = 4x − 8 = 0 ⇔ x = 2 ; f(2) = −5`) + P('Minimum −5 en x = 2.') },
      videos: [V('zxyKLqnlMIk', 'Déterminer un extremum', 'La méthode avec la dérivée.'), V('ZDfYS9xQJDo', 'Exercice : variations d\'une fonction (niveau 2)', 'Un exercice corrigé plus complet.')],
      search: 'yvan monka extremum dérivée',
    },
    {
      id: 'optimisation', title: 'Optimiser', short: 'Problèmes concrets', train: { level: 3 },
      keywords: 'optimisation probleme maximum minimum volume aire benefice cout',
      essentiel: P('Pour trouver la meilleure valeur (aire, volume, bénéfice…) :') + `<ul><li>exprime la grandeur en fonction de ${m('x')} et donne l'intervalle de ${m('x')} ;</li><li>étudie ses variations avec la dérivée ;</li><li>lis le maximum ou le minimum dans le tableau.</li></ul>`,
      methode: ['Fais un schéma et nomme x.', 'Écris la fonction et son intervalle.', 'Dérive, étudie le signe, dresse le tableau.', 'Réponds à la question avec les unités.'],
      exemple: { enonce: 'Rectangle de périmètre 20 : aire maximale ?', steps: line(`A(x) = x(10 − x) ; A${PR}(x) = 10 − 2x = 0 ⇔ x = 5`) + P('Carré de côté 5 : aire maximale 25.') },
      erreurs: [{ faux: 'oublier l\'intervalle de x', juste: 'x ∈ ]0 ; 10[', pourquoi: 'Une longueur est positive : le maximum doit être dans l\'intervalle.' }],
      exo: { q: 'Bénéfice B(x) = −2x² + 40x − 100 : production optimale ?', r: line(`B${PR}(x) = −4x + 40 = 0 ⇔ x = 10 ; B(10) = 100`) },
      videos: [V('V0gLF8iWARs', 'Exercice : problème d\'optimisation', 'Un problème concret corrigé.'), V('ON14GJOYogw', 'Établir une inégalité avec les variations', 'Utiliser le tableau de variations.')],
      search: 'yvan monka optimisation dérivée',
    },
    {
      id: 'pieges', title: 'Pièges à éviter', short: 'Les erreurs qui coûtent des points', train: { level: 3 },
      keywords: 'pieges erreurs derivee signe tangente quotient produit',
      essentiel: `<ul><li>Le signe de ${m(`f${PR}`)} donne les variations de ${m('f')}, pas l'inverse.</li><li>${m(`(uv)${PR} ≠ u${PR}v${PR}`)}.</li><li>Dans le quotient, le dénominateur ${m('v²')} est positif : seul le numérateur décide du signe.</li><li>${m(`f${PR}(a) = 0`)} ne suffit pas pour un extremum.</li></ul>`,
      methode: ['Vérifie ta dérivée sur une valeur simple (x = 0 ou 1).', 'Contrôle la tangente : elle passe par (a ; f(a)).', 'Relis le tableau : flèches cohérentes avec le signe de f′.'],
      exemple: { enonce: `Tangente à ${m('f(x) = x²')} en −3.`, steps: line(`y = −6(x + 3) + 9 = −6x − 9`) + P('Vérification : en x = −3, y = 9 = f(−3). ✓') },
      erreurs: [{ faux: `(${fr(1, 'x')})${PR} = ${fr(1, 'x²')}`, juste: `−${fr(1, 'x²')}`, pourquoi: 'La fonction inverse est décroissante : sa dérivée est négative.' }, { faux: `(${R2}x)${PR} = ${fr(1, R2 + 'x')}`, juste: fr(1, `2${R2}x`), pourquoi: 'N\'oublie pas le 2.' }],
      exo: { q: `Trouve l'erreur : « ${m(`f(x) = x³`)}, ${m(`f${PR}(0) = 0`)}, donc f a un extremum en 0 ».`, r: P('f′(x) = 3x² ≥ 0 ne change pas de signe : f est croissante, pas d\'extremum.') },
      videos: [V('SHu4CmIqcA4', 'QCM : le nombre dérivé', 'Fais le point sur le nombre dérivé.'), V('oKfPNuRdvS0', 'QCM : les fonctions dérivées', 'Vérifie tes réflexes de dérivation.')],
      search: 'yvan monka dérivation exercices',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  App.registerChapter({
    id: 'derivation',
    levels: { 1: { desc: 'Dériver avec les formules usuelles' }, 2: { desc: 'Tangente, produit et quotient' }, 3: { desc: 'Étude complète d\'une fonction' } },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { nombre: 'nombre', tangente: 'tangente', usuelles: 'usuelles', prodquot: 'operations', variations: 'variations', extremum: 'extremums' },
    videoQuery: { nombre: 'nombre dérivé', tangente: 'équation tangente', usuelles: 'dérivées usuelles', prodquot: 'dérivée produit quotient', variations: 'variations dérivée', extremum: 'extremum dérivée' },
    monkaPage: 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#4',
    _test: { genPoly, genMixte, genNombre, genTangente, genProdQuot, genEtude, evalP, derivP },
  });

})();

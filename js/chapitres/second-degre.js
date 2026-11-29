/* =====================================================================
   CHAPITRE 2 — SECOND DEGRÉ
   Ce module fournit au moteur (js/moteur.js) :
   - les notions suivies,
   - les générateurs d'exercices aléatoires et leurs corrections,
   - les sujets Type Bac,
   - le contenu du cours et les vidéos d'Yvan Monka.
   Tout est enfermé dans une fonction : les noms internes (analyse, BAC…)
   ne peuvent pas entrer en conflit avec ceux des autres chapitres.
   ===================================================================== */
(function () {

  /* =====================================================================
     3. GÉNÉRATION : on choisit d'abord les racines
     ===================================================================== */
  function randRoot(allowFrac) {
    if (allowFrac && Math.random() < 0.35) {
      const q = pick([2, 2, 2, 3, 4]);
      let p; do { p = randInt(-3 * q, 3 * q); } while (gcd(p, q) !== 1);
      return new F(p, q);
    }
    return new F(randInt(-6, 6));
  }
  function genTrinome(dist = { pos: 0.64, zero: 0.18 }) {
    const t = Math.random();
    for (;;) {
      let a, b, c;
      if (t < dist.pos) {
        const r1 = randRoot(true);
        const r2 = randRoot(r1.d === 1);
        if (r1.eq(r2)) continue;
        const k = r1.d * r2.d > 1 ? pick([1, -1]) : pick([1, -1, 1, -1, 2, -2, 3, -3]);
        a = k * r1.d * r2.d; b = -k * (r1.d * r2.n + r2.d * r1.n); c = k * r1.n * r2.n;
      } else if (t < dist.pos + dist.zero) {
        const r = randRoot(true);
        const k = r.d > 1 ? pick([1, -1]) : pick([1, -1, 2, -2, 3, -3]);
        a = k * r.d * r.d; b = -2 * k * r.d * r.n; c = k * r.n * r.n;
      } else {
        a = pick([1, -1, 2, -2, 3, -3]);
        const al = randInt(-4, 4), be = Math.sign(a) * randInt(1, 6);
        b = -2 * a * al; c = a * al * al + be;
      }
      if (Math.abs(a) > 12 || Math.abs(b) > 40 || Math.abs(c) > 60) continue;
      return { a, b, c };
    }
  }
  function analyse(a, b, c) {
    const delta = b * b - 4 * a * c;
    const R = { a, b, c, delta, roots: [], formulaRoots: [] };
    if (delta > 0) {
      const s = Math.round(Math.sqrt(delta));
      R.s = s;
      R.formulaRoots = [new F(-b - s, 2 * a), new F(-b + s, 2 * a)];
      R.roots = [...R.formulaRoots].sort((u, v) => u.cmp(v));
    } else if (delta === 0) {
      R.formulaRoots = [new F(-b, 2 * a)];
      R.roots = R.formulaRoots;
    }
    R.alpha = new F(-b, 2 * a);
    R.beta = new F(a).mul(R.alpha).mul(R.alpha).add(new F(b).mul(R.alpha)).add(c);
    return R;
  }
  function correctSet(R, op) {
    const wantPos = op === '>' || op === '≥', strict = op === '<' || op === '>';
    const match = (R.a > 0) === wantPos;
    const rs = R.roots;
    if (rs.length === 0) return match ? [{ lo: null, hi: null, lc: false, hc: false }] : [];
    if (rs.length === 1) {
      const r = rs[0];
      if (match) return strict ? [{ lo: null, hi: r, lc: false, hc: false }, { lo: r, hi: null, lc: false, hc: false }]
                               : [{ lo: null, hi: null, lc: false, hc: false }];
      return strict ? [] : [{ lo: r, hi: r, lc: true, hc: true }];
    }
    const [r1, r2] = rs;
    if (match) return [{ lo: null, hi: r1, lc: false, hc: !strict }, { lo: r2, hi: null, lc: !strict, hc: false }];
    return [{ lo: r1, hi: r2, lc: !strict, hc: !strict }];
  }
  function setStr(R, op) {
    const S = correctSet(R, op);
    if (S.length === 0) return '∅';
    if (S.length === 1 && S[0].lo === null && S[0].hi === null) return 'ℝ';
    if (S.length === 1 && S[0].lo && S[0].hi && S[0].lo.eq(S[0].hi)) return `{${fmt(S[0].lo)}}`;
    if (R.roots.length === 1) return `ℝ \\ {${fmt(R.roots[0])}} = ${S.map(intervalStr).join(' ∪ ')}`;
    return S.map(intervalStr).join(' ∪ ');
  }

  function stepCoefs(R) { return step('Coefficients', line(`a = ${I(R.a)} ; b = ${I(R.b)} ; c = ${I(R.c)}`)); }
  function stepDelta(R) {
    const { a, b, c, delta } = R, b2 = b * b, ac4 = 4 * a * c;
    const concl = delta > 0 ? `${m('Δ &gt; 0')} : deux racines réelles distinctes.`
                : delta === 0 ? `${m('Δ = 0')} : une racine double.`
                : `${m('Δ &lt; 0')} : aucune racine réelle.`;
    return step('Discriminant',
      `<p class="formula">Formule : ${m('Δ = b² − 4ac')}</p>` +
      line(`Δ = ${par(b)}² − 4 × ${par(a)} × ${par(c)} = ${b2} ${ac4 >= 0 ? M + ' ' + ac4 : '+ ' + (-ac4)} = <span class="result">${I(delta)}</span>`) +
      `<p>${concl}</p>`);
  }
  function stepRoots(R) {
    const { a, b, delta } = R;
    if (delta > 0) {
      const s = R.s, [x1, x2] = R.formulaRoots;
      return step('Racines',
        line(`√Δ = √${delta} = ${s}`) +
        line(`x₁ = ${fr('−b − √Δ', '2a')} = ${fr(`${I(-b)} − ${s}`, `2 × ${par(a)}`)} = ${rawThenSimple(-b - s, 2 * a)}`) +
        line(`x₂ = ${fr('−b + √Δ', '2a')} = ${fr(`${I(-b)} + ${s}`, `2 × ${par(a)}`)} = ${rawThenSimple(-b + s, 2 * a)}`) +
        `<p>Les racines sont <span class="result math">x₁ = ${fmt(x1)}</span> et <span class="result math">x₂ = ${fmt(x2)}</span>.</p>`);
    }
    if (delta === 0) {
      return step('Racine double',
        line(`x₀ = ${fr('−b', '2a')} = ${fr(I(-b), `2 × ${par(a)}`)} = ${rawThenSimple(-b, 2 * a)}`) +
        `<p>Racine double : <span class="result math">x₀ = ${fmt(R.roots[0])}</span></p>`);
    }
    return step('Racines', `<p>${m('Δ &lt; 0')} : le trinôme n'a <b>aucune racine réelle</b>.</p>`);
  }
  function stepFactor(R) {
    const { a, delta } = R;
    if (delta > 0) return step('Forme factorisée',
      `<p class="formula">Formule : ${m('a(x − x₁)(x − x₂)')}</p>` + line(`f(x) = <span class="result">${factored(a, R.formulaRoots)}</span>`));
    if (delta === 0) return step('Forme factorisée',
      `<p class="formula">Formule : ${m('a(x − x₀)²')}</p>` + line(`f(x) = <span class="result">${factored(a, R.roots, true)}</span>`));
    return step('Forme factorisée', `<p>${m('Δ &lt; 0')} : le trinôme <b>ne se factorise pas</b> dans ${m('ℝ')}.</p>`);
  }
  function signTable(R, label = 'f(x)', v = 'x') {
    const sa = signA(R.a), so = R.a > 0 ? M : '+';
    if (R.roots.length === 2) return signTableRaw([M + '∞', '', fmt(R.roots[0]), '', fmt(R.roots[1]), '', '+∞'], ['', sa, '0', so, '0', sa, ''], label, v);
    if (R.roots.length === 1) return signTableRaw([M + '∞', '', fmt(R.roots[0]), '', '+∞'], ['', sa, '0', sa, ''], label, v);
    return signTableRaw([M + '∞', '', '+∞'], ['', sa, ''], label, v);
  }
  function stepSigns(R) {
    const rule = R.roots.length === 2
      ? `${m(`a = ${I(R.a)}`)} est ${R.a > 0 ? 'positif' : 'négatif'} : le trinôme est du signe de a (<b>${signA(R.a)}</b>) à l'extérieur des racines, et du signe contraire entre elles.`
      : R.roots.length === 1
      ? `Le trinôme est du signe de ${m(`a = ${I(R.a)}`)} (<b>${signA(R.a)}</b>) partout, et s'annule en ${m('x₀')}.`
      : `Le trinôme est du signe de ${m(`a = ${I(R.a)}`)} (<b>${signA(R.a)}</b>) pour tout réel ${m('x')}.`;
    return step('Tableau de signes', `<p>${rule}</p>` + signTable(R));
  }
  function stepLecture(op) {
    const wantPos = op === '>' || op === '≥', strict = op === '<' || op === '>';
    return step('Lecture du tableau',
      `<p>On cherche où ${m('f(x)')} est <b>${wantPos ? 'positif' : 'négatif'}</b> ` +
      (strict ? '<b>strictement</b> : racines exclues, crochets ouverts.' : '<b>ou nul</b> : racines incluses, crochets fermés.') +
      ` Du côté de ${m('−∞')} et ${m('+∞')}, le crochet est toujours ouvert.</p>`);
  }
  function stepOrientation(R) {
    const up = R.a > 0;
    return step('Orientation de la parabole',
      `<p>${m(`a = ${I(R.a)} ${up ? '&gt;' : '&lt;'} 0`)}, donc la parabole est <span class="result">tournée vers le ${up ? 'haut' : 'bas'}</span> ` +
      `et son sommet est un <b>${up ? 'minimum' : 'maximum'}</b>.</p>`);
  }
  function stepSommet(R) {
    const { a, b, c } = R, al = R.alpha, be = R.beta;
    const t1 = new F(a).mul(al).mul(al), t2 = new F(b).mul(al);
    let expr = `${I(a)} × ${par(al)}²`;
    if (b !== 0) expr += ` ${b < 0 ? M : '+'} ${Math.abs(b)} × ${par(al)}`;
    if (c !== 0) expr += ` ${c < 0 ? M : '+'} ${Math.abs(c)}`;
    const terms = [t1]; if (b !== 0) terms.push(t2); if (c !== 0) terms.push(new F(c));
    const up = a > 0;
    const canon = `${coefA(a)}${al.n === 0 ? 'x²' : lin(al) + '²'}${be.n === 0 ? '' : (be.n < 0 ? ` ${M} ` : ' + ') + fmt(be.n < 0 ? be.neg() : be)}`;
    return step('Sommet',
      `<p class="formula">Formules : ${m(`α = ${fr('−b', '2a')}`)} et ${m('β = f(α)')}</p>` +
      line(`α = ${fr(I(-b), `2 × ${par(a)}`)} = ${rawThenSimple(-b, 2 * a)}`) +
      line(`β = f(${fmt(al)}) = ${expr}`) +
      line(`β = ${sum(terms)} = ${fmt(be)}`) +
      `<p class="formula">Vérification : ${m(`β = ${fr('−Δ', '4a')} = ${fr(I(-R.delta), I(4 * a))} = ${fmt(new F(-R.delta, 4 * a))}`)}</p>` +
      `<p>Sommet : <span class="result math">S(${fmt(al)} ; ${fmt(be)})</span></p>` +
      `<p>Comme ${m(`a ${up ? '&gt;' : '&lt;'} 0`)}, f admet un <b>${up ? 'minimum' : 'maximum'}</b> égal à ${m(fmt(be))}, atteint en ${m(`x = ${fmt(al)}`)}.</p>` +
      `<p class="formula">Forme canonique : ${m(`f(x) = ${canon}`)}</p>`);
  }
  const NOTIONS = {
    delta:    { label: 'Discriminant', art: 'le discriminant',
                tip: `${m('Δ = b² − 4ac')}. N'oublie pas le carré : ${m('(−3)² = 9')}, pas ${m('−9')}. Si a ou c est négatif, ${m('−4ac')} devient positif. Puis conclus : ${m('Δ &gt; 0')} → 2 racines, ${m('Δ = 0')} → 1 racine double, ${m('Δ &lt; 0')} → aucune.` },
    racines:  { label: 'Racines', art: 'les racines',
                tip: `Si ${m('Δ &gt; 0')} : ${m(`x₁ = ${fr('−b − √Δ', '2a')}`)} et ${m(`x₂ = ${fr('−b + √Δ', '2a')}`)}. Si ${m('Δ = 0')} : ${m(`x₀ = ${fr('−b', '2a')}`)}. On divise par ${m('2a')} (pas par 2), et on simplifie.` },
    facto:    { label: 'Forme factorisée', art: 'la forme factorisée',
                tip: `${m('Δ &gt; 0')} : ${m('f(x) = a(x − x₁)(x − x₂)')}. ${m('Δ = 0')} : ${m('f(x) = a(x − x₀)²')}. ${m('Δ &lt; 0')} : pas de forme factorisée. Garde bien le coefficient a devant, et ${m('x − (−3) = x + 3')}.` },
    sommet:   { label: 'Sommet et forme canonique', art: 'le sommet',
                tip: `${m(`α = ${fr('−b', '2a')}`)}, puis ${m('β = f(α)')} (ou ${m(`β = ${fr('−Δ', '4a')}`)}). Le sommet est ${m('S(α ; β)')} et ${m('f(x) = a(x − α)² + β')}.` },
    signe:    { label: 'Tableau de signes', art: 'le tableau de signes',
                tip: `Le trinôme est du signe de a à l'extérieur des racines, et du signe contraire entre elles. Si ${m('Δ ≤ 0')}, il est du signe de a partout (sauf en ${m('x₀')}, où il vaut 0).` },
    ineq:     { label: 'Inéquations', art: 'les inéquations',
                tip: `Fais d'abord le tableau de signes. ${m('&lt;')} ou ${m('&gt;')} : racines exclues, crochets ouverts. ${m('≤')} ou ${m('≥')} : racines incluses, crochets fermés. Toujours ouvert du côté de ${m('±∞')}. Pense à ${m('ℝ')} et ${m('∅')}.` },
    parabole: { label: 'Parabole', art: 'la parabole',
                tip: `Si ${m('a &gt; 0')}, la parabole est tournée vers le haut (sommet = minimum). Si ${m('a &lt; 0')}, elle est tournée vers le bas (sommet = maximum).` },
  };
  /* =====================================================================
     7. LES ÉTAPES D'UN EXERCICE (une notion chacune)
     Chaque étape : { notion, title, el, ready(), check(), answer(), keys, skip?(), onShow?() }
     ===================================================================== */
  function partDelta(ex) {
    const f = field('?');
    const row = el('<div class="center"></div>'); row.append(labeled('Δ =', f));
    return { notion: 'delta', title: 'Discriminant', keys: ['−'],
      el: body(prompt('Calcule le discriminant.'), row),
      ready: () => f.filled(),
      check() { const v = f.get(); const ok = !!v && v.eq(ex.R.delta); mark(f.input, ok); return ok; },
      answer: () => `Δ = ${I(ex.R.delta)}` };
  }
  function partCount(ex, notion) {
    const c = choice([{ v: '0', label: '0' }, { v: '1', label: '1' }, { v: '2', label: '2' }], 'num');
    return { notion, title: 'Nombre de racines',
      el: body(prompt('Combien de racines réelles a ce trinôme ?'), c.el),
      ready: () => c.value !== null,
      check() { return c.grade(ex.R.roots.length); },
      answer: () => ['Aucune racine réelle', 'Une racine double', 'Deux racines'][ex.R.roots.length] };
  }
  function partRacines(ex) {
    const c = choice([{ v: '0', label: '0' }, { v: '1', label: '1' }, { v: '2', label: '2' }], 'num');
    const fields = el('<div class="fields"></div>');
    const zone = el('<div class="block"></div>');
    let ins = [];
    zone.hidden = true;
    c.onChange = v => {
      const n = +v; fields.innerHTML = ''; zone.innerHTML = '';
      ins = n === 2 ? [field('x₁'), field('x₂')] : n === 1 ? [field('x₀')] : [];
      const labels = n === 2 ? ['x₁ =', 'x₂ ='] : ['x₀ ='];
      ins.forEach((i, k) => fields.append(labeled(labels[k], i)));
      zone.hidden = n === 0;
      if (n > 0) { zone.append(el(prompt(n === 2 ? 'Donne les deux racines.' : 'Donne la racine double.')), fields); }
      ex.count = n;
    };
    return { notion: 'racines', title: 'Racines', keys: ['−', '/'],
      el: body(prompt('Combien de racines réelles ?'), c.el, zone),
      ready: () => c.value !== null,
      check() {
        const n = ex.R.roots.length;
        if (!c.grade(n)) { ins.forEach(i => mark(i.input, false)); return false; }
        const res = matchMulti(ins.map(i => i.get()), ex.R.roots);
        ins.forEach((i, k) => mark(i.input, res[k]));
        return res.every(Boolean);
      },
      answer: () => rootsText(ex.R) };
  }
  /* auto = la forme découle du nombre de racines choisi à l'étape précédente */
  function partFacto(ex, auto) {
    let form = null, a = null, xs = [];
    const zone = el('<div></div>');
    const selector = auto ? null : choice([
      { v: '2', label: `<span class="math">a(x − x₁)(x − x₂)</span>` },
      { v: '1', label: `<span class="math">a(x − x₀)²</span>` },
      { v: '0', label: 'Ne se factorise pas' }], 'stack');
    function build(f) {
      form = f; zone.innerHTML = ''; xs = []; a = null;
      if (f === '0' || f === null) return;
      a = field('a', 'sm');
      xs = f === '2' ? [field('x₁', 'sm'), field('x₂', 'sm')] : [field('x₀', 'sm')];
      const grp = (...k) => { const s = el('<span class="grp"></span>'); s.append(...k); return s; };
      const row = el('<div class="facto-row"></div>');
      row.append(grp(a.el), ...xs.map(x => grp('(x −', x.el, ')')));
      if (f === '1') row.lastChild.append('²');
      zone.append(el(`<p class="facto-label math">f(x) = ${f === '2' ? 'a(x − x₁)(x − x₂)' : 'a(x − x₀)²'}</p>`), row,
        el(`<p class="hint">${f === '2' ? 'Les racines dans l\'ordre que tu veux. ' : ''}Pour ${m('x + 3')}, écris ${m('−3')}.</p>`));
    }
    if (selector) { selector.onChange = v => { build(v); zone.classList.add('block'); }; }
    return { notion: 'facto', title: 'Forme factorisée', keys: ['−', '/'],
      el: body(prompt(auto ? 'Écris la forme factorisée.' : 'Quelle est la forme factorisée de f(x) ?'), selector && selector.el, zone),
      skip: () => auto && ex.count === 0,
      onShow() { if (auto) build(ex.count === 2 ? '2' : '1'); },
      ready: () => form !== null && (form === '0' || a.filled()),
      check() {
        const R = ex.R, expForm = R.delta > 0 ? '2' : R.delta === 0 ? '1' : '0';
        const sOk = selector ? selector.grade(expForm) : form === expForm;
        if (form !== expForm) { if (a) [a, ...xs].forEach(i => mark(i.input, false)); return false; }
        if (form === '0') return sOk;
        const av = a.get(), aOk = !!av && av.eq(R.a); mark(a.input, aOk);
        const exp = form === '2' ? R.roots : [R.roots[0]];
        const res = matchMulti(xs.map(x => x.get()), exp);
        xs.forEach((x, k) => mark(x.input, res[k]));
        return aOk && res.every(Boolean);
      },
      answer: () => ex.R.delta > 0 ? `f(x) = ${factored(ex.R.a, ex.R.formulaRoots)}`
                 : ex.R.delta === 0 ? `f(x) = ${factored(ex.R.a, ex.R.roots, true)}` : 'Pas de forme factorisée (Δ &lt; 0)' };
  }
  function partSignes(ex, fixed) {
    const box = el('<div></div>');
    let cells = [], curN = null;
    function render(n, labels) {
      curN = n;
      const xs = [M + '∞'], row = [''];
      for (let k = 0; k < n; k++) { xs.push('', labels[k]); row.push('C', '0'); }
      xs.push('', '+∞'); row.push('C', '');
      box.innerHTML = `<div class="tw"><table class="signs">
        <tr><th>x</th>${xs.map(v => `<td>${v}</td>`).join('')}</tr>
        <tr><th>f(x)</th>${row.map(v => v === 'C' ? '<td><button type="button" class="sc" aria-label="signe">?</button></td>'
                                      : v === '0' ? '<td class="z"><span>0</span></td>' : '<td></td>').join('')}</tr>
        </table></div>` + (n === 2 && !fixed ? `<p class="hint">Avec ${m('x₁ &lt; x₂')}.</p>` : '');
      cells = [...box.querySelectorAll('.sc')];
      cells.forEach(b => b.addEventListener('click', () => {
        b.textContent = b.textContent === '+' ? M : '+';
        b.classList.toggle('p', b.textContent === '+'); b.classList.toggle('m', b.textContent === M);
      }));
    }
    return { notion: 'signe', title: 'Tableau de signes',
      el: body(prompt('Complète le signe de f(x).'), el('<p class="hint" style="margin:-8px 0 16px">Touche une case pour choisir + ou −.</p>'), box),
      onShow() {
        if (fixed) render(ex.R.roots.length, ex.R.roots.map(fmt));
        else { const n = ex.count ?? 0; render(n, n === 2 ? ['x₁', 'x₂'] : ['x₀']); }
      },
      ready: () => cells.every(c => c.textContent !== '?'),
      check() {
        const R = ex.R, n = R.roots.length;
        if (curN !== n) { cells.forEach(c => mark(c, false)); return false; }
        const sa = signA(R.a), so = R.a > 0 ? M : '+';
        const exp = n === 2 ? [sa, so, sa] : n === 1 ? [sa, sa] : [sa];
        const res = cells.map((c, k) => c.textContent === exp[k]);
        cells.forEach((c, k) => mark(c, res[k]));
        return res.every(Boolean);
      },
      answer: () => signTable(ex.R) };
  }
  function partIneq(ex) {
    const mode = choice([
      { v: 'int', label: 'Intervalle' }, { v: 'union', label: 'Réunion' },
      { v: 'single', label: `<span class="math">{ a }</span>` }, { v: 'R', label: `<span class="math">ℝ</span>` }, { v: 'empty', label: `<span class="math">∅</span>` }], 'modes');
    const zone = el('<div class="zone" hidden></div>');
    let ivs = [], single = null;
    mode.onChange = v => {
      zone.innerHTML = ''; ivs = []; single = null; zone.hidden = false;
      if (v === 'int' || v === 'union') {
        for (let i = 0; i < (v === 'int' ? 1 : 2); i++) {
          if (i) zone.append(el('<div class="cup">∪</div>'));
          const iv = ivalEditor(); ivs.push(iv); zone.append(iv.el);
        }
        zone.append(el('<p class="hint" style="text-align:center">Touche un crochet pour le changer.</p>'));
      } else if (v === 'single') {
        single = field('a', 'sm');
        const w = el('<div class="center"><span class="setsym">{ </span></div>');
        w.append(single.el, el('<span class="setsym"> }</span>')); zone.append(w);
      } else zone.append(el(`<div class="setsym">S = ${v === 'R' ? 'ℝ' : '∅'}</div>`));
    };
    return { notion: 'ineq', title: 'Ensemble des solutions', keys: ['−', '/', '−∞', '+∞'],
      el: body(prompt('Quelle est la forme de l\'ensemble des solutions ?'), mode.el, zone),
      ready: () => mode.value !== null,
      check() {
        const exp = correctSet(ex.R, ex.op), v = mode.value;
        let stu = null;
        if (v === 'R') stu = [{ lo: null, hi: null, lc: false, hc: false }];
        else if (v === 'empty') stu = [];
        else if (v === 'single') { const x = single.get(); if (x) stu = [{ lo: x, hi: x, lc: true, hc: true }]; }
        else if (v === 'int' || v === 'union') { const r = ivs.map(i => i.read()); if (r.every(Boolean)) stu = r; }
        const ok = !!stu && sameSet(stu, exp);
        zone.querySelectorAll('.field, .br').forEach(x => mark(x, ok));
        const sel = mode.el.querySelector('.pill.sel'); if (sel) mark(sel, ok);
        return ok;
      },
      answer: () => `S = ${setStr(ex.R, ex.op)}` };
  }
  function partParabole(ex) {
    const d = choice([{ v: 'haut', label: '↑ Vers le haut' }, { v: 'bas', label: '↓ Vers le bas' }]);
    const s = choice([{ v: 'min', label: 'Minimum' }, { v: 'max', label: 'Maximum' }]);
    return { notion: 'parabole', title: 'Parabole',
      el: body(prompt('La parabole est tournée…'), d.el, prompt('Son sommet est un…'), s.el),
      ready: () => d.value !== null && s.value !== null,
      check() { const up = ex.R.a > 0; const o1 = d.grade(up ? 'haut' : 'bas'); const o2 = s.grade(up ? 'min' : 'max'); return o1 && o2; },
      answer: () => ex.R.a > 0 ? 'Vers le haut, sommet = minimum' : 'Vers le bas, sommet = maximum' };
  }
  function partSommet(ex) {
    const al = field('α'), be = field('β');
    const f = el('<div class="fields"></div>'); f.append(labeled('α =', al), labeled('β =', be));
    return { notion: 'sommet', title: 'Sommet', keys: ['−', '/'],
      el: body(prompt('Donne les coordonnées du sommet S(α ; β).'), f),
      ready: () => al.filled() || be.filled(),
      check() {
        const a = al.get(), b = be.get();
        const o1 = !!a && a.eq(ex.R.alpha), o2 = !!b && b.eq(ex.R.beta);
        mark(al.input, o1); mark(be.input, o2); return o1 && o2;
      },
      answer: () => `S(${fmt(ex.R.alpha)} ; ${fmt(ex.R.beta)})` };
  }

  /* =====================================================================
     8. CONSTRUCTION DES EXERCICES
     cfg = { level: 1|2|3 }  ou  { notion: 'delta' | ... }
     ===================================================================== */
  const OPS = ['<', '>', '≤', '≥'];
  const opHtml = op => ({ '<': '&lt;', '>': '&gt;', '≤': '≤', '≥': '≥' }[op]);
  function givenText(R) {
    if (R.delta > 0) return `On sait que ${m(`Δ = ${R.delta}`)}, racines ${m(fmt(R.roots[0]))} et ${m(fmt(R.roots[1]))}.`;
    if (R.delta === 0) return `On sait que ${m('Δ = 0')}, racine double ${m(`x₀ = ${fmt(R.roots[0])}`)}.`;
    return `On sait que ${m(`Δ = ${I(R.delta)} &lt; 0`)} : aucune racine.`;
  }
  function buildExercise(cfg) {
    const ex = { count: null };
    const n = cfg.notion;
    const T = genTrinome(n === 'racines' || n === 'facto' ? { pos: 0.7, zero: 0.2 } : undefined);
    const R = analyse(T.a, T.b, T.c);
    ex.R = R;
    const P = poly(T.a, T.b, T.c);
    const base = stepCoefs(R) + stepDelta(R) + stepRoots(R);
    const eq = s => `<span class="eq">${s}</span>`;
    const sub = s => `<p class="sub">${s}</p>`;
    const noteF = sub(`On note ${m(`f(x) = ${P}`)}`);
    let tag, statement, parts, corr;

    if (!n && cfg.level === 1) {
      tag = 'Résous dans ℝ';
      statement = eq(`${P} = 0`) + noteF;
      parts = [partDelta, partRacines, e => partFacto(e, true)];
      const S = R.roots.length ? `{${R.roots.map(fmt).join(' ; ')}}` : '∅';
      corr = base + stepFactor(R) + finalBox(`S = ${S}`);
    } else if (!n && cfg.level === 2) {
      ex.op = pick(OPS);
      tag = 'Résous dans ℝ';
      statement = eq(`${P} ${opHtml(ex.op)} 0`) + noteF;
      parts = [partDelta, partRacines, e => partSignes(e, false), partIneq];
      corr = base + stepSigns(R) + stepLecture(ex.op) + finalBox(`S = ${setStr(R, ex.op)}`);
    } else if (!n) {
      tag = 'Étudie la fonction';
      statement = eq(`f(x) = ${P}`);
      parts = [partDelta, partRacines, e => partFacto(e, true), e => partSignes(e, false), partParabole, partSommet];
      corr = base + stepFactor(R) + stepSigns(R) + stepOrientation(R) + stepSommet(R);
    } else if (n === 'delta') {
      tag = 'Discriminant';
      statement = eq(`f(x) = ${P}`);
      parts = [partDelta, e => partCount(e, 'delta')];
      corr = stepCoefs(R) + stepDelta(R);
    } else if (n === 'racines') {
      tag = 'Racines';
      statement = eq(`f(x) = ${P}`) + sub(`On sait que ${m(`Δ = ${I(R.delta)}`)}.`);
      parts = [partRacines];
      corr = base;
    } else if (n === 'facto') {
      tag = 'Forme factorisée';
      statement = eq(`f(x) = ${P}`);
      parts = [e => partFacto(e, false)];
      corr = base + stepFactor(R);
    } else if (n === 'sommet') {
      tag = 'Sommet';
      statement = eq(`f(x) = ${P}`);
      parts = [partSommet];
      corr = stepCoefs(R) + stepSommet(R);
    } else if (n === 'signe') {
      tag = 'Tableau de signes';
      statement = eq(`f(x) = ${P}`) + sub(givenText(R));
      parts = [e => partSignes(e, true)];
      corr = base + stepSigns(R);
    } else if (n === 'ineq') {
      ex.op = pick(OPS);
      tag = 'Résous dans ℝ';
      statement = eq(`${P} ${opHtml(ex.op)} 0`) + sub(givenText(R));
      parts = [partIneq];
      corr = base + stepSigns(R) + stepLecture(ex.op) + finalBox(`S = ${setStr(R, ex.op)}`);
    } else if (n === 'parabole') {
      tag = 'Parabole';
      let shown, ident;
      if (R.delta >= 0 && Math.random() < 0.4) {
        shown = R.delta > 0 ? factored(T.a, R.formulaRoots) : factored(T.a, R.roots, true);
        ident = `En développant, le coefficient de x² est celui placé devant les parenthèses : ${m(`a = ${I(T.a)}`)}.`;
      } else {
        shown = polyTerms(shuffle([[T.a, 'x²'], [T.b, 'x'], [T.c, '']].filter(t => t[0] !== 0)));
        ident = `Le coefficient de x², où qu'il soit écrit, est ${m(`a = ${I(T.a)}`)}.`;
      }
      statement = eq(`f(x) = ${shown}`);
      parts = [partParabole];
      corr = step('Coefficient a', `<p>${ident}</p>`) + stepOrientation(R) + stepSommet(R);
    }
    ex.tag = tag;
    ex.statement = statement;
    ex.parts = parts.map(fn => fn(ex));
    ex.results = ex.parts.map(() => null);
    ex.correction = corr;
    return ex;
  }

  const BAC = [
    {
      id: 'enclos', title: 'L\'enclos le long du mur', duration: 60,
      tags: ['Problème concret', 'Forme canonique', 'Inéquation'],
      intro: P(`Un éleveur dispose de ${m('40')} m de grillage pour fabriquer un enclos rectangulaire adossé à un mur : le mur forme l'un des côtés et n'a pas besoin de grillage.`) +
             P(`On note ${m('x')} la longueur, en mètres, des deux côtés perpendiculaires au mur, et ${m('A(x)')} l'aire de l'enclos, en m².`),
      questions: [
        { num: '1', pts: 2, topic: 'Modélisation', notion: null,
          q: `Exprime la longueur du côté parallèle au mur en fonction de ${m('x')}. Justifie que ${m('x ∈ ]0 ; 20[')} et que ${m('A(x) = −2x² + 40x')}.`,
          corr: P(`Le grillage forme deux côtés de longueur ${m('x')} et un côté de longueur ${m('L')} : ${m('2x + L = 40')}, donc ${m('L = 40 − 2x')}.`) +
                P(`Les longueurs sont strictement positives : ${m('x &gt; 0')} et ${m('40 − 2x &gt; 0 ⇔ x &lt; 20')}. Donc ${m('x ∈ ]0 ; 20[')}.`) +
                line(`A(x) = x(40 − 2x) = −2x² + 40x`),
          method: ['Fais un schéma et nomme les longueurs.', 'Écris que la longueur totale de grillage vaut 40 m.', 'Écris que chaque longueur est strictement positive : tu obtiens l\'intervalle.', 'Aire d\'un rectangle = longueur × largeur, puis développe.'],
          rappel: 'Modéliser, c\'est traduire l\'énoncé par une égalité (ici, la longueur de grillage utilisée), puis exprimer la grandeur cherchée en fonction de x.' },
        { num: '2a', pts: 3, topic: 'Forme canonique', notion: 'sommet',
          q: `Détermine la forme canonique de ${m('A(x)')}.`,
          corr: line(`α = ${fr('−b', '2a')} = ${fr('−40', '2 × (−2)')} = 10`) + line(`β = A(10) = −2 × 100 + 400 = 200`) +
                line(`A(x) = −2(x − 10)² + 200`) + P(`Vérification en développant : ${m('−2(x² − 20x + 100) + 200 = −2x² + 40x')}.`),
          method: ['Repère a = −2 et b = 40.', 'Calcule α = −b/(2a).', 'Calcule β = A(α).', 'Écris A(x) = a(x − α)² + β et vérifie en développant.'] },
        { num: '2b', pts: 2, topic: 'Maximum', notion: 'sommet',
          q: `Déduis-en les dimensions de l'enclos d'aire maximale, et cette aire maximale.`,
          corr: P(`Comme ${m('(x − 10)² ≥ 0')} et ${m('−2 &lt; 0')}, on a ${m('A(x) ≤ 200')}, avec égalité pour ${m('x = 10')}.`) +
                P(`Dimensions : ${m('10')} m (côtés perpendiculaires) et ${m('40 − 20 = 20')} m (côté parallèle). Aire maximale : <b>${m('200')} m²</b>.`),
          method: ['Utilise la forme canonique : un carré est toujours positif ou nul.', 'a < 0, donc le sommet est un maximum.', 'Donne les deux dimensions, pas seulement x.'] },
        { num: '3a', pts: 3, topic: 'Équation', notion: 'racines',
          q: `Résous l'équation ${m('A(x) = 150')}.`,
          corr: line(`−2x² + 40x − 150 = 0 ⇔ x² − 20x + 75 = 0`) + P('(on divise par −2)') +
                line(`Δ = (−20)² − 4 × 1 × 75 = 400 − 300 = 100 ; √Δ = 10`) +
                line(`x₁ = ${fr('20 − 10', '2')} = 5 ; x₂ = ${fr('20 + 10', '2')} = 15`) +
                P(`Les deux valeurs sont dans ${m(']0 ; 20[')} : ${m('S = {5 ; 15}')}.`),
          method: ['Passe tout du même côté pour obtenir … = 0.', 'Simplifie si possible (division par −2).', 'Calcule Δ puis les racines.', 'Vérifie que les solutions sont dans l\'intervalle de x.'] },
        { num: '3b', pts: 3, topic: 'Inéquation', notion: 'ineq',
          q: `Pour quelles valeurs de ${m('x')} l'aire est-elle d'au moins ${m('150')} m² ?`,
          corr: line(`A(x) ≥ 150 ⇔ −2x² + 40x − 150 ≥ 0 ⇔ −2(x − 5)(x − 15) ≥ 0`) +
                P(`Le trinôme a pour coefficient ${m('a = −2 &lt; 0')} : il est positif entre ses racines.`) +
                signTableRaw(['0', '', '5', '', '15', '', '20'], ['', M, '0', '+', '0', M, ''], 'A(x) − 150') +
                P(`<b>${m('S = [5 ; 15]')}</b> : il faut ${m('5 ≤ x ≤ 15')}.`),
          method: ['Écris A(x) − 150 ≥ 0.', 'Utilise les racines trouvées en 3a pour factoriser.', 'Signe de a à l\'extérieur des racines, signe contraire entre elles.', 'Crochets fermés car l\'inégalité est large (≥).'] },
        { num: '4', pts: 3, topic: 'Sens de variation', notion: 'parabole',
          q: `Dresse le tableau de variations de ${m('A')} sur ${m(']0 ; 20[')}.`,
          corr: P(`${m('a = −2 &lt; 0')} : ${m('A')} est croissante puis décroissante, avec un maximum en ${m('α = 10')}.`) +
                varTable('0', '10', '20', '200', false, 'A') +
                P(`${m('A')} est croissante sur ${m(']0 ; 10]')} et décroissante sur ${m('[10 ; 20[')}.`),
          method: ['Lis le signe de a pour savoir si la parabole est ∪ ou ∩.', 'Place α et β dans le tableau.', 'Respecte les bornes de l\'intervalle d\'étude.'] },
        { num: '5', pts: 4, topic: 'Discriminant', notion: 'delta',
          q: `L'éleveur voudrait un enclos de ${m('210')} m². Est-ce possible ? Justifie de deux façons.`,
          corr: P(`<b>Méthode 1.</b> L'aire maximale vaut ${m('200')} m² &lt; ${m('210')} m² : c'est impossible.`) +
                P(`<b>Méthode 2.</b> ${m('A(x) = 210')} ⇔ ${m('−2x² + 40x − 210 = 0')} ⇔ ${m('x² − 20x + 105 = 0')}.`) +
                line(`Δ = 400 − 420 = −20 &lt; 0`) + P(`Pas de solution : un enclos de 210 m² est impossible.`),
          method: ['Compare avec le maximum trouvé en 2b.', 'Ou bien : écris l\'équation A(x) = 210 et calcule Δ.', 'Δ < 0 : aucune solution réelle.'] },
      ],
    },
    {
      id: 'etude', title: 'Étude complète d\'un trinôme', duration: 60,
      tags: ['Racines', 'Forme canonique', 'Signe', 'Inéquation'],
      intro: P(`On considère la fonction ${m('f')} définie sur ${m('ℝ')} par :`) + EQ(`f(x) = 2x² − 5x − 3`),
      questions: [
        { num: '1', pts: 2, topic: 'Calcul d\'images', notion: null,
          q: `Calcule ${m('f(0)')}, ${m('f(3)')} et ${m(`f(${M}${fr(1, 2)})`)}.`,
          corr: line(`f(0) = −3`) + line(`f(3) = 2 × 9 − 15 − 3 = 0`) +
                line(`f(−${fr(1, 2)}) = 2 × ${fr(1, 4)} + ${fr(5, 2)} − 3 = ${fr(1, 2)} + ${fr(5, 2)} − 3 = 0`),
          method: ['Remplace x par la valeur, entre parenthèses.', 'Calcule le carré d\'abord : (−1/2)² = 1/4.', 'Attention : −5 × (−1/2) = +5/2.'],
          rappel: 'Pour calculer une image, on remplace x par la valeur entre parenthèses et on respecte les priorités : puissances, puis produits, puis sommes.' },
        { num: '2a', pts: 3, topic: 'Discriminant et racines', notion: 'racines',
          q: `Calcule le discriminant de ${m('f(x)')}, puis les racines de ${m('f')}.`,
          corr: line(`Δ = (−5)² − 4 × 2 × (−3) = 25 + 24 = 49 ; √Δ = 7`) +
                line(`x₁ = ${fr('5 − 7', '4')} = −${fr(1, 2)} ; x₂ = ${fr('5 + 7', '4')} = 3`) +
                P('C\'est cohérent avec la question 1.'),
          method: ['Repère a = 2, b = −5, c = −3.', 'Δ = b² − 4ac : attention aux deux signes moins.', 'x = (−b ± √Δ)/(2a), puis simplifie.'] },
        { num: '2b', pts: 2, topic: 'Forme factorisée', notion: 'facto',
          q: `Donne la forme factorisée de ${m('f(x)')}.`,
          corr: line(`f(x) = 2(x − 3)(x + ${fr(1, 2)}) = (x − 3)(2x + 1)`),
          method: ['f(x) = a(x − x₁)(x − x₂).', 'N\'oublie pas a = 2 devant.', 'x − (−1/2) = x + 1/2.'] },
        { num: '3', pts: 3, topic: 'Forme canonique', notion: 'sommet',
          q: `Détermine la forme canonique de ${m('f(x)')}.`,
          corr: line(`α = ${fr('−b', '2a')} = ${fr(5, 4)}`) +
                line(`β = f(${fr(5, 4)}) = 2 × ${fr(25, 16)} − ${fr(25, 4)} − 3 = ${fr(25, 8)} − ${fr(50, 8)} − ${fr(24, 8)} = −${fr(49, 8)}`) +
                P(`Vérification : ${m(`β = ${fr('−Δ', '4a')} = −${fr(49, 8)}`)}.`) +
                line(`f(x) = 2(x − ${fr(5, 4)})² − ${fr(49, 8)}`),
          method: ['Calcule α = −b/(2a).', 'Calcule β = f(α) en mettant tout au même dénominateur.', 'Vérifie avec β = −Δ/(4a).'] },
        { num: '4', pts: 3, topic: 'Sens de variation', notion: 'parabole',
          q: `Dresse le tableau de variations de ${m('f')} et précise son extremum.`,
          corr: P(`${m('a = 2 &gt; 0')} : ${m('f')} est décroissante puis croissante.`) +
                varTable(M + '∞', fr(5, 4), '+∞', `${M}${fr(49, 8)}`, true) +
                P(`${m('f')} admet un <b>minimum</b> égal à ${m(`−${fr(49, 8)}`)}, atteint en ${m(`x = ${fr(5, 4)}`)}.`),
          method: ['Signe de a : a > 0 donne ∪, donc un minimum.', 'Place α et β dans le tableau.'] },
        { num: '5', pts: 3, topic: 'Tableau de signes', notion: 'signe',
          q: `Dresse le tableau de signes de ${m('f(x)')}.`,
          corr: P(`${m('a = 2 &gt; 0')} : ${m('f(x)')} est positif à l'extérieur des racines ${m(`−${fr(1, 2)}`)} et ${m('3')}, négatif entre elles.`) +
                signTable(analyse(2, -5, -3)),
          method: ['Place les racines dans l\'ordre croissant.', 'Signe de a à l\'extérieur, signe contraire entre.', 'Mets un 0 sous chaque racine.'] },
        { num: '6', pts: 4, topic: 'Inéquation', notion: 'ineq',
          q: `Résous dans ${m('ℝ')} l'inéquation ${m('f(x) ≤ 2x − 3')}.`,
          corr: line(`2x² − 5x − 3 ≤ 2x − 3 ⇔ 2x² − 7x ≤ 0 ⇔ x(2x − 7) ≤ 0`) +
                P(`Racines : ${m('0')} et ${m(fr(7, 2))}. Comme ${m('a = 2 &gt; 0')}, le trinôme est négatif entre ses racines.`) +
                P(`<b>${m(`S = [0 ; ${fr(7, 2)}]`)}</b>`),
          method: ['Passe tout à gauche : … ≤ 0.', 'Ici c = 0 : factorise directement par x (pas besoin de Δ).', 'Lis le signe, puis choisis les crochets (≤ : fermés).'] },
      ],
    },
    {
      id: 'parametre', title: 'Une équation avec paramètre', duration: 30,
      tags: ['Paramètre m', 'Discriminant', 'Signe'],
      intro: P(`Pour tout réel ${m('m')}, on considère l'équation d'inconnue ${m('x')} :`) + EQ(`(E<sub>m</sub>) : x² − 2mx + m + 2 = 0`),
      questions: [
        { num: '1', pts: 4, topic: 'Équation', notion: 'racines',
          q: `Pour ${m('m = 3')}, résous ${m('(E<sub>3</sub>)')}.`,
          corr: line(`(E<sub>3</sub>) : x² − 6x + 5 = 0`) + line(`Δ = 36 − 20 = 16 ; √Δ = 4`) +
                line(`x₁ = ${fr('6 − 4', '2')} = 1 ; x₂ = ${fr('6 + 4', '2')} = 5`) + P(`${m('S = {1 ; 5}')}`),
          method: ['Remplace m par 3 dans tous les coefficients.', 'Calcule Δ puis les racines.'] },
        { num: '2a', pts: 3, topic: 'Discriminant', notion: 'delta',
          q: `Montre que le discriminant de ${m('(E<sub>m</sub>)')} est ${m('Δ(m) = 4m² − 4m − 8')}.`,
          corr: P(`Ici ${m('a = 1')}, ${m('b = −2m')}, ${m('c = m + 2')}.`) +
                line(`Δ(m) = (−2m)² − 4 × 1 × (m + 2) = 4m² − 4m − 8`),
          method: ['Identifie a, b et c : ils peuvent contenir m.', '(−2m)² = 4m².', 'Développe −4(m + 2) avec soin.'] },
        { num: '2b', pts: 4, topic: 'Signe d\'un trinôme', notion: 'signe',
          q: `Étudie le signe de ${m('Δ(m)')} suivant les valeurs de ${m('m')}.`,
          corr: P(`${m('Δ(m) = 4(m² − m − 2)')}. Pour ${m('m² − m − 2')} : discriminant ${m('1 + 8 = 9')}, racines ${m(fr('1 − 3', '2') + ' = −1')} et ${m(fr('1 + 3', '2') + ' = 2')}.`) +
                line(`Δ(m) = 4(m + 1)(m − 2)`) +
                signTable(analyse(4, -4, -8), 'Δ(m)', 'm'),
          method: ['Δ(m) est un trinôme en m : cherche ses racines.', 'Son coefficient dominant est 4 > 0.', 'Positif à l\'extérieur des racines, négatif entre.'] },
        { num: '2c', pts: 4, topic: 'Nombre de solutions', notion: 'delta',
          q: `Déduis-en, suivant ${m('m')}, le nombre de solutions de ${m('(E<sub>m</sub>)')}.`,
          corr: P(`• Si ${m('m &lt; −1')} ou ${m('m &gt; 2')} : ${m('Δ &gt; 0')}, deux solutions.`) +
                P(`• Si ${m('m = −1')} ou ${m('m = 2')} : ${m('Δ = 0')}, une solution (double).`) +
                P(`• Si ${m('−1 &lt; m &lt; 2')} : ${m('Δ &lt; 0')}, aucune solution.`),
          method: ['Le nombre de solutions dépend du signe de Δ.', 'Lis le tableau de 2b zone par zone.', 'N\'oublie pas les cas Δ = 0.'] },
        { num: '3', pts: 2, topic: 'Racine double', notion: 'racines',
          q: `Pour ${m('m = −1')}, donne la solution de l'équation.`,
          corr: line(`x² + 2x + 1 = 0 ⇔ (x + 1)² = 0 ⇔ x = −1`) + P(`Ou : ${m(`x₀ = ${fr('−b', '2a')} = ${fr('−2', '2')} = −1`)}.`),
          method: ['Remplace m par −1.', 'Reconnais une identité remarquable, ou utilise x₀ = −b/(2a).'] },
        { num: '4', pts: 3, topic: 'Paramètre', notion: null,
          q: `Détermine ${m('m')} pour que ${m('2')} soit solution de ${m('(E<sub>m</sub>)')}. Quelles sont alors les solutions ?`,
          corr: line(`2² − 2m × 2 + m + 2 = 0 ⇔ 6 − 3m = 0 ⇔ m = 2`) +
                line(`(E<sub>2</sub>) : x² − 4x + 4 = 0 ⇔ (x − 2)² = 0`) +
                P(`Seule solution : ${m('x = 2')}. Cohérent avec 2c : pour ${m('m = 2')}, ${m('Δ = 0')}.`),
          method: ['Remplace x par 2 : tu obtiens une équation d\'inconnue m.', 'Résous-la, puis remplace m dans (E_m).'],
          rappel: 'Un nombre est solution d\'une équation si l\'égalité est vraie quand on le met à la place de x. Avec un paramètre, cela donne une équation d\'inconnue m.' },
      ],
    },
    {
      id: 'benefice', title: 'Le bénéfice d\'une entreprise', duration: 60,
      tags: ['Problème concret', 'Signe', 'Maximum'],
      intro: P(`Une entreprise fabrique chaque jour entre 0 et 1 000 objets. On note ${m('x')} le nombre de <b>centaines</b> d'objets fabriqués, avec ${m('x ∈ [0 ; 10]')}.`) +
             P(`Le coût de production, en milliers d'euros, est ${m('C(x) = x² + 2x + 5')}. Chaque centaine d'objets est vendue ${m('8')} 000 €.`),
      questions: [
        { num: '1', pts: 2, topic: 'Modélisation', notion: null,
          q: `Exprime la recette ${m('R(x)')}, puis montre que le bénéfice vaut ${m('B(x) = −x² + 6x − 5')}.`,
          corr: line(`R(x) = 8x`) + line(`B(x) = R(x) − C(x) = 8x − (x² + 2x + 5) = −x² + 6x − 5`),
          method: ['Recette = prix × quantité.', 'Bénéfice = recette − coût.', 'Attention aux parenthèses : − (x² + 2x + 5).'],
          rappel: 'En économie : bénéfice = recette − coût. Une parenthèse précédée d\'un signe moins change tous les signes.' },
        { num: '2a', pts: 3, topic: 'Racines', notion: 'racines',
          q: `Calcule les racines de ${m('B')}.`,
          corr: line(`Δ = 6² − 4 × (−1) × (−5) = 36 − 20 = 16 ; √Δ = 4`) +
                line(`x₁ = ${fr('−6 − 4', '−2')} = 5 ; x₂ = ${fr('−6 + 4', '−2')} = 1`),
          method: ['a = −1, b = 6, c = −5.', '−4ac = −4 × (−1) × (−5) = −20.', 'Le dénominateur 2a = −2 est négatif : attention aux signes.'] },
        { num: '2b', pts: 2, topic: 'Forme factorisée', notion: 'facto',
          q: `Donne la forme factorisée de ${m('B(x)')}.`,
          corr: line(`B(x) = −(x − 1)(x − 5)`),
          method: ['a(x − x₁)(x − x₂) avec a = −1.', 'Vérifie en développant.'] },
        { num: '3', pts: 4, topic: 'Tableau de signes', notion: 'signe',
          q: `Dresse le tableau de signes de ${m('B(x)')} sur ${m('[0 ; 10]')}. Pour quelles productions l'entreprise est-elle rentable ?`,
          corr: P(`${m('a = −1 &lt; 0')} : ${m('B(x)')} est positif entre les racines.`) +
                signTableRaw(['0', '', '1', '', '5', '', '10'], ['', M, '0', '+', '0', M, ''], 'B(x)') +
                P(`L'entreprise est rentable (${m('B(x) &gt; 0')}) pour ${m('x ∈ ]1 ; 5[')}, c'est-à-dire <b>entre 100 et 500 objets</b> (exclus).`),
          method: ['Place 1 et 5 entre les bornes 0 et 10.', 'a < 0 : négatif à l\'extérieur, positif entre.', 'Rentable signifie B(x) > 0, puis reviens aux objets (× 100).'] },
        { num: '4a', pts: 3, topic: 'Forme canonique', notion: 'sommet',
          q: `Détermine la forme canonique de ${m('B(x)')}.`,
          corr: line(`α = ${fr('−6', '−2')} = 3 ; β = B(3) = −9 + 18 − 5 = 4`) + line(`B(x) = −(x − 3)² + 4`),
          method: ['α = −b/(2a).', 'β = B(α).', 'B(x) = a(x − α)² + β.'] },
        { num: '4b', pts: 2, topic: 'Maximum', notion: 'sommet',
          q: `Quel est le bénéfice maximal ? Pour quelle production ?`,
          corr: P(`${m('a &lt; 0')} : maximum ${m('β = 4')} atteint en ${m('x = 3')}. Le bénéfice maximal est de <b>4 000 €</b>, pour <b>300 objets</b>.`),
          method: ['a < 0 : le sommet est un maximum.', 'Pense aux unités : milliers d\'euros et centaines d\'objets.'] },
        { num: '5', pts: 4, topic: 'Inéquation', notion: 'ineq',
          q: `L'entreprise vise un bénéfice d'au moins ${m('3')} 000 €. Quelles productions conviennent ?`,
          corr: line(`B(x) ≥ 3 ⇔ −x² + 6x − 8 ≥ 0`) + line(`Δ = 36 − 32 = 4 ; racines ${fr('−6 − 2', '−2')} = 4 et ${fr('−6 + 2', '−2')} = 2`) +
                P(`${m('a = −1 &lt; 0')} : positif entre les racines. ${m('S = [2 ; 4]')}, soit <b>entre 200 et 400 objets</b>.`),
          method: ['« Au moins 3 000 € » : B(x) ≥ 3.', 'Passe tout à gauche et cherche les racines.', 'Signe de a, puis crochets fermés (≥).'] },
      ],
    },
    {
      id: 'ballon', title: 'La trajectoire d\'un ballon', duration: 30,
      tags: ['Problème concret', 'Racine à simplifier', 'Inéquation'],
      intro: P(`Lors d'un lancer, la hauteur du ballon (en mètres) en fonction de la distance horizontale ${m('x')} parcourue (en mètres) est donnée, tant que le ballon n'a pas touché le sol, par :`) +
             EQ(`h(x) = −0,05x² + 0,6x + 1,8`),
      questions: [
        { num: '1', pts: 1, topic: 'Lecture du modèle', notion: null,
          q: `À quelle hauteur le ballon est-il lancé ?`,
          corr: line(`h(0) = 1,8`) + P('Le ballon est lancé à <b>1,8 m</b> du sol.'),
          method: ['Au moment du lancer, x = 0.'],
          rappel: 'La valeur au départ d\'un phénomène modélisé par une fonction se lit en x = 0.' },
        { num: '2a', pts: 3, topic: 'Forme canonique', notion: 'sommet',
          q: `Montre que ${m('h(x) = −0,05(x − 6)² + 3,6')}.`,
          corr: line(`−0,05(x − 6)² + 3,6 = −0,05(x² − 12x + 36) + 3,6`) + line(`= −0,05x² + 0,6x − 1,8 + 3,6 = −0,05x² + 0,6x + 1,8 = h(x)`),
          method: ['Pour « montrer », pars de la forme proposée et développe.', '(x − 6)² = x² − 12x + 36.', 'Distribue −0,05 sur chaque terme.'] },
        { num: '2b', pts: 2, topic: 'Maximum', notion: 'sommet',
          q: `Quelle est la hauteur maximale atteinte, et à quelle distance ?`,
          corr: P(`${m('a = −0,05 &lt; 0')} : maximum ${m('3,6')} en ${m('x = 6')}. Hauteur maximale <b>3,6 m</b>, atteinte à <b>6 m</b>.`),
          method: ['Lis α et β dans la forme canonique.', 'a < 0 : c\'est un maximum.'] },
        { num: '3', pts: 3, topic: 'Calcul d\'image', notion: null,
          q: `Un mur de ${m('3')} m de haut est situé à ${m('10')} m du lanceur. Le ballon passe-t-il au-dessus ?`,
          corr: line(`h(10) = −0,05 × (10 − 6)² + 3,6 = −0,05 × 16 + 3,6 = 2,8`) + P(`${m('2,8 &lt; 3')} : <b>non</b>, le ballon heurte le mur.`),
          method: ['Calcule h(10) (la forme canonique est la plus rapide).', 'Compare avec la hauteur du mur.'],
          rappel: 'Pour savoir si une courbe passe au-dessus d\'un point, on compare l\'image de son abscisse à son ordonnée.' },
        { num: '4a', pts: 2, topic: 'Équation', notion: null,
          q: `Montre que ${m('h(x) = 0 ⇔ x² − 12x − 36 = 0')}.`,
          corr: P(`On multiplie les deux membres par ${m('−20')} (non nul) : ${m('−0,05 × (−20) = 1')}, ${m('0,6 × (−20) = −12')}, ${m('1,8 × (−20) = −36')}.`) +
                line(`h(x) = 0 ⇔ x² − 12x − 36 = 0`),
          method: ['Cherche par quoi multiplier pour avoir des coefficients entiers.', 'Une équation … = 0 garde ses solutions si on multiplie par un nombre non nul.'],
          rappel: 'On peut multiplier les deux membres d\'une équation par un même nombre non nul : les solutions ne changent pas.' },
        { num: '4b', pts: 4, topic: 'Racines', notion: 'racines',
          q: `À quelle distance le ballon touche-t-il le sol ? Donne la valeur exacte simplifiée, puis une valeur approchée au centimètre.`,
          corr: line(`Δ = (−12)² − 4 × 1 × (−36) = 144 + 144 = 288`) +
                line(`√288 = √(144 × 2) = 12${R2}2`) +
                line(`x = ${fr(`12 ± 12${R2}2`, '2')} = 6 ± 6${R2}2`) +
                P(`${m(`6 − 6${R2}2 &lt; 0`)} est rejetée. Le ballon touche le sol à <b>${m(`6 + 6${R2}2`)} ≈ 14,49 m</b>.`),
          method: ['Calcule Δ.', 'Simplifie √Δ : cherche le plus grand carré qui divise 288 (144).', 'Simplifie la fraction, puis garde la solution positive.'] },
        { num: '5', pts: 5, topic: 'Inéquation', notion: 'ineq',
          q: `Sur quelle distance horizontale le ballon est-il à au moins ${m('2,8')} m du sol ?`,
          corr: line(`h(x) ≥ 2,8 ⇔ −0,05(x − 6)² + 3,6 ≥ 2,8 ⇔ −0,05(x − 6)² ≥ −0,8`) +
                line(`⇔ (x − 6)² ≤ 16 ⇔ −4 ≤ x − 6 ≤ 4 ⇔ 2 ≤ x ≤ 10`) +
                P(`Le ballon est au-dessus de 2,8 m pour ${m('x ∈ [2 ; 10]')}, soit sur <b>8 m</b>.`),
          method: ['Utilise la forme canonique : elle isole le carré.', 'Divise par −0,05 : le sens de l\'inégalité change.', 'X² ≤ 16 ⇔ −4 ≤ X ≤ 4.'] },
      ],
    },
    {
      id: 'deuxparaboles', title: 'Deux paraboles', duration: 120,
      tags: ['Sujet long', 'Position relative', 'Paramètre m'],
      intro: P(`On considère les fonctions ${m('f')} et ${m('g')} définies sur ${m('ℝ')} par :`) +
             EQ(`f(x) = x² − 4x + 3`) + EQ(`g(x) = −x² + 2x + 3`) +
             P(`On note ${m('𝒞<sub>f</sub>')} et ${m('𝒞<sub>g</sub>')} leurs courbes dans un repère.`),
      questions: [
        { num: '1', pts: 2, topic: 'Racines', notion: 'racines',
          q: `Détermine les racines de ${m('f')}.`,
          corr: line(`Δ = 16 − 12 = 4 ; √Δ = 2 ; x₁ = ${fr('4 − 2', '2')} = 1 ; x₂ = ${fr('4 + 2', '2')} = 3`),
          method: ['Calcule Δ, puis x = (−b ± √Δ)/(2a).'] },
        { num: '2', pts: 2, topic: 'Forme factorisée', notion: 'facto',
          q: `Donne la forme factorisée de ${m('g(x)')}.`,
          corr: line(`Δ = 4 + 12 = 16 ; x₁ = ${fr('−2 − 4', '−2')} = 3 ; x₂ = ${fr('−2 + 4', '−2')} = −1`) + line(`g(x) = −(x + 1)(x − 3)`),
          method: ['Cherche d\'abord les racines de g.', 'a = −1 : garde le signe moins devant.'] },
        { num: '3', pts: 3, topic: 'Forme canonique et sommet', notion: 'sommet',
          q: `Détermine les formes canoniques de ${m('f(x)')} et ${m('g(x)')}, et les sommets des deux paraboles.`,
          corr: line(`f(x) = (x − 2)² − 1 ; sommet S<sub>f</sub>(2 ; −1), minimum`) + line(`g(x) = −(x − 1)² + 4 ; sommet S<sub>g</sub>(1 ; 4), maximum`),
          method: ['α = −b/(2a) pour chaque fonction.', 'β = f(α) et g(α).', 'Le signe de a dit si c\'est un minimum ou un maximum.'] },
        { num: '4', pts: 2, topic: 'Sens de variation', notion: 'parabole',
          q: `Dresse les tableaux de variations de ${m('f')} et de ${m('g')}.`,
          corr: varTable(M + '∞', '2', '+∞', M + '1', true, 'f') + varTable(M + '∞', '1', '+∞', '4', false, 'g'),
          method: ['f : a > 0, décroissante puis croissante.', 'g : a < 0, croissante puis décroissante.'] },
        { num: '5a', pts: 3, topic: 'Intersection', notion: 'racines',
          q: `Résous ${m('f(x) = g(x)')}. Déduis-en les points d'intersection de ${m('𝒞<sub>f</sub>')} et ${m('𝒞<sub>g</sub>')}.`,
          corr: line(`x² − 4x + 3 = −x² + 2x + 3 ⇔ 2x² − 6x = 0 ⇔ 2x(x − 3) = 0`) +
                P(`${m('x = 0')} ou ${m('x = 3')}. Points d'intersection : ${m('A(0 ; 3)')} et ${m('B(3 ; 0)')}.`),
          method: ['Passe tout du même côté.', 'Ici c = 0 : factorise par x.', 'Calcule l\'ordonnée avec f ou g.'] },
        { num: '5b', pts: 3, topic: 'Position relative', notion: 'signe',
          q: `Étudie la position relative de ${m('𝒞<sub>f</sub>')} et ${m('𝒞<sub>g</sub>')}.`,
          corr: line(`f(x) − g(x) = 2x² − 6x = 2x(x − 3)`) + signTable(analyse(2, -6, 0), 'f(x) − g(x)') +
                P(`${m('𝒞<sub>f</sub>')} est au-dessus de ${m('𝒞<sub>g</sub>')} sur ${m(']−∞ ; 0[ ∪ ]3 ; +∞[')}, en dessous sur ${m(']0 ; 3[')}.`),
          method: ['Étudie le signe de la différence f(x) − g(x).', 'Positif : 𝒞f au-dessus ; négatif : en dessous.'] },
        { num: '6', pts: 3, topic: 'Écart maximal', notion: 'sommet',
          q: `Pour ${m('x ∈ [0 ; 3]')}, on note ${m('d(x) = g(x) − f(x)')}. Détermine l'écart vertical maximal entre les deux courbes.`,
          corr: line(`d(x) = −2x² + 6x ; α = ${fr('−6', '−4')} = ${fr(3, 2)}`) + line(`d(${fr(3, 2)}) = −2 × ${fr(9, 4)} + 9 = −${fr(9, 2)} + 9 = ${fr(9, 2)}`) +
                P(`${m('a = −2 &lt; 0')} : maximum. L'écart maximal vaut ${m(fr(9, 2) + ' = 4,5')}, atteint en ${m(`x = ${fr(3, 2)}`)}.`),
          method: ['d est un trinôme : cherche son sommet.', 'Vérifie que α est bien dans [0 ; 3].'] },
        { num: '7', pts: 2, topic: 'Paramètre m', notion: 'delta',
          q: `Pour quelles valeurs du réel ${m('m')} la droite d'équation ${m('y = m')} coupe-t-elle ${m('𝒞<sub>f</sub>')} en deux points ?`,
          corr: line(`f(x) = m ⇔ x² − 4x + 3 − m = 0`) + line(`Δ = 16 − 4(3 − m) = 4 + 4m`) +
                P(`Deux points ⇔ ${m('Δ &gt; 0')} ⇔ ${m('m &gt; −1')}. Cohérent : le minimum de ${m('f')} vaut ${m('−1')}.`),
          method: ['Écris f(x) = m sous la forme … = 0.', 'Deux solutions ⇔ Δ > 0.', 'Vérifie avec le minimum de f.'] },
      ],
    },
  ];

  /* Liens vidéo : recherche YouTube sur la chaîne maths-et-tiques (Yvan Monka) */
  const VIDEO_Q = {
    delta: 'discriminant second degré', racines: 'résoudre équation second degré', facto: 'forme factorisée trinôme',
    sommet: 'forme canonique trinôme', signe: 'signe d\'un trinôme', ineq: 'inéquation second degré', parabole: 'variations fonction second degré',
  };
  const MONKA_PAGE = 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#1';

  const COURS = [
    {
      id: 'trinome', title: 'Le trinôme et ses coefficients', short: 'Reconnaître a, b et c', train: { notion: 'delta' },
      keywords: 'trinome polynome second degre coefficient a b c forme developpee identifier',
      essentiel:
        P(`Un <b>trinôme du second degré</b> (ou fonction polynôme de degré 2) s'écrit :`) +
        fbox('Forme développée', 'f(x) = ax² + bx + c', `avec ${m('a')}, ${m('b')}, ${m('c')} des réels et <b>${m('a ≠ 0')}</b>.`) +
        `<ul><li>${m('a')} est le coefficient de ${m('x²')}, ${m('b')} celui de ${m('x')}, ${m('c')} le terme constant.</li>
          <li>${m('b')} ou ${m('c')} peuvent valoir ${m('0')}, mais jamais ${m('a')} (sinon ce n'est plus du second degré).</li>
          <li>Les termes peuvent être écrits dans le désordre : ${m('3 − 2x² + x')} est un trinôme.</li></ul>`,
      methode: ['Développe et réduis l\'expression si elle est factorisée ou en désordre.', `Range les termes : d'abord ${m('x²')}, puis ${m('x')}, puis le nombre seul.`, 'Lis a, b et c <b>avec leur signe</b>. Un terme absent vaut 0.'],
      exemple: {
        enonce: `Donne a, b et c pour ${m('f(x) = (x − 1)(2x + 3)')}.`,
        steps: line(`f(x) = 2x² + 3x − 2x − 3 = 2x² + x − 3`) + P(`Donc ${m('a = 2')}, ${m('b = 1')} et ${m('c = −3')}.`),
      },
      erreurs: [
        { faux: `f(x) = 4x − x² : a = 1`, juste: `a = −1 (le coefficient de x² est −1)`, pourquoi: 'Le signe fait partie du coefficient.' },
        { faux: `f(x) = x² − 9 : b = −9`, juste: `b = 0 et c = −9`, pourquoi: 'Il n\'y a pas de terme en x, donc b = 0.' },
      ],
      exo: { q: `Donne a, b et c pour ${m('g(x) = 5x − x² − 7')}.`, r: line(`g(x) = −x² + 5x − 7`) + P(`${m('a = −1')}, ${m('b = 5')}, ${m('c = −7')}.`) },
      videos: [
        V('WVYWdN13kPE', 'Le cours sur les fonctions du second degré', 'Le cours complet en vidéo : formes d\'un trinôme, parabole, variations.'),
        V('lQxJhGg2GQY', 'Forme développée, canonique ou factorisée', 'Reconnaître les trois écritures et savoir laquelle utiliser.'),
      ],
      search: 'yvan monka fonction second degré cours',
    },
    {
      id: 'delta', title: 'Le discriminant Δ', short: 'Calculer Δ et compter les racines', train: { notion: 'delta' },
      keywords: 'discriminant delta b2 4ac nombre de racines solutions signe de delta',
      essentiel:
        fbox('Discriminant', 'Δ = b² − 4ac') +
        P('Le signe de Δ donne le nombre de solutions de l\'équation ' + m('ax² + bx + c = 0') + ' :') +
        `<ul><li>${m('Δ &gt; 0')} : <b>deux</b> racines distinctes ;</li><li>${m('Δ = 0')} : <b>une</b> racine double ;</li><li>${m('Δ &lt; 0')} : <b>aucune</b> racine réelle.</li></ul>`,
      methode: ['Repère a, b et c avec leur signe.', `Écris la formule ${m('Δ = b² − 4ac')}.`, 'Remplace en mettant les nombres négatifs entre parenthèses.', `Calcule ${m('b²')}, puis ${m('4ac')}, puis la différence.`, 'Conclus sur le nombre de racines.'],
      exemple: {
        enonce: `Calcule le discriminant de ${m('2x² − 3x − 5')}.`,
        steps: P(`${m('a = 2')}, ${m('b = −3')}, ${m('c = −5')}.`) + line(`Δ = (−3)² − 4 × 2 × (−5) = 9 + 40 = 49`) + P(`${m('Δ &gt; 0')} : deux racines distinctes.`),
      },
      erreurs: [
        { faux: `b = −3 : b² = −9`, juste: `(−3)² = 9`, pourquoi: 'Un carré est toujours positif : mets b entre parenthèses.' },
        { faux: `a = 2, c = −5 : Δ = 9 − 40`, juste: `Δ = 9 − 4 × 2 × (−5) = 9 + 40`, pourquoi: 'Si a et c sont de signes contraires, −4ac est positif.' },
        { faux: `Δ = b² − ac`, juste: `Δ = b² − 4ac`, pourquoi: 'N\'oublie pas le 4.' },
      ],
      exo: { q: `Calcule le discriminant de ${m('x² + 4x + 4')}. Combien de racines ?`, r: line(`Δ = 4² − 4 × 1 × 4 = 16 − 16 = 0`) + P('Une racine double.') },
      videos: [
        V('tc9wvbYuZts', 'Le cours sur les équations du second degré', 'Le cours en vidéo : discriminant et solutions d\'une équation du second degré.'),
        V('youUIZ-wsYk', 'Calculer Δ et résoudre une équation (1)', 'Un exemple complet : calcul du discriminant puis des solutions.'),
      ],
      search: 'yvan monka discriminant second degré',
    },
    {
      id: 'racines', title: 'Les racines', short: 'Δ > 0, Δ = 0, Δ < 0', train: { notion: 'racines' },
      keywords: 'racines solutions equation x1 x2 x0 racine double resoudre formule',
      essentiel:
        fbox('Si Δ > 0 : deux racines', `x₁ = ${fr('−b − √Δ', '2a')} &nbsp;et&nbsp; x₂ = ${fr('−b + √Δ', '2a')}`) +
        fbox('Si Δ = 0 : une racine double', `x₀ = ${fr('−b', '2a')}`) +
        fbox('Si Δ < 0', 'pas de racine réelle', `L'équation ${m('ax² + bx + c = 0')} n'a pas de solution : ${m('S = ∅')}.`),
      methode: ['Calcule Δ.', 'Regarde son signe pour savoir quelle formule utiliser.', `Calcule ${m('√Δ')} (simplifie-la si besoin : ${m('√8 = 2√2')}).`, 'Remplace dans la formule, puis simplifie la fraction.', `Écris l'ensemble des solutions ${m('S')}.`],
      exemple: {
        enonce: `Résous ${m('2x² − 3x − 5 = 0')}.`,
        steps: line(`Δ = 49 &gt; 0 ; √Δ = 7`) + line(`x₁ = ${fr('3 − 7', '4')} = −1 ; x₂ = ${fr('3 + 7', '4')} = ${fr(5, 2)}`) + P(`${m(`S = {−1 ; ${fr(5, 2)}}`)}`),
      },
      erreurs: [
        { faux: `x = ${fr('−b ± √Δ', '2')}`, juste: `x = ${fr('−b ± √Δ', '2a')}`, pourquoi: 'On divise par 2a, pas par 2.' },
        { faux: `b = −3 : −b = −3`, juste: `−b = −(−3) = 3`, pourquoi: 'Moins un nombre négatif donne un nombre positif.' },
        { faux: `x + 9 = 0 donne x = 9`, juste: `x + 9 = 0 donne x = −9`, pourquoi: 'Utile pour lire les racines d\'une forme factorisée.' },
      ],
      exo: { q: `Résous ${m('x² − 6x + 9 = 0')}.`, r: line(`Δ = 36 − 36 = 0`) + line(`x₀ = ${fr('6', '2')} = 3`) + P(`${m('S = {3}')}`) },
      videos: [
        V('RhHheS2Wpyk', 'Résoudre une équation du second degré (2)', 'Un deuxième exemple guidé de résolution.'),
        V('v6fI2RqCCiE', 'Résoudre une équation du second degré (3)', 'Un troisième exemple guidé de résolution.'),
        V('7VFpZ63Tgis', 'Démonstration : solutions d\'une équation du second degré', 'D\'où viennent les formules : la démonstration au programme.'),
      ],
      search: 'yvan monka résoudre équation second degré',
    },
    {
      id: 'facto', title: 'La forme factorisée', short: 'Écrire a(x − x₁)(x − x₂)', train: { notion: 'facto' },
      keywords: 'forme factorisee factoriser produit facteurs x1 x2',
      essentiel:
        fbox('Si Δ > 0', 'f(x) = a(x − x₁)(x − x₂)') +
        fbox('Si Δ = 0', 'f(x) = a(x − x₀)²') +
        fbox('Si Δ < 0', 'pas de forme factorisée', 'Le trinôme ne se factorise pas dans ℝ.'),
      methode: ['Calcule Δ et les racines.', 'Écris a devant les parenthèses : il ne disparaît jamais.', `Pour chaque racine ${m('r')}, écris ${m('(x − r)')}.`, `Simplifie les signes : ${m('x − (−1) = x + 1')}.`, 'Vérifie en développant.'],
      exemple: {
        enonce: `Factorise ${m('2x² − 3x − 5')}.`,
        steps: P(`Racines : ${m('−1')} et ${m(fr(5, 2))} (voir le chapitre Racines).`) + line(`2x² − 3x − 5 = 2(x + 1)(x − ${fr(5, 2)}) = (x + 1)(2x − 5)`),
      },
      erreurs: [
        { faux: `2x² − 3x − 5 = (x + 1)(x − ${fr(5, 2)})`, juste: `= 2(x + 1)(x − ${fr(5, 2)})`, pourquoi: 'Sans le a, le coefficient de x² ne vaut plus 2.' },
        { faux: `racine −1 : (x − 1)`, juste: `(x − (−1)) = (x + 1)`, pourquoi: 'Le facteur s\'annule en la racine : x + 1 = 0 pour x = −1.' },
      ],
      exo: { q: `Factorise ${m('3x² − 3x − 6')}.`, r: line(`Δ = 9 + 72 = 81 ; x₁ = ${fr('3 − 9', '6')} = −1 ; x₂ = ${fr('3 + 9', '6')} = 2`) + line(`3x² − 3x − 6 = 3(x + 1)(x − 2)`) },
      videos: [
        V('eKrZK1Iisc8', 'Factoriser un trinôme', 'La méthode : racines, puis forme factorisée.'),
        V('eQEl6fJgpXc', 'Factoriser un trinôme (exercice corrigé)', 'Un exercice résolu pas à pas pour s\'entraîner.'),
      ],
      search: 'yvan monka factoriser trinôme',
    },
    {
      id: 'canonique', title: 'La forme canonique et le sommet', short: 'Trouver α et β', train: { notion: 'sommet' },
      keywords: 'forme canonique sommet alpha beta extremum a(x-alpha)2+beta',
      essentiel:
        fbox('Forme canonique', 'f(x) = a(x − α)² + β') +
        fbox('', `α = ${fr('−b', '2a')} &nbsp;&nbsp; β = f(α) = ${fr('−Δ', '4a')}`, `Le point ${m('S(α ; β)')} est le <b>sommet</b> de la parabole.`),
      methode: [`Calcule ${m('α = −b/(2a)')}.`, `Calcule ${m('β = f(α)')} (ou ${m('β = −Δ/(4a)')} pour vérifier).`, `Écris ${m('f(x) = a(x − α)² + β')}.`, 'Vérifie en développant.'],
      exemple: {
        enonce: `Forme canonique de ${m('f(x) = 2x² − 8x + 3')}.`,
        steps: line(`α = ${fr('8', '4')} = 2`) + line(`β = f(2) = 8 − 16 + 3 = −5`) + line(`f(x) = 2(x − 2)² − 5`) + P(`Sommet ${m('S(2 ; −5)')}.`),
      },
      erreurs: [
        { faux: `f(x) = 2(x + 3)² + 1 : α = 3`, juste: `α = −3 car x + 3 = x − (−3)`, pourquoi: 'Lis α avec le signe opposé à celui de la parenthèse.' },
        { faux: `f(x) = 2(x − 2)² − 5 : β = 5`, juste: `β = −5`, pourquoi: 'β garde son signe.' },
      ],
      exo: { q: `Forme canonique de ${m('x² + 6x + 1')}.`, r: line(`α = −3 ; β = 9 − 18 + 1 = −8`) + line(`x² + 6x + 1 = (x + 3)² − 8`) },
      videos: [
        V('JcT6kph74O0', 'Déterminer la forme canonique (1)', 'Calculer α et β sur un premier exemple.'),
        V('OQHf-hX9JhM', 'Déterminer la forme canonique (2)', 'Un deuxième exemple guidé.'),
        V('M3vCMgYzvM8', 'Reconnaître une forme canonique', 'Lire α et β directement dans l\'expression.'),
      ],
      search: 'yvan monka forme canonique',
    },
    {
      id: 'parabole', title: 'La parabole', short: 'Sens, sommet, symétrie, variations', train: { notion: 'parabole' },
      keywords: 'parabole courbe sens haut bas minimum maximum axe de symetrie variations croissante decroissante',
      essentiel:
        P(`La courbe d'un trinôme est une <b>parabole</b> de sommet ${m('S(α ; β)')} et d'axe de symétrie la droite d'équation ${m('x = α')}.`) +
        fbox('Si a > 0', '∪ &nbsp; tournée vers le haut', `${m('f')} est décroissante puis croissante : le sommet est un <b>minimum</b>.`) +
        varTable(M + '∞', 'α', '+∞', 'β', true) +
        fbox('Si a < 0', '∩ &nbsp; tournée vers le bas', `${m('f')} est croissante puis décroissante : le sommet est un <b>maximum</b>.`) +
        varTable(M + '∞', 'α', '+∞', 'β', false),
      methode: ['Regarde le signe de a : ∪ ou ∩.', 'Calcule α et β.', 'Dresse le tableau de variations.', 'Conclus : minimum ou maximum β, atteint en x = α.'],
      exemple: {
        enonce: `Étudie ${m('f(x) = −x² + 4x − 1')}.`,
        steps: P(`${m('a = −1 &lt; 0')} : parabole tournée vers le bas.`) + line(`α = ${fr('−4', '−2')} = 2 ; β = f(2) = −4 + 8 − 1 = 3`) + varTable(M + '∞', '2', '+∞', '3', false) + P(`Maximum ${m('3')} atteint en ${m('x = 2')}. Axe de symétrie : ${m('x = 2')}.`),
      },
      erreurs: [
        { faux: `a &gt; 0 donc le sommet est un maximum`, juste: `a &gt; 0 : minimum`, pourquoi: 'Parabole ∪ : le sommet est le point le plus bas.' },
        { faux: `axe de symétrie : y = β`, juste: `axe de symétrie : x = α`, pourquoi: 'L\'axe est vertical et passe par le sommet.' },
      ],
      exo: { q: `${m('g(x) = 3x² − 6x + 1')} : sens de la parabole et sommet ?`, r: P(`${m('a = 3 &gt; 0')} : vers le haut.`) + line(`α = 1 ; β = 3 − 6 + 1 = −2`) + P(`Minimum ${m('−2')} en ${m('x = 1')}.`) },
      videos: [
        V('7IOCVfUnoz0', 'Caractéristiques d\'une parabole (axe, sommet)', 'Trouver l\'axe de symétrie et le sommet.'),
        V('pXWDPw3B3ms', 'Variations et extremum d\'une fonction du second degré', 'Dresser le tableau de variations et donner l\'extremum.'),
        V('KgsQI1ksdbA', 'Déterminer l\'extremum (1)', 'Minimum ou maximum : la méthode sur un exemple.'),
      ],
      search: 'yvan monka parabole variations second degré',
    },
    {
      id: 'signe', title: 'Le signe du trinôme', short: 'Dresser le tableau de signes', train: { notion: 'signe' },
      keywords: 'signe tableau de signes positif negatif signe de a exterieur des racines',
      essentiel:
        fbox('La règle', 'signe de a à l\'extérieur des racines', 'et signe contraire entre les racines.') +
        P(`Exemple avec ${m('a &gt; 0')} et deux racines :`) + signTable(analyse(1, -1, -2)) +
        `<ul><li>${m('Δ = 0')} : signe de a partout, et 0 en ${m('x₀')}.</li><li>${m('Δ &lt; 0')} : signe de a pour tout ${m('x')}.</li></ul>`,
      methode: ['Calcule Δ et les racines.', 'Place les racines dans l\'ordre croissant dans le tableau.', 'Mets un 0 sous chaque racine.', 'Signe de a à l\'extérieur, signe contraire entre.'],
      exemple: {
        enonce: `Signe de ${m('f(x) = −2x² + 2x + 4')}.`,
        steps: line(`Δ = 4 + 32 = 36 ; x₁ = ${fr('−2 + 6', '−4')} = −1 ; x₂ = ${fr('−2 − 6', '−4')} = 2`) + P(`${m('a = −2 &lt; 0')} : négatif à l'extérieur, positif entre.`) + signTable(analyse(-2, 2, 4)),
      },
      erreurs: [
        { faux: `a &gt; 0 : + entre les racines`, juste: `a &gt; 0 : − entre les racines`, pourquoi: 'Entre les racines, c\'est le signe contraire de a.' },
        { faux: `racines rangées 2 puis −1`, juste: `−1 puis 2`, pourquoi: 'Le tableau se lit de −∞ à +∞ : ordre croissant.' },
      ],
      exo: { q: `Quel est le signe de ${m('x² + 1')} ?`, r: line(`Δ = 0 − 4 = −4 &lt; 0`) + P(`Pas de racine, et ${m('a = 1 &gt; 0')} : ${m('x² + 1 &gt; 0')} pour tout ${m('x')}.`) },
      videos: [
        V('sFNW9KVsTMY', 'Étudier le signe d\'un trinôme (1)', 'Le tableau de signes à partir des racines.'),
        V('pT4xtI2Yg2Q', 'Étudier le signe d\'un trinôme (2)', 'Un deuxième exemple de tableau de signes.'),
        V('JCVotquzIIA', 'Signe d\'une forme factorisée', 'Lire le signe directement sur la forme factorisée.'),
      ],
      search: 'yvan monka signe d\'un trinôme',
    },
    {
      id: 'ineq', title: 'Les inéquations du second degré', short: 'Méthode et crochets', train: { notion: 'ineq' },
      keywords: 'inequation inegalite crochets intervalle ensemble de solutions reunion strict large',
      essentiel:
        fbox('Les crochets', '&lt; ou &gt; : ] ouverts [ &nbsp;&nbsp; ≤ ou ≥ : [ fermés ]', `Du côté de ${m('−∞')} et ${m('+∞')}, le crochet est <b>toujours ouvert</b>.`) +
        P(`Selon les cas, la réponse est un intervalle, une réunion ${m('∪')}, un seul nombre ${m('{x₀}')}, ${m('ℝ')} ou ${m('∅')}.`),
      methode: ['Passe tout du même côté pour comparer à 0.', 'Calcule Δ et les racines.', 'Dresse le tableau de signes.', 'Lis les zones demandées (+ pour > 0, − pour < 0).', 'Choisis les crochets : stricts ou larges, toujours ouverts en ±∞.'],
      exemple: {
        enonce: `Résous ${m('x² − x − 6 ≤ 0')}.`,
        steps: line(`Δ = 1 + 24 = 25 ; racines ${fr('1 − 5', '2')} = −2 et ${fr('1 + 5', '2')} = 3`) + signTable(analyse(1, -1, -6)) + P(`On veut ${m('≤ 0')} : la zone − entre les racines, racines comprises. ${m('S = [−2 ; 3]')}`),
      },
      erreurs: [
        { faux: `S = [−∞ ; −2]`, juste: `S = ]−∞ ; −2]`, pourquoi: 'L\'infini n\'est jamais atteint : crochet ouvert.' },
        { faux: `−x² + 4 &lt; 0 ⇔ x² + 4 &lt; 0`, juste: `−x² + 4 &lt; 0 ⇔ x² − 4 &gt; 0`, pourquoi: 'Multiplier par −1 change tous les signes ET le sens de l\'inégalité.' },
        { faux: `x² &gt; 4 ⇔ x &gt; 2`, juste: `x² − 4 &gt; 0 ⇔ x &lt; −2 ou x &gt; 2`, pourquoi: 'Passe tout à gauche et fais le tableau de signes.' },
      ],
      exo: { q: `Résous ${m('−x² + 4 &lt; 0')}.`, r: line(`−x² + 4 &lt; 0 ⇔ x² − 4 &gt; 0 ⇔ (x − 2)(x + 2) &gt; 0`) + P(`${m('a = 1 &gt; 0')} : positif à l'extérieur des racines. ${m('S = ]−∞ ; −2[ ∪ ]2 ; +∞[')}`) },
      videos: [
        V('AEL4qKKNvp8', 'Résoudre une inéquation du second degré', 'La méthode complète par le signe du trinôme.'),
        V('89qx7KTCCdg', 'Inéquation du second degré : exercice (1)', 'Un exercice corrigé pas à pas.'),
        V('_23V3lX-jxo', 'Inéquation du second degré : exercice (2)', 'Un deuxième exercice corrigé pas à pas.'),
      ],
      search: 'yvan monka inéquation second degré',
    },
    {
      id: 'raccourcis', title: 'Raccourcis', short: 'Produit nul, identités, racine évidente, somme et produit', train: { notion: 'racines' },
      keywords: 'raccourcis astuces produit nul identites remarquables racine evidente somme produit des racines c=0 b=0',
      essentiel:
        fbox('Si c = 0 : produit nul', 'ax² + bx = x(ax + b) = 0 ⇔ x = 0 ou x = −b/a') +
        fbox('Si b = 0', 'x² = k : &nbsp; x = ±√k si k &gt; 0', `Si ${m('k &lt; 0')}, pas de solution.`) +
        fbox('Identités remarquables', '(a ± b)² = a² ± 2ab + b² &nbsp; ; &nbsp; a² − b² = (a − b)(a + b)') +
        fbox('Racine évidente', `si a + b + c = 0, alors x₁ = 1 et x₂ = ${fr('c', 'a')}`, 'Essaie aussi x = −1, 2… en remplaçant.') +
        fbox('Somme et produit des racines', `x₁ + x₂ = ${fr('−b', 'a')} &nbsp;&nbsp; x₁ × x₂ = ${fr('c', 'a')}`),
      methode: ['Regarde d\'abord si b = 0 ou c = 0 : pas besoin de Δ.', 'Cherche une identité remarquable.', 'Teste x = 1 (a + b + c = 0 ?) ou x = −1.', 'Trouve l\'autre racine avec le produit c/a.'],
      exemple: {
        enonce: `Résous ${m('3x² − 5x + 2 = 0')} sans calculer Δ.`,
        steps: P(`${m('a + b + c = 3 − 5 + 2 = 0')} : ${m('x₁ = 1')} est racine.`) + line(`x₁ × x₂ = ${fr('c', 'a')} = ${fr(2, 3)} donc x₂ = ${fr(2, 3)}`) + P(`${m(`S = {${fr(2, 3)} ; 1}`)}`),
      },
      erreurs: [
        { faux: `x² = 9 ⇔ x = 3`, juste: `x² = 9 ⇔ x = 3 ou x = −3`, pourquoi: 'Un carré a deux antécédents opposés.' },
        { faux: `x² = 3x ⇔ x = 3 (en divisant par x)`, juste: `x(x − 3) = 0 ⇔ x = 0 ou x = 3`, pourquoi: 'Diviser par x fait perdre la solution 0 : factorise.' },
      ],
      exo: { q: `Trouve une racine évidente de ${m('2x² + 3x − 5 = 0')}, puis l'autre.`, r: P(`${m('2 + 3 − 5 = 0')} : ${m('x₁ = 1')}.`) + line(`x₂ = ${fr('c', 'a')} = −${fr(5, 2)}`) },
      videos: [
        V('UTcryCyG29s', 'Somme et produit des racines', 'Utiliser x₁ + x₂ et x₁ × x₂ pour gagner du temps.'),
        V('OF6BS5f5khs', 'Équations du second degré : cas particuliers', 'Résoudre plus vite les équations particulières.'),
      ],
      search: 'yvan monka somme produit racines second degré',
    },
    {
      id: 'pieges', title: 'Pièges à éviter', short: 'Les erreurs qui coûtent des points', train: { level: 3 },
      keywords: 'pieges erreurs frequentes attention signe carre oubli a sens inegalite',
      essentiel:
        P('Avant de rendre ta copie, relis-toi avec cette liste. Ces erreurs reviennent dans presque toutes les copies :') +
        `<ul><li>le carré d'un nombre négatif : ${m('(−3)² = 9')} ;</li><li>le signe de ${m('−4ac')} quand a et c sont de signes contraires ;</li>
          <li>le dénominateur ${m('2a')} (et pas 2) ;</li><li>le coefficient ${m('a')} devant la forme factorisée ;</li>
          <li>les crochets (stricts ou larges, toujours ouverts en ${m('±∞')}) ;</li><li>le sens de l'inégalité quand on multiplie par un négatif.</li></ul>`,
      methode: ['Vérifie a, b, c et leurs signes.', 'Contrôle Δ (un carré est positif).', 'Vérifie une racine en la remplaçant dans f(x).', 'Relis les crochets et le sens des inégalités.', 'Vérifie que la réponse a du sens (unités, intervalle d\'étude).'],
      exemple: {
        enonce: `Résous ${m('−x² + 2x + 3 &gt; 0')} sans tomber dans les pièges.`,
        steps: P(`On multiplie par ${m('−1')} : <b>le sens change</b>.`) + line(`x² − 2x − 3 &lt; 0`) + line(`Δ = 4 + 12 = 16 ; racines ${fr('2 − 4', '2')} = −1 et ${fr('2 + 4', '2')} = 3`) + P(`Négatif entre les racines, inégalité stricte : ${m('S = ]−1 ; 3[')}.`),
      },
      erreurs: [
        { faux: `x + 9 = 0 donne x = 9`, juste: `x = −9`, pourquoi: 'On soustrait 9 des deux côtés.' },
        { faux: `−(x² − 2x) = −x² − 2x`, juste: `−(x² − 2x) = −x² + 2x`, pourquoi: 'Le signe moins change tous les signes de la parenthèse.' },
        { faux: `Δ &lt; 0 donc S = ∅ pour f(x) &gt; 0`, juste: `si a &gt; 0, S = ℝ`, pourquoi: 'Δ < 0 veut dire « pas de racine », pas « pas de solution » pour une inéquation.' },
        { faux: `−2x &gt; 4 ⇔ x &gt; −2`, juste: `−2x &gt; 4 ⇔ x &lt; −2`, pourquoi: 'Diviser par un négatif change le sens.' },
      ],
      exo: { q: `Trouve l'erreur : « ${m('x² − 4x ≥ 0 ⇔ x ≥ 4')} ».`, r: P(`On a divisé par ${m('x')}, dont le signe est inconnu.`) + line(`x(x − 4) ≥ 0 ⇔ S = ]−∞ ; 0] ∪ [4 ; +∞[`) },
      videos: [
        V('DP81hGC643E', 'QCM pour s\'évaluer (1)', 'Vérifie que tu évites les pièges classiques.'),
        V('Dezqkf7-i3I', 'QCM pour s\'évaluer (2)', 'Une deuxième série de questions pour faire le point.'),
      ],
      search: 'yvan monka second degré erreurs exercices',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });
  const NOTION_CHAP = { delta: 'delta', racines: 'racines', facto: 'facto', sommet: 'canonique', parabole: 'parabole', signe: 'signe', ineq: 'ineq' };

/* ---------- Enregistrement auprès du moteur ---------- */
App.registerChapter({
  id: "second-degre",
  levels: {
    1: { desc: "Résoudre <span class=\"math\">ax² + bx + c = 0</span>" },
    2: { desc: "Inéquations et tableau de signes" },
    3: { desc: "Étude complète d'un trinôme" },
  },
  notions: NOTIONS,
  buildExercise,
  bac: BAC,
  cours: COURS,
  notionCours: NOTION_CHAP,
  videoQuery: VIDEO_Q,
  monkaPage: MONKA_PAGE,
  // exposés pour les tests
  _test: { analyse, correctSet, genTrinome },
});

})();

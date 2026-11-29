/* =====================================================================
   CHAPITRE 3 — SUITES NUMÉRIQUES
   Notions : calcul de termes (explicite / récurrence), suites
   arithmétiques, suites géométriques, sommes de termes, sens de variation.
   Calculs exacts avec la classe F du moteur (fractions).
   ===================================================================== */
(function () {

  /* ---------- Outils ---------- */
  const u = (i, s = 'u') => `${s}<sub>${i}</sub>`;
  const sub = (a, b) => F.of(a).add(F.of(b).neg());
  const pow = (q, n) => { let r = new F(1); for (let k = 0; k < n; k++) r = r.mul(q); return r; };
  const polyN = (a, b, c) => polyTerms([[a, 'n²'], [b, 'n'], [c, '']]);
  /* coefficient devant u_n dans une récurrence : 1 → rien, −1 → « − », fraction affichée */
  const coefU = a => (a.eq(1) ? '' : a.eq(-1) ? M : fmt(a));
  const signed = b => (F.of(b).n < 0 ? ` ${M} ${fmt(F.of(b).neg())}` : ` + ${fmt(b)}`);
  const recText = (a, b) => `${u('n+1')} = ${coefU(a)}${u('n')}${F.of(b).n === 0 ? '' : signed(b)}`;
  const nth = s => (s === 0 ? 'u<sub>0</sub>' : 'u<sub>1</sub>');
  const txt = f => { f = F.of(f); return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`; };

  /* ---------- Étapes de saisie ---------- */
  /* composants de saisie : ceux du moteur, avec le texte d'aide du chapitre */
  const numPart = o => App.ui.numPart({ hint: 'Entier, décimal ou fraction (ex. −7/2).', ...o });
  /* formule à trous : parts = suite de textes et de champs { expect } */
  const SENS = [{ v: 'up', label: 'Croissante' }, { v: 'down', label: 'Décroissante' }, { v: 'ni', label: 'Ni croissante ni décroissante' }];
  const SENS_TXT = { up: 'croissante', down: 'décroissante', ni: 'ni croissante ni décroissante' };
  const sensPart = (correct, why) => choicePart({ notion: 'variation', title: 'Sens de variation', ask: 'Quel est le sens de variation de la suite ?', opts: SENS, correct, answer: `${SENS_TXT[correct][0].toUpperCase() + SENS_TXT[correct].slice(1)}${why ? ' : ' + why : ''}` });

  /* =====================================================================
     GÉNÉRATEURS
     ===================================================================== */
  const halves = [new F(1, 2), new F(3, 2), new F(5, 2), new F(-1, 2), new F(-3, 2), new F(-5, 2)];

  /* --- Termes : forme explicite --- */
  function genExplicit() {
    if (Math.random() < 0.6) {
      const a = pick([1, -1, 2]), b = randInt(-6, 6), c = randInt(-5, 9);
      const f = n => new F(a * n * n + b * n + c);
      const idx = [1, 2, 10];
      return { kind: 'quad', a, b, c, f, idx, def: `${u('n')} = ${polyN(a, b, c)}`,
        detail: n => `${u(n)} = ${a === 1 ? '' : a === -1 ? M : a + ' × '}${n}² ${b < 0 ? M : '+'} ${Math.abs(b)} × ${n} ${c < 0 ? M : '+'} ${Math.abs(c)} = ${fmt(f(n))}` };
    }
    const a = randInt(1, 4), b = randInt(-3, 5), c = randInt(1, 3);
    const f = n => new F(a * n + b, n + c);
    return { kind: 'frac', a, b, c, f, idx: [0, 1, 2],
      def: `${u('n')} = ${fr(polyTerms([[a, 'n'], [b, '']]), polyTerms([[1, 'n'], [c, '']]))}`,
      detail: n => `${u(n)} = ${fr(`${a === 1 ? '' : a + ' × '}${n} ${b < 0 ? M : '+'} ${Math.abs(b)}`, `${n} + ${c}`)} = ${rawThenSimple(a * n + b, n + c)}` };
  }
  /* --- Termes : récurrence u_{n+1} = a u_n + b, ou u_{n+1} = u_n + (pn + k) --- */
  function genRecurrence() {
    if (Math.random() < 0.75) {
      const a = pick([new F(2), new F(3), new F(-1), new F(1, 2), new F(-2), new F(1, 3)]);
      const b = new F(randInt(-4, 5)), u0 = new F(randInt(-3, 6));
      const us = [u0]; for (let k = 0; k < 3; k++) us.push(a.mul(us[k]).add(b));
      return { kind: 'rec', a, b, u0, us, idx: [1, 2, 3], pre: `${m(`${u(0)} = ${fmt(u0)}`)} et, pour tout entier ${m('n')} :`, def: recText(a, b),
        detail: n => `${u(n)} = ${a.eq(1) ? '' : `${fmt(a)} × `}${par(us[n - 1])}${b.n === 0 ? '' : signed(b)} = ${fmt(us[n])}` };
    }
    const p = randInt(1, 3), k = randInt(-2, 4), u0 = new F(randInt(-2, 5));
    const us = [u0]; for (let n = 0; n < 3; n++) us.push(us[n].add(p * n + k));
    return { kind: 'recn', p, k, u0, us, idx: [1, 2, 3], pre: `${m(`${u(0)} = ${fmt(u0)}`)} et, pour tout entier ${m('n')} :`, def: `${u('n+1')} = ${u('n')} + ${polyTerms([[p, 'n'], [k, '']])}`,
      detail: n => `${u(n)} = ${u(n - 1)} + ${p} × ${n - 1} ${k < 0 ? M : '+'} ${Math.abs(k)} = ${fmt(us[n - 1])} ${(p * (n - 1) + k) < 0 ? M : '+'} ${Math.abs(p * (n - 1) + k)} = ${fmt(us[n])}` };
  }

  /* --- Suite arithmétique --- */
  function genArith() {
    const u0 = new F(randInt(-8, 15));
    const r = Math.random() < 0.25 ? pick(halves) : new F(pick([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]));
    const at = n => u0.add(r.mul(n));
    const variant = pick(['u0r', 'two', 'rec']);
    const N = pick([20, 50, 100]);
    let p = randInt(1, 4), q = p + randInt(2, 6);
    const g = { type: 'arith', u0, r, at, variant, N, p, q };
    if (variant === 'u0r') {
      // premier rang où u_n dépasse un seuil (r > 0) ou passe sous un seuil (r < 0)
      const nS = randInt(6, 30), seuil = at(nS).add(r.n > 0 ? new F(-r.n, r.d * 2) : new F(-r.n, r.d * 2));
      // seuil strictement entre u_{nS−1} et u_{nS} : le rang cherché est nS
      g.nS = nS; g.seuil = seuil; g.up = r.n > 0;
    }
    return g;
  }
  /* --- Suite géométrique --- */
  function genGeom() {
    const variant = pick(['u0q', 'two', 'rec']);
    const q = variant === 'two' ? pick([new F(2), new F(3), new F(1, 2), new F(1, 3), new F(3, 2)]) : pick([new F(2), new F(3), new F(-2), new F(1, 2), new F(1, 3), new F(-1, 2), new F(3, 2)]);
    const u0 = new F(pick([1, 2, 3, 4, 5, 6, -1, -2, -3]));
    const at = n => u0.mul(pow(q, n));
    const N = q.d === 1 && Math.abs(q.n) === 3 ? pick([4, 5]) : pick([5, 6]);
    return { type: 'geom', u0, q, at, variant, N };
  }

  /* --- Sommes --- */
  function genSum() {
    const kind = pick(['ints', 'arith', 'arith', 'geom', 'geom']);
    if (kind === 'ints') { const N = pick([10, 20, 30, 50, 100]); return { kind, N, count: N, S: new F(N * (N + 1), 2), terms: n => new F(n + 1) }; }
    if (kind === 'arith') {
      const u0 = randInt(-5, 12), r = pick([2, 3, 4, 5, 7, -2, -3]), N = randInt(9, 24);
      const t = n => new F(u0 + r * n);
      return { kind, u0, r, N, count: N + 1, first: t(0), last: t(N), S: new F((N + 1) * (2 * u0 + r * N), 2), terms: t };
    }
    const q = pick([new F(2), new F(3), new F(1, 2)]), u0 = new F(pick([1, 1, 2, 3, 5])), N = q.eq(3) ? randInt(3, 5) : randInt(4, 7);
    const t = n => u0.mul(pow(q, n));
    // S = u0 × (1 − q^{N+1}) / (1 − q)
    const S = u0.mul(sub(1, pow(q, N + 1))).div(sub(1, q));
    return { kind: 'geom', u0, q, N, count: N + 1, first: t(0), last: t(N), S, terms: t };
  }

  /* --- Sens de variation --- */
  function genVariation() {
    const fam = pick(['arith', 'quad', 'quad', 'recn', 'geom', 'geom']);
    if (fam === 'arith') {
      const c = randInt(-6, 12), r = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      return { fam, def: `${u('n')} = ${polyTerms([[r, 'n'], [c, '']])}`, val: n => new F(c + r * n), diff: [0, r], sens: r > 0 ? 'up' : 'down', r, c };
    }
    if (fam === 'quad') {
      const a = pick([1, -1]), b = 2 * randInt(-4, 4), c = randInt(-5, 8);
      // u_{n+1} − u_n = a(2n + 1) + b = 2a·n + (a + b), toujours impair : jamais nul
      const sens = a === 1 ? (a + b > 0 ? 'up' : 'ni') : (a + b < 0 ? 'down' : 'ni');
      return { fam, a, b, c, def: `${u('n')} = ${polyN(a, b, c)}`, val: n => new F(a * n * n + b * n + c), diff: [2 * a, a + b], sens };
    }
    if (fam === 'recn') {
      let p, k;
      do { p = randInt(-3, 3); k = randInt(-5, 5); } while (k === 0 || (p !== 0 && (-k) % p === 0 && -k / p >= 0));
      const sens = p >= 0 && k > 0 ? 'up' : p <= 0 && k < 0 ? 'down' : 'ni';
      const u0 = randInt(-3, 6);
      const vals = [new F(u0)]; for (let n = 0; n < 40; n++) vals.push(vals[n].add(p * n + k));
      const d = polyTerms([[p, 'n'], [k, '']]);
      return { fam, p, k, u0, pre: `${m(`${u(0)} = ${I(u0)}`)} et, pour tout entier ${m('n')} :`, def: `${u('n+1')} = ${u('n')} ${d.startsWith(M) ? `${M} ${d.slice(1)}` : `+ ${d}`}`, val: n => vals[n], diff: [p, k], sens };
    }
    const q = pick([new F(2), new F(3), new F(1, 2), new F(2, 3), new F(3, 2), new F(-2), new F(-1, 2)]), u0 = new F(pick([1, 2, 3, 5, -1, -2, -4]));
    const sens = q.n < 0 ? 'ni' : (u0.n > 0) === (q.val() > 1) ? 'up' : 'down';
    return { fam, q, u0, def: `${u('n')} = ${fmt(u0).startsWith(M) ? `(${fmt(u0)})` : fmt(u0)} × ${q.d === 1 && q.n > 0 ? fmt(q) : `(${fmt(q)})`}<sup>n</sup>`, val: n => u0.mul(pow(q, n)), ratio: q, sens };
  }

  /* --- Contextes pour le niveau Complet --- */
  const CTX = [
    () => { const u1 = 2 * randInt(6, 12), r = pick([2, 3, 4]), N = pick([15, 20, 25]);
      return { type: 'arith', s: 1, first: new F(u1), raison: new F(r), N, sens: 'up',
        txt: `Dans une salle de spectacle, le premier rang compte ${u1} places et chaque rang compte ${r} places de plus que le précédent. On note ${u('n')} le nombre de places du rang ${m('n')} (${m('n ≥ 1')}).`,
        sumQ: `La salle compte ${N} rangs. Combien de places au total ?` }; },
    () => { const u1 = pick([30, 40, 50, 60]), r = pick([5, 10, 15]), N = pick([8, 10, 12]);
      return { type: 'arith', s: 1, first: new F(u1), raison: new F(r), N, sens: 'up',
        txt: `Une commune plante ${u1} arbres la première année, puis chaque année ${r} arbres de plus que l'année précédente. On note ${u('n')} le nombre d'arbres plantés l'année ${m('n')} (${m('n ≥ 1')}).`,
        sumQ: `Combien d'arbres auront été plantés en ${N} ans ?` }; },
    () => { const r = pick([4, 5, 6]), N = pick([8, 9, 10]), u1 = r * (N + randInt(0, 3));
      return { type: 'arith', s: 1, first: new F(u1), raison: new F(-r), N, sens: 'down',
        txt: `Une librairie vend ${u1} cahiers le premier jour des soldes, puis chaque jour ${r} cahiers de moins que la veille. On note ${u('n')} le nombre de cahiers vendus le jour ${m('n')} (${m('n ≥ 1')}).`,
        sumQ: `Combien de cahiers sont vendus pendant les ${N} premiers jours ?` }; },
    () => { const u1 = pick([1, 2, 5]), N = pick([6, 7, 8]);
      return { type: 'geom', s: 1, first: new F(u1), raison: new F(2), N, sens: 'up',
        txt: `Mathis met ${u1} € de côté la première semaine, puis chaque semaine le double de la semaine précédente. On note ${u('n')} la somme mise de côté la semaine ${m('n')} (${m('n ≥ 1')}).`,
        sumQ: `Quelle somme Mathis aura-t-il mise de côté en ${N} semaines ?` }; },
    () => { const k = pick([5, 6, 7]), u1 = 2 ** (k - 1);
      return { type: 'geom', s: 1, first: new F(u1), raison: new F(1, 2), N: k, sens: 'down',
        txt: `Un tournoi à élimination directe réunit ${2 ** k} joueurs. Au premier tour, il y a ${u1} matchs ; à chaque tour, le nombre de matchs est divisé par 2. On note ${u('n')} le nombre de matchs du tour ${m('n')} (${m('n ≥ 1')}).`,
        sumQ: `Le tournoi compte ${k} tours. Combien de matchs au total ?` }; },
    () => { const u1 = pick([2, 4, 5]), N = pick([4, 5]);
      return { type: 'geom', s: 1, first: new F(u1), raison: new F(3), N, sens: 'up',
        txt: `Un club compte ${u1} nouveaux membres le premier mois ; chaque mois, il y a trois fois plus de nouveaux membres que le mois précédent. On note ${u('n')} le nombre de nouveaux membres le mois ${m('n')} (${m('n ≥ 1')}).`,
        sumQ: `Combien de nouveaux membres au total au bout de ${N} mois ?` }; },
  ];
  function ctxData(c) {
    const at = n => (c.type === 'arith' ? c.first.add(c.raison.mul(n - c.s)) : c.first.mul(pow(c.raison, n - c.s)));
    const last = at(c.N);
    const S = c.type === 'arith' ? new F(c.N).mul(c.first.add(last)).div(2) : c.first.mul(sub(1, pow(c.raison, c.N))).div(sub(1, c.raison));
    return { ...c, at, last, S };
  }

  /* =====================================================================
     CORRECTIONS
     ===================================================================== */
  const corrArithTG = g => step('Terme général', `<p class="formula">Suite arithmétique : ${m(`${u('n')} = ${u(0)} + n × r`)}</p>` + line(`${u('n')} = ${fmt(g.u0)} ${g.r.n < 0 ? M : '+'} ${fmt(g.r.n < 0 ? g.r.neg() : g.r)} × n`));
  const corrGeomTG = g => step('Terme général', `<p class="formula">Suite géométrique : ${m(`${u('n')} = ${u(0)} × q<sup>n</sup>`)}</p>` + line(`${u('n')} = ${par(g.u0)} × ${par(g.q)}<sup>n</sup>`));

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    termes:    { label: 'Calcul de termes', art: 'le calcul de termes',
                 tip: `Forme explicite : remplace ${m('n')} par sa valeur dans ${m(u('n'))}. Récurrence : calcule ${m(u(1))} à partir de ${m(u(0))}, puis ${m(u(2))} à partir de ${m(u(1))}… Mets les nombres négatifs entre parenthèses.` },
    arith:     { label: 'Suites arithmétiques', art: 'les suites arithmétiques',
                 tip: `${m(`${u('n+1')} = ${u('n')} + r`)} ; terme général ${m(`${u('n')} = ${u(0)} + nr`)} (ou ${m(`${u('p')} + (n − p)r`)}). Avec deux termes : ${m(`r = ${fr(`${u('q')} − ${u('p')}`, 'q − p')}`)}.` },
    geom:      { label: 'Suites géométriques', art: 'les suites géométriques',
                 tip: `${m(`${u('n+1')} = q × ${u('n')}`)} ; terme général ${m(`${u('n')} = ${u(0)} × q<sup>n</sup>`)}. Avec deux termes : ${m(`q<sup>q−p</sup> = ${fr(u('q'), u('p'))}`)}.` },
    somme:     { label: 'Sommes de termes', art: 'les sommes de termes',
                 tip: `${m(`1 + 2 + … + n = ${fr('n(n + 1)', '2')}`)}. Arithmétique : nombre de termes × ${m(fr('premier + dernier', '2'))}. Géométrique : ${m(`1 + q + … + q<sup>n</sup> = ${fr('1 − q<sup>n+1</sup>', '1 − q')}`)}. Compte bien les termes : de ${m(u(0))} à ${m(u('n'))}, il y en a ${m('n + 1')}.` },
    variation: { label: 'Sens de variation', art: 'le sens de variation',
                 tip: `Étudie le signe de ${m(`${u('n+1')} − ${u('n')}`)} : positif → croissante, négatif → décroissante. Pour une suite géométrique à termes positifs, compare ${m(fr(u('n+1'), u('n')))} à 1.` },
  };

  /* =====================================================================
     CONSTRUCTION DES EXERCICES
     ===================================================================== */
  function termesExercise() {
    const t = Math.random() < 0.5 ? genExplicit() : genRecurrence();
    const vals = t.idx.map(i => (t.f ? t.f(i) : t.us[i]));
    return {
      tag: 'Calcul de termes',
      statement: `<div class="ctx"><p>On considère la suite ${m('(u<sub>n</sub>)')} définie par ${t.pre || ':'}</p></div><span class="eq">${t.def}</span>`,
      parts: [numPart({ notion: 'termes', title: 'Premiers termes', ask: 'Calcule ces termes.', fields: t.idx.map((i, k) => ({ label: `${u(i)} =`, expect: vals[k] })) })],
      correction: step(t.f ? 'Forme explicite : on remplace n' : 'Récurrence : terme après terme', t.idx.map(i => line(t.detail(i))).join('')),
    };
  }
  function arithExercise() {
    const g = genArith();
    let given, parts = [], corr = '';
    if (g.variant === 'u0r') given = `${m('(u<sub>n</sub>)')} est la suite arithmétique de premier terme ${m(`${u(0)} = ${fmt(g.u0)}`)} et de raison ${m(`r = ${fmt(g.r)}`)}.`;
    else if (g.variant === 'two') given = `${m('(u<sub>n</sub>)')} est une suite arithmétique telle que ${m(`${u(g.p)} = ${fmt(g.at(g.p))}`)} et ${m(`${u(g.q)} = ${fmt(g.at(g.q))}`)}.`;
    else given = `${m('(u<sub>n</sub>)')} est définie par ${m(`${u(0)} = ${fmt(g.u0)}`)} et, pour tout ${m('n')}, ${m(`${u('n+1')} = ${u('n')}${signed(g.r)}`)}.`;
    if (g.variant !== 'u0r') {
      parts.push(numPart({ notion: 'arith', title: 'Raison', ask: 'Quelle est la raison r de la suite ?', fields: [{ label: 'r =', expect: g.r }] }));
      corr += g.variant === 'two'
        ? step('Raison', line(`${u(g.q)} = ${u(g.p)} + (${g.q} − ${g.p})r donc r = ${fr(`${fmt(g.at(g.q))} − ${par(g.at(g.p))}`, g.q - g.p)} = ${fmt(g.r)}`) + line(`${u(0)} = ${u(g.p)} − ${g.p}r = ${fmt(g.at(g.p))} − ${g.p} × ${par(g.r)} = ${fmt(g.u0)}`))
        : step('Raison', P(`On ajoute ${m(fmt(g.r))} à chaque terme : la suite est arithmétique de raison ${m(`r = ${fmt(g.r)}`)}.`));
    }
    parts.push(formulaPart({ notion: 'arith', title: 'Terme général', ask: `Complète le terme général de la suite.`,
      pieces: [`${u('n')} =`, { expect: g.u0 }, '+', { expect: g.r }, '× n'], answer: `${u('n')} = ${fmt(g.u0)}${signed(g.r)} × n`, hint: 'Pour une raison négative, écris −3 dans la case.' }));
    corr += corrArithTG(g);
    if (g.variant === 'u0r') {
      parts.push(numPart({ notion: 'arith', title: 'Seuil', ask: `À partir de quel rang ${m('n')} a-t-on ${m(`${u('n')} ${g.up ? '&gt;' : '&lt;'} ${fmt(g.seuil)}`)} ?`, fields: [{ label: 'n =', expect: new F(g.nS) }], hint: 'Un entier.' }));
      corr += step('Seuil', line(`${fmt(g.u0)}${signed(g.r)}n ${g.up ? '&gt;' : '&lt;'} ${fmt(g.seuil)} ⇔ n &gt; ${fr(`${fmt(g.seuil)} − ${par(g.u0)}`, fmt(g.r))} = ${fmt(sub(g.seuil, g.u0).div(g.r))}`) +
        P(`${g.r.n < 0 ? 'On divise par un nombre négatif : le sens de l\'inégalité change. ' : ''}Le plus petit entier qui convient est ${m(`n = ${g.nS}`)}.`));
    } else {
      parts.push(numPart({ notion: 'arith', title: `Calcul de ${u(g.N)}`, ask: `Calcule ${m(u(g.N))}.`, fields: [{ label: `${u(g.N)} =`, expect: g.at(g.N) }] }));
      corr += step(`Calcul de ${u(g.N)}`, line(`${u(g.N)} = ${fmt(g.u0)}${signed(g.r)} × ${g.N} = ${fmt(g.at(g.N))}`));
    }
    return { tag: 'Suite arithmétique', statement: `<div class="ctx"><p>${given}</p></div>`, parts, correction: corr };
  }
  function geomExercise() {
    const g = genGeom();
    let given, parts = [], corr = '';
    if (g.variant === 'u0q') given = `${m('(u<sub>n</sub>)')} est la suite géométrique de premier terme ${m(`${u(0)} = ${fmt(g.u0)}`)} et de raison ${m(`q = ${fmt(g.q)}`)}.`;
    else if (g.variant === 'two') given = `${m('(u<sub>n</sub>)')} est une suite géométrique de raison ${m('q &gt; 0')} telle que ${m(`${u(1)} = ${fmt(g.at(1))}`)} et ${m(`${u(3)} = ${fmt(g.at(3))}`)}.`;
    else given = `${m('(u<sub>n</sub>)')} est définie par ${m(`${u(0)} = ${fmt(g.u0)}`)} et, pour tout ${m('n')}, ${m(`${u('n+1')} = ${coefU(g.q)}${u('n')}`)}.`;
    if (g.variant !== 'u0q') {
      parts.push(numPart({ notion: 'geom', title: 'Raison', ask: 'Quelle est la raison q de la suite ?', fields: [{ label: 'q =', expect: g.q }] }));
      corr += g.variant === 'two'
        ? step('Raison', line(`${u(3)} = ${u(1)} × q² donc q² = ${fr(fmt(g.at(3)), fmt(g.at(1)))} = ${fmt(g.q.mul(g.q))}`) + P(`Comme ${m('q &gt; 0')}, ${m(`q = ${fmt(g.q)}`)}.`) + line(`${u(0)} = ${fr(u(1), 'q')} = ${fmt(g.u0)}`))
        : step('Raison', P(`On multiplie chaque terme par ${m(fmt(g.q))} : la suite est géométrique de raison ${m(`q = ${fmt(g.q)}`)}.`));
    }
    parts.push(formulaPart({ notion: 'geom', title: 'Terme général', ask: 'Complète le terme général de la suite.',
      pieces: [`${u('n')} =`, { expect: g.u0 }, '×', { expect: g.q, after: '<sup>n</sup>' }], answer: `${u('n')} = ${par(g.u0)} × ${par(g.q)}<sup>n</sup>` }));
    corr += corrGeomTG(g);
    parts.push(numPart({ notion: 'geom', title: `Calcul de ${u(g.N)}`, ask: `Calcule ${m(u(g.N))} (valeur exacte).`, fields: [{ label: `${u(g.N)} =`, expect: g.at(g.N) }] }));
    corr += step(`Calcul de ${u(g.N)}`, line(`${u(g.N)} = ${par(g.u0)} × ${par(g.q)}<sup>${g.N}</sup> = ${par(g.u0)} × ${fmt(pow(g.q, g.N))} = ${fmt(g.at(g.N))}`));
    return { tag: 'Suite géométrique', statement: `<div class="ctx"><p>${given}</p></div>`, parts, correction: corr };
  }
  function sommeExercise() {
    const s = genSum();
    let expr, corr;
    if (s.kind === 'ints') {
      expr = `S = 1 + 2 + 3 + … + ${s.N}`;
      corr = step('Somme des entiers', `<p class="formula">${m(`1 + 2 + … + n = ${fr('n(n + 1)', '2')}`)}</p>` + line(`S = ${fr(`${s.N} × ${s.N + 1}`, 2)} = ${fmt(s.S)}`) + P(`Il y a ${m(s.N)} termes.`));
    } else if (s.kind === 'arith') {
      expr = `S = ${[0, 1, 2].map(n => fmt(s.terms(n))).join(' + ')} + … + ${fmt(s.last)}`.replace(/\+ −/g, `${M} `);
      corr = step('Suite arithmétique', P(`Les termes augmentent de ${m(fmt(new F(s.r)))} : suite arithmétique de raison ${m(s.r)}, de premier terme ${m(fmt(s.first))}.`) +
        line(`${fmt(s.last)} = ${fmt(s.first)}${signed(new F(s.r))} × n ⇔ n = ${s.N} : il y a ${s.N + 1} termes`) +
        `<p class="formula">S = nombre de termes × ${m(fr('premier + dernier', '2'))}</p>` + line(`S = ${s.N + 1} × ${fr(`${fmt(s.first)} + ${par(s.last)}`, 2)} = ${fmt(s.S)}`));
    } else {
      expr = `S = ${[0, 1, 2].map(n => fmt(s.terms(n))).join(' + ')} + … + ${fmt(s.last)}`;
      corr = step('Suite géométrique', P(`Chaque terme est multiplié par ${m(fmt(s.q))} : suite géométrique de raison ${m(fmt(s.q))}, de premier terme ${m(fmt(s.u0))}.`) +
        line(`${fmt(s.last)} = ${fmt(s.u0)} × ${par(s.q)}<sup>${s.N}</sup> : il y a ${s.N + 1} termes`) +
        `<p class="formula">S = premier terme × ${m(fr('1 − q<sup>nombre de termes</sup>', '1 − q'))}</p>` +
        line(`S = ${fmt(s.u0)} × ${fr(`1 − ${par(s.q)}<sup>${s.N + 1}</sup>`, `1 − ${par(s.q)}`)} = ${fmt(s.S)}`));
    }
    return {
      tag: 'Somme de termes',
      statement: `<div class="ctx"><p>On considère la somme :</p></div><span class="eq">${expr}</span>`,
      parts: [numPart({ notion: 'somme', title: 'Somme', ask: 'Combien de termes compte cette somme, et que vaut-elle ?', fields: [{ label: 'Nombre de termes :', expect: new F(s.count) }, { label: 'S =', expect: s.S }] })],
      correction: corr,
    };
  }
  function variationExercise() {
    const v = genVariation();
    const parts = [];
    let corr;
    if (v.fam === 'geom') {
      parts.push(numPart({ notion: 'variation', title: 'Quotient', ask: `Calcule ${m(fr(u('n+1'), u('n')))}.`, fields: [{ label: `${fr(u('n+1'), u('n'))} =`, expect: v.q }], hint: null }));
      corr = step('Quotient', line(`${fr(u('n+1'), u('n'))} = ${fmt(v.q)}`) +
        P(v.q.n < 0 ? `La raison est négative : les termes changent de signe à chaque rang. La suite n'est <b>ni croissante ni décroissante</b>.`
          : `Les termes sont ${v.u0.n > 0 ? 'positifs' : 'négatifs'} et ${m(`q ${v.q.val() > 1 ? '&gt;' : '&lt;'} 1`)} : la suite est <b>${SENS_TXT[v.sens]}</b>.` +
            (v.u0.n < 0 ? ' Attention : avec des termes négatifs, multiplier par un nombre plus grand que 1 fait <b>diminuer</b>.' : '')));
    } else {
      const [p, k] = v.diff;
      parts.push(formulaPart({ notion: 'variation', title: 'Différence', ask: `Exprime ${m(`${u('n+1')} − ${u('n')}`)} en fonction de ${m('n')}.`,
        pieces: [`${u('n+1')} − ${u('n')} =`, { expect: new F(p) }, 'n +', { expect: new F(k) }], answer: `${u('n+1')} − ${u('n')} = ${polyTerms([[p, 'n'], [k, '']])}`,
        hint: 'Mets 0 devant n si la différence est constante.' }));
      const dTxt = polyTerms([[p, 'n'], [k, '']]);
      let why;
      if (v.fam === 'arith') why = `C'est une constante ${v.r > 0 ? 'positive' : 'négative'}.`;
      else if (v.sens === 'ni') why = `Ce nombre change de signe : il vaut ${m(k)} pour ${m('n = 0')} et ${m(p + k)} pour ${m('n = 1')}…`;
      else why = `Pour tout ${m('n ≥ 0')}, ${m(dTxt)} est ${v.sens === 'up' ? 'strictement positif' : 'strictement négatif'}.`;
      const devel = v.fam === 'quad' ? line(`${u('n+1')} − ${u('n')} = ${v.a === 1 ? '' : M}(n + 1)² ${v.b < 0 ? M : '+'} ${Math.abs(v.b)}(n + 1) ${v.a === 1 ? M : '+'} n² ${v.b < 0 ? '+' : M} ${Math.abs(v.b)}n = ${dTxt}`) : '';
      corr = step('Différence', devel + line(`${u('n+1')} − ${u('n')} = ${dTxt}`) + P(why) + P(`La suite est <b>${SENS_TXT[v.sens]}</b>.`));
    }
    parts.push(sensPart(v.sens));
    const intro = v.pre ? `On considère la suite définie par ${v.pre}` : `On considère la suite définie pour tout entier ${m('n ≥ 0')} par :`;
    return { tag: 'Sens de variation', statement: `<div class="ctx"><p>${intro}</p></div><span class="eq">${v.def}</span>`, parts, correction: corr, _v: v };
  }
  function contextExercise() {
    const c = ctxData(pick(CTX)());
    const isA = c.type === 'arith', R = c.raison;
    const parts = [
      numPart({ notion: 'termes', title: 'Premiers termes', ask: `Donne ${m(u(2))} et ${m(u(3))}.`, fields: [{ label: `${u(2)} =`, expect: c.at(2) }, { label: `${u(3)} =`, expect: c.at(3) }] }),
      choicePart({ notion: isA ? 'arith' : 'geom', title: 'Nature', ask: 'Quelle est la nature de la suite ?',
        opts: [{ v: 'arith', label: 'Arithmétique' }, { v: 'geom', label: 'Géométrique' }, { v: 'ni', label: 'Ni l\'une ni l\'autre' }], correct: c.type, answer: isA ? 'Arithmétique' : 'Géométrique' }),
      numPart({ notion: isA ? 'arith' : 'geom', title: 'Raison', ask: 'Quelle est sa raison ?', fields: [{ label: isA ? 'r =' : 'q =', expect: R }] }),
      formulaPart({ notion: isA ? 'arith' : 'geom', title: 'Terme général', ask: `Complète l'expression de ${m(u('n'))} pour ${m('n ≥ 1')}.`,
        pieces: isA ? [`${u('n')} =`, { expect: c.first }, '+', { expect: R }, '× (n − 1)'] : [`${u('n')} =`, { expect: c.first }, '×', { expect: R, after: '<sup>n−1</sup>' }],
        answer: isA ? `${u('n')} = ${fmt(c.first)}${signed(R)}(n − 1)` : `${u('n')} = ${fmt(c.first)} × ${par(R)}<sup>n−1</sup>`, hint: 'Le premier terme est ' + `${m(u(1))}.` }),
      sensPart(c.sens),
      numPart({ notion: 'somme', title: 'Total', ask: c.sumQ, fields: [{ label: 'Total =', expect: c.S }], hint: null }),
    ];
    const corr =
      step('Premiers termes', line(`${u(2)} = ${fmt(c.at(2))} ; ${u(3)} = ${fmt(c.at(3))}`)) +
      step('Nature et raison', P(isA ? `On ajoute toujours ${m(fmt(R))} : suite <b>arithmétique</b> de raison ${m(`r = ${fmt(R)}`)}.` : `On multiplie toujours par ${m(fmt(R))} : suite <b>géométrique</b> de raison ${m(`q = ${fmt(R)}`)}.`)) +
      step('Terme général', `<p class="formula">Le premier terme est ${m(u(1))} : ${m(isA ? `${u('n')} = ${u(1)} + (n − 1)r` : `${u('n')} = ${u(1)} × q<sup>n−1</sup>`)}</p>` +
        line(isA ? `${u('n')} = ${fmt(c.first)}${signed(R)}(n − 1)` : `${u('n')} = ${fmt(c.first)} × ${par(R)}<sup>n−1</sup>`)) +
      step('Sens de variation', P(isA ? `La raison est ${R.n > 0 ? 'positive' : 'négative'} : la suite est <b>${SENS_TXT[c.sens]}</b>.` : `Les termes sont positifs et ${m(`q ${R.val() > 1 ? '&gt;' : '&lt;'} 1`)} : la suite est <b>${SENS_TXT[c.sens]}</b>.`)) +
      step('Total', isA
        ? line(`${u(c.N)} = ${fmt(c.last)} ; S = ${c.N} × ${fr(`${fmt(c.first)} + ${fmt(c.last)}`, 2)} = ${fmt(c.S)}`)
        : line(`S = ${fmt(c.first)} × ${fr(`1 − ${par(R)}<sup>${c.N}</sup>`, `1 − ${par(R)}`)} = ${fmt(c.S)}`) + P(`La somme compte ${m(c.N)} termes, de ${m(u(1))} à ${m(u(c.N))}.`));
    return { tag: 'Problème', statement: `<div class="ctx"><p>${c.txt}</p></div>`, parts, correction: corr, _c: c };
  }

  function buildExercise(cfg) {
    const n = cfg.notion;
    let ex;
    if (!n) ex = cfg.level === 1 ? termesExercise() : cfg.level === 2 ? (Math.random() < 0.5 ? arithExercise() : geomExercise()) : contextExercise();
    else ex = { termes: termesExercise, arith: arithExercise, geom: geomExercise, somme: sommeExercise, variation: variationExercise }[n]();
    ex.results = ex.parts.map(() => null);
    return ex;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés)
     ===================================================================== */
  const BAC = [
    {
      id: 'theatre', title: 'Les rangs du théâtre', duration: 30,
      tags: ['Suite arithmétique', 'Somme', 'Seuil'],
      intro: P(`Dans un théâtre, le premier rang compte ${m('18')} places, et chaque rang compte ${m('2')} places de plus que le précédent. Le théâtre a ${m('20')} rangs.`) +
        P(`On note ${m(u('n'))} le nombre de places du rang ${m('n')}, pour ${m('1 ≤ n ≤ 20')} ; ainsi ${m(`${u(1)} = 18`)}.`),
      questions: [
        { num: '1', pts: 2, topic: 'Calcul de termes', notion: 'termes', q: `Calcule ${m(u(2))} et ${m(u(3))}.`, corr: line(`${u(2)} = 20 ; ${u(3)} = 22`), method: ['Ajoute 2 places à chaque rang.'] },
        { num: '2', pts: 3, topic: 'Nature', notion: 'arith', q: `Justifie que ${m('(u<sub>n</sub>)')} est arithmétique ; donne sa raison.`,
          corr: line(`${u('n+1')} = ${u('n')} + 2`) + P('Suite arithmétique de raison 2.'), method: ['Traduis « 2 places de plus » par une relation entre u_{n+1} et u_n.'] },
        { num: '3', pts: 4, topic: 'Terme général', notion: 'arith', q: `Exprime ${m(u('n'))} en fonction de ${m('n')}, puis calcule ${m(u(20))}.`,
          corr: line(`${u('n')} = ${u(1)} + (n − 1) × 2 = 18 + 2n − 2 = 16 + 2n`) + line(`${u(20)} = 16 + 40 = 56`), method: ['Le premier terme est u_1 : u_n = u_1 + (n − 1)r.', 'Développe et réduis.'] },
        { num: '4', pts: 5, topic: 'Somme', notion: 'somme', q: 'Combien de places compte le théâtre ?',
          corr: line(`S = ${u(1)} + … + ${u(20)} = 20 × ${fr('18 + 56', '2')} = 20 × 37 = 740`), method: ['Compte les termes : de u_1 à u_20, il y en a 20.', 'S = nombre de termes × (premier + dernier) / 2.'] },
        { num: '5', pts: 4, topic: 'Seuil', notion: 'arith', q: 'À partir de quel rang y a-t-il au moins 40 places ?',
          corr: line('16 + 2n ≥ 40 ⇔ 2n ≥ 24 ⇔ n ≥ 12') + P('À partir du <b>12e rang</b>.'), method: ['Écris l\'inéquation u_n ≥ 40 avec la formule.', 'Résous-la, puis prends le plus petit entier.'] },
        { num: '6', pts: 2, topic: 'Sens de variation', notion: 'variation', q: `Quel est le sens de variation de ${m('(u<sub>n</sub>)')} ?`,
          corr: P(`${m(`${u('n+1')} − ${u('n')} = 2 &gt; 0`)} : la suite est <b>croissante</b>.`), method: ['Signe de la raison (ou de u_{n+1} − u_n).'] },
      ],
    },
    {
      id: 'rumeur', title: 'La rumeur', duration: 60,
      tags: ['Suite géométrique', 'Somme', 'Seuil'],
      intro: P(`À 8 h, un élève raconte une rumeur à 3 personnes. Chaque quart d'heure, chaque personne qui vient de l'apprendre la raconte à 3 nouvelles personnes.`) +
        P(`On note ${m(`${u(0)} = 1`)} (l'élève de départ) et ${m(u('n'))} le nombre de personnes qui apprennent la rumeur au ${m('n')}-ième quart d'heure.`),
      questions: [
        { num: '1', pts: 2, topic: 'Calcul de termes', notion: 'termes', q: `Calcule ${m(u(1))}, ${m(u(2))} et ${m(u(3))}.`, corr: line(`${u(1)} = 3 ; ${u(2)} = 9 ; ${u(3)} = 27`), method: ['Chaque nouvelle personne la raconte à 3 autres : on multiplie par 3.'] },
        { num: '2', pts: 3, topic: 'Nature', notion: 'geom', q: `Quelle est la nature de la suite ${m('(u<sub>n</sub>)')} ? Exprime ${m(u('n'))} en fonction de ${m('n')}.`,
          corr: line(`${u('n+1')} = 3${u('n')}`) + P(`Géométrique de raison 3 et de premier terme 1 : ${m(`${u('n')} = 3<sup>n</sup>`)}.`), method: ['Traduis « 3 nouvelles personnes chacune » par u_{n+1} = 3u_n.', 'u_n = u_0 × q^n.'] },
        { num: '3', pts: 2, topic: 'Calcul de termes', notion: 'geom', q: `Calcule ${m(u(5))}.`, corr: line(`${u(5)} = 3<sup>5</sup> = 243`), method: ['3^5 = 3 × 3 × 3 × 3 × 3.'] },
        { num: '4', pts: 5, topic: 'Somme', notion: 'somme', q: 'Combien de personnes connaissent la rumeur à 9 h 15 (après 5 quarts d\'heure), élève de départ compris ?',
          corr: line(`${u(0)} + … + ${u(5)} = ${fr('1 − 3<sup>6</sup>', '1 − 3')} = ${fr('3<sup>6</sup> − 1', 2)} = ${fr('728', 2)} = 364`), method: ['De u_0 à u_5, il y a 6 termes.', 'Somme géométrique : 1 + q + … + q^n = (1 − q^{n+1}) / (1 − q).', '3^6 = 729.'] },
        { num: '5', pts: 5, topic: 'Seuil', notion: 'somme', q: 'Le lycée compte 1 000 élèves. À quelle heure tout le lycée peut-il être au courant ?',
          corr: P(`Après ${m('n')} quarts d'heure, ${m(fr('3<sup>n+1</sup> − 1', 2))} personnes savent.`) + line(`n = 5 : 364 &lt; 1 000 ; n = 6 : ${fr('3<sup>7</sup> − 1', 2)} = ${fr('2 186', 2)} = 1 093 ≥ 1 000`) + P('Au bout de 6 quarts d\'heure, soit à <b>9 h 30</b>.'),
          method: ['Exprime le total après n quarts d\'heure.', 'Teste les valeurs de n une par une.', 'Convertis en heure : 6 quarts d\'heure = 1 h 30.'] },
        { num: '6', pts: 3, topic: 'Sens de variation', notion: 'variation', q: `Montre que ${m('(u<sub>n</sub>)')} est croissante.`,
          corr: line(`${u('n+1')} − ${u('n')} = 3<sup>n+1</sup> − 3<sup>n</sup> = 3<sup>n</sup>(3 − 1) = 2 × 3<sup>n</sup> &gt; 0`), method: ['Calcule u_{n+1} − u_n et factorise par 3^n.'] },
      ],
    },
    {
      id: 'recurrence', title: 'Une suite auxiliaire', duration: 60,
      tags: ['Récurrence', 'Suite géométrique', 'Variations'],
      intro: P(`On considère la suite ${m('(u<sub>n</sub>)')} définie par ${m(`${u(0)} = 10`)} et, pour tout entier ${m('n')}, ${m(`${u('n+1')} = ${fr(1, 2)}${u('n')} + 3`)}.`) +
        P(`On pose, pour tout entier ${m('n')}, ${m(`${u('n', 'v')} = ${u('n')} − 6`)}.`),
      questions: [
        { num: '1', pts: 3, topic: 'Calcul de termes', notion: 'termes', q: `Calcule ${m(u(1))}, ${m(u(2))} et ${m(u(3))}.`,
          corr: line(`${u(1)} = 5 + 3 = 8 ; ${u(2)} = 4 + 3 = 7 ; ${u(3)} = 3,5 + 3 = 6,5`), method: ['Applique la relation de récurrence terme après terme.'] },
        { num: '2', pts: 2, topic: 'Arithmétique ?', notion: 'arith', q: `La suite ${m('(u<sub>n</sub>)')} est-elle arithmétique ?`,
          corr: line(`${u(1)} − ${u(0)} = −2 et ${u(2)} − ${u(1)} = −1`) + P('Les différences ne sont pas égales : <b>non</b>.'), method: ['Un contre-exemple suffit : compare deux différences successives.'] },
        { num: '3', pts: 5, topic: 'Suite géométrique', notion: 'geom', q: `Montre que ${m('(v<sub>n</sub>)')} est géométrique ; précise sa raison et ${m(u(0, 'v'))}.`,
          corr: line(`${u('n+1', 'v')} = ${u('n+1')} − 6 = ${fr(1, 2)}${u('n')} + 3 − 6 = ${fr(1, 2)}${u('n')} − 3 = ${fr(1, 2)}(${u('n')} − 6) = ${fr(1, 2)}${u('n', 'v')}`) +
            P(`Géométrique de raison ${m(fr(1, 2))}, avec ${m(`${u(0, 'v')} = 10 − 6 = 4`)}.`),
          method: ['Écris v_{n+1} = u_{n+1} − 6, puis remplace u_{n+1} par la récurrence.', 'Factorise par 1/2 pour faire apparaître v_n.'] },
        { num: '4', pts: 4, topic: 'Terme général', notion: 'geom', q: `Exprime ${m(u('n', 'v'))}, puis ${m(u('n'))}, en fonction de ${m('n')}.`,
          corr: line(`${u('n', 'v')} = 4 × (${fr(1, 2)})<sup>n</sup>`) + line(`${u('n')} = ${u('n', 'v')} + 6 = 6 + 4 × (${fr(1, 2)})<sup>n</sup>`), method: ['v_n = v_0 × q^n.', 'u_n = v_n + 6.'] },
        { num: '5', pts: 6, topic: 'Sens de variation', notion: 'variation', q: `Étudie le sens de variation de ${m('(u<sub>n</sub>)')}.`,
          corr: line(`${u('n+1')} − ${u('n')} = 4(${fr(1, 2)})<sup>n+1</sup> − 4(${fr(1, 2)})<sup>n</sup> = 4(${fr(1, 2)})<sup>n</sup>(${fr(1, 2)} − 1) = −2(${fr(1, 2)})<sup>n</sup>`) +
            P(`Ce nombre est strictement négatif : la suite est <b>décroissante</b>.`),
          method: ['Utilise la forme explicite de u_n.', 'Factorise par (1/2)^n, qui est positif.'] },
      ],
    },
    {
      id: 'explicite', title: 'Deux suites explicites', duration: 60,
      tags: ['Forme explicite', 'Variations', 'Somme'],
      intro: P(`On considère les suites définies pour tout entier ${m('n')} par ${m(`${u('n')} = 2n² − 5n + 3`)} et ${m(`${u('n', 'w')} = 3n + 1`)}.`),
      questions: [
        { num: '1', pts: 3, topic: 'Calcul de termes', notion: 'termes', q: `Calcule ${m(u(0))}, ${m(u(1))}, ${m(u(2))} et ${m(u(3))}.`, corr: line(`${u(0)} = 3 ; ${u(1)} = 0 ; ${u(2)} = 1 ; ${u(3)} = 6`), method: ['Remplace n par sa valeur, carré d\'abord.'] },
        { num: '2', pts: 4, topic: 'Différence', notion: 'variation', q: `Montre que ${m(`${u('n+1')} − ${u('n')} = 4n − 3`)}.`,
          corr: line(`${u('n+1')} = 2(n + 1)² − 5(n + 1) + 3 = 2n² + 4n + 2 − 5n − 5 + 3 = 2n² − n`) + line(`${u('n+1')} − ${u('n')} = 2n² − n − (2n² − 5n + 3) = 4n − 3`), method: ['Calcule u_{n+1} en remplaçant n par n + 1.', 'Développe (n + 1)², puis soustrais u_n.'] },
        { num: '3', pts: 4, topic: 'Sens de variation', notion: 'variation', q: `Étudie le sens de variation de ${m('(u<sub>n</sub>)')}.`,
          corr: P(`${m('4n − 3 &lt; 0')} pour ${m('n = 0')} et ${m('4n − 3 &gt; 0')} pour ${m('n ≥ 1')}.`) + P(`La suite est <b>croissante à partir du rang 1</b> (elle n'est pas croissante sur tout ℕ, car ${m(`${u(1)} &lt; ${u(0)}`)}).`),
          method: ['Étudie le signe de 4n − 3 selon les valeurs entières de n.', 'Attention au premier terme.'] },
        { num: '4', pts: 3, topic: 'Suite arithmétique', notion: 'arith', q: `Montre que ${m('(w<sub>n</sub>)')} est arithmétique.`, corr: line(`${u('n+1', 'w')} − ${u('n', 'w')} = 3(n + 1) + 1 − 3n − 1 = 3`) + P('Arithmétique de raison 3, de premier terme 1.'), method: ['Calcule w_{n+1} − w_n : c\'est une constante.'] },
        { num: '5', pts: 6, topic: 'Somme', notion: 'somme', q: `Calcule ${m(`${u(0, 'w')} + ${u(1, 'w')} + … + ${u(20, 'w')}`)}.`,
          corr: line(`${u(20, 'w')} = 61 ; il y a 21 termes`) + line(`S = 21 × ${fr('1 + 61', 2)} = 21 × 31 = 651`), method: ['De w_0 à w_20 : 21 termes.', 'S = nombre de termes × (premier + dernier) / 2.'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos relevées sur maths-et-tiques.fr, sections #2 et #3, et vérifiées)
     ===================================================================== */
  const COURS = [
    {
      id: 'generalites', title: 'Généralités sur les suites', short: 'Explicite, récurrence, calcul de termes', train: { notion: 'termes' },
      keywords: 'suite definition terme rang explicite recurrence calculer premiers termes',
      essentiel:
        P(`Une suite ${m('(u<sub>n</sub>)')} associe à chaque entier ${m('n')} un nombre ${m(u('n'))}, le <b>terme de rang n</b>.`) +
        fbox('Forme explicite', `${u('n')} = f(n)`, `On calcule directement : par exemple ${m(`${u('n')} = n² + 1`)} donne ${m(`${u(10)} = 101`)}.`) +
        fbox('Par récurrence', `${u(0)} donné &nbsp; et &nbsp; ${u('n+1')} = f(${u('n')})`, 'On calcule les termes de proche en proche.'),
      methode: ['Repère si la suite est explicite ou récurrente.', 'Explicite : remplace n par sa valeur.', 'Récurrente : calcule u_1, puis u_2, puis u_3…', 'Mets les valeurs négatives entre parenthèses.'],
      exemple: { enonce: `${m(`${u(0)} = 2`)} et ${m(`${u('n+1')} = 3${u('n')} − 1`)}. Calcule ${m(u(3))}.`,
        steps: line(`${u(1)} = 3 × 2 − 1 = 5 ; ${u(2)} = 3 × 5 − 1 = 14 ; ${u(3)} = 3 × 14 − 1 = 41`) },
      erreurs: [{ faux: `${u('n+1')} = 3${u('n')} − 1 : ${u(3)} = 3 × 3 − 1`, juste: `${u(3)} = 3 × ${u(2)} − 1`, pourquoi: 'Dans une récurrence, on utilise le terme précédent, pas le rang.' },
        { faux: `${u('n')} = n² − 2n : ${u('n+1')} = n² − 2n + 1`, juste: `${u('n+1')} = (n + 1)² − 2(n + 1)`, pourquoi: 'On remplace chaque n par n + 1.' }],
      exo: { q: `${m(`${u('n')} = ${fr('2n + 1', 'n + 3')}`)}. Calcule ${m(u(0))} et ${m(u(2))}.`, r: line(`${u(0)} = ${fr(1, 3)} ; ${u(2)} = ${fr(5, 5)} = 1`) },
      videos: [V('8I6dotcdW3I', 'Le cours sur les suites', 'Le cours complet en vidéo.'), V('HacflVQ7DIE', 'Calculer les premiers termes d\'une suite (1)', 'Premier exemple de calcul de termes.'), V('C38g2fHFttw', 'Calculer les premiers termes d\'une suite (2)', 'Deuxième exemple de calcul de termes.')],
      search: 'yvan monka suites calculer termes',
    },
    {
      id: 'arith', title: 'Suites arithmétiques', short: 'On ajoute toujours la même raison', train: { notion: 'arith' },
      keywords: 'suite arithmetique raison r terme general un = u0 + nr ajouter',
      essentiel:
        fbox('Définition', `${u('n+1')} = ${u('n')} + r`, `${m('r')} est la <b>raison</b>.`) +
        fbox('Terme général', `${u('n')} = ${u(0)} + nr &nbsp;&nbsp; ou &nbsp;&nbsp; ${u('n')} = ${u('p')} + (n − p)r`),
      methode: [`Pour montrer qu'une suite est arithmétique : calcule ${u('n+1')} − ${u('n')} et vérifie que c'est une constante.`, 'Repère le premier terme (u_0 ou u_1) et la raison.', 'Écris le terme général et remplace.'],
      exemple: { enonce: `Suite arithmétique avec ${m(`${u(3)} = 11`)} et ${m(`${u(8)} = 26`)}.`,
        steps: line(`${u(8)} = ${u(3)} + 5r ⇔ 26 = 11 + 5r ⇔ r = 3`) + line(`${u(0)} = ${u(3)} − 3r = 2 ; ${u('n')} = 2 + 3n`) },
      erreurs: [{ faux: `${u(1)} = 5, r = 2 : ${u('n')} = 5 + 2n`, juste: `${u('n')} = 5 + 2(n − 1)`, pourquoi: 'Quand le premier terme est u_1, on utilise (n − 1).' }],
      exo: { q: `${m(`${u(0)} = −4`)}, ${m('r = 3')}. Calcule ${m(u(50))}.`, r: line(`${u(50)} = −4 + 50 × 3 = 146`) },
      videos: [V('05UHsy9G4M4', 'Le cours sur les suites arithmétiques et géométriques', 'Le cours complet en vidéo.'), V('6O0KhPMHvBA', 'Expression générale d\'une suite arithmétique', 'Écrire u_n en fonction de n.'), V('YCokWYcBBOk', 'Démontrer qu\'une suite est arithmétique', 'La méthode de la différence u_{n+1} − u_n.')],
      search: 'yvan monka suite arithmétique',
    },
    {
      id: 'geom', title: 'Suites géométriques', short: 'On multiplie toujours par la même raison', train: { notion: 'geom' },
      keywords: 'suite geometrique raison q terme general un = u0 qn multiplier pourcentage',
      essentiel:
        fbox('Définition', `${u('n+1')} = q × ${u('n')}`, `${m('q')} est la <b>raison</b>.`) +
        fbox('Terme général', `${u('n')} = ${u(0)} × q<sup>n</sup> &nbsp;&nbsp; ou &nbsp;&nbsp; ${u('n')} = ${u('p')} × q<sup>n−p</sup>`) +
        P(`Augmenter de ${m('t %')}, c'est multiplier par ${m(`1 + ${fr('t', 100)}`)} : une suite géométrique.`),
      methode: ['Pour montrer qu\'une suite est géométrique : exprime u_{n+1} sous la forme q × u_n.', 'Repère u_0 (ou u_1) et q.', 'Écris u_n = u_0 × q^n.'],
      exemple: { enonce: `Suite géométrique de raison ${m('q &gt; 0')} avec ${m(`${u(1)} = 6`)} et ${m(`${u(3)} = 54`)}.`,
        steps: line(`${u(3)} = ${u(1)} × q² ⇔ q² = 9 ⇔ q = 3`) + line(`${u(0)} = ${fr(6, 3)} = 2 ; ${u('n')} = 2 × 3<sup>n</sup>`) },
      erreurs: [{ faux: `${u('n')} = ${u(0)} × q × n`, juste: `${u('n')} = ${u(0)} × q<sup>n</sup>`, pourquoi: 'On multiplie n fois par q : c\'est une puissance.' },
        { faux: '+5 % : q = 5', juste: '+5 % : q = 1,05', pourquoi: 'Augmenter de 5 %, c\'est multiplier par 1 + 0,05.' }],
      exo: { q: `${m(`${u(0)} = 3`)}, ${m('q = −2')}. Calcule ${m(u(4))}.`, r: line(`${u(4)} = 3 × (−2)<sup>4</sup> = 3 × 16 = 48`) },
      videos: [V('WTmdtbQpa0c', 'Expression générale d\'une suite géométrique', 'Écrire u_n en fonction de n.'), V('YPbEHxuMaeQ', 'Démontrer qu\'une suite est géométrique', 'Faire apparaître u_{n+1} = q × u_n.'), V('pHq6oClOylU', 'Reconnaître une suite arithmétique ou géométrique', 'Distinguer les deux types de suites.')],
      search: 'yvan monka suite géométrique',
    },
    {
      id: 'sommes', title: 'Sommes de termes', short: 'Arithmétique et géométrique', train: { notion: 'somme' },
      keywords: 'somme termes 1+2+...+n nombre de termes premier dernier 1+q+q2',
      essentiel:
        fbox('Entiers', `1 + 2 + … + n = ${fr('n(n + 1)', '2')}`) +
        fbox('Suite arithmétique', `S = (nombre de termes) × ${fr('premier + dernier', '2')}`) +
        fbox('Suite géométrique (q ≠ 1)', `1 + q + q² + … + q<sup>n</sup> = ${fr('1 − q<sup>n+1</sup>', '1 − q')}`, `Avec un premier terme ${m('a')} : ${m(`S = a × ${fr('1 − q<sup>nombre de termes</sup>', '1 − q')}`)}.`),
      methode: ['Identifie la suite (arithmétique ou géométrique).', 'Compte les termes : de u_p à u_n, il y en a n − p + 1.', 'Applique la bonne formule.'],
      exemple: { enonce: `Calcule ${m('S = 1 + 2 + 4 + … + 256')}.`, steps: line('256 = 2<sup>8</sup> : 9 termes') + line(`S = ${fr('1 − 2<sup>9</sup>', '1 − 2')} = 2<sup>9</sup> − 1 = 511`) },
      erreurs: [{ faux: `${u(0)} + … + ${u(10)} : 10 termes`, juste: '11 termes', pourquoi: 'De 0 à 10 inclus, il y a 11 entiers.' }],
      exo: { q: `Calcule ${m('3 + 7 + 11 + … + 43')}.`, r: line('43 = 3 + 4 × 10 : 11 termes') + line(`S = 11 × ${fr('3 + 43', 2)} = 253`) },
      videos: [V('WeDtB9ZUTHs', 'Somme des termes d\'une suite arithmétique (1)', 'Premier exemple de somme.'), V('rIaYMXPbWE8', 'Somme des termes d\'une suite géométrique (1)', 'Premier exemple de somme géométrique.'), V('XcszOqP9sbk', 'Somme des termes d\'une suite géométrique (2)', 'Deuxième exemple de somme géométrique.')],
      search: 'yvan monka somme termes suite',
    },
    {
      id: 'variation', title: 'Sens de variation', short: 'Signe de u_{n+1} − u_n', train: { notion: 'variation' },
      keywords: 'sens de variation croissante decroissante difference quotient signe',
      essentiel:
        fbox('Méthode de la différence', `${u('n+1')} − ${u('n')} &gt; 0 ⇒ croissante`, `Si la différence est négative pour tout ${m('n')}, la suite est décroissante.`) +
        P(`Suite arithmétique : croissante si ${m('r &gt; 0')}, décroissante si ${m('r &lt; 0')}.`) +
        P(`Suite géométrique à termes positifs : croissante si ${m('q &gt; 1')}, décroissante si ${m('0 &lt; q &lt; 1')}. Si ${m('q &lt; 0')}, ni l'un ni l'autre.`),
      methode: ['Calcule u_{n+1} − u_n et simplifie.', 'Étudie son signe pour tout entier n ≥ 0.', 'Conclus.'],
      exemple: { enonce: `${m(`${u('n')} = n² + 4n`)}.`, steps: line(`${u('n+1')} − ${u('n')} = (n + 1)² + 4(n + 1) − n² − 4n = 2n + 5 &gt; 0`) + P('Suite croissante.') },
      erreurs: [{ faux: `${u(0)} &lt; ${u(1)} donc croissante`, juste: 'il faut le prouver pour tout n', pourquoi: 'Deux termes ne suffisent pas : étudie u_{n+1} − u_n en général.' },
        { faux: `${u('n')} = −3 × 2<sup>n</sup> : croissante car q = 2 &gt; 1`, juste: 'décroissante', pourquoi: 'Les termes sont négatifs : ils diminuent quand on multiplie par 2.' }],
      exo: { q: `${m(`${u('n')} = 7 − 2n`)} : sens de variation ?`, r: line(`${u('n+1')} − ${u('n')} = −2 &lt; 0`) + P('Décroissante.') },
      videos: [V('DFz8LDKCw9Y', 'Étudier le sens de variation d\'une suite (1)', 'La méthode de la différence.'), V('2DYDVje53ss', 'Étudier le sens de variation d\'une suite (2)', 'Un deuxième exemple.'), V('vLshnJqW-64', 'Sens de variation d\'une suite géométrique', 'Selon la raison et le premier terme.')],
      search: 'yvan monka sens de variation suite',
    },
    {
      id: 'modeliser', title: 'Modéliser avec une suite', short: 'Ajout constant ou pourcentage', train: { level: 3 },
      keywords: 'modeliser probleme pourcentage augmentation diminution contexte interet',
      essentiel:
        `<ul><li>« On ajoute / retire la même quantité » → suite <b>arithmétique</b>.</li><li>« On augmente / diminue du même pourcentage » ou « on multiplie par… » → suite <b>géométrique</b>.</li></ul>` +
        fbox('Pourcentages', `+t % : q = 1 + ${fr('t', 100)} &nbsp;&nbsp; −t % : q = 1 − ${fr('t', 100)}`),
      methode: ['Repère le premier terme et son rang (u_0 ou u_1).', 'Traduis l\'évolution par une relation entre u_{n+1} et u_n.', 'Reconnais la nature de la suite et écris son terme général.'],
      exemple: { enonce: 'Une ville a 20 000 habitants ; sa population augmente de 5 % par an.', steps: line(`${u(0)} = 20 000 ; ${u('n+1')} = 1,05 × ${u('n')} ; ${u('n')} = 20 000 × 1,05<sup>n</sup>`) },
      erreurs: [{ faux: '−20 % : q = −0,2', juste: 'q = 0,8', pourquoi: 'Diminuer de 20 %, c\'est garder 80 %.' }],
      exo: { q: 'Un abonnement coûte 30 € et augmente de 2 € chaque année. Nature de la suite des prix ?', r: P('Arithmétique de raison 2 : on ajoute 2 € chaque année.') },
      videos: [V('9Kox2DDd1wI', 'Résoudre un problème (avec %) à l\'aide d\'une suite', 'Un exercice corrigé de modélisation.'), V('A8lSieLmhbQ', 'Déterminer l\'expression d\'une suite', 'Passer de l\'énoncé à la formule.'), V('dnNfQB7HbGs', 'Déterminer la nature d\'une suite', 'Un exercice corrigé.')],
      search: 'yvan monka suite problème pourcentage',
    },
    {
      id: 'pieges', title: 'Pièges à éviter', short: 'Les erreurs qui coûtent des points', train: { level: 3 },
      keywords: 'pieges erreurs rang nombre de termes puissance pourcentage',
      essentiel: `<ul><li>Vérifie le rang du premier terme : ${m(u(0))} ou ${m(u(1))} ?</li><li>De ${m(u(0))} à ${m(u('n'))}, il y a ${m('n + 1')} termes.</li><li>Géométrique : c'est une <b>puissance</b>, pas un produit par ${m('n')}.</li><li>Deux termes ne prouvent pas une nature ni un sens de variation.</li></ul>`,
      methode: ['Écris toujours la relation u_{n+1} = … avant de conclure.', 'Recompte les termes d\'une somme sur un petit exemple.', 'Contrôle ta formule avec u_1 ou u_2.'],
      exemple: { enonce: `${m(`${u(1)} = 5`)}, suite géométrique de raison 2 : ${m(u(4))} ?`, steps: line(`${u(4)} = ${u(1)} × 2<sup>3</sup> = 40`) + P('(et pas 5 × 2⁴ : le premier terme est u₁)') },
      erreurs: [{ faux: `${u(2)} − ${u(1)} = ${u(1)} − ${u(0)} donc arithmétique`, juste: `il faut ${u('n+1')} − ${u('n')} constant pour tout n`, pourquoi: 'Une égalité sur deux termes ne suffit pas.' },
        { faux: '3 × 2<sup>4</sup> = 6<sup>4</sup>', juste: '3 × 2<sup>4</sup> = 48', pourquoi: 'La puissance ne porte que sur 2.' }],
      exo: { q: `Trouve l'erreur : « ${m(`${u('n')} = 2 × 3<sup>n</sup>`)}, donc ${m(`${u(2)} = 6<sup>2</sup> = 36`)} ».`, r: line(`${u(2)} = 2 × 9 = 18`) },
      videos: [V('qwMmwyKxK0E', 'QCM : généralités sur les suites', 'Fais le point sur les bases.'), V('hDU-SqU-ohc', 'QCM : suites arithmétiques et géométriques', 'Vérifie que tu évites les pièges.')],
      search: 'yvan monka suites exercices',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  /* ---------- Enregistrement ---------- */
  App.registerChapter({
    id: 'suites',
    levels: { 1: { desc: 'Calculer des termes (explicite, récurrence)' }, 2: { desc: 'Suites arithmétiques et géométriques' }, 3: { desc: 'Problème complet avec contexte' } },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { termes: 'generalites', arith: 'arith', geom: 'geom', somme: 'sommes', variation: 'variation' },
    videoQuery: { termes: 'calculer termes suite', arith: 'suite arithmétique', geom: 'suite géométrique', somme: 'somme termes suite', variation: 'sens de variation suite' },
    monkaPage: 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#2',
    _test: { genExplicit, genRecurrence, genArith, genGeom, genSum, genVariation, CTX, ctxData, pow },
  });

})();

/* =====================================================================
   CHAPITRE 5 — VARIABLES ALÉATOIRES
   Notions : loi de probabilité, espérance, variance, écart-type,
   jeux équitables. Probabilités et calculs exacts (classe F du moteur).
   ===================================================================== */
(function () {

  /* ---------- Outils ---------- */
  const sub = (a, b) => F.of(a).add(F.of(b).neg());
  const sum = arr => arr.reduce((s, x) => s.add(x), new F(0));
  function decStr(f) {
    f = F.of(f);
    for (let k = 0; k <= 6; k++) {
      const p = 10 ** k;
      if (p % f.d === 0) { const n = f.n * (p / f.d), s = String(Math.abs(n)).padStart(k + 1, '0'); return (n < 0 ? M : '') + (k ? s.slice(0, -k) + ',' + s.slice(-k) : s); }
    }
    return null;
  }
  const pv = f => decStr(f) ?? fmt(f);
  const pvp = f => (F.of(f).n < 0 ? `(${pv(f)})` : pv(f));
  const txt = f => { f = F.of(f); return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`; };
  const sqrtF = f => { const a = Math.round(Math.sqrt(f.n)), b = Math.round(Math.sqrt(f.d)); return a * a === f.n && b * b === f.d ? new F(a, b) : null; };
  const esp = L => sum(L.xs.map((x, i) => L.ps[i].mul(x)));
  const vari = L => { const e = esp(L); return sum(L.xs.map((x, i) => L.ps[i].mul(sub(x, e)).mul(sub(x, e)))); };
  const PX = (L, test) => sum(L.xs.map((x, i) => (test(x) ? L.ps[i] : new F(0))));
  const eur = f => `${pv(f)} €`;

  /* tableau de la loi ; hide = indice d'une probabilité masquée */
  function lawTable(L, hide = -1, name = 'X') {
    return `<div class="ctab-wrap"><table class="ctab">
      <tr><th>x<sub>i</sub></th>${L.xs.map(x => `<td>${I(x)}</td>`).join('')}</tr>
      <tr><th>P(${name} = x<sub>i</sub>)</th>${L.ps.map((p, i) => (i === hide ? '<td class="miss">?</td>' : `<td>${pv(p)}</td>`)).join('')}</tr>
    </table></div>`;
  }

  /* ---------- Étapes de saisie ---------- */
  /* composants de saisie : ceux du moteur, avec l'affichage décimal des probabilités */
  const numPart = o => App.ui.numPart({ show: pv, hint: 'Valeur exacte : décimal ou fraction.', ...o });
  const choicePart = o => App.ui.choicePart({ layout: 'stack', ...o });
  const VERDICTS = [{ v: 'joueur', label: 'Favorable au joueur (E > 0)' }, { v: 'orga', label: 'Défavorable au joueur (E < 0)' }, { v: 'equi', label: 'Équitable (E = 0)' }];
  const verdictOf = e => (e.n > 0 ? 'joueur' : e.n < 0 ? 'orga' : 'equi');

  /* =====================================================================
     GÉNÉRATEURS
     ===================================================================== */
  /* découpe D en k entiers ≥ 1 */
  function splitInt(D, k) {
    let parts;
    do { parts = Array.from({ length: k }, () => 1); for (let r = D - k; r > 0; r--) parts[randInt(0, k - 1)]++; } while (parts.some(p => p > D * 0.6));
    return parts;
  }
  function distinctInts(k, lo, hi) { const s = new Set(); while (s.size < k) s.add(randInt(lo, hi)); return [...s].sort((a, b) => a - b); }
  /* loi quelconque donnée par un tableau */
  function genLaw(k = pick([3, 4, 4, 5])) {
    const D = pick([10, 10, 20, 8, 12, 6, 5]);
    const counts = splitInt(D, Math.min(k, D));
    return { xs: distinctInts(counts.length, -5, 12), ps: counts.map(c => new F(c, D)), D };
  }
  /* loi symétrique dont l'écart-type est rationnel : valeurs m − a, m, m + a */
  function genSym() {
    const [p, s] = pick([[new F(1, 8), new F(1, 2)], [new F(2, 9), new F(2, 3)], [new F(1, 2), new F(1)], [new F(9, 50), new F(3, 5)]]);
    const a = randInt(1, 6), m = randInt(-3, 10);
    const L = p.eq(new F(1, 2)) ? { xs: [m - a, m + a], ps: [p, p] } : { xs: [m - a, m, m + a], ps: [p, sub(1, p.mul(2)), p] };
    return { L, m, a, sigma: s.mul(a) };
  }
  /* jeu : N issues équiprobables réparties en catégories de gain, mise c */
  const pl = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;   // accord : 1 rouge, 2 rouges
  const GAME_CTX = [
    (c) => ({ N: c.N, txt: `Une urne contient ${c.N} boules : ${pl(c.k1, 'rouge')}, ${pl(c.k2, 'verte')} et les autres blanches. Le joueur paie ${eur(c.mise)}, tire une boule au hasard et reçoit ${eur(c.g1)} pour une rouge, ${eur(c.g2)} pour une verte et rien pour une blanche.` }),
    (c) => ({ N: c.N, txt: `Une roue est partagée en ${c.N} secteurs égaux : ${pl(c.k1, 'jaune')}, ${pl(c.k2, 'bleu')} et les autres gris. Une partie coûte ${eur(c.mise)} ; un secteur jaune rapporte ${eur(c.g1)}, un bleu ${eur(c.g2)}, un gris rien.` }),
    (c) => ({ N: 6, txt: `On lance un dé équilibré. La partie coûte ${eur(c.mise)}. Un 6 rapporte ${eur(c.g1)}${c.k2 === 2 ? ', un 4 ou un 5' : ', un 5'} rapporte ${eur(c.g2)}, sinon on ne gagne rien.` }),
  ];
  function genGame(forceEqui = false) {
    const t = randInt(0, GAME_CTX.length - 1);
    let N, k1, k2;
    if (t === 2) { N = 6; k1 = 1; k2 = pick([1, 2]); }
    else { N = t === 0 ? pick([10, 12, 20]) : pick([8, 10, 12]); k1 = randInt(1, Math.floor(N / 4)); k2 = randInt(1, Math.floor(N / 3)); }
    let g1, g2; do { g1 = pick([5, 6, 8, 10, 12, 15, 20]); g2 = pick([1, 2, 3, 4, 5]); } while (g2 >= g1);
    const brut = new F(g1 * k1 + g2 * k2, N);                      // espérance du gain brut = mise équitable
    let mise;
    if (forceEqui && decStr(brut) !== null && brut.val() > 0) mise = brut;
    else { do { mise = new F(pick([1, 2, 3, 4, 5, 6])); } while (mise.eq(brut)); }
    const c = { N, k1, k2, g1, g2, mise };
    const ctx = GAME_CTX[t](c);
    // loi du gain algébrique X = gain − mise
    const L = { xs: [g1, g2, 0].map(g => sub(g, mise)), ps: [new F(k1, N), new F(k2, N), new F(N - k1 - k2, N)] };
    const order = L.xs.map((x, i) => i).sort((i, j) => L.xs[i].cmp(L.xs[j]));
    const Ls = { xs: order.map(i => L.xs[i]), ps: order.map(i => L.ps[i]) };
    return { ...c, txt: ctx.txt, L: Ls, brut, e: esp(Ls) };
  }
  /* tableau avec des valeurs fractionnaires : affichage dédié */
  function lawTableF(L) {
    return `<div class="ctab-wrap"><table class="ctab">
      <tr><th>x<sub>i</sub></th>${L.xs.map(x => `<td>${pv(x)}</td>`).join('')}</tr>
      <tr><th>P(X = x<sub>i</sub>)</th>${L.ps.map(p => `<td>${pv(p)}</td>`).join('')}</tr></table></div>`;
  }

  /* =====================================================================
     CORRECTIONS
     ===================================================================== */
  const corrE = L => step('Espérance', `<p class="formula">${m('E(X) = x<sub>1</sub>p<sub>1</sub> + x<sub>2</sub>p<sub>2</sub> + … + x<sub>n</sub>p<sub>n</sub>')}</p>` +
    line(`E(X) = ${L.xs.map((x, i) => `${pvp(x)} × ${pv(L.ps[i])}`).join(' + ')}`) + line(`E(X) = <span class="result">${pv(esp(L))}</span>`));
  const corrV = L => { const e = esp(L); return step('Variance', `<p class="formula">${m('V(X) = p<sub>1</sub>(x<sub>1</sub> − E)² + … + p<sub>n</sub>(x<sub>n</sub> − E)²')}</p>` +
    line(`V(X) = ${L.xs.map((x, i) => `${pv(L.ps[i])} × (${pv(x)} − ${pvp(e)})²`).join(' + ')}`) + line(`V(X) = <span class="result">${pv(vari(L))}</span>`)); };

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    loi:       { label: 'Loi de probabilité', art: 'la loi de probabilité',
                 tip: `Liste les valeurs ${m('x<sub>i</sub>')} prises par ${m('X')} et leurs probabilités ; leur somme vaut 1. Pour ${m('P(X ≥ k)')}, additionne les probabilités des valeurs concernées.` },
    esperance: { label: 'Espérance', art: 'l\'espérance',
                 tip: `${m('E(X) = Σ x<sub>i</sub>p<sub>i</sub>')} : la moyenne des valeurs pondérée par leurs probabilités. ${m('E(aX + b) = aE(X) + b')}.` },
    variance:  { label: 'Variance', art: 'la variance',
                 tip: `${m('V(X) = Σ p<sub>i</sub>(x<sub>i</sub> − E(X))²')}, ou ${m('V(X) = E(X²) − E(X)²')}. Une variance est toujours positive. ${m('V(aX + b) = a²V(X)')}.` },
    ecart:     { label: 'Écart-type', art: 'l\'écart-type',
                 tip: `${m('σ(X) = √V(X)')} : il mesure la dispersion autour de l'espérance, dans la même unité que ${m('X')}.` },
    jeu:       { label: 'Jeux équitables', art: 'les jeux équitables',
                 tip: `${m('X')} = gain algébrique (gain − mise). ${m('E(X) &gt; 0')} : favorable au joueur ; ${m('E(X) &lt; 0')} : défavorable ; ${m('E(X) = 0')} : équitable. La mise équitable est l'espérance du gain brut.` },
  };

  /* =====================================================================
     CONSTRUCTION DES EXERCICES
     ===================================================================== */
  function loiExercise() {
    if (Math.random() < 0.55) {
      const L = genLaw(), h = randInt(0, L.xs.length - 1), j = randInt(1, L.xs.length - 1), k = L.xs[j];
      const ge = Math.random() < 0.5;
      const pk = PX(L, x => (ge ? x >= k : x < k));
      return {
        tag: 'Loi de probabilité', statement: `<div class="ctx"><p>Voici la loi de probabilité d'une variable aléatoire ${m('X')} :</p></div>` + lawTable(L, h),
        parts: [
          numPart({ notion: 'loi', title: 'Probabilité manquante', ask: `Complète le tableau : que vaut la probabilité manquante ?`, fields: [{ label: `P(X = ${I(L.xs[h])}) =`, expect: L.ps[h] }] }),
          numPart({ notion: 'loi', title: 'Calcul de probabilité', ask: `Calcule ${m(`P(X ${ge ? '≥' : '&lt;'} ${I(k)})`)}.`, fields: [{ label: `P(X ${ge ? '≥' : '&lt;'} ${I(k)}) =`, expect: pk }] }),
        ],
        correction: step('Probabilité manquante', P('La somme des probabilités vaut 1.') + line(`P(X = ${I(L.xs[h])}) = 1 − (${L.ps.filter((_, i) => i !== h).map(pv).join(' + ')}) = ${pv(L.ps[h])}`)) +
          step('Calcul', line(`P(X ${ge ? '≥' : '&lt;'} ${I(k)}) = ${L.xs.map((x, i) => ((ge ? x >= k : x < k) ? pv(L.ps[i]) : null)).filter(Boolean).join(' + ')} = ${pv(pk)}`)),
      };
    }
    const g = genGame();
    return {
      tag: 'Loi de probabilité', statement: `<div class="ctx"><p>${g.txt}</p><p class="muted">On note ${m('X')} le gain algébrique du joueur (gain − mise).</p></div>`,
      parts: [numPart({ notion: 'loi', title: 'Loi de X', ask: 'Donne la loi de X.', fields: g.L.xs.map((x, i) => ({ label: `P(X = ${pv(x)}) =`, expect: g.L.ps[i] })) })],
      correction: step('Loi de X', P(`Gains algébriques : ${m(pv(sub(g.g1, g.mise)))}, ${m(pv(sub(g.g2, g.mise)))} et ${m(pv(sub(0, g.mise)))} (on retire la mise).`) + lawTableF(g.L) +
        P(`Vérification : ${g.L.ps.map(pv).join(' + ')} = 1.`)),
    };
  }
  function esperanceExercise() {
    const L = genLaw(), e = esp(L);
    const a = pick([2, 3, -2, 5, 10]), b = pick([-3, 1, 4, -10, 2]);
    const withLin = Math.random() < 0.5;
    const parts = [numPart({ notion: 'esperance', title: 'Espérance', ask: `Calcule ${m('E(X)')}.`, fields: [{ label: 'E(X) =', expect: e }] })];
    let corr = corrE(L);
    if (withLin) {
      parts.push(numPart({ notion: 'esperance', title: 'Linéarité', ask: `On pose ${m(`Y = ${polyTerms([[a, 'X'], [b, '']])}`)}. Calcule ${m('E(Y)')}.`, fields: [{ label: 'E(Y) =', expect: e.mul(a).add(b) }], hint: null }));
      corr += step('Linéarité', line(`E(Y) = ${a} × E(X) ${b < 0 ? M : '+'} ${Math.abs(b)} = ${a} × ${pvp(e)} ${b < 0 ? M : '+'} ${Math.abs(b)} = ${pv(e.mul(a).add(b))}`));
    }
    return { tag: 'Espérance', statement: `<div class="ctx"><p>Voici la loi de probabilité d'une variable aléatoire ${m('X')} :</p></div>` + lawTable(L), parts, correction: corr };
  }
  function varianceExercise() {
    const L = genLaw(pick([3, 3, 4]));
    return { tag: 'Variance', statement: `<div class="ctx"><p>Voici la loi de probabilité d'une variable aléatoire ${m('X')} :</p></div>` + lawTable(L),
      parts: [numPart({ notion: 'esperance', title: 'Espérance', ask: `Calcule ${m('E(X)')}.`, fields: [{ label: 'E(X) =', expect: esp(L) }] }),
        numPart({ notion: 'variance', title: 'Variance', ask: `Calcule ${m('V(X)')}.`, fields: [{ label: 'V(X) =', expect: vari(L) }] })],
      correction: corrE(L) + corrV(L) };
  }
  function ecartExercise() {
    const s = genSym(), L = s.L;
    return { tag: 'Écart-type', statement: `<div class="ctx"><p>Voici la loi de probabilité d'une variable aléatoire ${m('X')} :</p></div>` + lawTable(L),
      parts: [numPart({ notion: 'esperance', title: 'Espérance', ask: `Calcule ${m('E(X)')}.`, fields: [{ label: 'E(X) =', expect: esp(L) }] }),
        numPart({ notion: 'variance', title: 'Variance', ask: `Calcule ${m('V(X)')}.`, fields: [{ label: 'V(X) =', expect: vari(L) }] }),
        numPart({ notion: 'ecart', title: 'Écart-type', ask: `Déduis-en l'écart-type ${m('σ(X)')}.`, fields: [{ label: 'σ(X) =', expect: s.sigma }], hint: 'La racine tombe juste ici : donne la valeur exacte.' })],
      correction: corrE(L) + P(`La loi est symétrique autour de ${m(I(s.m))} : c'est bien l'espérance.`) + corrV(L) + step('Écart-type', line(`σ(X) = √V(X) = √${pv(vari(L))} = ${pv(s.sigma)}`)) };
  }
  function jeuParts(g) {
    return [
      numPart({ notion: 'esperance', title: 'Espérance', ask: `Calcule ${m('E(X)')}.`, fields: [{ label: 'E(X) =', expect: g.e }] }),
      choicePart({ notion: 'jeu', title: 'Le jeu', ask: 'Ce jeu est-il…', opts: VERDICTS, correct: verdictOf(g.e), answer: VERDICTS.find(v => v.v === verdictOf(g.e)).label }),
      numPart({ notion: 'jeu', title: 'Mise équitable', ask: 'Quelle mise rendrait le jeu équitable ?', fields: [{ label: 'Mise (€) =', expect: g.brut }] }),
    ];
  }
  const corrJeu = g => corrE(g.L) + step('Conclusion', P(g.e.n > 0 ? `${m('E(X) &gt; 0')} : en moyenne le joueur gagne ${eur(g.e)} par partie, le jeu lui est <b>favorable</b>.`
      : g.e.n < 0 ? `${m('E(X) &lt; 0')} : en moyenne le joueur perd ${eur(g.e.neg())} par partie, le jeu est <b>défavorable</b> au joueur.` : `${m('E(X) = 0')} : le jeu est <b>équitable</b>.`)) +
    step('Mise équitable', P('Le jeu est équitable si la mise est égale à l\'espérance du gain brut :') +
      line(`${g.g1} × ${fr(g.k1, g.N)} + ${g.g2} × ${fr(g.k2, g.N)} + 0 × ${fr(g.N - g.k1 - g.k2, g.N)} = ${pv(g.brut)}`) + P(`Mise équitable : ${m(eur(g.brut))}.`));
  function jeuExercise() {
    const g = genGame(Math.random() < 0.25);
    return { tag: 'Jeu', statement: `<div class="ctx"><p>${g.txt}</p><p class="muted">On note ${m('X')} le gain algébrique du joueur (gain − mise).</p></div>` + lawTableF(g.L),
      parts: jeuParts(g), correction: corrJeu(g) };
  }
  function completExercise() {
    const g = genGame(Math.random() < 0.25);
    return { tag: 'Problème complet', statement: `<div class="ctx"><p>${g.txt}</p><p class="muted">On note ${m('X')} le gain algébrique du joueur (gain − mise).</p></div>`,
      parts: [numPart({ notion: 'loi', title: 'Loi de X', ask: 'Donne la loi de X.', fields: g.L.xs.map((x, i) => ({ label: `P(X = ${pv(x)}) =`, expect: g.L.ps[i] })) }), ...jeuParts(g)],
      correction: step('Loi de X', lawTableF(g.L)) + corrJeu(g) };
  }

  function buildExercise(cfg) {
    const n = cfg.notion;
    let ex;
    if (!n) ex = cfg.level === 1 ? loiExercise() : cfg.level === 2 ? varianceExercise() : completExercise();
    else ex = { loi: loiExercise, esperance: esperanceExercise, variance: varianceExercise, ecart: ecartExercise, jeu: jeuExercise }[n]();
    ex.results = ex.parts.map(() => null);
    return ex;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés)
     ===================================================================== */
  const q = (a, b = 1) => new F(a, b);
  /* au-delà de 5 valeurs, tableau vertical (une ligne par valeur) pour tenir sur un téléphone */
  const LAW = (xs, ps) => (xs.length > 5
    ? `<div class="ctab-wrap"><table class="ctab"><tr><th>x<sub>i</sub></th><th>P(X = x<sub>i</sub>)</th></tr>${xs.map((x, i) => `<tr><td>${x}</td><td>${ps[i]}</td></tr>`).join('')}</table></div>`
    : `<div class="ctab-wrap"><table class="ctab"><tr><th>x<sub>i</sub></th>${xs.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>P(X = x<sub>i</sub>)</th>${ps.map(p => `<td>${p}</td>`).join('')}</tr></table></div>`);
  const BAC = [
    {
      id: 'roue', title: 'La roue de la fortune', duration: 60,
      tags: ['Loi', 'Espérance', 'Écart-type'],
      intro: P('Une roue est partagée en 8 secteurs égaux : 1 secteur rapporte 10 €, 2 secteurs rapportent 5 €, et les 5 autres ne rapportent rien. Une partie coûte 3 €.') +
        P(`On note ${m('X')} le gain algébrique du joueur (gain − mise).`),
      questions: [
        { num: '1', pts: 4, topic: 'Loi', notion: 'loi', q: `Donne la loi de probabilité de ${m('X')}.`,
          corr: LAW(['−3', '2', '7'], [fr(5, 8), fr(2, 8), fr(1, 8)]) + P('Les gains nets sont 10 − 3 = 7, 5 − 3 = 2 et 0 − 3 = −3.'), method: ['Retire la mise de chaque gain.', 'Une probabilité = nombre de secteurs / 8.', 'Vérifie que la somme vaut 1.'] },
        { num: '2', pts: 2, topic: 'Probabilité', notion: 'loi', q: `Calcule ${m('P(X &gt; 0)')}. Interprète.`, corr: line(`P(X &gt; 0) = ${fr(1, 8)} + ${fr(2, 8)} = ${fr(3, 8)}`) + P('Le joueur gagne de l\'argent dans 3 parties sur 8.'), method: ['Additionne les probabilités des valeurs positives.'] },
        { num: '3', pts: 4, topic: 'Espérance', notion: 'esperance', q: `Calcule ${m('E(X)')} et interprète.`,
          corr: line(`E(X) = −3 × ${fr(5, 8)} + 2 × ${fr(2, 8)} + 7 × ${fr(1, 8)} = ${fr('−15 + 4 + 7', 8)} = −${fr(1, 2)}`) + P('En moyenne, le joueur perd 0,50 € par partie.'), method: ['E(X) = Σ x_i p_i.', 'Mets tout sur 8.'] },
        { num: '4', pts: 3, topic: 'Jeu équitable', notion: 'jeu', q: 'Quelle mise rendrait le jeu équitable ?',
          corr: line(`E(gain brut) = 10 × ${fr(1, 8)} + 5 × ${fr(2, 8)} = ${fr(20, 8)} = 2,5`) + P('Une mise de 2,50 € rendrait le jeu équitable.'), method: ['La mise équitable est l\'espérance du gain brut.'] },
        { num: '5', pts: 5, topic: 'Variance et écart-type', notion: 'ecart', q: `Calcule ${m('V(X)')} puis ${m('σ(X)')}.`,
          corr: line(`E(X²) = 9 × ${fr(5, 8)} + 4 × ${fr(2, 8)} + 49 × ${fr(1, 8)} = ${fr(102, 8)} = ${fr(51, 4)}`) + line(`V(X) = E(X²) − E(X)² = ${fr(51, 4)} − ${fr(1, 4)} = ${fr(25, 2)}`) +
            line(`σ(X) = √${fr(25, 2)} = ${fr(5, '√2')} = ${fr('5√2', 2)} ≈ 3,54`), method: ['Formule de König : V = E(X²) − E(X)².', 'Simplifie la racine : √(25/2) = 5/√2.'] },
        { num: '6', pts: 2, topic: 'Interprétation', notion: null, q: 'Que représente l\'écart-type ici ?', corr: P('Il mesure la dispersion des gains autour de la moyenne (−0,50 €) : environ 3,54 €.'),
          method: ['σ s\'exprime dans la même unité que X.'], rappel: 'L\'écart-type mesure la dispersion des valeurs autour de l\'espérance, dans la même unité que X.' },
      ],
    },
    {
      id: 'des', title: 'Deux dés tétraédriques', duration: 60,
      tags: ['Loi', 'Espérance', 'Variance'],
      intro: P(`On lance deux dés équilibrés à 4 faces numérotées de 1 à 4. On note ${m('X')} la somme des deux faces obtenues.`),
      questions: [
        { num: '1', pts: 5, topic: 'Loi', notion: 'loi', q: `Détermine la loi de probabilité de ${m('X')}.`,
          corr: P('Il y a 4 × 4 = 16 issues équiprobables. On compte les couples pour chaque somme.') + LAW(['2', '3', '4', '5', '6', '7', '8'], [1, 2, 3, 4, 3, 2, 1].map(k => fr(k, 16))),
          method: ['Fais un tableau à double entrée des 16 sommes.', 'Compte les cases de chaque somme.'] },
        { num: '2', pts: 2, topic: 'Probabilité', notion: 'loi', q: `Calcule ${m('P(X ≥ 6)')}.`, corr: line(`P(X ≥ 6) = ${fr('3 + 2 + 1', 16)} = ${fr(6, 16)} = ${fr(3, 8)}`), method: ['Additionne les probabilités de 6, 7 et 8.'] },
        { num: '3', pts: 4, topic: 'Espérance', notion: 'esperance', q: `Calcule ${m('E(X)')}.`, corr: line(`E(X) = ${fr('2 + 6 + 12 + 20 + 18 + 14 + 8', 16)} = ${fr(80, 16)} = 5`) + P('Résultat attendu : la loi est symétrique autour de 5.'), method: ['Σ x_i p_i, ou remarque la symétrie.'] },
        { num: '4', pts: 5, topic: 'Variance', notion: 'variance', q: `Calcule ${m('V(X)')} et ${m('σ(X)')}.`,
          corr: line(`V(X) = ${fr('1 × 9 + 2 × 4 + 3 × 1 + 4 × 0 + 3 × 1 + 2 × 4 + 1 × 9', 16)} = ${fr(40, 16)} = ${fr(5, 2)}`) + line(`σ(X) = √${fr(5, 2)} = ${fr('√10', 2)} ≈ 1,58`),
          method: ['V(X) = Σ p_i (x_i − E)², avec E = 5.', '√(5/2) = √10 / 2.'] },
        { num: '5', pts: 4, topic: 'Jeu', notion: 'jeu', q: `Un jeu coûte 4 € et rapporte ${m('X')} euros. Est-il favorable au joueur ?`,
          corr: line('Gain algébrique G = X − 4 ; E(G) = E(X) − 4 = 1') + P(`${m('E(G) = 1 &gt; 0')} : favorable au joueur (1 € de gain moyen par partie).`), method: ['Linéarité : E(X − 4) = E(X) − 4.'] },
      ],
    },
    {
      id: 'assurance', title: 'Le contrat d\'assurance', duration: 30,
      tags: ['Espérance', 'Décision'],
      intro: P(`Un assureur estime que, sur un an, un client a une probabilité ${m('0,01')} d'avoir un sinistre grave (coût 5 000 €), ${m('0,1')} d'avoir un sinistre léger (coût 500 €), et sinon aucun sinistre. On note ${m('C')} le coût annuel d'un client pour l'assureur.`),
      questions: [
        { num: '1', pts: 4, topic: 'Loi', notion: 'loi', q: `Donne la loi de ${m('C')}.`, corr: LAW(['0', '500', '5 000'], ['0,89', '0,1', '0,01']), method: ['La troisième probabilité s\'obtient par différence à 1.'] },
        { num: '2', pts: 5, topic: 'Espérance', notion: 'esperance', q: `Calcule ${m('E(C)')} et interprète.`, corr: line('E(C) = 0 × 0,89 + 500 × 0,1 + 5 000 × 0,01 = 50 + 50 = 100') + P('En moyenne, un client coûte 100 € par an.'), method: ['Σ x_i p_i.'] },
        { num: '3', pts: 4, topic: 'Décision', notion: 'jeu', q: 'Quelle prime annuelle minimale l\'assureur doit-il demander pour ne pas perdre d\'argent en moyenne ?', corr: P('Au moins 100 € (l\'espérance du coût).'), method: ['La prime doit couvrir le coût moyen.'] },
        { num: '4', pts: 4, topic: 'Espérance', notion: 'esperance', q: 'La prime est de 150 €. Quel bénéfice moyen l\'assureur réalise-t-il sur 1 000 contrats ?',
          corr: line('B = 150 − C ; E(B) = 150 − E(C) = 50') + P('Sur 1 000 contrats : 50 × 1 000 = 50 000 € en moyenne.'), method: ['Linéarité : E(150 − C) = 150 − E(C).'] },
        { num: '5', pts: 3, topic: 'Interprétation', notion: null, q: 'Pourquoi l\'assureur a-t-il besoin de beaucoup de clients ?',
          corr: P('L\'espérance est une moyenne : sur un grand nombre de contrats, le bénéfice moyen se rapproche de 50 € par contrat, même si un seul sinistre grave coûte 5 000 €.'),
          method: ['Relie l\'espérance à une moyenne sur un grand nombre d\'expériences.'], rappel: 'L\'espérance s\'interprète comme la moyenne des résultats sur un très grand nombre de répétitions.' },
      ],
    },
    {
      id: 'urne', title: 'Deux tirages sans remise', duration: 60,
      tags: ['Arbre', 'Loi', 'Jeu équitable'],
      intro: P('Une urne contient 3 boules rouges et 2 noires. On tire successivement, sans remise, deux boules. On gagne 4 € si les deux boules sont rouges, on perd 1 € si une seule est rouge, on perd 3 € si aucune n\'est rouge.') +
        P(`On note ${m('X')} le gain algébrique.`),
      questions: [
        { num: '1', pts: 4, topic: 'Arbre', notion: 'loi', q: 'Représente l\'expérience par un arbre pondéré.',
          corr: P(`Premier tirage : R (${fr(3, 5)}), N (${fr(2, 5)}). Second tirage : après R, R (${fr(2, 4)}) ou N (${fr(2, 4)}) ; après N, R (${fr(3, 4)}) ou N (${fr(1, 4)}).`),
          method: ['Sans remise : la composition de l\'urne change au second tirage.'] },
        { num: '2', pts: 5, topic: 'Loi', notion: 'loi', q: `Montre que ${m('P(X = 4) = 0,3')} et détermine la loi de ${m('X')}.`,
          corr: line(`P(X = 4) = ${fr(3, 5)} × ${fr(2, 4)} = ${fr(6, 20)} = 0,3 ; P(X = −3) = ${fr(2, 5)} × ${fr(1, 4)} = 0,1`) + line('P(X = −1) = 1 − 0,3 − 0,1 = 0,6') + LAW(['−3', '−1', '4'], ['0,1', '0,6', '0,3']),
          method: ['Multiplie le long des chemins.', 'Une seule rouge : deux chemins (RN et NR), ou différence à 1.'] },
        { num: '3', pts: 4, topic: 'Espérance', notion: 'esperance', q: `Calcule ${m('E(X)')}. Le jeu est-il favorable au joueur ?`, corr: line('E(X) = −3 × 0,1 − 1 × 0,6 + 4 × 0,3 = −0,3 − 0,6 + 1,2 = 0,3') + P('E(X) &gt; 0 : favorable au joueur.'), method: ['Σ x_i p_i, puis signe.'] },
        { num: '4', pts: 3, topic: 'Variance', notion: 'variance', q: `Calcule ${m('V(X)')}.`, corr: line('E(X²) = 9 × 0,1 + 1 × 0,6 + 16 × 0,3 = 6,3') + line('V(X) = 6,3 − 0,3² = 6,3 − 0,09 = 6,21'), method: ['König : V = E(X²) − E(X)².'] },
        { num: '5', pts: 4, topic: 'Jeu équitable', notion: 'jeu', q: 'Quel gain (au lieu de 4 €) pour deux boules rouges rendrait le jeu équitable ?',
          corr: line('0,3g − 0,6 − 0,3 = 0 ⇔ 0,3g = 0,9 ⇔ g = 3') + P('Un gain de 3 € rend le jeu équitable.'), method: ['Écris E(X) avec l\'inconnue g.', 'Résous E(X) = 0.'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos relevées sur maths-et-tiques.fr, section #10, vérifiées)
     ===================================================================== */
  const exL = { xs: [-2, 1, 5], ps: [q(1, 2), q(3, 10), q(1, 5)] };   // E = 0,3 ; E(X²) = 7,3 ; V = 7,21
  const COURS = [
    {
      id: 'loi', title: 'Variable aléatoire et loi', short: 'Valeurs et probabilités', train: { notion: 'loi' },
      keywords: 'variable aleatoire loi de probabilite valeurs tableau somme 1',
      essentiel: P(`Une <b>variable aléatoire</b> ${m('X')} associe un nombre à chaque issue d'une expérience aléatoire.`) +
        fbox('Loi de probabilité', 'P(X = x<sub>1</sub>), P(X = x<sub>2</sub>), …, P(X = x<sub>n</sub>)', 'On la présente dans un tableau ; la somme des probabilités vaut 1.') + lawTable(exL),
      methode: ['Liste toutes les valeurs possibles de X.', 'Calcule la probabilité de chacune (dénombrement ou arbre).', 'Vérifie que la somme vaut 1.'],
      exemple: { enonce: 'On lance une pièce deux fois ; X = nombre de « pile ».', steps: LAW(['0', '1', '2'], [fr(1, 4), fr(1, 2), fr(1, 4)]) },
      erreurs: [{ faux: 'oublier une valeur de X', juste: 'la somme des probabilités doit faire 1', pourquoi: 'C\'est le meilleur moyen de vérifier ta loi.' }],
      exo: { q: 'Un dé équilibré ; X vaut 2 si on obtient 6, 1 si on obtient 5, 0 sinon. Loi de X ?', r: LAW(['0', '1', '2'], [fr(4, 6), fr(1, 6), fr(1, 6)]) },
      videos: [V('krbtyBDeRqQ', 'Le cours sur les variables aléatoires', 'Le cours complet en vidéo.'), V('2Ge_4hclPnI', 'Déterminer une loi de probabilité (1)', 'Premier exemple.'), V('awtn6gsRwfs', 'Déterminer une loi de probabilité (2)', 'Deuxième exemple.'), V('_oPnmvYhJpI', 'Exercice : déterminer une loi de probabilité', 'Un exercice corrigé.')],
      search: 'yvan monka loi de probabilité variable aléatoire',
    },
    {
      id: 'probabilites', title: 'Calculer des probabilités', short: 'P(X = k), P(X ≥ k)…', train: { notion: 'loi' },
      keywords: 'probabilite x superieur inferieur ou egal au moins au plus',
      essentiel: fbox('Événements', 'P(X ≥ k) = somme des P(X = x<sub>i</sub>) pour x<sub>i</sub> ≥ k') + P(`« Au moins k » : ${m('X ≥ k')} ; « au plus k » : ${m('X ≤ k')} ; « plus de k » : ${m('X &gt; k')}.`),
      methode: ['Traduis la phrase en inégalité sur X.', 'Repère les valeurs concernées dans le tableau.', 'Additionne leurs probabilités (ou passe par le contraire).'],
      exemple: { enonce: 'Avec la loi du chapitre précédent : P(X ≥ 1) ?', steps: line('P(X ≥ 1) = 0,3 + 0,2 = 0,5') },
      erreurs: [{ faux: 'P(X &gt; 1) = P(X ≥ 1)', juste: 'X &gt; 1 exclut la valeur 1', pourquoi: 'Attention aux inégalités strictes.' }],
      exo: { q: 'P(X = 0) = 0,2 ; P(X = 1) = 0,5 ; P(X = 2) = 0,3. Calcule P(X ≥ 1).', r: line('0,5 + 0,3 = 0,8 (ou 1 − 0,2)') },
      videos: [V('IBqkrg8pxQ4', 'Calculer une probabilité avec une variable aléatoire (1)', 'Premier exemple.'), V('OnD_Ym95Px4', 'Calculer une probabilité avec une variable aléatoire (2)', 'Deuxième exemple.')],
      search: 'yvan monka probabilité variable aléatoire',
    },
    {
      id: 'esperance', title: 'L\'espérance', short: 'La valeur moyenne', train: { notion: 'esperance' },
      keywords: 'esperance moyenne e(x) somme xi pi',
      essentiel: fbox('Espérance', 'E(X) = x<sub>1</sub>p<sub>1</sub> + x<sub>2</sub>p<sub>2</sub> + … + x<sub>n</sub>p<sub>n</sub>', `C'est la valeur moyenne de ${m('X')} sur un grand nombre de répétitions.`),
      methode: ['Multiplie chaque valeur par sa probabilité.', 'Additionne.', 'Interprète comme une moyenne.'],
      exemple: { enonce: 'Loi : −2 (0,5), 1 (0,3), 5 (0,2).', steps: line('E(X) = −1 + 0,3 + 1 = 0,3') },
      erreurs: [{ faux: 'E(X) = (−2 + 1 + 5) / 3', juste: 'E(X) = −2 × 0,5 + 1 × 0,3 + 5 × 0,2', pourquoi: 'On pondère par les probabilités, ce n\'est pas une moyenne simple.' }],
      exo: { q: 'Loi : 0 (0,6), 10 (0,3), 50 (0,1). E(X) ?', r: line('E(X) = 0 + 3 + 5 = 8') },
      videos: [V('AcWVxHgtWp4', 'Calculer une espérance', 'La méthode sur un exemple.'), V('CbCMJXGhC4k', 'Utiliser l\'espérance pour résoudre un problème', 'Prendre une décision avec l\'espérance.')],
      search: 'yvan monka espérance variable aléatoire',
    },
    {
      id: 'variance', title: 'Variance et écart-type', short: 'Mesurer la dispersion', train: { notion: 'variance' },
      keywords: 'variance ecart type dispersion konig e(x2) racine',
      essentiel: fbox('Variance', 'V(X) = p<sub>1</sub>(x<sub>1</sub> − E)² + … + p<sub>n</sub>(x<sub>n</sub> − E)²') + fbox('Formule de König', 'V(X) = E(X²) − E(X)²') + fbox('Écart-type', 'σ(X) = √V(X)'),
      methode: ['Calcule d\'abord E(X).', 'Calcule V(X) (avec la définition ou avec König).', 'Prends la racine pour σ(X).'],
      exemple: { enonce: 'Loi : −2 (0,5), 1 (0,3), 5 (0,2), E = 0,3.', steps: line('E(X²) = 4 × 0,5 + 1 × 0,3 + 25 × 0,2 = 7,3') + line('V(X) = 7,3 − 0,09 = 7,21 ; σ(X) = √7,21 ≈ 2,69') },
      erreurs: [{ faux: 'V(X) = E(X²) − E(X)', juste: 'V(X) = E(X²) − E(X)²', pourquoi: 'On soustrait le carré de l\'espérance.' }, { faux: 'V(X) &lt; 0', juste: 'V(X) ≥ 0', pourquoi: 'Une variance négative signale une erreur de calcul.' }],
      exo: { q: 'X vaut −1 ou 1 avec probabilité 0,5 chacune. V(X) et σ(X) ?', r: line('E(X) = 0 ; V(X) = 1 ; σ(X) = 1') },
      videos: [V('elpgMDSU5t8', 'Calculer une variance et un écart-type', 'La méthode complète.'), V('wyU8mt591T0', 'Exercice : espérance, variance et écart-type', 'Un exercice corrigé.')],
      search: 'yvan monka variance écart-type',
    },
    {
      id: 'linearite', title: 'Transformation affine', short: 'E(aX + b), V(aX + b)', train: { notion: 'esperance' },
      keywords: 'linearite esperance ax+b transformation affine variance a carre',
      essentiel: fbox('Espérance', 'E(aX + b) = aE(X) + b') + fbox('Variance', 'V(aX + b) = a²V(X)', `Ajouter une constante ne change pas la dispersion ; ${m('σ(aX + b) = |a|σ(X)')}.`),
      methode: ['Repère a et b.', 'Applique les formules sans recalculer la loi.'],
      exemple: { enonce: 'E(X) = 4 ; V(X) = 2. Y = 3X − 5.', steps: line('E(Y) = 3 × 4 − 5 = 7 ; V(Y) = 9 × 2 = 18') },
      erreurs: [{ faux: 'V(3X − 5) = 3V(X) − 5', juste: 'V(3X − 5) = 9V(X)', pourquoi: 'La variance est multipliée par a², et b disparaît.' }],
      exo: { q: 'E(X) = 2, V(X) = 3, Y = −2X + 1. E(Y) et V(Y) ?', r: line('E(Y) = −3 ; V(Y) = 12') },
      videos: [V('ljITvCBExVY', 'Utiliser la linéarité de l\'espérance', 'E(aX + b) en pratique.')],
      search: 'yvan monka linéarité espérance',
    },
    {
      id: 'jeux', title: 'Jeux équitables', short: 'Gain algébrique et décision', train: { notion: 'jeu' },
      keywords: 'jeu equitable favorable defavorable mise gain algebrique',
      essentiel: P(`On prend pour ${m('X')} le <b>gain algébrique</b> : gain − mise.`) +
        fbox('Décision', 'E(X) &gt; 0 : favorable ; E(X) &lt; 0 : défavorable ; E(X) = 0 : équitable', 'La mise équitable est l\'espérance du gain brut.'),
      methode: ['Retire la mise de chaque gain.', 'Calcule E(X).', 'Conclus selon son signe.'],
      exemple: { enonce: 'Mise 2 € ; on gagne 10 € avec probabilité 0,1, sinon rien.', steps: line('E(X) = 8 × 0,1 − 2 × 0,9 = −1') + P('Défavorable ; mise équitable : 10 × 0,1 = 1 €.') },
      erreurs: [{ faux: 'oublier de retirer la mise', juste: 'X = gain − mise', pourquoi: 'Sinon le jeu paraît toujours favorable.' }],
      exo: { q: 'Mise 1 € ; dé : 6 → 4 €, sinon rien. Équitable ?', r: line('E(gain brut) = 4/6 = 2/3 &lt; 1') + P('Défavorable au joueur.') },
      videos: [V('CbCMJXGhC4k', 'Utiliser l\'espérance pour résoudre un problème', 'Décider avec l\'espérance.')],
      search: 'yvan monka jeu équitable espérance',
    },
    {
      id: 'pieges', title: 'Pièges à éviter', short: 'Les erreurs qui coûtent des points', train: { level: 3 },
      keywords: 'pieges erreurs mise somme probabilites variance carre',
      essentiel: `<ul><li>La somme des probabilités d'une loi vaut 1 : vérifie-la toujours.</li><li>Gain algébrique = gain − mise.</li><li>${m('V(X) = E(X²) − E(X)²')} : le carré porte sur l'espérance.</li><li>${m('V(aX + b) = a²V(X)')}.</li></ul>`,
      methode: ['Vérifie la somme des probabilités.', 'Contrôle que E(X) est entre la plus petite et la plus grande valeur.', 'Une variance est toujours positive.'],
      exemple: { enonce: 'E(X) = 12 alors que X ne dépasse pas 10 ?', steps: P('Impossible : il y a une erreur de calcul.') },
      erreurs: [{ faux: 'E(X) = moyenne des valeurs', juste: 'moyenne pondérée par les probabilités', pourquoi: 'Les valeurs n\'ont pas toutes la même probabilité.' }],
      exo: { q: 'Trouve l\'erreur : « P(X = 0) = 0,5, P(X = 1) = 0,3, P(X = 2) = 0,3 ».', r: P('La somme vaut 1,1 &gt; 1 : la loi est fausse.') },
      videos: [V('f7pC3nT0N7c', 'QCM : les probabilités', 'Fais le point sur le chapitre.')],
      search: 'yvan monka variable aléatoire exercices',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  App.registerChapter({
    id: 'variables-aleatoires',
    levels: { 1: { desc: 'Loi de probabilité' }, 2: { desc: 'Espérance et variance' }, 3: { desc: 'Jeu : loi, espérance, mise équitable' } },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { loi: 'loi', esperance: 'esperance', variance: 'variance', ecart: 'variance', jeu: 'jeux' },
    videoQuery: { loi: 'loi de probabilité', esperance: 'espérance variable aléatoire', variance: 'variance écart-type', ecart: 'écart-type', jeu: 'jeu équitable' },
    monkaPage: 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#10',
    _test: { genLaw, genSym, genGame, E: esp, V: vari, PX, sqrtF, decStr },
  });

})();

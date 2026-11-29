/* =====================================================================
   CHAPITRE 1 — PROBABILITÉS CONDITIONNELLES
   Notions : arbre pondéré, P_A(B), probabilités totales, indépendance,
   tableau croisé. Toutes les valeurs sont des fractions exactes (classe F
   du moteur) : décimaux et fractions sont comparés par leur valeur.
   ===================================================================== */
(function () {

  /* ---------- Outils ---------- */
  const one = new F(1);
  const sub = (a, b) => F.of(a).add(F.of(b).neg());
  const bar = x => `<span class="ov">${x}</span>`;
  const Pc = (cond, ev) => `P<sub>${cond}</sub>(${ev})`;           // P_A(B)
  const inter = (x, y) => `${x} ∩ ${y}`;

  /* écriture décimale exacte si elle existe (0,38), sinon null */
  function decStr(f) {
    f = F.of(f);
    for (let k = 0; k <= 8; k++) {
      const p = 10 ** k;
      if (p % f.d === 0) {
        const n = f.n * (p / f.d), s = String(Math.abs(n)).padStart(k + 1, '0');
        return (n < 0 ? M : '') + (k ? s.slice(0, -k) + ',' + s.slice(-k) : s);
      }
    }
    return null;
  }
  const pv = f => decStr(f) ?? fmt(f);                     // affichage HTML d'une probabilité
  const pvt = f => decStr(f) ?? `${F.of(f).n}/${F.of(f).d}`;   // texte simple (arbres SVG)
  const pct = f => `${decStr(F.of(f).mul(100))} %`;

  /* ---------- Arbre pondéré (SVG) ---------- */
  function treeSvg(t, hide = []) {
    const v = k => (hide.includes(k) ? '?' : pvt(t[k]));
    const cls = k => (hide.includes(k) ? 'q' : '');
    const ev = (x, neg) => (neg ? `<tspan text-decoration="overline">${x}</tspan>` : x);
    const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    const T = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${s}</text>`;
    return `<svg class="ptree" viewBox="0 0 300 184" role="img" aria-label="Arbre pondéré">
      <circle cx="10" cy="92" r="3"/>
      ${L(14, 90, 116, 48)}${L(14, 94, 116, 136)}
      ${T(126, 52, ev(t.A), 'ev')}${T(126, 140, ev(t.A, true), 'ev')}
      ${L(138, 44, 256, 20)}${L(138, 52, 256, 72)}${L(138, 132, 256, 112)}${L(138, 140, 256, 164)}
      ${T(268, 25, ev(t.B), 'ev', 'start')}${T(268, 77, ev(t.B, true), 'ev', 'start')}
      ${T(268, 117, ev(t.B), 'ev', 'start')}${T(268, 169, ev(t.B, true), 'ev', 'start')}
      ${T(58, 58, v('pA'), cls('pA'))}${T(58, 138, v('pnA'), cls('pnA'))}
      ${T(196, 22, v('pBA'), cls('pBA'))}${T(196, 76, v('pnBA'), cls('pnBA'))}
      ${T(196, 114, v('pBnA'), cls('pBnA'))}${T(196, 166, v('pnBnA'), cls('pnBnA'))}
    </svg>`;
  }

  /* ---------- Génération d'un arbre ---------- */
  const tenths = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => new F(k, 10));
  const fivePct = [5, 15, 25, 35, 45, 55, 65, 75, 85, 95].map(k => new F(k, 100));
  const fracsA = [[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]].map(([a, b]) => new F(a, b));
  const fracsC = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]].map(([a, b]) => new F(a, b));

  /* tout l'arbre et les probabilités qui en découlent */
  function treeData(A, B, pA, pBA, pBnA) {
    const t = { A, B, pA, pBA, pBnA };
    t.pnA = sub(one, pA); t.pnBA = sub(one, pBA); t.pnBnA = sub(one, pBnA);
    t.pAB = pA.mul(pBA); t.pnAB = t.pnA.mul(pBnA);
    t.pAnB = pA.mul(t.pnBA); t.pnAnB = t.pnA.mul(t.pnBnA);
    t.pB = t.pAB.add(t.pnAB); t.pnB = sub(one, t.pB);
    t.pAgB = t.pAB.div(t.pB);                 // P_B(A)
    t.indep = pBA.eq(pBnA);                   // A et B indépendants ⇔ P_A(B) = P_Ā(B)
    return t;
  }
  /* style : 'dec' (dixièmes, parfois 5 %), 'frac' (fractions simples) ; indep : forcer l'indépendance */
  function genTree({ style = 'dec', indep = false, A = 'A', B = 'B' } = {}) {
    let pA, pBA, pBnA;
    if (style === 'frac') { pA = pick(fracsA); pBA = pick(fracsC); pBnA = indep ? pBA : pick(fracsC.filter(x => !x.eq(pBA))); }
    else {
      pA = pick(Math.random() < 0.7 ? tenths.slice(1, 8) : [new F(1, 4), new F(3, 4), new F(45, 100), new F(65, 100), new F(35, 100)]);
      const pool = Math.random() < 0.75 ? tenths : fivePct;
      pBA = pick(pool); pBnA = indep ? pBA : pick(pool.filter(x => !x.eq(pBA)));
    }
    return treeData(A, B, pA, pBA, pBnA);
  }

  /* ---------- Contextes concrets ---------- */
  const CTX = [
    { A: 'D', B: 'S',
      txt: t => `Dans un lycée, ${pct(t.pA)} des élèves sont demi-pensionnaires. Parmi eux, ${pct(t.pBA)} font du sport en club, contre ${pct(t.pBnA)} parmi les autres élèves.`,
      def: `On choisit un élève au hasard. On note ${m('D')} l'événement « l'élève est demi-pensionnaire » et ${m('S')} « l'élève fait du sport en club ».` },
    { A: 'F', B: 'L',
      txt: t => `Dans un magasin, ${pct(t.pA)} des clients ont la carte de fidélité. ${pct(t.pBA)} des clients ayant la carte achètent aussi en ligne, contre ${pct(t.pBnA)} des clients sans carte.`,
      def: `On choisit un client au hasard. On note ${m('F')} « le client a la carte de fidélité » et ${m('L')} « le client achète en ligne ».` },
    { A: 'R', B: 'C',
      txt: t => `Dans une classe, ${pct(t.pA)} des élèves ont révisé leur contrôle. Parmi ceux qui ont révisé, ${pct(t.pBA)} ont eu la moyenne, contre ${pct(t.pBnA)} parmi les autres.`,
      def: `On choisit un élève au hasard. On note ${m('R')} « l'élève a révisé » et ${m('C')} « l'élève a eu la moyenne ».` },
    { A: 'V', B: 'E',
      txt: t => `Les jours de pluie, ${pct(t.pA)} des salariés d'une entreprise viennent en voiture. ${pct(t.pBA)} des automobilistes arrivent en retard, contre ${pct(t.pBnA)} des autres salariés.`,
      def: `Un jour de pluie, on choisit un salarié au hasard. On note ${m('V')} « il vient en voiture » et ${m('E')} « il arrive en retard ».` },
    { A: 'G', B: 'W',
      txt: t => `Sur une plateforme de jeux, ${pct(t.pA)} des joueurs ont un abonnement. ${pct(t.pBA)} des abonnés gagnent leur première partie, contre ${pct(t.pBnA)} des non-abonnés.`,
      def: `On choisit un joueur au hasard. On note ${m('G')} « le joueur est abonné » et ${m('W')} « il gagne sa première partie ».` },
  ];
  function genContext(opts = {}) {
    const c = pick(CTX);
    const t = genTree({ ...opts, style: 'dec', A: c.A, B: c.B });
    t.ctx = c;
    return t;
  }
  const ctxBlock = t => `<div class="ctx"><p>${t.ctx.txt(t)}</p><p class="muted">${t.ctx.def}</p></div>`;
  const abstractGiven = t => `On considère deux événements ${m(t.A)} et ${m(t.B)} avec ${m(`P(${t.A}) = ${pv(t.pA)}`)}, ${m(`${Pc(t.A, t.B)} = ${pv(t.pBA)}`)} et ${m(`${Pc(bar(t.A), t.B)} = ${pv(t.pBnA)}`)}.`;

  /* ---------- Étapes de correction ---------- */
  const corrTree = t => step('Compléter l\'arbre',
    P(`La somme des probabilités des branches issues d'un même nœud vaut 1.`) +
    line(`P(${bar(t.A)}) = 1 − ${pv(t.pA)} = ${pv(t.pnA)}`) +
    line(`${Pc(t.A, bar(t.B))} = 1 − ${pv(t.pBA)} = ${pv(t.pnBA)}`) +
    line(`${Pc(bar(t.A), bar(t.B))} = 1 − ${pv(t.pBnA)} = ${pv(t.pnBnA)}`) + treeSvg(t));
  const corrInter = (t, both = false) => step('Probabilité d\'une intersection',
    `<p class="formula">Règle : on multiplie les probabilités le long du chemin.</p>` +
    line(`P(${inter(t.A, t.B)}) = P(${t.A}) × ${Pc(t.A, t.B)} = ${pv(t.pA)} × ${pv(t.pBA)} = <span class="result">${pv(t.pAB)}</span>`) +
    (both ? line(`P(${inter(bar(t.A), t.B)}) = P(${bar(t.A)}) × ${Pc(bar(t.A), t.B)} = ${pv(t.pnA)} × ${pv(t.pBnA)} = <span class="result">${pv(t.pnAB)}</span>`) : ''));
  const corrTotales = t => step('Formule des probabilités totales',
    `<p class="formula">${m(t.A)} et ${m(bar(t.A))} forment une partition de l'univers.</p>` +
    line(`P(${t.B}) = P(${inter(t.A, t.B)}) + P(${inter(bar(t.A), t.B)})`) +
    line(`P(${t.B}) = ${pv(t.pA)} × ${pv(t.pBA)} + ${pv(t.pnA)} × ${pv(t.pBnA)} = ${pv(t.pAB)} + ${pv(t.pnAB)} = <span class="result">${pv(t.pB)}</span>`));
  const corrInverse = t => step('Inverser le conditionnement',
    `<p class="formula">Formule : ${m(`${Pc(t.B, t.A)} = ${fr(`P(${inter(t.A, t.B)})`, `P(${t.B})`)}`)}</p>` +
    line(`${Pc(t.B, t.A)} = ${fr(pv(t.pAB), pv(t.pB))} = <span class="result">${pv(t.pAgB)}</span>`) +
    (decStr(t.pAgB) === null ? P('On garde la valeur exacte (fraction irréductible).') : ''));
  const corrIndepTree = t => step('Indépendance',
    `<p class="formula">${m(t.A)} et ${m(t.B)} sont indépendants si ${m(`P(${inter(t.A, t.B)}) = P(${t.A}) × P(${t.B})`)}.</p>` +
    line(`P(${t.A}) × P(${t.B}) = ${pv(t.pA)} × ${pv(t.pB)} = ${pv(t.pA.mul(t.pB))}`) +
    P(t.indep
      ? `C'est égal à ${m(`P(${inter(t.A, t.B)}) = ${pv(t.pAB)}`)} : <b>${m(t.A)} et ${m(t.B)} sont indépendants</b>. (Ici ${m(`${Pc(t.A, t.B)} = ${Pc(bar(t.A), t.B)}`)}.)`
      : `C'est différent de ${m(`P(${inter(t.A, t.B)}) = ${pv(t.pAB)}`)} : <b>${m(t.A)} et ${m(t.B)} ne sont pas indépendants</b>.`));

  /* ---------- Étapes de saisie ---------- */
  /* plusieurs champs numériques ; chaque champ : { label, expect } */
  /* composants de saisie : ceux du moteur, avec l'affichage décimal des probabilités */
  const numPart = o => App.ui.numPart({ show: pv, keys: [',', '/'], hint: 'Valeur exacte : décimal (0,38) ou fraction (9/19).', ...o });
  function indepChoice(t, title = 'Indépendance', ask = null) {
    const c = choice([{ v: 'oui', label: 'Oui, indépendants' }, { v: 'non', label: 'Non' }]);
    return {
      notion: 'indep', title,
      el: body(prompt(ask || `Les événements ${m(t.A)} et ${m(t.B)} sont-ils indépendants ?`), c.el),
      ready: () => c.value !== null,
      check: () => c.grade(t.indep ? 'oui' : 'non'),
      answer: () => (t.indep ? 'Oui : P(A ∩ B) = P(A) × P(B)' : 'Non : P(A ∩ B) ≠ P(A) × P(B)').replace(/A/g, t.A).replace(/B/g, t.B),
      _solve() { [...c.el.querySelectorAll('.pill')].find(b => b.dataset.v === (t.indep ? 'oui' : 'non')).click(); },
    };
  }
  const partTree = t => numPart({ notion: 'arbre', title: 'Arbre pondéré', ask: 'Complète l\'arbre : donne les probabilités manquantes.',
    fields: [{ label: `P(${bar(t.A)}) =`, expect: t.pnA }, { label: `${Pc(t.A, bar(t.B))} =`, expect: t.pnBA }, { label: `${Pc(bar(t.A), bar(t.B))} =`, expect: t.pnBnA }] });
  const partInter = (t, both) => numPart({ notion: 'arbre', title: 'Intersection', ask: both ? 'Calcule les probabilités de ces deux intersections.' : 'Calcule la probabilité de cette intersection.',
    fields: [{ label: `P(${inter(t.A, t.B)}) =`, expect: t.pAB }, ...(both ? [{ label: `P(${inter(bar(t.A), t.B)}) =`, expect: t.pnAB }] : [])] });
  const partTotales = t => numPart({ notion: 'totales', title: 'Probabilités totales', ask: `Calcule ${m(`P(${t.B})`)}.`,
    fields: [{ label: `P(${t.B}) =`, expect: t.pB }] });
  const partInverse = t => numPart({ notion: 'condit', title: 'Probabilité conditionnelle', ask: `Calcule ${m(Pc(t.B, t.A))}.`,
    fields: [{ label: `${Pc(t.B, t.A)} =`, expect: t.pAgB }], hint: 'Donne la valeur exacte : une fraction si le résultat ne tombe pas juste.' });

  /* ---------- Tableau croisé ---------- */
  const TAB_CTX = [
    { A: 'F', B: 'E', rows: ['Filles', 'Garçons'], cols: ['Externes', 'Demi-pensionnaires'], who: 'élèves de première',
      def: `On note ${m('F')} « l'élève est une fille » et ${m('E')} « l'élève est externe ».` },
    { A: 'S', B: 'V', rows: ['Sportifs', 'Non sportifs'], cols: ['Vaccinés', 'Non vaccinés'], who: 'adhérents d\'une association',
      def: `On note ${m('S')} « l'adhérent est sportif » et ${m('V')} « l'adhérent est vacciné ».` },
    { A: 'T', B: 'R', rows: ['En train', 'Autre transport'], cols: ['En retard', 'À l\'heure'], who: 'trajets d\'un mois',
      def: `On note ${m('T')} « le trajet se fait en train » et ${m('R')} « le trajet arrive en retard ».` },
  ];
  function genTable() {
    const c = pick(TAB_CTX);
    const N = pick([200, 250, 300, 400, 500]);
    let a, b, d, e;
    do {
      a = 5 * randInt(2, N / 10); b = 5 * randInt(2, N / 10); d = 5 * randInt(2, N / 10);
      e = N - a - b - d;
    } while (e < 10);
    // a = A∩B, b = A∩B̄, d = Ā∩B, e = Ā∩B̄
    const nA = a + b, nB = a + d;
    return { c, A: c.A, B: c.B, N, a, b, d, e, nA, nB,
      pA: new F(nA, N), pAB: new F(a, N), pBgA: new F(a, nA), pAgB: new F(a, nB) };
  }
  function tableHtml(tb, full) {
    const cell = (v, tot) => `<td class="${tot ? 'tot' : ''}">${v}</td>`;
    return `<div class="ctab-wrap"><table class="ctab">
      <tr><th></th><th>${tb.c.cols[0]}</th><th>${tb.c.cols[1]}</th><th class="tot">Total</th></tr>
      <tr><th>${tb.c.rows[0]}</th>${cell(tb.a)}${cell(tb.b)}${cell(full ? tb.nA : '…', true)}</tr>
      <tr><th>${tb.c.rows[1]}</th>${cell(tb.d)}${cell(tb.e)}${cell(full ? tb.d + tb.e : '…', true)}</tr>
      <tr><th class="tot">Total</th>${cell(full ? tb.nB : '…', true)}${cell(full ? tb.b + tb.e : '…', true)}${cell(tb.N, true)}</tr>
    </table></div>`;
  }

  /* ---------- Indépendance « directe » (P(A), P(B), P(A∩B) donnés) ---------- */
  function genIndep() {
    const pA = pick(tenths.slice(1, 8)), pB = pick(tenths.slice(1, 8));
    const prod = pA.mul(pB);
    let pAB = prod, indep = Math.random() < 0.5;
    if (!indep) {
      const lo = Math.max(0, pA.val() + pB.val() - 1), hi = Math.min(pA.val(), pB.val());
      const opts = [];
      for (let k = 1; k <= 99; k++) { const x = new F(k, 100); if (x.val() >= lo && x.val() <= hi && !x.eq(prod)) opts.push(x); }
      pAB = pick(opts);
    }
    return { A: 'A', B: 'B', pA, pB, pAB, prod, indep: pAB.eq(prod) };
  }

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    arbre:   { label: 'Arbre pondéré', art: 'l\'arbre pondéré',
               tip: `Sur chaque nœud, les probabilités des branches ont pour somme 1. Pour un chemin, on multiplie : ${m(`P(A ∩ B) = P(A) × ${Pc('A', 'B')}`)}.` },
    condit:  { label: 'Probabilité conditionnelle', art: 'les probabilités conditionnelles',
               tip: `${m(`${Pc('A', 'B')} = ${fr('P(A ∩ B)', 'P(A)')}`)}. Pour « inverser » : ${m(`${Pc('B', 'A')} = ${fr('P(A ∩ B)', 'P(B)')}`)}, avec ${m('P(B)')} calculée par les probabilités totales.` },
    totales: { label: 'Probabilités totales', art: 'la formule des probabilités totales',
               tip: `${m(`P(B) = P(A ∩ B) + P(${bar('A')} ∩ B)`)} : on additionne les chemins qui mènent à ${m('B')}.` },
    indep:   { label: 'Indépendance', art: 'l\'indépendance',
               tip: `${m('A')} et ${m('B')} sont indépendants si ${m('P(A ∩ B) = P(A) × P(B)')}, c'est-à-dire si ${m(`${Pc('A', 'B')} = P(B)`)}. Ne confonds pas avec « incompatibles » (${m('P(A ∩ B) = 0')}).` },
    tableau: { label: 'Tableau croisé', art: 'le tableau croisé',
               tip: `Complète d'abord les totaux. ${m('P(A)')} = effectif de A / effectif total ; ${m(Pc('A', 'B'))} = effectif de A ∩ B / effectif de A (on se restreint à la ligne de A).` },
  };

  /* =====================================================================
     CONSTRUCTION DES EXERCICES
     ===================================================================== */
  function buildExercise(cfg) {
    const ex = {};
    const n = cfg.notion;
    let tag, statement, parts, corr;
    const withTree = (t, hide) => treeSvg(t, hide);
    const HIDE = ['pnA', 'pnBA', 'pnBnA'];

    if (!n && cfg.level === 1) {
      const t = Math.random() < 0.5 ? genContext() : genTree({ style: Math.random() < 0.4 ? 'frac' : 'dec' });
      tag = 'Arbre pondéré';
      statement = (t.ctx ? ctxBlock(t) : `<div class="ctx"><p>${abstractGiven(t)}</p></div>`) + withTree(t, HIDE);
      parts = [partTree(t), partInter(t, false)];
      corr = corrTree(t) + corrInter(t);
    } else if (!n && cfg.level === 2) {
      const t = Math.random() < 0.6 ? genContext() : genTree({ style: Math.random() < 0.5 ? 'frac' : 'dec' });
      tag = 'Probabilités totales';
      statement = (t.ctx ? ctxBlock(t) : `<div class="ctx"><p>${abstractGiven(t)}</p></div>`) + withTree(t, HIDE);
      parts = [partInter(t, true), partTotales(t), partInverse(t)];
      corr = corrTree(t) + corrInter(t, true) + corrTotales(t) + corrInverse(t) + finalBox(`P(${t.B}) = ${pv(t.pB)} ; ${Pc(t.B, t.A)} = ${pv(t.pAgB)}`);
    } else if (!n) {
      const t = genContext({ indep: Math.random() < 0.25 });
      tag = 'Problème complet';
      statement = ctxBlock(t) +
        `<p class="sub">Construis l'arbre, puis calcule ${m(`P(${inter(t.A, t.B)})`)}, ${m(`P(${t.B})`)}, ${m(Pc(t.B, t.A))} et étudie l'indépendance.</p>`;
      parts = [
        numPart({ notion: 'arbre', title: 'Arbre pondéré', ask: 'Traduis l\'énoncé : donne les probabilités de l\'arbre.',
          fields: [{ label: `P(${t.A}) =`, expect: t.pA }, { label: `${Pc(t.A, t.B)} =`, expect: t.pBA }, { label: `${Pc(bar(t.A), t.B)} =`, expect: t.pBnA }],
          hint: 'En écriture décimale : 35 % = 0,35.' }),
        partInter(t, false), partTotales(t), partInverse(t), indepChoice(t),
      ];
      corr = corrTree(t) + corrInter(t) + corrTotales(t) + corrInverse(t) + corrIndepTree(t);
    } else if (n === 'arbre') {
      const t = Math.random() < 0.5 ? genContext() : genTree({ style: Math.random() < 0.5 ? 'frac' : 'dec' });
      tag = 'Arbre pondéré';
      statement = (t.ctx ? ctxBlock(t) : `<div class="ctx"><p>${abstractGiven(t)}</p></div>`) + withTree(t, HIDE);
      parts = [partTree(t), partInter(t, true)];
      corr = corrTree(t) + corrInter(t, true);
    } else if (n === 'totales') {
      const t = Math.random() < 0.5 ? genContext() : genTree({ style: Math.random() < 0.5 ? 'frac' : 'dec' });
      tag = 'Probabilités totales';
      statement = (t.ctx ? ctxBlock(t) : `<div class="ctx"><p>${abstractGiven(t)}</p></div>`) + withTree(t, []);
      parts = [partTotales(t), numPart({ notion: 'totales', title: 'Événement contraire', ask: `Déduis-en ${m(`P(${bar(t.B)})`)}.`, fields: [{ label: `P(${bar(t.B)}) =`, expect: t.pnB }] })];
      corr = corrTotales(t) + step('Événement contraire', line(`P(${bar(t.B)}) = 1 − P(${t.B}) = 1 − ${pv(t.pB)} = ${pv(t.pnB)}`));
    } else if (n === 'condit') {
      if (Math.random() < 0.5) {
        // définition : P_A(B) = P(A∩B) / P(A)
        const t = genTree({ style: Math.random() < 0.5 ? 'frac' : 'dec' });
        tag = 'Probabilité conditionnelle';
        statement = `<p class="sub">On donne ${m(`P(${t.A}) = ${pv(t.pA)}`)} et ${m(`P(${inter(t.A, t.B)}) = ${pv(t.pAB)}`)}.</p>`;
        parts = [numPart({ notion: 'condit', title: 'Probabilité conditionnelle', ask: `Calcule ${m(Pc(t.A, t.B))}.`, fields: [{ label: `${Pc(t.A, t.B)} =`, expect: t.pBA }] })];
        corr = step('Définition', `<p class="formula">${m(`${Pc(t.A, t.B)} = ${fr(`P(${inter(t.A, t.B)})`, `P(${t.A})`)}`)}</p>` +
          line(`${Pc(t.A, t.B)} = ${fr(pv(t.pAB), pv(t.pA))} = <span class="result">${pv(t.pBA)}</span>`));
      } else {
        const t = Math.random() < 0.6 ? genContext() : genTree({ style: 'dec' });
        tag = 'Inverser le conditionnement';
        statement = (t.ctx ? ctxBlock(t) : `<div class="ctx"><p>${abstractGiven(t)}</p></div>`) +
          `<p class="sub">On admet que ${m(`P(${t.B}) = ${pv(t.pB)}`)}.</p>`;
        parts = [partInverse(t)];
        corr = corrInter(t) + corrInverse(t);
      }
    } else if (n === 'indep') {
      if (Math.random() < 0.6) {
        const d = genIndep();
        tag = 'Indépendance';
        statement = `<p class="sub">On donne ${m(`P(A) = ${pv(d.pA)}`)}, ${m(`P(B) = ${pv(d.pB)}`)} et ${m(`P(A ∩ B) = ${pv(d.pAB)}`)}.</p>`;
        parts = [numPart({ notion: 'indep', title: 'Produit', ask: `Calcule ${m('P(A) × P(B)')}.`, fields: [{ label: 'P(A) × P(B) =', expect: d.prod }], hint: null }), indepChoice(d)];
        corr = step('Indépendance', `<p class="formula">${m('A')} et ${m('B')} sont indépendants si ${m('P(A ∩ B) = P(A) × P(B)')}.</p>` +
          line(`P(A) × P(B) = ${pv(d.pA)} × ${pv(d.pB)} = ${pv(d.prod)}`) +
          P(d.indep ? `C'est bien ${m(`P(A ∩ B) = ${pv(d.pAB)}`)} : <b>indépendants</b>.` : `Or ${m(`P(A ∩ B) = ${pv(d.pAB)}`)} : <b>pas indépendants</b>.`));
      } else {
        const t = genContext({ indep: Math.random() < 0.5 });
        tag = 'Indépendance';
        statement = ctxBlock(t) + withTree(t, []);
        parts = [partTotales(t), indepChoice(t)];
        corr = corrInter(t) + corrTotales(t) + corrIndepTree(t);
      }
    } else if (n === 'tableau') {
      const tb = genTable();
      tag = 'Tableau croisé';
      statement = `<div class="ctx"><p>Voici la répartition de ${tb.N} ${tb.c.who}. On en choisit un au hasard.</p></div>` + tableHtml(tb, false) + `<div class="ctx"><p class="muted">${tb.c.def}</p></div>`;
      parts = [
        numPart({ notion: 'tableau', title: 'Lire le tableau', ask: 'Complète mentalement les totaux, puis calcule :',
          fields: [{ label: `P(${tb.A}) =`, expect: tb.pA }, { label: `P(${inter(tb.A, tb.B)}) =`, expect: tb.pAB }], hint: 'Fraction (simplifiée ou non) ou décimal.' }),
        numPart({ notion: 'tableau', title: 'Conditionnelles', ask: 'Calcule ces probabilités conditionnelles :',
          fields: [{ label: `${Pc(tb.A, tb.B)} =`, expect: tb.pBgA }, { label: `${Pc(tb.B, tb.A)} =`, expect: tb.pAgB }], hint: 'On se restreint à la ligne (ou à la colonne) de la condition.' }),
      ];
      corr = step('Totaux', tableHtml(tb, true)) +
        step('Probabilités', line(`P(${tb.A}) = ${fr(tb.nA, tb.N)} = ${pv(tb.pA)}`) + line(`P(${inter(tb.A, tb.B)}) = ${fr(tb.a, tb.N)} = ${pv(tb.pAB)}`)) +
        step('Conditionnelles', line(`${Pc(tb.A, tb.B)} = ${fr(tb.a, tb.nA)} = ${pv(tb.pBgA)}`) + line(`${Pc(tb.B, tb.A)} = ${fr(tb.a, tb.nB)} = ${pv(tb.pAgB)}`) +
          P(`Attention : ${m(Pc(tb.A, tb.B))} et ${m(Pc(tb.B, tb.A))} n'ont pas le même dénominateur.`));
    }
    ex.tag = tag; ex.statement = statement; ex.parts = parts; ex.results = parts.map(() => null); ex.correction = corr;
    return ex;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés en fractions exactes)
     ===================================================================== */
  const q = (a, b = 1) => new F(a, b);
  const T1 = treeData('M', 'T', q(1, 10), q(9, 10), q(1, 10));
  const T3 = treeData('U', 'R', q(1, 3), q(3, 5), q(1, 5));
  const T4 = treeData('A', 'D', q(7, 10), q(2, 100), q(5, 100));
  const U1 = '<span>U<sub>1</sub></span>';

  const BAC = [
    {
      id: 'depistage', title: 'Un test de dépistage', duration: 60,
      tags: ['Arbre', 'Probabilités totales', 'Inversion'],
      intro: P(`Une maladie touche ${m('10 %')} d'une population. Un test de dépistage est proposé :`) +
        `<ul><li>si la personne est malade, le test est positif dans ${m('90 %')} des cas ;</li><li>si elle n'est pas malade, le test est quand même positif dans ${m('10 %')} des cas.</li></ul>` +
        P(`On choisit une personne au hasard. On note ${m('M')} « la personne est malade » et ${m('T')} « le test est positif ».`),
      questions: [
        { num: '1', pts: 3, topic: 'Arbre pondéré', notion: 'arbre', q: 'Représente la situation par un arbre pondéré complet.',
          corr: P(`${m('P(M) = 0,1')}, ${m(`${Pc('M', 'T')} = 0,9`)}, ${m(`${Pc(bar('M'), 'T')} = 0,1`)}, puis on complète par différence à 1.`) + treeSvg(T1),
          method: ['Repère la première épreuve (malade ou non) : elle forme les premières branches.', 'Les pourcentages « si la personne est… » sont des probabilités conditionnelles : 2e niveau.', 'Complète chaque nœud pour que la somme fasse 1.'] },
        { num: '2a', pts: 2, topic: 'Intersection', notion: 'arbre', q: `Calcule ${m('P(M ∩ T)')}. Interprète.`,
          corr: line('P(M ∩ T) = P(M) × P<sub>M</sub>(T) = 0,1 × 0,9 = 0,09') + P('9 % des personnes sont malades et ont un test positif.'),
          method: ['Suis le chemin M puis T.', 'Multiplie les probabilités le long du chemin.'] },
        { num: '2b', pts: 3, topic: 'Probabilités totales', notion: 'totales', q: `Montre que ${m('P(T) = 0,18')}.`,
          corr: line(`P(T) = P(M ∩ T) + P(${bar('M')} ∩ T) = 0,09 + 0,9 × 0,1 = 0,09 + 0,09 = 0,18`),
          method: ['Repère tous les chemins qui mènent à T.', 'Additionne leurs probabilités.'] },
        { num: '3', pts: 4, topic: 'Inverser le conditionnement', notion: 'condit', q: `Le test d'une personne est positif. Quelle est la probabilité qu'elle soit malade ?`,
          corr: line(`${Pc('T', 'M')} = ${fr('P(M ∩ T)', 'P(T)')} = ${fr('0,09', '0,18')} = ${fr(1, 2)} = 0,5`) + P('Une personne positive n\'a qu\'une chance sur deux d\'être malade.'),
          method: ['On cherche P_T(M) : la condition est « le test est positif ».', 'Applique la formule P_T(M) = P(M ∩ T) / P(T).', 'Ne confonds pas avec P_M(T) = 0,9.'] },
        { num: '4', pts: 4, topic: 'Probabilité conditionnelle', notion: 'condit', q: `Calcule ${m(`P(${bar('T')})`)}, puis la probabilité qu'une personne dont le test est négatif ne soit pas malade.`,
          corr: line(`P(${bar('T')}) = 1 − 0,18 = 0,82`) + line(`${Pc(bar('T'), bar('M'))} = ${fr(`P(${bar('M')} ∩ ${bar('T')})`, `P(${bar('T')})`)} = ${fr('0,9 × 0,9', '0,82')} = ${fr('0,81', '0,82')} = ${fr(81, 82)}`) +
            P(`Environ 98,8 % : un test négatif est très rassurant.`),
          method: ['P(T̄) = 1 − P(T).', 'Le chemin M̄ puis T̄ vaut 0,9 × 0,9.', 'Divise par P(T̄) et simplifie : 0,81/0,82 = 81/82.'] },
        { num: '5', pts: 2, topic: 'Indépendance', notion: 'indep', q: `Les événements ${m('M')} et ${m('T')} sont-ils indépendants ?`,
          corr: line('P(M) × P(T) = 0,1 × 0,18 = 0,018') + P(`Or ${m('P(M ∩ T) = 0,09')} ≠ 0,018 : <b>non</b>. Heureusement : le test dépend de la maladie !`),
          method: ['Compare P(M ∩ T) et P(M) × P(T).'] },
        { num: '6', pts: 2, topic: 'Interprétation', notion: null, q: `Un laboratoire affirme : « la moitié des tests positifs concernent des personnes en bonne santé ». A-t-il raison ?`,
          corr: line(`${Pc('T', bar('M'))} = 1 − ${Pc('T', 'M')} = 1 − 0,5 = 0,5`) + P('Oui. C\'est le paradoxe des faux positifs : la maladie est rare, donc beaucoup de positifs sont sains.'),
          method: ['Traduis la phrase en probabilité conditionnelle sachant T.', 'Utilise le résultat de la question 3.'],
          rappel: 'Pour interpréter un résultat, traduis chaque phrase en probabilité : « parmi les tests positifs » signifie « sachant T ».' },
      ],
    },
    {
      id: 'musique', title: 'La musique au lycée', duration: 30,
      tags: ['Tableau croisé', 'Indépendance'],
      intro: P(`On a interrogé les ${m('250')} élèves de première d'un lycée : ${m('140')} sont des filles, ${m('75')} élèves pratiquent un instrument de musique et ${m('77')} garçons n'en pratiquent pas.`) +
        P(`On choisit un élève au hasard. On note ${m('F')} « l'élève est une fille » et ${m('I')} « l'élève pratique un instrument ».`),
      questions: [
        { num: '1', pts: 4, topic: 'Tableau croisé', notion: 'tableau', q: 'Recopie et complète le tableau des effectifs (filles / garçons, instrument / pas d\'instrument).',
          corr: `<div class="ctab-wrap"><table class="ctab"><tr><th></th><th>Instrument</th><th>Pas d'instrument</th><th class="tot">Total</th></tr>
            <tr><th>Filles</th><td>42</td><td>98</td><td class="tot">140</td></tr><tr><th>Garçons</th><td>33</td><td>77</td><td class="tot">110</td></tr>
            <tr><th class="tot">Total</th><td class="tot">75</td><td class="tot">175</td><td class="tot">250</td></tr></table></div>` +
            P('Garçons : 250 − 140 = 110 ; garçons avec instrument : 110 − 77 = 33 ; filles avec instrument : 75 − 33 = 42.'),
          method: ['Place d\'abord les effectifs donnés.', 'Complète les totaux par soustraction.', 'Vérifie que lignes et colonnes ont le bon total.'] },
        { num: '2', pts: 3, topic: 'Lire le tableau', notion: 'tableau', q: `Calcule ${m('P(F)')}, ${m('P(I)')} et ${m('P(F ∩ I)')}.`,
          corr: line(`P(F) = ${fr(140, 250)} = 0,56 ; P(I) = ${fr(75, 250)} = 0,3 ; P(F ∩ I) = ${fr(42, 250)} = 0,168`),
          method: ['Effectif de l\'événement divisé par l\'effectif total (250).'] },
        { num: '3a', pts: 3, topic: 'Probabilité conditionnelle', notion: 'condit', q: `Calcule ${m(Pc('F', 'I'))}. Interprète.`,
          corr: line(`${Pc('F', 'I')} = ${fr(42, 140)} = ${fr(3, 10)} = 0,3`) + P('30 % des filles pratiquent un instrument.'),
          method: ['Restreins-toi à la ligne des filles (140).', 'Prends celles qui ont un instrument (42).'] },
        { num: '3b', pts: 3, topic: 'Probabilité conditionnelle', notion: 'condit', q: `Calcule ${m(Pc('I', 'F'))}.`,
          corr: line(`${Pc('I', 'F')} = ${fr(42, 75)} = ${fr(14, 25)} = 0,56`),
          method: ['Cette fois, la condition est I : restreins-toi à la colonne des 75 musiciens.'] },
        { num: '4', pts: 4, topic: 'Indépendance', notion: 'indep', q: `Les événements ${m('F')} et ${m('I')} sont-ils indépendants ? Interprète.`,
          corr: line('P(F) × P(I) = 0,56 × 0,3 = 0,168 = P(F ∩ I)') + P(`<b>Oui</b>, ils sont indépendants : ${m(`${Pc('F', 'I')} = P(I) = 0,3`)}. Être une fille ne change pas la probabilité de jouer d'un instrument.`),
          method: ['Calcule P(F) × P(I) et compare à P(F ∩ I).', 'Ou compare P_F(I) et P(I).'] },
        { num: '5', pts: 3, topic: 'Réunion', notion: null, q: `Calcule ${m('P(F ∪ I)')}.`,
          corr: line('P(F ∪ I) = P(F) + P(I) − P(F ∩ I) = 0,56 + 0,3 − 0,168 = 0,692'),
          method: ['Formule de la réunion : on retire l\'intersection, comptée deux fois.'],
          rappel: `Pour deux événements quelconques : ${m('P(A ∪ B) = P(A) + P(B) − P(A ∩ B)')}.` },
      ],
    },
    {
      id: 'urnes', title: 'Le dé et les deux urnes', duration: 60,
      tags: ['Arbre', 'Fractions', 'Répétition'],
      intro: P(`L'urne ${m(U1)} contient 3 boules rouges et 2 noires ; l'urne ${m('U<sub>2</sub>')} contient 1 boule rouge et 4 noires.`) +
        P(`On lance un dé équilibré à six faces : si on obtient 1 ou 2, on tire une boule dans ${m(U1)} ; sinon dans ${m('U<sub>2</sub>')}.`) +
        P(`On note ${m('U')} « on tire dans l'urne ${U1} » et ${m('R')} « la boule tirée est rouge ».`),
      questions: [
        { num: '1', pts: 3, topic: 'Arbre pondéré', notion: 'arbre', q: 'Représente la situation par un arbre pondéré.',
          corr: P(`${m(`P(U) = ${fr(2, 6)} = ${fr(1, 3)}`)}, ${m(`${Pc('U', 'R')} = ${fr(3, 5)}`)}, ${m(`${Pc(bar('U'), 'R')} = ${fr(1, 5)}`)}.`) + treeSvg(T3),
          method: ['Première épreuve : le dé décide de l\'urne (2 faces sur 6).', 'Deuxième épreuve : la couleur, selon la composition de l\'urne.'] },
        { num: '2', pts: 3, topic: 'Intersection', notion: 'arbre', q: `Calcule ${m('P(U ∩ R)')}.`,
          corr: line(`P(U ∩ R) = ${fr(1, 3)} × ${fr(3, 5)} = ${fr(3, 15)} = ${fr(1, 5)}`), method: ['Multiplie le long du chemin, puis simplifie.'] },
        { num: '3', pts: 4, topic: 'Probabilités totales', notion: 'totales', q: `Montre que ${m(`P(R) = ${fr(1, 3)}`)}.`,
          corr: line(`P(R) = ${fr(1, 5)} + ${fr(2, 3)} × ${fr(1, 5)} = ${fr(3, 15)} + ${fr(2, 15)} = ${fr(5, 15)} = ${fr(1, 3)}`),
          method: ['Additionne les deux chemins qui mènent à R.', 'Mets au même dénominateur (15).'] },
        { num: '4', pts: 4, topic: 'Inverser le conditionnement', notion: 'condit', q: `On a tiré une boule rouge. Quelle est la probabilité qu'elle vienne de ${m(U1)} ?`,
          corr: line(`${Pc('R', 'U')} = ${fr('P(U ∩ R)', 'P(R)')} = ${fr(1, 5)} × ${fr(3, 1)} = ${fr(3, 5)}`),
          method: ['On cherche P_R(U).', 'Diviser par 1/3 revient à multiplier par 3.'] },
        { num: '5', pts: 3, topic: 'Indépendance', notion: 'indep', q: `${m('U')} et ${m('R')} sont-ils indépendants ?`,
          corr: line(`P(U) × P(R) = ${fr(1, 3)} × ${fr(1, 3)} = ${fr(1, 9)} ≠ ${fr(1, 5)} = P(U ∩ R)`) + P('<b>Non</b>.'),
          method: ['Compare P(U) × P(R) et P(U ∩ R).'] },
        { num: '6', pts: 3, topic: 'Répétition', notion: 'indep', q: 'On répète deux fois l\'expérience (avec remise). Calcule la probabilité d\'obtenir deux boules rouges, puis au moins une boule rouge.',
          corr: line(`P(deux rouges) = ${fr(1, 3)} × ${fr(1, 3)} = ${fr(1, 9)}`) + line(`P(au moins une rouge) = 1 − ${fr(2, 3)} × ${fr(2, 3)} = 1 − ${fr(4, 9)} = ${fr(5, 9)}`),
          method: ['Les deux expériences sont indépendantes : on multiplie.', '« Au moins une » : passe par l\'événement contraire « aucune ».'] },
      ],
    },
    {
      id: 'machines', title: 'Les deux machines', duration: 60,
      tags: ['Arbre', 'Probabilités totales', 'Calculs décimaux'],
      intro: P(`Une usine fabrique des pièces sur deux machines : la machine ${m('A')} produit ${m('70 %')} des pièces et la machine ${m('B')} le reste.`) +
        P(`${m('2 %')} des pièces produites par ${m('A')} sont défectueuses, contre ${m('5 %')} pour ${m('B')}. On prélève une pièce au hasard ; on note ${m('D')} « la pièce est défectueuse ».`),
      questions: [
        { num: '1', pts: 3, topic: 'Arbre pondéré', notion: 'arbre', q: 'Construis l\'arbre pondéré.',
          corr: treeSvg(T4) + P(`Ici ${m(bar('A'))} correspond à la machine ${m('B')}.`),
          method: ['Premier niveau : la machine ; second niveau : défectueuse ou non.'] },
        { num: '2', pts: 3, topic: 'Intersection', notion: 'arbre', q: `Calcule ${m('P(A ∩ D)')} et ${m('P(B ∩ D)')}.`,
          corr: line('P(A ∩ D) = 0,7 × 0,02 = 0,014') + line('P(B ∩ D) = 0,3 × 0,05 = 0,015'), method: ['Un chemin = un produit.'] },
        { num: '3', pts: 3, topic: 'Probabilités totales', notion: 'totales', q: `Calcule ${m('P(D)')}.`,
          corr: line('P(D) = 0,014 + 0,015 = 0,029'), method: ['Somme des chemins qui mènent à D.'] },
        { num: '4', pts: 3, topic: 'Inverser le conditionnement', notion: 'condit', q: 'Une pièce est défectueuse. Quelle est la probabilité qu\'elle vienne de la machine A ?',
          corr: line(`${Pc('D', 'A')} = ${fr('0,014', '0,029')} = ${fr(14, 29)}`) + P('Environ 48 % : moins de la moitié, alors que A produit 70 % des pièces.'),
          method: ['P_D(A) = P(A ∩ D) / P(D).', 'Multiplie numérateur et dénominateur par 1 000.'] },
        { num: '5', pts: 2, topic: 'Événement contraire', notion: 'totales', q: `Calcule ${m(`P(${bar('D')})`)}.`,
          corr: line(`P(${bar('D')}) = 1 − 0,029 = 0,971`), method: ['P(D̄) = 1 − P(D).'] },
        { num: '6', pts: 3, topic: 'Indépendance', notion: 'indep', q: `${m('A')} et ${m('D')} sont-ils indépendants ?`,
          corr: line('P(A) × P(D) = 0,7 × 0,029 = 0,0203 ≠ 0,014') + P('<b>Non</b> : la machine influe sur le défaut.'), method: ['Compare P(A ∩ D) et P(A) × P(D).'] },
        { num: '7', pts: 3, topic: 'Répétition', notion: 'indep', q: 'On prélève deux pièces de façon indépendante. Calcule la probabilité que les deux soient défectueuses, puis qu\'au moins une le soit.',
          corr: line('P(deux défectueuses) = 0,029² = 0,000841') + line('P(au moins une) = 1 − 0,971² = 1 − 0,942841 = 0,057159'),
          method: ['Indépendance : on multiplie.', '« Au moins une » = 1 − P(aucune).', '0,971² = 0,942841 (pose la multiplication).'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos : relevées sur maths-et-tiques.fr, section
     « Probabilités conditionnelles et indépendance », et vérifiées)
     ===================================================================== */
  const MONKA_PAGE = 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#9';
  const ex1 = treeData('A', 'B', q(6, 10), q(3, 10), q(5, 10));   // exemple du cours : P(B) = 0,38 ; P_B(A) = 9/19

  const COURS = [
    {
      id: 'vocab', title: 'Événements et probabilités', short: 'Intersection, réunion, contraire', train: { notion: 'arbre' },
      keywords: 'evenement intersection reunion contraire incompatibles univers probabilite',
      essentiel:
        fbox('Événement contraire', `P(${bar('A')}) = 1 − P(A)`) +
        fbox('Réunion', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)') +
        `<ul><li>${m('A ∩ B')} : « A <b>et</b> B » ; ${m('A ∪ B')} : « A <b>ou</b> B (ou les deux) ».</li><li>${m('A')} et ${m('B')} sont <b>incompatibles</b> si ${m('A ∩ B = ∅')}, donc ${m('P(A ∩ B) = 0')}.</li></ul>`,
      methode: ['Traduis chaque phrase en événement (et → ∩, ou → ∪, ne… pas → contraire).', 'Utilise la bonne formule.', 'Vérifie que le résultat est entre 0 et 1.'],
      exemple: { enonce: `${m('P(A) = 0,5')}, ${m('P(B) = 0,4')}, ${m('P(A ∩ B) = 0,1')}. Calcule ${m('P(A ∪ B)')}.`, steps: line('P(A ∪ B) = 0,5 + 0,4 − 0,1 = 0,8') },
      erreurs: [{ faux: 'P(A ∪ B) = P(A) + P(B)', juste: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', pourquoi: 'Sinon l\'intersection est comptée deux fois (sauf si A et B sont incompatibles).' }],
      exo: { q: `${m('P(A) = 0,3')}. Calcule ${m(`P(${bar('A')})`)}.`, r: line(`P(${bar('A')}) = 1 − 0,3 = 0,7`) },
      videos: [V('5oBnmZVrOXE', 'Le cours sur les probabilités conditionnelles', 'Le cours complet en vidéo.')],
      search: 'yvan monka probabilités événements contraire réunion',
    },
    {
      id: 'conditionnelle', title: 'Probabilité conditionnelle', short: 'Définition de P_A(B)', train: { notion: 'condit' },
      keywords: 'probabilite conditionnelle sachant pa(b) definition formule',
      essentiel:
        fbox('Définition', `${Pc('A', 'B')} = ${fr('P(A ∩ B)', 'P(A)')}`, `Probabilité de ${m('B')} <b>sachant</b> ${m('A')} (avec ${m('P(A) ≠ 0')}).`) +
        fbox('Conséquence', `P(A ∩ B) = P(A) × ${Pc('A', 'B')}`),
      methode: ['Repère la condition (après « sachant que », « parmi les… »).', 'Écris la formule avec cette condition au dénominateur.', 'Remplace et simplifie.'],
      exemple: { enonce: `${m('P(A) = 0,4')} et ${m('P(A ∩ B) = 0,1')}. Calcule ${m(Pc('A', 'B'))}.`, steps: line(`${Pc('A', 'B')} = ${fr('0,1', '0,4')} = ${fr(1, 4)} = 0,25`) },
      erreurs: [{ faux: `${Pc('A', 'B')} = ${fr('P(A ∩ B)', 'P(B)')}`, juste: `${Pc('A', 'B')} = ${fr('P(A ∩ B)', 'P(A)')}`, pourquoi: 'On divise par la probabilité de la condition (ici A).' },
        { faux: `${Pc('A', 'B')} = P(A ∩ B)`, juste: `P(A ∩ B) = P(A) × ${Pc('A', 'B')}`, pourquoi: '« Parmi A, 30 % sont dans B » n\'est pas « 30 % de tous sont dans A et B ».' }],
      exo: { q: `${m('P(B) = 0,5')} et ${m('P(A ∩ B) = 0,2')}. Calcule ${m(Pc('B', 'A'))}.`, r: line(`${Pc('B', 'A')} = ${fr('0,2', '0,5')} = 0,4`) },
      videos: [V('SWmkdKxXf_I', 'Calculer une probabilité conditionnelle (formule)', 'Appliquer la définition de P_A(B).'),
        V('JEL4hxtnw0Q', 'Calculer une probabilité conditionnelle (tableau)', 'Lire une probabilité conditionnelle dans un tableau.')],
      search: 'yvan monka probabilité conditionnelle',
    },
    {
      id: 'arbre', title: 'L\'arbre pondéré', short: 'Construire, compléter, lire', train: { notion: 'arbre' },
      keywords: 'arbre pondere branches noeud chemin multiplier somme 1',
      essentiel:
        P('Sur un arbre pondéré :') +
        `<ul><li>la somme des probabilités des branches issues d'un même nœud vaut <b>1</b> ;</li><li>la probabilité d'un chemin est le <b>produit</b> des probabilités de ses branches ;</li><li>au 2e niveau, ce sont des probabilités <b>conditionnelles</b>.</li></ul>` +
        treeSvg(ex1),
      methode: ['Repère la première épreuve : elle donne les premières branches.', 'Les pourcentages « parmi les… » vont au 2e niveau.', 'Complète par différence à 1.', 'Pour une intersection, multiplie le long du chemin.'],
      exemple: { enonce: `${m('P(A) = 0,6')}, ${m(`${Pc('A', 'B')} = 0,3`)}, ${m(`${Pc(bar('A'), 'B')} = 0,5`)}. Calcule ${m('P(A ∩ B)')}.`,
        steps: line('P(A ∩ B) = 0,6 × 0,3 = 0,18') },
      erreurs: [{ faux: 'P(A ∩ B) = 0,6 + 0,3', juste: 'P(A ∩ B) = 0,6 × 0,3 = 0,18', pourquoi: 'Le long d\'un chemin, on multiplie.' },
        { faux: `${Pc('A', bar('B'))} = 1 − P(A)`, juste: `${Pc('A', bar('B'))} = 1 − ${Pc('A', 'B')}`, pourquoi: 'On complète les branches d\'un même nœud.' }],
      exo: { q: `${m('P(A) = 0,25')}, ${m(`${Pc('A', 'B')} = 0,4`)}. Calcule ${m('P(A ∩ B)')} et ${m(`P(${bar('A')})`)}.`, r: line(`P(A ∩ B) = 0,1 ; P(${bar('A')}) = 0,75`) },
      videos: [V('Pc5kJBkPDbo', 'Construire un arbre pondéré', 'Passer de l\'énoncé à l\'arbre.'), V('o1HQ6xJ7o4U', 'Compléter un arbre pondéré', 'Trouver les probabilités manquantes.'),
        V('gFnCzFIjtqk', 'Probabilité à deux épreuves avec un arbre (1)', 'Calculer une probabilité en suivant les chemins.')],
      search: 'yvan monka arbre pondéré',
    },
    {
      id: 'totales', title: 'La formule des probabilités totales', short: 'Additionner les chemins', train: { notion: 'totales' },
      keywords: 'probabilites totales partition somme chemins formule',
      essentiel:
        fbox('Formule des probabilités totales', `P(B) = P(A ∩ B) + P(${bar('A')} ∩ B)`, `${m('A')} et ${m(bar('A'))} forment une <b>partition</b> de l'univers.`) +
        fbox('', `P(B) = P(A) × ${Pc('A', 'B')} + P(${bar('A')}) × ${Pc(bar('A'), 'B')}`),
      methode: ['Repère tous les chemins qui mènent à B.', 'Calcule chaque chemin (produit).', 'Additionne.'],
      exemple: { enonce: `Avec l'arbre du chapitre précédent, calcule ${m('P(B)')}.`, steps: line('P(B) = 0,6 × 0,3 + 0,4 × 0,5 = 0,18 + 0,2 = 0,38') },
      erreurs: [{ faux: `P(B) = ${Pc('A', 'B')} + ${Pc(bar('A'), 'B')}`, juste: `P(B) = P(A) × ${Pc('A', 'B')} + P(${bar('A')}) × ${Pc(bar('A'), 'B')}`, pourquoi: 'On additionne des chemins complets, pas des branches.' }],
      exo: { q: `${m('P(A) = 0,2')}, ${m(`${Pc('A', 'B')} = 0,5`)}, ${m(`${Pc(bar('A'), 'B')} = 0,25`)}. Calcule ${m('P(B)')}.`, r: line('P(B) = 0,1 + 0,8 × 0,25 = 0,1 + 0,2 = 0,3') },
      videos: [V('qTpTBoZA7zY', 'Appliquer la formule des probabilités totales', 'La méthode sur un exemple.'), V('fSGGe2-L3Ag', 'Probabilité à deux épreuves avec un arbre (2)', 'Un deuxième exemple avec un arbre.')],
      search: 'yvan monka formule des probabilités totales',
    },
    {
      id: 'inverser', title: 'Inverser le conditionnement', short: 'Calculer P_B(A) à partir de l\'arbre', train: { notion: 'condit' },
      keywords: 'inverser conditionnement pb(a) sachant b bayes test positif',
      essentiel: fbox('Méthode', `${Pc('B', 'A')} = ${fr('P(A ∩ B)', 'P(B)')}`, `${m('P(A ∩ B)')} se lit sur l'arbre ; ${m('P(B)')} s'obtient par les probabilités totales.`),
      methode: ['Calcule P(A ∩ B) (un chemin).', 'Calcule P(B) (probabilités totales).', 'Divise, puis simplifie la fraction.'],
      exemple: { enonce: `Avec ${m('P(A ∩ B) = 0,18')} et ${m('P(B) = 0,38')}, calcule ${m(Pc('B', 'A'))}.`, steps: line(`${Pc('B', 'A')} = ${fr('0,18', '0,38')} = ${fr(18, 38)} = ${fr(9, 19)}`) },
      erreurs: [{ faux: `${Pc('B', 'A')} = ${Pc('A', 'B')}`, juste: 'ce sont deux probabilités différentes', pourquoi: '« Malade sachant positif » n\'est pas « positif sachant malade ».' }],
      exo: { q: `${m('P(A ∩ B) = 0,12')} et ${m('P(B) = 0,3')}. Calcule ${m(Pc('B', 'A'))}.`, r: line(`${Pc('B', 'A')} = ${fr('0,12', '0,3')} = 0,4`) },
      videos: [V('Ty3xXmUPTm8', 'Exercice : probabilité à deux épreuves avec un arbre', 'Un exercice corrigé pas à pas.'), V('7V7zRFislOQ', 'Prépare ton bac : probabilités conditionnelles (1)', 'Un exercice type bac corrigé.')],
      search: 'yvan monka probabilité conditionnelle arbre inverser',
    },
    {
      id: 'independance', title: 'L\'indépendance', short: 'P(A ∩ B) = P(A) × P(B)', train: { notion: 'indep' },
      keywords: 'independance independants produit incompatibles',
      essentiel:
        fbox('Définition', 'P(A ∩ B) = P(A) × P(B)', `Si ${m('P(A) ≠ 0')}, c'est équivalent à ${m(`${Pc('A', 'B')} = P(B)`)} : savoir que A est réalisé ne change rien pour B.`) +
        P(`Si ${m('A')} et ${m('B')} sont indépendants, ${m(bar('A'))} et ${m('B')} le sont aussi.`),
      methode: ['Calcule P(A) × P(B).', 'Compare avec P(A ∩ B).', 'Égalité : indépendants ; sinon : non.'],
      exemple: { enonce: `${m('P(A) = 0,4')}, ${m('P(B) = 0,5')}, ${m('P(A ∩ B) = 0,2')}.`, steps: line('P(A) × P(B) = 0,4 × 0,5 = 0,2 = P(A ∩ B)') + P('A et B sont indépendants.') },
      erreurs: [{ faux: 'indépendants ⇔ P(A ∩ B) = 0', juste: 'incompatibles ⇔ P(A ∩ B) = 0', pourquoi: 'Indépendants et incompatibles sont deux notions différentes.' }],
      exo: { q: `${m('P(A) = 0,3')}, ${m('P(B) = 0,6')}, ${m('P(A ∩ B) = 0,2')}. Indépendants ?`, r: line('0,3 × 0,6 = 0,18 ≠ 0,2') + P('Non.') },
      videos: [V('wdiMq_lTk1w', 'Démontrer l\'indépendance de deux événements', 'Vérifier l\'égalité P(A ∩ B) = P(A) × P(B).'),
        V('SD9H5OYYLz0', 'Utiliser l\'indépendance (1)', 'Calculer une probabilité grâce à l\'indépendance.'), V('yIvN6Dh-bDg', 'Utiliser l\'indépendance (2)', 'Un deuxième exemple.')],
      search: 'yvan monka indépendance deux événements',
    },
    {
      id: 'tableau', title: 'Le tableau croisé', short: 'Effectifs et probabilités', train: { notion: 'tableau' },
      keywords: 'tableau croise effectifs double entree ligne colonne',
      essentiel: P('Dans un tableau d\'effectifs :') +
        `<ul><li>${m('P(A)')} = effectif de A / effectif total ;</li><li>${m(Pc('A', 'B'))} = effectif de ${m('A ∩ B')} / effectif de <b>A</b> : on se restreint à la ligne (ou colonne) de A.</li></ul>`,
      methode: ['Complète d\'abord tous les totaux.', 'Repère la condition : c\'est elle qui donne le dénominateur.', 'Simplifie la fraction.'],
      exemple: { enonce: 'Sur 200 élèves, 80 sont externes ; 30 externes font du latin.', steps: line(`P<sub>externe</sub>(latin) = ${fr(30, 80)} = ${fr(3, 8)}`) },
      erreurs: [{ faux: `P<sub>externe</sub>(latin) = ${fr(30, 200)}`, juste: `${fr(30, 80)}`, pourquoi: 'On divise par l\'effectif de la condition, pas par le total.' }],
      exo: { q: 'Sur 300 clients, 120 ont la carte ; 45 d\'entre eux achètent en ligne. Probabilité d\'acheter en ligne sachant qu\'on a la carte ?', r: line(`${fr(45, 120)} = ${fr(3, 8)}`) },
      videos: [V('JEL4hxtnw0Q', 'Calculer une probabilité conditionnelle (tableau)', 'Lire une probabilité conditionnelle dans un tableau croisé.')],
      search: 'yvan monka tableau croisé probabilité conditionnelle',
    },
    {
      id: 'repetition', title: 'Répéter une expérience', short: 'Épreuves indépendantes, « au moins un »', train: { notion: 'indep' },
      keywords: 'repetition experiences independantes au moins un bernoulli succession',
      essentiel:
        P('Quand on répète des expériences <b>indépendantes</b>, la probabilité d\'une succession de résultats est le produit des probabilités.') +
        fbox('« Au moins un »', 'P(au moins un succès) = 1 − P(aucun succès)'),
      methode: ['Vérifie que les expériences sont indépendantes (tirage avec remise…).', 'Multiplie les probabilités de chaque étape.', 'Pour « au moins un », passe par le contraire.'],
      exemple: { enonce: 'On lance deux fois une pièce truquée : P(pile) = 0,6.', steps: line('P(deux piles) = 0,6 × 0,6 = 0,36') + line('P(au moins un pile) = 1 − 0,4 × 0,4 = 0,84') },
      erreurs: [{ faux: 'P(au moins un) = 0,6 + 0,6', juste: '1 − 0,4² = 0,84', pourquoi: 'Une probabilité ne dépasse jamais 1 : passe par le contraire.' }],
      exo: { q: 'P(succès) = 0,2. On répète 2 fois. Probabilité d\'au moins un succès ?', r: line('1 − 0,8² = 1 − 0,64 = 0,36') },
      videos: [V('e7jH8a1cDtg', 'Probabilité sur une répétition d\'expériences', 'Répéter une expérience et calculer.'), V('95QfNLlIzR0', 'Succession d\'épreuves de Bernoulli', 'Le cas de deux issues : succès ou échec.')],
      search: 'yvan monka répétition expériences indépendantes',
    },
    {
      id: 'pieges', title: 'Pièges à éviter', short: 'Les erreurs qui coûtent des points', train: { level: 3 },
      keywords: 'pieges erreurs confusion sachant intersection independant incompatible',
      essentiel: `<ul><li>${m(Pc('A', 'B'))}, ${m(Pc('B', 'A'))} et ${m('P(A ∩ B)')} sont trois nombres différents.</li><li>On <b>multiplie</b> le long d'un chemin, on <b>additionne</b> des chemins.</li><li>Indépendants ≠ incompatibles.</li><li>Garde les valeurs exactes : ${m(fr(9, 19))} plutôt que 0,47.</li></ul>`,
      methode: ['Écris chaque donnée de l\'énoncé sous forme P(…) ou P_…(…).', 'Vérifie que chaque nœud de l\'arbre somme à 1.', 'Relis la question : « sachant » → quelle condition ?'],
      exemple: { enonce: '« 30 % des fumeurs sont malades » : quelle probabilité ?', steps: P(`C'est ${m('P<sub>fumeur</sub>(malade) = 0,3')}, pas ${m('P(fumeur ∩ malade)')}.`) },
      erreurs: [{ faux: 'P(A ∩ B) = P_A(B)', juste: `P(A ∩ B) = P(A) × ${Pc('A', 'B')}`, pourquoi: 'Ne pas oublier de multiplier par P(A).' },
        { faux: `${fr('0,18', '0,38')} ≈ 0,47`, juste: `${fr(9, 19)}`, pourquoi: 'On donne la valeur exacte, puis éventuellement un arrondi.' }],
      exo: { q: 'Trouve l\'erreur : « P(A) = 0,5 et P(B) = 0,4, donc P(A ∩ B) = 0,2. »', r: P('Ce n\'est vrai que si A et B sont <b>indépendants</b> : rien ne permet de l\'affirmer.') },
      videos: [V('8QoucS-A3SE', 'Prépare ton bac : probabilités conditionnelles (2)', 'Un exercice type bac corrigé.'), V('GufeEqAeav8', 'Prépare ton bac : probabilités conditionnelles (3)', 'Un autre exercice type bac corrigé.')],
      search: 'yvan monka probabilités conditionnelles exercice bac',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  /* ---------- Enregistrement auprès du moteur ---------- */
  App.registerChapter({
    id: 'probas-cond',
    levels: {
      1: { desc: 'Compléter un arbre pondéré' },
      2: { desc: 'Probabilités totales et P<sub>B</sub>(A)' },
      3: { desc: 'Problème complet avec contexte' },
    },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { arbre: 'arbre', condit: 'conditionnelle', totales: 'totales', indep: 'independance', tableau: 'tableau' },
    videoQuery: { arbre: 'arbre pondéré', condit: 'probabilité conditionnelle', totales: 'formule des probabilités totales', indep: 'indépendance événements', tableau: 'tableau croisé probabilité' },
    monkaPage: MONKA_PAGE,
    _test: { treeData, genTree, genContext, genTable, genIndep, decStr },
  });

})();

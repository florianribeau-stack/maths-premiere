/* =====================================================================
   CHAPITRE 9 — GÉOMÉTRIE REPÉRÉE
   Notions : vecteur normal, équation cartésienne, cercle,
   projeté orthogonal, distance d'un point à une droite.
   Une équation de droite est acceptée à un facteur près (2x + 4y − 2 = 0 ⇔ x + 2y − 1 = 0).
   ===================================================================== */
(function () {

  const co = (x, y) => `(${fmt(x)} ; ${fmt(y)})`;
  const nz = (a, b) => { let x; do { x = randInt(a, b); } while (x === 0); return x; };
  const eqTxt = (a, b, c) => `${polyTerms([[a, 'x'], [b, 'y'], [c, '']])} = 0`;
  const circTxt = (a, b, r2) => `${a ? `(x ${a < 0 ? '+' : M} ${Math.abs(a)})²` : 'x²'} + ${b ? `(y ${b < 0 ? '+' : M} ${Math.abs(b)})²` : 'y²'} = ${r2}`;
  const numPart = o => App.ui.numPart({ hint: 'Entier ou fraction (ex. −7/2).', ...o });
  const g2 = (a, b) => gcd(a, b);
  /* forme réduite d'un triplet (a ; b ; c) : pgcd 1 et premier coefficient non nul positif */
  function norm3(a, b, c) { const g = gcd(g2(a, b), c) || 1; let s = a !== 0 ? Math.sign(a) : Math.sign(b); return [a / g * s, b / g * s, c / g * s]; }
  const cross0 = (u, v) => u.every((x, i) => u.every((y, j) => x.mul(v[j]).eq(y.mul(v[i]))));

  /* ---------- Saisies propres au chapitre : à un facteur près ---------- */
  function propPart({ notion, title, ask, labels, expect, answer, hint, row: rowTpl }) {
    const fs = expect.map(() => field('?', 'sm'));
    const row = el('<div class="facto-row"></div>');
    rowTpl.forEach(p => { if (typeof p === 'number') { const g = el('<span class="grp"></span>'); g.append(fs[p].el); if (labels[p]) g.append(el(`<span>${labels[p]}</span>`)); row.append(g); } else row.append(el(`<span class="grp">${p}</span>`)); });
    const exp = expect.map(e => F.of(e));
    const vals = () => fs.map(f => (f.input.value.trim() === '' ? new F(0) : f.get()));
    return {
      notion, title, keys: ['−', '/'],
      el: body(prompt(ask), row, `<p class="hint">${hint}</p>`),
      ready: () => fs.some(f => f.filled()),
      check() {
        const v = vals(); const ok = v.every(Boolean) && v.slice(0, 2).some(x => x.n !== 0) && cross0(v, exp);
        fs.forEach(f => mark(f.input, ok)); return ok;
      },
      answer: () => answer,
      _solve() { fs.forEach((f, k) => { f.input.value = App.ui.fracTxt(exp[k]); }); },
    };
  }
  const linePart = (o, [a, b, c]) => propPart({ ...o, expect: [a, b, c], labels: ['x', 'y', ''], row: [0, '+', 1, '+', 2, '= 0'], answer: eqTxt(...norm3(a, b, c)),
    hint: 'Toute équation proportionnelle est acceptée. Un coefficient absent vaut 0.' });
  const vecPart = (o, [x, y]) => propPart({ ...o, expect: [x, y], labels: ['', ''], row: ['(', 0, ';', 1, ')'], answer: `(${I(x)} ; ${I(y)}) ou tout vecteur colinéaire non nul`, hint: 'Tout vecteur colinéaire non nul est accepté.' });

  /* ---------- Figure : repère, droite, points ---------- */
  function fig({ line: L, pts = [], circle, frame = [] }) {
    const ox = 150, oy = 125;   // fenêtre carrée englobant les points utiles et l'origine
    const all = pts.map(p => p.xy).concat([[0, 0]], frame, circle ? [[circle.c[0] - circle.r, circle.c[1] - circle.r], [circle.c[0] + circle.r, circle.c[1] + circle.r]] : []);
    const cx = all.length ? (Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[0]))) / 2 : 0, cy = all.length ? (Math.min(...all.map(p => p[1])) + Math.max(...all.map(p => p[1]))) / 2 : 0;
    const span = Math.max(8, ...all.map(p => 2 * Math.max(Math.abs(p[0] - cx), Math.abs(p[1] - cy)) + 3));
    const k = 220 / span, X = x => ox + (x - cx) * k, Y = y => oy - (y - cy) * k;
    let out = '';
    if (X(0) > 0 && X(0) < 300) out += `<line class="ax" x1="${X(0)}" y1="0" x2="${X(0)}" y2="250"/>`;
    if (Y(0) > 0 && Y(0) < 250) out += `<line class="ax" x1="0" y1="${Y(0)}" x2="300" y2="${Y(0)}"/>`;
    out += `<text x="${X(0) - 14}" y="${Y(0) + 15}" font-size="13">O</text>`;
    if (L) { const [a, b, c] = L, h = span * 0.62;   // segment limité à la fenêtre
      if (Math.abs(b) >= Math.abs(a)) { const x0 = cx - h, x1 = cx + h; out += `<line class="hl" x1="${X(x0)}" y1="${Y(-(a * x0 + c) / b)}" x2="${X(x1)}" y2="${Y(-(a * x1 + c) / b)}"/>`; }
      else { const y0 = cy - h, y1 = cy + h; out += `<line class="hl" x1="${X(-(b * y0 + c) / a)}" y1="${Y(y0)}" x2="${X(-(b * y1 + c) / a)}" y2="${Y(y1)}"/>`; } }
    if (circle) out += `<circle class="hl" cx="${X(circle.c[0])}" cy="${Y(circle.c[1])}" r="${circle.r * k}"/>`;
    pts.forEach(p => { out += `<circle class="pt" cx="${X(p.xy[0])}" cy="${Y(p.xy[1])}" r="3"/><text x="${X(p.xy[0]) + 6}" y="${Y(p.xy[1]) - 6}">${p.n}</text>`; });
    if (L && L[3]) out += `<text class="len" x="8" y="18">${L[3]}</text>`;
    return `<svg class="gfig" viewBox="0 0 300 250" role="img" aria-label="Figure dans un repère"><clipPath id="gclip"><rect width="300" height="250"/></clipPath><g clip-path="url(#gclip)">${out}</g></svg>`;
  }

  /* =====================================================================
     GÉNÉRATEURS
     ===================================================================== */
  function genLine() { let a, b; do { a = randInt(-5, 5); b = randInt(-5, 5); } while ((!a && !b) || gcd(a, b) !== 1); const c = randInt(-8, 8); return [a, b, c]; }
  function genNormal() {
    const [a, b, c] = genLine();
    let P = null;
    if (Math.random() < 0.5 && b !== 0) { const xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(x => (a * x + c) % b === 0 && Math.abs((a * x + c) / b) <= 9); if (xs.length) { const x = pick(xs); P = [x, -(a * x + c) / b, true]; } }
    if (!P) { const x = randInt(-4, 4), y = randInt(-4, 4); P = [x, y, a * x + b * y + c === 0]; }
    return { a, b, c, P };
  }
  function genDroite() {
    const A = [randInt(-5, 5), randInt(-5, 5)];
    const kind = pick(['normal', 'perp', 'dir']);
    if (kind === 'normal') { const n = [nz(-5, 5), randInt(-5, 5)]; return { kind, A, n, abc: [n[0], n[1], -(n[0] * A[0] + n[1] * A[1])] }; }
    if (kind === 'dir') { const u = [randInt(-5, 5), nz(-5, 5)]; return { kind, A, u, abc: [u[1], -u[0], -(u[1] * A[0] - u[0] * A[1])] }; }
    let B, C; do { B = [randInt(-5, 5), randInt(-5, 5)]; C = [randInt(-5, 5), randInt(-5, 5)]; } while (B[0] === C[0] && B[1] === C[1]);
    const n = [C[0] - B[0], C[1] - B[1]];
    return { kind, A, B, C, n, abc: [n[0], n[1], -(n[0] * A[0] + n[1] * A[1])] };
  }
  function genCercle() {
    const kind = pick(['centre', 'dev', 'dev', 'point', 'diam']);
    const a = randInt(-5, 5), b = randInt(-5, 5);
    if (kind === 'centre') { const r = randInt(1, 7); return { kind, a, b, r2: r * r, r }; }
    if (kind === 'dev') { const r2 = pick([1, 4, 9, 16, 25, 36, 2, 5, 10, 13, 20]); return { kind, a, b, r2, D: -2 * a, E: -2 * b, Fc: a * a + b * b - r2 }; }
    if (kind === 'point') { let P; do { P = [randInt(-5, 5), randInt(-5, 5)]; } while (P[0] === a && P[1] === b); return { kind, a, b, P, r2: (P[0] - a) ** 2 + (P[1] - b) ** 2 }; }
    let dx, dy; do { dx = randInt(-4, 4); dy = randInt(-4, 4); } while (!dx && !dy);
    const A = [a - dx, b - dy], B = [a + dx, b + dy];
    return { kind, a, b, A, B, r2: dx * dx + dy * dy };
  }
  function genProjete() {
    let a, b; do { a = randInt(-3, 3); b = randInt(-3, 3); } while ((!a && !b) || gcd(a, b) !== 1);
    const H = [randInt(-4, 4), randInt(-4, 4)], c = -(a * H[0] + b * H[1]), t = pick([-2, -1, 1, 2]);
    return { a, b, c, H, M: [H[0] + t * a, H[1] + t * b], t };
  }
  const NORM5 = [[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [1, 0], [0, 1]];
  function genDistance() {
    let [a, b] = pick(NORM5); a *= pick([1, -1]); b *= pick([1, -1]);
    const c = randInt(-12, 12), M = [randInt(-5, 5), randInt(-5, 5)], n = Math.sqrt(a * a + b * b);
    return { a, b, c, M, n, num: a * M[0] + b * M[1] + c, d: new F(Math.abs(a * M[0] + b * M[1] + c), n) };
  }

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    normal:   { label: 'Vecteur normal', art: 'le vecteur normal', tip: `La droite ${m('ax + by + c = 0')} a pour vecteur normal ${m(`${vec('n')}(a ; b)`)} et pour vecteur directeur ${m(`${vec('u')}(−b ; a)`)}.` },
    droite:   { label: 'Équation de droite', art: 'les équations de droites', tip: `Avec un vecteur normal ${m(`${vec('n')}(a ; b)`)} : ${m('ax + by + c = 0')}, puis trouve ${m('c')} en remplaçant par les coordonnées d'un point.` },
    cercle:   { label: 'Équation de cercle', art: 'les équations de cercles', tip: `${m('(x − a)² + (y − b)² = r²')} pour le centre ${m('Ω(a ; b)')}. Pour une forme développée, complète les carrés : ${m('x² − 4x = (x − 2)² − 4')}.` },
    projete:  { label: 'Projeté orthogonal', art: 'le projeté orthogonal', tip: `H est sur la droite et ${m(vec('MH'))} est colinéaire au vecteur normal : écris ${m(`H = M + t${vec('n')}`)} et trouve ${m('t')}.` },
    distance: { label: 'Distance point-droite', art: 'la distance à une droite', tip: `La distance de M à la droite est ${m('MH')}, avec H le projeté orthogonal. Formule : ${m(`${fr('|ax<sub>M</sub> + by<sub>M</sub> + c|', '√(a² + b²)')}`)}.` },
  };

  /* =====================================================================
     EXERCICES
     ===================================================================== */
  const dTxt = g => m(`d : ${eqTxt(g.a, g.b, g.c)}`);
  function normalParts(g) {
    return [
      vecPart({ notion: 'normal', title: 'Vecteur normal', ask: `Donne un vecteur normal ${m(vec('n'))} à la droite ${dTxt(g)}.` }, [g.a, g.b]),
      vecPart({ notion: 'normal', title: 'Vecteur directeur', ask: `Donne un vecteur directeur ${m(vec('u'))} de ${m('d')}.` }, [-g.b, g.a]),
      App.ui.choicePart({ notion: 'droite', title: 'Appartenance', ask: `Le point ${m(`A${co(g.P[0], g.P[1])}`)} appartient-il à ${m('d')} ?`, opts: [{ v: 'oui', label: 'Oui' }, { v: 'non', label: 'Non' }], correct: g.P[2] ? 'oui' : 'non', answer: g.P[2] ? 'Oui' : 'Non' }),
    ];
  }
  const corrNormal = g => step('Vecteurs', line(`${vec('n')}(${I(g.a)} ; ${I(g.b)}) est normal ; ${vec('u')}(${I(-g.b)} ; ${I(g.a)}) est directeur`) + P(`Vérification : ${m(`${vec('n')} · ${vec('u')} = ${I(g.a)} × ${par(-g.b)} + ${par(g.b)} × ${par(g.a)} = 0`)}.`)) +
    step('Appartenance', line(`${I(g.a)} × ${par(g.P[0])} + ${par(g.b)} × ${par(g.P[1])} + ${par(g.c)} = ${I(g.a * g.P[0] + g.b * g.P[1] + g.c)}`) +
      P(g.P[2] ? 'L\'égalité est vérifiée : A appartient à d.' : 'Le résultat n\'est pas nul : A n\'appartient pas à d.'));
  function droitePart(g) {
    const ask = g.kind === 'normal' ? `Équation cartésienne de la droite passant par ${m(`A${co(...g.A)}`)} de vecteur normal ${m(`${vec('n')}${co(...g.n)}`)}.`
      : g.kind === 'dir' ? `Équation cartésienne de la droite passant par ${m(`A${co(...g.A)}`)} de vecteur directeur ${m(`${vec('u')}${co(...g.u)}`)}.`
        : `${m(`A${co(...g.A)}`)}, ${m(`B${co(...g.B)}`)}, ${m(`C${co(...g.C)}`)}. Équation de la droite passant par A et perpendiculaire à ${m('(BC)')}.`;
    return linePart({ notion: 'droite', title: 'Équation cartésienne', ask }, g.abc);
  }
  function corrDroite(g) {
    const [a, b, c] = g.abc;
    const n = g.kind === 'dir' ? P(`Un vecteur directeur ${m(`(${I(g.u[0])} ; ${I(g.u[1])})`)} donne le vecteur normal ${m(`${vec('n')}(${I(g.u[1])} ; ${I(-g.u[0])})`)}.`)
      : g.kind === 'perp' ? P(`La droite est perpendiculaire à (BC) : ${m(`${vec('BC')}(${I(g.n[0])} ; ${I(g.n[1])})`)} est un vecteur normal.`) : '';
    return step('Équation cartésienne', n + line(`${polyTerms([[a, 'x'], [b, 'y']])} + c = 0`) + line(`A ∈ d : ${I(a)} × ${par(g.A[0])} + ${par(b)} × ${par(g.A[1])} + c = 0 ⇔ c = ${I(c)}`) + line(`d : ${eqTxt(a, b, c)}`));
  }
  function cerclePart(g) {
    if (g.kind === 'dev') return numPart({ notion: 'cercle', title: 'Centre et rayon', ask: `${m(`${polyTerms([[1, 'x²'], [1, 'y²'], [g.D, 'x'], [g.E, 'y'], [g.Fc, '']])} = 0`)} est l'équation d'un cercle. Donne son centre ${m('Ω')} et le carré de son rayon.`,
      fields: [{ label: 'x<sub>Ω</sub> =', expect: new F(g.a) }, { label: 'y<sub>Ω</sub> =', expect: new F(g.b) }, { label: 'r² =', expect: new F(g.r2) }], hint: null });
    const ask = g.kind === 'centre' ? `Équation du cercle de centre ${m(`Ω${co(g.a, g.b)}`)} et de rayon ${m(g.r)}.`
      : g.kind === 'point' ? `Équation du cercle de centre ${m(`Ω${co(g.a, g.b)}`)} passant par ${m(`A${co(...g.P)}`)}.`
        : `Équation du cercle de diamètre ${m('[AB]')}, avec ${m(`A${co(...g.A)}`)} et ${m(`B${co(...g.B)}`)}.`;
    return App.ui.formulaPart({ notion: 'cercle', title: 'Équation de cercle', ask, pieces: [`(x ${M}`, { expect: new F(g.a) }, `)² + (y ${M}`, { expect: new F(g.b) }, ')² =', { expect: new F(g.r2) }], answer: circTxt(g.a, g.b, g.r2), hint: 'Si une coordonnée est négative, écris-la avec son signe : (x − (−2))² = (x + 2)².' });
  }
  function corrCercle(g) {
    if (g.kind === 'dev') return step('Compléter les carrés', line(`${polyTerms([[1, 'x²'], [g.D, 'x']])} = ${g.a ? `(x ${g.a < 0 ? '+' : M} ${Math.abs(g.a)})² ${M} ${g.a * g.a}` : 'x²'}`) + line(`${polyTerms([[1, 'y²'], [g.E, 'y']])} = ${g.b ? `(y ${g.b < 0 ? '+' : M} ${Math.abs(g.b)})² ${M} ${g.b * g.b}` : 'y²'}`) +
      line(`L'équation devient ${circTxt(g.a, g.b, g.r2)}`) + P(`Centre ${m(`Ω${co(g.a, g.b)}`)}, ${m(`r² = ${g.r2}`)}${Number.isInteger(Math.sqrt(g.r2)) ? `, donc ${m(`r = ${Math.sqrt(g.r2)}`)}` : `, donc ${m(`r = √${g.r2}`)}`}.`));
    const pre = g.kind === 'point' ? line(`r² = ΩA² = ${par(g.P[0] - g.a)}² + ${par(g.P[1] - g.b)}² = ${g.r2}`)
      : g.kind === 'diam' ? line(`Centre : milieu de [AB], Ω${co(g.a, g.b)} ; r² = ΩA² = ${par(g.A[0] - g.a)}² + ${par(g.A[1] - g.b)}² = ${g.r2}`) : line(`r² = ${g.r}² = ${g.r2}`);
    return step('Équation de cercle', `<p class="formula">${m('(x − a)² + (y − b)² = r²')}</p>` + pre + line(circTxt(g.a, g.b, g.r2)));
  }
  const projPart = g => numPart({ notion: 'projete', title: 'Projeté orthogonal', ask: `Coordonnées du projeté orthogonal ${m('H')} de ${m(`M${co(...g.M)}`)} sur ${dTxt(g)}.`, fields: [{ label: 'x<sub>H</sub> =', expect: new F(g.H[0]) }, { label: 'y<sub>H</sub> =', expect: new F(g.H[1]) }], hint: null });
  const corrProj = g => step('Projeté orthogonal', P(`${m(vec('MH'))} est colinéaire à ${m(`${vec('n')}${co(g.a, g.b)}`)} : ${m(`H(${polyTerms([[g.M[0], ''], [g.a, 't']])} ; ${polyTerms([[g.M[1], ''], [g.b, 't']])})`)}.`) +
    line(`H ∈ d : ${I(g.a)}(${polyTerms([[g.M[0], ''], [g.a, 't']])}) + ${par(g.b)}(${polyTerms([[g.M[1], ''], [g.b, 't']])}) + ${par(g.c)} = 0`) +
    line(`${polyTerms([[g.a * g.a + g.b * g.b, 't']])} + ${par(g.a * g.M[0] + g.b * g.M[1] + g.c)} = 0 ⇔ t = ${I(-g.t)}`) + line(`H${co(g.H[0], g.H[1])}`));
  const distPart = g => numPart({ notion: 'distance', title: 'Distance', ask: `Distance du point ${m(`M${co(...g.M)}`)} à la droite ${dTxt(g)}.`, fields: [{ label: 'd =', expect: g.d }] });
  const corrDist = g => step('Distance', `<p class="formula">${m(`d = ${fr('|ax<sub>M</sub> + by<sub>M</sub> + c|', '√(a² + b²)')}`)}</p>` +
    line(`d = ${fr(`|${I(g.a)} × ${par(g.M[0])} + ${par(g.b)} × ${par(g.M[1])} + ${par(g.c)}|`, `√(${g.a * g.a + g.b * g.b})`)} = ${g.n === 1 ? fmt(g.d) : fr(Math.abs(g.num), g.n) + (g.d.d !== g.n ? ` = ${fmt(g.d)}` : '')}`));

  function buildExercise(cfg) {
    const n = cfg.notion;
    let x;
    if (!n && cfg.level === 1) { const g = genNormal(), d = genDroite();
      x = { tag: 'Droites', statement: `<span class="eq">d : ${eqTxt(g.a, g.b, g.c)}</span>`, parts: [...normalParts(g), droitePart(d)], correction: corrNormal(g) + corrDroite(d) }; }
    else if (!n && cfg.level === 2) { const c1 = genCercle(); let c2; do { c2 = genCercle(); } while (c2.kind === c1.kind);
      x = { tag: 'Cercles', statement: `<div class="ctx"><p>Deux cercles à identifier.</p></div>`, parts: [cerclePart(c1), cerclePart(c2)], correction: corrCercle(c1) + corrCercle(c2) }; }
    else if (!n) { const g = genProjete(), MH2 = g.t * g.t * (g.a * g.a + g.b * g.b);
      x = { tag: 'Projeté et distance', statement: `<div class="ctx"><p>On considère la droite ${dTxt(g)} et le point ${m(`M${co(...g.M)}`)}.</p></div>` + fig({ line: [g.a, g.b, g.c], pts: [{ n: 'M', xy: g.M }], frame: [g.H] }),
        parts: [projPart(g), numPart({ notion: 'distance', title: 'Distance', ask: `Calcule ${m('MH²')}, le carré de la distance de M à d.`, fields: [{ label: 'MH² =', expect: new F(MH2) }], hint: null }),
          App.ui.formulaPart({ notion: 'cercle', title: 'Cercle tangent', ask: `Équation du cercle de centre M tangent à ${m('d')}.`, pieces: [`(x ${M}`, { expect: new F(g.M[0]) }, `)² + (y ${M}`, { expect: new F(g.M[1]) }, ')² =', { expect: new F(MH2) }], answer: circTxt(g.M[0], g.M[1], MH2) })],
        correction: corrProj(g) + step('Distance', line(`MH² = ${par(g.H[0] - g.M[0])}² + ${par(g.H[1] - g.M[1])}² = ${MH2}`) + P(`La distance de M à d est ${m(`MH = ${Number.isInteger(Math.sqrt(MH2)) ? Math.sqrt(MH2) : `√${MH2}`}`)}.`)) +
          step('Cercle tangent', P('Le cercle est tangent à d en H : son rayon est MH.') + line(circTxt(g.M[0], g.M[1], MH2))) }; }
    else if (n === 'normal') { const g = genNormal(); x = { tag: 'Vecteur normal', statement: `<span class="eq">d : ${eqTxt(g.a, g.b, g.c)}</span>`, parts: normalParts(g), correction: corrNormal(g) }; }
    else if (n === 'droite') { const d = genDroite(); x = { tag: 'Équation de droite', statement: `<span class="eq">ax + by + c = 0</span>`, parts: [droitePart(d)], correction: corrDroite(d) }; }
    else if (n === 'cercle') { const c = genCercle(); x = { tag: 'Cercle', statement: `<span class="eq">(x − a)² + (y − b)² = r²</span>`, parts: [cerclePart(c)], correction: corrCercle(c) }; }
    else if (n === 'projete') { const g = genProjete(); x = { tag: 'Projeté orthogonal', statement: fig({ line: [g.a, g.b, g.c], pts: [{ n: 'M', xy: g.M }], frame: [g.H] }), parts: [projPart(g)], correction: corrProj(g) }; }
    else { const g = genDistance(); x = { tag: 'Distance point-droite', statement: `<span class="eq">d : ${eqTxt(g.a, g.b, g.c)}</span>`, parts: [distPart(g)], correction: corrDist(g) }; }
    x.results = x.parts.map(() => null);
    return x;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés)
     ===================================================================== */
  const BAC = [
    {
      id: 'droites', title: 'Droites et vecteurs normaux', duration: 30, tags: ['Vecteur normal', 'Équations', 'Distance'],
      intro: P(`Dans un repère orthonormé, on considère la droite ${m(`d : 2x ${M} 3y + 6 = 0`)} et les points ${m('A(3 ; 4)')} et ${m('B(5 ; 1)')}.`),
      questions: [
        { num: '1', pts: 4, topic: 'Vecteurs', notion: 'normal', q: `Donne un vecteur normal et un vecteur directeur de ${m('d')}.`, corr: line(`${vec('n')}(2 ; ${M}3) ; ${vec('u')}(3 ; 2)`), method: ['ax + by + c = 0 : n(a ; b), u(−b ; a).'] },
        { num: '2', pts: 3, topic: 'Appartenance', notion: 'droite', q: `Montre que ${m('A')} appartient à ${m('d')}.`, corr: line(`2 × 3 ${M} 3 × 4 + 6 = 0`), method: ['Remplace x et y.'] },
        { num: '3', pts: 5, topic: 'Perpendiculaire', notion: 'droite', q: `Détermine une équation de la droite ${m('d′')} passant par ${m('B')} et perpendiculaire à ${m('d')}.`, corr: P(`${m(`${vec('u')}(3 ; 2)`)} est normal à ${m('d′')} : ${m('3x + 2y + c = 0')}.`) + line(`15 + 2 + c = 0 ⇔ c = ${M}17 ; d′ : 3x + 2y ${M} 17 = 0`), method: ['Un vecteur directeur de d est normal à d′.'] },
        { num: '4', pts: 4, topic: 'Intersection', notion: 'projete', q: `Vérifie que ${m('A')} appartient à ${m('d′')}. Que représente ${m('A')} pour ${m('B')} ?`, corr: line(`3 × 3 + 2 × 4 ${M} 17 = 0`) + P(`A est sur d et sur d′ ⊥ d passant par B : c'est le projeté orthogonal de B sur d.`), method: ['Remplace dans l\'équation de d′.'] },
        { num: '5', pts: 4, topic: 'Distance', notion: 'distance', q: `Déduis-en la distance de ${m('B')} à ${m('d')}.`, corr: line(`BA = √((3 ${M} 5)² + (4 ${M} 1)²) = √13`), method: ['La distance est BA, avec A projeté de B.'] },
      ],
    },
    {
      id: 'cercle', title: 'Étude d\'un cercle', duration: 60, tags: ['Cercle', 'Tangente', 'Intersection'],
      intro: P(`On considère l'ensemble ${m('𝒞')} des points ${m('M(x ; y)')} tels que ${m(`x² + y² ${M} 4x + 6y ${M} 12 = 0`)}.`),
      questions: [
        { num: '1', pts: 5, topic: 'Cercle', notion: 'cercle', q: `Montre que ${m('𝒞')} est un cercle dont tu préciseras le centre ${m('Ω')} et le rayon.`, corr: line(`(x ${M} 2)² ${M} 4 + (y + 3)² ${M} 9 ${M} 12 = 0`) + line(`(x ${M} 2)² + (y + 3)² = 25`) + P(`Centre ${m(`Ω(2 ; ${M}3)`)}, rayon 5.`), method: ['Complète les carrés.'] },
        { num: '2', pts: 3, topic: 'Appartenance', notion: 'cercle', q: `Le point ${m('A(5 ; 1)')} est-il sur ${m('𝒞')} ? L'origine ${m('O')} est-elle à l'intérieur ?`, corr: line(`(5 ${M} 2)² + (1 + 3)² = 9 + 16 = 25 : oui`) + line(`ΩO² = 4 + 9 = 13 &lt; 25 : O est à l'intérieur`), method: ['Compare ΩM² à r².'] },
        { num: '3', pts: 6, topic: 'Tangente', notion: 'droite', q: `Détermine une équation de la tangente à ${m('𝒞')} en ${m('A')}.`, corr: P(`La tangente est perpendiculaire au rayon : ${m(`${vec('ΩA')}(3 ; 4)`)} est un vecteur normal.`) + line(`3x + 4y + c = 0 ; 15 + 4 + c = 0 ⇔ c = ${M}19`) + line(`3x + 4y ${M} 19 = 0`), method: ['La tangente en A est orthogonale à (ΩA).'] },
        { num: '4', pts: 6, topic: 'Intersection', notion: 'cercle', q: `Détermine les points d'intersection de ${m('𝒞')} avec l'axe des abscisses.`, corr: line(`y = 0 : x² ${M} 4x ${M} 12 = 0 ⇔ (x ${M} 6)(x + 2) = 0`) + P(`Points ${m('(6 ; 0)')} et ${m(`(${M}2 ; 0)`)}.`), method: ['Pose y = 0.', 'Résous l\'équation du second degré.'] },
      ],
    },
    {
      id: 'projete', title: 'Projeté orthogonal et distance', duration: 60, tags: ['Projeté', 'Distance', 'Cercle tangent'],
      intro: P(`On considère ${m(`d : x + 2y ${M} 4 = 0`)} et le point ${m('M(4 ; 5)')}.`) + fig({ line: [1, 2, -4], pts: [{ n: 'M', xy: [4, 5] }, { n: 'H', xy: [2, 1] }] }),
      questions: [
        { num: '1', pts: 4, topic: 'Vecteur normal', notion: 'normal', q: `Donne un vecteur normal ${m(vec('n'))} à ${m('d')} et vérifie que ${m('H(2 ; 1)')} appartient à ${m('d')}.`, corr: line(`${vec('n')}(1 ; 2) ; 2 + 2 × 1 ${M} 4 = 0`), method: ['Coefficients de x et y.'] },
        { num: '2', pts: 5, topic: 'Projeté', notion: 'projete', q: `Montre que ${m('H')} est le projeté orthogonal de ${m('M')} sur ${m('d')}.`, corr: line(`${vec('MH')}(${M}2 ; ${M}4) = ${M}2${vec('n')}`) + P(`${m(vec('MH'))} est colinéaire au vecteur normal et H ∈ d.`), method: ['MH doit être colinéaire à n.'] },
        { num: '3', pts: 5, topic: 'Distance', notion: 'distance', q: `Calcule la distance de ${m('M')} à ${m('d')} de deux façons.`, corr: line(`MH = √(4 + 16) = √20 = 2√5`) + line(`${fr(`|4 + 10 ${M} 4|`, '√5')} = ${fr(10, '√5')} = 2√5`), method: ['Avec MH.', 'Avec la formule |ax + by + c| / √(a² + b²).'] },
        { num: '4', pts: 6, topic: 'Cercle tangent', notion: 'cercle', q: `Donne une équation du cercle de centre ${m('M')} tangent à ${m('d')}.`, corr: line(`(x ${M} 4)² + (y ${M} 5)² = 20`), method: ['Le rayon est la distance MH.'] },
      ],
    },
    {
      id: 'ensemble', title: 'Ensemble de points', duration: 60, tags: ['Produit scalaire', 'Cercle', 'Médiatrice'],
      intro: P(`On considère ${m(`A(${M}1 ; 2)`)} et ${m('B(3 ; 4)')}.`),
      questions: [
        { num: '1', pts: 5, topic: 'Produit scalaire', notion: 'cercle', q: `Montre que ${m(`${vec('MA')} · ${vec('MB')} = 0`)} équivaut à ${m(`x² + y² ${M} 2x ${M} 6y + 5 = 0`)}.`, corr: line(`(${M}1 ${M} x)(3 ${M} x) + (2 ${M} y)(4 ${M} y) = 0`) + line(`x² ${M} 2x ${M} 3 + y² ${M} 6y + 8 = 0`), method: ['Coordonnées de MA et MB.', 'Développe.'] },
        { num: '2', pts: 5, topic: 'Cercle', notion: 'cercle', q: `Reconnais cet ensemble : centre et rayon.`, corr: line(`(x ${M} 1)² + (y ${M} 3)² = 5`) + P(`Cercle de centre ${m('I(1 ; 3)')} (milieu de [AB]) et de rayon ${m('√5')} : le cercle de diamètre [AB].`), method: ['Complète les carrés.'] },
        { num: '3', pts: 5, topic: 'Médiatrice', notion: 'droite', q: `Détermine une équation de la médiatrice ${m('Δ')} de ${m('[AB]')}.`, corr: line(`${vec('AB')}(4 ; 2) normal, I(1 ; 3) ∈ Δ : 4x + 2y ${M} 10 = 0`) + line(`Δ : 2x + y ${M} 5 = 0`), method: ['Elle passe par I et a AB pour vecteur normal.'] },
        { num: '4', pts: 5, topic: 'Intersection', notion: 'cercle', q: `Détermine les points d'intersection de ${m('Δ')} et du cercle.`, corr: line(`y = 5 ${M} 2x : (x ${M} 1)² + (2 ${M} 2x)² = 5 ⇔ 5(x ${M} 1)² = 5`) + P(`${m('x = 0')} ou ${m('x = 2')} : points ${m('(0 ; 5)')} et ${m('(2 ; 1)')}.`), method: ['Remplace y dans l\'équation du cercle.'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos relevées sur maths-et-tiques.fr, section #8, vérifiées)
     ===================================================================== */
  const COURS = [
    {
      id: 'normal', title: 'Vecteur normal et équation cartésienne', short: 'ax + by + c = 0', train: { notion: 'normal' },
      keywords: 'vecteur normal equation cartesienne droite directeur',
      essentiel: P(`Un vecteur <b>normal</b> à une droite est un vecteur non nul orthogonal à ses vecteurs directeurs.`) +
        fbox('Propriété', `d : ax + by + c = 0 ⇔ ${vec('n')}(a ; b) normal`, `Et ${m(`${vec('u')}(−b ; a)`)} est un vecteur directeur.`),
      methode: ['Lis a et b : n(a ; b).', 'Écris ax + by + c = 0.', 'Trouve c avec un point de la droite.'],
      exemple: { enonce: `Droite passant par ${m('A(2 ; 1)')} de vecteur normal ${m(`${vec('n')}(3 ; ${M}1)`)}.`, steps: line(`3x ${M} y + c = 0 ; 6 ${M} 1 + c = 0 ⇔ c = ${M}5 ; 3x ${M} y ${M} 5 = 0`) },
      erreurs: [{ faux: `${vec('n')}(a ; b) est directeur`, juste: `${vec('n')}(a ; b) est normal`, pourquoi: 'Le directeur est (−b ; a).' }],
      exo: { q: `Vecteur normal à ${m(`5x ${M} 2y + 1 = 0`)} ?`, r: line(`${vec('n')}(5 ; ${M}2)`) },
      videos: [V('EehP4SFpo5c', 'Le cours sur la géométrie repérée', 'Le cours complet en vidéo.'), V('oR5QoWCiDIo', 'Équation cartésienne avec un vecteur normal', 'La méthode.'), V('wsxprg9WAlU', 'Exercice : équation avec un vecteur normal', 'Un exercice corrigé.')],
      search: 'yvan monka vecteur normal équation droite',
    },
    {
      id: 'droites', title: 'Équations de droites', short: 'Directeur, perpendiculaire, réduite', train: { notion: 'droite' },
      keywords: 'equation droite cartesienne reduite directeur perpendiculaire parallele',
      essentiel: fbox('Avec un vecteur directeur', `${vec('u')}(α ; β) : βx − αy + c = 0`) + fbox('Perpendiculaire', 'Un vecteur directeur de d est normal à toute perpendiculaire à d.') +
        P(`Une équation cartésienne n'est pas unique : on peut multiplier tous les coefficients par un même nombre non nul. Si ${m('b ≠ 0')}, on obtient l'équation réduite ${m('y = mx + p')}.`),
      methode: ['Trouve un vecteur normal (ou directeur).', 'Écris l\'équation avec c inconnu.', 'Utilise un point pour trouver c.'],
      exemple: { enonce: `Perpendiculaire à ${m(`x + 2y = 0`)} passant par ${m('O')}.`, steps: line(`${vec('u')}(${M}2 ; 1) est normal : ${M}2x + y = 0`) },
      erreurs: [{ faux: 'une droite a une seule équation cartésienne', juste: 'une infinité, proportionnelles', pourquoi: '2x + 4y − 2 = 0 et x + 2y − 1 = 0 décrivent la même droite.' }],
      exo: { q: `Droite par ${m('A(1 ; 3)')} de vecteur directeur ${m(`${vec('u')}(2 ; 5)`)} ?`, r: line(`5x ${M} 2y + 1 = 0`) },
      videos: [V('NosYmlLLFB4', 'Déterminer une équation cartésienne (1)', 'Rappel de Seconde.'), V('i5WD8IZdEqk', 'Déterminer une équation cartésienne (2)', 'Rappel de Seconde.'), V('RhSkkab6U_g', 'Exercice : équation cartésienne d\'une droite', 'Un exercice corrigé.'), V('LOW6XvpaRQg', 'Passer de l\'équation cartésienne à l\'équation réduite', 'Et réciproquement.')],
      search: 'yvan monka équation cartésienne droite',
    },
    {
      id: 'cercle', title: 'Équation de cercle', short: '(x − a)² + (y − b)² = r²', train: { notion: 'cercle' },
      keywords: 'cercle equation centre rayon completer carre diametre',
      essentiel: fbox('Cercle de centre Ω(a ; b) et de rayon r', '(x − a)² + (y − b)² = r²') +
        P(`Pour une équation développée ${m('x² + y² + Dx + Ey + F = 0')}, on complète les carrés : ${m('x² − 6x = (x − 3)² − 9')}.`) +
        fbox('Cercle de diamètre [AB]', `M ∈ 𝒞 ⇔ ${vec('MA')} · ${vec('MB')} = 0`),
      methode: ['Trouve le centre et r².', 'Écris (x − a)² + (y − b)² = r².', 'Attention aux signes : (x + 2)² pour a = −2.'],
      exemple: { enonce: `${m(`x² + y² + 2x ${M} 8y + 13 = 0`)} ?`, steps: line(`(x + 1)² ${M} 1 + (y ${M} 4)² ${M} 16 + 13 = 0 ⇔ (x + 1)² + (y ${M} 4)² = 4`) + P(`Centre ${m(`(${M}1 ; 4)`)}, rayon 2.`) },
      erreurs: [{ faux: '(x − a)² + (y − b)² = r', juste: '… = r²', pourquoi: 'C\'est le carré de la distance ΩM.' }],
      exo: { q: `Cercle de centre ${m(`(2 ; ${M}1)`)} passant par ${m('O')} ?`, r: line(`(x ${M} 2)² + (y + 1)² = 5`) },
      videos: [V('Nr4Fcr-GhXM', 'Déterminer une équation de cercle (1)', 'Premier exemple.'), V('nNidpOAhLE8', 'Déterminer une équation de cercle (2)', 'Deuxième exemple.'), V('EChKrVI2NgA', 'Exercice : équation de cercle', 'Un exercice corrigé.')],
      search: 'yvan monka équation de cercle',
    },
    {
      id: 'projete', title: 'Projeté orthogonal', short: 'Sur une droite', train: { notion: 'projete' },
      keywords: 'projete orthogonal point droite coordonnees',
      essentiel: P(`Le projeté orthogonal H de M sur d est le point de d tel que ${m('(MH) ⊥ d')}.`) + fbox('Méthode', `H = M + t${vec('n')} et H ∈ d`, 'Une seule inconnue : t.'),
      methode: ['Écris les coordonnées de H en fonction de t.', 'Remplace dans l\'équation de d.', 'Résous, puis calcule H.'],
      exemple: { enonce: `${m(`d : x ${M} y = 0`)}, ${m('M(4 ; 0)')}.`, steps: line(`H(4 + t ; ${M}t) ; 4 + t + t = 0 ⇔ t = ${M}2 ; H(2 ; 2)`) },
      erreurs: [{ faux: 'H = M + t × (vecteur directeur)', juste: 'H = M + t × (vecteur normal)', pourquoi: 'On se déplace perpendiculairement à la droite.' }],
      exo: { q: `${m(`d : y = 1`)}, ${m('M(3 ; 5)')} : projeté ?`, r: line('H(3 ; 1)') },
      videos: [V('-HNUbyU72Pc', 'Déterminer les coordonnées d\'un projeté orthogonal', 'La méthode.')],
      search: 'yvan monka projeté orthogonal droite',
    },
    {
      id: 'distance', title: 'Distance d\'un point à une droite', short: 'La plus courte distance', train: { notion: 'distance' },
      keywords: 'distance point droite formule projete',
      essentiel: P(`La distance de M à d est la longueur ${m('MH')}, où H est le projeté orthogonal de M sur d : c'est la plus petite distance entre M et un point de d.`) +
        fbox('Formule', `d(M ; d) = ${fr('|ax<sub>M</sub> + by<sub>M</sub> + c|', '√(a² + b²)')}`),
      methode: ['Remplace les coordonnées de M dans ax + by + c.', 'Prends la valeur absolue.', 'Divise par la norme du vecteur normal.'],
      exemple: { enonce: `${m(`d : 3x + 4y ${M} 5 = 0`)}, ${m('M(2 ; 3)')}.`, steps: line(`${fr('|6 + 12 − 5|', 5)} = ${fr(13, 5)}`) },
      erreurs: [{ faux: `oublier la valeur absolue`, juste: 'une distance est positive', pourquoi: 'ax + by + c peut être négatif.' }],
      exo: { q: `${m(`d : 4x ${M} 3y = 0`)}, ${m('M(1 ; 3)')} ?`, r: line(`${fr('|4 − 9|', 5)} = 1`) },
      videos: [V('-HNUbyU72Pc', 'Déterminer les coordonnées d\'un projeté orthogonal', 'La distance se déduit du projeté.')],
      search: 'yvan monka distance point droite',
    },
    {
      id: 'bilan', title: 'Bilan et QCM', short: 'Tout le chapitre', train: { level: 3 },
      keywords: 'bilan qcm geometrie reperee revision',
      essentiel: `<ul><li>${m('ax + by + c = 0')} : ${m(`${vec('n')}(a ; b)`)} normal.</li><li>Cercle : ${m('(x − a)² + (y − b)² = r²')}.</li><li>Projeté : ${m(`H = M + t${vec('n')}`)}.</li><li>Distance : ${m('MH')}.</li></ul>`,
      methode: ['Fais une figure.', 'Traduis chaque condition géométrique (perpendiculaire, sur la droite…) par un calcul.'],
      exemple: { enonce: `Tangente au cercle de centre ${m('Ω')} en ${m('A')} ?`, steps: P(`${m(vec('ΩA'))} est un vecteur normal de la tangente.`) },
      erreurs: [{ faux: 'la tangente passe par Ω', juste: 'elle passe par A', pourquoi: 'Elle est perpendiculaire au rayon [ΩA] en A.' }],
      exo: { q: `Tangente en ${m('A(1 ; 1)')} au cercle de centre ${m('O')} ?`, r: line('x + y − 2 = 0') },
      videos: [V('Hd6ym9uokPA', 'QCM : vecteurs et droites', 'Pour te tester.'), V('55Ouyd2xHKA', 'QCM : géométrie repérée', 'Pour te tester encore.')],
      search: 'yvan monka qcm géométrie repérée',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  App.registerChapter({
    id: 'geometrie-reperee',
    levels: { 1: { desc: 'Vecteur normal et équations de droites' }, 2: { desc: 'Équations de cercles' }, 3: { desc: 'Projeté, distance et cercle tangent' } },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { normal: 'normal', droite: 'droites', cercle: 'cercle', projete: 'projete', distance: 'distance' },
    videoQuery: { normal: 'vecteur normal droite', droite: 'équation cartésienne droite', cercle: 'équation de cercle', projete: 'projeté orthogonal droite', distance: 'distance point droite' },
    monkaPage: 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#8',
    _test: { genNormal, genDroite, genCercle, genProjete, genDistance, norm3 },
  });

})();

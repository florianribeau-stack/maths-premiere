/* =====================================================================
   CHAPITRE 8 — PRODUIT SCALAIRE
   Notions : définition (normes et angle), coordonnées, projection,
   propriétés, orthogonalité, Al-Kashi, angles.
   Angles choisis pour que les cosinus soient rationnels : pas de calculatrice.
   ===================================================================== */
(function () {

  const { piTxt } = App.ui;
  const dot = (u, v) => `${vec(u)} · ${vec(v)}`;
  const nrm = u => `‖${vec(u)}‖`;
  const co = (x, y) => `(${I(x)} ; ${I(y)})`;
  const nz = (a, b) => { let x; do { x = randInt(a, b); } while (x === 0); return x; };
  const numPart = o => App.ui.numPart({ hint: 'Entier ou fraction (ex. −15/2).', ...o });
  const sq = n => n * n;

  /* angles à cosinus rationnel */
  const ANG = [{ deg: 60, rad: new F(1, 3), c: new F(1, 2) }, { deg: 120, rad: new F(2, 3), c: new F(-1, 2) }, { deg: 90, rad: new F(1, 2), c: new F(0) }, { deg: 180, rad: new F(1), c: new F(-1) }];

  /* ---------- Figures ---------- */
  function rectFig(L, W, names, hl) {
    const s = Math.min(220 / L, 120 / W), w = L * s, h = W * s, ox = 40, oy = 22 + h;
    const P = { A: [0, 0], B: [L, 0], C: [L, W], D: [0, W], I: [L / 2, W], J: [L / 2, 0], K: [0, W / 2] };
    const X = p => ox + P[p][0] * s, Y = p => oy - P[p][1] * s;
    const off = { A: [-14, 16], B: [8, 16], C: [8, -6], D: [-14, -6], I: [-4, -8], J: [-4, 18], K: [-18, 5] };
    const seg = hl.map(([p, q]) => `<line class="hl" x1="${X(p)}" y1="${Y(p)}" x2="${X(q)}" y2="${Y(q)}"/>`).join('');
    return `<svg class="gfig" viewBox="0 0 ${w + 80} ${h + 50}" role="img" aria-label="Rectangle ABCD">
      <polygon class="sh" points="${['A', 'B', 'C', 'D'].map(p => `${X(p)},${Y(p)}`).join(' ')}"/>${seg}
      ${names.map(p => `<circle class="pt" cx="${X(p)}" cy="${Y(p)}" r="3"/><text x="${X(p) + off[p][0]}" y="${Y(p) + off[p][1]}">${p}</text>`).join('')}</svg>`;
  }
  function triFig(b, c, cosA, labels) {
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const pts = { A: [0, 0], B: [c, 0], C: [b * cosA, b * sinA] };
    const xs = Object.values(pts).map(p => p[0]), ys = Object.values(pts).map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), maxY = Math.max(...ys);
    const s = Math.min(220 / (maxX - minX), 120 / maxY), ox = 30 - minX * s, oy = 20 + maxY * s;
    const X = p => ox + pts[p][0] * s, Y = p => oy - pts[p][1] * s;
    const mid = (p, q, dx, dy) => [(X(p) + X(q)) / 2 + dx, (Y(p) + Y(q)) / 2 + dy];
    const [abx, aby] = mid('A', 'B', 0, 18), [acx, acy] = mid('A', 'C', -14, 0), [bcx, bcy] = mid('B', 'C', 12, 0);
    return `<svg class="gfig" viewBox="0 0 ${(maxX - minX) * s + 60} ${maxY * s + 50}" role="img" aria-label="Triangle ABC">
      <polygon class="sh" points="${['A', 'B', 'C'].map(p => `${X(p).toFixed(1)},${Y(p).toFixed(1)}`).join(' ')}"/>
      <text x="${X('A') - 16}" y="${Y('A') + 14}">A</text><text x="${X('B') + 6}" y="${Y('B') + 14}">B</text><text x="${X('C') - 4}" y="${Y('C') - 7}">C</text>
      ${labels.ab ? `<text class="len" x="${abx}" y="${aby}" text-anchor="middle">${labels.ab}</text>` : ''}
      ${labels.ac ? `<text class="len" x="${acx}" y="${acy}" text-anchor="end">${labels.ac}</text>` : ''}
      ${labels.bc ? `<text class="len" x="${bcx}" y="${bcy}">${labels.bc}</text>` : ''}
      ${labels.a ? `<text class="len" x="${X('A') + 22}" y="${Y('A') - 6}">${labels.a}</text>` : ''}</svg>`;
  }

  /* =====================================================================
     GÉNÉRATEURS
     ===================================================================== */
  function genDef() {
    const a = randInt(2, 9), b = randInt(2, 9), g = pick(ANG), inDeg = Math.random() < 0.4;
    return { a, b, g, inDeg, ans: g.c.mul(new F(a * b)) };
  }
  function genCoord() {
    if (Math.random() < 0.5) { const u = [nz(-6, 6), randInt(-6, 6)], v = [randInt(-6, 6), nz(-6, 6)];
      return { kind: 'vec', u, v, ans: new F(u[0] * v[0] + u[1] * v[1]) }; }
    const A = [randInt(-4, 4), randInt(-4, 4)]; let B, C;
    do { B = [randInt(-4, 5), randInt(-4, 5)]; C = [randInt(-4, 5), randInt(-4, 5)]; } while ((B[0] === A[0] && B[1] === A[1]) || (C[0] === A[0] && C[1] === A[1]) || (B[0] - A[0]) * (C[1] - A[1]) === (B[1] - A[1]) * (C[0] - A[0]));
    const u = [B[0] - A[0], B[1] - A[1]], v = [C[0] - A[0], C[1] - A[1]];
    return { kind: 'pts', A, B, C, u, v, ans: new F(u[0] * v[0] + u[1] * v[1]) };
  }
  /* projection dans un rectangle ABCD (I milieu de [CD], K milieu de [AD], J milieu de [AB]) */
  const U_LIST = [['AB', 'AB'], ['DC', 'AB'], ['BA', 'BA'], ['CD', 'BA'], ['AD', 'AD'], ['BC', 'AD'], ['DA', 'DA'], ['CB', 'DA']];
  const V_LIST = ['AC', 'CA', 'BD', 'DB', 'AI', 'IA', 'BI', 'IB', 'BK', 'KB', 'CK', 'KC', 'KI', 'IK'];
  function genProj() {
    const L = pick([4, 6, 8, 10]), W = pick([2, 4, 6].filter(w => w !== L || Math.random() < 0.5));
    const P = { A: [0, 0], B: [L, 0], C: [L, W], D: [0, W], I: [L / 2, W], K: [0, W / 2] };
    const [u, u2] = pick(U_LIST), v = pick(V_LIST);
    const horiz = u2 === 'AB' || u2 === 'BA', k = horiz ? 0 : 1;
    const name = c => (horiz ? { 0: 'A', [L / 2]: 'J', [L]: 'B' } : { 0: 'A', [W / 2]: 'K', [W]: 'D' })[c];
    const su = P[u2[1]][k] - P[u2[0]][k], sv = P[v[1]][k] - P[v[0]][k];
    const p0 = name(P[v[0]][k]), p1 = name(P[v[1]][k]);
    return { L, W, u, u2, v, horiz, su, sv, p0, p1, ans: new F(su * sv), names: ['A', 'B', 'C', 'D', ...['I', 'K', 'J'].filter(n => v.includes(n) || p0 === n || p1 === n)] };
  }
  function genOrtho() {
    if (Math.random() < 0.6) { const a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5);
      return { kind: 'lin', a, b, c, sols: [new F(-a * b, c)] }; }   // u(a ; m), v(b ; c)
    let r1, r2; do { r1 = nz(-4, 4); r2 = nz(-4, 4); } while (r1 === r2);
    return { kind: 'quad', s: r1 + r2, p: r1 * r2, sols: [new F(r1), new F(r2)] };   // u(m ; 1), v(m − s ; p)
  }
  function genProps() {
    let a, b, p; do { a = randInt(1, 6); b = randInt(1, 6); p = randInt(-10, 10); } while (Math.abs(p) >= a * b);
    const kind = pick(['bil', 'bil', 'norm', 'polar']);
    if (kind === 'bil') { const [al, be, ga, de] = [nz(-3, 3), nz(-3, 3), nz(-3, 3), nz(-3, 3)];
      return { kind, a, b, p, al, be, ga, de, ans: new F(al * ga * a * a + (al * de + be * ga) * p + be * de * b * b) }; }
    if (kind === 'norm') { const al = pick([1, 1, 2, 3]), be = pick([1, -1, 2, -2]);
      return { kind, a, b, p, al, be, ans: new F(al * al * a * a + 2 * al * be * p + be * be * b * b) }; }
    const n = randInt(Math.abs(a - b) + 1, a + b - 1);   // triangle non aplati
    return { kind, a, b, n, ans: new F(n * n - a * a - b * b, 2) };
  }
  const NICE = [[5, 8, 7, 60], [3, 8, 7, 60], [8, 15, 13, 60], [7, 15, 13, 60], [3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120], [6, 10, 14, 120], [6, 8, 10, 90], [5, 12, 13, 90]];
  function genAlKashi() {
    if (Math.random() < 0.45) { const b = randInt(2, 9), c = randInt(2, 9), g = pick(ANG.slice(0, 3));
      return { kind: 'side', b, c, g, ans: new F(b * b + c * c).add(g.c.mul(new F(2 * b * c)).neg()) }; }
    let b, c, a, deg = null;
    if (Math.random() < 0.6) { [b, c, a, deg] = pick(NICE); if (Math.random() < 0.5) [b, c] = [c, b]; }
    else do { a = randInt(3, 12); b = randInt(3, 12); c = randInt(3, 12); } while (a >= b + c || b >= a + c || c >= a + b);
    const cos = new F(b * b + c * c - a * a, 2 * b * c);
    return { kind: 'cos', a, b, c, cos, deg, ans: cos };
  }
  function genAngle() {
    let a, b; do { a = randInt(-4, 4); b = randInt(-4, 4); } while (!a && !b);
    const deg = pick([0, 45, 90, 135, 180]), t = pick([1, 2, 3]);
    const v = { 0: [t * a, t * b], 45: [t * (a - b), t * (a + b)], 90: [-t * b, t * a], 135: [t * (-a - b), t * (a - b)], 180: [-t * a, -t * b] }[deg];
    return { u: [a, b], v, deg, t, nu: a * a + b * b, nv: v[0] * v[0] + v[1] * v[1], d: a * v[0] + b * v[1] };
  }

  /* =====================================================================
     NOTIONS
     ===================================================================== */
  const NOTIONS = {
    definition:   { label: 'Normes et angle', art: 'la définition avec le cosinus', tip: `${m(`${dot('u', 'v')} = ${nrm('u')} × ${nrm('v')} × cos(${vec('u')}, ${vec('v')})`)}. Retiens cos 60° = ${m(fr(1, 2))}, cos 90° = 0, cos 120° = ${m(`${M}${fr(1, 2)}`)}.` },
    coordonnees:  { label: 'Coordonnées', art: 'le calcul en coordonnées', tip: `Dans un repère orthonormé : ${m(`${dot('u', 'v')} = xx′ + yy′`)}. Pour des points, calcule d'abord les coordonnées des vecteurs (arrivée − départ).` },
    projection:   { label: 'Projection', art: 'la projection orthogonale', tip: `${m(`${dot('AB', 'AC')} = ${dot('AB', 'AH')}`)} où H est le projeté de C sur (AB) : produit des longueurs si même sens, son opposé sinon.` },
    proprietes:   { label: 'Propriétés', art: 'les propriétés de calcul', tip: `Développe comme un produit : ${m(`${nrm('u')}² = ${dot('u', 'u')}`)}, ${m(`${nrm('u + v')}² = ${nrm('u')}² + 2${dot('u', 'v')} + ${nrm('v')}²`)}.` },
    orthogonalite:{ label: 'Orthogonalité', art: 'l\'orthogonalité', tip: `${m(`${vec('u')} ⊥ ${vec('v')} ⇔ ${dot('u', 'v')} = 0`)} : écris le produit scalaire en coordonnées et résous l'équation.` },
    alkashi:      { label: 'Al-Kashi', art: 'la formule d\'Al-Kashi', tip: `${m('BC² = AB² + AC² − 2 × AB × AC × cos Â')}. Pour trouver un angle, isole cos Â.` },
    angle:        { label: 'Calcul d\'angles', art: 'le calcul d\'angles', tip: `${m(`cos θ = ${fr(dot('u', 'v'), `${nrm('u')} × ${nrm('v')}`)}`)} : calcule le produit scalaire et les normes, puis reconnais le cosinus.` },
  };

  /* =====================================================================
     EXERCICES
     ===================================================================== */
  const defStatement = g => `${m(`${nrm('u')} = ${g.a}`)}, ${m(`${nrm('v')} = ${g.b}`)} et ${m(`(${vec('u')}, ${vec('v')}) = ${g.inDeg ? `${g.g.deg}°` : piTxt(g.g.rad)}`)}`;
  const defPart = g => numPart({ notion: 'definition', title: 'Produit scalaire', ask: `${defStatement(g)}. Calcule ${m(dot('u', 'v'))}.`, fields: [{ label: `${dot('u', 'v')} =`, expect: g.ans }] });
  const corrDef = g => step('Avec le cosinus', `<p class="formula">${m(`${dot('u', 'v')} = ${nrm('u')} × ${nrm('v')} × cos θ`)}</p>` +
    line(`${dot('u', 'v')} = ${g.a} × ${g.b} × cos(${g.inDeg ? `${g.g.deg}°` : piTxt(g.g.rad)}) = ${g.a * g.b} × ${par(g.g.c)} = ${fmt(g.ans)}`));
  function coordPart(g) {
    const ask = g.kind === 'vec' ? `${m(`${vec('u')}${co(...g.u)}`)} et ${m(`${vec('v')}${co(...g.v)}`)} dans un repère orthonormé. Calcule ${m(dot('u', 'v'))}.`
      : `${m(`A${co(...g.A)}`)}, ${m(`B${co(...g.B)}`)}, ${m(`C${co(...g.C)}`)} dans un repère orthonormé. Calcule ${m(dot('AB', 'AC'))}.`;
    return numPart({ notion: 'coordonnees', title: 'En coordonnées', ask, fields: [{ label: `${g.kind === 'vec' ? dot('u', 'v') : dot('AB', 'AC')} =`, expect: g.ans }], hint: null });
  }
  const corrCoord = g => step('En coordonnées', `<p class="formula">${m(`${dot('u', 'v')} = xx′ + yy′`)}</p>` +
    (g.kind === 'pts' ? line(`${vec('AB')}${co(...g.u)} ; ${vec('AC')}${co(...g.v)}`) : '') +
    line(`${g.kind === 'vec' ? dot('u', 'v') : dot('AB', 'AC')} = ${I(g.u[0])} × ${par(g.v[0])} + ${par(g.u[1])} × ${par(g.v[1])} = ${fmt(g.ans)}`));
  const projStatement = g => `<div class="ctx"><p>${g.L === g.W ? `ABCD est un carré de côté ${g.L}` : `ABCD est un rectangle avec ${m(`AB = ${g.L}`)} et ${m(`AD = ${g.W}`)}`}.${g.names.includes('I') ? ' I est le milieu de [CD].' : ''}${g.names.includes('K') ? ' K est le milieu de [AD].' : ''}${g.names.includes('J') ? ' J est le milieu de [AB].' : ''}</p></div>` +
    rectFig(g.L, g.W, g.names, [[g.u[0], g.u[1]], [g.v[0], g.v[1]]]);
  const projPart = g => numPart({ notion: 'projection', title: 'Projection', ask: `Calcule ${m(dot(g.u, g.v))}.`, fields: [{ label: `${dot(g.u, g.v)} =`, expect: g.ans }], hint: 'Projette sur la droite qui porte le premier vecteur.' });
  function corrProj(g) {
    const lineName = g.horiz ? '(AB)' : '(AD)', same = g.su * g.sv > 0;
    return step('Projection', (g.u !== g.u2 ? line(`${vec(g.u)} = ${vec(g.u2)} (côtés opposés du rectangle)`) : '') +
      P(`On projette ${g.v[0]} et ${g.v[1]} sur ${m(lineName)} : on obtient ${g.p0} et ${g.p1}.`) +
      line(`${dot(g.u, g.v)} = ${dot(g.u2, g.p0 + g.p1)}`) +
      (g.sv === 0 ? P(`${g.p0} = ${g.p1} : le vecteur projeté est nul, donc le produit scalaire vaut 0.`)
        : P(`Les vecteurs ${m(vec(g.u2))} et ${m(vec(g.p0 + g.p1))} sont ${same ? 'de même sens' : 'de sens contraires'} : ${m(`${same ? '' : M}${Math.abs(g.su)} × ${Math.abs(g.sv)} = ${fmt(g.ans)}`)}.`)));
  }
  function orthoPart(g) {
    const ask = g.kind === 'lin' ? `${m(`${vec('u')}(${I(g.a)} ; m)`)} et ${m(`${vec('v')}${co(g.b, g.c)}`)}. Pour quelle valeur de ${m('m')} sont-ils orthogonaux ?`
      : `${m(`${vec('u')}(m ; 1)`)} et ${m(`${vec('v')}(${polyTerms([[1, 'm'], [-g.s, '']])} ; ${I(g.p)})`)}. Pour quelles valeurs de ${m('m')} sont-ils orthogonaux ?`;
    return g.kind === 'lin' ? numPart({ notion: 'orthogonalite', title: 'Orthogonalité', ask, fields: [{ label: 'm =', expect: g.sols[0] }] })
      : App.ui.rootsPart(g.sols, { notion: 'orthogonalite', title: 'Orthogonalité', ask, labels: ['m₁ =', 'm₂ ='] });
  }
  const corrOrtho = g => step('Orthogonalité', `<p class="formula">${m(`${vec('u')} ⊥ ${vec('v')} ⇔ ${dot('u', 'v')} = 0`)}</p>` + (g.kind === 'lin'
    ? line(`${I(g.a)} × ${par(g.b)} + m × ${par(g.c)} = 0 ⇔ ${polyTerms([[g.c, 'm']])} = ${I(-g.a * g.b)} ⇔ m = ${fmt(g.sols[0])}`)
    : line(`m(${polyTerms([[1, 'm'], [-g.s, '']])}) + ${par(g.p)} = 0 ⇔ ${polyTerms([[1, 'm²'], [-g.s, 'm'], [g.p, '']])} = 0`) + P(`Les solutions sont ${m(fmt(g.sols[0]))} et ${m(fmt(g.sols[1]))} (vérifie : leur somme vaut ${g.s}, leur produit ${g.p}).`)));
  function propsStatement(g) {
    if (g.kind === 'polar') return `${m(`${nrm('u')} = ${g.a}`)}, ${m(`${nrm('v')} = ${g.b}`)} et ${m(`${nrm('u + v')} = ${g.n}`)}`;
    return `${m(`${nrm('u')} = ${g.a}`)}, ${m(`${nrm('v')} = ${g.b}`)} et ${m(`${dot('u', 'v')} = ${I(g.p)}`)}`;
  }
  const lc = (x, y) => polyTerms([[x, vec('u')], [y, vec('v')]]);
  function propsTarget(g) {
    if (g.kind === 'bil') return `(${lc(g.al, g.be)}) · (${lc(g.ga, g.de)})`;
    if (g.kind === 'norm') return `‖${lc(g.al, g.be)}‖²`;
    return dot('u', 'v');
  }
  const propsPart = g => numPart({ notion: 'proprietes', title: 'Propriétés', ask: `${propsStatement(g)}. Calcule ${m(propsTarget(g))}.`, fields: [{ label: g.kind === 'polar' ? `${dot('u', 'v')} =` : 'Résultat =', expect: g.ans }] });
  function corrProps(g) {
    if (g.kind === 'bil') return step('Développer', line(`${propsTarget(g)} = ${polyTerms([[g.al * g.ga, nrm('u') + '²'], [g.al * g.de + g.be * g.ga, dot('u', 'v')], [g.be * g.de, nrm('v') + '²']])}`) +
      line(`= ${I(g.al * g.ga)} × ${g.a * g.a} + ${par(g.al * g.de + g.be * g.ga)} × ${par(g.p)} + ${par(g.be * g.de)} × ${g.b * g.b} = ${fmt(g.ans)}`));
    if (g.kind === 'norm') return step('Développer', line(`${propsTarget(g)} = ${polyTerms([[g.al * g.al, nrm('u') + '²'], [2 * g.al * g.be, dot('u', 'v')], [g.be * g.be, nrm('v') + '²']])}`) +
      line(`= ${g.al * g.al * g.a * g.a} + ${par(2 * g.al * g.be * g.p)} + ${g.be * g.be * g.b * g.b} = ${fmt(g.ans)}`));
    return step('Identité', line(`${nrm('u + v')}² = ${nrm('u')}² + 2${dot('u', 'v')} + ${nrm('v')}²`) + line(`${g.n * g.n} = ${g.a * g.a} + 2${dot('u', 'v')} + ${g.b * g.b} ⇔ ${dot('u', 'v')} = ${fmt(g.ans)}`));
  }
  function kashiParts(g) {
    if (g.kind === 'side') return [numPart({ notion: 'alkashi', title: 'Al-Kashi', ask: `Dans le triangle ABC, ${m(`AB = ${g.c}`)}, ${m(`AC = ${g.b}`)} et ${m(`Â = ${g.g.deg}°`)}. Calcule ${m('BC²')}.`, fields: [{ label: 'BC² =', expect: g.ans }], hint: null })];
    const parts = [numPart({ notion: 'alkashi', title: 'Al-Kashi', ask: `Dans le triangle ABC, ${m(`AB = ${g.c}`)}, ${m(`AC = ${g.b}`)} et ${m(`BC = ${g.a}`)}. Calcule ${m('cos Â')}.`, fields: [{ label: 'cos Â =', expect: g.cos }] })];
    if (g.deg) parts.push(numPart({ notion: 'angle', title: 'Angle', ask: `Déduis-en la mesure de l'angle ${m('Â')} en degrés.`, fields: [{ label: 'Â (en °) =', expect: new F(g.deg) }], hint: null }));
    return parts;
  }
  function corrKashi(g) {
    if (g.kind === 'side') return step('Al-Kashi', `<p class="formula">${m('BC² = AB² + AC² − 2 × AB × AC × cos Â')}</p>` +
      line(`BC² = ${g.c * g.c} + ${g.b * g.b} ${M} 2 × ${g.c} × ${g.b} × ${par(g.g.c)} = ${fmt(g.ans)}`));
    return step('Al-Kashi', `<p class="formula">${m('BC² = AB² + AC² − 2 × AB × AC × cos Â')}</p>` + line(`${g.a * g.a} = ${g.c * g.c} + ${g.b * g.b} ${M} ${2 * g.b * g.c} cos Â`) +
      line(`cos Â = ${fr(`${g.b * g.b + g.c * g.c} ${M} ${g.a * g.a}`, 2 * g.b * g.c)} = ${fmt(g.cos)}`) + (g.deg ? P(`On reconnaît ${m(`cos ${g.deg}° = ${fmt(g.cos)}`)} : ${m(`Â = ${g.deg}°`)}.`) : ''));
  }
  const kashiFig = g => g.kind === 'side' ? triFig(g.b, g.c, g.g.c.val(), { ab: String(g.c), ac: String(g.b), a: `${g.g.deg}°` }) : triFig(g.b, g.c, g.cos.val(), { ab: String(g.c), ac: String(g.b), bc: String(g.a) });
  function angleParts(g) {
    return [numPart({ notion: 'coordonnees', title: 'Produit scalaire', ask: `${m(`${vec('u')}${co(...g.u)}`)} et ${m(`${vec('v')}${co(...g.v)}`)}. Calcule ${m(dot('u', 'v'))}.`, fields: [{ label: `${dot('u', 'v')} =`, expect: new F(g.d) }], hint: null }),
      numPart({ notion: 'angle', title: 'Angle', ask: `Déduis-en une mesure en degrés de l'angle ${m(`(${vec('u')}, ${vec('v')})`)}, entre 0° et 180°.`, fields: [{ label: 'θ (en °) =', expect: new F(g.deg) }], hint: 'Calcule les normes puis cos θ.' })];
  }
  function corrAngle(g) {
    const cosTxt = { 0: '1', 45: fr('√2', 2), 90: '0', 135: `${M}${fr('√2', 2)}`, 180: `${M}1` }[g.deg];
    const prod = g.deg === 45 || g.deg === 135 ? `${g.t * g.nu}√2` : `${g.t * g.nu}`;
    return step('Angle', line(`${dot('u', 'v')} = ${I(g.u[0])} × ${par(g.v[0])} + ${par(g.u[1])} × ${par(g.v[1])} = ${I(g.d)}`) +
      line(`${nrm('u')} = √${g.nu} ; ${nrm('v')} = √${g.nv}`) +
      (g.deg === 90 ? P(`Le produit scalaire est nul : les vecteurs sont orthogonaux, ${m('θ = 90°')}.`)
        : line(`cos θ = ${fr(I(g.d), `√${g.nu} × √${g.nv}`)} = ${fr(I(g.d), prod)} = ${cosTxt}`) + P(`donc ${m(`θ = ${g.deg}°`)}.`)));
  }

  function buildExercise(cfg) {
    const n = cfg.notion;
    let x;
    if (!n && cfg.level === 1) { const d = genDef(), c = genCoord();
      x = { tag: 'Définitions', statement: `<div class="ctx"><p>Deux calculs de produit scalaire : avec le cosinus, puis avec les coordonnées.</p></div>`, parts: [defPart(d), coordPart(c)], correction: corrDef(d) + corrCoord(c) }; }
    else if (!n && cfg.level === 2) { const p = genProj(), o = genOrtho();
      x = { tag: 'Projection et orthogonalité', statement: projStatement(p), parts: [projPart(p), orthoPart(o)], correction: corrProj(p) + corrOrtho(o) }; }
    else if (!n) { const k = genAlKashi(), a = genAngle();
      x = { tag: 'Al-Kashi et angles', statement: `<div class="ctx"><p>Calculs de longueurs et d'angles.</p></div>${kashiFig(k)}`, parts: [...kashiParts(k), ...angleParts(a)], correction: corrKashi(k) + corrAngle(a) }; }
    else if (n === 'definition') { const d = genDef(); x = { tag: 'Normes et angle', statement: `<span class="eq">${dot('u', 'v')} = ?</span>`, parts: [defPart(d)], correction: corrDef(d) }; }
    else if (n === 'coordonnees') { const c = genCoord(); x = { tag: 'Coordonnées', statement: `<span class="eq">${c.kind === 'vec' ? dot('u', 'v') : dot('AB', 'AC')} = ?</span>`, parts: [coordPart(c)], correction: corrCoord(c) }; }
    else if (n === 'projection') { const p = genProj(); x = { tag: 'Projection', statement: projStatement(p), parts: [projPart(p)], correction: corrProj(p) }; }
    else if (n === 'proprietes') { const g = genProps(); x = { tag: 'Propriétés', statement: `<span class="eq">${propsTarget(g)}</span>`, parts: [propsPart(g)], correction: corrProps(g) }; }
    else if (n === 'orthogonalite') { const o = genOrtho(); x = { tag: 'Orthogonalité', statement: `<span class="eq">${dot('u', 'v')} = 0</span>`, parts: [orthoPart(o)], correction: corrOrtho(o) }; }
    else if (n === 'alkashi') { const k = genAlKashi(); x = { tag: 'Al-Kashi', statement: kashiFig(k), parts: kashiParts(k), correction: corrKashi(k) }; }
    else { const a = genAngle(); x = { tag: 'Calcul d\'angle', statement: `<span class="eq">(${vec('u')}, ${vec('v')}) = ?</span>`, parts: angleParts(a), correction: corrAngle(a) }; }
    x.results = x.parts.map(() => null);
    return x;
  }

  /* =====================================================================
     SUJETS TYPE BAC (originaux ; calculs vérifiés)
     ===================================================================== */
  const BAC = [
    {
      id: 'calculs', title: 'Quatre façons de calculer', duration: 30, tags: ['Cosinus', 'Coordonnées', 'Projection', 'Orthogonalité'],
      intro: P('Les questions sont indépendantes.'),
      questions: [
        { num: '1', pts: 4, topic: 'Cosinus', notion: 'definition', q: `${m(`${nrm('u')} = 3`)}, ${m(`${nrm('v')} = 4`)} et ${m(`(${vec('u')}, ${vec('v')}) = ${fr('π', 3)}`)}. Calcule ${m(dot('u', 'v'))}.`, corr: line(`${dot('u', 'v')} = 3 × 4 × cos(${fr('π', 3)}) = 12 × ${fr(1, 2)} = 6`), method: ['u·v = ‖u‖ × ‖v‖ × cos θ.'] },
        { num: '2', pts: 4, topic: 'Coordonnées', notion: 'coordonnees', q: `${m(`${vec('u')}(2 ; ${M}3)`)} et ${m(`${vec('v')}(4 ; 1)`)}. Calcule ${m(dot('u', 'v'))}.`, corr: line(`2 × 4 + (${M}3) × 1 = 5`), method: ['xx′ + yy′.'] },
        { num: '3', pts: 6, topic: 'Projection', notion: 'projection', q: `ABCD est un carré de côté 4. Calcule ${m(dot('AB', 'AC'))}, ${m(dot('AB', 'AD'))} et ${m(dot('AB', 'CD'))}.`,
          corr: line(`${dot('AB', 'AC')} = ${dot('AB', 'AB')} = 16 (le projeté de C sur (AB) est B)`) + line(`${dot('AB', 'AD')} = 0 (vecteurs orthogonaux)`) + line(`${dot('AB', 'CD')} = ${M}AB × CD = ${M}16 (sens contraires)`), method: ['Projette sur (AB).', 'Attention au sens des vecteurs.'] },
        { num: '4', pts: 6, topic: 'Orthogonalité', notion: 'orthogonalite', q: `${m(`${vec('u')}(m ; 2)`)} et ${m(`${vec('v')}(3 ; ${M}6)`)}. Pour quelle valeur de ${m('m')} sont-ils orthogonaux ?`, corr: line(`3m ${M} 12 = 0 ⇔ m = 4`), method: ['Produit scalaire nul.'] },
      ],
    },
    {
      id: 'kashi', title: 'Triangle et Al-Kashi', duration: 60, tags: ['Al-Kashi', 'Angles', 'Longueurs'],
      intro: P(`ABC est un triangle tel que ${m('AB = 5')}, ${m('AC = 8')} et ${m('Â = 60°')}.`) + triFig(8, 5, 0.5, { ab: '5', ac: '8', a: '60°' }),
      questions: [
        { num: '1', pts: 5, topic: 'Al-Kashi', notion: 'alkashi', q: `Calcule ${m('BC')}.`, corr: line(`BC² = 25 + 64 ${M} 2 × 5 × 8 × ${fr(1, 2)} = 49, donc BC = 7`), method: ['Al-Kashi en A.'] },
        { num: '2', pts: 4, topic: 'Cosinus', notion: 'definition', q: `Calcule ${m(dot('AB', 'AC'))}.`, corr: line(`${dot('AB', 'AC')} = 5 × 8 × cos 60° = 20`), method: ['Définition avec le cosinus.'] },
        { num: '3', pts: 6, topic: 'Angle', notion: 'alkashi', q: `Calcule ${m('cos B̂')}.`, corr: line(`AC² = BA² + BC² ${M} 2 × BA × BC × cos B̂`) + line(`64 = 25 + 49 ${M} 70 cos B̂ ⇔ cos B̂ = ${fr(10, 70)} = ${fr(1, 7)}`), method: ['Al-Kashi en B : le côté opposé à B est [AC].'] },
        { num: '4', pts: 5, topic: 'Produit scalaire', notion: 'definition', q: `Déduis-en ${m(dot('BA', 'BC'))} puis ${m(dot('AB', 'BC'))}.`, corr: line(`${dot('BA', 'BC')} = 5 × 7 × ${fr(1, 7)} = 5`) + line(`${dot('AB', 'BC')} = ${M}${dot('BA', 'BC')} = ${M}5`), method: ['Le vecteur opposé change le signe.'] },
      ],
    },
    {
      id: 'repere', title: 'Triangle dans un repère', duration: 60, tags: ['Coordonnées', 'Orthogonalité', 'Médiane'],
      intro: P(`Dans un repère orthonormé, on considère ${m('A(1 ; 2)')}, ${m('B(5 ; 4)')} et ${m('C(3 ; 6)')}.`),
      questions: [
        { num: '1', pts: 4, topic: 'Coordonnées', notion: 'coordonnees', q: `Calcule ${m(dot('AB', 'AC'))}.`, corr: line(`${vec('AB')}(4 ; 2) ; ${vec('AC')}(2 ; 4) ; ${dot('AB', 'AC')} = 8 + 8 = 16`), method: ['Coordonnées des vecteurs, puis xx′ + yy′.'] },
        { num: '2', pts: 4, topic: 'Longueurs', notion: 'angle', q: `Montre que ABC est isocèle en A et calcule ${m('cos Â')}.`, corr: line(`AB = √(16 + 4) = √20 ; AC = √(4 + 16) = √20`) + line(`cos Â = ${fr(16, '√20 × √20')} = ${fr(16, 20)} = ${fr(4, 5)}`), method: ['cos Â = AB·AC / (AB × AC).'] },
        { num: '3', pts: 4, topic: 'Coordonnées', notion: 'coordonnees', q: `Calcule ${m(dot('AB', 'BC'))}.`, corr: line(`${vec('BC')}(${M}2 ; 2) ; ${dot('AB', 'BC')} = ${M}8 + 4 = ${M}4`), method: ['Attention au vecteur BC = C − B.'] },
        { num: '4', pts: 4, topic: 'Orthogonalité', notion: 'orthogonalite', q: `Détermine le point ${m('D(x ; 0)')} tel que ${m(`(AD) ⊥ (BC)`)}.`, corr: line(`${vec('AD')}(x ${M} 1 ; ${M}2) ; ${dot('AD', 'BC')} = ${M}2(x ${M} 1) ${M} 4 = 0 ⇔ x = ${M}1`) + P(`${m(`D(${M}1 ; 0)`)}.`), method: ['Produit scalaire nul.'] },
        { num: '5', pts: 4, topic: 'Médiane', notion: 'orthogonalite', q: `I est le milieu de [BC]. Montre que ${m('(AI) ⊥ (BC)')}. Interprète.`, corr: line(`I(4 ; 5) ; ${vec('AI')}(3 ; 3) ; ${dot('AI', 'BC')} = ${M}6 + 6 = 0`) + P('La médiane issue de A est aussi une hauteur : c\'est normal, le triangle est isocèle en A.'), method: ['Milieu : moyenne des coordonnées.'] },
      ],
    },
    {
      id: 'proprietes', title: 'Calcul vectoriel', duration: 60, tags: ['Propriétés', 'Normes', 'Angle'],
      intro: P(`${m(`${nrm('u')} = 2`)}, ${m(`${nrm('v')} = 3`)} et ${m(`${dot('u', 'v')} = ${M}1`)}.`),
      questions: [
        { num: '1', pts: 4, topic: 'Normes', notion: 'proprietes', q: `Calcule ${m(`${nrm('u + v')}²`)} et ${m(`${nrm('u − v')}²`)}.`, corr: line(`${nrm('u + v')}² = 4 + 2 × (${M}1) + 9 = 11`) + line(`${nrm('u − v')}² = 4 ${M} 2 × (${M}1) + 9 = 15`), method: ['Identités remarquables.'] },
        { num: '2', pts: 5, topic: 'Développer', notion: 'proprietes', q: `Calcule ${m(`(2${vec('u')} ${M} ${vec('v')}) · (${vec('u')} + ${vec('v')})`)}.`, corr: line(`= 2${nrm('u')}² + 2${dot('u', 'v')} ${M} ${dot('v', 'u')} ${M} ${nrm('v')}² = 8 ${M} 2 + 1 ${M} 9 = ${M}2`), method: ['Développe comme un produit.'] },
        { num: '3', pts: 5, topic: 'Orthogonalité', notion: 'orthogonalite', q: `Pour quelle valeur de ${m('k')} les vecteurs ${m(`${vec('u')} + k${vec('v')}`)} et ${m(vec('u'))} sont-ils orthogonaux ?`, corr: line(`(${vec('u')} + k${vec('v')}) · ${vec('u')} = 4 ${M} k = 0 ⇔ k = 4`), method: ['Développe et écris que le produit est nul.'] },
        { num: '4', pts: 6, topic: 'Angle', notion: 'angle', q: `Autre situation : ${m(`${nrm('a')} = 5`)}, ${m(`${nrm('b')} = 3`)} et ${m(`${nrm('a + b')} = 7`)}. Calcule ${m(dot('a', 'b'))}, puis l'angle ${m(`(${vec('a')}, ${vec('b')})`)}.`,
          corr: line(`49 = 25 + 2${dot('a', 'b')} + 9 ⇔ ${dot('a', 'b')} = ${fr(15, 2)}`) + line(`cos θ = ${fr(fr(15, 2), '5 × 3')} = ${fr(1, 2)}, donc θ = 60°`), method: ['Développe ‖a + b‖².', 'cos θ = a·b / (‖a‖‖b‖).'] },
      ],
    },
  ];

  /* =====================================================================
     COURS (vidéos relevées sur maths-et-tiques.fr, section #7, vérifiées)
     ===================================================================== */
  const COURS = [
    {
      id: 'definition', title: 'Définition avec le cosinus', short: 'Normes et angle', train: { notion: 'definition' },
      keywords: 'produit scalaire definition cosinus norme angle',
      essentiel: fbox('Définition', `${dot('u', 'v')} = ${nrm('u')} × ${nrm('v')} × cos(${vec('u')}, ${vec('v')})`, 'C\'est un <b>nombre</b>, pas un vecteur.') +
        P(`Si l'angle est aigu, le produit scalaire est positif ; s'il est obtus, il est négatif ; s'il est droit, il est nul.`) + fbox('Carré scalaire', `${dot('u', 'u')} = ${nrm('u')}²`),
      methode: ['Repère les normes et l\'angle.', 'Remplace le cosinus par sa valeur exacte.', 'Multiplie.'],
      exemple: { enonce: `${m(`${nrm('u')} = 4`)}, ${m(`${nrm('v')} = 5`)}, angle ${m('120°')}.`, steps: line(`${dot('u', 'v')} = 4 × 5 × (${M}${fr(1, 2)}) = ${M}10`) },
      erreurs: [{ faux: `${dot('u', 'v')} = ${nrm('u')} × ${nrm('v')}`, juste: 'il faut multiplier par cos θ', pourquoi: 'Ce n\'est vrai que pour des vecteurs colinéaires de même sens.' }],
      exo: { q: `${m(`${nrm('u')} = 6`)}, ${m(`${nrm('v')} = 2`)}, angle ${m(fr('π', 3))}.`, r: line(`${dot('u', 'v')} = 6`) },
      videos: [V('dII7myZuLvo', 'Le cours sur le produit scalaire', 'Le cours complet en vidéo.'), V('dfxz40fK0UI', 'Calculer un produit scalaire avec le cosinus', 'La méthode.')],
      search: 'yvan monka produit scalaire cosinus',
    },
    {
      id: 'projection', title: 'Projection orthogonale', short: 'Projeter sur une droite', train: { notion: 'projection' },
      keywords: 'projection projete orthogonal produit scalaire meme sens',
      essentiel: P(`Si H est le projeté orthogonal de C sur (AB) :`) + fbox('Projection', `${dot('AB', 'AC')} = ${dot('AB', 'AH')}`, 'Égal à AB × AH si les vecteurs sont de même sens, à −AB × AH sinon.'),
      methode: ['Projette les extrémités du second vecteur sur la droite du premier.', 'Compare les sens.', 'Multiplie les longueurs (avec un signe − si sens contraires).'],
      exemple: { enonce: `Carré ABCD de côté 3 : ${m(dot('AB', 'AC'))} ?`, steps: line(`Le projeté de C sur (AB) est B : ${dot('AB', 'AC')} = AB² = 9`) },
      erreurs: [{ faux: `${dot('AB', 'CD')} = 9 dans un carré de côté 3`, juste: `${M}9`, pourquoi: 'Les vecteurs sont de sens contraires.' }],
      exo: { q: `Rectangle ABCD, AB = 6, AD = 2, I milieu de [CD] : ${m(dot('AB', 'AI'))} ?`, r: line('Le projeté de I sur (AB) est le milieu J de [AB] : 6 × 3 = 18') },
      videos: [V('2eTsaa2vVnI', 'Calculer un produit scalaire par projection', 'La méthode.'), V('MiJHpVzyQPc', 'Reconnaître et construire un projeté orthogonal', 'Bien placer le projeté.')],
      search: 'yvan monka produit scalaire projection',
    },
    {
      id: 'coordonnees', title: 'Avec les coordonnées', short: 'xx′ + yy′', train: { notion: 'coordonnees' },
      keywords: 'produit scalaire coordonnees repere orthonorme xx yy',
      essentiel: fbox('Repère orthonormé', `${vec('u')}(x ; y), ${vec('v')}(x′ ; y′) : ${dot('u', 'v')} = xx′ + yy′`) + fbox('Norme', `${nrm('u')} = √(x² + y²)`),
      methode: ['Calcule les coordonnées des vecteurs (arrivée − départ).', 'Applique xx′ + yy′.', 'Mets les négatifs entre parenthèses.'],
      exemple: { enonce: `${m('A(1 ; 0)')}, ${m('B(3 ; 2)')}, ${m(`C(${M}1 ; 4)`)} : ${m(dot('AB', 'AC'))} ?`, steps: line(`${vec('AB')}(2 ; 2), ${vec('AC')}(${M}2 ; 4) : ${M}4 + 8 = 4`) },
      erreurs: [{ faux: `${vec('AB')} = A − B`, juste: `${vec('AB')} = B − A`, pourquoi: 'Arrivée moins départ.' }],
      exo: { q: `${m(`${vec('u')}(${M}3 ; 2)`)}, ${m(`${vec('v')}(4 ; 5)`)} : ${m(dot('u', 'v'))} ?`, r: line(`${M}12 + 10 = ${M}2`) },
      videos: [V('aOLRbG0IibY', 'Calculer un produit scalaire à partir des coordonnées', 'La méthode.'), V('8nEinL_C5Os', 'Exercice : produit scalaire et coordonnées', 'Un exercice corrigé.')],
      search: 'yvan monka produit scalaire coordonnées',
    },
    {
      id: 'proprietes', title: 'Propriétés de calcul', short: 'Développer, identités', train: { notion: 'proprietes' },
      keywords: 'proprietes produit scalaire bilinearite identites remarquables norme somme',
      essentiel: P('Le produit scalaire se développe comme un produit de nombres :') + fbox('Identités', `${nrm('u + v')}² = ${nrm('u')}² + 2${dot('u', 'v')} + ${nrm('v')}²`, `De même avec ${m(`${nrm('u − v')}²`)} et ${m(`(${vec('u')} + ${vec('v')}) · (${vec('u')} − ${vec('v')}) = ${nrm('u')}² − ${nrm('v')}²`)}.`) +
        fbox('Formule de polarisation', `${dot('u', 'v')} = ${fr(1, 2)}(${nrm('u + v')}² − ${nrm('u')}² − ${nrm('v')}²)`),
      methode: ['Développe terme à terme.', 'Remplace u·u par ‖u‖².', 'Remplace par les valeurs.'],
      exemple: { enonce: `${m(`${nrm('u')} = 2`)}, ${m(`${nrm('v')} = 1`)}, ${m(`${dot('u', 'v')} = 3`)} : ${m(`${nrm('u + v')}²`)} ?`, steps: line('4 + 6 + 1 = 11') },
      erreurs: [{ faux: `${nrm('u + v')} = ${nrm('u')} + ${nrm('v')}`, juste: 'on développe le carré', pourquoi: 'Les normes ne s\'additionnent pas.' }],
      exo: { q: `${m(`(${vec('u')} + 2${vec('v')}) · ${vec('v')}`)} avec ${m(`${dot('u', 'v')} = 1`)} et ${m(`${nrm('v')} = 3`)} ?`, r: line('1 + 2 × 9 = 19') },
      videos: [V('iNsm05JimgA', 'Calculer un produit scalaire avec les normes', 'La polarisation en pratique.')],
      search: 'yvan monka produit scalaire propriétés',
    },
    {
      id: 'orthogonalite', title: 'Orthogonalité', short: 'Produit scalaire nul', train: { notion: 'orthogonalite' },
      keywords: 'orthogonalite orthogonaux perpendiculaire produit scalaire nul',
      essentiel: fbox('Propriété', `${vec('u')} ⊥ ${vec('v')} ⇔ ${dot('u', 'v')} = 0`, 'Le vecteur nul est orthogonal à tout vecteur.') +
        P(`Applications : montrer que deux droites sont perpendiculaires, trouver un paramètre, ou caractériser le cercle de diamètre [AB] : ${m(`${dot('MA', 'MB')} = 0`)}.`),
      methode: ['Écris le produit scalaire en coordonnées.', 'Pose l\'équation « = 0 ».', 'Résous.'],
      exemple: { enonce: `${m(`${vec('u')}(2 ; m)`)}, ${m(`${vec('v')}(3 ; ${M}1)`)} orthogonaux ?`, steps: line(`6 ${M} m = 0 ⇔ m = 6`) },
      erreurs: [{ faux: 'produit scalaire nul ⇒ un des vecteurs est nul', juste: 'les vecteurs peuvent être orthogonaux', pourquoi: 'C\'est justement la caractérisation de l\'orthogonalité.' }],
      exo: { q: `${m(`${vec('u')}(m ; 4)`)}, ${m(`${vec('v')}(m ; ${M}1)`)} orthogonaux ?`, r: line(`m² ${M} 4 = 0 ⇔ m = 2 ou m = ${M}2`) },
      videos: [V('cTtV4DsoMLQ', 'Appliquer la propriété d\'orthogonalité (1)', 'Premier exemple.'), V('-Hr28g0PFu0', 'Appliquer la propriété d\'orthogonalité (2)', 'Deuxième exemple.'), V('bUARS-dthLM', 'Appliquer l\'égalité MA·MB = 0', 'Le cercle de diamètre [AB].')],
      search: 'yvan monka orthogonalité produit scalaire',
    },
    {
      id: 'alkashi', title: 'Al-Kashi : longueurs et angles', short: 'Le Pythagore généralisé', train: { notion: 'alkashi' },
      keywords: 'al kashi theoreme longueur angle triangle cosinus pythagore',
      essentiel: fbox('Théorème d\'Al-Kashi', 'BC² = AB² + AC² − 2 × AB × AC × cos Â', 'Si Â = 90°, on retrouve le théorème de Pythagore.') +
        fbox('Pour un angle', `cos Â = ${fr('AB² + AC² − BC²', '2 × AB × AC')}`),
      methode: ['Repère l\'angle et le côté qui lui est opposé.', 'Applique la formule.', 'Pour un angle, isole cos puis reconnais une valeur remarquable.'],
      exemple: { enonce: `AB = 3, AC = 5, Â = 120° : BC ?`, steps: line(`BC² = 9 + 25 ${M} 2 × 3 × 5 × (${M}${fr(1, 2)}) = 49, BC = 7`) },
      erreurs: [{ faux: `BC² = AB² + AC² + 2AB × AC cos Â`, juste: '… − 2 AB × AC cos Â', pourquoi: 'Le signe est moins : vérifie avec Â = 0.' }],
      exo: { q: `Triangle de côtés 5, 7 et 8 : angle opposé au côté 7 ?`, r: line(`cos = ${fr('25 + 64 − 49', 80)} = ${fr(1, 2)} : 60°`) },
      videos: [V('SeFjmbOGhVc', 'Appliquer le théorème d\'Al-Kashi (1)', 'Premier exemple.'), V('-cQQAjHJ0Kc', 'Appliquer le théorème d\'Al-Kashi (2)', 'Deuxième exemple.'), V('K4Izn5xB_Qk', 'Calculer une longueur à l\'aide du produit scalaire', 'Une autre méthode.'), V('34OJiQ_4-N4', 'Démonstration du théorème d\'Al-Kashi', 'D\'où vient la formule.')],
      search: 'yvan monka al kashi',
    },
    {
      id: 'bilan', title: 'Bilan et QCM', short: 'Choisir la bonne méthode', train: { level: 3 },
      keywords: 'bilan qcm produit scalaire methode choisir',
      essentiel: `<ul><li>Normes et angle connus → définition avec le cosinus.</li><li>Figure avec angles droits → projection.</li><li>Repère orthonormé → coordonnées.</li><li>Trois longueurs → Al-Kashi ou polarisation.</li></ul>`,
      methode: ['Lis ce que l\'énoncé donne.', 'Choisis la formule qui utilise ces données.'],
      exemple: { enonce: `Que choisir pour ${m(dot('AB', 'AC'))} si A, B, C ont des coordonnées ?`, steps: P('Les coordonnées : xx′ + yy′.') },
      erreurs: [{ faux: 'le produit scalaire est un vecteur', juste: 'c\'est un nombre réel', pourquoi: 'On multiplie des longueurs et un cosinus.' }],
      exo: { q: `Triangle équilatéral de côté 2 : ${m(dot('AB', 'AC'))} ?`, r: line(`2 × 2 × cos 60° = 2`) },
      videos: [V('TsLiyVJZN9Q', 'QCM : le produit scalaire', 'Pour te tester.')],
      search: 'yvan monka qcm produit scalaire',
    },
  ];
  COURS.forEach((c, i) => { c.num = i + 1; });

  App.registerChapter({
    id: 'produit-scalaire',
    levels: { 1: { desc: 'Définition et coordonnées' }, 2: { desc: 'Projection et orthogonalité' }, 3: { desc: 'Al-Kashi et calculs d\'angles' } },
    notions: NOTIONS,
    buildExercise,
    bac: BAC,
    cours: COURS,
    notionCours: { definition: 'definition', coordonnees: 'coordonnees', projection: 'projection', proprietes: 'proprietes', orthogonalite: 'orthogonalite', alkashi: 'alkashi', angle: 'alkashi' },
    videoQuery: { definition: 'produit scalaire cosinus', coordonnees: 'produit scalaire coordonnées', projection: 'produit scalaire projection', proprietes: 'produit scalaire propriétés', orthogonalite: 'orthogonalité produit scalaire', alkashi: 'al kashi', angle: 'calculer angle produit scalaire' },
    monkaPage: 'https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-premiere#7',
    _test: { genDef, genCoord, genProj, genOrtho, genProps, genAlKashi, genAngle },
  });

})();

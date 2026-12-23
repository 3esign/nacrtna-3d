// Provera index.html: (1) pravilo prenosenja = prava 3D projekcija, oba lanca; (2) podaci zadataka; (3) egzaktna vidljivost i pravila blize/dalje; (4-6) rotacija 1->5, R1 kocka i R2 kupa
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const blk = n => html.split('//' + n + '-BEGIN')[1].split('//' + n + '-END')[0];
const api = new Function(blk('MATH') + blk('TASKS') + blk('ROT') + '; return {frames,coords,norm,distPL,add,sub,mul,dot,cross,unit,mkHull,solid,inS,isContourEdge,edgeRuns,viewMeta,edgeRule,ZAD,setupTask,rotPt,rotSegData,mkPlane,coneVis,R1_DATA,R2_DATA,ROT_ORDER};')();
const { frames, coords, norm, distPL, add, sub, mul, dot, cross, unit, mkHull, solid, inS, isContourEdge, edgeRuns, edgeRule, ZAD, setupTask, rotPt, rotSegData, mkPlane, coneVis, R1_DATA, R2_DATA, ROT_ORDER } = api;
const HP = Math.PI / 2, rnd = (a, b) => a + Math.random() * (b - a);
let fail = 0; const bad = m => { fail++; console.log('  PADA: ' + m); };

// 1) matematika
let max = { ortho3: 0, ortho4: 0, d1: 0, d2: 0, flatY: 0, side: 0 }, N = 4000;
for (let i = 0; i < N; i++) {
  const base = i % 2 ? 1 : 2;
  const S = { base, A: [rnd(6, 8), base === 1 ? rnd(-4, -1) : rnd(1, 4)], th: rnd(-1.5, 3), B: [rnd(-1, 1), rnd(6, 8)], ps: rnd(-1.5, 1.5) };
  const P = [rnd(0.5, 5), rnd(0.5, 5), rnd(0.5, 5)]; norm(S, [P]); const k = coords(S, P);
  if (k.s < 0 || k.w < 0) max.side++;
  const F = frames(S, 0, 0, 0);
  const v3 = sub(P, F.pi3(k.t, k.h));
  max.ortho3 = Math.max(max.ortho3, Math.abs(dot(v3, F.D)), Math.abs(dot(v3, F.H)), Math.abs(dot(v3, F.M3) - k.s));
  const v4 = sub(P, F.pi4(k.r, k.s));
  max.ortho4 = Math.max(max.ortho4, Math.abs(dot(v4, F.E)), Math.abs(dot(v4, F.K)), Math.abs(dot(v4, F.N4) + k.w));
  const G = frames(S, HP, HP, HP);
  const q1 = G.pi1(k.x, -k.y), q2 = G.pi2(k.x, k.z), q3 = G.pi3(k.t, k.h), q4 = G.pi4(k.r, k.s), qk = base === 1 ? q1 : q2, qd = base === 1 ? q2 : q1;
  const a3 = G.pi3(0, 0), b3 = G.pi3(1, 0), a4 = G.pi4(0, 0), b4 = G.pi4(1, 0);
  max.d1 = Math.max(max.d1, Math.abs(distPL(qd, [0, 0, 0], [1, 0, 0]) - distPL(q3, a3, b3)), Math.abs(distPL(q3, a3, b3) - (base === 1 ? P[2] : P[1])));
  max.d2 = Math.max(max.d2, Math.abs(distPL(qk, a3, b3) - distPL(q4, a4, b4)), Math.abs(distPL(q4, a4, b4) - k.s));
  max.flatY = Math.max(max.flatY, ...[q1, q2, q3, q4].map(q => Math.abs(q[1])));
  const side = (p, a, b) => (p[0] - a[0]) * (b[2] - a[2]) - (p[2] - a[2]) * (b[0] - a[0]);
  if (side(qk, a3, b3) * side(q3, a3, b3) > 0) max.side++;
  if (side(q3, a4, b4) * side(q4, a4, b4) > 0) max.side++;
}
console.log('1) ' + N + ' slucajnih polozaja (oba lanca), najvece odstupanje:', JSON.stringify(max));
if (!(max.ortho3 < 1e-9 && max.ortho4 < 1e-9 && max.d1 < 1e-9 && max.d2 < 1e-9 && max.flatY < 1e-9 && max.side === 0)) bad('matematika');

// 2) zadaci + pravila vidljivosti (kontura, blize/dalje, konkurentne tacke)
const OFF = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) if (a || b || c) OFF.push([a * .03, b * .03, c * .03]);
const onSurf = (B, p) => { let i = 0, o = 0; for (const d of OFF) solid(B, add(p, d)) ? i++ : o++; return i > 0 && o > 0; };
for (const [name, z] of Object.entries(ZAD)) {
  const ids = Object.keys(z.V).map(Number).sort((a, b) => a - b), P = ids.map(i => z.V[i]);
  const ix = {}; ids.forEach((id, i) => ix[id] = i);
  const edges = z.E.map(([a, b]) => [ix[a], ix[b]]);
  let e0 = fail;
  for (const i of ids) if (!onSurf(z.body, z.V[i])) bad(`${name}: teme ${i} nije na povrsini tela`);
  for (const [a, b] of z.E) {
    if (!z.V[a] || !z.V[b]) { bad(`${name}: ivica ${a}-${b} nema teme`); continue; }
    for (const f of [.2, .5, .8]) { const p = add(mul(z.V[a], 1 - f), mul(z.V[b], f)); if (!onSurf(z.body, p)) bad(`${name}: ivica ${a}-${b} nije na povrsini (${f})`); if (inS(z.body, p, .0137)) bad(`${name}: ivica ${a}-${b} je u telu`); }
  }
  for (const pl of [1, 2]) for (const g of (z.coin[pl] || [])) {
    const q = g.split(',').map(Number).map(i => pl === 1 ? [z.V[i][0], z.V[i][1]] : [z.V[i][0], z.V[i][2]]);
    if (q.some(v => Math.hypot(v[0] - q[0][0], v[1] - q[0][1]) > 1e-6)) bad(`${name}: na listu se poklapaju ${g}${pl === 1 ? "'" : '"'}, u modelu ne`);
  }
  const S = setupTask(z, P), C = P.map(p => coords(S, p)), G = frames(S, HP, HP, HP);
  const smin = Math.min(...C.map(k => k.s)), wmin = Math.min(...C.map(k => k.w));
  if (smin <= 0 || wmin <= 0) bad(`${name}: osa sece predmet (s ${smin.toFixed(2)}, w ${wmin.toFixed(2)})`);
  const a4 = G.pi4(0, 0), b4 = G.pi4(1, 0), ang4 = Math.atan2(b4[2] - a4[2], b4[0] - a4[0]) * 180 / Math.PI;
  const dA = ((ang4 - z.ax4.ang) % 180 + 180) % 180; if (Math.min(dA, 180 - dA) > 1e-6) bad(`${name}: ugao ose 3x4 ${ang4.toFixed(1)} umesto ${z.ax4.ang}`);
  if (Math.abs(distPL([z.ax4.pt[0], 0, z.ax4.pt[1]], a4, b4) - S.shift4) > 1e-6) bad(`${name}: osa 3x4 nije na zadatom mestu`);
  const a3 = G.pi3(0, 0), b3 = G.pi3(1, 0); if (distPL([z.ax3.pt[0], 0, z.ax3.pt[1]], a3, b3) > 1e-6) bad(`${name}: osa ${z.base}x3 ne prolazi kroz zadatu tacku`);

  const F = frames(S, 0, 0, 0), views = { 1: [0, 0, 1], 2: [0, 1, 0], 3: F.M3, 4: mul(F.N4, -1) }, vis = {};
  for (const v of [1, 2, 3, 4]) {
    let hid = 0, part = 0, visb = 0, cont = 0;
    for (let m = 0; m < edges.length; m++) {
      const r = edgeRule(z.body, P, edges, S, v, m);
      if (isContourEdge(z.body, P[edges[m][0]], P[edges[m][1]], views[v]) && r.kind !== 'vis') bad(`${name} π${v}: ivica konture ${z.E[m]} nije puna`);
      if (r.contour) cont++;
      if (r.kind === 'hid' && !(r.dFront > r.dMid + 1e-4)) bad(`${name} π${v}: zaklonjena ivica ${z.E[m]} nema blizeg zaklanjaca`);
      if (r.xing && r.kind === 'vis' && !(r.xing.d1 > r.xing.d2)) bad(`${name} π${v}: pogresan poredak konkurentnih tacaka na ${z.E[m]}`);
      if (r.xing && r.kind === 'hid' && !(r.xing.d2 > r.xing.d1)) bad(`${name} π${v}: pogresan poredak konkurentnih tacaka na ${z.E[m]}`);
      r.kind === 'part' ? part++ : r.kind === 'hid' ? hid++ : visb++;
    }
    vis[v] = `${visb} punih (${cont} kont.)/${hid} isprek./${part} delim.`;
    if (visb < 3) bad(`${name}: projekcija ${v} skoro bez vidljivih ivica`);
  }
  console.log(`2) ${name} "${z.ime}": ${ids.length} temena, ${z.E.length} ivica, lanac ${z.base}-3-4, ${fail === e0 ? 'u redu' : 'GRESKE'}`);
  console.log('   vidljivost  ' + Object.entries(vis).map(([v, t]) => `π${v}: ${t}`).join(' · '));
}

// 3) kontrola Piramide (konveksan poliedar preko mkHull) i Z3 sa fotografije punog lista
{
  const P = [[1.8, 1, .8], [3.8, 1, .8], [3.8, 3, .8], [1.8, 3, .8], [2.8, 2, 3.2]];
  const E = [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]];
  const B = mkHull(P, [[0,3,2,1],[0,1,4],[1,2,4],[2,3,4],[3,0,4]]);
  const S = norm({ base: 1, A: [7, -2.5], th: 75 * Math.PI / 180, B: [0, 6.8], ps: -10 * Math.PI / 180 }, P);
  const r3 = E.map((_, m) => edgeRule(B, P, E, S, 3, m));
  if (!r3.some(r => r.kind === 'hid') || !r3.some(r => r.contour)) bad('piramida: u π3 mora imati i konturu i zaklonjenu ivicu');
}
{
  const P = [[0,0,0],[2,0,0],[2,2,0],[0,2,0],[0,0,2],[2,0,2],[2,2,2],[0,2,2]].map(p => add(p, [1.8, 1, .8]));
  const E = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  const B = mkHull(P, [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);
  for (const base of [1, 2]) {
    const S = norm(base === 1 ? { base: 1, A: [7, -2.5], th: 75 * Math.PI / 180, B: [0, 6.8], ps: -10 * Math.PI / 180 } : { base: 2, A: [7, 2.5], th: -75 * Math.PI / 180, B: [0, 6.8], ps: -10 * Math.PI / 180 }, P);
    const C = P.map(p => coords(S, p)); if (C.some(k => k.s <= 0 || k.w <= 0)) bad('kocka: osa sece telo (lanac ' + base + ')');
    for (const pl of [3, 4]) { const r = E.map((_, m) => edgeRule(B, P, E, S, pl, m)); if (!r.some(x => x.kind === 'hid') || !r.some(x => x.contour)) bad('kocka: u π' + pl + ' mora imati konturu i zaklonjenu ivicu (lanac ' + base + ')'); }
  }
}
{
  // zakrenuta kocka: ista kocka zakrenuta 30° u π1 oko svoje vertikalne ose; ivice ostaju 2, uglovi pravi
  const f = 30 * Math.PI / 180, c = Math.cos(f), sn = Math.sin(f), R = ([x, y, z]) => [1 + (x - 1) * c - (y - 1) * sn, 1 + (x - 1) * sn + (y - 1) * c, z];
  const P = [[0,0,0],[2,0,0],[2,2,0],[0,2,0],[0,0,2],[2,0,2],[2,2,2],[0,2,2]].map(R).map(p => add(p, [1.8, 1.2, .8]));
  const E = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  if (E.some(([i, j]) => Math.abs(Math.hypot(...sub(P[i], P[j])) - 2) > 1e-12)) bad('zakrenuta kocka: ivica nije 2');
  if (Math.abs(dot(sub(P[1], P[0]), sub(P[3], P[0]))) > 1e-12) bad('zakrenuta kocka: ugao osnove nije prav');
  if (P.some(p => p.some(v => v < 0))) bad('zakrenuta kocka izlazi iz prvog oktanta');
  const B = mkHull(P, [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);
  for (const base of [1, 2]) {
    const S = norm(base === 1 ? { base: 1, A: [7, -2.5], th: 75 * Math.PI / 180, B: [0, 6.8], ps: -10 * Math.PI / 180 } : { base: 2, A: [7, 2.5], th: -75 * Math.PI / 180, B: [0, 6.8], ps: -10 * Math.PI / 180 }, P);
    const C = P.map(p => coords(S, p)); if (C.some(k => k.s <= 0 || k.w <= 0)) bad('zakrenuta kocka: osa sece telo (lanac ' + base + ')');
    for (const pl of [3, 4]) { const r = E.map((_, m) => edgeRule(B, P, E, S, pl, m)); if (!r.some(x => x.kind === 'hid') || !r.some(x => x.contour)) bad('zakrenuta kocka: u π' + pl + ' mora imati konturu i zaklonjenu ivicu (lanac ' + base + ')'); }
  }
}
{
  const z = ZAD.z1, r = edgeRuns(z.body, z.V[7], z.V[17], [0, 0, 1]), r2 = edgeRuns(z.body, z.V[3], z.V[13], [0, 0, 1]);
  if (!(r.length === 1 && r[0][2] === true)) bad('kontrola Z1: ivica otvora 7-17 treba da je zaklonjena odozgo');
  if (!(r2.length === 1 && r2[0][2] === false)) bad('kontrola Z1: sleme 3-13 treba da je vidljivo odozgo');
}
{
  const z = ZAD.z3, ids = Object.keys(z.V).map(Number).sort((a, b) => a - b), P = ids.map(i => z.V[i]);
  const ix = {}; ids.forEach((id, i) => ix[id] = i); const edges = z.E.map(([a, b]) => [ix[a], ix[b]]);
  const S = setupTask(z, P);
  const kindOf = (pl, a, b) => {
    const m = z.E.findIndex(([u, v]) => (u === a && v === b) || (u === b && v === a));
    return edgeRule(z.body, P, edges, S, pl, m).kind;
  };
  // Na listu Z3: u π3 prednje teme 14 daje pune ivice, a zadnje teme 4 i stepenik 3-8 isprekidane
  for (const [a, b] of [[14,1],[14,9],[14,13],[5,13],[1,2],[9,10]]) if (kindOf(3, a, b) !== 'vis') bad(`Z3 π3: ${a}-${b} mora biti puna`);
  for (const [a, b] of [[4,5],[3,4],[4,12],[3,8],[2,3],[6,8],[6,7],[7,8],[7,10],[8,11]]) if (kindOf(3, a, b) !== 'hid') bad(`Z3 π3: ${a}-${b} mora biti isprekidana`);
  // U π4: 14-9, 9-10, 5-13, 4-12 su pune; 1-2, 2-6, 6-9, 3-8 su isprekidane; 2-3 i 7-8 su delimicno vidljive kroz izrez
  for (const [a, b] of [[14,9],[9,10],[5,13],[4,12],[7,10]]) if (kindOf(4, a, b) !== 'vis') bad(`Z3 π4: ${a}-${b} mora biti puna`);
  for (const [a, b] of [[1,2],[2,6],[6,9],[3,8],[8,11],[6,7],[6,8],[3,4]]) if (kindOf(4, a, b) !== 'hid') bad(`Z3 π4: ${a}-${b} mora biti isprekidana`);
  for (const [a, b] of [[2,3],[7,8]]) if (kindOf(4, a, b) !== 'part') bad(`Z3 π4: ${a}-${b} mora biti delimicno vidljiva`);
}

// 4) rotacija tacke, dvoetapna rotacija duzi i obaranje ravni (izometrija)
{
  let rMax = { ptR: 0, ptAx: 0, segPV: 0, segPt: 0, segM: 0, plEq: 0, plIso: 0, plRot: 0 };
  for (let i = 0; i < 2000; i++) {
    const ax = i % 2 ? 1 : 2, P = [rnd(0.5, 6), rnd(0.5, 6), rnd(0.5, 6)], O = [rnd(1, 4), rnd(1, 4), rnd(1, 4)], phi = rnd(-Math.PI, Math.PI);
    const Q = rotPt(P, ax, O, phi);
    const r0 = ax === 1 ? Math.hypot(P[0] - O[0], P[1] - O[1]) : Math.hypot(P[0] - O[0], P[2] - O[2]);
    const r1 = ax === 1 ? Math.hypot(Q[0] - O[0], Q[1] - O[1]) : Math.hypot(Q[0] - O[0], Q[2] - O[2]);
    rMax.ptR = Math.max(rMax.ptR, Math.abs(r0 - r1));
    rMax.ptAx = Math.max(rMax.ptAx, ax === 1 ? Math.abs(P[2] - Q[2]) : Math.abs(P[1] - Q[1]));

    const A = [rnd(1, 5), rnd(1, 5), rnd(1, 5)], B = [rnd(1, 5), rnd(1, 5), rnd(1, 5)];
    if (Math.hypot(...sub(B, A)) > 0.3) {
      const D = rotSegData(A, B, ax);
      const pv = ax === 1 ? Math.hypot(D.B1[0] - A[0], D.B1[2] - A[2]) : Math.hypot(D.B1[0] - A[0], D.B1[1] - A[1]);
      rMax.segPV = Math.max(rMax.segPV, Math.abs(pv - D.dAB), ax === 1 ? Math.abs(D.B1[1] - A[1]) : Math.abs(D.B1[2] - A[2]));
      const dPt = ax === 1 ? Math.hypot(D.B2[0] - A[0], D.B2[1] - A[1]) : Math.hypot(D.B2[0] - A[0], D.B2[2] - A[2]);
      const dPerp = ax === 1 ? Math.abs((D.B2[2] - A[2]) - D.dAB) : Math.abs(Math.abs(D.B2[1] - A[1]) - D.dAB);
      rMax.segPt = Math.max(rMax.segPt, dPt, dPerp);
      rMax.segM = Math.max(rMax.segM, Math.abs(Math.hypot(...sub(D.M, A)) - D.L), ax === 1 ? Math.abs(D.M[2] - D.M1[2]) : Math.abs(D.M[1] - D.M1[1]));
    }
  }
  for (let i = 0; i < 1000; i++) {
    const xb = rnd(5, 13), yb = rnd(4, 9), zb = rnd(4, 9), pl = mkPlane(xb, yb, zb);
    const P = pl.fromUV(rnd(-6, 0), rnd(0.2, 5)), Q = pl.fromUV(rnd(-6, 0), rnd(0.2, 5));
    rMax.plEq = Math.max(rMax.plEq, Math.abs(P[0] / xb + P[1] / yb + P[2] / zb - 1));
    const p0 = pl.rabat2D(P), q0 = pl.rabat2D(Q);
    rMax.plIso = Math.max(rMax.plIso, Math.abs(Math.hypot(...sub(P, Q)) - Math.hypot(p0[0] - q0[0], p0[1] - q0[1])));
    const uv = pl.toUV(P), Pr = pl.rot3D(P, rnd(0, 1));
    rMax.plRot = Math.max(rMax.plRot, Math.hypot(...sub(pl.rot3D(P, 0), P)), Math.hypot(...sub(pl.rot3D(P, 1), [p0[0], p0[1], 0])), Math.abs(Math.hypot(...sub(Pr, uv.F)) - Math.abs(uv.xi)));
  }
  console.log('4) Rotacija (2000 tacaka/duzi + 1000 ravni), odstupanje:', JSON.stringify(rMax));
  if (Object.values(rMax).some(v => v > 1e-9)) bad('rotacija osnove');
  if (ROT_ORDER.length !== 5) bad('ROT_ORDER nema svih 5 nivoa');
}

// 5) Ispitni R1: Kocka na ravni β(7; 5; 6)
{
  const D = R1_DATA, P = D.pts, pl = D.pl;
  for (let i = 0; i < 4; i++) if (Math.abs(P[i][0] / 7 + P[i][1] / 5 + P[i][2] / 6 - 1) > 1e-9) bad(`R1: teme ${D.lab[i]} nije u ravni β`);
  if (Math.abs(P[0][0] - 4) > 1e-9 || Math.abs(P[0][1]) > 1e-9 || Math.abs(P[1][2]) > 1e-9) bad('R1: uslov za A ili B nije tacan');
  if (P.some(p => p.some(c => c < -1e-9))) bad('R1: kocka izlazi iz prvog oktanta');
  for (const [i, j] of D.edges) if (Math.abs(Math.hypot(...sub(P[i], P[j])) - 3.5) > 1e-9) bad(`R1: ivica ${D.lab[i]}-${D.lab[j]} nije 3.5`);
  if (Math.abs(dot(sub(P[1], P[0]), sub(P[3], P[0]))) > 1e-9 || Math.abs(dot(sub(P[1], P[0]), sub(P[4], P[0]))) > 1e-9) bad('R1: ivice nisu upravne');
  const B = mkHull(P, D.hull);
  const kindR1 = (vp, a, b) => {
    const m = D.edges.findIndex(([i, j]) => (D.lab[i] === a && D.lab[j] === b) || (D.lab[i] === b && D.lab[j] === a));
    return edgeRule(B, P, D.edges, D.S, vp, m).kind;
  };
  for (const [a, b] of [['A','B'],['B','C'],['B','B1']]) if (kindR1(1, a, b) !== 'hid') bad(`R1 π1: ${a}-${b} mora biti isprekidana`);
  for (const [a, b] of [['D','A'],['D','C'],['D1','A1'],['D1','C1'],['B1','C1']]) if (kindR1(1, a, b) !== 'vis') bad(`R1 π1: ${a}-${b} mora biti puna`);
  for (const [a, b] of [['A','B'],['A','D'],['A','A1']]) if (kindR1(2, a, b) !== 'hid') bad(`R1 π2: ${a}-${b} mora biti isprekidana`);
  for (const [a, b] of [['C','B'],['C','D'],['C1','B1'],['C1','D1'],['C','C1']]) if (kindR1(2, a, b) !== 'vis') bad(`R1 π2: ${a}-${b} mora biti puna`);
  // U π3 baza ABCD lezi na pravoj t3, a bocne ivice imaju pravu velicinu 3.5
  const G = frames(D.S, HP, HP, HP), p3 = P.map(p => { const k = coords(D.S, p); return G.pi3(k.t, k.h); });
  for (let i = 0; i < 4; i++) {
    if (distPL(p3[i], p3[1], p3[3]) > 1e-9) bad('R1 π3: baza nije na pravoj t3');
    if (Math.abs(Math.hypot(p3[i+4][0] - p3[i][0], p3[i+4][2] - p3[i][2]) - 3.5) > 1e-9) bad('R1 π3: visina nije 3.5');
  }
  console.log('5) R1 "Kocka na β(7;5;6)": 8 temena, 12 ivica po 3.50 cm, obaranje + π3 + vidljivost u π1/π2 u redu');
}

// 6) Ispitni R2: Uspravna kupa na ravni β(12; 7; 7), r=3.5, h=8
{
  const D = R2_DATA, pl = D.pl;
  for (const q of [D.S0, D.A, D.B, D.C, D.D, D.T2]) if (Math.abs(q[0] / 12 + q[1] / 7 + q[2] / 7 - 1) > 1e-9) bad('R2: tacka baze nije u ravni β');
  if (Math.abs(D.B[2]) > 1e-9 || Math.abs(Math.hypot(...sub(D.S0, D.B)) - 3.5) > 1e-9) bad('R2: baza ne dodiruje t1 na r=3.5');
  if (Math.abs(D.T2[1]) > 1e-9 || Math.abs(Math.hypot(...sub(D.S0, D.T2)) - 3.5) > 1e-9) bad('R2: baza ne dodiruje t2 na r=3.5');
  if (Math.abs(Math.hypot(D.A[0] - D.C[0], D.A[1] - D.C[1]) - 7) > 1e-9) bad('R2: velika osa elipse A\'C\' nije 7.0');
  if (Math.abs(Math.hypot(...sub(D.V, D.S0)) - 8) > 1e-9 || Math.hypot(...cross(sub(D.V, D.S0), pl.n)) > 1e-9) bad('R2: visina SV nije 8 upravno na β');
  if (Math.abs(Math.hypot(D.V0[0] - D.S0[0], D.V0[2] - D.S0[2]) - 8) > 1e-9 || Math.abs(D.V0[2] - D.V[2]) > 1e-9) bad('R2: rotacija normale SP (h=8) ne daje V″');
  // Provera u π3: jednakokraki trougao baze 7 i visine 8
  const G = frames(D.S, HP, HP, HP), to3 = p => { const k = coords(D.S, p), q = G.pi3(k.t, k.h); return [q[0], q[2]]; };
  const b3 = to3(D.B), s3 = to3(D.S0), d3 = to3(D.D), v3 = to3(D.V);
  if (Math.abs(Math.hypot(d3[0] - b3[0], d3[1] - b3[1]) - 7) > 1e-9 || Math.abs(Math.hypot(v3[0] - s3[0], v3[1] - s3[1]) - 8) > 1e-9) bad('R2 π3: trougao nema bazu 7 i visinu 8');
  // Provera egzaktne tangentnosti konturnih izvodnica i vidljivosti luka u π1 i π2
  for (const [plId, v, proj] of [[1, [0,0,1], p=>[p[0],-p[1]]], [2, [0,1,0], p=>[p[0],p[2]]]]) {
    const cv = coneVis(D.S0, D.r, D.h, pl.n, D.e1, D.e2, v);
    if (cv.gens.length !== 2) { bad(`R2 π${plId}: nema 2 konturne izvodnice`); continue; }
    for (const g of cv.gens) {
      const ut = add(mul(D.e1, -Math.sin(g.th)), mul(D.e2, Math.cos(g.th)));
      const p2 = proj(g.pt), v2 = proj(D.V), dp2 = proj(ut);
      if (Math.abs((v2[0] - p2[0]) * dp2[1] - (v2[1] - p2[1]) * dp2[0]) > 1e-9) bad(`R2 π${plId}: izvodnica nije tangenta na elipsu`);
    }
    if (plId === 1 && (!cv.hiddenTh(-HP) || cv.hiddenTh(HP))) bad('R2 π1: pogresna vidljivost luka elipse (B\' treba zaklonjeno, D\' vidljivo)');
    if (plId === 2 && (cv.hiddenTh(-HP) || !cv.hiddenTh(HP))) bad('R2 π2: pogresna vidljivost luka elipse (B″ treba vidljivo, D″ zaklonjeno)');
  }
  console.log('6) R2 "Kupa na β(12;7;7)": r=3.5 dodiruje t1/t2, rotacija SP (h=8), trougao u π3 i tangente/vidljivost elipsi u redu');
}

// 7) tacke.html: tri projekcije tacke i obaranje π1 (oko x) i π3 (oko z) u ravan crteza
{
  const th = fs.readFileSync(path.join(__dirname, '..', 'tacke.html'), 'utf8');
  const T = new Function(th.split('//TACKE-BEGIN')[1].split('//TACKE-END')[0] + '; return {ang,maps,draw2,kvadrant};')();
  let m = { rigid: 0, flat: 0, axis: 0, draw: 0, arc: 0 };
  for (let i = 0; i < 3000; i++) {
    const p = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], [x, y, z] = p, a = rnd(0, HP), b = rnd(0, HP);
    const M = T.maps(a, b), P1 = M.F1(x, y), P3 = M.F3(y, z), M0 = T.maps(0, 0);
    // pre obaranja: projekcije su prave ortogonalne projekcije tacke na z=0, y=0, x=0
    const ok0 = [[M0.F1(x, y), [x, y, 0]], [M0.F2(x, z), [x, 0, z]], [M0.F3(y, z), [0, y, z]]];
    for (const [u, v] of ok0) m.axis = Math.max(m.axis, Math.hypot(...sub(u, v)));
    // obaranje je kruto: rastojanja od ose obaranja i od O se cuvaju, tacke na osi miruju
    m.rigid = Math.max(m.rigid, Math.abs(Math.hypot(P1[1], P1[2]) - Math.abs(y)), Math.abs(P1[0] - x), Math.abs(Math.hypot(P3[0], P3[1]) - Math.abs(y)), Math.abs(P3[2] - z));
    m.axis = Math.max(m.axis, Math.hypot(...sub(M.F1(x, 0), [x, 0, 0])), Math.hypot(...sub(M.F3(0, z), [0, 0, z])));
    // posle obaranja sve lezi u π2 (y=0) i poklapa se sa crtezom
    const F = T.maps(HP, HP), d = T.draw2(p), q1 = F.F1(x, y), q2 = F.F2(x, z), q3 = F.F3(y, z);
    m.flat = Math.max(m.flat, ...[q1, q2, q3, F.F1(0, y), F.F3(y, 0)].map(q => Math.abs(q[1])));
    m.draw = Math.max(m.draw, Math.hypot(q1[0] - d.p1[0], q1[2] - d.p1[1]), Math.hypot(q2[0] - d.p2[0], q2[2] - d.p2[1]), Math.hypot(q3[0] - d.p3[0], q3[2] - d.p3[1]));
    // ordinale: ′ i ″ na istoj vertikali (isto x), ″ i ‴ na istoj vodoravnoj (isto z); Y1 i Y3 na istom krugu oko O
    m.draw = Math.max(m.draw, Math.abs(d.p1[0] - d.p2[0]), Math.abs(d.p2[1] - d.p3[1]));
    m.arc = Math.max(m.arc, Math.abs(Math.hypot(...d.Y1) - Math.hypot(...d.Y3)), Math.abs(d.Y1[1] - d.p1[1]), Math.abs(d.Y3[0] - d.p3[0]));
    const ab = T.ang(1); if (Math.abs(ab.a - HP) > 1e-12 || Math.abs(ab.b - HP) > 1e-12) bad('tacke: obaranje do kraja nije 90°');
  }
  if (Object.values(m).some(v => v > 1e-9)) bad('tacke: odstupanje ' + JSON.stringify(m));
  // znakovi kao na tabli: y>0 → ′ ispod ose x i ‴ levo od ose z; z<0 → ″ ispod ose x
  const d = T.draw2([2, 3, -4]); if (!(d.p1[1] < 0 && d.p3[0] < 0 && d.p2[1] < 0 && d.p1[0] > 0)) bad('tacke: pogresna strana projekcija');
  const kv = [[1, 1, 1, 'I'], [1, -1, 1, 'II'], [1, -1, -1, 'III'], [1, 1, -1, 'IV']];
  for (const [x, y, z, k] of kv) if (T.kvadrant([x, y, z]) !== k) bad('tacke: kvadrant ' + k);
  // tacka D(2; −4; 6) sa table: D′ iznad ose x (4), D″ na visini 6, D‴ desno od ose z (4)
  const D = T.draw2([2, -4, 6]); if (D.p1.join() !== '2,4' || D.p2.join() !== '2,6' || D.p3.join() !== '4,6') bad('tacke: D sa table');
  console.log('7) tacke.html: 3000 tacaka, obaranje π1/π3 kruto, crtez = oborene projekcije, ordinale i luk Y1-Y3 u redu ' + JSON.stringify(m));
}

// 8) prodor.html: prodori prave kroz π1 (z=0), π2 (y=0), π3 (x=0), polozaj na crtezu i kvadranti
{
  const th = fs.readFileSync(path.join(__dirname, '..', 'prodor.html'), 'utf8');
  const T = new Function(th.split('//PRODOR-BEGIN')[1].split('//PRODOR-END')[0] + '; return {prodori,kvadranti,crtezProdora,clipT,draw2};')();
  let m = { naPravoj: 0, uRavni: 0, osa: 0, red: 0 };
  const near0 = v => Math.abs(v) < 1e-9;
  for (let i = 0; i < 5000; i++) {
    const A = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], B = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], d = sub(B, A);
    const PP = T.prodori(A, B), C = T.crtezProdora(A, B);
    PP.forEach((p, i) => {
      if (!p) { bad('prodor: nedostaje P' + (i + 1)); return; }
      // prodor je na pravoj AB i u svojoj ravni
      const Q = [A[0] + p.t * d[0], A[1] + p.t * d[1], A[2] + p.t * d[2]];
      m.naPravoj = Math.max(m.naPravoj, Math.hypot(...sub(Q, p.P)) / Math.max(1, Math.hypot(...p.P)));
      m.uRavni = Math.max(m.uRavni, Math.abs(p.P[[2, 1, 0][i]]));
    });
    // na crtezu: P1″ i P2′ na osi x, P3′ i P3″ na uspravnoj osi, P1‴ na vodoravnoj, P2‴ na uspravnoj; dijagonala = sam prodor
    m.osa = Math.max(m.osa, Math.abs(C['1_2'][1]), Math.abs(C['2_1'][1]), Math.abs(C['3_1'][0]), Math.abs(C['3_2'][0]), Math.abs(C['1_3'][1]), Math.abs(C['2_3'][0]));
    // P1″ lezi na a″ (prava kroz A″, B″), P2′ na a′; ordinala: P1′ i P1″ isto x, P2′ i P2″ isto x
    const dA = T.draw2(A), dB = T.draw2(B), col = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1]));
    m.red = Math.max(m.red, col(dA.p2, dB.p2, C['1_2']) / 50, col(dA.p1, dB.p1, C['2_1']) / 50, col(dA.p1, dB.p1, C['3_1']) / 50, col(dA.p2, dB.p2, C['3_2']) / 50,
      col(dA.p3, dB.p3, C['1_3']) / 50, col(dA.p3, dB.p3, C['2_3']) / 50, Math.abs(C['1_1'][0] - C['1_2'][0]), Math.abs(C['2_1'][0] - C['2_2'][0]));
    // kvadranti: granice su tacno prodori kroz π1 i π2, susedni delovi razliciti
    const KV = T.kvadranti(A, B);
    for (let j = 1; j < KV.length; j++) {
      if (KV[j].k === KV[j - 1].k) bad('prodor: isti kvadrant sa obe strane granice');
      if (!PP.slice(0, 2).some(p => Math.abs(p.t - KV[j].t0) < 1e-9)) bad('prodor: granica kvadranta nije P1 ni P2');
    }
  }
  if (Object.values(m).some(v => v > 1e-6)) bad('prodor: odstupanje ' + JSON.stringify(m));
  // prava sa table: A(2; 5; 8), B(7; 2; 1)
  const PT = T.prodori([2, 5, 8], [7, 2, 1]).map(p => p.P.map(v => Math.round(v * 1000) / 1000).join(';'));
  const ocek = ['7.714;1.571;0', '10.333;0;-3.667', '0;6.2;10.8'];
  if (PT.join('|') !== ocek.join('|')) bad('prodor: tabla ' + PT.join('|'));
  const KT = T.kvadranti([2, 5, 8], [7, 2, 1]).map(s => s.k).join(',');
  if (KT !== 'I,IV,III') bad('prodor: kvadranti table ' + KT);
  // paralelna prava: nema prodora kroz tu ravan
  const par = T.prodori([1, 2, 3], [4, 5, 3]); if (par[0] !== null || !par[1] || !par[2]) bad('prodor: paralelna sa π1');
  // isecanje na kvadrat crteza
  const ct = T.clipT([0, 0, 0], [1, 0, 0], [0, 1], 5); if (!ct || Math.abs(ct[0] + 5) > 1e-12 || Math.abs(ct[1] - 5) > 1e-12) bad('prodor: clipT');
  console.log('8) prodor.html: 5000 pravih, prodori na pravoj i u ravni, ose i ordinale na crtezu, kvadranti; tabla P1(' + PT[0] + ') P2(' + PT[1] + ') P3(' + PT[2] + ') ' + KT + ' ' + JSON.stringify(m));
}

// 9) Oko 1-4: kamera upravno na ravan; projektor tacke se vidi kao tacka, a slika ravni je ista kao njen deo crteza (bez ogledala)
{
  const { eyeView, camScr } = new Function(blk('MATH') + '; return {eyeView,camScr};')();
  let m = { proj: 0, crtez: 0, side: 0 }, N = 3000;
  for (let i = 0; i < N; i++) {
    const base = i % 2 ? 1 : 2;
    const S = { base, A: [rnd(6, 8), base === 1 ? rnd(-4, -1) : rnd(1, 4)], th: rnd(-1.5, 3), B: [rnd(-1, 1), rnd(6, 8)], ps: rnd(-1.5, 1.5) };
    const P = [rnd(0.5, 5), rnd(0.5, 5), rnd(0.5, 5)]; norm(S, [P]); const k = coords(S, P);
    const F = frames(S, 0, 0, 0), G = frames(S, HP, HP, HP);
    const pr = { 1: [k.x, -k.y], 2: [k.x, k.z], 3: [k.t, k.h], 4: [k.r, k.s] };
    for (const pl of [1, 2, 3, 4]) {
      const E = eyeView(S, pl), fn = 'pi' + pl, c = (v) => camScr(v, E.yaw, E.pitch, E.roll);
      const d = c(sub(P, F[fn](...pr[pl])));
      m.proj = Math.max(m.proj, Math.hypot(d[0], d[1]));
      if (d[2] < -1e-9) m.side++; // oko je na strani predmeta: tacka je blize oku od svoje projekcije
      for (const [a, b] of [[1, 0], [0, 1], [2.3, -1.7]]) {
        const s = c(sub(F[fn](a, b), F[fn](0, 0))), g = sub(G[fn](a, b), G[fn](0, 0));
        m.crtez = Math.max(m.crtez, Math.abs(s[0] - g[0]), Math.abs(s[1] - g[2]));
      }
    }
  }
  if (m.proj > 1e-9 || m.crtez > 1e-9 || m.side) bad('oko: ' + JSON.stringify(m));
  console.log('9) Oko 1-4: ' + N + ' polozaja osa, oba lanca; projektor = tacka, slika = crtez ' + JSON.stringify(m));
}

// 10) Put oka: susedna oka = okret 90° oko zajednicke ose (1x2, Kx3, 3x4) bez dodatnog okreta slike; tacka na ekranu klizi upravno na osu (po ordinali)
//     Oka sa zajednickom ravni P (π{3-K}-π3 dele πK, πK-π4 dele π3) = najkraci luk oko normale P, bez zaobilaska; P je za sve vreme prava, rastojanje od P stoji
{
  const { eyeView, camScr, camRows, rowsCam, rotAx, eyeRoute, viewMeta } = new Function(blk('MATH') + '; return {eyeView,camScr,camRows,rowsCam,rotAx,eyeRoute,viewMeta};')();
  const m = { okvir: 0, ugao: 0, okret: 0, kraj: 0, osa: 0, ordinala: 0, ime: 0, putevi: 0, obilazak: 0, ravan: 0, prava: 0, zaobilazno: 0 }, N = 1500;
  const dif = (A, B) => Math.max(...A.map((r, i) => Math.max(...r.map((x, j) => Math.abs(x - B[i][j])))));
  for (let i = 0; i < N; i++) {
    const y = rnd(-4, 4), p = i % 5 === 0 ? (i % 10 ? HP : -HP) : rnd(-HP, HP), r = rnd(-4, 4), R = camRows(y, p, r), C = rowsCam(R);
    m.okvir = Math.max(m.okvir, dif(R, camRows(C.yaw, C.pitch, C.roll)));
    const v = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], s = camScr(v, y, p, r); m.okvir = Math.max(m.okvir, ...R.map((row, j) => Math.abs(dot(row, v) - s[j])));
    const base = i % 2 ? 1 : 2;
    const S = { base, A: [rnd(6, 8), base === 1 ? rnd(-4, -1) : rnd(1, 4)], th: rnd(-1.5, 3), B: [rnd(-1, 1), rnd(6, 8)], ps: rnd(-1.5, 1.5) };
    norm(S, [[1, 1, 1]]);
    const F = frames(S, 0, 0, 0), dirOf = { '1x2': [1, 0, 0], [base + 'x3']: unit(sub(F.pi3(1, 0), F.pi3(0, 0))), '3x4': unit(sub(F.pi4(1, 0), F.pi4(0, 0))) };
    const free = { yaw: -0.6, pitch: 0.42, roll: 0 }, has = { 3: true, 4: true };
    for (const a of [0, 1, 2, 3, 4]) for (const b of [0, 1, 2, 3, 4]) {
      if (a === b) continue;
      const Ea = a ? eyeView(S, a) : free, legs = eyeRoute(S, a, b, camRows(Ea.yaw, Ea.pitch, Ea.roll), has, free); m.putevi++;
      const chain = [3 - base, base, 3, 4];
      const U = n => unit(viewMeta(S, n).v), Ang = (p, q) => Math.acos(Math.max(-1, Math.min(1, dot(U(p), U(q)))));
      const di = Math.abs(chain.indexOf(a) - chain.indexOf(b)), K = base, Dp = 3 - base, pr = [a, b].sort().join('');
      const P = pr === [Dp, 3].sort().join('') ? K : pr === [K, 4].sort().join('') ? 3 : 0;
      if (a && b && legs.length !== (di === 3 ? 2 : 1)) m.ime++;
      if (a && b && di === 1 && legs[0].pl) m.ime++;
      if (a && b && P && (legs[0].pl !== P || Math.abs(legs[0].ang - Ang(a, b)) > 1e-9)) m.zaobilazno++;
      if (a && b && di === 3) { const t = legs.reduce((s, L) => s + L.ang, 0); m.zaobilazno = Math.max(m.zaobilazno, t - Math.min(Ang(a, 3) + Ang(3, b), Ang(a, K) + Ang(K, b)) > 1e-9 ? 1 : 0); }
      for (const L of legs) {
        const Rend = L.Rm.map((row, j) => j < 2 ? rotAx(row, L.R1[2], L.roll) : row);
        m.kraj = Math.max(m.kraj, dif(Rend, L.R1));
        if (!L.from || !L.to) continue;
        if (L.pl) {
          const nP = U(L.pl); m.obilazak++;
          m.ravan = Math.max(m.ravan, Math.hypot(...cross(L.ax, nP)));
          for (const t of [0.2, 0.5, 0.9]) { const R = L.R0.map(row => rotAx(row, L.ax, L.ang * t)); m.prava = Math.max(m.prava, Math.abs(dot(R[2], nP))); }
          const P = [rnd(0, 5), rnd(0, 5), rnd(0, 5)], a0 = dot(P, L.ax);
          for (const t of [0.2, 0.5, 0.9]) {
            const R = L.R0.map(row => rotAx(row, L.ax, L.ang * t)), sp = [dot(R[0], P), dot(R[1], P)], sa = [dot(R[0], L.ax), dot(R[1], L.ax)];
            m.ordinala = Math.max(m.ordinala, Math.abs(sp[0] * sa[0] + sp[1] * sa[1] - a0), Math.abs(Math.hypot(...sa) - 1));
          }
          continue;
        }
        if (!L.name) { m.ime++; continue; }
        m.ugao = Math.max(m.ugao, Math.abs(L.ang - HP)); m.okret = Math.max(m.okret, Math.abs(L.roll));
        m.osa = Math.max(m.osa, Math.hypot(...cross(L.ax, dirOf[L.name])));
        const P = [rnd(0, 5), rnd(0, 5), rnd(0, 5)], a0 = dot(P, L.ax);
        for (const t of [0.2, 0.5, 0.9]) {
          const R = L.R0.map(row => rotAx(row, L.ax, L.ang * t)), sp = [dot(R[0], P), dot(R[1], P)], sa = [dot(R[0], L.ax), dot(R[1], L.ax)];
          m.ordinala = Math.max(m.ordinala, Math.abs(sp[0] * sa[0] + sp[1] * sa[1] - a0), Math.abs(Math.hypot(...sa) - 1));
        }
      }
    }
  }
  if (m.okvir > 1e-9 || m.ugao > 1e-9 || m.okret > 1e-9 || m.kraj > 1e-9 || m.osa > 1e-9 || m.ordinala > 1e-9 || m.ime || m.ravan > 1e-9 || m.prava > 1e-9 || m.zaobilazno || !m.obilazak) bad('put oka: ' + JSON.stringify(m));
  console.log('10) Put oka: ' + m.putevi + ' puteva; susedna oka = 90° oko zajednicke ose, bez okreta slike; tacka klizi po ordinali; oka sa zajednickom ravni obilaze oko njene normale (ravan ostaje prava), bez zaobilaska ' + JSON.stringify(m));
}

// 11) vezba-9.html: presek kose piramide ravni T(10; 9; 5), obaranje oko t1, prave duzine i mreza
{
  const th = fs.readFileSync(path.join(__dirname, '..', 'vezba-9.html'), 'utf8');
  const Q = new Function(th.split('//V9-BEGIN')[1].split('//V9-END')[0] + '; return {A,B,C,V,T,level,cut,aux,fold,folded,Tz0,horiz,affin,rot,edges,secPV,faces,faceVis,edgeVis,EDGES,net};')();
  const e = 1e-9, d2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), onT1 = p => Math.abs(p[0] / 10 + p[1] / 9 - 1);
  let m = { ravan: 0, aux: 0, obaranje: 0, afinitet: 0, horiz: 0, rot: 0, mreza: 0 };
  const base = [Q.A, Q.B, Q.C];
  Q.cut.forEach((c, i) => {
    m.ravan = Math.max(m.ravan, Math.abs(Q.level(c.Q) - 1)); if (!(c.t > 0 && c.t < 1)) bad('v9: prodor van ivice');
    const a = Q.aux[i], P = base[i];
    // 1 je na t2 i na P''V'', K na t1; I' lezi na pravoj 1'K'
    const crs = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    m.aux = Math.max(m.aux, Math.abs(a.k[0] / 10 + a.k[2] / 5 - 1), Math.abs(crs([P[0], P[2]], [Q.V[0], Q.V[2]], [a.k[0], a.k[2]])), onT1(a.K), Math.abs(crs([a.k[0], 0], [a.K[0], a.K[1]], c.Q)));
  });
  // oborena slika je podudarna preseku; afinitetni parovi se seku na t1; t2° i horizontala
  for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) m.obaranje = Math.max(m.obaranje, Math.abs(d2(Q.folded[i], Q.folded[j]) - Math.hypot(...Q.cut[i].Q.map((v, k) => v - Q.cut[j].Q[k]))));
  Q.affin.forEach(p => m.afinitet = Math.max(m.afinitet, onT1(p)));
  Q.folded.forEach((p, i) => { const s = Q.cut[i].Q, v = [p[0] - s[0], p[1] - s[1]]; m.afinitet = Math.max(m.afinitet, Math.abs(v[0] * 10 - v[1] * 9) / Math.hypot(...v)); }); // spojnica ⊥ t1, tj. u pravcu (9; 10)
  m.obaranje = Math.max(m.obaranje, Math.abs(d2(Q.Tz0, [10, 0]) - Math.hypot(10, 5)), Math.abs(Q.Tz0[0] * 10 - Q.Tz0[1] * 9) / 10);
  { const I = Q.cut[0].Q, h = Q.horiz(I), dir = [-10, 9];
    m.horiz = Math.max(Math.abs(h.N2[1] - I[2]), Math.abs(d2(h.N0, [10, 0]) - Math.hypot(10 - h.N2[0], h.N2[1])), Math.abs((Q.folded[0][0] - h.N0[0]) * dir[1] - (Q.folded[0][1] - h.N0[1]) * dir[0]) / Math.hypot(...dir), Math.abs(h.N1[1]), Math.abs((h.N1[0] - I[0]) * 9 + (h.N1[1] - I[1]) * 10)); } // h' || t1
  // rotacija oko ose kroz V ⊥ π1: V''Ar'' = prava duzina, Ir'' na visini I
  Q.rot.forEach((r, i) => { m.rot = Math.max(m.rot, Math.abs(Math.hypot(r.R[0] - Q.V[0], Q.V[2]) - r.L), Math.abs(r.Qr[2] - Q.cut[i].Q[2]), Math.abs(Math.hypot(r.Qr[0] - Q.V[0], r.Qr[2] - Q.V[2]) - r.VQ)); });
  const n = Q.net, E = Q.edges;
  m.mreza = Math.max(...[[n.V, n.A1, E.VA], [n.V, n.B, E.VB], [n.V, n.C, E.VC], [n.V, n.A2, E.VA], [n.A1, n.B, E.AB], [n.B, n.C, E.BC], [n.C, n.A2, E.CA], [n.B, n.Ab, E.AB], [n.C, n.Ab, E.CA],
    [n.I1, n.II, Q.secPV[0]], [n.II, n.III, Q.secPV[1]], [n.III, n.I2, Q.secPV[2]]].map(([p, q, L]) => Math.abs(d2(p, q) - L)));
  const sd = (o, p, q) => Math.sign((p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]));
  if (sd(n.B, n.C, n.V) === sd(n.B, n.C, n.Ab)) bad('v9: osnova u mrezi preklapa bocnu stranu');
  // vidljivost: centar strane pomeren ka oku izlazi iz piramide ako i samo ako je strana vidljiva
  const P4 = [Q.A, Q.B, Q.C, Q.V], inside = p => Q.faces.every(F => { const a = P4[F.f[0]]; return F.n.reduce((s, v, k) => s + v * (p[k] - a[k]), 0) < 0; });
  for (const view of [1, 2]) Q.faces.forEach((F, fi) => { const c = F.f.map(i => P4[i]).reduce((s, p) => s.map((v, k) => v + p[k] / 3), [0, 0, 0]), w = view === 1 ? [0, 0, 1] : [0, 1, 0];
    let hit = false; for (let t = 1e-3; t < 20; t += 1e-3) if (inside(c.map((v, k) => v + w[k] * t))) { hit = true; break; }
    const front = F.n[view === 1 ? 2 : 1] > 0; if (Q.faceVis(fi, view) !== (front && !hit)) bad('v9: vidljivost strane ' + fi + ' u π' + view); });
  if (!(Q.faceVis(2, 1) === false && Q.faceVis(1, 2) === false && Q.faceVis(1, 1) && Q.faceVis(3, 1))) bad('v9: ocekivana vidljivost (π1: VBC skrivena, π2: VAB skrivena)');
  const ref = [[Q.cut[0].Q, [3.45, 2.75, 1.75]], [Q.cut[1].Q, [6.33, 1.82, 0.82]], [Q.cut[2].Q, [3.45, 5.09, 0.45]]];
  for (const [a, b] of ref) if (a.some((v, k) => Math.abs(v - b[k]) > 0.006)) bad('v9: kontrolne vrednosti preseka');
  if (Math.abs(Q.cut[0].Q[0] - Q.cut[2].Q[0]) > e) bad('v9: I i III nemaju isto x');
  if (Object.values(m).some(v => v > 1e-9)) bad('v9: odstupanje ' + JSON.stringify(m));
  console.log('11) vezba-9.html: prodori, pomocne ravni ⊥π2, obaranje (afinitet na t1, horizontala), rotacija do prave duzine, mreza (12 duzina) i vidljivost u redu ' + JSON.stringify(m));
}

// 12) vezba-4.html: lanac 2x3 -> 3x4 -> 4x5 je prava ortogonalna projekcija; vidljivost = zrak kroz telo
{
  const th = fs.readFileSync(path.join(__dirname, '..', 'vezba-4.html'), 'utf8');
  const W4 = new Function(th.split('//V4-BEGIN')[1].split('//V4-END')[0] + '; return {planes,edgeRuns,VX,EDG,ANG0,inSolid};')();
  let m = { orto: 0, ordinala: 0, rastojanje: 0, strana: 0, upravne: 0, vid: 0, uzoraka: 0 };
  const sets = [W4.ANG0]; for (let i = 0; i < 40; i++) sets.push({ 3: rnd(-180, 180), 4: rnd(-180, 180), 5: rnd(-180, 180) });
  sets.forEach((ang, si) => {
    const P = W4.planes(ang), O = [0, 0, 0], ex = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const lin = pl => { const o = pl.img(O); return ex.map(v => { const q = pl.img(v); return [q[0] - o[0], q[1] - o[1]]; }); };
    const grad = pl => ex.map(v => pl.close(v) - pl.close(O));
    for (const n of [1, 2, 3, 4, 5]) {
      const pl = P[n], Lm = lin(pl), r0 = Lm.map(c => c[0]), r1 = Lm.map(c => c[1]), w = grad(pl);
      m.orto = Math.max(m.orto, Math.abs(dot(r0, r0) - 1), Math.abs(dot(r1, r1) - 1), Math.abs(dot(r0, r1)), Math.abs(dot(w, w) - 1), Math.abs(dot(w, r0)), Math.abs(dot(w, r1)));
      if (n >= 3) {
        m.upravne = Math.max(m.upravne, Math.abs(dot(w, grad(P[pl.k]))));
        for (const v of W4.VX) { const a = P[pl.k].img(v), b = pl.img(v), u = pl.u, nu = pl.nu, sk = (a[0] - pl.o[0]) * nu[0] + (a[1] - pl.o[1]) * nu[1], sn = (b[0] - pl.o[0]) * nu[0] + (b[1] - pl.o[1]) * nu[1];
          m.ordinala = Math.max(m.ordinala, Math.abs((b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1]));
          m.rastojanje = Math.max(m.rastojanje, Math.abs(sn - pl.h(v)));
          if (!(sk < 0 && sn > 0)) m.strana++; }
      }
      if (si < 6) { // vidljivost: uzorak ivice je skriven ako zrak ka oku prolazi kroz telo
        const runs = W4.edgeRuns(pl, 60);
        for (const e of runs) for (const r of e.runs) { if (r.t1 - r.t0 < 0.05) continue; const t = (r.t0 + r.t1) / 2, A = W4.VX[e.a], B = W4.VX[e.b], q = A.map((v, k) => v + (B[k] - v) * t);
          let hit = false; for (let s = 0.01; s < 25; s += 0.01) if (W4.inSolid(q.map((v, k) => v + w[k] * s))) { hit = true; break; }
          m.uzoraka++; if (hit !== r.hid) m.vid++; }
      }
    }
  });
  if (m.orto > 1e-9 || m.ordinala > 1e-9 || m.rastojanje > 1e-9 || m.upravne > 1e-9 || m.strana || m.vid) bad('vezba-4: ' + JSON.stringify(m));
  // pi1 sa lista: rebro ispod ploce je isprekidano, kontura puna; telo je 1 cm od F (zadnja strana y = 1)
  const r1 = W4.edgeRuns(W4.planes(W4.ANG0)[1]), dashed = r1.filter(e => e.runs.some(r => r.hid)).map(e => e.a + '-' + e.b).sort();
  if (dashed.join() !== ['2-10', '3-11', '4-12', '5-13'].sort().join()) bad('vezba-4: π1 isprekidane ' + dashed.join());
  if (Math.min(...W4.VX.map(v => v[1])) !== 1) bad('vezba-4: telo nije 1 cm od F');
  console.log('12) vezba-4.html: ' + sets.length + ' kompleta uglova, π1-π5 ortogonalne, π3⊥π2, π4⊥π3, π5⊥π4, ordinale ⊥ osi, rastojanje iz zamenjene projekcije, vidljivost = zrak kroz telo ' + JSON.stringify(m));
}

// 13) vezba-9.html 3D: obaranje, rotacija i rasklapanje u prostoru zavrsavaju tacno u tackama 2D crteza
{
  const th = fs.readFileSync(path.join(__dirname, '..', 'vezba-9.html'), 'utf8');
  const Q = new Function(th.split('//V9-BEGIN')[1].split('//V9-END')[0] + '; return {A,B,C,V,cut,folded,Tz0,rot,net,fold3,rot3,unfold3,TX,TY,TZ,sub,cross,dot,len};')();
  const d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] || 0) - (q[2] || 0)), d2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const m = { obaranje: 0, sarka: 0, krut: 0, rotacija: 0, ravna: 0, mreza: 0, sredina: 0 };
  // obaranje: Tz -> Tz0, I..III -> I0..III0 u π1, tacke na t1 miruju, rastojanja se cuvaju za svako s
  m.obaranje = Math.max(d3(Q.fold3(Q.TZ, 1), [Q.Tz0[0], Q.Tz0[1], 0]), ...Q.cut.map((c, i) => d3(Q.fold3(c.Q, 1), [Q.folded[i][0], Q.folded[i][1], 0])));
  m.sarka = Math.max(d3(Q.fold3(Q.TX, .37), Q.TX), d3(Q.fold3(Q.TY, .81), Q.TY));
  for (const s of [.2, .5, .9]) m.krut = Math.max(m.krut, Math.abs(d3(Q.fold3(Q.cut[0].Q, s), Q.fold3(Q.cut[2].Q, s)) - d3(Q.cut[0].Q, Q.cut[2].Q)));
  // obaranje ide preko gornje strane (z > 0) u toku, a ne kroz pod
  if (!(Q.fold3(Q.TZ, .5)[2] > 0)) bad('v9-3D: obaranje prolazi ispod poda');
  // rotacija oko ose kroz V: kraj = Ar, I -> Ir, visina se cuva
  [Q.A, Q.B, Q.C].forEach((P, i) => { const R = Q.rot[i]; m.rotacija = Math.max(m.rotacija, d3(Q.rot3(P, 1), R.R), d3(Q.rot3(Q.cut[i].Q, 1), R.Qr), Math.abs(Q.rot3(Q.cut[i].Q, .4)[2] - Q.cut[i].Q[2])); });
  // rasklapanje: na kraju svih 10 tacaka su u jednoj ravni i sve medjusobne duzine su kao u 2D mrezi
  const u = Q.unfold3(1, 1), K = ['V', 'A1', 'B', 'C', 'A2', 'Ab', 'I1', 'II', 'III', 'I2'];
  const nrm = Q.cross(Q.sub(u.B, u.V), Q.sub(u.C, u.V)), nl = Q.len(nrm);
  K.forEach(k => m.ravna = Math.max(m.ravna, Math.abs(Q.dot(nrm, Q.sub(u[k], u.V)) / nl)));
  for (const a of K) for (const b of K) m.mreza = Math.max(m.mreza, Math.abs(d3(u[a], u[b]) - d2(Q.net[a], Q.net[b])));
  // u toku rasklapanja strane ostaju krute (VA i AB ne menjaju duzinu)
  const h = Q.unfold3(.5, .5); m.sredina = Math.max(Math.abs(d3(h.V, h.A1) - d3(Q.V, Q.A)), Math.abs(d3(h.A1, h.B) - d3(Q.A, Q.B)), Math.abs(d3(h.Ab, h.C) - d3(Q.A, Q.C)));
  if (Object.values(m).some(v => v > 1e-9)) bad('v9-3D: odstupanje ' + JSON.stringify(m));
  for (const k of ['WHY', 'HINT']) { const n = (th.split('const ' + k + '=[')[1] || '').split('];')[0].split(/^ '/m).length - 1; if (n !== 11) bad('v9: ' + k + ' ima ' + n + ' stavki umesto 11'); }
  { const t4 = fs.readFileSync(path.join(__dirname, '..', 'vezba-4.html'), 'utf8'), w = JSON.parse(t4.split('const WHY4=')[1].split(';\n')[0]), n = (t4.split('const steps=[')[1].split('\n];')[0].match(/^ \{t:/gm) || []).length; if (w.length !== n) bad('vezba-4: Zasto ' + w.length + ' a koraka ' + n); }
  console.log('13) vezba-9.html 3D: obaranje oko t1 (sarka miruje, krut pokret), rotacija oko ose kroz V, rasklapanje mreze (10 tacaka u ravni, 45 duzina = 2D mreza); Zasto i 3D opis za svih 11 koraka ' + JSON.stringify(m));
}

// 14) vezba-4.html 3D: ravni π3..π5 u prostoru su upravne na ravan koja ostaje; obaranje oko ose spusta svaku sliku tacno u tacku lista
{
  const th = fs.readFileSync(path.join(__dirname, '..', 'vezba-4.html'), 'utf8');
  const W = new Function(th.split('//V4-BEGIN')[1].split('//V4-END')[0] + '; return {planes,frames3,img3,foot3,foldPt,VX,ANG0,dt3,b3,a3,m3,cr3};')();
  const m = { okvir: 0, upravne: 0, osa: 0, zrak: 0, list: 0, obaranje: 0, sarka: 0, krut: 0, pravougaonik: 0, kompleta: 0 };
  const d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), d2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const sets = [W.ANG0]; for (let i = 0; i < 60; i++) sets.push({ 3: rnd(-180, 180), 4: rnd(-180, 180), 5: rnd(-180, 180) });
  for (const ang of sets) {
    const P = W.planes(ang), F = W.frames3(P); m.kompleta++;
    // list ravni k iz tacke u prostoru (inverz okvira)
    const sheetOf = (k, X) => { const f = F[k], p = P[k], t = W.dt3(W.b3(X, f.O), f.U), h = W.dt3(W.b3(X, f.O), f.E); return [p.o[0] + p.u[0] * t + p.nu[0] * h, p.o[1] + p.u[1] * t + p.nu[1] * h]; };
    for (const n of [1, 2, 3, 4, 5]) {
      const f = F[n], p = P[n];
      m.okvir = Math.max(m.okvir, Math.abs(W.dt3(f.U, f.U) - 1), Math.abs(W.dt3(f.E, f.E) - 1), Math.abs(W.dt3(f.N, f.N) - 1), Math.abs(W.dt3(f.U, f.E)), Math.abs(W.dt3(f.U, f.N)), Math.abs(W.dt3(f.E, f.N)));
      for (const v of W.VX) {
        const X = W.img3(f, v), r = W.b3(v, X);
        m.zrak = Math.max(m.zrak, Math.abs(W.dt3(r, f.U)), Math.abs(W.dt3(r, f.E)));         // zrak je upravan na ravan
        m.list = Math.max(m.list, d2(sheetOf(n, X), p.img(v)));                                // 3D slika = tacka lista
      }
      if (n === 2) continue;
      const k = f.k, fk = F[k];
      m.upravne = Math.max(m.upravne, Math.abs(W.dt3(f.N, fk.N)));                             // πn ⊥ πk
      m.osa = Math.max(m.osa, Math.abs(W.dt3(W.b3(f.O, fk.O), fk.N)), Math.abs(W.dt3(f.U, fk.N))); // osa lezi u πk
      for (const v of W.VX) {
        const X = W.img3(f, v), Y = W.foldPt(f, X, 1);
        m.obaranje = Math.max(m.obaranje, Math.abs(W.dt3(W.b3(Y, fk.O), fk.N)), d2(sheetOf(k, Y), p.img(v)));   // oborena slika lezi u πk, tacno na listu
        m.sarka = Math.max(m.sarka, d3(W.foldPt(f, W.foot3(f, v), .43), W.foot3(f, v)));                     // osa miruje
        m.krut = Math.max(m.krut, Math.abs(d3(W.foldPt(f, X, .6), W.foot3(f, v)) - d3(X, W.foot3(f, v))));
        // teme, slika u πk, podnozje na osi i slika u πn cine pravougaonik: |podnozje-slika_n| = |teme-slika_k|
        const Xk = W.img3(fk, v), Fo = W.foot3(f, v);
        m.pravougaonik = Math.max(m.pravougaonik, Math.abs(d3(Fo, X) - d3(v, Xk)), Math.abs(d3(Fo, Xk) - d3(v, X)), Math.abs(W.dt3(W.b3(X, Fo), W.b3(Xk, Fo))));
      }
    }
  }
  m.kompleta = 0;
  if (Object.values(m).some(v => v > 1e-9)) bad('v4-3D: odstupanje ' + JSON.stringify(m));
  { const t4 = th, n = (t4.split('const steps=[')[1].split('\n];')[0].match(/^ \{t:/gm) || []).length, h = JSON.parse(t4.split('const HINT4=')[1].split(';\n')[0]); if (h.length !== n) bad('vezba-4: HINT4 ' + h.length + ' a koraka ' + n); }
  console.log('14) vezba-4.html 3D: ' + sets.length + ' kompleta uglova; π1..π5 kao okviri u prostoru, πn ⊥ πk, osa u πk, zrak ⊥ ravni, 3D slika = tacka lista, obaranje oko ose spusta sliku tacno na list (osa miruje, krut pokret), pravougaonik teme–slike–podnozje ' + JSON.stringify(m));
}

// 15) zajednicki red "Oblast" na svakoj stranici; Vezba 9 prodor AV u 5 poteza
{
  const root = path.join(__dirname, '..'), oj = fs.readFileSync(path.join(root, 'oblasti.js'), 'utf8');
  const hrefs = [...oj.matchAll(/\['([a-z0-9-]+\.html)(#[^']*)?', '/g)].map(m => m[1]);
  if (hrefs.length !== 8) bad('oblasti: ' + hrefs.length + ' linkova umesto 8');
  for (const h of new Set(hrefs)) if (!fs.existsSync(path.join(root, h))) bad('oblasti: nema fajla ' + h);
  const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== 'index.html');
  for (const f of pages) { const s = fs.readFileSync(path.join(root, f), 'utf8'); if (!s.includes('<div id="oblasti"></div><script src="oblasti.js"></script>')) bad('oblasti: ' + f + ' nema red'); }
  const ix = fs.readFileSync(path.join(root, 'index.html'), 'utf8').split('id="gSec"')[1].split('</div>')[0];
  for (const h of new Set(hrefs)) if (h !== 'index.html' && !ix.includes('href="' + h + '"')) bad('index: red Oblast nema ' + h);
  const v9 = fs.readFileSync(path.join(root, 'vezba-9.html'), 'utf8'), n = (v9.split('const PK=[')[1] || '').split(']];')[0].split(/^ \['/m).length - 1;
  if (n !== 5) bad('v9: prodor AV ima ' + n + ' poteza umesto 5');
  console.log('15) oblasti.js: ' + hrefs.length + ' linkova, ' + pages.length + ' stranica + index imaju isti red; vezba-9 prodor AV u ' + n + ' poteza');
}

// 16) prodor.html: podrazumevano se crta potez po potez (#p=0 = sve odjednom), red koraka nosi pod-korake k.s, tekuci potez je prvi u kartici
{
  const s = fs.readFileSync(path.join(__dirname, '..', 'prodor.html'), 'utf8');
  if (!s.includes("st.rd=h.get('p')!=='0'")) bad('prodor: crtanje redom nije podrazumevano');
  if (!s.includes('class="pz ') || !s.includes('t.dataset.s!==undefined)setS(')) bad('prodor: nema pod-koraka u redu koraka');
  if (!s.includes('uRedu?redomHTML()+')) bad('prodor: tekuci potez nije na vrhu kartice');
  console.log('16) prodor.html: podrazumevano potez po potez, pod-koraci k.s u redu koraka, tekuci potez na vrhu kartice');
}

// 17) zum.js: zum i pomeranje 2D crteza na vezbama — pogled uvek unutar crteza, isti odnos strana, tacka pod prstom miruje, „Ceo crtež“ = polazni viewBox
{
  const e0 = fail, zs = fs.readFileSync(path.join(__dirname, '..', 'zum.js'), 'utf8');
  const Z = new Function(zs.split('//ZUM-MATH-BEGIN')[1].split('//ZUM-MATH-END')[0] + '; return {KMAX,fit,toView,zoomAt,panBy};')();
  const m = { unutra: 0, odnos: 0, tacka: 0, pan: 0, slobodnih: 0 }, N = 6000, EPS = 1e-9;
  for (let i = 0; i < N; i++) {
    const B = [rnd(-20, 5), rnd(-60, 5), rnd(8, 100), rnd(8, 100)];
    let r = B.slice();
    for (let j = 0; j < 6; j++) {
      const fx = Math.random(), fy = Math.random(), f = rnd(.4, 3), px = r[0] + fx * r[2], py = r[1] + fy * r[3];
      const q = j % 2 ? Z.panBy(B, r, rnd(-.6, .6), rnd(-.6, .6)) : Z.zoomAt(B, r, f, fx, fy);
      m.unutra = Math.max(m.unutra, B[0] - q[0], B[1] - q[1], q[0] + q[2] - B[0] - B[2], q[1] + q[3] - B[1] - B[3]);
      m.odnos = Math.max(m.odnos, Math.abs(q[3] / q[2] - B[3] / B[2]));
      if (q[2] > B[2] * (1 + 1e-12) || q[2] < B[2] / Z.KMAX * (1 - 1e-12)) bad('zum van granica 1..' + Z.KMAX + ': ' + B[2] / q[2]);
      // pogled koji ne dodiruje ivicu crteza nije pomeren stezanjem: tacka pod prstom mora ostati ista
      const slobodan = q[0] > B[0] + EPS && q[1] > B[1] + EPS && q[0] + q[2] < B[0] + B[2] - EPS && q[1] + q[3] < B[1] + B[3] - EPS;
      if (!(j % 2) && slobodan) { m.slobodnih++; m.tacka = Math.max(m.tacka, Math.abs(q[0] + fx * q[2] - px), Math.abs(q[1] + fy * q[3] - py)); }
      r = q;
    }
    // pomeranje tamo pa nazad vraca isti pogled kad nema stezanja; pun pogled se ne moze pomeriti
    const k = Z.zoomAt(B, B, 4, .5, .5), d = [rnd(-.3, .3), rnd(-.3, .3)], a = Z.panBy(B, Z.panBy(B, k, d[0], d[1]), -d[0], -d[1]);
    m.pan = Math.max(m.pan, ...a.map((v, n) => Math.abs(v - k[n])), ...Z.panBy(B, B, d[0], d[1]).map((v, n) => Math.abs(v - B[n])));
    const v = Z.toView(k), back = Z.fit(B, v); if (back.some((x, n) => Math.abs(x - k[n]) > 1e-9)) bad('fit(toView(r)) != r');
    if (Z.zoomAt(B, k, 1 / 1000, .3, .7).some((x, n) => Math.abs(x - B[n]) > 1e-9)) bad('umanjenje do kraja ne vraca ceo crtez');
  }
  if (m.unutra > 1e-9) bad('pogled izlazi van crteza: ' + m.unutra);
  if (m.odnos > 1e-9) bad('odnos strana pogleda se menja: ' + m.odnos);
  if (m.tacka > 1e-9) bad('tacka pod prstom se pomera pri zumu: ' + m.tacka);
  if (m.pan > 1e-9) bad('pomeranje nije povratno: ' + m.pan);
  if (m.slobodnih < N) bad('premalo slobodnih pogleda za proveru tacke: ' + m.slobodnih);
  const need = { 'vezba-9.html': ['list', 'mreza'], 'vezba-4.html': ['list', 'akso'], 'vezba-5.html': ['list'] };
  for (const [f, keys] of Object.entries(need)) {
    const h = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    if (!h.includes('<script src="zum.js"></script>')) bad(f + ': ne ucitava zum.js');
    for (const k of keys) if (!h.includes('<svg data-zum="' + k + '"')) bad(f + ': crtez bez data-zum="' + k + '"');
    if (/ZOOM|figure\.zoom/.test(h)) bad(f + ': ostao stari prekidac uvecanja');
  }
  for (const t of ['data-z="-"', 'data-z="+"', 'data-z="0"', 'Ceo crtež', "'wheel'", "'pointerdown'", "'dblclick'", 'touch-action:pan-y', 'passive: false']) if (!zs.includes(t)) bad('zum.js: nedostaje ' + t);
  if (fail === e0) console.log('17) zum.js: ' + N + ' crteza x 6 poteza; pogled unutar crteza, odnos strana isti, zum 1-' + Z.KMAX + 'x, tacka pod prstom miruje (' + m.slobodnih + ' slobodnih pogleda), pomeranje povratno; vezba-9/4/5 ucitavaju zum.js ' + JSON.stringify(m));
}

// 18) vezba-5.html: piramida sa osnovom u π2, ravan T(19; 7; 12): prodori, pomocne ravni ⊥π1, vidljivost, obaranje oko t1 (list i 3D)
{
  const th = fs.readFileSync(path.join(__dirname, '..', 'vezba-5.html'), 'utf8');
  const Q = new Function(th.split('//V5-BEGIN')[1].split('//V5-END')[0] + '; return {S,T,base,P5,level,cut,aux,fold,folded,Tz0,horiz,affin,secPV,faces,faceVis,edgeVis,EDGES,secFace,fold3,TX,TY,TZ};')();
  const d2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] || 0) - (q[2] || 0));
  const onT1 = p => Math.abs(p[0] / 19 + p[1] / 7 - 1), crs = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const m = { ravan: 0, aux: 0, obaranje: 0, afinitet: 0, horiz: 0, trougao: 0, prostor: 0, sarka: 0, krut: 0 };
  if (Q.base.some(p => p[1] !== 0)) bad('v5: osnova nije u π2');
  Q.cut.forEach((c, i) => {
    m.ravan = Math.max(m.ravan, Math.abs(Q.level(c.Q) - 1)); if (!(c.t > 0 && c.t < 1)) bad('v5: prodor van ivice');
    const a = Q.aux[i], P = Q.base[i], S = Q.S;
    // K je na podu, na t1 i na P'S'. Tacka k je na zidu, na t2 i na drugom tragu (⊥ x kroz P'). Prodor: Q'' na pravoj k''K'', Q' na P'S'.
    m.aux = Math.max(m.aux, onT1(a.K), Math.abs(a.K[2]), Math.abs(crs([P[0], P[1]], [S[0], S[1]], a.K)), Math.abs(a.k[0] / 19 + a.k[2] / 12 - 1), Math.abs(a.k[1]), Math.abs(a.k[0] - P[0]),
      Math.abs(crs([a.k[0], a.k[2]], [a.K[0], 0], [c.Q[0], c.Q[2]])), Math.abs(crs([P[0], P[1]], [S[0], S[1]], c.Q)));
  });
  // oborena slika je podudarna preseku (svih 6 rastojanja); spojnice ⊥ t1; afinitetni parovi se seku na t1
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) m.obaranje = Math.max(m.obaranje, Math.abs(d2(Q.folded[i], Q.folded[j]) - d3(Q.cut[i].Q, Q.cut[j].Q)));
  for (let i = 0; i < 4; i++) m.obaranje = Math.max(m.obaranje, Math.abs(d2(Q.folded[i], Q.folded[(i + 1) % 4]) - Q.secPV[i]));
  Q.affin.forEach(p => m.afinitet = Math.max(m.afinitet, onT1(p) / Math.max(1, Math.hypot(...p) / 20)));
  Q.folded.forEach((p, i) => { const s = Q.cut[i].Q, v = [p[0] - s[0], p[1] - s[1]]; m.afinitet = Math.max(m.afinitet, Math.abs(v[0] * 19 - v[1] * 7) / Math.hypot(...v)); });
  m.obaranje = Math.max(m.obaranje, Math.abs(d2(Q.Tz0, [19, 0]) - Math.hypot(19, 12)), Math.abs(Q.Tz0[0] * 19 - Q.Tz0[1] * 7) / 20, Math.abs(Q.Tz0[0] - 7), Math.abs(Q.Tz0[1] - 19));
  // horizontala za svaku tacku: N' na osi x, h' || t1, N'' na visini tacke, |TxN0| = |TxN''|, oborena tacka na h0 || t1
  Q.cut.forEach((c, i) => { const I = c.Q, h = Q.horiz(I), dir = [-19, 7];
    m.horiz = Math.max(m.horiz, Math.abs(h.N1[1]), Math.abs((h.N1[0] - I[0]) * 7 + (h.N1[1] - I[1]) * 19), Math.abs(h.N2[1] - I[2]), Math.abs(d2(h.N0, [19, 0]) - Math.hypot(19 - h.N2[0], h.N2[1])),
      Math.abs((Q.folded[i][0] - h.N0[0]) * dir[1] - (Q.folded[i][1] - h.N0[1]) * dir[0]) / Math.hypot(...dir));
    // provera lenjirom iz teksta: rastojanje sarka–oborena tacka = hipotenuza (rastojanje tlocrta od sarke, visina z)
    const f = Q.fold(I); m.trougao = Math.max(m.trougao, Math.abs(d2(f.H, f.P0) - Math.hypot(d2(f.H, I), I[2])), onT1(f.H)); });
  // 3D: obaranje oko t1 zavrsava u tackama lista, sarka miruje, pokret je krut i ide iznad poda
  m.prostor = Math.max(d3(Q.fold3(Q.TZ, 1), [Q.Tz0[0], Q.Tz0[1], 0]), ...Q.cut.map((c, i) => d3(Q.fold3(c.Q, 1), [Q.folded[i][0], Q.folded[i][1], 0])));
  m.sarka = Math.max(d3(Q.fold3(Q.TX, .37), Q.TX), d3(Q.fold3(Q.TY, .81), Q.TY));
  for (const s of [.2, .5, .9]) m.krut = Math.max(m.krut, Math.abs(d3(Q.fold3(Q.cut[0].Q, s), Q.fold3(Q.cut[2].Q, s)) - d3(Q.cut[0].Q, Q.cut[2].Q)));
  if (!(Q.fold3(Q.TZ, .5)[2] > 0)) bad('v5-3D: obaranje prolazi ispod poda');
  // vidljivost: centar strane pomeren ka oku izlazi iz piramide ako i samo ako je strana vidljiva
  const inside = p => Q.faces.every(F => { const a = Q.P5[F.f[0]]; return F.n.reduce((s, v, k) => s + v * (p[k] - a[k]), 0) < 0; });
  for (const view of [1, 2]) Q.faces.forEach((F, fi) => { const c = F.f.map(i => Q.P5[i]).reduce((s, p) => s.map((v, k) => v + p[k] / F.f.length), [0, 0, 0]), w = view === 1 ? [0, 0, 1] : [0, 1, 0];
    let hit = false; for (let t = 1e-3; t < 30; t += 1e-3) if (inside(c.map((v, k) => v + w[k] * t))) { hit = true; break; }
    const front = F.n[view === 1 ? 2 : 1] > 1e-12; if (Q.faceVis(fi, view) !== (front && !hit)) bad('v5: vidljivost strane ' + fi + ' u π' + view); });
  const hid = v => Q.EDGES.filter(e => !Q.edgeVis(e, v)).map(e => e.join('-')).join(), sec = v => Q.secFace.map(f => Q.faceVis(f, v) ? 1 : 0).join('');
  if (hid(2) !== '0-1,1-2,4-1' || hid(1) !== '2-3,3-0,4-3' || sec(2) !== '0011' || sec(1) !== '1100') bad('v5: ocekivana vidljivost (π2 skriva AB, BC, SB; π1 skriva SD) ' + hid(2) + ' | ' + hid(1) + ' | ' + sec(2) + ' ' + sec(1));
  // tekst poteza „Šta se vidi“ mora da kaze isto sto i racun
  if (!th.includes('isprekidaj <span class="hl">A″B″, B″C″, S″B″</span> i stranice I″II″ i II″III″') || !th.includes('isprekidaj <span class="hl">S′D′</span> i stranice III′IV′ i IV′I′')) bad('v5: tekst vidljivosti ne odgovara racunu');
  const ref = [[3.52, 1.76, 6.76], [7.19, 0.19, 7.14], [11.38, 0.89, 3.28], [6.59, 2.29, 3.92]];
  Q.cut.forEach((c, i) => { if (c.Q.some((v, k) => Math.abs(v - ref[i][k]) > 0.006)) bad('v5: kontrolne vrednosti preseka ' + i); });
  if (Object.values(m).some(v => v > 1e-9)) bad('v5: odstupanje ' + JSON.stringify(m));
  console.log('18) vezba-5.html: 4 prodora, pomocne ravni ⊥π1 (K na t1, tacke 1-4 na t2), vidljivost = zrak kroz telo, obaranje sa horizontalama i afinitetom na t1, 3D obaranje = tacke lista ' + JSON.stringify(m));
}

// 19) koraci.js i prostor.js: isto koracanje i isti 3D na Vezbi 5 i Vezbi 9; svaki potez ima „Crtaš“ i „Zašto“ u kratkim recenicama
{
  const root = path.join(__dirname, '..'), ks = fs.readFileSync(path.join(root, 'koraci.js'), 'utf8'), ps = fs.readFileSync(path.join(root, 'prostor.js'), 'utf8');
  const K = new Function(ks.split('//KORACI-MATH-BEGIN')[1].split('//KORACI-MATH-END')[0] + '; return {zadnji,napred,nazad,stegni};')();
  const m = { setnji: 0, poteza5: 0, poteza9: 0, najduza: 0, pogled: 0 };
  // napred od pocetka obilazi svaki potez tacno jednom i staje na kraju; nazad vraca istim putem; adresa van opsega se steze
  for (let it = 0; it < 400; it++) {
    const n = 1 + Math.floor(Math.random() * 12), cnt = Array.from({ length: n }, () => Math.floor(Math.random() * 7)), np = k => cnt[k], put = [[0, 0]];
    for (let g = 0; g < 500; g++) { const [k, p] = put[put.length - 1], q = K.napred(n, np, k, p); if (q[0] === k && q[1] === p) break; put.push(q); }
    if (put.length !== cnt.reduce((s, c) => s + Math.max(1, c), 0)) bad('koraci: napred obilazi ' + put.length + ' stanja');
    if (new Set(put.map(q => q.join())).size !== put.length || put.some(([k, p]) => !(k >= 0 && k < n && p >= 0 && p <= K.zadnji(np, k)))) bad('koraci: stanje van opsega ili ponovljeno');
    for (let i = put.length - 1; i > 0; i--) { const q = K.nazad(n, np, ...put[i]); if (q.join() !== put[i - 1].join()) bad('koraci: nazad ne vraca istim putem'); }
    if (K.nazad(n, np, 0, 0).join() !== '0,0') bad('koraci: nazad sa pocetka');
    for (const [a, b] of [[-3, 9], [99, 99], ['x', undefined], [n - 1, -1], [2.7, 1.9]]) { const [k, p] = K.stegni(n, np, a, b); if (!(Number.isInteger(k) && Number.isInteger(p) && k >= 0 && k < n && p >= 0 && p <= K.zadnji(np, k))) bad('koraci: stegni(' + a + ',' + b + ')'); }
    m.setnji++;
  }
  const golo = s => s.replace(/<[^>]+>/g, ''), reci = s => golo(s).split(/[.!?]\s+|:\s+(?=[A-ZČĆŠĐŽ])/).map(r => r.trim().split(/\s+/).filter(Boolean).length);
  for (const [f, mk, koraka, poteza, kljuc] of [['vezba-5.html', 'V5-POT', 9, 29, 'poteza5'], ['vezba-9.html', 'V9-POT', 11, 38, 'poteza9']]) {
    const h = fs.readFileSync(path.join(root, f), 'utf8'), POT = new Function(h.split('//' + mk + '-BEGIN')[1].split('//' + mk + '-END')[0] + '; return POT;')();
    if (POT.length !== koraka) bad(f + ': ' + POT.length + ' koraka sa potezima umesto ' + koraka);
    POT.forEach((P, k) => { if (!(Array.isArray(P) && P.length >= 2)) bad(f + ': korak ' + (k + 1) + ' nema bar dva poteza');
      P.forEach((p, i) => { m[kljuc]++;
        if (!(p.length === 3 && p.every(t => typeof t === 'string') && golo(p[0]).trim().length >= 3 && golo(p[1]).trim().length > 10 && golo(p[2]).trim().length > 20)) bad(f + ': potez ' + (k + 1) + '.' + (i + 1) + ' nema naslov, „crtaš“ i „zašto“');
        for (const t of [p[1], p[2]]) for (const r of reci(t)) { m.najduza = Math.max(m.najduza, r); if (r > 28) bad(f + ': potez ' + (k + 1) + '.' + (i + 1) + ' ima recenicu od ' + r + ' reci'); } }); });
    if (m[kljuc] !== poteza) bad(f + ': ' + m[kljuc] + ' poteza umesto ' + poteza);
    for (const t of ['<script src="koraci.js"></script>', '<script src="prostor.js"></script>', 'Koraci({', 'Prostor({', '<div class="dva"><div id="views"></div>', 'potezi:k=>POT[k]', 'const at=(k,n)=>step>k||(step===k&&pk>=n),hi=(k,n)=>step===k&&pk===n;']) if (!h.includes(t)) bad(f + ': nedostaje ' + t);
    if (/function draw3|location\.hash/.test(h)) bad(f + ': ostalo staro koracanje ili stari 3D');
  }
  { const h = fs.readFileSync(path.join(root, 'vezba-5.html'), 'utf8'), br = (ime, re) => ((h.split('const ' + ime + '=[')[1] || '').split('];\n')[0].match(re) || []).length;
    const n = { STEPS: br('STEPS', /^ \['/gm), CHK: br('CHK', /^ (\(\)|p)=>/gm), WHY: br('WHY', /^ '/gm), HINT: br('HINT', /^ '/gm) };
    if (Object.values(n).some(v => v !== 9)) bad('vezba-5: naslovi, provere, sire objasnjenje i 3D opis moraju pokriti svih 9 koraka ' + JSON.stringify(n)); }
  for (const t of ['Crtaš:', 'Zašto:', 'Šire objašnjenje', "'ArrowRight'", 'history.replaceState', 'data-p=']) if (!ks.includes(t)) bad('koraci.js: nedostaje ' + t);
  // prostor.js: Spreda = nacrt (x, z), Odozgo = tlocrt (x, y nadole), svaki pogled cuva duzine u ravni slike + dubina
  const P = new Function(ps.split('//PROSTOR-MATH-BEGIN')[1].split('//PROSTOR-MATH-END')[0] + '; return {POGLED,projekcija};')();
  for (let i = 0; i < 300; i++) { const p = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], q = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)];
    const a = P.projekcija(...P.POGLED.spreda)(p), b = P.projekcija(...P.POGLED.odozgo)(p); m.pogled = Math.max(m.pogled, Math.abs(a[0] - p[0]), Math.abs(a[1] - p[2]), Math.abs(b[0] - p[0]), Math.abs(b[1] + p[1]));
    const f = P.projekcija(rnd(-4, 4), rnd(-.15, 1.57)), u = f(p), v = f(q); m.pogled = Math.max(m.pogled, Math.abs(Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) - Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))); }
  if (m.pogled > 1e-9) bad('prostor.js: pogled ne cuva duzine ili Spreda/Odozgo nisu nacrt/tlocrt: ' + m.pogled);
  for (const t of ['data-v', 'onpointerdown', "'resize'", 'prefers-reduced-motion', '.dva']) if (!ps.includes(t)) bad('prostor.js: nedostaje ' + t);
  console.log('19) koraci.js + prostor.js: ' + m.setnji + ' setnji napred-nazad; Vezba 5 ima ' + m.poteza5 + ' poteza, Vezba 9 ' + m.poteza9 + ', svaki sa „Crtaš“ i „Zašto“ (najduza recenica ' + m.najduza + ' reci); Spreda = nacrt, Odozgo = tlocrt ' + JSON.stringify(m));
}

// 20) vezba-4.html u obliku Vezbe 9: koraci.js + prostor.js, 8 koraka u potezima „Crtaš“ + „Zašto“; list raste potez po potez, mera pre nanosenja
{
  const root = path.join(__dirname, '..'), h = fs.readFileSync(path.join(root, 'vezba-4.html'), 'utf8'), ps = fs.readFileSync(path.join(root, 'prostor.js'), 'utf8');
  const POT = new Function(h.split('//V4-POT-BEGIN')[1].split('//V4-POT-END')[0] + '; return POT;')();
  const Z = new Function(h.split('//V4-FAZA-BEGIN')[1].split('//V4-FAZA-END')[0] + '; return {stanje,prethodno,tacke};')();
  const W = new Function(h.split('//V4-BEGIN')[1].split('//V4-END')[0] + '; return {planes,VX,ANG0};')();
  const m = { poteza: 0, najduza: 0, kljuceva: 0, zutih: 0 }, KORAKA = 8, POTEZA = 28, np = k => POT[k].length;
  const golo = s => s.replace(/<[^>]+>/g, ''), reci = s => golo(s).split(/[.!?]\s+|:\s+(?=[A-ZČĆŠĐŽ])/).map(r => r.trim().split(/\s+/).filter(Boolean).length);
  if (POT.length !== KORAKA) bad('vezba-4: ' + POT.length + ' koraka sa potezima umesto ' + KORAKA);
  if ((h.split('const steps=[')[1].split('\n];')[0].match(/^ \{t:/gm) || []).length !== POT.length) bad('vezba-4: broj koraka i broj grupa poteza se razlikuju');
  POT.forEach((P, k) => { if (!(Array.isArray(P) && P.length >= 2)) bad('vezba-4: korak ' + (k + 1) + ' nema bar dva poteza');
    P.forEach((p, i) => { m.poteza++;
      if (!(p.length === 3 && p.every(t => typeof t === 'string') && golo(p[0]).trim().length >= 3 && golo(p[1]).trim().length > 10 && golo(p[2]).trim().length > 20)) bad('vezba-4: potez ' + (k + 1) + '.' + (i + 1) + ' nema naslov, „crtaš“ i „zašto“');
      if (!/class="hl"/.test(p[1])) bad('vezba-4: potez ' + (k + 1) + '.' + (i + 1) + ' ne obelezava sta se crta');
      for (const t of [p[1], p[2]]) for (const r of reci(t)) { m.najduza = Math.max(m.najduza, r); if (r > 28) bad('vezba-4: potez ' + (k + 1) + '.' + (i + 1) + ' ima recenicu od ' + r + ' reci'); } }); });
  if (m.poteza !== POTEZA) bad('vezba-4: ' + m.poteza + ' poteza umesto ' + POTEZA);
  for (const t of ['<script src="koraci.js"></script>', '<script src="prostor.js"></script>', 'Koraci({', 'Prostor({', '<div class="dva"><div id="views"></div>', 'potezi:k=>POT[k]', 'const at=(k,n)=>step>k||(step===k&&pk>=n),hi=(k,n)=>step===k&&pk===n;', "pogled:v=>v==='norm'?normView():null", 'nagib:[-Math.PI/2,Math.PI/2]']) if (!h.includes(t)) bad('vezba-4: nedostaje ' + t);
  if (/function draw3|location\.hash|function render\(/.test(h)) bad('vezba-4: ostalo staro koracanje ili stari 3D');
  // list raste: u koraku svaki potez dodaje bar jedan kljuc i nijedan ne skida; posle poslednjeg poteza nema skrivene faze
  const trajan = q => /^(os|iv|im|tk)/.test(q), prvi = {}, put = [];
  let pre = null;
  for (let k = 0; k < POT.length; k++) for (let p = 0; p < np(k); p++) {
    const S = Z.stanje(k, p), Sp = Z.prethodno(k, p, np), ime = (k + 1) + '.' + (p + 1); put.push([k, p]); m.kljuceva = Math.max(m.kljuceva, S.length);
    if (new Set(S).size !== S.length) bad('vezba-4: potez ' + ime + ' ima ponovljen kljuc');
    if (pre && JSON.stringify(Sp) !== JSON.stringify(pre)) bad('vezba-4: prethodno(' + ime + ') nije stanje prethodnog poteza');
    const novi = S.filter(q => !Sp.includes(q)); m.zutih += novi.length;
    if ((k || p) && !novi.length) bad('vezba-4: potez ' + ime + ' ne dodaje nista na list');
    if (!(k || p) && novi.length) bad('vezba-4: prvi potez ne sme nista da oboji');
    if (p > 0 && Sp.some(q => !S.includes(q))) bad('vezba-4: potez ' + ime + ' skida nesto sto je prethodni nacrtao');
    if (pre && pre.some(q => trajan(q) && !S.includes(q))) bad('vezba-4: potez ' + ime + ' brise osu, tacke ili ivice');
    S.forEach(q => { if (!(q in prvi)) prvi[q] = put.length - 1; });
    pre = S;
  }
  for (let k = 0; k < POT.length; k++) if (JSON.stringify(Z.stanje(k, np(k))) !== JSON.stringify(Z.stanje(k, np(k) - 1))) bad('vezba-4: korak ' + (k + 1) + ' ima fazu bez poteza');
  // redosled crtanja: osa, ordinale, mera u slici koja se menja, ista mera u novoj slici, sve tacke, ivice
  for (const n of [3, 4, 5]) { const red = ['os' + n, 'ord' + n, 'mj' + n + ':H', 'mn' + n + ':H', 'mn' + n + ':1', 'tk' + n, 'iv' + n];
    for (let i = 0; i < red.length; i++) { if (!(red[i] in prvi)) bad('vezba-4: nikad se ne crta ' + red[i]); else if (i && !(prvi[red[i]] > prvi[red[i - 1]])) bad('vezba-4: ' + red[i] + ' se crta pre ' + red[i - 1]); }
    if (prvi['tk' + n + ':H'] !== prvi['mn' + n + ':H'] || prvi['tk' + n + ':1'] !== prvi['mn' + n + ':1'] || prvi['mj' + n + ':1'] !== prvi['mn' + n + ':1']) bad('vezba-4: tacka H ili 1 u π' + n + ' ne nastaje u potezu u kome se nanosi njena mera'); }
  for (const [a, b] of [['iv2', 'im2'], ['im2', 'ord1'], ['ord1', 'tk1:z'], ['tk1:z', 'tk1'], ['tk1', 'iv1'], ['iv1', 'os3'], ['iv3', 'os4'], ['iv4', 'os5']]) if (!(prvi[b] > prvi[a])) bad('vezba-4: ' + b + ' se crta pre ' + a);
  // na kraju je sve na listu; tacke se pojavljuju: prvo H, pa 1, pa sve
  const kraj = Z.stanje(POT.length - 1, np(POT.length - 1) - 1);
  for (const q of ['os1', 'iv2', 'im2', 'iv1', 'os3', 'iv3', 'os4', 'iv4', 'os5', 'iv5']) if (!kraj.includes(q)) bad('vezba-4: na kraju nedostaje ' + q);
  for (const n of [1, 2, 3, 4, 5]) if (Z.tacke(n, kraj).join() !== W.VX.map((_, i) => i).join()) bad('vezba-4: na kraju π' + n + ' nema svih 16 tacaka');
  if (Z.tacke(1, Z.stanje(1, 1)).join() !== '8,9,10,11,12,13,14,15' || Z.tacke(1, Z.stanje(1, 0)).length || Z.tacke(3, Z.stanje(3, 0)).length || Z.tacke(3, Z.stanje(3, 1)).join() !== '15' || Z.tacke(3, Z.stanje(3, 2)).join() !== '15,0' || Z.tacke(5, Z.stanje(7, 3)).length !== 16) bad('vezba-4: tacke se ne nanose redom zadnja strana / H / 1 / sve');
  // tekst imenuje pravu sliku: mera iz πj (one koja se menja), nanosi se u πn; brojevi 1 i 5 cm su stvarna rastojanja od π2
  const P = W.planes(W.ANG0), sub = n => 'π' + '₁₂₃₄₅'[n - 1];
  for (const n of [3, 4, 5]) { const K = POT[2 * n - 3], j = P[n].j, k = P[n].k;
    if (j !== n - 2 || k !== n - 1) bad('vezba-4: lanac ravni za π' + n);
    if (!K[0][0].includes(sub(j)) || !golo(K[0][2]).includes(sub(j)) || !K[1][0].includes(sub(n)) || !golo(K[1][1]).includes(k + 'x' + n)) bad('vezba-4: potezi za π' + n + ' ne imenuju sliku koja se menja (' + sub(j) + ') i osu ' + k + 'x' + n);
    if (!golo(K[2][1]).includes(sub(j)) || !golo(K[4][2]).includes(sub(k))) bad('vezba-4: mera tacke 1 ili vidljivost u π' + n + ' citaju se iz pogresne slike');
    if (!POT[2 * n - 4][0][0].includes(k + 'x' + n)) bad('vezba-4: korak ose ' + k + 'x' + n); }
  const ys = [...new Set(W.VX.map(v => v[1]))].sort((a, b) => a - b);
  if (ys.join() !== '1,5' || !golo(POT[1][1][1]).includes('1 cm') || !golo(POT[1][2][1]).includes('5 cm') || !golo(POT[3][0][1]).includes('1 cm') || !golo(POT[3][2][1]).includes('5 cm')) bad('vezba-4: 1 cm i 5 cm u tekstu nisu rastojanja tela od π2 (' + ys.join() + ')');
  if (P[3].h(W.VX[15]) !== 1 || P[3].h(W.VX[0]) !== 5) bad('vezba-4: mera H i 1 za π3');
  // prostor.js: dodatni pogled, sire granice nagiba i pokret tamo-nazad su po zelji; bez njih Vezba 5 i 9 rade kao pre
  for (const t of ['o.pogled && o.pogled(v)', 'o.nagib || [-.15, Math.PI / 2]', 'pokazi(k, pokret, povratak)', 'tamoNazad ? 2 * D + STOJ : D']) if (!ps.includes(t)) bad('prostor.js: nedostaje ' + t);
  console.log('20) vezba-4.html: ' + POT.length + ' koraka u ' + m.poteza + ' poteza, svaki sa „Crtaš“ i „Zašto“ (najduza recenica ' + m.najduza + ' reci); list raste potez po potez (' + m.zutih + ' novih elemenata, najvise ' + m.kljuceva + ' odjednom), osa → ordinale → mera u πj → mera u πn → tacke → ivice ' + JSON.stringify(m));
}

console.log(fail ? `PADA (${fail})` : 'PROLAZI'); process.exit(fail ? 1 : 0);

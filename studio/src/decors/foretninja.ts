// @ts-nocheck
// DÉCOR « FORÊT DES NINJAS » (style anime cel-shading, contours encrés, univers ORIGINAL) — le plus détaillé possible :
//  arbres géants (écorce, racines, grosses branches-plateformes, feuillages en couches, lianes, mousse), cordes sacrées à papiers blancs,
//  terrain d'entraînement (3 poteaux, cibles, kunaïs plantés), ruisseau + cascade + rochers, sanctuaire en bois + lanternes de pierre,
//  autel du trésor (coffre ouvert), fougères, buissons, champignons, troncs couchés, herbe, rayons de lumière, feuilles qui tombent,
//  brume, et au loin la falaise du village (toits rouges + remparts).
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0, o = {}) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .03) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 14, ew = .03) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .03, seg = 16) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const cone = (par, r, h, c, x, y, z, seg = 10, ew = .03) => M(new T.ConeGeometry(r, h, seg), c, x, y, z, par, ew);
const lum = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false });

let TX: any; const tx = () => TX || (TX = {
  ecorce: canvasTex(256, 512, (g) => { g.fillStyle = '#7a5236'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 70; i++) { const x = rnd(i) * 256; g.strokeStyle = rnd(i * 3) > .5 ? 'rgba(60,36,22,.55)' : 'rgba(150,110,76,.4)'; g.lineWidth = 2 + rnd(i * 5) * 6; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * .03 + i) * 6, y); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(90,150,60,.35)'; g.beginPath(); g.ellipse(rnd(i * 7) * 256, 380 + rnd(i * 9) * 132, 10 + rnd(i) * 22, 6 + rnd(i * 2) * 10, 0, 0, 7); g.fill(); } }, [3, 2]),
  sol: canvasTex(512, 512, (g) => { g.fillStyle = '#4e7a32'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1600; i++) { const c = ['rgba(120,80,40,.45)', 'rgba(40,80,30,.4)', 'rgba(150,170,70,.35)', 'rgba(170,110,50,.35)'][i % 4]; g.fillStyle = c; g.save(); g.translate(rnd(i * 3) * 512, rnd(i * 7) * 512); g.rotate(rnd(i) * 6); g.beginPath(); g.ellipse(0, 0, 3 + rnd(i * 2) * 6, 1.5 + rnd(i * 5) * 3, 0, 0, 7); g.fill(); g.restore(); } }, [40, 40]),
  sentier: canvasTex(256, 256, (g) => { g.fillStyle = '#a8865a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = rnd(i) > .5 ? 'rgba(120,90,60,.5)' : 'rgba(200,170,120,.4)'; g.beginPath(); g.arc(rnd(i * 3) * 256, rnd(i * 7) * 256, 1 + rnd(i * 2) * 4, 0, 7); g.fill(); } }, [2, 30]),
  eau: canvasTex(256, 256, (g) => { g.fillStyle = '#3ab0d8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = rnd(i) * 256, x = rnd(i * 3) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 6, x + 40, y); g.stroke(); } }, [3, 6]),
  cible: canvasTex(256, 256, (g) => { ['#f4efe0', '#d0201e', '#f4efe0', '#d0201e', '#f4efe0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, 124 - i * 25, 0, 7); g.fill(); }); g.strokeStyle = '#3a2a1a'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.stroke(); }),
  papier: canvasTex(64, 128, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(20, 0); g.lineTo(44, 0); g.lineTo(44, 40); g.lineTo(20, 40); g.lineTo(20, 70); g.lineTo(44, 70); g.lineTo(44, 128); g.lineTo(20, 128); g.lineTo(20, 100); g.lineTo(8, 100); g.lineTo(8, 30); g.lineTo(20, 30); g.fill(); }),
  ciel: canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5ab0e8'); gr.addColorStop(.5, '#bfe6f0'); gr.addColorStop(1, '#e8f4d8'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }),
});

// arbre géant : tronc en écorce, racines-contreforts, grosses branches horizontales (plateformes), feuillage en couches, lianes, mousse
function arbre(par, x, z, s, seed, o: any = {}) { const g = grp(par, x, 0, z); g.scale.setScalar(s); const ec = new T.MeshToonMaterial({ map: tx().ecorce, color: 0xffffff });
  const H = o.h ?? 46; const tr = M(new T.CylinderGeometry(1.5, 2.4, H, 18, 10), ec, 0, H / 2, 0, g, .08); const P = tr.geometry.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)); const k = 1 + Math.sin(y * .25 + seed) * .06 + Math.sin(a * 5 + seed) * .05; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } tr.geometry.computeVertexNormals();
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28 + seed; const r = M(new T.ConeGeometry(.8, 5.5, 7), ec, Math.cos(a) * 2.5, 1.2, Math.sin(a) * 2.5, g, .06); r.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15); r.scale.z = .55; r.rotation.y = -a; }
  const FE = [0x2f8a3e, 0x3aa04a, 0x26783a, 0x4ab055];
  const brs = o.branches ?? [[7, rnd(seed) * 6.28], [11, rnd(seed * 2) * 6.28], [15, rnd(seed * 3) * 6.28], [20, rnd(seed * 4) * 6.28], [26, rnd(seed * 5) * 6.28], [32, rnd(seed * 6) * 6.28]];
  brs.forEach(([y, a], k) => { const L = 7 + rnd(seed + k) * 3; const b = grp(g, 0, y, 0); b.rotation.y = -a;
    const br = M(new T.CylinderGeometry(.32, .7, L, 10), ec, L / 2, 0, 0, b, .05); br.rotation.z = Math.PI / 2 - .12; // branche quasi horizontale (on peut s'y tenir)
    const sub = M(new T.CylinderGeometry(.12, .25, 3, 7), ec, L * .6, .9, .8, b, .03); sub.rotation.set(.6, 0, -.6);
    [[L, .9, 0, 2.6], [L - 2, 1.4, 1.4, 2.0], [L - 1.5, 1.1, -1.5, 2.1], [L + 1.2, .4, .6, 1.6], [L * .55, 1.3, 1.6, 1.4]].forEach(([bx, by, bz, r], j) => sph(b, r, FE[(j + k) % 4], bx, by, bz, 1.15, .62, 1.05, .07, 14));
    for (let j = 0; j < 3; j++) { const l = M(new T.CylinderGeometry(.035, .035, 3 + rnd(seed + j + k) * 5, 4), 0x3f8a3a, L * (.4 + j * .2), -2.5 - rnd(j + k) * 1.5, (rnd(j * 3 + k) - .5) * 1.2, b, 0); } }); // lianes
  [[0, H + 1, 0, 7.5], [3.5, H - 3, 2, 5], [-3.8, H - 2.5, -1.5, 5.2], [1, H - 4, -4, 4.5], [-2, H - 5, 3.8, 4.5]].forEach(([a, b, c, r], j) => sph(g, r, FE[j % 4], a, b, c, 1, .6, 1, .12, 16));
  for (let j = 0; j < 5; j++) { const a = rnd(seed * 7 + j) * 6.28; sph(g, .9, 0x4a9a3a, Math.cos(a) * 1.9, .9 + j * .4, Math.sin(a) * 1.9, 1, .6, .5, 0, 10).rotation.y = -a; } // mousse au pied
  if (o.sacre) { // corde sacrée tressée + papiers en zigzag
    const corde = M(new T.TorusGeometry(2.55, .16, 8, 40), 0xe8d8a8, 0, 3.6, 0, g, .03); corde.rotation.x = Math.PI / 2;
    const pm = new T.MeshToonMaterial({ map: tx().papier, transparent: true, alphaTest: .5, side: T.DoubleSide });
    for (let j = 0; j < 8; j++) { const a = j / 8 * 6.28; const p = new T.Mesh(new T.PlaneGeometry(.5, 1.0), pm); p.position.set(Math.cos(a) * 2.65, 3.0, Math.sin(a) * 2.65); p.rotation.y = -a + Math.PI / 2; g.add(p); } }
  return g; }
function fougere(par, x, z, s) { const g = grp(par, x, 0, z); g.scale.setScalar(s); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const f = M(new T.ConeGeometry(.22, 1.7, 4), i % 2 ? 0x3faa4a : 0x2f9040, Math.cos(a) * .5, .55, Math.sin(a) * .5, g, .02); f.scale.set(1, 1, .2); f.rotation.set(Math.sin(a) * 1.05, -a, -Math.cos(a) * 1.05); } return g; }
function buisson(par, x, z, s) { const g = grp(par, x, 0, z); g.scale.setScalar(s); [[0, .6, 0, .9], [.7, .45, .2, .65], [-.7, .5, -.1, .7], [.1, .9, -.3, .6]].forEach(([a, b, c, r], i) => sph(g, r, i % 2 ? 0x3a9a44 : 0x2f8a3c, a, b, c, 1, .85, 1, .04, 12));
  for (let i = 0; i < 5; i++) sph(g, .07, [0xff5a7a, 0xffffff, 0xffd23a][i % 3], (rnd(x + i) - .5) * 1.4, .9 + rnd(z + i) * .4, .6, 1, 1, 1, 0, 6); return g; }
function rocher(par, x, y, z, s, mousse = true) { const m = M(new T.DodecahedronGeometry(1, 1), 0x8a8f96, x, y, z, par, .05); m.scale.set(s * (1 + rnd(x) * .4), s * .65, s); m.rotation.set(rnd(z), rnd(x + z) * 6, 0);
  if (mousse) { const mo = M(new T.SphereGeometry(1, 12, 6, 0, 6.3, 0, 1.0), 0x4f9a3a, 0, .25, 0, m, 0); mo.scale.set(.96, .7, .96); } return m; }
function champi(par, x, z, s, c) { const g = grp(par, x, 0, z); g.scale.setScalar(s); cyl(g, .1, .14, .5, 0xf6eedc, 0, .25, 0, 8, .02); const ch = M(new T.SphereGeometry(.32, 14, 8, 0, 6.3, 0, 1.6), c, 0, .48, 0, g, .03); ch.scale.set(1, .6, 1);
  for (let i = 0; i < 4; i++) sph(g, .045, 0xffffff, Math.cos(i * 1.6) * .2, .62, Math.sin(i * 1.6) * .2, 1, .5, 1, 0, 6); return g; }
function lanternePierre(par, x, z, ry = 0) { const g = grp(par, x, 0, z); g.rotation.y = ry; const p = 0xa8a8a0;
  cyl(g, .45, .55, .25, p, 0, .12, 0, 6); cyl(g, .14, .18, 1.0, p, 0, .75, 0, 8); cyl(g, .4, .3, .18, p, 0, 1.32, 0, 6); box(g, .5, .45, .5, p, 0, 1.63, 0);
  [0, 1].forEach((i) => { const f = M(new T.PlaneGeometry(.26, .26), lum(0xffd890), 0, 1.63, i ? -.255 : .255, g, 0); if (i) f.rotation.y = Math.PI; });
  const toit = cone(g, .62, .45, p, 0, 2.08, 0, 6); toit.rotation.y = Math.PI / 6; sph(g, .09, p, 0, 2.35, 0, 1, 1.3, 1, .02, 8); sph(g, .5, 0x4f9a3a, 0, 1.95, 0, 1.1, .25, 1.1, 0, 10); return g; }

function zoneForet(par) { const Z = grp(par, 0, 0, 0); const R: any = { g: Z };
  R.ciel = new T.Mesh(new T.SphereGeometry(300, 32, 16), new T.MeshBasicMaterial({ map: tx().ciel, side: T.BackSide, fog: false, toneMapped: false })); Z.add(R.ciel);
  const sol = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshToonMaterial({ map: tx().sol })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; Z.add(sol);
  const sen = new T.Mesh(new T.PlaneGeometry(3.4, 130), new T.MeshToonMaterial({ map: tx().sentier })); sen.rotation.x = -Math.PI / 2; sen.position.set(0, .02, -25); sen.receiveShadow = true; Z.add(sen);
  // arbres géants (le premier, sacré, garde l'autel du trésor)
  R.arbres = [[-9, -6, 1, 1], [9, -14, 1.1], [-11, -26, 1.15], [8, -36, 1.0], [-7, -50, 1.1], [13, 4, .95], [-16, 9, 1.0], [20, -26, 1.25], [-23, -16, 1.2], [24, -2, 1.1], [-25, -42, 1.3], [5, -66, 1.2], [30, -48, 1.3], [-32, 0, 1.2], [16, -58, 1.15], [-18, -66, 1.2], [36, -18, 1.3], [-38, -28, 1.35]]
    .map(([x, z, s, sacre], i) => arbre(Z, x, z, s, i * 1.7 + .4, { sacre }));
  // ponts de corde entre deux arbres (hauteur 11)
  const pont = (a, b, y) => { const d = new T.Vector3(b[0] - a[0], 0, b[1] - a[1]); const L = d.length(); const g = grp(Z, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); g.rotation.y = -Math.atan2(d.z, d.x);
    for (let i = 0; i < L / .55; i++) { const x = -L / 2 + i * .55; box(g, .4, .08, 1.2, 0x9a6a3a, x, -Math.sin((i * .55) / L * Math.PI) * .9, 0, .02); }
    [-.6, .6].forEach((zz) => { for (let i = 0; i < 12; i++) { const x0 = -L / 2 + i / 12 * L, x1 = x0 + L / 12; const y0 = -Math.sin(i / 12 * Math.PI) * .9 + 1, y1 = -Math.sin((i + 1) / 12 * Math.PI) * .9 + 1; const c = cyl(g, .03, .03, Math.hypot(x1 - x0, y1 - y0), 0xd8c08a, (x0 + x1) / 2, (y0 + y1) / 2, zz, 4, 0); c.rotation.z = Math.atan2(x1 - x0, -(y1 - y0)) + Math.PI; } }); };
  pont([-9, -6], [9, -14], 11.5); pont([-11, -26], [8, -36], 15);
  // sous-bois : fougères, buissons, rochers moussus, champignons, troncs couchés
  for (let i = 0; i < 110; i++) { const x = (rnd(i) - .5) * 70, z = -rnd(i * 3) * 90 + 16; if (Math.abs(x) < 2.6) continue; fougere(Z, x, z, .7 + rnd(i * 5) * 1.0); }
  for (let i = 0; i < 40; i++) { const x = (rnd(i * 31) - .5) * 70, z = -rnd(i * 37) * 90 + 16; if (Math.abs(x) < 3) continue; buisson(Z, x, z, .8 + rnd(i * 2) * .8); }
  for (let i = 0; i < 30; i++) { const x = (rnd(i * 19) - .5) * 60, z = -rnd(i * 23) * 80 + 12; if (Math.abs(x) < 2.8) continue; rocher(Z, x, .3, z, .5 + rnd(i) * 1.3); }
  for (let i = 0; i < 40; i++) { const x = (rnd(i * 13) - .5) * 50, z = -rnd(i * 17) * 70 + 10; if (Math.abs(x) < 2.2) continue; champi(Z, x, z, .6 + rnd(i * 7) * 1.0, [0xd8282a, 0xf0a030, 0xe8e0c8][i % 3]); }
  [[-6, -18, .4], [7, 2, -.8], [-14, -36, 1.2]].forEach(([x, z, ry]) => { const t = M(new T.CylinderGeometry(.7, .8, 8, 12), new T.MeshToonMaterial({ map: tx().ecorce }), x, .7, z, Z, .05); t.rotation.set(0, ry, Math.PI / 2); for (let j = 0; j < 4; j++) champi(Z, x + Math.cos(ry) * (j - 1.5) * 1.6, z - Math.sin(ry) * (j - 1.5) * 1.6 + .8, .5, 0xf0a030); });
  // herbe dense
  { const n = 5000, geo = new T.ConeGeometry(.04, .34, 3), im = new T.InstancedMesh(geo, toon(0x5aa83a), n), o = new T.Object3D();
    for (let i = 0; i < n; i++) { const a = rnd(i * 5 + 7) * 6.28, d = Math.sqrt(rnd(i * 11 + 7)) * 40; o.position.set(Math.cos(a) * d, .16, Math.sin(a) * d - 18); o.rotation.set((rnd(i) - .5) * .5, rnd(i * 2) * 6, (rnd(i * 3) - .5) * .5); o.scale.setScalar(.7 + rnd(i * 4) * .9); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.receiveShadow = true; Z.add(im); }
  // TERRAIN D'ENTRAÎNEMENT (clairière à droite, z 6) : trois poteaux de bois, cibles, kunaïs plantés, bottes de paille
  const E = grp(Z, 6.5, 0, 7); R.entrainement = E;
  [-1.6, 0, 1.6].forEach((x, i) => { cyl(E, .22, .24, 1.9 + (i === 1 ? .3 : 0), 0x9a6a3a, x, .95, 0, 12, .03); cyl(E, .25, .25, .08, 0x5a3a22, x, 1.3, 0, 12, .02); });
  const cm = new T.MeshToonMaterial({ map: tx().cible });
  [[-2.8, -2.2, .4], [3.0, -1.8, -.5]].forEach(([x, z, ry]) => { const c = grp(E, x, 0, z); c.rotation.y = ry; cyl(c, .06, .06, 1.6, 0x7a5030, 0, .8, -.05, 6); const d = M(new T.CylinderGeometry(.55, .55, .1, 28), cm, 0, 1.5, 0, c, .02); d.rotation.x = Math.PI / 2; });
  const kunai = (par, x, y, z, rx, ry) => { const k = grp(par, x, y, z); k.rotation.set(rx, ry, 0); cone(k, .045, .26, 0x9aa2ae, 0, 0, .13, 4, .01).rotation.x = Math.PI / 2; cyl(k, .02, .02, .16, 0x2a2a30, 0, 0, -.06, 6, .01).rotation.x = Math.PI / 2; M(new T.TorusGeometry(.04, .012, 6, 12), 0x9aa2ae, 0, 0, -.16, k, 0); return k; };
  [[-1.6, 1.4, .25], [0, 1.7, .25], [1.6, 1.2, .25]].forEach(([x, y, z], i) => kunai(E, x, y, z, Math.PI, .2 - i * .2));
  [[-9 + 2.0, 2.4, -6 + 1.2], [-9 + 2.2, 4.0, -6 + .9], [9 - 2.1, 3.0, -14 + 1.3], [-11 + 2.3, 2.0, -26 + 1.5]].forEach(([x, y, z], i) => kunai(Z, x, y, z, Math.PI + .2, -1.0 + i * .5));
  [[-3.6, 1.2], [3.8, .6]].forEach(([x, z]) => { cyl(E, .45, .45, .9, 0xe0c070, x, .45, z, 14, .03); M(new T.TorusGeometry(.46, .03, 6, 20), 0xa07040, x, .45, z, E, 0).rotation.x = Math.PI / 2; });
  // RUISSEAU + CASCADE (à gauche, z −30) avec rochers et écume
  const riv = new T.Mesh(new T.PlaneGeometry(90, 5), new T.MeshToonMaterial({ map: tx().eau })); riv.rotation.x = -Math.PI / 2; riv.position.set(0, .05, -30); Z.add(riv); R.eauTex = tx().eau;
  for (let i = 0; i < 26; i++) rocher(Z, -40 + i * 3.2 + rnd(i) * 1.5, .15, -30 + (i % 2 ? 2.6 : -2.6) + (rnd(i * 3) - .5), .5 + rnd(i * 5) * .5, false);
  [[-1.2, -30.6], [0, -29.5], [1.3, -30.4]].forEach(([x, z]) => rocher(Z, x, .2, z, .45, false)); // pierres de gué
  const fal = grp(Z, -22, 0, -36); for (let i = 0; i < 6; i++) rocher(fal, (i - 2.5) * 2.2, 1.5 + (i % 3) * 1.5, 0, 2 + rnd(i) * .8);
  R.cascade = M(new T.PlaneGeometry(3, 6), new T.MeshBasicMaterial({ map: tx().eau, color: 0xcff4ff, transparent: true, opacity: .9, side: T.DoubleSide }), -22, 3, -34.2, Z, 0);
  for (let i = 0; i < 8; i++) sph(Z, .5 + rnd(i) * .4, 0xffffff, -22 + (rnd(i * 3) - .5) * 3, .3, -33.4 + rnd(i * 5) * .8, 1, .5, 1, 0, 10);
  // SANCTUAIRE en bois + lanternes de pierre (le long du sentier)
  const S = grp(Z, -5.2, 0, -10); S.rotation.y = .5; box(S, 2.2, .3, 2.0, 0x8a8a82, 0, .15, 0); [[-.8, -.7], [.8, -.7], [-.8, .7], [.8, .7]].forEach(([x, z]) => cyl(S, .08, .08, 1.6, 0xa8341e, x, 1.1, z, 8));
  box(S, 1.6, 1.0, 1.3, 0xc8a070, 0, 1.0, 0); const tt = M(new T.ConeGeometry(1.75, .9, 4), 0x3a3a42, 0, 2.2, 0, S, .04); tt.rotation.y = Math.PI / 4; tt.scale.z = .85;
  M(new T.TorusGeometry(.7, .06, 6, 20, Math.PI), 0xe8d8a8, 0, 1.55, .66, S, 0); for (let j = 0; j < 4; j++) { const p = new T.Mesh(new T.PlaneGeometry(.18, .4), new T.MeshToonMaterial({ map: tx().papier, transparent: true, alphaTest: .5, side: T.DoubleSide })); p.position.set(-.45 + j * .3, 1.25, .67); S.add(p); }
  [[-2.4, -4], [2.4, -4], [-2.4, -12], [2.4, -12], [-2.4, -20], [2.4, -20]].forEach(([x, z]) => lanternePierre(Z, x, z));
  // AUTEL DU TRÉSOR au pied de l'arbre sacré (−9, −6) : dalle de pierre + coffre de bois ouvert
  const AU = grp(Z, -4.2, 0, -2.4); R.autel = AU; AU.rotation.y = .7;
  box(AU, 2.6, .35, 1.8, 0x9a9a92, 0, .17, 0, .03); box(AU, 2.2, .2, 1.5, 0xb0b0a8, 0, .45, 0, .02);
  const coffre = grp(AU, 0, .55, 0); box(coffre, 1.3, .6, .8, 0x8a4a22, 0, .3, 0, .03); [-.55, .55].forEach((x) => box(coffre, .08, .62, .82, 0xd8a83a, x, .3, 0, .01));
  R.couvercle = grp(coffre, 0, .6, -.4); const cv = box(R.couvercle, 1.3, .14, .8, 0x8a4a22, 0, .07, .4, .03); R.couvercle.rotation.x = -1.9;
  box(coffre, 1.22, .04, .72, 0xd82a3a, 0, .58, 0, 0); // velours
  // falaise du village au loin (silhouettes) + toits rouges + rempart
  const F = grp(Z, 0, 0, -120); for (let i = 0; i < 9; i++) { const r = M(new T.BoxGeometry(18 + rnd(i) * 10, 30 + rnd(i * 2) * 18, 12), 0x8a7a6a, -70 + i * 17, 14, (rnd(i * 4) - .5) * 6, F, .1); r.rotation.y = (rnd(i) - .5) * .4; }
  for (let i = 0; i < 14; i++) { const x = -60 + i * 9 + rnd(i) * 3; box(F, 5, 4, 5, 0xf0e2c8, x, 32 + rnd(i * 3) * 6, 8, .06); const tr = M(new T.ConeGeometry(4.2, 2.6, 4), 0xc8381e, x, 35.3 + rnd(i * 3) * 6, 8, F, .06); tr.rotation.y = Math.PI / 4; }
  // rayons de lumière + feuilles qui tombent + brume
  R.rayons = [[-4, -8], [5, -20], [-2, -38], [7, -4], [-10, -16], [3, 4]].map(([x, z], i) => { const m = new T.Mesh(new T.CylinderGeometry(.9, 3.4, 46, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfff2b8, transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide, fog: false })); m.position.set(x, 23, z); m.rotation.z = .28; m.rotation.x = -.1; Z.add(m); return m; });
  { const n = 260, geo = new T.PlaneGeometry(.16, .1), im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0x7ac04a, side: T.DoubleSide }), n); R.feuilles = im; R.fN = n; Z.add(im); }
  R.brume = [-14, -40, -70].map((z, i) => { const m = new T.Mesh(new T.PlaneGeometry(160, 6), new T.MeshBasicMaterial({ color: 0xe8f4e8, transparent: true, opacity: .28, depthWrite: false, fog: false })); m.position.set(0, 2.5, z); Z.add(m); return m; });
  const o3 = new T.Object3D();
  R.animer = (t) => { tx().eau.offset.y = -t * .6; R.rayons.forEach((r, i) => (r.material.opacity = .1 + Math.sin(t * .8 + i) * .04));
    for (let i = 0; i < R.fN; i++) { const ph = rnd(i) * 30, sp = .6 + rnd(i * 3) * .6, y = 16 - ((t * sp + ph) % 16); o3.position.set((rnd(i * 5) - .5) * 30 + Math.sin(t * 1.3 + i) * .8, y, -rnd(i * 7) * 40 + 8); o3.rotation.set(t * 2 + i, t * 1.7 + i, t + i); o3.updateMatrix(); R.feuilles.setMatrixAt(i, o3.matrix); }
    R.feuilles.instanceMatrix.needsUpdate = true; };
  return R; }

export function creerForetNinja(par) { const D: any = {}; D.foret = zoneForet(par); D.animer = (t) => D.foret.animer(t); return D; }

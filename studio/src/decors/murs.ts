// @ts-nocheck
// DÉCORS « LA VILLE DERRIÈRE LES MURS » (anime cel-shading, univers ORIGINAL) :
//  rempart circulaire géant (22 m, pierres taillées, chemin de ronde, créneaux, canons, torches, bannières à emblème ORIGINAL),
//  grande porte cloutée, ville médiévale européenne serrée (maisons à colombages, toits rouges, cheminées, balcons fleuris),
//  place centrale (fontaine, étals du marché), église et son clocher à horloge, rues pavées, plaine + forêt + montagnes au-delà du mur,
//  silhouettes de géants à l'horizon (rebondissement).
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0, o = {}) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .03) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 14, ew = .03) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .03, seg = 16) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const cone = (par, r, h, c, x, y, z, seg = 10, ew = .03) => M(new T.ConeGeometry(r, h, seg), c, x, y, z, par, ew);
const lum = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false });
const tmat = (tex, c = 0xffffff, o: any = {}) => new T.MeshToonMaterial({ map: tex, color: c, ...o });

export const RM = 70, HM = 22; // rayon et hauteur du rempart

// ---------- textures ----------
const TX: any = {};
export function texPierre() { return TX.p || (TX.p = canvasTex(512, 512, (g) => { g.fillStyle = '#b8ad98'; g.fillRect(0, 0, 512, 512); for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const x = c * 86 + (r % 2) * 43, y = r * 64;
  g.fillStyle = ['#c4b9a4', '#aca18c', '#bab09a', '#a49884'][(r * 7 + c * 3) % 4]; g.fillRect(x + 3, y + 3, 80, 58); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x + 3, y + 50, 80, 11); } g.strokeStyle = '#6a604e'; g.lineWidth = 4;
  for (let r = 0; r <= 8; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(512, r * 64); g.stroke(); for (let c = 0; c <= 6; c++) { const x = c * 86 + (r % 2) * 43; g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } }
  for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(70,60,45,.35)'; g.lineWidth = 2; const x = rnd(i) * 512, y = rnd(i * 3) * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y + 18); g.lineTo(x + 6, y + 30); g.stroke(); } })); }
export function texPaves() { return TX.v || (TX.v = canvasTex(512, 512, (g) => { g.fillStyle = '#8a8070'; g.fillRect(0, 0, 512, 512); for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { g.fillStyle = ['#a89c88', '#9a8e7a', '#b2a690'][(r + c * 2) % 3];
  g.beginPath(); g.ellipse(c * 32 + 16 + (r % 2) * 8, r * 32 + 16, 13, 12, 0, 0, 6.3); g.fill(); } })); }
export function texColombage(fond, k) { const key = 'c' + fond + k; return TX[key] || (TX[key] = canvasTex(256, 256, (g) => { g.fillStyle = fond; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5a3a22'; g.lineWidth = 12;
  g.strokeRect(6, 6, 244, 244); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); g.lineWidth = 9; g.beginPath();
  if (k % 2) { g.moveTo(6, 128); g.lineTo(128, 6); g.moveTo(128, 6); g.lineTo(250, 128); } else { g.moveTo(6, 250); g.lineTo(128, 128); g.lineTo(250, 250); } g.stroke(); })); }
export function texTuiles(c) { const key = 't' + c; return TX[key] || (TX[key] = canvasTex(256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3;
  for (let r = 0; r < 10; r++) { g.beginPath(); g.moveTo(0, r * 26); g.lineTo(256, r * 26); g.stroke(); for (let c2 = 0; c2 < 9; c2++) { g.beginPath(); g.arc(c2 * 30 + (r % 2) * 15, r * 26 + 13, 13, 0, Math.PI); g.stroke(); } } })); }
// emblème ORIGINAL de la garde : bouclier, deux épées croisées et un arbre
let EMB; export function texEmblemeGarde() { return EMB || (EMB = canvasTex(256, 384, (g) => { g.fillStyle = '#2f6a46'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#e8d8a0'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 366, 256, 18);
  g.beginPath(); g.moveTo(128, 300); g.quadraticCurveTo(40, 250, 44, 110); g.lineTo(212, 110); g.quadraticCurveTo(216, 250, 128, 300); g.fillStyle = '#f2ead0'; g.fill(); g.strokeStyle = '#1a3a26'; g.lineWidth = 8; g.stroke();
  g.strokeStyle = '#4a5260'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, 270); g.lineTo(190, 120); g.moveTo(186, 270); g.lineTo(66, 120); g.stroke();
  g.fillStyle = '#2f6a46'; g.beginPath(); g.arc(128, 170, 34, 0, 6.3); g.fill(); g.fillRect(122, 190, 12, 50); })); }

// ---------- maison médiévale à colombages ----------
const FONDS = ['#f6efdc', '#f2e2b8', '#e8d8c8', '#f8f4ea', '#ecd6a8'], TOITS = ['#b8442a', '#9a3a26', '#c8603a', '#7a4a3a', '#a85032'];
export function maison(par, x, z, ry, o: any = {}) { const g = grp(par, x, 0, z); g.rotation.y = ry; const w = o.w ?? 5, d = o.d ?? 5, et = o.et ?? 3, h = 3, H = et * h, k = o.k ?? Math.floor(rnd(x * 3 + z) * 5);
  box(g, w, h, d, 0xc8bca4, 0, h / 2, 0, .04); // rez-de-chaussée en pierre
  const haut = M(new T.BoxGeometry(w + .3, H - h, d + .3), tmat(texColombage(FONDS[k], k)), 0, h + (H - h) / 2, 0, g, .04); haut.material.map.wrapS = haut.material.map.wrapT = T.RepeatWrapping; haut.material.map.repeat.set(Math.round(w / 2.5), et - 1);
  box(g, w + .45, .25, d + .45, 0x5a3a22, 0, h, 0, .02); // encorbellement
  // toit à deux pans (prisme) + cheminée
  const tg = new T.CylinderGeometry(1, 1, d + .8, 3); tg.rotateX(-Math.PI / 2); const sx = (w + .9) / 1.732, sy = w * .3; const toit = M(tg, tmat(texTuiles(TOITS[k])), 0, H + .5 * sy, 0, g, .05); toit.scale.set(sx, sy, 1);
  box(g, .7, 2.2, .7, 0x9a8a78, w * .25, H + w * .3, d * .2, .03); box(g, .85, .2, .85, 0x6a5a4a, w * .25, H + w * .3 + 1.1, d * .2, .02);
  // fenêtres (volets, jardinières fleuries) et porte, sur la façade +z
  const vitre = toon(0x3a5a8a), cadre = toon(0xf6f2ea), volet = toon([0x2f6a46, 0x3a6ab8, 0xa8402a, 0x5a3a22][k % 4]);
  for (let e = 1; e < et; e++) for (let i = 0; i < Math.max(1, Math.round(w / 2.4)); i++) { const fx = -w / 2 + (i + .5) * w / Math.max(1, Math.round(w / 2.4)), fy = e * h + 1.5;
    M(new T.BoxGeometry(.9, 1.2, .08), vitre, fx, fy, d / 2 + .17, g, .015); M(new T.BoxGeometry(1.05, .1, .12), cadre, fx, fy - .63, d / 2 + .2, g, 0);
    [-1, 1].forEach((s) => M(new T.BoxGeometry(.42, 1.2, .06), volet, fx + s * .68, fy, d / 2 + .2, g, .01));
    if ((i + e + k) % 2 === 0) { M(new T.BoxGeometry(1.0, .22, .3), toon(0x7a4a2a), fx, fy - .75, d / 2 + .35, g, .01); for (let f = 0; f < 4; f++) sph(g, .09, [0xff5a7a, 0xffd23a, 0xff8a3a, 0xffffff][f], fx - .35 + f * .23, fy - .58, d / 2 + .36, 1, 1, 1, 0, 8); } }
  M(new T.BoxGeometry(1.2, 2.1, .1), toon(0x6a4024), -w * .2, 1.05, d / 2 + .05, g, .02); cyl(g, .05, .05, .05, 0xd8b03a, -w * .2 + .4, 1.0, d / 2 + .12, 6, 0).rotation.x = Math.PI / 2;
  if (o.enseigne) { const en = grp(g, w * .3, 2.6, d / 2 + .7); box(en, .05, .05, 1.0, 0x2a2a2a, 0, 0, -.4, 0); box(en, .7, .5, .05, o.enseigne, 0, -.35, 0, .015); }
  return g; }

// ---------- zone ville ----------
export function creerMurs(par) { const Z = grp(par); const R: any = { g: Z, geants: [] };
  // ciel de coucher de soleil + nuages
  const ct = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3a5aa8'); gr.addColorStop(.35, '#e88a6a'); gr.addColorStop(.55, '#ffd08a'); gr.addColorStop(1, '#ffe8c0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); });
  R.ciel = new T.Mesh(new T.SphereGeometry(420, 32, 16), new T.MeshBasicMaterial({ map: ct, side: T.BackSide, fog: false, toneMapped: false })); Z.add(R.ciel);
  R.soleil = new T.Mesh(new T.CircleGeometry(18, 32), lum(0xfff0b0)); R.soleil.position.set(-120, 60, -380); R.soleil.lookAt(0, 0, 0); Z.add(R.soleil);
  for (let i = 0; i < 9; i++) { const n = grp(Z, -260 + i * 65, 70 + rnd(i) * 40, -300 - rnd(i * 2) * 60); n.scale.setScalar(5 + rnd(i * 3) * 3); [[0, 0, 0, 3], [3.2, -.6, 0, 2.3], [-3.1, -.7, .4, 2.2], [1.3, 1.7, 0, 2.2]].forEach(([a, b, c, r]) => sph(n, r, 0xffd8c0, a, b, c, 1, .8, 1, 0, 12)); }
  // sol : pavés dans la ville, plaine verte dehors, montagnes et forêt au loin
  const pv = texPaves(); pv.wrapS = pv.wrapT = T.RepeatWrapping; pv.repeat.set(40, 40); const sol = new T.Mesh(new T.CircleGeometry(RM, 64), tmat(pv)); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; Z.add(sol);
  const herbe = new T.Mesh(new T.RingGeometry(RM, 400, 64), toon(0x6aa84a)); herbe.rotation.x = -Math.PI / 2; herbe.position.y = -.02; herbe.receiveShadow = true; Z.add(herbe);
  for (let i = 0; i < 160; i++) { const a = rnd(i) * 6.28, d = 110 + rnd(i * 3) * 90; const s = 2 + rnd(i * 5) * 2.5; const sp = grp(Z, Math.cos(a) * d, 0, Math.sin(a) * d); cyl(sp, .4 * s, .5 * s, 1.2 * s, 0x6a4428, 0, .6 * s, 0, 6, 0); cone(sp, 2.2 * s, 6 * s, [0x2f7a4a, 0x3a8a52, 0x276a40][i % 3], 0, 4 * s, 0, 7, .1); }
  for (let i = 0; i < 12; i++) { const a = -2.6 + i * .45, d = 300; const m = cone(Z, 50 + rnd(i) * 40, 70 + rnd(i * 2) * 60, [0x6a7aa8, 0x7a88b0, 0x5a6a98][i % 3], Math.cos(a) * d, 25, Math.sin(a) * d, 6, 0); m.material.fog = false;
    const ng = cone(Z, 16 + rnd(i) * 8, 22, 0xf6f6ff, Math.cos(a) * d, 25 + (70 + rnd(i * 2) * 60) / 2 - 8, Math.sin(a) * d, 6, 0); }
  // REMPART : paroi en pierre, chemin de ronde, créneaux, canons, torches, bannières
  const pt = texPierre(); pt.wrapS = pt.wrapT = T.RepeatWrapping; pt.repeat.set(60, 4);
  const mur = new T.Mesh(new T.CylinderGeometry(RM, RM + 1.5, HM, 160, 1, true), tmat(pt, 0xffffff, { side: T.DoubleSide })); mur.position.y = HM / 2; mur.castShadow = mur.receiveShadow = true; Z.add(mur); R.mur = mur;
  const ronde = new T.Mesh(new T.RingGeometry(RM - 3, RM + .2, 160), toon(0x9a907e)); ronde.rotation.x = -Math.PI / 2; ronde.position.y = HM; ronde.receiveShadow = true; Z.add(ronde);
  const bord = new T.Mesh(new T.CylinderGeometry(RM - 3, RM - 3, 1.2, 160, 1, true), tmat(pt, 0xe0d8c8, { side: T.DoubleSide })); bord.position.y = HM - .6; Z.add(bord);
  const cren = new T.InstancedMesh(new T.BoxGeometry(1.6, 1.6, 1.0), toon(0xb8ad98), 200), o3 = new T.Object3D(); for (let i = 0; i < 200; i++) { const a = i / 200 * 6.283; o3.position.set(Math.cos(a) * (RM + .3), HM + .8, Math.sin(a) * (RM + .3)); o3.rotation.set(0, -a, 0); o3.updateMatrix(); cren.setMatrixAt(i, o3.matrix); } cren.castShadow = true; Z.add(cren);
  R.canons = []; for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 - .75 + i * .06; const c = grp(Z, Math.cos(a) * (RM - 1.6), HM, Math.sin(a) * (RM - 1.6)); c.rotation.y = -a + Math.PI / 2; c.lookAt(Math.cos(a) * 200, HM, Math.sin(a) * 200);
    box(c, 1.1, .5, 1.6, 0x6a4428, 0, .35, 0, .03); [-1, 1].forEach((s) => { const r = cyl(c, .4, .4, .15, 0x4a3020, s * .6, .4, -.3, 10, .02); r.rotation.z = Math.PI / 2; }); const f = cyl(c, .22, .3, 2.2, 0x2a2a30, 0, .85, .5, 12, .03); f.rotation.x = Math.PI / 2 - .12; R.canons.push(c); }
  R.torches = []; for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 - .7 + i * .1; if (Math.abs(Math.cos(a) * RM) < 12) continue; const tq = grp(Z, Math.cos(a) * (RM - .9), HM, Math.sin(a) * (RM - .9)); cyl(tq, .08, .08, 1.6, 0x4a3020, 0, .8, 0, 6, .02); const fl = cone(tq, .22, .6, 0xffb030, 0, 1.85, 0, 8, 0); fl.material = lum(0xffb030); R.torches.push(fl); }
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 - .5 + i * .16; const b = new T.Mesh(new T.PlaneGeometry(4, 6), tmat(texEmblemeGarde(), 0xffffff, { side: T.DoubleSide })); b.position.set(Math.cos(a) * (RM - .15), HM - 4.5, Math.sin(a) * (RM - .15)); b.lookAt(0, HM - 4.5, 0); Z.add(b); }
  // grande PORTE (côté -z) : arche de pierre, battants cloutés, herse
  const pg = grp(Z, 0, 0, -RM + .4); box(pg, 16, 18, 3.5, 0xa89c86, 0, 9, 0, .08); const ar = M(new T.CylinderGeometry(5.5, 5.5, 3.8, 24, 1, false, 0, Math.PI), 0x4a3a2a, 0, 9, 0, pg, 0); ar.rotation.x = Math.PI / 2; ar.rotation.z = Math.PI / 2; ar.rotation.y = 0;
  box(pg, 11, 9, 3.8, 0x4a3a2a, 0, 4.5, 0, 0); [-1, 1].forEach((s) => { const bt = box(pg, 5.3, 13.5, .5, 0x7a4a2a, s * 2.75, 6.75, 1.4, .05); for (let j = 0; j < 4; j++) box(bt, 5.4, .3, .55, 0x3a3a3a, 0, -5 + j * 3.3, 0, 0); for (let j = 0; j < 12; j++) sph(bt, .14, 0x2a2a2a, -2 + (j % 4) * 1.3, -4 + Math.floor(j / 4) * 3.5, .3, 1, 1, .6, 0, 6); });
  [-1, 1].forEach((s) => { box(pg, 3, 26, 4.5, 0xb2a690, s * 9.5, 13, 0, .08); cone(pg, 2.6, 5, 0x5a3a2a, s * 9.5, 28.5, 0, 4, .06).rotation.y = Math.PI / 4; });
  // ÉGLISE + clocher à horloge
  const eg = grp(Z, 22, 0, -30); eg.rotation.y = -.4; box(eg, 9, 10, 16, 0xe8dcc4, 0, 5, 0, .06); const te = new T.CylinderGeometry(1, 1, 16.6, 3); te.rotateX(-Math.PI / 2); M(te, tmat(texTuiles('#5a6a7a')), 0, 12.0, 0, eg, .06).scale.set(5.6, 4, 1);
  box(eg, 5, 26, 5, 0xe0d4bc, 0, 13, -9.5, .07); cone(eg, 3.9, 12, 0x4a5a6a, 0, 32, -9.5, 4, .08).rotation.y = Math.PI / 4; box(eg, 1, 1.4, .1, 0xd8b03a, 0, 39, -9.5, 0);
  const horl = M(new T.CircleGeometry(1.5, 32), toon(0xfff8e8), 0, 20, -6.95, eg, 0); const aig = box(eg, .12, 1.1, .05, 0x1a1a1a, 0, 20.4, -6.9, 0); const aig2 = box(eg, .1, .8, .05, 0x1a1a1a, .3, 20, -6.9, 0); aig2.rotation.z = -1.2;
  [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) { const v = M(new T.PlaneGeometry(1.4, 3.6), lum(0x6a8ad8), s * 4.52, 5.5, -5 + i * 3.4, eg, 0); v.rotation.y = s * Math.PI / 2; } });
  const rosace = M(new T.CircleGeometry(1.8, 24), lum(0xd86a8a), 0, 7.5, 8.05, eg, 0);
  // PLACE centrale : fontaine + étals du marché
  const pl = grp(Z, 0, 0, -34); R.place = pl; cyl(pl, 3.6, 3.8, .9, 0xb8ad98, 0, .45, 0, 28, .05); const eau = new T.Mesh(new T.CircleGeometry(3.3, 28), toon(0x5ab8e8)); eau.rotation.x = -Math.PI / 2; eau.position.y = .8; pl.add(eau); cyl(pl, .5, .7, 3, 0xc8bca4, 0, 2, 0, 12, .04); cyl(pl, 1.4, .3, .5, 0xc8bca4, 0, 3.5, 0, 16, .03); sph(pl, .5, 0x8ab8a0, 0, 4.3, 0, 1, 1.3, 1, .03);
  R.jets = [0, 1, 2, 3].map((i) => { const j = cone(pl, .08, 1.6, 0xbfe8ff, Math.cos(i * 1.57) * .9, 3.2, Math.sin(i * 1.57) * .9, 6, 0); j.material = new T.MeshBasicMaterial({ color: 0xd8f2ff, transparent: true, opacity: .8 }); j.rotation.z = Math.cos(i * 1.57) * .6; j.rotation.x = -Math.sin(i * 1.57) * .6; return j; });
  [[-9, 2, .6], [-8, -6, .9], [9, -5, -.8], [8, 4, -.5]].forEach(([x, z, ry], i) => { const e = grp(pl, x, 0, z); e.rotation.y = ry; box(e, 3.2, 1, 1.4, 0x8a5a32, 0, .5, 0, .03); [-1.5, 1.5].forEach((px) => [-.6, .6].forEach((pz) => cyl(e, .06, .06, 2.6, 0x6a4024, px, 1.3, pz, 6, .01)));
    const au = box(e, 3.6, .12, 1.9, [0xe8442a, 0x3a8ad8, 0xffc83a, 0x4fae4a][i], 0, 2.7, .1, .02); au.rotation.x = .15; for (let f = 0; f < 6; f++) sph(e, .16, [0xff5a3a, 0xffc83a, 0x6ad84a, 0xff8a2a][(f + i) % 4], -1.1 + f * .45, 1.15, .1, 1, 1, 1, .01, 8); });
  // MAISONS : îlots denses autour des rues, détaillées près de la porte et de la place
  R.maisons = []; const rue = (x, z) => Math.abs(x) < 4.5 || Math.hypot(x, z + 34) < 14 || (Math.abs(z + 34) < 3.5);
  for (let gx = -60; gx <= 60; gx += 6.5) for (let gz = -66; gz <= 60; gz += 6.5) { const x = gx + (rnd(gx * 7 + gz) - .5) * 1.2, z = gz + (rnd(gz * 3 + gx) - .5) * 1.2; const d = Math.hypot(x, z);
    if (d > RM - 6 || rue(x, z) || Math.hypot(x - 22, z + 30) < 12) continue; const pres = z < -10 && Math.abs(x) < 34;
    if (pres) R.maisons.push(maison(Z, x, z, x > 0 ? -Math.PI / 2 : Math.PI / 2, { w: 5.6, d: 5.6, et: 2 + Math.floor(rnd(x + z * 2) * 3), enseigne: rnd(x * z) > .8 ? 0xe8b83a : 0 }));
    else { const h = 6 + rnd(x + z) * 6; box(Z, 5.6, h, 5.6, [0xf2e8d4, 0xecd8b0, 0xe8dcd0][Math.floor(rnd(x) * 3)], x, h / 2, z, .04); const t = cone(Z, 4.3, 3.2, [0xb8442a, 0x9a3a26, 0xc8603a][Math.floor(rnd(z) * 3)], x, h + 1.6, z, 4, .05); t.rotation.y = Math.PI / 4; } }
  // géants à l'horizon (silhouettes) pour le rebondissement
  R.horde = grp(Z); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * .14, d = 150 + rnd(i) * 70, s = 2.2 + rnd(i * 3) * 1.2; const gg = grp(R.horde, Math.cos(a) * d, 0, Math.sin(a) * d); gg.scale.setScalar(s); const col = 0xc88a6a;
    sph(gg, 1.6, col, 0, 9, 0, 1.1, 1.5, .8, .1); sph(gg, 1.1, col, 0, 12.4, 0, 1, 1.1, 1, .08); [-1, 1].forEach((sg) => { const b = cyl(gg, .45, .4, 5.5, col, sg * 2.0, 8.4, 0, 8, .06); b.rotation.z = sg * (.2 + rnd(i + sg) * .4); cyl(gg, .6, .5, 6.5, col, sg * .8, 3.3, 0, 8, .06); });
    [-1, 1].forEach((sg) => sph(gg, .18, 0x2a1a1a, sg * .4, 12.6, .9, 1, 1, .4, 0, 8)); } R.horde.visible = false;
  R.animer = (t) => { R.torches.forEach((f, i) => f.scale.set(1 + Math.sin(t * 9 + i) * .15, 1 + Math.sin(t * 11 + i * 2) * .25, 1)); R.jets.forEach((j, i) => (j.scale.y = 1 + Math.sin(t * 6 + i) * .08)); aig.rotation.z = -t * .05; };
  return R; }

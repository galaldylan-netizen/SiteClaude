// @ts-nocheck
// LION DANSEUR (personnage fictif de test) — fourrure en « coquilles » (shell fur), crinière volumineuse, yeux 3D brillants.
// Même squelette que les avatars (bassin → torse → tete ; bras[i].e/c ; jambes[i].h/g) → compatible avec danse(c, D, i).
import * as T from 'three';
import { canvasTex, rnd } from '../moteur/outils3d';

// ---------- fourrure : N coquilles décalées le long de la normale, découpées par une carte de « poils » ----------
const POILS = new Map();
// carte de poils : cellules de 8 px, chacune un poil conique (valeur = hauteur du poil × (1 − distance au centre)) → mèches nettes, pas de « sable »
function poils(seed = 1) { if (POILS.has(seed)) return POILS.get(seed);
  const R = 512, C = 8, c = document.createElement('canvas'); c.width = c.height = R; const g = c.getContext('2d'); const im = g.createImageData(R, R);
  for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const cy = Math.floor(y / C), xs = x + (cy % 2) * C / 2, cx = Math.floor(xs / C) % (R / C), id = cx * 977 + cy * 131 + seed * 7919;
    const ox = (rnd(id) - .5) * 3.5, oy = (rnd(id * 3) - .5) * 3.5, d = Math.hypot(xs % C - C / 2 + .5 - ox, y % C - C / 2 + .5 - oy) / (C * .62);
    const hgt = .35 + .65 * Math.pow(rnd(id * 7), .7); const v = Math.max(0, hgt * (1 - d)) * 255; const i = (y * R + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; POILS.set(seed, t); return t; }
export function fourrure(m, o: any = {}) {
  const N = o.couches ?? 18, L = o.long ?? .05, rep = o.rep ?? [14, 10], base = new T.Color(o.base ?? o.col), pointe = new T.Color(o.pointe ?? o.col), grav = o.grav ?? .4;
  const tex = poils(o.seed ?? 1).clone(); tex.needsUpdate = true; tex.repeat.set(rep[0], rep[1]); m.userData.coquilles = [];
  for (let i = 1; i <= N; i++) { const h = i / N;
    const mt = new T.MeshStandardMaterial({ color: base.clone().lerp(pointe, h).multiplyScalar(.55 + .45 * h), roughness: .85, alphaMap: tex, alphaTest: .03 + h * .85, side: T.DoubleSide });
    mt.onBeforeCompile = (s) => { s.uniforms.uOff = { value: L * h }; s.uniforms.uG = { value: grav * L * h * h };
      s.vertexShader = 'uniform float uOff; uniform float uG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * uOff; transformed.y -= uG;'); };
    mt.customProgramCacheKey = () => 'fur'; // un seul shader partagé (valeurs par matériau via uniforms)
    const sh = new T.Mesh(m.geometry, mt); sh.castShadow = false; sh.receiveShadow = true; m.add(sh); m.userData.coquilles.push(sh); }
  return m; }

const pm = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
function sph(par, r, mat, x, y, z, sx = 1, sy = 1, sz = 1, seg = 40) { const m = new T.Mesh(new T.SphereGeometry(r, seg, Math.round(seg * .75)), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function caps(par, r, len, mat, x, y, z) { const m = new T.Mesh(new T.CapsuleGeometry(r, len, 10, 28), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }

const OR = 0xe0a040, OR2 = 0xf3c46a, CREME = 0xfbe6c0, CRIN = 0xb5541c, CRIN2 = 0xe98a2a;
const furCorps = (m, rep = [12, 10]) => fourrure(m, { col: OR, base: 0xa86418, pointe: 0xffd27a, long: .05, couches: 16, rep: [rep[0] * .45, rep[1] * .45], seed: 2, grav: .5 });

export function lion(par, o: any = {}) {
  const g = grp(par); const peau = pm(OR), creme = pm(CREME), crin = pm(CRIN);
  // ----- bassin + torse -----
  const bassin = grp(g, 0, .94, 0); furCorps(sph(bassin, .3, peau, 0, .02, 0, 1.05, .8, .85), [12, 8]);
  const torse = grp(bassin, 0, .1, 0); furCorps(sph(torse, .34, peau, 0, .34, 0, 1, 1.18, .8), [14, 12]);
  fourrure(sph(torse, .2, creme, 0, .3, .19, 1, 1.3, .55), { col: CREME, base: 0xe8c890, pointe: 0xfff4dc, long: .03, couches: 12, rep: [3, 3], seed: 3 }); // ventre
  // ----- tête -----
  const tete = grp(torse, 0, .74, 0);
  const crane = furCorps(sph(tete, .3, peau, 0, .26, .02, 1.05, .98, .95), [12, 10]);
  // crinière : grosse boule de poils longs, plus foncés vers la pointe, et mèches qui dépassent
  const cr = new T.Mesh(new T.TorusGeometry(.37, .16, 28, 64), crin); cr.position.set(0, .27, -.04); cr.scale.set(1, 1.02, .8); cr.castShadow = true; tete.add(cr);
  fourrure(cr, { col: CRIN, base: 0x6a2408, pointe: 0xffa040, long: .2, couches: 30, rep: [7, 2.4], seed: 4, grav: 1.2 });
  const dos = sph(tete, .4, crin, 0, .27, -.16, 1.05, 1.05, .6, 40); fourrure(dos, { col: CRIN, base: 0x6a2408, pointe: 0xffa040, long: .18, couches: 26, rep: [5, 3.5], seed: 11, grav: 1.2 });
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + rnd(i) * .3, r = .5 + rnd(i * 2) * .05; const m = sph(tete, .13, crin, Math.cos(a) * r, .24 + Math.sin(a) * r, -.14 - rnd(i * 3) * .06, 1, 1.25, .9, 20);
    m.rotation.z = a - Math.PI / 2; fourrure(m, { col: CRIN, base: 0x6a2408, pointe: 0xffa040, long: .16, couches: 22, rep: [2.2, 2.2], seed: 5 + i % 3, grav: 1.3 }); }
  // museau + menton
  fourrure(sph(tete, .14, creme, 0, .14, .26, 1.35, .82, .9), { col: CREME, base: 0xe8c890, pointe: 0xfff8e8, long: .018, couches: 10, rep: [2.6, 2], seed: 6 });
  sph(tete, .075, pm(0xf2dcb0), 0, .05, .27, 1.1, .55, .8); // menton
  const nez = sph(tete, .06, pm(0x5a2a22, { roughness: .35 }), 0, .2, .38, 1.3, .8, .9); nez.rotation.x = .3;
  sph(tete, .018, pm(0xffffff, { roughness: .1 }), -.025, .225, .43); // reflet nez
  // bouche (décalque sous le nez) : sourire / ouverte
  const bm = new T.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false });
  const bouche = new T.Mesh(new T.PlaneGeometry(.26, .16), bm); bouche.position.set(0, .085, .43); bouche.rotation.x = -.3; bouche.renderOrder = 5; bm.depthTest = true; tete.add(bouche);
  const BOU = {}; const tBouche = (k) => BOU[k] || (BOU[k] = canvasTex(256, 160, (x) => { x.lineCap = 'round'; x.strokeStyle = '#4a1a14'; x.lineWidth = 9;
    x.beginPath(); x.moveTo(128, 18); x.lineTo(128, 52); x.stroke();
    if (k === 'ouvert') { x.fillStyle = '#5a1820'; x.beginPath(); x.moveTo(60, 52); x.quadraticCurveTo(128, 175, 196, 52); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ff7f8f'; x.beginPath(); x.ellipse(128, 108, 38, 22, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(78, 52, 100, 12); }
    else { x.beginPath(); x.moveTo(128, 52); x.quadraticCurveTo(100, 92, 62, 66); x.moveTo(128, 52); x.quadraticCurveTo(156, 92, 194, 66); x.stroke(); } }));
  // yeux 3D : blanc, iris ambre, pupille, double reflet ; paupières pour le clignement
  const yeux = [-1, 1].map((s) => { const e = grp(tete, s * .12, .33, .25); sph(e, .085, pm(0xffffff, { roughness: .15 }), 0, 0, 0, 1, 1.1, .7, 32);
    sph(e, .055, pm(0xd88a1a, { roughness: .2 }), 0, -.005, .045, 1, 1.1, .5, 24); sph(e, .032, pm(0x120808, { roughness: .1 }), 0, -.005, .065, 1, 1.15, .4, 20);
    sph(e, .016, pm(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 }), s * -.018, .025, .078, 1, 1, .5, 12); sph(e, .008, pm(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 }), s * .02, -.022, .078, 1, 1, .5, 10);
    const pau = sph(e, .09, peau, 0, 0, .005, 1.04, 1.12, .76, 32); pau.material = pm(OR); pau.userData.ferme = 0;
    const sour = sph(tete, .05, crin, s * .13, .45, .27, 1.7, .45, .6, 16); sour.rotation.z = s * -.25; return { e, pau, sour, s }; });
  // oreilles rondes dans la crinière
  [-1, 1].forEach((s) => { const or = sph(tete, .085, peau, s * .27, .52, -.04, 1, 1, .55); fourrure(or, { col: OR, base: 0xb07020, pointe: OR2, long: .02, couches: 8, rep: [1.6, 1.6], seed: 7 }); sph(tete, .05, pm(0xe8907a), s * .27, .52, .0, 1, 1, .3); });
  // ----- bras (épaule → coude → patte) -----
  const bras = [1, -1].map((s) => { const e = grp(torse, s * .38, .6, 0); furCorps(caps(e, .1, .2, peau, 0, -.16, 0), [6, 8]);
    const c = grp(e, 0, -.34, 0); furCorps(caps(c, .09, .18, peau, 0, -.13, 0), [6, 8]); const main = sph(c, .11, creme, 0, -.33, .01, 1, .9, 1);
    fourrure(main, { col: CREME, base: 0xe8c890, pointe: 0xfff4dc, long: .02, couches: 8, rep: [1.8, 1.8], seed: 8 }); return { e, c, main }; });
  // ----- jambes (hanche → genou → grosse patte) -----
  const jambes = [1, -1].map((s) => { const h = grp(bassin, s * .15, -.04, 0); furCorps(caps(h, .12, .22, peau, 0, -.2, 0), [6, 8]);
    const gn = grp(h, 0, -.44, 0); furCorps(caps(gn, .1, .2, peau, 0, -.17, 0), [6, 8]); const pied = sph(gn, .13, creme, 0, -.4, .07, 1, .6, 1.45);
    fourrure(pied, { col: CREME, base: 0xe8c890, pointe: 0xfff4dc, long: .02, couches: 8, rep: [2, 1.8], seed: 9 }); return { h, g: gn }; });
  // ----- queue : chaîne de segments (suit le bassin avec retard) + touffe -----
  const queue = []; let pq = grp(bassin, 0, .02, -.24); for (let i = 0; i < 7; i++) { const sgm = grp(pq, 0, 0, i ? -.11 : 0); const m = caps(sgm, .035, .08, peau, 0, 0, -.06); m.rotation.x = Math.PI / 2; queue.push(sgm); pq = sgm; }
  fourrure(sph(pq, .09, crin, 0, 0, -.16, 1, 1, 1.4, 24), { col: CRIN, base: 0x6a2408, pointe: 0xffa040, long: .14, couches: 18, rep: [2.4, 2.4], seed: 10, grav: 1 });
  const L: any = { piedY: -.47, g, bassin, torse, tete, bras, jambes, yeux, queue, bm, tBouche, cr, o, ex: 'joie' };
  L.bouche = (k) => { bm.map = tBouche(k); bm.needsUpdate = true; }; L.bouche('sourire');
  return L;
}
// animation « vivante » : clignements, sourcils, queue qui fouette avec retard, crinière qui rebondit
export function vieLion(L, t, vit = 0) {
  const cl = (t * 1.0) % 3.1, bl = cl < .12 ? Math.sin(cl / .12 * Math.PI) : 0;
  L.yeux.forEach(({ pau, sour, s }) => { pau.visible = bl > .05; pau.scale.y = 1.12 * Math.max(.25, bl); pau.position.y = .06 * (1 - bl); sour.position.y = .45 + Math.sin(t * 6) * .01; });
  L.queue.forEach((q, i) => { q.rotation.y = Math.sin(t * 5 - i * .55) * (.18 + vit * .25); q.rotation.x = -.18 + Math.sin(t * 3.3 - i * .4) * .08; });
  L.cr.scale.y = 1.02 + Math.sin(t * 6.2) * .015 + vit * .02;
}

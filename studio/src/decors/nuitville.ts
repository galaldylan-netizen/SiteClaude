// @ts-nocheck
// DÉCORS « LE CARNET » (anime cel-shading, thriller ORIGINAL dans une grande ville japonaise la nuit) :
//  CHAMBRE (x 0)   : chambre d'étudiant : bureau, lampe, carnet noir (symbole ORIGINAL : œil-croissant), écran d'ordinateur, piles de livres,
//                    étagères, lit, réveil numérique, poster, plante, fenêtre sur la ville (gratte-ciel éclairés), rideaux, pluie sur la vitre.
//  RUE (x 300)     : rue de quartier japonais la nuit : immeubles, enseignes au néon (formes abstraites), distributeurs lumineux, poteaux électriques
//                    et câbles, passage piéton, feux, réverbères, flaques, pluie.
//  TOIT (x 600)    : toit d'immeuble sous la pluie : garde-corps, château d'eau, climatiseurs, panorama de gratte-ciel, antennes à feux rouges.
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0, o = {}) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .02) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 14, ew = .02) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .02, seg = 16) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const lum = (c, o: any = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false, ...o });
const plan = (par, w, h, mat, x, y, z, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; };

// ---------- textures ----------
const TX: any = {};
// façade d'immeuble : grille de fenêtres, certaines allumées
export function texFacade(seed = 1, base = '#2a2f45') { const k = 'f' + seed + base; return TX[k] || (TX[k] = canvasTex(256, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 24; r++) for (let c = 0; c < 8; c++) { const on = rnd(r * 13 + c * 7 + seed) > .55; g.fillStyle = on ? ['#ffe6a0', '#fff4d0', '#a8d8ff', '#ffd080'][(r + c + seed) % 4] : '#161a2a'; g.fillRect(c * 32 + 6, r * 21 + 5, 20, 12); } })); }
// enseigne néon ABSTRAITE (pas de texte lisible) : cadre + traits lumineux
function texNeon(c1, c2, seed) { const k = 'n' + c1 + seed; return TX[k] || (TX[k] = canvasTex(128, 384, (g) => { g.fillStyle = '#10101a'; g.fillRect(0, 0, 128, 384); g.strokeStyle = c1; g.lineWidth = 7; g.shadowColor = c1; g.shadowBlur = 12; g.strokeRect(10, 10, 108, 364);
  g.strokeStyle = c2; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const y = 40 + i * 85; g.beginPath(); g.moveTo(34, y + rnd(i + seed) * 20); g.lineTo(94, y + 10); g.moveTo(64, y - 10); g.lineTo(64, y + 50); g.moveTo(36, y + 45); g.quadraticCurveTo(64, y + 20 + rnd(i * 3 + seed) * 30, 92, y + 48); g.stroke(); } })); }
// carnet : couverture noire + symbole ORIGINAL (œil dans un croissant) ; page avec écriture manuscrite
let TCOUV; export function texCouverture() { return TCOUV || (TCOUV = canvasTex(256, 340, (g) => { g.fillStyle = '#121216'; g.fillRect(0, 0, 256, 340); g.strokeStyle = '#8a1a22'; g.lineWidth = 6; g.strokeRect(14, 14, 228, 312);
  g.strokeStyle = '#c8b070'; g.lineWidth = 6; g.beginPath(); g.arc(128, 170, 52, Math.PI * .3, Math.PI * 1.7); g.arc(146, 164, 42, Math.PI * 1.55, Math.PI * .45, true); g.closePath(); g.stroke();
  g.beginPath(); g.ellipse(116, 170, 20, 12, 0, 0, 6.3); g.stroke(); g.fillStyle = '#8a1a22'; g.beginPath(); g.arc(116, 170, 7, 0, 6.3); g.fill(); })); }
let TPAGE; export function texPage() { return TPAGE || (TPAGE = canvasTex(512, 340, (g) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 512, 340); g.strokeStyle = 'rgba(80,110,170,.35)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(14, i * 28); g.lineTo(498, i * 28); g.stroke(); }
  g.fillStyle = '#1a1a2a'; g.font = 'italic 600 30px Georgia, serif'; g.fillText('Ce soir,', 40, 80); g.fillText('je dors parfaitement.', 40, 136); g.strokeStyle = '#1a1a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 150); g.lineTo(330, 150); g.stroke();
  g.fillStyle = 'rgba(26,26,42,.5)'; g.font = 'italic 500 22px Georgia, serif'; g.fillText('— Kaï', 360, 200); g.fillStyle = 'rgba(26,26,42,.18)'; g.font = 'italic 500 18px Georgia, serif'; g.fillText('Le détective m\'apportera la solution.', 40, 300); })); }
function texReveil(txt) { const k = 'r' + txt; return TX[k] || (TX[k] = canvasTex(256, 110, (g) => { g.fillStyle = '#0a0a10'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#ff3a3a'; g.shadowColor = '#ff3a3a'; g.shadowBlur = 10; g.font = 'bold 78px monospace'; g.textAlign = 'center'; g.fillText(txt, 128, 82); })); }
function texEcran() { return TX.e || (TX.e = canvasTex(320, 200, (g) => { g.fillStyle = '#0e1a2e'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#3a8ad8'; g.fillRect(0, 0, 320, 18); for (let i = 0; i < 9; i++) { g.fillStyle = ['#a8d8ff', '#5ab8e8', '#e8e8f0'][i % 3]; g.fillRect(16, 30 + i * 18, 60 + rnd(i) * 200, 8); } })); }
function texPoster() { return TX.po || (TX.po = canvasTex(200, 280, (g) => { const gr = g.createLinearGradient(0, 0, 0, 280); gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(1, '#d84a6a'); g.fillStyle = gr; g.fillRect(0, 0, 200, 280); g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(100, 110, 44, 0, 6.3); g.fill(); g.fillStyle = '#1a1a2a'; g.fillRect(0, 200, 200, 80); })); }
function texSkyline() { return TX.s || (TX.s = canvasTex(1024, 384, (g) => { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#0a0f24'); gr.addColorStop(1, '#2a2050'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 60; i++) { const x = rnd(i) * 1024, w = 20 + rnd(i * 3) * 60, h = 80 + rnd(i * 5) * 260; g.fillStyle = ['#161a30', '#1c2038', '#12162a'][i % 3]; g.fillRect(x, 384 - h, w, h); for (let k = 0; k < h / 12; k++) for (let c = 0; c < w / 10; c++) if (rnd(i * 100 + k * 7 + c) > .62) { g.fillStyle = rnd(k + c + i) > .5 ? '#ffe6a0' : '#a8d8ff'; g.fillRect(x + c * 10 + 3, 384 - h + k * 12 + 4, 4, 5); } if (i % 7 === 0) { g.fillStyle = '#ff3030'; g.fillRect(x + w / 2 - 2, 384 - h - 8, 4, 4); } } })); }

// pluie instanciée autour d'un point
function pluie(par, n, cx, cz, r, h = 20) { const im = new T.InstancedMesh(new T.BoxGeometry(.02, .7, .02), new T.MeshBasicMaterial({ color: 0xb8c8ff, transparent: true, opacity: .45, toneMapped: false }), n); par.add(im); const o3 = new T.Object3D();
  return { im, animer: (t) => { for (let i = 0; i < n; i++) { o3.position.set(cx + (rnd(i) - .5) * r, h - ((t * 18 + rnd(i * 7) * h) % h), cz + (rnd(i * 3) - .5) * r); o3.rotation.set(.15, 0, .1); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); } im.instanceMatrix.needsUpdate = true; } }; }

// ---------- CHAMBRE ----------
function zoneChambre(par) { const Z = grp(par, 0, 0, 0); const R: any = { g: Z }; const W = 7, D = 6, H = 3;
  // murs, sol en parquet, plafond
  const parquet = canvasTex(256, 256, (g) => { g.fillStyle = '#7a5a3e'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5a3e28'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); g.beginPath(); g.moveTo((i * 97) % 256, i * 32); g.lineTo((i * 97) % 256, i * 32 + 32); g.stroke(); } }); parquet.wrapS = parquet.wrapT = T.RepeatWrapping; parquet.repeat.set(3, 3);
  const sol = M(new T.PlaneGeometry(W, D), new T.MeshToonMaterial({ map: parquet }), 0, 0, 0, Z, 0); sol.rotation.x = -Math.PI / 2;
  const mc = 0x4a5878; box(Z, W, H, .1, mc, 0, H / 2, -D / 2, 0); box(Z, .1, H, D, mc, -W / 2, H / 2, 0, 0); box(Z, .1, H, D, mc, W / 2, H / 2, 0, 0); box(Z, W, .1, D, 0x3a4560, 0, H, 0, 0);
  box(Z, W, .12, .04, 0xe8e0d0, 0, .06, -D / 2 + .07, 0); // plinthe
  // fenêtre (mur du fond) sur la ville + rideaux + pluie sur la vitre
  const vue = plan(Z, 2.6, 1.6, lum(0xffffff, { map: texSkyline() }), 1.2, 1.75, -D / 2 + .06); R.vue = vue;
  [[-1.3, 1.75, .08, 1.7], [1.3, 1.75, .08, 1.7], [0, 2.6, 2.7, .08], [0, .9, 2.7, .1], [0, 1.75, .06, 1.6]].forEach(([x, y, w, h]) => box(Z, w, h, .12, 0xe8e8ee, 1.2 + x, y, -D / 2 + .1, .01));
  R.gouttes = []; for (let i = 0; i < 26; i++) { const gt = new T.Mesh(new T.CircleGeometry(.018 + rnd(i) * .012, 8), lum(0xc8d8ff, { transparent: true, opacity: .7 })); gt.position.set(1.2 + (rnd(i * 3) - .5) * 2.4, 1.0 + rnd(i * 5) * 1.5, -D / 2 + .13); Z.add(gt); R.gouttes.push(gt); }
  [-1, 1].forEach((s) => { const rg = new T.PlaneGeometry(.7, 2.3, 8, 1), P = rg.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 18) * .05); rg.computeVertexNormals(); const r = M(rg, new T.MeshToonMaterial({ color: 0x8a2a3a, side: T.DoubleSide }), 1.2 + s * 1.55, 1.75, -D / 2 + .25, Z, 0); });
  // BUREAU (contre le mur gauche) : lampe, carnet, écran, livres, tasse, stylo
  const bu = grp(Z, -2.6, 0, -1.0); R.bureau = bu; box(bu, 1.1, .06, 2.0, 0x3a2a22, 0, .76, 0, .02); [[-.45, -.9], [.45, -.9], [-.45, .9], [.45, .9]].forEach(([x, z]) => box(bu, .06, .76, .06, 0x2a1e18, x, .38, z, .01)); box(bu, .5, .5, .9, 0x3a2a22, .2, .5, .5, .015);
  const ec = grp(bu, -.35, .76, -.3); box(ec, .06, .5, .8, 0x1a1a22, 0, .45, 0, .015); const scr = plan(ec, .74, .44, lum(0xffffff, { map: texEcran() }), .035, .45, 0, Math.PI / 2); box(ec, .2, .2, .2, 0x1a1a22, 0, .1, 0, .01); R.ecran = scr;
  const la = grp(bu, -.3, .76, .75); cyl(la, .12, .14, .04, 0x1a1a1a, 0, .02, 0, 12); const br = cyl(la, .015, .015, .55, 0x1a1a1a, 0, .3, 0, 6); br.rotation.z = .3; const ab = new T.Mesh(new T.ConeGeometry(.15, .18, 16, 1, true), toon(0x1a1a1a, { side: T.DoubleSide })); ab.position.set(.15, .55, 0); ab.rotation.z = -.9; la.add(ab); encre(ab, .01);
  R.ampoule = sph(la, .05, 0xfff0c0, .2, .5, 0, 1, 1, 1, 0, 8); R.ampoule.material = lum(0xfff0c0); R.lampe = new T.SpotLight(0xffd8a0, 6, 4, .9, .5, 1.5); R.lampe.position.set(-2.6 - .1, 1.3, -.25); R.lampe.target.position.set(-2.45, .78, -.6); Z.add(R.lampe, R.lampe.target);
  // le CARNET (ouvert sur le bureau) : couverture + 2 pages
  const ca = grp(bu, .05, .795, -.55); R.carnet = ca; ca.rotation.y = -.2; box(ca, .44, .02, .62, new T.MeshToonMaterial({ map: texCouverture() }), 0, 0, 0, .006);
  R.page = plan(ca, .42, .3, new T.MeshToonMaterial({ map: texPage() }), 0, .013, 0); R.page.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); R.page.scale.set(1.4, 1.95, 1);
  R.stylo = cyl(bu, .008, .008, .16, 0x1a1a1a, .15, .81, -.4, 6, 0); R.stylo.rotation.set(Math.PI / 2, 0, .6);
  [[.2, -.85, .14, 0x8a2a2a], [.2, -.85, .28, 0x2a5a8a], [.2, -.85, .4, 0xe8c86a]].forEach(([x, z, y, c], i) => box(bu, .3, .1, .4, c, x, .76 + y - .06, z, .01)); const tasse = cyl(bu, .045, .04, .1, 0xf6f2ea, .3, .82, .2, 10, .008);
  const ch = grp(Z, -1.8, 0, -.8); ch.rotation.y = Math.PI / 2; box(ch, .5, .08, .5, 0x1a1a22, 0, .48, 0, .01); box(ch, .5, .6, .06, 0x1a1a22, 0, .82, -.25, .01); cyl(ch, .03, .03, .45, 0x6a6a72, 0, .24, 0, 6, 0); R.chaise = ch;
  // LIT (mur droit) + réveil + table de nuit
  const lit = grp(Z, 2.4, 0, .6); R.lit = lit; box(lit, 1.4, .35, 2.2, 0x3a2a22, 0, .18, 0, .02); box(lit, 1.36, .2, 2.12, 0xf0f0f6, 0, .45, 0, .015); R.couette = box(lit, 1.42, .14, 1.5, 0x2a3a6a, 0, .6, .32, .015); box(lit, 1.4, .8, .08, 0x3a2a22, 0, .55, -1.1, .015);
  R.oreillerPlat = box(lit, .7, .07, .4, 0xf6f6fa, 0, .59, -.75, .01);
  const tn = grp(Z, 2.4, 0, -.95); box(tn, .5, .5, .45, 0x3a2a22, 0, .25, 0, .015); const rv = grp(tn, 0, .5, .05); box(rv, .26, .13, .1, 0x1a1a1a, 0, .065, 0, .008); R.reveil = plan(rv, .22, .095, lum(0xffffff, { map: texReveil('00:00') }), 0, .065, .051);
  R.setHeure = (txt) => { R.reveil.material.map = texReveil(txt); R.reveil.material.needsUpdate = true; };
  // étagère + livres, poster, plante, sac de cours, tapis
  const et = grp(Z, -1.0, 0, -D / 2 + .2); for (let k = 0; k < 3; k++) { box(et, 1.4, .04, .3, 0x5a4030, 0, 1.2 + k * .45, 0, .01); for (let i = 0; i < 9; i++) if (rnd(i + k * 9) > .2) box(et, .1, .3 + rnd(i * k + 2) * .08, .22, [0x8a2a2a, 0x2a5a8a, 0xe8c86a, 0x3a7a4a, 0x6a3a8a, 0xf2f2f2][(i + k) % 6], -.6 + i * .14, 1.37 + k * .45, 0, .006); }
  plan(Z, .7, .98, new T.MeshToonMaterial({ map: texPoster() }), 2.2, 1.9, -D / 2 + .06);
  const pt = grp(Z, -3.1, 0, 1.9); cyl(pt, .16, .12, .3, 0xd8643c, 0, .15, 0, 12, .01); for (let i = 0; i < 6; i++) sph(pt, .16, 0x3a8a4a, Math.cos(i) * .12, .42 + (i % 3) * .1, Math.sin(i) * .12, 1, 1.4, .6, .01, 8);
  const tap = new T.Mesh(new T.CircleGeometry(1.1, 32), toon(0x6a3a4a)); tap.rotation.x = -Math.PI / 2; tap.position.set(.2, .01, .6); tap.scale.y = .7; Z.add(tap);
  R.plafonnier = new T.PointLight(0x8aa0ff, 1.2, 9, 1.4); R.plafonnier.position.set(0, 2.7, 0); Z.add(R.plafonnier); R.lune = new T.DirectionalLight(0x8ab0ff, .6); R.lune.position.set(2, 4, -6); R.lune.target.position.set(0, 0, 0); Z.add(R.lune, R.lune.target);
  R.animer = (t) => { R.gouttes.forEach((gt, i) => { gt.position.y = 2.55 - ((t * .25 + rnd(i * 5)) % 1) * 1.6; }); }; return R; }

// ---------- RUE ----------
function zoneRue(par) { const Z = grp(par, 300, 0, 0); const R: any = { g: Z };
  const ciel = new T.Mesh(new T.SphereGeometry(260, 24, 12), lum(0x141a36, { side: T.BackSide })); Z.add(ciel);
  const asph = canvasTex(256, 256, (g) => { g.fillStyle = '#2a2c34'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = rnd(i) > .5 ? '#33353e' : '#24262e'; g.fillRect(rnd(i * 3) * 256, rnd(i * 5) * 256, 3, 3); } }); asph.wrapS = asph.wrapT = T.RepeatWrapping; asph.repeat.set(8, 30);
  const route = M(new T.PlaneGeometry(10, 120), new T.MeshToonMaterial({ map: asph }), 0, 0, 0, Z, 0); route.rotation.x = -Math.PI / 2;
  [-1, 1].forEach((s) => { box(Z, 3, .16, 120, 0x6a6a72, s * 6.5, .08, 0, .01); }); for (let i = 0; i < 7; i++) box(Z, 9, .02, .5, 0xf2f2f2, 0, .015, 4 + i * .9, 0); // trottoirs + passage piéton
  for (let i = 0; i < 12; i++) box(Z, .15, .02, 2, 0xf2e8a0, 0, .015, -50 + i * 8, 0);
  // flaques (reflets néon)
  R.flaques = [[-2, 2, 0xff3a8a], [2.5, -3, 0x3ad8ff], [-1, -8, 0xffd23a]].map(([x, z, c]) => { const f = new T.Mesh(new T.CircleGeometry(.9, 20), lum(c, { transparent: true, opacity: .35 })); f.rotation.x = -Math.PI / 2; f.position.set(x, .02, z); f.scale.x = 1.6; Z.add(f); return f; });
  // immeubles des deux côtés : façades + enseignes néon verticales + stores
  const NE = [['#ff3a8a', '#ffd0e8'], ['#3ad8ff', '#d0f4ff'], ['#ffd23a', '#fff4c0'], ['#8a5aff', '#e8dcff'], ['#3aff8a', '#d0ffe0']];
  R.neons = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -44 + i * 10 + (s > 0 ? 4 : 0), h = 12 + rnd(i * 7 + s) * 26, w = 9, x = s * (8 + w / 2);
    const b = M(new T.BoxGeometry(w, h, 9.4), new T.MeshToonMaterial({ map: texFacade(i + (s > 0 ? 20 : 0), ['#2a2f45', '#3a3040', '#2f3a40'][i % 3]) }), x, h / 2, z, Z, .04); b.material.map.wrapS = b.material.map.wrapT = T.RepeatWrapping; b.material.map.repeat.set(1, h / 14);
    const n = NE[(i + (s > 0 ? 2 : 0)) % 5]; const en = plan(Z, 1.1, 3.4, lum(0xffffff, { map: texNeon(n[0], n[1], i + s) }), x - s * (w / 2 + .6), 4.6 + rnd(i) * 2, z + 2, s > 0 ? -Math.PI / 2 : Math.PI / 2); R.neons.push(en);
    box(Z, .1, .1, 1.2, 0x2a2a2a, x - s * (w / 2 + .3), 4.6, z + 2, 0); const st = box(Z, 1.4, .1, 3.5, [0xd8442a, 0x2a6ad8, 0x3a8a4a][i % 3], x - s * (w / 2 + .7), 3.0, z - 1.5, .01); st.rotation.z = s * .25;
    const vit = plan(Z, 3.4, 2.2, lum([0xffe8b0, 0xd0f0ff, 0xffd8e8][i % 3]), x - s * (w / 2 + .02), 1.3, z - 1.5, s > 0 ? -Math.PI / 2 : Math.PI / 2); }
  // distributeurs lumineux, poteaux électriques + câbles, réverbères, feux
  [[-5.6, 6, 0xe8342a], [-5.6, 7.1, 0x2a6ad8], [5.6, -6, 0xf2f2f2]].forEach(([x, z, c]) => { const d = grp(Z, x, 0, z); box(d, .9, 1.9, .8, c, 0, .95, 0, .02); plan(d, .7, .9, lum(0xd8f0ff), x > 0 ? -.46 : .46, 1.2, 0, x > 0 ? -Math.PI / 2 : Math.PI / 2); });
  const poteaux = []; for (let i = 0; i < 6; i++) { const z = -40 + i * 16; [-1, 1].forEach((s) => { const x = s * 5.4; cyl(Z, .14, .17, 11, 0x8a8a8a, x, 5.5, z, 8, .02); box(Z, 1.6, .12, .12, 0x6a6a6a, x, 10.2, z, .01); cyl(Z, .22, .22, .5, 0x5a5a5a, x + s * .3, 9.4, z, 8, .01); poteaux.push([x, z]); }); }
  for (const s of [-1, 1]) { const L = poteaux.filter(([x]) => Math.sign(x) === s); for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < 3; k++) { const [x1, z1] = L[i], [x2, z2] = L[i + 1]; const pts = []; for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push(new T.Vector3(x1 + (k - 1) * .5, 10.2 - k * .15 - Math.sin(u * Math.PI) * .7, z1 + (z2 - z1) * u)); }
    const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x111111 })); Z.add(l); } }
  R.lampes = []; for (let i = 0; i < 5; i++) { const z = -32 + i * 16; const rv = grp(Z, -5.0, 0, z); cyl(rv, .07, .09, 5.5, 0x3a3a44, 0, 2.75, 0, 8, .015); box(rv, .9, .08, .08, 0x3a3a44, .45, 5.5, 0, .01); const am = box(rv, .4, .1, .25, 0xfff0c0, .85, 5.42, 0, 0); am.material = lum(0xfff0c0);
    const cone = new T.Mesh(new T.ConeGeometry(2.0, 5.3, 20, 1, true), new T.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: .08, side: T.DoubleSide, depthWrite: false })); cone.position.set(.85, 2.7, 0); rv.add(cone); R.lampes.push(rv); }
  const fe = grp(Z, 4.9, 0, 2.6); cyl(fe, .07, .07, 3.6, 0x6a6a6a, 0, 1.8, 0, 8, .01); box(fe, .32, .85, .25, 0x2a2a2a, 0, 3.4, 0, .01); R.feu = [0xff3030, 0xffc030, 0x30ff60].map((c, i) => { const f = sph(fe, .08, c, -.13, 3.65 - i * .25, 0, 1, 1, .4, 0, 8); f.material = lum(i === 0 ? c : 0x333333); return f; });
  R.lumRue = [0xff3a8a, 0x3ad8ff, 0xffd23a].map((c, i) => { const l = new T.PointLight(c, 6, 14, 1.6); l.position.set(i % 2 ? 4 : -4, 4, -6 + i * 7); Z.add(l); return l; });
  R.pluie = pluie(Z, 900, 0, 0, 26);
  R.animer = (t) => { R.pluie.animer(t); R.neons.forEach((n, i) => (n.material.opacity = 1)); R.flaques.forEach((f, i) => (f.material.opacity = .28 + Math.sin(t * 3 + i) * .06)); }; return R; }

// ---------- TOIT ----------
function zoneToit(par) { const Z = grp(par, 600, 0, 0); const R: any = { g: Z };
  const ciel = new T.Mesh(new T.SphereGeometry(260, 24, 12), lum(0xffffff, { side: T.BackSide, map: canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#05081a'); gr.addColorStop(.6, '#1a1f48'); gr.addColorStop(1, '#3a2a5a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }) })); Z.add(ciel);
  R.cielAube = new T.Mesh(new T.SphereGeometry(259, 24, 12), lum(0xffffff, { side: T.BackSide, map: canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a6ab8'); gr.addColorStop(.6, '#f2a07a'); gr.addColorStop(1, '#ffe0a0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }) })); Z.add(R.cielAube); R.cielAube.visible = false;
  const beton = canvasTex(256, 256, (g) => { g.fillStyle = '#6a6e78'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#555a62'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }); beton.wrapS = beton.wrapT = T.RepeatWrapping; beton.repeat.set(5, 5);
  const sol = M(new T.PlaneGeometry(20, 20), new T.MeshToonMaterial({ map: beton }), 0, 0, 0, Z, 0); sol.rotation.x = -Math.PI / 2; box(Z, 20, 1.5, 20, 0x4a4e58, 0, -.76, 0, 0);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; for (let k = 0; k <= 20; k++) { const u = -10 + k; const x = Math.abs(Math.cos(a)) > .5 ? Math.cos(a) * 10 : u, z = Math.abs(Math.cos(a)) > .5 ? u : Math.sin(a) * 10; cyl(Z, .03, .03, 1.1, 0x9a9aa2, x, .55, z, 5, 0); }
    const rail = box(Z, Math.abs(Math.cos(a)) > .5 ? .06 : 20, .06, Math.abs(Math.cos(a)) > .5 ? 20 : .06, 0x9a9aa2, Math.round(Math.cos(a)) * 10, 1.1, Math.round(Math.sin(a)) * 10, .01); }
  const ce = grp(Z, -5, 0, -5); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => cyl(ce, .08, .08, 3, 0x6a6a72, x * 1.1, 1.5, z * 1.1, 6, .01)); cyl(ce, 1.6, 1.6, 2.4, 0x8a9aa8, 0, 4.2, 0, 20, .04); const ct = M(new T.ConeGeometry(1.7, .7, 20), 0x6a7a88, 0, 5.75, 0, ce, .03); // château d'eau
  [[4, -6], [5.6, -6], [4, -3.8]].forEach(([x, z]) => { const cl = grp(Z, x, 0, z); box(cl, 1.2, .9, .8, 0xd8d8de, 0, .45, 0, .02); const v = cyl(cl, .3, .3, .05, 0x5a5a62, 0, .45, .41, 16, 0); v.rotation.x = Math.PI / 2; }); // climatiseurs
  box(Z, 2.4, 2.6, 2.2, 0x5a5e68, 6.5, 1.3, 5.5, .03); box(Z, .9, 2.0, .05, 0x3a3a44, 6.0, 1.0, 4.38, .01); // cage d'escalier + porte
  const sky = plan(Z, 300, 115, lum(0xffffff, { map: texSkyline() }), 0, 20, -120); const sky2 = plan(Z, 300, 115, lum(0xffffff, { map: texSkyline() }), -120, 20, 0, Math.PI / 2); const sky3 = plan(Z, 300, 115, lum(0xffffff, { map: texSkyline() }), 120, 20, 0, -Math.PI / 2); const sky4 = plan(Z, 300, 115, lum(0xffffff, { map: texSkyline() }), 0, 20, 120, Math.PI);
  R.skylines = [sky, sky2, sky3, sky4];
  for (let i = 0; i < 18; i++) { const a = rnd(i) * 6.28, d = 30 + rnd(i * 3) * 40, h = 10 + rnd(i * 5) * 40; const b = M(new T.BoxGeometry(8, h, 8), new T.MeshToonMaterial({ map: texFacade(40 + i) }), Math.cos(a) * d, h / 2 - 25, Math.sin(a) * d, Z, .05); b.material.map.wrapS = b.material.map.wrapT = T.RepeatWrapping; b.material.map.repeat.set(1, h / 14);
    const r = sph(Z, .25, 0xff2020, Math.cos(a) * d, h - 25 + 1.6, Math.sin(a) * d, 1, 1, 1, 0, 8); r.material = lum(0xff2020); cyl(Z, .06, .06, 3, 0x6a6a72, Math.cos(a) * d, h - 25 + 1.5, Math.sin(a) * d, 5, 0); }
  R.pluie = pluie(Z, 900, 0, 0, 24, 16); R.animer = (t) => { R.pluie.animer(t); }; return R; }

export function creerNuitVille(par) { const A: any = {}; A.chambre = zoneChambre(par); A.rue = zoneRue(par); A.toit = zoneToit(par); A.animer = (t) => { A.chambre.animer(t); A.rue.animer(t); A.toit.animer(t); }; return A; }

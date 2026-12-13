// @ts-nocheck
// DÉCOR « LA CASERNE AU PIED DU MUR » (anime cel-shading, univers ORIGINAL de soldats contre des géants) — zone décalée en x = 300 :
//  cour en terre battue, pan du rempart géant en fond (pierres, chemin de ronde, créneaux, canons, bannières à emblème ORIGINAL : deux lames croisées sur un bouclier),
//  bâtiment de la caserne (rez en pierre, étage à colombages, toit de tuiles, fenêtres, porte, enseigne), réfectoire, portique d'entraînement aux harnais (cordes + sellette),
//  râtelier de lames + bonbonnes de gaz, mannequins d'entraînement, corde à linge avec capes vertes, seaux, balais, serpillière (le capitaine est maniaque de propreté),
//  tonneaux, caisses, bottes de foin, abreuvoir, puits, lanternes, mât à drapeau, poules.
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';
import { maison, texPierre, texTuiles, HM } from './murs';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .02) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 14, ew = .02) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, ew = .02) => M(new T.SphereGeometry(r, 14, 10), c, x, y, z, par, ew);

let TX: any; const tx = () => TX || (TX = {
  terre: canvasTex(512, 512, (g) => { g.fillStyle = '#b09468'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { g.fillStyle = ['rgba(120,90,60,.35)', 'rgba(200,175,130,.35)', 'rgba(90,70,50,.3)'][i % 3]; g.beginPath(); g.arc(rnd(i * 3) * 512, rnd(i * 7) * 512, 1 + rnd(i) * 4, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(90,70,50,.25)'; g.lineWidth = 3; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(rnd(i) * 512, rnd(i * 2) * 512); g.lineTo(rnd(i * 5) * 512, rnd(i * 9) * 512); g.stroke(); } }, [16, 16]),
  embleme: canvasTex(256, 384, (g) => { g.fillStyle = '#2f5a42'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#e8d8a0'; g.fillRect(8, 8, 240, 368); g.fillStyle = '#2f5a42'; g.fillRect(16, 16, 224, 352);
    g.fillStyle = '#f2ead2'; g.beginPath(); g.moveTo(128, 90); g.lineTo(200, 120); g.lineTo(190, 230); g.lineTo(128, 290); g.lineTo(66, 230); g.lineTo(56, 120); g.closePath(); g.fill(); // bouclier
    g.strokeStyle = '#3a4048'; g.lineWidth = 12; [[70, 110, 186, 270], [186, 110, 70, 270]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); // deux lames croisées
    g.fillStyle = '#c8282a'; g.beginPath(); g.arc(128, 190, 18, 0, 7); g.fill(); }),
  enseigne: canvasTex(512, 128, (g) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#f2d890'; g.font = 'bold 72px serif'; g.textAlign = 'center'; g.fillText('CASERNE', 256, 92); }),
  cible: canvasTex(128, 128, (g) => { ['#fff', '#d8282a', '#fff', '#d8282a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(64, 64, 60 - i * 15, 0, 7); g.fill(); }); }),
});

function mannequin(par, x, z, ry) { const g = grp(par, x, 0, z); g.rotation.y = ry; cyl(g, .07, .07, 1.2, 0x7a5232, 0, .6, 0, 8); cyl(g, .32, .26, .9, 0xd8c070, 0, 1.55, 0, 12, .03); sph(g, .22, 0xd8c070, 0, 2.2, 0, .03);
  const c = new T.Mesh(new T.CircleGeometry(.18, 20), new T.MeshBasicMaterial({ map: tx().cible })); c.position.set(0, 1.6, .31); g.add(c);
  const b = cyl(g, .05, .05, 1.1, 0xd8c070, 0, 1.75, 0, 8); b.rotation.z = Math.PI / 2; [-1, 1].forEach((s) => cyl(g, .3, .3, .03, 0xc89a62, s * .2, 1.1, 0, 12)); return g; }
function tonneau(par, x, z) { const g = grp(par, x, 0, z); cyl(g, .42, .42, 1.0, 0x8a5a32, 0, .5, 0, 16, .02); [.15, .85].forEach((y) => cyl(g, .44, .44, .06, 0x3a3a40, 0, y, 0, 16, 0)); return g; }
function caisse(par, x, z, s = .8, ry = 0) { const g = grp(par, x, 0, z); g.rotation.y = ry; box(g, s, s, s, 0xb08050, 0, s / 2, 0, .02); [-1, 1].forEach((k) => box(g, s * 1.02, .08, .06, 0x7a5232, 0, s / 2 + k * s * .3, s / 2 + .01, 0)); return g; }
function lanterne(par, x, z) { const g = grp(par, x, 0, z); cyl(g, .06, .08, 2.8, 0x3a3a40, 0, 1.4, 0, 8); box(g, .3, .4, .3, 0x2a2a30, 0, 3.0, 0, .02); const f = new T.Mesh(new T.BoxGeometry(.22, .3, .22), new T.MeshBasicMaterial({ color: 0xffd070, toneMapped: false })); f.position.y = 3.0; g.add(f); return g; }

export function creerCaserne(par) { const Z = grp(par, 300, 0, 0); const R: any = { g: Z };
  const sol = new T.Mesh(new T.PlaneGeometry(140, 140), new T.MeshToonMaterial({ map: tx().terre })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; Z.add(sol);
  // le rempart géant en fond (z = -22) : pierres, chemin de ronde, créneaux, canons, bannières
  const pt = texPierre().clone(); pt.needsUpdate = true; pt.wrapS = pt.wrapT = T.RepeatWrapping; pt.repeat.set(14, 4);
  M(new T.BoxGeometry(160, HM, 5), new T.MeshToonMaterial({ map: pt }), 0, HM / 2, -24, Z, .1);
  for (let i = -40; i <= 40; i++) box(Z, 1.6, 1.4, 1.2, 0xb8ad98, i * 2, HM + .7, -21.9, .03); // créneaux
  for (let i = -4; i <= 4; i++) { const c = grp(Z, i * 8, HM + .4, -23); cyl(c, .35, .45, 2.4, 0x2a2a30, 0, .3, .8, 12, .03).rotation.x = Math.PI / 2 - .1; [-1, 1].forEach((s) => cyl(c, .45, .45, .15, 0x6a4a2a, s * .5, 0, 0, 14).rotation.z = Math.PI / 2); }
  [-24, -12, 0, 12, 24].forEach((x) => { const b = new T.Mesh(new T.PlaneGeometry(4, 6), new T.MeshToonMaterial({ map: tx().embleme, side: T.DoubleSide })); b.position.set(x, HM - 4, -21.45); Z.add(b); });
  // escalier de pierre qui monte au chemin de ronde
  for (let i = 0; i < 22; i++) box(Z, 2.2, 1, 1, 0xa89e88, 18 + i * .9, i + .5, -21, .02);
  // la caserne (à gauche), le réfectoire (à droite) et une maison de garde
  maison(Z, -11, -9, Math.PI / 2, { w: 9, d: 7, et: 3, k: 2 }); maison(Z, 12, -10, -Math.PI / 2, { w: 8, d: 6, et: 2, k: 4 }); maison(Z, -16, 4, Math.PI / 2, { w: 6, d: 6, et: 2, k: 1 });
  const ens = new T.Mesh(new T.PlaneGeometry(3, .75), new T.MeshToonMaterial({ map: tx().enseigne })); ens.position.set(-6.3, 3.6, -9); ens.rotation.y = Math.PI / 2; Z.add(ens);
  // portique d'entraînement aux harnais : deux poteaux, traverse, cordes, sellette
  const pq = grp(Z, 5, 0, -5); R.portique = pq; [-1.8, 1.8].forEach((x) => cyl(pq, .14, .16, 4.6, 0x7a5232, x, 2.3, 0, 10, .03)); const tr = cyl(pq, .12, .12, 4.0, 0x7a5232, 0, 4.5, 0, 10, .03); tr.rotation.z = Math.PI / 2;
  [-.4, .4].forEach((x) => cyl(pq, .02, .02, 2.6, 0xd8c8a0, x, 3.2, 0, 5, 0)); box(pq, 1.0, .08, .35, 0x5a3a22, 0, 1.9, 0, .02);
  // râtelier de lames + bonbonnes de gaz
  const ra = grp(Z, -2.5, 0, -12.5); box(ra, 3.2, .12, .5, 0x6a4428, 0, 1.6, 0, .02); box(ra, 3.2, .12, .5, 0x6a4428, 0, .5, 0, .02); [-1.5, 1.5].forEach((x) => box(ra, .14, 2.0, .5, 0x6a4428, x, 1.0, 0, .02));
  for (let i = 0; i < 8; i++) { const l = box(ra, .06, 1.3, .015, 0xe6edf4, -1.2 + i * .34, 1.1, .12, .01); l.material = toon(0xdfe8f0); }
  for (let i = 0; i < 6; i++) cyl(ra, .13, .13, .7, 0x8a9098, -1.1 + i * .44, .95, -.12, 12, .02);
  // mannequins, cibles
  [[8, 3, -.4], [10, 1, -.8], [11.5, 4, -1.2]].forEach(([x, z, r]) => mannequin(Z, x, z, r));
  // corde à linge avec capes vertes à l'emblème
  const cl = grp(Z, -6, 0, 5); [-3, 3].forEach((x) => cyl(cl, .06, .07, 2.6, 0x7a5232, x, 1.3, 0, 8)); const fil = cyl(cl, .012, .012, 6, 0xe8e0c8, 0, 2.5, 0, 4, 0); fil.rotation.z = Math.PI / 2;
  R.capes = [-2, -.6, .8, 2.2].map((x) => { const c = new T.Mesh(new T.PlaneGeometry(.9, 1.1, 4, 4), toon(0x3f6a4e, { side: T.DoubleSide })); c.position.set(x, 1.9, 0); cl.add(c); return c; });
  // le coin ménage du capitaine : seaux, balais, serpillière, chiffons
  const me = grp(Z, 2.2, 0, 2.2); R.menage = me; [[0, 0], [.6, .3]].forEach(([x, z]) => { cyl(me, .2, .16, .38, 0x8a8f98, x, .19, z, 14, .02); const e = new T.Mesh(new T.CircleGeometry(.18, 16), toon(0x7ab8e0)); e.rotation.x = -Math.PI / 2; e.position.set(x, .36, z); me.add(e); });
  [-.5, -.75].forEach((x, i) => { const b = grp(me, x, 0, -.3); b.rotation.z = .12 + i * .08; cyl(b, .025, .025, 1.5, 0xc89a62, 0, .85, 0, 6, .01); box(b, .32, .22, .08, 0xd8b060, 0, .1, 0, .01); });
  // tonneaux, caisses, foin, abreuvoir, puits, lanternes, mât à drapeau, poules
  [[-4, -14], [-3.1, -14.6], [14, -4], [14.8, -3.2]].forEach(([x, z]) => tonneau(Z, x, z)); [[13, -2], [13.6, -1.2, .6], [-8, -2, .4]].forEach(([x, z, s]) => caisse(Z, x, z, s || .8, rnd(x) * 2));
  [[16, 6], [17, 7.4]].forEach(([x, z]) => { const f = cyl(Z, .5, .5, 1.1, 0xe0c060, x, .5, z, 14, .02); f.rotation.z = Math.PI / 2; });
  box(Z, 2.6, .6, .8, 0x7a5232, -9, .3, 9, .02); const ab = new T.Mesh(new T.PlaneGeometry(2.4, .6), toon(0x6ab0d8)); ab.rotation.x = -Math.PI / 2; ab.position.set(-9, .58, 9); Z.add(ab);
  const pu = grp(Z, 8, 0, 10); cyl(pu, 1, 1.05, .9, 0xa89e88, 0, .45, 0, 18, .03); [-1, 1].forEach((s) => cyl(pu, .06, .06, 2.2, 0x6a4428, s * .9, 1.1, 0, 6)); box(pu, 2.2, .35, .9, 0xb8462a, 0, 2.3, 0, .02);
  [[-4, -2], [6, 6], [-8, 8], [14, 10], [0, -16]].forEach(([x, z]) => lanterne(Z, x, z));
  const mat = grp(Z, -1, 0, -17); cyl(mat, .1, .12, 9, 0xd8d0c0, 0, 4.5, 0, 8); R.drapeau = new T.Mesh(new T.PlaneGeometry(2.4, 3.4, 6, 4), new T.MeshToonMaterial({ map: tx().embleme, side: T.DoubleSide })); R.drapeau.position.set(1.25, 7.2, 0); mat.add(R.drapeau);
  R.poules = [[3, 7], [3.6, 7.6], [-2, 9]].map(([x, z], i) => { const g = grp(Z, x, 0, z); sph(g, .2, 0xffffff, 0, .28, 0); sph(g, .12, 0xffffff, 0, .48, .14); M(new T.ConeGeometry(.04, .1, 6), 0xf0a020, 0, .48, .27, g).rotation.x = Math.PI / 2; sph(g, .05, 0xd8282a, 0, .6, .14); return g; });
  R.animer = (t) => { R.capes.forEach((c, i) => (c.rotation.y = Math.sin(t * 1.6 + i) * .25)); R.drapeau.rotation.y = Math.sin(t * 1.2) * .2; R.poules.forEach((g, i) => { g.rotation.y = t * .6 + i * 2; g.children[1].position.y = .48 + Math.abs(Math.sin(t * 4 + i)) * .03; }); };
  return R; }

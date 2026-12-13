// @ts-nocheck
// Corps articulé des personnages (style anime, cel-shading + contour encré), coiffures et bibliothèque de poses.
// Toutes les poses sont des fonctions du temps → rendu image par image déterministe (Remotion).
import * as T from 'three';
import { toon, GRAD, encre } from '../moteur/outils3d';
import { TETE_GEO, dessinVisage } from './visage';
const OWF = .65; // contours un peu plus fins sur les personnages
function mk(geo, mat, x = 0, y = 0, z = 0, par, w = .02) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w * OWF); return m; }
const box = (w, h, d, mat, x, y, z, par, ow = .02) => mk(new T.BoxGeometry(w, h, d), mat, x, y, z, par, ow);
const cyl = (rt, rb, h, mat, x, y, z, par, seg = 20, ow = .02) => mk(new T.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, par, ow);
const sph = (r, mat, x, y, z, par, seg = 20, ow = .02) => mk(new T.SphereGeometry(r, seg, Math.max(8, seg * .75 | 0)), mat, x, y, z, par, ow);
export { mk, box, cyl, sph };
export const PERSOS = {};
function capsule(r, l, mat, par, y, ow = .018) { const m = mk(new T.CapsuleGeometry(r, l, 6, 14), mat, 0, y, 0, par, ow); return m; }
export function perso(par, id, o) {
  const g = new T.Group(); par.add(g); const S = o.taille || 1; g.userData.S = S;
  const peau = toon(o.peauHex), haut = toon(o.haut), bas = toon(o.bas), larg = o.carrure || 1;
  const hanches = new T.Group(); hanches.position.y = .98 * S; g.add(hanches);
  const bassin = sph(.2 * larg, bas, 0, 0, 0, hanches, 16, .02); bassin.scale.set(1.1, .75, .85);
  const jambes = [-1, 1].map(s => { const hip = new T.Group(); hip.position.set(s * .12 * larg, -.02, 0); hanches.add(hip);
    capsule(.1 * larg, .3, bas, hip, -.22); const genou = new T.Group(); genou.position.y = -.46; hip.add(genou);
    capsule(.085 * larg, .3, bas, genou, -.2); const pied = box(.15, .1, .3, toon(o.bottes || 0x1a1022), 0, -.46, .06, genou, .02); if (o.bottes2) box(.17, .12, .14, toon(o.bottes2), 0, -.36, 0, genou, .02);
    return { hip, genou }; });
  const torse = new T.Group(); torse.position.y = .04; hanches.add(torse);
  const poit = mk(new T.CylinderGeometry(.28 * larg, .2 * larg, .58, 22), haut, 0, .32, 0, torse, .022); poit.scale.z = .72;
  if (o.revers) [-1, 1].forEach(s => { const r = box(.06, .4, .03, toon(o.revers), s * .07 * larg, .45, .19 * larg, torse, .012); r.rotation.z = s * .45; });
  const ceint = mk(new T.TorusGeometry(.215 * larg, .045, 10, 28), toon(o.ceinture), 0, .07, 0, torse, .015); ceint.rotation.x = Math.PI / 2; ceint.scale.y = .74;
  if (o.noeud !== false) [-1, 1].forEach(s => { const q = box(.05, .2, .03, toon(o.ceinture), s * .05, -.04, .17 * larg, torse, .012); q.rotation.z = s * .3; });
  if (o.jupe) { const j = mk(new T.CylinderGeometry(.22 * larg, .36 * larg, .42, 24), toon(o.jupe), 0, -.2, 0, hanches, .02); j.scale.z = .8; }
  if (o.tablier) { const tb = box(.42 * larg, .62, .03, toon(o.tablier), 0, .05, .2 * larg, torse, .012); box(.22, .2, .03, toon(o.tablier), 0, .44, .205 * larg, torse, .01); }
  if (o.capuche) { const cp = mk(new T.TorusGeometry(.16, .07, 10, 24), toon(o.capuche), 0, .64, -.05, torse, .015); cp.rotation.x = Math.PI / 2 + .3; }
  if (o.pecs) [-1, 1].forEach(s => { const pc = sph(.13 * larg, haut, s * .1 * larg, .45, .1 * larg, torse, 14, .015); pc.scale.set(1, .7, .5); });
  const bras = [-1, 1].map(s => { const sh = new T.Group(); sh.position.set(s * .31 * larg, .55, 0); torse.add(sh); sph(.1 * larg, haut, 0, 0, 0, sh, 14, .018);
    capsule(.075 * larg, .2, o.manches === false ? peau : haut, sh, -.16); const cou = new T.Group(); cou.position.y = -.34; sh.add(cou);
    capsule(.068 * larg, .2, peau, cou, -.15); cyl(.08 * larg, .08 * larg, .09, toon(o.poignets || o.ceinture), 0, -.26, 0, cou, 12, .015);
    const main = sph(.088 * larg, peau, 0, -.36, .01, cou, 14, .018); main.scale.set(1, 1.05, 1.1); return { sh, cou, main }; });
  cyl(.07 * larg, .075 * larg, .16, peau, 0, .64, 0, torse, 12, .015);
  const tete = new T.Group(); tete.position.y = .7; torse.add(tete); const hd = new T.Group(); hd.position.y = .27; tete.add(hd);
  const fm = new T.MeshToonMaterial({ gradientMap: GRAD, color: 0xd6d6d6 }); const crane = mk(TETE_GEO, fm, 0, 0, 0, hd, .02); crane.scale.set(1, 1, .95);
  [-1, 1].forEach(s => { const e = sph(.05, peau, s * .195, -.01, -.02, hd, 10, .012); e.scale.set(.45, 1, .75); });
  if (o.cheveux) o.cheveux(hd, toon(o.cheveuxHex), o);
  if (o.bandeau) { const b = mk(new T.TorusGeometry(.205, .03, 8, 40), toon(o.bandeau), 0, .11, -.005, hd, .014); b.rotation.x = Math.PI / 2 - .12; b.scale.set(1, 1, 1);
    [-1, 1].forEach(s => { const q = box(.05, .32, .02, toon(o.bandeau), s * .05, -.02, -.22, hd, .01); q.rotation.set(.5, 0, s * .35); }); }
  const tex = {}; const face = (ex, bo) => tex[ex + bo] || (tex[ex + bo] = dessinVisage(o, ex, bo));
  g.scale.setScalar(S);
  const c = { id, g, hanches, jambes, torse, bras, tete, hd, fm, face, o, ex: 'neutre', bo: 'ferme', dy: 0 };
  setFace(c, 'neutre', 'ferme'); PERSOS[id] = c; return c;
}
export function setFace(c, ex, bo = c.bo) { c.ex = ex; c.bo = bo; c.fm.map = c.face(ex, bo); }
export function parle(c, amp) { setFace(c, c.ex, amp < .12 ? 'ferme' : amp < .45 ? 'petit' : 'grand'); }

// cheveux en pointes (héros) et crâne rasé (rival)
export function cheveuxPics(hd, mat) {
  const base = mk(new T.SphereGeometry(.218, 28, 18), mat, 0, .075, -.045, hd, .018); base.scale.set(1.04, 1, 1.06);
  const up = new T.Vector3(0, 1, 0), pics = [[0, .27, -.02, .46, .1], [.13, .24, -.05, .42, .09], [-.13, .24, -.05, .42, .09], [.21, .15, -.08, .36, .085], [-.21, .15, -.08, .36, .085], [.07, .21, -.17, .42, .095], [-.08, .21, -.17, .42, .095], [.15, .09, -.19, .34, .085], [-.15, .09, -.19, .34, .085], [0, .1, -.23, .38, .095], [.23, .0, -.1, .28, .075], [-.23, .0, -.1, .28, .075]];
  pics.forEach(([x, y, z, l, r]) => { const d = new T.Vector3(x, y + .22, z * 1.2).normalize(); const m = mk(new T.ConeGeometry(r, l, 12), mat, x, y + .02, z, hd, .016); m.quaternion.setFromUnitVectors(up, d); m.translateY(l * .4); });
  // mèches sur le front
  [[-.13, .15, .13, -.4], [-.04, .17, .16, -.12], [.06, .17, .16, .18], [.15, .14, .12, .45]].forEach(([x, y, z, a]) => { const m = mk(new T.ConeGeometry(.06, .22, 10), mat, x, y, z, hd, .012); m.rotation.set(Math.PI - .45, 0, a); });
}
export function cheveuxRase(hd, mat) { }
export function baseCheveux(hd, mat, sc = 1) { const b = mk(new T.SphereGeometry(.218, 28, 18), mat, 0, .075, -.045, hd, .018); b.scale.set(1.04 * sc, 1, 1.06 * sc); return b; }
export function frange(hd, mat, n = 5, l = .2) { for (let i = 0; i < n; i++) { const x = -.15 + i * .3 / (n - 1); const m = mk(new T.ConeGeometry(.06, l, 10), mat, x, .16, .14 - Math.abs(x) * .3, hd, .012); m.rotation.set(Math.PI - .5, 0, x * 2.2); } }
export function cheveuxCourts(hd, mat) { baseCheveux(hd, mat); frange(hd, mat, 5, .18);
  [[.1, .27, -.02], [-.08, .28, .0], [0, .26, -.12], [.16, .2, -.1], [-.15, .22, -.08]].forEach(([x, y, z], i) => { const m = mk(new T.ConeGeometry(.05, .14, 8), mat, x, y, z, hd, .012); m.rotation.set(-.4 + i * .2, 0, x * 3); }); }
export function cheveuxQueue(hd, mat) { baseCheveux(hd, mat); frange(hd, mat, 6, .22);
  const q = mk(new T.CapsuleGeometry(.075, .34, 6, 12), mat, 0, .05, -.3, hd, .014); q.rotation.x = .5; sph(.05, toon(0xff5a8a), 0, .17, -.24, hd, 10, .01);
  [-1, 1].forEach(s => { const m = mk(new T.CapsuleGeometry(.05, .2, 6, 10), mat, s * .2, -.04, .02, hd, .012); }); }
export function cheveuxChignon(hd, mat) { baseCheveux(hd, mat); frange(hd, mat, 4, .14); sph(.11, mat, 0, .27, -.12, hd, 16, .014);
  const fl = mk(new T.TorusGeometry(.21, .035, 8, 32), toon(0xffffff), 0, .1, 0, hd, .01); fl.rotation.x = Math.PI / 2 - .3; }
export function cheveuxVieux(hd, mat) { const c = mk(new T.TorusGeometry(.19, .055, 10, 30, Math.PI * 1.25), mat, 0, .0, -.02, hd, .014); c.rotation.set(Math.PI / 2, 0, -Math.PI * .125 + Math.PI / 2 + Math.PI);
  const b = mk(new T.CylinderGeometry(.2, .22, .06, 24), toon(0x1f3a8a), 0, .24, -.03, hd, .014); b.rotation.x = -.25; sph(.03, toon(0x1f3a8a), 0, .28, -.04, hd, 8, .01); }

// ---------- poses ----------
const POSE0 = c => { c.jambes.forEach(j => { j.hip.rotation.set(0, 0, 0); j.genou.rotation.set(0, 0, 0); }); c.bras.forEach((b, i) => { b.sh.rotation.set(0, 0, (i ? 1 : -1) * .12); b.cou.rotation.set(0, 0, 0); }); c.torse.rotation.set(0, 0, 0); c.tete.rotation.set(0, 0, 0); c.hanches.position.y = .98; c.hanches.rotation.set(0, 0, 0); };
export function pose(c, k, t = 0, ph = 0) {
  POSE0(c); const [L, Rt] = c.jambes, [BL, BR] = c.bras, s = Math.sin(t * 2.4 + ph), b = Math.sin(t * 9 + ph);
  c.torse.position.y = .04 + s * .006;
  if (k === 'garde') { L.hip.rotation.set(-.55, 0, -.12); L.genou.rotation.x = .8; Rt.hip.rotation.set(.25, 0, .15); Rt.genou.rotation.x = .55; c.hanches.position.y = .9 + s * .01;
    c.torse.rotation.set(.12, -.35, 0); c.tete.rotation.y = .3; BL.sh.rotation.set(-1.2, 0, -.25); BL.cou.rotation.x = -1.7; BR.sh.rotation.set(-.6, 0, .35); BR.cou.rotation.x = -1.9; }
  if (k === 'coup') { L.hip.rotation.set(-.8, 0, -.1); L.genou.rotation.x = .7; Rt.hip.rotation.set(.55, 0, .1); Rt.genou.rotation.x = .1; c.hanches.position.y = .86;
    c.torse.rotation.set(.2, .5, 0); c.tete.rotation.y = -.45; BR.sh.rotation.set(-1.55, 0, .05); BR.cou.rotation.x = -.05; BL.sh.rotation.set(-.5, 0, -.4); BL.cou.rotation.x = -2.0; }
  if (k === 'genou') { L.hip.rotation.set(-1.45, 0, -.1); L.genou.rotation.x = 1.5; Rt.hip.rotation.set(.1, 0, .1); Rt.genou.rotation.x = 1.55; c.hanches.position.y = .5;
    c.torse.rotation.set(.45 + s * .03, 0, 0); c.tete.rotation.set(.2, 0, 0); BL.sh.rotation.set(-.9, 0, -.1); BL.cou.rotation.x = -.6; BR.sh.rotation.set(-.15, 0, .25); BR.cou.rotation.x = -.2; }
  if (k === 'baille') { c.torse.rotation.x = -.18; c.tete.rotation.x = -.35; BL.sh.rotation.set(0, 0, -2.75); BR.sh.rotation.set(0, 0, 2.75); BL.cou.rotation.x = -.4; BR.cou.rotation.x = -.4; L.hip.rotation.z = -.08; Rt.hip.rotation.z = .08; }
  if (k === 'debout') { BL.sh.rotation.z = -.15; BR.sh.rotation.z = .15; BL.cou.rotation.x = -.15; BR.cou.rotation.x = -.15; }
  if (k === 'bras_croises') { BL.sh.rotation.set(-.9, 0, -.45); BL.cou.rotation.set(-1.9, 0, 0); BR.sh.rotation.set(-1.0, 0, .45); BR.cou.rotation.set(-1.8, 0, 0); c.torse.rotation.x = -.06; c.tete.rotation.x = -.08; }
  if (k === 'hanches') { BL.sh.rotation.set(0, 0, -.75); BL.cou.rotation.set(0, 0, 1.95); BR.sh.rotation.set(0, 0, .75); BR.cou.rotation.set(0, 0, -1.95); c.torse.rotation.x = -.05; L.hip.rotation.z = -.1; Rt.hip.rotation.z = .1; }
  if (k === 'poing') { BR.sh.rotation.set(-1.25, 0, .25); BR.cou.rotation.set(-1.5, 0, 0); BL.sh.rotation.z = -.2; c.torse.rotation.y = -.15; c.tete.rotation.x = -.05; }
  if (k === 'pouce') { BR.sh.rotation.set(-1.1, 0, .3); BR.cou.rotation.set(-1.3, 0, 0); BL.sh.rotation.z = -.15; c.tete.rotation.z = .08; }
  if (k === 'assis') { L.hip.rotation.set(-1.45, 0, -.35); L.genou.rotation.x = .9; Rt.hip.rotation.set(-1.45, 0, .35); Rt.genou.rotation.x = .9; c.hanches.position.y = .22; c.torse.rotation.x = -.15 + s * .05; c.torse.rotation.z = Math.sin(t * 5) * .08;
    BL.sh.rotation.set(-.4, 0, -.5); BR.sh.rotation.set(-.4, 0, .5); BL.cou.rotation.x = -.4; BR.cou.rotation.x = -.4; c.tete.rotation.z = Math.sin(t * 5 + 1) * .15; }
  if (k === 'marche' || k === 'court' || k === 'zombie') { const v = k === 'court' ? 11 : k === 'zombie' ? 4 : 7, a = k === 'court' ? .75 : .45, w = Math.sin(t * v + ph);
    L.hip.rotation.x = w * a; Rt.hip.rotation.x = -w * a; L.genou.rotation.x = Math.max(0, -Math.cos(t * v + ph)) * a * 1.4; Rt.genou.rotation.x = Math.max(0, Math.cos(t * v + ph)) * a * 1.4;
    c.hanches.position.y = .98 - Math.abs(Math.cos(t * v + ph)) * (k === 'court' ? .06 : .025);
    if (k === 'zombie') { BL.sh.rotation.set(-1.35, 0, -.08); BR.sh.rotation.set(-1.35, 0, .08); c.torse.rotation.set(.32, 0, Math.sin(t * 2) * .06); c.tete.rotation.set(.3, 0, Math.sin(t * 2.3) * .15); }
    else { BL.sh.rotation.x = -w * a * 1.1; BR.sh.rotation.x = w * a * 1.1; BL.cou.rotation.x = k === 'court' ? -1.3 : -.25; BR.cou.rotation.x = k === 'court' ? -1.3 : -.25; c.torse.rotation.x = k === 'court' ? .18 : .03; } }
  if (k === 'etire') { BL.sh.rotation.set(0, 0, -2.6); BR.sh.rotation.set(0, 0, 2.6); BL.cou.rotation.z = .5; BR.cou.rotation.z = -.5; c.torse.rotation.x = -.15; c.tete.rotation.x = -.2; }
  if (k === 'frappe') { BR.sh.rotation.set(-2.6 + b * 0, 0, .2); BR.cou.rotation.x = -.3; c.torse.rotation.set(.15, -.2, 0); }
  if (k === 'salut') { BR.sh.rotation.set(0, 0, 2.5); BR.cou.rotation.z = -.4 + Math.sin(t * 12) * .35; BL.sh.rotation.z = -.15; }
  if (k === 'attrape') { BL.sh.rotation.set(-1.5, 0, -.35); BR.sh.rotation.set(-1.5, 0, .35); BL.cou.rotation.x = -.3; BR.cou.rotation.x = -.3; c.torse.rotation.x = .1; L.hip.rotation.set(-.5, 0, -.2); L.genou.rotation.x = .6; c.hanches.position.y = .9; }
  if (k === 'lache') { BL.sh.rotation.set(-1.0, 0, -.9); BR.sh.rotation.set(-1.0, 0, .9); BL.cou.rotation.x = -.2; BR.cou.rotation.x = -.2; c.torse.rotation.x = -.1; c.tete.rotation.x = -.2; }
  if (k === 'comptoir') { BL.sh.rotation.set(-.7, 0, -.1); BR.sh.rotation.set(-.7, 0, .1); BL.cou.rotation.x = -.6; BR.cou.rotation.x = -.6; }
  if (k === 'rire') { BL.sh.rotation.set(-.3, 0, -.6); BL.cou.rotation.x = -1.6; BR.sh.rotation.set(-.3, 0, .6); BR.cou.rotation.x = -1.6; c.torse.rotation.x = -.2 + b * .03; c.tete.rotation.x = -.3; }
  if (k === 'tient') { BL.sh.rotation.set(-1.15, 0, -.1); BL.cou.rotation.set(-.55, 0, 0); BR.sh.rotation.set(-1.15, 0, .1); BR.cou.rotation.set(-.55, 0, 0); }
  if (k === 'brandit') { BL.sh.rotation.set(0, 0, -2.9); BR.sh.rotation.set(0, 0, 2.9); BL.cou.rotation.z = .2; BR.cou.rotation.z = -.2; c.torse.rotation.x = -.08; c.tete.rotation.x = -.1; L.hip.rotation.z = -.14; Rt.hip.rotation.z = .14; }
  if (k === 'cri') { L.hip.rotation.set(-.3, 0, -.25); L.genou.rotation.x = .5; Rt.hip.rotation.set(-.3, 0, .25); Rt.genou.rotation.x = .5; c.hanches.position.y = .88; BL.sh.rotation.set(-.2, 0, -.7); BL.cou.rotation.x = -.5; BR.sh.rotation.set(-.2, 0, .7); BR.cou.rotation.x = -.5; c.torse.rotation.x = -.15; c.tete.rotation.x = -.25; }
  if (k === 'vol') { c.torse.rotation.x = -.4; c.tete.rotation.x = -.5; BL.sh.rotation.set(-.3 + b * .3, 0, -1.6); BR.sh.rotation.set(-.3 - b * .3, 0, 1.6); L.hip.rotation.set(-.6 + b * .4, 0, -.4); Rt.hip.rotation.set(-.3 - b * .4, 0, .4); L.genou.rotation.x = .8; Rt.genou.rotation.x = .6; }
  if (k === 'etale') { BL.sh.rotation.set(0, 0, -1.5); BR.sh.rotation.set(0, 0, 1.4); L.hip.rotation.z = -.35; Rt.hip.rotation.z = .3; }
  if (k === 'dort') { BL.sh.rotation.set(0, 0, -.1); BR.sh.rotation.set(-2.5, 0, .3); BR.cou.rotation.x = -1.2; }
  c.hanches.position.y *= 1;
}
// mélange de deux poses (k = 0 → a, 1 → b) pour des mouvements fluides
export function articulations(c) { return [c.hanches.rotation, c.torse.rotation, c.tete.rotation, ...c.jambes.flatMap(j => [j.hip.rotation, j.genou.rotation]), ...c.bras.flatMap(b => [b.sh.rotation, b.cou.rotation])]; }
export function poseMix(c, a, b, k, t = 0) { pose(c, a, t); const A = articulations(c).map(r => [r.x, r.y, r.z]), ya = c.hanches.position.y; pose(c, b, t);
  articulations(c).forEach((r, i) => r.set(A[i][0] + (r.x - A[i][0]) * k, A[i][1] + (r.y - A[i][1]) * k, A[i][2] + (r.z - A[i][2]) * k)); c.hanches.position.y = ya + (c.hanches.position.y - ya) * k; }
export function cache() { Object.values(PERSOS).forEach(c => c.g.visible = false); }
export function place(c, x, z, ry, y = 0) { c.g.visible = true; c.g.position.set(x, y, z); c.g.rotation.set(0, ry, 0); }


// ---------- coiffures et accessoires ajoutés pour le studio ----------
export function cheveuxCarre(hd, mat) { const b = baseCheveux(hd, mat, 1.05); b.scale.y = 1.05; frange(hd, mat, 7, .2);
  [-1, 1].forEach(s => { const m = mk(new T.CapsuleGeometry(.07, .2, 6, 12), mat, s * .2, -.05, -.02, hd, .014); m.rotation.z = s * .12; m.scale.z = 1.6; });
  const arr = mk(new T.CapsuleGeometry(.17, .12, 6, 16), mat, 0, -.02, -.12, hd, .014); arr.scale.set(1.2, 1, .7); }
export function cheveuxSage(hd, mat) { baseCheveux(hd, mat, .98); // raie sur le côté, tempes dégagées (monsieur âgé)
  const m = mk(new T.CapsuleGeometry(.09, .18, 6, 12), mat, .06, .2, .1, hd, .012); m.rotation.set(1.2, 0, 1.3); }
export function lunettes(hd, col = 0x5a3a22) { const mat = toon(col);
  [-1, 1].forEach(s => mk(new T.TorusGeometry(.065, .011, 8, 24), mat, s * .085, .0, .2, hd, 0)); box(.05, .012, .012, mat, 0, .005, .205, hd, 0); }
export function blouse(c, col = 0xfdfcf7) { // blouse longue (pharmacien) sur le torse et le bassin
  const m = mk(new T.CylinderGeometry(.26 * (c.o.carrure || 1), .34 * (c.o.carrure || 1), .9, 22, 1, true), toon(col, { side: T.DoubleSide }), 0, .02, 0, c.torse, .02); m.scale.z = .78; }
export function rayures(c, col) { // pyjama : bandes horizontales sur le haut
  for (let k = 0; k < 4; k++) { const r = mk(new T.TorusGeometry(.245 - k * .012, .018, 6, 28), toon(col), 0, .14 + k * .13, 0, c.torse, 0); r.rotation.x = Math.PI / 2; r.scale.y = .74; } }

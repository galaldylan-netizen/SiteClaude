// @ts-nocheck
// FESTIN SUR LE PONT DU NAVIRE (style anime, univers pirate ORIGINAL) — ajouté au navire de `pirate.ts` (coordonnées LOCALES du navire) :
//  grande table (nappe), viandes sur l'os, poulets rôtis, poisson entier, pyramides de fruits, gâteau, chopes, bouteilles, pain,
//  tours d'assiettes vides, tonneaux + caisses de vivres, marmite fumante, guirlandes de fanions entre les mâts, lampions,
//  le « roi des mers » (poisson-serpent géant pêché, la tête par-dessus le bastingage), son squelette, et le coffre au trésor ouvert à la proue.
import * as T from 'three';
import { toon, encre, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .02) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 14, ew = .02) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .02, seg = 14) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const lum = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false });

// viande sur l'os (le classique du festin d'anime)
export function viande(par, x, y, z, s = 1, ry = 0) { const g = grp(par, x, y, z); g.scale.setScalar(s); g.rotation.y = ry;
  sph(g, .16, 0x9a3a1e, 0, 0, 0, 1.25, .95, .95, .02); sph(g, .13, 0xb8562a, .04, .04, .05, 1.1, .8, .8, 0); cyl(g, .035, .035, .34, 0xf6f0e0, -.28, 0, 0, 8, .015).rotation.z = Math.PI / 2;
  [-1, 1].forEach((s2) => sph(g, .045, 0xf6f0e0, -.45, s2 * .035, 0, 1, 1, 1, .015, 8)); return g; }
function poulet(par, x, y, z) { const g = grp(par, x, y, z); sph(g, .2, 0xc8702a, 0, .12, 0, 1.2, .85, 1, .02); [-1, 1].forEach((s) => { const c = cyl(g, .05, .07, .22, 0xc8702a, s * .14, .14, .15, 8, .015); c.rotation.x = -.9; sph(g, .035, 0xf6f0e0, s * .14, .22, .26, 1, 1, 1, .01, 6); }); return g; }
function assiette(par, x, y, z, r = .17, c = 0xf6f6f0) { return cyl(par, r, r * .8, .03, c, x, y, z, 20, .012); }

export function creerFestin(N) { const F: any = {}; const g = grp(N); F.g = g;
  // TABLE (le long du pont, à l'avant) : z −4.0 … −1.4
  const TZ = -2.7, TY = .72; const tb = grp(g, 0, 0, TZ); F.table = tb;
  box(tb, 1.5, .08, 2.8, 0x8a5a32, 0, TY, 0, .03); [[-.6, -1.2], [.6, -1.2], [-.6, 1.2], [.6, 1.2]].forEach(([x, z]) => cyl(tb, .05, .06, TY, 0x6a4024, x, TY / 2, z, 8));
  box(tb, 1.56, .02, 2.86, 0xf6efe0, 0, TY + .05, 0, 0); box(tb, 1.58, .22, .02, 0xd83a2a, 0, TY - .06, 1.43, 0); box(tb, 1.58, .22, .02, 0xd83a2a, 0, TY - .06, -1.43, 0); // nappe + liseré
  const Y = TY + .07;
  // plats
  [[-.4, -.9], [.35, -.5], [-.3, .2], [.4, .7], [0, 1.1]].forEach(([x, z], i) => assiette(tb, x, Y, z, .22));
  viande(tb, -.4, Y + .14, -.9, 1.2, .4); viande(tb, -.25, Y + .14, -.75, 1.0, 2.2); viande(tb, .35, Y + .14, -.5, 1.1, -.3); viande(tb, .5, Y + .14, -.3, .9, 1.4);
  poulet(tb, -.3, Y, .2); poulet(tb, .4, Y, .7);
  { const p = grp(tb, 0, Y + .08, 1.1); sph(p, .12, 0x6ab0d8, 0, .03, 0, 3.2, .7, 1, .02); const q = new T.Mesh(new T.ConeGeometry(.14, .22, 3), toon(0x4a90c0)); q.rotation.z = Math.PI / 2; q.position.set(-.45, .03, 0); p.add(q); sph(p, .025, 0x111111, .3, .07, .08, 1, 1, 1, 0, 6); } // poisson entier
  [[.5, 0], [-.55, .65]].forEach(([x, z], i) => { const fp = grp(tb, x, Y, z); const C = [0xff4a3a, 0xffd23a, 0x8adf5a, 0xff8a2a]; for (let k = 0; k < 10; k++) { const l = k < 6 ? 0 : k < 9 ? 1 : 2, a = k * 2.1; sph(fp, .055, C[(k + i) % 4], Math.cos(a) * (.11 - l * .05), .05 + l * .08, Math.sin(a) * (.11 - l * .05), 1, 1, 1, .01, 8); } }); // pyramides de fruits
  { const gt = grp(tb, -.5, Y, -.25); cyl(gt, .17, .17, .14, 0xf6d8e0, 0, .07, 0, 20, .015); cyl(gt, .12, .12, .12, 0xffffff, 0, .2, 0, 20, .015); for (let k = 0; k < 6; k++) sph(gt, .025, 0xd8142a, Math.cos(k) * .09, .27, Math.sin(k) * .09, 1, 1, 1, 0, 6); } // gâteau
  [[.62, -1.15], [-.62, -1.2], [.65, .3], [-.65, -.1], [.6, 1.2]].forEach(([x, z]) => { const ch = grp(tb, x, Y, z); cyl(ch, .06, .055, .16, 0xc89a52, 0, .08, 0, 10, .012); sph(ch, .062, 0xffffff, 0, .17, 0, 1, .45, 1, 0, 8); M(new T.TorusGeometry(.04, .012, 6, 10), 0xc89a52, .07, .08, 0, ch, 0).rotation.y = 0; }); // chopes mousseuses
  [[.15, -.05], [-.1, .55]].forEach(([x, z], i) => { cyl(tb, .045, .05, .26, i ? 0x3a8a4a : 0xa83a2a, x, Y + .13, z, 10, .012); cyl(tb, .02, .02, .07, i ? 0x3a8a4a : 0xa83a2a, x, Y + .3, z, 8, .01); }); // bouteilles de jus
  sph(tb, .12, 0xd8a050, .1, Y + .07, -1.25, 1.6, .7, .9, .015); // pain
  // TOURS D'ASSIETTES vides à côté de Kaï (hauteur animable)
  F.piles = [[-.95, -3.9], [.95, -3.8], [-1.05, -3.2]].map(([x, z]) => { const pg = grp(g, x, 0, z); for (let k = 0; k < 28; k++) { const a = assiette(pg, (rnd(k + x) - .5) * .03, .03 + k * .045, (rnd(k * 3 + z) - .5) * .03, .17); a.visible = false; } return pg; });
  F.setPiles = (n) => F.piles.forEach((pg, i) => pg.children.forEach((a, k) => (a.visible = k < n - i * 3)));
  // chaise de Kaï (tête de table, côté proue), tonneaux + caisses de vivres, marmite fumante
  F.chaise = grp(g, 0, 0, -4.55); box(F.chaise, .55, .06, .5, 0x8a5a32, 0, .48, 0, .02); [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]].forEach(([x, z]) => cyl(F.chaise, .03, .03, .48, 0x6a4024, x, .24, z, 6, 0)); box(F.chaise, .55, .6, .05, 0x8a5a32, 0, .8, -.23, .02);
  [[-1.8, -1.0], [-1.8, -.3], [1.85, -1.2], [1.85, 2.6], [-1.8, 3.2]].forEach(([x, z], i) => { const b = grp(g, x, 0, z); cyl(b, .32, .32, .8, 0x9a6a3a, 0, .4, 0, 16, .03); [.15, .65].forEach((y) => M(new T.TorusGeometry(.33, .025, 6, 20), 0x3a3a3a, 0, y, 0, b, 0).rotation.x = Math.PI / 2);
    if (i % 2 === 0) for (let k = 0; k < 4; k++) sph(b, .09, [0xff4a3a, 0xffd23a, 0x8adf5a][k % 3], (rnd(k + i) - .5) * .3, .84, (rnd(k * 2 + i) - .5) * .3, 1, 1, 1, .01, 8); });
  [[1.7, 1.6], [1.6, 2.1]].forEach(([x, z]) => box(g, .6, .5, .6, 0xb07a40, x, .25, z, .03));
  F.marmite = grp(g, -1.5, 0, 1.6); cyl(F.marmite, .38, .3, .5, 0x2a2a30, 0, .45, 0, 18, .03); [0, 1, 2].forEach((k) => { const c = cyl(F.marmite, .04, .04, .9, 0x3a2a1a, Math.cos(k * 2.1) * .35, .3, Math.sin(k * 2.1) * .35, 6, 0); c.rotation.set(Math.sin(k * 2.1) * .3, 0, -Math.cos(k * 2.1) * .3); });
  F.flamme = M(new T.ConeGeometry(.22, .4, 8), lum(0xff8a2a), 0, .12, 0, F.marmite, 0);
  F.vapeur = [0, 1, 2, 3].map((k) => { const v = new T.Mesh(new T.SphereGeometry(.18, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false })); F.marmite.add(v); return v; });
  // GUIRLANDES de fanions + lampions entre mâts, bastingage et proue
  const fan = (a, b, n, sag = .5) => { for (let k = 0; k <= n; k++) { const u = k / n; const p = new T.Vector3().lerpVectors(new T.Vector3(...a), new T.Vector3(...b), u); p.y -= Math.sin(u * Math.PI) * sag;
      if (k < n) { const f = new T.Mesh(new T.ConeGeometry(.12, .26, 3), toon([0xff4a3a, 0xffd23a, 0x3aa0e8, 0x4fc36b, 0xff8adf][k % 5])); f.rotation.x = Math.PI; f.position.copy(p).add(new T.Vector3(0, -.15, 0)); g.add(f); }
      if (k % 4 === 2 && p.y > 3) { const l = new T.Mesh(new T.SphereGeometry(.13, 10, 8), lum(0xffb050)); l.scale.y = 1.3; l.position.copy(p).add(new T.Vector3(0, -.3, 0)); g.add(l); } } };
  fan([0, 6.5, 0], [-2.3, 1.3, -5.8], 14, .6); fan([0, 6.5, 0], [2.3, 1.3, -5.8], 14, .6); fan([0, 6.5, 0], [0, 5.5, 4.6], 10, .4); fan([0, 6.0, 4.6], [-2.4, 1.4, 6.5], 10, .4); fan([0, 6.0, 4.6], [2.4, 1.4, 6.5], 10, .4);
  F.lumieres = [[0, 2.4, -2.7], [0, 2.4, 2.0]].map(([x, y, z]) => { const l = new T.PointLight(0xffb060, 6, 7, 1.6); l.position.set(x, y, z); g.add(l); return l; });
  // LE ROI DES MERS : poisson-serpent géant (tête par-dessus le bastingage tribord, corps dans l'eau), crête rouge, moustaches, gros yeux
  const RM = grp(N, 5.0, -.2, -1.0); F.roi = RM; RM.visible = false;
  const corps = [];
  for (let k = 0; k < 14; k++) { const r = 1.1 - k * .055; corps.push(sph(RM, r, k % 2 ? 0x2a8ad8 : 0x3a9ae8, 1.6 + k * 1.4, -1.2 - Math.sin(k * .6) * .4, 1.5 + Math.sin(k * .5) * 1.5, 1, .9, 1, .05, 16)); if (k % 2 === 0) { const c = M(new T.ConeGeometry(.35, 1.0, 6), 0xd82a3a, 1.6 + k * 1.4, -.25 - Math.sin(k * .6) * .4, 1.5 + Math.sin(k * .5) * 1.5, RM, .03); } }
  const tete = grp(RM, -.4, 1.2, 0); F.roiTete = tete; tete.rotation.z = -.4;
  sph(tete, 1.3, 0x3a9ae8, 0, 0, 0, 1.4, .95, 1.05, .06, 20); sph(tete, 1.0, 0xf0e8c8, -.5, -.45, 0, 1.3, .55, .95, .04, 16); // tête + mâchoire claire
  sph(tete, .5, 0x8a1a2a, -1.55, -.3, 0, .4, .5, 1.2, .02, 12); // gueule ouverte
  [-1, 1].forEach((s) => { sph(tete, .55, 0xffffff, -.75, .5, s * .8, 1, 1, .8, .03, 14); sph(tete, .28, 0x111111, -1.05, .5, s * .9, 1, 1, .8, 0, 10); sph(tete, .09, 0xffffff, -1.2, .62, s * .95, 1, 1, 1, 0, 6); // gros yeux (sonné : spirales)
    const ms = cyl(tete, .04, .015, 2.2, 0xf0d070, -1.6, -.2, s * .55, 6, .01); ms.rotation.set(s * .5, 0, 1.2); }); // moustaches
  for (let k = 0; k < 5; k++) { const c = M(new T.ConeGeometry(.22, .9, 6), 0xd82a3a, .4 - k * .1, 1.05 - k * .02, -.5 + k * .25, tete, .03); c.rotation.x = (k - 2) * .25; } // crête
  for (let k = 0; k < 6; k++) { const d = M(new T.ConeGeometry(.07, .25, 5), 0xffffff, -1.5 + k * .08, -.2, -.4 + k * .16, tete, .01); d.rotation.z = Math.PI; }
  // filet de pêche sur la tête
  { const fl = new T.Mesh(new T.SphereGeometry(1.45, 12, 8, 0, Math.PI * 2, 0, 1.2), new T.MeshBasicMaterial({ color: 0x6a4a2a, wireframe: true })); fl.scale.set(1.4, .95, 1.05); fl.position.y = .1; tete.add(fl); }
  // SQUELETTE (après le repas) : crâne, colonne, arêtes — posé en travers du pont, au milieu
  const SQ = grp(N, 0, .25, 1.8); F.squelette = SQ; SQ.visible = false; SQ.rotation.y = .25; const os = 0xf6f0dc;
  sph(SQ, .55, os, -2.4, .25, 0, 1.5, .9, 1.1, .03, 16); [-1, 1].forEach((s) => sph(SQ, .16, 0x2a2a2a, -2.7, .4, s * .38, 1, 1, .6, 0, 8));
  cyl(SQ, .07, .07, 5.0, os, .3, .2, 0, 8, .02).rotation.z = Math.PI / 2;
  for (let k = 0; k < 12; k++) { const x = -1.6 + k * .38, L = .9 - Math.abs(k - 4) * .06; [-1, 1].forEach((s) => { const a = cyl(SQ, .03, .02, L, os, x, .2 + L * .35, s * L * .35, 6, .012); a.rotation.x = s * .9; }); }
  const qq = M(new T.ConeGeometry(.5, .8, 3), os, 2.9, .2, 0, SQ, .02); qq.rotation.z = -Math.PI / 2; qq.scale.z = .2; // queue
  // COFFRE AU TRÉSOR ouvert, à la proue (derrière la chaise de Kaï)
  const CF = grp(N, 0, .42, -5.75); F.coffre = CF; box(CF, 1.1, .5, .7, 0x7a4424, 0, .25, 0, .03); [-.45, .45].forEach((x) => box(CF, .08, .52, .72, 0xd8b03a, x, .25, 0, .01)); box(CF, 1.02, .03, .62, 0xd82a3a, 0, .49, 0, 0);
  F.couvercle = grp(CF, 0, .5, -.35); box(F.couvercle, 1.1, .12, .7, 0x8a4c28, 0, .06, .35, .03); F.couvercle.rotation.x = -1.95;
  for (let k = 0; k < 10; k++) sph(CF, .06, 0xffd23a, (rnd(k) - .5) * .9, .52, (rnd(k * 3) - .5) * .5, 1, .3, 1, .01, 8); // pièces
  F.animer = (t) => { F.flamme.scale.set(1, 1 + Math.sin(t * 15) * .2, 1); F.vapeur.forEach((v, k) => { const u = ((t * .5 + k / 4) % 1); v.position.set(Math.sin(k * 2 + t) * .1, .8 + u * 1.4, 0); v.scale.setScalar(.6 + u * 1.2); v.material.opacity = .5 * (1 - u); });
    if (F.roi.visible) { F.roiTete.rotation.y = Math.sin(t * 2) * .08; } };
  return F; }

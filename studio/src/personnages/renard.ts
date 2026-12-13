// @ts-nocheck
// DÉMON RENARD À NEUF QUEUES — créature ORIGINALE inspirée du folklore japonais (kitsune), fourrure en coquilles, yeux rouges lumineux.
// Échelle : 1 unité ≈ 1 m avant le facteur `taille` (taille 3 ≈ 9 m de haut). Regarde vers +z.
import * as T from 'three';
import { fourrure } from './lion';
import { cl } from '../moteur/outils3d';

const sm = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
function sph(par, r, mat, x, y, z, sx = 1, sy = 1, sz = 1, seg = 32) { const m = new T.Mesh(new T.SphereGeometry(r, seg, Math.round(seg * .75)), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function cone(par, r, h, mat, x, y, z) { const m = new T.Mesh(new T.ConeGeometry(r, h, 24), mat); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; }

export function renard(par, o: any = {}) {
  const ORANGE = o.col ?? 0xf0802a, CREME = 0xfff1dc, NOIR = 0x2a1a14;
  const fo = sm(ORANGE), cr = sm(CREME), no = sm(NOIR, { roughness: .5 });
  const F = (m, seed, long = .09, couches = 14, rep = [10, 7], base = ORANGE, pointe = 0xffb060) => fourrure(m, { col: base, base: new T.Color(base).multiplyScalar(.55).getHex(), pointe, long, couches, rep, seed, grav: .3 });
  const g = grp(par); g.scale.setScalar(o.taille ?? 3);
  // corps
  const corps = grp(g, 0, 1.45, 0);
  F(sph(corps, 1, fo, 0, 0, 0, .68, .72, 1.45), 1, .1, 16, [12, 9]);
  F(sph(corps, .5, cr, 0, -.12, 1.0, 1, 1.15, .8), 2, .1, 14, [8, 6], CREME, 0xffffff); // poitrail
  // pattes (pivots aux épaules / hanches)
  const pattes = [[.36, .85], [-.36, .85], [.4, -.85], [-.4, -.85]].map(([x, z], i) => { const p = grp(corps, x, -.35, z);
    const m = new T.Mesh(new T.CapsuleGeometry(.15, 1.0, 8, 20), fo); m.position.y = -.6; m.castShadow = true; p.add(m); F(m, 10 + i, .05, 12, [4, 12]);
    sph(p, .19, no, 0, -1.2, .08, 1, .6, 1.4); return p; });
  // cou + tête
  const tete = grp(corps, 0, .8, 1.35);
  F(sph(tete, .5, fo, 0, 0, 0, 1, .88, 1.0), 3, .07, 14, [9, 7]);
  [-1, 1].forEach((s) => { const j = sph(tete, .2, cr, s * .38, -.2, .05, .8, .6, 1.3); j.rotation.y = s * .5; F(j, 20 + s, .09, 12, [5, 4], CREME, 0xffffff); }); // joues en touffes vers l'arrière
  { const mu = new T.Mesh(new T.ConeGeometry(.24, .85, 24), cr); mu.rotation.x = Math.PI / 2; mu.scale.set(1, 1, .75); mu.position.set(0, -.14, .72); mu.castShadow = true; tete.add(mu); } // museau pointu
  sph(tete, .07, no, 0, -.12, 1.13, 1.2, .9, 1); // truffe
  const machoire = grp(tete, 0, -.3, .3); sph(machoire, .18, cr, 0, -.02, .38, .7, .3, 1.9);
  const gorge = sph(machoire, .16, sm(0x5a1018, { roughness: .6 }), 0, .05, .36, .6, .2, 1.7); // intérieur de la gueule
  for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, k = i % 2; const d = cone(tete, .035, .14, sm(0xffffff, { roughness: .3 }), s * (.07 + k * .05), -.3, .9 - k * .18); d.rotation.x = Math.PI; }
  // oreilles
  [-1, 1].forEach((s) => { const e = grp(tete, s * .26, .36, -.05); e.rotation.z = -s * .3; e.rotation.x = -.15; F(cone(e, .2, .75, fo, 0, .32, 0), 30 + s, .04, 10, [4, 4]); cone(e, .085, .25, no, 0, .6, 0); });
  // yeux : rouge lumineux, pupille fendue, paupières (fatigue / dort), cernes
  const yeux = [-1, 1].map((s) => { const e = grp(tete, s * .22, .1, .4); e.rotation.y = s * .45; e.rotation.z = -s * .25;
    sph(e, .11, sm(0xffd23a, { emissive: 0xff5010, emissiveIntensity: 1.6, roughness: .2 }), 0, 0, 0, 1.25, .6, .6);
    sph(e, .05, sm(0x120404), 0, 0, .07, .35, 1.1, .4);
    const ph = grp(e); const lh = new T.Mesh(new T.SphereGeometry(.145, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), fo); lh.scale.set(1.1, .85, .7); ph.add(lh);
    const cerne = sph(e, .12, sm(0x4a1a3a, { transparent: true, opacity: .55 }), 0, -.12, .02, 1.2, .35, .6); cerne.visible = false;
    const sour = new T.Mesh(new T.CapsuleGeometry(.018, .14, 6, 12), no); sour.position.set(0, .12, .06); sour.rotation.z = Math.PI / 2 + s * .4; e.add(sour);
    return { e, ph, cerne, sour, s }; });
  // neuf queues en éventail (chaînes de 6 segments, bout crème)
  const queues = Array.from({ length: 9 }, (_, i) => { const a = (i - 4) / 4; const b = grp(corps, 0, .3, -1.25); b.rotation.set(-.9 + Math.abs(a) * .35, a * 1.15, 0, 'YXZ');
    const segs = []; let par2 = b;
    for (let k = 0; k < 6; k++) { const sg = grp(par2, 0, 0, k ? -.42 : 0); const r = [.22, .3, .34, .33, .28, .18][k], tip = k >= 4;
      F(sph(sg, r, tip ? cr : fo, 0, 0, -.2, 1, 1, 1.35, 20), 40 + i * 7 + k, .07, 9, [5, 4], tip ? CREME : ORANGE, tip ? 0xffffff : 0xffb060); segs.push(sg); par2 = sg; }
    return { b, segs, a }; });
  const lum = new T.PointLight(0xff7a30, 0, 30, 1.6); lum.position.set(0, 2.2, 2.6); g.add(lum); // lueur démoniaque
  const R: any = { g, corps, tete, machoire, gorge, pattes, yeux, queues, lum };
  // paupières : h = 0 ouvert → 1 fermé
  R.yeuxK = (h, cernes = false) => yeux.forEach(({ ph, cerne }) => { ph.rotation.x = -Math.PI / 2 + cl(h, -.1, 1) * 2.4; cerne.visible = cernes; });
  // poses : debout, rugit, grogne (fatigué, de mauvaise humeur), dort (enroulé)
  R.pose = (k, t = 0, ouv = 0) => { corps.position.set(0, 1.45, 0); corps.rotation.set(0, 0, 0); tete.position.set(0, .8, 1.35); tete.rotation.set(0, 0, 0); machoire.rotation.set(0, 0, 0);
    pattes.forEach((p) => p.rotation.set(0, 0, 0)); lum.intensity = 18;
    const vague = (amp, vit) => queues.forEach(({ b, segs, a }, i) => { b.rotation.set(-.9 + Math.abs(a) * .35, a * 1.15, 0, 'YXZ'); segs.forEach((sg, kk) => { if (kk) sg.rotation.set(.28 + Math.sin(t * vit + i * .8 + kk * .7) * amp, Math.sin(t * vit * .7 + i) * amp * .6, 0); }); });
    if (k === 'debout') { vague(.18, 2.4); tete.rotation.x = Math.sin(t * 1.2) * .05; machoire.rotation.x = ouv * .6; R.yeuxK(.15); }
    if (k === 'rugit') { vague(.3, 4); corps.rotation.x = -.15; pattes[0].rotation.x = .15; pattes[1].rotation.x = .15; tete.rotation.x = -.45 + Math.sin(t * 20) * .02; machoire.rotation.x = .75; R.yeuxK(-.05); }
    if (k === 'grogne') { vague(.12, 1.6); tete.rotation.x = .12; tete.rotation.z = Math.sin(t * 1.1) * .06; machoire.rotation.x = ouv * .4; R.yeuxK(.5, true); lum.intensity = 12; }
    if (k === 'dort') { lum.intensity = 6; corps.position.y = .75; pattes[0].rotation.x = -1.45; pattes[1].rotation.x = -1.45; pattes[2].rotation.x = 1.4; pattes[3].rotation.x = 1.4;
      tete.position.set(0, .05, 1.55); tete.rotation.set(.12, 0, 0); corps.scale.y = 1 + Math.sin(t * 1.6) * .015; R.yeuxK(1);
      queues.forEach(({ b, segs, a }, i) => { b.rotation.set(-.15 + i * .02, Math.PI * .5 + a * .5, 0, 'YXZ'); segs.forEach((sg, kk) => { if (kk) sg.rotation.set(-.05, .3 + Math.sin(t + i) * .03, 0); }); }); }
    if (k !== 'dort') corps.scale.y = 1; };
  R.pose('debout'); return R;
}

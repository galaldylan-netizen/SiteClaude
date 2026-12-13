// @ts-nocheck
// DÉMON DU CARNET — créature ORIGINALE (pas un personnage d'anime existant) : grand, maigre, crâne pâle à cornes recourbées,
// yeux rouges fendus, longue cape en lambeaux, ailes membraneuses déchirées, griffes. Il flotte et croque une pomme rouge.
// Style anime (toon + contour). Hauteur ≈ 2,3 m (taille 1). Regarde vers +z.
import * as T from 'three';
import { GRAD_ANIME } from './anime';
import { contourMat } from '../moteur/outils3d';

const toon = (c, o = {}) => new T.MeshToonMaterial({ color: c, gradientMap: GRAD_ANIME, ...o });
const encre = contourMat(.014, 0x0a0608), encreFin = contourMat(.007, 0x0a0608);
function enc(m, fin = false) { const o = new T.Mesh(m.geometry, fin ? encreFin : encre); o.raycast = () => {}; m.add(o); return m; }
const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
function sph(par, r, mat, x, y, z, sx = 1, sy = 1, sz = 1, ink = true) { const m = new T.Mesh(new T.SphereGeometry(r, 32, 24), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); par.add(m); return ink ? enc(m, r < .05) : m; }
function caps(par, r, l, mat, x, y, z) { const m = new T.Mesh(new T.CapsuleGeometry(r, l, 6, 16), mat); m.position.set(x, y, z); par.add(m); return enc(m, r < .04); }
function cone(par, r, h, mat, x, y, z, ink = true) { const m = new T.Mesh(new T.ConeGeometry(r, h, 16), mat); m.position.set(x, y, z); par.add(m); return ink ? enc(m, true) : m; }

export function demon(par, o: any = {}) {
  const OS = toon(0xd9d2e8), OSF = toon(0xa79cc0), CAPE = toon(0x1c1426), CAPE2 = toon(0x2c2040), AILE = toon(0x231a30, { side: T.DoubleSide }),
    ROUGE = toon(0xff2a2a, { emissive: 0xff1010, emissiveIntensity: 1.4 }), NOIR = toon(0x0c070c), DENT = toon(0xfffbf0), POMME = toon(0xd8141e), CHAIR = toon(0xfff1c8), VERT = toon(0x3a8a2a), TIGE = toon(0x5a3a1a);
  const g = grp(par); g.scale.setScalar(o.taille ?? 1);
  const corps = grp(g, 0, 0, 0);
  // cape en lambeaux : cône ouvert, bas déchiqueté
  { const geo = new T.CylinderGeometry(.24, .62, 1.55, 40, 6, true); const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y < -.7) { const a = Math.atan2(z, x); P.setY(i, y - (.5 + .5 * Math.sin(a * 7)) * .32 - (Math.sin(a * 13) > .3 ? .12 : 0)); } }
    geo.computeVertexNormals(); const m = new T.Mesh(geo, toon(0x1c1426, { side: T.DoubleSide })); m.position.y = .95; corps.add(m); enc(m); }
  caps(corps, .17, .55, CAPE2, 0, 1.55, 0); // torse maigre
  sph(corps, .2, CAPE, 0, 1.86, -.02, 1.9, .55, 1.1); // épaules osseuses
  [-1, 1].forEach((s) => cone(corps, .07, .22, OSF, s * .34, 1.98, -.02).rotation.set(0, 0, -s * .7)); // pointes d'épaule
  // col haut en pointes
  for (let i = 0; i < 7; i++) { const a = -1.4 + i * .47; const c = cone(corps, .05, .28, CAPE, Math.sin(a) * .2, 2.0, -Math.cos(a) * .16 + .02); c.rotation.set(-Math.cos(a) * .35, 0, Math.sin(a) * .35); }
  // tête : crâne pâle allongé, pommettes creuses, mâchoire articulée, yeux rouges fendus, cornes
  const tete = grp(corps, 0, 2.17, .04);
  sph(tete, .2, OS, 0, .04, 0, .95, 1.15, 1.0);
  [-1, 1].forEach((s) => { sph(tete, .07, OSF, s * .1, -.04, .14, 1, 1.1, .5, false); // orbites creuses
    const oe = sph(tete, .045, ROUGE, s * .085, .03, .17, 1.4, .55, .5, false); oe.rotation.z = s * .35;
    sph(tete, .012, NOIR, s * .085, .03, .195, .5, 1.8, .4, false); });
  const mach = grp(tete, 0, -.1, .02); sph(mach, .13, OS, 0, -.04, .04, 1, .7, 1.05);
  const bouche = sph(tete, .1, NOIR, 0, -.13, .135, 1.25, .28, .35, false);
  for (let i = 0; i < 8; i++) { const x = -.09 + i * .026; const d = cone(tete, .011, .045, DENT, x, -.115, .165 - Math.abs(x) * .3, false); d.rotation.x = Math.PI; const d2 = cone(mach, .011, .04, DENT, x, -.015, .145 - Math.abs(x) * .3, false); }
  // cornes recourbées (arc de tore effilé)
  [-1, 1].forEach((s) => { const h = grp(tete, s * .13, .19, -.02); h.rotation.set(-.3, s * .3, s * -.2);
    for (let i = 0; i < 9; i++) { const k = i / 8, a = k * 2.0; const c = sph(h, .055 * (1 - k * .82), i % 2 ? OS : OSF, s * Math.sin(a) * .16, (1 - Math.cos(a)) * .05 + k * .26, -k * .1, 1, 1, 1, i < 7); } });
  // bras longs et maigres + griffes
  const bras = [-1, 1].map((s) => { const e = grp(corps, s * .38, 1.88, 0); caps(e, .045, .5, CAPE2, 0, -.3, 0); const c = grp(e, 0, -.6, 0); caps(c, .038, .48, OS, 0, -.27, 0);
    const main = grp(c, 0, -.56, 0); sph(main, .07, OS, 0, 0, 0, 1, 1.1, .7);
    for (let i = 0; i < 4; i++) { const f = cone(main, .016, .17, NOIR, (i - 1.5) * .032, -.12, .03, false); f.rotation.x = Math.PI + .3; } return { e, c, main, s }; });
  // pomme dans la main droite (côté +x)
  const pomme = grp(corps, 0, 0, 0); const _v = new T.Vector3(), BOUCHE = new T.Vector3(0, 2.05, .3);
  sph(pomme, .085, POMME, 0, 0, 0, 1, .92, 1);
  const tige = new T.Mesh(new T.CylinderGeometry(.006, .008, .05, 6), TIGE); tige.position.y = .085; pomme.add(tige);
  const feuille = sph(pomme, .025, VERT, .025, .095, 0, 1.4, .3, .7, false);
  const bites = [0, 1, 2].map((i) => { const b = new T.Mesh(new T.CircleGeometry(.04, 20), CHAIR); const a = .6 + i * .9; b.position.set(Math.sin(a) * .084, .01 - i * .012, Math.cos(a) * .084); b.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), b.position.clone().normalize()); pomme.add(b); b.visible = false; return b; });
  // ailes déchirées (deux de chaque côté)
  const ailes = [-1, 1].map((s) => { const piv = grp(corps, s * .14, 1.78, -.16); const sh = new T.Shape();
    sh.moveTo(0, 0); sh.lineTo(.5, .55); sh.lineTo(1.15, .7); sh.lineTo(1.0, .35); sh.lineTo(1.2, .05); sh.lineTo(.95, -.12); sh.lineTo(1.0, -.45); sh.lineTo(.7, -.3); sh.lineTo(.6, -.75); sh.lineTo(.38, -.35); sh.lineTo(.18, -.55); sh.lineTo(.05, -.15); sh.lineTo(0, 0);
    const m = new T.Mesh(new T.ShapeGeometry(sh), AILE); m.scale.set(s, 1, 1); piv.add(m); enc(m);
    [[.5, .55], [1.15, .7], [1.2, .05], [1.0, -.45]].forEach(([x, y]) => { const os = new T.Mesh(new T.CylinderGeometry(.012, .02, Math.hypot(x, y), 6), OSF); os.position.set(s * x / 2, y / 2, .005); os.rotation.z = Math.atan2(-s * x, y); piv.add(os); });
    return piv; });
  const D: any = { g, corps, tete, mach, bras, pomme, bites, ailes, bouche };
  // mode : 'pomme' (croque), 'rire', 'regarde'
  D.animer = (t, mode = 'pomme', regard = 0) => {
    corps.position.y = Math.sin(t * 1.6) * .06; corps.rotation.z = Math.sin(t * .9) * .03;
    ailes.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.y = -s * (.55 + Math.sin(t * 2.2) * .18); a.rotation.z = s * .1; });
    const [bg, bd] = bras; bg.e.rotation.set(.2, 0, -.25); bg.c.rotation.set(-.5, 0, 0);
    tete.rotation.set(.05, regard, 0); let ouv = .1;
    if (mode === 'pomme') { const cyc = (t % 2.4) / 2.4, monte = cyc < .55 ? Math.sin(cyc / .55 * Math.PI) : 0; // la pomme monte à la bouche
      bd.e.rotation.set(-.5 - monte * .7, 0, -.1); bd.c.rotation.set(-1.3 - monte * .6, 0, .3); D.monte = monte;
      ouv = cyc > .2 && cyc < .35 ? .9 : cyc > .35 && cyc < .55 ? .15 + Math.abs(Math.sin(t * 30)) * .25 : .12;
      const n = Math.min(3, Math.floor(t / 2.4 + .7)); bites.forEach((b, i) => (b.visible = i < n)); }
    else if (mode === 'rire') { bd.e.rotation.set(-.4, 0, .4); bd.c.rotation.set(-1.3, 0, 0); ouv = .5 + Math.abs(Math.sin(t * 14)) * .5; tete.rotation.x = -.15 + Math.sin(t * 14) * .05; corps.position.y += Math.abs(Math.sin(t * 7)) * .04; bites.forEach((b) => (b.visible = true)); }
    else { bd.e.rotation.set(-.3, 0, .35); bd.c.rotation.set(-1.1, 0, 0); bites.forEach((b, i) => (b.visible = i < 2)); }
    const m = D.monte ?? 0; D.monte = 0; pomme.position.set(.16, 1.5, .34).lerp(BOUCHE, m); pomme.scale.setScalar(1.25);
    D.mach.rotation.x = ouv * .5; D.bouche.scale.y = .28 + ouv * .5;
  };
  D.animer(0);
  return D;
}

// @ts-nocheck
// PERSONNAGES « 3D soignés » (même niveau que le lion de test) : volumes doux, yeux 3D avec paupières, vraies coiffures, fessier pour le twerk.
// Squelette identique aux avatars (g → bassin → torse → tete ; bras[i].e/c ; jambes[i].h/g) → pose(), danse() d'avatar.ts fonctionnent.
import * as T from 'three';
import { canvasTex, rnd, cl } from '../moteur/outils3d';
import { fourrure } from './lion';

const MC = new Map();
export const sm = (c, o: any = {}) => { const k = c + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new T.MeshStandardMaterial({ color: c, roughness: .7, ...o })); return MC.get(k); };
const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
function sph(par, r, mat, x, y, z, sx = 1, sy = 1, sz = 1, seg = 36) { const m = new T.Mesh(new T.SphereGeometry(r, seg, Math.round(seg * .75)), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function caps(par, r, len, mat, x, y, z) { const m = new T.Mesh(new T.CapsuleGeometry(r, len, 8, 24), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function cyl(par, rt, rb, h, mat, x, y, z, seg = 24) { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function rbox(par, w, h, d, r, mat, x, y, z) { const g = new T.BoxGeometry(w, h, d, 6, 6, 6), P = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); c.set(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz)); const n = v.clone().sub(c); if (n.length() > 0) n.normalize().multiplyScalar(r); P.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); }
  g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }

// mèche courbe et effilée (cheveux manga) : cône dont la pointe se courbe, aplati, dégradé racine foncée → pointe claire
const MECHES = new Map();
function geoMeche(r, len, courbe, plat = .55) { const k = [r, len, courbe, plat].join('_'); if (MECHES.has(k)) return MECHES.get(k);
  const g = new T.ConeGeometry(r, len, 10, 12); g.translate(0, len / 2, 0); const P = g.attributes.position, col = [];
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i) * plat; const h = y / len, a = courbe * h * h;
    const zz = z * Math.cos(a) - y * Math.sin(a), yy = z * Math.sin(a) + y * Math.cos(a); P.setXYZ(i, x, yy, zz); const c = .55 + .45 * h; col.push(c, c, c); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); MECHES.set(k, g); return g; }
function meche(par, mat, x, y, z, rx, ry, rz, r = .08, len = .3, courbe = 1, plat = .55) { const m = new T.Mesh(geoMeche(r, len, courbe, plat), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz, 'YXZ'); m.castShadow = true; par.add(m); return m; }

// ---------- coiffures ----------
function cheveux(tete, o) { const hc = o.cheveuxHex ?? 0x3a2414, M = sm(hc, { roughness: .45, vertexColors: true }), Mp = sm(hc, { roughness: .55 }), H = grp(tete); const st = o.cheveux;
  const fur = (m, seed) => fourrure(m, { col: hc, base: new T.Color(hc).multiplyScalar(.55).getHex(), pointe: new T.Color(hc).lerp(new T.Color(0xffffff), .18).getHex(), long: .022, couches: 8, rep: [3, 2], seed });
  // calotte : calotte sphérique inclinée vers l'arrière → le front et le visage restent dégagés
  const dome = (mat, r = .322, th = .44, tilt = -.5, y = .26, sx = 1.02) => { const m = new T.Mesh(new T.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI * th), mat); m.position.set(0, y, -.01); m.rotation.x = tilt; m.scale.set(sx, 1, 1.04); m.castShadow = true; H.add(m); return m; };
  const calotte = () => fur(dome(Mp), 21);
  // volume arrière + côtés (sans le devant) : carré, cheveux longs
  const arriere = (r, th, y, seed) => { const m = new T.Mesh(new T.SphereGeometry(r, 40, 24, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, 0, Math.PI * th), Mp); m.position.set(0, y, -.02); m.castShadow = true; H.add(m); fur(m, seed); return m; };
  if (st === 'kai' || st === 'kaiA') { // coiffure manga : calotte qui dégage le front + grosses mèches pointues relevées vers l'arrière + frange en V
    const cap = new T.Mesh(new T.SphereGeometry(.322, 40, 20, 0, Math.PI * 2, 0, Math.PI * .44), Mp); cap.position.set(0, .26, -.01); cap.rotation.x = -.5; cap.scale.set(1.02, 1, 1.04); cap.castShadow = true; H.add(cap);
    const C0 = new T.Vector3(0, .26, -.01), UP = new T.Vector3(0, 1, 0), BK = new T.Vector3(0, 0, -1), Y = new T.Vector3(0, 1, 0);
    const pique = (th, ph, len, r, kUp, kBk, courbe, plat = .5, versBas = false, rad = .29) => { // th : angle depuis le haut, ph : autour (0 = devant)
      const n = new T.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)); const p = C0.clone().addScaledVector(n, rad);
      const d = n.clone().addScaledVector(UP, kUp).addScaledVector(BK, kBk).normalize(); const ref = versBas ? UP.clone().negate() : UP; let z = ref.clone().addScaledVector(d, -d.dot(ref)); if (z.lengthSq() < 1e-4) z = BK.clone(); z.normalize().negate();
      const x = new T.Vector3().crossVectors(d, z); const m4 = new T.Matrix4().makeBasis(x, d, z); const m = new T.Mesh(geoMeche(r, len, courbe, plat), M); m.quaternion.setFromRotationMatrix(m4); m.position.copy(p); m.castShadow = true; H.add(m); return m; };
    // couronne (vers le haut et l'arrière)
    [[.2, 0, .3, .14, .5, 1.1, 1.1], [.5, .6, .3, .13, .4, 1.0, 1.0], [.5, -.6, .3, .13, .4, 1.0, 1.0], [.6, 2.5, .3, .13, .3, 1.3, .9], [.6, -2.5, .3, .13, .3, 1.3, .9], [.45, Math.PI, .32, .14, .35, 1.4, 1.0]].forEach(([th, ph, l, r, u, b, c]) => pique(th, ph, l, r, u, b, c));
    // côtés et nuque (vers l'arrière, légèrement relevés)
    [[1.05, 1.5, .3, .12, .5, 1, .6], [1.05, -1.5, .3, .12, .5, 1, .6], [1.0, 2.2, .32, .13, .4, 1.2, .6], [1.0, -2.2, .32, .13, .4, 1.2, .6], [1.1, Math.PI, .3, .13, .1, 1.3, .4], [1.35, 2.7, .24, .11, -.2, 1, .3], [1.35, -2.7, .24, .11, -.2, 1, .3]].forEach(([th, ph, l, r, u, b, c]) => pique(th, ph, l, r, u, b, c));
    // nuque : mèches qui descendent et cassent le bord de la calotte
    [[1.5, 1.9, .2, .1], [1.5, -1.9, .2, .1], [1.55, 2.4, .22, .11], [1.55, -2.4, .22, .11], [1.6, 2.85, .24, .12], [1.6, -2.85, .24, .12], [1.6, Math.PI, .25, .12]].forEach(([th, ph, l, r]) => pique(th, ph, l, r, -1.2, .7, -.35, .5, true));
    // frange : mèches larges qui tombent sur le front en V, en dégageant les yeux
    [[.9, .48, .2, .13, -1.4, -.1, .5], [.85, .14, .23, .14, -1.6, -.15, .5], [.85, -.2, .21, .13, -1.6, -.15, .5], [.92, -.55, .19, .12, -1.4, -.1, .5], [1.05, .95, .17, .1, -1.2, -.2, .4], [1.05, -.95, .17, .1, -1.2, -.2, .4]].forEach(([th, ph, l, r, u, b, c]) => pique(th, ph, l, r, u, b, -c, .45, true));
    if (st === 'kaiA') { // version ANIME : grosses pointes sauvages vers le haut et les côtés, frange pointue jusqu'aux sourcils, pattes devant les oreilles
      if (st === 'kaiA') { cap.scale.set(1.04, .9, 1.06); cap.userData.sansEncre = true; }
      [[.32, 0, .42, .15], [.36, .55, .4, .14], [.36, -.55, .4, .14], [.5, 1.15, .36, .13], [.5, -1.15, .36, .13]].forEach(([th, ph, l, r]) => pique(th, ph, l, r, 2.2, -.25, .5, .5, false, .3));
      [[.1, 0, .5, .17, 1.6, .5, .9], [.3, .9, .48, .16, 1.3, .3, .8], [.3, -.9, .48, .16, 1.3, .3, .8], [.35, 2.0, .5, .16, 1.2, .9, .8], [.35, -2.0, .5, .16, 1.2, .9, .8], [.3, Math.PI, .52, .17, 1.0, 1.2, .8],
       [.75, 1.4, .42, .15, .7, .2, .7], [.75, -1.4, .42, .15, .7, .2, .7], [.85, 2.3, .4, .15, .5, .9, .6], [.85, -2.3, .4, .15, .5, .9, .6], [.55, .45, .42, .15, 1.4, -.1, .8], [.55, -.45, .42, .15, 1.4, -.1, .8]].forEach(([th, ph, l, r, u, b, c]) => pique(th, ph, l, r, u, b, c, .55));
      [[.62, 0, .34, .12], [.64, .3, .33, .12], [.64, -.3, .33, .12], [.7, .58, .31, .115], [.7, -.58, .31, .115], [.8, .85, .28, .105], [.8, -.85, .28, .105]].forEach(([th, ph, l, r], i) => pique(th + .04, ph, l * (i < 3 ? .58 : .68), r * 1.1, -2.8 - (i % 2) * .4, .15, -.35, .38, true, .322));
      [[.42, .5, .4, .14], [.42, -.5, .4, .14], [.55, 1.05, .38, .13], [.55, -1.05, .38, .13]].forEach(([th, ph, l, r]) => pique(th, ph, l, r, 1.3, -.05, .7, .5, false, .31));
      [[1.25, 1.3, .26, .09], [1.25, -1.3, .26, .09]].forEach(([th, ph, l, r]) => pique(th, ph, l, r, -2.0, -.1, -.3, .4, true)); }
    return H; }
  if (st === 'carre') { calotte(); arriere(.335, .66, .27, 22); return H; }
  if (st === 'chignon') { calotte(); arriere(.325, .5, .26, 22); const b = sph(H, .12, Mp, 0, .56, -.2); fur(b, 25); return H; }
  if (st === 'queue') { calotte(); arriere(.325, .5, .26, 22); meche(H, M, 0, .38, -.3, -2.75, 0, 0, .1, .42, -.8, 1); return H; }
  if (st === 'court') { calotte(); arriere(.322, .52, .26, 22); [-.1, 0, .1].forEach((x) => meche(H, M, x, .52, .22, 2.1, 0, -x * 2, .06, .12, .4)); return H; }
  if (st === 'afro') { const a = sph(H, .36, Mp, 0, .42, -.1, 1.08, .86, 1.0); fourrure(a, { col: hc, base: new T.Color(hc).multiplyScalar(.5).getHex(), pointe: hc, long: .05, couches: 10, rep: [4, 3], seed: 23 }); return H; }
  if (st === 'chauve') { [-1, 1].forEach((s) => { const c = sph(H, .12, Mp, s * .27, .25, -.08, .5, 1, 1.2); fourrure(c, { col: hc, base: hc, pointe: 0xffffff, long: .02, couches: 6, rep: [1, 1], seed: 24 }); }); return H; }
  if (st === 'casquette') { calotte(); const cq = sm(o.casquette || 0xd9534f); dome(cq, .33, .42, -.25, .28, 1.04); const v = cyl(H, .2, .2, .025, cq, 0, .44, .3, 24); v.scale.set(1.15, 1, .85); v.rotation.x = .25; return H; }
  if (st === 'bonnet') { const bn = sm(o.bonnet || 0x4a7bd0); dome(bn, .335, .45, -.3, .27, 1.04); const r = new T.Mesh(new T.TorusGeometry(.31, .045, 12, 40), sm(0xf6efe0)); r.position.set(0, .4, -.03); r.rotation.x = Math.PI / 2 - .3; H.add(r); sph(H, .07, sm(0xf6efe0), 0, .66, -.1); return H; }
  return H; }

// ---------- bouche (décalque) ----------
const BOUCHES = {};
function texBouche(k) { return BOUCHES[k] || (BOUCHES[k] = canvasTex(256, 192, (x) => { x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#4a1a1e'; x.lineWidth = 10;
  const ouv = (w, h, dy = 0) => { x.fillStyle = '#5a1822'; x.beginPath(); x.ellipse(128, 86 + dy, w, h, 0, 0, 7); x.fill(); x.stroke(); x.save(); x.clip(); x.fillStyle = '#ff7f8f'; x.beginPath(); x.ellipse(128, 86 + dy + h * .75, w * .7, h * .5, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(128 - w, 86 + dy - h, w * 2, h * .35); x.restore(); };
  if (k === 'sourire') { x.beginPath(); x.moveTo(78, 70); x.quadraticCurveTo(128, 120, 178, 70); x.stroke(); }
  if (k === 'grand_sourire') { x.fillStyle = '#5a1822'; x.beginPath(); x.moveTo(70, 62); x.quadraticCurveTo(128, 160, 186, 62); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(76, 62, 104, 14); x.fillStyle = '#ff7f8f'; x.beginPath(); x.ellipse(128, 112, 30, 16, 0, 0, 7); x.fill(); }
  if (k === 'plat') { x.beginPath(); x.moveTo(98, 84); x.lineTo(158, 84); x.stroke(); }
  if (k === 'triste') { x.beginPath(); x.moveTo(90, 100); x.quadraticCurveTo(128, 66, 166, 100); x.stroke(); }
  if (k === 'petit') ouv(24, 18); if (k === 'grand') ouv(36, 32); if (k === 'baille') ouv(40, 56, 10); if (k === 'o') ouv(20, 24);
  if (k === 'malin') { x.beginPath(); x.moveTo(86, 84); x.quadraticCurveTo(140, 104, 176, 66); x.stroke(); } })); }

// emblème ORIGINAL du village caché : croissant de lune + petite étoile, gravé sur la plaque du bandeau
// emblème ORIGINAL des ninjas masqués : nuée rouge en croissant, liseré blanc
let NUE; export function texNuee() { return NUE || (NUE = canvasTex(256, 160, (x) => { x.clearRect(0, 0, 256, 160); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 84, 66, .2, Math.PI * 1.8); x.arc(150, 70, 48, Math.PI * 1.75, .3, true); x.fill();
  x.fillStyle = '#d0141e'; x.beginPath(); x.arc(128, 84, 58, .25, Math.PI * 1.75); x.arc(150, 70, 54, Math.PI * 1.7, .35, true); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(110, 96, 6, 0, 7); x.fill(); })); }
const MASQ = {}; export function texMasque(c) { return MASQ[c] || (MASQ[c] = canvasTex(512, 360, (x) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 512, 360); x.fillStyle = '#' + c.toString(16).padStart(6, '0');
  [-1, 1].forEach((s) => { for (let k = 0; k < 3; k++) { const cx = 256 + s * (95 + k * 22), cy = 205 + k * 16; x.save(); x.translate(cx, cy); x.rotate(s * -.5); x.beginPath(); x.ellipse(0, 0, 7, 34, 0, 0, 7); x.fill(); x.restore(); } }); // griffures rouges sur les joues
  x.beginPath(); x.arc(256, 95, 22, 0, 7); x.fill(); x.fillStyle = '#f4f1ea'; x.beginPath(); x.arc(266, 88, 18, 0, 7); x.fill(); x.fillStyle = '#' + c.toString(16).padStart(6, '0'); // croissant sur le front
  x.fillStyle = '#100808'; [-1, 1].forEach((s) => { x.beginPath(); x.ellipse(256 + s * 62, 168, 38, 12, s * .25, 0, 7); x.fill(); });
  x.strokeStyle = '#100808'; x.lineWidth = 4; x.beginPath(); x.moveTo(220, 290); x.lineTo(292, 290); x.stroke(); })); }
let EMB; export function texEmbleme() { return EMB || (EMB = canvasTex(256, 100, (x) => { x.clearRect(0, 0, 256, 100); x.strokeStyle = '#2a2f3a'; x.lineWidth = 7; x.lineCap = 'round';
  x.beginPath(); x.arc(118, 50, 32, Math.PI * .35, Math.PI * 1.65); x.arc(134, 44, 26, Math.PI * 1.5, Math.PI * .5, true); x.closePath(); x.stroke();
  x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 15; x.lineTo(160 + Math.cos(a) * r, 38 + Math.sin(a) * r); } x.closePath(); x.stroke(); })); }
// ---------- personnage ----------
let c_cape = null;
export function perso(par, o: any) { c_cape = null;
  const g = grp(par); const peau = sm(o.peauHex, { roughness: .55 }), haut = sm(o.haut, { roughness: .85 }), bas = sm(o.bas, { roughness: .85 }), ch = sm(o.chaussures ?? 0x2a2a2a, { roughness: .6 }), semelle = sm(0xf4f1ea, { roughness: .7 });
  // bassin + fessier (groupe à part pour le rebond du twerk)
  const bassin = grp(g, 0, .94, 0); sph(bassin, .26, bas, 0, .0, 0, 1.06, .7, .82);
  const fesses = grp(bassin, 0, -.04, -.08); [-1, 1].forEach((s) => sph(fesses, .15, bas, s * .1, 0, -.02, 1, 1.05, 1)); // le fessier ressort quand le bassin bascule
  cyl(bassin, .265, .265, .06, sm(0x3a2a20, { roughness: .5 }), 0, .1, 0, 32).scale.set(1, 1, .8); // ceinture
  // torse (sweat / haut)
  const torse = grp(bassin, 0, .1, 0); const corps = sph(torse, .3, haut, 0, .33, 0, 1.0, 1.2, .72);
  if (o.sweat) { const cap = sph(torse, .2, haut, 0, .6, -.16, 1.3, .7, .8); sph(torse, .12, sm(o.sweat), 0, .1, .19, 1.4, .8, .45); // poche kangourou
    [-1, 1].forEach((s) => { cyl(torse, .012, .012, .2, sm(0xf6efe0), s * .07, .52, .21); sph(torse, .02, sm(0xf6efe0), s * .07, .42, .21); }); }
  if (o.tablier) { const tb = rbox(torse, .46, .62, .04, .02, sm(o.tablier), 0, .2, .2); tb.rotation.x = -.08; cyl(torse, .008, .008, .5, sm(o.tablier), 0, .55, .17).rotation.z = Math.PI / 2; }
  if (o.blouse) { sph(torse, .31, sm(0xfbfbf8, { roughness: .8 }), 0, .26, 0, 1.03, 1.42, .74); rbox(torse, .14, .5, .02, .01, haut, 0, .45, .215); rbox(torse, .1, .06, .02, .01, sm(0x5a9fd0), .12, .44, .22); } // blouse + badge
  if (o.pyjama) for (let i = 0; i < 4; i++) { const r = new T.Mesh(new T.TorusGeometry(.29, .012, 8, 40), sm(o.pyjama)); r.position.set(0, .12 + i * .13, 0); r.rotation.x = Math.PI / 2; r.scale.set(1, .72, 1); torse.add(r); }
  cyl(torse, .07, .08, .12, peau, 0, .7, 0); // cou
  if (o.sac) { const cu = sm(o.sac, { roughness: .8 }), sg = sm(0x3a2a1e, { roughness: .6 }); const sb = rbox(torse, .44, .48, .22, .07, cu, 0, .36, -.3); rbox(torse, .34, .16, .08, .04, sm(new T.Color(o.sac).multiplyScalar(.8).getHex()), 0, .26, -.43); // sac à dos + poche
    rbox(torse, .46, .1, .24, .04, cu, 0, .63, -.3); [-1, 1].forEach((s) => { const br = rbox(torse, .06, .5, .03, .012, sg, s * .17, .4, .215); br.rotation.z = s * .08; cyl(torse, .018, .018, .03, sm(0xd8c070, { metalness: .6, roughness: .3 }), s * .17, .3, .235).rotation.x = Math.PI / 2; });
    const rl = cyl(torse, .07, .07, .4, sm(0xb85a3a), 0, .68, -.3); rl.rotation.z = Math.PI / 2; } // sac de couchage roulé
  if (o.ceinture) { const cb = sm(o.ceinture, { roughness: .6 }); [-1, 1].forEach((s) => rbox(bassin, .12, .14, .08, .03, cb, s * .2, .02, .2)); }
  // ---------- TENUES DE GENRE (créations originales) ----------
  if (o.echarpe) { const em = sm(o.echarpe, { roughness: .85 }); const r = new T.Mesh(new T.TorusGeometry(.268, .05, 10, 40), em); r.rotation.x = Math.PI / 2; r.scale.set(1, .82, 1); r.position.y = .09; r.castShadow = true; bassin.add(r);
    sph(bassin, .06, em, .17, .08, .17, 1, .8, .7); [0, 1].forEach((i) => { const q = caps(bassin, .035, .16, em, .17 + i * .04, -.07, .18); q.rotation.z = .15 + i * .25; }); } // écharpe nouée (pirate)
  if (o.col) { [-1, 1].forEach((s) => { const c = rbox(torse, .1, .2, .02, .01, haut, s * .1, .58, .2); c.rotation.z = s * -.5; }); } // chemise ouverte (col en V)
  if (o.costume) { const ch = sm(0xf8f8f4, { roughness: .6 }), cr = sm(o.costume, { roughness: .45 }); sph(torse, .09, ch, 0, .5, .19, 1.0, 1.9, .35); // plastron blanc
    rbox(torse, .06, .3, .02, .01, cr, 0, .4, .275).rotation.x = -.1; rbox(torse, .075, .055, .03, .012, cr, 0, .575, .262); // cravate + nœud
    [-1, 1].forEach((s) => { const rv = rbox(torse, .075, .32, .022, .01, sm(new T.Color(o.haut).multiplyScalar(.82).getHex(), { roughness: .5 }), s * .105, .48, .245); rv.rotation.set(-.12, 0, s * .32); });
    [.22, .32].forEach((y) => sph(torse, .016, sm(0x15151a, { roughness: .3 }), .03, y, .228)); const pc = rbox(torse, .08, .02, .02, .005, ch, -.16, .5, .22); pc.rotation.z = .05; } // boutons + pochette
  if (o.trench) { const tm = sm(o.trench, { roughness: .8 }); sph(torse, .315, tm, 0, .3, 0, 1.03, 1.25, .76); const jupe = new T.Mesh(new T.CylinderGeometry(.28, .37, .55, 28, 1, true), sm(o.trench, { roughness: .8, side: T.DoubleSide })); jupe.position.y = -.22; jupe.scale.z = .82; jupe.castShadow = true; bassin.add(jupe);
    const cb = sm(new T.Color(o.trench).multiplyScalar(.7).getHex(), { roughness: .6 }); const r = new T.Mesh(new T.TorusGeometry(.3, .025, 8, 36), cb); r.rotation.x = Math.PI / 2; r.scale.set(1, .78, 1); r.position.y = .08; bassin.add(r);
    [-1, 1].forEach((s) => { const c = rbox(torse, .14, .24, .025, .01, tm, s * .12, .58, .2); c.rotation.set(-.2, 0, s * -.4); }); } // imper de détective
  if (o.epaules) { const em_ = sm(o.epaules, { roughness: .7 }); const y_ = new T.Mesh(new T.SphereGeometry(.315, 40, 24, 0, Math.PI * 2, 0, .95), em_); y_.position.set(0, .3, 0); y_.scale.set(1.045, 1.265, .775); y_.castShadow = true; torse.add(y_);
    rbox(torse, .018, .42, .02, .006, sm(0xf4f4f0, { roughness: .4 }), 0, .32, .238); } // empiècement sombre des épaules + fermeture éclair (tenue de ninja orange)
  if (o.manteau) { const mm = sm(o.manteau, { roughness: .85 }), mm2 = sm(o.manteau, { roughness: .85, side: T.DoubleSide }); sph(torse, .315, mm, 0, .3, 0, 1.06, 1.27, .8);
    const lg = new T.Mesh(new T.CylinderGeometry(.3, .46, 1.0, 32, 1, true), mm2); lg.position.y = -.5; lg.scale.z = .85; lg.castShadow = true; bassin.add(lg);
    const colH = new T.Mesh(new T.CylinderGeometry(.2, .24, .26, 28, 1, true), mm2); colH.position.set(0, .66, -.01); torse.add(colH); // col montant
    const dec = new T.MeshStandardMaterial({ map: texNuee(), transparent: true, roughness: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    [[.12, .3, .25, 0], [-.14, .12, .25, 0], [0, .35, -.25, Math.PI], [.18, -.55, .4, 0], [-.2, -.75, .38, 0], [0, -.6, -.4, Math.PI]].forEach(([x, y, z, ry], i) => { const d = new T.Mesh(new T.PlaneGeometry(.17, .11), dec); d.position.set(x, y, z); d.rotation.y = ry + x * 1.2; (y < 0 ? bassin : torse).add(d); }); }
  if (o.harnais) { const hm = sm(o.harnais, { roughness: .55 }), mt = sm(0xaab2bc, { metalness: .75, roughness: .28 }), mf = sm(0x4a4f58, { metalness: .6, roughness: .4 });
    [-1, 1].forEach((s) => { const b = rbox(torse, .045, .62, .02, .008, hm, s * .1, .36, .222); b.rotation.z = s * .3; const d = rbox(torse, .045, .5, .02, .008, hm, s * .14, .4, -.21); d.rotation.z = s * -.15; });
    rbox(torse, .52, .045, .02, .008, hm, 0, .2, .2); cyl(torse, .03, .03, .02, mt, 0, .36, .232).rotation.x = Math.PI / 2; // boucle centrale
    [-1, 1].forEach((s) => { const bx = rbox(bassin, .11, .17, .56, .03, mt, s * .34, -.1, -.04); bx.rotation.x = .25; for (let i = 0; i < 4; i++) rbox(bassin, .118, .02, .02, .005, mf, s * .34, -.1 + .05 - i * .03 + (i - 1.5) * .02, .14 - i * .12).rotation.x = .25; // fourreaux de lames
      const cn = cyl(bassin, .05, .05, .26, mt, s * .16, .05, -.27, 16); cn.rotation.z = Math.PI / 2; cn.position.x = s * .14; }); // bouteilles de gaz
    const mg = grp(bassin, 0, -.05, -.24); rbox(mg, .22, .1, .1, .03, mf, 0, 0, 0); [-1, 1].forEach((s) => cyl(mg, .035, .035, .06, mt, s * .14, 0, 0, 12).rotation.z = Math.PI / 2); } // dévidoir des grappins
  if (o.cape) { const cm = sm(o.cape, { roughness: .85, side: T.DoubleSide }); const cg = new T.PlaneGeometry(.66, .78, 8, 8), P = cg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, -Math.cos(x * 4) * .06 - (.39 - y) * .12); } cg.computeVertexNormals();
    const cp = new T.Mesh(cg, cm); cp.position.set(0, .3, -.25); cp.castShadow = true; torse.add(cp); const cc = new T.Mesh(new T.TorusGeometry(.2, .03, 8, 30, Math.PI), cm); cc.position.set(0, .66, -.02); cc.rotation.x = -Math.PI / 2 + .2; torse.add(cc); c_cape = cp; } // cape courte
  // tête
  const tete = grp(torse, 0, .74, 0); sph(tete, .3, peau, 0, .25, 0, 1.0, 1.04, .94, 44);
  [-1, 1].forEach((s) => sph(tete, .06, peau, s * .29, .24, -.01, .55, 1, .8)); // oreilles
  sph(tete, .035, sm(new T.Color(o.peauHex).multiplyScalar(.9).getHex(), { roughness: .5 }), 0, .2, .28, 1.1, .9, 1); // nez
  // yeux 3D (blanc, iris, pupille, reflets) + paupières (haut/bas) pilotées par l'expression
  const yeux = [-1, 1].map((s) => { const e = grp(tete, s * .11, .3, .22); sph(e, .07, sm(0xffffff, { roughness: .12 }), 0, 0, 0, 1, 1.12, .72, 28);
    sph(e, .046, sm(o.irisHex ?? 0x5a3a1a, { roughness: .2 }), 0, -.004, .036, 1, 1.12, .5, 22); sph(e, .026, sm(0x120808, { roughness: .1 }), 0, -.004, .054, 1, 1.15, .4, 16);
    sph(e, .013, sm(0xffffff, { emissive: 0xffffff, emissiveIntensity: .7 }), s * -.015, .02, .066, 1, 1, .5, 10); sph(e, .007, sm(0xffffff, { emissive: 0xffffff, emissiveIntensity: .7 }), s * .016, -.02, .066, 1, 1, .5, 8);
    const ph = grp(e), pb = grp(e); const lh = sph(ph, .075, peau, 0, 0, .004, 1.02, 1.12, .78, 28); lh.geometry = new T.SphereGeometry(.075, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const lb = sph(pb, .075, peau, 0, 0, .004, 1.02, 1.12, .78, 28); lb.geometry = new T.SphereGeometry(.075, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const cerne = sph(e, .06, sm(0x8a5a7a, { roughness: .9, transparent: true, opacity: .45 }), 0, -.07, .01, 1.1, .35, .6, 16); cerne.visible = false;
    const sour = caps(tete, .018, .09, sm(o.sourcilsHex ?? o.cheveuxHex ?? 0x3a2414, { roughness: .6 }), s * .11, .41, .26); sour.rotation.z = Math.PI / 2;
    return { e, ph, pb, sour, cerne, s }; });
  // bouche
  const bm = new T.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }); const bouche = new T.Mesh(new T.PlaneGeometry(.22, .165), bm); bouche.position.set(0, .1, .287); bouche.rotation.x = -.25; tete.add(bouche);
  if (o.joues) [-1, 1].forEach((s) => { const j = sph(tete, .045, sm(0xff8a8a, { transparent: true, opacity: .35, roughness: .9 }), s * .17, .17, .24, 1.2, .7, .3); });
  if (o.lunettes) { const lm = sm(0x3a2a1a, { roughness: .4 }); [-1, 1].forEach((s) => { const r = new T.Mesh(new T.TorusGeometry(.07, .009, 8, 28), lm); r.position.set(s * .11, .3, .29); tete.add(r); }); cyl(tete, .008, .008, .07, lm, 0, .31, .29).rotation.z = Math.PI / 2; }
  if (o.moustache) [-1, 1].forEach((s) => { const m = sph(tete, .05, sm(o.moustache, { roughness: .8 }), s * .045, .145, .28, 1.4, .5, .6); m.rotation.z = s * -.35; });
  if (o.cheveux) { if (o.chapeau) { const hc = grp(tete, 0, .3, 0), hh = grp(hc, 0, -.3, 0); cheveux(hh, o); hc.scale.set(1.04, .62, 1.04); } else cheveux(tete, o); }
  if (o.chapeau === 'paille') { const pm = sm(0xf2d07a, { roughness: .9 }), pd = sm(0xd8ae52, { roughness: .9 }); const hg = grp(tete, 0, .5, -.03); hg.rotation.x = -.16; hg.rotation.z = .06;
    const brim = new T.Mesh(new T.CylinderGeometry(.6, .62, .022, 48), pm); brim.castShadow = true; hg.add(brim); [.38, .46, .54].forEach((r) => { const ri = new T.Mesh(new T.TorusGeometry(r, .006, 6, 48), pd); ri.rotation.x = Math.PI / 2; ri.position.y = .013; hg.add(ri); }); // bord tressé
    cyl(hg, .3, .34, .2, pm, 0, .1, 0, 36); sph(hg, .3, pm, 0, .2, 0, 1, .28, 1); cyl(hg, .345, .345, .075, sm(0xd8282a, { roughness: .7 }), 0, .045, 0, 36); hg.userData.chapeau = true; } // chapeau de paille + ruban rouge
  if (o.chapeau === 'feutre') { const fm = sm(o.feutre ?? 0x4a3a2a, { roughness: .8 }); const hg = grp(tete, 0, .6, -.02); hg.rotation.x = -.1; cyl(hg, .45, .46, .02, fm, 0, 0, 0, 40); cyl(hg, .27, .31, .24, fm, 0, .12, 0, 32); cyl(hg, .315, .315, .06, sm(0x1a1a1a), 0, .04, 0, 32); }
  if (o.masque) { const mq = new T.Mesh(new T.SphereGeometry(.318, 48, 32, Math.PI / 2 - 1.05, 2.1, .55, 1.45), new T.MeshStandardMaterial({ map: texMasque(o.masque), roughness: .35 })); mq.position.set(0, .25, 0); mq.scale.set(1, 1.05, .97); mq.renderOrder = 3; tete.add(mq); }
  if (o.bandeau) { const BR = o.bandeauR ?? 0, bd = grp(tete, 0, .365 + BR * .4, -.03 + BR); bd.rotation.x = -.21; const tissu = sm(o.bandeau, { roughness: .8, side: T.DoubleSide });
    const anneau = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 56, 1, true), tissu); anneau.scale.set(.315 + BR, .085, .3 + BR); anneau.castShadow = true; bd.add(anneau);
    const plaque = rbox(bd, .2, .082, .022, .01, sm(0xc9ced6, { roughness: .25, metalness: .85 }), 0, 0, .3 + BR); // plaque de métal
    const em = new T.Mesh(new T.PlaneGeometry(.19, .075), new T.MeshStandardMaterial({ map: texEmbleme(), transparent: true, roughness: .4, metalness: .6 })); em.position.set(0, 0, .3115 + BR); bd.add(em);
    [-1, 1].forEach((s) => { const q = caps(bd, .022, .16, tissu, s * .05, -.1, -.31 - BR); q.rotation.set(-.35, 0, s * .35); }); } // nœud + pans à l'arrière
  // bras
  const bras = [1, -1].map((s) => { const e = grp(torse, s * .36, .58, 0); sph(e, .11, haut, 0, 0, 0); caps(e, .085, .2, haut, 0, -.17, 0);
    const c = grp(e, 0, -.34, 0); caps(c, .075, .18, o.manches === 'courtes' ? peau : haut, 0, -.13, 0); if (o.manches !== 'courtes') cyl(c, .08, .08, .04, haut, 0, -.25, 0);
    const main = sph(c, .075, peau, 0, -.32, .005, .9, 1.05, .75);
    if (o.lames) { const lm = sm(0xe6edf4, { metalness: .9, roughness: .12 }), pg = sm(0x3a3d44, { metalness: .5, roughness: .4 }); const L = grp(c, 0, -.33, .02); L.rotation.x = Math.PI / 2 - .25; rbox(L, .07, .2, .08, .02, pg, 0, -.02, 0); const bl = rbox(L, .022, 1.0, .085, .004, lm, 0, .58, 0); rbox(L, .024, .02, .09, .002, pg, 0, .3, 0); }
    if (o.gants) { cyl(c, .082, .078, .09, sm(o.gants, { roughness: .8 }), 0, -.24, 0, 20); } sph(c, .03, peau, s * -.06, -.3, .03, 1, 1.4, 1); return { e, c, main }; });
  // jambes + baskets
  const jambes = [1, -1].map((s) => { const h = grp(bassin, s * .14, -.04, 0); caps(h, .105, .24, bas, 0, -.2, 0);
    const gn = grp(h, 0, -.44, 0); caps(gn, .09, .22, o.short ? peau : bas, 0, -.17, 0); if (o.short) { const ou = new T.Mesh(new T.TorusGeometry(.1, .025, 8, 24), bas); ou.rotation.x = Math.PI / 2; ou.position.y = .02; gn.add(ou); }
    if (o.bottes) { caps(gn, .1, .2, sm(o.bottes, { roughness: .5 }), 0, -.22, 0); }
    if (o.harnais) [0, 1].forEach((i) => { const r = new T.Mesh(new T.TorusGeometry(.11, .012, 6, 24), sm(o.harnais, { roughness: .55 })); r.rotation.x = Math.PI / 2; r.position.y = -.1 - i * .12; r.scale.setScalar(1.02); h.add(r); }); rbox(gn, .17, .12, .3, .05, ch, 0, -.39, .05); if (o.jambieres) for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(.088, .016, 8, 28), sm(o.jambieres, { roughness: .9 })); r.position.set(0, -.12 - i * .07, 0); r.rotation.x = Math.PI / 2 + (i % 2 ? .12 : -.12); gn.add(r); } rbox(gn, .18, .04, .31, .02, semelle, 0, -.45, .05); return { h, g: gn }; });
  g.scale.setScalar(o.taille || 1);
  const c: any = { g, bassin, torse, tete, bras, jambes, fesses, yeux, bm, o, cape: c_cape, S: o.taille || 1, piedY: -.47, ex: 'neutre', bo: 'ferme' };
  c.setExpr = (ex, bo) => exprPerso(c, ex, bo); exprPerso(c, 'neutre'); return c;
}
// expressions : neutre, joie, fatigue, zombie, dort, baille, choc, colere, malin ; bouche : ferme / petit / grand (synchro labiale)
const PAUP = { neutre: [.0, 0], joie: [.15, .45], fatigue: [.55, .12], zombie: [.68, .15], dort: [1, 0], baille: [.85, .2], choc: [-.1, 0], colere: [.35, .1], malin: [.3, .15] };
const SOUR = { neutre: [0, 0], joie: [.02, .1], fatigue: [-.015, -.25], zombie: [-.02, -.3], dort: [-.01, 0], baille: [.015, -.2], choc: [.05, .15], colere: [-.02, .45], malin: [.025, -.2] };
export function exprPerso(c, ex, bo = 'ferme') { c.ex = ex; c.bo = bo; const [h, b] = PAUP[ex] || PAUP.neutre, [dy, rot] = SOUR[ex] || SOUR.neutre;
  c.yeux.forEach(({ ph, pb, sour, cerne, s }, i) => { ph.rotation.x = -Math.PI / 2 + cl(h, -.15, 1) * 2.95; pb.rotation.x = Math.PI / 2 - cl(b, 0, 1) * 1.6;
    sour.position.y = .395 + dy + (ex === 'malin' && i === 0 ? .03 : 0); sour.rotation.z = Math.PI / 2 + s * rot * (ex === 'malin' && i === 1 ? -1 : 1); cerne.visible = ex === 'fatigue' || ex === 'zombie' || ex === 'baille'; });
  const k = ex === 'baille' ? 'baille' : bo === 'petit' ? 'petit' : bo === 'grand' ? (ex === 'joie' ? 'grand_sourire' : 'grand') : ex === 'joie' ? 'grand_sourire' : ex === 'malin' ? 'malin' : ex === 'choc' ? 'o' : ex === 'fatigue' || ex === 'zombie' || ex === 'triste' ? 'triste' : ex === 'determine' ? 'plat' : ex === 'colere' ? 'plat' : ex === 'dort' ? 'petit' : 'sourire';
  c.bm.map = texBouche(k); c.bm.needsUpdate = true; }
// clignement (à appeler à chaque image, après l'expression)
export function cligne(c, t, ph = 0) { const u = (t + ph * 1.7) % 3.3; if (u < .14 && c.ex !== 'dort') { const k = Math.sin(u / .14 * Math.PI); if (c.cligneA) return c.cligneA(k); c.yeux.forEach(({ ph: P }) => { P.rotation.x = P.rotation.x + (1.45 - P.rotation.x) * k; }); } }

// ---------- danse exagérée + twerk ----------
const qa = new T.Quaternion(), qb = new T.Quaternion(), qI = new T.Quaternion();
function exag(o, k) { qa.copy(o.quaternion); if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w); const a = 2 * Math.acos(Math.min(1, qa.w)); if (a < 1e-4) return; const s = Math.sin(a / 2); qb.setFromAxisAngle(new T.Vector3(qa.x / s, qa.y / s, qa.z / s), a * k); o.quaternion.copy(qb); }
// i = image de la capture (30 i/s). opts : ex (exagération), twerk = [début, fin] en images, bpm
export function danseShow(c, D, i, opts: any = {}) { const k = opts.ex ?? 1.35, f = D.images[Math.max(0, Math.min(D.images.length - 1, Math.floor(i)))]; const q = (o, v) => o.quaternion.set(v[0], v[1], v[2], v[3]);
  q(c.bassin, f.bassin); q(c.torse, f.torse); q(c.tete, f.tete); q(c.bras[0].e, f.brasG1); q(c.bras[0].c, f.brasG2); q(c.bras[1].e, f.brasD1); q(c.bras[1].c, f.brasD2);
  q(c.jambes[0].h, f.jambeG1); q(c.jambes[0].g, f.jambeG2); q(c.jambes[1].h, f.jambeD1); q(c.jambes[1].g, f.jambeD2);
  // exagération : le torse, la tête et les bras vont plus loin (le bassin garde son orientation pour ne pas fausser les demi-tours)
  exag(c.torse, k); exag(c.tete, 1.1); c.bras.forEach((b) => { exag(b.e, 1 + (k - 1) * .6); exag(b.c, 1 + (k - 1) * .4); });
  c.bassin.position.set(f.pos[0] * k * 1.25, .94 + f.pos[1] * k, 0);
  // groove : petit rebond sur chaque temps (99 BPM)
  const tb = i / 30 * (opts.bpm ?? 99) / 60, rebond = Math.pow(Math.abs(Math.sin(Math.PI * tb)), 2);
  c.bassin.position.y -= rebond * .05 * k;
  // twerk : bascule du bassin vers l'avant (fesses qui ressortent), genoux pliés, rebond rapide en double temps + fessier qui rebondit avec retard
  const [t0, t1] = opts.twerk || [-1, -1]; const w = cl(Math.min((i - t0) / 6, (t1 - i) / 6), 0, 1);
  if (w > 0) { const b2 = Math.abs(Math.sin(Math.PI * tb * 2)), ang = (.55 + .45 * b2) * w * (opts.twerkAmp ?? 1);
    c.bassin.rotateX(ang); c.torse.rotateX(-ang * .75); // le haut du corps reste penché vers l'avant mais compense
    c.jambes.forEach((j) => { j.h.rotateX(-ang * .9 - .35 * w); j.g.rotateX(ang * .6 + .7 * w); });
    c.bassin.position.y -= .14 * w; c.bassin.position.z -= .06 * w * b2;
    const lag = Math.abs(Math.sin(Math.PI * tb * 2 - .9)); c.fesses.scale.set(1 + .08 * lag * w, 1 - .1 * lag * w + .08 * w, 1 + .2 * w); c.fesses.position.y = -.04 + .035 * lag * w; }
  else { c.fesses.scale.set(1, 1, 1); c.fesses.position.y = -.04; }
  // pieds au sol
  c.g.updateMatrixWorld(true); const v = new T.Vector3(); let basY = Infinity;
  c.jambes.forEach((j) => { v.set(0, c.piedY, .05); j.g.localToWorld(v); basY = Math.min(basY, v.y); });
  c.bassin.position.y -= (basY - c.g.position.y) / (c.g.scale.y || 1); c.g.updateMatrixWorld(true); }

// ---------- chats en fourrure ----------
export function chat3d(par, o: any) { const g = grp(par); const pel = sm(o.couleur, { roughness: .9 }), ventre = sm(o.ventre ?? o.couleur, { roughness: .9 });
  const fur = (m, col, rep = [3, 3], long = .03) => fourrure(m, { col, base: new T.Color(col).multiplyScalar(.6).getHex(), pointe: new T.Color(col).lerp(new T.Color(0xffffff), .25).getHex(), long, couches: 12, rep, seed: 30 + (o.seed || 0), grav: .5 });
  const corps = grp(g, 0, .26, 0); fur(sph(corps, .16, pel, 0, 0, 0, 1, .95, 1.7), o.couleur, [4, 3]); fur(sph(corps, .11, ventre, 0, -.05, .06, 1, .8, 1.5), o.ventre ?? o.couleur, [2, 2], .025);
  const tete = grp(g, 0, .44, .26); fur(sph(tete, .14, pel, 0, 0, 0, 1.1, .95, .95), o.couleur, [3, 2.5], .025); fur(sph(tete, .065, ventre, 0, -.04, .1, 1.3, .8, .8), o.ventre ?? o.couleur, [1.5, 1.5], .015);
  sph(tete, .018, sm(0xff8fa3, { roughness: .4 }), 0, -.01, .155, 1.2, .8, .8);
  [-1, 1].forEach((s) => { const e = new T.Mesh(new T.ConeGeometry(.06, .11, 12), pel); e.position.set(s * .085, .12, -.01); e.rotation.z = s * -.3; e.castShadow = true; tete.add(e); const ei = new T.Mesh(new T.ConeGeometry(.035, .07, 10), sm(0xf0a0a8)); ei.position.set(s * .085, .115, .012); ei.rotation.z = s * -.3; tete.add(ei); });
  const yeux = [-1, 1].map((s) => { const e = grp(tete, s * .058, .025, .115); sph(e, .036, sm(o.yeux ?? 0xc8d84a, { roughness: .15 }), 0, 0, 0, 1, 1.05, .6, 20); sph(e, .012, sm(0x0a0a0a), 0, 0, .02, .7, 2.2, .5, 12);
    sph(e, .008, sm(0xffffff, { emissive: 0xffffff, emissiveIntensity: .7 }), -.01, .013, .024, 1, 1, .5, 8);
    const ph = grp(e); const lh = new T.Mesh(new T.SphereGeometry(.039, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), pel); lh.scale.set(1, 1.05, .65); ph.add(lh);
    const pb = grp(e); const lb = new T.Mesh(new T.SphereGeometry(.039, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pel); lb.scale.set(1, 1.05, .65); pb.add(lb); return { ph, pb }; });
  const gueule = sph(tete, .04, sm(0x5a1822), 0, -.065, .1, 1, .2, .5); // bouche (s'ouvre pour bâiller)
  const pattes = [[-.08, .2], [.08, .2], [-.08, -.18], [.08, -.18]].map(([x, z]) => { const p = grp(g, x, .2, z); fur(caps(p, .045, .1, pel, 0, -.08, 0), o.couleur, [1.5, 2], .02); sph(p, .05, ventre, 0, -.17, .015, 1, .6, 1.2); return p; });
  const queue = []; let pq = grp(g, 0, .3, -.26); for (let i = 0; i < 6; i++) { const s = grp(pq, 0, 0, i ? -.07 : 0); const m = caps(s, .03, .04, pel, 0, 0, -.04); m.rotation.x = Math.PI / 2; fur(m, o.couleur, [1, 1], .02); queue.push(s); pq = s; }
  const C: any = { g, corps, tete, yeux, gueule, pattes, queue, o, etat: 'ouvert' };
  C.paup = (h, b = 0) => yeux.forEach(({ ph, pb }) => { ph.rotation.x = -Math.PI / 2 + cl(h) * 2.95; pb.rotation.x = Math.PI / 2 - cl(b) * 1.6; });
  return C; }
// poses : assis, couche, dort, baille, debout, glisse(k) ; yeux : 'fatigue' (mi-clos), 'ouvert', 'dort'
export function poseChat3d(C, k, t = 0, ph = 0, yeux = 'fatigue') { const { g, corps, tete, pattes, queue, gueule } = C; corps.rotation.set(0, 0, 0); corps.position.set(0, .26, 0); tete.rotation.set(0, 0, 0); tete.position.set(0, .44, .26); gueule.scale.set(1, .2, .5);
  pattes.forEach((p, i) => { p.visible = true; p.rotation.set(0, 0, 0); p.position.y = .2; });
  queue.forEach((q, i) => { q.rotation.set(-.25 + Math.sin(t * 2 + ph - i * .5) * .08, Math.sin(t * 1.6 + ph - i * .6) * .3, 0); });
  if (k === 'assis') { corps.rotation.x = -.6; corps.position.set(0, .3, -.03); tete.position.set(0, .56, .14); pattes[2].position.y = .14; pattes[3].position.y = .14; pattes[2].rotation.x = 1.2; pattes[3].rotation.x = 1.2; }
  if (k === 'couche' || k === 'dort' || k === 'baille') { pattes.forEach((p) => (p.visible = false)); corps.position.y = .14; tete.position.set(0, .24 + Math.sin(t * 1.8 + ph) * .006, .26);
    queue.forEach((q, i) => { q.rotation.y = .55; }); if (k === 'dort') { tete.rotation.set(.35, .2, .5); tete.position.set(.04, .17, .24); } }
  if (k === 'baille') { const b = Math.max(0, Math.sin(t * 1.7 + ph)); tete.rotation.x = -.5 * b; gueule.scale.set(1, .2 + 1.3 * b, .6); }
  corps.scale.y = 1 + Math.sin(t * 2.2 + ph) * .02; // respiration
  if (k === 'dort' || yeux === 'dort') C.paup(1, 0); else if (k === 'baille') C.paup(.9, .2); else if (yeux === 'fatigue') C.paup(.6 + Math.sin(t * 1.3 + ph) * .1, .15); else C.paup(0, 0);
  const u = (t + ph) % 3.7; if (u < .14 && k !== 'dort') { const b = Math.sin(u / .14 * Math.PI); C.paup(Math.max(b, k === 'baille' ? .9 : 0), 0); } }

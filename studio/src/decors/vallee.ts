// @ts-nocheck
// DÉCOR « VALLÉE DES DEUX STATUES » (style anime cel-shading, contours encrés, univers ORIGINAL) :
//  gorge de roche en strates, rivière qui coule vers la caméra, GRANDE CASCADE au fond (rideau d'eau animé, écume, brume, arc-en-ciel),
//  deux statues géantes de deux anciens rivaux qui se font face de chaque côté de la rivière (designs ORIGINAUX :
//  le guerrier au casque à cimier et à l'épée plantée / le moine guerrier au bâton et aux cheveux noués), usées, couvertes de mousse,
//  rochers dans l'eau, sapins sur les crêtes, rive herbeuse en aval (là où on atterrit), montagnes au loin, ciel de fin de journée.
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0, o = {}) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .05) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 16, ew = .05) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .05, seg = 18) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const cone = (par, r, h, c, x, y, z, seg = 10, ew = .04) => M(new T.ConeGeometry(r, h, seg), c, x, y, z, par, ew);
const UP = new T.Vector3(0, 1, 0);
// membre (cylindre) entre deux points
const membre = (par, a, b, r1, r2, c, ew = .07) => { const A = new T.Vector3(...a), B = new T.Vector3(...b); const m = M(new T.CylinderGeometry(r2, r1, A.distanceTo(B), 16), c, 0, 0, 0, par, ew);
  m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize()); sph(par, r1 * 1.02, c, ...a, 1, 1, 1, 0, 14); sph(par, r2 * 1.02, c, ...b, 1, 1, 1, 0, 14); return m; };

let TX: any; const tx = () => TX || (TX = {
  pierre: canvasTex(512, 512, (g) => { g.fillStyle = '#9a968c'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = ['rgba(70,66,60,.25)', 'rgba(190,186,176,.3)', 'rgba(110,104,96,.3)'][i % 3]; g.beginPath(); g.arc(rnd(i * 3) * 512, rnd(i * 7) * 512, 1 + rnd(i) * 5, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(50,46,42,.6)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { let x = rnd(i * 11) * 512, y = rnd(i * 13) * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd(i * 5 + k) - .5) * 60; y += 10 + rnd(i + k * 3) * 30; g.lineTo(x, y); } g.stroke(); } // fissures
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(80,130,60,.45)'; g.beginPath(); g.ellipse(rnd(i * 17) * 512, rnd(i * 19) * 512, 10 + rnd(i) * 30, 5 + rnd(i * 2) * 12, rnd(i * 4) * 3, 0, 7); g.fill(); } }, [2, 2]), // mousse
  strates: canvasTex(256, 512, (g) => { const C = ['#a8784e', '#c08a58', '#8e6442', '#b88a5e', '#9a6a46', '#c89a6a']; let y = 0, i = 0; while (y < 512) { const h = 14 + rnd(i) * 40; g.fillStyle = C[i % 6]; g.fillRect(0, y, 256, h); g.fillStyle = 'rgba(60,40,25,.35)'; g.fillRect(0, y + h - 3, 256, 3); y += h; i++; }
    for (let k = 0; k < 400; k++) { g.fillStyle = 'rgba(60,40,25,.25)'; g.fillRect(rnd(k * 3) * 256, rnd(k * 7) * 512, 2 + rnd(k) * 6, 1 + rnd(k * 2) * 2); } }, [3, 1]),
  eau: canvasTex(256, 256, (g) => { g.fillStyle = '#2f9fd0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.strokeStyle = rnd(i) > .5 ? 'rgba(255,255,255,.6)' : 'rgba(150,225,255,.6)'; g.lineWidth = 2 + rnd(i * 2) * 3; const y = rnd(i * 3) * 256, x = rnd(i * 5) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 5, x + 30 + rnd(i) * 20, y); g.stroke(); } }, [4, 14]),
  chute: canvasTex(256, 512, (g) => { g.fillStyle = '#bfefff'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 90; i++) { g.fillStyle = ['rgba(255,255,255,.9)', 'rgba(110,200,240,.6)', 'rgba(60,170,225,.5)'][i % 3]; const x = rnd(i * 3) * 256; g.fillRect(x, rnd(i * 7) * 512, 2 + rnd(i) * 7, 40 + rnd(i * 5) * 140); } }, [3, 2]),
  herbe: canvasTex(256, 256, (g) => { g.fillStyle = '#5aa83e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.fillStyle = ['rgba(40,110,40,.5)', 'rgba(140,200,80,.45)', 'rgba(90,150,50,.5)'][i % 3]; g.fillRect(rnd(i * 3) * 256, rnd(i * 7) * 256, 2, 4 + rnd(i) * 6); } }, [10, 10]),
});

// pan de falaise en strates (boîte déformée) — x0..x1 en largeur, de z0 à z1, hauteur h
function falaise(par, x, z, w, d, h, seed) { const geo = new T.BoxGeometry(w, h, d, 8, 10, 8); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 + Math.sin(y * .7 + seed) * .03 + Math.sin(P.getZ(i) * .4 + seed * 2) * .04; P.setX(i, P.getX(i) * k); if (y > h / 2 - .1) P.setY(i, y + (rnd(seed + i) - .5) * .8); } geo.computeVertexNormals();
  const m = M(geo, new T.MeshToonMaterial({ map: tx().strates }), x, h / 2, z, par, .1); const top = M(new T.BoxGeometry(w * 1.01, .7, d * 1.01), 0x4f9a3a, x, h + .1, z, par, .06); return m; }
function sapin(par, x, y, z, s = 1, seed = 0) { const g = grp(par, x, y, z); g.scale.setScalar(s); cyl(g, .25, .35, 2, 0x6a4a2a, 0, 1, 0, 8, .03); const V = [0x1f6a3a, 0x2a7a42, 0x2f8a46];
  for (let i = 0; i < 4; i++) cone(g, 2.2 - i * .45, 2.6, V[(i + seed) % 3], 0, 2.4 + i * 1.5, 0, 9, .05); return g; }
function rocher(par, x, y, z, r, seed, mousse = true) { const geo = new T.IcosahedronGeometry(r, 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const k = .8 + rnd(seed + i * .37) * .35; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k * .7, P.getZ(i) * k); } geo.computeVertexNormals();
  const m = M(geo, new T.MeshToonMaterial({ map: tx().pierre, color: 0xd8d4cc }), x, y, z, par, .05); if (mousse) sph(par, r * .7, 0x4f9a3a, x, y + r * .55, z, 1, .3, 1, 0, 10); return m; }

// STATUE A — l'ancien guerrier en armure : casque à cimier en croissant, plastron, épaulières, jupe d'armure, mains posées sur le pommeau d'une épée plantée
function statueA(par, x, y, z, ry, s) { const g = grp(par, x, y, z); g.rotation.y = ry; g.scale.setScalar(s); const P = new T.MeshToonMaterial({ map: tx().pierre, color: 0xe2ddd2 }), PF = new T.MeshToonMaterial({ map: tx().pierre, color: 0xb8b2a6 });
  box(g, 9, 1.6, 7, PF, 0, -.8, 0, .1); // socle
  [-1.4, 1.4].forEach((sx) => { box(g, 2.2, 1.3, 3.2, P, sx, .65, .4, .08); membre(g, [sx, 1.3, 0], [sx * 1.05, 6.5, 0], 1.1, 1.2, P); }); // pieds, jambes
  M(new T.CylinderGeometry(3.0, 4.2, 4.6, 12, 1, true), PF, 0, 8.2, 0, g, .1).material.side = T.DoubleSide; // jupe d'armure à lames
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; box(g, 1.9, 4.4, .25, PF, Math.sin(a) * 3.7, 8.1, Math.cos(a) * 3.7, .06).rotation.set(-.2 * Math.cos(a), a, .2 * Math.sin(a)); }
  box(g, 5.6, 1, 4, 0x8a8478, 0, 10.6, 0, .08); // ceinture
  const tor = M(new T.CylinderGeometry(3.4, 2.7, 6, 14), P, 0, 13.9, 0, g, .1); tor.scale.z = .72; // torse
  box(g, 4.6, 4.2, .6, PF, 0, 14.2, 2.0, .08); for (let k = 0; k < 3; k++) box(g, 4.4, .25, .4, 0x8a8478, 0, 12.8 + k * 1.2, 2.35, 0); // plastron
  [-1, 1].forEach((sx) => { sph(g, 2.1, PF, sx * 3.6, 16.6, 0, 1.1, .8, 1, .08); for (let k = 0; k < 3; k++) sph(g, 2.0 - k * .3, P, sx * (3.9 + k * .25), 15.9 - k * .9, 0, 1.05, .35, 1, .06); // épaulières en lamelles
    membre(g, [sx * 3.7, 15.6, .2], [sx * 2.6, 12.0, 2.0], .95, .85, P); membre(g, [sx * 2.6, 12.0, 2.0], [sx * .55, 10.9, 3.3], .85, .7, P); sph(g, .9, P, sx * .5, 10.9, 3.4, 1, .9, 1.1, .06); }); // bras → mains sur le pommeau
  // l'épée plantée devant lui
  box(g, .7, 10, .3, 0xc8c4bc, 0, 5.2, 3.6, .07); box(g, 3.6, .55, .8, PF, 0, 10.1, 3.6, .07); cyl(g, .35, .35, 1.4, PF, 0, 11, 3.6, 10, .05); sph(g, .55, PF, 0, 11.9, 3.6, 1, 1, 1, .05);
  cyl(g, 1.2, 1.4, 1.4, P, 0, 17.6, 0, 14, .06); // cou
  sph(g, 2.3, P, 0, 19.6, .1, 1, 1.08, 1, .1); // tête
  // visage : arcades, nez, bouche sévère, yeux creusés
  box(g, 2.6, .35, .6, PF, 0, 20.2, 2.0, .04); box(g, .45, 1.2, .6, P, 0, 19.5, 2.2, .04); box(g, 1.3, .18, .3, 0x6a665e, 0, 18.5, 2.15, 0); [-.7, .7].forEach((ex) => box(g, .7, .3, .3, 0x5a564e, ex, 19.85, 2.12, 0));
  // casque : calotte, garde-joues, cimier en croissant, visière
  const ca = M(new T.SphereGeometry(2.5, 24, 14, 0, 6.29, 0, 1.55), PF, 0, 19.9, -.05, g, .09); ca.rotation.x = -.15;
  [-1, 1].forEach((sx) => { box(g, .45, 2.6, 2.4, PF, sx * 2.25, 19.0, .2, .06); }); box(g, 4.8, .5, 1.4, PF, 0, 21.0, 1.8, .07);
    sph(g, .55, 0xc8c4bc, 0, 21.2, 2.3, 1, 1, 1, .05); box(g, 3.0, .5, .5, 0xc8c4bc, 0, 21.2, 2.2, .05); // bandeau frontal
  // cape de pierre dans le dos
  const cp = M(new T.CylinderGeometry(3.4, 5.0, 15, 14, 1, true, Math.PI * .55, Math.PI * .9), PF, 0, 9.5, -.4, g, .08); cp.material.side = T.DoubleSide; cp.rotation.y = Math.PI;
  // usure : mousse, lierre
  for (let k = 0; k < 14; k++) sph(g, .5 + rnd(k) * .9, 0x4f9a3a, (rnd(k * 3) - .5) * 7, 1 + rnd(k * 5) * 17, 1.5 + rnd(k * 7) * 1.4, 1, .45, 1, 0, 10);
  return g; }

// STATUE B — l'ancien moine guerrier : longs cheveux noués en chignon haut, robe ample à larges manches, grand bâton tenu droit, poing sur le cœur
function statueB(par, x, y, z, ry, s) { const g = grp(par, x, y, z); g.rotation.y = ry; g.scale.setScalar(s); const P = new T.MeshToonMaterial({ map: tx().pierre, color: 0xe2ddd2 }), PF = new T.MeshToonMaterial({ map: tx().pierre, color: 0xb8b2a6 });
  box(g, 9, 1.6, 7, PF, 0, -.8, 0, .1);
  const robe = M(new T.CylinderGeometry(3.0, 4.6, 11, 16), P, 0, 5.5, 0, g, .1); robe.scale.z = .8; // robe
  for (let k = 0; k < 8; k++) box(g, .25, 10, .3, PF, -3 + k * .85, 5.3, 3.3 + Math.sin(k) * .15, 0).rotation.x = -.12; // plis
  box(g, 6.2, 1.1, 4.4, 0x8a8478, 0, 11.2, 0, .08); M(new T.TorusGeometry(.8, .25, 8, 16), PF, 1.2, 10.6, 2.3, g, .05); // ceinture + nœud
  const tor = M(new T.CylinderGeometry(3.1, 2.9, 6, 14), P, 0, 14.6, 0, g, .1); tor.scale.z = .72;
  [-1, 1].forEach((sx) => box(g, 1.0, 5.8, .4, PF, sx * .9, 14.6, 2.1, .05).rotation.z = sx * .35); // col croisé
  // bras droit (côté +x) : tient le bâton ; bras gauche : poing sur le cœur ; larges manches
  membre(g, [3.3, 16.4, 0], [4.4, 12.8, 1.4], 1.2, 1.5, P); M(new T.CylinderGeometry(1.0, 1.9, 2.6, 12), PF, 4.6, 11.9, 1.6, g, .07); sph(g, .95, P, 4.6, 11.0, 1.9, 1, .9, 1, .06);
  membre(g, [-3.3, 16.4, 0], [-3.6, 13.0, 1.8], 1.2, 1.5, P); membre(g, [-3.6, 13.0, 1.8], [-1.1, 14.6, 2.6], 1.0, .9, P); sph(g, 1.0, P, -.9, 14.7, 2.8, 1, 1, 1, .06);
  cyl(g, .45, .45, 23, 0xa8a296, 4.6, 11.0, 1.9, 10, .07); M(new T.TorusGeometry(.9, .22, 8, 18), PF, 4.6, 22.6, 1.9, g, .05); [0, 1, 2].forEach((k) => M(new T.TorusGeometry(.45, .1, 6, 12), PF, 4.6 + (k - 1) * .7, 21.9, 1.9, g, 0)); // bâton à anneaux
  cyl(g, 1.2, 1.4, 1.4, P, 0, 18.2, 0, 14, .06);
  sph(g, 2.25, P, 0, 20.2, .1, 1, 1.1, 1, .1);
  box(g, 2.4, .3, .5, PF, 0, 20.8, 2.0, .04); box(g, .42, 1.2, .6, P, 0, 20.1, 2.2, .04); box(g, 1.2, .16, .3, 0x6a665e, 0, 19.1, 2.1, 0); [-.7, .7].forEach((ex) => box(g, .7, .25, .3, 0x5a564e, ex, 20.45, 2.05, 0));
  // longs cheveux : calotte + masse dans le dos + chignon haut + mèches de côté
  const ch = M(new T.SphereGeometry(2.4, 24, 14, 0, 6.29, 0, 1.5), PF, 0, 20.5, -.1, g, .09); ch.rotation.x = -.35;
  box(g, 4.4, 9, 1.4, PF, 0, 16.4, -2.0, .08); sph(g, 1.3, PF, 0, 23.0, -.6, 1, 1.1, 1, .07); cyl(g, .35, .35, 3.4, 0xa8a296, 0, 23.1, -.6, 8, .04).rotation.z = Math.PI / 2;
  [-1, 1].forEach((sx) => box(g, .6, 4.5, .8, PF, sx * 2.2, 18.6, 1.0, .05));
  for (let k = 0; k < 14; k++) sph(g, .5 + rnd(k + 40) * .9, 0x4f9a3a, (rnd(k * 3 + 40) - .5) * 7, 1 + rnd(k * 5 + 40) * 17, 2 + rnd(k * 7 + 40) * 1.2, 1, .45, 1, 0, 10);
  return g; }

export const HMUR = 14, STZ = -10, STX = 14, STS = 1.0; // hauteur des parois, position des statues
export function creerVallee(par) { const R: any = {}; const Z = grp(par);
  // rivière (coule vers la caméra, +z) + lit de galets
  const eau = new T.Mesh(new T.PlaneGeometry(22, 130), new T.MeshToonMaterial({ map: tx().eau, color: 0xffffff })); eau.rotation.x = -Math.PI / 2; eau.position.set(0, 0, 10); eau.receiveShadow = true; Z.add(eau); R.eau = eau;
  const fond = new T.Mesh(new T.PlaneGeometry(400, 400), toon(0x3f7a3a)); fond.rotation.x = -Math.PI / 2; fond.position.y = -.3; Z.add(fond);
  // parois de la gorge en strates, de chaque côté, plus basses en aval
  [-1, 1].forEach((sd) => { for (let i = 0; i < 9; i++) { const z = -44 + i * 10, h = z < 14 ? HMUR + rnd(i + sd) * 2 : Math.max(2, HMUR - (z - 14) * .45);
      if (sd > 0 && z > 12) continue; falaise(Z, sd * (11 + 8 + rnd(i * 3 + sd) * 1.5), z, 16, 10.5, h, i * 7 + sd); }
    for (let i = 0; i < 12; i++) { const z = -40 + i * 7; const h = z < 14 ? HMUR + 1 : Math.max(2, HMUR - (z - 14) * .45) + .4; if (sd > 0 && z > 12) continue; sapin(Z, sd * (21 + rnd(i * 5 + sd) * 7), h, z + rnd(i) * 3, 1.1 + rnd(i * 2) * .5, i); } });
  // rive herbeuse en aval, côté droit (l'atterrissage)
  const rive = new T.Mesh(new T.BoxGeometry(34, 1, 50), new T.MeshToonMaterial({ map: tx().herbe })); rive.position.set(26, .0, 42); rive.receiveShadow = true; Z.add(rive); encre(rive, .05);
  R.atterro = new T.Vector3(14.5, .5, 36);
  [[11, 24], [22, 30], [24, 46], [12, 52], [30, 22], [34, 38], [28, 56], [20, 60], [38, 50]].forEach(([x, z], i) => sapin(Z, x, .5, z, 1 + rnd(i) * .4, i));
  for (let i = 0; i < 40; i++) { const x = 10 + rnd(i * 3) * 15, z = 24 + rnd(i * 7) * 30; if (Math.hypot(x - 14.5, z - 36) < 3.5) continue; sph(Z, .12, [0xffffff, 0xffd23a, 0xff6a8a, 0x9a7aff][i % 4], x, .6, z, 1, .6, 1, 0, 6); } // fleurs
  for (let i = 0; i < 10; i++) { const x = 10 + rnd(i * 13) * 14, z = 24 + rnd(i * 17) * 30; if (Math.hypot(x - 14.5, z - 36) < 4) continue; sph(Z, .5 + rnd(i) * .4, 0x3f9a3a, x, .6, z, 1.3, .6, 1, .03, 10); } // buissons
  // rochers dans la rivière + écume autour
  [[-5, 8, 1.4], [6, -2, 1.1], [-2, 20, 1.6], [4, 30, 1.2], [-6, 40, 1.8], [7, 14, .9], [-8, -18, 1.5], [8, -26, 1.3], [-3, -30, 1.0]].forEach(([x, z, r], i) => { rocher(Z, x, 0, z, r, i * 5); const fo = new T.Mesh(new T.TorusGeometry(r * .95, .12, 6, 20), new T.MeshBasicMaterial({ color: 0xffffff })); fo.rotation.x = Math.PI / 2; fo.position.set(x, .06, z); Z.add(fo); });
  // LA CASCADE au fond : paroi haute + rideau d'eau animé + bassin d'écume + brume + arc-en-ciel
  const HC = 30, ZC = -50;
  falaise(Z, -20, ZC - 4, 26, 10, HC + 2, 91); falaise(Z, 20, ZC - 4, 26, 10, HC + 3, 92); falaise(Z, 0, ZC - 8, 18, 6, HC - .5, 93);
  const rideau = new T.Mesh(new T.PlaneGeometry(14, HC + 1, 1, 1), new T.MeshBasicMaterial({ map: tx().chute, toneMapped: false })); rideau.position.set(0, HC / 2, ZC - 4.6); Z.add(rideau); R.rideau = rideau;
  const lev = new T.Mesh(new T.CylinderGeometry(7.4, 7.4, 1.4, 24, 1, true, -Math.PI / 2, Math.PI), new T.MeshBasicMaterial({ map: tx().chute, side: T.DoubleSide, toneMapped: false })); lev.position.set(0, HC - .4, ZC - 4.8); lev.scale.z = .25; Z.add(lev); // la lèvre
  const amont = new T.Mesh(new T.PlaneGeometry(14, 40), new T.MeshToonMaterial({ map: tx().eau })); amont.rotation.x = -Math.PI / 2; amont.position.set(0, HC - .2, ZC - 25); Z.add(amont);
  R.ecume = []; for (let i = 0; i < 26; i++) { const m = sph(Z, 1.2 + rnd(i) * 1.4, 0xffffff, -6.5 + rnd(i * 3) * 13, .5, ZC - 4 + rnd(i * 7) * 5, 1, .7, 1, 0, 12); R.ecume.push(m); }
  R.brume = [0, 1, 2].map((i) => { const m = new T.Mesh(new T.PlaneGeometry(34, 10), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })); m.position.set(0, 3 + i * 3, ZC - 1 + i * 1.5); Z.add(m); return m; });
  const arc = grp(Z, 0, 1, ZC + 2); [0xff4a4a, 0xffa03a, 0xffe14a, 0x4ad86a, 0x4aa8ff, 0x8a5aff].forEach((c, i) => { const r = new T.Mesh(new T.TorusGeometry(10 - i * .35, .17, 6, 48, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .45, depthWrite: false })); arc.add(r); });
  // LES DEUX STATUES se font face de chaque côté de la rivière, debout sur les parois
  R.statueA = statueA(Z, -STX, HMUR + .8, STZ, Math.PI / 2, STS);  // à gauche, regarde vers +x
  R.statueB = statueB(Z, STX, HMUR + .8, STZ, -Math.PI / 2, STS);  // à droite, regarde vers -x
  // dessus exact des têtes (lancer de rayon vers le bas) → les persos s'y tiennent debout sans s'enfoncer
  const ray = new T.Raycaster(); const dessus = (st, x) => { st.updateMatrixWorld(true); ray.set(new T.Vector3(x, 200, STZ), new T.Vector3(0, -1, 0)); const h = ray.intersectObject(st, true).filter((i) => i.object.material && !i.object.material.isShaderMaterial && i.object.material.side !== T.BackSide); return h.length ? h[0].point.y : HMUR + 23; };
  R.teteA = new T.Vector3(-STX, dessus(R.statueA, -STX), STZ); R.teteB = new T.Vector3(STX, dessus(R.statueB, STX), STZ); // dessus des têtes (on s'y tient)
  // montagnes au loin + forêts sur les crêtes
  [[-90, -160, 60], [-30, -190, 80], [40, -175, 70], [100, -150, 55], [0, -140, 45]].forEach(([x, z, h], i) => { cone(Z, h * .9, h, [0x6a7aa0, 0x7a88aa, 0x5f7098][i % 3], x, h / 2, z, 7, 0); cone(Z, h * .25, h * .26, 0xf4f4f8, x, h * .87, z, 7, 0); });
  for (let i = 0; i < 40; i++) { const sd = i % 2 ? 1 : -1; sapin(Z, sd * (32 + rnd(i * 3) * 30), HMUR - 4, -60 + rnd(i * 7) * 90, 1.6 + rnd(i) * .8, i); }
  R.animer = (t) => { tx().eau.offset.y = -t * .5; tx().chute.offset.y = t * 1.6; R.ecume.forEach((m, i) => { const k = 1 + Math.sin(t * 6 + i) * .12; m.scale.set(k, .7 * k, k); }); R.brume.forEach((m, i) => (m.material.opacity = .28 + Math.sin(t * 1.3 + i) * .06)); };
  return R; }

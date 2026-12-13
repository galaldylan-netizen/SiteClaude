// @ts-nocheck
// DÉCORS « AVENTURE DE CHASSEUR » (style anime cel-shading, contours encrés, univers ORIGINAL) :
//  ZONE ÎLE (x 0)      : falaise fleurie + grand arbre, mer en aplats, île avec port, maisons, bateaux, phare, mouettes.
//  ZONE FORÊT (x 300)  : arbres géants (racines, lianes), champignons lumineux, fougères, rochers moussus, rayons de lumière, rivière, camp d'Inès.
//  ZONE SOMMET (x 600) : pic rocheux, neige, sapins, cabane en rondins (cheminée qui fume, fenêtre allumée).
//  CABANE (x 900)      : intérieur en rondins, lit + Nuvely + lettre, poêle, carte, étagères, lanterne.
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0, o = {}) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .03) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 14, ew = .03) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .03, seg = 18) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const cone = (par, r, h, c, x, y, z, seg = 10, ew = .03) => M(new T.ConeGeometry(r, h, seg), c, x, y, z, par, ew);
const lum = (c, i = 1.5) => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false }); // aplat lumineux (lanternes, champignons, ciel)

// ---------- éléments communs ----------
export function sapin(par, x, z, s = 1, c = 0x2f7a4a) { const g = grp(par, x, 0, z); g.scale.setScalar(s); cyl(g, .22, .3, 1.2, 0x6a4428, 0, .6, 0, 7, .03);
  [[1.9, 2.3, 1.8], [1.55, 2.0, 2.9], [1.15, 1.7, 3.9], [.7, 1.3, 4.8]].forEach(([r, h, y], i) => cone(g, r, h, i % 2 ? c : new T.Color(c).multiplyScalar(1.12).getHex(), 0, y, 0, 9, .045)); return g; }
function feuillu(par, x, z, s = 1, c = 0x4fae4a) { const g = grp(par, x, 0, z); g.scale.setScalar(s); cyl(g, .25, .4, 2.6, 0x7a5030, 0, 1.3, 0, 9, .04);
  [[0, 3.4, 0, 1.6], [1.0, 3.0, .3, 1.1], [-1.0, 3.1, -.2, 1.2], [.2, 4.3, -.3, 1.1], [-.3, 3.2, 1.0, 1.0]].forEach(([a, b, d, r], i) => sph(g, r, i % 2 ? c : new T.Color(c).multiplyScalar(1.15).getHex(), a, b, d, 1, .9, 1, .05, 14)); return g; }
function rocher(par, x, y, z, s, c = 0x8a8f9a, mousse = 0) { const geo = new T.DodecahedronGeometry(1, 0); const m = M(geo, c, x, y, z, par, .05); m.scale.set(s * (1 + rnd(x) * .4), s * .7, s); m.rotation.set(rnd(z), rnd(x + z) * 6, 0);
  if (mousse) { const mo = M(new T.SphereGeometry(1, 12, 6, 0, 6.3, 0, 1.0), mousse, 0, .2, 0, m, 0); mo.scale.set(.95, .7, .95); } return m; }
function fleurs(par, x, z, n, r, seed = 1) { const C = [0xff5a7a, 0xffd23a, 0xffffff, 0x9a6aff, 0xff8a3a]; for (let i = 0; i < n; i++) { const a = rnd(i * 7 + seed) * 6.28, d = Math.sqrt(rnd(i * 3 + seed)) * r;
  const f = grp(par, x + Math.cos(a) * d, 0, z + Math.sin(a) * d); cyl(f, .015, .015, .3, 0x3a8a3a, 0, .15, 0, 4, 0); sph(f, .07, C[i % 5], 0, .32, 0, 1, .6, 1, 0, 8); sph(f, .03, 0xffe08a, 0, .35, 0, 1, 1, 1, 0, 6); } }
function herbe(par, x, z, n, r, c = 0x5fb84a, seed = 2) { const geo = new T.ConeGeometry(.035, .26, 3); const m = toon(c); const im = new T.InstancedMesh(geo, m, n); const o = new T.Object3D();
  for (let i = 0; i < n; i++) { const a = rnd(i * 5 + seed) * 6.28, d = Math.sqrt(rnd(i * 11 + seed)) * r; o.position.set(x + Math.cos(a) * d, .2, z + Math.sin(a) * d); o.rotation.set((rnd(i) - .5) * .5, rnd(i * 2) * 6, (rnd(i * 3) - .5) * .5); o.scale.setScalar(.7 + rnd(i * 4) * .8); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.castShadow = false; im.receiveShadow = true; par.add(im); return im; }
function nuageToon(par, x, y, z, s) { const g = grp(par, x, y, z); g.scale.setScalar(s); [[0, 0, 0, 3], [3.2, -.6, 0, 2.3], [-3.1, -.7, .4, 2.2], [1.3, 1.7, 0, 2.2], [-1.5, 1.2, .3, 1.8]].forEach(([a, b, c, r]) => sph(g, r, 0xffffff, a, b, c, 1, .85, 1, .12, 14)); return g; }
function ciel(par, haut, bas, soleil?) { const t = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, haut); gr.addColorStop(.55, bas); gr.addColorStop(1, bas); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); });
  const m = new T.Mesh(new T.SphereGeometry(280, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, toneMapped: false })); par.add(m); return m; }

// ---------- ZONE ÎLE ----------
function zoneIle(par) { const Z = grp(par, 0, 0, 0); const R: any = { g: Z };
  R.ciel = ciel(Z, '#3a8ee8', '#bfe4ff');
  // mer en aplat + bandes d'écume
  const merTex = canvasTex(512, 512, (g) => { g.fillStyle = '#2a8ad8'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; for (let i = 0; i < 60; i++) { const x = rnd(i) * 512, y = rnd(i * 3) * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } }, [40, 40]);
  R.mer = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshToonMaterial({ map: merTex, color: 0xffffff })); R.mer.rotation.x = -Math.PI / 2; R.mer.position.y = -6; R.mer.receiveShadow = true; Z.add(R.mer);
  // falaise : plateau herbeux + parois rocheuses en couches
  const pl = M(new T.CylinderGeometry(14, 16, 2, 28), 0x6cc24a, 0, -1, 4, Z, .08); pl.scale.set(1, 1, .8);
  for (let k = 0; k < 3; k++) { const c = M(new T.CylinderGeometry(15.5 - k * .2, 17 + k * .6, 2.2, 24), [0xb89a74, 0xa4865e, 0x8a6e4a][k], 0, -2.6 - k * 2.1, 4, Z, .08); c.scale.set(1, 1, .82); }
  for (let i = 0; i < 14; i++) rocher(Z, -14 + rnd(i) * 28, -6.2 + rnd(i * 2) * 1.5, -8 + rnd(i * 3) * 4, 1 + rnd(i * 4) * 1.6, 0x9a8a7a);
  // grand arbre solitaire + balançoire de corde
  const A = feuillu(Z, -5, 1, 2.2, 0x3fae48); R.arbre = A;
  const corde = cyl(Z, .02, .02, 3.5, 0xd8c08a, -3.6, 5.3, 1.2, 5, 0); const corde2 = cyl(Z, .02, .02, 3.5, 0xd8c08a, -2.8, 5.3, 1.2, 5, 0); box(Z, 1.1, .08, .3, 0x9a6a3a, -3.2, 3.55, 1.2);
  herbe(Z, 0, 4, 900, 12); fleurs(Z, 2, 5, 70, 7); fleurs(Z, -6, 6, 40, 4, 5);
  // panneau de bois « → MONTAGNE » (indication sans texte de marque)
  const pn = grp(Z, 4.5, 0, 6.5); cyl(pn, .08, .08, 1.6, 0x7a5030, 0, .8, 0, 6, .03); const fl = box(pn, 1.3, .32, .08, 0xc89a5a, .35, 1.4, 0); fl.rotation.y = -.2;
  // île lointaine : colline, port, maisons colorées, phare, bateaux
  const ile = grp(Z, 30, -6, -70); R.ile = ile; M(new T.SphereGeometry(22, 28, 14, 0, 6.3, 0, 1.3), 0x5fb84a, 0, -4, 0, ile, .15).scale.set(1.4, .55, 1);
  for (let i = 0; i < 16; i++) { const a = -.9 + i * .12, x = Math.sin(a) * 22, z = Math.cos(a) * 14 + 2; const h = grp(ile, x, 0, z); h.rotation.y = a;
    box(h, 2.2, 1.8 + rnd(i) * .8, 1.8, [0xffffff, 0xffe6b0, 0xb8e0ff, 0xffc8c8, 0xd8ffd0][i % 5], 0, 1, 0, .06); const t = cone(h, 1.8, 1.2, [0xd8442a, 0x2a6ad8, 0xe8a23a][i % 3], 0, 2.5 + rnd(i) * .4, 0, 4, .06); t.rotation.y = Math.PI / 4; }
  const ph = grp(ile, -28, 0, 6); cyl(ph, .9, 1.3, 9, 0xffffff, 0, 4.5, 0, 16, .08); for (let k = 0; k < 3; k++) cyl(ph, 1.0 - k * .1, 1.05 - k * .1, 1, 0xe8342a, 0, 1.5 + k * 3, 0, 16, 0); cyl(ph, 1.1, 1.1, 1.2, 0xfff1a0, 0, 9.6, 0, 16, .08); cone(ph, 1.3, 1.4, 0xe8342a, 0, 10.9, 0, 16, .08);
  R.bateaux = [[-8, 18], [6, 20], [16, 16]].map(([x, z], i) => { const b = grp(ile, x, 1.2, z); M(new T.SphereGeometry(1.5, 14, 8, 0, 6.3, Math.PI / 2, Math.PI / 2), [0xe8442a, 0xffffff, 0x2a6ad8][i], 0, .3, 0, b, .06).scale.set(1.8, .7, .7);
    cyl(b, .06, .06, 3, 0x7a5030, 0, 1.8, 0, 6, .03); const v = M(new T.PlaneGeometry(1.6, 2), toon(0xfff8e8, { side: T.DoubleSide }), .1, 2.0, 0, b, 0); v.rotation.y = Math.PI / 2; return b; });
  R.nuages = [[-60, 30, -120, 3], [10, 38, -150, 4], [70, 26, -110, 2.6], [-20, 22, -90, 2]].map(([x, y, z, s]) => nuageToon(Z, x, y, z, s));
  R.mouettes = Array.from({ length: 5 }, (_, i) => { const m = grp(Z, 0, 0, 0); [-1, 1].forEach((s) => { const a = box(m, .5, .04, .14, 0xffffff, s * .25, 0, 0, .015); a.rotation.z = s * .35; }); return m; });
  R.animer = (t) => { R.mer.material.map.offset.set(t * .01, t * .006); R.bateaux.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.3 + i) * .06; b.position.y = 1.2 + Math.sin(t * 1.1 + i) * .15; });
    R.mouettes.forEach((m, i) => { const a = t * .4 + i * 1.3; m.position.set(Math.cos(a) * (8 + i * 2), 12 + i + Math.sin(t * 2 + i), -10 + Math.sin(a) * 6); m.rotation.y = -a; m.children.forEach((w, j) => (w.rotation.z = (j ? -1 : 1) * (.35 + Math.sin(t * 9 + i) * .4))); }); };
  return R; }

// ---------- ZONE FORÊT DES GÉANTS ----------
function arbreGeant(par, x, z, s, seed) { const g = grp(par, x, 0, z); g.scale.setScalar(s); const ec = 0x6a4a32, ec2 = 0x5a3c28;
  const tr = M(new T.CylinderGeometry(1.6, 2.6, 40, 16, 6), ec, 0, 20, 0, g, .08); const P = tr.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) * (1 + Math.sin(y * .3 + seed) * .08)); } tr.geometry.computeVertexNormals();
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + seed, r = M(new T.ConeGeometry(.9, 5, 7), ec2, Math.cos(a) * 2.6, 1.0, Math.sin(a) * 2.6, g, .06); r.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); } // racines
  for (let k = 0; k < 6; k++) { const y = 6 + k * 4.5, a = rnd(seed * 9 + k) * 6.28; const b = M(new T.CylinderGeometry(.25, .5, 7, 8), ec, Math.cos(a) * 4, y + 1.5, Math.sin(a) * 4, g, .05); b.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9);
    sph(g, 3.2, [0x2f8a4a, 0x3a9a52, 0x2a7a44][k % 3], Math.cos(a) * 7, y + 3.5, Math.sin(a) * 7, 1, .7, 1, .1, 14); }
  sph(g, 8, 0x2f8a4a, 0, 42, 0, 1, .55, 1, .14, 18);
  for (let k = 0; k < 5; k++) { const a = rnd(seed + k * 3) * 6.28; const l = M(new T.CylinderGeometry(.06, .06, 12 + rnd(k) * 8, 5), 0x3f8a3a, Math.cos(a) * 2.2, 30, Math.sin(a) * 2.2, g, 0); } // lianes
  return g; }
function champi(par, x, z, s, c, lumi = false) { const g = grp(par, x, 0, z); g.scale.setScalar(s); cyl(g, .18, .25, 1.2, 0xf6eedc, 0, .6, 0, 10, .03);
  const ch = M(new T.SphereGeometry(.7, 16, 10, 0, 6.3, 0, 1.6), lumi ? lum(c) : toon(c), 0, 1.15, 0, g, .04); ch.scale.set(1, .6, 1);
  for (let i = 0; i < 5; i++) { const a = i * 1.26; sph(g, .09, 0xffffff, Math.cos(a) * .42, 1.42, Math.sin(a) * .42, 1, .5, 1, 0, 8); } return g; }
function fougere(par, x, z, s) { const g = grp(par, x, 0, z); g.scale.setScalar(s); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; const f = M(new T.ConeGeometry(.22, 1.6, 4), 0x3faa4a, Math.cos(a) * .5, .55, Math.sin(a) * .5, g, .02); f.scale.set(1, 1, .2); f.rotation.set(Math.sin(a) * 1.0, -a, -Math.cos(a) * 1.0); } return g; }
function zoneForet(par) { const Z = grp(par, 300, 0, 0); const R: any = { g: Z };
  R.ciel = ciel(Z, '#6ab8d8', '#d8f0c8');
  const solT = canvasTex(512, 512, (g) => { g.fillStyle = '#4a8a3a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = rnd(i) > .5 ? 'rgba(30,70,30,.35)' : 'rgba(120,170,80,.35)'; g.beginPath(); g.arc(rnd(i * 3) * 512, rnd(i * 7) * 512, 2 + rnd(i * 2) * 5, 0, 7); g.fill(); } }, [30, 30]);
  const sol = new T.Mesh(new T.PlaneGeometry(300, 300), new T.MeshToonMaterial({ map: solT })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; Z.add(sol);
  // sentier de terre
  const sen = new T.Mesh(new T.PlaneGeometry(3.2, 120), toon(0xb08a5a)); sen.rotation.x = -Math.PI / 2; sen.position.set(0, .02, -20); sen.receiveShadow = true; Z.add(sen);
  // arbres géants de part et d'autre du sentier
  [[-9, -4, 1], [10, -12, 1.1], [-12, -26, 1.2], [9, -36, .95], [-7, -50, 1.1], [14, 6, .9], [-15, 8, 1], [22, -28, 1.3], [-24, -14, 1.2], [26, 0, 1.1], [-26, -40, 1.3], [4, -64, 1.2]].forEach(([x, z, s], i) => arbreGeant(Z, x, z, s, i * 1.7));
  // sous-bois
  for (let i = 0; i < 60; i++) { const x = (rnd(i) - .5) * 50, z = -rnd(i * 3) * 70 + 10; if (Math.abs(x) < 2.5) continue; fougere(Z, x, z, .8 + rnd(i * 5) * .9); }
  const CC = [0xff4a5a, 0x5ae0ff, 0xffd23a, 0xc06aff];
  for (let i = 0; i < 26; i++) { const x = (rnd(i * 13) - .5) * 40, z = -rnd(i * 17) * 66 + 8; if (Math.abs(x) < 2.2) continue; champi(Z, x, z, .6 + rnd(i * 7) * 1.4, CC[i % 4], i % 3 === 0); }
  for (let i = 0; i < 22; i++) { const x = (rnd(i * 19) - .5) * 44, z = -rnd(i * 23) * 70 + 8; if (Math.abs(x) < 2.5) continue; rocher(Z, x, .3, z, .6 + rnd(i) * 1.4, 0x8a8f8a, 0x4f9a3a); }
  herbe(Z, 0, -20, 2500, 30, 0x4faa3a, 7);
  // tronc couché (pont) + rivière
  const tronc = M(new T.CylinderGeometry(1.1, 1.2, 14, 14), 0x6a4a32, 0, 1.0, -30, Z, .07); tronc.rotation.z = Math.PI / 2;
  const riv = new T.Mesh(new T.PlaneGeometry(60, 6), new T.MeshToonMaterial({ color: 0x3aa8e8 })); riv.rotation.x = -Math.PI / 2; riv.position.set(0, .05, -30); Z.add(riv);
  // rayons de lumière (cônes translucides) + particules (pollen)
  R.rayons = [[-4, -10], [5, -22], [-2, -40], [7, -6]].map(([x, z]) => { const m = new T.Mesh(new T.CylinderGeometry(.8, 3.2, 40, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfff4c0, transparent: true, opacity: .14, depthWrite: false, side: T.DoubleSide, fog: false })); m.position.set(x, 20, z); m.rotation.z = .25; Z.add(m); return m; });
  const pg = new T.BufferGeometry(), pp = []; for (let i = 0; i < 400; i++) pp.push((rnd(i) - .5) * 40, rnd(i * 3) * 12, -rnd(i * 7) * 70 + 10); pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3));
  R.pollen = new T.Points(pg, new T.PointsMaterial({ color: 0xfff6b0, size: .12, transparent: true, opacity: .9 })); Z.add(R.pollen);
  // camp d'Inès : tente, feu de camp, caisses, lanternes, étal (clairière à z = 10, à gauche du sentier)
  const C = grp(Z, -6, 0, 8); R.camp = C;
  const te = M(new T.ConeGeometry(2.2, 2.8, 4), 0xe8a23a, 0, 1.4, -1.5, C, .06); te.rotation.y = Math.PI / 4; box(C, .1, 1.6, .05, 0x3a2a1a, 0, .8, .05);
  const feu = grp(C, 2.5, 0, 1.2); for (let k = 0; k < 6; k++) { const b = cyl(feu, .08, .08, 1.2, 0x5a3a22, 0, .12, 0, 6, .02); b.rotation.set(Math.PI / 2, k / 6 * 3.14, 0); }
  R.flammes = [0, 1, 2].map((k) => { const f = M(new T.ConeGeometry(.35 - k * .08, 1.1 - k * .2, 8), lum([0xff5a1a, 0xffa020, 0xfff080][k]), 0, .55, 0, feu, 0); return f; });
  R.feuLum = new T.PointLight(0xff8a3a, 30, 12, 1.5); R.feuLum.position.set(2.5, 1.2, 1.2); C.add(R.feuLum);
  [[-2.2, .5, 1.2], [-2.0, .5, 2.4], [-2.1, 1.3, 1.8]].forEach(([x, y, z], i) => box(C, .9, .8, .9, 0xb07a40, x, y, z, .04));
  const etal = grp(C, -1, 0, 3.8); box(etal, 3, .15, 1.1, 0x9a6a3a, 0, 1.0, 0); [-1.3, 1.3].forEach((x) => cyl(etal, .06, .06, 2.4, 0x7a5030, x, 1.2, -.4, 6)); const auv = box(etal, 3.4, .06, 1.6, 0xd8442a, 0, 2.4, 0); auv.rotation.x = .25;
  for (let i = 0; i < 6; i++) sph(etal, .14, [0xff4a3a, 0xffd23a, 0x8adf5a][i % 3], -1.1 + i * .44, 1.2, 0, 1, 1, 1, .02, 10); // fruits
  [-1.4, 1.4].forEach((x) => { const l = sph(etal, .16, lum(0xffc860), x, 2.0, .5, 1, 1.25, 1, .02, 12); });
  R.animer = (t) => { R.flammes.forEach((f, k) => { f.scale.set(1 + Math.sin(t * 17 + k) * .12, 1 + Math.sin(t * 13 + k * 2) * .22, 1); f.rotation.y = t * 2 + k; }); R.feuLum.intensity = 26 + Math.sin(t * 19) * 5;
    R.pollen.position.y = Math.sin(t * .5) * .3; R.pollen.rotation.y = t * .02; R.rayons.forEach((r, i) => (r.material.opacity = .11 + Math.sin(t * .8 + i) * .04)); };
  return R; }

// ---------- ZONE SOMMET ----------
function zoneSommet(par) { const Z = grp(par, 600, 0, 0); const R: any = { g: Z };
  R.ciel = ciel(Z, '#141c48', '#4a4a8a'); const et = new T.BufferGeometry(), ep = []; for (let i = 0; i < 700; i++) { const a = rnd(i) * 6.28, b = rnd(i * 3) * 1.2 + .1; ep.push(Math.cos(a) * Math.cos(b) * 250, Math.sin(b) * 250, Math.sin(a) * Math.cos(b) * 250); } et.setAttribute('position', new T.Float32BufferAttribute(ep, 3));
  R.etoiles = new T.Points(et, new T.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, fog: false })); Z.add(R.etoiles);
  const lune = new T.Mesh(new T.CircleGeometry(12, 32), lum(0xfff6d0)); lune.position.set(-40, 70, -180); lune.lookAt(0, 20, 0); Z.add(lune); R.lune = lune;
  // pic rocheux en strates + neige
  for (let k = 0; k < 5; k++) { const c = M(new T.CylinderGeometry(9 + k * 4, 11 + k * 4.5, 3, 9), [0x6a6a7a, 0x5a5a6a, 0x4a4a5a, 0x3a3a4a, 0x30303a][k], 0, -1.5 - k * 3, 0, Z, .1); c.rotation.y = k * .4; }
  const ne = M(new T.CylinderGeometry(9.2, 9.6, .5, 9), 0xeaf2ff, 0, .1, 0, Z, .06);
  for (let i = 0; i < 10; i++) rocher(Z, (rnd(i) - .5) * 14, .4, (rnd(i * 3) - .5) * 14, .5 + rnd(i * 2) * .8, 0x7a7a8a, 0xeaf2ff);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28 + rnd(i) * .3, r = 11 + rnd(i * 5) * 8; sapin(Z, Math.cos(a) * r, Math.sin(a) * r, .8 + rnd(i * 7) * .6, 0x2a5a4a).position.y = -3 - rnd(i) * 3; }
  // montagnes lointaines (silhouettes)
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; const m = M(new T.ConeGeometry(30 + rnd(i) * 20, 50 + rnd(i * 2) * 30, 6), 0x2a2f5a, Math.cos(a) * 140, -20, Math.sin(a) * 140, Z, 0); cone(m, 9, 10, 0xdfe8ff, 0, (50 + rnd(i * 2) * 30) / 2 - 5, 0, 6, 0); }
  // cabane en rondins
  const K = grp(Z, 0, .3, -2); R.cabane = K; const bois = 0x8a5a34, bois2 = 0x7a4c2a;
  for (let k = 0; k < 9; k++) { const y = .25 + k * .32; [[0, -2.2, 6.2, 0], [0, 2.2, 6.2, 0]].forEach(([x, z, l]) => { const r = cyl(K, .17, .17, l, k % 2 ? bois : bois2, x, y, z, 10, .03); r.rotation.z = Math.PI / 2; });
    [-2.9, 2.9].forEach((x) => { const r = cyl(K, .17, .17, 4.8, k % 2 ? bois2 : bois, x, y + .16, 0, 10, .03); r.rotation.x = Math.PI / 2; }); }
  [-1, 1].forEach((s) => { const t = box(K, 7, .22, 3.3, 0x5a3a2a, 0, 3.75, s * 1.35, .05); t.rotation.x = -s * .62; const n = box(K, 7.1, .1, 3.4, 0xeaf2ff, 0, 3.92, s * 1.38, .04); n.rotation.x = -s * .62; });
  box(K, .7, 2.2, .7, 0x6a6a7a, 2.0, 4.0, -.6, .04); R.fumee = Array.from({ length: 6 }, (_, i) => sph(K, .35, toon(0xd8dce8), 2.0, 5.3, -.6, 1, 1, 1, .02, 10));
  box(K, 1.1, 1.9, .1, 0x5a3a22, 0, 1.15, 2.25, .03); sph(K, .06, 0xd8b04a, .4, 1.15, 2.33, 1, 1, 1, 0, 8);
  R.fen = M(new T.PlaneGeometry(1.0, .8), lum(0xffc860), 1.8, 1.6, 2.27, K, 0); box(K, 1.15, .08, .12, 0x5a3a22, 1.8, 2.04, 2.3, .02); box(K, .08, .9, .12, 0x5a3a22, 1.8, 1.6, 2.3, .02);
  const lan = sph(K, .16, lum(0xffc860), -.9, 2.1, 2.45, 1, 1.3, 1, .02, 10); R.lanLum = new T.PointLight(0xffb060, 14, 9, 1.5); R.lanLum.position.set(-.5, 2.2, 3.2); K.add(R.lanLum);
  box(K, .8, .6, .6, 0x9a6a3a, -2.0, .3, 2.9); const hache = cyl(K, .04, .04, .8, 0x7a5030, -2.0, .9, 2.9, 6); hache.rotation.z = .3; // billot + hache
  R.cielNuit = R.ciel.material.map; R.cielMatin = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3a6ad8'); gr.addColorStop(.42, '#ffb07a'); gr.addColorStop(.55, '#ffe0a0'); gr.addColorStop(1, '#ffe0a0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); });
  R.soleil = new T.Mesh(new T.CircleGeometry(14, 32), lum(0xfff0b0)); R.soleil.position.set(60, 8, -200); R.soleil.lookAt(0, 8, 0); Z.add(R.soleil);
  R.matin = (m) => { R.ciel.material.map = m ? R.cielMatin : R.cielNuit; R.ciel.material.needsUpdate = true; R.etoiles.visible = !m; R.lune.visible = !m; R.soleil.visible = m; R.fen.material.color.set(m ? 0x9a8a6a : 0xffc860); R.lanLum.intensity = m ? 0 : 14; };
  R.animer = (t) => { R.fumee.forEach((f, i) => { const u = (t * .25 + i / 6) % 1; f.position.set(2.0 + Math.sin(u * 5 + i) * .3, 5.3 + u * 3.5, -.6 - u * .8); f.scale.setScalar(.6 + u * 1.6); f.visible = u < .95; }); };
  return R; }

// ---------- INTÉRIEUR DE LA CABANE ----------
function zoneInterieur(par) { const Z = grp(par, 900, 0, 0); const R: any = { g: Z }; const bois = 0xa06a3c, bois2 = 0x8a5a30;
  const pl = box(Z, 7, .2, 6, 0x9a6a3a, 0, -.1, 0, .03); for (let i = 0; i < 8; i++) box(Z, .03, .01, 6, 0x6a4424, -3.3 + i * .9, .005, 0, 0);
  for (let k = 0; k < 11; k++) { const y = .2 + k * .33; const r = cyl(Z, .17, .17, 7, k % 2 ? bois : bois2, 0, y, -3, 10, .02); r.rotation.z = Math.PI / 2;
    [-3.5, 3.5].forEach((x) => { const s = cyl(Z, .17, .17, 6, k % 2 ? bois2 : bois, x, y, 0, 10, .02); s.rotation.x = Math.PI / 2; }); }
  for (let i = 0; i < 4; i++) { const p = box(Z, 7.2, .25, .25, 0x6a4424, 0, 3.7, -2.4 + i * 1.6, .03); }
  // lit + couverture à carreaux
  const plaid = canvasTex(256, 256, (g) => { g.fillStyle = '#c83a2a'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(30,20,20,.35)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 12, 256); g.fillRect(0, i * 32, 256, 12); } }, [2, 2]);
  const L = grp(Z, -1.6, 0, -1.6); R.lit = L; box(L, 2.0, .45, 2.6, 0x7a4c2a, 0, .25, 0, .03); box(L, 2.1, 1.2, .2, 0x7a4c2a, 0, .7, -1.3, .03); box(L, 1.9, .28, 2.45, 0xf6efe0, 0, .58, .05, .02);
  R.couette = M(new T.BoxGeometry(1.95, .16, 1.7, 8, 2, 8), new T.MeshToonMaterial({ map: plaid }), 0, .78, .42, L, .02);
  // table de chevet + lanterne + lettre
  const tc = grp(Z, .1, 0, -2.4); box(tc, .7, .7, .6, 0x8a5a30, 0, .35, 0, .03); R.lanterne = sph(tc, .14, lum(0xffd070), 0, .9, 0, 1, 1.3, 1, .02, 10);
  R.lumi = new T.PointLight(0xffb060, 16, 8, 1.4); R.lumi.position.set(.1, 1.3, -2.0); Z.add(R.lumi);
  R.lettre = box(Z, .42, .01, .3, 0xfff6e0, -1.2, .82, -1.0, .006); R.lettre.rotation.y = .3;
  // poêle, étagères, carte au mur, trophée, fenêtre de nuit
  const po = grp(Z, 2.6, 0, -2.2); cyl(po, .45, .5, 1.0, 0x2a2a30, 0, .5, 0, 14, .03); cyl(po, .1, .1, 3, 0x2a2a30, 0, 2.3, 0, 8, .02); R.braise = M(new T.PlaneGeometry(.4, .25), lum(0xff6a2a), 0, .45, .48, po, 0);
  const et = grp(Z, 1.0, 1.9, -2.85); box(et, 2.0, .08, .35, 0x7a4c2a, 0, 0, 0); for (let i = 0; i < 7; i++) box(et, .14, .38 + rnd(i) * .15, .26, [0xd8442a, 0x2a6ad8, 0xe8a23a, 0x4a9a4a][i % 4], -.8 + i * .22, .22, 0, .015);
  const carte = canvasTex(512, 380, (g) => { g.fillStyle = '#f0dca8'; g.fillRect(0, 0, 512, 380); g.strokeStyle = '#7a5a30'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 368); g.fillStyle = '#9ac87a';
    [[120, 140, 80], [300, 220, 110], [420, 110, 50]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * .7, .3, 0, 7); g.fill(); g.stroke(); });
    g.setLineDash([10, 10]); g.strokeStyle = '#c83a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(110, 150); g.bezierCurveTo(200, 60, 260, 300, 410, 120); g.stroke(); g.setLineDash([]); g.lineWidth = 8; g.beginPath(); g.moveTo(395, 105); g.lineTo(425, 135); g.moveTo(425, 105); g.lineTo(395, 135); g.stroke(); });
  M(new T.PlaneGeometry(1.5, 1.1), new T.MeshToonMaterial({ map: carte }), -1.0, 2.5, -2.82, Z, 0);
  const fe = grp(Z, 3.32, 2.1, .6); fe.rotation.y = -Math.PI / 2; M(new T.PlaneGeometry(1.1, .9), lum(0x2a3a7a), 0, 0, 0, fe, 0); box(fe, 1.2, .08, .1, 0x5a3a22, 0, .48, .02, .02); box(fe, 1.2, .08, .1, 0x5a3a22, 0, -.48, .02, .02); box(fe, .08, .9, .1, 0x5a3a22, 0, 0, .03, .02);
  const tapis = M(new T.CircleGeometry(1.3, 24), toon(0x2f6a8a), .6, .01, .8, Z, 0); tapis.rotation.x = -Math.PI / 2; tapis.scale.set(1.3, 1, 1);
  const ch = grp(Z, 1.9, 0, 1.0); box(ch, .6, .08, .6, 0x8a5a30, 0, .55, 0); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => cyl(ch, .04, .04, .55, 0x7a4c2a, a * .25, .27, b * .25, 6)); box(ch, .6, .7, .08, 0x8a5a30, 0, .9, -.28);
  const ch2 = grp(Z, -2.9, 2.6, 1.2); const chap = cyl(ch2, .32, .38, .25, 0x6a4a2a, 0, 0, 0, 16, .02); cyl(ch2, .55, .55, .04, 0x6a4a2a, 0, -.12, 0, 20, .02); // chapeau du père accroché
  R.animer = (t) => { R.lumi.intensity = 15 + Math.sin(t * 7) * 1.5; };
  return R; }

export function creerAventure(par) { const A: any = {}; A.ile = zoneIle(par); A.foret = zoneForet(par); A.sommet = zoneSommet(par); A.cabane = zoneInterieur(par);
  A.animer = (t) => { A.ile.animer(t); A.foret.animer(t); A.sommet.animer(t); A.cabane.animer(t); }; return A; }

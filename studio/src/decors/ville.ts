// @ts-nocheck
// LA VILLE — maquette 3D d'une petite ville européenne. Disposition FIXE (voir bible/ville.md) : ne jamais déplacer un bâtiment.
// Repère : 1 unité ≈ 1 m. Place centrale 28 × 28 centrée sur (0,0). Nord = -z (mairie), Est = +x (boulangerie, café), Ouest = -x (pharmacie, poste), Sud = +z (parc, rue, maisons).
import * as T from 'three';
import { mat, toon, mk, box, cyl, sph, rbox, encre, rnd, canvasTex } from '../moteur/outils3d';
import { PALETTE as C, textures, panneau } from './textures';

const OW = .035; // épaisseur du contour encré du décor

function toitPignon(par, w, d, h, x, y, z, tex, ry = 0) { // toit à deux pans + débord
  const sh = new T.Shape(); sh.moveTo(-d / 2 - .35, 0); sh.lineTo(0, h); sh.lineTo(d / 2 + .35, 0); sh.lineTo(-d / 2 - .35, 0);
  const g = new T.ExtrudeGeometry(sh, { depth: w + .5, bevelEnabled: false }); g.translate(0, 0, -(w + .5) / 2);
  // UV simples pour que les tuiles suivent la pente
  const P = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getZ(i) / 2, (P.getY(i) + Math.abs(P.getX(i))) / 1.6); g.computeVertexNormals();
  const m = mk(g, mat(0xffffff, { map: tex }), x, y, z, par, OW); m.rotation.y = Math.PI / 2 + ry; return m; }

const VITRES = []; // vitres allumées la nuit
function fenetre(par, x, y, z, o: any = {}) { const T_ = textures(), w = o.w || 1.1, h = o.h || 1.6;
  const g = new T.Group(); g.position.set(x, y, z); par.add(g);
  box(w + .24, h + .24, .12, mat(C.creme), 0, 0, .02, g, OW * .6);               // encadrement
  const v = new T.Mesh(new T.PlaneGeometry(w, h), mat(0xffffff, { map: T_.vitre, roughness: .25, emissive: 0xffb25a, emissiveIntensity: 0 })); v.position.z = .09; g.add(v); VITRES.push(v);
  box(.05, h, .05, mat(C.creme), 0, 0, .1, g); box(w, .05, .05, mat(C.creme), 0, h * .15, .1, g); // croisillons
  box(w + .4, .1, .3, mat(C.creme), 0, -h / 2 - .14, .14, g, OW * .5);           // appui
  if (o.volets) [-1, 1].forEach(s => { const vo = new T.Mesh(new T.BoxGeometry(w * .55, h + .1, .06), mat(0xffffff, { map: T_.volet(o.volets) })); vo.position.set(s * (w / 2 + w * .3), 0, .1); vo.castShadow = true; g.add(vo); encre(vo, OW * .5); });
  if (o.fleurs) { box(w + .1, .22, .26, mat(C.terracotta), 0, -h / 2 - .02, .3, g, OW * .5); for (let i = 0; i < 6; i++) sph(.09, toon([0xe8566b, 0xffd23f, 0xff8fb0, 0xfdfaf2][i % 4]), -w / 2 + .12 + i * (w - .24) / 5, -h / 2 + .14, .32, g, 8); }
  return g; }

function balcon(par, x, y, z, w) { const g = new T.Group(); g.position.set(x, y, z); par.add(g);
  box(w, .14, .8, mat(C.creme), 0, 0, .4, g, OW * .6); const fer = mat(0x2f3a36, { roughness: .5, metalness: .3 });
  box(w, .05, .05, fer, 0, .9, .78, g); for (let i = 0; i <= w / .16; i++) box(.025, .9, .025, fer, -w / 2 + i * .16, .45, .78, g);
  [-1, 1].forEach(s => { box(.05, .9, .8, fer, s * w / 2, .45, .4, g); });
  for (let i = 0; i < 3; i++) { const px = -w / 2 + .5 + i * (w - 1) / 2; cyl(.14, .1, .24, mat(C.terracotta), px, .2, .5, g, 10); sph(.2, toon(i % 2 ? 0x6f8f6c : 0x86a875), px, .42, .5, g, 10); }
  return g; }

function porte(par, x, z, col = C.brun, w = 1.3, h = 2.4) { const g = new T.Group(); g.position.set(x, 0, z); par.add(g);
  box(w + .3, h + .2, .1, mat(C.creme), 0, h / 2 + .05, .02, g, OW * .6); box(w, h, .1, mat(col), 0, h / 2, .07, g, OW * .5);
  for (const yy of [.55, 1.5]) box(w * .7, .7, .04, mat(col, { color: new T.Color(col).multiplyScalar(.85) }), 0, h * yy / 2.4 * 1.0 + .2, .14, g);
  sph(.06, mat(0xd8b04a, { metalness: .6, roughness: .3 }), w * .32, h * .45, .16, g, 8); return g; }

// maison européenne : étages, volets, balcon, toit en tuiles, rez-de-chaussée commerce ou porte
export function maison(par, o) { const T_ = textures(), w = o.w || 6, d = o.d || 6, et = o.etages || 3, hE = 3, H = et * hE;
  const g = new T.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.ry || 0; par.add(g);
  box(w, H, d, mat(o.col || C.creme, { map: T_.crepi }), 0, H / 2, 0, g, OW);
  box(w + .1, .7, d + .1, mat(o.socle || C.beige), 0, .35, 0, g, OW * .6);
  for (let k = 1; k < et; k++) box(w + .16, .16, d + .16, mat(C.creme), 0, k * hE, 0, g, OW * .4);
  box(w + .3, .3, d + .3, mat(C.creme), 0, H + .15, 0, g, OW * .6);                   // corniche
  toitPignon(g, w, d, o.pente || 2.4, 0, H + .3, 0, o.ardoise ? T_.ardoise : T_.tuiles);
  box(.6, 1.6, .6, mat(C.terraClair), w * .28, H + 1.6, -d * .15, g, OW);              // cheminée
  const n = Math.max(1, Math.floor(w / 2.1)), fz = d / 2;
  for (let k = 1; k < et; k++) for (let i = 0; i < n; i++) { const fx = -w / 2 + w * (i + .5) / n;
    fenetre(g, fx, k * hE + 1.5, fz, { volets: o.volets || '#9db59a', fleurs: k === et - 1 && i % 2 === 0 && !o.balcon }); }
  if (o.balcon) balcon(g, 0, hE + .05, fz, Math.min(w - .6, n * 2.1 - .4));
  // rez-de-chaussée
  if (o.commerce) { const c = o.commerce, vw = w - 2.4;
    const vit = new T.Mesh(new T.PlaneGeometry(vw, 1.9), mat(0xffffff, { map: T_.vitre, roughness: .2, emissive: 0xffc27a, emissiveIntensity: .25 })); vit.position.set(-.6, 1.65, fz + .06); g.add(vit); VITRES.push(vit);
    box(vw + .3, .18, .14, mat(c.cadre || C.brun), -.6, .65, fz + .05, g, OW * .5); box(vw + .3, .18, .14, mat(c.cadre || C.brun), -.6, 2.65, fz + .05, g, OW * .5);
    porte(g, w / 2 - .95, fz, c.cadre || C.brun, 1.1, 2.3);
    const pan = new T.Mesh(new T.PlaneGeometry(w - .6, .8), new T.MeshBasicMaterial({ map: panneau(c.nom, c.fond, c.encre, 1024, 140) })); pan.position.set(0, 3.25, fz + .08); g.add(pan);
    if (c.store) { const st = new T.Mesh(new T.PlaneGeometry(w - .4, 1.5), mat(0xffffff, { map: T_.store(c.store[0], c.store[1]), side: T.DoubleSide })); st.position.set(0, 2.85, fz + .7); st.rotation.x = -1.0; st.castShadow = true; g.add(st);
      const fr = new T.Mesh(new T.PlaneGeometry(w - .4, .3), mat(0xffffff, { map: T_.store(c.store[0], c.store[1]), side: T.DoubleSide })); fr.position.set(0, 2.45, fz + 1.3); g.add(fr); }
  } else { porte(g, o.porteX ?? -w / 4, fz, o.porte || C.brun); fenetre(g, w / 4, 1.6, fz, { volets: o.volets || '#9db59a', fleurs: true }); }
  return g; }

function lampadaire(par, x, z) { const g = new T.Group(); g.position.set(x, 0, z); par.add(g); const fer = mat(0x2f3a36, { roughness: .45, metalness: .4 });
  cyl(.16, .22, .5, fer, 0, .25, 0, g, 12, OW * .6); cyl(.06, .08, 3.6, fer, 0, 2.2, 0, g, 10, OW * .5);
  const lan = cyl(.26, .14, .5, mat(0xfff1c8, { emissive: 0xffc46a, emissiveIntensity: .2 }), 0, 4.15, 0, g, 6, OW * .5); g.userData.lampe = lan;
  cyl(.04, .32, .22, fer, 0, 4.5, 0, g, 6, OW * .5); LAMPES.push(lan); return g; }
const LAMPES = [];
function banc(par, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const b = mat(C.brun), f = mat(0x2f3a36);
  for (let i = 0; i < 3; i++) box(2.2, .08, .16, b, 0, .5, -.2 + i * .2, g, OW * .4); for (let i = 0; i < 2; i++) box(2.2, .14, .06, b, 0, .75 + i * .2, -.36, g, OW * .4);
  [-.9, .9].forEach(s => { box(.08, .5, .5, f, s, .25, 0, g); box(.08, .6, .06, f, s, .8, -.36, g); }); return g; }
function arbre(par, x, z, s = 1, col = 0x86a875) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g);
  cyl(.18, .28, 2.4, mat(C.brun), 0, 1.2, 0, g, 10, OW); [[0, 3.3, 0, 1.5], [.8, 3, .3, 1], [-.7, 3.1, -.2, 1.1], [0, 4.2, .1, 1.05]].forEach(([a, b, c, r], i) => sph(r, toon(i % 2 ? col : 0x9cbd8a), a, b, c, g, 14, OW * 1.2));
  return g; }
function velo(par, x, z, ry, col = C.bleuF) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const n = mat(0x222222), c = toon(col);
  [-.5, .5].forEach(s => { const r = mk(new T.TorusGeometry(.33, .04, 8, 24), n, s, .35, 0, g, 0); });
  const bar = (x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1), m = box(l, .05, .05, c, (x1 + x2) / 2, (y1 + y2) / 2, 0, g); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); };
  bar(-.5, .35, 0, .35); bar(0, .35, -.15, .8); bar(-.15, .8, .4, .8); bar(.4, .8, .5, .35); bar(-.5, .35, -.15, .8); bar(.4, .8, .45, 1.0);
  box(.25, .06, .12, n, -.15, .86, 0, g); box(.06, .06, .5, n, .45, 1.02, 0, g); box(.45, .3, .35, toon(0xb98a5e), .55, .78, 0, g, OW * .5); return g; }
function voiture(par, x, z, ry, col) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const c = toon(col);
  rbox(3.4, .8, 1.7, .25, c, 0, .7, 0, g, OW); rbox(2.0, .7, 1.5, .3, c, -.2, 1.35, 0, g, OW);
  const vi = mat(0x2e4a6a, { roughness: .2 }); box(1.7, .5, 1.52, vi, -.2, 1.38, 0, g); box(.05, .55, 1.4, mat(0xcfe4f5, { roughness: .15 }), .82, 1.36, 0, g);
  [[-1.1, .85], [1.1, .85], [-1.1, -.85], [1.1, -.85]].forEach(([a, b]) => { const r = cyl(.32, .32, .22, mat(0x222222), a, .32, b, g, 16, OW * .6); r.rotation.x = Math.PI / 2; cyl(.16, .16, .24, mat(0xd8d8d8), a, .32, b, g, 12).rotation.x = Math.PI / 2; });
  [-1, 1].forEach(s => { sph(.12, mat(0xfff6d8, { emissive: 0xffe2a0, emissiveIntensity: .3 }), 1.7, .8, s * .55, g, 8); box(.06, .14, .3, mat(0xc83a3a), -1.72, .85, s * .6, g); });
  return g; }

// fontaine (centre de la place) — eau animée
function fontaine(par) { const g = new T.Group(); par.add(g); const pierre = mat(C.beige), pierre2 = mat(0xd9c7a6);
  cyl(3.0, 3.2, .7, pierre, 0, .35, 0, g, 40, OW); cyl(2.7, 2.7, .72, mat(0x6f97c4), 0, .38, 0, g, 40); // bassin + eau
  const eau = mk(new T.CircleGeometry(2.7, 48), mat(0x9cc8ec, { roughness: .1, metalness: .1, emissive: 0x3d6f9a, emissiveIntensity: .15 }), 0, .72, 0, g); eau.rotation.x = -Math.PI / 2;
  cyl(.35, .5, 2.2, pierre2, 0, 1.6, 0, g, 16, OW); cyl(1.1, .5, .4, pierre, 0, 2.7, 0, g, 24, OW); sph(.3, pierre2, 0, 3.1, 0, g, 12, OW);
  const jets = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, j = new T.Mesh(new T.TorusGeometry(.7, .045, 6, 16, Math.PI * .55), new T.MeshBasicMaterial({ color: 0xd8efff, transparent: true, opacity: .8 }));
    j.position.set(Math.cos(a) * 1.15, 2.1, Math.sin(a) * 1.15); j.rotation.set(0, -a, Math.PI * .2); g.add(j); jets.push(j); }
  const ronds = []; for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.RingGeometry(.9, 1.0, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); r.rotation.x = -Math.PI / 2; r.position.y = .74; g.add(r); ronds.push(r); }
  g.userData.animer = (t) => { ronds.forEach((r, i) => { const k = (t * .5 + i / 3) % 1; r.scale.setScalar(1 + k * 1.5); r.material.opacity = .5 * (1 - k); }); jets.forEach((j, i) => j.scale.setScalar(1 + Math.sin(t * 9 + i) * .04)); };
  return g; }

// mairie avec horloge (côté nord)
function mairie(par) { const g = new T.Group(); g.position.set(0, 0, -19); par.add(g); const T_ = textures();
  box(18, 9, 7, mat(C.creme, { map: T_.crepi }), 0, 4.5, 0, g, OW); box(18.2, .9, 7.2, mat(C.beige), 0, .45, 0, g, OW * .6);
  box(18.6, .4, 7.6, mat(C.beige), 0, 9.2, 0, g, OW * .6); toitPignon(g, 18, 7, 2.8, 0, 9.4, 0, T_.ardoise);
  for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; if (Math.abs(x) < 2) continue; fenetre(g, x, 6.3, 3.5, { volets: '#a9c8e8', w: 1.2, h: 2 }); fenetre(g, x, 2.5, 3.5, { w: 1.2, h: 2 }); }
  for (const x of [-2.2, -.75, .75, 2.2]) cyl(.32, .36, 5.2, mat(C.blanc), x, 3.5, 4.2, g, 16, OW);   // colonnes
  box(6, .5, 2, mat(C.blanc), 0, 6.3, 4.2, g, OW * .6); porte(g, 0, 3.55, C.bleuF, 1.8, 3);
  for (let k = 0; k < 3; k++) box(7 - k * .6, .25, 1.2 - k * .3, mat(C.beige), 0, .12 + k * .25, 5.2 - k * .3, g, OW * .4); // marches
  const pan = new T.Mesh(new T.PlaneGeometry(5, .9), new T.MeshBasicMaterial({ map: panneau('MAIRIE', '#f6efe0', '#4e2f1c', 1024, 180, '900 1px MS', '#c8643c') })); pan.position.set(0, 7.2, 3.56); g.add(pan);
  // tour de l'horloge
  box(4.2, 7, 4.2, mat(C.creme, { map: T_.crepi }), 0, 12.5, -.5, g, OW); box(4.6, .4, 4.6, mat(C.beige), 0, 16.1, -.5, g, OW * .6);
  const pyr = mk(new T.ConeGeometry(3.4, 3.4, 4), mat(0xffffff, { map: T_.ardoise }), 0, 18, -.5, g, OW); pyr.rotation.y = Math.PI / 4;
  cyl(.05, .05, 2.2, mat(0x2f3a36), 0, 20.6, -.5, g, 6);
  const drapeau = new T.Mesh(new T.PlaneGeometry(1.4, .9, 10, 2), toon(C.terracotta, { side: T.DoubleSide })); drapeau.position.set(.72, 21.2, -.5); g.add(drapeau);
  const cadran = canvasTex(512, 512, (c) => { c.fillStyle = '#fdfaf2'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.lineWidth = 22; c.strokeStyle = '#4e2f1c'; c.stroke();
    c.fillStyle = '#4e2f1c'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.save(); c.translate(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); c.rotate(a); c.fillRect(-7, -22, 14, i % 3 ? 30 : 48); c.restore(); } });
  const cd = new T.Mesh(new T.CircleGeometry(1.5, 40), new T.MeshBasicMaterial({ map: cadran })); cd.position.set(0, 13.5, 1.62); g.add(cd); encre(cd, .05);
  const ai = (l, w) => { const pv = new T.Group(); pv.position.set(0, 13.5, 1.66); g.add(pv); const m = new T.Mesh(new T.BoxGeometry(w, l, .04), new T.MeshBasicMaterial({ color: 0x2a1c18 })); m.position.y = l / 2 - .1; pv.add(m); return pv; };
  const h = ai(.85, .12), m = ai(1.25, .08);
  g.userData.heure = (hh, mm) => { m.rotation.z = -mm / 60 * Math.PI * 2; h.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2; };
  g.userData.animer = (t) => { const P = drapeau.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + .7; P.setZ(i, Math.sin(x * 4 - t * 6) * .12 * x); } P.needsUpdate = true; };
  g.userData.heure(10, 10); return g; }

// terrasse de café
function terrasse(par, x, z) { const g = new T.Group(); g.position.set(x, 0, z); par.add(g);
  for (let i = 0; i < 2; i++) { const tz = i * 3.2; cyl(.5, .5, .06, mat(C.blanc), 0, 1.0, tz, g, 20, OW * .5); cyl(.05, .05, 1, mat(0x2f3a36), 0, .5, tz, g, 8);
    [-1, 1].forEach(s => { const ch = new T.Group(); ch.position.set(s * .85, 0, tz); g.add(ch); box(.5, .06, .5, mat(C.saugeF), 0, .55, 0, ch, OW * .4); box(.06, .5, .5, mat(C.saugeF), s * .25, .82, 0, ch, OW * .4); [-1, 1].forEach(a => [-1, 1].forEach(b => box(.04, .55, .04, mat(0x2f3a36), a * .2, .27, b * .2, ch))); });
    cyl(.03, .03, 2.6, mat(C.blanc), 0, 1.6, tz, g, 6); const pa = mk(new T.ConeGeometry(1.4, .6, 8, 1, true), toon(i ? C.creme : C.sauge, { side: T.DoubleSide }), 0, 2.9, tz, g, OW * .6);
    cyl(.12, .12, .14, mat(C.blanc), .15, 1.1, tz, g, 10); }
  return g; }

// vitrine de boulangerie : pains et croissants sur des étagères (visibles à travers la vitre)
function etalage(par, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); par.add(g);
  box(3, .08, .5, mat(C.brun), 0, 0, 0, g); box(3, .08, .5, mat(C.brun), 0, .6, 0, g);
  for (let i = 0; i < 6; i++) { const b = mk(new T.CapsuleGeometry(.09, .5, 4, 10), toon(0xd99a4e), -1.2 + i * .48, .12, 0, g, .015); b.rotation.z = Math.PI / 2 + .2; }
  for (let i = 0; i < 6; i++) { const c = mk(new T.TorusGeometry(.12, .07, 8, 14, Math.PI * 1.2), toon(0xe0a85a), -1.2 + i * .48, .72, 0, g, .015); c.rotation.x = -Math.PI / 2; }
  return g; }

export function creerVille(par: T.Object3D) {
  const V: any = { lampes: LAMPES, vitres: VITRES, animes: [] }; const T_ = textures(); const g = new T.Group(); par.add(g); V.g = g;
  // sol : place pavée, rues, trottoirs, herbe autour
  const herbe = new T.Mesh(new T.PlaneGeometry(400, 400), mat(0xffffff, { map: T_.herbe })); herbe.rotation.x = -Math.PI / 2; herbe.position.y = -.02; herbe.receiveShadow = true; g.add(herbe);
  const pav = new T.Mesh(new T.PlaneGeometry(90, 90), mat(0xffffff, { map: T_.pav })); pav.rotation.x = -Math.PI / 2; pav.receiveShadow = true; g.add(pav); T_.pav.repeat.set(48, 48);
  const bord = (x, z, w, d) => box(w, .2, d, mat(C.beige), x, .1, z, g, OW * .4);
  bord(0, -14.5, 30, .5); bord(0, 14.5, 30, .5); bord(-14.5, 0, .5, 30); bord(14.5, 0, .5, 30); // bordure de la place
  // parc (coin sud-est de la place)
  const parc = new T.Mesh(new T.PlaneGeometry(10, 8), mat(0xffffff, { map: T_.herbe })); parc.rotation.x = -Math.PI / 2; parc.position.set(7.5, .03, 9); g.add(parc);
  box(10.2, .35, .3, toon(C.saugeF), 7.5, .17, 5, g, OW * .5); box(.3, .35, 8, toon(C.saugeF), 2.5, .17, 9, g, OW * .5);
  arbre(g, 5, 8, .9); arbre(g, 10, 11, 1.1); arbre(g, 11, 6.8, .8, 0x6f8f6c); banc(g, 7.2, 12.2, Math.PI); banc(g, 4.2, 11.6, Math.PI * .75);
  for (let i = 0; i < 14; i++) sph(.16, toon([0xe8566b, 0xffd23f, 0xff8fb0, 0xfdfaf2, 0xa9c8e8][i % 5]), 3.2 + rnd(i) * 9, .14, 5.6 + rnd(i * 3) * .6, g, 8);
  V.fontaine = fontaine(g); V.animes.push(V.fontaine);
  V.mairie = mairie(g); V.animes.push(V.mairie);
  // côté est : boulangerie (Inès) + café
  V.boulangerie = maison(g, { x: 19, z: -6, ry: -Math.PI / 2, w: 8, d: 7, etages: 3, col: 0xf3dfc0, volets: '#a9c8e8', balcon: true,
    commerce: { nom: 'BOULANGERIE', fond: '#f6efe0', encre: '#7a4a2a', cadre: 0x7a4a2a, store: ['#c8643c', '#f6efe0'] } });
  etalage(V.boulangerie, -.8, 1.2, 2.6);
  V.cafe = maison(g, { x: 19, z: 4, ry: -Math.PI / 2, w: 7, d: 7, etages: 3, col: 0xe7c9a9, volets: '#6f8f6c', pente: 2.8,
    commerce: { nom: 'CAFÉ DE LA PLACE', fond: '#6f8f6c', encre: '#f6efe0', cadre: 0x4e2f1c, store: ['#6f8f6c', '#f6efe0'] } });
  V.terrasse = terrasse(g, 12.6, 2.4);
  // côté ouest : pharmacie + bureau de poste
  V.pharmacie = maison(g, { x: -19, z: -6, ry: Math.PI / 2, w: 7, d: 7, etages: 3, col: 0xf6efe0, volets: '#9db59a',
    commerce: { nom: 'PHARMACIE', fond: '#f6efe0', encre: '#3f8a5a', cadre: 0x3f8a5a } });
  { const cr = new T.Group(); cr.position.set(-15.2, 4.4, -3.4); cr.rotation.y = Math.PI / 2; g.add(cr); const vm = mat(0x3fbf6a, { emissive: 0x2fbf5a, emissiveIntensity: .6 });
    box(.9, .3, .14, vm, 0, 0, .3, cr, OW * .5); box(.3, .9, .14, vm, 0, 0, .3, cr, OW * .5); box(.08, .08, .5, mat(0x2f3a36), 0, 0, 0, cr); V.croix = vm; }
  V.poste = maison(g, { x: -19, z: 4, ry: Math.PI / 2, w: 7, d: 7, etages: 2, col: 0xe9d9bd, volets: '#a9c8e8', balcon: true,
    commerce: { nom: 'BUREAU DE POSTE', fond: '#a9c8e8', encre: '#2f3a5a', cadre: 0x2f3a5a } });
  { const bal = new T.Group(); bal.position.set(-14.2, 0, 7.6); g.add(bal); cyl(.08, .08, 1, mat(0x2f3a36), 0, .5, 0, bal, 8); rbox(.6, .7, .45, .1, toon(0xffd23f), 0, 1.3, 0, bal, OW * .6); box(.4, .05, .05, mat(0x2f3a36), 0, 1.45, .24, bal); }
  // coins nord : maisons d'habitation (balcons, volets)
  maison(g, { x: -14, z: -19, w: 7, d: 6, etages: 3, col: 0xf0d3b8, volets: '#6f8f6c', balcon: true });
  maison(g, { x: 14, z: -19, w: 7, d: 6, etages: 4, col: 0xe8e0cc, volets: '#c8643c', balcon: true, pente: 2 });
  // sud : la rue (route) puis la rangée de maisons — celle de Kaï est la bleue pastel (porte terracotta)
  const route = new T.Mesh(new T.PlaneGeometry(90, 7), mat(0x8a8478)); route.rotation.x = -Math.PI / 2; route.position.set(0, .02, 19); route.receiveShadow = true; g.add(route);
  for (let i = -10; i <= 10; i++) box(1.6, .01, .18, mat(0xf6efe0), i * 4, .035, 19, g);
  box(90, .22, 2.2, mat(C.beige), 0, .11, 23.6, g, OW * .4);
  V.maisonKai = maison(g, { x: -4, z: 28, ry: Math.PI, w: 6, d: 6, etages: 3, col: 0xbfd6ec, volets: '#f6efe0', balcon: true, porte: C.terracotta });
  maison(g, { x: 3, z: 28, ry: Math.PI, w: 6, d: 6, etages: 2, col: 0xf3dfc0, volets: '#9db59a' });
  maison(g, { x: -11, z: 28, ry: Math.PI, w: 6, d: 6, etages: 3, col: 0xe9b3a3, volets: '#f6efe0', pente: 2.8 });
  maison(g, { x: 10, z: 28, ry: Math.PI, w: 6, d: 6, etages: 3, col: 0xf6efe0, volets: '#c8643c', balcon: true });
  // arrière-plan : seconde rangée + collines douces (profondeur de diorama)
  for (let i = 0; i < 8; i++) maison(g, { x: -35 + i * 10, z: -30 - (i % 2) * 3, w: 7, d: 6, etages: 2 + (i % 3), col: [0xf0d3b8, 0xe8e0cc, 0xbfd6ec, 0xf3dfc0][i % 4], volets: ['#9db59a', '#c8643c', '#f6efe0'][i % 3] });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) maison(g, { x: s * 30, z: -20 + i * 9, ry: -s * Math.PI / 2, w: 7, d: 6, etages: 2 + (i % 2), col: [0xe7c9a9, 0xf6efe0, 0xe9b3a3, 0xbfd6ec][i], volets: ['#6f8f6c', '#a9c8e8'][i % 2] });
  for (let i = 0; i < 9; i++) { const a = -1.3 + i * .33, r = 95 + rnd(i) * 20; const c = mk(new T.SphereGeometry(22 + rnd(i * 2) * 12, 20, 12), toon([0x9db59a, 0x86a875, 0xaac49a][i % 3]), Math.sin(a) * r, -8, -Math.cos(a) * r, g); c.scale.y = .55; }
  for (let i = 0; i < 12; i++) arbre(g, -40 + i * 7 + rnd(i) * 2, -40 - rnd(i * 3) * 6, 1.1 + rnd(i) * .4, [0x86a875, 0x6f8f6c][i % 2]);
  // mobilier : lampadaires, bancs, vélos, voitures, panneaux
  for (const [x, z] of [[-13, -13], [13, -13], [-13, 13], [13, 13], [-13, 0], [13, -2.5], [-8, 22.8], [6, 22.8]]) lampadaire(g, x, z);
  banc(g, -6, -11, 0); banc(g, 6, -11, 0); banc(g, -11.5, 9, Math.PI / 2);
  velo(g, 15.6, -1.6, Math.PI / 2, C.terracotta); velo(g, 15.6, -.6, Math.PI / 2, C.bleuF); velo(g, -15.3, 9.5, -Math.PI / 2, C.saugeF);
  voiture(g, -14, 20.8, 0, 0xc8643c); voiture(g, 9, 17.2, Math.PI, 0xa9c8e8); voiture(g, 24, 20.8, 0, 0xe3b35a);
  { const p = new T.Group(); p.position.set(-14.2, 0, 15.2); g.add(p); cyl(.05, .05, 2.6, mat(0x9a9a9a), 0, 1.3, 0, p, 8);
    const pl = new T.Mesh(new T.PlaneGeometry(1.8, .5), new T.MeshBasicMaterial({ map: panneau('Place de la Fontaine', '#2f5fa0', '#ffffff', 1024, 260, '900 1px MS', '#ffffff'), side: T.DoubleSide })); pl.position.set(0, 2.5, 0); pl.rotation.y = Math.PI / 4; p.add(pl);
    const pp = new T.Mesh(new T.CircleGeometry(.4, 24), new T.MeshBasicMaterial({ map: canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.lineWidth = 14; c.strokeStyle = '#d83a3a'; c.stroke(); c.fillStyle = '#222'; c.font = '900 52px MS'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('30', 64, 68); }), side: T.DoubleSide })); pp.position.set(0, 1.9, 0); pp.rotation.y = Math.PI / 4; p.add(pp); }
  // guirlandes de fanions + guirlandes lumineuses au-dessus de la place
  const fan = (a, b, n, creux, cols) => { const gg = new T.Group(); g.add(gg); const A = new T.Vector3(...a), B = new T.Vector3(...b); const pts = [];
    for (let i = 0; i <= 40; i++) { const k = i / 40, p = A.clone().lerp(B, k); p.y -= Math.sin(Math.PI * k) * creux; pts.push(p); }
    const fil = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .02, 4), mat(0x3a3a3a)); gg.add(fil);
    for (let i = 1; i < n; i++) { const k = i / n, p = A.clone().lerp(B, k); p.y -= Math.sin(Math.PI * k) * creux; const sh = new T.Shape(); sh.moveTo(-.22, 0); sh.lineTo(.22, 0); sh.lineTo(0, -.5);
      const f = new T.Mesh(new T.ShapeGeometry(sh), mat(cols[i % cols.length], { side: T.DoubleSide, roughness: .7 })); f.position.copy(p); f.lookAt(p.clone().add(new T.Vector3(-(B.z - A.z), 0, B.x - A.x))); f.castShadow = true; gg.add(f); } return gg; };
  const FAN = [0xe8433a, 0xffc93c, 0x3aa0e8, 0x4fc36b, 0xff8a3c, 0xf6efe0];
  fan([-14.5, 7.5, -15.5], [14.5, 7.5, -15.5], 26, 1.4, FAN); fan([-15.5, 6.5, -6], [15.5, 6.5, 4], 28, 1.6, FAN); fan([-15.5, 6.5, 4], [15.5, 6.5, -6], 28, 1.6, FAN.slice().reverse());
  V.ampoules = []; { const A = new T.Vector3(-15.5, 5.6, 9), B = new T.Vector3(15.5, 5.6, 9); for (let i = 0; i <= 30; i++) { const k = i / 30, p = A.clone().lerp(B, k); p.y -= Math.sin(Math.PI * k) * 1.2;
    const am = new T.Mesh(new T.SphereGeometry(.09, 8, 6), mat(0xfff1c0, { emissive: 0xffc46a, emissiveIntensity: .3 })); am.position.copy(p); g.add(am); V.lampes.push(am); } }
  // podium rond rouge au centre-sud de la place (scène de danse, comme dans les références)
  { const pd = cyl(2.6, 2.6, .12, mat(0xd8402f, { roughness: .5 }), -4.5, .06, 7, g, 48); cyl(1.4, 1.4, .125, mat(0xf2c14e, { roughness: .5 }), -4.5, .065, 7, g, 40); }
  V.animer = (t) => V.animes.forEach(a => a.userData.animer && a.userData.animer(t));
  V.heure = (h, m) => V.mairie.userData.heure(h, m);
  return V;
}

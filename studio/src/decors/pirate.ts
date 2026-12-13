// @ts-nocheck
// DÉCORS « PIRATES » (anime cel-shading, univers ORIGINAL) :
//  ZONE OCÉAN (x 0)   : navire de Kaï très détaillé (coque, pont en lattes, 2 mâts, voiles bombées, vigie, haubans, canons, tonneaux, gouvernail, cabine arrière,
//                       figure de proue poisson-épée, drapeau ORIGINAL : crâne en bonnet de nuit), mer animée, mode TEMPÊTE (vagues, pluie, ciel noir), navire rival (voiles noires).
//  ZONE ÎLE (x 300)   : plage de sable, palmiers, rocher-crâne, jungle, coquillages, étoiles de mer, crabes, coffre au trésor (couvercle articulé, lueur), navire au mouillage.
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0, o = {}) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .03) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 14, ew = .03) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .03, seg = 18) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const cone = (par, r, h, c, x, y, z, seg = 10, ew = .03) => M(new T.ConeGeometry(r, h, seg), c, x, y, z, par, ew);
const lum = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false });
// corde / barre entre deux points
const V = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
function lien(par, a, b, r, c, ew = 0) { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B); const m = cyl(par, r, r, L, c, 0, 0, 0, 5, ew); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, V.copy(B).sub(A).normalize()); return m; }
function ciel(par, haut, bas, nuit = 0) { const t = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, haut); gr.addColorStop(.55, bas); gr.addColorStop(1, bas); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  if (nuit) { g.fillStyle = 'rgba(20,20,30,.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(rnd(i) * 512, 60 + rnd(i * 3) * 200, 60 + rnd(i * 5) * 90, 14 + rnd(i * 7) * 20, 0, 0, 6.3); g.fill(); } } });
  const m = new T.Mesh(new T.SphereGeometry(280, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, toneMapped: false })); par.add(m); return m; }
function nuage(par, x, y, z, s, c = 0xffffff) { const g = grp(par, x, y, z); g.scale.setScalar(s); [[0, 0, 0, 3], [3.2, -.6, 0, 2.3], [-3.1, -.7, .4, 2.2], [1.3, 1.7, 0, 2.2], [-1.5, 1.2, .3, 1.8]].forEach(([a, b, d, r]) => sph(g, r, c, a, b, d, 1, .85, 1, .12, 14)); return g; }

// drapeau ORIGINAL : crâne souriant coiffé d'un bonnet de nuit à pompon + « Z » (l'équipage qui cherche le sommeil)
let DRAP; export function texDrapeau() { return DRAP || (DRAP = canvasTex(512, 340, (g) => { g.fillStyle = '#16161c'; g.fillRect(0, 0, 512, 340); g.fillStyle = '#f6f2e6'; g.strokeStyle = '#f6f2e6';
  g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(150, 280); g.lineTo(362, 120); g.moveTo(150, 120); g.lineTo(362, 280); g.stroke(); // os croisés
  [[150, 120], [362, 120], [150, 280], [362, 280]].forEach(([x, y]) => { g.beginPath(); g.arc(x - 10, y - 8, 17, 0, 6.3); g.arc(x + 10, y + 8, 17, 0, 6.3); g.fill(); });
  g.beginPath(); g.ellipse(256, 190, 82, 76, 0, 0, 6.3); g.fill(); g.fillRect(212, 230, 88, 54); // crâne
  g.fillStyle = '#16161c'; [[222, 188], [290, 188]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 22, 25, 0, 0, 6.3); g.fill(); }); g.beginPath(); g.moveTo(256, 212); g.lineTo(244, 236); g.lineTo(268, 236); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#16161c'; g.beginPath(); g.arc(256, 238, 34, .2, Math.PI - .2); g.stroke(); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(256 + i * 13, 262); g.lineTo(256 + i * 13, 278); g.stroke(); }
  g.fillStyle = '#3a6ad8'; g.beginPath(); g.moveTo(174, 150); g.quadraticCurveTo(250, 40, 380, 70); g.lineTo(338, 150); g.fill(); g.fillStyle = '#f6f2e6'; g.beginPath(); g.arc(386, 72, 20, 0, 6.3); g.fill(); g.fillRect(170, 138, 176, 22); // bonnet de nuit
  g.font = '900 64px Arial'; g.fillText('Z', 410, 200); g.font = '900 44px Arial'; g.fillText('z', 446, 150); })); }
function planches(c1, c2) { return canvasTex(512, 512, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 512, 512); g.strokeStyle = c2; g.lineWidth = 3; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 512); g.stroke(); }
  for (let i = 0; i < 40; i++) { const x = Math.floor(rnd(i) * 16) * 32, y = rnd(i * 3) * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y); g.stroke(); g.fillStyle = c2; g.fillRect(x + 4, y + 5, 3, 3); g.fillRect(x + 25, y + 5, 3, 3); } }); }

// ---------- NAVIRE (proue vers -z, pont à y 0 en local) ----------
export function navire(par, o: any = {}) { const N = grp(par); const S: any = { g: N }; const coqueC = o.coque ?? 0x8a5432, bandeC = o.bande ?? 0xe8b83a, voileC = o.voile ?? 0xfff3d8;
  // coque façonnée : effilée à la proue, arrondie en dessous, relevée aux deux bouts
  const geo = new T.BoxGeometry(5.2, 3, 17, 10, 6, 34), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const b = Math.max(0, (-z - 2.5) / 6), ar = Math.max(0, (z - 6) / 2.5);
    x *= (1 - Math.pow(b, 1.6) * .95) * (1 - ar * .18); if (y < 0) x *= .62 + (y + 1.5) / 1.5 * .38; y += (b * b) * 1.4 + ar * .5; if (y < -1.2) y = -1.2 + (y + 1.2) * .5; P.setXYZ(i, x, y, z); }
  geo.computeVertexNormals(); const coque = M(geo, coqueC, 0, -1.5, 0, N, .07);
  const bgeo = geo.clone(); const bande = M(bgeo, bandeC, 0, -1.5, 0, N, 0); bande.scale.set(1.012, .12, 1.004); bande.position.y = -.35; // liseré doré
  for (let k = 0; k < 2; k++) { const b2 = M(geo.clone(), new T.Color(coqueC).multiplyScalar(.78).getHex(), 0, -1.5, 0, N, 0); b2.scale.set(1.008, .05, 1.002); b2.position.y = -1.05 - k * .55; } // préceintes
  // pont en lattes
  const pont = new T.Mesh(new T.PlaneGeometry(4.6, 15.5), new T.MeshToonMaterial({ map: planches('#c89a62', '#8a6038') })); pont.rotation.x = -Math.PI / 2; pont.position.set(0, .02, .6); pont.receiveShadow = true; N.add(pont); pont.material.map.repeat.set(1, 3); pont.material.map.wrapS = pont.material.map.wrapT = T.RepeatWrapping;
  // bastingage : poteaux + main courante des deux côtés
  for (const s of [-1, 1]) { const pts = []; for (let z = -6.5; z <= 7.8; z += .75) { const b = Math.max(0, (-z - 2.5) / 6); const x = s * 2.45 * (1 - Math.pow(b, 1.6) * .95); pts.push([x, z]); cyl(N, .045, .05, .9, 0xe8d8b0, x, .45 + b * b * 1.4, z, 6, .02); }
    for (let i = 0; i < pts.length - 1; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[i + 1]; const y1 = .92 + Math.pow(Math.max(0, (-z1 - 2.5) / 6), 2) * 1.4, y2 = .92 + Math.pow(Math.max(0, (-z2 - 2.5) / 6), 2) * 1.4; lien(N, [x1, y1, z1], [x2, y2, z2], .06, 0x8a5432, .02); } }
  // canons (sabords) de chaque côté
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = -1.5 + i * 2.6; const cn = cyl(N, .13, .17, 1.0, 0x2a2a30, s * 2.55, -.55, z, 12, .03); cn.rotation.z = Math.PI / 2; box(N, .05, .55, .55, 0x3a2414, s * 2.56, -.55, z, .02); }
  // mât principal + vigie + vergues + voiles bombées
  const voile = (w, h, y, z, k = .5) => { const g2 = new T.PlaneGeometry(w, h, 10, 8), PP = g2.attributes.position; for (let i = 0; i < PP.count; i++) { const x = PP.getX(i), yy = PP.getY(i); PP.setZ(i, -k * (1 - (x / (w / 2)) ** 2) * (1 - (yy / (h / 2)) ** 2 * .5)); } g2.computeVertexNormals();
    const tex = canvasTex(256, 256, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 5; i++) g.fillRect(i * 52 + 24, 0, 4, 256); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, 256, 8); g.fillRect(0, 248, 256, 8); });
    const v = M(g2, new T.MeshToonMaterial({ color: voileC, map: tex, side: T.DoubleSide }), 0, y, z, N, 0); return v; };
  S.mats = [[0, 15, .22], [4.6, 11, .17]].map(([z, h, r], j) => { cyl(N, r, r * 1.25, h, 0x7a4a2a, 0, h / 2, z, 12, .04); const v1 = voile(5.2 - j, 3.6 - j * .4, h * .42 + 1, z - .35, .8), v2 = voile(4.4 - j, 3.0 - j * .3, h * .7 + .6, z - .3, .7);
    [h * .42 + 2.9 - j * .2, h * .42 - .9, h * .7 + 2.15 - j * .15].forEach((y) => { const vg = cyl(N, .08, .08, 5.6 - j, 0x6a3e22, 0, y, z - .15, 8, .03); vg.rotation.z = Math.PI / 2; }); return { v1, v2 }; });
  const nid = grp(N, 0, 11.2, 0); cyl(nid, .75, .6, .55, 0x8a5432, 0, 0, 0, 16, .04); cyl(nid, .78, .78, .08, 0x6a3e22, 0, .3, 0, 16, .02); S.nid = nid; // vigie
  // drapeau
  const fl = new T.PlaneGeometry(1.8, 1.2, 10, 4); S.drapeau = M(fl, new T.MeshToonMaterial({ map: o.drapeau === false ? null : texDrapeau(), color: o.drapeau === false ? 0x1a1a1a : 0xffffff, side: T.DoubleSide }), 0, 14.4, .9, N, 0); S.drapeau.rotation.y = Math.PI / 2;
  // haubans (cordes du mât vers les bords) + échelles de corde
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) lien(N, [s * .2, 10.8, 0], [s * 2.4, .95, -1.2 + i * .8], .022, 0x5a4028);
  lien(N, [0, 14.8, 0], [0, 4.5, -10.2], .025, 0x5a4028); lien(N, [0, 10.8, 4.6], [0, 14.2, 0], .025, 0x5a4028);
  // beaupré + figure de proue « poisson-épée » ORIGINALE
  const bp = lien(N, [0, 1.6, -8.2], [0, 3.6, -12.2], .12, 0x7a4a2a, .03);
  const fig = grp(N, 0, 1.3, -8.9); sph(fig, .55, 0x4a8ad8, 0, 0, 0, .8, .9, 1.5, .04); sph(fig, .4, 0xe8f0ff, 0, -.18, -.15, .7, .6, 1.3, 0); const ep = cone(fig, .12, 2.2, 0xd8e4ef, 0, .05, -1.7, 8, .03); ep.rotation.x = -Math.PI / 2;
  [-1, 1].forEach((s) => { sph(fig, .13, 0xffffff, s * .3, .15, -.45, 1, 1, .6, .02); sph(fig, .07, 0x111111, s * .35, .15, -.5, 1, 1, .5, 0); const ai = cone(fig, .28, .6, 0x3a6ab8, s * .45, .2, .3, 4, .03); ai.rotation.z = s * 1.2; });
  // cabine arrière (gaillard) avec fenêtres éclairées, escalier, gouvernail, lanternes
  box(N, 4.4, 1.9, 2.8, 0x9a6038, 0, .95, 6.9, .05); box(N, 4.6, .22, 3.0, 0x6a3e22, 0, 1.96, 6.9, .03); const porte = box(N, .8, 1.3, .06, 0x5a3418, 0, .66, 5.47, .02);
  S.fenetres = [-1.4, 1.4].map((x) => { const f = new T.Mesh(new T.PlaneGeometry(.6, .5), lum(0xffd27a)); f.position.set(x, 1.15, 5.48); f.rotation.y = Math.PI; N.add(f); box(N, .7, .06, .06, 0x5a3418, x, 1.15, 5.47, 0); return f; });
  for (let i = 0; i < 4; i++) box(N, 1.2, .1, .32, 0x8a5432, 1.6, .15 + i * .44, 5.25 - i * .3, .02); // escalier
  const gv = grp(N, 0, 3.0, 7.6); const roue = new T.Mesh(new T.TorusGeometry(.55, .06, 8, 28), toon(0x6a3e22)); gv.add(roue); encre(roue, .02); for (let i = 0; i < 8; i++) { const r = cyl(gv, .03, .03, 1.5, 0x8a5432, 0, 0, 0, 5, .01); r.rotation.z = i * Math.PI / 8; } cyl(gv, .12, .12, .2, 0xd8b03a, 0, 0, 0, 10, .02).rotation.x = Math.PI / 2; cyl(N, .12, .15, 1.0, 0x6a3e22, 0, 2.4, 7.6, 8, .02); S.gouvernail = gv;
  S.lanternes = [[-2.1, 7.9], [2.1, 7.9], [1.7, -3.6]].map(([x, z]) => { const l = grp(N, x, 2.3 + (z < 0 ? -1.0 : 0), z); box(l, .26, .34, .26, 0x2a2a2a, 0, 0, 0, .015); const v = new T.Mesh(new T.BoxGeometry(.2, .26, .2), lum(0xffc860)); l.add(v); cone(l, .2, .16, 0x2a2a2a, 0, .25, 0, 4, .01); return l; });
  // tonneaux, caisses, cordages enroulés, bouée, ancre
  [[-1.6, -2.6], [-1.2, -3.2], [-1.9, -3.3], [1.6, 3.2], [1.9, 3.8]].forEach(([x, z], i) => { const t = cyl(N, .32, .28, .75, 0x9a6438, x, .38, z, 14, .03); [-.22, .22].forEach((y) => cyl(t, .335, .335, .06, 0x3a3a3a, 0, y, 0, 14, 0)); });
  [[1.5, -2.8, .7], [1.8, -2.0, .55], [-1.7, 3.6, .6]].forEach(([x, z, s]) => { const c = box(N, s, s, s, 0xb88a52, x, s / 2, z, .03); c.rotation.y = rnd(x) * .6; });
  [[.8, -4.6], [-.9, 2.4]].forEach(([x, z]) => { for (let k = 0; k < 3; k++) { const r = new T.Mesh(new T.TorusGeometry(.3 - k * .06, .045, 6, 20), toon(0xd8c08a)); r.rotation.x = Math.PI / 2; r.position.set(x, .05 + k * .07, z); N.add(r); } });
  const bouee = new T.Mesh(new T.TorusGeometry(.38, .1, 10, 24), toon(0xf6f2ea)); bouee.position.set(-2.32, .5, 1.6); bouee.rotation.y = Math.PI / 2; N.add(bouee); encre(bouee, .02); for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.TorusGeometry(.38, .105, 10, 3, .5), toon(0xe8342a)); b.rotation.set(0, Math.PI / 2, i * Math.PI / 2); b.position.copy(bouee.position); N.add(b); }
  const an = grp(N, 2.2, -.6, -6.4); cyl(an, .06, .06, 1.2, 0x3a3a3a, 0, 0, 0, 6, .02); const ab = new T.Mesh(new T.TorusGeometry(.4, .07, 6, 16, Math.PI), toon(0x3a3a3a)); ab.position.y = -.5; ab.rotation.z = Math.PI; an.add(ab);
  S.animer = (t, k = 0) => { N.rotation.z = Math.sin(t * .9) * (.03 + k * .1); N.rotation.x = Math.sin(t * .7 + 1) * (.015 + k * .06); N.position.y = Math.sin(t * 1.1) * (.15 + k * .6);
    S.drapeau.geometry.attributes.position.array.forEach((_, i, a) => { if (i % 3 === 2) { const x = a[i - 2]; a[i] = Math.sin(x * 3 - t * (6 + k * 6)) * .12 * (x + .9); } }); S.drapeau.geometry.attributes.position.needsUpdate = true; };
  return S; }

// ---------- palmier ----------
function palmier(par, x, z, s = 1, inc = .3, seed = 1) { const g = grp(par, x, 0, z); g.scale.setScalar(s); let px = 0, py = 0; const segs = 9;
  for (let i = 0; i < segs; i++) { const k = i / segs, dx = Math.sin(k * 1.6) * inc * .9; const r = .32 - k * .14; const c = cyl(g, r, r + .03, .85, i % 2 ? 0x9a7048 : 0x8a6038, px + dx, py + .42, 0, 9, .03); c.rotation.z = -dx * .9; px += dx; py += .8; }
  const top = grp(g, px, py, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + seed; const f = grp(top, 0, 0, 0); f.rotation.y = a; const fg = new T.PlaneGeometry(.9, 3.4, 2, 8), P = fg.attributes.position;
    for (let j = 0; j < P.count; j++) { const yy = P.getY(j) + 1.7, xx = P.getX(j); P.setX(j, xx * (1 - Math.abs(yy - 1.7) / 2.2)); P.setZ(j, -yy * yy * .12); P.setY(j, yy); } fg.computeVertexNormals();
    const fe = M(fg, new T.MeshToonMaterial({ color: i % 2 ? 0x3fae48 : 0x4fc05a, side: T.DoubleSide }), 0, 0, 0, f, 0); fe.rotation.x = -1.15; }
  [[.2, 0], [-.15, .15], [0, -.2]].forEach(([a, b]) => sph(top, .2, 0x6a4a22, a, -.25, b, 1, 1, 1, .02, 10)); return g; }

// ---------- ZONES ----------
function merTex(c1, c2) { return canvasTex(512, 512, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 512, 512); g.strokeStyle = c2; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = rnd(i) * 512, y = rnd(i * 3) * 512, w = 20 + rnd(i * 5) * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 8, x + w, y); g.stroke(); } }); }
function zoneOcean(par) { const Z = grp(par, 0, 0, 0); const R: any = { g: Z };
  R.cielJour = ciel(Z, '#2f86e8', '#c8ecff'); R.cielOrage = ciel(Z, '#1a1f2a', '#4a5560', 1); R.cielOrage.visible = false;
  const mt = merTex('#1f7fd8', 'rgba(255,255,255,.6)'); mt.wrapS = mt.wrapT = T.RepeatWrapping; mt.repeat.set(30, 30);
  const mg = new T.PlaneGeometry(500, 500, 120, 120); R.mer = new T.Mesh(mg, new T.MeshToonMaterial({ map: mt, color: 0xffffff })); R.mer.rotation.x = -Math.PI / 2; R.mer.position.y = -1.6; R.mer.receiveShadow = true; Z.add(R.mer); R.base = Float32Array.from(mg.attributes.position.array);
  R.nav = navire(Z); R.rival = navire(Z, { coque: 0x2a2228, bande: 0xb8282a, voile: 0x2a2a30, drapeau: false }); R.rival.g.visible = false;
  R.nuages = [[-60, 32, -140, 4], [20, 40, -170, 5], [80, 28, -120, 3], [-110, 24, -60, 3], [100, 30, 40, 3.5]].map(([x, y, z, s]) => nuage(Z, x, y, z, s));
  R.nuagesNoirs = Array.from({ length: 9 }, (_, i) => nuage(Z, -120 + i * 30, 26 + rnd(i) * 10, -80 - rnd(i * 2) * 60, 4 + rnd(i * 3) * 2, 0x3a3f4a)); R.nuagesNoirs.forEach((n) => (n.visible = false));
  [[-90, -160, 14], [70, -190, 20], [140, -150, 10]].forEach(([x, z, s], i) => { const ile = M(new T.SphereGeometry(s, 20, 10, 0, 6.3, 0, 1.4), 0x4a9a5a, x, -2, z, Z, .1); ile.scale.y = .5; palmier(Z, x + 3, z + s * .4, 2.5, .4, i); });
  // pluie (bâtonnets instanciés autour du navire)
  const pg = new T.BoxGeometry(.03, 1.2, .03); R.pluie = new T.InstancedMesh(pg, new T.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: .55, toneMapped: false }), 900); R.pluie.visible = false; Z.add(R.pluie);
  R.mouettes = Array.from({ length: 6 }, (_, i) => { const m = grp(Z); [-1, 1].forEach((s) => { const a = box(m, .6, .05, .16, 0xffffff, s * .3, 0, 0, .015); a.rotation.z = s * .35; }); return m; });
  R.orage = (on) => { R.cielJour.visible = !on; R.cielOrage.visible = on; R.nuages.forEach((n) => (n.visible = !on)); R.nuagesNoirs.forEach((n) => (n.visible = on)); R.pluie.visible = on; R.mer.material.color.set(on ? 0x5a6a7a : 0xffffff); R.tempete = on ? 1 : 0; };
  const o3 = new T.Object3D(); R.tempete = 0;
  R.animer = (t) => { const k = R.tempete, P = R.mer.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = R.base[i * 3], y = R.base[i * 3 + 1]; const dd = Math.min(1, Math.max(0, (Math.hypot(x, y) - 9) / 14)); P.setZ(i, (Math.sin(x * .08 + t * 1.2) * .25 + Math.sin(y * .11 - t * .9) * .2) * (1 + k * 5 * dd)); } P.needsUpdate = true; R.mer.geometry.computeVertexNormals();
    R.mer.material.map.offset.set(t * .004, t * .003); R.nav.animer(t, k); if (R.rival.g.visible) R.rival.animer(t + 2, k);
    if (R.pluie.visible) for (let i = 0; i < 900; i++) { const x = (rnd(i) - .5) * 40, z = (rnd(i * 3) - .5) * 40, y = 30 - ((t * 22 + rnd(i * 7) * 30) % 30); o3.position.set(x, y, z); o3.rotation.set(.25, 0, .15); o3.updateMatrix(); R.pluie.setMatrixAt(i, o3.matrix); } R.pluie.instanceMatrix.needsUpdate = true;
    R.mouettes.forEach((m, i) => { const a = t * .4 + i * 1.1; m.position.set(Math.cos(a) * (10 + i * 2), 16 + i + Math.sin(t * 2 + i), -4 + Math.sin(a) * 8); m.rotation.y = -a; m.visible = !k; m.children.forEach((w, j) => (w.rotation.z = (j ? -1 : 1) * (.35 + Math.sin(t * 8 + i) * .35))); }); };
  return R; }

function zoneIleTresor(par) { const Z = grp(par, 300, 0, 0); const R: any = { g: Z };
  R.ciel = ciel(Z, '#3a96f0', '#d8f2ff'); [[-70, 34, -150, 4], [40, 40, -170, 5], [110, 26, -110, 3]].forEach(([x, y, z, s]) => nuage(Z, x, y, z, s));
  const mt = merTex('#22b0d8', 'rgba(255,255,255,.6)'); mt.wrapS = mt.wrapT = T.RepeatWrapping; mt.repeat.set(25, 25); R.mer = new T.Mesh(new T.PlaneGeometry(500, 500), new T.MeshToonMaterial({ map: mt })); R.mer.rotation.x = -Math.PI / 2; R.mer.position.y = -.35; Z.add(R.mer);
  const lagon = new T.Mesh(new T.RingGeometry(16, 24, 48), new T.MeshToonMaterial({ color: 0x6ae0e0, transparent: true, opacity: .7 })); lagon.rotation.x = -Math.PI / 2; lagon.position.set(0, -.3, 0); Z.add(lagon);
  const sable = M(new T.CylinderGeometry(18, 20, 1, 40), 0xf2dca0, 0, -.5, 0, Z, .08); sable.scale.z = .85; // plage
  const ecume = new T.Mesh(new T.TorusGeometry(19.5, .25, 6, 60), lum(0xffffff)); ecume.rotation.x = Math.PI / 2; ecume.scale.y = .85; ecume.position.y = -.25; Z.add(ecume); R.ecume = ecume;
  // jungle au fond + rocher-crâne
  for (let i = 0; i < 26; i++) { const a = -2.6 + i * .2, x = Math.cos(a) * 13, z = Math.sin(a) * 11 - 2; if (z > -3) continue; sph(Z, 2 + rnd(i) * 1.5, [0x2f8a3a, 0x3fa048, 0x277a32][i % 3], x, 1.4, z, 1, .9, 1, .08, 12); }
  const rc = grp(Z, 6, 0, -9); sph(rc, 4, 0xa8a49a, 0, 2.6, 0, 1, 1.05, .9, .1, 20); sph(rc, 2.2, 0xa8a49a, 0, .9, 1.4, 1.1, .7, .8, .08, 16); [-1, 1].forEach((s) => sph(rc, .9, 0x1a1a20, s * 1.4, 3.0, 3.3, 1, 1.15, .4, 0, 14)); sph(rc, .5, 0x1a1a20, 0, 1.8, 3.55, .8, 1.2, .4, 0, 10); // rocher en forme de crâne
  [[-8, -4, 1.4, .35], [-4, -7, 1.6, -.2], [9, -2, 1.3, .5], [-11, 2, 1.2, .2], [3, -11, 1.8, -.4], [12, -6, 1.5, .3], [-2, 5, 1.1, -.5]].forEach(([x, z, s, i], j) => palmier(Z, x, z, s, i, j));
  for (let i = 0; i < 12; i++) { const r = M(new T.DodecahedronGeometry(1, 0), 0x9a968a, (rnd(i) - .5) * 30, 0, -6 - rnd(i * 2) * 6, Z, .05); r.scale.set(.6 + rnd(i * 3), .5, .6 + rnd(i * 4)); }
  for (let i = 0; i < 14; i++) { const x = (rnd(i * 5) - .5) * 24, z = (rnd(i * 7) - .3) * 14; if (i % 2) { const e = grp(Z, x, .02, z); for (let k = 0; k < 5; k++) { const b = cone(e, .07, .3, [0xff7a4a, 0xffb03a][i % 2], 0, 0, 0, 4, .01); b.rotation.set(Math.PI / 2, 0, k * 1.256); b.position.set(Math.sin(k * 1.256) * .13, 0, Math.cos(k * 1.256) * .13); } } // étoiles de mer
    else sph(Z, .12, [0xffe0e8, 0xfff4d0][i % 2], x, .03, z, 1, .5, 1.2, .01, 8); } // coquillages
  R.crabes = [[-3, 4], [5, 5]].map(([x, z]) => { const c = grp(Z, x, .1, z); sph(c, .22, 0xe8442a, 0, 0, 0, 1.3, .6, 1, .02, 12); [-1, 1].forEach((s) => { sph(c, .1, 0xe8442a, s * .32, .05, .15, 1, .8, 1, .015, 8); sph(c, .04, 0x111111, s * .08, .15, .17, 1, 1, 1, 0, 6); }); return c; });
  // coffre au trésor (couvercle articulé) + lueur
  const cf = grp(Z, 0, 0, -1.5); R.coffre = cf; box(cf, 1.4, .8, .9, 0x7a4424, 0, .4, 0, .04); [-.5, .5].forEach((x) => box(cf, .1, .82, .92, 0xd8b03a, x, .41, 0, .015)); box(cf, .2, .25, .05, 0xd8b03a, 0, .6, .46, .015);
  const cv = grp(cf, 0, .8, -.45); R.couvercle = cv; const cvm = M(new T.CylinderGeometry(.45, .45, 1.4, 16, 1, false, 0, Math.PI), 0x8a4c28, 0, 0, .45, cv, .04); cvm.rotation.z = Math.PI / 2; cvm.rotation.y = 0; [-.5, .5].forEach((x) => { const b = M(new T.CylinderGeometry(.47, .47, .1, 16, 1, false, 0, Math.PI), 0xd8b03a, x, 0, .45, cv, .015); b.rotation.z = Math.PI / 2; });
  R.lueur = new T.Mesh(new T.ConeGeometry(.65, 2.4, 20, 1, true), new T.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .14, side: T.DoubleSide, toneMapped: false, depthWrite: false })); R.lueur.position.set(0, 1.6, 0); R.lueur.rotation.x = Math.PI; cf.add(R.lueur); R.lueur.visible = false;
  R.pelle = lien(Z, [1.4, 0, -.6], [1.9, 1.4, -.9], .04, 0x8a6038, .02); const tr = grp(Z, -1.2, .03, 1.5); for (let i = 0; i < 6; i++) sph(tr, .1, 0xe0c890, (i % 2) * .3, 0, i * .5, 1, .3, 1.4, 0, 8); // traces de pas
  R.nav = navire(Z); R.nav.g.position.set(-14, -.2, -26); R.nav.g.rotation.y = .9;
  R.animer = (t) => { R.nav.animer(t, 0); R.mer.material.map.offset.set(t * .003, t * .002); R.ecume.scale.setScalar(1 + Math.sin(t * 1.5) * .01); R.crabes.forEach((c, i) => { c.position.x += Math.sin(t * 3 + i) * .002; c.rotation.y = Math.sin(t * 2 + i) * .4; }); };
  return R; }

export function creerPirates(par) { const A: any = {}; A.ocean = zoneOcean(par); A.ile = zoneIleTresor(par); A.animer = (t) => { A.ocean.animer(t); A.ile.animer(t); }; return A; }

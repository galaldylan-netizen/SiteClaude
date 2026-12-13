// @ts-nocheck
// VILLAGE NINJA CACHÉ (décor ORIGINAL) : maisons japonaises à toits recourbés, lanternes en papier, tours de guet, palissade, forêt de sapins,
// montagnes et grosse lune. Place au centre (0,0) ; rue principale le long de z ; portail au nord (z = -22) vers la forêt du démon.
import * as T from 'three';
import { canvasTex, rnd } from '../moteur/outils3d';

const M = new Map();
const sm = (c, o: any = {}) => { const k = c + JSON.stringify(o); if (!M.has(k)) M.set(k, new T.MeshStandardMaterial({ color: c, roughness: .85, ...o })); return M.get(k); };
const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const box = (par, w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
const cyl = (par, rt, rb, h, m, x, y, z, seg = 12) => { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };

let TX; function tx() { if (TX) return TX;
  TX = {
    shoji: canvasTex(256, 256, (g) => { g.fillStyle = '#ffd890'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5a3a20'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 246); g.lineWidth = 5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }),
    tuiles: canvasTex(256, 256, (g) => { g.fillStyle = '#3a4560'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2f3850' : '#46526e'; g.fillRect(i * 16, 0, 9, 256); } g.fillStyle = 'rgba(0,0,0,.25)'; for (let j = 0; j < 8; j++) g.fillRect(0, j * 32, 256, 3); }, [3, 2]),
    sol: canvasTex(512, 512, (g) => { g.fillStyle = '#8a7458'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '60,45,30' : '170,150,120'},.25)`; g.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 512, 3, 3); } }, [30, 30]),
    pave: canvasTex(512, 512, (g) => { g.fillStyle = '#9a9488'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(35,8%,${48 + rnd(x * 9 + y) * 14}%)`; g.fillRect(x * 64 + 3 + (y % 2) * 32, y * 64 + 3, 58, 58); } }, [6, 6]),
    lune: canvasTex(512, 512, (g) => { const r = g.createRadialGradient(256, 256, 0, 256, 256, 256); r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(.45, 'rgba(255,244,210,1)'); r.addColorStop(.5, 'rgba(255,236,190,.35)'); r.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512);
      g.fillStyle = 'rgba(200,190,160,.35)'; [[200, 210, 30], [300, 290, 22], [230, 320, 16], [310, 200, 12]].forEach(([x, y, s]) => { g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }); }),
  }; return TX; }

// toit japonais : profil à bords relevés, extrudé
function toit(par, w, d, h, y, m) { const s = new T.Shape(), W = w / 2 + .7; s.moveTo(-W, -.05); s.quadraticCurveTo(-W + .35, -.15, -W + .5, .12); s.quadraticCurveTo(-w * .22, h * .55, 0, h); s.quadraticCurveTo(w * .22, h * .55, W - .5, .12); s.quadraticCurveTo(W - .35, -.15, W, -.05); s.lineTo(W - .5, .25); s.quadraticCurveTo(w * .2, h * .7, 0, h + .2); s.quadraticCurveTo(-w * .2, h * .7, -W + .5, .25); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d + 1.2, bevelEnabled: false }); g.translate(0, 0, -(d + 1.2) / 2); const o = new T.Mesh(g, m); o.position.y = y; o.castShadow = o.receiveShadow = true; par.add(o);
  cyl(par, .12, .12, d + 1.3, sm(0x2a2f40), 0, y + h + .12, 0).rotation.x = Math.PI / 2; return o; }

export function maisonJap(par, x, z, ry, o: any = {}) { const g = grp(par, x, 0, z); g.rotation.y = ry; const w = o.w ?? 5, d = o.d ?? 4.5, H = 2.7;
  const mur = sm(o.mur ?? 0xf1e6cf), bois = sm(0x5a3a22), tm = sm(0xffffff, { map: tx().tuiles, roughness: .7 });
  box(g, w + .3, .4, d + .3, sm(0x7a7468), 0, .2, 0); box(g, w, H, d, mur, 0, .4 + H / 2, 0);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => box(g, .22, H, .22, bois, a * w / 2, .4 + H / 2, b * d / 2));
  box(g, w + .05, .18, d + .05, bois, 0, .4 + H - .1, 0); box(g, w + .05, .12, d + .05, bois, 0, 1.3, 0);
  const vitres = []; const sh = sm(0xffffff, { map: tx().shoji, emissive: 0xffb050, emissiveIntensity: 1.2, roughness: .9 });
  [-1, 1].forEach((s) => { const v = new T.Mesh(new T.PlaneGeometry(1.1, 1.0), sh); v.position.set(s * w * .25, 2.1, d / 2 + .01); g.add(v); vitres.push(v); });
  box(g, 1.0, 1.9, .08, bois, 0, 1.35, d / 2 + .02); // porte
  toit(g, w, d, 1.5, .4 + H, tm);
  if (o.etage) { box(g, w * .7, 1.8, d * .7, mur, 0, .4 + H + 1.4, 0); const v = new T.Mesh(new T.PlaneGeometry(1.2, .8), sh); v.position.set(0, .4 + H + 1.5, d * .35 + .01); g.add(v); vitres.push(v); toit(g, w * .7, d * .7, 1.1, .4 + H + 2.3, tm); }
  // lanterne rouge à l'entrée
  const lan = lanterne(g, w * .38, 2.75, d / 2 + .55); return { g, vitres, lan, toitY: .4 + H + (o.etage ? 3.4 : 1.5) }; }

export function lanterne(par, x, y, z, col = 0xff4a2a) { const g = grp(par, x, y, z);
  const m = new T.Mesh(new T.SphereGeometry(.26, 18, 14), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.2, roughness: .6 })); m.scale.set(1, 1.25, 1); g.add(m);
  cyl(g, .14, .14, .06, sm(0x1a1a1a), 0, .33, 0); cyl(g, .14, .14, .06, sm(0x1a1a1a), 0, -.33, 0); cyl(g, .008, .008, .4, sm(0x1a1a1a), 0, .55, 0); return m; }

function tourGuet(par, x, z) { const g = grp(par, x, 0, z), b = sm(0x6a4a2a), H = 5.2;
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, c]) => cyl(g, .13, .16, H, b, a * 1.1, H / 2, c * 1.1, 8));
  box(g, 2.8, .2, 2.8, b, 0, H, 0); [[0, 1.35, 2.8, .1], [0, -1.35, 2.8, .1], [1.35, 0, .1, 2.8], [-1.35, 0, .1, 2.8]].forEach(([a, c, w, d]) => box(g, w, .8, d, b, a, H + .5, c));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, c]) => cyl(g, .07, .07, 3.0, b, a * 1.3, H + 1.5, c * 1.3, 6));
  const tr = new T.Mesh(new T.ConeGeometry(2.4, 1.2, 4), sm(0xffffff, { map: tx().tuiles })); tr.position.set(0, H + 3.5, 0); tr.rotation.y = Math.PI / 4; tr.castShadow = true; g.add(tr);
  const l = lanterne(g, -1.15, H + 2.3, -1.15); return { g, y: H + .1 }; }

function sapin(par, x, z, s) { const g = grp(par, x, 0, z); g.scale.setScalar(s); cyl(g, .25, .3, 1.2, sm(0x4a3020), 0, .6, 0, 6);
  [[2.2, 2.6, 1.9], [1.8, 2.2, 3.1], [1.3, 1.9, 4.2], [.8, 1.5, 5.1]].forEach(([r, h, y], i) => { const c = new T.Mesh(new T.ConeGeometry(r, h, 9), sm(i % 2 ? 0x1f4a3a : 0x24563f)); c.position.y = y; c.castShadow = true; g.add(c); }); return g; }

export function creerVillage(par) { const V: any = { lampes: [], vitres: [], maisons: [], tours: [] }; const g = grp(par); V.g = g;
  const sol = new T.Mesh(new T.PlaneGeometry(400, 400), sm(0xffffff, { map: tx().sol })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; g.add(sol);
  const pl = new T.Mesh(new T.CircleGeometry(9, 48), sm(0xffffff, { map: tx().pave })); pl.rotation.x = -Math.PI / 2; pl.position.y = .01; pl.receiveShadow = true; g.add(pl);
  const rue = new T.Mesh(new T.PlaneGeometry(5, 46), sm(0xffffff, { map: tx().pave })); rue.rotation.x = -Math.PI / 2; rue.position.set(0, .008, -1); rue.receiveShadow = true; g.add(rue);
  // maisons de part et d'autre de la rue + autour de la place
  const MURS = [0xf1e6cf, 0xe8d8b8, 0xf4ece0, 0xe6d2b0];
  [[-7, -16, Math.PI / 2], [7, -16, -Math.PI / 2], [-7, -10, Math.PI / 2, 1], [7, -10, -Math.PI / 2], [-12, -2, Math.PI / 2 - .3], [12, -2, -Math.PI / 2 + .3, 1], [-11, 7, Math.PI * .75], [11, 7, -Math.PI * .75], [-7, 13, Math.PI / 2, 1], [7, 13, -Math.PI / 2], [-14, -9, Math.PI / 2], [14, -9, -Math.PI / 2, 1]]
    .forEach(([x, z, ry, et], i) => { const m = maisonJap(g, x, z, ry, { mur: MURS[i % 4], etage: !!et }); V.maisons.push(m); V.vitres.push(...m.vitres); V.lampes.push(m.lan); });
  // guirlandes de lanternes au-dessus de la rue
  for (let k = 0; k < 4; k++) { const z = -14 + k * 6; const fil = cyl(g, .015, .015, 14, sm(0x1a1a1a), 0, 4.6, z); fil.rotation.z = Math.PI / 2;
    for (let i = 0; i < 6; i++) V.lampes.push(lanterne(g, -5 + i * 2, 4.25 - Math.sin(i / 5 * Math.PI) * .45, z, i % 2 ? 0xff4a2a : 0xffb030)); }
  V.tours.push(tourGuet(g, -9, -20), tourGuet(g, 9, -20));
  // palissade + portail au nord
  const bois = sm(0x6a4a2a);
  for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2, x = Math.sin(a) * 23, z = -Math.cos(a) * 23 - 1; if (Math.abs(x) < 3.2 && z < 0) continue; const h = 3 + rnd(i) * .4; const c = cyl(g, .32, .32, h, bois, x, h / 2, z, 7); const p = new T.Mesh(new T.ConeGeometry(.32, .5, 7), bois); p.position.set(x, h + .25, z); g.add(p); }
  const PG = grp(g, 0, 0, -24); [-1, 1].forEach((s) => cyl(PG, .4, .45, 6, sm(0x8a2a1a), s * 3.2, 3, 0)); box(PG, 8.6, .5, .6, sm(0x8a2a1a), 0, 5.6, 0); box(PG, 9.4, .35, .8, sm(0x2a2a2a), 0, 6.0, 0); box(PG, 7.2, .3, .4, sm(0x8a2a1a), 0, 4.6, 0);
  [-1, 1].forEach((s) => V.lampes.push(lanterne(PG, s * 2.6, 4.0, .4)));
  // forêt dehors (surtout au nord, là d'où vient le démon)
  for (let i = 0; i < 140; i++) { const a = rnd(i * 3) * Math.PI * 2, r = 28 + rnd(i * 5) * 50; const x = Math.sin(a) * r, z = -Math.cos(a) * r - 1; if (Math.abs(x) < 9 && z < -26 && z > -42) continue; sapin(g, x, z, 1 + rnd(i * 7) * .9); }
  // montagnes + lune
  for (let i = 0; i < 9; i++) { const a = (i / 9 - .5) * 2.6, r = 150; const mt = new T.Mesh(new T.ConeGeometry(45 + rnd(i) * 25, 60 + rnd(i * 2) * 40, 7), sm(0x2a3558, { fog: true })); mt.position.set(Math.sin(a) * r, 20, -Math.cos(a) * r); g.add(mt);
    const ne = new T.Mesh(new T.ConeGeometry(14, 16, 7), sm(0xdfe6f6, { emissive: 0x404a6a, emissiveIntensity: .4 })); ne.position.set(mt.position.x, mt.position.y + mt.geometry.parameters.height / 2 - 7.5, mt.position.z); ne.scale.setScalar((45 + rnd(i) * 25) / 45 * .3 + .7); g.add(ne); }
  const lune = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshBasicMaterial({ map: tx().lune, transparent: true, fog: false, depthWrite: false, toneMapped: false })); lune.position.set(-25, 55, -190); g.add(lune); V.lune = lune;
  const clair = new T.DirectionalLight(0xbcd0ff, 1.4); clair.position.set(-25, 60, -80); g.add(clair); V.clair = clair;
  // quelques lumières chaudes (lanternes) sans ombres
  V.chaud = [[0, 4, -12], [0, 4, 0], [0, 4, 8], [-7, 9, -16], [7, 9, -16], [0, 4.5, -23]].map(([x, y, z]) => { const l = new T.PointLight(0xffa050, 18, 16, 1.6); l.position.set(x, y, z); g.add(l); return l; });
  V.lune.lookAt(0, 30, 0);
  return V; }

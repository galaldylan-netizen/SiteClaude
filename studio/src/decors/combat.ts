// @ts-nocheck
// DÉCOR « MONDE DES COMBATTANTS » (style anime cel-shading, univers ORIGINAL inspiré du genre arts martiaux / combattants) :
//  ZONE MONDE (x 0) : grandes plaines vertes, pitons rocheux en strates (sommets herbus), rivière, palmiers, montagnes,
//   ville de maisons-dômes blanches (hublots, portes rondes, antennes, bandes colorées, réverbères), maison de Kaï + maison voisine (Inès),
//   prairie clôturée avec moutons, piton de méditation, piton-cible (explosion + débris). Jour ↔ nuit (étoiles, lune, fenêtres allumées).
//  ZONE CHAMBRE (x 300) : chambre ronde dans le dôme : lit, hublot sur la ville de nuit, haltères, kimono suspendu, poster, tapis, table de chevet.
import * as T from 'three';
import { toon, encre, canvasTex, rnd } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const M = (geo, c, x, y, z, par, w = 0) => { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); if (w) encre(m, w); return m; };
const box = (par, w, h, d, c, x, y, z, ew = .03) => M(new T.BoxGeometry(w, h, d), c, x, y, z, par, ew);
const cyl = (par, rt, rb, h, c, x, y, z, seg = 16, ew = .03) => M(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, par, ew);
const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, ew = .03, seg = 16) => { const m = M(new T.SphereGeometry(r, seg, Math.round(seg * .7)), c, x, y, z, par, ew); m.scale.set(sx, sy, sz); return m; };
const lum = (c, o = 1) => new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o });

let TX: any; const tx = () => TX || (TX = {
  strates: canvasTex(256, 512, (g) => { const C = ['#d89a5a', '#c8824a', '#e8b878', '#b8723e', '#dca468']; for (let y = 0; y < 512; y += 18) { g.fillStyle = C[(y / 18) % 5 | 0]; g.fillRect(0, y, 256, 18 + rnd(y) * 6); }
    g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = rnd(i * 3) * 256; g.beginPath(); g.moveTo(x, rnd(i) * 512); g.lineTo(x + 10, rnd(i) * 512 + 60); g.stroke(); } }, [3, 1]),
  herbe: canvasTex(512, 512, (g) => { g.fillStyle = '#5ec44a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = rnd(i) > .5 ? 'rgba(40,120,40,.35)' : 'rgba(160,220,90,.35)'; g.beginPath(); g.arc(rnd(i * 3) * 512, rnd(i * 7) * 512, 2 + rnd(i * 2) * 6, 0, 7); g.fill(); } }, [60, 60]),
  route: canvasTex(128, 512, (g) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, 128, 512); g.fillStyle = 'rgba(150,130,100,.4)'; for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(rnd(i) * 128, rnd(i * 3) * 512, 1 + rnd(i * 5) * 3, 0, 7); g.fill(); } }, [1, 12]),
  eau: canvasTex(256, 256, (g) => { g.fillStyle = '#3ab4e8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; for (let i = 0; i < 24; i++) { const y = rnd(i) * 256, x = rnd(i * 3) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 6, x + 40, y); g.stroke(); } }, [4, 30]),
  jour: canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2f8cf0'); gr.addColorStop(.55, '#9ad6ff'); gr.addColorStop(1, '#e6f6ff'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }),
  nuit: canvasTex(1024, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#060a24'); gr.addColorStop(.6, '#16204a'); gr.addColorStop(1, '#2a3460'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${.4 + rnd(i) * .6})`; g.fillRect(rnd(i * 3) * 1024, rnd(i * 7) * 300, 1 + (rnd(i * 5) > .9 ? 2 : 0), 1 + (rnd(i * 5) > .9 ? 2 : 0)); } }),
});

function piton(par, x, z, r, h, seed) { const g = grp(par, x, 0, z); const st = new T.MeshToonMaterial({ map: tx().strates });
  const geo = new T.CylinderGeometry(r * .85, r * 1.15, h, 14, 8); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), y = P.getY(i); const k = 1 + Math.sin(a * 4 + seed) * .07 + Math.sin(y * .5 + a * 2) * .04; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } geo.computeVertexNormals();
  M(geo, st, 0, h / 2, 0, g, .08); const cap = M(new T.CylinderGeometry(r * .9, r * .86, .6, 14), 0x4fb44a, 0, h + .2, 0, g, .05);
  for (let k = 0; k < 4; k++) sph(g, r * .25, 0x3fa040, Math.cos(k * 1.7 + seed) * r * .5, h + .6, Math.sin(k * 1.7 + seed) * r * .5, 1, .6, 1, .04, 10);
  return g; }
function palmier(par, x, z, s = 1) { const g = grp(par, x, 0, z); g.scale.setScalar(s); for (let i = 0; i < 7; i++) { const c = cyl(g, .2 - i * .015, .24 - i * .015, .8, 0xb08850, Math.sin(i * .3) * .3 * i * .15, .4 + i * .75, 0, 10, .02); c.rotation.z = -.05 * i; }
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; const f = M(new T.ConeGeometry(.35, 2.6, 4), 0x3aaa4a, .45 + Math.cos(a) * 1.0, 5.4, Math.sin(a) * 1.0, g, .02); f.scale.z = .2; f.rotation.set(Math.sin(a) * 1.9, -a, -Math.cos(a) * 1.9); }
  sph(g, .16, 0x6a4a22, .5, 5.2, .1, 1, 1, 1, .01, 8); sph(g, .16, 0x6a4a22, .3, 5.15, -.2, 1, 1, 1, .01, 8); return g; }
// maison-dôme : dôme blanc + bande colorée + hublots (allumables) + porte ronde + antenne
function dome(par, x, z, r, col, ry = 0, V) { const g = grp(par, x, 0, z); g.rotation.y = ry;
  const d = M(new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0xf6f6f2, 0, 0, 0, g, .06); cyl(g, r * 1.02, r * 1.04, .4, col, 0, .2, 0, 32, .03);
  const ban = M(new T.TorusGeometry(r * .92, .08, 8, 40), col, 0, r * .38, 0, g, .02); ban.rotation.x = Math.PI / 2;
  const porte = grp(g, 0, 0, r * .98); M(new T.CircleGeometry(.55, 24), 0x5a6a80, 0, .75, .02, porte, 0); M(new T.TorusGeometry(.55, .06, 8, 24), col, 0, .75, .03, porte, 0);
  const fen = []; [[-.8, .55], [.8, .55], [-.45, .25], [.45, .25]].forEach(([a, k], i) => { const yy = r * (.25 + k * .9), rr = Math.sqrt(Math.max(.01, r * r - yy * yy)); const f = new T.Mesh(new T.CircleGeometry(.28, 20), lum(0x9ad8ff)); f.position.set(Math.sin(a) * rr * 1.01, yy, Math.cos(a) * rr * 1.01); f.lookAt(f.position.clone().multiplyScalar(2)); g.add(f);
    const rg = new T.Mesh(new T.TorusGeometry(.28, .04, 6, 20), toon(0x5a6a80)); rg.position.copy(f.position); rg.quaternion.copy(f.quaternion); g.add(rg); fen.push(f); V.fenetres.push(f); });
  cyl(g, .03, .03, 1.2, 0x8a8a90, r * .3, r * .95 + .5, 0, 6, .01); sph(g, .08, 0xd8282a, r * .3, r * .95 + 1.1, 0, 1, 1, 1, .01, 8);
  return { g, fen }; }
function mouton(par, x, z, ry, seed) { const g = grp(par, x, 0, z); g.rotation.y = ry; const laine = 0xffffff;
  for (let k = 0; k < 9; k++) sph(g, .26, laine, (rnd(seed + k) - .5) * .45, .62 + (rnd(seed + k * 3) - .5) * .2, (k / 8 - .5) * .7, 1, 1, 1, .02, 10);
  const t = grp(g, 0, .7, .5); sph(t, .17, 0x2a2a2a, 0, 0, .05, .9, 1, 1.2, .02, 12); [-1, 1].forEach((s) => { sph(t, .05, 0xffffff, s * .08, .05, .2, 1, 1, 1, 0, 8); sph(t, .025, 0x000000, s * .08, .05, .24, 1, 1, 1, 0, 6); sph(t, .07, 0x2a2a2a, s * .17, .05, 0, .5, .3, 1, .01, 8); }); sph(t, .16, laine, 0, .14, -.02, 1, .5, 1, .02, 10);
  const pattes = [[-.15, -.25], [.15, -.25], [-.15, .25], [.15, .25]].map(([px, pz]) => { const pp = grp(g, px, .38, pz); cyl(pp, .045, .045, .4, 0x2a2a2a, 0, -.2, 0, 6, .01); return pp; });
  return { g, t, pattes }; }

function zoneMonde(par) { const Z = grp(par, 0, 0, 0); const R: any = { g: Z, fenetres: [] };
  R.cielJour = new T.Mesh(new T.SphereGeometry(330, 32, 16), new T.MeshBasicMaterial({ map: tx().jour, side: T.BackSide, fog: false, toneMapped: false })); Z.add(R.cielJour);
  R.cielNuit = new T.Mesh(new T.SphereGeometry(330, 48, 24), new T.MeshBasicMaterial({ map: tx().nuit, side: T.BackSide, fog: false, toneMapped: false })); Z.add(R.cielNuit); R.cielNuit.visible = false;
  R.lune = new T.Mesh(new T.CircleGeometry(14, 32), lum(0xfff6d0)); R.lune.position.set(-60, 90, -260); R.lune.lookAt(0, 0, 0); Z.add(R.lune); R.lune.visible = false;
  R.nuages = [[-80, 50, -200, 1.4], [60, 60, -220, 1.8], [150, 45, -120, 1.2], [-160, 40, -80, 1.3], [20, 70, -260, 2]].map(([x, y, z, s]) => { const n = grp(Z, x, y, z); n.scale.setScalar(s * 6); [[0, 0, 0, 1.4], [1.5, -.3, 0, 1.1], [-1.5, -.3, .2, 1.0], [.6, .8, 0, 1.0]].forEach(([a, b, c, r]) => sph(n, r, 0xffffff, a, b, c, 1, .8, 1, .1, 12)); return n; });
  const sol = new T.Mesh(new T.PlaneGeometry(700, 700), new T.MeshToonMaterial({ map: tx().herbe })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; Z.add(sol);
  // route principale + place
  const rt = new T.Mesh(new T.PlaneGeometry(4, 120), new T.MeshToonMaterial({ map: tx().route })); rt.rotation.x = -Math.PI / 2; rt.position.set(0, .02, -10); Z.add(rt);
  const pl = new T.Mesh(new T.CircleGeometry(7, 40), new T.MeshToonMaterial({ map: tx().route })); pl.rotation.x = -Math.PI / 2; pl.position.set(0, .025, 4); Z.add(pl);
  // VILLE DE DÔMES
  const COL = [0xf2861c, 0x3a8ad8, 0xd8282a, 0x4fc36b, 0xffc93c, 0x9a6ad8];
  R.maisonKai = dome(Z, -5.5, -4, 3.2, 0xf2861c, .7, R); R.maisonInes = dome(Z, 5.5, -4.5, 2.9, 0x9a6ad8, -.7, R);
  [[-12, 4, 3, 1.2], [12, 5, 2.8, -1.2], [-10, -14, 3.4, .4], [10, -15, 3.0, -.4], [-18, -6, 2.6, 1.0], [18, -7, 3.2, -1.0], [-6, -24, 2.8, 0], [7, -26, 3.6, 0], [-16, -22, 2.4, .5], [17, -21, 2.6, -.5], [-22, 8, 3.0, 1.3], [23, 9, 2.6, -1.3], [0, -36, 4.2, 0], [-12, -34, 3.0, .2], [13, -36, 2.8, -.2]]
    .forEach(([x, z, r, ry], i) => dome(Z, x, z, r, COL[i % 6], ry, R));
  R.lampes = [[-3, 0], [3, 0], [-3, -12], [3, -12], [-3, -24], [3, -24]].map(([x, z]) => { const l = grp(Z, x, 0, z); cyl(l, .07, .09, 3.2, 0x4a4a52, 0, 1.6, 0, 8, .02); const b = sph(l, .3, 0xffffff, 0, 3.3, 0, 1, 1, 1, .02, 12); b.material = lum(0xfff0c0); return l; });
  [[-9, 9], [9, 10], [-15, -1], [15, 0], [-24, -14], [25, -14], [-8, -30], [9, -31]].forEach(([x, z], i) => palmier(Z, x, z, .9 + rnd(i) * .4));
  for (let i = 0; i < 40; i++) { const x = (rnd(i * 7) - .5) * 80, z = (rnd(i * 11) - .5) * 80; if (Math.hypot(x, z - 4) < 9 || Math.abs(x) < 3) continue; const b = grp(Z, x, 0, z); [[0, .5, 0, .6], [.5, .4, .2, .45], [-.5, .4, -.1, .5]].forEach(([a, bb, c, r], k) => sph(b, r, k % 2 ? 0x3fa040 : 0x4fb44a, a, bb, c, 1, .8, 1, .03, 10)); }
  // rivière
  const riv = new T.Mesh(new T.PlaneGeometry(8, 120), new T.MeshToonMaterial({ map: tx().eau })); riv.rotation.x = -Math.PI / 2; riv.rotation.z = .5; riv.position.set(-75, .04, -90); Z.add(riv); R.eau = tx().eau;
  // PITONS rocheux (le décor iconique des plaines de combat)
  R.pitons = [[-34, -46, 4, 16], [-20, -80, 6, 24], [30, -60, 5, 20], [55, -100, 8, 30], [-60, -110, 9, 34], [80, -40, 6, 18], [-80, -30, 7, 22], [10, -120, 7, 28], [-30, -150, 10, 40], [60, -170, 11, 44], [100, -130, 9, 30], [-110, -90, 8, 26]]
    .map(([x, z, r, h], i) => piton(Z, x, z, r, h, i));
  R.meditation = R.pitons[0]; R.medH = 16.6;
  // piton-cible qui explose (+ débris + boule d'explosion)
  R.cible = piton(Z, -8, -64, 5, 20, 7.7); R.debris = []; for (let i = 0; i < 18; i++) { const d = M(new T.DodecahedronGeometry(1 + rnd(i) * 1.4, 0), new T.MeshToonMaterial({ map: tx().strates }), 0, 0, 0, Z, .05); d.visible = false; R.debris.push(d); }
  R.boum = new T.Mesh(new T.SphereGeometry(1, 24, 16), lum(0xfff0a0, .9)); Z.add(R.boum); R.boum.visible = false; R.boum2 = new T.Mesh(new T.SphereGeometry(1, 24, 16), lum(0xff8a2a, .6)); Z.add(R.boum2); R.boum2.visible = false;
  R.exploser = (u) => { const c = [-8, 10, -64]; R.cible.visible = u <= .05; R.boum.visible = R.boum2.visible = u > 0 && u < .9; R.boum.position.set(...c); R.boum.scale.setScalar(2 + u * 16); R.boum.material.opacity = .9 * (1 - u); R.boum2.position.set(...c); R.boum2.scale.setScalar(3 + u * 22); R.boum2.material.opacity = .6 * (1 - u);
    R.debris.forEach((d, i) => { d.visible = u > 0; const a = rnd(i) * 6.28, v = 8 + rnd(i * 3) * 14; d.position.set(c[0] + Math.cos(a) * v * u * 2, c[1] + (rnd(i * 5) * 20) * u * 2 - 30 * u * u, c[2] + Math.sin(a) * v * u * 2); d.rotation.set(u * 9 + i, u * 7, 0); }); };
  // montagnes lointaines
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = 240; const m = M(new T.ConeGeometry(50 + rnd(i) * 30, 70 + rnd(i * 2) * 50, 7), 0x7a9ac8, Math.sin(a) * r, 25, -Math.cos(a) * r, Z, 0); }
  // PRAIRIE clôturée + moutons (à droite de la ville)
  const PR = grp(Z, 24, 0, 18); R.prairie = PR;
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; cyl(PR, .08, .08, 1.1, 0x9a6a3a, Math.cos(a) * 8, .55, Math.sin(a) * 6, 6, .02); const b = cyl(PR, .05, .05, 1.85, 0xb07a40, Math.cos(a + .112) * 8, .8, Math.sin(a + .112) * 6, 6, .01); b.rotation.set(0, -a - .112 + Math.PI / 2, Math.PI / 2); }
  R.moutons = Array.from({ length: 9 }, (_, i) => mouton(PR, (rnd(i * 3) - .5) * 10, (rnd(i * 7) - .5) * 7, rnd(i) * 6, i));
  // NUAGE D'OR du maître (folklore : le nuage volant)
  R.nuageOr = grp(Z, 0, 0, 0); [[0, 0, 0, .8], [.7, -.1, .1, .6], [-.7, -.1, -.1, .62], [.3, .25, .3, .5], [-.3, .2, -.3, .5], [1.2, -.2, 0, .4], [-1.2, -.2, 0, .42]].forEach(([a, b, c, r]) => sph(R.nuageOr, r, 0xffd23a, a, b, c, 1, .65, 1, .04, 14)); R.nuageOr.visible = false;
  R.lumNuit = [[-5.5, 2.5, -1], [5.5, 2.5, -1.5], [0, 3, -12]].map(([x, y, z]) => { const l = new T.PointLight(0xffc060, 0, 14, 1.4); l.position.set(x, y, z); Z.add(l); return l; });
  R.nuit = (on, allume = true) => { R.cielJour.visible = !on; R.cielNuit.visible = on; R.lune.visible = on; R.nuages.forEach((n) => (n.visible = !on)); R.fenetres.forEach((f, i) => f.material.color.set(on ? (allume ? (rnd(i) > .25 ? 0xffd860 : 0x9ad8ff) : 0x1a2440) : 0x9ad8ff)); R.lumNuit.forEach((l) => (l.intensity = on && allume ? 14 : 0)); };
  R.animer = (t) => { R.eau.offset.y = -t * .3; R.moutons.forEach((m, i) => { m.t.rotation.x = Math.sin(t * 2 + i) * .1; }); };
  return R; }

function zoneChambre(par) { const Z = grp(par, 300, 0, 0); const R: any = { g: Z };
  const mur = new T.Mesh(new T.SphereGeometry(4.2, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xf4efe6, { side: T.BackSide })); Z.add(mur);
  const sol = new T.Mesh(new T.CircleGeometry(4.2, 40), toon(0xc89a62)); sol.rotation.x = -Math.PI / 2; sol.position.y = .01; Z.add(sol);
  const tap = new T.Mesh(new T.CircleGeometry(1.4, 32), toon(0x3a8ad8)); tap.rotation.x = -Math.PI / 2; tap.position.set(-.4, .02, .6); Z.add(tap);
  // hublot sur la ville de nuit (derrière le lit)
  const hub = grp(Z, 0, 2.0, -3.55); R.hublot = hub; const vue = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 120; i++) { g.fillStyle = '#fff'; g.fillRect(rnd(i) * 512, rnd(i * 3) * 260, 2, 2); } g.fillStyle = '#e8e8f0'; for (let i = 0; i < 9; i++) { const x = 20 + i * 58, r = 30 + rnd(i) * 26; g.beginPath(); g.arc(x, 470, r, Math.PI, 0); g.fill(); }
    g.fillStyle = '#ffd860'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(20 + i * 58, 455, 6, 0, 7); g.fill(); } g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(380, 110, 40, 0, 7); g.fill(); });
  R.vue = new T.Mesh(new T.CircleGeometry(.9, 32), new T.MeshBasicMaterial({ map: vue, toneMapped: false })); hub.add(R.vue); M(new T.TorusGeometry(.92, .1, 10, 32), 0x5a6a80, 0, 0, .02, hub, .02);
  // lit (tête contre le hublot), couette orange, oreiller plat
  const lit = grp(Z, 0, 0, -2.2); R.lit = lit; box(lit, 1.5, .35, 2.4, 0x8a5a32, 0, .2, .4, .03); box(lit, 1.5, .9, .12, 0x8a5a32, 0, .55, -.8, .03); box(lit, 1.4, .18, 2.3, 0xf6f6f2, 0, .46, .45, .02);
  R.couette = box(lit, 1.46, .14, 1.5, 0xf2861c, 0, .58, .8, .03); R.oreillerPlat = box(lit, .9, .06, .45, 0xf6f6f2, 0, .58, -.45, .02);
  // haltères, kimono suspendu, poster, table de chevet + réveil, étagère avec trophées
  [[-2.4, .9], [-2.0, 1.3]].forEach(([x, z]) => { const h = grp(Z, x, .12, z); cyl(h, .03, .03, .7, 0x8a8a90, 0, 0, 0, 8, .01).rotation.z = Math.PI / 2; [-.3, .3].forEach((a) => cyl(h, .12, .12, .1, 0x2a2a30, a, 0, 0, 14, .02).rotation.z = Math.PI / 2); });
  const ki = grp(Z, 2.6, 1.6, -1.6); ki.rotation.y = -.9; box(ki, .9, .05, .05, 0x6a4a2a, 0, .55, 0, .01); box(ki, .8, 1.0, .08, 0xf2861c, 0, 0, 0, .02); box(ki, .82, .12, .1, 0x1f2a5a, 0, -.2, 0, .01);
  const pos = new T.Mesh(new T.PlaneGeometry(1.0, 1.4), new T.MeshBasicMaterial({ map: canvasTex(256, 360, (g) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 256, 360); g.fillStyle = '#f2861c'; g.beginPath(); g.arc(128, 150, 90, 0, 7); g.fill(); g.fillStyle = '#d8282a'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('100%', 128, 320); }) }));
  pos.position.set(-2.9, 1.9, -1.7); pos.rotation.y = .95; Z.add(pos);
  const ch = grp(Z, 1.3, 0, -2.6); box(ch, .6, .6, .5, 0x8a5a32, 0, .3, 0, .02); sph(ch, .12, 0xd8282a, 0, .72, 0, 1, 1, .7, .02, 12);
  const et = grp(Z, -2.2, 0, -2.4); et.rotation.y = .6; box(et, 1.2, .06, .35, 0x8a5a32, 0, 1.3, 0, .02); [[-.4, 0xffd23a], [0, 0xd8d8e0], [.4, 0xc8804a]].forEach(([x, c]) => { cyl(et, .08, .12, .3, c, x, 1.5, 0, 10, .02); });
  R.lampe = new T.PointLight(0xffd8a0, 4, 8, 1.4); R.lampe.position.set(0, 3.4, 0); Z.add(R.lampe);
  return R; }

export function creerCombat(par) { const D: any = {}; D.monde = zoneMonde(par); D.chambre = zoneChambre(par); D.animer = (t) => D.monde.animer(t); return D; }

// @ts-nocheck
// Chambre de Kaï (intérieur), posée à x = 300 pour ne pas gêner la ville. Lit contre le mur du fond (tête vers -z), matelas : dessus à y = .56.
import * as T from 'three';
import { mat, toon, mk, box, cyl, sph, rbox, encre, rnd, canvasTex } from '../moteur/outils3d';
import { PALETTE as C, textures, panneau } from './textures';

const OW = .025;
export function oreiller(w, h, d, col, opt: any = {}) { const geo = new T.BoxGeometry(w, h, d, 28, 8, 18), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const nx = x / (w / 2), nz = z / (d / 2), puff = (1 - nx ** 4) * (1 - nz ** 4);
    let yy = (y > 0 ? 1 : -.55) * (h / 2) * (.18 + .82 * puff);
    if (opt.froisse && y > 0) yy += h * .25 * Math.sin(x * 23) * Math.sin(z * 17) * puff; if (opt.creux && y > 0) yy -= h * .35 * Math.exp(-(x * x) / .02 - (z * z) / .03);
    pos.setXYZ(i, x * (1 - .06 * Math.abs(y) / h * (1 - puff)), yy + h * .3, z); }
  geo.computeVertexNormals(); const g = new T.Group(); mk(geo, toon(col), 0, 0, 0, g, .012); return g; }

// écran de l'ordi : un anime ORIGINAL fictif (« Lame d'Aurore ») — éclairs, lignes de vitesse, silhouette
export function ecranAnime(k = 0) { return canvasTex(512, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 512, 320); gr.addColorStop(0, ['#2a1f6a', '#6a1f3a', '#1f4a6a'][k % 3]); gr.addColorStop(1, ['#ff7a3a', '#ffd23f', '#3affc8'][k % 3]); g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 60; i++) { const a = rnd(i + k * 9) * 6.283; g.beginPath(); g.moveTo(256 + Math.cos(a) * 60, 160 + Math.sin(a) * 60); g.lineTo(256 + Math.cos(a - .02) * 600, 160 + Math.sin(a - .02) * 600); g.lineTo(256 + Math.cos(a + .02) * 600, 160 + Math.sin(a + .02) * 600); g.fill(); }
  g.fillStyle = '#120a20'; g.beginPath(); g.ellipse(256, 120, 34, 40, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(200, 320); g.lineTo(230, 160); g.lineTo(282, 160); g.lineTo(312, 320); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(300, 190); g.lineTo(440, 40); g.stroke(); }); }

export function creerChambre(par: T.Object3D) { const T_ = textures(); const g = new T.Group(); g.position.set(300, 0, 0); par.add(g); const U: any = { g };
  const sol = mk(new T.PlaneGeometry(10, 10), mat(0xffffff, { map: T_.parquet }), 0, 0, 0, g); sol.rotation.x = -Math.PI / 2;
  box(10, 4.6, .2, mat(0xe9eef4), 0, 2.3, -3.3, g, OW); box(.2, 4.6, 10, mat(0xf3e6d0), -4, 2.3, 0, g, OW); box(10, .25, .1, mat(C.creme), 0, .12, -3.18, g); // murs + plinthe
  // fenêtre sur la ville la nuit (toits, lune, fenêtres allumées) — peinte
  const vue = canvasTex(512, 384, (c) => { const gr = c.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#0e1638'); gr.addColorStop(1, '#38508a'); c.fillStyle = gr; c.fillRect(0, 0, 512, 384);
    c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(390, 90, 34, 0, 7); c.fill(); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${rnd(i) * .8})`; c.fillRect(rnd(i * 3) * 512, rnd(i * 5) * 200, 2, 2); }
    for (let i = 0; i < 7; i++) { const x = i * 80 - 20, h = 140 + rnd(i) * 80; c.fillStyle = '#1c2446'; c.fillRect(x, 384 - h, 76, h); c.beginPath(); c.moveTo(x - 6, 384 - h); c.lineTo(x + 38, 384 - h - 40); c.lineTo(x + 82, 384 - h); c.fill();
      for (let k = 0; k < 6; k++) if (rnd(i * 7 + k) > .45) { c.fillStyle = '#ffc46a'; c.fillRect(x + 10 + (k % 3) * 22, 384 - h + 20 + ((k / 3) | 0) * 40, 12, 18); } } });
  const fen = new T.Mesh(new T.PlaneGeometry(2.4, 1.8), new T.MeshBasicMaterial({ map: vue })); fen.position.set(1.9, 2.5, -3.18); g.add(fen);
  box(2.6, .14, .2, mat(C.creme), 1.9, 3.45, -3.12, g, OW); box(2.6, .14, .3, mat(C.creme), 1.9, 1.55, -3.1, g, OW); box(.1, 1.8, .14, mat(C.creme), 1.9, 2.5, -3.12, g); box(.1, 1.8, .14, mat(C.creme), .65, 2.5, -3.12, g); box(.1, 1.8, .14, mat(C.creme), 3.15, 2.5, -3.12, g);
  [-1, 1].forEach(s => { const r = box(.5, 2.3, .08, toon(C.sauge), 1.9 + s * 1.5, 2.4, -3.05, g, OW); }); // rideaux
  // lit : cadre bois, tête de lit, matelas, couette vert sauge
  box(2.3, .3, 3.8, mat(C.brun), 0, .2, -1.3, g, OW); rbox(2.2, .25, 3.6, .08, mat(0xfdfaf2), 0, .44, -1.3, g, OW); // dessus y ≈ .56
  rbox(2.4, 1.3, .14, .06, mat(C.brun), 0, .75, -3.15, g, OW);
  [[-1.1, -3.1], [1.1, -3.1], [-1.1, .55], [1.1, .55]].forEach(([x, z]) => cyl(.06, .06, .25, mat(C.brunF), x, .06, z, g, 8));
  U.couette = rbox(2.3, .18, 2.3, .09, toon(C.sauge), 0, .64, -.4, g, OW);
  for (let i = 0; i < 5; i++) box(2.31, .02, .06, toon(0xb9cdb6), 0, .735, -1.4 + i * .5, g);
  // oreiller classique (plat, froissé) — et le Nuvely viendra à sa place
  U.orPlat = oreiller(.9, .08, .5, 0xf1ece2, { froisse: true, creux: true }); U.orPlat.position.set(0, .56, -2.65); g.add(U.orPlat);
  // table de nuit + lampe + téléphone + réveil
  rbox(.7, .6, .55, .04, mat(C.terraClair), 1.6, .3, -2.75, g, OW); box(.62, .04, .02, mat(C.brunF), 1.6, .4, -2.47, g);
  cyl(.09, .14, .3, mat(C.creme), 1.5, .75, -2.8, g, 12, OW); U.abatJour = cyl(.16, .24, .26, mat(0xfff1d0, { emissive: 0xffc46a, emissiveIntensity: .1 }), 1.5, 1.0, -2.8, g, 16, OW);
  U.lampe = new T.PointLight(0xffc77a, 0, 8, 2); U.lampe.position.set(1.4, 1.3, -2.5); g.add(U.lampe);
  U.tel = rbox(.14, .02, .26, .02, mat(0x222428), 1.75, .62, -2.7, g, OW * .5);
  // ordinateur portable (sur les genoux de Kaï) — écran = anime fictif
  const pc = new T.Group(); g.add(pc); U.pc = pc; box(.62, .03, .42, mat(0xb8bcc4, { metalness: .4, roughness: .4 }), 0, 0, 0, pc, OW * .5);
  const ec = new T.Group(); ec.position.set(0, .015, -.2); ec.rotation.x = -.25; pc.add(ec); box(.62, .4, .02, mat(0xb8bcc4, { metalness: .4, roughness: .4 }), 0, .2, 0, ec, OW * .5);
  U.ecrans = [0, 1, 2].map(ecranAnime); U.ecran = new T.Mesh(new T.PlaneGeometry(.56, .35), new T.MeshBasicMaterial({ map: U.ecrans[0] })); U.ecran.position.set(0, .2, .012); ec.add(U.ecran);
  U.lueur = new T.PointLight(0x7aa8ff, 0, 4, 2); U.lueur.position.set(0, .3, .3); pc.add(U.lueur);
  // étagère de figurines (personnages fictifs) + poster de l'anime fictif
  box(1.8, .06, .35, mat(C.brun), -3.75, 2.2, -1.6, g, OW).rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const col = [0xe8323c, 0x2f6fe0, 0xffd23f, 0x7b4fd6, 0x3fbf6a][i]; const f = mk(new T.CapsuleGeometry(.07, .14, 4, 10), toon(col), -3.75, 2.36, -2.3 + i * .35, g, .01); sph(.07, toon(0xffd7b5), -3.75, 2.53, -2.3 + i * .35, g, 10, .01); }
  const post = new T.Mesh(new T.PlaneGeometry(1.0, 1.4), new T.MeshBasicMaterial({ map: canvasTex(250, 350, (c) => { c.drawImage(ecranAnime(1).image, -100, 0, 450, 280); c.fillStyle = '#120a20'; c.fillRect(0, 270, 250, 80); c.fillStyle = '#ffd23f'; c.font = '44px BG'; c.textAlign = 'center'; c.fillText("LAME D'AURORE", 125, 322); }) }));
  post.position.set(-1.7, 2.5, -3.18); g.add(post); encre(post, .02);
  // tapis rond
  const tap = mk(new T.CircleGeometry(1.2, 40), toon(C.terraClair), -1.5, .012, 1.2, g); tap.rotation.x = -Math.PI / 2;
  U.lum = (k: string) => { const nuit = k === 'nuit'; U.lampe.intensity = nuit ? 6 : 0; U.abatJour.material.emissiveIntensity = nuit ? 1.2 : .1; fen.material.color.set(nuit ? 0xffffff : 0xaac8ff); };
  return U;
}

// PETITBOURG — la ville au quotidien (rue, boulangerie, arrêt de bus, chambres) + oreillers « normaux » pour les comparatifs.
const VX = -200; // origine de la rue
const TXROUTE = canvasTex(512, 512, (g) => { g.fillStyle = '#4a4f63'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 500; i++) { g.fillStyle = rnd(i) > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(rnd(i * 3) * 512, rnd(i * 5) * 512, 3, 3); } }, [10, 1]);
{ const r = new T.Mesh(new T.PlaneGeometry(120, 8), TM(0xffffff, { map: TXROUTE })); r.rotation.x = -Math.PI / 2; r.position.set(VX, .02, 0); r.receiveShadow = true; scene.add(r);
  for (let x = -58; x < 60; x += 5) { const l = new T.Mesh(new T.PlaneGeometry(2.4, .2), TM(0xfdfcf7)); l.rotation.x = -Math.PI / 2; l.position.set(VX + x, .03, 0); scene.add(l); }
  for (let k = 0; k < 7; k++) { const l = new T.Mesh(new T.PlaneGeometry(.6, 7), TM(0xfdfcf7)); l.rotation.x = -Math.PI / 2; l.position.set(VX + 6 + k * 1.1, .03, 0); scene.add(l); } // passage piéton
  for (const z of [-5.75, 5.75]) { box(120, .2, 3.5, TM(0xeadfca), VX, .1, z, null, .03); box(120, .22, .25, TM(0xc9bca4), VX, .11, z - Math.sign(z) * 1.75, null, .02); } }
const TXAUVENT = (a, b) => canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 64); } });
// façade d'immeuble : face vers +z (côté nord) ou -z (côté sud, ry = π)
function immeuble(x, z, ry, w, h, col, toit, opt = {}) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(w, h, 5, TM(col), 0, h / 2, 0, g, .05); box(w + .5, .5, 5.6, TM(toit), 0, h + .25, 0, g, .05);
  const vit = TM(0x9fe0ff, { emissive: 0xffc860, emissiveIntensity: 0 }); g.userData.vitre = vit;
  const etages = Math.floor((h - 3.5) / 2.6), cols = Math.max(1, Math.floor(w / 2.4));
  for (let e = 0; e < etages; e++) for (let c = 0; c < cols; c++) { const fx = -w / 2 + w / cols * (c + .5), fy = 4.6 + e * 2.6;
    box(1.2, 1.5, .08, vit, fx, fy, 2.52, g, .02); box(1.4, .12, .3, TM(0xffffff), fx, fy - .8, 2.6, g, .015); for (const s of [-1, 1]) box(.35, 1.5, .06, TM(opt.volet || 0x2fb39a), fx + s * .8, fy, 2.55, g, .015); }
  if (opt.vitrine) { box(w * .62, 2.2, .1, vit, -w * .12, 1.5, 2.52, g, .02); box(1.1, 2.4, .12, TM(PAL.boisF), w * .32, 1.2, 2.53, g, .02); }
  else box(1.2, 2.3, .12, TM(PAL.boisF), 0, 1.15, 2.53, g, .02);
  if (opt.auvent) { const a = mk(new T.BoxGeometry(w * .9, .12, 1.6), new T.MeshToonMaterial({ gradientMap: GRAD, map: TXAUVENT(...opt.auvent) }), 0, 3.1, 3.2, g, .03); a.rotation.x = .3; }
  if (opt.enseigne) { const e = new T.Mesh(new T.PlaneGeometry(Math.min(w * .8, 6), 1.1), new T.MeshBasicMaterial({ map: ENS(opt.enseigne, opt.ensBg || '#fdfcf7', opt.ensInk || '#e8323c', 1024, 190) })); e.position.set(0, 3.9, 2.56); g.add(e); }
  return g; }
const RUE = [
  [VX - 26, -9.5, 0, 7, 9, 0xa8e6ff, 0x2f6fe0, {}], [VX - 18, -9.5, 0, 8, 7.5, 0xffe08a, 0xe8323c, { vitrine: true, auvent: ['#2fb39a', '#fdfcf7'], enseigne: 'LIBRAIRIE', ensInk: '#147a73' }],
  [VX - 9, -9.5, 0, 9, 10, 0xc8f59a, 0x7b4fd6, {}], [VX, -9.5, 0, 9, 8, 0xffc2d4, 0x8a3a1a, { vitrine: true, auvent: ['#e8323c', '#fdfcf7'], enseigne: 'BOULANGERIE ROSA', ensInk: '#8a3a1a', volet: 0xe8323c }],
  [VX + 9, -9.5, 0, 8, 8.5, 0xffd0a0, 0x2fb39a, { vitrine: true, auvent: ['#2f6fe0', '#fdfcf7'], enseigne: 'CAFÉ DU COIN', ensInk: '#2f6fe0' }], [VX + 18, -9.5, 0, 9, 11, 0xe3c8ff, 0xe8323c, {}],
  [VX + 27, -9.5, 0, 8, 8, 0xfff0b3, 0x2f6fe0, {}],
  [VX - 22, 9.5, Math.PI, 9, 9, 0xffd0a0, 0x2f6fe0, {}], [VX - 12, 9.5, Math.PI, 9, 7.5, 0xa8e6ff, 0xe8323c, { vitrine: true, auvent: ['#ffd23f', '#fdfcf7'], enseigne: 'FLEURS', ensInk: '#e8323c' }],
  [VX - 2, 9.5, Math.PI, 9, 10, 0xffe08a, 0x7b4fd6, {}], [VX + 8, 9.5, Math.PI, 9, 8, 0xc8f59a, 0xe8323c, {}], [VX + 18, 9.5, Math.PI, 9, 10.5, 0xffc2d4, 0x2fb39a, {}],
].map(a => immeuble(...a));
// lampadaires + arbres en pots
const LAMPES = []; for (let x = -25; x <= 25; x += 10) { const g = new T.Group(); g.position.set(VX + x, 0, -4.35); scene.add(g); cyl(.08, .11, 4.6, TM(0x2a3a5a), 0, 2.3, 0, g, 10, .02);
  box(.9, .08, .08, TM(0x2a3a5a), .4, 4.55, 0, g, .015); const b = sph(.24, TM(0xfff2c0, { emissive: 0xffd27a, emissiveIntensity: .3 }), .8, 4.4, 0, g, 12, .02); g.userData.ampoule = b; LAMPES.push(g); }
for (const x of [-21, -4, 13, 22]) { cyl(.5, .4, .6, TM(0xc8714f), VX + x, .5, -6.6, null, 14, .03); sph(.9, TM(PAL.herbe2), VX + x, 1.6, -6.6, null, 14, .04); }
// étal de la boulangerie + croissants
const etal = new T.Group(); etal.position.set(VX, .2, -6.4); scene.add(etal);
box(3.4, .95, 1.1, TM(0xfdfcf7), 0, .48, 0, etal, .03); box(3.6, .1, 1.3, TM(0x8a4a2a), 0, 1.0, 0, etal, .03); box(3.4, .3, .06, new T.MeshToonMaterial({ gradientMap: GRAD, map: TXAUVENT('#e8323c', '#fdfcf7') }), 0, .8, .56, etal, .01);
const PLATEAU = new T.Group(); scene.add(PLATEAU); box(1.1, .04, .6, TM(0xb0b0b8), 0, 0, 0, PLATEAU, .015);
const CROISSANTS = []; const croissant = (x, z) => { const c = mk(new T.TorusGeometry(.12, .06, 10, 16, Math.PI * 1.3), TM(0xe8a040), x, .07, z, PLATEAU, .012); c.rotation.set(Math.PI / 2, 0, -Math.PI * .15); c.userData.o = [x, .07, z]; CROISSANTS.push(c); return c; };
for (let i = 0; i < 6; i++) croissant(-.33 + (i % 3) * .33, i < 3 ? -.14 : .14);
// arrêt de bus
const arret = new T.Group(); arret.position.set(VX + 13, .2, -6.3); scene.add(arret);
{ box(4.2, 2.4, .08, TM(0xbfe8ff, { transparent: true, opacity: .55 }), 0, 1.4, -.9, arret, .02); box(4.6, .14, 2.1, TM(PAL.rouge), 0, 2.65, -.1, arret, .03); for (const x of [-2.1, 2.1]) cyl(.06, .06, 2.6, TM(0x2a3a5a), x, 1.3, -.9, arret, 8, .015);
  box(3, .1, .5, TM(PAL.bois), 0, .55, -.55, arret, .02); for (const x of [-1.2, 1.2]) box(.08, .5, .08, TM(0x2a3a5a), x, .27, -.55, arret, .01);
  cyl(.05, .05, 3.1, TM(0x2a3a5a), 2.6, 1.55, .6, arret, 8, .015); const pa = new T.Mesh(new T.PlaneGeometry(.95, .95), new T.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1a1022'; g.stroke(); g.fillStyle = '#1a1022'; g.font = '110px BG'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUS', 128, 136); }) }));
  pa.position.set(2.6, 2.95, .64); arret.add(pa); }
// bus (jaune, se déplace sur la route)
const BUS = new T.Group(); scene.add(BUS);
{ box(9, 2.6, 2.7, TM(0xffc21a), 0, 1.75, 0, BUS, .05); box(9.05, .5, 2.75, TM(0x2f6fe0), 0, .7, 0, BUS, .03); box(8.4, .9, 2.74, TM(0x9fe0ff), -.2, 2.25, 0, BUS, .02);
  for (let k = 0; k < 6; k++) box(.1, .92, 2.78, TM(0xffc21a), -3.8 + k * 1.4, 2.25, 0, BUS, 0); box(.12, 1.2, 2.2, TM(0x9fe0ff), 4.52, 2.1, 0, BUS, .02);
  for (const [x, z] of [[-3, 1.3], [3, 1.3], [-3, -1.3], [3, -1.3]]) { const w = cyl(.48, .48, .35, TM(0x1a1022), x, .5, z, BUS, 16, .02); w.rotation.x = Math.PI / 2; }
  const p = new T.Mesh(new T.PlaneGeometry(2.6, .45), new T.MeshBasicMaterial({ map: ENS('7:12 · CENTRE', '#1a1022', '#ffd23f', 512, 88, 'BG') })); p.position.set(4.6, 3.25, 0); p.rotation.y = Math.PI / 2; BUS.add(p); BUS.visible = false; }

// ---------- chambres (Kaï : x = 300 existante ; Tom : x = 340) ----------
function chevet(g, x, z) { box(.7, .6, .6, TM(PAL.bois), x, .3, z, g, .025); const r = new T.Group(); r.position.set(x, .6, z); g.add(r);
  const c = cyl(.17, .17, .12, TM(0xe8323c), 0, .19, 0, r, 20, .015); c.rotation.x = Math.PI / 2; const fa = new T.Mesh(new T.CircleGeometry(.14, 24), new T.MeshBasicMaterial({ color: 0xfdfcf7 })); fa.position.set(0, .19, .065); r.add(fa);
  for (const s of [-1, 1]) sph(.06, TM(0xffd23f), s * .1, .35, 0, r, 10, .012); for (const s of [-1, 1]) cyl(.015, .015, .1, TM(0x1a1022), s * .1, .06, 0, r, 6, 0);
  const ai = box(.015, .1, .01, TM(0x1a1022), 0, .23, .07, r, 0); g.userData.reveil = r; return r; }
chevet(chambre, 1.6, -2.5);
const chambreTom = new T.Group(); chambreTom.position.set(340, 0, 0); scene.add(chambreTom);
{ const g = chambreTom; const TXP = canvasTex(512, 512, (c) => { for (let y = 0; y < 512; y += 64) { c.fillStyle = y / 64 % 2 ? '#b98a5b' : '#ad7f50'; c.fillRect(0, y, 512, 64); c.fillStyle = 'rgba(60,40,20,.5)'; c.fillRect(0, y, 512, 3); } }, [3, 3]);
  const s2 = mk(new T.PlaneGeometry(9, 9), TM(0xffffff, { map: TXP }), 0, .01, 0, g, 0); s2.rotation.x = -Math.PI / 2;
  const mur = TM(0xcfe8c0); box(9, 4.5, .2, mur, 0, 2.25, -3.2, g, .03); box(.2, 4.5, 9, mur, -3.6, 2.25, 0, g, .03);
  const fen = box(1.8, 1.6, .06, new T.MeshBasicMaterial({ color: 0x16247a }), 1.5, 2.6, -3.08, g, 0); g.userData.fen = fen; box(1.9, .1, .12, TM(0xfdfcf7), 1.5, 1.78, -3.05, g, .01);
  box(2.4, .35, 3.6, TM(0x6b8fd6), 0, .18, -1.3, g, .03); box(2.3, .22, 3.5, TM(0xffffff), 0, .45, -1.3, g, .03);
  const couette = box(2.32, .3, 2.1, TM(0xff8a2a), 0, .86, -.7, g, .03); g.userData.couette = couette; box(2.4, 1.1, .2, TM(0x6b8fd6), 0, .55, -3.08, g, .03);
  const post = new T.Mesh(new T.PlaneGeometry(1.1, 1.4), new T.MeshBasicMaterial({ map: canvasTex(220, 280, (c) => { c.fillStyle = '#2f6fe0'; c.fillRect(0, 0, 220, 280); c.fillStyle = '#ffd23f'; c.font = '58px BG'; c.textAlign = 'center'; c.fillText('GAME', 110, 120); c.fillText('OVER', 110, 190); }) })); post.position.set(-1.9, 2.6, -3.08); g.add(post);
  const lampe = new T.PointLight(0xffc77a, 0, 7, 1.5); lampe.position.set(-1.6, 1.4, -2.2); g.add(lampe); g.userData.lampe = lampe; chevet(g, 1.6, -2.5); }

// ---------- oreillers « normaux » ----------
function oreiller(w, h, d, col, opt = {}) { const geo = new T.BoxGeometry(w, h, d, 28, 8, 18), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const nx = x / (w / 2), nz = z / (d / 2), puff = (1 - nx ** 4) * (1 - nz ** 4);
    let yy = (y > 0 ? 1 : -.55) * (h / 2) * (.18 + .82 * puff); if (opt.bosses && y > 0) yy += h * .28 * Math.max(0, Math.sin(x * 9 + 1) * Math.sin(z * 11 + 2)) * puff;
    if (opt.froisse && y > 0) yy += h * .25 * Math.sin(x * 23) * Math.sin(z * 17) * puff; if (opt.creux && y > 0) yy -= h * .35 * Math.exp(-(x * x) / .02 - (z * z) / .03) ;
    pos.setXYZ(i, x * (1 - .06 * Math.abs(y) / h * (1 - puff)), yy + h * .3, z); }
  geo.computeVertexNormals(); const g = new T.Group(); const m = mk(geo, TM(col), 0, 0, 0, g, .012); g.userData.mesh = m; scene.add(g); g.visible = false; return g; }
const OR_PLAT = oreiller(.85, .07, .45, 0xf4f1e8, { froisse: true, creux: true });                 // « plat comme une crêpe »
const OR_HAUT = new T.Group(); scene.add(OR_HAUT); OR_HAUT.visible = false;                           // trop haut : deux gros oreillers empilés
{ const a = oreiller(.85, .3, .45, 0xffe08a), b = oreiller(.8, .3, .43, 0xa8e6ff); [a, b].forEach((o, i) => { o.visible = true; scene.remove(o); OR_HAUT.add(o); o.position.y = i * .26; o.rotation.y = i * .08; }); }
const OR_BOSSES = oreiller(.85, .22, .45, 0xe8e0ff, { bosses: true });                              // plein de bosses

// ambiance pour la rue (ombres recentrées sur la ville)
function villeLum(k) { ambiance(k); sun.target.position.set(VX, 0, 0); sun.position.x += VX; LAMPES.forEach(l => l.userData.ampoule.material.emissiveIntensity = k === 'nuit' ? 2.5 : .3); }

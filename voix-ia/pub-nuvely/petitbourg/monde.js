// PETITBOURG — la ville (maquette miniature européenne). Toujours la même géographie, voir BIBLE.md.
const W = 1080, H = 1920, T = THREE;
const R = new T.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .82;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, W / H, .05, 300);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, b) => cl((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3), eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const MAT = {}; const M = (c, o = {}) => { const k = c + JSON.stringify(o); return MAT[k] || (MAT[k] = new T.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, ...o })); };
function box(w, h, d, mat, x = 0, y = 0, z = 0, par) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (par || scene).add(m); return m; }
function cyl(rt, rb, h, mat, x, y, z, par, seg = 16) { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (par || scene).add(m); return m; }
function sph(r, mat, x, y, z, par, seg = 16) { const m = new T.Mesh(new T.SphereGeometry(r, seg, seg * .75 | 0), mat); m.position.set(x, y, z); m.castShadow = true; (par || scene).add(m); return m; }
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }

// ---------- palette Petitbourg ----------
const PAL = { sauge: 0x9db59a, sauge2: 0x7f9c7c, beige: 0xe6d6bd, creme: 0xf4ecdc, terre: 0xc8714f, tuile: 0xb45f43, bleu: 0x9fc0d6, bleu2: 0x7ea6c2, brun: 0x7a5236, brunF: 0x4f3423, rose: 0xe9b8a8, jaune: 0xeed49a };

// ---------- lumière : soleil du matin, doux et chaud ----------
const hemi = new T.HemisphereLight(0xfff0dc, 0x7a6a52, .5); scene.add(hemi);
const sun = new T.DirectionalLight(0xffd9a6, 2.5); sun.position.set(-22, 30, 18); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 120 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun, sun.target);
const fill = new T.DirectionalLight(0xbcd4ff, .35); fill.position.set(20, 12, -10); scene.add(fill);
scene.background = new T.Color(0xa9cfe2); scene.fog = new T.Fog(0xc9dde2, 50, 130);

// ---------- textures ----------
const TX = {
  pave: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8f8270'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 20; x < w + 40; x += 40) { const v = 128 + rnd(x * 3 + y) * 45 | 0; g.fillStyle = `rgb(${v + 34},${v + 18},${v})`; g.beginPath(); g.roundRect(x - 18, y + 2, 36, 28, 8); g.fill(); } }, [10, 10]),
  tuile: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b45f43'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 22) for (let x = (y / 22 % 2) * 16; x < w + 32; x += 32) { g.fillStyle = `rgba(${120 + rnd(x + y * 7) * 60 | 0},50,30,.55)`; g.beginPath(); g.arc(x, y + 22, 15, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(70,30,20,.35)'; g.lineWidth = 2; g.stroke(); } }, [3, 2]),
  crepi: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(0,0,0,${rnd(i) * .05})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); } }, [2, 2]),
  herbe: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#93b07f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${60 + rnd(i) * 60 | 0},${110 + rnd(i + 3) * 50 | 0},60,.5)`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 4); } }, [8, 8]),
  bois: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a5a3a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { g.fillStyle = `rgba(60,35,20,${.1 + rnd(y) * .15})`; g.fillRect(0, y, w, 2); } }, [1, 1]),
  parquet: canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 64; x < w + 128; x += 128) { const v = rnd(x + y * 3); g.fillStyle = `rgb(${150 + v * 30 | 0},${100 + v * 20 | 0},${62 + v * 12 | 0})`; g.fillRect(x - 128, y, 126, 30); } }, [4, 4]),
};
function enseigne(txt, bg, ink, w = 512, h = 128) { return canvasTex(w, h, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 18); g.fill(); g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 12); g.stroke();
  g.fillStyle = ink; g.font = `600 ${h * .42}px PF, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); }); }

// ---------- sol ----------
const sol = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshStandardMaterial({ map: TX.herbe, roughness: 1 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
function pave(w, d, x, z) { const t = TX.pave.clone(); t.needsUpdate = true; t.repeat.set(w / 2.2, d / 2.2); const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: t, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); m.receiveShadow = true; scene.add(m); return m; }
pave(26, 22, 0, -1);            // place centrale
pave(8, 60, 0, 38);              // rue du Marché (vers le sud, quartier résidentiel)
pave(40, 6, 0, -16);             // rue de la Mairie (derrière)

// ---------- bâtiments ----------
// face = direction de la façade : 'z+' (vers le sud), 'x+' (vers l'est), 'x-' (vers l'ouest)
const MAISONS = [];
function maison(o) {
  const g = new T.Group(); scene.add(g); g.position.set(o.x, 0, o.z); g.rotation.y = { 'z+': 0, 'x+': Math.PI / 2, 'x-': -Math.PI / 2, 'z-': Math.PI }[o.face || 'z+'];
  const { w, h, d } = o, wall = new T.MeshStandardMaterial({ color: o.col, map: TX.crepi, roughness: .95 });
  box(w, h, d, wall, 0, h / 2, 0, g); box(w + .2, .35, d + .2, M(PAL.creme), 0, .17, 0, g); // soubassement
  // toit à deux pans (tuiles)
  const rh = o.rh || w * .32, sh = new T.Shape(); sh.moveTo(-w / 2 - .35, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + .35, 0); sh.lineTo(-w / 2 - .35, 0);
  const rg = new T.ExtrudeGeometry(sh, { depth: d + .6, bevelEnabled: false }); rg.translate(0, 0, -(d + .6) / 2);
  const roof = new T.Mesh(rg, new T.MeshStandardMaterial({ map: TX.tuile, color: o.roof || 0xffffff, roughness: .9 })); roof.position.y = h; roof.castShadow = roof.receiveShadow = true; g.add(roof);
  box(.5, 1.2, .5, M(PAL.creme), w * .25, h + rh * .55, -d * .15, g); box(.62, .14, .62, M(PAL.brunF), w * .25, h + rh * .55 + .6, -d * .15, g); // cheminée
  // fenêtres à volets sur chaque étage
  const vitre = new T.MeshStandardMaterial({ color: 0x3d5566, roughness: .2, metalness: .1, emissive: 0xffc46b, emissiveIntensity: 0 }); g.userData.vitre = vitre; // s'allume la nuit
  const etages = o.etages || Math.max(1, Math.floor((h - 1.2) / 2.2)), nf = o.nf || Math.max(2, Math.round(w / 2.2));
  for (let e = 0; e < etages; e++) for (let i = 0; i < nf; i++) {
    if (e === 0 && o.rdc) continue; const fx = -w / 2 + (i + .5) * w / nf, fy = (o.rdc ? 3.1 : 1.6) + e * 2.2 + (o.rdc ? e * 0 : 0);
    if (fy > h - .9) continue;
    box(.85, 1.15, .08, vitre, fx, fy, d / 2 + .02, g);
    box(.95, .1, .16, M(PAL.creme), fx, fy - .62, d / 2 + .06, g); box(.95, .1, .12, M(PAL.creme), fx, fy + .62, d / 2 + .04, g);
    box(.06, 1.1, .05, M(0xffffff), fx, fy, d / 2 + .07, g);
    const vc = o.volets || PAL.sauge2; box(.42, 1.2, .07, M(vc), fx - .66, fy, d / 2 + .06, g); box(.42, 1.2, .07, M(vc), fx + .66, fy, d / 2 + .06, g);
    box(.8, .5, .05, M(rnd(i + e * 7 + o.x) > .5 ? 0xf6efe2 : 0xf0d9c6), fx, fy + .25, d / 2 + .045, g); // rideaux
    if ((i + e) % 2 === 0) { box(.95, .22, .28, M(PAL.brun), fx, fy - .78, d / 2 + .2, g); for (let k = 0; k < 4; k++) sph(.1, M([0xe76f6f, 0xf2c14e, 0xf4f1ea, 0xd98bb4][(k + i) % 4]), fx - .33 + k * .22, fy - .6, d / 2 + .22, g, 8); }
  }
  if (o.porte !== false) { const px = o.porteX || (o.rdc ? -w / 2 + 1.2 : 0); box(1.1, 2.1, .1, new T.MeshStandardMaterial({ map: TX.bois, roughness: .7 }), px, 1.05 + .2, d / 2 + .04, g); sph(.06, M(0xd8b55a, { metalness: .6, roughness: .3 }), px + .38, 1.2, d / 2 + .12, g, 8); box(1.4, .12, .4, M(PAL.creme), px, 2.42, d / 2 + .12, g); }
  if (o.rdc) { // commerce : vitrine, store, enseigne
    const vw = w - 3.2; box(vw, 1.9, .08, M(0xbfd6de, { roughness: .1, metalness: .2, transparent: true, opacity: .85 }), w / 2 - 1 - vw / 2 + .2, 1.45, d / 2 + .03, g);
    box(vw + .2, .12, .3, M(PAL.brunF), w / 2 - 1 - vw / 2 + .2, .5, d / 2 + .12, g);
    const store = box(vw + .6, .12, 1.3, M(o.store || PAL.terre), w / 2 - 1 - vw / 2 + .2, 2.75, d / 2 + .62, g); store.rotation.x = .28;
    for (let k = 0; k < Math.floor(vw / .6); k++) box(.28, .13, 1.32, M(0xf4ecdc), w / 2 - 1 - vw + .55 + k * .6, 2.76, d / 2 + .63, g).rotation.x = .28;
    const ens = new T.Mesh(new T.PlaneGeometry(o.ensW || 3.6, (o.ensW || 3.6) / 4), new T.MeshStandardMaterial({ map: enseigne(o.enseigne, o.ensBg || '#f4ecdc', o.ensInk || '#4f3423'), roughness: .6 })); ens.position.set(0, 3.35 + .15, d / 2 + .07); g.add(ens);
    if (o.vitrine) o.vitrine(g, w / 2 - 1 - vw / 2 + .2, d / 2 - .4);
  }
  if (o.balcon) { box(w * .5, .12, .8, M(PAL.creme), 0, 3.85, d / 2 + .4, g); for (let k = 0; k < 9; k++) box(.05, .55, .05, M(0x3a3a3a), -w * .25 + k * w * .5 / 8, 4.18, d / 2 + .78, g); box(w * .5, .05, .05, M(0x3a3a3a), 0, 4.45, d / 2 + .78, g);
    for (let k = 0; k < 6; k++) sph(.14, M([0xe76f6f, 0xf2c14e, 0xd98bb4][k % 3]), -w * .2 + k * w * .08, 4.05, d / 2 + .7, g, 8); }
  MAISONS.push(g); return g;
}
// pains et viennoiseries dans la vitrine de la boulangerie
function vitrinePain(g, x, z) { for (let i = 0; i < 9; i++) { const m = sph(.16, M(0xd59a52), x - 1.6 + (i % 5) * .7, .75 + Math.floor(i / 5) * .4, z, g, 10); m.scale.set(1.8, .8, 1); } box(3.6, .08, .5, M(PAL.creme), x, .6, z, g); }
function vitrineCafe(g, x, z) { for (let i = 0; i < 5; i++) cyl(.1, .08, .2, M(0xf4ecdc), x - 1 + i * .5, .8, z, g, 10); }
function vitrinePharma(g, x, z) { for (let i = 0; i < 8; i++) box(.22, .3, .18, M([0xf4ecdc, 0x9db59a, 0x9fc0d6][i % 3]), x - 1.2 + (i % 4) * .7, .85 + Math.floor(i / 4) * .45, z, g); }
function vitrinePoste(g, x, z) { for (let i = 0; i < 4; i++) box(.5, .4, .4, M(0xc9a77c), x - .9 + i * .6, .75, z, g); }

// ---------- la place et ses commerces ----------
const HAUT = {};
HAUT.boulangerie = maison({ x: -12.5, z: -5, face: 'x+', w: 7, h: 6.4, d: 5, col: PAL.jaune, rdc: true, enseigne: 'Boulangerie', store: PAL.terre, vitrine: vitrinePain, balcon: true });
HAUT.cafe = maison({ x: -12.5, z: 3.5, face: 'x+', w: 7.4, h: 5.6, d: 5, col: PAL.rose, rdc: true, enseigne: 'Café du Coin', store: PAL.sauge2, vitrine: vitrineCafe, volets: PAL.bleu2 });
HAUT.poste = maison({ x: 12.5, z: -5, face: 'x-', w: 7, h: 5.8, d: 5, col: PAL.bleu, rdc: true, enseigne: 'La Poste', store: 0xe9c46a, ensBg: '#f2d36b', ensInk: '#2f4a66', vitrine: vitrinePoste, volets: PAL.creme });
HAUT.pharmacie = maison({ x: 12.5, z: 3.5, face: 'x-', w: 7, h: 6.2, d: 5, col: PAL.creme, rdc: true, enseigne: 'Pharmacie', store: PAL.sauge2, ensInk: '#3f6b48', vitrine: vitrinePharma, volets: PAL.sauge2, balcon: true });
// croix de pharmacie
{ const c = new T.Group(); c.position.set(9.35, 4.4, 5.6); c.rotation.y = -Math.PI / 2; scene.add(c); box(.9, .3, .12, M(0x5fae6a, { emissive: 0x2c6a35 }), 0, 0, 0, c); box(.3, .9, .12, M(0x5fae6a, { emissive: 0x2c6a35 }), 0, 0, 0, c); }

// ---------- la mairie (au nord de la place) ----------
const mairie = new T.Group(); scene.add(mairie); mairie.position.set(0, 0, -11.5);
{
  const g = mairie, w = 11, h = 7, d = 5.5, wall = new T.MeshStandardMaterial({ color: PAL.creme, map: TX.crepi, roughness: .95 });
  box(w, h, d, wall, 0, h / 2, 0, g); box(w + .3, .5, d + .3, M(PAL.beige), 0, .25, 0, g);
  box(w + .4, .3, d + .4, M(PAL.beige), 0, h, 0, g); box(w + .2, .25, d + .2, M(PAL.beige), 0, 3.6, 0, g);
  const rs = new T.Shape(); rs.moveTo(-w / 2 - .4, 0); rs.lineTo(-w / 2 + 1.2, 2.2); rs.lineTo(w / 2 - 1.2, 2.2); rs.lineTo(w / 2 + .4, 0);
  const rg = new T.ExtrudeGeometry(rs, { depth: d + .8, bevelEnabled: false }); rg.translate(0, 0, -(d + .8) / 2);
  const roof = new T.Mesh(rg, new T.MeshStandardMaterial({ map: TX.tuile, roughness: .9 })); roof.position.y = h + .15; roof.castShadow = true; g.add(roof);
  for (const x of [-4.2, -2.4, 2.4, 4.2]) for (const y of [2, 5.2]) { box(1, 1.6, .08, M(0x3d5566, { roughness: .2 }), x, y, d / 2 + .02, g); box(1.2, .14, .2, M(PAL.beige), x, y + .9, d / 2 + .08, g); box(.48, 1.6, .07, M(PAL.bleu2), x - .76, y, d / 2 + .06, g); box(.48, 1.6, .07, M(PAL.bleu2), x + .76, y, d / 2 + .06, g); }
  // grande porte + marches + colonnes
  const porte = box(2, 3.2, .12, new T.MeshStandardMaterial({ map: TX.bois, roughness: .7 }), 0, 1.6 + .5, d / 2 + .05, g); porte.name = 'porteMairie';
  box(.06, 3.2, .14, M(PAL.brunF), 0, 2.1, d / 2 + .1, g);
  for (const x of [-1.6, 1.6]) cyl(.22, .26, 3.6, M(PAL.beige), x, 2.2, d / 2 + .4, g, 14);
  box(4, .3, .9, M(PAL.beige), 0, 4.1, d / 2 + .45, g);
  for (let k = 0; k < 3; k++) box(4.4 - k * .4, .18, 1.6 - k * .45, M(0xd9cdb6), 0, .09 + k * .18, d / 2 + .8 - k * .22, g);
  const ens = new T.Mesh(new T.PlaneGeometry(3.6, .8), new T.MeshStandardMaterial({ map: enseigne('MAIRIE', '#f4ecdc', '#4f3423', 512, 114), roughness: .6 })); ens.position.set(0, 4.75, d / 2 + .08); g.add(ens);
  // tour de l'horloge
  const tw = 2.8; box(tw, 4.2, tw, wall, 0, h + 2.1 + 1.2, 0, g); box(tw + .3, .25, tw + .3, M(PAL.beige), 0, h + 1.3, 0, g); box(tw + .3, .25, tw + .3, M(PAL.beige), 0, h + 5.4, 0, g);
  const tr = new T.Mesh(new T.ConeGeometry(2.25, 2.8, 4), new T.MeshStandardMaterial({ map: TX.tuile, roughness: .9 })); tr.rotation.y = Math.PI / 4; tr.position.y = h + 7; tr.castShadow = true; g.add(tr);
  const cadran = new T.Mesh(new T.CircleGeometry(.95, 48), new T.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = '#f8f2e4'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = '#4f3423'; c.lineWidth = 10; c.stroke();
    c.fillStyle = '#4f3423'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.save(); c.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); c.rotate(a); c.fillRect(-4, -12, 8, 24); c.restore(); } }), roughness: .5 }));
  cadran.position.set(0, h + 3.4, tw / 2 + .02); g.add(cadran);
  const aig = (l, wd) => { const a = new T.Group(); a.position.set(0, h + 3.4, tw / 2 + .06); g.add(a); const m = new T.Mesh(new T.BoxGeometry(wd, l, .03), M(0x2b1d14)); m.position.y = l / 2 - .08; a.add(m); return a; };
  g.userData.h = aig(.55, .09); g.userData.m = aig(.8, .06);
  // drapeau
  cyl(.04, .04, 2.6, M(0x5a5a5a, { metalness: .5 }), 0, h + 9.4, 0, g, 8);
  const dr = new T.Mesh(new T.PlaneGeometry(1.3, .8, 12, 4), M(0xc8714f, { side: T.DoubleSide })); dr.position.set(.66, h + 10.2, 0); g.add(dr); g.userData.drapeau = dr;
  const blason = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ map: canvasTex(128, 128, (c) => { c.fillStyle = '#f4ecdc'; c.beginPath(); c.moveTo(64, 120); c.quadraticCurveTo(10, 90, 14, 14); c.lineTo(114, 14); c.quadraticCurveTo(118, 90, 64, 120); c.fill(); c.fillStyle = '#9db59a'; c.font = '600 60px Georgia'; c.textAlign = 'center'; c.fillText('P', 64, 82); }), transparent: true, side: T.DoubleSide })); blason.position.set(.66, h + 10.2, .01); g.add(blason);
}
function heure(hh, mm) { const u = mairie.userData; u.m.rotation.z = -mm / 60 * Math.PI * 2; u.h.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2; }
function drapeau(t) { const g = mairie.userData.drapeau.geometry, pp = g.attributes.position; if (!g.userData.o) g.userData.o = pp.array.slice(); const o0 = g.userData.o; for (let i = 0; i < pp.count; i++) { const x = o0[i * 3] + .65; pp.setZ(i, Math.sin(x * 4 - t * 5) * .08 * x); } pp.needsUpdate = true; }

// ---------- fontaine ----------
const fontaine = new T.Group(); scene.add(fontaine); fontaine.position.set(0, 0, 0);
{ const pierre = M(0xd9cdb6), g = fontaine; cyl(2.4, 2.5, .7, pierre, 0, .35, 0, g, 32); const eau = cyl(2.15, 2.15, .1, M(0x8fc1cf, { roughness: .05, metalness: .2, transparent: true, opacity: .85 }), 0, .62, 0, g, 32); eau.castShadow = false;
  cyl(.35, .45, 1.6, pierre, 0, 1.2, 0, g, 16); cyl(1.1, .5, .35, pierre, 0, 2, 0, g, 24); cyl(.18, .22, .8, pierre, 0, 2.5, 0, g, 12); sph(.28, pierre, 0, 2.95, 0, g, 14);
  g.userData.jets = [0, 1, 2, 3].map(i => { const j = sph(.07, M(0xbfe3ee, { transparent: true, opacity: .8, roughness: .1 }), 0, 2, 0, g, 8); j.userData.i = i; return j; }); }
function eau(t) { fontaine.userData.jets.forEach(j => { const a = j.userData.i / 4 * Math.PI * 2 + .4, f = (t * .9 + j.userData.i * .25) % 1; j.position.set(Math.cos(a) * (.55 + f * .55), 2.1 + Math.sin(f * Math.PI) * .45 - f * 1.3, Math.sin(a) * (.55 + f * .55)); j.scale.setScalar(1 - f * .5); }); }

// ---------- terrasse du café ----------
for (let i = 0; i < 3; i++) { const x = -7.6, z = 1.2 + i * 2.2; cyl(.05, .05, .75, M(0x3a3a3a), x, .38, z, null, 8); cyl(.42, .42, .05, M(0xf4ecdc), x, .78, z, null, 20);
  for (const s of [-1, 1]) { const ch = new T.Group(); ch.position.set(x + s * .65, 0, z); scene.add(ch); box(.45, .05, .45, M(PAL.sauge2), 0, .46, 0, ch); box(.45, .5, .05, M(PAL.sauge2), s * .2 > 0 ? 0 : 0, .72, s * -.2, ch).rotation.y = Math.PI / 2; [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([a, b]) => box(.04, .46, .04, M(0x3a3a3a), a, .23, b, ch)); }
  cyl(.04, .04, 2, M(0xf4ecdc), x, 1, z, null, 6); const par = new T.Mesh(new T.ConeGeometry(1, .45, 8), M(i % 2 ? PAL.terre : PAL.creme)); par.position.set(x, 2.15, z); par.castShadow = true; scene.add(par); }

// ---------- mobilier urbain ----------
function lampadaire(x, z) { cyl(.07, .1, 3.4, M(0x2f3b35), x, 1.7, z, null, 8); cyl(.25, .1, .1, M(0x2f3b35), x, 3.45, z, null, 8); const v = box(.32, .45, .32, M(0xfff1c9, { emissive: 0xffe0a0, emissiveIntensity: .25 }), x, 3.7, z); const c = new T.Mesh(new T.ConeGeometry(.32, .3, 4), M(0x2f3b35)); c.rotation.y = Math.PI / 4; c.position.set(x, 4.05, z); scene.add(c); }
[[-8.5, -8], [8.5, -8], [-8.5, 9], [8.5, 9], [-4.6, 16], [4.6, 16], [-4.6, 30], [4.6, 30]].forEach(([x, z]) => lampadaire(x, z));
function velo(x, z, ry, col) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); [-.45, .45].forEach(a => { const r = new T.Mesh(new T.TorusGeometry(.3, .035, 8, 20), M(0x222222)); r.position.set(a, .32, 0); g.add(r); }); box(.95, .05, .05, M(col), 0, .55, 0, g).rotation.z = -.1; box(.05, .45, .05, M(col), -.15, .5, 0, g); box(.25, .06, .1, M(0x3a2a1a), -.15, .76, 0, g); box(.05, .3, .5, M(0x444444), .42, .8, 0, g); box(.3, .2, .3, M(0xb48a5a), .55, .62, 0, g); }
velo(-8.8, -7.2, Math.PI / 2, PAL.bleu2); velo(-8.8, -6.2, Math.PI / 2, PAL.terre); velo(9, 7.5, Math.PI / 2, PAL.sauge2);
function voiture(x, z, ry, col) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const c = M(col, { roughness: .35, metalness: .1 });
  box(1.6, .55, 3, c, 0, .55, 0, g); const top = new T.Mesh(new T.SphereGeometry(.85, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), c); top.scale.set(.95, .65, 1.2); top.position.set(0, .82, -.15); top.castShadow = true; g.add(top);
  box(1.52, .32, 1.3, M(0x2c3e4a, { roughness: .1, metalness: .3 }), 0, 1.02, -.15, g); [[-.8, 1], [.8, 1], [-.8, -1], [.8, -1]].forEach(([a, b]) => { const w = cyl(.3, .3, .2, M(0x1b1b1b), a, .3, b, g, 16); w.rotation.z = Math.PI / 2; });
  [-.5, .5].forEach(a => sph(.1, M(0xfff6d8, { emissive: 0xfff0c0, emissiveIntensity: .3 }), a, .65, 1.5, g, 8)); return g; }
voiture(-2.6, 22, 0, 0x9fc0d6); voiture(2.6, 30, Math.PI, 0xe6b07a); voiture(-2.6, 40, 0, 0x9db59a); voiture(6.5, -17, Math.PI / 2, 0xe9b8a8);
function boiteLettres(x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); cyl(.05, .05, .9, M(0x333333), 0, .45, 0, g, 8); box(.5, .6, .35, M(0xeec14e), 0, 1.15, 0, g); box(.3, .04, .02, M(0x333333), 0, 1.3, .18, g); }
boiteLettres(8.9, -2.4, -Math.PI / 2); boiteLettres(-4.6, 18, 0);
function poubelle(x, z) { cyl(.25, .22, .7, M(0x5e7a5c), x, .35, z, null, 12); cyl(.28, .28, .06, M(0x4a6148), x, .72, z, null, 12); }
poubelle(-8.6, -2.5); poubelle(8.7, 1); poubelle(-4.5, 24);
function panneau(x, z, ry, txt) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); cyl(.04, .04, 2.6, M(0x777777, { metalness: .4 }), 0, 1.3, 0, g, 8);
  const pl = new T.Mesh(new T.PlaneGeometry(1.5, .38), new T.MeshStandardMaterial({ map: enseigne(txt, '#2f4a66', '#f4ecdc', 512, 130), side: T.DoubleSide })); pl.position.set(.6, 2.35, 0); g.add(pl); }
panneau(4.6, 12.5, 0, 'Place de la Fontaine'); panneau(-4.6, 12.5, Math.PI, 'Rue du Marché');
function arbre(x, z, s = 1) { cyl(.14 * s, .2 * s, 1.8 * s, M(PAL.brun), x, .9 * s, z, null, 8); [[0, 2.3, 0, 1.1], [.5, 2, .3, .8], [-.45, 2.05, -.25, .8], [0, 2.8, .1, .75]].forEach(([a, b, c, r], i) => { const m = sph(r * s, M([0x8fae7f, 0x7f9c6f, 0x9bb88a][i % 3], { roughness: 1 }), x + a * s, b * s, z + c * s, null, 12); m.receiveShadow = true; }); }
function banc(x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); for (let k = 0; k < 3; k++) box(1.6, .06, .14, M(PAL.brun), 0, .48, -.18 + k * .17, g); for (let k = 0; k < 2; k++) box(1.6, .12, .05, M(PAL.brun), 0, .75 + k * .18, -.3, g); [-.7, .7].forEach(a => box(.06, .5, .5, M(0x2f3b35), a, .25, 0, g)); }
// parc (sud-ouest)
{ const pk = new T.Mesh(new T.CircleGeometry(7, 40), new T.MeshStandardMaterial({ map: TX.herbe, roughness: 1, color: 0xdfffd6 })); pk.rotation.x = -Math.PI / 2; pk.position.set(-15, .03, 20); pk.receiveShadow = true; scene.add(pk);
  arbre(-17, 17, 1.2); arbre(-12, 23, 1); arbre(-18.5, 23.5, 1.1); arbre(-13, 15.5, .9); banc(-14.5, 19.5, .3); banc(-11, 18, -.6); }
// arbres autour de la place
arbre(-7.2, -9.5, .8); arbre(7.2, -9.5, .8); arbre(-7.2, 10.5, .75); arbre(7.2, 10.5, .75);
// quartier résidentiel (rue du Marché)
[[-8, 17, 'x+', PAL.beige, PAL.bleu2], [-8, 25, 'x+', PAL.sauge, PAL.creme], [-8, 33, 'x+', PAL.rose, PAL.sauge2], [8, 17, 'x-', PAL.creme, PAL.sauge2], [8, 25, 'x-', PAL.jaune, PAL.bleu2], [8, 33, 'x-', PAL.bleu, PAL.creme], [-8, 41, 'x+', PAL.creme, PAL.terre], [8, 41, 'x-', PAL.rose, PAL.sauge2]]
  .forEach(([x, z, f, c, v], i) => { HAUT['maison' + i] = maison({ x, z, face: f, w: 6, h: 5.2 + rnd(i) * 1.6, d: 5, col: c, volets: v, balcon: i % 3 === 0 }); });
// arrière de la mairie : quelques maisons pour que la ville ne s'arrête pas
[[-14, -20, PAL.rose], [-6, -22, PAL.sauge], [8, -22, PAL.beige], [16, -19, PAL.bleu]].forEach(([x, z, c], i) => HAUT['arriere' + i] = maison({ x, z, w: 7, h: 6 + rnd(i + 30) * 2, d: 5, col: c, porte: false }));
// collines au loin
for (let i = 0; i < 7; i++) { const m = sph(18 + rnd(i) * 10, M(0xa8bf98, { roughness: 1 }), -70 + i * 24, -14, -85 - rnd(i + 3) * 20, null, 20); m.scale.y = .55; }

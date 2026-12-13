// PETITBOURG — version anime shōnen (univers original). Rendu cel-shading avec contours encrés.
const W = 1080, H = 1920, T = THREE;
T.ColorManagement.legacyMode = false; // couleurs hex interprétées en sRGB : teintes franches, pas pastel
const R = new T.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.NoToneMapping;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, W / H, .05, 600);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, b) => cl((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3), eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- matériaux toon + contour encré ----------
const GRAD = (() => { const d = new Uint8Array([90, 175, 255]); const t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const MAT = {}; const TM = (c, o = {}) => { const k = c + JSON.stringify(o, (kk, v) => v && v.isTexture ? v.uuid : v); return MAT[k] || (MAT[k] = new T.MeshToonMaterial({ color: c, gradientMap: GRAD, ...o })); };
const OUTL = {}; function contourMat(w, col = 0x1a1022) { const k = w + '_' + col; if (OUTL[k]) return OUTL[k];
  const m = new T.MeshBasicMaterial({ color: col, side: T.BackSide }); m.onBeforeCompile = sh => { sh.uniforms.uW = { value: w }; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * uW;'); }; return OUTL[k] = m; } // épaisseur en uniform : chaque contour garde la sienne
function encre(mesh, w = .02) { const o = new T.Mesh(mesh.geometry, contourMat(w)); o.castShadow = false; mesh.add(o); return mesh; }
function mk(geo, mat, x = 0, y = 0, z = 0, par, w = .02) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (par || scene).add(m); if (w) encre(m, w * (window.OWF || 1)); return m; }
const box = (w, h, d, mat, x, y, z, par, ow = .02) => mk(new T.BoxGeometry(w, h, d), mat, x, y, z, par, ow);
const cyl = (rt, rb, h, mat, x, y, z, par, seg = 20, ow = .02) => mk(new T.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, par, ow);
const sph = (r, mat, x, y, z, par, seg = 20, ow = .02) => mk(new T.SphereGeometry(r, seg, Math.max(8, seg * .75 | 0)), mat, x, y, z, par, ow);
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }

// ---------- palette (vive, univers original) ----------
const PAL = { herbe: 0x4fcf63, herbe2: 0x3bb552, roc: 0xd9894a, roc2: 0xb86a35, pierre: 0xe8dcc4, ciel: 0x3aa0ff, rouge: 0xe8323c, bleu: 0x2f6fe0, jaune: 0xffd23f, orange: 0xff8a2a, violet: 0x7b4fd6, blanc: 0xfdfcf7, bois: 0xa8662e, boisF: 0x6b3d1c, peau: 0xffd7b5 };

// ---------- lumières ----------
const hemi = new T.HemisphereLight(0xffffff, 0x88a0ff, .7); scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 1.3); sun.position.set(-25, 40, 30); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);

// ---------- ciel ----------
const CIELS = {
  jour: ['#1f7bff', '#5fb6ff', '#bfe6ff'], couchant: ['#3a2a8a', '#ff6a5a', '#ffd08a'], nuit: ['#070b2e', '#16247a', '#3a3fa0'], aube: ['#3f7bff', '#ffb3a0', '#ffe9b0'] };
const ciel = new T.Mesh(new T.SphereGeometry(400, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false })); scene.add(ciel);
const TXCIEL = {}; Object.entries(CIELS).forEach(([k, [a, b, c]]) => { TXCIEL[k] = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(.42, b); gr.addColorStop(.52, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  if (k === 'nuit') for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${.3 + rnd(i) * .7})`; g.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 240, rnd(i * 5) < .1 ? 2.5 : 1.2, rnd(i * 5) < .1 ? 2.5 : 1.2); } }); });
function setCiel(k) { ciel.material.map = TXCIEL[k]; ciel.material.needsUpdate = true; }
setCiel('jour');

// ---------- sol, montagnes, pics rocheux, nuages ----------
const TXHERBE = canvasTex(256, 256, (g) => { g.fillStyle = '#4fcf63'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = rnd(i) > .5 ? '#46c25a' : '#5fdc72'; g.beginPath(); g.ellipse(rnd(i * 3) * 256, rnd(i * 5) * 256, 6 + rnd(i * 7) * 10, 3, rnd(i) * 3, 0, 7); g.fill(); } }, [60, 60]);
const sol = new T.Mesh(new T.PlaneGeometry(800, 800), TM(0xffffff, { map: TXHERBE })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3, r = 230 + rnd(i) * 40, h = 70 + rnd(i * 2) * 60; const m = mk(new T.ConeGeometry(55 + rnd(i * 3) * 30, h, 7), TM([0x7d8cf0, 0x8f7de8, 0x6f9ae8][i % 3]), Math.sin(a) * r, h / 2 - 5, -Math.cos(a) * r, null, 0); m.rotation.y = rnd(i) * 3; }
function pic(x, z, h, r) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
  const m = mk(new T.CylinderGeometry(r * .8, r, h, 9, 4), TM(PAL.roc), 0, h / 2, 0, g, .06); m.rotation.y = rnd(x) * 3;
  for (let k = 1; k < 4; k++) mk(new T.CylinderGeometry(r * (.82 - k * .01), r * (.82 - k * .01), .25, 9), TM(PAL.roc2), 0, h * k / 4, 0, g, 0);
  const cap = mk(new T.SphereGeometry(r * .85, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), TM(PAL.herbe), 0, h, 0, g, .05); cap.scale.y = .45; return g; }
[[-38, -55, 26, 4], [-52, -30, 34, 5], [44, -60, 30, 4.5], [58, -25, 22, 3.5], [-28, -85, 40, 6], [30, -95, 46, 6.5], [70, -70, 36, 5], [-75, -60, 28, 4], [-60, 20, 20, 3.5], [65, 25, 26, 4]].forEach(a => pic(...a));
const NUAGES = []; function nuage(x, y, z, s) { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  [[0, 0, 0, 3], [3, -.5, 0, 2.4], [-3, -.6, .3, 2.2], [1.4, 1.6, 0, 2.2], [-1.5, 1.2, .2, 2]].forEach(([a, b, c, r]) => mk(new T.SphereGeometry(r, 16, 12), new T.MeshToonMaterial({ color: 0xffffff, gradientMap: GRAD, emissive: 0x9fb8ff, emissiveIntensity: .25 }), a, b, c, g, .12)); NUAGES.push(g); return g; }
[[-60, 45, -150, 3], [40, 55, -170, 3.6], [110, 40, -120, 2.6], [-130, 50, -90, 3], [10, 70, -220, 4]].forEach(a => nuage(...a));

// ---------- PETITBOURG (village) ----------
const TXDALLE = canvasTex(512, 512, (g) => { g.fillStyle = '#efe2c8'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#b9a27c'; g.lineWidth = 5; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(150,120,80,.35)'; g.lineWidth = 2; const x = rnd(i) * 512, y = rnd(i * 3) * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 - rnd(i * 5) * 40, y + 20 - rnd(i * 7) * 40); g.stroke(); } }, [4, 4]);
// arène de combat (14 × 14) au centre du village
const arene = new T.Group(); scene.add(arene);
{ const base = box(14, .9, 14, TM(0xffffff, { map: TXDALLE }), 0, .45, 0, arene, .04); base.material.map.repeat.set(3.5, 3.5);
  box(14.6, .35, 14.6, TM(0xc9b48c), 0, .17, 0, arene, .04);
  for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { cyl(.35, .4, 2.2, TM(PAL.rouge), x, 1.9, z, arene, 12, .04); sph(.45, TM(PAL.jaune), x, 3.1, z, arene, 14, .04); } }
const ENS = (txt, bg, ink, w = 1024, h = 256, font = 'BG') => canvasTex(w, h, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 40); g.fill(); g.lineWidth = 14; g.strokeStyle = '#1a1022'; g.stroke(); g.fillStyle = ink; g.font = `${h * .62}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); });
// dojo (fond de l'arène)
const dojo = new T.Group(); dojo.position.set(0, 0, -17); scene.add(dojo);
{ box(16, 6, 8, TM(0xfff3dc), 0, 3, 0, dojo, .05); box(16.4, .6, 8.4, TM(PAL.boisF), 0, .3, 0, dojo, .04);
  for (let i = -3; i <= 3; i++) cyl(.32, .32, 6, TM(PAL.rouge), i * 2.5, 3, 4.1, dojo, 12, .04);
  const toit = (y, w, d, h) => { const sh = new T.Shape(); sh.moveTo(-w / 2 - 1.4, 0); sh.quadraticCurveTo(-w / 2 + .5, .3, -w / 2 + 1.2, h); sh.lineTo(w / 2 - 1.2, h); sh.quadraticCurveTo(w / 2 - .5, .3, w / 2 + 1.4, 0); sh.lineTo(-w / 2 - 1.4, 0);
    const gg = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); gg.translate(0, 0, -d / 2); return mk(gg, TM(0x2f4fbf), 0, y, 0, dojo, .06); };
  toit(6, 18, 10.5, 2.6); box(10, 2.4, 5, TM(0xfff3dc), 0, 9.6, 0, dojo, .05); toit(10.8, 12, 7, 2.2);
  sph(.5, TM(PAL.jaune), 0, 13.2, 0, dojo, 14, .04);
  const pan = new T.Mesh(new T.PlaneGeometry(6, 1.5), new T.MeshBasicMaterial({ map: ENS('DOJO DE PETITBOURG', '#ffd23f', '#e8323c', 1024, 256) })); pan.position.set(0, 5.1, 4.25); dojo.add(pan);
  for (const x of [-5, 5]) { box(2.4, 3.2, .1, TM(0xfffbe8), x, 2.3, 4.05, dojo, .03); for (let k = 1; k < 3; k++) box(.06, 3.2, .12, TM(PAL.boisF), x - 1.2 + k * .8, 2.3, 4.08, dojo, 0); }
  box(3, 3.6, .1, TM(PAL.boisF), 0, 2.4, 4.05, dojo, .03); }
// maisons colorées autour de la place
const MAISONS = [];
function maison(x, z, ry, col, toitCol, h = 5) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(5, h, 5, TM(col), 0, h / 2, 0, g, .05); const tt = mk(new T.SphereGeometry(3.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), TM(toitCol), 0, h, 0, g, .06); tt.scale.y = .55;
  const vit = TM(0x9fe0ff, { emissive: 0xffc860, emissiveIntensity: 0 }); g.userData.vitre = vit;
  for (const [a, b] of [[-1.2, h * .62], [1.2, h * .62]]) { const f = mk(new T.CircleGeometry(.62, 24), vit, a, b, 2.52, g, 0); const r = mk(new T.TorusGeometry(.62, .1, 8, 24), TM(0xffffff), a, b, 2.53, g, .02); }
  box(1.3, 2.2, .12, TM(PAL.boisF), 0, 1.1, 2.52, g, .03); box(5.4, .3, 5.4, TM(0xffffff), 0, .15, 0, g, .04); MAISONS.push(g); return g; }
[[-14, -8, .5, 0xffb3c7, PAL.rouge], [-15, 2, Math.PI / 2, 0xffe08a, PAL.bleu], [-14, 12, 2.4, 0xa8e6ff, PAL.orange], [14, -8, -.5, 0xc8f59a, PAL.violet], [15, 2, -Math.PI / 2, 0xffd0a0, 0x2fb39a], [14, 12, -2.4, 0xe3c8ff, PAL.rouge], [-6, 18, Math.PI, 0xfff0b3, 0x2f6fe0], [6, 19, Math.PI, 0xffc2a8, 0x2fb39a]]
  .forEach(a => maison(...a));
// bannière d'entrée
{ const g = new T.Group(); g.position.set(0, 0, 13); scene.add(g); for (const x of [-4, 4]) cyl(.25, .3, 6, TM(PAL.rouge), x, 3, 0, g, 12, .04); box(9.4, .5, .5, TM(PAL.rouge), 0, 5.9, 0, g, .04);
  const b = new T.Mesh(new T.PlaneGeometry(7, 1.6), new T.MeshBasicMaterial({ map: ENS('PETITBOURG', '#fdfcf7', '#2f6fe0', 1024, 240), side: T.DoubleSide })); b.position.set(0, 4.8, .3); g.add(b); }
// rochers épars + petits arbres ronds
function arbre(x, z, s = 1) { cyl(.25 * s, .35 * s, 2.2 * s, TM(PAL.bois), x, 1.1 * s, z, null, 10, .04); sph(1.5 * s, TM(PAL.herbe2), x, 3 * s, z, null, 16, .06); sph(1.1 * s, TM(PAL.herbe), x + .7 * s, 3.6 * s, z + .3 * s, null, 14, .05); }
[[-20, -14, 1.1], [20, -15, 1], [-22, 8, .9], [22, 9, 1.2], [-9, 24, .8], [10, 26, 1]].forEach(a => arbre(...a));
for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28, r = 26 + rnd(i * 3) * 30; const m = mk(new T.DodecahedronGeometry(.6 + rnd(i * 5) * 1.4), TM(PAL.roc), Math.cos(a) * r, .3, Math.sin(a) * r, null, .04); m.rotation.set(rnd(i), rnd(i * 2), 0); }
// rocher qui explose quand Kaï s'écrase dedans (morceaux animés)
const bloc = new T.Group(); bloc.position.set(-4.5, 0, -10.2); scene.add(bloc);
const MORCEAUX = []; for (let i = 0; i < 14; i++) { const m = mk(new T.DodecahedronGeometry(.35 + rnd(i) * .45), TM(PAL.roc), 0, 0, 0, bloc, .03); m.userData.o = [(rnd(i * 3) - .5) * 2.4, rnd(i * 5) * 2.2, (rnd(i * 7) - .5) * 1.2]; m.userData.v = [(rnd(i * 11) - .5) * 9, 3 + rnd(i * 13) * 6, 2 + rnd(i * 17) * 4]; MORCEAUX.push(m); }
function blocEtat(t) { MORCEAUX.forEach(m => { const [a, b, c] = m.userData.o, [u, v, w] = m.userData.v; if (t <= 0) { m.position.set(a, b, c); m.rotation.set(0, 0, 0); } else { m.position.set(a + u * t, Math.max(-.6, b + v * t - 9.8 * t * t), c + w * t); m.rotation.set(t * u, t * v, 0); } }); }
blocEtat(0);

// ---------- chambre de Kaï (intérieur, posé à x = 300) ----------
const chambre = new T.Group(); chambre.position.set(300, 0, 0); scene.add(chambre);
{ const g = chambre; const TXPAR = canvasTex(512, 512, (c) => { for (let y = 0; y < 512; y += 64) { c.fillStyle = y / 64 % 2 ? '#d99a5b' : '#cf8f50'; c.fillRect(0, y, 512, 64); c.fillStyle = 'rgba(90,50,20,.5)'; c.fillRect(0, y, 512, 3); } }, [3, 3]);
  const sol2 = mk(new T.PlaneGeometry(9, 9), TM(0xffffff, { map: TXPAR }), 0, .01, 0, g, 0); sol2.rotation.x = -Math.PI / 2;
  const mur = TM(0xfff1d6); box(9, 4.5, .2, mur, 0, 2.25, -3.2, g, .03); box(.2, 4.5, 9, mur, -3.6, 2.25, 0, g, .03);
  // fenêtre shōji + lune
  const fen = box(2.2, 1.8, .06, new T.MeshBasicMaterial({ color: 0x16247a }), 1.4, 2.5, -3.08, g, 0); g.userData.fen = fen;
  for (let k = 0; k < 4; k++) box(.06, 1.8, .1, TM(PAL.boisF), .3 + k * .73, 2.5, -3.04, g, 0); for (let k = 0; k < 3; k++) box(2.2, .06, .1, TM(PAL.boisF), 1.4, 1.6 + k * .9, -3.04, g, 0);
  const lune = new T.Mesh(new T.CircleGeometry(.3, 30), new T.MeshBasicMaterial({ color: 0xfff6c8 })); lune.position.set(1.95, 2.95, -3.0); g.add(lune); g.userData.lune = lune;
  // lit bas (futon surélevé)
  box(2.4, .35, 3.6, TM(PAL.bois), 0, .18, -1.3, g, .03); box(2.3, .22, 3.5, TM(0xffffff), 0, .45, -1.3, g, .03); // matelas, dessus y = .56
  const couette = box(2.32, .24, 2.1, TM(0x2f6fe0), 0, .66, -.55, g, .03); g.userData.couette = couette;
  box(2.4, 1.1, .2, TM(PAL.bois), 0, .55, -3.08, g, .03);
  // poster « poing » (original) + haltère + ceinture accrochée
  const post = new T.Mesh(new T.PlaneGeometry(1.1, 1.5), new T.MeshBasicMaterial({ map: canvasTex(220, 300, (c) => { c.fillStyle = '#ffd23f'; c.fillRect(0, 0, 220, 300); c.fillStyle = '#e8323c'; c.beginPath(); c.arc(110, 130, 70, 0, 7); c.fill(); c.fillStyle = '#1a1022'; c.font = '64px BG'; c.textAlign = 'center'; c.fillText('FORCE', 110, 270); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 50; c.lineTo(110 + Math.cos(a) * r, 130 + Math.sin(a) * r); } c.fill(); }) }));
  post.position.set(-1.8, 2.6, -3.08); g.add(post);
  const hal = new T.Group(); hal.position.set(-2.6, .2, .8); g.add(hal); cyl(.04, .04, 1, TM(0x777777), 0, 0, 0, hal, 8, .02).rotation.z = Math.PI / 2; for (const s of [-1, 1]) cyl(.2, .2, .14, TM(0x333333), s * .45, 0, 0, hal, 14, .02).rotation.z = Math.PI / 2;
  const lampe = new T.PointLight(0xffc77a, 0, 7, 1.5); lampe.position.set(-1.6, 1.4, -2.2); g.add(lampe); g.userData.lampe = lampe;
  const soleil = new T.SpotLight(0xffe2a0, 0, 12, .5, .6, 1); soleil.position.set(1.4, 3.5, -4.5); const tg = new T.Object3D(); tg.position.set(0, .5, -1.6); g.add(tg); soleil.target = tg; g.add(soleil); g.userData.soleil = soleil; }

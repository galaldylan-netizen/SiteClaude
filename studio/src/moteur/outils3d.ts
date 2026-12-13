// Moteur 3D commun : matériaux (décor « miniature » + personnages « anime »), contours encrés, primitives, maths d'animation.
import * as T from 'three';
T.ColorManagement.enabled = true; // couleurs hex lues en sRGB → teintes justes (pas pastel délavé)

// ---------- maths d'animation (déterministes : tout dépend du temps t) ----------
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const p = (t: number, a: number, b: number) => cl((t - a) / (b - a)); // progression 0→1 entre a et b
export const eo = (x: number) => 1 - Math.pow(1 - x, 3);                     // sortie douce
export const eio = (x: number) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const back = (x: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }; // rebond
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const L3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);

// ---------- matériaux ----------
// Personnages : ombrage « cel » à 3 paliers (look anime).
export const GRAD = (() => { const d = new Uint8Array([95, 178, 255]); const t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const cacheM = new Map<string, T.Material>();
// style « propre » (références de Dylan) : matières lisses au lieu du cel-shading, pas de contours encrés
export const STYLE = { propre: false };
export const toon = (c: number, o: any = {}) => { if (STYLE.propre) return mat(c, { roughness: .6, ...o }); const k = 't' + c + JSON.stringify(o, (kk, v) => (v && v.isTexture ? v.uuid : v)); if (!cacheM.has(k)) cacheM.set(k, new T.MeshToonMaterial({ color: c, gradientMap: GRAD, ...o })); return cacheM.get(k) as T.MeshToonMaterial; };
// Décor : matière mate de maquette (plâtre peint, bois, terre cuite).
export const mat = (c: number, o: any = {}) => { const k = 'm' + c + JSON.stringify(o, (kk, v) => (v && v.isTexture ? v.uuid : v)); if (!cacheM.has(k)) cacheM.set(k, new T.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o })); return cacheM.get(k) as T.MeshStandardMaterial; };

// Contour encré (coque inversée). L'épaisseur est un uniform : sinon three.js réutilise le même shader pour toutes les épaisseurs.
const cacheC = new Map<string, T.Material>();
export function contourMat(w: number, col = 0x2a1c18) { const k = w + '_' + col; if (cacheC.has(k)) return cacheC.get(k)!;
  const m = new T.MeshBasicMaterial({ color: col, side: T.BackSide });
  m.onBeforeCompile = (sh) => { sh.uniforms.uW = { value: w }; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * uW;'); };
  cacheC.set(k, m); return m; }
export let EPAISSEUR = 1; export const setEpaisseur = (k: number) => { EPAISSEUR = k; };
export function encre(mesh: T.Mesh, w = .02) { if (STYLE.propre) return mesh; const o = new T.Mesh(mesh.geometry, contourMat(w * EPAISSEUR)); o.castShadow = false; mesh.add(o); return mesh; }

// ---------- primitives ----------
export function mk(geo: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0, par?: T.Object3D, w = 0) {
  const me = new T.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; if (par) par.add(me); if (w) encre(me, w); return me; }
export const box = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number, par?: T.Object3D, ow = 0) => mk(new T.BoxGeometry(w, h, d), m, x, y, z, par, ow);
export const cyl = (rt: number, rb: number, h: number, m: T.Material, x: number, y: number, z: number, par?: T.Object3D, seg = 20, ow = 0) => mk(new T.CylinderGeometry(rt, rb, h, seg), m, x, y, z, par, ow);
export const sph = (r: number, m: T.Material, x: number, y: number, z: number, par?: T.Object3D, seg = 20, ow = 0) => mk(new T.SphereGeometry(r, seg, Math.max(8, (seg * .75) | 0)), m, x, y, z, par, ow);
// boîte aux arêtes arrondies (maquette : rien n'est coupant)
export function rbox(w: number, h: number, d: number, r: number, m: T.Material, x: number, y: number, z: number, par?: T.Object3D, ow = 0) {
  const g = new T.BoxGeometry(w, h, d, 6, 6, 6), P = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(); const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); c.set(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz)); const n = v.clone().sub(c); if (n.length() > 0) n.normalize().multiplyScalar(r); P.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); }
  g.computeVertexNormals(); return mk(g, m, x, y, z, par, ow); }
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep?: [number, number]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
// panneau / enseigne peint à la main
export const enseigne = (txt: string, bg: string, ink: string, w = 1024, h = 220, font = 'Titre') => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.beginPath(); (g as any).roundRect(10, 10, w - 20, h - 20, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = ink; g.stroke();
  g.fillStyle = ink; g.font = `${h * .5}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
export const plan = (w: number, h: number, tex: T.Texture, x: number, y: number, z: number, par: T.Object3D, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; };

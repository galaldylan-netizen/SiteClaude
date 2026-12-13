// @ts-nocheck
// STYLE ANIME (cel-shading + contours encrés + yeux d'anime dessinés), appliqué par-dessus un personnage perso3d.
// animiser(c) : matières « toon » à 3 paliers, coque inversée noire sur chaque volume, yeux/sourcils/nez peints sur une
// calotte du visage (une texture par expression), clignement peint. Même squelette → pose(), danseShow() marchent toujours.
import * as T from 'three';
import { canvasTex, contourMat } from '../moteur/outils3d';

export const GRAD_ANIME = (() => { const d = new Uint8Array([88, 88, 168, 255, 255]); const t = new T.DataTexture(d, 5, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
export const GRAD_PEAU = (() => { const d = new Uint8Array([196, 196, 255, 255, 255]); const t = new T.DataTexture(d, 5, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const TOON = new Map();
function toonDe(s) { if (TOON.has(s.uuid)) return TOON.get(s.uuid);
  const m = new T.MeshToonMaterial({ color: s.color, map: s.map, vertexColors: s.vertexColors, gradientMap: GRAD_ANIME, emissive: s.emissive, emissiveIntensity: s.emissiveIntensity, transparent: s.transparent, opacity: s.opacity, side: s.side });
  TOON.set(s.uuid, m); return m; }

// ---------- visage peint ----------
// calotte avant de la tête : phi ∈ [π/2 − .95, π/2 + .95], theta ∈ [.75, 1.75] → toile 1024 × 540 (pixels ≈ carrés)
const PH0 = Math.PI / 2 - .95, PHL = 1.9, TH0 = .75, THL = 1.0, W = 1024, H = 540;
const proj = (x, y, r = .3) => { const th = Math.acos(Math.max(-1, Math.min(1, y / r))), st = Math.sin(th); const ph = Math.acos(Math.max(-1, Math.min(1, -x / (r * st)))); return [(ph - PH0) / PHL * W, (th - TH0) / THL * H]; };
const ink = '#1a1012';
function oeil(g, cx, cy, s, iris, ex, ferme) { // s = +1 œil gauche du perso (à droite de l'image), −1 l'autre
  g.save(); g.translate(cx, cy); g.scale(s, 1); // le coin extérieur est vers +x
  const w = 128, h = ex === 'choc' ? 104 : ex === 'colere' || ex === 'determine' ? 70 : 90;
  if (ferme || ex === 'dort') { g.strokeStyle = ink; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w * .8, -4); g.quadraticCurveTo(0, 26, w * .85, -6); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(w * .8, -6); g.lineTo(w * 1.0, -16); g.stroke(); g.restore(); return; }
  if (ex === 'joie') { g.strokeStyle = ink; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w * .75, 10); g.quadraticCurveTo(0, -38, w * .8, 10); g.stroke(); g.restore(); return; }
  const lid = ex === 'fatigue' ? .5 : ex === 'zombie' ? .62 : ex === 'baille' ? .7 : ex === 'malin' ? .3 : 0;
  // forme de l'œil (amande) + blanc
  const amande = () => { g.beginPath(); g.moveTo(-w * .85, 6); g.bezierCurveTo(-w * .6, -h * 1.05, w * .55, -h * 1.15, w * .95, -h * .25); g.bezierCurveTo(w * .7, h * .75, -w * .45, h * .95, -w * .85, 6); g.closePath(); };
  amande(); g.fillStyle = '#fffaf4'; g.fill(); g.save(); amande(); g.clip();
  // iris (dégradé vertical) + pupille + reflets
  const ir = ex === 'choc' ? .55 : 1, ix = 8, iy = 8, rw = 58 * ir, rh = 78 * ir;
  const gr = g.createLinearGradient(0, iy - rh, 0, iy + rh); gr.addColorStop(0, shade(iris, .35)); gr.addColorStop(.45, iris); gr.addColorStop(1, shade(iris, 1.45));
  g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, rw, rh, 0, 0, 7); g.fill(); g.strokeStyle = shade(iris, .3); g.lineWidth = 4; g.stroke();
  g.fillStyle = '#0d0606'; g.beginPath(); g.ellipse(ix, iy + 2, rw * .45, rh * .5, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(ix - rw * .35, iy - rh * .45, rw * .32, rh * .24, -.4, 0, 7); g.fill(); g.beginPath(); g.arc(ix + rw * .4, iy + rh * .45, rw * .14, 0, 7); g.fill();
  g.fillStyle = 'rgba(40,20,30,.18)'; g.fillRect(-w, -h * 1.2, w * 2, h * .45); // ombre de la paupière sur le blanc
  if (lid > 0) { g.fillStyle = PEAU; g.fillRect(-w * 1.2, -h * 1.3, w * 2.5, h * (.25 + lid * 2.2)); }
  g.restore();
  // trait de cils supérieur épais, avec « aile » vers l'extérieur
  const yl = lid > 0 ? -h * 1.05 + h * (.25 + lid * 2.2) - h * .25 : 0;
  g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  g.lineWidth = 16; g.beginPath(); if (lid > 0) { g.moveTo(-w * .85, yl + 4); g.quadraticCurveTo(0, yl - 8, w * .95, yl - 2); } else { g.moveTo(-w * .85, 6); g.bezierCurveTo(-w * .6, -h * 1.05, w * .55, -h * 1.15, w * .95, -h * .25); } g.stroke();
  g.beginPath(); g.moveTo(w * .7, (lid > 0 ? yl : -h * .55)); g.lineTo(w * 1.18, (lid > 0 ? yl - 12 : -h * .62)); g.lineTo(w * .92, (lid > 0 ? yl + 6 : -h * .2)); g.fill();
  g.lineWidth = 5; g.beginPath(); g.moveTo(-w * .35, h * .72); g.quadraticCurveTo(w * .3, h * .82, w * .72, h * .35); g.stroke(); // trait inférieur
  if (ex === 'fatigue' || ex === 'zombie' || ex === 'baille') { g.strokeStyle = 'rgba(110,60,110,.55)'; g.lineWidth = 6; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(-w * .5, h * 1.0 + k * 12); g.quadraticCurveTo(0, h * 1.22 + k * 12, w * .55, h * .95 + k * 12); g.stroke(); } }
  g.restore(); }
let PEAU = '#f2c39a';
const shade = (hex, k) => { const c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const VIS = new Map();
function texVisage(o, ex, ferme) { const k = [o.peauHex, o.irisHex, o.sourcilsHex, ex, ferme].join('_'); if (VIS.has(k)) return VIS.get(k);
  PEAU = '#' + new T.Color(o.peauHex).getHexString(); const iris = '#' + new T.Color(o.irisHex ?? 0x5a3a1a).getHexString(), sc = '#' + new T.Color(o.sourcilsHex ?? o.cheveuxHex ?? 0x3a2414).getHexString();
  const t = canvasTex(W, H, (g) => { g.clearRect(0, 0, W, H);
    [-1, 1].forEach((s) => { const [cx, cy] = proj(s * .112, .03); oeil(g, cx, cy, s, iris, ex, ferme);
      // sourcils : traits effilés, angle selon l'expression
      const [bx, by] = proj(s * .12, .148); const a = ({ colere: .38, determine: .3, choc: -.25, fatigue: -.28, zombie: -.3, triste: -.35, malin: s > 0 ? .25 : -.1, joie: -.12 })[ex] ?? 0;
      g.save(); g.translate(bx, by - (ex === 'choc' ? 18 : 0)); g.scale(s, 1); g.rotate(a); g.fillStyle = sc; g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-90, 12); g.quadraticCurveTo(-10, -20, 100, -8); g.lineTo(108, 6); g.quadraticCurveTo(-10, 0, -90, 18); g.closePath(); g.fill(); g.stroke(); g.restore(); });
    // nez : petite ombre anguleuse
    const [nx, ny] = proj(.012, -.035); g.strokeStyle = 'rgba(120,60,40,.75)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(nx + 4, ny - 26); g.lineTo(nx - 10, ny + 4); g.lineTo(nx + 6, ny + 8); g.stroke();
    if (o.joues || ex === 'joie' || ex === 'choc') { g.strokeStyle = 'rgba(230,90,90,.55)'; g.lineWidth = 5; [-1, 1].forEach((s) => { const [jx, jy] = proj(s * .165, -.03); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(jx - 22 + i * 16, jy + 10); g.lineTo(jx - 12 + i * 16, jy - 8); g.stroke(); } }); }
    if (o.pansement) { const [px, py] = proj(-.15, -.04); g.save(); g.translate(px, py); g.rotate(-.35); g.fillStyle = '#f6d8b0'; g.strokeStyle = ink; g.lineWidth = 4; g.fillRect(-38, -14, 76, 28); g.strokeRect(-38, -14, 76, 28); g.fillStyle = '#e8b888'; g.fillRect(-12, -14, 24, 28); g.restore(); }
  }); VIS.set(k, t); return t; }

// ---------- conversion d'un personnage ----------
export function animiser(c, o: any = {}) {
  const ep = o.contour ?? .011, encre = contourMat(ep, 0x140c0e), fin = contourMat(ep * .55, 0x140c0e);
  const aEncrer = [];
  c.g.traverse((m) => { if (!m.isMesh) return; const s = m.material;
    if (s.alphaMap && s.alphaTest) { m.visible = false; m.userData.coque = true; return; } // coquilles de fourrure : pas en anime
    if (s.isMeshStandardMaterial) { m.material = toonDe(s); if (s.color && s.color.getHex() === new T.Color(c.o.peauHex).getHex() && s.roughness === .55) { m.material = m.material.clone(); m.material.gradientMap = GRAD_PEAU; m.receiveShadow = false; } }
    const geo = m.geometry.type; if (!s.transparent && geo !== 'PlaneGeometry' && !m.userData.sansEncre) aEncrer.push(m); });
  c.yeux.forEach((y) => { y.e.visible = false; y.sour.visible = false; });
  const menton = (geo, r = .3) => { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const t = Math.max(0, Math.min(1, -y / r)); if (t <= 0) continue;
    const k = Math.pow(t, 1.4); P.setXYZ(i, x * (1 - .3 * k), y * (1 + .1 * k), z * (1 - .1 * k) + .025 * k * (z > 0 ? 1 : 0)); } geo.computeVertexNormals(); };
  c.tete.children.forEach((m) => { if (!m.isMesh) return; const g = m.geometry; if (g.type === 'SphereGeometry' && Math.abs(g.parameters.radius - .3) < .001) { m.geometry = g.clone(); menton(m.geometry); }
    if (g.type === 'SphereGeometry' && Math.abs(g.parameters.radius - .035) < .001) m.visible = false; }); // nez 3D remplacé par un trait
  c.bras.forEach((b) => b.e.children.forEach((m) => { if (m.isMesh) m.scale.multiply(new T.Vector3(.82, 1, .82)); }));
  c.bras.forEach((b) => b.c.children.forEach((m) => { if (m.isMesh && m.geometry.type === 'CapsuleGeometry') m.scale.multiply(new T.Vector3(.85, 1, .85)); }));
  aEncrer.forEach((m) => { if (!m.visible || m.parent?.visible === false) return; const big = m.geometry.boundingSphere ?? (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); const r = big.radius * Math.max(m.scale.x, m.scale.y, m.scale.z);
    const o2 = new T.Mesh(m.geometry, r < .05 ? fin : encre); o2.castShadow = false; o2.userData.sansEncre = true; o2.raycast = () => {}; m.add(o2); });
  // calotte du visage
  const fm = new T.MeshToonMaterial({ transparent: true, gradientMap: GRAD_PEAU, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const vg = new T.SphereGeometry(.3015, 64, 40, PH0, PHL, TH0, THL); menton(vg, .3015); const vis = new T.Mesh(vg, fm); vis.position.set(0, .25, 0); vis.scale.set(1, 1.04, .94); vis.renderOrder = 2; c.tete.add(vis);
  c.anime = true; c.fm = fm; c.bm.depthWrite = false;
  const setBase = c.setExpr; c.setExpr = (ex, bo) => { setBase(ex, bo); fm.map = texVisage(c.o, ex, false); fm.needsUpdate = true; };
  c.cligneA = (k) => { if (k > .5) { fm.map = texVisage(c.o, c.ex, true); fm.needsUpdate = true; } };
  c.setExpr('neutre'); return c;
}

// @ts-nocheck
// Visage anime dessiné sur canvas (yeux, sourcils, bouche, expressions) + géométrie de tête tournée.
// Porté depuis le moteur shōnen validé. Expressions : neutre, colere, confiant, choc, fatigue, dort, joie, etoiles, zombie.
import * as T from 'three';
const HEAD_PROFIL = [[0, -.27], [.06, -.262], [.12, -.22], [.165, -.15], [.19, -.06], [.2, .02], [.198, .1], [.18, .17], [.14, .23], [.08, .265], [0, .28]];
export const YMIN = -.27, YMAX = .28, vy = y => (1 - (y - YMIN) / (YMAX - YMIN)) * 512;
function teteGeo() { const g = new T.LatheGeometry(HEAD_PROFIL.map(([x, y]) => new T.Vector2(x, y)), 48, Math.PI, Math.PI * 2);
  const pos = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - YMIN) / (YMAX - YMIN)); g.computeVertexNormals();
  const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) if (Math.hypot(pos.getX(i), pos.getZ(i)) < 1e-4) nr.setXYZ(i, 0, Math.sign(pos.getY(i)), 0); return g; } // pôles : normales propres (sinon le contour explose)
export const TETE_GEO = teteGeo();


export function dessinVisage(o, ex, bo) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = o.peau; g.fillRect(0, 0, 1024, 512);
  // ombrage doux sous le menton / joues
  const gr = g.createLinearGradient(0, 380, 0, 512); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(160,80,60,.25)'); g.fillStyle = gr; g.fillRect(0, 380, 1024, 132);
  const ey = vy(.0), cx = 512, dx = 62, ink = '#1a1022';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const sourcil = (s, a, b) => { g.strokeStyle = o.sourcils || ink; g.lineWidth = o.brut ? 15 : 10; g.beginPath(); g.moveTo(cx + s * 26, ey - 52 + a); g.quadraticCurveTo(cx + s * 60, ey - 64 + (a + b) / 2 - 6, cx + s * 96, ey - 56 + b); g.stroke(); };
  const oeil = (s, ouv = 1, pup = 1, haut = 0) => {
    const x = cx + s * dx; g.save();
    // blanc de l'œil (forme en amande, coin externe relevé)
    g.beginPath(); g.moveTo(x - s * 38, ey + 8); g.quadraticCurveTo(x - s * 4, ey - 44 * ouv - 6, x + s * 40, ey - 20 * ouv); g.quadraticCurveTo(x + s * 30, ey + 34 * ouv, x - s * 38, ey + 8); g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.clip();
    // iris
    const ir = 25 * pup; const gi = g.createLinearGradient(0, ey - 24, 0, ey + 20); gi.addColorStop(0, '#14101e'); gi.addColorStop(.45, o.yeux); gi.addColorStop(1, o.yeux2 || o.yeux);
    g.fillStyle = gi; g.beginPath(); g.ellipse(x + s * 2, ey - 2, ir, ir * 1.18, 0, 0, 7); g.fill();
    g.fillStyle = '#0b0812'; g.beginPath(); g.ellipse(x + s * 2, ey - 2, ir * .42, ir * .55, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 2 - 7, ey - 12, 6 * pup + 1, 0, 7); g.fill(); g.beginPath(); g.arc(x + s * 2 + 6, ey + 6, 2.5, 0, 7); g.fill();
    if (haut > 0) { g.fillStyle = o.peau; g.fillRect(x - 60, ey - 70, 120, 34 + haut * 44); }
    g.restore();
    // trait de paupière épais (shōnen)
    g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(x - s * 40, ey + 8); g.quadraticCurveTo(x - s * 4, ey - 44 * ouv - 6 + haut * 40, x + s * 44, ey - 22 * ouv + haut * 12); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(x - s * 18, ey + 24 * ouv); g.quadraticCurveTo(x + s * 14, ey + 30 * ouv, x + s * 34, ey + 10); g.stroke(); };
  const ferme = (s, sourire = true) => { const x = cx + s * dx; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); if (sourire) { g.moveTo(x - 30, ey); g.quadraticCurveTo(x, ey + 16, x + 30, ey); } else { g.moveTo(x - 30, ey + 2); g.quadraticCurveTo(x, ey - 12, x + 30, ey + 2); } g.stroke(); };
  const spirale = s => { const x = cx + s * dx; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 18; a += .2) g.lineTo(x + Math.cos(a) * a * 1.6, ey + Math.sin(a) * a * 1.6); g.stroke(); };
  // yeux + sourcils selon l'expression
  if (ex === 'neutre') { [-1, 1].forEach(s => { oeil(s); sourcil(s, 4, -6); }); }
  if (ex === 'colere') { [-1, 1].forEach(s => { oeil(s, .85, .8, .35); sourcil(s, 18, -20); }); }
  if (ex === 'confiant') { [-1, 1].forEach(s => { oeil(s, .9, 1, .25); sourcil(s, 8, -10); }); }
  if (ex === 'choc') { [-1, 1].forEach(s => { oeil(s, 1.25, .45); sourcil(s, -14, -10); }); }
  if (ex === 'fatigue') { [-1, 1].forEach(s => { oeil(s, .8, .9, .6); sourcil(s, -6, 10); g.strokeStyle = 'rgba(110,60,140,.6)'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + s * dx - 30, ey + 26); g.quadraticCurveTo(cx + s * dx, ey + 40, cx + s * dx + 30, ey + 24); g.stroke(); }); }
  if (ex === 'dort') { [-1, 1].forEach(s => { ferme(s, true); sourcil(s, -2, 4); }); }
  if (ex === 'joie') { [-1, 1].forEach(s => { ferme(s, false); sourcil(s, -6, -4); }); }
  if (ex === 'etoiles') { [-1, 1].forEach(s => { spirale(s); sourcil(s, -10, 6); }); }
  if (ex === 'zombie') { [-1, 1].forEach(s => { oeil(s, .75, .55, .78); sourcil(s, -2, 14); g.strokeStyle = 'rgba(95,45,130,.75)'; g.lineWidth = 9; for (const dd of [28, 42]) { g.beginPath(); g.moveTo(cx + s * dx - 34, ey + dd); g.quadraticCurveTo(cx + s * dx, ey + dd + 16, cx + s * dx + 34, ey + dd - 4); g.stroke(); } }); }
  if (o.cils && !['dort', 'joie', 'etoiles'].includes(ex)) [-1, 1].forEach(s => { const x = cx + s * dx; g.strokeStyle = ink; g.lineWidth = 6; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + s * (30 + k * 6), ey - 18 + k * 8); g.lineTo(x + s * (48 + k * 6), ey - 32 + k * 9); g.stroke(); } });
  if (o.rides) { g.strokeStyle = 'rgba(140,80,60,.5)'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx - 60, ey - 100 - k * 16); g.quadraticCurveTo(cx, ey - 108 - k * 16, cx + 60, ey - 100 - k * 16); g.stroke(); } }
  if (o.joues || ex === 'joie') { g.fillStyle = 'rgba(255,110,120,.35)'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * 92, ey + 48, 30, 15, 0, 0, 7); g.fill(); }); }
  if (o.cicatrice) { g.strokeStyle = '#b04a4a'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + 36, ey - 80); g.lineTo(cx + 86, ey + 40); g.stroke(); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx + 44 + k * 12, ey - 56 + k * 28); g.lineTo(cx + 64 + k * 12, ey - 62 + k * 28); g.stroke(); } }
  // nez
  g.strokeStyle = 'rgba(150,70,50,.65)'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 4, vy(-.05)); g.lineTo(cx - 6, vy(-.085)); g.lineTo(cx + 4, vy(-.09)); g.stroke();
  if (o.moustache) { g.fillStyle = o.moustache; g.beginPath(); g.moveTo(cx, vy(-.1)); g.quadraticCurveTo(cx - 50, vy(-.095), cx - 74, vy(-.15)); g.quadraticCurveTo(cx - 40, vy(-.125), cx, vy(-.13)); g.quadraticCurveTo(cx + 40, vy(-.125), cx + 74, vy(-.15)); g.quadraticCurveTo(cx + 50, vy(-.095), cx, vy(-.1)); g.fill(); }
  // bouche
  const my = vy(-.155); g.lineWidth = 6; g.strokeStyle = ink;
  if (bo === 'ferme') { g.beginPath(); if (ex === 'confiant' || ex === 'joie' || ex === 'dort') { g.moveTo(cx - 28, my - 2); g.quadraticCurveTo(cx + 4, my + 10, cx + 34, my - 10); } else if (ex === 'colere') { g.fillStyle = '#fff'; g.fillRect(cx - 34, my - 10, 68, 22); g.strokeRect(cx - 34, my - 10, 68, 22); g.moveTo(cx - 34, my + 1); g.lineTo(cx + 34, my + 1); } else { g.moveTo(cx - 24, my); g.lineTo(cx + 24, my); } g.stroke(); }
  if (bo === 'petit') { g.fillStyle = '#5a1420'; g.beginPath(); g.ellipse(cx, my + 2, 18, 13, 0, 0, 7); g.fill(); g.stroke(); }
  if (bo === 'grand') { g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(cx - 40, my - 12); g.quadraticCurveTo(cx, my - 18, cx + 40, my - 12); g.quadraticCurveTo(cx + 30, my + 40, cx, my + 44); g.quadraticCurveTo(cx - 30, my + 40, cx - 40, my - 12); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(cx - 30, my - 13, 60, 9); g.fillStyle = '#e0606e'; g.beginPath(); g.ellipse(cx, my + 32, 20, 9, 0, 0, 7); g.fill(); }
  if (ex === 'fatigue' || ex === 'choc') { g.fillStyle = '#7fd0ff'; g.strokeStyle = ink; g.lineWidth = 3; const sx = cx + 120, sy = ey - 40; g.beginPath(); g.moveTo(sx, sy - 22); g.quadraticCurveTo(sx + 14, sy, sx, sy + 8); g.quadraticCurveTo(sx - 14, sy, sx, sy - 22); g.fill(); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}


// @ts-nocheck
// Textures peintes par code (aucune image externe) : pavés, tuiles, volets, crépi, herbe, eau, vitres.
import * as T from 'three';
import { canvasTex, rnd } from '../moteur/outils3d';

export const PALETTE = {
  beige: 0xe9d9bd, creme: 0xf6efe0, sauge: 0x9db59a, saugeF: 0x6f8f6c, terracotta: 0xc8643c, terraClair: 0xd98a5f,
  bleuPastel: 0xa9c8e8, bleuF: 0x6f97c4, brun: 0x7a4a2a, brunF: 0x4e2f1c, ocre: 0xe3b35a, rose: 0xe9b3a3, blanc: 0xfdfaf2,
};

let cache: any = null;
export function textures() {
  if (cache) return cache;
  const pav = canvasTex(512, 512, (g) => { // pavés irréguliers
    g.fillStyle = '#8f7d66'; g.fillRect(0, 0, 512, 512);
    const tons = ['#d9c7a6', '#cdb894', '#e3d3b4', '#c4ad88', '#d6bf9a', '#bfa67f'];
    for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const i = r * 16 + c, x = c * 32 + (r % 2) * 16 + (rnd(i) - .5) * 4, y = r * 32 + (rnd(i * 3) - .5) * 4;
      g.fillStyle = tons[(rnd(i * 7) * tons.length) | 0]; g.beginPath(); g.roundRect(x + 2, y + 2, 28 + (rnd(i * 5) - .5) * 4, 28, 9); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.roundRect(x + 6, y + 5, 16, 8, 4); g.fill(); }
  }, [10, 10]);
  const tuiles = canvasTex(256, 256, (g) => { // tuiles canal en écailles
    g.fillStyle = '#8f3f22'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) { const i = r * 9 + c, x = c * 32 - (r % 2) * 16, y = r * 32;
      const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, ['#d4703f', '#c8643c', '#da7b4a', '#bf5a34'][(rnd(i) * 4) | 0]); gr.addColorStop(1, '#9c4826');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 31, y); g.lineTo(x + 31, y + 22); g.quadraticCurveTo(x + 16, y + 36, x + 1, y + 22); g.fill(); }
  }, [3, 2]);
  const ardoise = canvasTex(256, 256, (g) => { g.fillStyle = '#4f5a6a'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const i = r * 8 + c; g.fillStyle = ['#6a7688', '#5f6b7d', '#74819a'][(rnd(i) * 3) | 0]; g.fillRect(c * 32 - (r % 2) * 16 + 1, r * 32 + 1, 30, 29); } }, [3, 2]);
  const volet = (col) => canvasTex(128, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 256);
    g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 16; y < 240; y += 14) g.fillRect(12, y, 104, 5);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 8; g.strokeRect(6, 6, 116, 244); });
  const crepi = canvasTex(256, 256, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '120,90,60' : '255,255,255'},${.05 + rnd(i * 3) * .07})`; g.fillRect(rnd(i * 5) * 256, rnd(i * 7) * 256, 2, 2); } }, [2, 2]);
  const herbe = canvasTex(256, 256, (g) => { g.fillStyle = '#8fb07e'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 300; i++) { g.fillStyle = rnd(i) > .5 ? '#86a875' : '#9cbd8a'; g.beginPath(); g.ellipse(rnd(i * 3) * 256, rnd(i * 5) * 256, 5 + rnd(i * 7) * 8, 2.5, rnd(i) * 3, 0, 7); g.fill(); } }, [8, 8]);
  const vitre = canvasTex(128, 256, (g) => { const gr = g.createLinearGradient(0, 0, 128, 256); gr.addColorStop(0, '#cfe4f5'); gr.addColorStop(.45, '#6f97c4'); gr.addColorStop(1, '#3d5f8a'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(20, 0); g.lineTo(60, 0); g.lineTo(10, 120); g.lineTo(-10, 120); g.fill(); });
  const store = (a, b) => canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64); } });
  const parquet = canvasTex(256, 256, (g) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { const i = r * 2 + c; g.fillStyle = ['#b98a5e', '#a97a50', '#c49568'][(rnd(i) * 3) | 0]; g.fillRect(c * 128 + (r % 2) * 64 - 64, r * 32, 128, 31); g.fillRect(c * 128 + (r % 2) * 64 + 64, r * 32, 128, 31); }
    g.fillStyle = 'rgba(60,30,10,.35)'; for (let r = 0; r < 8; r++) g.fillRect(0, r * 32 + 30, 256, 2); }, [4, 4]);
  cache = { pav, tuiles, ardoise, volet, crepi, herbe, vitre, store, parquet };
  return cache;
}

// enseigne peinte (fonte Montserrat 900 « MS » ou Bangers « BG », chargées avant la construction)
export const panneau = (txt: string, bg: string, ink: string, w = 1024, h = 200, font = '900 1px MS', bord = ink) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 26); g.fill(); g.lineWidth = 10; g.strokeStyle = bord; g.stroke();
  g.fillStyle = ink; g.font = font.replace('1px', `${h * .52}px`); g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = Math.min(1, (w - 80) / g.measureText(txt).width); g.save(); g.translate(w / 2, h / 2 + 4); g.scale(fit, 1); g.fillText(txt, 0, 0); g.restore(); });

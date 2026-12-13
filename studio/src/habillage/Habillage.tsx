// Habillage 2D façon TikTok : sous-titres mot à mot (jaunes), hook en haut, onomatopées manga, étiquettes, carte prix, flash.
// Toutes les tailles sont pensées pour 1080 × 1920 et la zone sûre TikTok (rien d'important sous y ≈ 1500 ni à droite de x ≈ 940).
import React from 'react';
import { back, cl, p } from '../moteur/outils3d';

export type Mot = { m: string; d: number; f: number };
export type Replique = { id: string; qui: string; texte: string; sous?: string; debut: number; duree: number; fin: number; mots: Mot[]; env: number[] };
export type Timeline = { id: string; duree: number; fps: number; repliques: Replique[]; sons: { t: number; son: string }[]; reperes: Record<string, number[]> };

const contour = (px: number, col = '#000') => ({ WebkitTextStroke: `${px}px ${col}`, paintOrder: 'stroke fill' as any });
export const JAUNE = '#FFE135'; // tout le texte en jaune (retour Dylan : capte l'attention)

// Sous-titres : un mot à la fois, gros, jaune, contour noir, petit rebond à l'apparition. Mots entre *étoiles* légèrement inclinés.
export const SousTitres: React.FC<{ tl: Timeline; t: number; y?: number }> = ({ tl, t, y = 1180 }) => {
  const r = tl.repliques.find((r) => t >= r.debut - .05 && t <= r.fin + .12); if (!r) return null;
  const rt = t - r.debut; let i = r.mots.findIndex((m) => rt < m.f); if (i < 0) i = r.mots.length - 1;
  const m = r.mots[i]; const k = back(cl((rt - m.d) / .1)); const accent = m.m.includes('*'); const txt = m.m.replace(/\*/g, '').toUpperCase();
  const taille = Math.min(110, 1900 / Math.max(4, txt.length));
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y - 70, textAlign: 'center', transform: `scale(${k}) rotate(${accent ? -3 : 0}deg)`, transformOrigin: `50% 70px` }}>
    <span style={{ fontFamily: 'MS', fontWeight: 900, fontSize: taille, color: JAUNE, letterSpacing: 1, ...contour(26), lineHeight: '140px' }}>{txt}</span></div>;
};

// Hook natif TikTok : bandeaux jaunes (règle Dylan : tout le texte en jaune) en haut, apparition échelonnée.
export const Hook: React.FC<{ lignes: string[]; k: number; y?: number }> = ({ lignes, k, y = 250 }) => k <= 0 ? null : <div style={{ position: 'absolute', top: y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
  {lignes.map((l, i) => { const kk = back(cl(k * 1.6 - i * .25)); return <div key={i} style={{ transform: `scale(${kk})`, background: JAUNE, border: '7px solid #000', borderRadius: 22, padding: '10px 32px', fontFamily: 'MS', fontWeight: 900, fontSize: 64, color: '#000' }}>{l}</div>; })}</div>;

// Onomatopée manga (Bangers) : jaillit, vibre, s'efface.
export const Ono: React.FC<{ txt: string; x: number; y: number; k: number; taille?: number; col?: string; rot?: number }> = ({ txt, x, y, k, taille = 200, col = JAUNE, rot = -8 }) => {
  if (k <= 0 || k > 1) return null; const sc = k < .25 ? back(k / .25) : 1 + .08 * (k - .25), al = k > .8 ? (1 - k) / .2 : 1;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: al, fontFamily: 'BG', fontSize: taille, color: col, ...contour(taille * .09), whiteSpace: 'nowrap', textShadow: '0 0 0 #fff' }}>{txt}</div>;
};

// Étiquette produit (puce) : fond blanc, texte noir, flèche.
export const Puce: React.FC<{ txt: string; x?: number; y: number; k: number }> = ({ txt, x = 540, y, k }) => k <= 0 ? null :
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back(cl(k * 3))})`, background: JAUNE, border: '8px solid #000', borderRadius: 26, padding: '14px 36px', fontFamily: 'MS', fontWeight: 900, fontSize: 64, color: '#000', whiteSpace: 'nowrap' }}>{txt}</div>;

// Carte prix : « 39,90.- » + ancien prix « 59,90.- » barré + LIEN EN BIO. Jamais de devise.
export const CartePrix: React.FC<{ k: number; t: number; y?: number }> = ({ k, t, y = 1000 }) => { if (k <= 0) return null; const s = back(cl(k * 2)), pulse = 1 + .04 * Math.sin(t * 8);
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${s})` }}>
    <div style={{ fontFamily: 'MS', fontWeight: 900, fontSize: 70, color: '#fff', ...contour(14), textDecoration: 'line-through', textDecorationColor: '#ff3b3b', textDecorationThickness: 12 }}>59,90.-</div>
    <div style={{ fontFamily: 'MS', fontWeight: 900, fontSize: 190, color: JAUNE, ...contour(30), transform: `scale(${pulse}) rotate(-3deg)`, lineHeight: 1.05 }}>39,90.-</div>
    <div style={{ marginTop: 22, background: '#ff2a55', border: '8px solid #000', borderRadius: 30, padding: '12px 44px', fontFamily: 'MS', fontWeight: 900, fontSize: 64, color: JAUNE, ...contour(4), transform: `scale(${1 + .05 * Math.sin(t * 10)})` }}>LIEN EN BIO</div></div>; };

// Lignes de vitesse (SVG) et flash d'impact
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Vitesse: React.FC<{ k: number; cx?: number; cy?: number; seed?: number; col?: string }> = ({ k, cx = 540, cy = 900, seed = 1, col = '#000' }) => k <= 0 ? null :
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: k }}>{Array.from({ length: 80 }, (_, i) => { const a = rnd(i * 7 + seed) * 6.283, w = .004 + rnd(i * 13 + seed) * .012, r = 380 + rnd(i * 3 + seed) * 260;
    return <polygon key={i} fill={col} points={`${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} ${cx + Math.cos(a - w) * 2400},${cy + Math.sin(a - w) * 2400} ${cx + Math.cos(a + w) * 2400},${cy + Math.sin(a + w) * 2400}`} />; })}</svg>;
export const Flash: React.FC<{ k: number; col?: string }> = ({ k, col = '#fff' }) => k <= 0 ? null : <div style={{ position: 'absolute', inset: 0, background: col, opacity: cl(k) }} />;
// horloge numérique (réveil) en surimpression
export const Heure: React.FC<{ txt: string; k: number; x?: number; y?: number }> = ({ txt, k, x = 540, y = 560 }) => k <= 0 ? null :
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back(cl(k * 3))})`, background: '#111', border: '8px solid #000', borderRadius: 22, padding: '6px 30px', fontFamily: 'MS', fontWeight: 900, fontSize: 96, color: '#ff4a4a', textShadow: '0 0 18px #ff2a2a' }}>{txt}</div>;
export { p };

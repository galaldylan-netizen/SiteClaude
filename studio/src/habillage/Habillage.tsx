// Habillage 2D façon TikTok : sous-titres mot à mot (jaunes), hook en haut, onomatopées manga, étiquettes, carte prix, flash.
// Toutes les tailles sont pensées pour 1080 × 1920 et la zone sûre TikTok (rien d'important sous y ≈ 1500 ni à droite de x ≈ 940).
import React from 'react';
import { back, cl, p } from '../moteur/outils3d';

export type Mot = { m: string; d: number; f: number };
export type Replique = { id: string; qui: string; texte: string; sous?: string; debut: number; duree: number; fin: number; mots: Mot[]; env: number[] };
export type Timeline = { id: string; duree: number; fps: number; repliques: Replique[]; sons: { t: number; son: string }[]; reperes: Record<string, number[]> };

const contour = (px: number, col = '#000') => ({ WebkitTextStroke: `${px}px ${col}`, paintOrder: 'stroke fill' as any });
export const JAUNE = '#FFE135'; // tout le texte en jaune (retour Dylan : capte l'attention)

// RÈGLES Dylan (13/12/2026) : le texte ne doit JAMAIS clignoter, aucun effet flou/fondu au blanc, tout reste net.
// Zone sûre TikTok (1080 × 1920) : rien d'important au-dessus de y ≈ 260 (onglets), sous y ≈ 1400 (légende), ni à droite de x ≈ 900 (boutons).
export const ZS = { haut: 280, bas: 1340, gauche: 90, droite: 900 };
const ponct = (m: string) => /^[\s!?.,…:;«»"'-]*$/.test(m.replace(/\*/g, ''));
// Sous-titres : une PHRASE entière (≤ 7 mots, sinon coupée en deux moitiés) affichée d'un bloc sur 1–2 lignes, SANS animation,
// gardée pendant les pauses < 0,7 s → le texte ne change que toutes les 1,5–3 s (règle Dylan : aucun texte qui clignote).
export const SousTitres: React.FC<{ tl: Timeline; t: number; y?: number }> = ({ tl, t, y = 1150 }) => {
  const rs = tl.repliques; let r = rs.find((r) => t >= r.debut - .05 && t <= r.fin + .12);
  if (!r) { const prec = [...rs].reverse().find((q) => q.fin <= t), suiv = rs.find((q) => q.debut > t); if (prec && suiv && suiv.debut - prec.fin < .7) r = prec; else return null; }
  const mots = r.mots.filter((m) => !ponct(m.m)); if (!mots.length) return null;
  const rt = t - r.debut; let i = mots.findIndex((m) => rt < m.f); if (i < 0) i = mots.length - 1;
  const txt = mots.map((m) => m.m.replace(/\*/g, '').toUpperCase()); const ph: number[][] = []; let cur: number[] = [];
  txt.forEach((m, j) => { cur.push(j); if (/[.!?…]$/.test(m) || j === txt.length - 1) { ph.push(cur); cur = []; } });
  const blocs: number[][] = []; ph.forEach((p) => { if (p.length <= 7) blocs.push(p); else { const h = Math.ceil(p.length / 2); blocs.push(p.slice(0, h), p.slice(h)); } });
  const bloc = (blocs.find((b) => b.includes(i)) || blocs[blocs.length - 1]).map((j) => txt[j]).join(' ');
  return <div style={{ position: 'absolute', left: ZS.gauche, right: 1080 - ZS.droite, top: y - 60, textAlign: 'center' }}>
    <span style={{ fontFamily: 'MS', fontWeight: 900, fontSize: 62, color: JAUNE, letterSpacing: 1, ...contour(15), lineHeight: 1.15 }}>{bloc}</span></div>;
};

// Hook natif TikTok : bandeaux jaunes en haut, dans la zone sûre, affichés NETS dès la première image (pas d'apparition animée).
export const Hook: React.FC<{ lignes: string[]; k: number; y?: number }> = ({ lignes, k, y = 300 }) => k < 0 ? null : <div style={{ position: 'absolute', top: Math.max(ZS.haut, y), left: ZS.gauche, right: 1080 - ZS.droite, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
  {lignes.map((l, i) => <div key={i} style={{ background: JAUNE, border: '6px solid #000', borderRadius: 20, padding: '8px 26px', fontFamily: 'MS', fontWeight: 900, fontSize: 54, color: '#000', textAlign: 'center' }}>{l}</div>)}</div>;

// Onomatopée manga (Bangers) : jaillit, vibre, s'efface.
export const Ono: React.FC<{ txt: string; x: number; y: number; k: number; taille?: number; col?: string; rot?: number }> = ({ txt, x, y, k, taille = 200, col = JAUNE, rot = -8 }) => {
  if (k <= 0) return null; k = Math.min(k, 1); const sc = k < .12 ? .85 + 1.25 * k : 1 + .05 * (k - .12); // jaillit vite, reste net (pas de fondu)
  return <div style={{ position: 'absolute', left: Math.min(ZS.droite - taille * txt.length * .22, Math.max(ZS.gauche + taille * txt.length * .22, x)), top: Math.min(ZS.bas, Math.max(ZS.haut + taille * .5, y)), transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, fontFamily: 'BG', fontSize: taille, color: col, ...contour(taille * .09), whiteSpace: 'nowrap', textShadow: '0 0 0 #fff' }}>{txt}</div>;
};

// Étiquette produit (puce) : fond blanc, texte noir, flèche.
export const Puce: React.FC<{ txt: string; x?: number; y: number; k: number }> = ({ txt, x = 540, y, k }) => k <= 0 ? null :
  <div style={{ position: 'absolute', left: x, top: Math.min(1320, y), transform: 'translate(-50%,-50%)', background: JAUNE, border: '7px solid #000', borderRadius: 24, padding: '12px 32px', fontFamily: 'MS', fontWeight: 900, fontSize: 56, color: '#000', whiteSpace: 'nowrap' }}>{txt}</div>;

// Carte prix : « 39,90.- » + ancien prix « 59,90.- » barré + LIEN EN BIO. Jamais de devise.
export const CartePrix: React.FC<{ k: number; t: number; y?: number }> = ({ k, t, y = 900 }) => { if (k <= 0) return null; const s = back(cl(k * 2)), pulse = 1 + .03 * Math.sin(t * 6);
  return <div style={{ position: 'absolute', left: ZS.gauche, right: 1080 - ZS.droite, top: Math.min(900, y), display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${s})` }}>
    <div style={{ fontFamily: 'MS', fontWeight: 900, fontSize: 70, color: '#fff', ...contour(14), textDecoration: 'line-through', textDecorationColor: '#ff3b3b', textDecorationThickness: 12 }}>59,90.-</div>
    <div style={{ fontFamily: 'MS', fontWeight: 900, fontSize: 190, color: JAUNE, ...contour(30), transform: `scale(${pulse}) rotate(-3deg)`, lineHeight: 1.05 }}>39,90.-</div>
    <div style={{ marginTop: 22, background: '#ff2a55', border: '8px solid #000', borderRadius: 30, padding: '12px 44px', fontFamily: 'MS', fontWeight: 900, fontSize: 64, color: JAUNE, ...contour(4), transform: `scale(${1 + .03 * Math.sin(t * 6)})` }}>LIEN EN BIO</div></div>; };

// Lignes de vitesse (SVG) et flash d'impact
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Vitesse: React.FC<{ k: number; cx?: number; cy?: number; seed?: number; col?: string }> = ({ k, cx = 540, cy = 900, seed = 1, col = '#000' }) => k <= 0 ? null :
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: k }}>{Array.from({ length: 80 }, (_, i) => { const a = rnd(i * 7 + seed) * 6.283, w = .004 + rnd(i * 13 + seed) * .012, r = 380 + rnd(i * 3 + seed) * 260;
    return <polygon key={i} fill={col} points={`${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} ${cx + Math.cos(a - w) * 2400},${cy + Math.sin(a - w) * 2400} ${cx + Math.cos(a + w) * 2400},${cy + Math.sin(a + w) * 2400}`} />; })}</svg>;
// Flash blanc DÉSACTIVÉ (règle Dylan : pas d'effet flou/fondu, l'image reste nette).
export const Flash: React.FC<{ k: number; col?: string }> = () => null;
// horloge numérique (réveil) en surimpression
export const Heure: React.FC<{ txt: string; k: number; x?: number; y?: number }> = ({ txt, k, x = 540, y = 560 }) => k <= 0 ? null :
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: '#111', border: '8px solid #000', borderRadius: 22, padding: '6px 30px', fontFamily: 'MS', fontWeight: 900, fontSize: 96, color: '#ff4a4a', textShadow: '0 0 18px #ff2a2a' }}>{txt}</div>;
export { p };

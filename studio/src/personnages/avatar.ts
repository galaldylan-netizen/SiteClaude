// @ts-nocheck
// AVATARS « blocs » au rendu propre (style des vidéos de référence de Dylan) : corps en blocs arrondis, visage décalque, sans contour.
// Squelette : g → bassin → torse → tete ; torse → bras[i].e (épaule) → bras[i].c (coude) ; bassin → jambes[i].h (hanche) → jambes[i].g (genou).
// Repère : face vers +z, gauche du personnage en +x (i = 0 gauche, 1 droite), membres au repos vers le bas.
import * as T from 'three';
import { canvasTex, rnd, cl } from '../moteur/outils3d';

const M = new Map<string, T.Material>();
export const pm = (c: number, o: any = {}) => { const k = c + JSON.stringify(o); if (!M.has(k)) M.set(k, new T.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, ...o })); return M.get(k); };
function rb(w, h, d, r, mat, x, y, z, par) { // bloc arrondi
  const g = new T.BoxGeometry(w, h, d, 4, 4, 4), P = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); c.set(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz)); const n = v.clone().sub(c); if (n.length() > 0) n.normalize().multiplyScalar(r); P.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); }
  g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };

// ---------- visage (décalque transparent) ----------
// expressions : neutre, joie, fatigue, dort, choc, colere, baille, malin, zombie ; bouches : ferme, petit, grand
export function visage(o, ex, bo) { return canvasTex(512, 512, (g) => {
  const cx = 256, ey = 230, dx = 92, ink = '#1b1420'; g.lineCap = g.lineJoin = 'round';
  const oeil = (s, ouv = 1, pup = 1, pau = 0) => { const x = cx + s * dx; g.save();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 44, 54 * ouv, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = ink; g.stroke(); g.clip();
    g.fillStyle = o.yeux || '#3a2a1a'; g.beginPath(); g.ellipse(x + s * 4, ey + 6, 28 * pup, 34 * pup, 0, 0, 7); g.fill();
    g.fillStyle = ink; g.beginPath(); g.ellipse(x + s * 4, ey + 8, 15 * pup, 19 * pup, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 4 - 10, ey - 8, 9 * pup + 2, 0, 7); g.fill(); g.beginPath(); g.arc(x + s * 4 + 9, ey + 18, 4, 0, 7); g.fill();
    if (pau > 0) { g.fillStyle = o.peau; g.fillRect(x - 60, ey - 70, 120, 16 + pau * 70); g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 46, ey - 54 + pau * 70); g.lineTo(x + 46, ey - 54 + pau * 70); g.stroke(); }
    g.restore(); };
  const ferme = (s, haut = true) => { const x = cx + s * dx; g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); if (haut) { g.moveTo(x - 36, ey + 4); g.quadraticCurveTo(x, ey - 26, x + 36, ey + 4); } else { g.moveTo(x - 36, ey - 4); g.quadraticCurveTo(x, ey + 20, x + 36, ey - 4); } g.stroke(); };
  const sourcil = (s, a, b) => { const x = cx + s * dx; g.strokeStyle = o.sourcils || ink; g.lineWidth = 13; g.beginPath(); g.moveTo(x - s * 38, ey - 78 + a); g.lineTo(x + s * 38, ey - 84 + b); g.stroke(); };
  const cernes = (s, k = 1) => { const x = cx + s * dx; g.strokeStyle = `rgba(110,70,140,${.55 * k})`; g.lineWidth = 9; for (const d of [62, 80].slice(0, k > 1 ? 2 : 1)) { g.beginPath(); g.moveTo(x - 36, ey + d - 6); g.quadraticCurveTo(x, ey + d + 10, x + 36, ey + d - 6); g.stroke(); } };
  [-1, 1].forEach((s) => {
    if (ex === 'neutre' || ex === 'malin') { oeil(s, 1, 1, ex === 'malin' ? .3 : 0); sourcil(s, ex === 'malin' ? 10 * s : 0, ex === 'malin' ? -10 * s : 0); }
    if (ex === 'joie') { ferme(s, true); sourcil(s, -8, -8); }
    if (ex === 'fatigue') { oeil(s, .95, .9, .55); sourcil(s, -4, 14); cernes(s); }
    if (ex === 'zombie') { oeil(s, .95, .7, .72); sourcil(s, 0, 18); cernes(s, 2); }
    if (ex === 'dort' || ex === 'baille') { ferme(s, false); sourcil(s, ex === 'baille' ? -6 : 0, ex === 'baille' ? 4 : 0); if (ex === 'baille') cernes(s); }
    if (ex === 'choc') { oeil(s, 1.18, .55); sourcil(s, -22, -22); }
    if (ex === 'colere') { oeil(s, .9, .85, .3); sourcil(s, 26, -6); }
  });
  if (o.joues || ex === 'joie') { g.fillStyle = 'rgba(255,110,120,.4)'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(cx + s * 128, ey + 74, 34, 18, 0, 0, 7); g.fill(); }); }
  if (o.lunettes) { g.strokeStyle = '#4a3020'; g.lineWidth = 9; [-1, 1].forEach((s) => { g.beginPath(); g.arc(cx + s * dx, ey, 62, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(cx - 30, ey - 4); g.lineTo(cx + 30, ey - 4); g.stroke(); }
  if (o.moustache) { g.fillStyle = o.moustache; g.beginPath(); g.ellipse(cx - 40, 352, 46, 18, .25, 0, 7); g.ellipse(cx + 40, 352, 46, 18, -.25, 0, 7); g.fill(); }
  const my = 382; g.strokeStyle = ink; g.lineWidth = 9;
  const b = ex === 'baille' ? 'baille' : bo;
  if (b === 'ferme') { g.beginPath(); if (ex === 'joie' || ex === 'malin' || ex === 'neutre') { g.moveTo(cx - 42, my - 8); g.quadraticCurveTo(cx, my + 26, cx + 42, my - 8); } else if (ex === 'colere' || ex === 'fatigue' || ex === 'zombie') { g.moveTo(cx - 34, my + 8); g.quadraticCurveTo(cx, my - 10, cx + 34, my + 8); } else { g.moveTo(cx - 28, my); g.lineTo(cx + 28, my); } g.stroke(); }
  const bouche = (w, h) => { g.fillStyle = '#5a1828'; g.beginPath(); g.ellipse(cx, my + 4, w, h, 0, 0, 7); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(cx, my + 4 + h * .8, w * .7, h * .55, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - w, my + 4 - h, w * 2, h * .32); g.restore(); };
  if (b === 'petit') bouche(26, 20); if (b === 'grand') bouche(42, 38); if (b === 'baille') bouche(40, 56);
  if (ex === 'dort') { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.ellipse(cx, my, 14, 10, 0, 0, 7); g.stroke(); }
}); }

// ---------- coiffures (en blocs) ----------
const CHEV = {
  pics: (h, m) => { rb(.54, .16, .52, .06, m, 0, .2, -.01, h); const sp = [[0, .36, 0, .34], [.15, .33, .05, .28], [-.15, .33, .05, .28], [.08, .32, -.16, .3], [-.1, .32, -.16, .3], [.22, .25, -.08, .24], [-.22, .25, -.08, .24], [0, .3, .18, .22], [.13, .27, .19, .18], [-.13, .27, .19, .18]];
    sp.forEach(([x, y, z, l], i) => { const c = new T.Mesh(new T.ConeGeometry(.13, l * 1.4, 5), m); c.castShadow = true; c.position.set(x * 1.1, y + l * .42, z * 1.1); c.rotation.set(z * 2.4, i * .7, -x * 2.6); h.add(c); }); },
  court: (h, m) => { rb(.55, .14, .53, .06, m, 0, .21, -.01, h); rb(.55, .3, .12, .05, m, 0, .08, -.22, h); },
  carre: (h, m) => { rb(.58, .17, .56, .07, m, 0, .21, -.01, h); [-1, 1].forEach((s) => rb(.1, .42, .5, .04, m, s * .27, .02, -.03, h)); rb(.56, .44, .12, .05, m, 0, .02, -.24, h); rb(.5, .1, .1, .04, m, 0, .2, .23, h); },
  queue: (h, m) => { rb(.56, .15, .54, .07, m, 0, .21, -.01, h); rb(.56, .3, .1, .05, m, 0, .1, -.23, h); const q = rb(.16, .36, .14, .06, m, 0, -.02, -.34, h); q.rotation.x = .4; },
  chignon: (h, m) => { rb(.55, .15, .53, .06, m, 0, .21, -.01, h); rb(.55, .28, .1, .05, m, 0, .1, -.23, h); rb(.24, .2, .22, .09, m, 0, .36, -.12, h); },
  afro: (h, m) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, s = new T.Mesh(new T.SphereGeometry(.13, 10, 8), m); s.position.set(Math.cos(a) * .22, .22 + Math.sin(i * 2.1) * .06, Math.sin(a) * .2 - .03); s.castShadow = true; h.add(s); } rb(.4, .2, .4, .08, m, 0, .32, -.02, h); },
  casquette: (h, m, o) => { rb(.56, .16, .54, .07, pm(o.casquette || 0xd9534f), 0, .22, -.01, h); rb(.5, .03, .22, .015, pm(o.casquette || 0xd9534f), 0, .16, .3, h); },
  chauve: (h, m) => { [-1, 1].forEach((s) => rb(.06, .16, .3, .03, m, s * .27, .04, -.08, h)); },
  bonnet: (h, m, o) => { rb(.57, .22, .55, .09, pm(o.bonnet || 0x4a7bd0), 0, .23, -.01, h); rb(.6, .07, .58, .03, pm(0xf6efe0), 0, .13, -.01, h); },
};

// ---------- avatar ----------
export function avatar(par, o: any) {
  const g = grp(par); const peau = pm(o.peauHex), haut = pm(o.haut), bas = pm(o.bas), ch = pm(o.chaussures ?? 0x2a2a2a); const S = o.taille || 1;
  const bassin = grp(g, 0, .94, 0); rb(.56, .24, .3, .06, bas, 0, .02, 0, bassin);
  const torse = grp(bassin, 0, .1, 0); rb(.62, .72, .32, .08, haut, 0, .36, 0, torse);
  if (o.tablier) { rb(.5, .78, .03, .015, pm(o.tablier), 0, .18, .175, torse); }
  if (o.blouse) { rb(.66, .92, .34, .08, pm(0xfbfbf8), 0, .26, -.005, torse); rb(.2, .72, .02, .01, haut, 0, .38, .172, torse); }
  if (o.sweat) { rb(.22, .14, .02, .02, pm(o.sweat), 0, .14, .17, torse); [-1, 1].forEach((s) => rb(.025, .16, .02, .01, pm(0xf6efe0), s * .07, .62, .17, torse)); const cap = rb(.44, .14, .2, .07, haut, 0, .7, -.14, torse); }
  if (o.pyjama) for (let i = 0; i < 4; i++) rb(.63, .04, .33, .015, pm(o.pyjama), 0, .1 + i * .16, 0, torse);
  const tete = grp(torse, 0, .74, 0); const cr = rb(.54, .52, .5, .12, peau, 0, .27, 0, tete);
  const fm = new T.MeshBasicMaterial({ transparent: true, toneMapped: false }); const face = new T.Mesh(new T.PlaneGeometry(.44, .44), fm); face.position.set(0, .26, .252); tete.add(face);
  if (o.cheveux) CHEV[o.cheveux](tete, pm(o.cheveuxHex ?? 0x3a2a1a), o);
  const bras = [1, -1].map((s) => { const e = grp(torse, s * .41, .64, 0); rb(.2, .4, .22, .07, o.manches === false ? peau : haut, 0, -.17, 0, e);
    const c = grp(e, 0, -.36, 0); rb(.18, .34, .2, .07, o.avantBras ?? (o.manches === 'courtes' ? peau : haut), 0, -.14, 0, c); const main = rb(.17, .16, .19, .07, peau, 0, -.36, .0, c); return { e, c, main }; });
  const jambes = [1, -1].map((s) => { const h = grp(bassin, s * .15, -.04, 0); rb(.24, .46, .26, .07, bas, 0, -.2, 0, h);
    const gn = grp(h, 0, -.44, 0); rb(.22, .4, .24, .07, bas, 0, -.18, 0, gn); rb(.24, .12, .34, .05, ch, 0, -.42, .04, gn); return { h, g: gn }; });
  g.scale.setScalar(S);
  const tex = {}; const c: any = { g, bassin, torse, tete, bras, jambes, fm, o, S, ex: 'neutre', bo: 'ferme', face: (ex, bo) => tex[ex + bo] || (tex[ex + bo] = visage(o, ex, bo)) };
  expr(c, 'neutre'); return c;
}
export function expr(c, ex, bo = 'ferme') { if (c.setExpr) return c.setExpr(ex, bo); c.ex = ex; c.bo = bo; c.fm.map = c.face(ex, bo); c.fm.needsUpdate = true; }
export function bouche(c, amp) { expr(c, c.ex, amp < .12 ? 'ferme' : amp < .45 ? 'petit' : 'grand'); }
export function poser(c, x, z, ry = 0, y = 0) { c.g.visible = true; c.g.position.set(x, y, z); c.g.rotation.set(0, ry, 0); }

// ---------- poses procédurales (fonctions du temps) ----------
const E = (o, x = 0, y = 0, z = 0) => o.quaternion.setFromEuler(new T.Euler(x, y, z));
export function repos(c) { E(c.bassin); E(c.torse); E(c.tete); c.bassin.position.set(0, .94, 0); c.bras.forEach((b, i) => { E(b.e, 0, 0, (i ? -1 : 1) * .08); E(b.c); }); c.jambes.forEach((j) => { E(j.h); E(j.g); }); }
export function pose(c, k, t = 0, ph = 0) {
  repos(c); const [BG, BD] = c.bras, [JG, JD] = c.jambes, s = Math.sin(t * 2.2 + ph);
  c.torse.position.y = .1 + s * .005;
  if (k === 'debout') { E(c.tete, s * .03, Math.sin(t * .7 + ph) * .1, 0); }
  if (k === 'marche' || k === 'court' || k === 'zombie') { const v = k === 'court' ? 11 : k === 'zombie' ? 3.6 : 7, a = k === 'court' ? .8 : k === 'zombie' ? .3 : .5, w = Math.sin(t * v + ph);
    E(JG.h, w * a); E(JD.h, -w * a); E(JG.g, Math.max(0, Math.cos(t * v + ph)) * a * 1.2); E(JD.g, Math.max(0, -Math.cos(t * v + ph)) * a * 1.2);
    c.bassin.position.y = .94 - Math.abs(Math.cos(t * v + ph)) * (k === 'court' ? .06 : .02);
    if (k === 'zombie') { E(c.torse, .35, 0, Math.sin(t * 1.8 + ph) * .06); E(c.tete, .45, 0, Math.sin(t * 2.1 + ph) * .2); E(BG.e, .15, 0, .05); E(BD.e, .15, 0, -.05); }
    else { E(BG.e, -w * a * 1.1, 0, .06); E(BD.e, w * a * 1.1, 0, -.06); E(BG.c, k === 'court' ? -1.4 : -.3); E(BD.c, k === 'court' ? -1.4 : -.3); E(c.torse, k === 'court' ? .2 : .03); } }
  if (k === 'affale') { E(c.torse, .42 + s * .03, 0, Math.sin(t * 1.3 + ph) * .05); E(c.tete, .55, 0, Math.sin(t * 1.1 + ph) * .2); E(BG.e, .25, 0, .04); E(BD.e, .25, 0, -.04); c.bassin.position.y = .9; E(JG.g, .15); E(JD.g, .15); E(JG.h, -.08); E(JD.h, -.08); }
  if (k === 'baille') { E(c.torse, -.12); E(c.tete, -.35); E(BG.e, 0, 0, 2.7); E(BD.e, 0, 0, -2.7); E(BG.c, 0, 0, .5); E(BD.c, 0, 0, -.5); }
  if (k === 'tasse') { E(c.torse, .3); E(c.tete, .4, 0, Math.sin(t * 1.2) * .15); E(BD.e, -.9, 0, -.15); E(BD.c, -1.5); E(BG.e, .1, 0, .05); c.bassin.position.y = .92; }
  if (k === 'assis') { E(JG.h, -1.5, 0, .05); E(JD.h, -1.5, 0, -.05); E(JG.g, 1.5); E(JD.g, 1.5); c.bassin.position.y = .5; E(c.torse, .25 + s * .02); E(c.tete, .5, 0, Math.sin(t * .9) * .15); E(BG.e, -.5, 0, .1); E(BD.e, -.5, 0, -.1); E(BG.c, -.4); E(BD.c, -.4); }
  if (k === 'choc') { E(BG.e, -.4, 0, .45); E(BD.e, -.4, 0, -.45); E(BG.c, -2.3, 0, -.3); E(BD.c, -2.3, 0, .3); E(c.torse, -.1); E(c.tete, -.1); }
  if (k === 'pointe') { E(BD.e, -1.5, 0, -.1); E(c.torse, 0, -.15); }
  if (k === 'pouce') { E(BD.e, -1.1, 0, -.35); E(BD.c, -1.4); E(c.tete, 0, 0, .08); }
  if (k === 'brandit') { E(BG.e, 0, 0, 2.8); E(BD.e, 0, 0, -2.8); c.bassin.position.y = .94 + Math.abs(Math.sin(t * 7 + ph)) * .12; E(c.tete, -.15); }
  if (k === 'salut') { E(BD.e, 0, 0, -2.6); E(BD.c, 0, 0, .3 + Math.sin(t * 12 + ph) * .4); }
  if (k === 'hanches') { E(BG.e, 0, 0, .7); E(BD.e, 0, 0, -.7); E(BG.c, 0, 0, -1.6); E(BD.c, 0, 0, 1.6); }
  if (k === 'tient') { E(BG.e, -1.0, 0, .1); E(BD.e, -1.0, 0, -.1); E(BG.c, -.6); E(BD.c, -.6); }
  if (k === 'dort_debout') { E(c.tete, .5 + Math.sin(t * 1.5) * .1, 0, .3); E(c.torse, .1); c.g.rotation.z = Math.sin(t * 1.2 + ph) * .04; }
  // poses ninja
  if (k === 'signe') { E(c.torse, .08); E(c.tete, .1); E(BG.e, -.55, -.75, .05); E(BD.e, -.55, .75, -.05); E(BG.c, -1.9, 0, 0); E(BD.c, -1.9, 0, 0); c.bassin.position.y = .9; E(JG.h, -.25, 0, .15); E(JD.h, -.25, 0, -.15); E(JG.g, .45); E(JD.g, .45); }
  if (k === 'garde') { c.bassin.position.y = .8 + s * .01; E(c.torse, .3); E(c.tete, -.25, Math.sin(t * .8 + ph) * .3); E(JG.h, -.7, 0, .3); E(JD.h, -.1, 0, -.35); E(JG.g, 1.2); E(JD.g, .6); E(BD.e, -1.0, 0, -.5); E(BD.c, -1.2); E(BG.e, .4, 0, .3); E(BG.c, -.5); }
  if (k === 'coursenin') { const v = 15, w = Math.sin(t * v + ph); E(c.torse, .75); E(c.tete, -.65); E(BG.e, 1.4, 0, .25); E(BD.e, 1.4, 0, -.25); E(BG.c, -.2); E(BD.c, -.2);
    E(JG.h, w * 1.0 - .3); E(JD.h, -w * 1.0 - .3); E(JG.g, Math.max(0, Math.cos(t * v + ph)) * 1.4); E(JD.g, Math.max(0, -Math.cos(t * v + ph)) * 1.4); c.bassin.position.y = .86 - Math.abs(Math.cos(t * v + ph)) * .06; }
  if (k === 'lance') { E(c.torse, -.15, .4); E(BD.e, -2.9, 0, -.2); E(BD.c, -.4); E(BG.e, -1.2, 0, .3); E(JG.h, -.4); E(JD.h, .3); E(JG.g, .3); }
  if (k === 'saut') { c.bassin.position.y = 1.0; E(c.torse, .2); E(JG.h, -1.6); E(JD.h, -1.4); E(JG.g, 2.0); E(JD.g, 2.0); E(BG.e, .6, 0, .6); E(BD.e, .6, 0, -.6); }
  if (k === 'genou') { c.bassin.position.y = .55; E(c.torse, .55 + s * .03); E(c.tete, .5, 0, Math.sin(t * 1.3) * .1); E(JG.h, -1.5); E(JG.g, 1.5); E(JD.h, .2); E(JD.g, 1.9); E(BG.e, -.3, 0, .2); E(BD.e, .1, 0, -.15); E(BG.c, -1.0); }
  if (k === 'veille') { E(c.tete, -.05, Math.sin(t * .6 + ph) * .6, 0); E(BG.e, 0, 0, .6); E(BD.e, 0, 0, -.6); E(BG.c, 0, 0, -1.6); E(BD.c, 0, 0, 1.6); } // de garde, mains sur les hanches, regarde autour
  if (k === 'allonge') { E(BG.e, 0, 0, .1); E(BD.e, -2.6, 0, -.2); E(BD.c, -1.2); }
}
// danse issue de la capture de mouvement (public/danses/*.json) — i = index d'image (30 i/s)
export function danse(c, D, i, amp = 1) { const f = D.images[Math.max(0, Math.min(D.images.length - 1, Math.floor(i)))]; const q = (o, v) => o.quaternion.set(v[0], v[1], v[2], v[3]);
  q(c.bassin, f.bassin); q(c.torse, f.torse); q(c.tete, f.tete); q(c.bras[0].e, f.brasG1); q(c.bras[0].c, f.brasG2); q(c.bras[1].e, f.brasD1); q(c.bras[1].c, f.brasD2);
  q(c.jambes[0].h, f.jambeG1); q(c.jambes[0].g, f.jambeG2); q(c.jambes[1].h, f.jambeD1); q(c.jambes[1].g, f.jambeD2);
  c.bassin.position.set(f.pos[0] * amp, .94 + f.pos[1] * amp, 0);
  // pieds au sol : on mesure le pied le plus bas après la pose et on recale le bassin (ni flottement, ni pieds dans le sol)
  c.g.updateMatrixWorld(true); const v = new T.Vector3(); let bas = Infinity;
  c.jambes.forEach((j) => { v.set(0, c.piedY ?? -.48, .04); j.g.localToWorld(v); bas = Math.min(bas, v.y); });
  c.bassin.position.y -= (bas - c.g.position.y) / (c.g.scale.y || 1); c.g.updateMatrixWorld(true); }

// ---------- chats (fatigués, eux aussi) ----------
export function chat(par, o: any) { const g = grp(par); const pel = pm(o.couleur), b = pm(o.ventre ?? o.couleur);
  const corps = rb(.26, .24, .5, .09, pel, 0, .27, 0, g); rb(.2, .1, .4, .05, b, 0, .17, .01, g);
  const tete = grp(g, 0, .42, .27); rb(.3, .26, .26, .1, pel, 0, 0, 0, tete);
  [-1, 1].forEach((s) => { const e = new T.Mesh(new T.ConeGeometry(.07, .12, 4), pel); e.position.set(s * .09, .16, -.02); e.rotation.y = Math.PI / 4; e.castShadow = true; tete.add(e); });
  const fm = new T.MeshBasicMaterial({ transparent: true, toneMapped: false }); const face = new T.Mesh(new T.PlaneGeometry(.28, .24), fm); face.position.set(0, -.01, .132); tete.add(face);
  const pattes = [[-.08, .2], [.08, .2], [-.08, -.18], [.08, -.18]].map(([x, z]) => rb(.08, .2, .08, .035, pel, x, .1, z, g));
  const queue = grp(g, 0, .3, -.24); const q1 = rb(.06, .06, .22, .03, pel, 0, 0, -.1, queue); const q2 = grp(queue, 0, 0, -.2); rb(.06, .06, .2, .03, pel, 0, .0, -.09, q2);
  const tex = {}; const C: any = { g, tete, queue, q2, pattes, fm, corps, o,
    face: (ex) => tex[ex] || (tex[ex] = canvasTex(256, 220, (x) => { const ink = '#1b1420'; x.lineCap = 'round';
      [-1, 1].forEach((s) => { const cx = 128 + s * 52; if (ex === 'dort' || ex === 'baille') { x.strokeStyle = ink; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - 24, 92); x.quadraticCurveTo(cx, 108, cx + 24, 92); x.stroke(); }
        else { x.fillStyle = o.yeux || '#c8d84a'; x.beginPath(); x.ellipse(cx, 92, 26, ex === 'fatigue' ? 14 : 28, 0, 0, 7); x.fill(); x.fillStyle = ink; x.beginPath(); x.ellipse(cx, 94, 7, ex === 'fatigue' ? 10 : 22, 0, 0, 7); x.fill();
          if (ex === 'fatigue') { x.fillStyle = o.couleurCss || '#888'; x.fillRect(cx - 30, 62, 60, 22); x.strokeStyle = 'rgba(80,50,110,.6)'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 24, 120); x.quadraticCurveTo(cx, 130, cx + 24, 120); x.stroke(); } } });
      x.fillStyle = '#ff8fa3'; x.beginPath(); x.moveTo(116, 128); x.lineTo(140, 128); x.lineTo(128, 142); x.fill();
      x.strokeStyle = ink; x.lineWidth = 5; if (ex === 'baille') { x.fillStyle = '#5a1828'; x.beginPath(); x.ellipse(128, 168, 26, 34, 0, 0, 7); x.fill(); x.stroke(); } else { x.beginPath(); x.moveTo(128, 142); x.quadraticCurveTo(116, 160, 104, 150); x.moveTo(128, 142); x.quadraticCurveTo(140, 160, 152, 150); x.stroke(); }
      x.strokeStyle = 'rgba(30,20,30,.7)'; x.lineWidth = 3; [-1, 1].forEach((s) => { for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(128 + s * 40, 140 + k * 8); x.lineTo(128 + s * 110, 130 + k * 14); x.stroke(); } }); })) };
  C.expr = (ex) => { fm.map = C.face(ex); fm.needsUpdate = true; }; C.yeux = 'fatigue'; C.expr('fatigue'); return C; }
// poses du chat : assis, couche (en pain), dort, baille, glisse (tombe de son appui)
export function poseChat(C, k, t = 0, ph = 0) { const { g, tete, queue, q2, pattes, corps } = C; tete.rotation.set(0, 0, 0); tete.position.set(0, .42, .27); queue.rotation.set(0, 0, 0); q2.rotation.set(0, 0, 0); corps.rotation.set(0, 0, 0);
  pattes.forEach((p) => (p.visible = true)); queue.rotation.y = Math.sin(t * 1.5 + ph) * .4; q2.rotation.y = Math.sin(t * 1.5 + ph + 1) * .5;
  if (k === 'assis') { corps.rotation.x = -.5; tete.position.set(0, .55, .2); queue.position.set(0, .12, -.2); }
  if (k === 'couche' || k === 'dort' || k === 'baille') { pattes.forEach((p) => (p.visible = false)); g.children[0].position.y = .16; tete.position.set(0, .26 + Math.sin(t * 2 + ph) * .005, .27); queue.position.set(0, .1, -.24); queue.rotation.y = 1.2 + Math.sin(t + ph) * .1; q2.rotation.y = .9;
    if (k === 'dort') { tete.rotation.set(.3, 0, .5); } }
  else g.children[0].position.y = .27;
  if (k === 'baille') { tete.rotation.x = -.5; }
  C.expr(k === 'dort' ? 'dort' : k === 'baille' ? 'baille' : C.yeux); }

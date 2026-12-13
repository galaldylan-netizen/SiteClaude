// @ts-nocheck
// PUB « Trop puissant pour dormir » — style ANIME, univers ORIGINAL de combattants (plaines à pitons rocheux, ville de dômes, aura dorée, maître sur un nuage d'or).
// HOOK : Kaï se transforme en hurlant (aura dorée, cheveux dorés) → depuis, il brille jour et nuit → Inès hurle à 3 h du matin → il n'arrive pas à s'éteindre
// → il médite… et fait exploser un piton → il compte les moutons… qui s'enfuient → le maître arrive sur son nuage d'or → « ta tête repose mal »
// → « La voici. » (le Nuvely) → il pose la tête : aura éteinte, cheveux redevenus rouges, toute la ville s'éteint → « J'ai bien dormi ! » → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, rnd } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerCombat } from '../../decors/combat';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash, Heure } from '../../habillage/Habillage';

const add = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
function creerAura(s) { const g = new T.Group(); s.add(g);
  const cones = [[.62, 2.9, 0xffd83a, .2], [.5, 3.5, 0xfff4a8, .12], [.78, 2.4, 0xffa020, .12]].map(([r, h, c, o]) => { const m = new T.Mesh(new T.ConeGeometry(r, h, 28, 6, true), add(c, o)); m.position.y = h / 2 - .1; g.add(m); return m; });
  const halo = new T.Mesh(new T.SphereGeometry(1, 24, 16), add(0xffe060, .09)); halo.scale.set(.75, 1.25, .75); halo.position.y = 1.05; g.add(halo);
  const etincelles = Array.from({ length: 40 }, () => { const m = new T.Mesh(new T.OctahedronGeometry(.035, 0), add(0xfff6c0, .95)); g.add(m); return m; });
  const lum = new T.PointLight(0xffc840, 0, 12, 1.3); lum.position.y = 1.2; g.add(lum);
  const sol = new T.Mesh(new T.RingGeometry(.3, 1.4, 40), add(0xffd040, .35)); sol.rotation.x = -Math.PI / 2; sol.position.y = .03; g.add(sol);
  return { g, cones, halo, etincelles, lum, sol }; }
function auraSur(w, c, t, k = 1, li = 14) { const A = w.aura; A.g.visible = k > 0; if (k <= 0) { A.lum.intensity = 0; return; } A.g.position.copy(c.g.position); A.g.rotation.copy(c.g.rotation); A.g.scale.setScalar(.35 + .65 * k);
  A.cones.forEach((m, i) => { const f = 1 + Math.sin(t * 23 + i * 2) * .08 + Math.sin(t * 37 + i) * .05; m.scale.set(f, 1 + Math.sin(t * 17 + i) * .07, f); m.rotation.y = t * (2 + i); });
  A.halo.scale.set(.75 + Math.sin(t * 19) * .04, 1.25 + Math.sin(t * 13) * .05, .75); A.sol.scale.setScalar(1 + Math.sin(t * 11) * .08);
  A.etincelles.forEach((m, i) => { const u = (t * (.7 + rnd(i) * .6) + rnd(i * 3)) % 1, a = rnd(i * 7) * 6.28 + t * .5, r = .35 + rnd(i * 5) * .45; m.position.set(Math.cos(a) * r, u * 3.2, Math.sin(a) * r); m.scale.setScalar(1 - u * .6); m.rotation.y = t * 5 + i; });
  A.lum.intensity = li * k * .2; }

function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; const D = creerCombat(s), C = castingGenre(s, 'combat');
  const NB = makeNuvely(.5); NB.scale.setScalar(.42); D.chambre.lit.add(NB); NB.position.set(0, .62, -.42); // le Nuvely sur le lit (coordonnées locales du lit)
  const NH = makeNuvely(.5); s.add(NH);
  const aura = creerAura(s);
  const cle = new T.SpotLight(0xffffff, 0, 12, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 7, 1.4); s.add(face);
  return { A, D, C, NB, NH, aura, cle, face };
}
const M = (w) => w.D.monde, CH = (w) => w.D.chambre;
function raz(w, t, nuit = true, villeAllumee = true) { const C = w.C; [C.kai, C.kaiOr, C.ines, C.albert].forEach((c) => { c.g.visible = false; c.g.rotation.order = 'XYZ'; c.g.rotation.set(0, 0, 0); });
  w.A.set(nuit ? 'nuit' : 'jour', [0, 0, -4]); w.A.ciel.visible = false; w.A.nuages.visible = false; M(w).nuit(nuit, villeAllumee); w.D.animer(t);
  M(w).exploser(0); M(w).nuageOr.visible = false; M(w).moutons.forEach((m, i) => { m.g.position.set((rnd(i * 3) - .5) * 10, 0, (rnd(i * 7) - .5) * 7); m.g.rotation.set(0, rnd(i) * 6, 0); m.pattes.forEach((pp) => (pp.rotation.x = 0)); });
  CH(w).couette.position.y = .58; CH(w).couette.position.z = .8; w.NH.rotation.order = 'XYZ'; CH(w).oreillerPlat.visible = false; w.NB.visible = true; CH(w).lampe.intensity = 4;
  w.NH.visible = false; w.aura.g.visible = false; w.aura.lum.intensity = 0; w.cle.intensity = 0; w.face.intensity = 0; }
const faceSur = (w, x, y, z, i = 6) => { w.face.position.set(x, y, z); w.face.intensity = i; };
const XC = 300; // chambre décalée en x = 300
// Kaï couché dans son lit : la tête sur l'oreiller (z ≈ -2.6), face au plafond
const auLit = (w, c, ex = 'choc') => { c.g.visible = true; pose(c, 'debout', 0); expr(c, ex); c.g.position.set(XC, .72, -1.0); c.g.rotation.set(-Math.PI / 2 + .08, 0, 0); return c; };
// le maître debout sur son nuage d'or
const surNuage = (w, t, x, y, z, ry = 0, ex = 'joie') => { const N = M(w).nuageOr, al = w.C.albert; N.visible = true; N.position.set(x, y + Math.sin(t * 2.4) * .06, z); N.rotation.set(0, ry, Math.sin(t * 1.7) * .04);
  poser(al, x, z, ry, N.position.y + .32); pose(al, 'hanches', t, 2); expr(al, ex); cligne(al, t, 2); return al; };

export const Ep10: React.FC = () => <Episode id="ep10" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 31) * k + Math.sin(t * 47 + 1) * k * .6;
  const HOOK = ['Il est trop puissant pour dormir…', '… alors son maître a sorti ÇA'];

  // 0. HOOK — Kaï se transforme en hurlant sur la place, la nuit : aura dorée, cheveux dorés, sol qui tremble
  plan(0, deb('r1') - .05, 'hook', (w, lt, t, cam, d) => { raz(w, t); const k = w.C.kaiOr; poser(k, 0, 4, Math.PI / 2 - .35); pose(k, 'garde', t); parle(k, 'kai', t, 'colere'); auraSur(w, k, t, p(lt, 0, .35), 16);
    faceSur(w, 1.2, 1.8, 5.8, 5); const e = eio(p(lt, 0, d)); camSet(cam, 2.4 - e * .6 + sh(t, .03), .9 + sh(t + 3, .03), 6.4 - e * .8, 0, 1.45, 4, 50); },
    (lt) => <><Hook lignes={HOOK} k={p(lt, .02, .25)} /><Ono txt="AAAAH !" x={760} y={620} k={(lt - .2) / 1.3} taille={150} /><Vitesse k={.5} cy={900} /><Flash k={1.2 - lt * 1.4} col="#fff6c0" /></>);
  // 1. « Depuis sa transformation, Kaï brille. Jour et nuit. » — la ville de dômes la nuit, éclairée en or par Kaï — grue
  const r1b = mot('r1', 5) - .05;
  plan(deb('r1') - .05, r1b, 'ville', (w, lt, t, cam, d) => { raz(w, t); const k = w.C.kaiOr; poser(k, 0, 4, 0); pose(k, 'hanches', t); expr(k, 'joie'); cligne(k, t); auraSur(w, k, t, 1, 40);
    const e = eio(p(lt, 0, d)); camSet(cam, 3 + e * 7, 2 + e * 9, 12 + e * 6, 0, 1.5 + e * 1.5, -2 - e * 6, 50); }, (lt) => <Puce txt="Il brille…" y={1480} k={p(lt, .1, .4)} />);
  // 1b. « Jour et nuit. » — la plaine de jour, pitons rocheux : il brille même en plein soleil, les moutons plissent les yeux
  plan(r1b, deb('r2') - .1, 'jour', (w, lt, t, cam) => { raz(w, t, false); const k = w.C.kaiOr; poser(k, 20, 12, -.6); pose(k, 'hanches', t); expr(k, 'joie'); cligne(k, t); auraSur(w, k, t, 1, 10);
    camSet(cam, 14 - lt * .4, 2.2, 22, 22, 1.6, 10, 50); }, (lt) => <Puce txt="… jour et nuit" y={1480} k={p(lt, .05, .3)} />);
  // 2. « Kaï ! Il est trois heures du matin ! Éteins-toi ! » — Inès en pyjama sur le seuil de son dôme, la lumière dorée en pleine figure
  plan(deb('r2') - .1, deb('r3') - .1, 'ines', (w, lt, t, cam) => { raz(w, t); const i = w.C.ines; poser(i, 3.45, -2.1, -.7 - .5); pose(i, 'pointe', t); parle(i, 'ines', t, 'colere');
    const k = w.C.kaiOr; poser(k, 0, 4, Math.PI - .3); pose(k, 'debout', t); expr(k, 'choc'); auraSur(w, k, t, 1, 40);
    faceSur(w, 2.4, 2.2, -.4, 9); camSet(cam, 2.0, 1.55, .3, 3.45, 1.45, -2.1, 44); }, (lt) => <><Heure txt="3:00" k={p(lt, .05, .3)} x={800} y={400} /><Ono txt="ÉTEINS-TOI !" x={540} y={820} k={(lt - .9) / 1.2} taille={110} /></>);
  // 3. « J'essaie ! Mais je n'y arrive pas ! » — dans sa chambre ronde, couché, il illumine toute la pièce
  plan(deb('r3') - .1, deb('r4') - .1, 'lit', (w, lt, t, cam) => { raz(w, t); w.NB.visible = false; CH(w).oreillerPlat.visible = true; const k = auLit(w, w.C.kaiOr, 'choc'); parle(k, 'kai', t, 'choc'); auraSur(w, k, t, 1, 18); CH(w).lampe.intensity = 1;
    camSet(cam, XC + 1.4, 2.4, -1.3, XC + .2, .9, -2.75, 48); }, (lt) => <Ono txt="!!" x={800} y={560} k={lt / 1.2} taille={170} />);
  // 4a. « Il a essayé de méditer… » — en tailleur au sommet d'un piton rocheux, les plaines au loin
  const H = 16.6, MX = -34, MZ = -46;
  plan(deb('r4') - .1, 9.42, 'medite', (w, lt, t, cam) => { raz(w, t, false); const k = w.C.kaiOr; poser(k, MX, MZ, -.3, H); pose(k, 'assis', t); expr(k, 'dort'); auraSur(w, k, t, .8 + lt * .3, 10);
    camSet(cam, MX + 1.9, H + .95, MZ + 2.8 - lt * .2, MX, H + .75, MZ, 46); }, (lt) => <Puce txt="Méditation" y={1480} k={p(lt, .05, .3)} />);
  // 4b. BOUM — l'énergie déborde et fait exploser le piton voisin
  plan(9.42, deb('r5') - .1, 'boum', (w, lt, t, cam, d) => { raz(w, t, false); const k = w.C.kaiOr; poser(k, MX, MZ, 2.3, H); pose(k, 'assis', t); expr(k, 'choc'); auraSur(w, k, t, 1.4, 14); M(w).exploser(p(lt, .05, d + .2));
    camSet(cam, -25 + sh(t, .15), 13 + sh(t + 2, .15), -46, -8, 9, -64, 52); }, (lt) => <><Flash k={1 - lt * 3} col="#fff6c0" /><Ono txt="BOUM !" x={540} y={620} k={(lt - .05) / .8} taille={230} /></>);
  // 5. « … de compter les moutons… » — dans la prairie, les moutons s'enfuient en bondissant devant la lumière
  plan(deb('r5') - .1, 11.42, 'moutons', (w, lt, t, cam, d) => { raz(w, t, false); const PR = M(w).prairie.position, k = w.C.kaiOr; poser(k, PR.x + 1, PR.z - 2.5, -.3); pose(k, 'pointe', t); expr(k, 'determine'); auraSur(w, k, t, 1, 10);
    M(w).moutons.forEach((m, i) => { const a = Math.atan2(m.g.position.z + 2.5, m.g.position.x - 1), u = p(lt, .15 + rnd(i) * .2, d); m.g.rotation.y = Math.PI / 2 - a; m.g.position.x += Math.cos(a) * u * 6; m.g.position.z += Math.sin(a) * u * 6;
      m.g.position.y = Math.abs(Math.sin((lt * 9 + i) * 1.3)) * .6 * (u > 0 ? 1 : 0); m.pattes.forEach((pp, j) => (pp.rotation.x = u > 0 ? Math.sin(lt * 30 + j * 2) * .8 : 0)); });
    camSet(cam, PR.x - 2.5, 1.9, PR.z + 4.5, PR.x + .5, .8, PR.z - 1, 50); }, (lt) => <><Ono txt="1… 2…" x={300} y={600} k={lt / .5} taille={130} /><Ono txt="BÊÊÊ !" x={720} y={700} k={(lt - .45) / .8} taille={170} /></>);
  // 6. « Monte sur le nuage, petit ! » — le maître arrive en piqué sur son nuage d'or, dans la nuit
  plan(11.42, deb('r7') - .1, 'nuage', (w, lt, t, cam, d) => { raz(w, t); const u = eo(p(lt, 0, .9)); const al = surNuage(w, t, -14 + u * 12.6, 9 - u * 7.8, -6 + u * 8.4, .9 - u * .5, 'joie'); if (lt > .3) parle(al, 'albert', t, 'joie', 2);
    const k = w.C.kaiOr; poser(k, 1.2, 4, -1.2); pose(k, 'choc', t); expr(k, 'choc'); auraSur(w, k, t, 1, 30); faceSur(w, -1, 3, 4, 5);
    camSet(cam, 4.8, 1.6, 9.2, -1.2, 1.9 + (1 - u) * 2, 2.6, 50); }, (lt) => <><Ono txt="FIOUU !" x={300} y={560} k={lt / .8} taille={150} /><Vitesse k={.5 - lt * .3} cy={700} /></>);
  // 7. « Ton énergie déborde parce que ta tête repose mal. » — plan rapproché du maître, puis Kaï qui écoute
  const r7b = mot('r7', 4) - .05;
  plan(deb('r7') - .1, r7b, 'maitre', (w, lt, t, cam) => { raz(w, t); const al = surNuage(w, t, -1.4, 1.2, 2.4, .9, 'joie'); parle(al, 'albert', t, 'malin', 2); const k = w.C.kaiOr; poser(k, 1.2, 4, -1.2); pose(k, 'debout', t); expr(k, 'choc'); auraSur(w, k, t, 1, 30);
    faceSur(w, .2, 2.6, 3.6, 7); camSet(cam, .6, 2.05, 4.6, -1.4, 2.25, 2.4, 40); });
  plan(r7b, deb('r8') - .1, 'ecoute', (w, lt, t, cam) => { raz(w, t); const al = surNuage(w, t, -1.4, 1.2, 2.4, .9, 'joie'); parle(al, 'albert', t, 'malin', 2); const k = w.C.kaiOr; poser(k, 1.2, 4, -1.2); pose(k, 'debout', t); expr(k, 'triste'); cligne(k, t); auraSur(w, k, t, 1, 30);
    camSet(cam, -.8 + lt * .1, 1.6, 6.6, 1.2, 1.5, 4, 40); }, (lt) => <Puce txt="Sa tête repose mal" y={1480} k={p(lt, .1, .4)} />);
  // 8. « Alors apprenez-moi la technique ultime ! » — en garde, l'aura s'embrase, contre-plongée
  plan(deb('r8') - .1, deb('r9') - .1, 'ultime', (w, lt, t, cam) => { raz(w, t); const k = w.C.kaiOr; poser(k, 1.2, 4, -.6); pose(k, 'garde', t); parle(k, 'kai', t, 'determine'); auraSur(w, k, t, 1.25, 30); surNuage(w, t, -1.4, 1.2, 2.4, .9);
    faceSur(w, 1.2, 1.4, 6, 5); camSet(cam, 2.4 + sh(t, .02), .55, 6.3, 1.0, 1.7, 4, 46); }, (lt) => <><Ono txt="!!" x={300} y={560} k={lt / 1.2} taille={170} /><Vitesse k={.45} cy={820} /></>);
  // 9. « La voici. » — le maître brandit le Nuvely, rayons dorés
  plan(deb('r9') - .1, deb('r10') - .1, 'voici', (w, lt, t, cam) => { raz(w, t); const al = surNuage(w, t, -1.4, 1.2, 2.4, .9, 'joie'); pose(al, 'brandit', t); parle(al, 'albert', t, 'joie', 2);
    al.g.updateMatrixWorld(true); const hp = new T.Vector3(); al.bras[0].c.getWorldPosition(hp); w.NH.visible = true; w.NH.scale.setScalar(.36); w.NH.position.set(hp.x, hp.y + .25, hp.z); w.NH.rotation.set(1.0, .9, 0);
    w.cle.position.set(1, 5, 5); w.cle.target.position.copy(w.NH.position); w.cle.intensity = 8; faceSur(w, .2, 3, 4.2, 7); camSet(cam, .4, 3.0, 5.6, -1.4, 2.8, 2.4, 44); },
    (lt) => <><Flash k={.9 - lt * 3} col="#fff6c0" /><Ono txt="TADAAA !" x={760} y={900} k={(lt - .05) / .7} taille={150} /></>);
  // 10. produit (1 à 2 s par plan) — le Nuvely posé sur le lit, sous la lumière du hublot
  const pr = [deb('r10') - .1, mot('r10', 2), mot('r10', 4), deb('r11') - .1];
  const prod = (w, t) => { raz(w, t); w.cle.position.set(XC + 1.2, 2.8, -1.2); w.cle.target.position.set(XC, .6, -2.6); w.cle.intensity = 7; CH(w).lampe.intensity = 3; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); camSet(cam, XC + .02, 2.2 - lt * .1, -2.0, XC, .6, -2.64, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} /></>);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); camSet(cam, XC + .9 - lt * .1, 1.25, -1.9, XC, .66, -2.64, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); camSet(cam, XC - .95, .95, -2.2 + lt * .1, XC, .62, -2.64, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // 11a. « Il pose la tête… » — il se couche sur le Nuvely : l'aura s'éteint, les cheveux redeviennent rouges
  const r11b = mot('r11', 4) - .05;
  plan(deb('r11') - .1, r11b, 'pose', (w, lt, t, cam, d) => { raz(w, t); const u = p(lt, .2, d - .3), dor = u < .55; const k = auLit(w, dor ? w.C.kaiOr : w.C.kai, u > .4 ? 'dort' : 'fatigue'); auraSur(w, k, t, 1 - u, 18);
    CH(w).couette.position.y = .9; CH(w).couette.position.z = 1.15; CH(w).lampe.intensity = 1 + u * .5; camSet(cam, XC + 1.0, 2.5, -1.4, XC, .8, -2.45, 46); }, (lt, t) => <><Flash k={lt > 1.1 ? 1 - (lt - 1.1) * 4 : 0} col="#fff6c0" /></>);
  // 11b. « … et toute la ville s'éteint. Enfin. » — la ville de dômes s'éteint, la lune, Zzz
  plan(r11b, deb('r12') - .15, 'eteint', (w, lt, t, cam, d) => { raz(w, t, true, lt < .5); M(w).lumNuit.forEach((l) => (l.intensity = 0)); M(w).fenetres.forEach((f, i) => { if (lt < .4 + rnd(i) * .9) f.material.color.set(0xffd860); });
    const e = eio(p(lt, 0, d)); camSet(cam, 1.5, 8 + e * 4, 15 + e * 4, 0, 2, -10, 52); }, (lt) => <><Ono txt="Zzz…" x={380} y={620} k={p(lt, .5, 2)} taille={160} /><Puce txt="Endormi en 1 seconde" y={1480} k={p(lt, .3, .6)} /></>);
  // 12. « J'ai bien dormi ! C'était quoi, ce truc ? » — au matin, il jaillit de son dôme, cheveux rouges, le Nuvely dans les bras
  plan(deb('r12') - .15, deb('r13') - .1, 'reveil', (w, lt, t, cam) => { raz(w, t, false); const k = w.C.kai; poser(k, -3.2, -1.2, .7); pose(k, 'tient', t); parle(k, 'kai', t, 'joie');
    k.g.updateMatrixWorld(true); const hp = new T.Vector3(); k.bras[1].c.getWorldPosition(hp); w.NH.visible = true; w.NH.scale.setScalar(.34); w.NH.rotation.order = 'YXZ'; w.NH.position.set(-3.2 + Math.sin(.7) * .42, 1.15, -1.2 + Math.cos(.7) * .42); w.NH.rotation.set(1.2, .7, 0);
    faceSur(w, -1.6, 2.2, .6, 6); camSet(cam, -1.4, 1.7, 1.0, -3.2, 1.5, -1.2, 44); }, (lt) => <><Flash k={1 - lt * 5} /><Ono txt="?!" x={790} y={540} k={(lt - .9) / .9} taille={190} /></>);
  // 13. prix — en plein jour sur la place : Kaï pouce levé, Inès, le maître sur son nuage, le Nuvely qui flotte, les pitons au loin
  plan(deb('r13') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t, false); const k = w.C.kai; poser(k, 0, 4, 0); pose(k, 'pouce', t); parle(k, 'kai', t, 'joie');
    const i = w.C.ines; poser(i, -1.3, 3.2, .3); pose(i, 'salut', t); expr(i, 'joie'); cligne(i, t, 1); surNuage(w, t, 1.5, 1.0, 3.0, -.4); pose(w.C.albert, 'pouce', t, 2);
    w.NH.visible = true; w.NH.scale.setScalar(.34); w.NH.position.set(.75, 2.45 + Math.sin(t * 2.5) * .05, 4.6); w.NH.rotation.set(.75, Math.sin(lt) * .25, 0); w.cle.position.set(1.5, 4, 7.5); w.cle.target.position.set(.75, 2.3, 4.6); w.cle.intensity = 6;
    faceSur(w, .3, 2.4, 6.6, 6); camSet(cam, -.1, 2.1, 10.4 - eo(p(lt, 0, 1.2)) * .5, 0, 1.6, 3.6, 46); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

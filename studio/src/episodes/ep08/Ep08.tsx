// @ts-nocheck
// PUB « La forêt des ninjas masqués » — style ANIME, univers ninja ORIGINAL (tenue orange, bandeau à plaque, ninjas masqués en manteau à nuées rouges).
// HOOK : Kaï bondit à travers la forêt en criant → les ninjas masqués ont volé le trésor → « trop faible » → clones : 3, 10, 50 → « IMPOSSIBLE » →
// « SPIRALE DE VENT » → le ninja traverse la forêt → atterrit pile sur le trésor (un Nuvely) → s'endort en 1 s → « J'ai bien dormi… c'était quoi ce truc ? » → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, rnd } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerForetNinja } from '../../decors/foretninja';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash } from '../../habillage/Habillage';

const AX = -4.2, AZ = -2.4, ARY = .7; // autel du trésor
const HD = [-Math.sin(2.27), -Math.cos(2.27)]; // direction de la tête quand on est allongé sur l'autel
function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; const V = creerForetNinja(s), C = castingGenre(s, 'ninja');
  const NH = makeNuvely(.5); s.add(NH);
  // foule de clones (copies figées, en garde) pour « cinquante »
  const modele = C.clones[0]; pose(modele, 'garde', 0); expr(modele, 'determine'); const foule = [];
  for (let i = 0; i < 30; i++) { const g = modele.g.clone(true); g.visible = false; s.add(g); foule.push(g); }
  // spirale de vent : noyau lumineux + anneaux qui tournent + halo
  const SP = new T.Group(); s.add(SP); const lm = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false, depthWrite: o >= 1 });
  SP.add(new T.Mesh(new T.SphereGeometry(.16, 24, 16), lm(0xffffff))); SP.add(new T.Mesh(new T.SphereGeometry(.3, 24, 16), lm(0x6ad8ff, .5)));
  const anneaux = [0, 1, 2, 3].map((i) => { const r = new T.Mesh(new T.TorusGeometry(.24 + i * .03, .018, 6, 40), lm([0xffffff, 0x9ae8ff, 0x4ac0ff, 0xffffff][i], .85)); SP.add(r); return r; });
  const spl = new T.PointLight(0x7ad8ff, 0, 6, 1.5); SP.add(spl);
  // nuages de fumée des clones (pool)
  const poufs = Array.from({ length: 14 }, () => { const g = new T.Group(); for (let k = 0; k < 6; k++) { const m = new T.Mesh(new T.SphereGeometry(.3, 12, 9), new T.MeshToonMaterial({ color: 0xf4f4f8, transparent: true })); m.position.set(Math.cos(k) * .3, .3 + (k % 3) * .25, Math.sin(k * 2) * .25); g.add(m); } g.visible = false; s.add(g); return g; });
  const cle = new T.SpotLight(0xffffff, 0, 12, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 7, 1.4); s.add(face);
  return { A, V, C, NH, foule, SP, anneaux, spl, poufs, cle, face };
}
function raz(w, t) { const C = w.C; [C.kai, ...C.clones, ...C.masques].forEach((c) => { c.g.visible = false; c.g.rotation.order = 'XYZ'; c.g.rotation.set(0, 0, 0); });
  w.foule.forEach((g) => (g.visible = false)); w.poufs.forEach((g) => (g.visible = false)); w.SP.visible = false; w.spl.intensity = 0;
  w.NH.visible = false; w.NH.rotation.order = 'XYZ'; w.NH.rotation.set(0, 0, 0); w.NH.scale.setScalar(.45); w.cle.intensity = 0; w.face.intensity = 0; w.V.animer(t); w.A.set('jour', [0, 1, -10]); w.A.ciel.visible = false; w.A.nuages.visible = false;
  w.V.foret.couvercle.rotation.x = -1.9; }
const faceSur = (w, x, y, z, i = 6, c = 0xfff0e0) => { w.face.position.set(x, y, z); w.face.intensity = i; w.face.color.set(c); };
const pouf = (w, i, x, y, z, k) => { if (k <= 0 || k >= 1) return; const g = w.poufs[i]; g.visible = true; g.position.set(x, y, z); g.scale.setScalar(.6 + k * 1.6); g.children.forEach((m) => (m.material.opacity = 1 - k)); };
// le Nuvely dans le coffre ouvert sur l'autel
const tresor = (w, t) => { w.NH.visible = true; w.NH.scale.setScalar(.42); w.NH.position.set(AX, 1.2, AZ); w.NH.rotation.set(0, ARY, 0); };
// ninja masqué allongé sur l'autel, la tête sur le Nuvely
const allonge = (c, y = 1.25) => { c.g.visible = true; pose(c, 'debout', 0); c.g.rotation.order = 'YXZ'; c.g.rotation.set(-Math.PI / 2 + .1, 2.27, 0); c.g.position.set(AX - HD[0] * 1.62, y, AZ - HD[1] * 1.62); };

export const Ep08: React.FC = () => <Episode id="ep08" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Il affronte les ninjas masqués…', '… et son attaque finit sur ÇA'];
  const trio = (w, t, ex = 'malin') => { w.C.masques.forEach((c, i) => { poser(c, -1.6 + i * 1.6, -1.2 - (i === 1 ? .5 : 0), 0); pose(c, i === 1 ? 'hanches' : 'garde', t, i); expr(c, ex); cligne(c, t, i); }); };

  // 0. HOOK — Kaï bondit à travers la forêt en criant, les trois ninjas masqués l'attendent sur le sentier
  plan(0, deb('r1') - .1, 'hook', (w, lt, t, cam, d) => { raz(w, t); const k = w.C.kai; const e = eo(p(lt, 0, 1.0));
    poser(k, -.6 + e * .6, -3 + e * 4.6, .1, Math.sin(e * Math.PI) * 1.6); pose(k, e < 1 ? 'saut' : 'garde', t); parle(k, 'kai', t, 'colere');
    faceSur(w, .5, 2.6, 4.4, 7); camSet(cam, 1.1, 1.3, 6.2 - e * .5, -.2, 2.3 - e * .4, -6, 50); },
    (lt) => <><Hook lignes={HOOK} k={p(lt, .02, .25)} /><Vitesse k={lt < 1.1 ? .8 : 0} cy={900} /><Flash k={.7 - lt * 4} /></>);
  // 1. la forêt — panoramique depuis les hauteurs (grue qui descend), puis les trois ninjas masqués devant l'arbre sacré
  const r1b = mot('r1', 7);
  plan(deb('r1') - .1, r1b, 'foret', (w, lt, t, cam, d) => { raz(w, t); trio(w, t); const e = eio(p(lt, 0, d)); camSet(cam, 14 - e * 6, 22 - e * 15, 24 - e * 10, -2, 6 - e * 4, -12 + e * 8, 52); },
    (lt) => <Puce txt="La forêt du village caché" y={1480} k={p(lt, .2, .5)} />);
  plan(r1b, deb('r2') - .1, 'masques', (w, lt, t, cam) => { raz(w, t); trio(w, t); faceSur(w, 0, 2.6, 1.8, 5); camSet(cam, .2, 1.5, 5.6 - lt * .3, 0, 1.45, -1.2, 46); },
    (lt) => <Puce txt="Les ninjas masqués" y={1480} k={p(lt, .05, .35)} />);
  // 2. « Tu es trop faible, gamin ! » — le chef, en contre-plongée
  plan(deb('r2') - .1, deb('r3') - .1, 'faible', (w, lt, t, cam) => { raz(w, t); trio(w, t); const c = w.C.masques[1]; pose(c, 'pointe', t); parle(c, 'masque', t, 'malin');
    const k = w.C.kai; poser(k, .3, 2.2, Math.PI); pose(k, 'garde', t); expr(k, 'colere'); faceSur(w, 0, 2.6, .6, 6); camSet(cam, .9 + sh(t, .03), .9, 1.9, 0, 1.9, -1.7, 44); });
  // 3. « Technique des clones ! » — signe des mains, flash
  plan(deb('r3') - .1, deb('r4') - .1, 'signe', (w, lt, t, cam) => { raz(w, t); trio(w, t, 'neutre'); const k = w.C.kai; poser(k, 0, 2.6, Math.PI); pose(k, 'signe', t); parle(k, 'kai', t, 'determine');
    faceSur(w, 0, 2.2, .8, 6); camSet(cam, -.5, 1.55, .6, 0, 1.6, 2.6, 40); }, (lt) => <><Flash k={.8 - lt * 4} col="#ffe8a0" /><Vitesse k={.5} cy={760} /></>);
  // 4. « Trois clones. Puis dix. Puis cinquante. » — pouf pouf pouf, la forêt se remplit de Kaï
  const w3 = [deb('r4') - .1, mot('r4', 2) - .05, mot('r4', 4) - .05, deb('r5') - .1];
  plan(w3[0], w3[3], 'clones', (w, lt, t, cam, d) => { raz(w, t); trio(w, t, 'choc'); const k = w.C.kai; poser(k, 0, 2.6, Math.PI); pose(k, 'garde', t); expr(k, 'malin');
    const T1 = w3[1] - w3[0], T2 = w3[2] - w3[0];
    const pos3 = [[-1.6, 3.0], [1.6, 3.0], [-.8, 4.0], [.8, 4.0], [-2.6, 4.2], [2.6, 4.2]];
    w.C.clones.forEach((c, i) => { const ta = i < 2 ? .05 + i * .12 : T1 + (i - 2) * .1; if (lt < ta) return; poser(c, pos3[i][0], pos3[i][1], Math.PI + (i % 2 ? .2 : -.2)); pose(c, 'garde', t, i); expr(c, 'malin'); cligne(c, t, i); pouf(w, i, pos3[i][0], 0, pos3[i][1], (lt - ta) / .6); });
    w.foule.forEach((g, i) => { const ta = T2 + (i % 10) * .04; if (lt < ta) return; g.visible = true; const a = (i / 30) * Math.PI * 1.1 - Math.PI * .05, r = 4.5 + (i % 3) * 1.6;
      const sur = i >= 24; if (sur) g.position.set(-6 + (i - 24) * 2.4, 10.7, -9 + (i - 24) * -.4); else g.position.set(Math.cos(a) * r * 1.2, 0, 2.6 + Math.sin(a) * r * .6 + 1);
      g.rotation.set(0, sur ? 0 : Math.PI + (rnd(i) - .5) * .6, 0); if (i < 8) pouf(w, 6 + i, g.position.x, g.position.y, g.position.z, (lt - ta) / .6); });
    const e = eio(p(lt, T2 - .1, d)); camSet(cam, 4.6 + e * 3, 2.0 + e * 6, -.4 - e * 3, 0, 1.4 + e * 1.5, 3.2, 46 + e * 8); },
    (lt) => { const T1 = w3[1] - w3[0], T2 = w3[2] - w3[0]; return <><Ono txt="POUF !" x={300} y={620} k={lt / .7} taille={130} /><Ono txt="×10" x={760} y={560} k={(lt - T1) / .8} taille={170} /><Ono txt="×50 !!" x={540} y={560} k={(lt - T2) / 1.2} taille={200} /></>; });
  // 5. « IMPOSSIBLE ! » — gros plan du chef masqué, zoom choc
  plan(deb('r5') - .1, deb('r6') - .1, 'impossible', (w, lt, t, cam) => { raz(w, t); trio(w, t, 'choc'); const c = w.C.masques[1]; pose(c, 'choc', t); parle(c, 'masque', t, 'choc');
    w.foule.forEach((g, i) => { if (i > 23) return; g.visible = true; g.position.set((i % 8 - 3.5) * 1.1, 0, 3.4 + Math.floor(i / 8) * 1.3); g.rotation.set(0, Math.PI, 0); });
    faceSur(w, 0, 2.4, .5, 7); const e = eo(p(lt, 0, .3)); camSet(cam, sh(t * 6, .05), 1.95, 1.4 - e * .6, 0, 1.95, -1.7, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Vitesse k={.6} cy={760} /></>);
  // 6. « SPIRALE DE VENT ! » — la boule d'énergie tourbillonne dans la main de Kaï
  plan(deb('r6') - .1, deb('r7') - .1, 'spirale', (w, lt, t, cam) => { raz(w, t); trio(w, t, 'choc'); const k = w.C.kai; poser(k, 0, 1.6, Math.PI); pose(k, 'lance', t); parle(k, 'kai', t, 'colere');
    k.g.updateMatrixWorld(true); const hp = new T.Vector3(); k.bras[0].c.getWorldPosition(hp); w.SP.visible = true; w.SP.position.set(hp.x, hp.y - .05, hp.z - .45); w.SP.scale.setScalar(.75 + Math.sin(t * 30) * .05);
    w.anneaux.forEach((r, i) => r.rotation.set(t * (9 + i * 3), t * (6 + i * 4), i)); w.spl.intensity = 0;
    faceSur(w, 0, 2.2, .4, 5); camSet(cam, .55, 1.5, -.5, -.25, 1.5, 1.6, 44); }, (lt) => <><Flash k={.9 - lt * 3} col="#bff0ff" /><Vitesse k={.9} cy={900} col="#0a3a5a" /></>);
  // 7. le ninja masqué traverse toute la forêt (impact, puis vol à travers les arbres)
  const r7b = deb('r7') + .7;
  plan(deb('r7') - .1, r7b, 'impact', (w, lt, t, cam) => { raz(w, t); const c = w.C.masques[1]; const e = eo(p(lt, 0, .8)); poser(c, 0, -1.7 - e * 6, 0, e * 2.5); pose(c, 'choc', t); expr(c, 'choc'); c.g.rotation.x = -e * 1.4;
    const k = w.C.kai; poser(k, 0, .4, Math.PI); pose(k, 'lance', t); expr(k, 'determine'); w.SP.visible = lt < .25; w.SP.position.set(0, 1.4, -1.2); w.SP.scale.setScalar(2.5); w.spl.intensity = 30;
    camSet(cam, 2.4, 1.6, 2.6, 0, 1.9, -4, 50); }, (lt) => <><Flash k={1 - lt * 5} col="#bff0ff" /><Ono txt="BOUM !" x={540} y={700} k={lt / .7} taille={230} /></>);
  plan(r7b, deb('r8') - .05, 'vol', (w, lt, t, cam, d) => { raz(w, t); const c = w.C.masques[1]; const u = p(lt, 0, d); const zz = -8 - u * 40; poser(c, 0, zz, 0, 5 + Math.sin(u * 3) * 1.0); pose(c, 'choc', t); expr(c, 'choc'); c.g.rotation.set(0, Math.PI / 2, t * 5); faceSur(w, 2.5, 6.5, zz, 8);
    camSet(cam, 4.2, 5.8, zz + 1.2, 0, 5.4, zz - .4, 50); }, (lt) => <Vitesse k={.9} cy={900} />);
  // 8. … et atterrit pile sur le trésor (le coffre ouvert, un Nuvely dedans) — BOING
  plan(deb('r8') - .05, deb('r9') - .1, 'atterrit', (w, lt, t, cam, d) => { raz(w, t); tresor(w, t); const c = w.C.masques[1]; const u = p(lt, .5, 1.0); allonge(c, 1.25 + (1 - u) * 9 + (u >= 1 ? Math.max(0, Math.sin((lt - 1.0) * 14) * .12 * Math.exp(-(lt - 1.0) * 4)) : 0)); expr(c, 'choc');
    c.g.visible = lt > .5; w.cle.position.set(AX + 2, 5, AZ + 3); w.cle.target.position.set(AX, 1.2, AZ); w.cle.intensity = 5; faceSur(w, AX + 1.2, 2.6, AZ + 1.6, 6); camSet(cam, AX + 3.2, 3.0, AZ + 2.6, AX + .6, 1.7, AZ - .5, 46); },
    (lt) => <><Flash k={(lt - 1.0) * -5 + 1 > 1 ? 0 : (1 - (lt - 1.0) * 5) * (lt > 1 ? 1 : 0)} /><Ono txt="BOING !" x={560} y={760} k={(lt - 1.0) / .8} taille={200} /></>);
  // 9. produit (1 à 2 s par plan) — dans le coffre, sous un rayon de lumière
  const pr = [deb('r9') - .1, mot('r9', 2), mot('r9', 4), deb('r10') - .1];
  const prod = (w, t) => { raz(w, t); tresor(w, t); w.NH.position.y = 1.25 + Math.sin(t * 3) * .02; w.cle.position.set(AX + 1, 4, AZ + 2); w.cle.target.position.set(AX, 1.2, AZ); w.cle.intensity = 7; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); camSet(cam, AX + .05, 3.0 - lt * .15, AZ + .2, AX, 1.2, AZ, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} /></>);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); camSet(cam, AX + 1.3 - lt * .1, 1.95, AZ + 1.1, AX, 1.25, AZ, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); camSet(cam, AX - 1.0, 1.45, AZ + 1.2 + lt * .1, AX, 1.2, AZ, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // 10. il s'endort en une seconde — Zzz ; Kaï et les clones regardent, perplexes
  plan(deb('r10') - .1, deb('r11') - .15, 'dort', (w, lt, t, cam, d) => { raz(w, t); tresor(w, t); const c = w.C.masques[1]; allonge(c); expr(c, 'dort');
    const k = w.C.kai; poser(k, AX - 1.06, AZ + 1.68, 2.4); pose(k, 'hanches', t); expr(k, 'choc'); cligne(k, t);
    w.C.clones.slice(0, 3).forEach((cc, i) => { poser(cc, AX + 1.97 + i * .5, AZ - .61 - i * .7, -1.2); pose(cc, 'debout', t, i); expr(cc, 'choc'); });
    w.cle.position.set(AX + 2, 5, AZ + 3); w.cle.target.position.set(AX, 1.2, AZ); w.cle.intensity = 5; faceSur(w, AX + 1.2, 2.6, AZ + 1.6, 6); const e = eio(p(lt, 0, d)); camSet(cam, AX + 3.2 - e * .4, 3.0, AZ + 2.6 - e * .3, AX + .6, 1.3, AZ - .5, 46); },
    (lt) => <><Ono txt="Zzz…" x={380} y={640} k={p(lt, .2, 1.6)} taille={160} /><Puce txt="Endormi en 1 seconde" y={1480} k={p(lt, .3, .6)} /></>);
  // 11. « J'ai bien dormi… C'était quoi, ce truc ? » — il se redresse, s'étire, regarde le Nuvely
  plan(deb('r11') - .15, deb('r12') - .1, 'reveil', (w, lt, t, cam) => { raz(w, t); w.NH.visible = true; const c = w.C.masques[1]; poser(c, AX + .6, AZ + .9, ARY + .6, .55); pose(c, 'assis', t); parle(c, 'masque', t, 'joie');
    const ry = ARY + .6, fx = Math.sin(ry), fz = Math.cos(ry), cx = AX + .6, cz = AZ + .9; w.NH.rotation.order = 'YXZ'; w.NH.position.set(cx + fx * .45, 1.45, cz + fz * .45); w.NH.rotation.set(1.1, ry, 0); w.NH.scale.setScalar(.34);
    faceSur(w, cx + fx * 2, 2.6, cz + fz * 2, 7); camSet(cam, cx + fx * 3.4 - fz * .8, 1.9, cz + fz * 3.4 + fx * .8, cx, 1.55, cz, 44); }, (lt) => <Ono txt="?!" x={800} y={560} k={(lt - 1.2) / .9} taille={190} />);
  // 12. prix — Kaï, pouce levé, tous les clones derrière, le Nuvely qui flotte
  plan(deb('r12') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t); const k = w.C.kai; poser(k, 0, 1.0, .1); pose(k, 'pouce', t); parle(k, 'kai', t, 'joie');
    w.C.clones.forEach((c, i) => { poser(c, (i % 2 ? 1 : -1) * (1.2 + Math.floor(i / 2) * .9), -.4 - Math.floor(i / 2) * .8, (i % 2 ? -.3 : .3)); pose(c, i % 3 ? 'pouce' : 'salut', t, i); expr(c, 'joie'); cligne(c, t, i); });
    w.NH.visible = true; w.NH.scale.setScalar(.36); w.NH.position.set(0, 2.62 + Math.sin(t * 2.5) * .05, 2.2); w.NH.rotation.set(1.15, Math.sin(lt) * .25, 0); w.cle.position.set(1.5, 4, 4); w.cle.target.position.set(0, 2.6, 2.2); w.cle.intensity = 6;
    faceSur(w, .5, 2.4, 3.2, 6); camSet(cam, .1, 1.9, 6.0 - eo(p(lt, 0, 1.2)) * .4, 0, 1.05, 0, 46); },
    (lt, t) => <><Ono txt="POUF !" x={540} y={600} k={lt / .6} taille={120} /><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={900} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

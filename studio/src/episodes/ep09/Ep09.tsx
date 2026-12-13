// @ts-nocheck
// PUB « Le festin du capitaine » — style ANIME, univers pirate ORIGINAL (chapeau de paille, navire, festin de viande sur l'os, roi des mers).
// HOOK : Kaï dévore une viande en criant « Encore de la viande ! » → 6 h de festin, tours d'assiettes → la cuisine est vide → « pêchez-moi le roi des mers ! »
// → pêché… mangé (squelette) → le ventre va exploser → « encore… une… bouchée… » → il bascule en arrière → pile sur le trésor (un Nuvely) → dort en 1 s
// → « J'ai bien dormi ! C'était quoi, ce truc ? » → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, toon, encre } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerPirates } from '../../decors/pirate';
import { creerFestin, viande } from '../../decors/festin';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash } from '../../habillage/Habillage';

function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; const V = creerPirates(s), C = castingGenre(s, 'pirate');
  const F = creerFestin(V.ocean.nav.g);
  const NC = makeNuvely(.5); NC.scale.setScalar(.36); NC.position.set(0, .62, 0); F.coffre.add(NC); // le Nuvely dans le coffre au trésor
  const NH = makeNuvely(.5); s.add(NH);
  // gros ventre de Kaï (gonflable)
  const ventre = new T.Mesh(new T.SphereGeometry(.2, 28, 20), toon(0xf6c9a0)); ventre.position.set(0, .16, .16); encre(ventre, .012); C.kai.torse.add(ventre);
  const nombril = new T.Mesh(new T.SphereGeometry(.02, 8, 6), toon(0xc8906a)); nombril.position.set(0, -.02, .2); ventre.add(nombril);
  const os = viande(s, 0, 0, 0, 1); // la viande dans la main de Kaï
  const cle = new T.SpotLight(0xffffff, 0, 12, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 7, 1.4); s.add(face);
  return { A, V, C, F, NC, NH, ventre, os, cle, face };
}
function raz(w, t) { const C = w.C; [C.kai, C.ines, C.albert, C.rival].forEach((c) => { c.g.visible = false; c.g.rotation.order = 'XYZ'; c.g.rotation.set(0, 0, 0); });
  w.V.ile.g.visible = false; w.V.ocean.g.visible = true; w.V.ocean.orage(false); w.V.ocean.tempete = 0; w.V.animer(t); w.F.animer(t);
  w.A.set('golden', [0, 1, -2]); w.A.ciel.visible = false; w.A.nuages.visible = false;
  w.F.roi.visible = false; w.F.squelette.visible = false; w.F.setPiles(0); w.F.chaise.rotation.x = 0; w.F.chaise.position.set(0, 0, -4.55); w.NC.visible = true;
  w.NH.visible = false; w.os.visible = false; w.ventre.scale.setScalar(.6); w.cle.intensity = 0; w.face.intensity = 0; }
const faceSur = (w, x, y, z, i = 6) => { w.face.position.set(x, y, z); w.face.intensity = i; };
const pont = (w, c) => { const N = w.V.ocean.nav.g; c.g.position.y += N.position.y; c.g.rotation.z += N.rotation.z; c.g.rotation.x += N.rotation.x; };
// Kaï assis en bout de table (face à la poupe), qui dévore
const aTable = (w, t, ex = 'joie', mange = true) => { const k = w.C.kai; poser(k, 0, -4.45, 0, .26); pose(k, 'assis', t); k.tete.quaternion.setFromEuler(new T.Euler(-.28, 0, 0)); expr(k, ex); pont(w, k);
  if (mange) { const u = (t * 2.2) % 1, m = Math.sin(u * Math.PI); k.bras[1].e.quaternion.setFromEuler(new T.Euler(-1.2 - m * .9, 0, .5 + m * .3)); k.bras[1].c.quaternion.setFromEuler(new T.Euler(-1.2 - m * .5, 0, 0));
    k.g.updateMatrixWorld(true); const hp = new T.Vector3(); k.bras[1].c.getWorldPosition(hp); w.os.visible = true; w.os.position.set(hp.x - .05, hp.y - .25 + m * .1, hp.z + .12); w.os.rotation.set(0, -1.3, .6); }
  return k; };

export const Ep09: React.FC = () => <Episode id="ep09" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const mache = (c, t, ex = 'joie') => expr(c, ex, Math.sin(t * 16) > 0 ? 'grand' : 'ferme');
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Ce pirate a mangé 100 plats…', '… et il s\'est écroulé sur ÇA'];
  const equipage = (w, t, ex = 'joie') => { const i = w.C.ines, al = w.C.albert; poser(i, -1.1, -1.6, -2.6); pose(i, 'salut', t); expr(i, ex); cligne(i, t, 1); pont(w, i); poser(al, 1.15, -1.2, 2.5); pose(al, 'hanches', t, 1); expr(al, ex); cligne(al, t, 2); pont(w, al); };

  // 0. HOOK — Kaï dévore une viande sur l'os, la bouche pleine, assiettes empilées, fanions et coucher de soleil
  const h1 = mot('r1', 6);
  plan(0, h1, 'hook', (w, lt, t, cam, d) => { raz(w, t); const k = aTable(w, t, 'joie'); if (lt < fin('r0')) parle(k, 'kai', t, 'colere'); else mache(k, t); w.F.setPiles(8 + Math.floor(lt * 4)); w.ventre.scale.setScalar(.75);
    faceSur(w, .6, 1.8, -3.0, 6); const e = eio(p(lt, 0, d)); camSet(cam, .5 - e * .2, 1.75, -1.7 + e * .2, 0, 1.6, -4.45, 46 - e * 4); },
    (lt) => <><Hook lignes={HOOK} k={p(lt, .02, .25)} /><Ono txt="MIAM !" x={760} y={600} k={(lt - .9) / .9} taille={150} /><Flash k={.7 - lt * 4} /></>);
  // 1. le navire en fête au coucher du soleil — vue large qui descend sur le pont
  plan(h1, deb('r2') - .1, 'navire', (w, lt, t, cam, d) => { raz(w, t); aTable(w, t); mache(w.C.kai, t); equipage(w, t); w.F.setPiles(18); w.ventre.scale.setScalar(.9);
    const e = eio(p(lt, 0, d)); camSet(cam, 9 - e * 5, 7 - e * 3.5, 6 - e * 4, 0, 1.5, -2.6, 48); }, (lt) => <Puce txt="6 heures de festin" y={1480} k={p(lt, .1, .4)} />);
  // 2. « Capitaine ! Il n'y a plus rien dans la cuisine ! » — le cuistot montre la marmite vide
  plan(deb('r2') - .1, deb('r3') - .1, 'cuisine', (w, lt, t, cam) => { raz(w, t); const al = w.C.albert; poser(al, -1.0, 1.0, .6); pose(al, 'pointe', t); parle(al, 'albert', t, 'choc'); pont(w, al); w.F.setPiles(20);
    faceSur(w, -.6, 2.2, 2.6, 7); camSet(cam, -.1, 1.6, 3.4, -1.2, 1.3, 1.2, 42); }, (lt) => <><Ono txt="VIDE !" x={300} y={620} k={(lt - .4) / 1.2} taille={150} /><Vitesse k={.4} cy={760} /></>);
  // 3. « Alors pêchez-moi le roi des mers ! » — Kaï debout sur sa chaise, fourchette pointée vers la mer
  plan(deb('r3') - .1, deb('r4') - .1, 'roiDesMers', (w, lt, t, cam) => { raz(w, t); const k = w.C.kai; poser(k, 0, -4.45, Math.PI / 2, .5); pose(k, 'pointe', t); parle(k, 'kai', t, 'determine'); pont(w, k); w.F.setPiles(20); w.ventre.scale.setScalar(.95);
    faceSur(w, 1.6, 2.4, -4.4, 7); camSet(cam, 2.6, 1.5, -4.0, 0, 1.9, -4.45, 46); }, (lt) => <Flash k={.6 - lt * 4} />);
  // 4a. « Ils l'ont pêché. » — la tête du roi des mers par-dessus le bastingage, l'équipage tire sur la corde
  const r4b = mot('r4', 3) - .05;
  plan(deb('r4') - .1, r4b, 'peche', (w, lt, t, cam) => { raz(w, t); w.F.roi.visible = true; const i = w.C.ines, al = w.C.albert; poser(i, 2.0, .9, Math.PI / 2 + .3); pose(i, 'tient', t); expr(i, 'choc'); pont(w, i); poser(al, 2.0, -2.6, Math.PI / 2 - .3); pose(al, 'tient', t, 1); expr(al, 'determine'); pont(w, al);
    camSet(cam, .2, 2.2, 4.4, 4.4, 1.4, -.9, 50); }, (lt) => <><Ono txt="SPLASH !" x={760} y={560} k={lt / .8} taille={150} /><Flash k={.6 - lt * 4} /></>);
  // 4b. « Il l'a mangé. » — le squelette sur le pont, Kaï à côté, le ventre ÉNORME — BURP
  plan(r4b, deb('r5') - .1, 'mange', (w, lt, t, cam) => { raz(w, t); w.F.squelette.visible = true; w.F.setPiles(28); const k = w.C.kai; poser(k, 1.5, -.2, -.3, 0); pose(k, 'hanches', t); expr(k, 'joie', lt > .6 ? 'grand' : 'ferme'); cligne(k, t); pont(w, k); w.ventre.scale.setScalar(1.6);
    faceSur(w, 1.6, 2.2, 2.0, 7); camSet(cam, 3.0, 3.0, 4.8, .9, .9, .8, 50); }, (lt) => <Ono txt="BURP !" x={560} y={560} k={(lt - .6) / .9} taille={200} />);
  // 5. « Capitaine, votre ventre ! Il va exploser ! » — Inès panique, le ventre de Kaï gonfle encore
  plan(deb('r5') - .1, deb('r6') - .1, 'ventre', (w, lt, t, cam, d) => { raz(w, t); w.F.setPiles(28); const k = aTable(w, t, 'joie', false); expr(k, 'joie'); pont(w, k); w.ventre.scale.setScalar(1.6 + p(lt, 0, d) * .5 + Math.sin(t * 9) * .03);
    const i = w.C.ines; poser(i, -1.0, -3.6, 2.1); pose(i, 'choc', t); parle(i, 'ines', t, 'choc'); pont(w, i);
    faceSur(w, .4, 1.8, -2.8, 7); camSet(cam, 1.8 + sh(t * 4, .03), 1.25, -2.4, -.4, 1.2, -4.3, 48); }, (lt) => <><Ono txt="!!" x={320} y={560} k={lt / 1.1} taille={190} /><Vitesse k={.5} cy={900} /></>);
  // 6. « Encore… une… bouchée… » — gros plan, yeux mi-clos, la dernière bouchée
  plan(deb('r6') - .1, deb('r7') - .1, 'bouchee', (w, lt, t, cam) => { raz(w, t); w.F.setPiles(28); const k = aTable(w, t * .3, 'fatigue'); parle(k, 'kai', t, 'fatigue'); w.ventre.scale.setScalar(2.15 + Math.sin(t * 9) * .03);
    faceSur(w, .4, 1.8, -3.0, 6); camSet(cam, .9, 1.3, -2.5 - lt * .1, 0, 1.35, -4.45, 40); });
  // 7. « Le capitaine bascule en arrière… » — la chaise se renverse, ralenti
  plan(deb('r7') - .1, deb('r8') - .05, 'bascule', (w, lt, t, cam, d) => { raz(w, t); w.F.setPiles(28); const k = aTable(w, 0, 'dort', false); expr(k, 'fatigue'); w.ventre.scale.setScalar(2.15);
    const a = eio(p(lt, 0, d)) * .9; k.g.rotation.x += -a; w.F.chaise.rotation.x = -a; camSet(cam, 2.6, 1.3, -3.6, 0, 1.0, -4.9, 46); }, (lt) => <Ono txt="OUPS…" x={720} y={600} k={(lt - .2) / 1.2} taille={140} />);
  // 8. « … et tombe pile sur le trésor de l'équipage. » — dans le coffre ouvert, la tête sur le Nuvely — BOING
  const tombe = (w, t, ex = 'choc') => { const k = w.C.kai; k.g.visible = true; pose(k, 'debout', 0); expr(k, ex); k.g.position.set(0, 1.05, -4.2); k.g.rotation.set(-Math.PI / 2 + .12, 0, 0); pont(w, k); w.ventre.scale.setScalar(2.15); return k; };
  plan(deb('r8') - .05, deb('r9') - .1, 'tombe', (w, lt, t, cam) => { raz(w, t); w.F.setPiles(28); const k = tombe(w, t); const u = p(lt, 0, .5); k.g.rotation.x = -.9 - u * (Math.PI / 2 - .9 - .12); k.g.position.y += (lt > .5 ? Math.max(0, Math.sin((lt - .5) * 14) * .1 * Math.exp(-(lt - .5) * 4)) : 0);
    w.F.chaise.rotation.x = -1.4; camSet(cam, 1.2, 3.2, -4.6, 0, 1.0, -5.5, 48); }, (lt) => <><Flash k={lt > .5 ? 1 - (lt - .5) * 5 : 0} /><Ono txt="BOING !" x={540} y={640} k={(lt - .5) / .8} taille={200} /></>);
  // 9. produit (1 à 2 s par plan) — le Nuvely dans le coffre, pièces d'or autour
  const pr = [deb('r9') - .1, mot('r9', 2), mot('r9', 4), deb('r10') - .1];
  const prod = (w, t) => { raz(w, t); const N = w.V.ocean.nav.g; w.cle.position.set(1.2, 3.6, -4.2); w.cle.target.position.set(0, 1.0, -5.75); w.cle.intensity = 7; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); camSet(cam, .02, 2.8 - lt * .1, -5.6, 0, .9, -5.75, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} /></>);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); camSet(cam, 1.0 - lt * .1, 1.7, -4.8, 0, 1.05, -5.75, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); camSet(cam, -1.0, 1.25, -5.2 + lt * .1, 0, 1.0, -5.75, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // 10. il s'endort en une seconde, le ventre plein qui monte et descend — l'équipage chuchote
  plan(deb('r10') - .1, deb('r11') - .15, 'dort', (w, lt, t, cam, d) => { raz(w, t); w.F.setPiles(28); w.F.chaise.rotation.x = -1.4; const k = tombe(w, t, 'dort'); expr(k, 'dort'); w.ventre.scale.setScalar(2.15 + Math.sin(t * 2.2) * .12);
    const i = w.C.ines, al = w.C.albert; poser(i, -1.1, -3.4, -2.8); pose(i, 'debout', t); expr(i, 'joie'); cligne(i, t, 1); pont(w, i); poser(al, 1.1, -3.3, 2.8); pose(al, 'debout', t, 1); expr(al, 'joie'); cligne(al, t, 2); pont(w, al);
    w.cle.position.set(0, 4, -3); w.cle.target.position.set(0, 1, -5); w.cle.intensity = 4; const e = eio(p(lt, 0, d)); camSet(cam, -1.3 + e * .3, 3.1, -4.3, 0, 1.0, -5.4, 48); },
    (lt) => <><Ono txt="Zzz…" x={380} y={620} k={p(lt, .2, 1.6)} taille={160} /><Puce txt="Endormi en 1 seconde" y={1480} k={p(lt, .3, .6)} /></>);
  // 11. « J'ai bien dormi ! C'était quoi, ce truc ? » — il bondit, le ventre redevenu plat (!), le Nuvely dans les bras
  plan(deb('r11') - .15, deb('r12') - .1, 'reveil', (w, lt, t, cam) => { raz(w, t); w.NC.visible = false; const k = w.C.kai; poser(k, 0, -3.2, 0); pose(k, 'tient', t); parle(k, 'kai', t, 'joie'); pont(w, k); w.ventre.scale.setScalar(.5);
    k.g.updateMatrixWorld(true); const hp = new T.Vector3(); k.bras[1].c.getWorldPosition(hp); w.NH.visible = true; w.NH.scale.setScalar(.34); w.NH.position.set(0, hp.y - .35, hp.z + .3); w.NH.rotation.set(1.2, 0, 0);
    faceSur(w, .3, 2.4, -1.2, 7); camSet(cam, .5, 1.7, -.9, 0, 1.55, -3.2, 42); }, (lt) => <><Flash k={1 - lt * 5} /><Ono txt="?!" x={790} y={540} k={(lt - .9) / .9} taille={190} /></>);
  // 12. prix — Kaï pouce levé sur le pont, l'équipage derrière, le Nuvely qui flotte, coucher de soleil
  plan(deb('r12') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t); w.NC.visible = false; const k = w.C.kai; poser(k, 0, -2.0, Math.PI); pose(k, 'pouce', t); parle(k, 'kai', t, 'joie'); pont(w, k); w.ventre.scale.setScalar(.5);
    const i = w.C.ines, al = w.C.albert; poser(i, -1.2, -1.2, Math.PI + .3); pose(i, 'salut', t); expr(i, 'joie'); cligne(i, t, 1); pont(w, i); poser(al, 1.2, -1.0, Math.PI - .3); pose(al, 'pouce', t, 1); expr(al, 'joie'); cligne(al, t, 2); pont(w, al);
    w.NH.visible = true; w.NH.scale.setScalar(.34); w.NH.position.set(.75, 2.5 + Math.sin(t * 2.5) * .05, -3.2); w.NH.rotation.set(-.75, Math.PI + Math.sin(lt) * .25, 0); w.cle.position.set(-1.5, 4, -6); w.cle.target.position.set(.75, 2.25, -3.0); w.cle.intensity = 6;
    faceSur(w, .3, 2.4, -4.6, 7); camSet(cam, .1, 2.1, -6.6 + eo(p(lt, 0, 1.2)) * .5, 0, 1.6, -1.6, 46); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

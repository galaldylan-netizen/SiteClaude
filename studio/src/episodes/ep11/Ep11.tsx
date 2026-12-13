// @ts-nocheck
// PUB « Le géant voleur d'oreiller » — style ANIME, univers ORIGINAL de soldats contre des géants (ville derrière un rempart géant, harnais à grappins, doubles lames, capes vertes).
// Personnages secondaires à caractère : la SCIENTIFIQUE survoltée passionnée par les géants, le CAPITAINE petit, impassible, maniaque de propreté, qui ne dort jamais.
// HOOK : Kaï vole entre les toits en hurlant « Rends-moi mon oreiller ! » → le géant n'a mangé personne, il a volé un oreiller → il renifle les lits
// → le capitaine : « on récupère l'oreiller, et vous nettoierez après » → les canons tirent, il bâille → Kaï s'élance… trop tard : le géant pose la tête sur le mur
// → s'endort en 1 s → le capitaine l'essaie → « J'ai bien dormi… C'était quoi, ce truc ? » → prix (le géant passe la tête par-dessus le mur pour le récupérer).
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, toon } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerMurs, HM } from '../../decors/murs';
import { creerCaserne } from '../../decors/caserne';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse } from '../../habillage/Habillage';

const XC = 300; // caserne
const GZ = -80; // le géant dehors, derrière le mur
function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; s.fog.near = 120; s.fog.far = 420;
  const V = creerMurs(s), K = creerCaserne(s), C = castingGenre(s, 'soldat');
  const NH = makeNuvely(.5); s.add(NH);
  const fil = () => { const m = new T.Mesh(new T.CylinderGeometry(.025, .025, 1, 5), new T.MeshBasicMaterial({ color: 0x2a2a2a })); s.add(m); return m; }; const fils = [fil(), fil()];
  // fumée + éclair des canons
  const fumees = Array.from({ length: 8 }, () => { const g = new T.Group(); for (let k = 0; k < 5; k++) { const m = new T.Mesh(new T.SphereGeometry(.7, 12, 9), new T.MeshToonMaterial({ color: 0xf0f0f0, transparent: true })); m.position.set(Math.cos(k * 1.3) * .6, (k % 3) * .4, Math.sin(k * 2.1) * .5); g.add(m); }
    const f = new T.Mesh(new T.SphereGeometry(.6, 12, 9), new T.MeshBasicMaterial({ color: 0xffb040, toneMapped: false, transparent: true })); g.add(f); g.userData.f = f; g.visible = false; s.add(g); return g; });
  // banc de la caserne
  const banc = new T.Group(); banc.position.set(XC + 1.5, 0, -1); s.add(banc); [[0, .45, 0, 2.2, .1, .55], [-.9, .22, 0, .12, .45, .45], [.9, .22, 0, .12, .45, .45]].forEach(([x, y, z, a, b, c]) => { const m = new T.Mesh(new T.BoxGeometry(a, b, c), toon(0x8a5a32)); m.position.set(x, y, z); m.castShadow = true; banc.add(m); });
  const cle = new T.SpotLight(0xffffff, 0, 14, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 8, 1.4); s.add(face);
  return { A, V, K, C, NH, fils, fumees, banc, cle, face };
}
const UP = new T.Vector3(0, 1, 0), VV = new T.Vector3(), HP = new T.Vector3(), BX = new T.Box3();
function tendre(m, a, b) { const A = new T.Vector3(...a), B = new T.Vector3(...b); m.visible = true; m.scale.set(1, A.distanceTo(B), 1); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, VV.copy(B).sub(A).normalize()); }
function raz(w, t, cible = [0, HM, -60]) { const C = w.C; [C.kai, C.savante, C.capitaine, C.geant, C.ines, C.albert].forEach((c) => { c.g.visible = false; c.g.rotation.order = 'XYZ'; c.g.rotation.set(0, 0, 0); c.g.scale.setScalar(c.S); c.g.position.y = 0; });
  w.NH.visible = false; w.NH.rotation.order = 'XYZ'; w.NH.rotation.set(0, 0, 0); w.NH.scale.setScalar(.5); w.fils.forEach((f) => (f.visible = false)); w.fumees.forEach((f) => (f.visible = false));
  w.cle.intensity = 0; w.cle.distance = 14; w.face.intensity = 0; w.V.horde.visible = false; w.V.animer(t); w.K.animer(t); w.K.menage.visible = true; w.A.set('jour', cible); w.A.ciel.visible = false; w.A.nuages.visible = false; }
const faceSur = (w, x, y, z, i = 6) => { w.face.position.set(x, y, z); w.face.intensity = i; };
const sur = (c, x, z, ry) => poser(c, x, z, ry, HM); // sur le chemin de ronde
// le Nuvely pincé entre deux doigts du géant
// règle Dylan : l'oreiller est à l'échelle du personnage → pour le géant (taille 13), un Nuvely géant (0,5 × 13)
const NUV = .5; const pince = (w, G, i = 0) => { G.g.updateMatrixWorld(true); G.bras[i].c.getWorldPosition(HP); w.NH.visible = true; w.NH.scale.setScalar(NUV * G.S); w.NH.position.copy(HP); w.NH.position.y -= .2 * G.S; w.NH.rotation.set(1.3, 0, .3); };
// le géant endormi : à genoux dehors, la tête couchée sur le rempart, la joue sur le Nuvely
let NX = 0, NZ = -100; const RT = 4.1; // rayon de la tête du géant (taille 13)
const couche = (w, t, ex = 'dort', u = 1) => { const G = w.C.geant; G.g.visible = true; pose(G, 'debout', 0); expr(G, ex, ex === 'dort' ? 'sourire' : 'ferme'); G.g.position.set(-8, 0, -84); G.g.rotation.set((-Math.PI / 2 + .06) * u, 0, 0);
  G.tete.quaternion.setFromEuler(new T.Euler(0, .55 * u, 0)); G.g.updateMatrixWorld(true); G.tete.getWorldPosition(HP); NX = HP.x; NZ = HP.z;
  w.NH.visible = true; w.NH.scale.setScalar(NUV * G.S); w.NH.position.set(NX, 0, NZ); w.NH.rotation.set(0, Math.PI / 2, 0); w.NH.updateMatrixWorld(true); const haut = BX.setFromObject(w.NH).max.y;
  G.g.position.y = u >= 1 ? haut - .3 + RT - HP.y : 0; return G; };

export const Ep11: React.FC = () => <Episode id="ep11" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Ce géant a franchi le mur…', '… pour voler ÇA'];
  // le géant qui marche dans la grand-rue en tenant l'oreiller en l'air
  const geantRue = (w, t, z, ry = Math.PI, ex = 'joie') => { const G = w.C.geant; poser(G, 0, z, ry); pose(G, 'marche', t * .6); expr(G, ex); cligne(G, t, 3); G.bras[0].e.quaternion.setFromEuler(new T.Euler(-2.6, 0, .25)); pince(w, G, 0); return G; };

  // 0. HOOK — Kaï vole au-dessus des toits, câbles tendus, et poursuit le géant qui s'enfuit avec l'oreiller
  plan(0, deb('r1') - .05, 'hook', (w, lt, t, cam, d) => { raz(w, t); const G = geantRue(w, t, -40 - lt * 2); const k = w.C.kai, e = eo(p(lt, 0, d)); poser(k, 2 - e * 1, -14 - e * 5, Math.PI + .1, 13 + Math.sin(lt * 4) * .4); pose(k, 'saut', t); parle(k, 'kai', t, 'colere'); k.g.rotation.x = -.35;
    const kp = k.g.position; tendre(w.fils[0], [kp.x - .3, kp.y + 1, kp.z], [-6, 20, -30]); tendre(w.fils[1], [kp.x + .3, kp.y + 1, kp.z], [7, 19, -32]);
    faceSur(w, kp.x, kp.y + 2, kp.z - 3, 8); camSet(cam, kp.x + 1.6, kp.y + 1.4, kp.z - 3.4, kp.x - .2, kp.y + 1.6, kp.z + 4, 54); w.face.position.set(kp.x + 1, kp.y + 2, kp.z - 2.5); cam.lookAt(kp.x, kp.y + 1.3, kp.z); },
    (lt) => <><Hook lignes={HOOK} k={1} /><Vitesse k={.6} cy={900} /><Ono txt="SHHHK !" x={300} y={640} k={lt / .9} taille={130} /></>);
  // 1a. « Ce matin, un géant a passé le mur. » — vue aérienne : la ville, le rempart, le géant dans la grand-rue
  const r1b = mot('r1', 8);
  plan(deb('r1') - .05, r1b, 'ville', (w, lt, t, cam, d) => { raz(w, t); geantRue(w, t, -42, Math.PI, 'joie'); const e = eio(p(lt, 0, d)); camSet(cam, 30 - e * 12, 60 - e * 22, 20 - e * 8, 0, 10, -45, 46); },
    (lt) => <Puce txt="Il a passé le mur" y={1300} k={1} />);
  // 1b. « Il n'a mangé personne. Il a volé un oreiller. » — le géant, ravi, l'oreiller pincé entre deux doigts
  plan(r1b, deb('r2') - .1, 'vole', (w, lt, t, cam) => { raz(w, t); const G = geantRue(w, t, -46, .25, 'joie'); G.tete.quaternion.setFromEuler(new T.Euler(.15, 0, .12));
    faceSur(w, 2, 20, -30, 40); camSet(cam, 9, 12, -22 - lt * .5, 0, 17, -46, 50); }, (lt) => <Ono txt="?!" x={760} y={560} k={(lt - .8) / 1.2} taille={180} />);
  // 2a. « Fascinant ! Il ne mange pas les gens… » — la scientifique survoltée sur le rempart intérieur, carnet en main
  const r2b = mot('r2', 8);
  plan(deb('r2') - .1, r2b, 'savante', (w, lt, t, cam) => { raz(w, t); geantRue(w, t, -46, .25, 'joie'); const sa = w.C.savante; sur(sa, 1, -67.6, .5); pose(sa, 'brandit', t); parle(sa, 'savante', t, 'joie');
    faceSur(w, 2.4, HM + 2.4, -65, 8); camSet(cam, 3.4, HM + 1.6, -64.6, .6, HM + 1.6, -68, 44); }, (lt) => <Ono txt="!!" x={760} y={560} k={lt / 1.2} taille={170} />);
  // 2b. « … il renifle leurs lits ! » — le géant à genoux, le nez collé à la fenêtre d'une chambre
  plan(r2b, deb('r3') - .1, 'renifle', (w, lt, t, cam) => { raz(w, t); const G = w.C.geant; poser(G, 0, -46, 0); pose(G, 'debout', t); expr(G, 'malin', Math.sin(t * 12) > 0 ? 'petit' : 'ferme'); G.tete.quaternion.setFromEuler(new T.Euler(.45, Math.sin(t * 3) * .15, 0)); pince(w, G, 1);
    faceSur(w, 1, 22, -36, 40); camSet(cam, 3, 11, -31, 0, 18.5, -45, 50); }, (lt) => <Ono txt="SNIF SNIF" x={600} y={560} k={lt / 1.1} taille={130} />);
  // 3. « Soldats. On récupère l'oreiller. Et vous nettoierez après. » — la caserne : le capitaine impassible, seau et balai à ses pieds
  plan(deb('r3') - .1, deb('r4') - .1, 'capitaine', (w, lt, t, cam, d) => { raz(w, t, [XC, 0, 0]); const ca = w.C.capitaine; poser(ca, XC + 1.2, 1.4, Math.PI - .3); pose(ca, 'hanches', t); parle(ca, 'capitaine', t, 'neutre');
    const k = w.C.kai, sa = w.C.savante; poser(k, XC - 1.4, 3.0, 2.2); pose(k, 'debout', t); expr(k, 'determine'); cligne(k, t, 1); poser(sa, XC + 3.4, 2.8, -2.0); pose(sa, 'salut', t); expr(sa, 'joie'); cligne(sa, t, 2);
    faceSur(w, XC + .8, 2.2, 4, 6); const e = eio(p(lt, 0, d)); camSet(cam, XC + .8, 1.4, 6.0 - e * .7, XC + 1.1, 1.15, 1.4, 46); }, (lt) => <Puce txt="Le capitaine" y={1300} k={1} />);
  // 4a. « Les canons tirent. » — sur le rempart, les canons font feu sur le géant
  const r4b = mot('r4', 3) - .05;
  plan(deb('r4') - .1, r4b, 'canons', (w, lt, t, cam) => { raz(w, t); const G = w.C.geant; poser(G, 0, GZ - 4, 0); pose(G, 'debout', t); expr(G, 'neutre'); G.g.position.y = 1;
    w.V.canons.slice(8, 16).forEach((c, i) => { const f = w.fumees[i], u = p(lt, i * .08, i * .08 + 1.1); if (u <= 0 || u >= 1) return; f.visible = true; const o = c.position.clone(); o.y += .6; o.z -= 2.2; f.position.copy(o); f.scale.setScalar(.6 + u * 2.4); f.children.forEach((m) => (m.material.opacity = 1 - u)); f.userData.f.material.opacity = u < .2 ? 1 : 0; });
    faceSur(w, 3, HM + 3, -64, 6); camSet(cam, 6 + sh(t * 5, .1), HM + 2.6, -61.5, -1, HM + 3, -76, 46); }, (lt) => <Ono txt="BOUM !" x={540} y={560} k={lt / .9} taille={220} />);
  // 4b. « Il bâille. » — le géant, au-dessus du mur, bâille à s'en décrocher la mâchoire
  plan(r4b, deb('r5') - .1, 'baille', (w, lt, t, cam) => { raz(w, t); const G = w.C.geant; poser(G, 0, GZ - 4, 0); pose(G, 'debout', t); G.g.position.y = 1; expr(G, 'baille', 'grand'); G.tete.quaternion.setFromEuler(new T.Euler(-.2, 0, .05));
    faceSur(w, 0, HM + 8, -66, 40); camSet(cam, 3, HM + 2.4, -62, 0, HM + 2, -84, 44); }, (lt) => <Ono txt="AAAAAH…" x={540} y={1000} k={lt / 1.1} taille={140} />);
  // 5. « Je vais le chercher moi-même ! » — Kaï s'élance du rempart, câbles tendus
  plan(deb('r5') - .1, deb('r6') - .1, 'elan', (w, lt, t, cam, d) => { raz(w, t); const G = w.C.geant; poser(G, 0, GZ - 4, 0); pose(G, 'debout', t); G.g.position.y = 1; expr(G, 'fatigue'); const k = w.C.kai, e = eo(p(lt, 0, d));
    poser(k, 2 - e * 1.5, -66 - e * 3, Math.PI + .2, HM + 1 + Math.sin(e * Math.PI) * 2.5); pose(k, 'saut', t); parle(k, 'kai', t, 'colere'); const kp = k.g.position; tendre(w.fils[0], [kp.x - .3, kp.y + .95, kp.z], [-5, HM + 6, GZ + 1]); tendre(w.fils[1], [kp.x + .3, kp.y + .95, kp.z], [5.5, HM + 6, GZ + 1]);
    faceSur(w, kp.x + 1, kp.y + 2, kp.z + 2.5, 8); camSet(cam, kp.x + 1.6, kp.y + 1.5, kp.z + 3.8, kp.x, kp.y + 1.3, kp.z, 46); }, (lt) => <><Vitesse k={.6} cy={900} /><Ono txt="SHHHK !" x={300} y={600} k={lt / .8} taille={130} /></>);
  // 6. « Trop tard. Le géant pose sa tête sur le mur… » — il se penche et couche sa joue sur l'oreiller — BOING
  plan(deb('r6') - .1, deb('r7') - .1, 'couche', (w, lt, t, cam, d) => { raz(w, t); const u = eio(p(lt, .1, 1.3)); couche(w, t, lt > 1.4 ? 'dort' : 'fatigue', u);
    const k = w.C.kai; sur(k, 3, -68.4, Math.PI + .3); pose(k, 'choc', t); expr(k, 'choc'); camSet(cam, 22, 26, -84, -6, 4, -96, 50); }, (lt) => <Ono txt="BOING !" x={560} y={620} k={(lt - 1.3) / .8} taille={190} />);
  // 7. produit (1 à 2 s par plan) — l'oreiller sous la joue du géant endormi
  const pr = [deb('r7') - .1, mot('r7', 2), mot('r7', 4), deb('r8') - .1];
  const prod = (w, t) => { raz(w, t); couche(w, t); w.cle.position.set(NX + 14, 14, NZ + 6); w.cle.target.position.set(NX, 2, NZ); w.cle.distance = 60; w.cle.intensity = 10; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); camSet(cam, NX + 20, 7 - lt * .3, NZ + 3, NX, 3, NZ, 44); }, (lt) => <Puce txt="Forme papillon" y={1300} k={1} />);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); camSet(cam, NX + 7 - lt * .5, 4.5, NZ - 13, NX, 2.0, NZ, 42); }, (lt) => <Puce txt="Dessus matelassé" y={1300} k={1} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); camSet(cam, NX - 9, 1.6, NZ - 9 + lt * .4, NX, 1.4, NZ, 42); }, (lt) => <Puce txt="Côtés en maille" y={1300} k={1} />);
  // 8a. « Il s'endort en une seconde. » — le géant ronfle, Kaï et la scientifique sur le rempart, bouche bée
  const r8b = mot('r8', 5) - .05;
  plan(deb('r8') - .1, r8b, 'dort', (w, lt, t, cam, d) => { raz(w, t); couche(w, t); const k = w.C.kai, sa = w.C.savante; sur(k, 2.5, -68.4, Math.PI - .4); pose(k, 'hanches', t); expr(k, 'choc'); cligne(k, t); sur(sa, 4.2, -68.2, Math.PI - .2); pose(sa, 'brandit', t); expr(sa, 'joie'); cligne(sa, t, 2);
    const e = eio(p(lt, 0, d)); camSet(cam, 7 - e * 2, HM + 4.5, -62 + e, -4, 4, -96, 50); }, (lt) => <><Ono txt="Zzz…" x={380} y={600} k={p(lt, .1, 1.5)} taille={170} /><Puce txt="Endormi en 1 seconde" y={1300} k={1} /></>);
  // 8b. « Le capitaine, qui ne dort jamais, l'essaie aussi. » — sur le banc de la caserne, la tête sur le Nuvely… endormi net
  const banc = (w, t, ex) => { const ca = w.C.capitaine; ca.g.visible = true; pose(ca, 'debout', 0); expr(ca, ex); ca.g.rotation.order = 'YXZ'; ca.g.rotation.set(-Math.PI / 2 + .06, Math.PI / 2, 0); ca.g.position.set(XC + 1.5 + .8, .62, -1);
    w.NH.visible = true; w.NH.scale.setScalar(.42); w.NH.position.set(XC + 1.5 - .62, .58, -1); w.NH.rotation.set(0, Math.PI / 2, 0); return ca; };
  plan(r8b, deb('r9') - .15, 'banc', (w, lt, t, cam, d) => { raz(w, t, [XC, 0, 0]); banc(w, t, lt > 1.2 ? 'dort' : 'neutre'); w.K.menage.visible = false; const k = w.C.kai; poser(k, XC - .6, .4, 1.3); pose(k, 'debout', t); expr(k, lt > 1.4 ? 'choc' : 'neutre'); cligne(k, t);
    faceSur(w, XC + 1.2, 2.4, 1.2, 6); camSet(cam, XC + 1.6, 2.7, 2.4, XC + 1.5, .55, -1, 46); }, (lt) => <><Ono txt="Zzz…" x={420} y={620} k={(lt - 1.2) / 1.6} taille={150} /><Puce txt="Le capitaine… endormi !" y={1300} k={1} /></>);
  // 9. « J'ai bien dormi… C'était quoi, ce truc ? » — le capitaine assis, le Nuvely dans les bras, (presque) un sourire
  plan(deb('r9') - .15, deb('r10') - .1, 'reveil', (w, lt, t, cam) => { raz(w, t, [XC, 0, 0]); w.K.menage.visible = false; const ca = w.C.capitaine; poser(ca, XC + 1.5, -1.05, 0, .02); pose(ca, 'assis', t); parle(ca, 'capitaine', t, 'joie');
    w.NH.visible = true; w.NH.scale.setScalar(.3); w.NH.position.set(XC + 1.5, .74, -.6); w.NH.rotation.set(1.35, 0, 0);
    const k = w.C.kai, sa = w.C.savante; poser(k, XC + .2, .6, .5); pose(k, 'choc', t); expr(k, 'choc'); poser(sa, XC + 2.9, .5, -.6); pose(sa, 'choc', t); expr(sa, 'choc');
    faceSur(w, XC + 1.5, 1.8, 1.5, 7); camSet(cam, XC + 1.5, 1.55, 2.6, XC + 1.5, 1.15, -1, 44); }, (lt) => <Ono txt="?!" x={780} y={560} k={(lt - .9) / .9} taille={180} />);
  // 10. prix — la cour de la caserne : Kaï pouce levé, le capitaine, la scientifique, le Nuvely qui flotte… et le géant qui passe la tête par-dessus le mur pour le récupérer
  plan(deb('r10') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t, [XC, 0, 0]); const k = w.C.kai; poser(k, XC, 1.5, 0); pose(k, 'pouce', t); parle(k, 'kai', t, 'joie');
    const ca = w.C.capitaine, sa = w.C.savante; poser(ca, XC - 1.3, 1.0, .3); pose(ca, 'hanches', t); expr(ca, 'neutre'); cligne(ca, t, 1); poser(sa, XC + 1.3, 1.0, -.3); pose(sa, 'salut', t); expr(sa, 'joie'); cligne(sa, t, 2);
        w.NH.visible = true; w.NH.scale.setScalar(.34); w.NH.position.set(XC, 2.75 + Math.sin(t * 2.5) * .05, 1.8); w.NH.rotation.set(1.15, Math.sin(lt) * .25, 0); w.cle.position.set(XC + 1.5, 4, 5); w.cle.target.position.set(XC, 2.7, 1.8); w.cle.intensity = 6;
    faceSur(w, XC + .3, 2.4, 4.2, 6); camSet(cam, XC + .1, 1.9, 7.0 - eo(p(lt, 0, 1.2)) * .4, XC, 1.05, 0, 46); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={1} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={900} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

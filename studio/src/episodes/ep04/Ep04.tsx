// @ts-nocheck
// PUB « Le chasseur qui cherchait son père » — style ANIME (cel-shading, contours, yeux peints), aventure de chasseur ORIGINALE.
// Falaise de l'île → souvenir du père → « je vais devenir chasseur » → forêt des géants + monstre → 3 jours sans dormir → camp d'Inès
// → sommet, cabane vide → lettre du père + Nuvely → produit → Kaï dort, se réveille en pleine forme → part au lever du soleil → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, rnd, cl } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerAventure } from '../../decors/aventure';
import { castingAnime } from '../../personnages/casting3d';
import { sanglier } from '../../personnages/monstres';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash } from '../../habillage/Habillage';

const FX = 300, SX = 600, IX = 900; // origines des zones forêt, sommet, intérieur
function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; const V = creerAventure(s), C = castingAnime(s), B = sanglier(s);
  const NH = makeNuvely(.5); s.add(NH);
  // ce qu'on voit par la porte / le mur ouvert de la cabane (nuit bleue ou lever de soleil)
  const dehors = new T.Mesh(new T.PlaneGeometry(30, 14), new T.MeshBasicMaterial({ color: 0x1b2456 })); dehors.position.set(IX, 3, 5.5); dehors.rotation.y = Math.PI; s.add(dehors);
  const cle = new T.SpotLight(0xffffff, 0, 10, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 6, 1.4); s.add(face);
  return { A, V, C, B, NH, cle, face, dehors };
}
const TOUS = (C) => [C.kai, C.pere, C.ines, C.albert];
function raz(w, t) { TOUS(w.C).forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); }); w.B.g.visible = false; w.NH.visible = false; w.NH.rotation.set(0, 0, 0); w.NH.scale.setScalar(.5); w.cle.intensity = 0; w.face.intensity = 0;
  const V = w.V; [V.ile, V.foret, V.sommet, V.cabane].forEach((z) => (z.g.visible = false)); V.animer(t); V.cabane.couette.position.y = .78; w.dehors.visible = false; }
const zone = (w, k, amb, cible) => { w.V[k].g.visible = true; w.A.set(amb, cible); w.A.ciel.visible = false; w.A.nuages.visible = false; };
const faceSur = (w, x, y, z, i = 6) => { w.face.position.set(x, y, z); w.face.intensity = i; };
const Souvenir = () => <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(255,190,110,.18) 45%, rgba(90,40,10,.55) 100%)' }} />;

export const Ep04: React.FC = () => <Episode id="ep04" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Il cherche son père…', '… et il trouve ÇA'];

  // 0. HOOK — Kaï au bord de la falaise, face à la mer et à l'île ; la caméra remonte depuis la mer
  plan(0, deb('r1') - .05, 'falaise', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'ile', 'jour', [0, 0, -4]); const k = w.C.kai; poser(k, 1.5, -4.6, Math.PI - .25); pose(k, 'brandit', t); parle(k, 'kai', t, 'colere');
    faceSur(w, 1.2, 2.3, -6.6, 6); const e = eo(p(lt, .2, d)); camSet(cam, 1.0 + e * 2.5 + sh(t * 3, .04), 1.9 + e * 1.6, -7.4 - e * 4.5, 1.5, 1.7 - e * .2, -4.6, 40); },
    (lt) => <><Hook lignes={HOOK} k={p(lt, .02, .25)} /><Flash k={.7 - lt * 4} /><Vitesse k={lt < .9 ? .4 : 0} cy={700} /></>);
  // 1. souvenir : le père s'éloigne sur la falaise, sac au dos (teinte souvenir)
  const i1 = mot('r1', 10);
  plan(deb('r1') - .05, i1, 'pere', (w, lt, t, cam) => { raz(w, t); zone(w, 'ile', 'golden', [0, 0, 0]); const c = w.C.pere; poser(c, -1 + lt * .6, 2.5 - lt * 2.2, Math.PI - .2); pose(c, 'marche', t);
    const k = w.C.kai; poser(k, .8, 6.2, Math.PI - .2); k.g.scale.setScalar(.7); pose(k, 'pointe', t); expr(k, 'choc'); camSet(cam, 3.2, 1.2, 9.5, -.2, 1.6, 1.5, 40); }, () => <Souvenir />);
  // 2. « Alors moi aussi… je vais devenir chasseur ! »
  plan(i1, deb('r3') - .2, 'decide', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'ile', 'jour', [0, 0, -4]); const k = w.C.kai; k.g.scale.setScalar(1); poser(k, 1.5, -4.6, -.4); pose(k, lt > d - 1.1 ? 'brandit' : 'hanches', t); parle(k, 'kai', t, lt > d - 1.1 ? 'determine' : 'malin');
    faceSur(w, 2.6, 2.4, -2.6); camSet(cam, 2.8 + sh(t, .03), 1.95, -2.2 + lt * .25, 1.4, 1.75, -4.6, 34); },
    (lt, t, d) => <><Puce txt="1 seul indice : une carte" y={1480} k={p(lt, .05, .3)} /><Vitesse k={lt > d - 1.1 ? .45 : 0} cy={760} /><Flash k={lt > d - 1.1 ? .8 - (lt - (d - 1.1)) * 4 : 0} /></>);
  // 3. forêt des géants : plan d'ensemble → le monstre charge, Kaï bondit → trois jours sans dormir
  const m3 = deb('r4') - .25, m6 = deb('r5') - .05;
  plan(deb('r3') - .2, m3, 'foret', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'foret', 'jour', [FX, 0, -10]); const k = w.C.kai; poser(k, FX, -4 - lt * 3, Math.PI); pose(k, 'court', t); expr(k, 'determine');
    const e = eio(p(lt, 0, d)); camSet(cam, FX + 3 - e * 2, .8 + e * 6, 6 - e * 2, FX, 6 + e * 2, -14, 52); });
  plan(m3, m6, 'monstre', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'foret', 'jour', [FX, 0, -20]); const B = w.B; B.g.visible = true; B.g.position.set(FX + 9 - lt * 10, 0, -20); B.g.rotation.y = -Math.PI / 2; B.anim(t, 'court');
    const k = w.C.kai, j = p(lt, .35, .9); poser(k, FX, -20, Math.PI / 2 + .3, Math.sin(j * Math.PI) * 3.2); pose(k, j > 0 && j < 1 ? 'saut' : 'garde', t); expr(k, 'determine'); camSet(cam, FX + 1.5 + sh(t, .05), 2.2, -9.5, FX + 1, 2.4, -20, 44); },
    (lt) => <><Ono txt="AAAAH !" x={380} y={560} k={p(lt, .05, .6)} taille={150} /><Vitesse k={.5} cy={900} /><Flash k={.6 - lt * 4} /></>);
  plan(m6, deb('r6') - .05, 'epuise', (w, lt, t, cam) => { raz(w, t); zone(w, 'foret', 'soir', [FX, 0, -30]); const k = w.C.kai; poser(k, FX - .3, -25.5 + lt * .8, .2); pose(k, 'zombie', t); expr(k, 'zombie'); cligne(k, t);
    faceSur(w, FX + .4, 2.2, -22.5, 5); camSet(cam, FX + .9, 1.25, -20.8 - lt * .3, FX - .3, 1.55, -25.0 + lt * .8, 40); }, (lt) => <Ono txt="Zzz…" x={760} y={620} k={p(lt, .3, 1.5)} taille={130} />);
  // 4. Inès à son étal : « Ton père ? Il est passé par ici. Il avait l'air épuisé. »   5. Kaï, choqué
  const camp = (w, t) => { raz(w, t); zone(w, 'foret', 'soir', [FX - 6, 0, 8]); const i = w.C.ines; poser(i, FX - 7, 11.0, .35); const k = w.C.kai; poser(k, FX - 4.7, 13.2, -2.4); return { i, k }; };
  plan(deb('r6') - .05, deb('r7') - .05, 'ines', (w, lt, t, cam) => { const { i, k } = camp(w, t); pose(i, lt < 1.2 ? 'pointe' : 'hanches', t); parle(i, 'ines', t, 'neutre'); pose(k, 'debout', t); expr(k, 'neutre'); cligne(k, t, 2);
    faceSur(w, FX - 6.3, 2.3, 12.6, 5); camSet(cam, FX - 4.8 + sh(t, .02), 1.95, 15.6, FX - 6.6, 1.7, 11.2, 38); });
  plan(deb('r7') - .05, deb('r8') - .1, 'kai_choc', (w, lt, t, cam) => { const { i, k } = camp(w, t); pose(i, 'hanches', t); expr(i, 'neutre'); poser(k, FX - 4.7, 13.2, 1.21); pose(k, 'choc', t); parle(k, 'kai', t, 'choc');
    faceSur(w, FX - 3.2, 2.3, 13.8, 6); camSet(cam, FX - 2.2, 1.85, 14.2, FX - 5.3, 1.5, 12.6, 40); }, (lt) => <><Ono txt="?!" x={800} y={560} k={p(lt, .05, .5)} taille={200} /><Flash k={.5 - lt * 4} /></>);
  // 6. « Au sommet de la montagne… sa cabane. » — nuit étoilée, fenêtre allumée, Kaï arrive
  plan(deb('r8') - .1, deb('r9') - .2, 'sommet', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'sommet', 'nuit', [SX, 0, 0]); w.V.sommet.matin(false); const k = w.C.kai; poser(k, SX - 1.0 + lt * .3, 7.5 - lt * 1.6, Math.PI - .15); pose(k, 'marche', t); expr(k, 'fatigue');
    const e = eio(p(lt, 0, d)); camSet(cam, SX + 7 - e * 3, 1.5 + e * 3.5, 15 - e * 4, SX, 2.2, -1, 42); });
  // 7. « Papa ?! » — Kaï entre dans la cabane… vide
  const cab = (w, t) => { raz(w, t); zone(w, 'cabane', 'nuit', [IX, 0, 0]); w.dehors.visible = true; w.dehors.material.color.set(0x1b2456); w.A.sun.intensity = .4; w.A.hemi.intensity = 1.0; };
  plan(deb('r9') - .2, deb('r10') - .05, 'papa', (w, lt, t, cam, d) => { cab(w, t); const k = w.C.kai; poser(k, IX + 1.2, 2.3, Math.PI + .3); pose(k, lt < .9 ? 'choc' : 'debout', t); parle(k, 'kai', t, lt < .9 ? 'choc' : 'triste');
    faceSur(w, IX + .6, 2.2, .8, 6); camSet(cam, IX - .6, 1.9, -1.4, IX + 1.2, 1.75, 2.3, 40); }, (lt) => <Ono txt="…" x={760} y={600} k={p(lt, 1.0, 1.4)} taille={160} />);
  // 8. « Personne. Juste une lettre… et un oreiller. »
  const l8 = mot('r10', 1);
  plan(deb('r10') - .05, l8, 'vide', (w, lt, t, cam) => { cab(w, t); w.NH.visible = true; w.NH.position.set(IX - 1.6, .82, -2.55); camSet(cam, IX + 2.6, 2.6, 2.4, IX - .6, 1.0, -1.4, 44); });
  plan(l8, deb('r11') - .1, 'lettre', (w, lt, t, cam) => { cab(w, t); w.NH.visible = true; w.NH.position.set(IX - 1.6, .82, -2.55); w.cle.position.set(IX - .6, 2.6, -.2); w.cle.target.position.set(IX - 1.4, .8, -1.8); w.cle.intensity = 18;
    camSet(cam, IX - .5 - lt * .1, 1.75, -.3, IX - 1.4, .8, -1.9, 36); }, (lt) => <Puce txt="Une lettre…" y={1480} k={p(lt, .2, .5)} />);
  // 9–10. la lettre du père (voix) : Kaï assis sur le lit, la lettre à la main ; souvenir du père en surimpression
  const lit = (w, t) => { cab(w, t); w.NH.visible = true; w.NH.position.set(IX - 1.6, .82, -2.55); const k = w.C.kai; k.g.visible = true; k.g.position.set(IX - 1.6, .2, -.55); k.g.rotation.set(0, .15, 0); pose(k, 'assis', t); k.torse.quaternion.setFromEuler(new T.Euler(.12, 0, 0)); k.tete.quaternion.setFromEuler(new T.Euler(.35, 0, 0));
    k.bras.forEach((b) => { b.e.quaternion.setFromEuler(new T.Euler(-1.0, 0, 0)); b.c.quaternion.setFromEuler(new T.Euler(-.9, 0, 0)); }); w.V.cabane.lettre.position.set(-1.45, 1.05, .05); w.V.cabane.lettre.rotation.set(-1.1, .15, 0); return k; };
  const s7 = mot('r11', 7);
  plan(deb('r11') - .1, s7, 'lit_lettre', (w, lt, t, cam) => { const k = lit(w, t); expr(k, 'neutre'); cligne(k, t); faceSur(w, IX - .8, 2.2, .9, 7); camSet(cam, IX + .5, 1.85, 2.6, IX - 1.5, 1.25, -.6, 40); }, () => <Souvenir />);
  plan(s7, deb('r12') - .05, 'dors', (w, lt, t, cam, d) => { const k = lit(w, t); expr(k, lt > d - 1.2 ? 'joie' : 'triste'); cligne(k, t);
    if (lt > d - 1.2) k.tete.quaternion.setFromEuler(new T.Euler(.1, .9, 0)); faceSur(w, IX - .8, 2.2, .9, 7); camSet(cam, IX + .1, 1.75, 2.1, IX - 1.5, 1.3, -.6, 38); }, () => <Souvenir />);
  // 11. produit (1 à 2 s par plan)
  const pr = [deb('r12') - .05, mot('r12', 2), mot('r12', 4), fin('r12') + .1];
  const prod = (w, t) => { cab(w, t); w.NH.visible = true; w.NH.position.set(IX - .4, 1.55 + Math.sin(t * 3) * .03, -.6); w.cle.position.set(IX + .6, 3.2, 1.2); w.cle.target.position.set(IX - .4, 1.55, -.6); w.cle.intensity = 12; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 + .15 + lt * .2; camSet(cam, IX - .38, 3.3 - lt * .15, -.3, IX - .4, 1.55, -.6, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} /></>);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = .35; camSet(cam, IX + .5 - lt * .15, 2.15, .9, IX - .4, 1.6, -.6, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = -.15 + lt * .2; camSet(cam, IX + 1.0, 1.6, .3 - lt * .15, IX - .4, 1.55, -.6, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // dodo sur le Nuvely, puis réveil en pleine forme
  const dz = deb('r13') - .1, r14 = deb('r14') - .1;
  plan(pr[3], dz, 'dodo', (w, lt, t, cam) => { cab(w, t); const k = w.C.kai; k.g.visible = true; pose(k, 'debout', 0); expr(k, 'dort', 'sourire'); k.g.position.set(IX - 1.6, .82, -.55); k.g.rotation.set(-Math.PI / 2 + .1, 0, 0); w.V.cabane.couette.position.y = 1.0;
    w.NH.visible = true; w.NH.position.set(IX - 1.6, .82, -2.55); camSet(cam, IX - .4, 2.3, .3, IX - 1.6, .9, -1.9, 38); }, (lt) => <Ono txt="Zzz" x={700} y={620} k={p(lt, .05, .5)} taille={150} />);
  plan(dz, r14, 'reveil', (w, lt, t, cam) => { cab(w, t); w.V.cabane.lumi.intensity = 4; w.A.set('matin', [IX, 0, 0]); w.A.ciel.visible = false; w.A.nuages.visible = false; const k = w.C.kai; k.g.visible = true; k.g.position.set(IX - 1.6, .2, -.55); pose(k, 'brandit', t); parle(k, 'kai', t, 'joie'); w.NH.visible = true; w.NH.position.set(IX - 1.6, .82, -2.55);
    faceSur(w, IX - .6, 2.4, 1.2, 8); camSet(cam, IX - .4, 1.9, 1.9, IX - 1.6, 1.7, -.6, 38); }, (lt) => <><Flash k={1 - lt * 5} /><Ono txt="WAOUH !" x={540} y={560} k={p(lt, .05, .5)} taille={150} /></>);
  // 14. REBONDISSEMENT : le père surgit à la porte au lever du soleil — « Hé ! C'est MON oreiller ! »
  plan(r14, deb('r15') - .1, 'retour', (w, lt, t, cam) => { cab(w, t); w.A.set('matin', [IX, 0, 0]); w.A.nuages.visible = false; w.V.cabane.lumi.intensity = 4; const c = w.C.pere; poser(c, IX + 1.2, 2.5, Math.PI + .3); pose(c, lt < .5 ? 'choc' : 'hanches', t); parle(c, 'pere', t, 'colere');
    faceSur(w, IX + .4, 2.5, .9, 6); w.dehors.material.color.set(0xffa860); const e = eo(p(lt, 0, .35)); camSet(cam, IX - .6 + sh(t * 3, .05 * (1 - e)), 2.0, -1.4 + e * .4, IX + 1.2, 1.95, 2.5, 40); },
    (lt) => <><Flash k={.9 - lt * 4} /><Ono txt="?!" x={780} y={520} k={p(lt, .05, .4)} taille={200} /><Vitesse k={lt < .8 ? .5 : 0} cy={700} /></>);
  // 13. Kaï dit le prix, au lever du soleil, le Nuvely flotte à côté
  plan(deb('r15') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t); zone(w, 'sommet', 'golden', [SX, 0, 0]); w.V.sommet.matin(true); const k = w.C.kai; poser(k, SX + 1.2, 5.0, .25); pose(k, 'pouce', t); parle(k, 'kai', t, 'malin');
    const c = w.C.pere; poser(c, SX + .15, 4.3, .45); pose(c, 'hanches', t); expr(c, lt < 1.6 ? 'colere' : 'joie'); cligne(c, t, 1);
    w.NH.visible = true; w.NH.scale.setScalar(.3); w.NH.position.set(SX + .7, 3.05 + Math.sin(t * 2.5) * .05, 5.4); w.NH.rotation.set(.9, Math.sin(lt) * .25, 0); w.cle.position.set(SX + 3, 4, 8); w.cle.target.position.set(SX + .7, 3.05, 5.4); w.cle.intensity = 10;
    faceSur(w, SX + 1.8, 2.5, 7.2, 7); camSet(cam, SX + 1.0, 3.3, 9.6 - eo(p(lt, 0, 1.2)) * .4, SX + .85, 1.8, 4.8, 44); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

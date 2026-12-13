// @ts-nocheck
// PUB « Le trésor des pirates » — style ANIME, univers pirate ORIGINAL (chapeau de paille, navire, tempête, île au trésor).
// HOOK crié sur la proue → 100 ans de légende → tempête → « on fonce ! » → 3 nuits sans dormir → « Terre ! » → le coffre… un OREILLER ?!
// → produit → Kaï dort, se réveille : « meilleur trésor du monde » → REBONDISSEMENT : un pirate rival veut le voler → Kaï l'envoie voler → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerPirates, navire } from '../../decors/pirate';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash } from '../../habillage/Habillage';

const IX = 300; // origine de l'île au trésor
function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; const V = creerPirates(s), C = castingGenre(s, 'pirate');
  const RV = navire(V.ile.g, { coque: 0x2a2228, bande: 0xb8282a, voile: 0x2a2a30, drapeau: false }); RV.g.position.set(4, -.2, 34); RV.g.rotation.y = 2.3; RV.g.visible = false; // navire rival au large de l'île
  const NH = makeNuvely(.5); s.add(NH);
  const cle = new T.SpotLight(0xffffff, 0, 12, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 6, 1.4); s.add(face);
  return { A, V, C, RV, NH, cle, face };
}
const TOUS = (C) => [C.kai, C.ines, C.albert, C.rival];
function raz(w, t) { TOUS(w.C).forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); c.g.scale.setScalar(c.S); }); w.NH.visible = false; w.NH.rotation.set(0, 0, 0); w.NH.scale.setScalar(.5); w.cle.intensity = 0; w.face.intensity = 0;
  const V = w.V; V.ocean.g.visible = false; V.ile.g.visible = false; V.ocean.orage(false); w.RV.g.visible = false; V.ile.couvercle.rotation.x = 0; V.ile.lueur.visible = false; V.animer(t); }
const zone = (w, k, amb, cible) => { w.V[k].g.visible = true; w.A.set(amb, cible); w.A.ciel.visible = false; w.A.nuages.visible = false; };
const faceSur = (w, x, y, z, i = 6) => { w.face.position.set(x, y, z); w.face.intensity = i; };
// un personnage sur le pont suit le roulis du navire
const pont = (w, c) => { const N = w.V.ocean.nav.g; c.g.position.y += N.position.y; c.g.rotation.z = N.rotation.z; c.g.rotation.x = N.rotation.x; };

export const Ep05: React.FC = () => <Episode id="ep05" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Le trésor que tous les pirates cherchent…', '… c\'est ÇA ?!'];

  // 0. HOOK — Kaï debout sur la proue, poing levé, il hurle ; caméra au ras de l'eau devant la figure de proue
  plan(0, deb('r1') - .05, 'proue', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'ocean', 'jour', [0, 0, -4]); const k = w.C.kai; poser(k, 0, -5.2, Math.PI); pose(k, 'brandit', t); parle(k, 'kai', t, 'colere'); pont(w, k);
    faceSur(w, .3, 2.6, -7.5, 6); const e = eo(p(lt, .3, d)); camSet(cam, .5 + e * 1.8 + sh(t * 3, .03), 2.2 + e * 1.0, -7.3 - e * 2.6, 0, 1.8 + e * .4, -5.2, 40); },
    (lt) => <><Hook lignes={HOOK} k={p(lt, .02, .25)} /><Flash k={.7 - lt * 4} /><Vitesse k={lt < 1 ? .4 : 0} cy={700} /></>);
  // 1. le navire en plein océan (vue aérienne qui tourne)
  plan(deb('r1') - .05, deb('r2') - .1, 'large', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'ocean', 'jour', [0, 0, 0]); const k = w.C.kai; poser(k, 0, -5.2, Math.PI); pose(k, 'hanches', t); expr(k, 'malin'); pont(w, k);
    const i = w.C.ines; poser(i, 1.3, 2, Math.PI); pose(i, 'debout', t); expr(i, 'neutre'); pont(w, i); const al = w.C.albert; poser(al, -1.2, 3.2, .4); pose(al, 'debout', t); expr(al, 'joie'); pont(w, al);
    const a = .9 - eio(p(lt, 0, d)) * .9; camSet(cam, Math.sin(a) * 24, 10 - lt * .8, -Math.cos(a) * 24 + 2, 0, 4, 0, 46); }, (lt) => <Puce txt="Le trésor légendaire" y={1480} k={p(lt, .1, .4)} />);
  // 2. TEMPÊTE — Inès au pied du mât crie (pluie, éclair)
  plan(deb('r2') - .1, deb('r3') - .05, 'tempete', (w, lt, t, cam) => { raz(w, t); zone(w, 'ocean', 'nuit', [0, 0, 0]); w.V.ocean.orage(true); w.V.animer(t); const i = w.C.ines; poser(i, .9, 1.2, Math.PI - .3); pose(i, 'pointe', t); parle(i, 'ines', t, 'choc'); pont(w, i);
    faceSur(w, .5, 2.4, -.8, 9); camSet(cam, 1.9 + sh(t * 4, .06), 1.95, -1.6, .9, 1.75, 1.2, 40); }, (lt) => <><Flash k={.95 - lt * 3} col="#e8f0ff" /><Ono txt="CRAAAC !" x={360} y={520} k={p(lt, .02, .5)} taille={140} /></>);
  // 3. « On fonce ! » — Kaï sur la proue face aux vagues géantes, le navire tangue fort
  plan(deb('r3') - .05, deb('r4') - .1, 'fonce', (w, lt, t, cam) => { raz(w, t); zone(w, 'ocean', 'nuit', [0, 0, -4]); w.V.ocean.orage(true); w.V.animer(t); const k = w.C.kai; poser(k, .2, -4.8, Math.PI - .2); pose(k, 'pointe', t); parle(k, 'kai', t, 'determine'); pont(w, k);
    faceSur(w, 1.0, 2.6, -6.5, 9); camSet(cam, .5 + sh(t * 4, .08), 2.3, -7.3, .1, 1.7, -4.6, 42); }, (lt) => <><Vitesse k={.55} cy={760} /><Flash k={lt > .8 && lt < 1 ? .6 : 0} col="#e8f0ff" /></>);
  // 4. trois nuits sans dormir : l'équipage épuisé sur le pont, sous la pluie
  plan(deb('r4') - .1, deb('r5') - .1, 'nuits', (w, lt, t, cam) => { raz(w, t); zone(w, 'ocean', 'nuit', [0, 0, 0]); w.V.ocean.orage(true); w.V.ocean.tempete = .35; w.V.animer(t);
    const i = w.C.ines; poser(i, 1.0, .6, Math.PI + .5); pose(i, 'affale', t); expr(i, 'zombie'); cligne(i, t, 1); pont(w, i); const al = w.C.albert; poser(al, -1.1, .2, Math.PI - .5); pose(al, 'affale', t, 1); expr(al, 'dort'); pont(w, al);
    const k = w.C.kai; poser(k, 0, -1.2, Math.PI); pose(k, 'zombie', t); expr(k, 'zombie'); cligne(k, t); pont(w, k); faceSur(w, 0, 2.4, -3.0, 7); camSet(cam, 1.4, 1.5, -4.4 + lt * .2, 0, 1.1, -.3, 44); },
    (lt) => <Ono txt="Zzz…" x={760} y={620} k={p(lt, .4, 1.2)} taille={120} />);
  // 5. « Terre ! » — au matin, Inès dans la vigie pointe l'île
  plan(deb('r5') - .1, deb('r6') - .15, 'terre', (w, lt, t, cam) => { raz(w, t); zone(w, 'ocean', 'matin', [0, 11, 0]); const i = w.C.ines; poser(i, 0, -.1, Math.PI); i.g.position.y = 11.45; pose(i, 'pointe', t); parle(i, 'ines', t, 'joie'); pont(w, i);
    faceSur(w, .6, 13.3, -1.4, 7); camSet(cam, 1.6, 12.6, -2.8, -.1, 12.9, .2, 42); }, (lt) => <><Flash k={.6 - lt * 4} /><Ono txt="!!" x={800} y={540} k={p(lt, .05, .4)} taille={170} /></>);
  // 6. sur la plage : le coffre ! (Kaï, Inès, Albert)
  const plage = (w, t) => { raz(w, t); zone(w, 'ile', 'jour', [IX, 0, -1.5]); const k = w.C.kai, i = w.C.ines, al = w.C.albert; poser(k, IX, .6, Math.PI); poser(i, IX - 1.5, .2, Math.PI - .6); poser(al, IX + 1.5, .3, Math.PI + .6); return { k, i, al }; };
  plan(deb('r6') - .15, deb('r7') - .1, 'coffre', (w, lt, t, cam) => { const { k, i, al } = plage(w, t); pose(k, 'pointe', t); parle(k, 'kai', t, 'determine'); pose(i, 'hanches', t); expr(i, 'joie'); pose(al, 'debout', t); expr(al, 'neutre');
    faceSur(w, IX + .3, 2.4, -.8, 6); camSet(cam, IX + 1.3, 2.7, -4.6, IX, 1.2, .3, 44); }, (lt) => <Vitesse k={lt < .5 ? .4 : 0} cy={900} />);
  // 7. le couvercle s'ouvre… lueur dorée… un oreiller
  plan(deb('r7') - .1, deb('r8') - .1, 'ouvert', (w, lt, t, cam, d) => { const { k, i, al } = plage(w, t); [k, i, al].forEach((c) => { pose(c, 'debout', t); expr(c, 'choc'); }); const o = eo(p(lt, 0, .7)); w.V.ile.couvercle.rotation.x = -o * 1.9; w.V.ile.lueur.visible = o > .2;
    w.NH.visible = true; w.NH.scale.setScalar(.36); w.NH.position.set(IX, .62 + o * .3, -1.5); w.NH.rotation.x = -.35; w.cle.position.set(IX, 3.2, -.2); w.cle.target.position.set(IX, .6, -1.5); w.cle.intensity = 16;
    camSet(cam, IX + .9, 2.7 - lt * .1, 1.0, IX, .7, -1.5, 36); }, (lt) => <><Flash k={lt > .5 && lt < .7 ? .5 : 0} col="#fff4c0" /><Puce txt="Pas d'or… ?" y={1480} k={p(lt, .3, .6)} /></>);
  // 8. « UN OREILLER ?! » — gros plan Kaï
  plan(deb('r8') - .1, deb('r9') - .1, 'quoi', (w, lt, t, cam) => { const { k, i, al } = plage(w, t); pose(k, 'choc', t); parle(k, 'kai', t, 'choc'); pose(i, 'debout', t); expr(i, 'choc'); pose(al, 'debout', t); expr(al, 'neutre');
    faceSur(w, IX + .3, 2.5, -.9, 8); camSet(cam, IX + .4 + sh(t * 5, .04), 1.95, -1.6, IX, 1.85, .6, 36); }, (lt) => <><Flash k={.8 - lt * 4} /><Ono txt="?!" x={800} y={520} k={p(lt, .05, .4)} taille={210} /></>);
  // 9. Albert, calme : « Essaie-le, capitaine. »
  plan(deb('r9') - .1, deb('r10') - .05, 'essaie', (w, lt, t, cam) => { const { k, i, al } = plage(w, t); poser(al, IX + .75, .55, -.7); pose(al, 'tient', t); parle(al, 'albert', t, 'malin'); poser(k, IX - .55, .8, .35); pose(k, 'debout', t); expr(k, 'fatigue'); cligne(k, t); pose(i, 'hanches', t); expr(i, 'neutre');
    w.NH.visible = true; w.NH.scale.setScalar(.36); w.NH.position.set(IX + .35, 1.3, .95); w.NH.rotation.set(.3, .8, 0); faceSur(w, IX + .4, 2.4, 2.8, 7); camSet(cam, IX + .6, 1.85, 4.4, IX + .1, 1.5, .7, 40); });
  // 10. produit (1 à 2 s par plan) — sur le coffre ouvert, lumière dorée
  const pr = [deb('r10') - .05, mot('r10', 2), mot('r10', 4), fin('r10') + .1];
  const prod = (w, t) => { raz(w, t); zone(w, 'ile', 'golden', [IX, 0, -1.5]); w.V.ile.couvercle.rotation.x = -1.9; w.NH.visible = true; w.NH.position.set(IX, 1.55 + Math.sin(t * 3) * .03, -1.5); w.cle.position.set(IX + 1, 3.6, .8); w.cle.target.position.set(IX, 1.55, -1.5); w.cle.intensity = 5; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 + .15 + lt * .2; camSet(cam, IX + .02, 3.4 - lt * .15, -1.2, IX, 1.55, -1.5, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} /></>);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = .35; camSet(cam, IX + .9 - lt * .15, 2.15, .1, IX, 1.6, -1.5, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = -.15 + lt * .2; camSet(cam, IX + 1.4, 1.65, -.9 - lt * .15, IX, 1.55, -1.5, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // dodo sous le palmier sur le Nuvely, puis réveil en pleine forme
  const dz = deb('r11') - .1;
  plan(pr[3], dz, 'dodo', (w, lt, t, cam) => { raz(w, t); zone(w, 'ile', 'golden', [IX, 0, 2]); const k = w.C.kai; k.g.visible = true; pose(k, 'debout', 0); expr(k, 'dort', 'sourire'); k.g.position.set(IX - 1.0, .15, 2.4); k.g.rotation.set(-Math.PI / 2 + .1, 0, 0);
    w.NH.visible = true; w.NH.position.set(IX - 1.0, .2, .65); w.NH.scale.setScalar(.5); camSet(cam, IX + 1.0, 1.9, 3.8, IX - 1.0, .4, 1.6, 40); }, (lt) => <Ono txt="Zzz" x={700} y={620} k={p(lt, .05, .5)} taille={150} />);
  plan(dz, deb('r12') - .1, 'reveil', (w, lt, t, cam) => { const { k, i, al } = plage(w, t); w.A.set('matin', [IX, 0, 0]); w.A.ciel.visible = false; w.A.nuages.visible = false; poser(k, IX, .6, 0); pose(k, 'brandit', t); parle(k, 'kai', t, 'joie'); pose(i, 'hanches', t); expr(i, 'joie'); pose(al, 'pouce', t); expr(al, 'joie');
    poser(i, IX - 1.5, -.4, .5); poser(al, IX + 1.5, -.3, -.5); faceSur(w, IX + .2, 2.4, 2.4, 8); camSet(cam, IX + .5, 1.8, 3.9, IX, 1.55, .3, 42); }, (lt) => <><Flash k={1 - lt * 5} /><Ono txt="WAOUH !" x={540} y={330} k={p(lt, .05, .5)} taille={150} /></>);
  // 12. REBONDISSEMENT — un pirate rival débarque (navire noir au large)
  plan(deb('r12') - .1, deb('r13') - .1, 'rival', (w, lt, t, cam) => { raz(w, t); zone(w, 'ile', 'golden', [IX, 0, 4]); w.RV.g.visible = true; w.RV.animer(t, 0); const r = w.C.rival; poser(r, IX + 3, 6.5, -2.69); pose(r, 'pointe', t); parle(r, 'rival', t, 'colere');
    faceSur(w, IX + 2.4, 2.6, 5.0, 7); const e = eo(p(lt, 0, .4)); camSet(cam, IX + 1.6 + sh(t * 4, .05 * (1 - e)), 1.7, 3.4 + e * .4, IX + 3, 2.0, 6.5, 42); },
    (lt) => <><Flash k={.85 - lt * 4} col="#ffd0d0" /><Vitesse k={lt < .8 ? .5 : 0} cy={700} col="#ffdddd" /></>);
  // 13. « Personne ne touche à mon oreiller ! » — Kaï frappe, le rival s'envole
  plan(deb('r13') - .1, deb('r14') - .1, 'bam', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'ile', 'golden', [IX, 0, 4]); w.RV.g.visible = true; w.RV.animer(t, 0); const k = w.C.kai; poser(k, IX + 1.6, 4.4, .5); pose(k, lt < d - .5 ? 'garde' : 'lance', t); parle(k, 'kai', t, 'colere');
    const r = w.C.rival, v = Math.max(0, lt - (d - .5)); poser(r, IX + 2.4 + v * 5, 5.9 + v * 9, -1.55); r.g.position.y += v * 7 - v * v * 4; r.g.rotation.set(v * 6, -1.55, v * 4); pose(r, 'choc', t); expr(r, 'choc');
    faceSur(w, IX + .4, 2.4, 4.8, 7); camSet(cam, IX - 1.6, 1.8, 6.0, IX + 2.0, 1.7, 5.2, 44); }, (lt, t, d) => <><Ono txt="BAM !" x={420} y={600} k={p(lt, d - .5, d - .2)} taille={200} /><Flash k={lt > d - .5 ? .8 - (lt - (d - .5)) * 4 : 0} /><Vitesse k={.35} cy={800} /></>);
  // 14. Kaï dit le prix sur la proue au coucher du soleil, Nuvely sous le bras, l'équipage derrière
  plan(deb('r14') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t); zone(w, 'ocean', 'golden', [0, 0, -4]); const k = w.C.kai; poser(k, 0, -4.4, Math.PI + .25); pose(k, 'pouce', t); parle(k, 'kai', t, 'malin'); pont(w, k);
    const i = w.C.ines; poser(i, -1.1, -2.9, Math.PI + .1); pose(i, 'hanches', t); expr(i, 'joie'); pont(w, i); const al = w.C.albert; poser(al, 1.2, -2.6, Math.PI - .3); pose(al, 'debout', t); expr(al, 'joie'); pont(w, al);
    w.NH.visible = true; w.NH.scale.setScalar(.3); w.NH.position.set(.75, 2.2 + Math.sin(t * 2.5) * .05 + w.V.ocean.nav.g.position.y, -5.0); w.NH.rotation.set(-.75, Math.sin(lt) * .25, 0); w.cle.position.set(.5, 5, -8); w.cle.target.position.set(.75, 2.2, -5.0); w.cle.intensity = 10;
    faceSur(w, .3, 2.6, -6.5, 7); camSet(cam, .4, 2.6, -9.0 + eo(p(lt, 0, 1.2)) * .5, 0, 1.7, -3.8, 44); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

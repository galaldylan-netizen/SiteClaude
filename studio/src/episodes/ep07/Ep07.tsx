// @ts-nocheck
// PUB « Le carnet » — style ANIME, thriller ORIGINAL (étudiant génie en costard, carnet mystérieux qui exauce ce qu'on écrit, détective).
// HOOK : Kaï écrit dans le carnet la nuit, sourire de génie → « je dors parfaitement » → minuit, 2 h, 4 h : rien → « POURQUOI ?! »
// → un détective arrive → « Il m'a trouvé… » → confrontation sur le toit sous la pluie → le détective lui donne un Nuvely → il dort
// → REBONDISSEMENT : c'était écrit dans le carnet ?! → « Évidemment. » → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerNuitVille } from '../../decors/nuitville';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { demon } from '../../personnages/demon';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash, Heure } from '../../habillage/Habillage';

const RX = 300, TX = 600; // rue, toit
function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; const V = creerNuitVille(s), C = castingGenre(s, 'genie');
  const NH = makeNuvely(.5); s.add(NH); const DM = demon(s);
  const cle = new T.SpotLight(0xffffff, 0, 10, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 6, 1.4); s.add(face);
  return { A, V, C, NH, DM, cle, face };
}
function raz(w, t) { const C = w.C; [C.kai, C.albert, C.ines].forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); }); w.NH.visible = false; w.DM.g.visible = false; w.NH.rotation.set(0, 0, 0); w.NH.scale.setScalar(.5); w.cle.intensity = 0; w.face.intensity = 0; w.face.color.set(0xfff0e0);
  const V = w.V; [V.chambre, V.rue, V.toit].forEach((z) => (z.g.visible = false)); V.animer(t); V.chambre.lampe.intensity = 6; V.chambre.ampoule.visible = true; V.chambre.plafonnier.intensity = 1.2; V.toit.cielAube.visible = false; V.toit.pluie.im.visible = true; V.chambre.oreillerPlat.visible = true; V.chambre.plafonnier.color.set(0x8aa0ff);
  const ca = V.chambre.carnet; V.chambre.bureau.add(ca); ca.position.set(.05, .795, -.55); ca.rotation.set(0, -.2, 0); }
const zone = (w, k, amb, cible) => { w.V[k].g.visible = true; w.A.set(amb, cible); w.A.ciel.visible = false; w.A.nuages.visible = false; };
// le démon du carnet : toujours derrière Kaï
const dem = (w, t, x, z, ry, mode = 'pomme', sc = .85, y = 0, regard = 0) => { const D = w.DM; D.g.visible = true; D.g.position.set(x, y, z); D.g.rotation.set(0, ry, 0); D.g.scale.setScalar(sc); D.animer(t, mode, regard); };
const faceSur = (w, x, y, z, i = 6, c = 0xfff0e0) => { w.face.position.set(x, y, z); w.face.intensity = i; w.face.color.set(c); };
// Kaï assis au bureau, face au carnet (regarde vers -x), main qui écrit
const auBureau = (w, t, ex = 'malin') => { const k = w.C.kai; poser(k, -1.72, -1.35, -Math.PI / 2, .2); pose(k, 'assis', t); k.torse.quaternion.setFromEuler(new T.Euler(.25, 0, 0)); k.tete.quaternion.setFromEuler(new T.Euler(.2, 0, 0));
  k.bras[1].e.quaternion.setFromEuler(new T.Euler(-1.1, 0, .1)); k.bras[1].c.quaternion.setFromEuler(new T.Euler(-.7 + Math.sin(t * 9) * .08, 0, 0)); k.bras[0].e.quaternion.setFromEuler(new T.Euler(-.9, 0, -.2)); k.bras[0].c.quaternion.setFromEuler(new T.Euler(-.8, 0, 0)); return k; };
const auLit = (w, t, ex = 'fatigue') => { const k = w.C.kai; k.g.visible = true; pose(k, 'debout', 0); k.g.position.set(2.4, .62, 1.65); k.g.rotation.set(-Math.PI / 2 + .12, 0, 0); w.V.chambre.couette.position.y = .72; return k; };

export const Ep07: React.FC = () => <Episode id="ep07" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Il a trouvé un carnet qui exauce TOUT…', '… et il a écrit ÇA'];

  // 0. HOOK — Kaï écrit dans le carnet la nuit, éclairé par la lampe, sourire de génie ; éclair dehors
  plan(0, deb('r1') - .05, 'hook', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); const k = auBureau(w, t); parle(k, 'kai', t, 'malin'); w.V.chambre.couette.position.y = .6; dem(w, t + 1.4, .3, -.84, -2.11, 'pomme', 1.05, 0, .25);
    faceSur(w, -2.3, 1.2, -1.1, 4, 0xffc890); const e = eio(p(lt, 0, d)); camSet(cam, -3.3 + e * .15, 1.6, -3.0 + e * .15, -1.45, 1.85, -1.35, 50 - e * 3); },
    (lt) => <><Hook lignes={HOOK} k={p(lt, .02, .25)} /><Flash k={.85 - lt * 4} col="#dfe8ff" /><Ono txt="CROC !" x={260} y={640} k={(lt - 1.3) / .65} taille={120} /></>);
  // 1. la page du carnet : « Ce soir, je dors parfaitement. »
  const r1b = mot('r1', 3);
  plan(deb('r1') - .05, r1b, 'page', (w, lt, t, cam) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); const k = auBureau(w, t); expr(k, 'malin'); camSet(cam, -1.95, 1.45 - lt * .06, -1.55, -2.6, .8, -1.55, 40); });
  plan(r1b, deb('r2') - .1, 'sourire', (w, lt, t, cam) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); const k = auBureau(w, t); parle(k, 'kai', t, 'malin'); dem(w, t, -.75, -.75, -2.2); faceSur(w, -2.2, 1.1, -1.3, 4, 0xffb070); camSet(cam, -2.95, 1.5, -2.3, -1.8, 1.5, -1.3, 40); }, (lt) => <Flash k={.5 - lt * 3} col="#fff" />);
  // 2. Minuit. Deux heures. Quatre heures. — au lit, les yeux grands ouverts, le réveil
  const h2 = [deb('r2') - .1, mot('r2', 1), mot('r2', 3), deb('r3') - .1];
  [['00:00', 'fatigue'], ['02:00', 'fatigue'], ['04:00', 'zombie']].forEach(([hr, ex], i) => plan(h2[i], h2[i + 1], 'nuit' + i, (w, lt, t, cam) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); w.V.chambre.lampe.intensity = 0; w.V.chambre.ampoule.visible = false; w.V.chambre.setHeure(hr);
    const k = auLit(w, t); expr(k, ex); k.yeux && cligne(k, t * .2); faceSur(w, 2.0, 1.6, -.1, 3, 0xffd8b0); if (i === 1) camSet(cam, 3.1, 2.4, 1.6, 2.3, .7, -.15, 42); else camSet(cam, .3 + i * .1, 2.0, .7, 2.4, .75, -.15, 44); },
    (lt) => <Heure txt={hr} k={p(lt, 0, .2)} y={420} />));
  // 3. « POURQUOI ÇA NE MARCHE PAS ?! » — Kaï debout près du lit, éclair
  plan(deb('r3') - .1, deb('r4') - .1, 'pourquoi', (w, lt, t, cam) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); w.V.chambre.setHeure('04:00'); const k = w.C.kai; poser(k, 1.2, .3, .5); pose(k, 'choc', t); parle(k, 'kai', t, 'colere'); dem(w, t, .3, -.7, .5, 'rire');
    faceSur(w, 1.6, 2.0, 1.4, 4, 0xc8d8ff); camSet(cam, 1.65 + sh(t * 5, .04), 1.75, 2.3, 1.2, 1.75, .3, 40); }, (lt) => <><Flash k={.6 - lt * 3} col="#e8f0ff" /><Ono txt="?!" x={800} y={520} k={p(lt, .05, .4)} taille={210} /><Vitesse k={.4} cy={700} /></>);
  // 4. la rue sous la pluie : le détective arrive (néons, flaques)
  plan(deb('r4') - .1, deb('r5') - .1, 'rue', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'rue', 'nuit', [RX, 0, 0]); const al = w.C.albert; poser(al, RX - 3.5, 8 - lt * 1.4, Math.PI); pose(al, 'marche', t); expr(al, 'neutre'); cligne(al, t);
    const e = eio(p(lt, 0, d)); camSet(cam, RX + 1.5 - e * 2, 1.3 + e * 1.5, -2 + e * 1.5, RX - 2.5, 2.8 - e * 1.0, 10, 46); }, (lt) => <Puce txt="3 nuits blanches" y={1480} k={p(lt, .1, .4)} />);
  // 5. le détective, sous le réverbère : « Je cherche quelqu'un qui ne dort plus… »
  plan(deb('r5') - .1, deb('r6') - .1, 'detective', (w, lt, t, cam) => { raz(w, t); zone(w, 'rue', 'nuit', [RX, 0, 0]); const al = w.C.albert; poser(al, RX - 4.2, .6, .4); pose(al, 'debout', t); parle(al, 'albert', t, 'malin');
    faceSur(w, RX - 3.2, 2.6, 2.4, 6, 0xffe0c0); camSet(cam, RX - 3.4, 1.85, 3.4, RX - 4.2, 1.8, .6, 38); });
  // 6. « Il m'a trouvé… » — Kaï à la fenêtre, de nuit
  plan(deb('r6') - .1, deb('r7') - .1, 'fenetre', (w, lt, t, cam) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); const k = w.C.kai; poser(k, 1.15, -1.5, Math.PI); pose(k, 'debout', t); parle(k, 'kai', t, 'choc'); k.tete.quaternion.setFromEuler(new T.Euler(.25, 0, 0));
    faceSur(w, 1.2, 1.9, -2.5, 4, 0xc8d8ff); camSet(cam, 1.7, 1.6, -2.8, 1.15, 1.6, -1.5, 46); }, (lt) => <Ono txt="!" x={780} y={520} k={p(lt, .05, .3)} taille={200} />);
  // 7–9. sur le toit, sous la pluie : confrontation
  const toit = (w, t) => { raz(w, t); zone(w, 'toit', 'nuit', [TX, 0, 0]); const al = w.C.albert, k = w.C.kai; poser(al, TX - .9, .4, Math.PI / 2); poser(k, TX + .9, .4, -Math.PI / 2); return { al, k }; };
  plan(deb('r7') - .1, deb('r8') - .1, 'trahi', (w, lt, t, cam) => { const { al, k } = toit(w, t); pose(al, 'pointe', t); parle(al, 'albert', t, 'malin'); pose(k, 'debout', t); expr(k, 'fatigue'); cligne(k, t);
    faceSur(w, TX - .3, 2.4, 2.0, 6, 0xc8d8ff); camSet(cam, TX, 1.7, 4.8, TX, 1.4, .3, 44); }, (lt) => <Puce txt="Les cernes…" y={1480} k={p(lt, .9, 1.2)} />);
  plan(deb('r8') - .1, deb('r9') - .1, 'prouver', (w, lt, t, cam) => { const { al, k } = toit(w, t); pose(al, 'debout', t); expr(al, 'neutre'); pose(k, 'pointe', t); parle(k, 'kai', t, 'colere');
    faceSur(w, TX + .2, 2.2, 1.6, 6, 0xc8d8ff); camSet(cam, TX - .3 + sh(t * 5, .04), 1.8, 2.3, TX + .9, 1.6, .4, 40); }, (lt) => <><Flash k={.9 - lt * 3} col="#e8f0ff" /><Vitesse k={.35} cy={700} /></>);
  plan(deb('r9') - .1, deb('r10') - .05, 'donne', (w, lt, t, cam) => { const { al, k } = toit(w, t); poser(al, TX - .6, .4, Math.PI / 2); pose(al, 'tient', t); parle(al, 'albert', t, 'joie'); pose(k, 'choc', t); expr(k, 'choc');
    w.NH.visible = true; w.NH.scale.setScalar(.4); w.NH.position.set(TX - .25, 1.35, .45); w.NH.rotation.set(.3, Math.PI / 2, 0); w.cle.position.set(TX, 3.5, 2); w.cle.target.position.set(TX - .25, 1.35, .45); w.cle.intensity = 6;
    faceSur(w, TX - .2, 2.3, 1.8, 7, 0xffe8c0); camSet(cam, TX + .1, 1.7, 3.4, TX, 1.5, .3, 42); });
  // 10. produit (1 à 2 s par plan) — sur le lit, au clair de lune + spot
  const pr = [deb('r10') - .05, mot('r10', 2), mot('r10', 4), fin('r10') + .1];
  const prod = (w, t) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); w.NH.visible = true; w.NH.position.set(2.4, .9 + Math.sin(t * 3) * .03, -.3); w.cle.position.set(2.0, 2.6, .8); w.cle.target.position.set(2.4, .9, -.3); w.cle.intensity = 7; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 + .15 + lt * .2; camSet(cam, 2.42, 2.6 - lt * .15, -.1, 2.4, .9, -.3, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} /></>);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = .35; camSet(cam, 1.6 - lt * .15, 1.5, .7, 2.4, .95, -.3, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = -.15 + lt * .2; camSet(cam, 1.3, 1.05, -.6 - lt * .15, 2.4, .9, -.3, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // 11. « Cette nuit-là, Kaï dort. Sans le carnet. » — il dort, sourire ; le carnet fermé sur le bureau
  plan(pr[3], deb('r12') - .1, 'dort', (w, lt, t, cam, d) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); w.V.chambre.lampe.intensity = 0; w.V.chambre.ampoule.visible = false; w.V.chambre.setHeure('23:00'); const k = auLit(w, t); expr(k, 'dort', 'sourire');
    w.V.chambre.oreillerPlat.visible = false; w.NH.visible = true; w.NH.position.set(2.4, .62, -.25); faceSur(w, 2.4, 1.6, .2, 3, 0x8aa0ff); const e = eio(p(lt, 0, d)); camSet(cam, .6 + e * .4, 1.9, 2.4, 2.4, .7, -.2, 42); },
    (lt) => <><Ono txt="Zzz" x={700} y={600} k={p(lt, .2, .6)} taille={150} /><Heure txt="23:00" k={p(lt, 0, .2)} y={420} /></>);
  // 12. REBONDISSEMENT — au matin, le détective lit le carnet : « c'était écrit ?! »
  plan(deb('r12') - .1, deb('r13') - .1, 'ecrit', (w, lt, t, cam) => { raz(w, t); zone(w, 'chambre', 'matin', [0, 1, 0]); w.V.chambre.oreillerPlat.visible = true; w.V.chambre.plafonnier.intensity = 2.5; w.V.chambre.plafonnier.color.set(0xfff0d8); const al = w.C.albert; poser(al, -1.6, .2, -1.2); pose(al, 'tient', t); parle(al, 'albert', t, 'choc');
    const ca = w.V.chambre.carnet; w.V.chambre.g.add(ca); ca.position.set(-1.6 + Math.sin(-1.2) * .38, 1.32, .2 + Math.cos(-1.2) * .38); ca.rotation.set(-1.1, -1.2, 0); faceSur(w, -2.3, 2.0, .7, 5);
    camSet(cam, -2.9 + sh(t * 5, .04), 1.75, 1.9, -1.6, 1.5, .15, 44); }, (lt) => <><Flash k={.8 - lt * 4} /><Ono txt="?!" x={780} y={520} k={p(lt, .05, .4)} taille={210} /></>);
  // 13. « Évidemment. » — gros plan, sourire de génie, lumière rouge
  plan(deb('r13') - .1, deb('r14') - .1, 'evidemment', (w, lt, t, cam) => { raz(w, t); zone(w, 'chambre', 'nuit', [0, 1, 0]); const k = w.C.kai; poser(k, 0, .3, 0); pose(k, 'debout', t); parle(k, 'kai', t, 'malin'); dem(w, t, .45, -.6, -.2, 'rire'); k.tete.quaternion.setFromEuler(new T.Euler(.12, .2, 0));
    w.V.chambre.plafonnier.intensity = 0; faceSur(w, -.8, 1.5, 1.4, 6, 0xff5a4a); const e = eo(p(lt, 0, .5)); camSet(cam, .2, 1.7, 2.4 - e * .3, 0, 1.75, .3, 38); }, (lt) => <Flash k={.6 - lt * 3} col="#ff4040" />);
  // 14. prix — sur le toit à l'aube, Kaï en costard, le Nuvely à côté
  plan(deb('r14') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t); zone(w, 'toit', 'golden', [TX, 0, 0]); w.V.toit.cielAube.visible = true; w.V.toit.pluie.im.visible = false; const k = w.C.kai; poser(k, TX + .2, 0, .1); pose(k, 'pouce', t); parle(k, 'kai', t, 'malin');
    const al = w.C.albert; poser(al, TX - 1.4, -.6, .4); pose(al, 'hanches', t); dem(w, t, TX - .5, -1.6, .2, 'pomme', .9, .3); expr(al, lt < 1.6 ? 'choc' : 'joie'); cligne(al, t, 1);
    w.NH.visible = true; w.NH.scale.setScalar(.3); w.NH.position.set(TX + 1.1, 1.9 + Math.sin(t * 2.5) * .05, .3); w.NH.rotation.set(.75, Math.sin(lt) * .25, 0); w.cle.position.set(TX + 1.5, 4, 3); w.cle.target.position.set(TX + 1.1, 1.9, .3); w.cle.intensity = 6;
    faceSur(w, TX + .6, 2.4, 2.6, 7); camSet(cam, TX + .2, 2.2, 4.4 - eo(p(lt, 0, 1.2)) * .5, TX + .1, 1.55, 0, 44); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

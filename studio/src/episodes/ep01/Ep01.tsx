// @ts-nocheck
// ÉPISODE « Soirée anime » — Kaï regarde des anime le soir, n'arrive pas à se caler dans son lit… puis découvre le Nuvely.
// Les plans sont calés sur les répliques (script.json → outils/preparer.py → timeline.json).
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { cl, p, eo, eio, back, rnd } from '../../moteur/outils3d';
import { creerVille } from '../../decors/ville';
import { creerChambre } from '../../decors/chambre';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerCasting } from '../../personnages/casting';
import { pose, poseMix, place, setFace, parle } from '../../personnages/corps';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash, Heure } from '../../habillage/Habillage';

const X = 300; // la chambre
function construire(s: T.Scene) { const A = creerAmbiance(s), V = creerVille(s), CH = creerChambre(s), C = creerCasting(s);
  const N = makeNuvely(.32); s.add(N); const NH = makeNuvely(.32); s.add(NH); // NH = Nuvely « héros » pour les plans produit
  return { A, V, CH, C, N, NH }; }

// remet la scène à zéro avant chaque image (chaque plan ne montre que ce qu'il place)
function raz(w, t) { const { C, N, NH, CH, V } = w; Object.values(C).forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); c.g.scale.setScalar(c.g.userData.S || 1); });
  N.visible = NH.visible = false; NH.scale.setScalar(.32); N.rotation.set(0, 0, 0); NH.rotation.set(0, 0, 0); CH.orPlat.visible = true; CH.orPlat.position.set(0, .56, -2.65); CH.orPlat.rotation.set(0, 0, 0); CH.orPlat.scale.set(1, 1, 1);
  CH.couette.visible = true; CH.pc.visible = true; V.animer(t); }
const chambre = (w, k = 'nuit') => { w.A.set(k, [X, 0, -1]); w.CH.lum(k); };
const ville = (w, k = 'matin') => { w.A.set(k, [0, 0, 0]); w.A.ville(w.V, k); };
// Kaï assis dans son lit, dos contre la tête de lit
function assisLit(c, t, haut = 'tient') { place(c, X, -2.55, 0, .46); pose(c, 'assis', t); c.torse.rotation.z = 0; c.tete.rotation.z = 0;
  c.jambes.forEach((j) => { j.hip.rotation.set(-1.5, 0, (j === c.jambes[0] ? -.08 : .08)); j.genou.rotation.x = .05; });
  const [BL, BR] = c.bras; if (haut === 'tient') { BL.sh.rotation.set(-.9, 0, -.1); BL.cou.rotation.x = -.7; BR.sh.rotation.set(-.9, 0, .1); BR.cou.rotation.x = -.7; } }
function allonge(c, t, incl = .08) { c.g.visible = true; c.g.position.set(X, .7, -.55); c.g.rotation.set(-Math.PI / 2 + incl, 0, 0); pose(c, 'dort', t); }

export const Ep01: React.FC = () => <Episode id="ep01" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const bouche = (c, qui, t) => parle(c, voix(qui, t));
  const P: Plan<any>[] = [];
  const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });

  // 1. HOOK — Kaï hurle devant son écran (gros plan, lumière bleue de l'écran)
  plan(0, deb('r2'), 'hook', (w, lt, t, cam) => { raz(w, t); chambre(w); const c = w.C.kaiPyj; assisLit(c, t); setFace(c, lt < .5 ? 'choc' : 'colere'); bouche(c, 'kai', t);
    w.CH.pc.position.set(0, .86, -1.75); w.CH.pc.rotation.set(0, Math.PI, 0); w.CH.lueur.intensity = 3 + Math.sin(t * 20) * 1; w.CH.ecran.material.map = w.CH.ecrans[Math.floor(t * 3) % 3];
    const k = eo(p(lt, 0, 2.4)), sh = lt < .35 ? Math.sin(t * 90) * .03 : 0; camSet(cam, X + 1.0 - k * .25 + sh, 1.55, -.35 - k * .25, X + .1, 1.15, -2.3, 40); },
    (lt) => <><Hook lignes={["Quand t'es fan d'anime", 'et que tu dors mal…']} k={p(lt, 0, .35)} /><Ono txt="NOOON !" x={560} y={1450} k={p(lt, .05, 1.3)} taille={210} /><Vitesse k={lt < .5 ? .35 : 0} cy={900} /></>);

  // 2. La ville la nuit : de l'horloge (1 h 47) à la place
  plan(deb('r2'), deb('r3'), 'ville_nuit', (w, lt, t, cam, d) => { raz(w, t); ville(w, 'nuit'); w.V.heure(1, 47); const k = eio(p(lt, 0, d));
    camSet(cam, 2 - k * 8, 13.5 - k * 4, -12 + k * 26, 0, 12.5 - k * 9, -18 + k * 4, 40); });

  // 3. La chambre : Kaï scotché à l'écran
  plan(deb('r3'), deb('r4'), 'chambre_large', (w, lt, t, cam, d) => { raz(w, t); chambre(w); const c = w.C.kaiPyj; assisLit(c, t); setFace(c, 'fatigue');
    w.CH.pc.position.set(0, .86, -1.75); w.CH.pc.rotation.set(0, Math.PI, 0); w.CH.lueur.intensity = 3; w.CH.ecran.material.map = w.CH.ecrans[Math.floor(t * 2) % 3];
    const k = eo(p(lt, 0, d)); camSet(cam, X + 3.2 - k * .5, 3.0, 2.4 - k * .4, X, .9, -1.6, 40); },
    (lt) => <Heure txt="01:47" k={p(lt, .1, .4)} y={420} />);

  // 4. « Dernier épisode et je dors » : il ferme l'ordi et s'allonge
  plan(deb('r4'), fin('r4'), 'ferme', (w, lt, t, cam, d) => { raz(w, t); chambre(w); const c = w.C.kaiPyj; assisLit(c, t); setFace(c, 'confiant'); bouche(c, 'kai', t);
    const k = eio(p(lt, d - .7, d)); w.CH.pc.position.set(0 + k * 1.4, .86 - k * .22, -1.75 - k * 1.0); w.CH.pc.rotation.set(0, Math.PI, 0); w.CH.lueur.intensity = 3 * (1 - k);
    camSet(cam, X + 1.8, 1.7, .2, X + .2, 1.0, -2.1, 40); });

  // 5. Montage : impossible de se caler (4 coupes rapides)
  const m0 = fin('r4'), m1 = deb('r5'), q = (m1 - m0) / 4;
  plan(m0, m0 + q, 'plat', (w, lt, t, cam) => { raz(w, t); chambre(w); w.CH.pc.visible = false; const c = w.C.kaiPyj; allonge(c, t); setFace(c, 'colere'); w.CH.orPlat.scale.y = .6;
    camSet(cam, X + .02, 3.0, -1.7, X, .6, -2.2, 40); }, (lt) => <Ono txt="PLAT !" x={540} y={1450} k={p(lt, 0, .5)} taille={230} />);
  plan(m0 + q, m0 + 2 * q, 'plie', (w, lt, t, cam) => { raz(w, t); chambre(w); w.CH.pc.visible = false; const c = w.C.kaiPyj; allonge(c, t, .3); setFace(c, 'choc');
    const k = back(p(lt, 0, .25)); w.CH.orPlat.scale.set(1 - k * .45, 1 + k * 1.6, 1); w.CH.orPlat.rotation.z = Math.sin(t * 30) * .05;
    camSet(cam, X + .6, 2.6, -1.3, X, .65, -2.3, 40); }, (lt) => <Ono txt="BOING" x={600} y={1450} k={p(lt, 0, .5)} taille={200} col="#7affd8" rot={8} />);
  plan(m0 + 2 * q, m0 + 3 * q, 'cote', (w, lt, t, cam) => { raz(w, t); chambre(w); w.CH.pc.visible = false; const c = w.C.kaiPyj; allonge(c, t, .1); c.tete.rotation.y = .7 + Math.sin(t * 14) * .15; setFace(c, 'colere');
    c.bras[0].sh.rotation.set(-2.6, 0, -.4); camSet(cam, X + .35, 2.9, -1.55, X, .6, -2.25, 40); }, (lt) => <Ono txt="ARGH" x={560} y={1450} k={p(lt, 0, .5)} taille={210} col="#ff6a6a" />);
  plan(m0 + 3 * q, m1, 'tombe', (w, lt, t, cam) => { raz(w, t); chambre(w); w.CH.pc.visible = false; const c = w.C.kaiPyj; allonge(c, t); setFace(c, 'zombie');
    const k = eio(p(lt, 0, .35)); w.CH.orPlat.position.set(k * 1.4, .56 - k * .5, -2.65 + k * .3); w.CH.orPlat.rotation.z = -k * 1.4;
    camSet(cam, X + .6, 3.0, -.6, X + .4, .4, -2.3, 42); }, (lt) => <Ono txt="PLOUF" x={600} y={1450} k={p(lt, .05, .5)} taille={200} rot={10} />);

  // 6. « Mais il est tout plat, ce coussin ! » — il le brandit, furieux
  plan(m1, deb('r6'), 'coussin', (w, lt, t, cam) => { raz(w, t); chambre(w); w.CH.pc.visible = false; const c = w.C.kaiPyj; assisLit(c, t, 'rien'); pose(c, 'assis', t); c.jambes.forEach((j) => { j.genou.rotation.x = .05; });
    const [BL, BR] = c.bras; BL.sh.rotation.set(-2.2, 0, -.35); BR.sh.rotation.set(-2.2, 0, .35); BL.cou.rotation.x = -.3; BR.cou.rotation.x = -.3; c.torse.rotation.set(-.1, 0, 0);
    setFace(c, 'colere'); bouche(c, 'kai', t); const sh = Math.sin(t * 24) * .04; w.CH.orPlat.position.set(sh, 2.05, -2.05); w.CH.orPlat.rotation.set(-1.2, 0, sh * 2);
    camSet(cam, X + .9, 1.5, .5, X, 1.35, -2.2, 42); }, (lt) => <Vitesse k={.25} cy={760} />);

  // 7. Le matin : Kaï zombie traverse la place
  plan(deb('r6'), deb('r7'), 'zombie', (w, lt, t, cam, d) => { raz(w, t); ville(w, 'matin'); w.V.heure(7, 40); const c = w.C.kai; const k = p(lt, 0, d); place(c, -6 + k * 5, 6.5, Math.PI / 2); pose(c, 'zombie', t); setFace(c, 'zombie');
    camSet(cam, -6 + k * 5 + 1.2, 1.9, 12.5, -6 + k * 5, 1.2, 6.5, 44); }, (lt, t) => <><Heure txt="07:40" k={p(lt, .05, .35)} y={420} /><Ono txt="Zzz…" x={760} y={700} k={p(lt, .3, 2.2)} taille={150} col="#cfe0ff" /></>);

  // 8. Inès sur le pas de sa boulangerie
  plan(deb('r7'), deb('r8'), 'ines', (w, lt, t, cam) => { raz(w, t); ville(w, 'matin'); const c = w.C.ines, k = w.C.kai; place(c, 13.2, -4.2, -.99); pose(c, 'hanches', t); setFace(c, 'choc'); bouche(c, 'ines', t);
    place(k, 11.2, -2.9, Math.PI / 2 - .4); pose(k, 'zombie', t * .3); setFace(k, 'zombie');
    camSet(cam, 10.3, 1.8, -.2, 12.9, 1.45, -3.9, 38); });

  // 9. M. Albert, à la terrasse du café
  plan(deb('r8'), deb('r9'), 'albert', (w, lt, t, cam) => { raz(w, t); ville(w, 'matin'); const c = w.C.albert; place(c, 11.65, 2.4, Math.PI / 2, .1); pose(c, 'assis', t); c.torse.rotation.z = 0; c.tete.rotation.z = 0;
    c.bras[1].sh.rotation.set(-.35, 0, .55); c.bras[1].cou.rotation.x = -2.0; setFace(c, 'confiant'); bouche(c, 'albert', t);
    const k = eo(p(lt, 0, 1.5)); camSet(cam, 14.4 - k * .3, 1.65, 3.7, 11.7, 1.3, 2.4, 38); });

  // 10. « Un quoi ? »
  plan(deb('r9'), deb('r10'), 'quoi', (w, lt, t, cam) => { raz(w, t); ville(w, 'matin'); const c = w.C.kai; place(c, 10.6, -.6, Math.PI / 2 + .3); pose(c, 'debout', t); setFace(c, 'choc'); bouche(c, 'kai', t);
    c.tete.rotation.z = .15; camSet(cam, 12.8, 1.8, .2, 10.6, 1.55, -.6, 36); }, (lt) => <><Vitesse k={.5} cy={760} /><Ono txt="?!" x={800} y={640} k={p(lt, 0, .6)} taille={240} /></>);

  // 11. Plans produit (1 à 2 s chacun) calés sur les mots du narrateur
  const pr = [deb('r10'), mot('r10', 1), mot('r10', 3), mot('r10', 5), deb('r11') - .05];
  const produit = (w, t) => { raz(w, t); chambre(w, 'matin'); w.CH.lampe.intensity = 4; w.CH.pc.visible = false; w.CH.orPlat.visible = false; w.CH.couette.visible = false; w.NH.visible = true; w.NH.position.set(X, .56, -2.6); };
  plan(pr[0], pr[1], 'p_heros', (w, lt, t, cam) => { produit(w, t); w.NH.position.y = .62 + Math.sin(t * 3) * .02; w.NH.rotation.y = lt * .6; camSet(cam, X + .5, .95, -1.6, X, .62, -2.6, 36); },
    (lt) => <Ono txt="NUVELY" x={540} y={520} k={p(lt, 0, 1.4)} taille={190} col="#ffffff" rot={-4} />);
  plan(pr[1], pr[2], 'p_papillon', (w, lt, t, cam) => { produit(w, t); w.NH.rotation.y = .2 + lt * .25; camSet(cam, X + .01, 2.1 - lt * .2, -2.55, X, .6, -2.6, 34); }, (lt) => <Puce txt="Forme papillon" y={1480} k={p(lt, .05, .4)} />);
  plan(pr[2], pr[3], 'p_dessus', (w, lt, t, cam) => { produit(w, t); camSet(cam, X + .45 - lt * .15, .9, -2.15, X - .05, .66, -2.62, 30); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .4)} />);
  plan(pr[3], pr[4], 'p_maille', (w, lt, t, cam) => { produit(w, t); w.NH.rotation.y = Math.PI / 2 - .5; camSet(cam, X + .75, .72, -2.1 - lt * .1, X, .6, -2.62, 32); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .4)} />);

  // 12. La nuit suivante : avec le Nuvely, il s'endort aussitôt
  plan(pr[4], deb('r12'), 'dodo', (w, lt, t, cam, d) => { raz(w, t); chambre(w); w.CH.pc.visible = false; w.CH.orPlat.visible = false; w.N.visible = true; w.N.position.set(X, .56, -2.62);
    const c = w.C.kaiPyj; allonge(c, t, .02); c.g.position.y = .78; c.bras.forEach((b, i) => { b.sh.rotation.set(0, 0, i ? .12 : -.12); b.cou.rotation.x = 0; }); setFace(c, voix('kai', t) > 0 ? 'joie' : 'dort'); if (voix('kai', t) > 0) bouche(c, 'kai', t);
    const k = eio(p(lt, 0, d)); camSet(cam, X + 1.4 - k * .9, 1.9 + k * .9, -1.5 + k * .1, X, .75, -2.4, 40); },
    (lt, t, d) => <><Ono txt="Zzz" x={640} y={640} k={p(lt, d - 1.6, d)} taille={170} col="#cfe0ff" /><Ono txt="Zzz" x={760} y={520} k={p(lt, d - 1.2, d + .3)} taille={130} col="#cfe0ff" /></>);

  // 13. Le lendemain : Kaï déborde d'énergie, Inès n'en revient pas
  plan(deb('r12'), deb('r13'), 'forme', (w, lt, t, cam) => { raz(w, t); ville(w, 'jour'); w.V.heure(7, 30); const c = w.C.ines, k = w.C.kai; place(c, 12.88, -2.41, -1.4); pose(c, 'hanches', t); setFace(c, 'choc'); bouche(c, 'ines', t);
    const sa = Math.abs(Math.sin(t * 7)) * .5; place(k, 11.53, -3.59, .2, sa); pose(k, 'brandit', t); setFace(k, 'joie');
    camSet(cam, 9.2, 1.8, .4, 12.2, 1.4, -3.0, 40); }, (lt) => <Ono txt="?!" x={760} y={560} k={p(lt, 0, .6)} taille={200} />);
  plan(deb('r13'), deb('r14'), 'nuage', (w, lt, t, cam, d) => { raz(w, t); ville(w, 'jour'); const k = w.C.kai; place(k, 10, -1.5, Math.PI / 2 + .35); pose(k, 'pouce', t); setFace(k, 'confiant'); bouche(k, 'kai', t);
    const z = eo(p(lt, 0, d)); camSet(cam, 12.8 - z * .4, 1.8, -.3, 10, 1.45, -1.5, 38); },
    (lt, t, d) => <Flash k={lt > d - .1 ? .9 : 0} />);

  // 14. Prix : le Nuvely flotte devant la fontaine, Kaï et Inès
  plan(deb('r14'), tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t); ville(w, 'jour'); w.NH.visible = true; w.NH.scale.setScalar(.5); w.NH.position.set(0, 2.55 + Math.sin(t * 2.5) * .06, 7.6); w.NH.rotation.set(.35, lt * .7, 0);
    const k = w.C.kai, i = w.C.ines; place(k, -.85, 7.4, .25); pose(k, 'pouce', t); setFace(k, 'joie'); place(i, .85, 7.4, -.25); pose(i, 'salut', t); setFace(i, 'joie');
    camSet(cam, 0, 1.9, 12.6 - eo(p(lt, 0, 1)) * .5, 0, 1.75, 7.4, 40); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

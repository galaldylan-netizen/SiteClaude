// @ts-nocheck
// PUB « Tout le monde est fatigué » — personnages 3D soignés (niveau du lion de test), danse exagérée + twerk, chambres pour le réveil et le sommeil.
// « Dans cette ville… » → Kaï danse 3,4 s → réveil fatigué (chambres), même les chats → sauf Kaï → Nuvely → la ville dort dessus → toute la ville danse → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, rnd, cl } from '../../moteur/outils3d';
import { creerVille } from '../../decors/ville';
import { creerAmbiance } from '../../moteur/ambiance';
import { chambre3d } from '../../decors/chambres3d';
import { casting3d } from '../../personnages/casting3d';
import { danseShow, poseChat3d, cligne, sm } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash, Heure } from '../../habillage/Habillage';
import D from '../../../public/danses/danse1.json';

const SX = -4.5, SZ = 7, SY = .12; // la scène ronde de la place
const RX = [300, 310, 320, 330]; // chambres : 0 Inès, 1 M. Albert, 2 habitant, 3 Kaï (plans produit) / chats
const TW = { twerk: [24, 62], ex: 1.4, twerkAmp: 1.2 };
function construire(s: T.Scene) {
  STYLE.propre = true; const A = creerAmbiance(s), V = creerVille(s), C = casting3d(s);
  const CH = RX.map((x, k) => chambre3d(s, x, 0, k));
  const NH = makeNuvely(.55); s.add(NH); // Nuvely « héros »
  const NN = Array.from({ length: 6 }, () => { const n = makeNuvely(.4); s.add(n); return n; });
  const plat = new T.Mesh(new T.BoxGeometry(.75, .05, .4), sm(0xe9e4da)); s.add(plat); // l'oreiller tout plat
  const tasse = new T.Mesh(new T.CylinderGeometry(.06, .05, .12, 16), sm(0xf6efe0)); tasse.position.set(0, -.06, .08); C.ines.bras[1].main.add(tasse);
  const crepe = new T.Mesh(new T.BoxGeometry(.75, .035, .42), sm(0xe9e4da)); crepe.position.set(0, .2, .42); C.albert.torse.add(crepe);
  const cle = new T.SpotLight(0xffffff, 0, 12, .5, .7, 1); cle.position.set(RX[3] + .5, 3.2, 1.5); cle.target.position.set(RX[3] - 1.2, 1.4, -1.0); s.add(cle, cle.target); // lumière produit
  const sp = new T.SpotLight(0xffe2b8, 30, 30, .5, .6, 1.2); sp.position.set(SX + 3, 7, SZ + 6); sp.target.position.set(SX, 1, SZ); s.add(sp, sp.target); // projecteur de la scène
  return { A, V, C, CH, NH, NN, plat, crepe, sp, cle };
}
const TOUS = (C) => [C.kai, C.kaiPyj, C.ines, C.albert, ...C.foule];
function raz(w, t) { const { C, NH, NN, V, crepe, plat, CH } = w; TOUS(C).forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); c.fesses.scale.set(1, 1, 1); });
  C.chats.forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); }); NH.visible = false; NH.rotation.set(0, 0, 0); NN.forEach((n) => { n.visible = false; n.rotation.set(0, 0, 0); n.scale.setScalar(.4); }); crepe.visible = false; plat.visible = false;
  CH.forEach((R) => { R.couette.position.y = .72; R.rabat.position.y = .8; }); w.sp.intensity = 0; w.cle.intensity = 0; V.animer(t); }
const ville = (w, k = 'matin') => { w.A.set(k, [0, 0, 0]); w.A.ville(w.V, k); };
const chambre = (w, i, nuit) => { w.A.set(nuit ? 'nuit' : 'matin', [RX[i], 0, 0]); w.CH[i].nuit(nuit); };
const danseur = (c, x, z, ry, f, ex = 'joie', o = TW) => { poser(c, x, z, ry); danseShow(c, D, ((f % 590) + 590) % 590, o); expr(c, ex); };
const chatA = (C, x, y, z, ry, k, t, ph = 0, yeux = 'fatigue') => { C.g.visible = true; C.g.position.set(x, y, z); C.g.rotation.set(0, ry, 0); poseChat3d(C, k, t, ph, yeux); };
// dans le lit : allongé sur le dos, tête sur l'oreiller (Nuvely ou plat), couette remontée
function auLit(w, c, i, t, n = null, ph = 0) { const R = w.CH[i], x = RX[i] + R.lit.x; c.g.visible = true; pose(c, 'debout', 0); expr(c, 'dort'); c.g.position.set(x, .86, -1.85 + 2.05 * (c.S || 1)); c.g.rotation.set(-Math.PI / 2 + .12, 0, 0);
  c.torse.position.y = .1 + Math.sin(t * 1.9 + ph) * .012; R.couette.position.y = 1.0; R.rabat.position.y = 1.08; if (n) { n.visible = true; n.position.set(x, .64, -1.85); } }
// assis dans le lit, réveil difficile
function assisLit(w, c, i, t) { const R = w.CH[i]; c.g.visible = true; c.g.position.set(RX[i] + R.lit.x, .2, -1.45); c.g.rotation.set(0, 0, 0); pose(c, 'assis', t); R.couette.position.y = .8; }
function back(x) { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }

export const Ep02: React.FC = () => <Episode id="ep02" propre construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const d0 = fin('r0'), d1 = deb('r1') - .1; // fenêtre de la danse (3,4 s)
  const fD = (t) => (t - d0) * 30; // image de la capture pendant la danse d'ouverture
  const HOOK = ['POV : t’es le seul', 'qui dort bien en ville'];
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6; // bougé caméra « à l'épaule »

  // 0. « Dans cette ville… » — vol rapide au-dessus de la place au lever du jour, jusqu'à la scène
  plan(0, d0, 'ville', (w, lt, t, cam, d) => { raz(w, t); ville(w); w.V.heure(7, 0); danseur(w.C.kai, SX, SZ, 0, 0, 'malin'); w.C.kai.g.position.y = SY; w.sp.intensity = 30;
    const k = eio(p(lt, 0, d)); camSet(cam, 6 - k * 8, 13 - k * 9.5, 24 - k * 10, SX * k, 3 - k * 1.4, SZ * k, 42); });
  // 1. LA DANSE (3,4 s) — face, puis de dos pendant le twerk (bien visible), puis retour face
  const bad = (w, t) => { const F = w.C.foule; poser(F[0], SX - 3, SZ - 2.2, .6); pose(F[0], 'affale', t); expr(F[0], 'zombie'); poser(F[1], SX + 3.2, SZ - 2.4, -.5); pose(F[1], 'tasse', t, 1); expr(F[1], 'fatigue'); };
  const kd = (w, t, ex = 'malin') => { danseur(w.C.kai, SX, SZ, 0, fD(t), ex); w.C.kai.g.position.y = SY; cligne(w.C.kai, t); w.sp.intensity = 30; };
  const a1 = d0 + .8, a2 = d0 + 2.15;
  plan(d0, a1, 'danse_face', (w, lt, t, cam) => { raz(w, t); ville(w); kd(w, t); bad(w, t); camSet(cam, SX + .8 + sh(t, .03), 1.5, SZ + 6.8 - lt * 1.2, SX, 1.45, SZ, 44); },
    (lt) => <Hook lignes={HOOK} k={p(lt, 0, .25)} />);
  plan(a1, a2, 'danse_twerk', (w, lt, t, cam) => { raz(w, t); ville(w); kd(w, t); bad(w, t); const a = Math.PI + .5 - lt * .5; camSet(cam, SX + Math.sin(a) * 4.2, 1.05 + sh(t, .03), SZ + Math.cos(a) * 4.2, SX, 1.15, SZ, 42); },
    (lt) => <><Hook lignes={HOOK} k={1} /><Ono txt="BOUNCE" x={760} y={1380} k={p(lt, .1, 1.3)} taille={150} rot={8} /></>);
  plan(a2, d1 + .1, 'danse_retour', (w, lt, t, cam) => { raz(w, t); ville(w); kd(w, t, 'joie'); bad(w, t); const a = -.6 + lt * .5; camSet(cam, SX + Math.sin(a) * 5, 1.7 + sh(t, .03), SZ + Math.cos(a) * 5, SX, 1.5, SZ, 42); },
    (lt) => <Hook lignes={HOOK} k={1} />);

  // 2. « …tout le monde se réveille fatigué. » — le réveil sonne, Inès se redresse comme un zombie (dans sa chambre)
  const r1 = d1 + .1, r1b = deb('r1') + .65;
  plan(r1, r1b, 'reveil', (w, lt, t, cam) => { raz(w, t); chambre(w, 0, false); const R = w.CH[0]; R.reveil('07:00', Math.floor(t * 6) % 2 === 0); auLit(w, w.C.ines, 0, t, null); w.plat.visible = true; w.plat.position.set(RX[0] + R.lit.x, .7, -1.85);
    const x = RX[0] + R.lit.x - 1.05, tr = Math.sin(t * 70) * .012; R.ecran.position.x = R.lit.x - 1.05 + tr; camSet(cam, x + .55 + tr, .95, -1.0, x, .66, -1.72, 34); },
    (lt) => <><Ono txt="DRIIING" x={540} y={560} k={p(lt, 0, .7)} taille={170} rot={-6} /><Flash k={.5 - lt * 4} col="#ff3a2a" /></>);
  plan(r1b, deb('r2'), 'ines_lit', (w, lt, t, cam) => { raz(w, t); chambre(w, 0, false); const R = w.CH[0], c = w.C.ines; assisLit(w, c, 0, t); const b = lt > .5; if (b) pose(c, 'baille', t); expr(c, b ? 'baille' : 'zombie');
    if (b) { c.bassin.position.y = .5; c.jambes.forEach((j) => { j.h.rotation.set(-1.5, 0, 0); j.g.rotation.set(1.5, 0, 0); }); }
    w.plat.visible = true; w.plat.position.set(RX[0] + R.lit.x, .7, -1.95); camSet(cam, RX[0] + .5 + sh(t, .02), 1.9, 1.6, RX[0] + R.lit.x, 1.35, -1.4, 40); });

  // 3. « Même les chats. » — chat qui bâille sur le rebord intérieur de la fenêtre, puis chat qui glisse du lit en dormant (PLOP)
  const c2 = deb('r2') + .85;
  plan(deb('r2'), c2, 'chat_fenetre', (w, lt, t, cam) => { raz(w, t); chambre(w, 2, false); const fx = RX[2] + 1.15; chatA(w.C.chats[0], fx - .1, 1.36, -2.12, .2, lt > .25 ? 'baille' : 'couche', t + .4);
    camSet(cam, fx + 1.3, 1.8, -.9, fx - .1, 1.45, -2.1, 36); }, (lt) => <Ono txt="miaaaou…" x={560} y={600} k={p(lt, .2, 1.2)} taille={120} />);
  plan(c2, deb('r3'), 'chat_glisse', (w, lt, t, cam, d) => { raz(w, t); chambre(w, 1, false); const R = w.CH[1], C1 = w.C.chats[1]; const g = cl((lt - (d - .8)) / .4), bx = RX[1] + R.lit.x + .7;
    chatA(C1, bx + g * .35, .82 - g * g * .82, -.3, -1.3, 'dort', t, 1); C1.g.rotation.z = -g * 1.4; chatA(w.C.chats[3], RX[1] + R.lit.x - .3, .82, -.1, .4, 'dort', t, 3);
    camSet(cam, RX[1] + 1.6, 1.5, 1.4, RX[1] + R.lit.x + .7, .6, -.3, 40); },
    (lt, t, d) => <><Ono txt="Zzz" x={420} y={700} k={p(lt, 0, d - .5)} taille={140} /><Ono txt="PLOP" x={640} y={1380} k={p(lt, d - .35, d + .4)} taille={180} rot={8} /></>);

  // 4. Inès : « Trois cafés… et j'ai toujours sommeil. »
  plan(deb('r3'), deb('r4') - .05, 'ines', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.ines; poser(c, 13.2, -4.2, -1.0); pose(c, 'tasse', t); parle(c, 'ines', t, lt > 1.6 ? 'baille' : 'fatigue');
    camSet(cam, 10.4 + lt * .12, 2.05, -1.6, 13.0, 1.85, -4.1, 36); }, (lt) => <Ono txt="☕×3" x={780} y={560} k={p(lt, .2, 1.4)} taille={140} />);
  // 5. M. Albert : « Mon oreiller est plat comme une crêpe. »
  plan(deb('r4') - .05, deb('r5'), 'albert', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.albert; poser(c, -13.2, -4.2, 1.0); pose(c, 'tient', t); w.crepe.visible = true; w.crepe.rotation.z = Math.sin(t * 9) * .12;
    parle(c, 'albert', t, 'fatigue', 1); camSet(cam, -10.4 - lt * .12, 2.05, -1.6, -13.0, 1.8, -4.1, 36); }, (lt) => <Ono txt="PLAT" x={540} y={1450} k={p(lt, .9, 1.6)} taille={190} rot={6} />);

  // 6. « Tous… sauf Kaï. » — la foule zombie, puis Kaï débarque en dansant (twerk exagéré)
  const s5 = mot('r5', 1) - .05;
  plan(deb('r5'), s5, 'tous', (w, lt, t, cam) => { raz(w, t); ville(w); w.C.foule.forEach((c, i) => { poser(c, -4.5 + (i % 4) * 3 + rnd(i) * .5, 3 + Math.floor(i / 4) * 2.4, rnd(i * 3) - .5); pose(c, ['zombie', 'affale', 'baille', 'tasse', 'dort_debout'][i % 5], t, i); expr(c, ['zombie', 'fatigue', 'baille', 'zombie', 'dort'][i % 5]); });
    camSet(cam, 0, 2.6, 14.5 - lt * .4, 0, 1.5, 4, 40); });
  plan(s5, deb('r6'), 'sauf_kai', (w, lt, t, cam) => { raz(w, t); ville(w); w.C.foule.slice(0, 4).forEach((c, i) => { poser(c, [-2.4, 2.4, -3.6, 3.6][i], [4, 4.3, 2.4, 2.6][i], [.9, -.9, .7, -.7][i]); pose(c, 'debout', t, i); expr(c, 'choc'); });
    danseur(w.C.kai, 0, 4.8 + lt * .4, 0, 30 + lt * 30, 'joie'); camSet(cam, 0, 1.6, 10.5 - lt * .6, 0, 1.3, 4.5, 40); },
    (lt) => <><Flash k={1 - lt * 6} /><Ono txt="?!" x={800} y={600} k={p(lt, .05, .5)} taille={220} /><Vitesse k={.35} cy={820} /></>);

  // 7. Inès : « Mais c'est quoi ton secret ? »   8. Kaï : « Je dors sur un Nuvely. »
  plan(deb('r6'), deb('r7'), 'secret', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.ines; poser(c, 1.0, 5, -.5); pose(c, 'hanches', t); parle(c, 'ines', t, 'choc');
    danseur(w.C.kai, -1.0, 4.6, .4, 140 + lt * 30, 'joie'); camSet(cam, .4, 2.0, 10.4, 0, 1.65, 4.8, 40); });
  plan(deb('r7'), deb('r8'), 'kai', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.kai; poser(c, -1.0, 4.6, .35); pose(c, 'pouce', t); parle(c, 'kai', t, 'malin');
    camSet(cam, .7 - lt * .2, 2.1, 8.3, -.9, 1.95, 4.6, 34); }, (lt) => <Ono txt="✨" x={820} y={620} k={p(lt, .3, 1.2)} taille={150} />);

  // 9. Plans produit (1 à 2 s chacun) : le Nuvely flotte au-dessus du lit de Kaï, lumière du matin
  const pr = [deb('r8'), mot('r8', 2), mot('r8', 4), deb('r9') - .05];
  const X3 = RX[3] - 1.2;
  const prod = (w, t) => { raz(w, t); chambre(w, 3, false); w.CH[3].lum.intensity = 3; w.cle.intensity = 12; w.NH.visible = true; w.NH.position.set(X3, 1.45 + Math.sin(t * 3) * .03, -1.0); };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 + .15 + lt * .2; camSet(cam, X3 + .02, 3.4 - lt * .2, -.75, X3, 1.45, -1.0, 40); }, (lt) => <Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = .35; camSet(cam, X3 + 1.0 - lt * .2, 2.15, .5, X3, 1.5, -1.0, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = -.15 + lt * .2; camSet(cam, X3 + 1.6, 1.55, -.2 - lt * .2, X3, 1.45, -1.0, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);

  // 10. « Le soir même, toute la ville a craqué. » — nuit : dans chaque chambre, on dort sur un Nuvely (coupes rapides)
  const n0 = deb('r9'), n4 = deb('r10'), q = (n4 - n0) / 4;
  const nuit = (w, i, t) => { raz(w, t); chambre(w, i, true); };
  const camLit = (cam, i, k = 0) => camSet(cam, RX[i] + .1 - k * .15, 2.15, .35 - k * .15, RX[i] - 1.2, .9, -1.5, 38);
  plan(n0, n0 + q, 'nuit_ines', (w, lt, t, cam) => { nuit(w, 0, t); auLit(w, w.C.ines, 0, t, w.NN[0]); camLit(cam, 0, lt); }, (lt) => <Heure txt="23:30" k={p(lt, 0, .3)} y={420} />);
  plan(n0 + q, n0 + 2 * q, 'nuit_albert', (w, lt, t, cam) => { nuit(w, 1, t); auLit(w, w.C.albert, 1, t, w.NN[1], 1); camLit(cam, 1, lt); });
  plan(n0 + 2 * q, n0 + 3 * q, 'nuit_foule', (w, lt, t, cam) => { nuit(w, 2, t); auLit(w, w.C.foule[1], 2, t, w.NN[2], 2); chatA(w.C.chats[2], RX[2] - 1.2 + .5, .82, .1, -.5, 'dort', t, 2); camLit(cam, 2, lt); });
  plan(n0 + 3 * q, n4, 'nuit_chats', (w, lt, t, cam) => { nuit(w, 3, t); const R = w.CH[3], x = RX[3] + R.lit.x; [w.NN[3], w.NN[4]].forEach((n, i) => { n.visible = true; n.scale.setScalar(.32); n.position.set(x - .35 + i * .7, .66, -1.0 + i * .2); n.rotation.y = .3 - i * .5; });
    chatA(w.C.chats[0], x - .35, .82, -1.0, .3, 'dort', t, 0); chatA(w.C.chats[1], x + .35, .82, -.8, -.4, 'dort', t, 1); camSet(cam, x + .6, 1.6, .5, x, .85, -.9, 36); },
    (lt) => <><Ono txt="Zzz" x={620} y={640} k={p(lt, 0, 1.4)} taille={150} /><Ono txt="Zzz" x={780} y={520} k={p(lt, .2, 1.6)} taille={110} /></>);

  // 11. « Et au réveil… c'est plus la même ville. » — Inès se lève d'un bond, puis TOUTE LA VILLE DANSE (drop)
  plan(n4, fin('r10'), 'reveil_forme', (w, lt, t, cam, d) => { raz(w, t); chambre(w, 0, false); const R = w.CH[0], c = w.C.ines; w.NN[0].visible = true; w.NN[0].position.set(RX[0] + R.lit.x, .64, -1.85);
    if (lt < d * .45) { auLit(w, c, 0, t, null); } else { const k = back(cl((lt - d * .45) / .4)); c.g.visible = true; c.g.rotation.set(0, 0, 0); c.g.position.set(RX[0] + .3, 0, -.2 + k * .3); pose(c, 'brandit', t); expr(c, 'joie'); cligne(c, t); }
    R.reveil('07:00', true); camSet(cam, RX[0] + .4, 1.9, 3.4, RX[0] - .3, 1.4, -.6, 40); }, (lt, t, d) => <><Heure txt="07:00" k={p(lt, 0, .3)} y={420} /><Ono txt="EN FORME !" x={540} y={600} k={p(lt, d * .5, d + .3)} taille={150} /></>);
  const f10 = fin('r10'), mid = f10 + (deb('r11') - f10) / 2;
  const fete = (w, t, recule = 0) => { raz(w, t); ville(w, 'jour'); const L = [w.C.ines, w.C.albert, ...w.C.foule];
    L.forEach((c, i) => { const r = Math.floor(i / 5), x = -6 + (i % 5) * 3 + (r % 2) * 1.5, z = 3 + r * 2.6 - recule; danseur(c, x, z, 0, t * 30 + i * 37, i % 3 ? 'joie' : 'malin', { ex: 1.3, twerk: [-1, -1] }); cligne(c, t, i); });
    danseur(w.C.kai, SX, SZ, 0, 24 + ((t * 30) % 40), 'joie'); w.C.kai.g.position.y = SY; w.sp.intensity = 30;
    w.C.chats.forEach((c, i) => { chatA(c, -5 + i * 3.4, 0, 9.5 - recule, (i - 1.5) * .3, 'assis', t, i, 'ouvert'); c.g.position.y = Math.abs(Math.sin(t * 5.2 + i)) * .22; }); };
  plan(f10, mid, 'fete_large', (w, lt, t, cam) => { fete(w, t); camSet(cam, 0, 6.5 - lt * 2, 19, -.5, 1.4, 5, 42); }, (lt) => <><Flash k={1 - lt * 5} /><Ono txt="DROP !" x={540} y={560} k={p(lt, 0, .8)} taille={200} /></>);
  plan(mid, deb('r11'), 'fete_proche', (w, lt, t, cam) => { fete(w, t); const a = Math.PI + .4 - lt * .6; camSet(cam, SX + Math.sin(a) * 4.5, 1.1, SZ + Math.cos(a) * 4.5, SX, 1.2, SZ, 42); });

  // 12. Prix : le Nuvely flotte au-dessus de la scène, Kaï danse, la ville danse derrière
  plan(deb('r11'), tl.duree + 1, 'prix', (w, lt, t, cam) => { fete(w, t, 5); const k = w.C.kai; poser(k, SX, SZ + .6, 0, SY); pose(k, 'pouce', t); parle(k, 'kai', t, 'malin');
    w.NH.visible = true; w.NH.scale.setScalar(.45); w.NH.position.set(SX + 1.0, 2.35 + Math.sin(t * 2.5) * .05, SZ + 1.0); w.NH.rotation.set(.55, lt * .5, 0);
    camSet(cam, SX + .3, 2.6, SZ + 6.4 - eo(p(lt, 0, 1.2)) * .6, SX + .3, 1.85, SZ, 40); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

// @ts-nocheck
// PUB « Tout le monde est fatigué » — style « blocs » au rendu propre (vidéos de référence de Dylan).
// Kaï danse 3,4 s sur la scène de la place → toute la ville se réveille fatiguée, même les chats → sauf Kaï → Nuvely → toute la ville danse.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, back, rnd } from '../../moteur/outils3d';
import { creerVille } from '../../decors/ville';
import { creerAmbiance } from '../../moteur/ambiance';
import { castingBlocs } from '../../personnages/castingBlocs';
import { pose, poser, danse, expr, bouche as bouger, poseChat, pm } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash, Heure } from '../../habillage/Habillage';
import D from '../../../public/danses/danse1.json';

const SX = -4.5, SZ = 7, SY = .12; // la scène ronde de la place
const NS = .4; // échelle du Nuvely à côté des avatars (60 cm)
function construire(s: T.Scene) {
  STYLE.propre = true; const A = creerAmbiance(s), V = creerVille(s), C = castingBlocs(s);
  const NH = makeNuvely(.6); s.add(NH); // Nuvely « héros » des plans produit
  const NN = Array.from({ length: 14 }, () => { const n = makeNuvely(NS); s.add(n); return n; }); // un Nuvely pour chaque dormeur
  // accessoires : tasse d'Inès, oreiller plat de M. Albert
  const tasse = new T.Mesh(new T.CylinderGeometry(.07, .06, .14, 16), pm(0xf6efe0)); tasse.position.set(0, -.08, .12); C.ines.bras[1].main.add(tasse);
  const crepe = new T.Mesh(new T.BoxGeometry(.8, .04, .45), pm(0xe9e4da)); crepe.position.set(0, .2, .42); C.albert.torse.add(crepe); crepe.visible = false;
  return { A, V, C, NH, NN, tasse, crepe };
}
const TOUS = (C) => [C.kai, C.kaiPyj, C.ines, C.albert, ...C.foule];
function raz(w, t) { const { C, NH, NN, V, crepe } = w; TOUS(C).forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); });
  C.chats.forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); c.yeux = 'fatigue'; }); NH.visible = false; NH.rotation.set(0, 0, 0); NN.forEach((n) => (n.visible = false)); crepe.visible = false; V.animer(t); }
const ville = (w, k = 'matin') => { w.A.set(k, [0, 0, 0]); w.A.ville(w.V, k); };
const F = (t, off = 0) => ((t * 30 + off) % 590 + 590) % 590; // image de la danse (boucle)
const danseur = (c, x, z, ry, t, off = 0, ex = 'joie') => { poser(c, x, z, ry); danse(c, D, F(t, off)); expr(c, ex); };
const chatA = (C, x, y, z, ry, k, t, ph = 0) => { C.g.visible = true; C.g.position.set(x, y, z); C.g.rotation.set(0, ry, 0); poseChat(C, k, t, ph); };
// un dormeur allongé sur le dos, la tête sur son Nuvely
function dodo(c, n, x, z, t, ph = 0) { c.g.visible = true; pose(c, 'debout', 0); expr(c, 'dort'); c.g.position.set(x, .14, z); c.g.rotation.set(-Math.PI / 2 + .1, 0, 0);
  c.torse.position.y = .1 + Math.sin(t * 2 + ph) * .01; n.visible = true; n.position.set(x, 0, z - 2.0 * (c.o.taille || 1)); n.rotation.set(0, 0, 0); }

export const Ep02: React.FC = () => <Episode id="ep02" propre construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex) => { expr(c, ex); if (voix(qui, t) > 0) bouger(c, voix(qui, t)); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const r1 = deb('r1');

  // 0. HOOK — Kaï danse 3,4 s sur la scène (2 plans), la ville fatiguée le regarde
  const bad = (w, t) => { const F_ = w.C.foule; poser(F_[0], SX - 3.2, SZ - 2.2, .6); pose(F_[0], 'affale', t); expr(F_[0], 'zombie');
    poser(F_[1], SX + 3.4, SZ - 2.6, -.5); pose(F_[1], 'tasse', t, 1); expr(F_[1], 'fatigue'); poser(F_[2], SX + 1.5, SZ - 4.5, -.2); pose(F_[2], 'baille', t); expr(F_[2], 'baille'); };
  plan(0, 1.75, 'danse_large', (w, lt, t, cam) => { raz(w, t); ville(w); w.V.heure(7, 2); danseur(w.C.kai, SX, SZ, 0, t, 0, 'malin'); w.C.kai.g.position.y = SY; bad(w, t);
    const k = eo(p(lt, 0, 1.75)); camSet(cam, SX + 1.5 - k * 1.5, 1.8, SZ + 8.5 - k * 1.2, SX, 1.5, SZ, 40); },
    (lt) => <Hook lignes={['POV : t’es le seul', 'qui dort bien en ville']} k={p(lt, 0, .25)} />);
  plan(1.75, r1, 'danse_orbite', (w, lt, t, cam) => { raz(w, t); ville(w); danseur(w.C.kai, SX, SZ, 0, t, 0, 'malin'); w.C.kai.g.position.y = SY; bad(w, t);
    const a = -.7 + lt * .5; camSet(cam, SX + Math.sin(a) * 5.4, 1.5, SZ + Math.cos(a) * 5.4, SX, 1.45, SZ, 40); },
    (lt) => <Hook lignes={['POV : t’es le seul', 'qui dort bien en ville']} k={1} />);

  // 1. « Dans cette ville, tout le monde se réveille fatigué… » — zombies sur la place, puis gros plan bâillement
  const m1 = mot('r1', 4);
  plan(r1, m1, 'zombies', (w, lt, t, cam, d) => { raz(w, t); ville(w); w.V.heure(7, 0);
    w.C.foule.slice(0, 6).forEach((c, i) => { const s = i % 2 ? 1 : -1; poser(c, s * (6 - (lt * .55 + i * .9) % 12), 2.5 + i * 1.1, s * Math.PI / 2); pose(c, 'zombie', t, i); expr(c, 'zombie'); });
    const k = eio(p(lt, 0, d)); camSet(cam, 0, 3.4 - k * .8, 16.5, 0, 1.6, 4, 40); },
    (lt) => <Heure txt="07:00" k={p(lt, 0, .3)} y={420} />);
  plan(m1, fin('r1') + .1, 'baille', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.foule[3], c2 = w.C.foule[6]; poser(c, 2, 5, -.3); pose(c, 'baille', t); expr(c, 'baille'); poser(c2, 3.4, 4.2, -.6); pose(c2, 'tasse', t); expr(c2, 'zombie');
    camSet(cam, .6, 2.0, 9.3 - lt * .3, 2.5, 1.7, 4.6, 40); }, (lt) => <Ono txt="HAAAA…" x={560} y={560} k={p(lt, .1, 1.2)} taille={150} />);

  // 2. « Même les chats. » — chat qui bâille sur la fontaine, puis chat qui glisse en dormant
  const c2 = deb('r2') + .55;
  plan(fin('r1') + .1, c2, 'chat_baille', (w, lt, t, cam) => { raz(w, t); ville(w); chatA(w.C.chats[0], 0, .72, 1.6, 0, lt > .25 ? 'baille' : 'couche', t);
    chatA(w.C.chats[2], -.8, .72, 1.5, .3, 'dort', t, 2); camSet(cam, -.3, 1.75, 3.9, -.4, .9, 1.6, 36); });
  plan(c2, deb('r3'), 'chat_glisse', (w, lt, t, cam, d) => { raz(w, t); ville(w); const g = cl01((lt - (d - .75)) / .45), C1 = w.C.chats[1];
    chatA(C1, .4, .72 - g * g * .72, 1.55 + g * .5, -.3, 'dort', t, 1); C1.g.rotation.z = g * 1.3; chatA(w.C.chats[3], -.5, .72, 1.5, .2, 'dort', t, 3);
    camSet(cam, 0, 1.75, 4.0, 0, .8, 1.7, 38); },
    (lt, t, d) => <><Ono txt="Zzz" x={640} y={700} k={p(lt, 0, d - .7)} taille={150} col="#FFE135" /><Ono txt="PLOP" x={540} y={1400} k={p(lt, d - .3, d + .5)} taille={180} rot={8} /></>);

  // 3. Inès : « Trois cafés… et j'ai toujours sommeil. »
  plan(deb('r3'), deb('r4') - .05, 'ines', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.ines; poser(c, 13.2, -4.2, -1.0); pose(c, 'tasse', t); parle(c, 'ines', t, lt > 1.6 ? 'baille' : 'fatigue');
    camSet(cam, 9.9 + lt * .15, 2.1, -1.2, 13.0, 1.8, -4.1, 38); }, (lt) => <Ono txt="☕×3" x={760} y={560} k={p(lt, .2, 1.4)} taille={140} />);

  // 4. M. Albert : « Mon oreiller est plus plat qu'une crêpe. » (il le tient, tout plat)
  plan(deb('r4') - .05, deb('r5'), 'albert', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.albert; poser(c, -13.2, -4.2, 1.0); pose(c, 'tient', t); w.crepe.visible = true; w.crepe.rotation.z = Math.sin(t * 9) * .12;
    parle(c, 'albert', t, 'fatigue'); camSet(cam, -9.9 - lt * .15, 2.1, -1.2, -13.0, 1.75, -4.1, 38); }, (lt) => <Ono txt="PLAT" x={540} y={1450} k={p(lt, .9, 1.6)} taille={190} rot={6} />);

  // 5. « Tous… sauf Kaï. » — les zombies, puis Kaï débarque en dansant (flash)
  const s5 = mot('r5', 1) - .05;
  plan(deb('r5'), s5, 'tous', (w, lt, t, cam) => { raz(w, t); ville(w); w.C.foule.forEach((c, i) => { poser(c, -5 + (i % 5) * 2.4 + rnd(i) * .5, 3 + Math.floor(i / 5) * 2.2, rnd(i * 3) - .5); pose(c, ['zombie', 'affale', 'baille', 'tasse', 'dort_debout'][i % 5], t, i); expr(c, ['zombie', 'fatigue', 'baille', 'zombie', 'dort'][i % 5]); });
    w.C.ines.g.visible = false; camSet(cam, 0, 2.6, 14.5 - lt * .4, 0, 1.5, 4, 40); });
  plan(s5, deb('r6'), 'sauf_kai', (w, lt, t, cam) => { raz(w, t); ville(w); w.C.foule.slice(0, 4).forEach((c, i) => { poser(c, [-2.4, 2.4, -3.6, 3.6][i], [4, 4.3, 2.4, 2.6][i], [.9, -.9, .7, -.7][i]); pose(c, 'debout', t, i); expr(c, 'choc'); });
    danseur(w.C.kai, 0, 4.8 + lt * .6, 0, t, 110, 'joie'); camSet(cam, 0, 1.9, 11.5 - lt * .6, 0, 1.5, 4.5, 40); },
    (lt) => <><Flash k={1 - lt * 6} /><Ono txt="?!" x={800} y={600} k={p(lt, .05, .5)} taille={220} /><Vitesse k={.35} cy={820} /></>);

  // 6. Inès : « Mais c'est quoi ton secret ? »
  plan(deb('r6'), deb('r7'), 'secret', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.ines; poser(c, 1.0, 5, -.5); pose(c, 'hanches', t); parle(c, 'ines', t, 'choc');
    danseur(w.C.kai, -1.0, 4.6, .4, t, 140, 'joie'); camSet(cam, .4, 1.95, 10.2, 0, 1.6, 4.8, 40); });

  // 7. Kaï : « Je dors sur un Nuvely. » (pouce, sourire malin)
  plan(deb('r7'), deb('r8'), 'kai', (w, lt, t, cam) => { raz(w, t); ville(w); const c = w.C.kai; poser(c, -1.0, 4.6, .35); pose(c, 'pouce', t); parle(c, 'kai', t, 'malin');
    camSet(cam, .7 - lt * .2, 2.0, 8.4, -.9, 1.85, 4.6, 38); }, (lt) => <Ono txt="✨" x={820} y={620} k={p(lt, .3, 1.2)} taille={150} />);

  // 8. Plans produit (1 à 2 s chacun) au-dessus de la scène
  const pr = [deb('r8'), mot('r8', 2), mot('r8', 4), deb('r9') - .05];
  const prod = (w, t) => { raz(w, t); ville(w, 'jour'); w.NH.visible = true; w.NH.position.set(SX, 2.2 + Math.sin(t * 3) * .04, SZ); };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 + .15 + lt * .2; camSet(cam, SX + .02, 6.2 - lt * .4, SZ + .9, SX, 2.2, SZ, 36); }, (lt) => <Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 - .35; camSet(cam, SX + 1.2 - lt * .3, 3.9, SZ + 2.6, SX, 2.3, SZ, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = -.45 + lt * .2; camSet(cam, SX + 1.4, 2.45, SZ + 2.9 - lt * .2, SX, 2.3, SZ, 36); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);

  // 9. « Le soir même, toute la ville a craqué. » — tout le monde dort sur la place, chats compris
  const n9 = mot('r9', 3);
  const dortoir = (w, t) => { raz(w, t); ville(w, 'nuit'); w.V.heure(23, 30); const L = [w.C.ines, w.C.albert, ...w.C.foule.slice(0, 8)];
    L.forEach((c, i) => dodo(c, w.NN[i], -6.8 + (i % 5) * 2.4 + 2.2, 5.2 + Math.floor(i / 5) * 3.1, t, i));
    w.C.chats.forEach((c, i) => { const n = w.NN[10 + i]; n.visible = true; const x = -5.6 + i * 3.1, z = 9.6; n.position.set(x, 0, z); n.scale.setScalar(.32); n.rotation.y = .4; chatA(c, x, .14, z, .4, 'dort', t, i); }); };
  plan(deb('r9'), n9, 'dortoir', (w, lt, t, cam, d) => { dortoir(w, t); const k = eio(p(lt, 0, d)); camSet(cam, 0, 9.5 - k * 1.5, 13.8, 0, 0, 5.8, 42); });
  plan(n9, deb('r10'), 'dortoir_chat', (w, lt, t, cam) => { dortoir(w, t); camSet(cam, -2.4 + lt * .2, 1.7, 12.4, -2.5, .25, 9.6, 36); },
    (lt) => <><Ono txt="Zzz" x={620} y={640} k={p(lt, 0, 2.4)} taille={170} /><Ono txt="Zzz" x={760} y={500} k={p(lt, .4, 2.6)} taille={120} /></>);

  // 10. « Et au réveil… c'est plus la même ville. » — lever de soleil, puis TOUTE LA VILLE DANSE (drop)
  plan(deb('r10'), fin('r10'), 'reveil', (w, lt, t, cam, d) => { raz(w, t); ville(w, 'matin'); w.V.heure(7, 0); const k = eio(p(lt, 0, d));
    [w.C.ines, w.C.albert, ...w.C.foule.slice(0, 4)].forEach((c, i) => { poser(c, -5 + i * 2, 4 + (i % 2) * 1.2, 0); pose(c, lt > .9 ? 'brandit' : 'baille', t, i); expr(c, lt > .9 ? 'joie' : 'baille'); });
    camSet(cam, 0, 7 - k * 4.6, 15, 0, 6 - k * 4.4, 3, 40); }, (lt) => <Heure txt="07:00" k={p(lt, 0, .3)} y={420} />);
  const f10 = fin('r10'), mid = f10 + (deb('r11') - f10) / 2;
  const fete = (w, t) => { raz(w, t); ville(w, 'jour'); const L = [w.C.kai, w.C.ines, w.C.albert, ...w.C.foule];
    L.forEach((c, i) => { const r = Math.floor(i / 5), x = -6 + (i % 5) * 3 + (r % 2) * 1.5, z = 3 + r * 2.6; danseur(c, x, z, 0, t, 0, i % 3 ? 'joie' : 'malin'); });
    w.C.kai.g.position.set(SX, SY, SZ);
    w.C.chats.forEach((c, i) => { chatA(c, -5 + i * 3.4, 0, 9.5, (i - 1.5) * .3, 'assis', t, i); c.yeux = 'ouvert'; c.expr('ouvert'); c.g.position.y = Math.abs(Math.sin(t * 5.2 + i)) * .25; }); };
  plan(f10, mid, 'fete_large', (w, lt, t, cam) => { fete(w, t); camSet(cam, 0, 6.5 - lt * 2, 19, -.5, 1.4, 5, 42); }, (lt) => <><Flash k={1 - lt * 5} /><Ono txt="DROP !" x={540} y={560} k={p(lt, 0, .8)} taille={200} /></>);
  plan(mid, deb('r11'), 'fete_proche', (w, lt, t, cam) => { fete(w, t); const a = .5 - lt * .6; camSet(cam, -1.5 + Math.sin(a) * 6.5, 1.8, 5.5 + Math.cos(a) * 6.5, -1.5, 1.5, 4.5, 40); });

  // 11. Prix : le Nuvely flotte au-dessus de la scène, Kaï danse, la ville danse derrière
  plan(deb('r11'), tl.duree + 1, 'prix', (w, lt, t, cam) => { fete(w, t); [w.C.ines, w.C.albert, ...w.C.foule].forEach((c) => (c.g.position.z -= 5)); w.C.chats.forEach((c) => (c.g.position.z -= 4)); w.NH.visible = true; w.NH.scale.setScalar(.6); w.NH.position.set(SX, 3.0 + Math.sin(t * 2.5) * .06, SZ + 1.2); w.NH.rotation.set(.55, lt * .5, 0);
    camSet(cam, SX, 4.0, SZ + 9.2 - eo(p(lt, 0, 1.2)) * .8, SX, 2.3, SZ, 40); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;
function cl01(x) { return Math.max(0, Math.min(1, x)); }

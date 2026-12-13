// @ts-nocheck
// PUB « Les deux rivaux de la vallée » — style ANIME, univers ninja ORIGINAL (noms, tenues, statues et technique inventés).
// HOOK : Daiki bondit de la statue en hurlant « AKIRAAA ! » → Akira répond « DAIKIII ! » → choc au-dessus de la cascade →
// « Tch. Tu es toujours aussi faible » → « Je n'abandonne jamais ! » → « ORBE TOURBILLON ! » → Akira traverse toute la vallée →
// « Oh non… reviens, Akira ! Nooon ! » → le Nuvely arrive et le rattrape → il s'endort → « J'ai bien dormi… c'était quoi ce truc ? » → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerVallee } from '../../decors/vallee';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { tenirNuvely, dormirSur } from '../../accessoires/dodo';
import { Hook, Ono, Puce, CartePrix, Vitesse } from '../../habillage/Habillage';

function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); const V = creerVallee(s), C = castingGenre(s, 'rivaux');
  const NH = makeNuvely(.5); s.add(NH);
  // orbe tourbillon : noyau blanc + halo bleu + anneaux qui tournent
  const SP = new T.Group(); s.add(SP); const lm = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false, depthWrite: o >= 1 });
  SP.add(new T.Mesh(new T.SphereGeometry(.16, 24, 16), lm(0xffffff))); SP.add(new T.Mesh(new T.SphereGeometry(.3, 24, 16), lm(0x6ad8ff, .5)));
  const anneaux = [0, 1, 2, 3].map((i) => { const r = new T.Mesh(new T.TorusGeometry(.24 + i * .03, .018, 6, 40), lm([0xffffff, 0x9ae8ff, 0x4ac0ff, 0xffffff][i], .85)); SP.add(r); return r; });
  // onde de choc du clash
  const onde = new T.Mesh(new T.TorusGeometry(1, .08, 8, 48), lm(0xfff2b0, .8)); s.add(onde);
  const cle = new T.SpotLight(0xffffff, 0, 14, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 8, 1.4); s.add(face);
  return { A, V, C, NH, SP, anneaux, onde, cle, face };
}
function raz(w, t, cible = [0, 20, -10]) { const C = w.C; [C.daiki, C.akira].forEach((c) => { c.g.visible = false; c.g.rotation.order = 'XYZ'; c.g.rotation.set(0, 0, 0); c.g.scale.setScalar(c.S); c.tete.quaternion.identity(); });
  w.SP.visible = false; w.onde.visible = false; w.NH.visible = false; w.NH.rotation.order = 'XYZ'; w.NH.rotation.set(0, 0, 0); w.NH.scale.setScalar(.5);
  w.cle.intensity = 0; w.face.intensity = 0; w.V.animer(t); w.A.set('golden', cible); }
const faceSur = (w, x, y, z, i = 6, c = 0xfff0e0) => { w.face.position.set(x, y, z); w.face.intensity = i; w.face.color.set(c); };
const C0 = new T.Vector3(0, 31, -10); // point du clash, au-dessus de la rivière, entre les deux statues
const L3 = (a, b, k) => a.clone().lerp(b, k);
const orbe = (w, c, t, sc = .8) => { c.g.updateMatrixWorld(true); const hp = new T.Vector3(); c.bras[1].main.getWorldPosition(hp); w.SP.visible = true; w.SP.position.copy(hp); w.SP.scale.setScalar(sc + Math.sin(t * 30) * .05);
  w.anneaux.forEach((r, i) => r.rotation.set(t * (9 + i * 3), t * (6 + i * 4), i)); };
// Akira endormi sur la rive, la tête sur le Nuvely (posé à plat, en travers — règles de accessoires/dodo.ts)
const AT = { x: 14.5, z: 36 };
const dodo = (w, ex = 'dort', sol = .5) => { const a = w.C.akira; pose(a, 'debout', 0); expr(a, ex); return dormirSur(w.NH, a, { x: AT.x, z: AT.z, ry: Math.PI / 2, sol, tourne: -.3 }); };

export const Ep12: React.FC = () => <Episode id="ep12" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Rivaux depuis 3 jours…', '… et ça finit sur ÇA'];
  const tA = () => w0.V.teteA, tB = () => w0.V.teteB; let w0;
  const surA = (w, c, ry, k = 'debout', t = 0) => { const v = w.V.teteA; poser(c, v.x, v.z, ry, v.y); pose(c, k, t); };
  const surB = (w, c, ry, k = 'debout', t = 0) => { const v = w.V.teteB; poser(c, v.x, v.z, ry, v.y); pose(c, k, t); };

  // 0. HOOK — Daiki bondit du haut de la statue en hurlant « AKIRAAA ! »
  plan(0, deb('r1') - .08, 'hook', (w, lt, t, cam, d) => { w0 = w; raz(w, t); const dk = w.C.daiki, e = eo(p(lt, 0, 1.3)); const a = w.V.teteA;
    poser(dk, a.x + e * 6, a.z, Math.PI / 2 - .5, a.y + Math.sin(e * Math.PI * .8) * 3); pose(dk, 'saut', t); parle(dk, 'daiki', t, 'colere'); const q = dk.g.position;
    faceSur(w, q.x + 2, q.y + 2, q.z + 3, 8); camSet(cam, q.x + 2.2, q.y + 1.0, q.z + 3.6, q.x - .2, q.y + 1.2, q.z, 50); },
    (lt) => <><Hook lignes={HOOK} k={1} /><Vitesse k={.7} cy={900} /></>);
  // 1. « DAIKIII ! » — Akira bondit de l'autre statue
  plan(deb('r1') - .08, deb('r2') - .1, 'akira', (w, lt, t, cam, d) => { raz(w, t); const ak = w.C.akira, e = eo(p(lt, 0, .6)); const b = w.V.teteB;
    poser(ak, b.x - e * 4, b.z, -Math.PI / 2 + .5, b.y + Math.sin(e * Math.PI * .8) * 2.5); pose(ak, 'saut', t); parle(ak, 'akira', t, 'colere'); const q = ak.g.position;
    faceSur(w, q.x - 2, q.y + 2, q.z + 3, 8); camSet(cam, q.x - 2.2, q.y + 1.0, q.z + 3.6, q.x + .2, q.y + 1.2, q.z, 50); },
    (lt) => <><Hook lignes={HOOK} k={1} /><Vitesse k={.7} cy={900} /></>);
  // 2. « Dans la vallée des deux statues… » — grand plan : la cascade, les deux statues, et les deux rivaux qui s'entrechoquent au milieu
  const r2b = mot('r2', 6) - .05;
  plan(deb('r2') - .1, r2b, 'vallee', (w, lt, t, cam, d) => { raz(w, t); const dk = w.C.daiki, ak = w.C.akira; const ph = (lt * 1.6) % 1, k = Math.abs(Math.cos(ph * Math.PI));
    poser(dk, -1.2 - k * 3.5, C0.z, Math.PI / 2, C0.y + Math.sin(lt * 3) * .5); pose(dk, 'lance', t); expr(dk, 'colere'); poser(ak, 1.2 + k * 3.5, C0.z, -Math.PI / 2, C0.y - Math.sin(lt * 3) * .5); pose(ak, 'lance', t); expr(ak, 'colere');
    w.onde.visible = k < .35; w.onde.position.copy(C0).add(new T.Vector3(0, 1, 0)); w.onde.rotation.set(0, 0, 0); w.onde.scale.setScalar(1 + (.35 - k) * 8);
    const e = eio(p(lt, 0, d)); camSet(cam, 0, 46 - e * 14, 52 - e * 14, 0, 26 + e * 3, -12, 50); },
    (lt) => <Puce txt="La vallée des deux statues" y={1300} k={1} />);
  plan(r2b, deb('r3') - .1, 'clash', (w, lt, t, cam, d) => { raz(w, t); const dk = w.C.daiki, ak = w.C.akira; const ph = (lt * 2.2) % 1, k = Math.abs(Math.cos(ph * Math.PI));
    poser(dk, -.55 - k * 1.4, C0.z, Math.PI / 2, C0.y); pose(dk, 'lance', t); expr(dk, 'colere'); poser(ak, .55 + k * 1.4, C0.z, -Math.PI / 2, C0.y); pose(ak, 'lance', t); expr(ak, 'determine');
    w.onde.visible = k < .4; w.onde.position.copy(C0).add(new T.Vector3(0, 1.3, 0)); w.onde.rotation.set(0, 0, 0); w.onde.scale.setScalar(.5 + (.4 - k) * 5);
    faceSur(w, 0, C0.y + 2, C0.z + 4, 8); camSet(cam, sh(t * 4, .08), C0.y + 1.2, C0.z + 7.5, 0, C0.y + 1.1, C0.z, 48); },
    (lt) => <><Ono txt="CLASH !" x={540} y={560} k={(lt % .45) / .45} taille={170} /><Puce txt="Depuis 3 jours !" y={1300} k={1} /></>);
  // 3. « Tch. Tu es toujours aussi faible, Daiki. » — Akira, debout sur la tête de sa statue, hautain ; puis Daiki à genoux sur l'autre, essoufflé
  const r3b = mot('r3', 3) - .05;
  plan(deb('r3') - .1, r3b, 'tch', (w, lt, t, cam) => { raz(w, t); const ak = w.C.akira; surB(w, ak, -Math.PI / 2 + .35, 'hanches', t); parle(ak, 'akira', t, 'malin'); const v = w.V.teteB;
    faceSur(w, v.x - 2.5, v.y + 2.2, v.z + 2, 7); camSet(cam, v.x - 4.4, v.y + 1.6, v.z + 2.4, v.x, v.y + 1.75, v.z, 44); }, (lt) => <Ono txt="Tch." x={780} y={560} k={lt / .6} taille={150} />);
  plan(r3b, deb('r4') - .1, 'genou', (w, lt, t, cam) => { raz(w, t); const dk = w.C.daiki; surA(w, dk, Math.PI / 2 - .35, 'garde', t); expr(dk, 'fatigue'); cligne(dk, t); const v = w.V.teteA;
    const ak = w.C.akira; surB(w, ak, -Math.PI / 2, 'hanches', t); parle(ak, 'akira', t, 'malin');
    faceSur(w, v.x + 2.5, v.y + 2, v.z + 2, 7); camSet(cam, v.x + 4.2, v.y + .9, v.z + 2.2, v.x, v.y + 1.2, v.z, 46); }, (lt) => <Puce txt="Naruto, à bout de forces" y={1300} k={1} />);
  // 4. « Je n'abandonne jamais ! Jamais ! » — il se relève, poing serré, contre-plongée
  plan(deb('r4') - .1, deb('r5') - .1, 'jamais', (w, lt, t, cam) => { raz(w, t); const dk = w.C.daiki; surA(w, dk, Math.PI / 2 - .3, lt < .3 ? 'genou' : 'garde', t); parle(dk, 'daiki', t, 'determine'); const v = w.V.teteA;
    faceSur(w, v.x + 2, v.y + 1.5, v.z + 2, 8); camSet(cam, v.x + 3.6 + sh(t, .04), v.y + .9, v.z + 1.9, v.x, v.y + 1.6, v.z, 46); }, (lt) => <><Vitesse k={.5} cy={760} /><Puce txt="Il n'abandonne JAMAIS" y={1300} k={1} /></>);
  // 5. « ORBE TOURBILLON ! » — la boule d'énergie tourbillonne dans sa main, il fonce
  plan(deb('r5') - .1, deb('r6') - .1, 'orbe', (w, lt, t, cam, d) => { raz(w, t); const dk = w.C.daiki; const a = w.V.teteA, e = eo(p(lt, 0, d));
    poser(dk, a.x + 1 + e * 5, a.z, Math.PI / 2, a.y + e * 1.5); pose(dk, 'lance', t); parle(dk, 'daiki', t, 'colere'); orbe(w, dk, t, .9); const q = dk.g.position;
    faceSur(w, q.x + 2, q.y + 1.5, q.z + 1.6, 6, 0xbff0ff); camSet(cam, q.x + 2.6, q.y + 1.4, q.z + 2.4, q.x + .3, q.y + 1.3, q.z, 46); }, (lt) => <Vitesse k={.9} cy={900} col="#0a3a5a" />);
  // 6. impact → Akira est projeté au loin ; « Oh non… Reviens, Akira ! Nooon ! » — Daiki tend la main, la cascade derrière lui
  const r6a = deb('r6') + .35;
  plan(deb('r6') - .1, r6a, 'impact', (w, lt, t, cam) => { raz(w, t); const dk = w.C.daiki, ak = w.C.akira; poser(dk, -1.4, C0.z, Math.PI / 2, C0.y); pose(dk, 'lance', t); expr(dk, 'colere'); orbe(w, dk, t, 2.2);
    const e = eo(p(lt, .05, .45)); poser(ak, .7 + e * 6, C0.z + e * 3, -Math.PI / 2, C0.y + e * 2); pose(ak, 'choc', t); expr(ak, 'choc'); ak.g.rotation.z = -e * 1.2;
    camSet(cam, 0, C0.y + 1.3, C0.z + 7, .5, C0.y + 1.2, C0.z, 48); }, (lt) => <Ono txt="BOUM !" x={540} y={640} k={lt / .4} taille={220} />);
  plan(r6a, deb('r7') - .1, 'nooon', (w, lt, t, cam) => { raz(w, t, [0, 0, -40]); const dk = w.C.daiki; const v = w.V.teteA; poser(dk, v.x, v.z, .25, v.y); pose(dk, 'pointe', t); parle(dk, 'daiki', t, 'choc');
    dk.bras[1].e.quaternion.setFromEuler(new T.Euler(-1.7, 0, -.1)); // le bras tendu vers Akira qui s'éloigne
    const ak = w.C.akira, u = p(lt, 0, 2); poser(ak, v.x + 6 + u * 12, v.z + 6 + u * 30, 0, v.y - 2 - u * 6); pose(ak, 'choc', t); expr(ak, 'choc'); ak.g.rotation.z = t * 6;
    faceSur(w, v.x + 1.5, v.y + 2, v.z + 3.5, 8); camSet(cam, v.x + 1.6, v.y + 1.4, v.z + 4.0, v.x + .2, v.y + 1.5, v.z, 48); });
  // 7. « Akira traverse toute la vallée… » (travelling au-dessus de la rivière) « …et atterrit pile sur un Nuvely. » (le Nuvely arrive et le rattrape)
  const r7b = mot('r7', 5) - .05;
  plan(deb('r7') - .1, r7b, 'vol', (w, lt, t, cam, d) => { raz(w, t, [0, 0, 10]); const ak = w.C.akira, u = p(lt, 0, d); const z = -6 + u * 34, y = 22 - u * 14;
    poser(ak, 4 + u * 6, z, 0, y); pose(ak, 'choc', t); expr(ak, 'choc'); ak.g.rotation.set(Math.PI / 2 - .3, 0, t * 5);
    faceSur(w, ak.g.position.x - 2, y + 1, z + 2, 8); camSet(cam, ak.g.position.x - 2.5, y + 2.5, z - 6.5, ak.g.position.x + 1, y - 1, z + 6, 50); }, (lt) => <Vitesse k={.9} cy={900} />);
  plan(r7b, deb('r8') - .1, 'rattrape', (w, lt, t, cam, d) => { raz(w, t, [AT.x, 0, AT.z]); const ak = w.C.akira;
    const un = eo(p(lt, 0, .7)), ua = p(lt, .5, 1.05);
    dodo(w, ua >= 1 ? 'dort' : 'choc'); const fN = w.NH.position.clone(), fA = ak.g.position.clone();
    if (un < 1) { w.NH.position.set(fN.x - 14 * (1 - un), fN.y + 6 * (1 - un) * (1 - un), fN.z - 6 * (1 - un)); w.NH.rotation.z = (1 - un) * 3; } // le Nuvely file se placer
    if (ua < 1) { ak.g.position.set(fA.x + 4 * (1 - ua), fA.y + 9 * (1 - ua), fA.z - 8 * (1 - ua)); ak.g.visible = lt > .5; }
    else ak.g.position.y = fA.y + Math.max(0, Math.sin((lt - 1.05) * 14) * .15 * Math.exp(-(lt - 1.05) * 4));
    w.cle.position.set(AT.x + 3, 6, AT.z + 4); w.cle.target.position.set(AT.x, .6, AT.z); w.cle.intensity = 5; faceSur(w, AT.x + 1.5, 3, AT.z + 3, 6);
    camSet(cam, AT.x + 1.6, 3.6, AT.z + 6.2, AT.x + .9, 1.0, AT.z, 48); },
    (lt) => <><Ono txt="SHHHK !" x={300} y={560} k={lt / .6} taille={120} /><Ono txt="BOING !" x={560} y={700} k={(lt - 1.05) / .8} taille={200} /></>);
  // 8. produit (1 à 2 s par plan) — la tête d'Akira sur le Nuvely
  const pr = [deb('r8') - .1, mot('r8', 2), mot('r8', 4), deb('r9') - .1];
  const prod = (w, t) => { raz(w, t, [AT.x, 0, AT.z]); dodo(w); w.cle.position.set(AT.x + 2, 4, AT.z + 3); w.cle.target.position.set(AT.x, .7, AT.z); w.cle.intensity = 6; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); camSet(cam, AT.x - .4, 3.8 - lt * .1, AT.z + 1.8, AT.x - .2, .6, AT.z, 42); }, () => <Puce txt="Forme papillon" y={1300} k={1} />);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); camSet(cam, AT.x - .6 - lt * .1, 2.0, AT.z + 3.0, AT.x - .2, .7, AT.z, 40); }, () => <Puce txt="Dessus matelassé" y={1300} k={1} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); camSet(cam, AT.x - 2.8, 1.3, AT.z + 1.2 + lt * .1, AT.x - .2, .7, AT.z, 40); }, () => <Puce txt="Côtés en maille" y={1300} k={1} />);
  // 9. « Trois jours sans dormir. Il s'endort en une seconde. » — Daiki atterrit à côté, bouche bée
  plan(deb('r9') - .1, deb('r10') - .15, 'dort', (w, lt, t, cam, d) => { raz(w, t, [AT.x, 0, AT.z]); dodo(w); const dk = w.C.daiki; const u = eo(p(lt, 0, .6));
    poser(dk, AT.x + 2.4, AT.z - .7, -.4, .5 + (1 - u) * 5); pose(dk, u < 1 ? 'saut' : 'hanches', t); expr(dk, 'choc'); cligne(dk, t);
    w.cle.position.set(AT.x + 3, 6, AT.z + 4); w.cle.target.position.set(AT.x, .6, AT.z); w.cle.intensity = 5; faceSur(w, AT.x + 1.5, 3, AT.z + 4, 6);
    const e = eio(p(lt, 0, d)); camSet(cam, AT.x + .9, 3.4 - e * .3, AT.z + 6.0 - e * .4, AT.x + 1.0, .9, AT.z, 48); },
    (lt) => <><Ono txt="Zzz…" x={380} y={600} k={p(lt, .2, 1.6)} taille={160} /><Puce txt="Endormi en 1 seconde" y={1300} k={1} /></>);
  // 10. « J'ai bien dormi… C'était quoi, ce truc ? » — Akira assis, le Nuvely sur les genoux, (presque) un sourire ; Daiki sidéré
  plan(deb('r10') - .15, deb('r11') - .1, 'reveil', (w, lt, t, cam) => { raz(w, t, [AT.x, 0, AT.z]); const ak = w.C.akira; poser(ak, AT.x, AT.z, .2, .5); pose(ak, 'assis', t); parle(ak, 'akira', t, 'joie');
    ak.g.updateMatrixWorld(true); w.NH.visible = true; w.NH.scale.setScalar(.3); w.NH.rotation.order = 'YXZ'; w.NH.rotation.set(1.35, .2, 0); w.NH.position.set(AT.x + .07, 1.12, AT.z + .42);
    const dk = w.C.daiki; poser(dk, AT.x - 1.0, AT.z + .9, .6); pose(dk, 'choc', t); expr(dk, 'choc');
    faceSur(w, AT.x + .5, 2.2, AT.z + 2.5, 7); camSet(cam, AT.x + .4, 1.7, AT.z + 3.4, AT.x - .3, 1.3, AT.z, 44); }, (lt) => <Ono txt="?!" x={820} y={420} k={(lt - .9) / .9} taille={180} />);
  // 11. prix — Daiki pouce levé, Akira bras croisés (sourire en coin), le Nuvely qui flotte, la vallée et la cascade derrière
  plan(deb('r11') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t, [AT.x, 0, AT.z]); const dk = w.C.daiki; poser(dk, AT.x - .1, AT.z + 1.0, -.1, .5); pose(dk, 'pouce', t); parle(dk, 'daiki', t, 'joie');
    const ak = w.C.akira; poser(ak, AT.x + 1.3, AT.z + .4, -.35, .5); pose(ak, 'hanches', t); expr(ak, 'malin'); cligne(ak, t, 2);
    tenirNuvely(w.NH, dk, 0); w.cle.position.set(AT.x + 1.5, 4.5, AT.z + 5); w.cle.target.position.set(AT.x, 1, AT.z + 1); w.cle.intensity = 6;
    faceSur(w, AT.x + .5, 2.9, AT.z + 4.2, 6); camSet(cam, AT.x + .5, 2.2, AT.z + 7.6 - eo(p(lt, 0, 1.2)) * .4, AT.x + .5, 1.15, AT.z, 46); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={1} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={900} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

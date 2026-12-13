// @ts-nocheck
// PUB « Le géant qui ne dormait pas » — style ANIME, univers ORIGINAL de soldats contre des géants (ville derrière un rempart géant,
// harnais à grappins, doubles lames, cape). HOOK : le géant passe la tête au-dessus du mur → combat inutile → il BÂILLE ?! → il est juste épuisé
// → Kaï lui donne un Nuvely (géant) → la ville est sauvée → REBONDISSEMENT : dix autres géants → « Commandez-en dix ! » → prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerMurs, HM } from '../../decors/murs';
import { castingGenre } from '../../personnages/casting3d';
import { cligne } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash } from '../../habillage/Habillage';

const GZ = -84; // le géant se tient dehors, derrière le mur
function construire(s: T.Scene) {
  STYLE.propre = false; const A = creerAmbiance(s); A.ciel.visible = false; A.nuages.visible = false; s.fog.near = 120; s.fog.far = 420; const V = creerMurs(s), C = castingGenre(s, 'soldat');
  const NH = makeNuvely(.5); s.add(NH); const NG = makeNuvely(.5); s.add(NG); // Nuvely normal + Nuvely géant
  const fil = () => { const m = new T.Mesh(new T.CylinderGeometry(.025, .025, 1, 5), new T.MeshBasicMaterial({ color: 0x2a2a2a })); s.add(m); return m; }; const fils = [fil(), fil()];
  const cle = new T.SpotLight(0xffffff, 0, 14, .55, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xfff0e0, 0, 7, 1.4); s.add(face);
  return { A, V, C, NH, NG, fils, cle, face };
}
const UP = new T.Vector3(0, 1, 0), VV = new T.Vector3();
function tendre(m, a, b) { const A = new T.Vector3(...a), B = new T.Vector3(...b); m.visible = true; m.scale.set(1, A.distanceTo(B), 1); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, VV.copy(B).sub(A).normalize()); }
function raz(w, t) { const C = w.C; [C.kai, C.ines, C.albert, C.geant].forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); c.g.scale.setScalar(c.S); }); w.NH.visible = false; w.NH.rotation.set(0, 0, 0); w.NH.scale.setScalar(.5); w.NG.visible = false; w.fils.forEach((f) => (f.visible = false));
  w.cle.intensity = 0; w.face.intensity = 0; w.V.horde.visible = false; w.V.animer(t); w.A.set('golden', [0, HM, -70]); w.A.ciel.visible = false; w.A.nuages.visible = false; }
const faceSur = (w, x, y, z, i = 6) => { w.face.position.set(x, y, z); w.face.intensity = i; };
// le géant debout derrière le mur, les mains posées sur le rempart
const geantDebout = (w, t, ex = 'neutre', bo = 'ferme') => { const G = w.C.geant; poser(G, 0, GZ, 0); pose(G, 'tient', t); expr(G, ex, bo); cligne(G, t, 3); G.tete.quaternion.setFromEuler(new T.Euler(.25 + Math.sin(t * .6) * .03, Math.sin(t * .4) * .08, 0)); return G; };
const sur = (c, x, z, ry) => poser(c, x, z, ry, HM); // sur le chemin de ronde

export const Ep06: React.FC = () => <Episode id="ep06" construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const HOOK = ['Un géant attaque la ville…', '… son point faible va te choquer'];

  // 0. HOOK — la tête du géant surgit au-dessus du mur derrière Kaï qui hurle
  const h1 = mot('r1', 5);
  plan(0, h1, 'hook', (w, lt, t, cam, d) => { raz(w, t); const G = geantDebout(w, t, 'malin'); G.g.position.y = -6 + eo(p(lt, 0, .6)) * 6; const k = w.C.kai; sur(k, 3, -67.6, .45); pose(k, 'garde', t); parle(k, 'kai', t, 'choc');
    faceSur(w, 4.5, HM + 2.4, -65, 7); const e = eio(p(lt, .4, d)); camSet(cam, 5.2 + e * 1.5 + sh(t * 4, .05), HM + 2.0 + e * 1.2, -63.2 + e * 2.5, 1.6, HM + 2.6 + e * 1.0, -74, 44); },
    (lt) => <><Hook lignes={HOOK} k={p(lt, .02, .25)} /><Flash k={.8 - lt * 4} /><Vitesse k={lt < .8 ? .5 : 0} cy={600} /></>);
  // 1. la ville derrière ses murs (vue aérienne au coucher du soleil), les mains du géant agrippent le rempart
  plan(h1, deb('r2') - .1, 'ville', (w, lt, t, cam, d) => { raz(w, t); geantDebout(w, t, 'neutre'); const e = eio(p(lt, 0, d)); camSet(cam, 34 - e * 10, 62 - e * 14, 10 - e * 12, 0, 14, -52, 46); }, (lt) => <Puce txt="100 ans derrière les murs" y={1480} k={p(lt, .1, .4)} />);
  // 2. le commandant sur le chemin de ronde : « Soldats ! En position ! » (canons, Inès derrière)
  plan(deb('r2') - .1, deb('r3') - .1, 'commandant', (w, lt, t, cam) => { raz(w, t); geantDebout(w, t, 'neutre'); const al = w.C.albert; sur(al, -6, -67.4, -.4); pose(al, 'pointe', t); parle(al, 'albert', t, 'colere'); const i = w.C.ines; sur(i, -3.2, -67.8, -.8); pose(i, 'garde', t); expr(i, 'determine');
    faceSur(w, -6.5, HM + 2.4, -64.5, 7); camSet(cam, -7.6 + sh(t * 3, .04), HM + 1.9, -63.6, -4.6, HM + 1.9, -69.0, 42); }, (lt) => <Vitesse k={lt < .5 ? .4 : 0} cy={700} />);
  // 3. Kaï s'élance, grappins tendus vers les épaules du géant
  plan(deb('r3') - .1, deb('r4') - .1, 'envol', (w, lt, t, cam, d) => { raz(w, t); const G = geantDebout(w, t, 'neutre'); const k = w.C.kai, e = eo(p(lt, 0, d)); poser(k, 3 - e * 1.5, -68 - e * 8, Math.PI + .2, HM + 1 + Math.sin(e * Math.PI) * 4 + e * 1.5); pose(k, 'saut', t); parle(k, 'kai', t, 'colere');
    k.g.rotation.x = -.5 * e; const kp = k.g.position; tendre(w.fils[0], [kp.x - .3, kp.y + .95, kp.z], [-5, HM + 3, GZ + 2]); tendre(w.fils[1], [kp.x + .3, kp.y + .95, kp.z], [5.5, HM + 3.5, GZ + 2]);
    faceSur(w, kp.x + 1.5, kp.y + 2.2, kp.z + 2.5, 8); camSet(cam, 7 - e * 2, HM + 2.6 + e * 3, -64.5 - e * 6, kp.x, kp.y + 1.4, kp.z - 1, 46); }, (lt) => <><Vitesse k={.6} cy={900} /><Ono txt="SHHHK !" x={300} y={520} k={p(lt, .05, .4)} taille={120} /></>);
  // 4. les lames rebondissent sur la nuque du géant
  plan(deb('r4') - .1, deb('r5') - .1, 'clang', (w, lt, t, cam, d) => { raz(w, t); const G = geantDebout(w, t, 'neutre'); const k = w.C.kai; poser(k, 2.2, GZ + 5.0, Math.PI - .6, HM + 2.2 + Math.sin(lt * 3) * .3); pose(k, lt % 1 < .5 ? 'lance' : 'garde', t); expr(k, 'determine');
    const kp = k.g.position; tendre(w.fils[0], [kp.x, kp.y + .95, kp.z], [-5, HM + 3, GZ + 2]); faceSur(w, 4, HM + 4, GZ + 9, 8); camSet(cam, 7.5, HM + 4.2, GZ + 12.5, 1.2, HM + 3.2, GZ + 3, 46); },
    (lt) => <><Ono txt="CLANG !" x={420} y={560} k={lt % 1 < .4 ? 1 : 0} taille={170} /><Flash k={lt % 1 < .12 ? .6 : 0} /></>);
  // 5. « Recule, Kaï ! Il est trop fort ! »
  plan(deb('r5') - .1, deb('r6') - .1, 'recule', (w, lt, t, cam) => { raz(w, t); geantDebout(w, t, 'malin'); const al = w.C.albert; sur(al, -2.5, -67.4, .5); pose(al, 'pointe', t); parle(al, 'albert', t, 'colere');
    faceSur(w, -1.6, HM + 2.4, -64.5, 7); camSet(cam, -.8 + sh(t * 3, .05), HM + 2.0, -63.4, -2.5, HM + 2.1, -68.5, 40); }, (lt) => <Vitesse k={.35} cy={700} />);
  // 6. « Attendez… il bâille ?! » — le géant ouvre une bouche immense, Kaï au premier plan
  plan(deb('r6') - .1, deb('r7') - .1, 'baille', (w, lt, t, cam, d) => { raz(w, t); const G = geantDebout(w, t, lt > .5 ? 'baille' : 'fatigue', lt > .5 ? 'grand' : 'ferme'); const k = w.C.kai; sur(k, 2.2, -68.2, .4); pose(k, lt > .6 ? 'choc' : 'debout', t); parle(k, 'kai', t, 'choc');
    faceSur(w, 3.5, HM + 2.4, -65.6, 7); camSet(cam, 4.6, HM + 2.3, -64.6, 1.0, HM + 3.4, -74, 42); }, (lt) => <Ono txt="?!" x={780} y={900} k={p(lt, .6, .9)} taille={190} />);
  // 7. gros plan : les yeux cernés du géant (il n'a pas dormi depuis cent ans)
  plan(deb('r7') - .1, deb('r8') - .1, 'cernes', (w, lt, t, cam, d) => { raz(w, t); const G = geantDebout(w, t, 'fatigue'); G.tete.quaternion.setFromEuler(new T.Euler(.32, 0, .08)); const e = eio(p(lt, 0, d)); faceSur(w, 0, HM + 7, GZ + 9, 30);
    camSet(cam, 2.5 - e * 1.5, HM + 5.6, GZ + 16 - e * 2, 0, HM + 4.9, GZ + 2, 42); }, (lt) => <Puce txt="100 ans sans dormir" y={1480} k={p(lt, .2, .5)} />);
  // 8. Inès : « Il lui faut un oreiller. Un énorme. »
  plan(deb('r8') - .1, deb('r9') - .1, 'ines', (w, lt, t, cam) => { raz(w, t); geantDebout(w, t, 'fatigue'); const i = w.C.ines, k = w.C.kai; sur(i, -.8, -67.7, .35); pose(i, 'hanches', t); parle(i, 'ines', t, 'malin'); sur(k, 1.2, -67.9, -.3); pose(k, 'debout', t); expr(k, 'neutre'); cligne(k, t, 1);
    faceSur(w, .2, HM + 2.4, -64.8, 7); camSet(cam, .4, HM + 1.95, -63.2, .2, HM + 1.8, -68, 40); });
  // 9. « J'ai exactement ce qu'il faut ! » — Kaï brandit le Nuvely
  plan(deb('r9') - .1, deb('r10') - .05, 'brandit', (w, lt, t, cam) => { raz(w, t); geantDebout(w, t, 'choc'); const k = w.C.kai; sur(k, .6, -67.8, .15); pose(k, 'brandit', t); parle(k, 'kai', t, 'joie');
    w.NH.visible = true; w.NH.position.set(.6, HM + 2.75, -67.8); w.NH.rotation.set(1.2, 0, 0); faceSur(w, 1, HM + 2.6, -64.8, 8); camSet(cam, 1.2, HM + 1.9, -62.9, .6, HM + 2.0, -68, 42); }, (lt) => <><Flash k={.7 - lt * 4} /><Ono txt="TADAA !" x={540} y={330} k={p(lt, .05, .4)} taille={140} /></>);
  // 10. produit (1 à 2 s par plan) — sur le rempart, lumière du couchant
  const pr = [deb('r10') - .05, mot('r10', 2), mot('r10', 4), fin('r10') + .1];
  const prod = (w, t) => { raz(w, t); geantDebout(w, t, 'fatigue'); w.NH.visible = true; w.NH.position.set(0, HM + 1.6 + Math.sin(t * 3) * .03, -66.8); w.cle.position.set(1.5, HM + 4, -64); w.cle.target.position.set(0, HM + 1.6, -66.8); w.cle.intensity = 6; };
  plan(pr[0], pr[1], 'p_papillon', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 + .15 + lt * .2; camSet(cam, .02, HM + 3.5 - lt * .15, -66.4, 0, HM + 1.6, -66.8, 40); }, (lt) => <><Flash k={.7 - lt * 4} /><Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} /></>);
  plan(pr[1], pr[2], 'p_dessus', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = .35; camSet(cam, .9 - lt * .15, HM + 2.3, -65.2, 0, HM + 1.65, -66.8, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_maille', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = -.15 + lt * .2; camSet(cam, 1.4, HM + 1.75, -66.2 - lt * .15, 0, HM + 1.6, -66.8, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // 11. le géant dort dans la plaine sur un Nuvely GÉANT ; Kaï et Inès l'acclament sur le rempart
  const couche = (w, t) => { const G = w.C.geant; G.g.visible = true; pose(G, 'debout', 0); expr(G, 'dort', 'sourire'); G.g.position.set(0, 1.6, -80); G.g.rotation.set(-Math.PI / 2 + .08, 0, 0); w.NG.visible = true; w.NG.scale.setScalar(.5 * 13); w.NG.position.set(0, 1.0, -104.5); };
  plan(pr[3], deb('r12') - .1, 'dodo', (w, lt, t, cam, d) => { raz(w, t); couche(w, t); const k = w.C.kai, i = w.C.ines; sur(k, 3, -68.4, Math.PI + .3); pose(k, 'brandit', t); expr(k, 'joie'); sur(i, 5, -68.2, Math.PI - .2); pose(i, 'signe', t); expr(i, 'joie');
    const e = eio(p(lt, 0, d)); camSet(cam, 19 - e * 3, 25 - e * 3, -90 - e * 2, 0, 3, -102, 46); }, (lt) => <><Ono txt="Zzz" x={560} y={700} k={p(lt, .2, .6)} taille={170} /><Puce txt="La ville est sauvée !" y={1480} k={p(lt, .8, 1.1)} /></>);
  // 12. REBONDISSEMENT — Inès pointe l'horizon : dix géants arrivent
  plan(deb('r12') - .1, deb('r13') - .1, 'horde', (w, lt, t, cam) => { raz(w, t); couche(w, t); w.V.horde.visible = true; w.V.horde.position.z = 20 - lt * 8; const i = w.C.ines; sur(i, 1.5, -68.6, Math.PI + .3); pose(i, 'pointe', t); parle(i, 'ines', t, 'choc');
    faceSur(w, 1.5, HM + 2.4, -71, 6); camSet(cam, 3.3 + sh(t * 4, .05), HM + 2.4, -64.4, -2, HM - 4, -160, 46); }, (lt) => <><Flash k={.8 - lt * 4} col="#ffd0c0" /><Ono txt="!!!" x={760} y={420} k={p(lt, .05, .4)} taille={170} /></>);
  // 13. « Commandez-en dix ! » — Kaï face caméra
  plan(deb('r13') - .1, deb('r14') - .1, 'dix', (w, lt, t, cam) => { raz(w, t); couche(w, t); w.V.horde.visible = true; const k = w.C.kai; sur(k, .6, -67.9, .1); pose(k, 'pointe', t); parle(k, 'kai', t, 'determine');
    faceSur(w, 1, HM + 2.5, -65, 8); camSet(cam, .9 + sh(t * 5, .04), HM + 2.0, -64.6, .6, HM + 1.9, -68, 38); }, (lt) => <><Flash k={.6 - lt * 4} /><Ono txt="x10 !" x={800} y={480} k={p(lt, .1, .4)} taille={180} /></>);
  // 14. prix — Kaï sur le rempart au couchant, Nuvely à côté, le géant qui dort derrière
  plan(deb('r14') - .1, tl.duree + 1, 'prix', (w, lt, t, cam) => { raz(w, t); couche(w, t); const k = w.C.kai; sur(k, .4, -68.0, .15); pose(k, 'pouce', t); parle(k, 'kai', t, 'malin'); const i = w.C.ines; sur(i, -1.6, -68.4, .3); pose(i, 'hanches', t); expr(i, 'joie');
    w.NH.visible = true; w.NH.scale.setScalar(.3); w.NH.position.set(-.6, HM + 2.75 + Math.sin(t * 2.5) * .05, -68.3); w.NH.rotation.set(.75, Math.sin(lt) * .25, 0); w.cle.position.set(2, HM + 4, -64); w.cle.target.position.set(-.6, HM + 2.75, -68.3); w.cle.intensity = 6;
    faceSur(w, .8, HM + 2.6, -64.8, 7); camSet(cam, .5, HM + 2.6, -62.2 - eo(p(lt, 0, 1.2)) * .5, .2, HM + 1.8, -68.5, 44); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;

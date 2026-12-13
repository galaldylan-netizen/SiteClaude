// @ts-nocheck
// PUB « Le village qui ne dort pas » (univers ninja ORIGINAL) — Kaï (cheveux rouges + bandeau à emblème lune), démon renard à neuf queues.
// Gardes de nuit → personne ne dort (stress) → sauf Kaï (Nuvely) → le démon attaque → village épuisé → Kaï a bien dormi → clones → il comprend que le démon
// est grognon car il dort mal → Nuvely géant → le démon s'endort → « c'est quoi ton secret ? » → produit → Kaï dit le prix.
import * as T from 'three';
import React from 'react';
import { Episode, repere, Plan } from '../../moteur/episode';
import { camSet } from '../../moteur/Monde3D';
import { STYLE, p, eo, eio, rnd, cl, back } from '../../moteur/outils3d';
import { creerAmbiance } from '../../moteur/ambiance';
import { creerVillage } from '../../decors/village';
import { chambre3d } from '../../decors/chambres3d';
import { castingNinja } from '../../personnages/casting3d';
import { renard } from '../../personnages/renard';
import { cligne, sm } from '../../personnages/perso3d';
import { pose, poser, expr } from '../../personnages/avatar';
import { makeNuvely } from '../../accessoires/nuvely';
import { Hook, Ono, Puce, CartePrix, Vitesse, Flash, Heure } from '../../habillage/Habillage';

const RX = [300, 310, 320, 330, 340]; // chambres : 0 Inès, 1 M. Albert, 2 ninja A, 3 Kaï, 4 ninja B
const FZ = -33; // le démon devant le portail
const PORTE = { y: 6.2, z: -24 }; // dessus du portail
function etoile() { const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? .05 : .16; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
  const h = new T.Path(); h.absarc(0, 0, .03, 0, Math.PI * 2, true); s.holes.push(h); const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .015, bevelEnabled: false }), sm(0xdfe4ec, { metalness: .6, roughness: .3, emissive: 0x404858, emissiveIntensity: .6 })); m.castShadow = true; return m; }
function fumee(par) { const g = new T.Group(); par.add(g); const m = new T.MeshStandardMaterial({ color: 0xf2f2f6, roughness: 1, transparent: true, opacity: .9, emissive: 0x8890a8, emissiveIntensity: .4 });
  const b = Array.from({ length: 9 }, (_, i) => { const s = new T.Mesh(new T.SphereGeometry(1, 14, 10), m.clone()); s.userData.d = new T.Vector3(Math.cos(i * 2.4) * (.5 + rnd(i) * .5), .3 + rnd(i * 3) * .8, Math.sin(i * 2.4) * (.5 + rnd(i) * .5)); g.add(s); return s; });
  g.userData.k = (k, sc = 1) => { g.visible = k > 0 && k < 1; b.forEach((s, i) => { const e = eo(k); s.position.copy(s.userData.d).multiplyScalar(e * sc); s.scale.setScalar((.25 + e * .45) * sc * (.8 + rnd(i) * .4)); s.material.opacity = .95 * (1 - k * k); }); }; g.visible = false; return g; }

function construire(s: T.Scene) {
  STYLE.propre = true; const A = creerAmbiance(s), V = creerVillage(s), C = castingNinja(s), D = renard(s, { taille: 3 });
  const CH = RX.map((x, k) => chambre3d(s, x, 0, k % 4));
  const NH = makeNuvely(.55); s.add(NH); const NG = makeNuvely(2.6); s.add(NG); const NK = makeNuvely(.42); s.add(NK);
  const SH = Array.from({ length: 6 }, () => { const e = etoile(); s.add(e); return e; });
  const FU = Array.from({ length: 4 }, () => fumee(s));
  const cle = new T.SpotLight(0xffffff, 0, 14, .5, .6, 1); s.add(cle, cle.target);
  const face = new T.PointLight(0xffe2c0, 0, 7, 1.5); s.add(face); // lumière visage pour les gros plans de nuit
  return { A, V, C, D, CH, NH, NG, NK, SH, FU, cle, face };
}
const TOUS = (C) => [C.kai, ...C.clones, C.ines, C.albert, ...C.foule];
function raz(w, t) { const { C, D, NH, NG, NK, SH, FU, CH } = w; TOUS(C).forEach((c) => { c.g.visible = false; c.g.rotation.set(0, 0, 0); c.fesses.scale.set(1, 1, 1); c.yeux.forEach((y) => (y.cerne.visible = false)); });
  D.g.visible = false; [NH, NG, NK].forEach((n) => { n.visible = false; n.rotation.set(0, 0, 0); }); SH.forEach((e) => (e.visible = false)); FU.forEach((f) => f.userData.k(0));
  CH.forEach((R) => { R.couette.position.y = .72; R.rabat.position.y = .8; }); w.cle.intensity = 0; w.face.intensity = 0; w.V.lampes.forEach((l) => (l.parent.rotation.z = 0)); }
const village = (w, cible = [0, 0, -8]) => { w.A.set('nuit', cible); w.A.ville(w.V, 'nuit'); w.A.hemi.intensity = 1.25; };
const chambre = (w, i) => { w.A.set('nuit', [RX[i], 0, 0]); w.CH[i].nuit(true); };
const cernes = (c, v = true) => c.yeux.forEach((y) => (y.cerne.visible = v));
const demon = (w, k, t, ouv = 0, z = FZ) => { const D = w.D; D.g.visible = true; D.g.position.set(0, 0, z); D.g.rotation.set(0, 0, 0); D.pose(k, t, ouv); };
const faceSur = (w, x, y, z, i = 9) => { w.face.position.set(x, y, z); w.face.intensity = i; };
const camLit = (cam, i, k = 0) => camSet(cam, RX[i] - .35 - k * .1, 2.35, -.45 - k * .1, RX[i] - 1.2, .85, -1.7, 38);
function auLit(w, c, i, t, n = null, ex = 'dort', ph = 0) { const R = w.CH[i], x = RX[i] + R.lit.x; c.g.visible = true; pose(c, 'debout', 0); expr(c, ex); c.g.position.set(x, .86, -1.85 + 2.05 * (c.S || 1)); c.g.rotation.set(-Math.PI / 2 + .12, 0, 0);
  c.torse.position.y = .1 + Math.sin(t * 1.9 + ph) * .012; R.couette.position.y = 1.0; R.rabat.position.y = 1.08; if (n) { n.visible = true; n.position.set(x, .64, -1.85); n.rotation.set(0, 0, 0); } }

export const Ep03: React.FC = () => <Episode id="ep03" propre construire={construire} plans={(tl) => {
  const { deb, fin, mot, voix } = repere(tl);
  const parle = (c, qui, t, ex, ph = 0) => { const a = voix(qui, t); expr(c, ex, a < .12 ? 'ferme' : a < .45 ? 'petit' : 'grand'); cligne(c, t, ph); };
  const P: Plan<any>[] = []; const plan = (de, a, nom, image, habillage?) => P.push({ de, a, nom, image, habillage });
  const sh = (t, k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  const sec = (t, k) => [Math.sin(t * 53) * k, Math.sin(t * 61 + 1) * k]; // tremblement
  const HOOK = ['Le village où', 'personne ne dort'];
  // gardes sur les toits et les tours
  const gardes = (w, t, sauf = []) => { const F = w.C.foule; [[-7, 4.62, -16, Math.PI], [7, 4.62, -16, Math.PI], [9, 5.3, -20, Math.PI + .4], [-7, 6.3, -10, Math.PI]].forEach(([x, y, z, ry], i) => { if (sauf.includes(i)) return; const c = F[i]; poser(c, x, z, ry, y); pose(c, i % 2 ? 'garde' : 'veille', t, i); expr(c, 'fatigue'); cernes(c); cligne(c, t, i); }); };

  // 0. HOOK : la caméra plonge sur les toits du village, sous la lune, les ninjas montent la garde
  const h1 = 1.5;
  plan(0, h1, 'ouverture', (w, lt, t, cam, d) => { raz(w, t); village(w); gardes(w, t); poser(w.C.ines, -9, -20, Math.PI - .4, 5.3); pose(w.C.ines, 'veille', t); expr(w.C.ines, 'fatigue');
    const k = eio(p(lt, 0, d)); camSet(cam, 3 - k * 2, 15 - k * 8.5, 22 - k * 14, 0, 5 - k * .5, -14 - k * 4, 44); },
    (lt) => <Hook lignes={HOOK} k={p(lt, .05, .3)} />);
  plan(h1, deb('r1') - .05, 'gardes', (w, lt, t, cam) => { raz(w, t); village(w); gardes(w, t); const c = w.C.ines; poser(c, -9, -20, .3, 5.3); pose(c, 'veille', t); expr(c, 'fatigue'); cernes(c); cligne(c, t);
    camSet(cam, -8.3 + sh(t, .03), 7.3, -16.8 - lt * .2, -9, 7.0, -20, 40); }, (lt) => <Hook lignes={HOOK} k={1} />);
  // 1. le démon renard à neuf queues, dans la forêt : yeux rouges
  plan(deb('r1') - .05, deb('r2') - .05, 'demon', (w, lt, t, cam) => { raz(w, t); village(w, [0, 0, -36]); demon(w, 'debout', t, 0, -42); w.D.g.position.y = -.4;
    camSet(cam, 1.2, 3.0 + lt * .2, -26 - lt * 1.2, 0, 5.4, -42, 42); }, (lt, t, d) => <Ono txt="GRRR…" x={560} y={1450} k={p(lt, d - 1.0, d)} taille={150} col="#FFE135" />);
  // 2. « …personne n'arrive à dormir » : yeux grands ouverts dans le lit, l'autre se retourne
  const m2 = mot('r2', 6);
  plan(deb('r2') - .05, m2, 'insomnie_a', (w, lt, t, cam) => { raz(w, t); chambre(w, 2); const c = w.C.foule[4], R = w.CH[2]; c.g.visible = true; c.g.position.set(RX[2] + R.lit.x, .2, -1.45); pose(c, 'assis', t); E2(c); expr(c, 'choc'); cernes(c); R.couette.position.y = .8; R.reveil('02:47', true);
    faceSur(w, RX[2] - .6, 1.9, .2, 6); camSet(cam, RX[2] - .4, 1.75, 1.3 - lt * .2, RX[2] + R.lit.x, 1.5, -1.45, 38); }, (lt) => <Heure txt="02:47" k={p(lt, 0, .3)} y={420} />);
  plan(m2, deb('r3') - .05, 'insomnie_b', (w, lt, t, cam) => { raz(w, t); chambre(w, 4); const c = w.C.foule[5]; auLit(w, c, 4, t, null, 'fatigue'); cernes(c); c.g.rotation.z = Math.sin(t * 5) * .35; w.CH[4].reveil('03:12', true); const x = RX[4] + w.CH[4].lit.x; faceSur(w, x + .4, 1.6, -1.0, 5);
    camLit(cam, 4, lt); }, (lt) => <Heure txt="03:12" k={1} y={420} />);
  // 3. Inès se redresse : « Et s'il attaque pendant que je dors ?! »
  plan(deb('r3') - .05, deb('r4') - .05, 'ines_lit', (w, lt, t, cam) => { raz(w, t); chambre(w, 0); const R = w.CH[0], c = w.C.ines; c.g.visible = true; c.g.position.set(RX[0] + R.lit.x, .2, -1.45); c.g.rotation.set(0, 0, 0); pose(c, 'assis', t);
    E2(c); parle(c, 'ines', t, 'choc'); cernes(c); R.couette.position.y = .8; faceSur(w, RX[0] - .6, 1.9, .2, 6); camSet(cam, RX[0] - .4 + sh(t, .02), 1.75, 1.4, RX[0] + R.lit.x, 1.5, -1.45, 38); },
    (lt) => <Ono txt="?!" x={800} y={560} k={p(lt, .1, .6)} taille={200} />);
  // 4. M. Albert compte les shurikens au-dessus de son lit
  plan(deb('r4') - .05, deb('r5') - .05, 'albert_lit', (w, lt, t, cam) => { raz(w, t); chambre(w, 1); const c = w.C.albert; auLit(w, c, 1, t, null, 'fatigue', 1); parle(c, 'albert', t, 'fatigue', 1); cernes(c);
    const x = RX[1] + w.CH[1].lit.x; w.SH.forEach((e, i) => { e.visible = true; const a = t * 1.6 + i * 1.05; e.position.set(x + Math.cos(a) * .55, 1.75 + Math.sin(t * 2 + i) * .08, -1.2 + Math.sin(a) * .35); e.rotation.set(.9, 0, t * 9 + i); e.scale.setScalar(.8); });
    faceSur(w, x + .5, 1.7, -.8, 6); camLit(cam, 1, lt); }, (lt) => <Ono txt={String(4012 + Math.floor(lt * 1.4))} x={820} y={560} k={p(lt, .2, .6)} taille={130} />);
  // 5. « Tout le village est épuisé. » — les gardes s'écroulent sur la place ; « Sauf un ninja. » → Kaï dort comme un bébé sur son Nuvely
  const s5 = mot('r5', 5);
  plan(deb('r5') - .05, s5, 'epuises', (w, lt, t, cam) => { raz(w, t); village(w, [0, 0, 0]); w.C.foule.forEach((c, i) => { poser(c, -5 + (i % 4) * 3.3 + rnd(i) * .6, -2 + Math.floor(i / 4) * 3 + rnd(i * 2), rnd(i * 3) - .5); pose(c, ['genou', 'affale', 'dort_debout', 'zombie', 'genou', 'baille', 'affale', 'dort_debout'][i], t, i); expr(c, ['zombie', 'fatigue', 'dort', 'zombie', 'fatigue', 'baille', 'zombie', 'dort'][i]); cernes(c); });
    camSet(cam, 0, 3.0, 11 - lt * .5, 0, 1.2, 0, 42); });
  plan(s5, deb('r7') - .15, 'kai_dort', (w, lt, t, cam) => { raz(w, t); chambre(w, 3); const c = w.C.kai; auLit(w, c, 3, t, w.NH, 'dort'); expr(c, 'dort', 'sourire'); w.CH[3].reveil('03:30', true);
    const x = RX[3] + w.CH[3].lit.x; faceSur(w, x + .6, 1.6, -.8, 6); camLit(cam, 3, lt); },
    (lt, t, d) => <><Ono txt="Zzz" x={700} y={600} k={p(lt, .2, d)} taille={150} /><Flash k={.8 - lt * 4} /></>);
  // 6. « Et cette nuit-là… le démon attaque ! » — tout tremble, puis le démon rugit devant le portail
  const a7 = mot('r7', 3);
  plan(deb('r7') - .15, a7, 'tremble', (w, lt, t, cam) => { raz(w, t); village(w, [0, 0, -12]); gardes(w, t); demon(w, 'debout', t, 0, -40); w.D.g.position.y = -.5 + lt * .3;
    const [a, b] = sec(t, .06 * lt); w.V.lampes.forEach((l, i) => (l.parent.rotation.z = Math.sin(t * 12 + i) * .15 * lt)); camSet(cam, a, 2.2 + b, 4, 0, 4, -24, 44); });
  plan(a7, deb('r8') - .05, 'rugit', (w, lt, t, cam) => { raz(w, t); village(w, [0, 0, -24]); demon(w, 'rugit', t); const [a, b] = sec(t, .08 * (1 - lt * .5)); camSet(cam, 2 + a, 1.3 + b, -9, 0, 7.5, -27, 46); },
    (lt) => <><Flash k={.7 - lt * 3} col="#ff3a2a" /><Ono txt="GRAAAH" x={540} y={1430} k={p(lt, .05, .9)} taille={190} rot={-6} /><Vitesse k={.4} cy={700} col="#000" /></>);
  // 7. Inès à genoux : « Je… je peux plus bouger… »   8. M. Albert : « Qui va nous sauver ?! »
  plan(deb('r8') - .05, deb('r9') - .05, 'ines_genou', (w, lt, t, cam) => { raz(w, t); village(w, [0, 0, -14]); demon(w, 'debout', t, .4); const c = w.C.ines; poser(c, 1, -12, .2); pose(c, 'genou', t); c.tete.quaternion.setFromEuler(new T.Euler(-.25, 0, 0)); c.torse.quaternion.setFromEuler(new T.Euler(.3, 0, 0)); parle(c, 'ines', t, 'zombie'); cernes(c);
    faceSur(w, 1.6, 1.6, -10.2, 7); camSet(cam, 1.9, 1.3, -8.6, 1, 2.0, -12, 40); });
  plan(deb('r9') - .05, deb('r10') - .4, 'albert_choc', (w, lt, t, cam) => { raz(w, t); village(w, [0, 0, -14]); demon(w, 'debout', t, .3); const c = w.C.albert; poser(c, -1.5, -11, -.2); pose(c, 'choc', t); parle(c, 'albert', t, 'choc'); cernes(c);
    faceSur(w, -1.8, 1.9, -9.2, 7); camSet(cam, -2.2, 1.55, -7.9, -1.5, 2.1, -11, 40); }, (lt) => <Ono txt="?!" x={820} y={560} k={p(lt, .05, .4)} taille={200} />);
  // 9. « Moi. J'ai bien dormi. » — POUF, Kaï apparaît sur le portail, la lune et le démon derrière lui
  const k0 = deb('r10') - .4;
  plan(k0, fin('r10') + .15, 'kai_arrive', (w, lt, t, cam) => { raz(w, t); village(w, [0, 5, -24]); demon(w, 'debout', t, .2); const c = w.C.kai; poser(c, 0, PORTE.z, 0, PORTE.y); pose(c, lt < .5 ? 'garde' : 'pouce', t); parle(c, 'kai', t, 'malin'); cligne(c, t);
    c.g.visible = lt > .12; w.FU[0].position.set(0, PORTE.y + .7, PORTE.z + .3); w.FU[0].userData.k(p(lt, 0, .7), 1.3); faceSur(w, .8, PORTE.y + 2, PORTE.z + 2, 10);
    camSet(cam, 1.1 + sh(t, .03), PORTE.y + .9, PORTE.z + 4.6 - lt * .3, 0, PORTE.y + 1.6, PORTE.z, 40); },
    (lt) => <><Ono txt="POUF !" x={760} y={620} k={p(lt, .02, .6)} taille={160} rot={8} /><Flash k={.6 - lt * 4} /></>);
  // 10. signes des mains → POUF ×3 clones → ils bondissent vers le démon
  const c0 = fin('r10') + .15, c1 = deb('r11') - .1, cm = c0 + (c1 - c0) * .4;
  plan(c0, cm, 'signes', (w, lt, t, cam) => { raz(w, t); village(w, [0, 5, -24]); demon(w, 'debout', t, .2); const c = w.C.kai; poser(c, 0, PORTE.z, 0, PORTE.y); pose(c, 'signe', t); expr(c, 'colere'); faceSur(w, .5, PORTE.y + 1.8, PORTE.z + 1.6, 10);
    camSet(cam, .35, PORTE.y + 1.55, PORTE.z + 2.3 - lt * .4, 0, PORTE.y + 1.45, PORTE.z, 36); }, (lt) => <Vitesse k={.35} cy={760} />);
  plan(cm, c1, 'clones', (w, lt, t, cam) => { raz(w, t); village(w, [0, 5, -24]); demon(w, 'debout', t, .3); const L = [w.C.kai, ...w.C.clones], X = [0, -2.6, 2.6, -1.3];
    L.forEach((c, i) => { const j = p(lt, .35 + i * .05, 1), y = PORTE.y + Math.sin(j * Math.PI) * 2.2 + (i === 3 ? 0 : 0); poser(c, X[i] * (i ? 1 : 0) + (i === 3 ? 1.3 : 0), PORTE.z - j * 3.5, Math.PI, y); pose(c, j > 0 ? 'saut' : 'garde', t, i); expr(c, 'colere'); c.g.visible = i === 0 || lt > .2; });
    w.FU.slice(1).forEach((f, i) => { f.position.set([-2.6, 2.6, 1.3][i], PORTE.y + .7, PORTE.z); f.userData.k(p(lt, .05, .6)); });
    camSet(cam, 10, PORTE.y + 2.5, PORTE.z + 5.5, 0, PORTE.y + 1.2, PORTE.z - 2.5, 42); },
    (lt) => <><Ono txt="POUF ×3" x={540} y={560} k={p(lt, .05, .6)} taille={150} /><Vitesse k={.4} cy={900} /></>);
  // 11. « Toi aussi, t'es grognon parce que tu dors mal ? » — face à face, le démon a des cernes
  const g11 = mot('r11', 5);
  const faceAface = (w, t) => { raz(w, t); village(w, [0, 5, -26]); demon(w, 'grogne', t, 0); const c = w.C.kai; poser(c, 0, PORTE.z, Math.PI, PORTE.y); pose(c, 'pointe', t); return c; };
  plan(c1, g11, 'face_a_face', (w, lt, t, cam) => { const c = faceAface(w, t); c.g.rotation.y = Math.PI - .55; parle(c, 'kai', t, 'malin'); faceSur(w, 2.5, PORTE.y + 2, PORTE.z, 10);
    camSet(cam, 6.5, PORTE.y + 1.5, PORTE.z + 1.2, 0, PORTE.y + 1.0, PORTE.z - 1.6, 44); });
  plan(g11, fin('r11') + .1, 'cernes_demon', (w, lt, t, cam) => { faceAface(w, t); parle(w.C.kai, 'kai', t, 'malin'); camSet(cam, .9, PORTE.y + 1.35, PORTE.z + .6, 0, 7.0, -27.5, 40); },
    (lt) => <Ono txt="…grrr" x={560} y={1450} k={p(lt, .2, .9)} taille={130} />);
  // 12. Kaï lance un Nuvely → il grandit (POUF) sous la tête du démon → « Le démon… s'est endormi. »
  const l0 = fin('r11') + .1, l1 = deb('r12') + .25;
  plan(l0, l1, 'lancer', (w, lt, t, cam) => { const c = faceAface(w, t); c.g.rotation.y = Math.PI + .3; pose(c, 'lance', t); expr(c, 'joie'); const k = eo(lt); const n = w.NG; n.visible = true; n.scale.setScalar(.2 + k * .8);
    n.position.set(0, PORTE.y + 2 - k * 8.15 + Math.sin(k * Math.PI) * 2, PORTE.z - .5 - k * 3.7); n.rotation.set(.3 * (1 - k), k * 6.28, 0); w.FU[0].position.set(0, .9, -28.2); w.FU[0].userData.k(p(lt, .6, 1), 3);
    camSet(cam, 6, 5.5, -15.5, 0, 4.2, -26, 44); }, (lt) => <Ono txt="POUF !" x={560} y={1300} k={p(lt, .6, 1)} taille={170} />);
  plan(l1, deb('r13') - .1, 'demon_dort', (w, lt, t, cam) => { raz(w, t); village(w, [0, 0, -26]); demon(w, 'dort', t); w.NG.visible = true; w.NG.scale.setScalar(1); w.NG.position.set(0, .05, -28.2); w.NG.rotation.set(0, 0, 0);
    const c = w.C.kai; poser(c, 2.0, PORTE.z, -.4, PORTE.y); pose(c, 'pouce', t); expr(c, 'joie'); cligne(c, t); camSet(cam, 10 - lt * .5, 5.5, -23.5, 0, 2.6, -30, 44); },
    (lt, t, d) => <><Ono txt="Zzz" x={420} y={680} k={p(lt, .2, d)} taille={170} /><Ono txt="Zzz" x={600} y={560} k={p(lt, .5, d)} taille={120} /></>);
  // 13. Inès : « Mais c'est quoi ton secret ?! »
  const place = (w, t) => { raz(w, t); village(w, [0, 0, 0]); demon(w, 'dort', t, 0, -46); w.NG.visible = true; w.NG.position.set(0, .05, -41.2); w.NG.scale.setScalar(1); };
  plan(deb('r13') - .1, deb('r14') - .05, 'secret', (w, lt, t, cam) => { place(w, t); const c = w.C.ines; poser(c, .8, 1.0, -.5); pose(c, 'hanches', t); parle(c, 'ines', t, 'choc');
    const k = w.C.kai; poser(k, -.9, .7, .5); pose(k, 'debout', t); expr(k, 'joie'); cligne(k, t, 2); faceSur(w, 0, 2.2, 3.5, 10); camSet(cam, .5, 1.95, 5.6, 0, 1.6, .8, 40); });
  // 14. Kaï : « Le Nuvely. Forme papillon, dessus matelassé, côtés en maille. » — produit 1 à 2 s par plan
  const pr = [deb('r14') - .05, mot('r14', 2), mot('r14', 4), mot('r14', 6), deb('r15') - .1];
  plan(pr[0], pr[1], 'kai_nuvely', (w, lt, t, cam) => { place(w, t); const k = w.C.kai; poser(k, 0, .8, 0); pose(k, 'tient', t); parle(k, 'kai', t, 'malin'); w.NK.visible = true; w.NK.position.set(0, 1.25, 1.35); w.NK.rotation.set(.9, 0, 0);
    faceSur(w, .3, 2.2, 3.4, 11); camSet(cam, .25, 1.85, 4.3, 0, 1.6, .8, 40); }, (lt) => <Flash k={.5 - lt * 4} />);
  const prod = (w, t) => { place(w, t); w.NH.visible = true; w.NH.position.set(0, 2.2 + Math.sin(t * 3) * .03, 0); w.cle.position.set(.8, 4.5, 2.6); w.cle.target.position.set(0, 2.2, 0); w.cle.intensity = 7; };
  plan(pr[1], pr[2], 'p_papillon', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = Math.PI / 2 + .15 + lt * .2; camSet(cam, .02, 4.3 - lt * .2, .3, 0, 2.2, 0, 40); }, (lt) => <Puce txt="Forme papillon" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[2], pr[3], 'p_dessus', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = .35; camSet(cam, 1.0 - lt * .2, 2.9, 1.5, 0, 2.25, 0, 36); }, (lt) => <Puce txt="Dessus matelassé" y={1480} k={p(lt, .05, .35)} />);
  plan(pr[3], pr[4], 'p_maille', (w, lt, t, cam) => { prod(w, t); w.NH.rotation.y = -.15 + lt * .2; camSet(cam, 1.6, 2.3, .8 - lt * .2, 0, 2.2, 0, 34); }, (lt) => <Puce txt="Côtés en maille" y={1480} k={p(lt, .05, .35)} />);
  // 15. Kaï dit le prix ; le village fête ça derrière lui, le démon dort au loin
  plan(pr[4], tl.duree + 1, 'prix', (w, lt, t, cam) => { place(w, t); const k = w.C.kai; poser(k, 0, 1.2, 0); pose(k, 'pouce', t); parle(k, 'kai', t, 'malin');
    [w.C.ines, w.C.albert, ...w.C.foule.slice(0, 6)].forEach((c, i) => { poser(c, -5 + (i % 4) * 3.3 + (i > 3 ? 1.6 : 0), -2.5 - (i > 3 ? 2.4 : 0), 0); pose(c, 'brandit', t, i); expr(c, 'joie'); cligne(c, t, i); });
    w.NH.visible = true; w.NH.scale.setScalar(.45); w.NH.position.set(1.0, 2.45 + Math.sin(t * 2.5) * .05, 1.6); w.NH.rotation.set(.55, lt * .5, 0); w.cle.position.set(2, 5, 4); w.cle.target.position.set(1, 2.4, 1.6); w.cle.intensity = 20;
    faceSur(w, .4, 2.4, 3.8, 10); camSet(cam, .3, 2.6, 7.6 - eo(p(lt, 0, 1.2)) * .6, .3, 1.85, 1.2, 40); },
    (lt, t) => <><Hook lignes={['NUVELY']} k={p(lt, 0, .3)} /><CartePrix k={p(lt, .9, 1.4)} t={t} y={1130} /></>);
  P[P.length - 1].sansSousTitres = (lt) => lt > .9;
  return P;
}} />;
// Inès assise : jambes sous la couette, buste droit (pas affalée)
function E2(c) { c.torse.quaternion.setFromEuler(new T.Euler(-.05, 0, 0)); c.tete.quaternion.setFromEuler(new T.Euler(-.05, 0, 0)); }

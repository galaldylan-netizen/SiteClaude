// @ts-nocheck
// TEST : un lion fictif danse sur la scène de la place, la nuit (style des références : nuit bleue, guirlandes, lucioles, caméra vivante).
import * as T from 'three';
import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Monde3D, camSet } from '../moteur/Monde3D';
import { STYLE, p, eo, eio, rnd } from '../moteur/outils3d';
import { creerVille } from '../decors/ville';
import { creerAmbiance } from '../moteur/ambiance';
import { lion, vieLion } from '../personnages/lion';
import { danse } from '../personnages/avatar';
import D from '../../public/danses/danse1.json';

const SX = -4.5, SZ = 7, SY = .12;
const construire = (s: T.Scene) => { STYLE.propre = true; const A = creerAmbiance(s), V = creerVille(s), L = lion(s);
  // projecteurs chauds sur la scène + lumière de contre bleue
  const sp = new T.SpotLight(0xffd6a0, 60, 30, .5, .6, 1.2); sp.position.set(SX + 3, 7, SZ + 6); sp.target.position.set(SX, 1, SZ); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); s.add(sp, sp.target);
  const ctr = new T.SpotLight(0x7fa8ff, 40, 30, .6, .7, 1.2); ctr.position.set(SX - 2, 6, SZ - 6); ctr.target.position.set(SX, 1.4, SZ); s.add(ctr, ctr.target);
  const face = new T.SpotLight(0xfff0e0, 35, 20, .55, .8, 1.3); face.position.set(SX + .5, 3.2, SZ + 6.5); face.target.position.set(SX, 1.6, SZ); s.add(face, face.target);
  // lucioles / poussières lumineuses
  const n = 160, luc = new T.InstancedMesh(new T.SphereGeometry(.025, 8, 6), new T.MeshBasicMaterial({ color: 0xfff0b0, toneMapped: false }), n); s.add(luc);
  return { A, V, L, luc, n }; };
const M = new T.Matrix4();
const image = (w: any, t: number, cam: T.PerspectiveCamera) => { const { A, V, L, luc, n } = w; A.set('nuit', [SX, 0, SZ]); A.ville(V, 'nuit'); V.animer(t); V.heure(23, 58);
  const f = t * 30; L.g.position.set(SX, SY, SZ); L.g.rotation.set(0, 0, 0); danse(L, D, f % 590); const v = Math.abs(D.images[Math.floor(f) % 590].pos[0] - D.images[Math.max(0, Math.floor(f) - 3) % 590].pos[0]) * 10;
  vieLion(L, t, Math.min(1, v)); L.bouche(Math.sin(t * 3.1) > .2 ? 'ouvert' : 'sourire');
  for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, r = 1.5 + rnd(i * 3) * 9; M.makeTranslation(SX + Math.cos(a + t * .05) * r + Math.sin(t * .7 + i) * .3, .3 + rnd(i * 5) * 5 + Math.sin(t * .9 + i * 2) * .25, SZ + Math.sin(a + t * .05) * r); luc.setMatrixAt(i, M); } luc.instanceMatrix.needsUpdate = true;
  const tv = new T.Vector3(); L.tete.getWorldPosition(tv); const hy = Math.max(.6, tv.y + .1); // la caméra suit la tête (accroupi compris)
  // caméra : 4 plans dynamiques (bougé léger « à l'épaule »)
  const sh = (k) => Math.sin(t * 1.7) * k + Math.sin(t * 2.9 + 1) * k * .6;
  if (t < 1.7) { const k = eo(p(t, 0, 1.7)); camSet(cam, SX + 2.6 - k * 2.2 + sh(.03), .6 + k * .4, SZ + 7.5 - k * 2.6, SX, 1.4, SZ, 48); }
  else if (t < 3.4) { const a = -1 + (t - 1.7) * .9; camSet(cam, SX + Math.sin(a) * 4.6, 1.7 + sh(.03), SZ + Math.cos(a) * 4.6, SX, hy - .6, SZ, 42); }
  else if (t < 5.2) { const k = eio(p(t, 3.4, 5.2)); camSet(cam, SX - .4 + sh(.02), Math.max(.75, Math.min(1.1, hy - .5)), SZ + 4.4 - k * .5, SX, Math.max(.7, hy - .3), SZ, 48); }
  else { const k = eio(p(t, 5.2, 7.5)); camSet(cam, SX + 1 - k * 1, 1.6 + k * 5, SZ + 6 + k * 4, SX, 1.3 + k * .3, SZ, 44); } };
export const TestLion: React.FC = () => <AbsoluteFill style={{ background: '#0e1638' }}><Monde3D propre construire={construire} image={image} /><Audio src={staticFile('tests/lion.wav')} /></AbsoluteFill>;

// @ts-nocheck
// Planche de contrôle du style ANIME : Kaï chasseur (gros plan, expressions, pied, 3/4, dos).
import * as T from 'three';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Monde3D, camSet } from '../moteur/Monde3D';
import { STYLE } from '../moteur/outils3d';
import { creerAmbiance } from '../moteur/ambiance';
import { castingAnime } from '../personnages/casting3d';
import { pose, poser, expr } from '../personnages/avatar';

const construire = (s: T.Scene) => { STYLE.propre = false; const A = creerAmbiance(s); const C = castingAnime(s);
  const sol = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshToonMaterial({ color: 0x7cc46a })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; s.add(sol); return { A, C }; };
const EX = ['neutre', 'joie', 'determine', 'choc', 'fatigue', 'colere', 'dort', 'malin'];
const image = (w: any, t: number, cam: T.PerspectiveCamera) => { const { A, C } = w; const v = Math.floor(t); A.set('jour'); Object.values(C).flat().forEach((c: any) => c.g && (c.g.visible = false));
  const k = C.kai;
  if (v < 8) { poser(k, 0, 0, 0); pose(k, 'debout', 0); k.tete.quaternion.identity(); expr(k, EX[v], v === 3 ? 'grand' : 'ferme'); camSet(cam, 0, 1.98, 2.3, 0, 1.95, 0, 26); }
  if (v === 8) { poser(k, 0, 0, .5); pose(k, 'hanches', 0); expr(k, 'determine'); camSet(cam, 0, 1.2, 5.2, 0, 1.05, 0, 34); }
  if (v === 9) { poser(k, 0, 0, 2.6); pose(k, 'debout', 0); expr(k, 'neutre'); camSet(cam, 0, 1.3, 4.5, 0, 1.1, 0, 34); }
  if (v === 10) { poser(k, 0, 0, .7); pose(k, 'debout', 0); k.tete.quaternion.identity(); expr(k, 'malin'); camSet(cam, 0, 1.98, 2.3, 0, 1.95, 0, 26); }
  if (v === 11) { const L = [C.kai, C.pere, C.ines, C.albert]; L.forEach((c, i) => { poser(c, -2.1 + i * 1.4, 0, 0); pose(c, ['hanches', 'debout', 'salut', 'debout'][i], 0); expr(c, ['determine', 'malin', 'joie', 'neutre'][i]); }); camSet(cam, 0, 1.3, 7.5, 0, 1.0, 0, 34); }
};
export const TestAnime: React.FC = () => <AbsoluteFill style={{ background: '#9fd0f0' }}><Monde3D construire={construire} image={image} /></AbsoluteFill>;

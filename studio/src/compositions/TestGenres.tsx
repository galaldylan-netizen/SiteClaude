// @ts-nocheck
// Planche de contrôle des TENUES de genre : pirate, soldat, génie (face, 3/4, dos, gros plan).
import * as T from 'three';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Monde3D, camSet } from '../moteur/Monde3D';
import { STYLE } from '../moteur/outils3d';
import { creerAmbiance } from '../moteur/ambiance';
import { castingGenre } from '../personnages/casting3d';
import { pose, poser, expr } from '../personnages/avatar';

const construire = (s: T.Scene) => { STYLE.propre = false; const A = creerAmbiance(s); const P = castingGenre(s, 'pirate'), S = castingGenre(s, 'soldat'), G = castingGenre(s, 'genie');
  const sol = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshToonMaterial({ color: 0x7cc46a })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; s.add(sol); return { A, P, S, G }; };
const image = (w: any, t: number, cam: T.PerspectiveCamera) => { const { A, P, S, G } = w; const v = Math.floor(t); A.set('jour'); [P, S, G].forEach((C) => Object.values(C).forEach((c: any) => (c.g.visible = false)));
  const C = [P, S, G][Math.floor(v / 4) % 3], k = C.kai, m = v % 4;
  if (m === 0) { poser(k, 0, 0, .25); pose(k, 'hanches', 0); expr(k, 'determine'); camSet(cam, 0, 1.2, 5.4, 0, 1.1, 0, 34); }
  if (m === 1) { poser(k, 0, 0, 2.5); pose(k, 'garde', 0); expr(k, 'neutre'); camSet(cam, 0, 1.3, 5.0, 0, 1.1, 0, 34); }
  if (m === 2) { poser(k, 0, 0, .5); pose(k, 'debout', 0); k.tete.quaternion.identity(); expr(k, 'malin'); camSet(cam, .2, 2.05, 2.6, 0, 2.0, 0, 28); }
  if (m === 3) { const L = Object.values(C).filter((c: any) => c.S < 3); L.forEach((c: any, i) => { poser(c, -1.5 * (L.length - 1) / 2 + i * 1.5, 0, 0); pose(c, 'debout', 0); expr(c, 'neutre'); }); camSet(cam, 0, 1.4, 8, 0, 1.1, 0, 36);
    if (C.geant) { poser(C.geant, 6, -30, 0); pose(C.geant, 'debout', 0); expr(C.geant, 'malin'); camSet(cam, 0, 1.4, 10, 2, 6, -10, 50); } }
};
export const TestGenres: React.FC = () => <AbsoluteFill style={{ background: '#9fd0f0' }}><Monde3D construire={construire} image={image} /></AbsoluteFill>;

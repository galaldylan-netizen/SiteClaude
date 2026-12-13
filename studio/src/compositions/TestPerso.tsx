// @ts-nocheck
// Planche de contrôle des personnages 3D : visage de Kaï (expressions), twerk de dos, casting, chats.
import * as T from 'three';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Monde3D, camSet } from '../moteur/Monde3D';
import { STYLE } from '../moteur/outils3d';
import { creerVille } from '../decors/ville';
import { creerAmbiance } from '../moteur/ambiance';
import { casting3d } from '../personnages/casting3d';
import { pose, poser, expr } from '../personnages/avatar';
import { danseShow, poseChat3d } from '../personnages/perso3d';
import D from '../../public/danses/danse1.json';

const construire = (s: T.Scene) => { STYLE.propre = true; const A = creerAmbiance(s), V = creerVille(s), C = casting3d(s); return { A, V, C }; };
const image = (w: any, t: number, cam: T.PerspectiveCamera) => { const { A, V, C } = w; const v = Math.floor(t); A.set('matin'); A.ville(V); V.animer(t);
  [C.kai, C.kaiPyj, C.ines, C.albert, ...C.foule, ...C.chats].forEach((c: any) => (c.g.visible = false));
  const EX = ['neutre', 'joie', 'fatigue', 'choc', 'malin', 'dort', 'baille', 'zombie'];
  if (v < 8) { poser(C.kai, 0, 6, 0); pose(C.kai, 'debout', 0); C.kai.tete.quaternion.identity(); expr(C.kai, EX[v]); camSet(cam, 0, 2.05, 8.2, 0, 2.0, 6, 26); }
  if (v >= 8 && v < 12) { poser(C.kai, -4.5, 7, 0, .12); danseShow(C.kai, D, [30, 40, 48, 56][v - 8], { twerk: [24, 62] }); expr(C.kai, 'malin'); camSet(cam, -4.5, 1.6, 11.5, -4.5, 1.2, 7, 34); }
  if (v === 14 || v === 15) { poser(C.kai, 0, 6, v === 14 ? .7 : 2.6); pose(C.kai, 'debout', 0); C.kai.tete.quaternion.identity(); expr(C.kai, 'malin'); camSet(cam, 0, 2.15, 8.6, 0, 2.05, 6, 26); }
  if (v === 12) { const L = [C.kai, C.ines, C.albert, ...C.foule.slice(0, 4)]; L.forEach((c, i) => { poser(c, -4.2 + i * 1.4, 6, 0); pose(c, ['hanches', 'salut', 'debout', 'zombie', 'baille', 'tasse', 'affale'][i], t); expr(c, ['malin', 'joie', 'neutre', 'zombie', 'baille', 'fatigue', 'dort'][i]); }); camSet(cam, 0, 2.2, 15, 0, 1.3, 6, 40); }
  if (v === 13) { C.chats.forEach((c, i) => { c.g.visible = true; c.g.position.set(-1.2 + i * .8, 0, 6); c.g.rotation.y = .3; poseChat3d(c, ['assis', 'couche', 'dort', 'baille'][i], t + 1, i); }); camSet(cam, 0, 1.0, 9, 0, .3, 6, 30); }
};
export const TestPerso: React.FC = () => <AbsoluteFill style={{ background: '#e4edf2' }}><Monde3D propre construire={construire} image={image} /></AbsoluteFill>;

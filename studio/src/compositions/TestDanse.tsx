// Comparaison danse : image f de la composition = image f de la capture (vue de face, comme la vidéo de référence).
import * as T from 'three';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Monde3D, camSet } from '../moteur/Monde3D';
import { STYLE } from '../moteur/outils3d';
import { creerVille } from '../decors/ville';
import { creerAmbiance } from '../moteur/ambiance';
import { castingBlocs } from '../personnages/castingBlocs';
import { poser, danse, expr } from '../personnages/avatar';
import D from '../../public/danses/danse1.json';

const construire = (s: T.Scene) => { STYLE.propre = true; const A = creerAmbiance(s), V = creerVille(s), C = castingBlocs(s); return { A, V, C }; };
const image = (w: any, t: number, cam: T.PerspectiveCamera) => { const { A, V, C } = w; A.set('matin'); A.ville(V); V.animer(t);
  [C.kai, C.kaiPyj, C.ines, C.albert, ...C.foule, ...C.chats].forEach((c: any) => (c.g.visible = false));
  poser(C.kai, -4.5, 7, 0, .12); danse(C.kai, D, Math.round(t * 30)); expr(C.kai, 'malin'); camSet(cam, -4.5, 1.5, 12.5, -4.5, 1.3, 7, 34); };
export const TestDanse: React.FC = () => <AbsoluteFill style={{ background: '#e4edf2' }}><Monde3D propre construire={construire} image={image} /></AbsoluteFill>;

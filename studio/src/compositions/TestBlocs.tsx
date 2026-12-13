// Planche de contrôle du style « blocs » : danse, casting, chats.
import * as T from 'three';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Monde3D, camSet } from '../moteur/Monde3D';
import { usePolices } from '../habillage/Polices';
import { STYLE } from '../moteur/outils3d';
import { creerVille } from '../decors/ville';
import { creerAmbiance } from '../moteur/ambiance';
import { castingBlocs } from '../personnages/castingBlocs';
import { pose, poser, danse, expr, poseChat } from '../personnages/avatar';
import D from '../../public/danses/danse1.json';

const construire = (s: T.Scene) => { STYLE.propre = true; const A = creerAmbiance(s), V = creerVille(s), C = castingBlocs(s); return { A, V, C }; };
const image = (w: any, t: number, cam: T.PerspectiveCamera) => { const { A, V, C } = w; const v = Math.floor(t); A.set('matin'); A.ville(V); V.animer(t);
  [C.kai, C.kaiPyj, C.ines, C.albert, ...C.foule, ...C.chats].forEach((c: any) => (c.g.visible = false));
  if (v === 0 || v === 3) { poser(C.kai, -4.5, 7, 0, .12); danse(C.kai, D, v === 0 ? 15 : 45); expr(C.kai, 'malin'); camSet(cam, -4.5, 1.7, 13.5, -4.5, 1.3, 7, 40); }
  if (v === 1) { const L = [C.kai, C.ines, C.albert, ...C.foule.slice(0, 4)]; L.forEach((c: any, i: number) => { poser(c, -4.2 + i * 1.4, 6, 0); pose(c, ['hanches', 'salut', 'debout', 'zombie', 'baille', 'tasse', 'affale'][i], t); expr(c, ['malin', 'joie', 'neutre', 'zombie', 'baille', 'fatigue', 'dort'][i]); });
    C.chats.forEach((c: any, i: number) => { c.g.visible = true; c.g.position.set(-3 + i * 2, 0, 8); c.g.rotation.y = 0; poseChat(c, ['assis', 'couche', 'dort', 'baille'][i], t, i); }); camSet(cam, 0, 2.2, 17, 0, 1.2, 6, 40); }
  if (v === 2) { C.chats.forEach((c: any, i: number) => { c.g.visible = true; c.g.position.set(-.9 + i * .6, .72, 1.6); c.g.rotation.y = 0; poseChat(c, ['assis', 'couche', 'dort', 'baille'][i], t, i); }); camSet(cam, 0, 1.4, 4.2, 0, .9, 1.6, 36); }
};
export const TestBlocs: React.FC = () => { const ok = usePolices(); return <AbsoluteFill style={{ background: '#e4edf2' }}>{ok && <Monde3D propre construire={construire} image={image} />}</AbsoluteFill>; };

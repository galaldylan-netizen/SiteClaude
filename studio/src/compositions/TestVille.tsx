// Planche de contrôle : la ville + le casting. Sert à vérifier le décor avant chaque épisode.
import * as T from 'three';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Monde3D, camSet } from '../moteur/Monde3D';
import { usePolices } from '../habillage/Polices';
import { creerVille } from '../decors/ville';
import { creerAmbiance } from '../moteur/ambiance';
import { creerCasting } from '../personnages/casting';
import { pose, place, setFace } from '../personnages/corps';
import { makeNuvely } from '../accessoires/nuvely';
import { creerChambre } from '../decors/chambre';

const construire = (s: T.Scene) => { const A = creerAmbiance(s), V = creerVille(s), C = creerCasting(s); const N = makeNuvely(.32); s.add(N); const CH = creerChambre(s); return { A, V, C, N, CH }; };
// vues : 0 = vue aérienne, 1 = place au niveau des yeux, 2 = casting, 3 = nuit
const image = (w: any, t: number, cam: T.PerspectiveCamera) => { const { A, V, C, N, CH } = w; const v = Math.floor(t);
  A.set(v === 3 ? 'nuit' : v === 4 ? 'golden' : 'jour'); A.ville(V); V.animer(t);
  Object.values(C).forEach((c: any) => (c.g.visible = false)); N.visible = false;
  if (v === 0) camSet(cam, 22, 30, 42, 0, 2, -4, 40);
  if (v === 1 || v === 3) camSet(cam, 0, 2.2, 16, 0, 5, -10, 45);
  if (v === 4) camSet(cam, -8, 2.5, 12, 14, 3, -2, 42);
  if (v === 2 || v === 5) { const ids = ['kai', 'ines', 'albert', 'kaiPyj']; ids.forEach((id, i) => { const c = C[id]; place(c, -2.4 + i * 1.6, 6, 0); pose(c, ['hanches', 'salut', 'bras_croises', 'baille'][i], t); setFace(c, ['confiant', 'joie', 'neutre', 'fatigue'][i], 'ferme'); });
    N.visible = true; N.position.set(.6, 0, 7.4); camSet(cam, 0, 1.6, v === 2 ? 13 : 9.5, 0, 1.2, 6, 40); }
  if (v === 6) { A.set('nuit', [300, 0, -1]); CH.lum('nuit'); const c = C.kaiPyj; place(c, 300, -2.55, 0, .36); pose(c, 'assis', t); setFace(c, 'fatigue'); camSet(cam, 303.5, 3.2, 2.5, 300, .8, -1.5, 40); }
};
export const TestVille: React.FC = () => { const ok = usePolices(); return <AbsoluteFill style={{ background: '#e4edf2' }}>{ok && <Monde3D construire={construire} image={image} />}</AbsoluteFill>; };

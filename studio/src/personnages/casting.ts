// @ts-nocheck
// Le casting de la ville. Fiches visuelles complètes : bible/personnages/*.md
// Règle : personnages 100 % originaux (aucun personnage existant, aucun nom protégé).
import * as T from 'three';
import { perso, cheveuxPics, cheveuxCarre, cheveuxSage, lunettes, blouse, rayures } from './corps';

// Kaï — le héros. Cheveux rouges en pointes, yeux ambre. Fan d'anime, toujours fatigué… jusqu'au Nuvely.
const KAI = { peau: '#f3bb8e', peauHex: 0xf0b98e, yeux: '#ffb020', yeux2: '#ff7a10', sourcils: '#7a1018', cheveux: cheveuxPics, cheveuxHex: 0xe8323c };

export function creerCasting(par: T.Object3D) {
  const C: any = {};
  // tenue de ville : sweat à capuche vert sauge, pantalon crème, baskets terracotta
  C.kai = perso(par, 'kai', { ...KAI, haut: 0x6fa58f, bas: 0xeee3cc, ceinture: 0x6fa58f, noeud: false, capuche: 0x6fa58f, poignets: 0x5a8f7a, bottes: 0xc8643c, bottes2: 0xfdfcf7 });
  // tenue du soir : pyjama bleu pastel à rayures crème
  C.kaiPyj = perso(par, 'kaiPyj', { ...KAI, haut: 0x9cc3e6, bas: 0x9cc3e6, ceinture: 0x9cc3e6, noeud: false, poignets: 0xf6efe0, bottes: 0xf6efe0 });
  rayures(C.kaiPyj, 0xf6efe0);
  // Inès — tient la boulangerie-café de la place. Carré brun chaud, yeux verts, robe terracotta, tablier crème.
  C.ines = perso(par, 'ines', { peau: '#ffd6b8', peauHex: 0xffcfae, haut: 0xc8643c, bas: 0xffcfae, jupe: 0xc8643c, ceinture: 0x8a4a2a, noeud: false, poignets: 0xc8643c, bottes: 0x6b3d1c,
    tablier: 0xf6efe0, cils: true, joues: true, yeux: '#3fa36b', yeux2: '#1f6a45', sourcils: '#5a2a12', cheveux: cheveuxCarre, cheveuxHex: 0x7a4426, taille: .93 });
  // M. Albert — le pharmacien. Lunettes rondes, moustache grise, blouse blanche sur chemise bleu pastel. Sait tout, dit tout.
  C.albert = perso(par, 'albert', { peau: '#efc0a0', peauHex: 0xecb894, haut: 0xa9c8e8, bas: 0x6b5a4a, ceinture: 0x3a2a1a, noeud: false, poignets: 0xfdfcf7, bottes: 0x3a2a1a,
    moustache: '#bdbdbd', rides: true, yeux: '#6b4a2a', yeux2: '#3a2a1a', sourcils: '#9a9a9a', cheveux: cheveuxSage, cheveuxHex: 0xc9c9c9, carrure: 1.08, taille: .97 });
  lunettes(C.albert.hd); blouse(C.albert);
  return C;
}

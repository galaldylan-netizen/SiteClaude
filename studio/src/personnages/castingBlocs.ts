// @ts-nocheck
// Casting en style « blocs » (rendu propre). Kaï garde ses signes : cheveux rouges en pointes, yeux ambre, sweat vert sauge.
import { avatar, chat } from './avatar';
import { rnd } from '../moteur/outils3d';

export function castingBlocs(par) {
  const C: any = {};
  const KAI = { peau: '#f2c39a', peauHex: 0xf2c39a, yeux: '#e8901a', sourcils: '#8a1a1a', cheveux: 'pics', cheveuxHex: 0xe03a2f };
  C.kai = avatar(par, { ...KAI, haut: 0x6fa58f, bas: 0xeee3cc, chaussures: 0xc8643c, sweat: 0x5a8f7a });
  C.kaiPyj = avatar(par, { ...KAI, haut: 0x9cc3e6, bas: 0x9cc3e6, chaussures: 0xf6efe0, pyjama: 0xf6efe0 });
  C.ines = avatar(par, { peau: '#ffd9bd', peauHex: 0xffd9bd, yeux: '#2f8f5a', haut: 0xc8643c, bas: 0x7a4426, chaussures: 0x5a3020, tablier: 0xf6efe0, cheveux: 'carre', cheveuxHex: 0x7a4426, joues: true, manches: 'courtes' });
  C.albert = avatar(par, { peau: '#ecc2a0', peauHex: 0xecc2a0, yeux: '#5a3a1a', haut: 0xa9c8e8, bas: 0x6b5a4a, chaussures: 0x3a2a1a, blouse: true, avantBras: 0xfbfbf8, cheveux: 'chauve', cheveuxHex: 0xd0d0d0, lunettes: true, moustache: '#c8c8c8', sourcils: '#a0a0a0' });
  // habitants (foule) : peaux, vêtements et coiffures variés
  const PEAUX = [['#f2c39a', 0xf2c39a], ['#c98b5e', 0xc98b5e], ['#8a5a3a', 0x8a5a3a], ['#ffd9bd', 0xffd9bd], ['#e0a878', 0xe0a878]];
  const HAUTS = [0xe8433a, 0x3aa0e8, 0xffc93c, 0x4fc36b, 0x9b6ad8, 0xff8a3c, 0x2f4f8a, 0xf6efe0];
  const COIF = ['court', 'afro', 'queue', 'casquette', 'bonnet', 'chignon', 'court', 'carre', 'chauve', 'afro'];
  C.foule = Array.from({ length: 10 }, (_, i) => { const [pc, ph] = PEAUX[i % PEAUX.length];
    return avatar(par, { peau: pc, peauHex: ph, haut: HAUTS[i % HAUTS.length], bas: [0x2f3a5a, 0x6b5a4a, 0x3a3a3a, 0xeee3cc][i % 4], chaussures: [0x2a2a2a, 0xf6efe0, 0xc8643c][i % 3],
      cheveux: COIF[i], cheveuxHex: [0x2a1a12, 0x5a3a1a, 0xe8c86a, 0x1a1a1a, 0xa0522d][i % 5], casquette: [0xd9534f, 0x2f6fe0][i % 2], bonnet: [0x4a7bd0, 0xe8433a][i % 2], joues: i % 3 === 0, taille: .92 + rnd(i) * .14 }); });
  C.chats = [{ couleur: 0xf0a04a, ventre: 0xfff1dc, couleurCss: '#f0a04a' }, { couleur: 0x8a8a92, ventre: 0xd8d8dc, couleurCss: '#8a8a92', yeux: '#7ad8ff' }, { couleur: 0x2a2a2e, ventre: 0xf6f6f6, couleurCss: '#2a2a2e' }, { couleur: 0xf6efe0, ventre: 0xffffff, couleurCss: '#f6efe0', yeux: '#5ac85a' }].map((o) => chat(par, o));
  return C;
}

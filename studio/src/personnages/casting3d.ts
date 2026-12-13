// @ts-nocheck
// Casting « 3D soigné » : Kaï (cheveux rouges en pointes, yeux ambre, sweat vert sauge), Inès, M. Albert, habitants, chats en fourrure.
import { perso, chat3d } from './perso3d';
import { rnd } from '../moteur/outils3d';

export function casting3d(par) {
  const C: any = {};
  const KAI = { peauHex: 0xf2c39a, irisHex: 0xe8901a, cheveux: 'kai', cheveuxHex: 0xe0302a, sourcilsHex: 0xa01818 };
  C.kai = perso(par, { ...KAI, haut: 0x6fa58f, bas: 0xeee3cc, chaussures: 0xc8643c, sweat: 0x5a8f7a });
  C.kaiPyj = perso(par, { ...KAI, haut: 0x9cc3e6, bas: 0x9cc3e6, chaussures: 0xf6efe0, pyjama: 0xf6efe0 });
  C.ines = perso(par, { peauHex: 0xffd9bd, irisHex: 0x2f8f5a, haut: 0xc8643c, bas: 0x7a4426, chaussures: 0x5a3020, tablier: 0xf6efe0, cheveux: 'carre', cheveuxHex: 0x7a4426, joues: true, manches: 'courtes' });
  C.albert = perso(par, { peauHex: 0xecc2a0, irisHex: 0x5a3a1a, haut: 0xa9c8e8, bas: 0x6b5a4a, chaussures: 0x3a2a1a, blouse: true, cheveux: 'chauve', cheveuxHex: 0xd8d8d8, sourcilsHex: 0xb0b0b0, lunettes: true, moustache: 0xd0d0d0 });
  const PEAUX = [0xf2c39a, 0xc98b5e, 0x8a5a3a, 0xffd9bd, 0xe0a878], HAUTS = [0xe8433a, 0x3aa0e8, 0xffc93c, 0x4fc36b, 0x9b6ad8, 0xff8a3c, 0x2f4f8a, 0xf6efe0];
  const COIF = ['court', 'afro', 'queue', 'casquette', 'bonnet', 'chignon', 'court', 'carre'];
  C.foule = Array.from({ length: 8 }, (_, i) => perso(par, { peauHex: PEAUX[i % 5], irisHex: [0x3a2414, 0x2f6f9a, 0x2f8f5a][i % 3], haut: HAUTS[i], bas: [0x2f3a5a, 0x6b5a4a, 0x3a3a3a, 0xeee3cc][i % 4], chaussures: [0x2a2a2a, 0xf6efe0, 0xc8643c][i % 3],
    cheveux: COIF[i], cheveuxHex: [0x2a1a12, 0x1a1a1a, 0xe8c86a, 0x5a3a1a, 0xa0522d][i % 5], casquette: [0xd9534f, 0x2f6fe0][i % 2], bonnet: [0x4a7bd0, 0xe8433a][i % 2], joues: i % 3 === 0, taille: .93 + rnd(i) * .12 }));
  C.chats = [{ couleur: 0xf0a04a, ventre: 0xfff1dc, seed: 1 }, { couleur: 0x8a8a92, ventre: 0xd8d8dc, yeux: 0x7ad8ff, seed: 2 }, { couleur: 0x2a2a2e, ventre: 0xf6f6f6, seed: 3 }, { couleur: 0xf6efe0, ventre: 0xffffff, yeux: 0x5ac85a, seed: 4 }].map((o) => chat3d(par, o));
  return C;
}

// Casting « village ninja » : Kaï reste reconnaissable (cheveux rouges en pointes, yeux ambre, sweat vert sauge) + bandeau à emblème ORIGINAL (lune).
export function castingNinja(par) {
  const C: any = {}; const BD = 0x1f2a44;
  const KAI = { peauHex: 0xf2c39a, irisHex: 0xe8901a, cheveux: 'kai', cheveuxHex: 0xe0302a, sourcilsHex: 0xa01818, haut: 0x6fa58f, sweat: 0x5a8f7a, bas: 0x2f3a4a, chaussures: 0x2a2a2a, bandeau: BD, bandeauR: .035, jambieres: 0xf6efe0 };
  C.kai = perso(par, KAI); C.clones = [0, 1, 2].map(() => perso(par, KAI));
  C.ines = perso(par, { peauHex: 0xffd9bd, irisHex: 0x2f8f5a, haut: 0xc8643c, bas: 0x3a2a3a, chaussures: 0x2a2a2a, cheveux: 'carre', cheveuxHex: 0x7a4426, joues: true, bandeau: BD, jambieres: 0xf6efe0 });
  C.albert = perso(par, { peauHex: 0xecc2a0, irisHex: 0x5a3a1a, haut: 0xa9c8e8, bas: 0x3a3a4a, chaussures: 0x2a2a2a, blouse: true, cheveux: 'chauve', cheveuxHex: 0xd8d8d8, sourcilsHex: 0xb0b0b0, lunettes: true, moustache: 0xd0d0d0, bandeau: BD });
  const PEAUX = [0xf2c39a, 0xc98b5e, 0x8a5a3a, 0xffd9bd, 0xe0a878], HAUTS = [0x2f3f5a, 0x4a5a3a, 0x3a3a4a, 0x5a3a3a, 0x2f4f6a, 0x4a4a5a, 0x3a5a5a, 0x5a4a3a];
  const COIF = ['court', 'queue', 'chignon', 'court', 'afro', 'carre', 'court', 'queue'];
  C.foule = Array.from({ length: 8 }, (_, i) => perso(par, { peauHex: PEAUX[i % 5], irisHex: [0x3a2414, 0x2f6f9a, 0x2f8f5a][i % 3], haut: HAUTS[i], bas: 0x2a2f3a, chaussures: 0x1f1f1f, cheveux: COIF[i], cheveuxHex: [0x2a1a12, 0x1a1a1a, 0xe8c86a, 0x5a3a1a, 0xa0522d][i % 5], joues: i % 3 === 0, taille: .93 + rnd(i) * .12, bandeau: BD, jambieres: 0xe8e0d0 }));
  return C;
}

// Casting STYLE ANIME (cel-shading + contours + yeux peints) — aventure du « chasseur » Kaï.
import { animiser } from './anime';
export function castingAnime(par) {
  const C: any = {};
  const KAI = { peauHex: 0xf6c9a0, irisHex: 0xf0901a, cheveux: 'kaiA', cheveuxHex: 0xe8281e, sourcilsHex: 0xb01414, haut: 0x6fae92, sweat: 0x4f8f76, bas: 0x2f3a52, chaussures: 0xd8582a, sac: 0x9a6a3a, gants: 0x2f3a52, ceinture: 0x6a4a2a, pansement: true };
  C.kai = animiser(perso(par, KAI));
  C.pere = animiser(perso(par, { peauHex: 0xe8b48a, irisHex: 0xf0901a, cheveux: 'kaiA', cheveuxHex: 0xb81e16, sourcilsHex: 0x801010, haut: 0x5a4a3a, bas: 0x3a3a2a, chaussures: 0x4a3020, sac: 0x6a4a2a, gants: 0x3a2a1a, taille: 1.12, moustache: 0xb81e16 }));
  C.ines = animiser(perso(par, { peauHex: 0xffd9bd, irisHex: 0x2f9f6a, haut: 0xd8643c, bas: 0x3a2a3a, chaussures: 0x2a2a2a, cheveux: 'carre', cheveuxHex: 0x6a3420, joues: true, ceinture: 0x5a3a2a }));
  C.albert = animiser(perso(par, { peauHex: 0xecc2a0, irisHex: 0x5a3a1a, haut: 0xa9c8e8, bas: 0x3a3a4a, chaussures: 0x2a2a2a, blouse: true, cheveux: 'chauve', cheveuxHex: 0xd8d8d8, sourcilsHex: 0xb0b0b0, lunettes: true, moustache: 0xd0d0d0 }));
  return C;
}

// Casting « genres anime » (créations ORIGINALES qui reprennent les codes de chaque genre) — Kaï reste reconnaissable (cheveux rouges, yeux ambre, pansement).
//  pirate : chapeau de paille, chemise ouverte, short, sandales, écharpe ; soldat : veste courte, harnais, lames, bottes, cape ; genie : costard + cravate.
export function castingGenre(par, genre) {
  const C: any = {}; const A = (o) => animiser(perso(par, o));
  const KAI = { peauHex: 0xf6c9a0, irisHex: 0xf0901a, cheveux: 'kaiA', cheveuxHex: 0xe8281e, sourcilsHex: 0xb01414, pansement: true };
  if (genre === 'pirate') {
    C.kai = A({ ...KAI, haut: 0x6fae92, manches: 'courtes', col: true, bas: 0x3a5a9a, short: true, chaussures: 0xb88a5a, echarpe: 0xf0b83a, chapeau: 'paille' });
    C.ines = A({ peauHex: 0xffd9bd, irisHex: 0x2f9f6a, haut: 0xe8643c, manches: 'courtes', bas: 0x2a3a6a, chaussures: 0x6a3a22, cheveux: 'carre', cheveuxHex: 0x6a3420, joues: true, echarpe: 0x2a8ad8, ceinture: 0x5a3a2a });
    C.albert = A({ peauHex: 0xecc2a0, irisHex: 0x5a3a1a, haut: 0x3a6ab8, bas: 0x3a3a4a, chaussures: 0x2a2a2a, tablier: 0xf6efe0, cheveux: 'chauve', cheveuxHex: 0xd8d8d8, sourcilsHex: 0xb0b0b0, lunettes: true, moustache: 0xd0d0d0, echarpe: 0xd8282a });
    C.rival = A({ peauHex: 0xd8a47a, irisHex: 0x8a1a1a, haut: 0x2a2a34, bas: 0x1a1a22, chaussures: 0x1a1a1a, trench: 0x1f1f2a, chapeau: 'feutre', feutre: 0x15151c, cheveux: 'court', cheveuxHex: 0x1a1a1a, moustache: 0x1a1a1a, taille: 1.15 });
  }
  if (genre === 'soldat') {
    const SOL = { haut: 0xc89a62, bas: 0xf0ece0, chaussures: 0x4a3020, bottes: 0x5a3a22, harnais: 0x6a4428, cape: 0x3f6a4e };
    C.kai = A({ ...KAI, ...SOL, lames: true });
    C.ines = A({ peauHex: 0xffd9bd, irisHex: 0x2f9f6a, cheveux: 'carre', cheveuxHex: 0x2a1a14, joues: true, ...SOL, lames: true });
    C.albert = A({ peauHex: 0xecc2a0, irisHex: 0x5a3a1a, cheveux: 'chauve', cheveuxHex: 0xd8d8d8, sourcilsHex: 0xb0b0b0, lunettes: true, moustache: 0xd0d0d0, ...SOL });
    // capitaine : petit, impassible, cheveux noirs courts, foulard blanc, maniaque de propreté ; scientifique : queue de cheval, lunettes, passionnée par les géants
    C.capitaine = A({ peauHex: 0xf2d2b8, irisHex: 0x5a6a7a, cheveux: 'court', cheveuxHex: 0x15151a, sourcilsHex: 0x15151a, ...SOL, echarpe: 0xf6f6f2, lames: true, taille: .86 });
    C.savante = A({ peauHex: 0xf6d6bc, irisHex: 0x6a4a2a, cheveux: 'queue', cheveuxHex: 0x5a3020, sourcilsHex: 0x4a2818, lunettes: true, joues: true, ...SOL });
    C.geant = A({ peauHex: 0xe8a888, irisHex: 0x3a2a1a, haut: 0xe0a080, bas: 0x6a4a3a, chaussures: 0xe0a080, cheveux: 'court', cheveuxHex: 0x3a2418, taille: 13 });
  }
  if (genre === 'ninja') { // tenue de ninja orange à épaules sombres + bandeau à plaque ; ninjas masqués en long manteau noir à nuées rouges (emblème ORIGINAL)
    const NJ = { ...KAI, haut: 0xf2861c, bas: 0xf2861c, chaussures: 0x1f2a44, epaules: 0x1c2233, bandeau: 0x1f2a44, bandeauR: .03, ceinture: 0x1c2233 };
    C.kai = A(NJ); C.clones = [0, 1, 2, 3, 4, 5].map(() => A(NJ));
    const MQ = (h, m, cheveux, ch, t = 1.06) => A({ peauHex: 0xe8c0a0, irisHex: 0x8a1a1a, haut: 0x15141a, bas: 0x15141a, chaussures: 0x15141a, manteau: 0x111016, masque: m, cheveux, cheveuxHex: ch, taille: t, gants: 0x15141a });
    C.masques = [MQ(0, 0xc8141e, 'court', 0x1a1a22, 1.1), MQ(0, 0x6a2ad8, 'queue', 0x3a1a1a, 1.02), MQ(0, 0x1a8a5a, 'chauve', 0x1a1a1a, 1.14)];
  }
  if (genre === 'rivaux') { // deux ninjas rivaux ORIGINAUX : Daiki (blond en pointes, tenue noire à épaules orange, bruyant, n'abandonne jamais)
    // et Akira (cheveux noirs en queue, tunique indigo à col montant, corde violette, regard rouge, froid et hautain)
    C.daiki = A({ peauHex: 0xf6c9a0, irisHex: 0x2a8ad8, cheveux: 'kaiA', cheveuxHex: 0xffd23a, sourcilsHex: 0xe0a820, haut: 0x1f2433, bas: 0x1f2433, epaules: 0xf2861c, ceinture: 0xf2861c, chaussures: 0x2a2a2a, bandeau: 0x1f2a44, bandeauR: .03, jambieres: 0xf6efe0, pansement: true });
    C.akira = A({ peauHex: 0xf4d8c0, irisHex: 0xc81e2a, cheveux: 'queue', cheveuxHex: 0x16161e, sourcilsHex: 0x16161e, haut: 0x3a3f6a, col: true, bas: 0x2a2a32, ceinture: 0x7a4ab8, chaussures: 0x2a2a2a, gants: 0x2a2a32, bandeau: 0x1f2a44, jambieres: 0xe8e0d0, taille: 1.03 });
  }
  if (genre === 'combat') { // kimono de combat orange, ceinture + poignets + bottes bleu nuit ; version « transformée » aux cheveux dorés
    const GI = { haut: 0xf2861c, bas: 0xf2861c, chaussures: 0x1f2a5a, bottes: 0x1f2a5a, ceinture: 0x1f2a5a, gants: 0x1f2a5a, col: true, manches: 'courtes' };
    C.kai = A({ ...KAI, ...GI }); C.kaiOr = A({ ...KAI, ...GI, cheveuxHex: 0xffd83a, sourcilsHex: 0xe0b020, irisHex: 0x2ad0c8 });
    C.albert = A({ peauHex: 0xecc2a0, irisHex: 0x5a3a1a, haut: 0xd8b04a, manches: 'courtes', bas: 0xf0a030, short: true, chaussures: 0x8a5a2a, cheveux: 'chauve', cheveuxHex: 0xf4f4f4, sourcilsHex: 0xf4f4f4, lunettes: true, moustache: 0xf4f4f4, echarpe: 0xd8282a, taille: .9 });
    C.ines = A({ peauHex: 0xffd9bd, irisHex: 0x2f9f6a, haut: 0xf0a0c0, bas: 0xf0a0c0, pyjama: 0xffffff, chaussures: 0xffffff, cheveux: 'bonnet', cheveuxHex: 0x6a3420, joues: true, bonnet: 0x8a6ad8 });
  }
  if (genre === 'genie') {
    C.kai = A({ ...KAI, haut: 0x2a2f3c, bas: 0x2a2f3c, chaussures: 0x15151a, costume: 0x8a1a22 });
    C.albert = A({ peauHex: 0xecc2a0, irisHex: 0x5a3a1a, haut: 0x6a5a4a, bas: 0x3a3a3a, chaussures: 0x2a2a2a, trench: 0xc8b088, chapeau: 'feutre', feutre: 0x5a4a3a, cheveux: 'chauve', cheveuxHex: 0xd8d8d8, sourcilsHex: 0xb0b0b0, lunettes: true, moustache: 0xd0d0d0 });
    C.ines = A({ peauHex: 0xffd9bd, irisHex: 0x2f9f6a, haut: 0xd8643c, bas: 0x3a2a3a, chaussures: 0x2a2a2a, cheveux: 'carre', cheveuxHex: 0x6a3420, joues: true });
  }
  return C;
}

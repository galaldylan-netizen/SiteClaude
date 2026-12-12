# PETITBOURG — bible de continuité

Ville miniature (maquette 1:24), rendue en 3D (three.js). Toute vidéo réutilise **les mêmes fichiers** :
`monde.js` (ville), `persos.js` (personnages), `nuvely.js` (produit). On n'y touche que pour ajouter, jamais pour déplacer.

## Plan (coordonnées monde, 1 unité ≈ 1 m maquette)
| Lieu | Position | Façade vers |
|---|---|---|
| Place de la Fontaine (pavés 26×22) | centre (0, 0) | — |
| Fontaine | (0, 0) | — |
| Mairie (tour horloge, drapeau « P ») | (0, -11.5), façade z = -8.75 | sud (+z) |
| Boulangerie | (-12.5, -5) | est (+x) |
| Café + terrasse | (-12.5, 3.5) | est |
| Poste | (12.5, -5) | ouest (-x) |
| Pharmacie (croix verte) | (12.5, 3.5) | ouest |
| Rue du Marché (maisons) | x = ±8, z 17 → 41 | rue |
| Parc (bancs, arbres) | (-15, 20) | — |
| Salle du conseil (intérieur mairie) | décor à x = 200 (`salle.js`) | — |
| Chambre de Bernard (maison1, rue du Marché x=-8 z=25) | décor à x = 300 (`chambre.js`) | — |
| Maison de Josiane | maison4 (x=8, z=25) | — |

## Personnages
| Id | Nom | Rôle | Signes distinctifs | Voix (edge-tts) |
|---|---|---|---|---|
| maire | Aimé Pochon | maire | chauve, moustache grise, costume marine, écharpe terracotta, ventre | fr-FR-Yves -5 % |
| bernard | Bernard | conseiller | lunettes rondes, gilet beige, cravate sauge | — |
| mireille | Mireille | boulangère | toque, chignon, tablier, rose | fr-FR-Yvette +10 % |
| josiane | Josiane | adjointe aux festivités | carré auburn, perles, sauge | fr-BE-Charline |
| raymond | Raymond | doyen du conseil | cheveux blancs hérissés, sourcils épais, nœud papillon | fr-BE-Gerard |
| odette | Odette | postière | tresse blonde, casquette bleue, sacoche | fr-CH-Ariane |
| elu1, elu2 | — | élus figurants | — | — |

Narrateur documentaire : **fr-CH-Fabrice**, débit +0 %, ton sérieux.

## Palette
sauge `#9db59a` · sauge foncé `#7f9c7c` · beige `#e6d6bd` · crème `#f4ecdc` · terracotta `#c8714f` · tuile `#b45f43` · bleu pastel `#9fc0d6` · brun `#7a5236` · brun foncé `#4f3423` · jaune `#eed49a`. Pas de fluo.

## Lumière
- Jour : soleil chaud 2,5 depuis (-22, 30, 18), ciel `#a9cfe2`, exposition 0,82.
- Aube (« le lendemain ») : soleil rasant orangé 1,9, ciel `#f1c9b0`.
- Intérieur : lumière chaude des fenêtres + lustre.
- Nuit : ciel étoilé + lune, fenêtres allumées (`vitre.emissiveIntensity`), lampadaires orange.
- Post-traitement (depuis l'ép. 2) : **aucun flou**, couleurs vives (saturation 1,32, contraste 1,07), suréchantillonnage 1,5×. Réglages `window.LOOK` dans l'épisode.
- Accessoires de nuit (`persos.js` → `accessoire`) : bonnet rayé bleu (maire), bigoudis (Josiane), lampe torche (Raymond).

## Règles fixes
- Nuvely = forme papillon, dessus blanc matelassé, côtés gris en maille. Aucune promesse médicale.
- Prix affiché « 39,90.- » (barré « 59,90.- »), dit « trente-neuf quatre-vingt-dix ».
- 9:16, 25–35 s, accroche avant 2 s.

## Épisodes
1. `ep01_conseil.json` + `ep01.js` — « Conseil municipal extraordinaire » (ancien rendu avec flou maquette).
2. `ep02_sommeil.json` + `ep02.js` — « Opération Sommeil » (3 h du matin, toute la ville éveillée sauf Bernard).

Rendu : `SCRIPT=ep02_sommeil.json PAGE=ep02.html python3 construire.py <voix> <sortie.mp4>`.

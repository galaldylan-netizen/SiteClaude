# La ville — plan fixe (ne jamais déplacer un bâtiment)
Repère : 1 unité ≈ 1 m. Nord = -z. Code : `src/decors/ville.ts`.

| Lieu | Position | Détails |
|---|---|---|
| Place de la Fontaine (pavés) | centre (0,0), 28 × 28 | fontaine animée au centre, bancs, lampadaires aux coins |
| Mairie + tour de l'horloge | nord, z = -19 | crème, toit d'ardoise, colonnes, drapeau terracotta ; horloge réglable `V.heure(h, m)` |
| Boulangerie (Inès) | est, x = 19, z = -6 | store terracotta/crème, vitrine pains + croissants, balcon |
| Café de la Place | est, x = 19, z = 4 | store vert sauge, terrasse (2 tables, parasols) vers x = 12,6 |
| Pharmacie (M. Albert) | ouest, x = -19, z = -6 | croix verte lumineuse |
| Bureau de poste | ouest, x = -19, z = 4 | enseigne bleu pastel, boîte aux lettres jaune |
| Parc | sud-est de la place (x 2,5–12,5 ; z 5–13) | pelouse, 3 arbres, bancs, fleurs |
| Rue | z = 19 (est-ouest) | voitures garées, panneau « Place de la Fontaine », limite 30 |
| Maison de Kaï | sud, x = -4, z = 28 | bleu pastel, volets crème, porte terracotta, balcon |
| Chambre de Kaï (intérieur) | décor séparé à x = 300 | lit (tête vers -z, matelas y = 0,56), table de nuit + lampe, ordi, étagère de figurines, poster de l'anime fictif « Lame d'Aurore », fenêtre sur la ville la nuit |

Ambiances (`moteur/ambiance.ts`) : matin, jour, golden, soir, nuit (fenêtres et lampadaires allumés via `A.ville(V)`).
Images de référence : `bible/images/`.

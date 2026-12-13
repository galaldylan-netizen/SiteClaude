# Mémoire du projet (Dylan · Nuvely)

Lu automatiquement au début de chaque session. Garder court et à jour.

## Skills vidéo installés (`.claude/skills/`)
À utiliser pour toute vidéo (pub, TikTok, Reels, Shorts, Petitbourg).
- **ai-video** (TimoteoAltobrando/ai-video-skill) : méthode complète de la première idée à la livraison. Elle avance dans cet ordre : intake, analyse, direction, script, production, révisions, livraison. Voir `references/direction.md`, `editing.md`, `music.md` et `delivery.md`. Outils utiles : `scripts/contact_sheet.py` et `measure_music.py`.
- **Melvynx/video-agent-skills** :
  - `editing` : point d'entrée.
  - `studio-script` : scripts courts, 22 formules de hooks, passe « humanize » et `ai-tells.md` pour éviter le texte qui sonne IA.
  - `short-editing` : moteur de montage motion design 9:16 (Node + Chrome + ffmpeg).
  - `steal` : copier un style de montage en le mesurant.
  - `clips` : une vidéo longue découpée en shorts.
  - `vox` : animation collage papier.
  - Autres : `broll`, `publish`, `outliers`, `insta-audit`, `youtube-editing`, `short-translate`, `codex-images`.
  - `pourquoi-acheter-editing-ia-pro` est une page de vente du cours de l'auteur, sans utilité.
- **aituber-api** (aituberapp/ai-video-skill) : API payante AITuber. Il faut une clé `AITUBER_API_KEY`, et l'hôte app.aituber.app n'est pas autorisé par le réseau de la session cloud.
- **explainer-video** (lubomier) : explainer animé sous Remotion. Personnages et décors dessinés par IA, voix, musique, bruitages, sous-titres et vérifications audio/mise en page. Voir `ADAPTERS.md` pour brancher les générateurs.
- **remotion-motion-graphics** (haidrrrry) : motion design en Remotion (React). Hooks, textes animés, CTA, règles de design, exemples dans `examples/src`.
- Dépendances externes : Treg, ElevenLabs, Codex et yt-dlp demandent des comptes ou des clés. Demander à Dylan avant tout usage payant.

## Règles vidéo Nuvely (validées par Dylan)
- Prix écrit « 39,90.- », avec « 59,90.- » barré. Jamais « CHF » ni « € ».
- Prix dit « trente-neuf quatre-vingt-dix ». Jamais « nonante », jamais « francs ».
- Aucune promesse santé ou médicale : ce n'est pas un dispositif médical.
- Pas de tisane dans les histoires.
- Nuvely = forme papillon, dessus blanc matelassé, côtés gris en maille. Toujours fidèle aux photos.
- Style visuel aimé : personnages façon Mii (Wii/Wii U). Jamais de flou artistique. Couleurs vives.
- Rythme dynamique : le produit reste 1–2 s à l'écran. Pas de « regarde-le bien ». Hook en moins de 2 s. Format 9:16, 25–35 s.
- Voix : narrateur **fr-CH-Fabrice** (edge-tts), validé. Remy et Henri ont été refusés (« trop raide, fait IA »).
- Toujours vérifier avant d'envoyer : planche d'images + transcription Whisper du son final. Sous-titres synchronisés sur la voix réelle.
- **Ne jamais écrire ni dire « Petitbourg »** dans aucune vidéo : dire « dans cette ville » (demande de Dylan, 12/2026).
- **Dézoomer** : Dylan a trouvé les vidéos postées « trop zoomées ». Plans plus larges partout (DEZOOM 1,65 dans `shonen/outils.js`, 1,35 dans le studio). Gros plans rares.
- **Tout le texte à l'écran en jaune** (#FFE135, contour noir) : « ça capte l'attention ».
- **PAS de musique de fond** (Dylan, 13/12/2026) : il ajoute la sienne dans TikTok. `preparer.py` ignore `musique` sauf avec `--musique`. Bruitages gardés.
- **Texte qui ne clignote JAMAIS** (redit le 13/12/2026 : les groupes de 3 mots clignotaient encore) : sous-titres = PHRASE entière (≤ 7 mots, sinon coupée en 2), 1–2 lignes, sans animation, gardés pendant les pauses < 0,7 s ; hook et puces affichés nets dès la 1re image. **Aucun flash blanc / fondu / effet flou** (`Flash` désactivé). Vérifier à chaque vidéo (planche à 10 i/s sur le début).
- **Oreiller à l'échelle du personnage** (Dylan) : Nuvely = 0,5 × taille du perso (géant taille 13 → Nuvely géant), la tête posée DESSUS (mesurer avec Box3).
- **Oreiller : toujours utiliser `studio/src/accessoires/dodo.ts`** (Dylan, 13/12/2026) : `tenirNuvely(NH, c, main)` = tenu DANS LA MAIN par le bord (pas contre le bras) ; `dormirSur(NH, c, {x, z, ry, sol})` = oreiller À PLAT et EN TRAVERS du corps, tête posée dessus, rien qui traverse la nuque (mesuré Box3). Ranger les accessoires qui pointent en l'air quand le perso est couché (ex. lames).
- **VRAIS CRIS + voix moins robot** (Dylan, 13/12/2026 : « il crie pas, ça fait trop robot ») : persos en voix **en-US-AndrewMultilingualNeural** (héros) / **en-US-BrianMultilingualNeural** (rival), qui parlent français, plus naturelles que Remy/Henri. `"cri": true` → `crier()` dans preparer.py (voix montée, dernière syllabe étirée ×2 avec montée de hauteur, doublage, compression, saturation légère). Andrew dit « Nouvelé » : écrire « C'est le Nuvely. » ; éviter « Orbe tourbillon » (mal prononcé). Onomatopées : une fois apparues, elles RESTENT (Ono ne disparaît plus) — jamais de boucle `lt % x`.
- **Zone sûre TikTok** (`ZS` dans `habillage/Habillage.tsx`) : texte entre y 280 et 1340, x 90–900 ; hook y 300, sous-titres 1180, puces ≤ 1320, carte prix y 900 → cadrer les visages AU-DESSUS de y ≈ 900 dans le plan prix.

## Studio vidéo `studio/` (Remotion + React + TS + Three.js) — créé le 13/12/2026
- Brief de Dylan : « studio de production » d'épisodes verticaux 30–60 s, ville européenne miniature + personnages style manga, humour, codes TikTok, 100 % gratuit (aucune API payante, voix `say` de macOS ou équivalent gratuit).
- Mode d'emploi : `studio/README.md`. Règles : `studio/bible/regles.md`. Plan de la ville : `studio/bible/ville.md`. Fiches : `studio/bible/personnages/`.
- Casting : **Kaï** (héros, cheveux rouges, sweat vert sauge / pyjama bleu pastel), **Inès** (boulangère), **M. Albert** (pharmacien). Voix dans `bible/voix.json`.
- Audio : `python outils/preparer.py src/episodes/<id>/script.json` (edge-tts dans le cloud car pas de `say` sous Linux ; `say` utilisé automatiquement sur Mac). Bruitages et musiques générés par code.
- edge-tts dans le cloud : ajouter `/root/.ccr/ca-bundle.crt` au certifi du venv sinon erreur SSL.
- Rendu : `npx remotion bundle` une fois, puis `remotion still|render <bundle> <Comp> --gl=swangle --browser-executable=/opt/pw-browsers/chromium_headless_shell`. Contrôle : `outils/planche.sh`.
- Pièges : objets enfants de la chambre = coordonnées LOCALES (chambre décalée à x = 300) ; cadre vertical = champ horizontal étroit (≈ 32°), viser les personnages.
- « Profondeur de champ macro » du brief ≠ règle « jamais de flou » : on garde zéro flou (profondeur par lumière + brume lointaine). À confirmer avec Dylan.
- Épisode 1 « Soirée anime » (`ep01`, 38,7 s) : Kaï regarde des anime le soir, n'arrive pas à se caler sur son coussin plat, Inès et M. Albert lui conseillent le Nuvely.
- **Style « blocs propres »** (références TikTok de Dylan, 13/12/2026) : avatars en blocs arrondis + visage décalque (`personnages/avatar.ts`, `castingBlocs.ts`), chats fatigués, rendu `Episode propre` (AO + bloom léger + ACES, sans contour, `STYLE.propre = true`). Hook en bandeaux jaunes.
- Danse par capture de mouvement : `outils/pose.py` (MediaPipe, venv pose-env) → `outils/retarget.py` → `public/danses/danse1.json` (590 images à 30 i/s), appliquée avec `danse(c, D, image)`.
- Musique : beat ORIGINAL `danse` (99 BPM) dans preparer.py. La chanson de la vidéo de référence est sous droits : ne pas l'intégrer ; Dylan peut ajouter le son tendance dans TikTok (bibliothèque musicale commerciale).
- Pub « Tout le monde est fatigué » (`ep02`, 29,6 s) : Kaï danse 3,4 s → toute la ville fatiguée, même les chats → sauf Kaï → Nuvely → toute la ville danse.
- **Personnages 3D v2** (`personnages/perso3d.ts`, `casting3d.ts`) — niveau des références TikTok de Dylan (créatures nocturnes, guirlandes) : yeux 3D + paupières, vraies mèches de cheveux (`cheveux` style kai/carre/chignon…), fesses qui rebondissent, chats en fourrure (shell fur de `lion.ts`, clé de cache partagée sinon timeout). Rendu avec `--timeout=120000`.
- Retours Dylan sur ep02 : narrateur dit « Dans cette ville… » AVANT la danse ; danse fidèle à la référence (twerk) ; mouvements EXAGÉRÉS (`danseShow`, ex 1.4, twerkAmp 1.2) ; dodos et réveils DANS les maisons (`decors/chambres3d.ts`) ; jamais de chats dans l'eau ; chaque détail soigné (cheveux).
- ep02 v2 : `voix-ia/rendu/nuvely_ville_fatiguee_v2.mp4` (29,9 s, Kaï).
- **Règle fin de vidéo (Dylan, 13/12/2026)** : c'est le PERSONNAGE (Kaï) qui dit « Nuvely. Trente-neuf quatre-vingt-dix. Le lien est dans la bio. » à la fin de chaque vidéo (plus le narrateur).
- Pub ninja `ep03` « Le village qui ne dort pas » (38,9 s) : Dylan a demandé « Konoha » et le démon renard « Kyûbi » (Naruto). Comme c'est une pub commerciale, j'ai gardé un univers ORIGINAL : « village caché », bandeau avec un emblème lune (`texEmbleme`), « démon renard à neuf queues » (folklore kitsune, `personnages/renard.ts`), décor `decors/village.ts`, `castingNinja`. Musique `ninja` + `tension` (originales).
- **Règle ACCROCHE (Dylan, 13/12/2026)** : « les gens ne restent pas jusqu'à la fin ». Toujours : hook PERTINENT dès la 1re seconde (le perso crie / action en cours + texte qui crée une question, ex. « Il cherche son père… / … et il trouve ÇA ») ; un REBONDISSEMENT toutes les 3–5 s jusqu'à la toute fin (même après le produit) ; des personnages qui CRIENT à certains moments (`"cri": true` dans script.json → voix plus aiguë, rapide et forte dans preparer.py).
- **Mode anime** (`personnages/anime.ts`, `animiser(c)`, `castingAnime`) : cel-shading, contours, yeux peints, menton en V. Dylan veut la qualité MAX et des décors très détaillés (`decors/aventure.ts` : île, forêt des géants, sommet, cabane).
- Pub « chasseur » `ep04` (36,2 s, univers chasseur ORIGINAL inspiré du genre, sans noms ni persos de l'anime demandé) : Kaï crie « Papaaa ! » → carte → forêt + monstre → Inès « il dormait debout » → cabane vide, lettre + Nuvely → réveil → le père surgit « C'est MON oreiller ! » → prix. `voix-ia/rendu/nuvely_chasseur_pere.mp4`.
- **Pubs « genre anime »** (Dylan, 13/12/2026 : One Piece / L'Attaque des Titans / Death Note, « respecte les tenues » et « décors emblématiques ») : univers ORIGINAUX (pub commerciale), codes du genre seulement. `castingGenre(par, 'pirate'|'soldat'|'genie')` + options de `perso3d` (chapeau paille/feutre, harnais, lames, cape, costume, trench, echarpe, short, bottes). Décors : `decors/pirate.ts` (navire, tempête, île au trésor), `decors/murs.ts` (ville fortifiée, porte, canons, géant), `decors/nuitville.ts` (chambre, rue néon, toit sous la pluie).
  - ep05 `nuvely_pirates_tresor.mp4`, ep06 `nuvely_geant_murs.mp4`, ep07 `nuvely_carnet_genie_v2.mp4` (~34 s chacune).
  - ep07 v2 (demande de Dylan « on ne reconnaît pas Death Note ») : démon ORIGINAL qui croque une pomme derrière Kaï (`personnages/demon.ts`, crâne pâle à cornes, cape, ailes) dans le hook, « pourquoi », « évidemment » et le prix.
  - preparer.py : `"cri": true` et son `tonnerre`.
- **Règle FIN (Dylan, 13/12/2026)** : toujours la même chute — quelqu'un tombe/s'endort sur le Nuvely → « J'ai bien dormi… c'était quoi ce truc ? » → Kaï dit le prix. Histoires FARFELUES, hook qui fait comprendre l'univers.
- **Règle DÉCOR (Dylan)** : le décor est la priorité n°1 — le plus détaillé possible, en respectant les codes de l'anime (univers ORIGINAUX, sans noms ni designs copiés).
- Série 3 pubs « genre anime » v2 (13/12/2026) :
  - ep08 ninja `nuvely_ninjas_masques.mp4` (27,8 s) : forêt de géants `decors/foretninja.ts`, ninjas masqués à manteau noir + emblème croissant-nuage rouge ORIGINAL (options perso3d `manteau`, `masque`, `epaules`), clones, spirale → le ninja atterrit sur le Nuvely.
  - ep09 pirate `nuvely_festin_capitaine.mp4` (31,3 s) : festin sur le navire `decors/festin.ts`, roi des mers, ventre qui gonfle → bascule sur le trésor.
  - ep10 combattants `nuvely_trop_puissant.mp4` (31,2 s) : `decors/combat.ts` (plaines à pitons en strates, ville de dômes, chambre ronde x = 300, prairie à moutons, nuage d'or), aura dorée (dans Ep10), Kaï aux cheveux dorés (`castingGenre('combat')`, `C.kaiOr`) qui ne peut plus s'éteindre → le maître sort le Nuvely.
  - ep11 titans `nuvely_geant_voleur.mp4` (~31 s) : un géant a volé un oreiller ; la SCIENTIFIQUE survoltée (`C.savante`) et le CAPITAINE impassible maniaque de propreté qui ne dort jamais (`C.capitaine`, dans `castingGenre('soldat')`) ; nouveau décor `decors/caserne.ts` (x = 300). Le géant s'endort allongé dans la plaine, la tête sur le petit Nuvely ; c'est le capitaine qui dit « J'ai bien dormi ».
- ep12 « rivaux » `nuvely_rivaux_vallee.mp4` (~28,6 s) : Dylan a demandé Naruto/Sasuke/Rasengan + la vallée aux statues de Madara/Hashirama → gardé ORIGINAL (pub commerciale) : Daiki (blond en pointes, tenue noire à épaules orange, n'abandonne jamais) vs Akira (cheveux noirs, tunique indigo, yeux rouges, « Tch. »), `castingGenre('rivaux')`, « Orbe tourbillon », décor `decors/vallee.ts` (gorge en strates, cascade, 2 statues géantes ORIGINALES, rive d'atterrissage x 14,5 z 36). Kaï absent à la demande de Dylan : c'est Daiki qui dit le prix. v2 : Dylan a exigé les vrais noms « Naruto » et « Sasuke » (voix + sous-titres ; TTS : écrire « Sassouké » sinon « Sazouké ») → `nuvely_naruto_sasuke.mp4` ; designs, technique et décor restent originaux.
- **Règle PERSONNAGES SECONDAIRES (Dylan, 13/12/2026)** : ils doivent avoir le CARACTÈRE et le rôle des persos de l'anime (ex. pirate : cuisinier dragueur, épéiste qui dort et se perd, navigatrice qui aime l'argent), pas des figurants génériques. Kaï garde son look mais reçoit des marqueurs du héros du genre (ex. petite cicatrice sous l'œil). Limite (pub commerciale) : pas de copie exacte des designs signatures (combo coiffure + couleur + accessoires d'un perso précis) ; on garde rôle, caractère, codes, avec un look propre.
- En pause : 3 pubs comparatives dans la ville (`shonen/pub_voisins.js`, `pub_bus.js`, `pub_test.js` à écrire) — à reprendre, éventuellement dans le studio.

## Projets vidéo
- `voix-ia/pub-nuvely/v5` : décor New York. Contient les histoires clans, voisin, course et maire.
- `voix-ia/pub-nuvely/petitbourg` : ville miniature 3D. Bible dans `BIBLE.md`.
  - Épisode 1 « Conseil municipal extraordinaire » livré.
  - Épisode 2 « Opération Sommeil » : style Mii validé par Dylan, **sans flou**, couleurs vives, haute qualité (suréchantillonnage, CRF 15).
  - Idées pour la suite : « Le plan Orange », « Le colis disparu ».
- `voix-ia/pub-nuvely/shonen` : univers anime shōnen ORIGINAL (pas de Dragon Ball : ni persos, ni noms, ni répliques). Pub « Le combat » (Kaï vs Brutus).
  - Ce sont des **publicités autonomes**, jamais « épisode 1/2 ».
  - Nuvely de référence : `shonen/nuvely.js` (dessus blanc matelassé losanges + bouton, côtés maille NOIRE, 60×30×12 cm, échancrures douces). L'ancien modèle « os » est abandonné.
  - Rendu cel-shading : `T.ColorManagement.legacyMode = false` (sinon couleurs pastel) ; épaisseur des contours en *uniform* (sinon three.js réutilise le même shader pour toutes les épaisseurs).
  - Codes TikTok appliqués : action < 1 s, hook texte en haut, sous-titres Montserrat 900 mot à mot (y≈1180), onomatopées Bangers, impact frames, jauge d'énergie, carte prix + « LIEN EN BIO ».
  - Construire : `python3 shonen/construire.py dossier_voix sortie.mp4 [t1,t2 aperçu]` (réutilise `petitbourg/rendre.js`).
- TTS : `voix-ia/tts_edge.py`. Rendus dans `voix-ia/rendu/` (non versionné).

## Vidéo de référence « city-stade » (TikTok TrendTrack, analysée le 12/12/2026)
- Format : 35 s, 24 i/s, 774×576, en français. Les dialogues sont en argot de quartier : la mère vient chercher son fils au foot.
- Style 3D semi-réaliste façon jeu vidéo, entre les Sims et GTA :
  - personnages humains riggés, aux yeux stylisés (vairons) ;
  - animations du corps type Mixamo : marcher, frapper le ballon, tomber ;
  - lèvres synchronisées dans les gros plans.
- Décor :
  - un city-stade 3D (pelouse, grillage, buts) ;
  - en fond, des immeubles haussmanniens et le Sacré-Cœur, probablement une image plaquée derrière ;
  - passage du jour à la nuit, avec projecteurs.
- Montage :
  - alternance de plans larges et de gros plans visage, un plan par réplique ;
  - une voix différente par personnage ;
  - sous-titres blancs, petits, centrés en bas.
- Comment elle a été faite : hypothèse non vérifiée.
  - Claude pilote probablement Blender en Python, avec des personnages riggés (Character Creator, Daz ou Mixamo) et leurs animations.
  - Ensuite : voix IA de type ElevenLabs, lip sync par shape keys (Rhubarb), montage ffmpeg ou Remotion.
- Limite de la session cloud :
  - les banques de personnages (Mixamo, Sketchfab) ne sont pas accessibles ;
  - Dylan doit fournir les fichiers (.fbx ou .glb), ou autoriser ces sites.
  - Blender peut s'installer par pip (`bpy`).

## Divers
- Boutique Shopify nuvely.net : ne jamais publier un thème sans accord explicite.
- Branche de travail : `claude/bold-franklin-9d4j5t`.

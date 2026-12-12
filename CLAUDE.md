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

## Projets vidéo
- `voix-ia/pub-nuvely/v5` : décor New York. Contient les histoires clans, voisin, course et maire.
- `voix-ia/pub-nuvely/petitbourg` : ville miniature 3D. Bible dans `BIBLE.md`.
  - Épisode 1 « Conseil municipal extraordinaire » livré.
  - Épisode 2 « Opération Sommeil » : style Mii validé par Dylan, **sans flou**, couleurs vives, haute qualité (suréchantillonnage, CRF 15).
  - Idées pour la suite : « Le plan Orange », « Le colis disparu ».
- TTS : `voix-ia/tts_edge.py`. Rendus dans `voix-ia/rendu/` (non versionné).

## Divers
- Boutique Shopify nuvely.net : ne jamais publier un thème sans accord explicite.
- Branche de travail : `claude/bold-franklin-9d4j5t`.

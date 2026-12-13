# Studio vidéo — « la ville »

Production d'épisodes verticaux (1080 × 1920, 30 i/s, 30–60 s) avec Remotion + React + TypeScript + Three.js + FFmpeg.
Tout est local et gratuit : aucune API payante, aucune clé.

## Créer un nouvel épisode (ce que Dylan demande : « fais un épisode où… »)
1. `src/episodes/epXX/script.json` : répliques (`qui`, `texte`, `sous` = texte affiché si différent), bruitages (`sons`), musiques (`musique`).
   Repères de temps : `"r3"` = début de r3, `"r3>"` = fin de r3, `"r3+0.4"` = décalage.
2. Audio : `python outils/preparer.py src/episodes/epXX/script.json`
   → voix, découpe des silences, minutage mot à mot (Whisper), synchro labiale, bruitages et musique générés par code, mix.
   - Sur Mac : la commande `say` est utilisée automatiquement (voix « say » de `bible/voix.json`).
   - Ailleurs (session cloud) : edge-tts gratuit (`EDGE=chemin/edge-tts`). Forcer : `MOTEUR=say` ou `MOTEUR=edge`.
3. `src/episodes/epXX/EpXX.tsx` : un plan par réplique ou par action (caméra, poses, expressions, habillage). Copier `ep01` comme modèle.
4. Déclarer la composition dans `src/Racine.tsx` (`calculateMetadata={metaEpisode('epXX')}` cale la durée sur l'audio).
5. Vérifier : `outils/planche.sh EpXX "30 120 300 …" exports/planche.jpg` (images fixes), corriger, puis rendre :
   `npx remotion render src/index.ts EpXX exports/epXX.mp4`
6. Contrôle final : planche d'images de la vidéo + transcription Whisper du son.

## Prévisualiser
`npm run studio` (Remotion Studio dans le navigateur) — compositions `TestVille` (décor + casting) et `EpXX`.

## Organisation
- `src/moteur/` : matériaux anime, contours, caméra (`camSet`, DEZOOM), ambiances lumineuses, pont Remotion ↔ Three.js, ossature d'épisode.
- `src/decors/` : la ville (`ville.ts`), la chambre de Kaï (`chambre.ts`), textures peintes par code.
- `src/personnages/` : visage dessiné, corps articulé + poses, casting.
- `src/accessoires/` : Nuvely (modèle fidèle aux photos).
- `src/habillage/` : sous-titres jaunes, hook, onomatopées, carte prix, polices.
- `src/episodes/` : un dossier par épisode (script + plans).
- `public/` : polices, audio des épisodes (généré).
- `outils/` : `preparer.py` (audio), `planche.sh` (contrôle visuel).
- `bible/` : règles, ville, personnages, voix.

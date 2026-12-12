# Pubs Nuvely « storytime » (v3)

Format : une vidéo d'illustration plein écran par phrase (coupes franches), gros sous-titres synchronisés,
fin sur les photos produit + carte prix « 39,90.- ».

- Clips : Mixkit (licence gratuite), IDs dans `script_*.json` (champ `vid`, `fx` = cadrage horizontal 0–1).
  Téléchargement : `https://assets.mixkit.co/videos/<id>/<id>-720.mp4` (ou -1080).
- Voix : `python ../../tts_edge.py script_h.json dossier_voix` (Ariane, edge-tts, DEBIT=+12%).
- Rendu : `CLIPS=dossier_clips python3 construire3.py h dossier_voix sortie.mp4`.

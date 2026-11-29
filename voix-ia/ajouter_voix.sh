#!/bin/bash
# Ajoute une voix IA (voix macOS) calée sur les sous-titres de "commander_en_chine_ep2".
# Usage : bash ajouter_voix.sh chemin/vers/commander_en_chine_ep2.MP4 [Voix]
# Besoin : macOS (commande say) + ffmpeg (brew install ffmpeg)
set -euo pipefail

VIDEO="${1:?Donne le chemin de la vidéo}"
VOICE="${2:-Thomas}"          # ex. "Audrey (Premium)", "Thomas"
RATE="${RATE:-190}"           # mots par minute (190 = rythme TikTok)
MUSIQUE="${MUSIQUE:-0.30}"    # volume du son d'origine sous la voix (0 = coupé)
OUT="${VIDEO%.*}_voix.mp4"
TMP="$(mktemp -d)"

# début ; fin ; texte prononcé (écrit phonétiquement quand il le faut)
LIGNES=(
"0.0;4.5;Le meilleur moyen de commander en Chine à bas prix ?"
"4.5;7.2;Ton pote dit : Love-go-baï, c'est les meilleurs."
"7.2;8.3;Faux !"
"8.3;9.8;Love-go-baï, c'est un agent."
"9.8;13.4;Et un agent te prend une taxe sur chaque produit commandé."
"13.4;16.1;Aucune garantie en cas de perte de colis."
"16.1;18.5;Et des délais de livraison non respectés."
"18.5;21.8;En plus, tu sais même pas ce que tu commandes."
"21.8;23.9;À la place, utilise un transitaire."
"23.9;27.8;Tu commandes toi-même la marchandise sur des applis comme seize quatre-vingt-huit ou Tao-bao."
"27.8;31.4;Et tu peux payer directement avec Apeul Pé ou Gougueul Pé."
"31.4;34.1;Beaucoup plus simple, et pas de frais cachés."
"34.1;37.7;La marchandise arrive en un à deux jours chez le transitaire."
"37.7;40.4;Il l'emballe, et tu reçois tout chez toi."
"40.4;44.8;Et si tu perds ton colis, tu es remboursé de la totalité du contenu."
"44.8;49.2;Commente « Chine » si tu veux savoir comment faire !"
)

tts() { # $1 = texte, $2 = fichier de sortie
  if [ -n "${TTS_CMD:-}" ]; then "$TTS_CMD" "$1" "$2"; else say -v "$VOICE" -r "$RATE" -o "$2" "$1"; fi
}

INPUTS=(-i "$VIDEO")
FILTRE="[0:a]volume=${MUSIQUE}[bg];"
MIX="[bg]"
n=0
for l in "${LIGNES[@]}"; do
  IFS=';' read -r debut fin texte <<< "$l"
  n=$((n+1))
  f="$TMP/l$n.aiff"
  tts "$texte" "$f"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  # Si la phrase dépasse la durée du sous-titre, on l'accélère juste ce qu'il faut (max x1.5)
  tempo=$(awk -v d="$dur" -v a="$debut" -v b="$fin" 'BEGIN{t=d/(b-a-0.1); if(t<1)t=1; if(t>1.5)t=1.5; printf "%.3f", t}')
  ms=$(awk -v a="$debut" 'BEGIN{printf "%d", a*1000+80}')
  printf "%2d) %5.2fs dispo / voix %5.2fs -> x%s  %s\n" "$n" "$(awk -v a="$debut" -v b="$fin" 'BEGIN{print b-a}')" "$dur" "$tempo" "$texte"
  INPUTS+=(-i "$f")
  FILTRE+="[$n:a]aresample=48000,atempo=${tempo},adelay=${ms}|${ms},volume=1.6[v$n];"
  MIX+="[v$n]"
done
FILTRE+="${MIX}amix=inputs=$((n+1)):duration=first:normalize=0,alimiter=limit=0.95[a]"

ffmpeg -v error -y "${INPUTS[@]}" -filter_complex "$FILTRE" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ac 2 -movflags +faststart "$OUT"
rm -rf "$TMP"
echo "✅ Terminé : $OUT"

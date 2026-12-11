# Pub animée Nuvely (16,5 s, 1080×1920)

Rendu : `node render_pub.js sortie.mp4 30`, puis `python3 sfx_pub.py sfx.wav 16.5`,
puis `ffmpeg -i sortie.mp4 -i sfx.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest pub.mp4`.
Aperçu d'images : `node render_pub.js apercu 30 "2.6,9.8,15"`.
Les textes et les temps des scènes sont dans `pub.html` (objet `T`). Polices : Playfair Display et Poppins (licence OFL).

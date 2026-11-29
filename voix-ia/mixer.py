"""Assemble les lignes l1.wav … l16.wav sur la vidéo, calées sur les sous-titres.
Usage : python mixer.py video.mp4 dossier_lignes sortie.mp4
Règles : chaque phrase démarre quand son sous-titre apparaît (jamais avant),
accélérée au maximum x1.35 si besoin ; si elle déborde encore, la suivante attend la fin.
"""
import os, subprocess, sys
from ast import literal_eval

# lit la liste LIGNES de generer_voix.py sans importer torch
src = open(os.path.join(os.path.dirname(__file__), "generer_voix.py"), encoding="utf-8").read()
LIGNES = literal_eval(src[src.index("LIGNES = [") + 9: src.index("]\n", src.index("LIGNES = [")) + 1])
MUSIQUE = float(os.environ.get("MUSIQUE", "0.30"))
TEMPO_MAX = float(os.environ.get("TEMPO_MAX", "1.35"))


def duree(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", f]).decode())


video, dossier, sortie = sys.argv[1:4]
entrees, filtre, mix = ["-i", video], f"[0:a]volume={MUSIQUE}[bg];", "[bg]"
fin_prec = 0.0
for i, (a, b, texte) in enumerate(LIGNES, 1):
    f = f"{dossier}/l{i}.wav"
    d = duree(f)
    debut = max(a + 0.08, fin_prec + 0.05)
    tempo = min(max(d / max(b - debut - 0.05, 0.3), 1.0), TEMPO_MAX)
    fin_prec = debut + d / tempo
    retard = debut - a
    print(f"{i:2d}) sous-titre {a:5.1f}s  voix {debut:5.2f}→{fin_prec:5.2f}s  x{tempo:.2f}"
          f"{'  (décalée de %.2fs)' % retard if retard > 0.2 else ''}")
    ms = int(debut * 1000)
    entrees += ["-i", f]
    filtre += f"[{i}:a]aresample=48000,atempo={tempo:.3f},adelay={ms}|{ms},volume=1.4[v{i}];"
    mix += f"[v{i}]"
n = len(LIGNES)
filtre += f"{mix}amix=inputs={n+1}:duration=first:normalize=0,alimiter=limit=0.95[a]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *entrees, "-filter_complex", filtre, "-map", "0:v", "-map", "[a]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-movflags", "+faststart", sortie],
               check=True)
print("OK", sortie)

"""Génère une voix off française (Chatterbox multilingue, CPU) calée sur les sous-titres,
puis la mixe avec la vidéo.
Usage : python generer_voix.py video.mp4 sortie.mp4 [voix_reference.wav]
"""
import subprocess, sys, os, tempfile
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

# début ; fin ; texte prononcé
LIGNES = [
    (0.0, 4.5, "Le meilleur moyen de commander en Chine à bas prix ?"),
    (4.5, 7.2, "Ton pote dit : Love Go Buy, c'est les meilleurs."),
    (7.2, 8.3, "Faux !"),
    (8.3, 9.8, "Love Go Buy, c'est un agent."),
    (9.8, 13.4, "Et un agent te prend une taxe sur chaque produit commandé."),
    (13.4, 16.1, "Aucune garantie en cas de perte de colis."),
    (16.1, 18.5, "Et des délais de livraison non respectés."),
    (18.5, 21.8, "En plus, tu sais même pas ce que tu commandes."),
    (21.8, 23.9, "À la place, utilise un transitaire."),
    (23.9, 27.8, "Tu commandes toi-même la marchandise sur des applis comme seize quatre-vingt-huit ou Taobao."),
    (27.8, 31.4, "Et tu peux payer directement avec Apple Pay ou Google Pay."),
    (31.4, 34.1, "Beaucoup plus simple, et pas de frais cachés."),
    (34.1, 37.7, "La marchandise arrive en un à deux jours chez le transitaire."),
    (37.7, 40.4, "Il l'emballe, et tu reçois tout chez toi."),
    (40.4, 44.8, "Et si tu perds ton colis, tu es remboursé de la totalité du contenu."),
    (44.8, 49.2, "Commente « Chine » si tu veux savoir comment faire !"),
]
MUSIQUE = float(os.environ.get("MUSIQUE", "0.30"))


def run(*a):
    subprocess.run(a, check=True)


def duree(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", f]).decode())


def main():
    video, sortie = sys.argv[1], sys.argv[2]
    ref = sys.argv[3] if len(sys.argv) > 3 else None
    torch.manual_seed(int(os.environ.get("SEED", "7")))
    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    tmp = tempfile.mkdtemp()
    entrees, filtre, mix = ["-i", video], f"[0:a]volume={MUSIQUE}[bg];", "[bg]"
    for i, (a, b, texte) in enumerate(LIGNES, 1):
        brut, propre = f"{tmp}/b{i}.wav", f"{tmp}/l{i}.wav"
        kw = dict(language_id="fr", exaggeration=float(os.environ.get("EXAG", "0.6")),
                  cfg_weight=float(os.environ.get("CFG", "0.4")))
        if ref:
            kw["audio_prompt_path"] = ref
        wav = model.generate(texte, **kw)
        torchaudio.save(brut, wav, model.sr)
        # coupe les silences de début et de fin
        run("ffmpeg", "-v", "error", "-y", "-i", brut, "-af",
            "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
            "silenceremove=start_periods=1:start_threshold=-45dB,areverse", propre)
        d = duree(propre)
        tempo = min(max(d / (b - a - 0.1), 1.0), 1.5)
        ms = int(a * 1000 + 80)
        print(f"{i:2d}) dispo {b-a:4.1f}s  voix {d:4.2f}s  x{tempo:.2f}  {texte}", flush=True)
        entrees += ["-i", propre]
        filtre += f"[{i}:a]aresample=48000,atempo={tempo:.3f},adelay={ms}|{ms},volume=1.4[v{i}];"
        mix += f"[v{i}]"
    n = len(LIGNES)
    filtre += f"{mix}amix=inputs={n+1}:duration=first:normalize=0,alimiter=limit=0.95[a]"
    run("ffmpeg", "-v", "error", "-y", *entrees, "-filter_complex", filtre, "-map", "0:v", "-map", "[a]",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-movflags", "+faststart", sortie)
    print("OK", sortie)


if __name__ == "__main__":
    main()

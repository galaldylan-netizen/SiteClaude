"""Régénère des lignes de voix off avec contrôle qualité automatique.
Pour chaque ligne : plusieurs essais Chatterbox, transcription Whisper, on garde l'essai
le plus fidèle au texte, coupé juste après le dernier mot.
Usage : python regenerer_lignes.py dossier_sortie 2 3 4 ...   (numéros de ligne, ou 'all')
"""
import os, re, sys, unicodedata, difflib, subprocess
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
sys.path.insert(0, os.path.dirname(__file__))
from generer_voix import LIGNES

ESSAIS = int(os.environ.get("ESSAIS", "4"))
# Orthographe plus facile à prononcer pour le modèle (le texte de référence reste celui des sous-titres)
PRONONCE = {
    10: "Tu commandes toi-même la marchandise sur des applis comme seize quatre-vingt-huit ou Tao Bao.",
}


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = t.replace("1688", "seize quatre vingt huit").replace("16.88", "seize quatre vingt huit")
    t = t.replace("love go buy", "lovegobuy").replace("love go by", "lovegobuy")
    return re.sub(r"[^a-z0-9 ]+", " ", t).split()


def score(ref, hyp):
    r, h = norm(ref), norm(hyp)
    sm = difflib.SequenceMatcher(None, r, h)
    match = sum(b.size for b in sm.get_matching_blocks())
    return 2 * match / (len(r) + len(h) or 1)  # pénalise mots manquants ET mots en trop


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    nums = range(1, len(LIGNES) + 1) if sys.argv[2] == "all" else [int(x) for x in sys.argv[2:]]
    tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    for n in nums:
        a, b, texte = LIGNES[n - 1]
        dispo = b - a - 0.1
        meilleurs = []
        for k in range(ESSAIS):
            torch.manual_seed(1000 * n + k)
            wav = tts.generate(PRONONCE.get(n, texte), language_id="fr",
                               exaggeration=0.5, cfg_weight=0.5, temperature=0.7)
            f = f"{out}/l{n}_e{k}.wav"
            torchaudio.save(f, wav, tts.sr)
            segs, _ = asr.transcribe(f, language="fr", word_timestamps=True)
            segs = list(segs)
            words = [w for s in segs for w in s.words]
            hyp = " ".join(s.text.strip() for s in segs)
            if not words:
                continue
            debut, fin = max(words[0].start - 0.05, 0), words[-1].end + 0.12
            sc = score(texte, hyp)
            meilleurs.append((sc, fin - debut, f, debut, fin, hyp))
            print(f"  ligne {n} essai {k}: score {sc:.2f}  {fin-debut:.2f}s  « {hyp} »", flush=True)
            if sc >= 0.97 and fin - debut <= dispo * 1.25:
                break
        # meilleur score ; à score quasi égal, le plus court
        meilleurs.sort(key=lambda m: (-round(m[0], 2), m[1]))
        sc, d, f, debut, fin, hyp = meilleurs[0]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af",
                        f"atrim={debut:.3f}:{fin:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(fin-debut-0.06,0):.3f}:d=0.06",
                        f"{out}/l{n}.wav"], check=True)
        print(f"{n:2d}) GARDÉ score {sc:.2f}  {d:.2f}s (dispo {dispo:.1f}s)  « {hyp} »", flush=True)


if __name__ == "__main__":
    main()

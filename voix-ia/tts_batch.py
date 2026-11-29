"""Voix off depuis un script JSON, avec contrôle qualité Whisper.
Pour chaque ligne : jusqu'à ESSAIS générations Chatterbox, transcription, on garde la plus fidèle,
coupée au premier/dernier mot. Écrit l{n}.wav et durees.json dans le dossier de sortie.
Usage : python tts_batch.py script.json dossier_sortie [numéros...]
"""
import json, os, re, sys, unicodedata, difflib, subprocess
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel

ESSAIS = int(os.environ.get("ESSAIS", "4"))
EXAG = float(os.environ.get("EXAG", "0.55"))


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = t.replace("%", " pour cent ").replace("€", " euros ")
    t = re.sub(r"[^a-z0-9 ]+", " ", t)
    for a, b in [("love go by", "lovegobuy"), ("tva", "te ve a"), ("t v a", "te ve a"), ("payes", "paies"), ("paye", "paie"), ("love go buy", "lovegobuy"), ("1688", "seize quatre vingt huit"),
                 ("16 88", "seize quatre vingt huit"), ("20", "vingt"), ("3", "trois"), ("2", "deux"),
                 ("5", "cinq"), ("15", "quinze"), ("1", "un")]:
        t = re.sub(rf"\b{a}\b", b, t)
    return t.split()


def score(ref, hyp):
    r, h = norm(ref), norm(hyp)
    m = sum(b.size for b in difflib.SequenceMatcher(None, r, h).get_matching_blocks())
    return 2 * m / (len(r) + len(h) or 1)


def main():
    lignes = json.load(open(sys.argv[1], encoding="utf-8"))
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    nums = [int(x) for x in sys.argv[3:]] or range(1, len(lignes) + 1)
    tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    dpath = f"{out}/durees.json"
    durees = json.load(open(dpath)) if os.path.exists(dpath) else {}
    for n in nums:
        voix = lignes[n - 1]["voix"]
        cands = []
        for k in range(ESSAIS):
            torch.manual_seed(1000 * n + k)
            wav = tts.generate(voix, language_id="fr", exaggeration=EXAG, cfg_weight=0.5, temperature=0.7)
            f = f"{out}/l{n}_e{k}.wav"
            torchaudio.save(f, wav, tts.sr)
            segs = list(asr.transcribe(f, language="fr", word_timestamps=True)[0])
            words = [w for s in segs for w in s.words]
            if not words:
                continue
            hyp = " ".join(s.text.strip() for s in segs)
            deb, fin = max(words[0].start - 0.05, 0), words[-1].end + 0.12
            sc = score(voix, hyp)
            cands.append((sc, fin - deb, f, deb, fin, hyp))
            print(f"  ligne {n} essai {k}: {sc:.2f} {fin-deb:.2f}s « {hyp} »", flush=True)
            if sc >= 0.95:
                break
        cands.sort(key=lambda c: (-round(c[0], 2), c[1]))
        sc, d, f, deb, fin, hyp = cands[0]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af",
                        f"atrim={deb:.3f}:{fin:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(d-0.06,0):.3f}:d=0.06",
                        "-ar", "48000", f"{out}/l{n}.wav"], check=True)
        durees[str(n)] = {"duree": round(d, 3), "score": round(sc, 2), "entendu": hyp}
        json.dump(durees, open(dpath, "w"), ensure_ascii=False, indent=1)
        print(f"{n:2d}) GARDÉ {sc:.2f} {d:.2f}s « {hyp} »", flush=True)


if __name__ == "__main__":
    main()

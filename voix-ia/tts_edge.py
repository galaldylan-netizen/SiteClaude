"""Voix off naturelle (voix neuronale Microsoft via edge-tts) depuis un script JSON.
Écrit l{n}.wav (48 kHz, coupé au premier/dernier mot) et durees.json, avec contrôle Whisper.
Usage : python tts_edge.py script.json dossier_sortie [numéros...]
Env : VOIX (défaut fr-CH-ArianeNeural), DEBIT (défaut +8%), EDGE (chemin du binaire edge-tts)
"""
import json, os, sys, subprocess, re, unicodedata, difflib, time
from faster_whisper import WhisperModel

VOIX = os.environ.get("VOIX", "fr-CH-ArianeNeural")
DEBIT = os.environ.get("DEBIT", "+8%")
EDGE = os.environ.get("EDGE", "edge-tts")


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", t).split()


def main():
    lignes = json.load(open(sys.argv[1], encoding="utf-8"))
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    nums = [int(x) for x in sys.argv[3:]] or range(1, len(lignes) + 1)
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    dpath = f"{out}/durees.json"
    durees = json.load(open(dpath)) if os.path.exists(dpath) else {}
    proxy = os.environ.get("HTTPS_PROXY")
    for n in nums:
        texte = lignes[n - 1]["voix"]
        brut = f"{out}/l{n}_brut.mp3"
        L = lignes[n - 1]  # voix et débit propres à la ligne (personnages), sinon ceux par défaut
        cmd = [EDGE, "--voice", L.get("tts", VOIX), f"--rate={L.get('debit', DEBIT)}", f"--pitch={L.get('pitch', '+0Hz')}", "--text", texte, "--write-media", brut]
        if proxy: cmd[1:1] = ["--proxy", proxy]
        for essai in range(5):  # le service coupe parfois : on réessaie
            r = subprocess.run(cmd, capture_output=True)
            if r.returncode == 0 and os.path.getsize(brut) > 0: break
            time.sleep(3 * (essai + 1))
        else:
            sys.exit(r.stderr.decode()[-500:])
        segs = list(asr.transcribe(brut, language="fr", word_timestamps=True)[0])
        words = [w for s in segs for w in s.words]
        hyp = " ".join(s.text.strip() for s in segs)
        deb, fin = max(words[0].start - 0.06, 0), words[-1].end + 0.15
        r, h = norm(texte), norm(hyp)
        sc = 2 * sum(b.size for b in difflib.SequenceMatcher(None, r, h).get_matching_blocks()) / (len(r) + len(h) or 1)
        d = fin - deb
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", brut, "-af",
                        f"atrim={deb:.3f}:{fin:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(d-0.06,0):.3f}:d=0.06",
                        "-ar", "48000", f"{out}/l{n}.wav"], check=True)
        durees[str(n)] = {"duree": round(d, 3), "score": round(sc, 2), "entendu": hyp}
        json.dump(durees, open(dpath, "w"), ensure_ascii=False, indent=1)
        print(f"{n:2d}) {sc:.2f} {d:.2f}s « {hyp} »", flush=True)


if __name__ == "__main__":
    main()

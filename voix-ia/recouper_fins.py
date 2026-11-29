"""Recoupe la fin de chaque phrase sur le vrai silence (et non sur l'horodatage Whisper,
qui s'arrête souvent avant la dernière syllabe).
Usage : python recouper_fins.py dossier_final  (n: dossier_source:prefixe_candidats [mot_stop]) ...
ex.   python recouper_fins.py voix_v2 1=voix:l1 ... 20=voix:l20:Mais 22=voix:l26
"""
import glob, json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

SR = 48000


def load(f):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, np.float32)


def fin_silence(a, t0, tmax, seuil_db=-38, tenue=0.12):
    """Premier instant après t0 où le son reste sous le seuil pendant `tenue` secondes."""
    hop = int(0.01 * SR); need = int(tenue / 0.01); calme = 0
    for i in range(int(t0 * SR), min(int(tmax * SR), len(a)) - hop, hop):
        lvl = 20 * np.log10(np.abs(a[i:i + hop]).max() + 1e-9)
        calme = calme + 1 if lvl < seuil_db else 0
        if calme >= need:
            return i / SR - tenue + 0.04
    return min(tmax, len(a) / SR)


def main():
    dest = sys.argv[1]
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    du = json.load(open(f"{dest}/durees.json"))
    for spec in sys.argv[2:]:
        n, rest = spec.split("=")
        parts = rest.split(":"); src, pref = parts[0], parts[1]; stop = parts[2] if len(parts) > 2 else None
        actuel = load(f"{dest}/l{n}.wav")
        best = None
        for c in sorted(glob.glob(f"{src}/{pref}_e*.wav")):
            a = load(c)
            ws = [w for s in asr.transcribe(c, language="fr", word_timestamps=True)[0] for w in s.words]
            if not ws:
                continue
            deb = max(ws[0].start - 0.05, 0)
            # le fichier actuel commence à `deb` dans ce candidat ? (comparaison des 0,4 premières s)
            seg = a[int(deb * SR): int(deb * SR) + int(0.4 * SR)]
            ref = actuel[:len(seg)]
            if len(seg) < len(ref) or not len(ref):
                continue
            err = float(np.mean(np.abs(seg[:len(ref)] - ref)))
            if best is None or err < best[0]:
                best = (err, c, a, ws, deb)
        err, c, a, ws, deb = best
        if stop:
            k = next(i for i, w in enumerate(ws) if w.word.strip().startswith(stop))
            limite = ws[k].start - 0.02; ws = ws[:k]
        else:
            limite = ws[-1].end + 0.7
        fin = fin_silence(a, ws[-1].end - 0.05, limite)
        fin = max(fin, ws[-1].end + 0.08)
        d = fin - deb
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", c, "-af",
                        f"atrim={deb:.3f}:{fin:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(d-0.05,0):.3f}:d=0.05",
                        "-ar", str(SR), f"{dest}/l{n}.wav"], check=True)
        avant = du[n]["duree"]; du[n]["duree"] = round(d, 3)
        print(f"{n:>2}) {c.split('/')[-1]} (écart {err:.4f})  {avant:.2f}s -> {d:.2f}s", flush=True)
    json.dump(du, open(f"{dest}/durees.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()

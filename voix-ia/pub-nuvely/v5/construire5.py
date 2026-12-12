"""Pub « deux clans » 3D : python3 construire5.py dossier_voix sortie.mp4 [t1,t2 aperçu]"""
import json, sys, os, subprocess, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000
def vseg(f):
    """Segments où la voix parle vraiment (les pauses ne font pas avancer les sous-titres)."""
    a = load(f); fr = int(.02 * SR); n = len(a) // fr
    e = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); on = e > e.max() * .06; segs, st, gap = [], None, 0
    for i, v in enumerate(on):
        if v:
            if st is None: st = i
            gap = 0
        elif st is not None:
            gap += 1
            if gap > 10: segs.append([st * .02, (i - gap + 1) * .02]); st = None; gap = 0
    if st is not None: segs.append([st * .02, n * .02])
    return [[round(x, 2), round(y, 2)] for x, y in segs] or [[0, n * .02]]
def capw(s):
    """Sous-titres = texte réellement prononcé, avec les mots clés du champ cap surlignés."""
    if s.get("capw"): return s["capw"]
    import re
    hl = set(w.lower().strip(".,!?…:«»") for m in re.findall(r"\*([^*]+)\*", s.get("cap", "")) for w in m.split())
    out = []
    for w in s["voix"].replace("«", "").replace("»", "").replace("Nuvéli", "Nuvely").split():
        if out and not w.strip(".,!?…:;"): out[-1] += w; continue
        out.append(f"*{w}*" if w.lower().strip(".,!?…:") in hl else w)
    return " ".join(out)
def timeline(script, voix):
    du = json.load(open(f"{voix}/durees.json")); t, tl = 0.0, []
    for i, s in enumerate(script, 1):
        d = du[str(i)]["duree"]; lead = 0.15 if i > 1 else 0.3
        seg = {**s, "capw": capw(s), "vseg": vseg(f"{voix}/l{i}.wav"), "start": round(t, 3), "voixAt": round(t + lead, 3), "voixDur": d, "end": round(t + lead + d + (2.6 if s.get("prix") else s.get("hold", .18)), 3)}
        tl.append(seg); t = seg["end"]
    return tl
def load(f): return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32)
def audio(tl, voix, out):
    n = int(tl[-1]["end"] * SR); v = np.zeros(n); fx = np.zeros(n); rng = np.random.default_rng(3)
    def add(b, s, t, g=1.0):
        i = int(t * SR); k = min(len(s), n - i)
        if k > 0 and i >= 0: b[i:i + k] += g * s[:k]
    def env(m, a, r): tt = np.arange(m) / SR; return np.minimum(tt / a, 1) * np.exp(-tt / r)
    def swish():
        m = int(.3 * SR); tt = np.arange(m) / SR; s = np.convolve(rng.standard_normal(m), np.ones(16) / 16, "same") * np.exp(-((tt - .12) / .06) ** 2); return .5 * s / np.abs(s).max()
    def pop():
        m = int(.12 * SR); tt = np.arange(m) / SR; f = 900 * np.exp(-tt * 25) + 300; return .4 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, .001, .03)
    def ding(f0):
        m = int(1 * SR); tt = np.arange(m) / SR; return .2 * sum(a * np.sin(2 * np.pi * f0 * k * tt) for k, a in ((1, 1), (2, .35))) * env(m, .003, .28)
    def boing():
        m = int(.35 * SR); tt = np.arange(m) / SR; f = 220 + 260 * np.sin(tt * 30) * np.exp(-tt * 8); return .35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, .002, .12)
    for j, s in enumerate(tl, 1):
        add(v, load(f"{voix}/l{j}.wav"), s["voixAt"])
        if j > 1: add(fx, swish(), s["start"] - .08, .8)
        if s.get("sc", s["id"]) in ("clans", "chef", "matin", "essai", "voisin", "file", "maire"): add(fx, pop(), s["start"] + .2)
        if s.get("sc", s["id"]) == "leve": add(fx, boing(), s["start"] + (s["end"] - s["start"]) * .3, .7)
        if s.get("sc", s["id"]) == "reveils":
            for f in s.get("marks", (.42, .64, .86)): add(fx, boing(), s["voixAt"] + s["voixDur"] * f - .15, .9)
        if s.get("sc", s["id"]) in ("change",) or s.get("ok"): add(fx, ding(1046), s["voixAt"] + s["voixDur"] * .55); add(fx, ding(1568), s["voixAt"] + s["voixDur"] * .55 + .1, .6)
        if s.get("stamp"): add(fx, pop(), s["voixAt"] + s["voixDur"] * s.get("stampAt", 1.0) + .05, .9)
        if s.get("sc", s["id"]) == "hero": add(fx, ding(880), s["start"] + .5, .7)
        if s.get("sc", s["id"]) == "hero":
            for f in (.42, .7): add(fx, swish(), s["start"] + (s["end"] - s["start"]) * f - .08, .7)
        if s["id"] == "detail":
            for f in (.3, .55, .78): add(fx, swish(), s["start"] + (s["end"] - s["start"]) * f - .08, .7)
        if s.get("prix"): add(fx, ding(1046), s["start"] + 1.0, .8); add(fx, ding(1568), s["start"] + 1.1, .5)
    v = v / np.abs(v).max() * .95
    envv = np.convolve(np.abs(v), np.ones(SR // 20) / (SR // 20), "same")
    mix = v + .35 * fx * (1 - .6 * np.clip(envv / (envv.max() * .1), 0, 1)); mix = mix / np.abs(mix).max() * .9
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype(np.int16).tobytes())
if __name__ == "__main__":
    voix, out = sys.argv[1], sys.argv[2]
    tl = timeline(json.load(open(os.environ.get("SCRIPT", f"{D}/script.json"), encoding="utf-8")), voix)
    json.dump({"tl": tl}, open(f"{out}.json", "w"), ensure_ascii=False); print(f"durée {tl[-1]['end']:.1f}s", flush=True)
    subprocess.run(["node", f"{D}/rendre5.js", f"{out}.json", out] + sys.argv[3:4], check=True)
    if len(sys.argv) < 4:
        audio(tl, voix, f"{out}.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}.muet.mp4", "-i", f"{out}.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
        print("OK", out)

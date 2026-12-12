"""PETITBOURG : python3 construire.py dossier_voix sortie.mp4 [t1,t2 aperçu]  (SCRIPT=ep01_conseil.json par défaut)"""
import json, sys, os, subprocess, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "..", "v5"))
from construire5 import vseg, capw, load, SR

HOLD = {"conseil_maire": .95, "vote_ok": .6, "mireille": .25, "dernier": .6, "colis": .4, "aerien": .1,
        "nuit_ville": .15, "josiane": .1, "chambre": .2, "produit": .15, "requisition": .15, "nuit_apres": .1, "bureau": .6}

def env30(f):
    """Amplitude de la voix, 30 valeurs par seconde, pour la synchro des lèvres."""
    a = load(f); fr = SR // 30; n = len(a) // fr
    e = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); e = np.clip(e / (np.percentile(e, 95) + 1e-6), 0, 1)
    return [round(float(x), 2) for x in e]

def serrer(voix, dst, gap=.34, pad=.05):
    """Raccourcit les longues pauses à l'intérieur des répliques (rythme plus vif, aucun mot coupé)."""
    os.makedirs(dst, exist_ok=True); du = json.load(open(f"{voix}/durees.json")); out = {}
    for k in du:
        f = f"{voix}/l{k}.wav"; a = load(f); segs = vseg(f); parts = []
        for j, (x, y) in enumerate(segs):
            x0 = max(0, x - pad) if j == 0 else x; y0 = y + (pad if j == len(segs) - 1 else 0)
            parts.append(a[int(x0 * SR):int(y0 * SR)])
            if j < len(segs) - 1: g = segs[j + 1][0] - y; parts.append(a[int(y * SR):int((y + min(g, gap)) * SR)] if g <= gap else np.concatenate([a[int(y * SR):int((y + gap / 2) * SR)], a[int((segs[j + 1][0] - gap / 2) * SR):int(segs[j + 1][0] * SR)]]))
        b = np.concatenate(parts).astype(np.float32); m = int(.01 * SR); b[:m] *= np.linspace(0, 1, m); b[-m:] *= np.linspace(1, 0, m)
        with wave.open(f"{dst}/l{k}.wav", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
        out[k] = {**du[k], "duree": round(len(b) / SR, 2)}
    json.dump(out, open(f"{dst}/durees.json", "w"), ensure_ascii=False, indent=1); return dst

def timeline(script, voix):
    du = json.load(open(f"{voix}/durees.json")); t, tl = 0.0, []
    for i, s in enumerate(script, 1):
        d = du[str(i)]["duree"]; lead = .08 if i > 1 else .3
        hold = 2.1 if s.get("prix") else s.get("hold", HOLD.get(s["sc"], .1))
        seg = {**s, "capw": capw(s), "vseg": vseg(f"{voix}/l{i}.wav"), "env": env30(f"{voix}/l{i}.wav"),
               "start": round(t, 3), "voixAt": round(t + lead, 3), "voixDur": d, "end": round(t + lead + d + hold, 3)}
        tl.append(seg); t = seg["end"]
    return tl

def audio(tl, voix, out):
    n = int(tl[-1]["end"] * SR); v = np.zeros(n); fx = np.zeros(n); amb = np.zeros(n); rng = np.random.default_rng(7)
    tt0 = np.arange(n) / SR
    def add(b, s, t, g=1.0):
        i = int(t * SR); k = min(len(s), n - i)
        if k > 0 and i >= 0: b[i:i + k] += g * s[:k]
    def env(m, a, r): tt = np.arange(m) / SR; return np.minimum(tt / a, 1) * np.exp(-tt / r)
    def cloche(f0):  # cloche de la mairie
        m = int(2.5 * SR); tt = np.arange(m) / SR
        return .3 * sum(a * np.sin(2 * np.pi * f0 * k * tt) * np.exp(-tt / (1.2 / k ** .5)) for k, a in ((1, 1), (2.0, .5), (2.76, .35), (5.4, .15))) * np.minimum(tt / .004, 1)
    def swish():
        m = int(.3 * SR); tt = np.arange(m) / SR; s = np.convolve(rng.standard_normal(m), np.ones(16) / 16, "same") * np.exp(-((tt - .12) / .06) ** 2); return .5 * s / np.abs(s).max()
    def pop():
        m = int(.12 * SR); tt = np.arange(m) / SR; f = 900 * np.exp(-tt * 25) + 300; return .4 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, .001, .03)
    def ding(f0):
        m = int(1 * SR); tt = np.arange(m) / SR; return .2 * sum(a * np.sin(2 * np.pi * f0 * k * tt) for k, a in ((1, 1), (2, .35))) * env(m, .003, .28)
    def marteau():  # coup de marteau en bois
        m = int(.4 * SR); tt = np.arange(m) / SR; s = np.sin(2 * np.pi * 180 * tt) * env(m, .001, .05) + .6 * np.convolve(rng.standard_normal(m), np.ones(6) / 6, "same") * env(m, .0005, .015)
        return .8 * s / np.abs(s).max()
    def souffle():  # « oh ! » collectif : bruit filtré qui monte puis retombe
        m = int(.8 * SR); tt = np.arange(m) / SR; s = np.convolve(rng.standard_normal(m), np.ones(40) / 40, "same") * np.sin(np.pi * np.minimum(tt / .8, 1)) ** 2
        return .45 * s / np.abs(s).max()
    def carton():
        m = int(.35 * SR); s = np.convolve(rng.standard_normal(m), np.ones(25) / 25, "same") * env(m, .01, .08); return .5 * s / np.abs(s).max()
    def chute():
        m = int(.3 * SR); tt = np.arange(m) / SR; s = np.sin(2 * np.pi * 120 * tt) * env(m, .001, .06) + .3 * rng.standard_normal(m) * env(m, .001, .02); return .5 * s / np.abs(s).max()
    def grillon():
        m = int(.5 * SR); tt = np.arange(m) / SR; g = (np.sin(2 * np.pi * 28 * tt) > .3) * np.sin(np.pi * tt / .5); return .05 * np.sin(2 * np.pi * 4300 * tt) * g
    def hibou():
        m = int(.9 * SR); tt = np.arange(m) / SR; f = 420 - 60 * tt; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.exp(-((tt - .15) / .1) ** 2) + .8 * np.exp(-((tt - .6) / .15) ** 2)); return .25 * s
    def grince():
        m = int(.9 * SR); tt = np.arange(m) / SR; f = 500 + 300 * np.sin(tt * 7) + 80 * np.sin(tt * 90); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.convolve(np.abs(rng.standard_normal(m)), np.ones(200) / 200, "same") * np.sin(np.pi * tt / .9)
        return .12 * s / np.abs(s).max()
    def ronfle():
        m = int(1.6 * SR); tt = np.arange(m) / SR; s = np.convolve(rng.standard_normal(m), np.ones(80) / 80, "same") * (1 + np.sin(2 * np.pi * 38 * tt)) * np.sin(np.pi * tt / 1.6) ** 2; return .35 * s / np.abs(s).max()
    def oiseau():
        m = int(.18 * SR); tt = np.arange(m) / SR; f = 3200 + 900 * np.sin(tt * 90); return .08 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .18)
    # --- musique : pizzicato léger, documentaire décalé ---
    mus = np.zeros(n); bpm = 112; beat = 60 / bpm
    prog = [(196, 247, 294), (165, 196, 247), (131, 165, 196), (147, 185, 220)]  # sol – mi m – do – ré
    def pizz(f, g=1.0):
        m = int(.5 * SR); tt = np.arange(m) / SR; return g * .12 * (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt)) * env(m, .002, .09)
    k = 0; tb = .2
    while tb < tl[-1]["end"] - .3:
        ch = prog[(k // 8) % 4]; step = k % 8
        if step in (0, 4): add(mus, pizz(ch[0] / 2, 1.3), tb)
        if step in (2, 3, 6, 7): add(mus, pizz(ch[(step + k // 8) % 3] * 2, .7), tb)
        if step == 5: add(mus, pizz(ch[2] * 2, .5), tb)
        tb += beat / 2; k += 1
    for j, s in enumerate(tl, 1):
        add(v, load(f"{voix}/l{j}.wav"), s["voixAt"])
        sc, d = s["sc"], s["end"] - s["start"]
        if j > 1: add(fx, swish(), s["start"] - .06, .5)
        if sc == "aerien": add(fx, cloche(392), s["start"] + .6, .9); add(fx, cloche(392), s["start"] + 1.6, .6)
        if sc in ("aerien", "bernard", "mireille", "maire_sort", "lendemain", "dernier"):
            for q in range(int(d * 2)): add(amb, oiseau(), s["start"] + rng.uniform(0, d), rng.uniform(.5, 1))
        if sc == "mireille": add(fx, chute(), s["start"] + .62, .8)
        if sc in ("bernard", "mireille", "maire_sort", "odette"): add(fx, pop(), s["start"] + .35, .6)
        if sc == "conseil_maire": add(fx, souffle(), s["voixAt"] + s["voixDur"] + .05, 1.0)
        if sc == "colis": add(fx, carton(), s["start"] + .15, .8); add(fx, ding(1046), s["start"] + .7, .6); add(fx, ding(1568), s["start"] + .8, .4)
        if sc == "vote_ok": add(fx, marteau(), s["start"] + .95, 1.0); add(fx, marteau(), s["start"] + 1.25, .6)
        if sc in ("nuit_ville", "josiane", "operation", "nuit_apres"):
            for q in range(int(d * 2.5)): add(amb, grillon(), s["start"] + rng.uniform(0, d), rng.uniform(.4, 1))
        if sc == "nuit_ville": add(fx, hibou(), s["start"] + .3, .9); add(fx, pop(), s["start"] + d * .62, .8)
        if sc in ("josiane", "operation", "bureau"): add(fx, pop(), s["start"] + .25, .5)
        if sc == "entree": add(fx, grince(), s["start"] + .05, 1.0)
        if sc in ("entree", "chambre"): add(fx, ronfle(), s["start"] + .2, .5)
        if sc == "produit": add(fx, ding(1046), s["start"] + .15, .7); add(fx, ding(1568), s["start"] + .25, .5); add(fx, swish(), s["start"] + d * .3 - .06, .6); add(fx, swish(), s["start"] + d * .6 - .06, .6)
        if sc == "requisition": add(fx, marteau(), s["voixAt"] + s["voixDur"] + .02, .8)
        if sc == "nuit_apres": add(fx, hibou(), s["start"] + .5, .6)
        if sc == "dernier": add(fx, pop(), s["start"] + d * .55, .8)
        if s.get("prix"): add(fx, ding(1046), s["start"] + 1.0, .8); add(fx, ding(1568), s["start"] + 1.1, .5)
    v = v / np.abs(v).max() * .95
    ev = np.convolve(np.abs(v), np.ones(SR // 20) / (SR // 20), "same"); duck = 1 - .55 * np.clip(ev / (ev.max() * .1), 0, 1)
    mus = mus / (np.abs(mus).max() + 1e-9) * .16
    mix = v + .4 * fx * (1 - .5 * np.clip(ev / (ev.max() * .1), 0, 1)) + mus * duck + .5 * amb
    fade = np.minimum(1, (tl[-1]["end"] - tt0) / .6); mix *= np.clip(fade, 0, 1) ** .5 + 0 * fade
    mix = mix / np.abs(mix).max() * .9
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype(np.int16).tobytes())

if __name__ == "__main__":
    voix, out = sys.argv[1], sys.argv[2]; voix = serrer(voix, f"{out}_voix")
    tl = timeline(json.load(open(os.environ.get("SCRIPT", f"{D}/ep01_conseil.json"), encoding="utf-8")), voix)
    json.dump({"tl": tl, "page": os.environ.get("PAGE", "ep01.html")}, open(f"{out}.json", "w"), ensure_ascii=False); print(f"durée {tl[-1]['end']:.1f}s", flush=True)
    subprocess.run(["node", f"{D}/rendre.js", f"{out}.json", out] + sys.argv[3:4], check=True)
    if len(sys.argv) < 4:
        audio(tl, voix, f"{out}.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}.muet.mp4", "-i", f"{out}.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
        print("OK", out)

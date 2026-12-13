"""SHŌNEN : python3 construire.py dossier_voix sortie.mp4 [t1,t2 aperçu]   (SCRIPT=pub_combat.json par défaut)
Réutilise les outils voix de petitbourg (pauses serrées, enveloppe lèvres) ; musique d'action et bruitages propres."""
import json, sys, os, subprocess, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "..", "petitbourg"))
import construire as PB
from construire import serrer, env30, vseg, capw, load, SR

LEAD = {"coup": 1.3}                     # le coup de poing arrive AVANT la première réplique (hook visuel immédiat)
HOLD = {"coup": .45, "baille": .25, "promesse": .3, "dodo": 1.55, "reveil": .55, "round2": .45, "ko": 1.25, "secret": .15, "reponse": .45}

def timeline(script, voix):
    du = json.load(open(f"{voix}/durees.json")); t, tl = 0.0, []
    for i, s in enumerate(script, 1):
        d = du[str(i)]["duree"]; lead = LEAD.get(s["sc"], .08)
        hold = 2.3 if s.get("prix") else HOLD.get(s["sc"], .1)
        seg = {**s, "capw": capw(s), "vseg": vseg(f"{voix}/l{i}.wav"), "env": env30(f"{voix}/l{i}.wav"),
               "start": round(t, 3), "voixAt": round(t + lead, 3), "voixDur": d, "end": round(t + lead + d + hold, 3)}
        tl.append(seg); t = seg["end"]
    return tl

def audio(tl, voix, out):
    n = int(tl[-1]["end"] * SR); v = np.zeros(n); fx = np.zeros(n); amb = np.zeros(n); mus = np.zeros(n); rng = np.random.default_rng(11)
    tt0 = np.arange(n) / SR
    def add(b, s, t, g=1.0):
        i = int(t * SR); k = min(len(s), n - i)
        if k > 0 and i >= 0: b[i:i + k] += g * s[:k]
    def env(m, a, r): tt = np.arange(m) / SR; return np.minimum(tt / a, 1) * np.exp(-tt / r)
    def bruit(m, lis): return np.convolve(rng.standard_normal(m), np.ones(lis) / lis, "same")
    def nrm(s, g): return g * s / (np.abs(s).max() + 1e-9)
    # --- bruitages ---
    def whoosh(dur=.35):
        m = int(dur * SR); tt = np.arange(m) / SR; s = bruit(m, 10) * np.sin(np.pi * tt / dur) ** 2; return nrm(s, .6)
    def impact():  # coup de poing lourd : sous-grave + claquement
        m = int(.9 * SR); tt = np.arange(m) / SR; f = 110 * np.exp(-tt * 9) + 38
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, .001, .22) + .9 * bruit(m, 3) * env(m, .0005, .03) + .4 * bruit(m, 30) * env(m, .002, .15); return nrm(s, 1)
    def explosion():
        m = int(1.6 * SR); tt = np.arange(m) / SR; s = bruit(m, 60) * env(m, .003, .45) + .6 * np.sin(2 * np.pi * np.cumsum(60 * np.exp(-tt * 3) + 30) / SR) * env(m, .002, .5); return nrm(s, 1)
    def charge(dur=1.0):  # montée d'énergie
        m = int(dur * SR); tt = np.arange(m) / SR; f = 180 + 900 * (tt / dur) ** 2
        s = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3 + bruit(m, 4) * .5) * (tt / dur) ** 1.5; return nrm(s, .7)
    def aura_burst():
        m = int(1.2 * SR); tt = np.arange(m) / SR; s = bruit(m, 8) * env(m, .01, .4) * (1 + .5 * np.sin(2 * np.pi * 30 * tt)) + .5 * np.sin(2 * np.pi * 70 * tt) * env(m, .005, .3); return nrm(s, .9)
    def ding(f0, g=.25):
        m = int(1.2 * SR); tt = np.arange(m) / SR; return g * sum(a * np.sin(2 * np.pi * f0 * k * tt) for k, a in ((1, 1), (2, .4), (3, .15))) * env(m, .002, .3)
    def scintille():
        out_ = np.zeros(int(.8 * SR))
        for j, f in enumerate((2093, 2637, 3136, 4186)):
            s = ding(f, .08); i = int(j * .07 * SR); out_[i:] += s[:len(out_) - i]
        return out_
    def oiseau():
        m = int(.16 * SR); tt = np.arange(m) / SR; f = 3400 + 900 * np.sin(tt * 110); return .1 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .16)
    def grillon():
        m = int(.5 * SR); tt = np.arange(m) / SR; g = (np.sin(2 * np.pi * 28 * tt) > .3) * np.sin(np.pi * tt / .5); return .05 * np.sin(2 * np.pi * 4300 * tt) * g
    def ronfle():
        m = int(1.4 * SR); tt = np.arange(m) / SR; s = bruit(m, 80) * (1 + np.sin(2 * np.pi * 38 * tt)) * np.sin(np.pi * tt / 1.4) ** 2; return nrm(s, .3)
    def bip():
        m = int(.12 * SR); tt = np.arange(m) / SR; return .12 * np.sign(np.sin(2 * np.pi * 1320 * tt)) * env(m, .002, .05)
    def tilt():  # « !! » comique
        m = int(.25 * SR); tt = np.arange(m) / SR; f = 900 + 1800 * tt / .25; return .3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, .002, .1)
    # --- musique : combat (batterie + basse + accords), berceuse la nuit ---
    bpm = 150; b = 60 / bpm
    def kick(): m = int(.3 * SR); tt = np.arange(m) / SR; return .9 * np.sin(2 * np.pi * np.cumsum(140 * np.exp(-tt * 30) + 45) / SR) * env(m, .001, .12)
    def snare(): m = int(.25 * SR); tt = np.arange(m) / SR; return .45 * bruit(m, 2) * env(m, .001, .06) + .3 * np.sin(2 * np.pi * 190 * tt) * env(m, .001, .05)
    def hat(): m = int(.05 * SR); return .12 * rng.standard_normal(m) * env(m, .0005, .012)
    def basse(f, dur):
        m = int(dur * SR); tt = np.arange(m) / SR; s = np.sign(np.sin(2 * np.pi * f * tt)) * .5 + np.sin(2 * np.pi * f * tt); return .22 * s * env(m, .004, dur * .6)
    def stab(fs, dur):
        m = int(dur * SR); tt = np.arange(m) / SR; s = sum(((2 * (tt * f * k % 1) - 1)) for f in fs for k in (1, 1.004)); return .05 * s * env(m, .005, dur * .5)
    def boite(f):  # boîte à musique (berceuse)
        m = int(1.4 * SR); tt = np.arange(m) / SR; return .12 * (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * 2 * f * tt) + .15 * np.sin(2 * np.pi * 3.01 * f * tt)) * env(m, .002, .35)
    prog = [(110, (220, 262, 330)), (87.3, (175, 220, 262)), (98, (196, 247, 294)), (82.4, (165, 208, 247))]  # la m – fa – sol – mi
    sec = {s["sc"]: (s["start"], s["end"]) for s in tl}
    calme = (sec["baille"][0], sec["reveil"][0] + .62)        # musique de combat coupée : fatigue → nuit → réveil
    nuit = (sec["dodo"][0], sec["reveil"][0] + .62)
    tb, k = 0.0, 0
    while tb < tl[-1]["end"] - .2:
        st = k % 16; ch = prog[(k // 16) % 4]
        if not (calme[0] - .05 <= tb < calme[1]):
            full = tb >= calme[1]
            if st % 4 == 0 or (full and st == 10): add(mus, kick(), tb)
            if st % 8 == 4: add(mus, snare(), tb)
            if full and st % 2 == 1: add(mus, hat(), tb, .8)
            if not full and st % 2 == 0: add(mus, hat(), tb, .6)
            if st % 2 == 0: add(mus, basse(ch[0] * (2 if st % 4 == 2 else 1), b * .45), tb)
            if st in (0, 6, 12) and full: add(mus, stab(ch[1], b * 1.2), tb)
        tb += b / 2; k += 1
    if sec["baille"][0] < nuit[0]:  # nappe triste pendant le bâillement et la promesse
        m = int((nuit[0] - calme[0]) * SR); tt = np.arange(m) / SR; pad = sum(np.sin(2 * np.pi * f * tt + np.sin(2 * np.pi * .3 * tt)) for f in (110, 131, 165)) * np.minimum(tt / .3, 1) * np.minimum((m / SR - tt) / .2, 1); add(mus, .07 * pad, calme[0])
    mel = [659, 587, 523, 587, 659, 784, 659, 523]; tb = nuit[0] + .1; j = 0
    while tb < nuit[1] - .3: add(mus, boite(mel[j % len(mel)]), tb); tb += .32; j += 1
    for j, s in enumerate(tl, 1):
        add(v, load(f"{voix}/l{j}.wav"), s["voixAt"]); sc, st0, d = s["sc"], s["start"], s["end"] - s["start"]
        if j > 1 and sc not in ("reveil",): add(fx, whoosh(.3), st0 - .12, .5)
        if sc == "coup": add(fx, whoosh(.4), st0 + .02, .9); add(fx, impact(), st0 + .42, 1.0); add(fx, whoosh(.5), st0 + .56, .7); add(fx, explosion(), st0 + 1.0, 1.0)
        if sc == "baille": [add(fx, bip(), st0 + .05 + q * .22, 1) for q in range(4)]
        if sc == "dodo":
            for q in range(int(d * 3)): add(amb, grillon(), st0 + rng.uniform(0, d), rng.uniform(.4, 1))
            add(fx, ronfle(), st0 + .2, .6); add(fx, whoosh(.25), st0 + 1.33, .5); add(fx, ding(1046), st0 + 1.47, .6); add(fx, whoosh(.25), st0 + 2.03, .5); add(fx, ding(1318), st0 + 2.17, .5); add(fx, scintille(), st0 + 2.9, .8)
        if sc == "reveil":
            for q in range(4): add(amb, oiseau(), st0 + rng.uniform(0, .5), 1)
            add(fx, tilt(), st0 + .3, 1); add(fx, charge(.5), st0 + .15, .6); add(fx, aura_burst(), st0 + .62, 1.0); add(fx, impact(), st0 + .62, .6)
        if sc == "round2": add(fx, aura_burst(), st0, .4)
        if sc == "ko": add(fx, charge(.8), st0 + .1, .5); add(fx, whoosh(.3), st0 + .88, 1); add(fx, impact(), st0 + 1.12, 1.0); add(fx, explosion(), st0 + 1.14, .5); add(fx, whoosh(.9), st0 + 1.3, .8); add(fx, ding(2637, .3), st0 + d - .3, 1)
        if sc == "secret":
            for q in range(int(d * 5)): add(amb, oiseau(), st0 + rng.uniform(0, d), rng.uniform(.6, 1))
        if sc == "reponse": add(fx, scintille(), st0 + 1.3, 1)
        if s.get("prix"): add(fx, whoosh(.4), st0, .6); add(fx, ding(1046), st0 + .7, .9); add(fx, ding(1568), st0 + .8, .6); add(fx, scintille(), st0 + 1.4, .8)
    v = v / np.abs(v).max() * .95
    ev = np.convolve(np.abs(v), np.ones(SR // 20) / (SR // 20), "same"); vk = np.clip(ev / (ev.max() * .1), 0, 1)
    mus = mus / (np.abs(mus).max() + 1e-9) * .3
    mix = v + .55 * fx * (1 - .45 * vk) + mus * (1 - .6 * vk) + .5 * amb
    mix *= np.clip((tl[-1]["end"] - tt0) / .5, 0, 1) ** .5
    mix = mix / np.abs(mix).max() * .9
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype(np.int16).tobytes())

if __name__ == "__main__":
    voix, out = sys.argv[1], sys.argv[2]; voix = serrer(voix, f"{out}_voix")
    tl = timeline(json.load(open(os.environ.get("SCRIPT", f"{D}/pub_combat.json"), encoding="utf-8")), voix)
    json.dump({"tl": tl, "page": "../shonen/pub.html"}, open(f"{out}.json", "w"), ensure_ascii=False); print(f"durée {tl[-1]['end']:.1f}s", flush=True)
    subprocess.run(["node", f"{D}/../petitbourg/rendre.js", f"{out}.json", out] + sys.argv[3:4], check=True)
    if len(sys.argv) < 4:
        audio(tl, voix, f"{out}.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}.muet.mp4", "-i", f"{out}.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
        print("OK", out)

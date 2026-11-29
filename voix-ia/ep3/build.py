"""Construit le minutage (timeline.json) puis la bande son (audio.wav) de l'épisode.
Usage : python3 build.py timeline   -> écrit timeline.json depuis voix/durees.json
        python3 build.py audio      -> écrit audio.wav (voix + bruitages + beat)
"""
import json, os, subprocess, sys, wave
import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
TEMPO = float(os.environ.get("TEMPO", "1.08"))   # voix un peu accélérée = rythme TikTok
GAP = float(os.environ.get("GAP", "0.16"))
VOIX = os.environ.get("VOIX", "voix")
BEAT = float(os.environ.get("BEAT", "0.22"))   # 0 = pas de musique de fond
MIN_TOTAL = 61.5                                 # > 1 min pour le programme de rémunération


def timeline():
    sc = json.load(open(f"{D}/script.json", encoding="utf-8"))
    du = json.load(open(f"{D}/{VOIX}/durees.json"))
    gap = GAP
    while True:
        t, tl = 0.10, []
        for i, l in enumerate(sc, 1):
            d = du[str(i)]["duree"] / TEMPO
            tl.append({**l, "start": round(t, 3), "voixDur": round(d, 3)})
            t += d + gap
        total = t - gap + 1.6
        if total >= MIN_TOTAL or gap > 0.6:
            break
        gap += 0.02
    tl[0]["start"] = 0.0  # le texte est là dès la 1re image
    for a, b in zip(tl, tl[1:]):
        a["end"] = b["start"]
    tl[-1]["end"] = round(total, 3)
    json.dump(tl, open(f"{D}/timeline.json", "w"), ensure_ascii=False, indent=1)
    print(f"durée totale {total:.1f}s, écart entre phrases {gap:.2f}s")


def read_wav(path, tempo=1.0):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-af", f"atempo={tempo:.4f}",
                                   "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32).copy()


def env(n, a=0.002, r=0.1):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / r)


def sfx(kind):
    rng = np.random.default_rng(len(kind))
    if kind == "whoosh":
        n = int(0.35 * SR); t = np.arange(n) / SR
        noise = rng.standard_normal(n)
        k = np.exp(-((t - 0.17) / 0.09) ** 2)
        y = np.convolve(noise, np.ones(18) / 18, "same") * k
        return 0.35 * y / np.abs(y).max()
    if kind == "pop":
        n = int(0.12 * SR); t = np.arange(n) / SR
        f = 900 * np.exp(-t * 25) + 300
        return 0.45 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.035)
    if kind == "ding":
        n = int(0.7 * SR); t = np.arange(n) / SR
        y = np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 2640 * t)
        return 0.22 * y * env(n, 0.002, 0.18)
    if kind == "buzz":
        n = int(0.35 * SR); t = np.arange(n) / SR
        y = np.sign(np.sin(2 * np.pi * 95 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 142 * t))
        return 0.16 * y * env(n, 0.005, 0.25)
    if kind == "click":
        n = int(0.03 * SR)
        return 0.25 * rng.standard_normal(n) * env(n, 0.0005, 0.006)
    if kind == "cash":
        a = sfx("ding"); b = np.zeros(int(0.08 * SR))
        return 0.5 * (np.concatenate([b, a]) + np.pad(sfx("click") * 1.5, (0, len(a) + len(b) - len(sfx("click")))))
    raise ValueError(kind)


def beat(total):
    n = int(total * SR); y = np.zeros(n)
    bpm = 104; step = 60 / bpm
    kick_n = int(0.25 * SR); tk = np.arange(kick_n) / SR
    kick = np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-tk * 30)) / SR) * np.exp(-tk * 9)
    hat_n = int(0.05 * SR)
    hat = np.diff(np.random.default_rng(1).standard_normal(hat_n + 1)) * np.exp(-np.arange(hat_n) / SR * 60)
    chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]]
    b = 0
    while b * step < total:
        i = int(b * step * SR)
        if b % 2 == 0 and i + kick_n < n: y[i:i + kick_n] += 0.55 * kick
        j = int((b + 0.5) * step * SR)
        if j + hat_n < n: y[j:j + hat_n] += 0.12 * hat
        if b % 8 == 0:  # nappe d'accord toutes les 2 mesures
            ln = min(int(8 * step * SR), n - i); t = np.arange(ln) / SR
            pad = sum(np.sin(2 * np.pi * f * t) for f in chords[(b // 8) % 4]) / 3
            fade = np.minimum(np.minimum(t / 0.4, 1), np.minimum((ln / SR - t) / 0.4, 1))
            y[i:i + ln] += 0.10 * pad * fade
        b += 1
    return y


SFX_SCENE = {"faux": "buzz", "amende": "buzz", "douane": "cash", "traitement": "cash", "tva": "cash",
             "compare": "ding", "transit": "ding", "pieges": "buzz", "astuce": "ding",
             "ddp": "ding", "douane0": "cash", "qc": "click", "retour": "cash", "perte": "cash",
             "agentnon": "buzz", "legal": "pop", "faute": "buzz"}


def audio():
    tl = json.load(open(f"{D}/timeline.json", encoding="utf-8"))
    total = tl[-1]["end"]
    n = int(total * SR) + SR
    voix, fx = np.zeros(n), np.zeros(n)

    def add(buf, sig, t, g=1.0):
        i = int(t * SR); m = min(len(sig), n - i)
        if m > 0: buf[i:i + m] += g * sig[:m]

    for k, l in enumerate(tl, 1):
        add(voix, read_wav(f"{D}/{VOIX}/l{k}.wav", TEMPO), l["start"] + 0.05, 1.0)
        if k > 1: add(fx, sfx("whoosh"), l["start"] - 0.12)
        add(fx, sfx("pop"), l["start"] + 0.18)
        if l["scene"] in SFX_SCENE: add(fx, sfx(SFX_SCENE[l["scene"]]), l["start"] + 0.22)
        if l["scene"] == "cta":
            for c in range(5): add(fx, sfx("click"), l["start"] + 0.35 + c * 0.18)
    bed = beat(n / SR) if BEAT > 0 else np.zeros(n)
    # ducking : la musique baisse quand la voix parle
    envv = np.convolve(np.abs(voix), np.ones(SR // 10) / (SR // 10), "same")
    duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.15 + 1e-9), 0, 1)
    mix = voix * 1.0 + fx * 0.6 + bed * BEAT * duck
    mix = mix[:int(total * SR)]
    mix = mix / np.abs(mix).max() * 0.89
    pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
    with wave.open(f"{D}/audio.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("audio.wav", round(total, 2), "s")


if __name__ == "__main__":
    {"timeline": timeline, "audio": audio}[sys.argv[1]]()

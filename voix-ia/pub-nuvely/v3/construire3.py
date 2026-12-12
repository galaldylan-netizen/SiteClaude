"""Pub storytime : python3 construire3.py h|i|j dossier_voix sortie.mp4 [t1,t2 aperçu]"""
import json, sys, os, subprocess, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000

def timeline(script, voix):
    du = json.load(open(f"{voix}/durees.json")); t, tl = 0.0, []
    for i, s in enumerate(script, 1):
        d = du[str(i)]["duree"]; lead = 0.0 if i == 1 else .08
        src = s["img"][2:]
        seg = {**s, "src": f"img/{src}", "start": round(t, 3), "voixAt": round(t + lead, 3), "voixDur": d,
               "end": round(t + lead + d + (2.2 if s.get("prix") else .22), 3)}
        tl.append(seg); t = seg["end"]
    return tl

def load(f):
    return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32)

def audio(tl, voix, out):
    n = int(tl[-1]["end"] * SR); v = np.zeros(n); fx = np.zeros(n); rng = np.random.default_rng(7)
    def add(buf, s, t, g=1.0):
        i = int(t * SR); k = min(len(s), n - i)
        if k > 0: buf[i:i + k] += g * s[:k]
    def swish():
        m = int(.22 * SR); tt = np.arange(m) / SR; s = np.convolve(rng.standard_normal(m), np.ones(12) / 12, "same") * np.exp(-((tt - .08) / .05) ** 2); return .5 * s / np.abs(s).max()
    def ding(f0):
        m = int(.9 * SR); tt = np.arange(m) / SR; return .2 * sum(a * np.sin(2 * np.pi * f0 * k * tt) for k, a in ((1, 1), (2, .35))) * np.minimum(tt / .003, 1) * np.exp(-tt / .25)
    for j, s in enumerate(tl, 1):
        add(v, load(f"{voix}/l{j}.wav"), s["voixAt"])
        if j > 1: add(fx, swish(), s["start"] - .06, .9)
        if s.get("prix"): add(fx, ding(1046), s["start"] + 1.2, .8); add(fx, ding(1568), s["start"] + 1.3, .5)
    v = v / np.abs(v).max() * .95
    mix = v + .3 * fx; mix = mix / np.abs(mix).max() * .9
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype(np.int16).tobytes())

if __name__ == "__main__":
    k, voix, out = sys.argv[1], sys.argv[2], sys.argv[3]
    tl = timeline(json.load(open(f"{D}/script_{k}.json", encoding="utf-8")), voix)
    bg = os.path.abspath(f"{out}.bg"); os.makedirs(bg, exist_ok=True)
    CLIPS = os.environ.get("CLIPS", "")
    for s in tl:
        if not s.get("vid"): continue
        n0 = round(s["start"] * 30); dur = s["end"] - s["start"] + .1
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-ss", str(s.get("ss", 1.0)), "-i", f"{CLIPS}/{s['vid']}.mp4", "-t", f"{dur:.3f}",
                        "-vf", f"scale=-2:1920,crop=1080:1920:(iw-1080)*{s.get('fx', .5)}:0,unsharp=5:5:0.5,fps=30", "-start_number", str(n0), "-q:v", "3", f"{bg}/%05d.jpg"], check=True)
    json.dump({"tl": tl, "bg": "file://" + bg}, open(f"{out}.json", "w"), ensure_ascii=False); print(f"durée {tl[-1]['end']:.1f}s")
    subprocess.run(["node", f"{D}/rendre3.js", f"{out}.json", out] + sys.argv[4:5], check=True)
    if len(sys.argv) < 5:
        audio(tl, voix, f"{out}.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}.muet.mp4", "-i", f"{out}.wav", "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
        print("OK", out)

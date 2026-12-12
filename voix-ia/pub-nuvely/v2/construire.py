"""Construit une pub « boucles de curiosité » : minutage depuis les voix, images, sons.
Usage : python3 construire.py a|b|c dossier_voix sortie.mp4 [apercu t1,t2,...]
"""
import json, os, subprocess, sys, wave
import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
THEMES = {
    "a": dict(  # nuit bleue + or (couleurs du site)
        bg=["#0B1626", "#1C2F4F"], glow="rgba(110,150,220,.35)", dust="#F6E7B8", ink="#F4F1EA", acc="#E8B931",
        soft="#AEBBCF", chip="rgba(255,255,255,.10)", ring="rgba(255,255,255,.18)", shadow="rgba(0,0,0,.6)",
        wave="#E8B931", flash="#FFFFFF", card="#F7F3EA", cardSoft="#8A8577", cardInk="#1C2F4F", price="#0B1626",
        btn="#E8B931", btnInk="#0B1626", orb=[["#FFE9A8", "#C99A1E"], ["#9DB8E8", "#2D4C82"]],
        pillow="oreiller_noir_neutre.png"),
    "b": dict(  # vert sauge
        bg=["#F1F5EE", "#C9D8C4"], glow="rgba(255,255,255,.8)", dust="#FFFFFF", ink="#1E2D27", acc="#2F6B57",
        soft="#5E7268", chip="rgba(255,255,255,.85)", ring="rgba(47,107,87,.22)", shadow="rgba(30,60,45,.35)",
        wave="#2F6B57", flash="#FFFFFF", card="#FFFFFF", cardSoft="#7C8A83", cardInk="#2F6B57", price="#1E2D27",
        btn="#1E2D27", btnInk="#FFFFFF", orb=[["#FFFFFF", "#7FB39C"], ["#E9F3D8", "#2F6B57"]],
        pillow="oreiller_gris_neutre.png"),
    "c": dict(  # lavande
        bg=["#F4F2FB", "#D3CDEB"], glow="rgba(255,255,255,.8)", dust="#FFFFFF", ink="#241E3A", acc="#6A55B5",
        soft="#6E6890", chip="rgba(255,255,255,.85)", ring="rgba(106,85,181,.22)", shadow="rgba(50,35,90,.35)",
        wave="#6A55B5", flash="#FFFFFF", card="#FFFFFF", cardSoft="#8B86A3", cardInk="#6A55B5", price="#241E3A",
        btn="#241E3A", btnInk="#FFFFFF", orb=[["#FFFFFF", "#A897E0"], ["#F3E6FF", "#6A55B5"]],
        pillow="oreiller_noir_neutre.png"),
    "d": dict(  # anthracite + corail
        bg=["#141416", "#2A2A31"], glow="rgba(255,122,89,.22)", dust="#FFD3C4", ink="#F5F2EF", acc="#FF7A59",
        soft="#B9B3AE", chip="rgba(255,255,255,.10)", ring="rgba(255,255,255,.16)", shadow="rgba(0,0,0,.6)",
        wave="#FF7A59", flash="#FFFFFF", card="#FFFFFF", cardSoft="#8C8580", cardInk="#FF7A59", price="#141416",
        btn="#FF7A59", btnInk="#141416", orb=[["#FFC2AE", "#E0583A"], ["#C9CBD6", "#4A4D5C"]],
        pillow="oreiller_noir_neutre.png"),
    "e": dict(  # bleu ciel
        bg=["#F1F7FC", "#C6DCF0"], glow="rgba(255,255,255,.8)", dust="#FFFFFF", ink="#16283B", acc="#2B6CB0",
        soft="#5B6E82", chip="rgba(255,255,255,.85)", ring="rgba(43,108,176,.22)", shadow="rgba(20,50,90,.35)",
        wave="#2B6CB0", flash="#FFFFFF", card="#FFFFFF", cardSoft="#7D8A97", cardInk="#2B6CB0", price="#16283B",
        btn="#16283B", btnInk="#FFFFFF", orb=[["#FFFFFF", "#7FB0E0"], ["#E3F0FF", "#2B6CB0"]],
        pillow="oreiller_gris_neutre.png"),
    "f": dict(  # prune + rose
        bg=["#1C0F1B", "#3B1F38"], glow="rgba(242,166,196,.25)", dust="#F9D6E5", ink="#FBF1F5", acc="#F2A6C4",
        soft="#C9AEBE", chip="rgba(255,255,255,.10)", ring="rgba(255,255,255,.16)", shadow="rgba(0,0,0,.6)",
        wave="#F2A6C4", flash="#FFFFFF", card="#FFF7FA", cardSoft="#8F7C86", cardInk="#8E3A62", price="#1C0F1B",
        btn="#F2A6C4", btnInk="#1C0F1B", orb=[["#FFD9E8", "#D9709C"], ["#E6CFE3", "#6E3A66"]],
        pillow="oreiller_noir_neutre.png"),
    "g": dict(  # nuit vert profond + menthe
        bg=["#061A1A", "#0F3634"], glow="rgba(94,230,195,.20)", dust="#C9FFF0", ink="#EFFAF7", acc="#5EE6C3",
        soft="#9FC2BB", chip="rgba(255,255,255,.10)", ring="rgba(255,255,255,.16)", shadow="rgba(0,0,0,.6)",
        wave="#5EE6C3", flash="#FFFFFF", card="#FFFFFF", cardSoft="#7E8C89", cardInk="#0F7A63", price="#061A1A",
        btn="#5EE6C3", btnInk="#061A1A", orb=[["#C9FFF0", "#2FB894"], ["#BFD6D3", "#2C5552"]],
        pillow="oreiller_noir_neutre.png"),
    "k": dict(  # brique + miel (grand-mère)
        bg=["#2A1410", "#4A231B"], glow="rgba(244,184,96,.22)", dust="#FFE2B8", ink="#FBF0E4", acc="#F4B860",
        soft="#D2B8A6", chip="rgba(255,255,255,.10)", ring="rgba(255,255,255,.16)", shadow="rgba(0,0,0,.6)",
        wave="#F4B860", flash="#FFFFFF", card="#FFF8EF", cardSoft="#9A8577", cardInk="#A4511F", price="#2A1410",
        btn="#F4B860", btnInk="#2A1410", orb=[["#FFE2B8", "#D9873A"], ["#E8CFC3", "#7A3B2C"]],
        pillow="oreiller_noir_neutre.png"),
    "l": dict(  # nuit indigo + jaune pâle (moutons)
        bg=["#0E1330", "#1E2A5A"], glow="rgba(120,140,255,.25)", dust="#FFF3C4", ink="#F3F4FF", acc="#FFE08A",
        soft="#B3B9DA", chip="rgba(255,255,255,.10)", ring="rgba(255,255,255,.16)", shadow="rgba(0,0,0,.6)",
        wave="#FFE08A", flash="#FFFFFF", card="#FFFFFF", cardSoft="#80869E", cardInk="#3B4BA8", price="#0E1330",
        btn="#FFE08A", btnInk="#0E1330", orb=[["#FFF3C4", "#E0B53A"], ["#C9CFFF", "#3B4BA8"]],
        pillow="oreiller_noir_neutre.png"),
    "m": dict(  # lever de soleil pêche (réveil)
        bg=["#FFF3E6", "#FFCFB0"], glow="rgba(255,255,255,.85)", dust="#FFFFFF", ink="#2B1A12", acc="#E8590C",
        soft="#7A5A4A", chip="rgba(255,255,255,.85)", ring="rgba(232,89,12,.22)", shadow="rgba(120,50,10,.3)",
        wave="#E8590C", flash="#FFFFFF", card="#FFFFFF", cardSoft="#8C7466", cardInk="#E8590C", price="#2B1A12",
        btn="#2B1A12", btnInk="#FFFFFF", orb=[["#FFFFFF", "#FF9F6B"], ["#FFE3CF", "#E8590C"]],
        pillow="oreiller_gris_neutre.png"),
}


def timeline(script, voix):
    du = json.load(open(f"{voix}/durees.json"))
    t, tl = 0.0, []
    for i, s in enumerate(script, 1):
        d = du[str(i)]["duree"]
        pad = ({"q": .2, "a": .35, "price": 2.2} if os.environ.get("VIF") else {"q": .45, "a": .7, "price": 2.4})[s["type"]]
        lead = 0.0 if i == 1 else (.15 if s["type"] == "q" else .3)
        seg = {**s, "start": round(t, 3), "voixAt": round(t + lead, 3), "voixDur": d, "end": round(t + lead + d + pad, 3)}
        seg["first"] = i == 1
        seg["trans"] = "wave" if s["type"] == "price" or i == 2 else "flash"
        if s["type"] == "price":
            seg["tap"] = round(seg["voixAt"] + d - .9, 3)
        tl.append(seg); t = seg["end"]
    return tl


def load(f):
    return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32)


def audio(tl, voix, out):
    total = tl[-1]["end"]; n = int(total * SR); v = np.zeros(n); fx = np.zeros(n); rng = np.random.default_rng(4)
    def env(m, a, r): tt = np.arange(m) / SR; return np.minimum(tt / a, 1) * np.exp(-tt / r)
    def whoosh(d=.45):
        m = int(d * SR); tt = np.arange(m) / SR; s = np.convolve(rng.standard_normal(m), np.ones(30) / 30, "same") * np.exp(-((tt - d / 2) / (d / 4)) ** 2); return .5 * s / np.abs(s).max()
    def pop():
        m = int(.12 * SR); tt = np.arange(m) / SR; f = 700 * np.exp(-tt * 30) + 250; return .4 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, .001, .03)
    def chime(f0):
        m = int(1.1 * SR); tt = np.arange(m) / SR; return .18 * sum(a * np.sin(2 * np.pi * f0 * k * tt) for k, a in ((1, 1), (2, .4), (3, .15))) * env(m, .003, .3)
    def click():
        m = int(.03 * SR); return .35 * rng.standard_normal(m) * env(m, .0005, .005)
    def add(buf, s, t, g=1.0):
        i = int(t * SR); k = min(len(s), n - i)
        if k > 0 and i >= 0: buf[i:i + k] += g * s[:k]
    for j, s in enumerate(tl, 1):
        add(v, load(f"{voix}/l{j}.wav"), s["voixAt"])
        if j > 1: add(fx, whoosh(.7 if s["trans"] == "wave" else .4), s["start"] - .3, .8)
        if s["type"] == "q": add(fx, chime(660), s["start"] + .05, .5)
        if s["type"] == "a": add(fx, pop(), s["start"] + .4); add(fx, chime(990), s["start"] + .6, .5)
        if s["type"] == "price":
            add(fx, pop(), s["start"] + 1.3); add(fx, chime(1318), s["start"] + 1.35, .7)
            add(fx, click(), s["tap"], 1.2); add(fx, chime(1046), s["tap"] + .05); add(fx, chime(1568), s["tap"] + .15, .6)
    v = v / np.abs(v).max() * .95
    envv = np.convolve(np.abs(v), np.ones(SR // 20) / (SR // 20), "same")
    mix = v + .35 * fx * (1 - .75 * np.clip(envv / (envv.max() * .1), 0, 1))
    mix = mix / np.abs(mix).max() * .9
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    k, voix, out = sys.argv[1], sys.argv[2], sys.argv[3]
    script = json.load(open(f"{D}/script_{k}.json", encoding="utf-8"))
    tl = timeline(script, voix)
    json.dump({"theme": THEMES[k], "tl": tl}, open(f"{out}.json", "w"), ensure_ascii=False)
    print(f"durée {tl[-1]['end']:.1f}s")
    args = ["node", f"{D}/rendre.js", f"{out}.json", out] + (sys.argv[4:5])
    subprocess.run(args, check=True)
    if len(sys.argv) < 5:
        audio(tl, voix, f"{out}.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}.muet.mp4", "-i", f"{out}.wav", "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
        print("OK", out)

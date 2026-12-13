"""Prépare l'audio d'un épisode : voix → découpe des silences → minutage mot à mot → synchro labiale → bruitages + musique → mix.

Usage : python outils/preparer.py src/episodes/<id>/script.json [--refaire]
Sortie : public/episodes/<id>/{l*.wav, mix.wav, timeline.json}  (lu par la composition Remotion)

Moteurs de voix (100 % gratuits, aucune clé) :
  - macOS : commande `say` (voix locales, ex. Thomas, Amélie) — utilisée automatiquement si elle existe ;
  - ailleurs : edge-tts (voix neuronales Microsoft gratuites). Variable EDGE = chemin du binaire.
Forcer un moteur : MOTEUR=say ou MOTEUR=edge.
"""
import json, os, re, shutil, subprocess, sys, wave
import numpy as np

SR = 44100
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI)
EDGE = os.environ.get("EDGE", "edge-tts")
if os.path.exists("/root/.ccr/ca-bundle.crt"): os.environ.setdefault("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")  # proxy de la session cloud
MOTEUR = os.environ.get("MOTEUR") or ("say" if shutil.which("say") else "edge")


def lire(f):
    with wave.open(f) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
        if w.getframerate() != SR: a = np.interp(np.arange(int(len(a) * SR / w.getframerate())) * w.getframerate() / SR, np.arange(len(a)), a)
    return a


def ecrire(f, a):
    with wave.open(f, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())


def _ff(src, dst, af):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ar", str(SR), "-ac", "1", dst], check=True)


def crier(dst):
    """Transforme une réplique en VRAI CRI (retour Dylan, 13/12/2026 : « il faut que le ton monte énormément ») :
    voix montée de ~4 demi-tons, DERNIÈRE syllabe étirée ×2,4 avec une montée continue jusqu'à +9 demi-tons (« Nooooon ! »),
    voix doublée (épaisseur), aigus poussés, compression forte, légère saturation, très fort."""
    a = lire(dst); n = min(int(.36 * SR), int(len(a) * .4)); tmp = dst + ".c"
    ecrire(tmp + "h.wav", a[:-n]); ecrire(tmp + "t.wav", a[-n:])
    _ff(tmp + "h.wav", tmp + "H.wav", "anull")
    _ff(tmp + "t.wav", tmp + "T.wav", "rubberband=tempo=0.5:formant=preserved")
    h, q = lire(tmp + "H.wav"), lire(tmp + "T.wav"); K = 7; L = len(q) // K; x = int(.025 * SR); parts = []
    for k in range(K):  # montée de hauteur continue sur la syllabe tenue
        seg = q[max(0, k * L - x): (k + 1) * L + x if k < K - 1 else len(q)]; ecrire(tmp + "s.wav", seg)
        _ff(tmp + "s.wav", tmp + "S.wav", f"rubberband=pitch={1 + .38 * k / (K - 1):.3f}:formant=preserved"); parts.append(lire(tmp + "S.wav"))
    def lier(u, v):  # fondu enchaîné court (pas de clic)
        m = min(x, len(u), len(v)); r = np.linspace(0, 1, m); return np.concatenate([u[:-m], u[-m:] * (1 - r) + v[:m] * r, v[m:]])
    y = h
    for pp in parts: y = lier(y, pp)
    d = int(.014 * SR); y = y + .45 * np.concatenate([np.zeros(d), y[:-d]])  # doublage
    y = y / (np.abs(y).max() + 1e-9) * .9; ecrire(tmp + "y.wav", y)
    _ff(tmp + "y.wav", dst, "treble=g=6:f=2600,acompressor=threshold=-24dB:ratio=7:attack=3:release=90:makeup=3,asoftclip=type=tanh,loudnorm=I=-8.5:TP=-.4")
    for e in "hHtTsSy": 
        if os.path.exists(tmp + e + ".wav"): os.remove(tmp + e + ".wav")


def voix(L, V, dst):
    """Génère une réplique en wav mono 44,1 kHz."""
    brut = dst + ".brut"
    if MOTEUR == "say":
        subprocess.run(["say", "-v", V.get("say", "Thomas"), "-r", str(V.get("say_debit", 190)), "-o", brut + ".aiff", L["texte"]], check=True); src = brut + ".aiff"
    else:
        # « cri » : réplique criée (plus aiguë, plus rapide, plus forte) — retours Dylan : des gens qui crient à certains moments
        cri = L.get("cri"); deb_ = L.get('debit', '+10%' if cri else V.get('debit', '+5%'))
        pit = L.get('pitch') or (f"{int(V.get('pitch', '+0Hz').replace('Hz', '')) + 36:+d}Hz" if cri else V.get('pitch', '+0Hz'))
        for essai in range(4):  # le service coupe parfois : on réessaie
            r = subprocess.run([EDGE, "--voice", V["edge"], f"--rate={deb_}", f"--pitch={pit}", "--text", L["texte"], "--write-media", brut + ".mp3"], capture_output=True)
            if r.returncode == 0 and os.path.exists(brut + ".mp3") and os.path.getsize(brut + ".mp3") > 2000: break
        else: raise RuntimeError("edge-tts : " + r.stderr.decode()[-300:])
        src = brut + ".mp3"
    # silences de début/fin retirés, volume normalisé
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse," + ("loudnorm=I=-11:TP=-.8,acompressor=threshold=-14dB:ratio=4:makeup=2" if L.get("cri") else "loudnorm=I=-16:TP=-1.5"),
                    "-ar", str(SR), "-ac", "1", dst], check=True)
    os.remove(src)
    if L.get("cri") and MOTEUR != "say": crier(dst)


def segments(a, seuil=.02, mini=.12):
    """Zones parlées (pour serrer les pauses trop longues)."""
    fr = SR // 100; n = len(a) // fr; e = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); on = e > seuil * e.max() / .3
    segs, d = [], None
    for i, o in enumerate(on):
        if o and d is None: d = i
        if not o and d is not None:
            if segs and (d - segs[-1][1]) / 100 < mini: segs[-1][1] = i
            else: segs.append([d, i])
            d = None
    if d is not None: segs.append([d, n])
    return [(x / 100, y / 100) for x, y in segs] or [(0, len(a) / SR)]


def serrer(a, gap=.3):
    segs = segments(a); out = []
    for j, (x, y) in enumerate(segs):
        out.append(a[int(max(0, x - .03) * SR) if j == 0 else int(x * SR):int(y * SR)])
        if j < len(segs) - 1: out.append(np.zeros(int(min(gap, segs[j + 1][0] - y) * SR)))
    b = np.concatenate(out); m = int(.008 * SR); b[:m] *= np.linspace(0, 1, m); b[-m:] *= np.linspace(1, 0, m); return b


def env30(a, fps=30):
    fr = SR // fps; n = len(a) // fr; e = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); e = np.clip(e / (np.percentile(e, 95) + 1e-6), 0, 1)
    return [round(float(x), 2) for x in e]


def mots(f, texte, duree):
    """Minutage mot à mot : Whisper si disponible, sinon réparti selon la longueur des mots."""
    affiches = texte.split()
    try:
        from faster_whisper import WhisperModel
        global _asr
        if "_asr" not in globals(): _asr = WhisperModel("small", device="cpu", compute_type="int8")
        segs, _ = _asr.transcribe(f, language="fr", word_timestamps=True, beam_size=5)
        ws = [w for s in segs for w in s.words]
        if ws:  # on garde le texte écrit (orthographe juste) et les temps entendus, alignés proportionnellement
            ts = [(w.start, w.end) for w in ws]; out = []
            for i, m in enumerate(affiches):
                k = min(len(ts) - 1, int(i * len(ts) / len(affiches))); out.append({"m": m, "d": round(ts[k][0], 2), "f": round(ts[min(len(ts) - 1, k)][1], 2)})
            return out
    except Exception as e:
        print("  (Whisper indisponible, minutage proportionnel)", e)
    tot = sum(len(m) + 1 for m in affiches); t = 0; out = []
    for m in affiches:
        d = duree * (len(m) + 1) / tot; out.append({"m": m, "d": round(t, 2), "f": round(t + d, 2)}); t += d
    return out


# ---------------- bruitages générés par code (aucun fichier externe) ----------------
rng = np.random.default_rng(5)
def _env(m, a, r): tt = np.arange(m) / SR; return np.minimum(tt / a, 1) * np.exp(-tt / r)
def _bruit(m, lis): return np.convolve(rng.standard_normal(m), np.ones(lis) / lis, "same")
def _n(s, g): return g * s / (np.abs(s).max() + 1e-9)
def _fm(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)
def son(nom):
    m = lambda d: int(d * SR); tt = lambda d: np.arange(m(d)) / SR
    if nom == "whoosh": d = .35; return _n(_bruit(m(d), 10) * np.sin(np.pi * tt(d) / d) ** 2, .5)
    if nom == "pop": d = .12; return .4 * _fm(900 * np.exp(-tt(d) * 25) + 300) * _env(m(d), .001, .03)
    if nom == "boing": d = .5; t = tt(d); return .35 * _fm(220 + 160 * np.sin(t * 40) * np.exp(-t * 6)) * _env(m(d), .002, .2)
    if nom == "ding": d = 1.2; t = tt(d); return .22 * sum(a * np.sin(2 * np.pi * 1320 * k * t) for k, a in ((1, 1), (2, .4), (3, .15))) * _env(m(d), .002, .3)
    if nom == "impact": d = .8; t = tt(d); return _n(_fm(110 * np.exp(-t * 9) + 38) * _env(m(d), .001, .2) + .9 * _bruit(m(d), 3) * _env(m(d), .0005, .03), .9)
    if nom == "tilt": d = .25; t = tt(d); return .3 * _fm(900 + 1800 * t / d) * _env(m(d), .002, .1)
    if nom == "chute": d = .7; t = tt(d); return .3 * _fm(1400 - 1200 * t / d) * _env(m(d), .002, .5)  # « piou » descendant (déception)
    if nom == "scintille":
        o = np.zeros(m(.9))
        for j, f in enumerate((2093, 2637, 3136, 4186)): s = .08 * np.sin(2 * np.pi * f * tt(.6)) * _env(m(.6), .002, .15); i = int(j * .07 * SR); o[i:i + len(s)] += s[:len(o) - i]
        return o
    if nom == "grillon": d = .5; t = tt(d); return .05 * np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > .3) * np.sin(np.pi * t / d)
    if nom == "froisse": d = .6; return _n(_bruit(m(d), 3) * (np.abs(_bruit(m(d), 900)) > .02) * np.sin(np.pi * tt(d) / d), .25)  # draps / oreiller
    if nom == "clic": d = .05; return .3 * _bruit(m(d), 2) * _env(m(d), .0003, .006)
    if nom == "notif": return np.concatenate([.15 * np.sin(2 * np.pi * f * tt(.09)) * _env(m(.09), .002, .05) for f in (1568, 2093)])
    if nom == "ronfle": d = 1.4; t = tt(d); return _n(_bruit(m(d), 80) * (1 + np.sin(2 * np.pi * 38 * t)) * np.sin(np.pi * t / d) ** 2, .3)
    if nom == "caisse": d = 1.0; t = tt(d); return .25 * (np.sin(2 * np.pi * 1760 * t) * _env(m(d), .001, .08) + np.sin(2 * np.pi * 2637 * t) * _env(m(d), .001, .4) * (t > .08))  # « ka-ching »
    if nom == "boom": d = 1.2; t = tt(d); return _n(_bruit(m(d), 50) * _env(m(d), .003, .35) + .7 * _fm(60 * np.exp(-t * 3) + 30) * _env(m(d), .002, .45), 1)
    if nom == "scratch": d = .45; t = tt(d); return _n(_bruit(m(d), 4) * (.6 + .4 * np.sin(2 * np.pi * 9 * t)) * _env(m(d), .002, .25) + .5 * _fm(700 * np.abs(np.sin(2 * np.pi * 4.5 * t)) + 150) * _env(m(d), .002, .25), .55)  # disque rayé
    if nom == "miaou": d = .7; t = tt(d); f0 = 520 + 380 * np.sin(np.pi * t / d) ** 1.5; return .22 * (_fm(f0) + .5 * _fm(2 * f0) + .25 * _fm(3 * f0)) * np.sin(np.pi * t / d) ** .6 * (1 + .3 * np.sin(2 * np.pi * 6 * t))  # miaou bâillé
    if nom == "baille": d = 1.0; t = tt(d); f0 = 260 - 90 * t / d; return _n((_fm(f0) + .6 * _fm(2 * f0) + .3 * _bruit(m(d), 6)) * np.sin(np.pi * t / d) ** 1.2, .22)  # bâillement « haaa »
    if nom == "rugit": d = 1.8; t = tt(d); f0 = 70 + 40 * np.sin(np.pi * t / d); return _n((_fm(f0) + .8 * _fm(2.01 * f0) + .5 * _fm(3.02 * f0)) * (1 + .6 * _bruit(m(d), 30)) * (.7 + .3 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * t / d) ** .5 + .5 * _bruit(m(d), 6) * np.sin(np.pi * t / d), .95)  # rugissement du démon renard
    if nom == "tonnerre": d = 2.4; t = tt(d); return _n(_bruit(m(d), 3) * (np.exp(-t * 2.2) + .5 * np.exp(-((t - .35) * 6) ** 2)) + .8 * _fm(42 + 10 * np.exp(-t)) * np.exp(-t * 1.5), .95)  # coup de tonnerre
    if nom == "pouf": d = .5; t = tt(d); return _n(_bruit(m(d), 25) * _env(m(d), .003, .12), .55)  # nuage de fumée ninja
    if nom == "shuriken": d = .4; t = tt(d); return .25 * (_fm(3000 + 800 * np.sin(2 * np.pi * 30 * t)) * .4 + _bruit(m(d), 2)) * np.sin(np.pi * t / d) ** 2
    if nom == "taiko": d = .9; t = tt(d); return _n(_fm(95 * np.exp(-t * 4) + 55) * _env(m(d), .002, .25) + .3 * _bruit(m(d), 12) * _env(m(d), .001, .03), .9)
    if nom == "aura": d = 2.2; t = tt(d); return _n((_bruit(m(d), 40) * (1 + .5 * np.sin(2 * np.pi * 11 * t)) + .6 * _fm(80 + 120 * t / d)) * np.minimum(t / .4, 1) * np.minimum((d - t) / .3, 1), .7)  # montée de puissance
    if nom == "rayon": d = 1.6; t = tt(d); return _n((.8 * _fm(300 + 80 * np.sin(2 * np.pi * 7 * t)) + _bruit(m(d), 6)) * np.minimum(t / .08, 1) * np.exp(-t * 1.2), .8)  # rayon d'énergie
    if nom == "vague": d = 2.0; t = tt(d); return _n(_bruit(m(d), 120) * np.sin(np.pi * t / d) ** 1.5, .7)  # grosse vague
    raise ValueError("bruitage inconnu : " + nom)


def musique(style, duree):
    """Musiques originales générées par code. lofi = soirée calme ; joyeux = pizzicato léger ; epique = final produit."""
    n = int(duree * SR); o = np.zeros(n); t0 = np.arange(n) / SR
    def poser(s, t, g=1):
        i = int(t * SR); k = min(len(s), n - i)
        if k > 0: o[i:i + k] += g * s[:k]
    if style == "lofi":
        b = 60 / 78; prog = [(220, 262, 330, 392), (175, 220, 262, 330), (196, 247, 294, 349), (165, 196, 247, 294)]
        for k in range(int(duree / b) + 1):
            ch = prog[(k // 4) % 4]; tb = k * b
            if k % 4 == 0:
                d = 4 * b; t = np.arange(int(d * SR)) / SR; s = sum(np.sin(2 * np.pi * f * t) * (1 + .3 * np.sin(2 * np.pi * 2 * f * t)) for f in ch) * _env(len(t), .02, 1.6); poser(.035 * s, tb)
            t = np.arange(int(.3 * SR)) / SR
            if k % 2 == 0: poser(.35 * np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 25) + 45) / SR) * _env(len(t), .002, .1), tb)
            else: poser(.08 * _bruit(len(t), 3) * _env(len(t), .001, .05), tb)
            poser(.03 * rng.standard_normal(int(.04 * SR)) * _env(int(.04 * SR), .0005, .01), tb + b / 2)
        o += .004 * (rng.random(n) > .9993) * rng.standard_normal(n)  # craquements de vinyle
    elif style == "danse":  # beat original type hip-hop / afro à 99 BPM, calé sur la danse
        b = 60 / 99; basse = [55, 55, 65.4, 49]
        for k in range(int(duree / b) + 1):
            tb = k * b; t = np.arange(int(.5 * SR)) / SR; mes = (k // 4) % 4; tps = k % 4
            if tps in (0, 2) or (tps == 3 and mes % 2): poser(.55 * np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 28) + basse[mes]) / SR) * _env(len(t), .001, .28), tb + (b / 2 if tps == 3 else 0))  # 808
            if tps in (1, 3): s_ = _bruit(int(.2 * SR), 2) * _env(int(.2 * SR), .001, .06); poser(.32 * s_, tb); poser(.18 * s_, tb + .012)  # clap
            for h in range(4 if mes != 3 or tps != 3 else 8):  # charleston (roulement en fin de cycle)
                pas = b / (4 if mes != 3 or tps != 3 else 8); hh = rng.standard_normal(int(.03 * SR)); hh = np.diff(hh, prepend=0) * _env(len(hh), .0003, .008); poser((.07 if h % 2 == 0 else .045) * hh, tb + h * pas)
            if tps in (0, 2):  # petit gimmick de synthé (original)
                f_ = [440, 523, 587, 659, 523, 440, 392, 440][(k // 2) % 8]; tl_ = np.arange(int(.22 * SR)) / SR; poser(.06 * np.sign(np.sin(2 * np.pi * f_ * tl_)) * _env(len(tl_), .003, .07), tb + b / 2)
    elif style in ("joyeux", "epique"):
        bpm = 112 if style == "joyeux" else 128; b = 60 / bpm; prog = [(262, 330, 392), (220, 262, 330), (175, 220, 262), (196, 247, 294)]
        for k in range(int(duree / b) + 1):
            ch = prog[(k // 4) % 4]; tb = k * b; t = np.arange(int(.35 * SR)) / SR
            poser(.09 * np.sin(2 * np.pi * ch[(k * 2) % 3] * 2 * t) * _env(len(t), .002, .09), tb)
            poser(.07 * np.sin(2 * np.pi * ch[0] / 2 * t) * _env(len(t), .003, .15), tb)
            if style == "epique": poser(.3 * np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 30) + 45) / SR) * _env(len(t), .001, .1), tb)
            if k % 2: poser(.04 * _bruit(int(.05 * SR), 2) * _env(int(.05 * SR), .0005, .015), tb)
    elif style == "ninja":  # thème ORIGINAL : pincements pentatoniques (type koto) + taikos, 120 BPM
        b = 60 / 120; gam = [293.7, 349.2, 392.0, 440.0, 523.3, 587.3]; motif = [0, 2, 3, 2, 4, 3, 2, 0, 1, 2, 5, 4, 3, 2, 3, 0]
        for k in range(int(duree / b) + 1):
            tb = k * b; t = np.arange(int(.5 * SR)) / SR
            f = gam[motif[k % 16]] * (2 if (k // 16) % 2 else 1); poser(.1 * (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t)) * _env(len(t), .001, .12), tb + (b / 2 if k % 4 == 3 else 0))
            if k % 2 == 0: poser(.32 * _fm(95 * np.exp(-t * 5) + 50) * _env(len(t), .002, .18), tb)
            if k % 4 == 3: poser(.2 * _fm(140 * np.exp(-t * 6) + 70) * _env(len(t), .002, .1), tb + b / 2)
            poser(.03 * _bruit(int(.04 * SR), 2) * _env(int(.04 * SR), .0005, .01), tb + b / 2)
            if k % 8 == 0: poser(.05 * np.sin(2 * np.pi * gam[0] / 2 * np.arange(int(4 * b * SR)) / SR) * _env(int(4 * b * SR), .3, 1.2), tb)
    elif style == "tension":  # nappe grave + battement de cœur (suspense)
        for k in range(int(duree / .8) + 1):
            t = np.arange(int(.2 * SR)) / SR; poser(.3 * _fm(55 * np.exp(-t * 8) + 40) * _env(len(t), .002, .06), k * .8); poser(.22 * _fm(50 * np.exp(-t * 8) + 38) * _env(len(t), .002, .06), k * .8 + .22)
        o += .04 * np.sin(2 * np.pi * 73.4 * t0) * (1 + .5 * np.sin(2 * np.pi * .3 * t0)) + .02 * np.sin(2 * np.pi * 110.3 * t0)
    f = int(.4 * SR); o[:f] *= np.linspace(0, 1, f); o[-f:] *= np.linspace(1, 0, f)
    return o


def preparer(script_path, refaire=False):
    S = json.load(open(script_path)); ep = S["id"]; out = os.path.join(RACINE, "public", "episodes", ep); os.makedirs(out, exist_ok=True)
    VOIX = json.load(open(os.path.join(RACINE, "bible", "voix.json"))); VOIX.update(S.get("voix", {}))
    t = S.get("debut", .25); tl = []
    for L in S["repliques"]:
        f = os.path.join(out, f"{L['id']}.wav"); V = VOIX[L["qui"]]
        cf = os.path.join(out, "cache.json"); c = json.load(open(cf)) if os.path.exists(cf) else {}
        if refaire or not os.path.exists(f) or c.get(L["id"]) != [L["texte"], V, MOTEUR, bool(L.get("cri"))]:
            print("voix", L["id"], L["qui"], ":", L["texte"]); voix(L, V, f); a = serrer(lire(f)); ecrire(f, a)
            c[L["id"]] = [L["texte"], V, MOTEUR, bool(L.get("cri"))]; json.dump(c, open(cf, "w"))
        a = lire(f); d = len(a) / SR; t += L.get("pause", .12)
        tl.append({**L, "debut": round(t, 3), "duree": round(d, 3), "fin": round(t + d, 3), "mots": mots(f, L.get("sous", L["texte"]), d), "env": env30(a, S.get("fps", 30))})
        t += d + L.get("tenue", 0)
    duree = round(t + S.get("fin", .6), 2); n = int(duree * SR)
    R = {r["id"]: r for r in tl}
    def quand(ref):  # "r3" = début de r3, "r3>" = fin de r3, nombre = secondes ; + décalage "r3+0.2"
        m = re.match(r"^(\w+?)(>?)([+-][\d.]+)?$", str(ref))
        if not m or m.group(1) not in R: return float(ref)
        r = R[m.group(1)]; return (r["fin"] if m.group(2) else r["debut"]) + float(m.group(3) or 0)
    v = np.zeros(n); fx = np.zeros(n); mu = np.zeros(n)
    for r in tl:
        a = lire(os.path.join(out, f"{r['id']}.wav")); i = int(r["debut"] * SR); v[i:i + len(a)] += a[:n - i]
    sons = []
    for s in S.get("sons", []):
        ts = quand(s["a"]); b = son(s["son"]) * s.get("gain", 1); i = int(ts * SR); k = min(len(b), n - i)
        if i >= 0 and k > 0: fx[i:i + k] += b[:k]
        sons.append({"t": round(ts, 3), "son": s["son"]})
    # règle Dylan (13/12/2026) : PAS de musique de fond, il ajoute la sienne dans TikTok. Réactiver avec --musique.
    for m_ in (S.get("musique", []) if "--musique" in sys.argv else []):
        a_, b_ = quand(m_["de"]), (quand(m_["a"]) if m_.get("a") else duree); s = musique(m_["style"], b_ - a_) * m_.get("gain", 1); i = int(a_ * SR); mu[i:i + len(s)] += s[:n - i]
    # la musique s'efface sous la voix (ducking)
    ve = np.convolve(np.abs(v), np.ones(SR // 10) / (SR // 10), "same"); duck = 1 - .5 * np.clip(ve / .05, 0, 1)
    mix = v + fx + mu * duck; mix = mix / max(1, np.abs(mix).max() / .95)
    ecrire(os.path.join(out, "mix.wav"), mix)
    plans = {k: [quand(x) for x in v_] for k, v_ in S.get("reperes", {}).items()}
    json.dump({"id": ep, "duree": duree, "fps": S.get("fps", 30), "repliques": tl, "sons": sons, "reperes": plans, "moteur": MOTEUR}, open(os.path.join(out, "timeline.json"), "w"), ensure_ascii=False, indent=1)
    print(f"OK {ep} : {duree} s, {len(tl)} répliques, moteur {MOTEUR} → public/episodes/{ep}/")


if __name__ == "__main__":
    preparer(sys.argv[1], "--refaire" in sys.argv)

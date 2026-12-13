"""Capture de mouvement → avatar du studio.
Usage : pose-env/bin/python pose.py video.mp4 modele.task pose.json   (extraction MediaPipe, voir outils/pose.py)
        python outils/retarget.py pose.json public/danses/nom.json
Sortie : par image, quaternions LOCAUX (x, y, z, w) des articulations de l'avatar + déplacement du bassin.
Repère avatar : face vers +z, gauche du personnage en +x, membres au repos vers le bas (0, -1, 0)."""
import json, sys
import numpy as np

def lisse(P, s=1.6):
    k = np.exp(-np.arange(-4, 5) ** 2 / (2 * s * s)); k /= k.sum(); Q = P.copy()
    for j in range(P.shape[1]):
        for c in range(P.shape[2]): Q[:, j, c] = np.convolve(np.pad(P[:, j, c], 4, mode="edge"), k, "valid")
    return Q

def comble(P):
    for j in range(P.shape[1]):
        for c in range(P.shape[2]):
            v = P[:, j, c]; m = np.isnan(v)
            if m.any(): v[m] = np.interp(np.where(m)[0], np.where(~m)[0], v[~m])
    return P

def n(v): return v / (np.linalg.norm(v) + 1e-9)
def qmat(x, y):  # base orthonormée (x, y) → quaternion
    x = n(x); z = n(np.cross(x, y)); y = np.cross(z, x); M = np.stack([x, y, z], 1)
    t = np.trace(M)
    if t > 0: s = np.sqrt(t + 1) * 2; return np.array([(M[2, 1] - M[1, 2]) / s, (M[0, 2] - M[2, 0]) / s, (M[1, 0] - M[0, 1]) / s, .25 * s])
    i = np.argmax(np.diag(M))
    if i == 0: s = np.sqrt(1 + M[0, 0] - M[1, 1] - M[2, 2]) * 2; return np.array([.25 * s, (M[0, 1] + M[1, 0]) / s, (M[0, 2] + M[2, 0]) / s, (M[2, 1] - M[1, 2]) / s])
    if i == 1: s = np.sqrt(1 + M[1, 1] - M[0, 0] - M[2, 2]) * 2; return np.array([(M[0, 1] + M[1, 0]) / s, .25 * s, (M[1, 2] + M[2, 1]) / s, (M[0, 2] - M[2, 0]) / s])
    s = np.sqrt(1 + M[2, 2] - M[0, 0] - M[1, 1]) * 2; return np.array([(M[0, 2] + M[2, 0]) / s, (M[1, 2] + M[2, 1]) / s, .25 * s, (M[1, 0] - M[0, 1]) / s])
def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return np.array([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2])
def qinv(q): return np.array([-q[0], -q[1], -q[2], q[3]])
def qrot(q, v): return qmul(qmul(q, np.array([*v, 0])), qinv(q))[:3]
def qfrom(a, b):  # rotation minimale de a vers b
    a, b = n(a), n(b); c = np.cross(a, b); d = np.dot(a, b)
    if d < -.9999: return np.array([0, 0, 1, 0.])
    q = np.array([*c, 1 + d]); return q / np.linalg.norm(q)

d = json.load(open(sys.argv[1])); F = d["frames"]
W = comble(np.array([np.array(f["w"])[:, :3] if f["w"] else np.full((33, 3), np.nan) for f in F], float))
I = comble(np.array([np.array(f["i"]) if f["i"] else np.full((33, 2), np.nan) for f in F], float))
W = lisse(W); I = lisse(I, 1.2)
W = W * np.array([1, -1, -1])  # MediaPipe (x droite, y bas, z vers la caméra négatif) → three.js
BAS = np.array([0, -1, 0.]); out = []; Ls = []
asp = float(sys.argv[3]) if len(sys.argv) > 3 else 576 / 1024
for k in range(len(W)):
    P = W[k]; mh = (P[23] + P[24]) / 2; ms = (P[11] + P[12]) / 2; dos = ms - mh
    # bassin : quasi vertical (le dos penché vient du torse) → la cambrure / le twerk restent visibles
    Qh = qmat(P[23] - P[24], n(n(dos) * .3 + np.array([0, .7, 0]))); Qc = qmat(P[11] - P[12], dos)
    me = (P[7] + P[8]) / 2; Qt = qmat(P[7] - P[8], me - ms + .25 * n(P[0] - me))
    r = {"bassin": Qh, "torse": qmul(qinv(Qh), Qc), "tete": qmul(qinv(Qc), Qt)}
    for nom, (a, b, c), Qp in (("brasG", (11, 13, 15), Qc), ("brasD", (12, 14, 16), Qc), ("jambeG", (23, 25, 27), Qh), ("jambeD", (24, 26, 28), Qh)):
        q1 = qfrom(BAS, qrot(qinv(Qp), P[b] - P[a])); Q1 = qmul(Qp, q1)
        q2 = qfrom(BAS, qrot(qinv(Q1), P[c] - P[b])); r[nom + "1"] = q1; r[nom + "2"] = q2
    # déplacement du bassin (vu dans l'image), converti en mètres via la longueur du dos
    hi = (I[k, 23] + I[k, 24]) / 2; si = (I[k, 11] + I[k, 12]) / 2; Ls.append(np.linalg.norm((hi - si) * [asp, 1]) / max(np.linalg.norm(dos), 1e-6))
    r["pos"] = [hi[0] * asp, -hi[1], 0]
    out.append({k2: [round(float(x), 4) for x in v] for k2, v in r.items()})
# tête : MediaPipe estime mal l'inclinaison (oreilles) → on retire la pose moyenne et on amortit
def slerp1(q, k):  # interpolation entre identité et q
    q = q if q[3] >= 0 else -q; a = np.arccos(np.clip(q[3], -1, 1))
    if a < 1e-6: return np.array([0, 0, 0, 1.])
    ax = q[:3] / np.sin(a); return np.array([*(ax * np.sin(a * k)), np.cos(a * k)])
Tm = np.mean([o["tete"] if o["tete"][3] >= 0 else [-x for x in o["tete"]] for o in out], 0); Tm = Tm / np.linalg.norm(Tm)
for o in out: o["tete"] = [round(float(x), 4) for x in slerp1(qmul(qinv(Tm), np.array(o["tete"])), .55)]
# échelle image → mètres : une seule valeur robuste (médiane), sinon les images où le dos est vu en raccourci explosent
m = 1 / np.median(Ls); Pz = np.array([o["pos"] for o in out]) * m
from numpy.lib.stride_tricks import sliding_window_view as sw
for c in (0, 1): Pz[:, c] = np.median(sw(np.pad(Pz[:, c], 3, mode="edge"), 7), 1)  # filtre médian anti-sauts
for o, q in zip(out, Pz): o["pos"] = [float(q[0]), float(q[1]), 0]
p0 = np.mean([o["pos"] for o in out], 0)
for o in out: o["pos"] = [round(o["pos"][0] - p0[0], 4), round(float(np.clip(o["pos"][1] - p0[1], -.4, .25)), 4), 0]
json.dump({"fps": d["fps"], "images": out}, open(sys.argv[2], "w"))
print(len(out), "images →", sys.argv[2])

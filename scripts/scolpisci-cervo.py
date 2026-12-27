#!/usr/bin/env python3
"""Scolpisce il cervo del logo di Deer Client in tre dimensioni.

Il profilo è quello di deer-client/docs/assets/mark-dark.svg: visto di lato il
modello coincide con il logo. Lo spessore viene «gonfiando» la sagoma; le corna,
che nel logo non ci sono, sono rami fusi fra loro. Scrive assets/cervo.bin.

Serve: pip install numpy scipy scikit-image
Uso:   python3 scripts/scolpisci-cervo.py
"""
import json
import struct
from pathlib import Path

import numpy as np
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve
from skimage import measure
from skimage.draw import polygon2mask

RADICE = Path(__file__).resolve().parent.parent
PASSO = 0.058  # la grana del corpo, in unità della scena


def bez(p0, p1, p2, p3, n=40):
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3


def tracciato(inizio, *curve):
    punti, qui = [], inizio
    for c in curve:
        if len(c) == 1:  # segmento
            a, b = np.array(qui, float), np.array(c[0], float)
            punti.append(a + (b - a) * np.linspace(0, 1, 12, endpoint=False)[:, None])
        else:
            punti.append(bez(qui, *c))
        qui = c[-1]
    return np.concatenate(punti)


def mondo(p):
    """Dalle coordinate del logo a quelle della scena: l'origine è in cima al database."""
    p = np.asarray(p, float)
    return np.stack([(p[..., 0] - 625) / 100, (747 - p[..., 1]) / 100], -1)


# Il corpo senza orecchio; in basso continua dentro il database, che lo nasconde.
CORPO = tracciato(
    (560, 265),
    ((625, 232), (705, 235), (758, 282)),
    ((774, 296), (782, 312), (803, 325)),
    ((830, 343), (862, 353), (895, 368)),
    ((929, 383),),
    ((938, 387), (941, 394), (938, 403)),
    ((933, 417), (925, 425), (917, 436)),
    ((905, 452), (893, 467), (868, 466)),
    ((825, 463), (790, 455), (745, 455)),
    ((725, 457), (708, 468), (697, 484)),
    ((670, 530), (683, 590), (735, 612)),
    ((800, 640), (855, 672), (891, 722)),
    ((900, 760), (890, 850), (870, 960)),
    ((430, 960),),
    ((420, 880), (415, 780), (425, 714)),
    ((385, 610), (410, 510), (493, 368)),
    ((505, 330), (530, 290), (560, 265)),
)
ORECCHIO = tracciato(
    (322, 188),
    ((321, 173), (326, 174), (333, 174)),
    ((420, 175), (506, 203), (560, 265)),
    ((585, 300), (560, 350), (493, 368)),
    ((370, 362), (328, 285), (322, 188)),
)
CAVO = tracciato((383, 226), ((455, 228), (510, 265), (548, 334)), ((455, 336), (398, 293), (383, 226)))
SOLCO = tracciato((752, 462), ((600, 456), (462, 580), (425, 714)))
OCCHIO = tracciato(
    (657, 311),
    ((685, 310), (705, 311), (722, 319)),
    ((738, 328), (748, 341), (755, 355)),
    ((720, 356), (705, 356), (690, 347)),
    ((675, 338), (667, 326), (657, 311)),
)


def gonfia(profilo, passo, larghezza, margine=0.12):
    """u(x, y): positiva dentro la sagoma, nulla sul bordo. Lo spessore è sqrt(u)."""
    p = mondo(profilo)
    a, b = p.min(0) - margine, p.max(0) + margine
    nx, ny = np.ceil((b - a) / passo).astype(int) + 1
    dentro = polygon2mask((nx, ny), (p - a) / passo)
    ind = -np.ones((nx, ny), int)
    ind[dentro] = np.arange(dentro.sum())
    i, j = np.nonzero(dentro)
    righe, colonne, valori = [ind[i, j]], [ind[i, j]], [np.full(len(i), 4.0 + larghezza * passo ** 2)]
    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        v = ind[i + di, j + dj]
        ok = v >= 0
        righe.append(ind[i, j][ok]); colonne.append(v[ok]); valori.append(np.full(ok.sum(), -1.0))
    A = sparse.csr_matrix((np.concatenate(valori), (np.concatenate(righe), np.concatenate(colonne))))
    u = np.zeros((nx, ny))
    u[dentro] = spsolve(A, np.full(len(i), passo ** 2))
    # Fuori continua con la stessa pendenza: così il bordo estratto è liscio.
    fuori = ndimage.distance_transform_edt(~dentro) * passo
    interno = ndimage.distance_transform_edt(dentro) * passo
    pend = np.median((u / np.maximum(interno, 1e-6))[(interno > 0) & (interno < 2.5 * passo)])
    u = np.where(dentro, u, -fuori * pend)
    return ndimage.gaussian_filter(u, 1.6), a


def campo(u, a, passo, x, y):
    return ndimage.map_coordinates(u, [(x - a[0]) / passo, (y - a[1]) / passo], order=1, mode="nearest")


def distanza(punti, curva):
    d = np.full(punti.shape[:-1], np.inf)
    for p, q in zip(curva[:-1], curva[1:]):
        pq = q - p
        t = np.clip(((punti - p) @ pq) / (pq @ pq), 0, 1)
        d = np.minimum(d, np.linalg.norm(punti - (p + t[..., None] * pq), axis=-1))
    return d


def maglia(f, origine, passo, livello=0.0):
    v, facce, _, _ = measure.marching_cubes(f, livello)
    g = np.stack([ndimage.map_coordinates(c, v.T, order=1) for c in np.gradient(f)], -1)
    n = -g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
    v = v * passo + origine
    # Il verso delle facce segue le normali.
    fn = np.cross(v[facce[:, 1]] - v[facce[:, 0]], v[facce[:, 2]] - v[facce[:, 0]])
    if (fn * n[facce[:, 0]]).sum() < 0:
        facce = facce[:, ::-1]
    return v, n, facce


def anatomia(x, y):
    """Quanto allargare il corpo rispetto alla sagoma gonfiata: fronte larga, muso
    stretto, petto possente. Non cambia il profilo, solo la vista di fronte."""
    testa = np.interp(x, [-1.2, -0.2, 0.35, 0.95, 1.5, 2.1, 2.7, 3.1], [1.1, 1.38, 1.55, 1.36, 0.98, 0.84, 0.92, 1.0])
    collo = np.interp(y, [-0.4, 0.6, 2.0, 3.2], [1.75, 1.6, 1.2, 1.12])
    k = np.clip((y - 2.5) / 0.9, 0, 1)
    k = k * k * (3 - 2 * k)
    ciglio = 1 + 0.2 * np.exp(-(((x - 0.62) / 0.42) ** 2 + ((y - 4.52) / 0.16) ** 2))
    return (collo * (1 - k) + testa * k) * ciglio


def solido(profilo, passo, spessore, larghezza, zmax, solco=None):
    u, a = gonfia(profilo, passo, larghezza)
    if solco is not None:
        X, Y = np.meshgrid(a[0] + np.arange(u.shape[0]) * passo, a[1] + np.arange(u.shape[1]) * passo, indexing="ij")
        u = u * ndimage.gaussian_filter(anatomia(X, Y), 3) ** 2
    nz = int(np.ceil(2 * zmax / passo)) + 1
    z = np.linspace(-zmax, zmax, nz)
    f = (spessore ** 2 * 2) * u[:, :, None] - z[None, None, :] ** 2
    # In unità di distanza vicino alla superficie, per scavare il solco.
    if solco is not None:
        d = distanza(np.stack([X, Y], -1), mondo(solco))
        s = np.sqrt(np.maximum(spessore ** 2 * 2 * u, 0))
        nuovo = np.maximum(s - 0.17 * np.exp(-((d / 0.062) ** 2)), 0.0)
        f = np.where(u[:, :, None] > 0, nuovo[:, :, None] ** 2 - z[None, None, :] ** 2, f)
    f = ndimage.gaussian_filter(f, 0.7)
    return (*maglia(f, np.array([a[0], a[1], -zmax]), passo), (u, a, spessore))


def catmull(punti, n):
    p = np.array(punti, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        a, b, c, d = p[i - 1:i + 3]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [p[-2]])


# Le corna: x in avanti, y in alto, z di lato. Un cervo reale porta sei punte per
# parte: una per capitolo. «nasce» dice in quale tratto dello scorrimento cresce.
BASE = np.array([-0.1, 4.72, 0.42])
AMPIEZZA = np.array([1.0, 0.74, 1.24])  # larghe più che alte: fanno da cornice alla pagina
TRAVE = [(0, 0, 0), (-0.32, 0.5, 0.62), (-0.72, 0.98, 1.65), (-0.95, 1.95, 2.85), (-0.85, 3.25, 3.6),
         (-0.5, 4.75, 3.85), (-0.1, 6.15, 3.6), (0.15, 7.3, 3.05)]
RAMI = [
    dict(punti=TRAVE, r=(0.33, 0.16), nasce=(0.0, 0.93)),
    dict(punti=[(-0.2, 0.32, 0.36), (0.55, 0.42, 0.75), (1.25, 0.95, 1.1), (1.6, 1.75, 1.2)], r=(0.2, 0.05), nasce=(0.05, 0.166)),
    dict(punti=[(-0.75, 1.0, 1.7), (-0.2, 1.0, 2.55), (0.4, 1.45, 3.35), (0.75, 2.3, 3.85)], r=(0.2, 0.05), nasce=(0.21, 0.333)),
    dict(punti=[(-0.88, 2.95, 3.48), (-0.35, 3.2, 4.25), (0.2, 3.85, 4.85), (0.45, 4.75, 5.1)], r=(0.195, 0.05), nasce=(0.39, 0.5)),
    dict(punti=[(-0.42, 5.0, 3.84), (-0.35, 5.6, 4.45), (-0.2, 6.4, 4.85), (0.0, 7.2, 4.95)], r=(0.185, 0.05), nasce=(0.57, 0.68)),
    dict(punti=[(-0.12, 6.1, 3.62), (-0.25, 6.9, 3.95), (-0.2, 7.8, 4.1), (0.0, 8.6, 3.95)], r=(0.18, 0.05), nasce=(0.72, 0.85)),
    dict(punti=[(0.1, 7.1, 3.17), (0.35, 7.9, 2.65), (0.65, 8.7, 2.35), (0.95, 9.3, 2.3)], r=(0.17, 0.05), nasce=(0.86, 1.0)),
]


def corno(passo=0.052):
    tratti = []
    for ramo in RAMI:
        c = catmull(ramo["punti"], 9) * AMPIEZZA + BASE
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
        s /= s[-1]
        r = ramo["r"][0] + (ramo["r"][1] - ramo["r"][0]) * s ** 0.85
        if ramo is RAMI[0]:  # la rosa, l'anello alla base
            r = r + 0.085 * np.exp(-((s - 0.022) / 0.013) ** 2)
        tratti.append((c, r, ramo["nasce"][0] + (ramo["nasce"][1] - ramo["nasce"][0]) * s))
    tutti = np.vstack([t[0] for t in tratti])
    a, b = tutti.min(0) - 0.45, tutti.max(0) + 0.45
    n = np.ceil((b - a) / passo).astype(int) + 1
    k = 0.085  # quanto si fondono i rami dove si toccano
    somma = np.zeros(n, np.float32)
    for c, r, _ in tratti:
        for p, q, rp, rq in zip(c[:-1], c[1:], r[:-1], r[1:]):
            raggio = max(rp, rq) + 6 * k
            i0 = np.maximum(((np.minimum(p, q) - raggio - a) / passo).astype(int), 0)
            i1 = np.minimum(((np.maximum(p, q) + raggio - a) / passo).astype(int) + 2, n)
            g = np.stack(np.meshgrid(*[a[m] + np.arange(i0[m], i1[m]) * passo for m in range(3)], indexing="ij"), -1)
            pq = q - p
            t = np.clip(((g - p) @ pq) / (pq @ pq), 0, 1)
            d = np.linalg.norm(g - (p + t[..., None] * pq), axis=-1) - (rp + (rq - rp) * t)
            sl = tuple(slice(i0[m], i1[m]) for m in range(3))
            # Il massimo dentro un ramo, la somma fra rami: niente nodi lungo la trave.
            tmp.setdefault(id(c), np.zeros(n, np.float32))
            tmp[id(c)][sl] = np.maximum(tmp[id(c)][sl], np.exp(-d / k))
        somma += tmp.pop(id(c))
    f = k * np.log(np.maximum(somma, 1e-12))
    v, nor, facce = maglia(f, a, passo)
    # A ogni vertice: il punto dell'asse a cui appartiene e il momento in cui nasce.
    asse, nasce, meglio = np.zeros_like(v), np.zeros(len(v)), np.full(len(v), np.inf)
    for c, r, w in tratti:
        for p, q, rp, rq, wp, wq in zip(c[:-1], c[1:], r[:-1], r[1:], w[:-1], w[1:]):
            pq = q - p
            t = np.clip(((v - p) @ pq) / (pq @ pq), 0, 1)
            x = p + t[:, None] * pq
            d = np.linalg.norm(v - x, axis=1) - (rp + (rq - rp) * t)
            m = d < meglio
            asse[m], nasce[m], meglio[m] = x[m], (wp + (wq - wp) * t)[m], d[m]
    return v, nor, facce, asse, nasce


tmp = {}


def main():
    corpo = solido(CORPO, PASSO, 0.62, 0.55, 1.9, SOLCO)
    v, n, facce, (u, a, sp) = corpo
    # Sotto il piano del database non si vede nulla: via quei triangoli.
    tieni = (v[facce][:, :, 1] > -0.35).any(1)
    facce = facce[tieni]
    usati, inv = np.unique(facce, return_inverse=True)
    v, n, facce = v[usati], n[usati], inv.reshape(-1, 3)
    pezzi = {"corpo": dict(pos=v, nor=n, ind=facce)}

    vo, no, fo, (uo, ao, so) = solido(ORECCHIO, 0.035, 0.42, 1.2, 0.45)
    # Il padiglione: dal lato esterno l'orecchio è scavato lungo la sagoma del cavo.
    uc, ac = gonfia(CAVO, 0.035, 1.0)
    dentro = np.maximum(campo(uc, ac, 0.035, vo[:, 0], vo[:, 1]), 0)
    scavo = np.sqrt(dentro) * 0.72 * (no[:, 2] > 0)
    vo = vo.copy()
    vo[:, 2] -= np.minimum(scavo, 0.24)
    fn = np.cross(vo[fo[:, 1]] - vo[fo[:, 0]], vo[fo[:, 2]] - vo[fo[:, 0]])
    no = np.zeros_like(vo)
    for m in range(3):
        np.add.at(no, fo[:, m], fn)
    no /= np.maximum(np.linalg.norm(no, axis=1, keepdims=True), 1e-9)
    pezzi["orecchio"] = dict(pos=vo, nor=no, ind=fo, peso=np.clip(dentro * 60, 0, 1) * (no[:, 2] > -0.2))

    # L'occhio: una mandorla appena bombata, appoggiata alla superficie del corpo.
    uocc, aocc = gonfia(OCCHIO, 0.02, 0)
    gx, gy = np.arange(uocc.shape[0]), np.arange(uocc.shape[1])
    X, Y = np.meshgrid(aocc[0] + gx * 0.02, aocc[1] + gy * 0.02, indexing="ij")
    base = np.sqrt(np.maximum(2 * sp * sp * campo(u, a, PASSO, X, Y), 0))
    zc = base[uocc > 0].mean()
    z = np.arange(-0.4, 0.4, 0.02)
    # La superficie è inclinata: la bombatura si misura da lì.
    h = (z + zc)[None, None, :] - base[:, :, None]
    f = 0.55 * np.sign(uocc)[:, :, None] * np.abs(uocc)[:, :, None] - (h - 0.0) ** 2 * 1.0
    ve, ne, fe = maglia(ndimage.gaussian_filter(f, 0.8), np.array([aocc[0], aocc[1], zc - 0.4]), 0.02)
    pezzi["occhio"] = dict(pos=ve, nor=ne, ind=fe)

    vc, nc, fc, asse, nasce = corno()
    pezzi["corno"] = dict(pos=vc, nor=nc, ind=fc, asse=asse, peso=nasce)

    indice, dati = {}, b""

    def aggiungi(arr):
        nonlocal dati
        dati += b"\0" * (-len(dati) % 4)
        inizio = len(dati)
        dati += arr.tobytes()
        return inizio

    for nome, p in pezzi.items():
        scala = float(np.abs(p["pos"]).max())
        voce = dict(n=len(p["pos"]), scala=scala)
        voce["pos"] = aggiungi(np.round(p["pos"] / scala * 32767).astype("<i2"))
        voce["nor"] = aggiungi(np.round(p["nor"] * 32767).astype("<i2"))
        if "asse" in p:
            voce["asse"] = aggiungi(np.round(p["asse"] / scala * 32767).astype("<i2"))
        if "peso" in p:
            voce["peso"] = aggiungi(np.round(p["peso"] * 65535).astype("<u2"))
        largo = len(p["pos"]) > 65535
        voce["largo"] = largo
        voce["m"] = int(p["ind"].size)
        voce["ind"] = aggiungi(p["ind"].astype("<u4" if largo else "<u2").ravel())
        indice[nome] = voce
        print(nome, voce["n"], "vertici", voce["m"] // 3, "facce", p["pos"].min(0).round(2), p["pos"].max(0).round(2))
    testa = json.dumps(indice).encode()
    testa += b" " * (-len(testa) % 4)
    fuori = RADICE / "assets" / "cervo.bin"
    fuori.write_bytes(struct.pack("<I", len(testa)) + testa + dati)
    print(fuori, fuori.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()

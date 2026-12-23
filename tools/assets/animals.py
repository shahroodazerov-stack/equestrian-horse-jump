"""Grazing animals of the countryside, grown from bones.

    python3 -I animals.py OUT

Each animal is a set of tapering bones melted into one skin and meshed at two
sizes. OUT/animals.bin holds positions, normals, parts and triangles, and
OUT/animals.json says where each one starts.
"""
import json, sys
import numpy as np

out = sys.argv[1]

def seg(P, a, b, ra, rb, flat=1.):
    a, b = np.array(a, 'f4'), np.array(b, 'f4'); d = b - a; h = np.clip(((P - a) @ d) / max(1e-9, d @ d), 0, 1); q = P - (a + h[..., None] * d); q = q * np.array([1, 1, 1 / flat], 'f4')
    return np.sqrt((q ** 2).sum(-1)) - (ra + (rb - ra) * h)

def melt(ds, k):
    d = ds[0]
    for e in ds[1:]:
        h = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e + (d - e) * h - k * h * (1 - h)
    return d

def both(a, b, ra, rb, part, k=1.): return [((a[0], a[1], s * a[2]), (b[0], b[1], s * b[2]), ra, rb, part, k) for s in (1, -1)]

# Parts: 0 coat, 1 face, 2 muzzle, 3 lower leg, 4 hoof or horn, 5 udder, 6 ear, 7 tail tuft
def cow(pose):
    # A straight back, hooks and pins that show, a deep barrel and a square head.
    B = [((-.84, 1.12, 0), (-.30, 1.00, 0), .29, .40, 0, 1.), ((-.30, .99, 0), (.22, .97, 0), .40, .41, 0, 1.), ((.22, .97, 0), (.60, 1.03, 0), .41, .33, 0, 1.), ((-.98, 1.38, 0), (.56, 1.40, 0), .060, .085, 0, .7), ((.60, .80, 0), (.74, .66, 0), .21, .15, 0, .8), ((.60, 1.02, 0), (.78, .98, 0), .27, .20, 0, .8), ((-.50, .66, 0), (-.36, .60, 0), .15, .13, 5, 1.)]
    B += both((-.62, 1.31, .20), (-.80, 1.26, .20), .085, .080, 0, .6) + both((-1.0, 1.24, .12), (-.90, 1.0, .18), .085, .19, 0) + both((-.86, 1.02, .19), (-.64, .76, .23), .22, .145, 0) + both((-.66, .76, .22), (-.93, .52, .19), .13, .072, 0) + both((-.93, .52, .19), (-.87, .17, .19), .066, .052, 3) + both((-.87, .16, .19), (-.80, .05, .19), .060, .072, 4)
    B += both((.50, 1.05, .22), (.56, .78, .22), .21, .15, 0) + both((.56, .78, .22), (.53, .47, .20), .115, .074, 0) + both((.53, .47, .20), (.53, .16, .20), .060, .050, 3) + both((.53, .16, .20), (.59, .05, .20), .058, .070, 4)
    B += [((-1.06, 1.34, 0), (-1.16, 1.10, 0), .040, .030, 0, .4), ((-1.16, 1.10, 0), (-1.14, .62, 0), .027, .024, 0, .3), ((-1.14, .64, 0), (-1.12, .44, 0), .055, .03, 7, .3)]
    if pose == 'graze': n0, n1, h0, h1 = (.66, 1.16, 0), (1.10, .74, 0), (1.16, .60, 0), (1.30, .13, 0)
    else: n0, n1, h0, h1 = (.66, 1.20, 0), (1.04, 1.38, 0), (1.12, 1.46, 0), (1.48, 1.18, 0)
    n0, n1, h0, h1 = map(np.array, (n0, n1, h0, h1)); u = (h1 - h0) / np.linalg.norm(h1 - h0); w = np.array([-u[1], u[0], 0])
    B += [(n0, n1, .27, .175, 0, 1.), (n0 + [.02, -.22, 0], n1 + [0, -.13, 0], .17, .10, 0, 1.)]
    for s in (1, -1): z = np.array([0, 0, 1.]) * s; B += [(h0 + z * .055, h0 + (h1 - h0) * .42 + z * .050, .125, .100, 1, .8), (h0 + (h1 - h0) * .42 + z * .035, h1 - u * .06 + z * .045, .092, .078, 1, .7), (h1 - u * .05 + z * .045, h1 + u * .012 + z * .038, .080, .070, 2, .5), (h0 - w * .10 + z * .05, h0 + (h1 - h0) * .35 - w * .09 + z * .04, .085, .070, 1, .8)]
    for s in (1, -1):
        e = h0 + w * .06 - u * .05 + np.array([0, 0, s * .15]); B += [(e, e + w * .01 - u * .03 + np.array([0, 0, s * .12]), .040, .066, 6, .35), (e + w * .01 - u * .03 + np.array([0, 0, s * .12]), e - w * .02 - u * .02 + np.array([0, 0, s * .21]), .062, .022, 6, .3)]
        c = h0 + w * .11 - u * .07 + np.array([0, 0, s * .09]); B += [(c, c + w * .03 + np.array([0, 0, s * .13]), .032, .026, 4, .15), (c + w * .03 + np.array([0, 0, s * .13]), c + w * .13 + u * .06 + np.array([0, 0, s * .17]), .025, .010, 4, .1)]
    return B, .070, (.60, .95)

def sheep(pose):
    B = [((-.36, .62, 0), (.0, .60, 0), .23, .26, 0, 1.), ((.0, .60, 0), (.34, .63, 0), .26, .22, 0, 1.), ((-.42, .66, 0), (-.50, .52, 0), .12, .07, 0, 1.)]
    B += both((-.34, .52, .12), (-.36, .36, .11), .12, .055, 0) + both((-.36, .36, .11), (-.40, .26, .10), .044, .034, 3) + both((-.40, .26, .10), (-.36, .05, .10), .033, .030, 3) + both((-.36, .05, .10), (-.33, .02, .10), .033, .036, 4)
    B += both((.28, .54, .12), (.29, .36, .11), .11, .050, 0) + both((.29, .36, .11), (.29, .05, .10), .036, .030, 3) + both((.29, .05, .10), (.32, .02, .10), .033, .036, 4)
    if pose == 'graze': n0, n1, h0, h1 = (.36, .66, 0), (.60, .42, 0), (.63, .36, 0), (.72, .10, 0)
    else: n0, n1, h0, h1 = (.36, .70, 0), (.56, .92, 0), (.58, .95, 0), (.80, .85, 0)
    n0, n1, h0, h1 = map(np.array, (n0, n1, h0, h1)); u = (h1 - h0) / np.linalg.norm(h1 - h0); w = np.array([-u[1], u[0], 0])
    B += [(n0, n1, .17, .115, 0, 1.), (h0, h1, .080, .046, 1, .5), (h1, h1 + u * .012, .048, .044, 2, .3)]
    for s in (1, -1):
        e = h0 + w * .03 + np.array([0, 0, s * .06]); B += [(e, e - u * .02 + np.array([0, 0, s * .11]), .026, .016, 6, .2)]
        c = h0 + w * .06 + np.array([0, 0, s * .04]); B += [(c, c + w * .05 - u * .06 + np.array([0, 0, s * .06]), .020, .017, 4, .1), (c + w * .05 - u * .06 + np.array([0, 0, s * .06]), c + w * -.01 - u * .06 + np.array([0, 0, s * .13]), .017, .010, 4, .1)]
    return B, .055, (.30, .42)

def deer(pose):
    B = [((-.52, 1.00, 0), (-.05, .95, 0), .20, .235, 0, 1.), ((-.05, .95, 0), (.42, 1.0, 0), .235, .205, 0, 1.), ((-.62, 1.10, 0), (.42, 1.13, 0), .05, .07, 0, .8), ((-.70, 1.06, 0), (-.78, .94, 0), .045, .02, 7, .4)]
    B += both((-.52, .98, .11), (-.42, .74, .13), .15, .085, 0) + both((-.42, .74, .13), (-.62, .52, .11), .090, .050, 0) + both((-.62, .52, .11), (-.56, .12, .10), .042, .034, 3) + both((-.56, .12, .10), (-.51, .03, .10), .038, .042, 4)
    B += both((.36, .92, .12), (.36, .66, .12), .13, .066, 0) + both((.36, .66, .12), (.38, .42, .11), .062, .044, 0) + both((.38, .42, .11), (.36, .11, .10), .037, .032, 3) + both((.36, .11, .10), (.41, .03, .10), .037, .041, 4)
    if pose == 'graze': n0, n1, h0, h1 = (.44, 1.04, 0), (.86, .58, 0), (.90, .50, 0), (1.02, .16, 0)
    else: n0, n1, h0, h1 = (.44, 1.08, 0), (.72, 1.40, 0), (.75, 1.46, 0), (1.05, 1.36, 0)
    n0, n1, h0, h1 = map(np.array, (n0, n1, h0, h1)); u = (h1 - h0) / np.linalg.norm(h1 - h0); w = np.array([-u[1], u[0], 0])
    B += [(n0, n1, .180, .105, 0, 1.), (h0, h0 + (h1 - h0) * .5, .088, .066, 1, .5), (h0 + (h1 - h0) * .5, h1, .056, .040, 1, .4), (h1, h1 + u * .012, .044, .038, 2, .3)]
    for s in (1, -1):
        e = h0 + w * .04 - u * .03 + np.array([0, 0, s * .06]); B += [(e, e + w * .06 - u * .03 + np.array([0, 0, s * .15]), .028, .016, 6, .2)]
        if pose != 'graze':
            p = [h0 + w * .07 + np.array([0, 0, s * .035])]
            for dx, dy, dz in ((-.10, .16, .10), (-.12, .20, .11), (-.02, .22, .05), (.06, .18, -.02)): p.append(p[-1] + np.array([dx, dy, s * dz]))
            for i in range(4): B += [(p[i], p[i + 1], .021 - .0025 * i, .019 - .0028 * i, 4, .08)]
            for i, (dx, dy, dz) in enumerate(((.20, .09, .02), (.19, .11, .04), (.14, .15, .05), (-.05, .15, .09))): B += [(p[i] + np.array([0, .02, 0]), p[i] + np.array([dx, dy + .02, s * dz]), .016, .006, 4, .08)]
    return B, .055, (.38, .55)

def noise(P, f, seed):
    q = P * f + seed; i = np.floor(q).astype('i8'); t = q - i; t = t * t * (3 - 2 * t); r = 0
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); j = i + o; h = (j[..., 0] * 73856093 ^ j[..., 1] * 19349663 ^ j[..., 2] * 83492791) & 0xffff; r = r + (h * 40503 % 65536 / 65536.) * np.prod(np.where(o, t, 1 - t), -1)
    return r

def skin(B, k, cell, wool=0.):
    pts = np.array([np.array(v) for b in B for v in b[:2]], 'f4'); r = max(max(b[2], b[3]) for b in B); lo, hi = pts.min(0) - r * .9 - .05, pts.max(0) + r * .9 + .05; lo[1] = -.02
    n = np.ceil((hi - lo) / cell).astype(int) + 2; g = np.stack(np.meshgrid(*[lo[i] + cell * np.arange(n[i]) for i in range(3)], indexing='ij'), -1).astype('f4')
    d = np.full(g.shape[:3], 9., 'f4'); part = np.zeros(g.shape[:3], 'i4'); near = np.full(g.shape[:3], 9., 'f4')
    for a, b, ra, rb, p, m in B:
        e = seg(g, a, b, ra, rb); kk = k * m; h = np.clip(.5 + .5 * (e - d) / kk, 0, 1); d = e + (d - e) * h - kk * h * (1 - h); own = e < near; part[own] = p; near = np.minimum(near, e)
    if wool: d = d - np.where(part == 0, wool * (noise(g, 14., 5.) + .6 * noise(g, 30., 9.) - .7), 0)
    s = d < 0; E = s[:-1, :-1, :-1].astype(int)
    for c in range(1, 8): E = E + s[(c & 1):n[0] - 1 + (c & 1), (c >> 1 & 1):n[1] - 1 + (c >> 1 & 1), (c >> 2 & 1):n[2] - 1 + (c >> 2 & 1)]
    act = (E > 0) & (E < 8); ids = -np.ones(act.shape, 'i8'); ids[act] = np.arange(act.sum()); I = np.argwhere(act); acc = np.zeros((len(I), 3), 'f8'); cnt = np.zeros(len(I)); C = [np.array([c & 1, c >> 1 & 1, c >> 2 & 1]) for c in range(8)]
    for a in range(8):
        for ax in range(3):
            if a >> ax & 1: continue
            b = a | 1 << ax; da, db = d[tuple((I + C[a]).T)], d[tuple((I + C[b]).T)]; x = (da < 0) != (db < 0); t = np.where(x, da / np.where(x, da - db, 1), 0); acc += np.where(x[:, None], C[a] + t[:, None] * (C[b] - C[a]), 0); cnt += x
    V = lo + cell * (I + acc / cnt[:, None]); F = []
    for ax in range(3):
        u, v = (ax + 1) % 3, (ax + 2) % 3; o = np.zeros(3, int); o[ax] = 1; J = np.argwhere(s[tuple(slice(0, n[i] - o[i]) for i in range(3))] != s[tuple(slice(o[i], n[i]) for i in range(3))]); J = J[(J[:, u] > 0) & (J[:, v] > 0) & (J < np.array(act.shape)).all(1)]
        du, dv = np.zeros(3, int), np.zeros(3, int); du[u] = dv[v] = 1; q = [ids[tuple((J - w).T)] for w in (0 * du, du, du + dv, dv)]; flip = s[tuple(J.T)]
        for a, b, c in ((0, 1, 2), (0, 2, 3)): F.append(np.where(flip[:, None], np.stack([q[a], q[b], q[c]], 1), np.stack([q[a], q[c], q[b]], 1)))
    F = np.concatenate(F); F = F[(F >= 0).all(1)]
    # Normals from the field, a touch of curvature shade, the part from the nearest bone.
    eps = cell * .8
    def field(P):
        e = np.full(len(P), 9., 'f4')
        for a, b, ra, rb, p, m in B:
            x = seg(P, a, b, ra, rb); kk = k * m; h = np.clip(.5 + .5 * (x - e) / kk, 0, 1); e = x + (e - x) * h - kk * h * (1 - h)
        return e
    P = V.astype('f4'); N = np.stack([field(P + eps * np.eye(3, dtype='f4')[i]) - field(P - eps * np.eye(3, dtype='f4')[i]) for i in range(3)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; open_ = np.clip(field(P + N * .12) / .12, 0, 1) * .5 + np.clip(field(P + N * .3) / .3, 0, 1) * .5
    q = np.stack([seg(P, a, b, ra, rb) for a, b, ra, rb, p, m in B], 1).argmin(1); kind = np.array([b[4] for b in B])[q]; V[:, 1] = np.maximum(V[:, 1], 0)
    return V, N, kind, open_, F

blob, meta = b'', {}
for name, make, cells, wool in (('cow', cow, (.034, .070), 0.), ('sheep', sheep, (.024, .050), .040), ('deer', deer, (.024, .050), 0.)):
    for pose in ('graze', 'stand'):
        for lod, cell in enumerate(cells):
            B, k, neck = make(pose); V, N, kind, open_, F = skin(B, k, cell, wool)
            assert len(V) < 65536; a = np.round(V * 8000).astype('<i2'); n = np.zeros((len(V), 4), 'i1'); n[:, :3] = np.round(N * 127); n[:, 3] = np.round(open_ * 127); m = np.zeros((len(V), 4), 'u1'); m[:, 0] = kind; m[:, 1] = np.round(255 * np.clip((V[:, 0] - neck[0]) / (neck[1] - neck[0]), 0, 1))
            pad = np.zeros((len(V), 4), '<i2'); pad[:, :3] = a; f = F.astype('<u2').tobytes(); f += b'\0' * (-len(f) % 4); meta[f'{name}-{pose}-{lod}'] = {'at': len(blob), 'n': len(V), 'f': F.size}; blob += pad.tobytes() + n.tobytes() + m.tobytes() + f; print(name, pose, lod, len(V), len(F))
open(out + '/animals.bin', 'wb').write(blob); json.dump(meta, open(out + '/animals.json', 'w'), separators=(',', ':')); print(len(blob))

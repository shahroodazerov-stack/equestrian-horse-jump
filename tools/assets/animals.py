"""Grazing animals of the countryside, grown from bones, and taught to move.

    python3 -I tools/assets/animals.py public/wild [sheet.png]

Each animal is a set of tapering bones melted into one skin. A second, small
skeleton of joints lies in the same body: it puts down the feet of a trot and
of a gallop, bends the back and the neck, and every pose is written down.
animals.bin holds for each kind where a point lies on the standing animal (for
the coat), its part, two lists of triangles, and then one row of points and
directions per pose, as in horses.bin. animals.json says where each one starts.
"""
import json, os, subprocess, sys
import numpy as np

def seg(P, a, b, ra, rb, flat=1.):
    a, b = np.array(a, 'f4'), np.array(b, 'f4'); d = b - a; h = np.clip(((P - a) @ d) / max(1e-9, d @ d), 0, 1); q = P - (a + h[..., None] * d); q = q * np.array([1, 1, 1 / flat], 'f4')
    return np.sqrt((q ** 2).sum(-1)) - (ra + (rb - ra) * h)

def melt(ds, k):
    d = ds[0]
    for e in ds[1:]:
        h = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e + (d - e) * h - k * h * (1 - h)
    return d

def both(a, b, ra, rb, part, k=1.): return [((a[0], a[1], s * a[2]), (b[0], b[1], s * b[2]), ra, rb, part, k) for s in (1, -1)]

# Parts: 0 coat, 1 face, 2 muzzle, 3 lower leg, 4 hoof or horn, 5 udder, 6 ear, 7 tail, 8 antler (of a buck, left out for a doe),
# 9 the broad antler of a fallow buck: a round beam with two tines that opens into a hand with points along its hinder edge
# Joints of the standing animal, in metres, nose towards +x: neck, middle of the neck, poll, muzzle, dock, tip of
# the tail, then the hind and the fore leg on one side: hip, stifle, hock, fetlock, toe / shoulder, elbow, knee, fetlock, toe.
joints = {
    'cow': dict(neck=[(.64, 1.17), (.86, 1.29), (1.10, 1.45), (1.46, 1.17)], tail=[(-1.04, 1.36), (-1.14, .46)], loin=(-.18, 1.05),
                hind=[(-.80, 1.12, .17), (-.62, .78, .22), (-.90, .52, .19), (-.87, .15, .19), (-.80, .05, .19)], fore=[(.50, 1.05, .20), (.52, .78, .21), (.55, .47, .20), (.53, .15, .20), (.59, .05, .20)]),
    'sheep': dict(neck=[(.32, .70), (.46, .82), (.58, .96), (.80, .85)], tail=[(-.44, .66), (-.52, .46)], loin=(-.06, .60),
                hind=[(-.32, .55, .10), (-.23, .40, .115), (-.42, .27, .10), (-.385, .075, .10), (-.34, .022, .10)], fore=[(.28, .55, .10), (.24, .40, .11), (.285, .235, .10), (.272, .075, .10), (.31, .022, .10)]),
    'deer': dict(neck=[(.40, 1.05), (.585, 1.265), (.75, 1.52), (1.045, 1.41)], tail=[(-.66, 1.10), (-.76, .86)], loin=(-.06, 1.0),
                hind=[(-.48, .99, .10), (-.33, .74, .125), (-.63, .50, .10), (-.585, .125, .095), (-.535, .032, .095)], fore=[(.36, .95, .10), (.29, .70, .115), (.365, .40, .10), (.35, .125, .095), (.40, .032, .095)]),
}
def three(p): return np.array([p[0], p[1], p[2] if len(p) > 2 else 0.])

def cow(J):
    # A straight back, hooks and pins that show, a deep barrel and a square head.
    B = [((-.84, 1.12, 0), (-.30, 1.00, 0), .29, .40, 0, 1.), ((-.30, .99, 0), (.22, .97, 0), .40, .41, 0, 1.), ((.22, .97, 0), (.60, 1.03, 0), .41, .33, 0, 1.), ((-.98, 1.38, 0), (.56, 1.40, 0), .060, .085, 0, .7), ((.60, .80, 0), (.74, .66, 0), .21, .15, 0, .8), ((.60, 1.02, 0), (.78, .98, 0), .27, .20, 0, .8), ((-.50, .66, 0), (-.36, .60, 0), .15, .13, 5, 1.)]
    B += both((-.62, 1.31, .20), (-.80, 1.26, .20), .085, .080, 0, .6) + both((-1.0, 1.24, .12), (-.90, 1.0, .18), .085, .19, 0) + both((-.86, 1.02, .19), (-.64, .76, .23), .22, .145, 0) + both((-.66, .76, .22), (-.93, .52, .19), .13, .072, 0) + both((-.93, .52, .19), (-.87, .17, .19), .062, .048, 3) + both((-.87, .16, .19), (-.80, .05, .19), .056, .070, 4)
    B += both((.50, 1.05, .22), (.56, .78, .22), .21, .15, 0) + both((.56, .78, .22), (.55, .47, .20), .115, .070, 0) + both((.55, .47, .20), (.53, .16, .20), .056, .047, 3) + both((.53, .16, .20), (.59, .05, .20), .056, .068, 4)
    B += [((-1.06, 1.34, 0), (-1.16, 1.10, 0), .040, .030, 0, .4), ((-1.16, 1.10, 0), (-1.14, .62, 0), .027, .024, 0, .3), ((-1.14, .64, 0), (-1.12, .44, 0), .055, .03, 7, .3)]
    n0, n1, h0, h1 = map(np.array, ((.66, 1.20, 0), (1.04, 1.38, 0), (1.12, 1.46, 0), (1.48, 1.18, 0))); u = (h1 - h0) / np.linalg.norm(h1 - h0); w = np.array([-u[1], u[0], 0])
    B += [(n0, n1, .27, .175, 0, 1.), (n0 + [.02, -.22, 0], n1 + [0, -.13, 0], .17, .10, 0, 1.)]
    for s in (1, -1): z = np.array([0, 0, 1.]) * s; B += [(h0 + z * .055, h0 + (h1 - h0) * .42 + z * .050, .125, .100, 1, .8), (h0 + (h1 - h0) * .42 + z * .035, h1 - u * .06 + z * .045, .092, .078, 1, .7), (h1 - u * .05 + z * .045, h1 + u * .012 + z * .038, .080, .070, 2, .5), (h0 - w * .10 + z * .05, h0 + (h1 - h0) * .35 - w * .09 + z * .04, .085, .070, 1, .8)]
    for s in (1, -1):
        e = h0 + w * .06 - u * .05 + np.array([0, 0, s * .15]); B += [(e, e + w * .01 - u * .03 + np.array([0, 0, s * .12]), .040, .066, 6, .35), (e + w * .01 - u * .03 + np.array([0, 0, s * .12]), e - w * .02 - u * .02 + np.array([0, 0, s * .21]), .062, .022, 6, .3)]
        c = h0 + w * .11 - u * .07 + np.array([0, 0, s * .09]); B += [(c, c + w * .03 + np.array([0, 0, s * .13]), .032, .026, 4, .15), (c + w * .03 + np.array([0, 0, s * .13]), c + w * .13 + u * .06 + np.array([0, 0, s * .17]), .025, .010, 4, .1)]
    return B, .070, (.60, .95), []

def leg(J, side, thick, parts):
    B = []; P = [three(p) for p in J[side]]
    for i, ((ra, rb), part) in enumerate(zip(thick, parts)): B += both(P[i], P[i + 1], ra, rb, part, .8 if i < 2 else .45)
    return B

def sheep(J):
    B = [((-.34, .63, 0), (.0, .61, 0), .22, .25, 0, 1.), ((.0, .61, 0), (.32, .64, 0), .25, .21, 0, 1.), ((-.42, .67, 0), (-.50, .50, 0), .11, .06, 7, 1.)]
    B += leg(J, 'hind', ((.125, .085), (.070, .036), (.026, .023), (.028, .034)), (0, 0, 3, 4)) + leg(J, 'fore', ((.115, .070), (.052, .031), (.027, .023), (.028, .034)), (0, 0, 3, 4))
    n0, n1, h0, h1 = map(np.array, ((.36, .70, 0), (.56, .92, 0), (.58, .95, 0), (.80, .85, 0))); u = (h1 - h0) / np.linalg.norm(h1 - h0); w = np.array([-u[1], u[0], 0])
    B += [(n0, n1, .17, .110, 0, 1.), (h0, h1, .078, .044, 1, .5), (h1, h1 + u * .012, .046, .042, 2, .3)]
    for s in (1, -1):
        e = h0 + w * .03 + np.array([0, 0, s * .06]); B += [(e, e - u * .02 + np.array([0, 0, s * .11]), .026, .016, 6, .2)]
        c = h0 + w * .06 + np.array([0, 0, s * .04]); B += [(c, c + w * .05 - u * .06 + np.array([0, 0, s * .06]), .020, .017, 4, .1), (c + w * .05 - u * .06 + np.array([0, 0, s * .06]), c + w * -.01 - u * .06 + np.array([0, 0, s * .13]), .017, .010, 4, .1)]
    return B, .055, (.30, .42), []

def deer(J):
    # Light behind the shoulder, tucked up at the flank, and legs like sticks.
    B = [((-.48, 1.00, 0), (-.05, .965, 0), .175, .205, 0, 1.), ((-.05, .965, 0), (.36, .965, 0), .205, .205, 0, 1.), ((.12, .86, 0), (.40, .90, 0), .13, .135, 0, 1.), ((-.60, 1.08, 0), (.40, 1.12, 0), .055, .07, 0, .8), ((-.50, 1.03, 0), (-.62, 1.02, 0), .15, .10, 0, .9)]
    B += [((-.66, 1.10, 0), (-.72, .98, 0), .036, .046, 7, .3), ((-.72, .98, 0), (-.76, .86, 0), .046, .018, 7, .3)]
    B += leg(J, 'hind', ((.150, .092), (.078, .034), (.026, .021), (.024, .030)), (0, 0, 3, 4)) + leg(J, 'fore', ((.125, .062), (.050, .029), (.024, .019), (.023, .029)), (0, 0, 3, 4))
    n0, n1, h0, h1 = map(three, J['neck']); u = (h1 - h0) / np.linalg.norm(h1 - h0); w = np.array([-u[1], u[0], 0]); top = h0 + np.array([-.01, -.05, 0])
    B += [(n0, n1, .165, .108, 0, 1.), (n1, top, .105, .078, 0, 1.), (h0, h0 + (h1 - h0) * .45, .082, .062, 1, .5), (h0 + (h1 - h0) * .45, h1, .052, .036, 1, .4), (h1, h1 + u * .012, .040, .035, 2, .3)]
    for s in (1, -1):
        e = h0 + w * .045 - u * .045 + np.array([0, 0, s * .055]); m = e + w * .055 - u * .035 + np.array([0, 0, s * .085]); B += [(e, m, .022, .037, 6, .2), (m, m + w * .055 - u * .015 + np.array([0, 0, s * .055]), .037, .010, 6, .2)]
    A = []
    for s in (1, -1):
        p = [h0 + w * .06 - u * .02 + np.array([0, 0, s * .035])]
        for dx, dy, dz in ((-.11, .15, .09), (-.12, .19, .10), (-.01, .22, .05), (.07, .17, -.02)): p.append(p[-1] + np.array([dx, dy, s * dz]))
        for i in range(4): A += [(p[i], p[i + 1], .023 - .0025 * i, .021 - .0028 * i, 8, .08)]
        for i, (dx, dy, dz) in enumerate(((.20, .09, .02), (.19, .11, .04), (.14, .15, .05), (-.05, .15, .09))): A += [(p[i] + np.array([0, .02, 0]), p[i] + np.array([dx, dy + .02, s * dz]), .017, .007, 8, .08)]
    return B, .055, (.38, .55), A

def palms(J, fine):
    h0, h1 = map(three, J['neck'][2:]); u = (h1 - h0) / np.linalg.norm(h1 - h0); w = np.array([-u[1], u[0], 0]); V, F = [], []
    def tube(points, radii, k):
        at = len(V)
        for i, (p, r) in enumerate(zip(points, radii)):
            d = points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]; d = d / np.linalg.norm(d); a = np.cross(d, (.3, .1, 1.)); a /= np.linalg.norm(a); b = np.cross(d, a)
            for j in range(k): c = 2 * np.pi * j / k; V.append(p + r * (a * np.cos(c) + b * np.sin(c)))
        for i in range(len(points) - 1):
            for j in range(k): p, q = at + i * k + j, at + i * k + (j + 1) % k; F.extend([(p, q, q + k), (p, q + k, p + k)])
    # The hand, drawn flat: metres up along it, metres back across it. Smooth in front, points along its hinder edge.
    middle = [(0, 0), (.10, -.006), (.22, -.028), (.33, -.040), (.42, -.034)]
    if fine: edge = [(-.03, .017), (.07, .020), (.17, .030), (.27, .037), (.36, .030), (.425, .010), (.458, -.016), (.424, -.040), (.446, -.082), (.382, -.072), (.392, -.124), (.330, -.086), (.326, -.144), (.272, -.086), (.250, -.142), (.208, -.072), (.138, -.128), (.136, -.046), (.060, -.022), (-.03, -.017)]; points = {6, 8, 10, 12, 14, 16}
    else: edge = [(-.02, .019), (.25, .038), (.42, .014), (.455, -.030), (.385, -.070), (.395, -.126), (.290, -.082), (.240, -.142), (.140, -.040), (-.02, -.019)]; points = set()
    def inner(i):
        # The same point a finger's breadth further in, where the hand has its full thickness.
        q = np.array(edge[i]); near = min((np.array(m) + (np.array(n) - m) * np.clip(((q - m) @ (np.array(n) - m)) / ((np.array(n) - m) @ (np.array(n) - m)), 0, 1) for m, n in zip(middle, middle[1:])), key=lambda c: np.hypot(*(c - q))); d = near - q; return q + d / (np.hypot(*d) + 1e-9) * min(np.hypot(*d) * .6, .026 if i in points else .009)
    def cut(R):
        # Triangles of a flat outline with notches: ear after ear.
        turn = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); left, out = list(range(len(R))), []; way = np.sign(sum(R[i - 1][0] * R[i][1] - R[i][0] * R[i - 1][1] for i in left))
        while len(left) > 3:
            best = None
            for j in range(len(left)):
                a, b, c = left[j - 1], left[j], left[(j + 1) % len(left)]; t = turn(R[a], R[b], R[c]) * way
                if t <= 0 or any(min(turn(R[a], R[b], R[k]) * way, turn(R[b], R[c], R[k]) * way, turn(R[c], R[a], R[k]) * way) > 0 for k in left if k not in (a, b, c)): continue
                q = t / (np.hypot(*(np.array(R[a]) - R[c])) ** 2 + 1e-9)
                if best is None or q > best[0]: best = (q, j, (a, b, c))
            if best is None: break
            out.append(best[2]); left.pop(best[1])
        return out + [tuple(left)]
    for s in (1, -1):
        v = lambda x, y, z: np.array([x, y, s * z]); b = h0 + w * .055 - u * .02 + v(0, 0, .036)
        beam = [b, b + v(-.012, .012, .008), b + v(-.080, .075, .055), b + v(-.142, .180, .110), b + v(-.158, .290, .142)]; tube(beam if fine else beam[::4], (.027, .019, .0175, .016, .018) if fine else (.022, .018), 5 if fine else 3)
        # Brow tine over the forehead, and the second one halfway up.
        brow, trez = [b + v(-.004, .016, .006), b + v(.070, .030, .030), b + v(.128, .078, .046), b + v(.150, .150, .052)], [beam[3] - v(.010, .02, .004), beam[3] + v(.066, .018, .020), beam[3] + v(.112, .070, .030), beam[3] + v(.122, .128, .032)]
        if not fine: trez[0] = b + (beam[4] - b) * .60
        for tine, r in ((brow, .0135), (trez, .0125)): tube(tine if fine else tine[::3], (r, r * .85, r * .6, .0025) if fine else (r * 1.1, .004), 4 if fine else 3)
        up, back = v(-.12, .95, .20), v(-.72, -.10, .62); n = np.cross(up, back); n = n / np.linalg.norm(n)
        # It is hollow like a hand held to catch rain, and it bends inward again at the top.
        lay = lambda q, out: beam[4] + up * q[0] - back * q[1] + n * (out + 1.1 * (q[1] + .03) ** 2 + .22 * max(0, q[0] - .10) ** 2)
        m = len(edge); R = [inner(i) for i in range(m)] if fine else edge; T = cut(R); at = len(V)
        for side in (1, -1): V.extend(lay(q, side * (.0068 if fine else .006)) for q in R)
        flip = np.sign(np.cross(*(np.array([np.r_[R[T[0][1]] - np.array(R[T[0][0]]), 0], np.r_[R[T[0][2]] - np.array(R[T[0][0]]), 0]])))[2]) * s
        for i, j, k in T: F.extend([(at + i, at + j, at + k), (at + m + i, at + m + k, at + m + j)] if flip > 0 else [(at + i, at + k, at + j), (at + m + i, at + m + j, at + m + k)])
        if fine:
            V.extend(lay(q, 0) for q in edge)
            for i in range(m):
                j = (i + 1) % m; a, c, e, f = at + i, at + j, at + 2 * m + i, at + 2 * m + j; g, h = at + m + i, at + m + j; r = [(a, e, f), (a, f, c), (e, g, h), (e, h, f)]; F.extend(r if flip > 0 else [(x, z, y) for x, y, z in r])
    V, F = np.array(V), np.array(F); return V, F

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

# --- Movement. A matrix for each bone, and feet that stand still while the body goes over them.
def turn(a, at, axis=2):
    c, s = np.cos(a), np.sin(a); M = np.eye(4); i, j = ((1, 2), (2, 0), (0, 1))[axis]; M[i, i] = M[j, j] = c; M[i, j] = -s; M[j, i] = s; at = three(at); M[:3, 3] = at - M[:3, :3] @ at; return M
def move(d): M = np.eye(4); M[:3, 3] = d; return M
def put(M, p): return M[:3, :3] @ three(p) + M[:3, 3]
smooth = lambda x: (lambda u: u * u * (3 - 2 * u))(np.clip(x, 0, 1))

def limb(J, root, side, z, foot, fold):
    """Bones of one leg whose fetlock should be at foot (x, y). The upper bone gives way first, the joint below it does the rest."""
    P = [three(p) * [1, 1, z] for p in J[side]]; hind = side == 'hind'; S = put(root, P[0]); lean = np.arctan2(root[1, 0], root[0, 0])
    a1, a2 = np.linalg.norm((P[2] - P[1])[:2]), np.linalg.norm((P[3] - P[2])[:2]); F = np.array([foot[0], foot[1], P[3][2]]); rest = np.arctan2(P[3][0] - P[0][0], P[0][1] - P[3][1]); want = np.arctan2(F[0] - S[0], max(.05, S[1] - F[1])) - rest; r0 = np.linalg.norm((P[3] - P[1])[:2])
    best = None
    for a in np.linspace(-1.0, 1.0, 81):
        E = S + turn(lean * .5 + a, (0, 0))[:3, :3] @ (P[1] - P[0]); d = np.linalg.norm((F - E)[:2]); over = max(0, d - .995 * (a1 + a2)) + max(0, abs(a1 - a2) + .06 - d); cost = 400 * over ** 2 + (a - .5 * want) ** 2 + 1.2 * ((min(d, a1 + a2) - r0) / r0) ** 2
        if best is None or cost < best[0]: best = (cost, a, E, d)
    _, a, E, d = best; d = np.clip(d, abs(a1 - a2) + .02, .998 * (a1 + a2)); way = (F - E)[:2]; way = way / (np.linalg.norm(way) + 1e-9); F = E + np.array([way[0] * d, way[1] * d, 0]); F[2] = P[3][2]
    b = np.arccos(np.clip((a1 ** 2 + d ** 2 - a2 ** 2) / (2 * a1 * d), -1, 1)); s = -1 if hind else 1; c, q = np.cos(b), np.sin(b) * s; K = E + a1 * np.array([way[0] * c - way[1] * q, way[1] * c + way[0] * q, 0]); K[2] = P[2][2]
    bone = lambda p, q_, P_, Q_: move(P_ - p) @ turn(np.arctan2(*(Q_ - P_)[[1, 0]]) - np.arctan2(*(q_ - p)[[1, 0]]), p)
    M0 = move(S - P[0]) @ turn(lean * .5 + a, P[0]); M1 = bone(P[1], P[2], E, K); M2 = bone(P[2], P[3], K, F); tilt = np.arctan2(M2[1, 0], M2[0, 0])
    return [M0, M1, M2, move(F - P[3]) @ turn(fold[0] + fold[1] * tilt, P[3])]

def pose(J, dx=0, dy=0, pitch=0, arch=0, neck=(0, 0, 0), yaw=0, stretch=0, tail=0, wag=0, feet=None, fold=((0, 0),) * 4):
    loin = three(J['loin']); base = move((dx, dy, 0)); chest = base @ turn(pitch - .35 * arch, loin); hips = base @ turn(pitch + arch, loin); n0, n1, h0, h1 = map(three, J['neck']); M = {'chest': chest, 'hips': hips}
    M['neck0'] = chest @ turn(neck[0], n0) @ turn(yaw * .3, n0, 1); M['neck1'] = M['neck0'] @ move((n1 - n0) * stretch) @ turn(neck[1], n1) @ turn(yaw * .35, n1, 1); M['head'] = M['neck1'] @ move((h0 - n1) * stretch) @ turn(neck[2], h0) @ turn(yaw * .35, h0, 1)
    M['tail'] = hips @ turn(wag, J['tail'][0], 1) @ turn(tail, J['tail'][0])
    for k, (side, z) in enumerate((('hind', 1), ('hind', -1), ('fore', 1), ('fore', -1))):
        p = J[side][3]; f = feet[k] if feet else (p[0], p[1])
        for i, m in enumerate(limb(J, hips if side == 'hind' else chest, side, z, f, fold[k])): M[f'{side}{i}{z}'] = m
    return M

def gait(J, u, stride, beat, duty, lift, reach, up, pitch, arch, neck, tail, late=.0):
    """One picture of a stride. beat: when each foot comes down (hind left, hind right, fore left, fore right)."""
    c = lambda at: np.cos(2 * np.pi * (u - at)); feet, fold = [], []; dy = up[0] + up[1] * c(up[2]) + up[3] * np.cos(4 * np.pi * (u - up[4]))
    for k, b in enumerate(beat):
        side = 'hind' if k < 2 else 'fore'; p = J[side][3]; d = duty[k > 1]; A = d * stride / 2; w = (u - b) % 1; mid = p[0] + reach[k > 1]
        if w < d: x, y, f = mid + A * (1 - 2 * w / d), 0, (-.55 * smooth((w / d - .6) / .4), 0)
        else:
            q = (w - d) / (1 - d); more = 1 + reach[2] * np.sin(np.pi * q); x = mid - A * np.cos(np.pi * q) * more; y = lift[k > 1] * np.sin(np.pi * q ** .8) ** 1.2 + max(0, dy) * np.sin(np.pi * q); f = (-.75 * np.sin(np.pi * min(1, q * 1.5)) * (1 - q), .85 * np.sin(np.pi * q) ** .5)
        feet.append((x, p[1] + y)); fold.append(f)
    return pose(J, dy=dy, pitch=pitch[0] * c(pitch[1]), arch=arch[0] + arch[1] * c(arch[2]), neck=[n[0] + n[1] * c(n[2]) for n in neck], tail=tail[0] + tail[1] * c(.1), wag=0, feet=feet, fold=fold)

# How it carries itself: head down to both sides, half way up, up, looking to both sides, a trot of eight pictures and a gallop of ten.
def poses(kind, J):
    P = {}
    # Neck to the grass: how far each joint gives way, how much it lets go, and how the shoulders sink.
    a, st, dip = {'cow': ((-1.34, -.38, 1.05), .34, -.03), 'sheep': ((-1.42, -.48, 1.10), .40, -.03), 'deer': ((-1.46, -.48, 1.02), .30, -.12)}[kind]
    P['left'] = pose(J, neck=a, stretch=st, yaw=.30, pitch=dip); P['right'] = pose(J, neck=(a[0] * .97, a[1] * .98, a[2] * 1.06), stretch=st, yaw=-.34, pitch=dip); P['half'] = pose(J, neck=[v * .46 for v in a], stretch=st * .5, pitch=dip * .5)
    P['up'] = pose(J, neck=(.05, .04, -.06)); P['west'] = pose(J, neck=(.04, .04, -.05), yaw=1.15); P['east'] = pose(J, neck=(.04, .04, -.05), yaw=-1.15)
    if kind == 'cow': return P, {}
    if kind == 'deer':
        # Diagonal pairs with a high knee, then the bound: down on one foreleg and the other, hind legs far under, a push and a long flight.
        for i in range(8): P[f'trot{i}'] = gait(J, i / 8, 2.3, (0, .5, .5, 0), (.36, .36), (.13, .17), (.02, .06, .10), (-.015, 0, 0, .022, .17), (.015, .1), (0, .03, .2), ((.10, .02, 0), (.08, .02, .2), (-.12, .02, .1)), (-1.7, .1))
        for i in range(10): P[f'run{i}'] = gait(J, i / 10, 6.0, (.41, .47, 0, .11), (.150, .145), (.15, .20), (.10, .02, .30), (-.02, .155, .80, .035, .82), (.17, .63), (.06, .30, .36), ((-.22, .16, .10), (-.10, .10, .15), (.22, -.14, .12)), (-2.35, .25))
        # Over a fence: off both hind legs with the knees up, stretched, everything folded at the top, reaching down, hind legs drawn up under the belly.
        # The body stays where it is, whoever draws it lifts it along its arc. First and last picture have their feet on the ground.
        for i, (pitch, arch, neck, tail, hind, hind2, fore, fore2) in enumerate((
            (.34, -.06, (-.10, -.02, .02), -2.2, (-1.00, .13), (-.90, .13), (.52, .70), (.40, .60)), (.24, -.12, (-.12, -.04, .02), -2.4, (-1.24, .46), (-1.16, .38), (.54, .74), (.44, .67)),
            (.05, -.05, (-.10, -.04, .04), -2.5, (-1.08, .74), (-.98, .70), (.62, .68), (.54, .62)), (-.10, .14, (.00, .00, -.02), -2.5, (-.72, .70), (-.62, .66), (.92, .52), (.80, .42)),
            (-.22, .24, (.12, .06, -.10), -2.3, (-.50, .60), (-.40, .56), (.86, .20), (.72, .14)))): P[f'leap{i}'] = pose(J, pitch=pitch, arch=arch, neck=neck, tail=tail, feet=(hind, hind2, fore, fore2), fold=((-.45, .9),) * 2 + ((-.35, .9),) * 2)
        return P, {'trot': 2.3, 'run': 6.0}
    for i in range(8): P[f'trot{i}'] = gait(J, i / 8, 1.15, (0, .5, .5, 0), (.40, .40), (.055, .075), (.01, .02, .08), (-.006, 0, 0, .012, .17), (.02, .1), (0, .03, .2), ((-.10, .03, 0), (-.06, .03, .2), (.10, .02, .1)), (-.2, .05))
    for i in range(10): P[f'run{i}'] = gait(J, i / 10, 1.75, (.43, .53, 0, .15), (.235, .225), (.075, .095), (.03, .01, .16), (-.012, .050, .80, .010, .82), (.13, .63), (.03, .20, .36), ((-.24, .12, .10), (-.12, .08, .15), (.22, -.10, .12)), (-.3, .1))
    return P, {'trot': 1.15, 'run': 1.75}

def weights(kind, J, V, part):
    """How much each bone holds of each point: by its distance, on its own side, the back between shoulders and hips."""
    size = {'cow': 1.3, 'sheep': .62, 'deer': 1.}[kind]; n0, n1, h0, h1 = map(three, J['neck']); lines = {'neck0': (n0, n1, .15, .10, .09), 'neck1': (n1, h0, .10, .08, .08), 'head': (h0, h1, .09, .05, .035), 'tail': (*map(three, J['tail']), .04, .03, .03)}
    trunk = [((*J['loin'], 0), (J['neck'][0][0] - .06, J['loin'][1], 0), .21, .20), ((*J['loin'], 0), (J['hind'][0][0], J['loin'][1], 0), .20, .19)]
    for side in ('hind', 'fore'):
        P = [three(p) for p in J[side]]; r = ((.11, .07), (.06, .035), (.027, .022), (.025, .03)); soft = (.075, .035, .018, .012)
        for i in range(4):
            for z in (1, -1): lines[f'{side}{i}{z}'] = (P[i] * [1, 1, z], P[i + 1] * [1, 1, z], *r[i], soft[i])
    D = {k: seg(V, a, b, ra * size, rb * size) for k, (a, b, ra, rb, s) in lines.items()}; body = np.minimum(*[seg(V, a, b, ra * size, rb * size) for a, b, ra, rb in trunk]); low = np.minimum(body, np.min(list(D.values()), 0)); W = {}
    for k, d in D.items():
        w = np.exp(-((d - low) / (lines[k][4] * size)) ** 2)
        if k[-1] in '1' and k[:4] in ('hind', 'fore'): z = -1 if k[-2:] == '-1' else 1; w = w * smooth(V[:, 2] * z / (.03 * size) + .5)
        W[k] = w
    # Ears, horns and antlers belong to the head and to nothing else.
    hard = np.isin(part, (1, 2, 6, 8, 9)) | (part == 4) & (V[:, 1] > .3)
    for k in W: W[k] = np.where(hard, float(k == 'head'), W[k])
    w = np.exp(-((body - low) / (.09 * size)) ** 2) * ~hard; f = smooth((V[:, 0] - J['loin'][0]) / (.5 * size) + .5); W['chest'], W['hips'] = w * f, w * (1 - f); s = sum(W.values()); return {k: v / s for k, v in W.items()}

def thin(V, F, count):
    """Fewer triangles that share the points they had."""
    code = "import('meshoptimizer').then(async({MeshoptSimplifier:M})=>{await M.ready;const c=[];for await(const d of process.stdin)c.push(d);const b=Buffer.concat(c),[n,f,k]=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+12)),at=b.byteOffset+12,p=new Float32Array(b.buffer.slice(at,at+12*n)),i=new Uint32Array(b.buffer.slice(at+12*n,at+12*n+4*f));process.stdout.write(Buffer.from(new Uint32Array(M.simplify(i,p,3,k*3,.3,[])[0]).buffer))})"
    data = np.array([len(V), F.size, count], '<u4').tobytes() + V.astype('<f4').tobytes() + F.astype('<u4').tobytes(); r = subprocess.run(['node', '-e', code], input=data, capture_output=True, check=True, cwd=os.path.dirname(os.path.abspath(__file__))); return np.frombuffer(r.stdout, '<u4').reshape(-1, 3).astype('i8')

def facing(P, F):
    N = np.zeros_like(P); c = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for k in range(3): np.add.at(N, F[:, k], c)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)

if __name__ == '__main__':
    out = sys.argv[1]; blob, meta, sheet = b'', {}, {}
    for kind, make, cell, wool, sizes in (('cow', cow, .030, 0., (4600, 1200)), ('sheep', sheep, .020, .036, (3600, 900)), ('deer', deer, .0165, 0., (4300, 1100))):
        J = joints[kind]; B, k, neck, A = make(J); V, N, part, open_, F = skin(B, k, cell, wool); near = thin(V, F, sizes[0]); far = thin(V, near, sizes[1])
        if A:
            V2, N2, p2, o2, F2 = skin(A, .03, .0125); a = thin(V2, F2, 560); b = thin(V2, a, 200); at = len(V); V, part, open_, F, near, far = np.concatenate([V, V2]), np.concatenate([part, p2]), np.concatenate([open_, o2]), np.concatenate([F, F2 + at]), np.concatenate([near, a + at]), np.concatenate([far, b + at])
        # The fallow deer has antlers of its own, and four sizes: near, afar, one of a herd in the distance, and what throws the shadow.
        more = {}
        if kind == 'deer':
            body = near[part[near[:, 0]] != 8]; far_ = far[part[far[:, 0]] != 8]
            for name, tri, fine in (('fallow0', body, True), ('fallow1', far_, False), ('fallow2', thin(V, body, 420), False), ('fallow3', thin(V, body, 180), False)): v, f = palms(J, fine); more[name] = np.concatenate([tri, f + (len(V) if fine else len(V) + len(palms(J, True)[0]))])
            for fine in (True, False): v, f = palms(J, fine); V, part, open_ = np.concatenate([V, v]), np.concatenate([part, np.full(len(v), 9)]), np.concatenate([open_, np.ones(len(v))]); F = np.concatenate([F, f + len(V) - len(v)])
        use = np.unique(np.concatenate([near, *more.values()])); back = np.full(len(V), -1); back[use] = np.arange(len(use)); W = weights(kind, J, V, part); rows = []; names = {}; todo, steps = poses(kind, J); hom = np.c_[V, np.ones(len(V))]
        for name, M in todo.items():
            P = sum(w[:, None] * (hom @ M[b].T)[:, :3] for b, w in W.items()); names[name] = len(rows); rows.append((P[use], facing(P, F)[use]))
        more = {k: back[f] for k, f in more.items()}; near, far, V, part, open_ = back[near], back[far], V[use], part[use], open_[use]; m = np.zeros((len(V), 4), 'u1'); m[:, 0] = part; m[:, 1] = np.round(255 * open_)
        head = np.zeros((len(V), 4), '<i2'); head[:, :3] = np.round(V * 8000); f = np.concatenate([near, far, *more.values()]).astype('<u2').tobytes(); f += b'\0' * (-len(f) % 4); start = len(blob); blob += head.tobytes() + m.tobytes() + f; at = len(blob)
        for P, N in rows:
            r = np.zeros((len(V), 4), '<i2'); r[:, :3] = np.round(P * 8000); n = N / (np.abs(N).sum(1, keepdims=True) + 1e-9); x, z = n[:, 0].copy(), n[:, 2].copy(); d = n[:, 1] < 0; x[d], z[d] = (1 - np.abs(n[d, 2])) * np.where(n[d, 0] < 0, -1, 1), (1 - np.abs(n[d, 0])) * np.where(n[d, 2] < 0, -1, 1)
            r[:, 3] = (np.round((x * .5 + .5) * 254).astype('i4') * 256 + np.round((z * .5 + .5) * 254).astype('i4')).astype('u2').astype('i2'); blob += r.tobytes()
        meta[kind] = {'from': start, 'points': len(V), 'near': near.size, 'far': far.size, 'at': at, 'poses': names, **({'more': {k: f.size for k, f in more.items()}} if more else {}), **steps}; sheet[kind] = (rows, more.get('fallow0', near), more.get('fallow2', far), part, names); print(kind, len(V), 'points', len(near), len(far), 'triangles', len(rows), 'poses', len(blob) - start, 'bytes', 'nose over the ground', {k: float(rows[names[k]][0][part == 2, 1].min().round(3)) for k in ('left', 'right', 'half', 'up')})
    open(out + '/animals.bin', 'wb').write(blob); json.dump(meta, open(out + '/animals.json', 'w'), separators=(',', ':')); print(len(blob))
    if len(sys.argv) > 2:
        from PIL import Image, ImageDraw
        def look(P, F, part, W=300, H=250, s=105., yaw=0., tone=(165, 120, 80)):
            c, q = np.cos(yaw), np.sin(yaw); Q = np.stack([P[:, 0] * c + P[:, 2] * q, P[:, 1], -P[:, 0] * q + P[:, 2] * c], 1); n = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; l = np.clip(n @ [.3, .8, .52], 0, 1) * .8 + .22 + .1 * n[:, 1]; im = Image.new('RGB', (W, H), (205, 212, 200)); d = ImageDraw.Draw(im); d.line([(0, H - 20), (W, H - 20)], fill=(120, 130, 100)); x, y = Q[:, 0] * s + W / 2, H - 20 - Q[:, 1] * s
            for i in np.argsort(Q[F].mean(1)[:, 2]):
                if n[i, 2] > 0: k = F[i]; t = (70, 60, 50) if part[k[0]] in (4, 8, 9) else tone; d.polygon([(x[j], y[j]) for j in k], fill=tuple(int(min(255, v * l[i])) for v in t))
            return im
        tiles = []
        for kind, (rows, near, far, part, names) in sheet.items():
            s = {'cow': 85., 'sheep': 170., 'deer': 100.}[kind]; tiles += [look(rows[i][0], near, part, s=s) for i in range(len(rows))] + [look(rows[names['up']][0], near, part, s=s, yaw=.9), look(rows[names['up']][0], far, part, s=s), look(rows[names['west']][0], near, part, s=s, yaw=.5)]; tiles += [Image.new('RGB', (300, 250), (205, 212, 200))] * (-len(tiles) % 9)
        S = Image.new('RGB', (300 * 9, 250 * (len(tiles) // 9)))
        for i, t in enumerate(tiles): S.paste(t, (300 * (i % 9), 250 * (i // 9)))
        S.save(sys.argv[2])

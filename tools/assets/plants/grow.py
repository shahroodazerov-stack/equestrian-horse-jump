"""Trees grown by the habit of their species, not put together from one scan.

    python3 -I grow.py LEAVES BARK OUT [name ...]

A name with + at its end gives the summer dress. SHEET=1 also rewrites the
shoot sheets and the barks. SIDES and SIDE set the number and size of views.

LEAVES holds one folder per ambientCG leaf set (CC0), BARK the colour of the
Poly Haven barks (CC0). From one grown tree come both forms the game draws:
the built one for the lens (as near.py writes it, with a twig direction and
the light at both ends of every spray) and its pictures from all sides (as
trees.py and pack.py write them). They match because they are the same tree.

A tree is grown in three rounds. Boughs reach for places on the outline of
the crown, limbs for clumps on each bough, twigs for points in each clump.
Every new piece starts where wood and way to the root are shortest together,
which gives real forks. Thickness follows the number of twigs a limb feeds.
A new species needs one entry in SPECIES and, if its twigs are new, a shoot.
"""
import hashlib, json, os, sys
import numpy as np
import numba as nb
from PIL import Image
from scipy.ndimage import binary_dilation, binary_erosion, distance_transform_edt, gaussian_filter, label, map_coordinates
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trees
from trees import Tree, draw, lin, srgb, unit

LEAVES = BARK = OUT = ''
CELL, WOOD = 256, 7400
im8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype('u1')


# Leaves --------------------------------------------------------------------
def cut(folder, turns, count):
    """Single leaves from a scan of many: stalk down, a clean edge, and where the stalk ends."""
    d = f'{LEAVES}/{folder}/'; f = [x for x in os.listdir(d) if x.endswith('_Color.jpg')][0]; rgb = lin(np.asarray(Image.open(d + f).convert('RGB'), 'f4') / 255); al = np.asarray(Image.open(d + f.replace('_Color', '_Opacity')).convert('L'), 'f4') / 255
    if al.shape != rgb.shape[:2]: al = np.asarray(Image.fromarray(im8(al)).resize(rgb.shape[1::-1], Image.LANCZOS), 'f4') / 255
    parts, n = label(binary_dilation(al > .5, iterations=2)); size = np.bincount(parts.ravel()); size[0] = 0; out = []
    for k in np.argsort(-size)[:count]:
        y, x = np.nonzero(parts == k); a, b, c, e = max(0, y.min() - 3), y.max() + 4, max(0, x.min() - 3), x.max() + 4; m = (parts[a:b, c:e] == k) * al[a:b, c:e]; col = rgb[a:b, c:e]
        safe = binary_erosion(m > .6, iterations=3); i = distance_transform_edt(~safe, return_distances=False, return_indices=True); col = col[i[0], i[1]]           # the rim of a scan holds light from the paper
        t = np.rot90(np.dstack([col, m]), turns); y, x = np.nonzero(t[..., 3] > .5); foot = x[y > y.max() - max(3, t.shape[0] // 50)].mean() / t.shape[1]; out.append((t.astype('f4'), float(foot)))
    return out


def dye(leaf, colour, keep=1.):
    """The same leaf at another mean colour. Veins, spots and shade stay."""
    t, foot = leaf; m = t[t[..., 3] > .5][:, :3].mean(0); own = t[..., :3] / m; y = (own @ [.3, .6, .1])[..., None]; return np.dstack([np.clip((own * keep + y * (1 - keep)) * np.array(colour), 0, .9), t[..., 3:]]).astype('f4'), foot


def small(t, w, h):
    a = t[..., 3:]; q = np.dstack([t[..., :3] * a, a]); q = np.dstack([np.asarray(Image.fromarray(q[..., i]).resize((w, h), Image.BOX if t.shape[0] > h else Image.BILINEAR)) for i in range(4)]); return np.dstack([q[..., :3] / np.maximum(q[..., 3:], 1e-3), q[..., 3:]]).astype('f4')


def atlas(pool, r, cell=128):
    """Sixteen leaves on one sheet, fine for the sprays and coarse for the whole tree."""
    pick = [pool[i] for i in np.r_[r.permutation(len(pool)), r.integers(len(pool), size=16)][:16]]; sheets = []
    for c in (cell, 20):
        s = np.zeros((4 * c, 4 * c, 4), 'f4')
        for i, (t, _) in enumerate(pick):
            g = np.clip(np.exp(r.normal() * .24), .55, 1.45) if c == cell else 1; q = small(t, c, c); q[..., :3] *= g; pick[i] = (np.dstack([t[..., :3] * g, t[..., 3]]), pick[i][1]); s[i // 4 * c:i // 4 * c + c, i % 4 * c:i % 4 * c + c] = q
        sheets.append(s)
    return sheets, [(t.shape[1] / t.shape[0], f, float((t[..., 3] > .5).mean())) for t, f in pick]


# Shoots: one metre of twig with its leaves, base at the origin, tip up, face to +z ----
class Shoot:
    def __init__(self, r): self.r = r; self.leaves = []; self.twigs = []

    def twig(self, a, d, length, w, kink=.18, n=5):
        """A twig that changes its course a little at every bud."""
        P = [np.array(a, float)]; d = unit(np.array(d, float))
        for i in range(n): e = unit(d + self.r.normal(size=3) * kink * [1, 1, .7]); P.append(P[-1] + e * length / n); d = unit(d * .7 + e * .3)
        self.twigs.append((np.array(P), np.linspace(w, w * .5, n + 1))); return np.array(P)

    def leaf(self, at, d, face, size): self.leaves.append((np.array(at, float), unit(np.array(d, float)), np.array(face, float), size, self.r.integers(16)))


def oak_shoot(r):
    """Quercus robur: zigzag twigs, leaves without stalks, crowded into rosettes at the ends."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.70, .82), .0075, .22, 8)
    def rosette(p, d, n, size):
        side = unit(np.cross(d, [0, 0, 1.])); up = np.array([0, 0, 1.])
        for i in range(n): a = (i + .5) / n * 2 * np.pi + r.normal() * .3; t = .30 + 1.05 * r.random(); e = d * np.cos(t * .9) + (side * np.cos(a) + up * np.sin(a) * .55) * np.sin(t); s.leaf(p, e, up + r.normal(size=3) * .38 - .25 * d, size * r.uniform(.55, 1.15))
    for i in range(1, 8):
        t = i / 8; side = 1 if i % 2 else -1; a = np.radians(r.uniform(42, 68)); d = np.array([side * np.sin(a), np.cos(a), r.uniform(-.45, .45)]); L = (.42 - .24 * t) * r.uniform(.45, 1.25); q = s.twig(main[i], d, L, .004, .26, 4); e = unit(q[-1] - q[-2]); rosette(q[-1], e, r.integers(4, 10), .102)
        for j in (2, 3): s.leaf(q[j], unit(np.cross(e, [0, 0, 1.])) * (1 if j % 2 else -1) + e * .8, [r.normal() * .35, r.normal() * .35, 1], .096 * r.uniform(.7, 1.1))
        for m in range(2 if t < .5 else 1): k = s.twig(q[1 + m], d * [[-.35, 1.2, 1], [1.3, .1, -1]][m] + [0, 0, r.normal() * .5], L * r.uniform(.45, .75), .003, .2, 3); rosette(k[-1], unit(k[-1] - k[-2]), r.integers(5, 10), .094)
    for i in (2, 3, 3, 4, 4, 5, 5, 6, 6, 7): s.leaf(main[i], [r.normal() * .8, .9, .5], [r.normal() * .5, -.2, 1], .092 * r.uniform(.7, 1.2))           # and some along the middle, or a spray is a ring
    rosette(main[-1], unit(main[-1] - main[-2]), 9, .105); return s


def maple_shoot(r):
    """Acer platanoides: everything in opposite pairs, broad blades on long stalks laid flat to the light."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.68, .80), .007, .07, 7); up = np.array([0, 0, 1.])
    def pair(p, d, size, flat=.8):
        d = unit(np.array(d, float))
        side = unit(np.cross(d, up)); turn = r.uniform(-.5, .5)
        for q in (-1, 1): e = side * q * r.uniform(.8, 1.05) + d * r.uniform(.25, .75) + up * (.25 * np.sin(turn) * q + r.normal() * .18); s.leaf(p, e, up * flat + r.normal(size=3) * .28 - unit(e) * .30, size * r.uniform(.6, 1.2))
    for i in (1, 2, 4, 5):
        t = i / 7
        for q in (-1, 1):
            a = np.radians(r.uniform(38, 52)); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.uniform(-.35, .35)], (.38 - .22 * t) * r.uniform(.5, 1.3), .004, .08, 3); e = unit(k[-1] - k[0]); pair(k[2], e, .168); pair((k[2] + k[3]) / 2, e, .160); pair(k[3], e, .160); s.leaf(k[3], e + up * r.normal() * .2, up - .3 * e, .145)
            if i < 4: pair(k[1], e, .165)
    for i in (3, 6, 7): pair(main[i], [0, 1, 0], .180)
    for i in (2, 3, 4, 4, 5, 5, 6): s.leaf(main[i], [r.normal() * .7, .8, .5], [r.normal() * .5, -.35, 1], .16 * r.uniform(.6, 1.1))           # some lean over the middle, or a spray is a ring
    s.leaf(main[-1], [0, 1, .1], [0, -.3, 1], .16); return s


def dressed(s, sheets, shapes, bark_, fine):
    """The shoot as surfaces: every leaf a bent, folded blade. Also the place and area of each leaf."""
    n = len(s.leaves); u, v = np.meshgrid([-1., 0, 1], [0, .45, 1.]); u, v = u.ravel(), v.ravel(); V, N, U = np.zeros((n, 9, 3)), np.zeros((n, 9, 3)), np.zeros((n, 9, 2)); C, A = np.zeros((n, 3)), np.zeros(n); r = np.random.default_rng(n)
    for i, (p, d, face, size, k) in enumerate(s.leaves):
        wide, foot, share = shapes[k]; X = unit(np.cross(d, face)); Z = np.cross(X, d); w = size * wide; fold = r.uniform(.05, .28); bend = r.uniform(.02, .30); x = (u * .5 + .5 - foot) * w
        V[i] = p + X * x[:, None] + d * (v * size)[:, None] + Z * ((abs(u) * fold * w * .5 - bend * size * v ** 2))[:, None]; N[i] = unit(Z - X * (u * fold)[:, None] + d * (2 * bend * v)[:, None]); U[i] = np.stack([(k % 4 + np.clip(u * .5 + .5, .01, .99)) / 4, (k // 4 + np.clip(1 - v, .01, .99)) / 4], 1); C[i] = V[i].mean(0); A[i] = size * w * share
    q = np.array([[0, 1, 3], [1, 4, 3], [1, 2, 4], [2, 5, 4], [3, 4, 6], [4, 7, 6], [4, 5, 7], [5, 8, 7]]); F = (np.arange(n)[:, None, None] * 9 + q[None]).reshape(-1, 3)
    out = [dict(v=V.reshape(-1, 3).astype('f4'), n=N.reshape(-1, 3).astype('f4'), uv=U.reshape(-1, 2).astype('f4'), f=F.astype('i4'), tex=sheets[0 if fine else 1], leaf=True)]; t = Tree()
    for P, w in s.twigs: t.limb(P, w, bark_, 5 if fine else 3, .3)
    return out + [i[0] for i in t.items], C, A


# Wood -----------------------------------------------------------------------
@nb.njit(cache=True)
def norm(v): return v / max(1e-9, np.sqrt((v * v).sum()))


@nb.njit(cache=True)
def walk(X, par, D, L, n, j, b, step, crook, start):
    """A piece of wood from node j to the place b, crooked in long and short bends."""
    p = X[j].copy(); gap = b - p; total = max(np.sqrt((gap * gap).sum()), 1e-6); d = norm(D[j] * start + gap / total * (1 - start)); kink = np.zeros(3); last = j
    for i in range(int(1.5 * total / step) + 3):
        gap = b - p; l = np.sqrt((gap * gap).sum())
        if l < step * .6 and i > 0: break
        if i % 3 == 0: kink = np.array([np.random.normal(), np.random.normal(), np.random.normal()]) * crook
        w = .14 + .86 * max(0., 1 - l / (.55 * total + step)); d = norm(d * (1 - w) + gap / l * w + kink * min(1., l / (.3 * total))); p = p + d * min(step, l); X[n] = p; par[n] = last; D[n] = d; L[n] = L[last] + min(step, l); last = n; n += 1
    return n


@nb.njit(cache=True)
def reach(X, par, D, L, shut, n, P, step, crook, bf, rise, firm, start, seed):
    """Join every point to the tree. Short new wood and a short way to the root count together, and so does a natural angle."""
    np.random.seed(seed); m = len(P); best = np.full(m, 1e18); at = np.zeros(m, np.int64); tip = np.full(m, -1); done = np.zeros(m, np.bool_); seen = 0
    for _ in range(m):
        for j in range(seen, n):
            if shut[j]: continue
            for i in range(m):
                if done[i]: continue
                e = P[i] - X[j]; l = np.sqrt((e * e).sum()) + 1e-6; cosine = (e * D[j]).sum() / l; el = np.arctan2(e[1], np.sqrt(e[0] ** 2 + e[2] ** 2)); c = l * (1 + .9 * max(0., .35 - cosine) + firm * abs(el - rise)) + bf * L[j]
                if c < best[i]: best[i] = c; at[i] = j
        seen = n; k = -1; low = 1e18
        for i in range(m):
            if not done[i] and best[i] < low: low = best[i]; k = i
        n = walk(X, par, D, L, n, at[k], P[k], step, crook, start); done[k] = True; tip[k] = n - 1
    return n, tip


def ball(n, r, flat=-.4):
    """Even directions over a dome."""
    i = np.arange(n) + .5; y = 1 - i / n * (1 - flat); a = i * 2.39996 + r.random() * 6.28; w = np.sqrt(1 - y * y); return np.stack([w * np.cos(a), y, w * np.sin(a)], 1) + r.normal(size=(n, 3)) * .10


class Grown:
    """The skeleton of one tree: nodes, their parents, their thickness, and the ends that carry twigs."""

    def __init__(self, g, seed):
        r = np.random.default_rng(seed); cap = 90000; X, D, L = np.zeros((cap, 3)), np.zeros((cap, 3)), np.zeros(cap); par = np.full(cap, -1); shut = np.zeros(cap, bool)
        X[0] = [0, -.4, 0]; D[0] = [0, 1, 0]; n = 1; H, W = g['height'], g['width']; lead = g['lead'] * H; lean = np.array(g.get('lean', (0, 0))); np.random.seed(seed)
        nb_seed(seed); n = walk(X, par, D, L, n, 0, np.array([lean[0] * .3, g['bole'], lean[1] * .3]), .25, g['crook'] * .25, .8); foot = n
        if lead > g['bole']: n = walk(X, par, D, L, n, n - 1, np.array([lean[0], lead, lean[1]]), .25, g['crook'] * .8, .6)
        shut[:n] = X[:n, 1] < g['bole'] * .86
        # Boughs share out the outline of the crown between them.
        c = np.array([lean[0], g['low'] + (H - g['low']) * g['belly'], lean[1]]); q = ball(g['boughs'], r, g['skirt']); q /= (np.abs(np.stack([np.hypot(q[:, 0], q[:, 2]), q[:, 1]], 1)) ** g['square']).sum(1, keepdims=True) ** (1 / g['square']); el = q[:, 1]; size = g['bough'] * r.uniform(.78, 1.25, len(q)); edge = size * .8 + g['clump'] * .9 + .7; side = np.maximum(W / 2 * (1 - g['taper'] * np.clip(el, 0, 1)) - edge, .5); reach_ = np.stack([side, np.where(el > 0, H - c[1] - edge * .85, c[1] - g['low'] - .4 * size), side], 1)
        P = c + q * reach_ * r.uniform(1 - g['ragged'], 1.02, (len(q), 1)); P[:, 1] = np.maximum(P[:, 1], g['low'] + .4 * size); order = np.argsort(np.linalg.norm(P - X[foot], axis=1)); P, size = P[order], size[order]
        if g.get('heart'): e = ball(g['heart'], r, -.2) * [W * .22, H * .16, W * .22] + c; P = np.r_[P, e]; size = np.r_[size, np.full(len(e), g['bough'] * .8)]
        n, _ = reach(X, par, D, L, shut, n, P, .25, g['crook'], g['way'], np.radians(g['rise']), g['firm'], .35, seed + 1)
        # Clumps sit on the outside of a bough, twigs in the clumps. What lies between stays open.
        out = unit(P - c * [1, .7, 1]); Q, S, B = [], [], []
        for i, (p, s) in enumerate(zip(P, size)):
            q = ball(max(4, int(round(g['clumps'] * (s / g['bough']) ** 2))), r, -.75); side = (q * out[i]).sum(1) + .35 * q[:, 1]; q = q[side > -.45]; Q.append(p + q * s * r.uniform(.62, 1.0, (len(q), 1)) * [1, .78, 1]); S.append(np.full(len(q), g['clump'])); B.append(np.full(len(q), i))
        Q, S, B = np.concatenate(Q), np.concatenate(S), np.concatenate(B); keep = (Q[:, 1] > g['low'] * .9) & (r.random(len(Q)) > g['holes']); Q, S, B = Q[keep], S[keep], B[keep]; big = n
        n, _ = reach(X, par, D, L, shut, n, Q, .2, g['crook'] * 1.15, g['way'] * .8, np.radians(g['rise'] * .8), g['firm'] * .5, .4, seed + 2)
        T, K = [], []
        for i, (q, s) in enumerate(zip(Q, S)): k = max(3, r.poisson(g['twigs'])); e = unit(r.normal(size=(k, 3)) + .55 * unit(q - c) + [0, .25, 0]); T.append(q + e * s * r.uniform(.45, 1.1, (k, 1)) * np.where(r.random((k, 1)) < .08, 1.45, 1) * [1, .72, 1]); K.append(np.full(k, B[i]))
        T, K = np.concatenate(T), np.concatenate(K); shut[:big] |= L[:big] < g['bole']; n, tip = reach(X, par, D, L, shut, n, T, .14, g['crook'] * 1.3, g['way'] * .7, .4, .06, .45, seed + 3)
        self.X, self.D, self.L, self.par, self.tip, self.bough, self.centre, self.n = X[:n], D[:n], L[:n], par[:n], tip, K, c, n
        # Pipes: each twig asks for its share of wood, and length adds a little.
        load = np.full(n, .035); load[tip] += 1
        for i in range(n - 1, 0, -1): load[self.par[i]] += load[i]
        power = np.log(g['trunk'] / .0045) / np.log(load[1]); self.r = .0045 * np.maximum(load, 1) ** power; self.load = load; self.boughs = P

    def limbs(self):
        """Every limb from its fork to its end, thick ones first. At a fork the stronger child goes on."""
        heir = np.full(self.n, -1); order = np.argsort(self.load, kind='stable')
        for i in order:
            if self.par[i] >= 0: heir[self.par[i]] = i
        first = [0] + [i for i in range(1, self.n) if heir[self.par[i]] != i]; out = []
        for i in first:
            c = [self.par[i]] if self.par[i] >= 0 else []
            while i >= 0: c.append(i); i = heir[i]
            P, w = self.X[c].copy(), self.r[c].copy()
            for _ in range(3): P[1:-1] = P[1:-1] * .5 + (P[:-2] + P[2:]) * .25                             # wood grows over its corners
            for _ in range(4): w[1:-1] = w[1:-1] * .5 + (w[:-2] + w[2:]) * .25
            if len(c) > 3 and c[0] != 0:                                             # it starts inside its parent, with a collar around the fork
                own = self.r[c[0]]; stout = min(1, w[2] / own); w[:3] *= np.array([.70, 1.25, 1.10]) * (1 - stout) + np.array([.50, .80, .95]) * stout
            out.append((P, w))
        return sorted(out, key=lambda q: -q[1][min(1, len(q[1]) - 1)] * len(q[0]) ** .35)


@nb.njit(cache=True)
def nb_seed(k): np.random.seed(k)


def spare(P, w, tol, loose):
    """The places a bent limb cannot do without."""
    keep = np.zeros(len(P), bool); keep[[0, -1]] = True; todo = [(0, len(P) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; t = np.clip(((P[a + 1:b] - P[a]) @ d) / max(1e-9, d @ d), 0, 1); e = np.linalg.norm(P[a] + t[:, None] * d - P[a + 1:b], axis=1) + abs(w[a] + t * (w[b] - w[a]) - w[a + 1:b]); k = e.argmax()
        if e[k] > tol + loose * w[a + 1 + k]: keep[a + 1 + k] = True; todo += [(a, a + 1 + k), (a + 1 + k, b)]
    return keep


def tube(P, w, sides, tile, flare=None):
    """A limb as rings. The trunk gets the swellings and roots of its age."""
    t = unit(np.gradient(P, axis=0)); a = unit(np.cross(t[0], [.31, .17, .93])); A = []
    for q in t: a = unit(a - q * (a @ q)); A.append(a)
    A = np.array(A); B = np.cross(t, A); th = np.linspace(0, 2 * np.pi, sides + 1); R = np.repeat(w[:, None], sides + 1, 1)
    if flare is not None:
        y = P[:, 1][:, None]; r = np.random.default_rng(flare[1]); k = r.integers(4, 7); lobe = .5 + .5 * np.cos(th * k + r.random() * 6) * .8 + .25 * np.cos(th * (k - 2) + 1); R = R * (1 + flare[0] * np.exp(-np.maximum(y + .05, 0) / .30) * (.25 + .95 * lobe) + .16 * np.exp(-np.maximum(y, 0) / 1.1) * (.6 + .6 * lobe) + .035 * np.cos(th * 3 + y * .5 + 1) + .025 * np.cos(th * 5 - y * .9))
        R *= 1 + .12 * np.exp(-((y - r.uniform(1.2, 2.2)) / .22) ** 2) * np.maximum(0, np.cos(th - r.random() * 6)) ** 4
    n = A[:, None] * np.cos(th)[None, :, None] + B[:, None] * np.sin(th)[None, :, None]; v = P[:, None] + n * R[..., None]; wide = max(1, round(2 * np.pi * w[0] / tile)); run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    uv = np.stack(np.broadcast_arrays((np.linspace(0, 1, sides + 1) * wide)[None], run[:, None] * max(1 / tile, wide / (2 * np.pi * max(w[0], .02)) * .6)), -1); k = np.arange((len(P) - 1) * (sides + 1)).reshape(-1, sides + 1)[:, :-1].ravel(); q = sides + 1; f = np.r_[np.c_[k, k + 1, k + q], np.c_[k + 1, k + q + 1, k + q]]
    v = v.reshape(-1, 3); m = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); [np.add.at(m, f[:, i], c) for i in range(3)]; m = m.reshape(len(P), q, 3); m[:, 0] = m[:, -1] = m[:, 0] + m[:, -1]; m = unit(m.reshape(-1, 3)); m *= np.sign((m * n.reshape(-1, 3)).sum(1, keepdims=True)) + 1e-9
    return v.astype('f4'), unit(m).astype('f4'), uv.reshape(-1, 2).astype('f4'), f.astype('i4')


def timber(tree, g, most, seed):
    """The limbs as one mesh in about so many triangles, thickest first."""
    V, N, U, F = [], [], [], []; at = used = 0
    for i, (P, w) in enumerate(tree.limbs()):
        trunk = i == 0; k = spare(P, w, .010 if most > 1e5 else .012 if w.max() > .1 else .030, .05 if trunk else .10)
        if trunk: k |= (P[:, 1] < 2.4)
        P, w = P[k], w[k]; s = 22 if trunk else 10 if w[1] > .16 else 8 if w[1] > .09 else 6 if w[1] > .045 else 4 if w[1] > .02 else 3; cost = 2 * s * (len(P) - 1)
        if used + cost > most: continue
        used += cost; v, n, u, f = tube(P, w, s, g['tile'], (g['flare'], seed) if trunk else None); V.append(v); N.append(n); U.append(u); F.append(f + at); at += len(v)
    return np.concatenate(V), np.concatenate(N), np.concatenate(U), np.concatenate(F)


# Species ---------------------------------------------------------------------
def oak_leaves(season):
    green, brown = cut('L016', 0, 6), cut('L012', 3, 8)
    if season == 'summer': return [[dye(l, c, k) for l in green for k in (1, .7)] for c in ([.058, .098, .022], [.076, .122, .026], [.100, .142, .030], [.066, .100, .028])]
    mix = lambda *q: [dye(l, c, k) for ls, c, k in q for l in ls]
    return [mix((green, [.095, .125, .026], 1), (green, [.14, .15, .028], .8)), mix((green, [.19, .165, .022], .8), (green, [.26, .175, .022], .6)), mix((green, [.33, .185, .021], .5), (brown, [.28, .14, .022], .7)), mix((brown, [.22, .095, .022], .9), (brown, [.29, .125, .020], .8), (green[:2], [.32, .15, .018], .5))]


def maple_leaves(season):
    green = cut('L010', 0, 4)
    if season == 'summer': return [[dye(l, c, k) for l in green for k in (1, .8)] for c in ([.066, .115, .022], [.085, .140, .026], [.115, .165, .030], [.074, .118, .028])]
    many, gold, pale = cut('L027', 0, 9), cut('L028', 1, 16), cut('L021', 0, 8); at = lambda ls, i, c, k=1.: [dye(ls[j], c, k) for j in i]
    warm = sorted(gold, key=lambda l: -(l[0][l[0][..., 3] > .5][:, 1].mean() / l[0][l[0][..., 3] > .5][:, 0].mean()))
    return [at(green, range(4), [.12, .165, .026]) + at(many, range(4), [.24, .22, .028]), at(green, range(4), [.28, .23, .020], .7) + at(warm, range(5), [.43, .28, .018]) + at(pale, range(4), [.44, .295, .025], .8), at(warm, range(10), [.47, .235, .014]) + at(green, range(2), [.46, .25, .018], .6), at(warm, range(6, 14), [.43, .145, .014]) + at(many, range(5), [.40, .120, .015])]


oak = dict(shoot=oak_shoot, leaves=oak_leaves, bark='tree_bark_03', wood=(.047, .039, .031), twig=(.075, .060, .048), tile=1.0, size=.82, sprays=3800, tilt=(.45, .75), light=.54, even=(.80, .90), crook=.17, way=.42, rise=22, firm=.22, flare=.62, belly=.36, skirt=-.72, square=2.7, taper=0, ragged=.13, bough=2.1, clumps=10, clump=.80, twigs=8.5, holes=.12)
maple = dict(shoot=maple_shoot, leaves=maple_leaves, bark='japanese_camphor_bark', wood=(.055, .046, .037), twig=(.085, .062, .048), tile=1.3, size=.80, sprays=3800, tilt=(.75, .45), light=.56, even=(.80, .92), crook=.085, way=.30, rise=48, firm=.55, flare=.42, belly=.34, skirt=-.75, square=2.4, taper=.12, ragged=.10, bough=1.6, clumps=7, clump=.82, twigs=8.5, holes=.08)
SPECIES = {
    'oak0': dict(oak, height=13.6, width=18.5, bole=2.6, low=1.5, lead=.50, trunk=.54, boughs=28, heart=3, lean=(.5, -.3), seed=11, turn=.50),
    'oak1': dict(oak, height=16.5, width=16.0, bole=3.5, low=2.3, lead=.62, trunk=.47, boughs=27, heart=3, lean=(-.4, .5), seed=23, turn=.72, ragged=.20, holes=.16),
    'oak2': dict(oak, height=10.6, width=12.4, bole=2.1, low=1.4, lead=.55, trunk=.29, boughs=18, heart=2, lean=(.3, .2), seed=37, turn=.36, bough=2.0),
    'maple0': dict(maple, height=14.0, width=14.4, bole=2.4, low=1.7, lead=.80, trunk=.32, boughs=34, heart=4, lean=(.2, .1), seed=41, turn=.60),
    'maple1': dict(maple, height=17.0, width=14.2, bole=3.2, low=2.4, lead=.84, trunk=.39, boughs=40, heart=5, lean=(-.3, .2), seed=53, turn=.84, ragged=.18),
    'maple2': dict(maple, height=11.0, width=11.2, bole=2.0, low=1.5, lead=.74, trunk=.22, boughs=24, heart=3, lean=(.1, -.2), seed=67, turn=.42, even=(.80, 1.08))}
# even: how bright the pictures are in autumn and in summer, measured against the
# built tree 32 m away, so that a tree keeps its light when it changes its form.
VARIANTS = 6
kind = lambda name: name.rstrip('0123456789')


class Art:
    """What all trees of a species share: their bark, and six shoots in four stages of colour."""

    def __init__(self, g, season):
        r = np.random.default_rng(5); load = lambda k, m: np.asarray(Image.open(f"{BARK}/{g['bark']}_{k}.jpg").convert(m).resize((512, 512), Image.LANCZOS), 'f4'); b = lin(load('diff', 'RGB') / 255); h = load('disp', 'L'); lo, hi = np.percentile(h, [3, 90])
        # No light reaches the bottom of a crack. The game also reads the depth from this dark.
        b = b * (.12 + .88 * np.clip((h - lo) / (hi - lo), 0, 1.15) ** 1.3)[..., None]; self.bark = np.dstack([b, np.ones(b.shape[:2])]).astype('f4'); self.tint = np.array(g['wood'], 'f4') / b.mean((0, 1)); twig = np.ones((8, 8, 4), 'f4'); twig[..., :3] = g['twig']
        shoots = [g['shoot'](np.random.default_rng(100 + i)) for i in range(VARIANTS)]; self.fine, self.far, self.C, self.A = [], [], [], []
        for pool in g['leaves'](season):
            sheets, shapes = atlas(pool, r)
            for s in shoots: a, C, A = dressed(s, sheets, shapes, twig, True); self.fine.append(a); self.far.append(dressed(s, sheets, shapes, twig, False)[0]); self.C.append(C); self.A.append(A)

    def sheet(self, ss=3):
        """The pictures of the sprays: colour, cover, relief and how deep a leaf lies."""
        k = len(self.fine); rows = -(-k // 4); out = np.zeros((rows * CELL, 4 * CELL, 8), 'f4'); n = CELL * ss; down = lambda x: x.reshape(CELL, ss, CELL, ss, -1).mean((1, 3))
        for i, parts in enumerate(self.fine):
            zb = np.full((n, n), -1e9); q = np.zeros((n, n, 8), 'f4')
            for p in parts: v = p['v']; draw(np.stack([(v[:, 0] + .5) * n, (1 - (v[:, 1] + STEM)) * n, v[:, 2]], 1).astype('f8'), p['n'], p['uv'], p['f'], p['tex'], np.ones(3), float(p['leaf']), zb, q)
            a = q[..., 3:4]; deep = np.where(a[..., 0] > 0, np.clip(zb / .5 + .5, 0, 1), 0)[..., None]; full = np.concatenate([q[..., :3], q[..., 4:7], deep], 2) * a; full, a = down(full), down(a); im = spread(full / np.maximum(a, 1e-6), a); y, x = i // 4 * CELL, i % 4 * CELL; out[y:y + CELL, x:x + CELL] = np.concatenate([im, a], 2)
        return out


STEM = .05                                                                       # this much of a spray's picture lies below the place it grows from


def spread(im, a):
    """Carry the colour of the leaves into the gaps, so that no dark rim shows in the smaller copies."""
    i = distance_transform_edt(a[..., 0] < .5, return_distances=False, return_indices=True); return np.where(a > .5, im, gaussian_filter(im[i[0], i[1]], (1.5, 1.5, 0)))


def through(cloud, extinction):
    """How much light the crown lets through to a point along five axes, and from the sky."""
    q, A = cloud; lo = q.min(0) - .3; hi = q.max(0) + .3; cell = max((hi - lo).max() / 110, .05); n = np.ceil((hi - lo) / cell).astype(int) + 1; k = ((q - lo) / cell).astype(int); grid = gaussian_filter(np.bincount(np.ravel_multi_index(k.T, n), A, n.prod()).reshape(n) / cell ** 2 * extinction, .8)
    past = lambda g, ax: np.cumsum(g, ax) - g * .5; back = lambda ax: np.flip(past(np.flip(grid, ax), ax), ax); F = [back(0), past(grid, 0), back(1), back(2), past(grid, 2)]
    def at(P): T = [np.exp(-map_coordinates(g, ((P - lo) / cell - .5).T, order=1, mode='nearest')) for g in F]; return np.stack(T + [.42 * T[2] + .16 * (T[0] + T[1] + T[3]) + .10 * T[4]], 1)
    return at


def dress(g, tree, art):
    """Where the sprays sit, which way they grow and face, and how far their colour has turned."""
    r = np.random.default_rng(g['seed'] + 9); at, axis, bough, size = [], [], [], []
    for t, b in zip(tree.tip, tree.bough):
        d = tree.D[t]; at.append(tree.X[t]); axis.append(d); bough.append(b); size.append(1.); j = t
        for k in range(12):                                                      # side shoots on the last wood before the tip
            j = tree.par[j]
            if j < 0 or tree.load[j] > 7: break
            if k % 2: q = unit(r.normal(size=3)); q = unit(q - tree.D[j] * (q @ tree.D[j])); at.append(tree.X[j]); axis.append(unit(tree.D[j] * .65 + q * .8 + [0, .15, 0])); bough.append(b); size.append(.92)
    at, axis, bough, size = map(np.array, (at, axis, bough, size)); first = np.arange(len(at)) < len(tree.tip)
    # The thinnest twigs are not built, so a tuft all alone would hang in the air.
    from scipy.spatial import cKDTree
    near_ = cKDTree(at); company = np.array([len(q) for q in near_.query_ball_point(at, 1.0)]) >= 7; at, axis, bough, size, first = at[company], axis[company], bough[company], size[company], first[company]
    if len(at) > g['sprays']: keep = np.zeros(len(at), bool); keep[np.argsort(r.random(len(at)) + ~first)[:g['sprays']]] = True   # every tip keeps its leaves
    else: keep = np.ones(len(at), bool)
    at, axis, bough, size = at[keep], axis[keep], bough[keep], size[keep] * g['size'] * r.uniform(.82, 1.16, keep.sum()); lift, out_ = g['tilt']; out = unit(at - tree.centre * [1, .75, 1]); axis = unit(axis + .30 * out + r.normal(size=axis.shape) * .15); Z = lift * np.array([0, 1., 0]) + out_ * out + r.normal(size=out.shape) * .30; Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); X = np.cross(axis, Z); R = np.stack([X, axis, Z], 2)
    high = (at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1]); far = np.linalg.norm((at - tree.centre) / [g['width'] / 2, g['height'] * .6, g['width'] / 2], axis=1); own = r.normal(size=bough.max() + 1); wave = np.sin(at @ np.array([.55, .35, -.45]) + 1) * .5; turned = np.clip(g['turn'] + .34 * (high - .5) + .55 * (far - .72) + .13 * own[bough] + .10 * wave + r.normal(size=len(at)) * .11, 0, .999)
    stage = (turned * 4).astype(int); tile = stage * VARIANTS + r.integers(VARIANTS, size=len(at)); tone = np.exp(r.normal(size=(len(at), 1)) * .09 + .07 * own[bough][:, None]) * (1 + r.normal(size=(len(at), 3)) * .035); return at, axis, Z, R, size, tile, np.clip(tone, .72, 1.38), out


def build(name, season, SIDES=8, WIDE=512, TALL=512):
    g = SPECIES[name]; tree = Grown(g, g['seed']); art = Art(g, season); at, axis, Z, R, size, tile, tone, out = dress(g, tree, art); stems = timber(tree, g, 1e9, g['seed']); w = trees.Tree()
    w.items.append((dict(v=stems[0], n=stems[1], uv=stems[2], f=stems[3], tex=art.bark, leaf=False), np.eye(3, dtype='f4'), np.eye(3, dtype='f4'), np.zeros(3, 'f4'), art.tint)); C, A = [], []
    for i in range(len(at)):
        M = R[i].astype('f4')
        for p in art.far[tile[i]]: w.items.append((p, M * size[i], M, at[i].astype('f4'), tone[i].astype('f4')))
        C.append(art.C[tile[i]] @ M.T * size[i] + at[i]); A.append(art.A[tile[i]] * size[i] ** 2)
    cloud = np.concatenate(C), np.concatenate(A); return g, tree, art, w, cloud, (at, axis, Z, R, size, tile, tone, out)


def pictures(name, w, cloud, light, sides, side=512, ss=3):
    P = cloud[0]; top = P[:, 1].max() + .1; wide = np.abs(P[:, [0, 2]]).max() * 1.03 + .15; scale = min((side - 6) / top, side / (2 * wide)); W, H = int(np.ceil(2 * wide * scale / 8) * 8), int(np.ceil((top * scale + 6) / 8) * 8)
    return dict(w=W, h=H, metres=[round(W / scale, 3), round(H / scale, 3)], base=round(4 / scale, 3), roof=min(W, 384), span=round(2 * wide, 3), top=round(float(top), 3)), [trees.picture(w, cloud, i * 2 * np.pi / sides, .06, W, H, scale, 4 / scale, ss, light) for i in range(sides)]


def near(name, season, art, g, tree, cloud, light, s, file, sheet):
    """The built tree in the format of near.py, with the way each spray grows and the light at its foot and at its end."""
    at, axis, Z, R, size, tile, tone, out = s; V, W, U, F = timber(tree, g, WOOD, g['seed']); shine = through(cloud, light); q8 = lambda P: np.clip(np.round(np.sqrt(np.clip(shine(P), 0, 1)) * 255), 0, 255).astype('u1')
    lit = q8(at + axis * size[:, None] * .15 + out * .05); tip = q8(at + axis * size[:, None] * .80 + out * .15); shade = q8(V + W * .12); lo = min(V.min(), at.min()); span = max(V.max(), at.max()) - lo; q16 = lambda p: np.clip(np.round((p - lo) / span * 65535), 0, 65535).astype('<u2'); s8 = lambda x: np.clip(np.round(x * 127), -127, 127).astype('i1'); pad = lambda n, t='u1': np.zeros((n, 1), t); n, m = len(V), len(at)
    blocks = [np.c_[q16(V), np.zeros(n, '<u2')], np.c_[s8(W), pad(n, 'i1')], shade[:, :4], np.c_[shade[:, 4:], pad(n), pad(n)], U.astype('<f4'), F.astype('<u2' if n < 65536 else '<u4'), np.c_[q16(at), tile.astype('<u2')], np.c_[s8(Z), pad(m, 'i1')], lit[:, :4], np.c_[lit[:, 4:], im8(size[:, None] / 1.5), pad(m)], np.c_[im8(tone / 1.5), pad(m)], np.c_[s8(axis), pad(m, 'i1')], tip[:, :4], np.c_[tip[:, 4:], pad(m), pad(m)]]
    raw = b''; where = []
    for b in blocks: raw += b'\0' * (-len(raw) % 4); where.append(len(raw)); raw += np.ascontiguousarray(b).tobytes()
    os.makedirs(OUT + '/near', exist_ok=True); open(f'{OUT}/near/{file}.bin', 'wb').write(raw)
    return dict(wood=n, faces=len(F), wide=n >= 65536, sprays=m, at=where, low=round(float(lo), 4), span=round(float(span), 4), size=1, stem=STEM, rows=int(tile.max() // 4 + 1), file=file, sheet=sheet, barks=[['bark-' + g['bark'], *[round(float(x), 3) for x in art.tint]]]), len(raw)


def pack(views, info, name, even, quality=80):
    """Sides in columns and rows, the view from above below them, and the light sheet half as fine."""
    w, h, r, n = info['w'], info['h'], info['roof'], len(views) - 1; cols = 4 if n > 6 else 3; rows = -(-n // cols); W, H = max(cols * w, r), rows * h + (r + 7) // 8 * 8; s = np.zeros((H, W, 10), 'f4')
    for i, v in enumerate(views[:-1]): s[i // cols * h:i // cols * h + h, i % cols * w:i % cols * w + w] = v
    s[rows * h:rows * h + r, :r] = views[-1]; a = s[..., 3]; s[..., 4:] = even * np.clip(s[..., 4:], 0, 1) ** 1.15      # leaves shade each other inside a spray, as they do in the built tree
    i = distance_transform_edt(a < .3, return_distances=False, return_indices=True); s = s[i[0], i[1]]; s[..., 3] = a
    Image.fromarray(im8(np.dstack([srgb(np.clip(s[..., :3], 0, 1)), a]))).save(f'{OUT}/{name}.webp', quality=quality, method=6, exact=True, alpha_quality=80)
    L = np.sqrt(np.clip(s[..., 4:].reshape(H // 2, 2, W // 2, 2, 6).mean((1, 3)), 0, 1)); Image.fromarray(im8(np.hstack([L[..., :3], L[..., 3:]]))).save(f'{OUT}/{name}-light.webp', quality=78, method=6)
    return dict(size=[W, H], cell=[w, h], roof=r, metres=[float(x) for x in info['metres']], base=float(info['base']), span=float(info['span']), top=info['top'], sides=n, mean=[round(float(v), 4) for v in s[a > .5][:, :3].mean(0)])


def one(job):
    """Everything the game loads for one tree in one season."""
    name, season, sides, side = job; key = name + ('+' if season == 'summer' else ''); file = name + ('-summer' if season == 'summer' else ''); sheet = f'{kind(name)}-{season}'; g, tree, art, w, cloud, s = build(name, season); info, views = pictures(name, w, cloud, g['light'], sides, side); views.append(trees.picture(w, cloud, 0, np.pi / 2, info['roof'], info['roof'], info['roof'] / info['span'], info['span'] / 2, 2, g['light']))
    entry = pack(views, info, file, g['even'][season == 'summer']); built, kb = near(name, season, art, g, tree, cloud, g['light'], s, name, sheet)
    if not os.path.exists(f'{OUT}/near/{sheet}.webp') or os.environ.get('SHEET'):
        q = art.sheet()
        def whole(im, p, **k): im.save(f'{OUT}/near/.{os.getpid()}.webp', method=6, **k); os.replace(f'{OUT}/near/.{os.getpid()}.webp', f'{OUT}/near/{p}.webp')           # two bakes may want the same sheet
        whole(Image.fromarray(np.dstack([im8(srgb(np.clip(q[..., :3], 0, 1))), im8(q[..., 7])])), sheet, quality=84, exact=True); whole(Image.fromarray(im8(np.dstack([q[..., 3:5] * .5 + .5, q[..., 6]]))), sheet + '-n', quality=80)
    b = f"{OUT}/near/bark-{g['bark']}.webp"
    if not os.path.exists(b) or os.environ.get('SHEET'): Image.fromarray(im8(srgb(np.clip(art.bark[..., :3], 0, 1)))).save(b, quality=84, method=6)
    entry['art'] = file; size = lambda p: os.path.getsize(f'{OUT}/{p}') >> 10; return key, entry, built, dict(sprays=len(s[0]), faces=built['faces'], leaves=len(cloud[0]), area=round(float(cloud[1].sum())), kb=dict(picture=size(file + '.webp'), light=size(file + '-light.webp'), bin=kb >> 10, sheet=size(f'near/{sheet}.webp'), relief=size(f'near/{sheet}-n.webp')))


def main():
    from multiprocessing import Pool
    global LEAVES, BARK, OUT
    LEAVES, BARK, OUT = sys.argv[1:4]; os.makedirs(OUT + '/near', exist_ok=True); names = sys.argv[4:] or list(SPECIES); sides, side = int(os.environ.get('SIDES', 8)), int(os.environ.get('SIDE', 512)); jobs = [(n.rstrip('+'), 'summer' if n.endswith('+') else 'autumn', sides, side) for n in names]
    read = lambda p: json.load(open(p)) if os.path.exists(p) else {}
    with Pool(min(2, len(jobs)), start, (LEAVES, BARK, OUT), maxtasksperchild=1) as pool:
        for key, entry, built, note in pool.imap(one, jobs):
            for p, v in ((OUT + '/wild.json', entry), (OUT + '/near/near.json', built)): b = read(p); b[key] = v; json.dump(b, open(p, 'w'), separators=(',', ':'))
            print(key, {k: entry[k] for k in ('size', 'metres', 'top', 'mean')}, note, flush=True)


def start(a, b, c): global LEAVES, BARK, OUT; LEAVES, BARK, OUT = a, b, c


if __name__ == '__main__':
    main()

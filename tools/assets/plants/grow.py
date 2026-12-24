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


def beech_shoot(r):
    """Fagus sylvatica: zigzag twigs that lie in one plane, leaves in two ranks, all turned up to the light."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.74, .84), .0065, .12, 9)
    def ranks(P, size, first=0):
        for i in range(first, len(P)): d = unit(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]); side = unit(np.cross(d, [0, 0, 1.])) * (1 if i % 2 else -1); s.leaf(P[i], side * r.uniform(.7, 1.0) + d * r.uniform(.45, .8) + [0, 0, r.normal() * .16 - .06], [r.normal() * .22, r.normal() * .22, 1], size * r.uniform(.72, 1.15))
        s.leaf(P[-1], unit(P[-1] - P[-2]), [r.normal() * .2, r.normal() * .2, 1], size)
    for i in range(1, 9):
        t = i / 9; q = 1 if i % 2 else -1; a = np.radians(r.uniform(44, 62)); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .12], (.46 - .26 * t) * r.uniform(.7, 1.2), .0035, .13, 6); ranks(k, .088, 1)
        if t < .6: m = s.twig(k[2], [q * .35, 1, r.normal() * .25], (.24 - .1 * t) * r.uniform(.7, 1.2), .0028, .13, 4); ranks(m, .080, 1)
    ranks(main, .088, 3); return s


def birch_shoot(r):
    """Betula pendula: long threads of twigs with small diamond leaves far apart, so that the sky shows through."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.80, .88), .0045, .10, 9)
    def thread(P, first=1):
        for i in range(first, len(P)):
            for _ in range(2 if r.random() < .55 else 1): d = unit(P[i] - P[i - 1]); a = r.uniform(0, 2 * np.pi); s.leaf(P[i] + r.normal(size=3) * .012, unit(d * r.uniform(.3, 1.) + np.array([np.cos(a), 0, np.sin(a) * .7]) * .9), [r.normal() * .5, r.normal() * .4, 1], .052 * r.uniform(.7, 1.2))
    for i in range(1, 9):
        q = 1 if i % 2 else -1; a = np.radians(r.uniform(18, 48)); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .35], (.55 - .045 * i) * r.uniform(.6, 1.1), .0022, .10, 7); thread(k)
        if i < 6: m = s.twig(k[3], [q * r.uniform(-.1, .5), 1, r.normal() * .3], .26 * r.uniform(.6, 1.1), .0018, .1, 4); thread(m)
    thread(main, 3); return s


def pine_shoot(r):
    """Pinus nigra: stiff candles in whorls, each a brush of needles that points forward and up."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.62, .72), .010, .06, 6)
    def brush(a, b, n):
        d = unit(b - a)
        for i in range(n): t = 1 - .62 * i / n; f = r.uniform(0, 2 * np.pi); u = np.array([np.cos(f), .3 * np.sin(f), .8 + .5 * np.sin(f)]); s.leaf(a + (b - a) * t, unit(d + r.normal(size=3) * .22), u, .170 * r.uniform(.70, 1.2))
    for i in (2, 3, 4, 5):
        for q in (-1, 1): e = np.radians(r.uniform(38, 62)); k = s.twig(main[i], [q * np.sin(e), np.cos(e), r.uniform(-.4, .5)], (.36 - .045 * i) * r.uniform(.7, 1.2), .006, .08, 3); brush(k[0] + (k[-1] - k[0]) * .25, k[-1], 7)
    brush(main[3], main[-1], 11); return s


def cherry_shoot(r):
    """Prunus x yedoensis: umbels of three to five flowers on short stalks along every twig, so that each twig is a garland with air beside it."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.76, .86), .0085, .11, 9)
    def garland(P, first, gap, full=1.):
        """Umbels sit on short spurs, closer together towards the end of the twig, with bare wood between them."""
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = first
        while t < run[-1] + .001:
            q = np.array([np.interp(t, run, P[:, k]) for k in range(3)]); i = min(np.searchsorted(run, t), len(P) - 1); d = unit(P[i] - P[max(i - 1, 0)]); a = r.uniform(0, 2 * np.pi); side = unit(np.cross(d, [.2, .1, 1.])); up = np.cross(side, d); spur = side * np.cos(a) + up * np.sin(a) + d * .35; n = r.integers(3, 6) if r.random() < full else 1
            for _ in range(n): f = unit(spur + r.normal(size=3) * .62 + [0, 0, .28]); at = q + f * r.uniform(.022, .046); u = unit(np.cross(f, r.normal(size=3))); w = .045 * r.uniform(.82, 1.12); s.leaf(at - u * w * .5, u, f, w)
            t += gap * r.uniform(.5, 1.6)
    for i in (1, 2, 3, 4, 5, 6, 7):
        if r.random() < .16: continue
        q = 1 if i % 2 else -1; a = np.radians(r.uniform(26, 58)); L = (.50 - .045 * i) * r.uniform(.5, 1.15); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .40], L, .0045, .13, 5); garland(k, .04, .030)
        if i < 5 and r.random() < .6: m = s.twig(k[2], [q * r.uniform(-.2, .9), 1, r.normal() * .5], L * .5, .0032, .15, 3); garland(m, .03, .032)
    garland(main, .08, .032, .95); return s


def spruce_shoot(r):
    """Picea abies: a flat branchlet. The side twigs hang from it like fringes, each a round brush of short needles."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.78, .88), .007, .05, 8)
    def needles(P, size=.120):
        d = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); n = max(1, int(np.ceil(d / .078))); run = np.linspace(0, 1, len(P))
        for i in range(n): t = i / n; q = np.array([np.interp(t, run, P[:, k]) for k in range(3)]); e = np.array([np.interp(min(1, t + .3), run, P[:, k]) for k in range(3)]); v = unit(e - q + 1e-6); s.leaf(q, v, [r.normal() * .5, r.normal() * .3, 1], size * r.uniform(.85, 1.1)); s.leaf(q + v * .02, v, [1, r.normal() * .3, r.normal() * .6], size * .85)
    for i in range(1, 12):
        for q in (-1, 1):
            if r.random() < .08: continue
            t = i / 12; j = t * 8; p = main[int(j)] + (main[min(8, int(j) + 1)] - main[int(j)]) * (j % 1); a = np.radians(r.uniform(24, 50)); L = (.34 - .20 * t) * r.uniform(.65, 1.2); k = s.twig(p, [q * np.sin(a), np.cos(a), -.25 + r.normal() * .22], L, .0030, .08, 4); needles(k, .098)
            if i < 8 and r.random() < .6: b = np.radians(r.uniform(10, 34)); m = s.twig(k[1], [q * np.sin(b) * (1 if r.random() < .6 else -.3), np.cos(b), -.35 + r.normal() * .2], L * r.uniform(.45, .7), .0024, .06, 3); needles(m, .090)
    needles(main); return s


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
        if 'tiers' in g:                                                             # boughs with a course of their own, twigs along their whole length
            P, Q, S, B, c = [], [], [], [], np.array([lean[0], g['low'] + (H - g['low']) * g['belly'], lean[1]]); side_ = lambda e: np.array([-e[2], 0, e[0]])
            if g['tiers'] == 'whorls':                                               # a conifer: from the leader outwards, shorter with every year, down and then up again at the end
                a = r.random() * 6; y = g['low']; ways = []; stem = n
                while y < H * .975: u = (H - y) / (H - min(g['low'], H * .12)); a += 2.39996 + r.normal() * .35; ways.append((a, y + r.normal() * .07, W / 2 * min(1., 1.06 * u ** g['cone']) * (1 - .30 * np.clip((u - .84) / .16, 0, 1)) * r.uniform(1 - g['ragged'], 1.05), u)); y += (H - g['low']) / g['boughs'] * 5 * r.uniform(.75, 1.25) * (.45 + .75 * u) if len(ways) % 5 == 0 else 0
                for i, (a, y, l, u) in enumerate(ways):
                    e = np.array([np.cos(a), 0, np.sin(a)]); j = int(np.argmin(np.abs(X[:stem, 1] - y))); b = X[j].copy(); drop = g['drop'] * u ** .5
                    way = lambda t: b + e * l * t + np.array([0, l * (-drop * np.sin(min(1., t * 1.25) * np.pi / 2) + .34 * max(0., t - .62) ** 1.3 + (1 - u) ** 3 * .9 * t), 0]); last = j
                    for t in (.4, .75, 1.): n = walk(X, par, D, L, n, last, way(t), .25, g['crook'], .2); last = n - 1
                    P.append(way(1.)); k = max(2, int(round(l / g['gap'])))
                    for t in (np.arange(k) + .55) / k:
                        for q in (-1, 1): fan = (.12 + .36 * l * (1.02 - t)) * r.uniform(.25, 1.0) * min(1., .4 + t * 2); Q.append(way(t) + side_(e) * q * fan + e * fan * .45 + np.array([0, -.10 - .22 * fan + r.normal() * .05, 0])); S.append(g['clump']); B.append(i)
            else:                                                                    # an old cherry: from a low fork up and outwards, long and nearly level, and down at the end
                ways = []; a = r.random() * 6
                for m, (l0, l1), (h0, h1), arch in g['tiers']:
                    for i in range(m): a += 2 * np.pi / m * r.uniform(.72, 1.28); l = W / 2 * r.uniform(l0, l1); ways.append((np.array([np.cos(a), 0, np.sin(a)]), l, H * r.uniform(h0, h1), arch * l * r.uniform(.6, 1.3), a))
                base = X[foot - 1].copy(); knee = []; bend = [r.normal() * .16 for _ in ways]
                def way(i, t): e, l, h, arch, a = ways[i]; w = a + bend[i] * np.sin(t * np.pi) * (1 if i % 2 else -1); return base + np.array([np.cos(w), 0, np.sin(w)]) * l * t + np.array([0, (h - base[1]) * (1 - (1 - min(1., t * 1.12)) ** 1.8) + arch * np.sin(np.pi * min(1., t * .98)) ** .8 - g['dip'] * l * max(0., t - .70) ** 1.6, 0])
                n, knee = reach(X, par, D, L, shut, n, np.array([way(i, .30) for i in range(len(ways))]), .25, g['crook'] * .8, g['way'], np.radians(g['rise']), g['firm'], .5, seed + 1)
                for i, (e, l, *_) in enumerate(ways):
                    last = knee[i]
                    for t in (.48, .66, .84, 1.): n = walk(X, par, D, L, n, last, way(i, t), .25, g['crook'], .35); last = n - 1
                    P.append(way(i, 1.)); k = max(3, int(round(l * .74 / g['gap'])))
                    for t in .26 + .76 * (np.arange(k) + .5) / k:
                        for q in range(g['clumps']): fan = g['fan'] * (1.18 - .75 * t) * r.uniform(.15, 1.) * (-1 if (q + k) % 2 else 1); Q.append(way(i, t) + side_(e) * fan + e * abs(fan) * .55 + np.array([0, .10 + .34 * r.normal() * (1 - .5 * t) - .10 * abs(fan) * t, 0])); S.append(g['clump'] * (1.1 - .3 * t)); B.append(i)
                        if 'curtain' in g:
                            for y in np.arange(.55, g['curtain'] * r.uniform(.45, 1.), .55): q = way(i, t) + side_(e) * r.normal() * g['fan'] * .45 + e * r.normal() * .3; q[1] -= y; Q.append(q); S.append(g['clump'] * .7); B.append(i)
            P, Q, S, B = np.array(P), np.array(Q), np.array(S), np.array(B); keep = (Q[:, 1] > g['low'] * .8) & (r.random(len(Q)) > g['holes']); self.grow(g, r, seed, X, D, L, par, shut, n, P, Q[keep], S[keep], B[keep], c); return
        # Boughs share out the outline of the crown between them.
        c = np.array([lean[0], g['low'] + (H - g['low']) * g['belly'], lean[1]]); q = ball(g['boughs'], r, g['skirt']); q /= (np.abs(np.stack([np.hypot(q[:, 0], q[:, 2]), q[:, 1]], 1)) ** g['square']).sum(1, keepdims=True) ** (1 / g['square']); el = q[:, 1]; size = g['bough'] * r.uniform(.78, 1.25, len(q)); edge = size * .8 + g['clump'] * .9 + .7; side = np.maximum(W / 2 * (1 - g['taper'] * np.clip(el, 0, 1)) - edge, .5); reach_ = np.stack([side, np.where(el > 0, H - c[1] - edge * .85, c[1] - g['low'] - .4 * size), side], 1)
        P = c + q * reach_ * r.uniform(1 - g['ragged'], 1.02, (len(q), 1)); P[:, 1] = np.maximum(P[:, 1], g['low'] + .4 * size); order = np.argsort(np.linalg.norm(P - X[foot], axis=1)); P, size = P[order], size[order]
        if g.get('heart'): e = ball(g['heart'], r, -.2) * [W * .22, H * .16, W * .22] + c; P = np.r_[P, e]; size = np.r_[size, np.full(len(e), g['bough'] * .8)]
        n, _ = reach(X, par, D, L, shut, n, P, .25, g['crook'], g['way'], np.radians(g['rise']), g['firm'], .35, seed + 1)
        # Clumps sit on the outside of a bough, twigs in the clumps. What lies between stays open.
        out = unit(P - c * [1, .7, 1]); Q, S, B = [], [], []
        for i, (p, s) in enumerate(zip(P, size)):
            q = ball(max(4, int(round(g['clumps'] * (s / g['bough']) ** 2))), r, -.75); side = (q * out[i]).sum(1) + .35 * q[:, 1]; q = q[side > -.45]; Q.append(p + q * s * r.uniform(.62, 1.0, (len(q), 1)) * [1, .78, 1]); S.append(np.full(len(q), g['clump'])); B.append(np.full(len(q), i))
        Q, S, B = np.concatenate(Q), np.concatenate(S), np.concatenate(B); keep = (Q[:, 1] > g['low'] * .9) & (r.random(len(Q)) > g['holes']); self.grow(g, r, seed, X, D, L, par, shut, n, P, Q[keep], S[keep], B[keep], c)

    def grow(self, g, r, seed, X, D, L, par, shut, n, P, Q, S, B, c):
        """Limbs to the clumps, twigs in the clumps, and the thickness of it all."""
        big = n
        n, _ = reach(X, par, D, L, shut, n, Q, .2, g['crook'] * 1.15, g['way'] * .8, np.radians(g['rise'] * .8), g['firm'] * .5, .4, seed + 2)
        T, K = [], []
        for i, (q, s) in enumerate(zip(Q, S)): k = max(3, r.poisson(g['twigs'])); e = unit(r.normal(size=(k, 3)) + .55 * unit(q - c) + [0, .25, 0]); T.append(q + e * s * r.uniform(.45, 1.1, (k, 1)) * np.where(r.random((k, 1)) < .08, 1.45, 1) * [1, g.get('flat', .72), 1]); K.append(np.full(k, B[i]))
        T, K = np.concatenate(T), np.concatenate(K); T[:, 1] = np.maximum(T[:, 1], g['low'] * .7 + (.35 if g.get('tiers') == 'whorls' else 0)); shut[:big] |= L[:big] < g['bole']; n, tip = reach(X, par, D, L, shut, n, T, .14, g['crook'] * 1.3, g['way'] * .7, .4, .06, .45, seed + 3)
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
            if len(c) > 3 and c[0] != 0:                                             # it starts inside its parent, and the wood of both runs together around the fork
                own = self.r[c[0]]; r = min(w[2:5].mean(), own); w[:2] = r; run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
                if r > .035:
                    more = own + r * np.array([-.4, 0, .45, 1.1, 2., 3.4]); at = np.union1d(run, more[(more > 0) & (more < run[-1])]); P = np.stack([np.interp(at, run, P[:, k]) for k in range(3)], 1); w = np.interp(at, run, w); run = at
                w = np.minimum(w * (1 + .62 * np.exp(-np.maximum(0, run - own * .95) / (1.15 * r))), own * .94)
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
        y = P[:, 1][:, None]; r = np.random.default_rng(flare[1]); k = r.integers(4, 7); bend = r.random() * 6; lobe = .5 + .5 * np.cos(th * k + bend) * .8 + .25 * np.cos(th * (k - 2) + 1); R = R * (1 + flare[0] * np.exp(-np.maximum(y + .05, 0) / .30) * (.25 + .95 * lobe) + .16 * np.exp(-np.maximum(y, 0) / 1.1) * (.6 + .6 * lobe) + flare[0] * 1.15 * np.exp(-np.maximum(y - .02, 0) / .17) * np.maximum(0, np.cos(th * k + bend)) ** 3 * (.55 + .45 * np.cos(th * 2 + bend * 3)) + .035 * np.cos(th * 3 + y * .5 + 1) + .025 * np.cos(th * 5 - y * .9))
        R *= 1 + .12 * np.exp(-((y - r.uniform(1.2, 2.2)) / .22) ** 2) * np.maximum(0, np.cos(th - r.random() * 6)) ** 4
    n = A[:, None] * np.cos(th)[None, :, None] + B[:, None] * np.sin(th)[None, :, None]; v = P[:, None] + n * R[..., None]; wide = max(1, round(2 * np.pi * w[0] / tile)); run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    uv = np.stack(np.broadcast_arrays((np.linspace(0, 1, sides + 1) * wide)[None], run[:, None] * max(1 / tile, wide / (2 * np.pi * max(w[0], .02)) * .6)), -1); k = np.arange((len(P) - 1) * (sides + 1)).reshape(-1, sides + 1)[:, :-1].ravel(); q = sides + 1; f = np.r_[np.c_[k, k + 1, k + q], np.c_[k + 1, k + q + 1, k + q]]
    v = v.reshape(-1, 3); m = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); [np.add.at(m, f[:, i], c) for i in range(3)]; m = m.reshape(len(P), q, 3); m[:, 0] = m[:, -1] = m[:, 0] + m[:, -1]; m = unit(m.reshape(-1, 3)); m *= np.sign((m * n.reshape(-1, 3)).sum(1, keepdims=True)) + 1e-9
    return v.astype('f4'), unit(m).astype('f4'), uv.reshape(-1, 2).astype('f4'), f.astype('i4')


def timber(tree, g, most, seed):
    """The limbs as one mesh in about so many triangles, thickest first."""
    V, N, U, F, K = [], [], [], [], []; at = used = 0
    for i, (P, w) in enumerate(tree.limbs()):
        trunk = i == 0; k = spare(P, w, .010 if most > 1e5 else .012 if w.max() > .1 else .030, .05 if trunk else .10)
        if trunk: k |= (P[:, 1] < 2.4)
        P, w = P[k], w[k]
        if trunk:                                                                    # more rings where the roots leave it
            y = P[:, 1]; m = int(np.argmax(y > 1.3)) + 1; old = np.arange(m, dtype=float); new = np.union1d(old, np.interp([.05, .12, .20, .31, .46, .66, .95], y[:m], old)); P = np.r_[np.stack([np.interp(new, old, P[:m, q]) for q in range(3)], 1), P[m:]]; w = np.r_[np.interp(new, old, w[:m]), w[m:]]
        s = 30 if trunk else 10 if w[1] > .16 else 8 if w[1] > .09 else 6 if w[1] > .045 else 4 if w[1] > .02 else 3; cost = 2 * s * (len(P) - 1)
        if used + cost > most: continue
        used += cost; v, n, u, f = tube(P, w, s, g['tile'], (g['flare'], seed) if trunk else None); V.append(v); N.append(n); U.append(u); F.append(f + at); at += len(v); K.append(np.repeat(w < g['fine'][0] if 'fine' in g else np.zeros(len(w), bool), s + 1))
    return np.concatenate(V), np.concatenate(N), np.concatenate(U), np.concatenate(F), np.concatenate(K)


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


def beech_leaves(season):
    """Copper outside, still green where the sun does not reach: one crown holds both."""
    pool = cut('L015', 0, 4)[1:] + cut('L011', 0, 3)[::2]
    if season == 'summer': return [[dye(l, c, k) for l in pool for k in (.5, .3)] for c in ([.050, .088, .020], [.066, .108, .022], [.085, .125, .026], [.055, .092, .022])]
    mix = lambda *q: [dye(l, c, k) for c, k in q for l in pool]
    return [mix(([.080, .118, .022], .4), ([.125, .145, .024], .4)), mix(([.21, .175, .020], .5), ([.34, .215, .020], .5), ([.15, .150, .022], .4)), mix(([.37, .175, .018], .6), ([.33, .135, .018], .6), ([.42, .235, .022], .6)), mix(([.27, .092, .018], .6), ([.20, .070, .018], .7), ([.33, .125, .020], .6))]


def birch_leaves(season):
    pool = cut('L007', 1, 6)
    if season == 'summer': return [[dye(l, c, k) for l in pool for k in (.5, .3)] for c in ([.070, .110, .024], [.090, .135, .028], [.110, .150, .030], [.080, .120, .026])]
    mix = lambda *q: [dye(l, c, k) for c, k in q for l in pool]
    return [mix(([.16, .19, .028], .5), ([.27, .25, .030], .6)), mix(([.42, .33, .026], .8), ([.34, .29, .028], .6)), mix(([.52, .38, .024], .9), ([.47, .32, .022], .8)), mix(([.50, .32, .022], .8), ([.40, .21, .024], .8))]


def pine_leaves(season):
    """A brush of needles, drawn: pairs of stiff needles 12 cm long around the end of a candle."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.030, .048, .026], [.088, .118, .062]), ([.037, .059, .030], [.104, .136, .068]), ([.044, .069, .032], [.124, .154, .070]), ([.054, .070, .034], [.150, .158, .070])):
        pool = []
        for k in range(8):
            r = np.random.default_rng(900 + k); n = 512; im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
            for i in range(40): t = r.random() ** .8; a = r.normal() * (.62 + .35 * t) * .95; o = np.array([n / 2 + r.normal() * 4, n - 14 - t * n * .52]); l = n * r.uniform(.34, .46); e = o + l * np.array([np.sin(a), -np.cos(a)]) + [np.sin(a) * abs(np.sin(a)) * 20, 0]; f = r.random(); c = np.array(deep) * (1 - f) + np.array(tip) * f; c = [.16, .105, .035] if r.random() < .035 else c; m = (o + e) / 2 + [r.normal() * 7, 0]; d.line([tuple(o), tuple(m), tuple(e)], fill=tuple(im8(srgb(np.array(c)))) + (255,), width=8, joint='curve')
            d.line([(n / 2, n), (n / 2, n * .52)], fill=(74, 56, 40, 255), width=11); a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def blossom(seed, colour, view=0., size=256):
    """One flower, painted: five notched petals with fine veins, a rose centre and its stamens. `view` turns it away from the front."""
    r = np.random.default_rng(seed); n = size; y, x = (np.mgrid[:n, :n] + .5) / n * 2 - 1; y = y / max(.32, np.cos(view)); out = np.zeros((n, n, 4)); a0 = r.random() * 6; flat = np.array(colour)
    for k in r.permutation(5):
        a = a0 + k * 2 * np.pi / 5 + r.normal() * .07; u, v = x * np.cos(a) + y * np.sin(a), -x * np.sin(a) + y * np.cos(a); L = r.uniform(.90, .985); t = np.clip(u / L, 0, 1); w = .395 * np.sin(np.pi * t ** .82) ** .62 * (1 - .10 * t) + .02; notch = L * (1 - .15 * np.exp(-(v / .055) ** 2) - .13 * (v / .4) ** 2); m = np.clip((np.minimum(w - abs(v), notch - u)) * n * .5 + .5, 0, 1) * (u > .03)
        vein = .5 + .5 * np.sin(np.arctan2(v, u + .10) * 46 + r.random() * 6); edge = np.clip(np.minimum(w - abs(v), notch - u) / .10, 0, 1); shade = (.80 + .22 * np.clip(t * 1.9, 0, 1)) * (.90 + .10 * edge) * (1 - .055 * vein * (1 - t)) * r.uniform(.90, 1.06) * (1 + .10 * v / .4); c = flat * shade[..., None] * (1 - np.array([.02, .16, .10]) * ((1 - np.clip(t / .50, 0, 1)) + .30 * (1 - edge))[..., None])
        under = np.clip(1 - gaussian_filter(m, 7) * .30, 0, 1)[..., None]; out[..., :3] = out[..., :3] * under * (1 - m[..., None]) + c * m[..., None]; out[..., 3] = np.maximum(out[..., 3], m)
    R = np.hypot(x, y); heart = np.clip((.17 - R) * n * .15, 0, 1)[..., None]; out[..., :3] = out[..., :3] * (1 - heart * .86) + np.array([.40, .085, .15]) * heart * .86; glow = np.exp(-(R / .27) ** 2)[..., None] * .50; out[..., :3] = out[..., :3] * (1 - glow) + np.array([.62, .22, .32]) * glow * (out[..., 3:] > 0)
    for i in range(20):
        a, l = r.random() * 6.283, r.uniform(.20, .46); q = np.clip((x * np.cos(a) + y * np.sin(a)) / l, 0, 1); d = np.hypot(x - q * l * np.cos(a), y - q * l * np.sin(a)); m = np.clip((.011 - d) * n * .5 + .5, 0, 1)[..., None] * .8; out[..., :3] = out[..., :3] * (1 - m) + np.array([.80, .50, .56]) * m; m = np.clip((.030 - np.hypot(x - l * np.cos(a), y - l * np.sin(a))) * n * .5 + .5, 0, 1)[..., None]; out[..., :3] = out[..., :3] * (1 - m) + np.array([.55, .30, .10]) * m
    ys = np.nonzero(out[..., 3].max(1) > .5)[0]; out = out[ys[0]:ys[-1] + 1]; i = distance_transform_edt(out[..., 3] < .5, return_distances=False, return_indices=True); out[..., :3] = out[..., :3][i[0], i[1]]; return out.astype('f4'), .5


def bud(colour, leaf=False):
    """A closed bud in its red calyx, or a young leaf still folded and bronze."""
    n = 160; y, x = (np.mgrid[:n, :n // 2] + .5) / n; x = (x - .25) * 2; t = 1 - y; w = (.42 if leaf else .60) * np.sin(np.pi * np.clip(t * (1. if leaf else .98), 0, 1) ** (.75 if leaf else 1.25)) ** .8 + .03; m = np.clip((w - abs(x)) * n * .3 + .5, 0, 1); c = np.array(colour) * (.78 + .5 * np.clip(.5 + x / np.maximum(w, .05) * .5, 0, 1))[..., None]
    if leaf: c = c * (1 - .35 * np.exp(-(x / .035) ** 2))[..., None]
    else: k = np.clip((.40 - t) * 9, 0, 1)[..., None]; c = c * (1 - k) + np.array([.26, .055, .075]) * k
    return np.dstack([c, m]).astype('f4'), .5


def cherry_leaves(season):
    """Flowers as they open, rose in the bud and nearly white when full, and the first bronze leaves. No season has another dress."""
    def pool(tint, open_, buds, green, k): return [blossom(k + i, np.array(tint) * q) for i, q in zip(range(open_), (1, .97, 1.03, .95, 1., 1.02, .98, 1.))] + [blossom(k + 20 + i, np.array(tint) * .93, 1.0) for i in range(4)] + [bud([.62, .22, .31]) for _ in range(buds)] + [bud([.24, .115, .045], True) for _ in range(green)]
    return [pool([.90, .700, .760], 9, 2, 1, 300), pool([.92, .785, .820], 11, 1, 1, 340)]


def spruce_leaves(season):
    """A piece of twig 12 cm long with its needles all round, drawn. Four greens: old wood, shade, sun and the bright ends of the year."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.014, .026, .019], [.040, .066, .042]), ([.018, .034, .024], [.052, .084, .050]), ([.023, .042, .028], [.066, .102, .056]), ([.030, .052, .031], [.088, .126, .062])):
        pool = []
        for k in range(8):
            r = np.random.default_rng(700 + k); n = 384; im = Image.new('RGBA', (n // 2, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.line([(n / 4, n), (n / 4, 40)], fill=(70, 48, 32, 255), width=9)
            for i in range(150): t = i / 150; s_ = 1 if i % 2 else -1; o = np.array([n / 4, n - 8 - t * (n - 60)]); a = np.radians(r.uniform(28, 68) * (1 - .55 * t)) * s_ * r.uniform(.35, 1.1); l = n * r.uniform(.12, .18); e = o + l * np.array([np.sin(a), -np.cos(a)]); f = r.random() * .7 + .3 * t; c = np.array(deep) * (1 - f) + np.array(tip) * f; d.line([tuple(o), tuple(e)], fill=tuple(im8(srgb(c))) + (255,), width=6)
            a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


# Barks that no scan gives --------------------------------------------------------
def soft(r, n, w, h):
    """Noise that closes on itself: blots so wide and so high in pixels, from about -1 to 1."""
    g = gaussian_filter(r.normal(size=(n, n)), (h, w), mode='wrap'); return g / g.std() / 2


def beech_bark(n=512):
    """Smooth and grey like an elephant: fine wrinkles across, pale blots of lichen."""
    r = np.random.default_rng(1); a = .5 * soft(r, n, 40, 26) + .35 * soft(r, n, 12, 3) + .15 * soft(r, n, 3, 1); pale = np.clip(soft(r, n, 9, 7) * 2.2 - 1.1, 0, 1)[..., None]; green = np.clip(soft(r, n, 26, 40) * 1.4 - .3, 0, 1)[..., None]
    b = np.array([.15, .148, .132]) * (1 + .34 * a)[..., None]; b = b * (1 - green * .5) + np.array([.115, .130, .078]) * green * .5; b = b * (1 - pale * .55) + np.array([.27, .275, .235]) * pale * .55; return b, .72 + .14 * a


def birch_bark(n=512):
    """White paper with dark dashes across it and black scars where branches were."""
    r = np.random.default_rng(2); a = .55 * soft(r, n, 30, 5) + .45 * soft(r, n, 60, 60); b = np.array([.60, .575, .52]) * (1 + .16 * a)[..., None]; warm = np.clip(soft(r, n, 40, 12) * 1.5 - .5, 0, 1)[..., None]; b = b * (1 - warm * .5) + np.array([.50, .36, .25]) * warm * .5; dark = np.zeros((n, n)); y, x = np.mgrid[:n, :n]
    for i in range(170): cx, cy, w, h = r.integers(n), r.integers(n), r.uniform(6, 34), r.uniform(1., 2.6); dx = (x - cx + n / 2) % n - n / 2; dy = (y - cy + n / 2) % n - n / 2; dark = np.maximum(dark, np.clip(1.4 - (dx / w) ** 2 - (dy / h) ** 2, 0, 1) * r.uniform(.4, .85))
    for i in range(9): cx, cy, w = r.integers(n), r.integers(n), r.uniform(20, 58); dx = abs((x - cx + n / 2) % n - n / 2); dy = (y - cy + n / 2) % n - n / 2; h = w * .55; dark = np.maximum(dark, np.clip(1.6 - dx / w * 1.6 - abs(dy + dx * .35) / h * 2.2 + soft(r, n, 5, 3) * .5, 0, 1))
    k = dark[..., None]; return b * (1 - k) + np.array([.035, .030, .026]) * k, .85 - .45 * dark


def cherry_bark(n=512):
    """Dark and dull red-brown, ringed with bands of pale cork, torn and grey with age between them."""
    r = np.random.default_rng(3); a = .45 * soft(r, n, 46, 7) + .35 * soft(r, n, 14, 3) + .30 * soft(r, n, 4, 5); y, x = np.mgrid[:n, :n]; b = np.array([.150, .122, .108]) * (1 + .42 * a)[..., None]; h = .62 + .26 * a; pale = np.zeros((n, n))
    for i in range(210): cx, cy, w, t = r.integers(n), r.integers(n), r.uniform(12, 74), r.uniform(1.6, 5.4); dx = (x - cx + n / 2) % n - n / 2; dy = (y - cy + n / 2) % n - n / 2 + 1.5 * np.sin(dx * .11 + i); pale = np.maximum(pale, np.clip(1.5 - (dx / w) ** 2 - (dy / t) ** 2, 0, 1) * r.uniform(.35, .95))
    b = b * (1 - pale[..., None] * .8) + np.array([.37, .305, .235]) * pale[..., None] * .8; crack = np.clip(soft(r, n, 5, 26) * 2.4 - 1.25, 0, 1) * (1 - pale); grey = np.clip(soft(r, n, 30, 34) * 1.6 - .5, 0, 1)[..., None]; b = b * (1 - grey * .45) + np.array([.185, .190, .150]) * grey * .45; return b, np.clip(h + .28 * pale - .75 * crack, 0, 1)


def spruce_bark(n=512):
    """Thin grey-brown scales, reddish where one has come off."""
    r = np.random.default_rng(4); a = soft(r, n, 9, 13); f = .6 * soft(r, n, 3, 4) + .4 * soft(r, n, 1.2, 1.6); rim = np.exp(-(a / .10) ** 2); red = np.clip(a * 1.6, 0, 1)[..., None]; b = np.array([.165, .142, .122]) * (1 + .30 * f)[..., None]; b = b * (1 - red * .5) + np.array([.170, .108, .078]) * red * .5; return b, np.clip(.75 + .20 * f - .62 * rim, 0, 1)


PAINTED = {'beech': beech_bark, 'birch': birch_bark, 'cherry': cherry_bark, 'spruce': spruce_bark}

oak = dict(shoot=oak_shoot, leaves=oak_leaves, bark='tree_bark_03', wood=(.047, .039, .031), twig=(.075, .060, .048), tile=1.0, size=.82, sprays=3800, tilt=(.45, .75), light=.54, even=(.80, .90), crook=.17, way=.42, rise=22, firm=.22, flare=.62, belly=.36, skirt=-.72, square=2.7, taper=0, ragged=.13, bough=2.1, clumps=10, clump=.80, twigs=8.5, holes=.12)
maple = dict(shoot=maple_shoot, leaves=maple_leaves, bark='japanese_camphor_bark', wood=(.055, .046, .037), twig=(.085, .062, .048), tile=1.3, size=.80, sprays=3800, tilt=(.75, .45), light=.56, even=(.80, .92), crook=.085, way=.30, rise=48, firm=.55, flare=.42, belly=.34, skirt=-.75, square=2.4, taper=.12, ragged=.10, bough=1.6, clumps=7, clump=.82, twigs=8.5, holes=.08)
beech = dict(shoot=beech_shoot, leaves=beech_leaves, bark='beech', wood=(.098, .094, .082), twig=(.075, .058, .046), tile=1.6, size=1.0, sprays=3800, tilt=(.82, .42), light=.50, even=(.84, .92), crook=.060, way=.44, rise=52, firm=.62, flare=.50, belly=.38, skirt=-.80, square=2.5, taper=.14, ragged=.12, bough=1.9, clumps=9, clump=.86, twigs=8.0, holes=.05)
birch = dict(shoot=birch_shoot, leaves=birch_leaves, bark='birch', wood=(.40, .385, .350), twig=(.060, .042, .036), tile=.9, size=.95, sprays=2500, tilt=(.25, .75), light=.44, even=(.90, .95), crook=.075, way=.26, rise=58, firm=.55, flare=.22, belly=.36, skirt=-.62, square=2.1, taper=.42, ragged=.20, bough=1.05, clumps=6, clump=.62, twigs=6.5, holes=.20, weep=1.25, fine=(.030, .20))
pine = dict(shoot=pine_shoot, leaves=pine_leaves, bark='pine_bark', wood=(.092, .070, .055), twig=(.070, .050, .036), tile=1.2, size=.96, sprays=1250, tilt=(.70, .45), light=.30, even=(.92, .92), crook=.050, way=.20, rise=14, firm=.60, flare=.22, belly=.40, skirt=-.70, square=2.1, taper=.30, ragged=.30, bough=1.15, clumps=6, clump=.50, twigs=3.4, holes=.18, turn=.5)
cherry = dict(shoot=cherry_shoot, leaves=cherry_leaves, cell=384, bark='cherry', wood=(.058, .046, .042), twig=(.060, .038, .036), tile=.9, size=.86, sprays=3600, tilt=(.60, .55), light=.21, even=(1.10, 1.10), crook=.125, way=.34, rise=30, firm=.30, flare=.55, belly=.42, ragged=.10, clumps=3, clump=.62, twigs=5.4, holes=.10, gap=.92, fan=1.75, dip=.62, flat=.42, weep=.10, turn=.52)
spruce = dict(shoot=spruce_shoot, leaves=spruce_leaves, bark='spruce', wood=(.066, .052, .042), twig=(.050, .034, .024), tile=1.1, size=1.0, sprays=3700, tilt=(.62, .52), light=.40, even=(.90, .90), crook=.030, way=.30, rise=-8, firm=.4, flare=.20, belly=.36, tiers='whorls', cone=.84, drop=.30, gap=.66, ragged=.22, clump=.28, twigs=2.7, holes=.03, flat=.40, weep=.95, outward=.65, turn=.50)
SPECIES = {
    'cherry0': dict(cherry, height=8.6, width=14.5, bole=1.25, low=1.6, lead=0, trunk=.31, lean=(1.6, .5), seed=151, turn=.62, tiers=((7, (.86, 1.02), (.34, .46), .16), (7, (.58, .84), (.60, .74), .14), (5, (.22, .52), (.86, .97), .06))),
    'cherry1': dict(cherry, height=10.0, width=12.5, bole=1.7, low=2.0, lead=0, trunk=.27, lean=(-1.4, .8), seed=163, turn=.64, tiers=((6, (.80, 1.02), (.40, .54), .15), (7, (.56, .84), (.66, .80), .12), (5, (.20, .50), (.90, .99), .05))),
    'cherry2': dict(cherry, height=7.6, width=8.6, bole=1.9, low=1.0, lead=0, trunk=.21, lean=(.5, .5), seed=167, turn=.40, weep=1.9, outward=.10, dip=1.1, fan=1.0, curtain=4.2, clumps=2, twigs=4.4, crook=.10, tiers=((6, (.72, 1.0), (.62, .74), .34), (6, (.40, .70), (.80, .90), .26), (4, (.12, .36), (.90, .98), .10))),
    'spruce0': dict(spruce, height=21.0, width=8.4, bole=1.0, low=.5, lead=.985, trunk=.27, boughs=110, lean=(.1, .1), seed=173),
    'spruce1': dict(spruce, height=25.0, width=6.6, bole=1.0, low=8.2, lead=.985, trunk=.24, boughs=80, lean=(-.2, .1), seed=181, ragged=.36, sprays=2700, cone=.70),
    'beech0': dict(beech, quality=70, height=18.5, width=17.5, bole=2.8, low=1.6, lead=.70, trunk=.48, boughs=36, heart=5, lean=(.3, .2), seed=71, turn=.50),
    'beech1': dict(beech, height=21.0, width=14.0, bole=4.6, low=3.0, lead=.82, trunk=.42, boughs=36, heart=5, lean=(-.2, .3), seed=83, turn=.66, ragged=.18),
    'birch1': dict(birch, height=15.5, width=7.6, bole=2.8, low=2.2, lead=.95, trunk=.15, boughs=26, heart=3, lean=(.5, -.2), seed=97, turn=.62),
    'birch2': dict(birch, height=12.0, width=6.4, bole=1.9, low=1.6, lead=.94, trunk=.11, boughs=20, heart=2, lean=(-.4, .3), seed=101, turn=.44),
    'pine1': dict(pine, height=23.0, width=11.0, bole=9.4, low=8.4, lead=.93, trunk=.29, boughs=25, heart=3, lean=(.3, .1), seed=113),
    'pine2': dict(pine, height=18.0, width=8.4, bole=4.6, low=3.8, lead=.95, trunk=.22, boughs=30, heart=3, lean=(-.2, .2), seed=127, taper=.55, belly=.28),
    'oak3': dict(oak, height=15.0, width=16.5, bole=2.9, low=2.0, lead=.58, trunk=.50, boughs=27, heart=3, lean=(.2, .5), seed=131, turn=.80, ragged=.22, holes=.10, sprays=2100, bare=.50, limbs=11000, light=.52),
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
        r = np.random.default_rng(5); painted = PAINTED.get(g['bark']); load = lambda k, m: np.asarray(Image.open(f"{BARK}/{g['bark']}_{k}.jpg").convert(m).resize((512, 512), Image.LANCZOS), 'f4'); b, h = painted() if painted else (lin(load('diff', 'RGB') / 255), load('disp', 'L')); lo, hi = (0, 1) if painted else np.percentile(h, [3, 90])
        # No light reaches the bottom of a crack. The game also reads the depth from this dark.
        b = b * (.12 + .88 * np.clip((h - lo) / (hi - lo), 0, 1.15) ** 1.3)[..., None]; self.bark = np.dstack([b, np.ones(b.shape[:2])]).astype('f4'); self.tint = np.array(g['wood'], 'f4') / b.mean((0, 1)); self.cell = g.get('cell', CELL); twig = np.ones((8, 8, 4), 'f4'); twig[..., :3] = g['twig']
        shoots = [g['shoot'](np.random.default_rng(100 + i)) for i in range(VARIANTS)]; self.fine, self.far, self.C, self.A = [], [], [], []
        for pool in g['leaves'](season):
            sheets, shapes = atlas(pool, r)
            for s in shoots: a, C, A = dressed(s, sheets, shapes, twig, True); self.fine.append(a); self.far.append(dressed(s, sheets, shapes, twig, False)[0]); self.C.append(C); self.A.append(A)

    def sheet(self, ss=3):
        """The pictures of the sprays: colour, cover, relief and how deep a leaf lies."""
        CELL = self.cell; k = len(self.fine); rows = -(-k // 4); out = np.zeros((rows * CELL, 4 * CELL, 8), 'f4'); n = CELL * ss; down = lambda x: x.reshape(CELL, ss, CELL, ss, -1).mean((1, 3))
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
    # A tree that has lost half its leaves keeps those on the low and sheltered boughs.
    if 'bare' in g: high = (at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1]); own = r.normal(size=bough.max() + 1); rank = r.random(len(at)) * .7 + g['bare'] * high + .30 * own[bough]; keep = np.zeros(len(at), bool); keep[np.argsort(rank)[:g['sprays']]] = True
    elif len(at) > g['sprays']: keep = np.zeros(len(at), bool); keep[np.argsort(r.random(len(at)) + ~first)[:g['sprays']]] = True   # every tip keeps its leaves
    else: keep = np.ones(len(at), bool)
    at, axis, bough, size = at[keep], axis[keep], bough[keep], size[keep] * g['size'] * r.uniform(.82, 1.16, keep.sum()); lift, out_ = g['tilt']; out = unit(at - tree.centre * [1, .75, 1]); out = unit((at - tree.centre) * [1, 0, 1] + [0, .35, 0]) if g.get('tiers') == 'whorls' else out; axis = unit(axis + g.get('outward', .30) * out + r.normal(size=axis.shape) * .15 - np.array([0, g.get('weep', 0), 0])); size = size * np.clip(1.25 * (1 - (at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1])) + .46, 0, 1) if g.get('tiers') == 'whorls' else size; Z = lift * np.array([0, 1., 0]) + out_ * out + r.normal(size=out.shape) * .30; Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); X = np.cross(axis, Z); R = np.stack([X, axis, Z], 2)
    high = (at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1]); far = np.linalg.norm((at - tree.centre) / [g['width'] / 2, g['height'] * .6, g['width'] / 2], axis=1); own = r.normal(size=bough.max() + 1); wave = np.sin(at @ np.array([.55, .35, -.45]) + 1) * .5; turned = np.clip(g['turn'] + .34 * (high - .5) + .55 * (far - .72) + .13 * own[bough] + .10 * wave + r.normal(size=len(at)) * .11, 0, .999)
    stage = (turned * (len(art.fine) // VARIANTS)).astype(int); tile = stage * VARIANTS + r.integers(VARIANTS, size=len(at)); tone = np.exp(r.normal(size=(len(at), 1)) * .09 + .07 * own[bough][:, None]) * (1 + r.normal(size=(len(at), 3)) * .035); return at, axis, Z, R, size, tile, np.clip(tone, .72, 1.38), out


def build(name, season, SIDES=8, WIDE=512, TALL=512):
    g = SPECIES[name]; tree = Grown(g, g['seed']); art = Art(g, season); at, axis, Z, R, size, tile, tone, out = dress(g, tree, art); stems = timber(tree, g, 1e9, g['seed']); w = trees.Tree()
    thin = stems[4][stems[3]].all(1)                                              # young wood is darker than the white of an old birch
    for part, tint in ((stems[3][~thin], art.tint), (stems[3][thin], art.tint * g.get('fine', (0, 1))[1])):
        if len(part): w.items.append((dict(v=stems[0], n=stems[1], uv=stems[2], f=part, tex=art.bark, leaf=False), np.eye(3, dtype='f4'), np.eye(3, dtype='f4'), np.zeros(3, 'f4'), tint.astype('f4')))
    C, A = [], []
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
    at, axis, Z, R, size, tile, tone, out = s; V, W, U, F, K = timber(tree, g, g.get('limbs', WOOD), g['seed']); shine = through(cloud, light); q8 = lambda P: np.clip(np.round(np.sqrt(np.clip(shine(P), 0, 1)) * 255), 0, 255).astype('u1')
    lit = q8(at + axis * size[:, None] * .15 + out * .05); tip = q8(at + axis * size[:, None] * .80 + out * .15); shade = q8(V + W * .12); shade[K] = (shade[K] * np.sqrt(g.get('fine', (0, 1))[1])).astype('u1'); lo = min(V.min(), at.min()); span = max(V.max(), at.max()) - lo; q16 = lambda p: np.clip(np.round((p - lo) / span * 65535), 0, 65535).astype('<u2'); s8 = lambda x: np.clip(np.round(x * 127), -127, 127).astype('i1'); pad = lambda n, t='u1': np.zeros((n, 1), t); n, m = len(V), len(at)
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
    entry = pack(views, info, file, g['even'][season == 'summer'], g.get('quality', 80)); built, kb = near(name, season, art, g, tree, cloud, g['light'], s, name, sheet)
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

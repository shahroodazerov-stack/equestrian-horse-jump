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
    # Sixteen leaves that come in an order keep it: the shoot asks for them by number.
    pick = [pool[i] for i in (np.arange(16) if len(pool) == 16 else np.r_[r.permutation(len(pool)), r.integers(len(pool), size=16)][:16])]; sheets = []
    for c in (cell, 20):
        s = np.zeros((4 * c, 4 * c, 4), 'f4')
        for i, (t, _) in enumerate(pick):
            g = np.clip(np.exp(r.normal() * .32), .50, 1.60) if c == cell else 1; q = small(t, c, c); q[..., :3] *= g; pick[i] = (np.dstack([t[..., :3] * g, t[..., 3]]), pick[i][1]); s[i // 4 * c:i // 4 * c + c, i % 4 * c:i % 4 * c + c] = q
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
    """Acer platanoides: everything in opposite pairs, broad blades on long stalks laid flat to the light.

    No two side twigs reach equally far, and the sky shows between them. When they filled an even oval, a crown
    looked as if it were made of petals from ten steps on."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.62, .78), .007, .11, 8); up = np.array([0, 0, 1.])
    def blade(p, e, size, flat=.8):
        """A leaf at the end of its stalk, which is as long as the leaf is wide."""
        e = unit(np.array(e, float)); q = p + e * size * r.uniform(.25, .75); s.twigs.append((np.array([p, (p + q) / 2 + up * r.normal() * .006, q]), np.array([.0022, .0018, .0014]))); s.leaf(q, e + r.normal(size=3) * .22, up * flat + r.normal(size=3) * .34 - e * .30, size)
    def pair(p, d, size, gone=.16):
        d = unit(np.array(d, float)); side = unit(np.cross(d, up)); turn = r.uniform(-.6, .6)
        for q in (-1, 1):
            if r.random() > gone: blade(p, side * q * r.uniform(.7, 1.05) + d * r.uniform(.25, .95) + up * (.35 * np.sin(turn) * q + r.normal() * .22), size * r.uniform(.55, 1.15))
    def tip(k, size): e = unit(k[-1] - k[-2]); pair(k[-1], e, size, .05); blade(k[-1], e + up * r.normal() * .25, size * r.uniform(.8, 1.1))
    long = r.permutation([1.35, 1.15, .95, .80, .60, .35, 1.0, .5])
    for n, (i, q) in enumerate((i, q) for i in (1, 3, 4, 6) for q in (-1, 1)):
        t = i / 8; a = np.radians(r.uniform(34, 66)); L = (.44 - .24 * t) * long[n]; k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.uniform(-.5, .5)], L, .004, .14, 4); e = unit(k[-1] - k[0]); tip(k, .166)
        if L > .20: pair(k[2], e, .162)
        if L > .30: b = s.twig(k[2], e * .8 + unit(np.cross(e, up)) * r.choice((-1, 1)) * .8 + up * r.normal() * .3, L * .5, .003, .12, 3); tip(b, .148)
    for i in (3, 5, 7): pair(main[i], [0, 1, 0], .165, .25)
    tip(main, .172)
    # The picture of a spray is one metre wide: draw the longest twigs in until their leaves are whole.
    at = np.array([a + d * n for a, d, _, n, _ in s.leaves]); k = np.array([min(1, .44 / np.abs(at[:, 0]).max()), min(1, .90 / at[:, 1].max()), 1])
    # What hangs below the foot of the picture is left out, stalk and all.
    s.leaves = [(a * k, d, *q) for a, d, *q in s.leaves if min(a[1], a[1] + d[1] * q[1]) > .02]; s.twigs = [(P * k, w) for P, w in s.twigs if P[:, 1].min() > -.02]; return s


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


def poplar_shoot(r):
    """Populus deltoides: stout twigs, broad leaves on long flat stalks that turn every way in the wind, most of them towards the ends, so that light falls through between the tufts."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.70, .84), .0085, .15, 9); up = np.array([0, 0, 1.])
    def leaf(p, d, size):
        a = r.uniform(0, 2 * np.pi); side = unit(np.cross(d, [.1, .2, 1.])); e = unit(d * r.uniform(.05, .8) + side * np.cos(a) + np.cross(side, d) * np.sin(a) * .6 - np.array([0, .25, 0])); q = p + e * size * r.uniform(.45, .85)
        s.twigs.append((np.array([p, (p + q) / 2 + up * r.normal() * .005, q]), np.array([.0018, .0014, .0012]))); s.leaf(q, e + r.normal(size=3) * .35, up * .75 + r.normal(size=3) * .62, size)
    def tuft(P, first, size):
        for i in range(first, len(P)):
            for _ in range(1 + (r.random() < .30 + .5 * i / len(P))): leaf(P[i], unit(P[i] - P[i - 1]), size * r.uniform(.62, 1.15))
        for _ in range(3): leaf(P[-1], unit(P[-1] - P[-2]), size * r.uniform(.5, .95))
    for i in range(1, 9):
        q = 1 if i % 2 else -1; a = np.radians(r.uniform(28, 62)); L = (.46 - .035 * i) * r.uniform(.45, 1.2); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .45], L, .0042, .15, 6); tuft(k, 2, .098)
        if i < 6 and r.random() < .75: m = s.twig(k[2], [q * r.uniform(-.4, .8), 1, r.normal() * .5], L * r.uniform(.4, .7), .003, .15, 4); tuft(m, 1, .092)
    tuft(main, 5, .100); return s


def pine_shoot(r):
    """Pinus nigra: stiff candles in whorls, each a brush of needles that points forward and up, with sky between the needles."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.62, .72), .010, .06, 6)
    def brush(a, b, n):
        d = unit(b - a)
        for i in range(n): t = 1 - .62 * i / n; f = r.uniform(0, 2 * np.pi); u = np.array([np.cos(f), .3 * np.sin(f), .8 + .5 * np.sin(f)]); s.leaf(a + (b - a) * t, unit(d + r.normal(size=3) * .30), u, .200 * r.uniform(.70, 1.2))
    for i in (2, 3, 4, 5):
        for q in (-1, 1): e = np.radians(r.uniform(38, 62)); k = s.twig(main[i], [q * np.sin(e), np.cos(e), r.uniform(-.4, .5)], (.36 - .045 * i) * r.uniform(.7, 1.2), .006, .08, 3); brush(k[0] + (k[-1] - k[0]) * .25, k[-1], 5)
    brush(main[3], main[-1], 8); return s


def pom_shoot(r):
    """Pinus pinea from a hundred paces: the end of a bough is a round brush. Its needles stand out of it on all sides, the light ones at the top,
    and nothing in it looks like a leaf."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.24, .32), .012, .06, 4); n = 118
    for i in range(n):
        u = (i + r.random()) / n; b = np.arccos(1 - 1.30 * u) * r.uniform(.90, 1.10); a = i * 2.39996 + r.normal() * .35; d = np.array([np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)]); q = main[0] + (main[-1] - main[0]) * (1 - .80 * u * r.uniform(.7, 1.))
        f = r.uniform(0, 2 * np.pi); s.leaf(q + d * r.uniform(.0, .06), d, [np.cos(f), .3, np.sin(f)], .37 * r.uniform(.72, 1.18))
    return s


def airy_shoot(r):
    """Pinus halepensis: thin grey twigs that fork, and only their last hand's breadth has needles, soft and fine, so that the crown is a haze with the sky in it."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.60, .74), .008, .09, 6)
    def brush(a, b, n):
        d = unit(b - a)
        for i in range(n): t = 1 - .70 * i / n; f = i * 2.39996 + r.normal() * .4; w = r.uniform(.35, .85) * (1.15 - .5 * t); x = unit(np.cross(d, [.31, .17, .93])); y = np.cross(d, x); s.leaf(a + (b - a) * t, unit(d + (x * np.cos(f) + y * np.sin(f)) * w), x * np.sin(f) - y * np.cos(f), .165 * r.uniform(.70, 1.25))
    for i in (1, 2, 3, 4, 5):
        for q in (-1, 1):
            if r.random() < .16: continue
            e = np.radians(r.uniform(34, 66)); k = s.twig(main[i], [q * np.sin(e), np.cos(e), r.uniform(-.6, .7)], (.40 - .05 * i) * r.uniform(.7, 1.2), .0045, .10, 4); brush(k[1], k[-1], 9)
            if i < 4: e += np.radians(r.uniform(-34, 34)); l = s.twig(k[2], [q * np.sin(e), np.cos(e), r.uniform(-.8, .8)], .15 * r.uniform(.7, 1.2), .0035, .10, 3); brush(l[0], l[-1], 7)
    brush(main[4], main[-1], 11); return s


def tuft_shoot(r):
    """Pinus pinea: the end of a bough is a round tuft, brushes of long needles standing out of it on all sides but the lower."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.40, .50), .010, .10, 5)
    for i in range(24):
        t = .30 + .70 * (i / 23) ** .8; p = main[0] + (main[-1] - main[0]) * t; a = r.uniform(0, 2 * np.pi); b = np.radians(r.uniform(8, 88)) * (1.05 - .55 * t); d = np.array([np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)])
        k = s.twig(p, d, r.uniform(.07, .20) * (1.1 - .5 * t), .004, .05, 2); f = r.uniform(0, 2 * np.pi); s.leaf(k[-1] - .05 * d, d, [np.cos(f), .3, np.sin(f)], .27 * r.uniform(.74, 1.16))
    return s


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


def larch_shoot(r):
    """Larix: thin yellow twigs that hang, and tufts of needles set along them like beads, with light between."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.78, .90), .006, .09, 8)
    def beads(P, gap, size):
        d = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); n = max(2, int(d / gap)); run = np.linspace(0, 1, len(P))
        for i in range(n): t = (i + .5) / n; q = np.array([np.interp(t, run, P[:, k]) for k in range(3)]); s.leaf(q, [r.normal() * .9, r.uniform(-.1, 1), r.normal() * .5], [r.normal() * .5, r.normal() * .4, 1], size * r.uniform(.7, 1.15))
    for i in range(1, 10):
        for q in (-1, 1):
            if r.random() < .22: continue
            t = i / 10; j = t * 8; p = main[int(j)] + (main[min(8, int(j) + 1)] - main[int(j)]) * (j % 1); a = np.radians(r.uniform(30, 62)); k = s.twig(p, [q * np.sin(a), np.cos(a), -.35 + r.normal() * .25], (.36 - .22 * t) * r.uniform(.55, 1.25), .0028, .12, 4); beads(k, .048, .088)
    beads(main, .055, .088); return s


def sugi_shoot(r):
    """Cryptomeria: tails of cords that hang and turn up at their ends, thick as a fox's brush."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.70, .84), .008, .08, 8)
    for i in range(1, 9):
        for q in (-1, 1, 0):
            if q == 0 and r.random() < .4: continue
            a = np.radians(r.uniform(18, 52)); L = (.40 - .030 * i) * r.uniform(.55, 1.15); k = s.twig(main[i - 1], [q * np.sin(a) + r.normal() * .1, np.cos(a), .35 if q == 0 else r.normal() * .3], L, .003, .09, 3)
            for j in (0, 1, 2, 3): d = unit(k[min(3, j + 1)] - k[max(0, j - 1)] + r.normal(size=3) * .02); s.leaf(k[j], d + [r.normal() * .22, 0, r.normal() * .2], [r.normal() * .5, r.normal() * .2, 1], .150 * r.uniform(.75, 1.1))
    s.leaf(main[-1], [0, 1, 0], [0, 0, 1], .17); s.leaf(main[-2], [.1, 1, 0], [.4, 0, 1], .16); return s


def olive_shoot(r):
    """Olea europaea: stiff whips with narrow leaves in crossed pairs, all pointing on along the twig."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.78, .88), .006, .09, 8)
    def pairs(P, first, gap, size):
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = first; k = 0
        while t < run[-1] + .001:
            q = np.array([np.interp(t, run, P[:, j]) for j in range(3)]); i = min(max(1, np.searchsorted(run, t)), len(P) - 1); d = unit(P[i] - P[i - 1]); side = unit(np.cross(d, [0, 0, 1.] if k % 2 else [.7, 0, .7])); k += 1
            for e in (-1, 1):
                if r.random() < .93: s.leaf(q, d * r.uniform(.75, 1.2) + side * e * r.uniform(.45, .95), [r.normal() * .5, r.normal() * .5, 1], size * r.uniform(.72, 1.15))
            t += gap * r.uniform(.8, 1.2)
        s.leaf(P[-1], unit(P[-1] - P[-2]), [r.normal() * .4, 0, 1], size * .8)
    for i in range(1, 8):
        for q in (-1, 1):
            if r.random() < .24: continue
            a = np.radians(r.uniform(24, 58)); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .45], (.42 - .036 * i) * r.uniform(.55, 1.2), .0032, .10, 5); pairs(k, .03, .034, .092)
    pairs(main, .10, .036, .092); return s


def gum_shoot(r):
    """Eucalyptus moluccana: thin arching twigs and long narrow leaves that hang with their edge to the sun, most of them in tassels at the ends."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.70, .82), .006, .15, 8)
    def tassel(P, first, gap, size):
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = first
        def hang(q, d, k): side = unit(np.cross(d, [.2, .1, 1.])); a = r.uniform(0, 2 * np.pi); s.leaf(q, d * r.uniform(.55, 1.3) + (side * np.cos(a) + np.cross(side, d) * np.sin(a)) * r.uniform(.25, .95), [r.normal() * .9, r.normal() * .4, .8], size * k * r.uniform(.68, 1.18))
        while t < run[-1]:
            q = np.array([np.interp(t, run, P[:, j]) for j in range(3)]); i = min(max(1, np.searchsorted(run, t)), len(P) - 1); hang(q, unit(P[i] - P[i - 1]), 1.); t += gap * r.uniform(.5, 1.6)
        for _ in range(4): hang(P[-1], unit(P[-1] - P[-2]), .92)
    for i in range(1, 8):
        for q in (-1, 1):
            if r.random() < .34: continue
            a = np.radians(r.uniform(24, 62)); L = (.46 - .036 * i) * r.uniform(.45, 1.2); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .5], L, .0030, .16, 5); tassel(k, L * .34, .030, .128)
    tassel(main, .34, .034, .132); return s


def cypress_shoot(r):
    """Cupressus sempervirens: a dense plume of cords, every branch laid up against the next."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.74, .84), .008, .06, 8)
    for i in range(1, 9):
        for q in (-1, 1, 0):
            a = np.radians(r.uniform(12, 40)); L = (.46 - .036 * i) * r.uniform(.6, 1.15); k = s.twig(main[i - 1], [q * np.sin(a) + r.normal() * .1, np.cos(a), .35 if q == 0 else r.normal() * .3], L, .003, .07, 3)
            for j in (0, 1, 2, 3): d = unit(k[min(3, j + 1)] - k[max(0, j - 1)] + r.normal(size=3) * .02); s.leaf(k[j], d + [r.normal() * .22, 0, r.normal() * .2], [r.normal() * .5, r.normal() * .2, 1], .185 * r.uniform(.75, 1.1))
    s.leaf(main[-1], [0, 1, 0], [0, 0, 1], .20); s.leaf(main[-2], [.1, 1, 0], [.4, 0, 1], .19); return s


def cushion_shoot(r):
    """An old cypress from twenty paces: not feathers but cushions. Short plumes, none longer than a finger, stand in all
    directions along many small twigs, and between them one sees into the dark."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.66, .80), .008, .12, 10)
    for i in range(1, 11):
        for q in (-1, 1, -.45, .45):
            if r.random() < .12: continue
            a = np.radians(r.uniform(16, 64)); L = (.42 - .030 * i) * r.uniform(.5, 1.2); k = s.twig(main[i - 1], [q * np.sin(a) + r.normal() * .1, np.cos(a), r.normal() * .4], L, .003, .10, 4)
            for j in range(5):
                d = unit(k[min(4, j + 1)] - k[max(0, j - 1)] + r.normal(size=3) * .02)
                for g in (-1, 1): s.leaf(k[j], d + [g * .55 + r.normal() * .2, 0, r.normal() * .35], [r.normal() * .5, r.normal() * .3, 1], .092 * r.uniform(.7, 1.3))
            s.leaf(k[-1], [q * .3, 1, 0], [r.normal() * .3, 0, 1], .10)
    s.leaf(main[-1], [0, 1, 0], [0, 0, 1], .11); return s


def cord_shoot(r):
    """The same from a hundred paces: half as many cords, each a little stouter, so that a skin of thousands of them can be drawn."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.70, .84), .008, .12, 8)
    for i in range(1, 8):
        for q in (-1, 1, r.normal() * .5):
            if r.random() < .10: continue
            a = np.radians(r.uniform(14, 56)); L = (.42 - .036 * i) * r.uniform(.5, 1.2); k = s.twig(main[i - 1], [q * np.sin(a) + r.normal() * .1, np.cos(a), r.normal() * .4], L, .003, .10, 3)
            for j in range(4):
                d = unit(k[min(3, j + 1)] - k[max(0, j - 1)] + r.normal(size=3) * .02)
                for g in (-1, 1): s.leaf(k[j], d + [g * .5 + r.normal() * .2, 0, r.normal() * .35], [r.normal() * .5, r.normal() * .3, 1], .122 * r.uniform(.7, 1.3))
    s.leaf(main[-1], [0, 1, 0], [0, 0, 1], .13); return s


def bunch_shoot(r):
    """What the old cypresses of Rome are made of from ten steps away (photographs 101, 2171 and 2759): seven or eight tufts, each no larger than a
    hand and pointed, one over the other round one dark place. Those in front look at whoever looks, those at the rim out to the sides, all of them up."""
    s = Shoot(r); m = 8; turn = r.random() * 6
    for i in range(m):
        t = np.sqrt((i + .45) / m) * r.uniform(.88, 1.12); a = i * 2.39996 + turn + r.normal() * .25; x, y = np.sin(a) * t, np.cos(a) * t; front = np.sqrt(max(.04, 1 - .92 * t * t)); base = np.array([x * .31, .36 + y * .29, -.22 + .26 * front]); out = unit([x * .80, .85 + y * .45, front * .60]); big = r.uniform(.82, 1.18)
        for h in range(7):
            b_ = h * 2.39996 + r.random(); w_ = np.sqrt((h + .3) / 7) * .85; u1 = unit(np.cross(out, [.1, 0, 1.])); u2 = np.cross(out, u1); d = unit(out + (u1 * np.cos(b_) + u2 * np.sin(b_)) * w_); L = big * r.uniform(.17, .24) * (1.25 - .45 * w_); k = s.twig(base + d * .015, d, L, .004, .14, 5); side = unit(np.cross(d, [0, 0, 1.]) + 1e-6); up = unit(np.cross(side, d))
            for j in range(1, 6):
                e = unit(k[min(5, j + 1)] - k[j - 1])
                for q in (-1, 1, r.normal() * .6):
                    b = np.radians(r.uniform(20, 52)); v = unit(e * np.cos(b) + side * q * np.sin(b) + up * r.normal() * .40); w = s.twig(k[j], v, L * (.44 - .052 * j) * r.uniform(.6, 1.25), .002, .12, 2)
                    for z in (1, 2): s.leaf(w[z - 1], v + [r.normal() * .22, r.normal() * .22, 0], [r.normal() * .5, r.normal() * .5, 1], .060 * r.uniform(.75, 1.25))
            s.leaf(k[-1], e, [0, 0, 1], .066)
    return s


def sprig_shoot(r):
    """The same trees looked at again beside photographs 101 and 2171: no tuft is round. Two dozen small pointed sprigs, long and short, stand up out of
    three places one above the other, each feathered down to its foot and ragged at its rim, and between two of them it is dark."""
    s = Shoot(r); m = 24
    for i in range(m):
        t = i % 3; a = np.clip((i // 3 / 7 - .5) * 1.4 + r.normal() * .13, -.78, .78); L = r.uniform(.20, .36) * (1 - .34 * abs(a)); d = unit([np.sin(a), np.cos(a), .18 + r.normal() * .30])
        main = s.twig([np.sin(a) * (.12 + .12 * t) + r.normal() * .035, .03 + .21 * t * np.cos(a) + r.random() * .10, -.24 + .44 * r.random()], d, L, .004, .15, 6)
        for j in range(1, 7):
            e = unit(main[min(6, j + 1)] - main[j - 1]); side = unit(np.cross(e, [0, 0, 1.]) + 1e-6); up = unit(np.cross(side, e))
            for q in (-1, 1, r.normal() * .7, r.normal() * .5):
                if r.random() < .08: continue
                b = np.radians(r.uniform(18, 48)); v = unit(e * np.cos(b) + side * q * np.sin(b) + up * r.normal() * .45); w = s.twig(main[j], v, L * (.34 - .036 * j) * r.uniform(.45, 1.35), .0016, .14, 2)
                for z in (1, 2): s.leaf(w[z - 1], v + [r.normal() * .22, r.normal() * .22, 0], [r.normal() * .5, r.normal() * .5, 1], .054 * r.uniform(.7, 1.3))
        s.leaf(main[-1], e, [0, 0, 1], .046)
    return s


def plume_shoot(r):
    """A Monterey cypress: a brush that points up and out. Its side twigs lie close to it and are themselves feathered to the end, so that from
    across a lawn the crown is made of dark tufts and not of leaves."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.84, .98), .008, .10, 11)
    for i in range(1, 12):
        for q in (-1, 1, -.4, .4):
            if r.random() < .10: continue
            a = np.radians(r.uniform(12, 40)); L = (.44 - .028 * i) * r.uniform(.55, 1.2); k = s.twig(main[i - 1], [q * np.sin(a) + r.normal() * .06, np.cos(a), r.normal() * .32], L, .003, .08, 4)
            for j in range(5):
                d = unit(k[min(4, j + 1)] - k[max(0, j - 1)] + r.normal(size=3) * .02)
                for g in (-1, 1): s.leaf(k[j], d + [g * .42 + r.normal() * .14, .10, r.normal() * .3], [r.normal() * .5, r.normal() * .3, 1], .086 * r.uniform(.7, 1.3))
            s.leaf(k[-1], [q * .2, 1, 0], [r.normal() * .3, 0, 1], .10)
    s.leaf(main[-1], [0, 1, 0], [0, 0, 1], .11); return s


def feather_shoot(r):
    """The same tree as one sees it from twenty paces: no egg of leaves but an open fan. Few long side twigs, each a thin feather with a
    pointed end, and the sky between them, so that also the small copies of the picture keep a torn edge."""
    s = Shoot(r); main = s.twig([0, 0, 0], [r.normal() * .10, 1, 0], r.uniform(.66, .76), .007, .18, 11)
    def plume(k, size, side):
        n = len(k)
        for j in range(1, n):
            d = unit(k[j] - k[j - 1])
            for g in (-1, 1):
                if r.random() < .16: continue
                e = unit(d + np.array([-d[1], d[0], 0]) * g * r.uniform(.35, .75) + r.normal(size=3) * .10); s.leaf(k[j - 1] + (k[j] - k[j - 1]) * r.random(), e, [r.normal() * .4, r.normal() * .3, 1], size * (1.05 - .45 * j / n) * r.uniform(.7, 1.3))
        s.leaf(k[-2], unit(k[-1] - k[-2]), [side * .2, 0, 1], size * 1.25)
    q = 1 if r.random() < .5 else -1
    for i in range(1, 11):
        q = -q
        for turn in (1,) if r.random() < .45 else (1, -.5):
            a = np.radians(r.uniform(38, 74)) * (1 - .030 * i); L = (.46 - .022 * i) * r.uniform(.55, 1.2) * (.6 if turn < 0 else 1); d = np.array([q * turn * np.sin(a), np.cos(a), r.normal() * .22])
            k = s.twig(main[i - 1] + (main[i] - main[i - 1]) * r.random(), d, L, .003, .14, 6); plume(k, .078, q)
            if L > .26: e = unit(k[3] - k[1] + np.array([-q * turn * .7, .35, r.normal() * .2])); plume(s.twig(k[2], e, L * r.uniform(.45, .65), .002, .10, 5), .070, q)
    plume(main[5:], .082, 0); return s


def giant_shoot(r):
    """A tree of the canopy: stout twigs, long leathery leaves in whorls at their ends, the youngest upright and pale."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.60, .72), .010, .16, 6)
    def whorl(p, d, n, size):
        side = unit(np.cross(d, [0, 0, 1.])); up = np.array([0, 0, 1.])
        for i in range(n): a = (i + r.random() * .5) / n * 2 * np.pi; t = r.uniform(.55, 1.75); e = d * np.cos(t) + (side * np.cos(a) + up * np.sin(a) * .5) * np.sin(t) + [0, -.18, 0]; s.leaf(p, e, up + r.normal(size=3) * .35 - .2 * d, size * r.uniform(.65, 1.12))
    for i in range(1, 6):
        for q in ((-1, 1) if i < 4 else (1 if i % 2 else -1,)): a = np.radians(r.uniform(38, 72)); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.uniform(-.4, .4)], (.36 - .04 * i) * r.uniform(.6, 1.2), .006, .16, 3); whorl(k[-1], unit(k[-1] - k[-2]), r.integers(6, 10), .128); whorl(k[1], unit(k[1] - k[0]), r.integers(3, 6), .112)
    whorl(main[-1], unit(main[-1] - main[-2]), 9, .135); whorl(main[2], np.array([0, .6, .8]), 5, .12); whorl(main[4], np.array([.3, .6, -.6]), 5, .12); return s


def cecropia_shoot(r):
    """Embauba: a few leaves like open hands at the end of a bare bough, each of nine lobes round its stalk, white below."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], .42, .016, .06, 3)
    for i in range(7):
        a = i * 2.4 + r.random(); el = r.uniform(.1, 1.0); d = unit([np.cos(a) * np.cos(el), np.sin(el) * .9 + .1, np.sin(a) * np.cos(el) * .8]); hub = s.twig(main[-1], d, r.uniform(.18, .34), .005, .05, 2)[-1]; n = unit([d[0] * .5, .6, .75 + r.normal() * .2]); X = unit(np.cross(n, [0, 1., .2])); Y = np.cross(n, X); size = r.uniform(.17, .25)
        for k in range(9): b = (k + .5) / 9 * 5.4 - 2.7 + a; s.leaf(hub, X * np.sin(b) + Y * np.cos(b) - n * .22, n, size * (1 - .22 * abs(k - 4) / 4))
    return s


def glory_shoot(r):
    """Quaresmeira: ribbed leaves in crossed pairs, and at the end of every twig a loose bunch of wide purple flowers."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.68, .80), .007, .10, 7)
    def end(p, d, n):
        for _ in range(n): f = unit(d * .7 + r.normal(size=3) * .75 + [0, .1, .35]); at = p + f * r.uniform(.02, .10); u = unit(np.cross(f, r.normal(size=3))); w = .078 * r.uniform(.8, 1.2); s.leaves.append((at - u * w * .5, u, f, w, int(r.integers(8, 16))))
    for i in range(1, 7):
        for q in (-1, 1):
            a = np.radians(r.uniform(32, 60)); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .4], (.40 - .04 * i) * r.uniform(.6, 1.2), .004, .10, 4)
            for j in (1, 2, 3): e = unit(k[j] - k[j - 1]); side = unit(np.cross(e, [0, 0, 1.])); [s.leaves.append((k[j], unit(side * z + e * .7), np.array([r.normal() * .4, r.normal() * .3, 1]), .115 * r.uniform(.7, 1.1), int(r.integers(0, 8)))) for z in (-1, 1)]
            end(k[-1], unit(k[-1] - k[-2]), r.integers(0, 4))
    end(main[-1], np.array([0, 1., 0]), r.integers(2, 6)); return s


def azalea_shoot(r, rich=.62):
    """Azalea: a fan of short twigs, each with a whorl of small leaves at its end and out of its middle, on most of them, a round truss of open flowers."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.58, .70), .010, .14, 6)
    def end(p, d, full):
        d = unit(d); side = unit(np.cross(d, [.1, .2, 1.])); up = np.cross(side, d); a0 = r.random() * 6
        for i in range(7): a = a0 + i * .9 + r.normal() * .2; o = side * np.cos(a) + up * np.sin(a); s.leaves.append((p - d * r.uniform(0, .03), unit(o + d * r.uniform(.15, .7)), unit(d + o * -.4 + r.normal(size=3) * .25), .125 * r.uniform(.7, 1.15), int(r.integers(0, 8))))
        if r.random() > full: return
        for i in range(r.integers(4, 8)): a = a0 + i * 2.39996; o = side * np.cos(a) + up * np.sin(a); f = unit(d * r.uniform(.35, 1.1) + o * .8 + r.normal(size=3) * .15); at = p + d * .035 + f * r.uniform(.045, .070); u = unit(np.cross(f, r.normal(size=3))); w = .115 * r.uniform(.82, 1.12); s.leaves.append((at - u * w * .5, u, f, w, int(r.integers(8, 16))))
    for i in range(1, 6):
        for q in (-1, 1):
            if r.random() < .12: continue
            a = np.radians(r.uniform(28, 66)); k = s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .5], (.36 - .035 * i) * r.uniform(.6, 1.2), .005, .14, 4); end(k[-1], k[-1] - k[-2], rich)
            if r.random() < .55: m = s.twig(k[2], [q * r.uniform(-.4, 1.), .8, r.normal() * .8], .15 * r.uniform(.6, 1.2), .0035, .12, 3); end(m[-1], m[-1] - m[-2], rich * .8)
            j = k[1]; s.leaves.append((j, unit([q, .4, r.normal() * .5]), np.array([r.normal() * .4, r.normal() * .3, 1]), .115 * r.uniform(.7, 1.1), int(r.integers(0, 8))))
    end(main[-1], np.array([0, 1., .1]), rich); return s


def snow_shoot(r): return azalea_shoot(r, .42)


def palm_shoot(r):
    """Syagrus: leaflets leave the rib in bunches, each in its own plane. They are long, soft and split at the end, and hang."""
    s = Shoot(r)
    for i in range(7): a = r.normal() * .34; s.leaf([r.normal() * .02, 0, 0], [np.sin(a), np.cos(a), r.normal() * .3], [r.normal() * .7, 0, 1], r.uniform(.62, .94))
    return s


def bromeliad_shoot(r):
    """A guest on the bough: a funnel of stiff straps, red at its heart."""
    s = Shoot(r)
    for i in range(20): a = r.uniform(-1.35, 1.35); s.leaf([.06 * np.sin(a), .02, r.normal() * .02], [np.sin(a), np.cos(a) * .9 + .1, r.normal() * .35], [0, -.3, 1], r.uniform(.40, .74) * (1 - .25 * abs(a) / 1.35))
    return s


def climber_shoot(r):
    """Philodendron on a trunk: large hearts that hang one over the other."""
    s = Shoot(r); s.twig([0, 0, 0], [0, 1, 0], .8, .010, .1, 4)
    for i in range(11): y = .10 + .070 * i; q = 1 if i % 2 else -1; s.leaf([q * r.uniform(.02, .12), y + .10, .02 + r.random() * .05], [q * r.uniform(.2, .9), -.75, r.uniform(0, .3)], [r.normal() * .3, .25, 1], r.uniform(.22, .36))
    return s


def hazel_shoot(r):
    """Hazel, dogwood, spicebush, alder: whips with broad leaves left and right, each on its own stalk and hanging a little."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.76, .86), .011, .13, 8)
    def ranks(P, size, first=1):
        for i in range(first, len(P)): d = unit(P[min(i + 1, len(P) - 1)] - P[i - 1]); side = unit(np.cross(d, [0, 0, 1.])) * (1 if i % 2 else -1); s.leaf(P[i] + side * .02, side * r.uniform(.7, 1.1) + d * r.uniform(.2, .7) + [0, 0, r.normal() * .35], [r.normal() * .45, r.normal() * .45, 1], size * r.uniform(.60, 1.15))
        s.leaf(P[-1], unit(P[-1] - P[-2]), [r.normal() * .4, r.normal() * .4, 1], size * .8)
    for i in range(1, 7):
        if r.random() < .22: continue
        q = 1 if i % 2 else -1; a = np.radians(r.uniform(30, 62)); ranks(s.twig(main[i], [q * np.sin(a), np.cos(a), r.normal() * .4], (.46 - .045 * i) * r.uniform(.6, 1.2), .006, .14, 4), .185)
    ranks(main, .20, 2); return s


def briar_shoot(r):
    """Bramble and wild rose: a leaf of five leaflets on a stalk at every bud. A flower takes the place of a leaflet here and there."""
    s = Shoot(r); main = s.twig([0, 0, 0], [0, 1, 0], r.uniform(.78, .88), .009, .12, 9)
    def frond(at, d, size):
        k = s.twig(at, d, size * 1.9, .0028, .10, 3); e = unit(k[-1] - k[0]); side = unit(np.cross(e, [0, 0, 1.] if abs(e[2]) < .9 else [1., 0, 0])); face = [r.normal() * .4, r.normal() * .4, 1]
        s.leaf(k[-1], e, face, size * 1.12)
        for j, q in ((2, 1), (2, -1), (1, 1), (1, -1)): s.leaf(k[j], side * q + e * r.uniform(.3, .7), face, size * r.uniform(.75, 1.0) * (1 if j == 2 else .82))
    for i in range(1, 9):
        for q in (1, -1):
            if r.random() < .34: continue
            a = np.radians(r.uniform(35, 80)); frond(main[i], [q * np.sin(a), np.cos(a), r.normal() * .6], .105 * r.uniform(.7, 1.15))
    frond(main[-1], [0, 1, .1], .10); return s


def dressed(s, sheets, shapes, bark_, fine):
    """The shoot as surfaces: every leaf a bent, folded blade. Also the place and area of each leaf."""
    n = len(s.leaves); u, v = np.meshgrid([-1., 0, 1], [0, .45, 1.]); u, v = u.ravel(), v.ravel(); V, N, U = np.zeros((n, 9, 3)), np.zeros((n, 9, 3)), np.zeros((n, 9, 2)); C, A = np.zeros((n, 3)), np.zeros(n); r = np.random.default_rng(n)
    for i, (p, d, face, size, k) in enumerate(s.leaves):
        wide, foot, share = shapes[k]; X = unit(np.cross(d, face)); Z = np.cross(X, d); w = size * wide; fold = r.uniform(.05, .28); bend = r.uniform(.02, .30); x = (u * .5 + .5 - foot) * w
        V[i] = p + X * x[:, None] + d * (v * size)[:, None] + Z * ((abs(u) * fold * w * .5 - bend * size * v ** 2))[:, None]; N[i] = unit(Z - X * (u * fold)[:, None] + d * (2 * bend * v)[:, None]); U[i] = np.stack([(k % 4 + np.clip(u * .5 + .5, .01, .99)) / 4, (k // 4 + np.clip(1 - v, .01, .99)) / 4], 1); C[i] = V[i].mean(0); A[i] = size * w * share
    q = np.array([[0, 1, 3], [1, 4, 3], [1, 2, 4], [2, 5, 4], [3, 4, 6], [4, 7, 6], [4, 5, 7], [5, 8, 7]]); F = (np.arange(n)[:, None, None] * 9 + q[None]).reshape(-1, 3)
    tw = s.twigs
    if not fine and n > 700:                                                      # a whole tuft, drawn six thousand times over: every other blade, half as large again and flat
        o = np.arange(n) % 2 == 0; M = V[o].mean(1, keepdims=True); V[o] = M + (V[o] - M) * 1.42; q2 = np.array([[0, 2, 6], [2, 8, 6]]); F = (np.flatnonzero(o)[:, None, None] * 9 + q2[None]).reshape(-1, 3); tw = tw[::19]
    out = [dict(v=V.reshape(-1, 3).astype('f4'), n=N.reshape(-1, 3).astype('f4'), uv=U.reshape(-1, 2).astype('f4'), f=F.astype('i4'), tex=sheets[0 if fine else 1], leaf=True)]; t = Tree()
    if not fine and n > 700:                                                      # and what lies between two plumes lies in their shade
        from scipy.spatial import cKDTree
        near_ = cKDTree(C[:, :2]).query_ball_point(C[:, :2], .085); hid = np.array([np.mean(C[q, 2] > C[i, 2] + .035) for i, q in enumerate(near_)])[o]; out = []
        for lo_, hi_, k in ((-1, .22, 1.30), (.22, .55, .80), (.55, 2, .30)): b = np.repeat((hid >= lo_) & (hid < hi_), 2); out.append(dict(v=V.reshape(-1, 3).astype('f4'), n=N.reshape(-1, 3).astype('f4'), uv=U.reshape(-1, 2).astype('f4'), f=F[b].astype('i4'), tex=np.dstack([sheets[1][..., :3] * k, sheets[1][..., 3:]]).astype('f4'), leaf=True))
    for P, w in tw: t.limb(P, w, bark_, 5 if fine else 3, .3)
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
        X[0] = [0, -.4, 0]; D[0] = [0, 1, 0]; n = 1; H, W = g['height'], g['width']; lead = g['lead'] * H; lean = np.array(g.get('lean', (0, 0))); np.random.seed(seed); self.dry = []
        nb_seed(seed); n = walk(X, par, D, L, n, 0, np.array([lean[0] * .3, g['bole'], lean[1] * .3]), .25, g['crook'] * .25, .8); foot = n
        if lead > g['bole']: n = walk(X, par, D, L, n, n - 1, np.array([lean[0], lead, lean[1]]), .25, g['crook'] * .8, .6)
        shut[:n] = X[:n, 1] < g['bole'] * .86
        if 'tiers' in g:                                                             # boughs with a course of their own, twigs along their whole length
            P, Q, S, B, c = [], [], [], [], np.array([lean[0], g['low'] + (H - g['low']) * g['belly'], lean[1]]); side_ = lambda e: np.array([-e[2], 0, e[0]])
            if g['tiers'] == 'whorls':                                               # a conifer: from the leader outwards, shorter with every year, down and then up again at the end
                a = r.random() * 6; y = g['low']; ways = []
                if 'fork' in g:                                                      # the leader froze once, and two boughs have taken its place
                    j = int(np.argmin(np.abs(X[:n, 1] - g['fork'] * H))); f = r.random() * 6; e = np.array([np.cos(f), 0, np.sin(f)]) * W * .085
                    for q, h in ((-1, .90), (.75, .985)): m = walk(X, par, D, L, n, j, X[j] + e * q + [0, (h - g['fork']) * H * .30, 0], .25, g['crook'], .5); n = walk(X, par, D, L, m, m - 1, np.array([X[j][0] + e[0] * q * 1.25, h * H, X[j][2] + e[2] * q * 1.25]), .25, g['crook'], .5)
                stem = n
                if 'dead' in g:                                                      # below the crown the boughs have died in the shade, and their sticks are still there
                    many, down = g['dead']
                    for y_ in r.uniform(down, g['low'] + 1.2, many): f = r.random() * 6.28; l = W / 2 * r.uniform(.22, .72); j = int(np.argmin(np.abs(X[:foot + 200, 1] - y_))); e = np.array([np.cos(f), 0, np.sin(f)]); k = walk(X, par, D, L, n, j, X[j] + e * l * .6 + [0, -l * .10, 0], .25, .10, .2); n = walk(X, par, D, L, k, k - 1, X[j] + e * l + [r.normal() * .2, -l * r.uniform(.18, .42), r.normal() * .2], .25, .16, .2); self.dry.append(n - 1)
                worst = r.random() * 6.28; own = g.get('side', 0)
                while y < H * g.get('stop', .975): u = (H - y) / (H - min(g['low'], H * .12)); a += 2.39996 + r.normal() * .35; ways.append((a, y + r.normal() * .07, W / 2 * min(1., 1.06 * u ** g['cone']) * (1 - .30 * np.clip((u - .84) / .16, 0, 1)) * r.uniform(1 - g['ragged'], 1.05), u)); y += (H - g['low']) / g['boughs'] * 5 * r.uniform(.75, 1.25) * (.45 + .75 * u) if len(ways) % 5 == 0 else 0
                if own:                                                              # no two sides alike: a neighbour has shaded one, snow has broken single boughs, a whole year is thin
                    ways = [(a, y, l * (1 + own * np.cos(a - worst - y * .10)) * (r.uniform(.30, .68) if r.random() < g['short'] else 1.), u) for a, y, l, u in ways]; lost = [k for k in range(len(ways) // 5 + 1) if r.random() < g['miss']]; ways = [w for i, w in enumerate(ways) if i // 5 not in lost or r.random() < .30 or w[3] < .12]
                for i, (a, y, l, u) in enumerate(ways):
                    e = np.array([np.cos(a), 0, np.sin(a)]); j = int(r.choice(near_)) if 'fork' in g and len(near_ := np.flatnonzero(np.abs(X[:stem, 1] - y) < .14)) else int(np.argmin(np.abs(X[:stem, 1] - y))); b = X[j].copy(); drop = g['drop'] * u ** .5
                    way = lambda t: b + e * l * t + np.array([0, l * (-drop * np.sin(min(1., t * 1.25) * np.pi / 2) + .34 * max(0., t - .62) ** 1.3 + (1 - u) ** 3 * .9 * t), 0]); last = j
                    for t in (.4, .75, 1.): n = walk(X, par, D, L, n, last, way(t), .25, g['crook'], .2); last = n - 1
                    P.append(way(1.)); k = max(g.get('least', 2), int(round(l / g['gap'])))
                    for t in (np.arange(k) + .55) / k:
                        for q in (-1, 1): fan = (.12 + .36 * l * (1.02 - t)) * r.uniform(.25, 1.0) * min(1., .4 + t * 2) * g.get('narrow', 1.); Q.append(way(t) + side_(e) * q * fan + e * fan * .45 + np.array([0, -.10 - .22 * fan + r.normal() * .05, 0])); S.append(g['clump']); B.append(i)
            elif g['tiers'] == 'flame':                                              # a cypress: every bough turns up at once and lies against the stem
                stem = n; lump = r.random(4) * 6; N = g['boughs']
                for i in range(N):
                    u = (i + r.random()) / N; y0 = g['low'] + (H * .955 - g['low']) * u; a = i * 2.39996 + r.normal() * .3; full = min(1., .55 + 3.6 * u) * (1.02 - u) ** g.get('taper', .52) * (1 + .13 * np.sin(a * 2 + y0 * .9 + lump[0]) + .10 * np.sin(a * 3 - y0 * 1.7 + lump[1])) * r.uniform(1 - g['ragged'], 1.08); R_ = W / 2 * full * (.80 if 'hull' in g else 1); e = np.array([np.cos(a), 0, np.sin(a)]); l = (1.5 + 1.5 * (1 - u)) * r.uniform(.7, 1.15); l = min(l, H - y0 - .1)
                    if g.get('point'): l = min(l, (H - y0) * r.uniform(.45, 1.)); R_ *= min(1., max(.10, (1.02 - (y0 + l * .9 - g['low']) / (H - g['low'])) / g['point'])) ** .75   # not every bough reaches the top, and what does lies close to the leader
                    b = X[int(np.argmin(np.abs(X[:stem, 1] - y0)))].copy(); last = int(np.argmin(np.abs(X[:stem, 1] - y0))); way = lambda t: b + e * R_ * min(1., t * 1.5) ** .75 + np.array([0, l * t ** 1.15, 0])
                    for t in (.33, .66, 1.): n = walk(X, par, D, L, n, last, way(t), .25, g['crook'], .2); last = n - 1
                    P.append(way(1.))
                    for t in np.linspace(.22, 1.05, max(3, int(round(l / g['gap'])))): Q.append(way(t) + side_(e) * r.normal() * .16 * full + e * .02); S.append(g['clump']); B.append(i)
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
        if 'spire' in g:                                                             # a birch runs out in a thin, open tip: small sprays up the leader instead of one pad on top
            from_, many_ = g['spire']; y1 = g['low'] + (H - g['low']) * from_; keep = P[:, 1] < y1 - .1; P, size = P[keep], size[keep]; a = r.random() * 6; add, own_ = [], []
            for i in range(many_): u = (i + r.random() * .9) / many_; a += 2.39996 + r.normal() * .4; w_ = (W / 2 * (1 - g['taper'] * .8) * (1 - u) ** .85 + .12) * r.uniform(.45, 1.12); s_ = g['bough'] * (.80 - .52 * u) * r.uniform(.75, 1.25); add.append([lean[0] + np.cos(a) * max(.05, w_ - s_ * .7), y1 + (H - .25 - y1) * u - s_ * .2, lean[1] + np.sin(a) * max(.05, w_ - s_ * .7)]); own_.append(s_)
            P = np.r_[P, np.array(add)]; size = np.r_[size, np.array(own_)]; order = np.argsort(np.linalg.norm(P - X[foot], axis=1)); P, size = P[order], size[order]
        if 'umbrella' in g:                                                          # a stone pine: pads side by side on a dome, evenly by its surface, the last ones under its rim
            sharp, side_, over, inner = g['umbrella']; N = g['boughs']; t = np.linspace(0, np.pi / 2 + over, 300); rho = np.sin(np.minimum(t, np.pi / 2)) ** side_ * np.where(t > np.pi / 2, 1 - .35 * (t - np.pi / 2) / max(over, 1e-6), 1); y = np.sign(np.cos(t)) * np.abs(np.cos(t)) ** sharp; h = H - g['low']; run = np.r_[0, np.cumsum(np.hypot(np.diff(rho * W / 2), np.diff(y * h)) * (rho[1:] + rho[:-1]) + 1e-4)]; at = np.interp((np.arange(N) + r.uniform(.2, .8, N)) / N, run / run[-1], t)
            a = np.arange(N) * 2.39996 + r.normal(size=N) * .22; own = r.random(3) * 6.28; size = g['bough'] * r.uniform(.68, 1.30, N) * np.where(at > 1.35, .82, 1.); wide = 1 + g['ragged'] * (.8 * np.sin(a + own[0]) + .6 * np.sin(2 * a + own[1]) + .4 * np.sin(3 * a + own[2])); R_ = np.interp(at, t, rho) * (W / 2 * wide - size * .55); lift = 1 + g['ragged'] * .6 * np.sin(2 * a + own[1] + 1)
            P = np.stack([lean[0] + np.cos(a) * R_, g['low'] + np.interp(at, t, y) * (h * lift - size * .5) + r.normal(size=N) * .12, lean[1] + np.sin(a) * R_], 1); deep_ = r.random(N) < inner; P[deep_] = np.array([lean[0], g['low'], lean[1]]) + (P[deep_] - [lean[0], g['low'], lean[1]]) * r.uniform([.35, .30, .35], [.80, .72, .80], (deep_.sum(), 3)); keep = r.random(N) > g['holes']; P, size = P[keep], size[keep]; order = np.argsort(np.linalg.norm(P - X[foot], axis=1)); P, size = P[order], size[order]
        if 'storeys' in g:                                                           # a gum: each bough carries a cushion of its own, and one sees through between them
            P, size, a = [], [], r.random() * 6
            for h, out_, m, k in g['storeys']:
                for i in range(m): a += 2 * np.pi / m * r.uniform(.70, 1.30); s_ = g['bough'] * k * r.uniform(.72, 1.28); l = max(.2, W / 2 * out_ * r.uniform(.68, 1.08) - s_ * .8); y = min(H * h + r.normal() * H * g.get('stray', .035), H - s_ * .7); P.append([lean[0] * y / H + np.cos(a) * l, y, lean[1] * y / H + np.sin(a) * l]); size.append(s_)
                a += 1.1
            P, size = np.array(P), np.array(size); order = np.argsort(P[:, 1]); P, size = P[order], size[order]
        self.feathers = None
        if 'fan' in g:                                                               # an old cypress by the sea: limbs go up and outwards from a low fork, bend over at the end, and carry narrow plumes that point where the limb goes
            many, start_, gap_, (e0, e1) = g['fan']; up = g.get('climb', 1.); base = X[n - 1].copy() if lead <= g['bole'] else X[foot - 1].copy(); P, size, F = [], [], []; a = r.random() * 6; own = r.random(3) * 6.28
            for i in range(many):
                a += 2.39996 + r.normal() * .25; el = np.radians(e0 + (e1 - e0) * ((i * .7549 + .3) % 1) ** .9 + r.normal() * 4); wide = 1 + g['ragged'] * (.5 * np.sin(a + own[0]) + .4 * np.sin(2 * a + own[1])); far = r.uniform(1 - g['ragged'] * .6, 1.04)
                E = base + np.array([np.cos(a) * np.cos(el) ** .85 * W / 2 * wide, (H - base[1]) * np.sin(el) ** .72, np.sin(a) * np.cos(el) ** .85 * W / 2 * wide]) * far + np.array([lean[0], 0, lean[1]]) * np.sin(el); C = base + (E - base) * [.42, 0, .42] + np.array([0, (E[1] - base[1]) * .74, 0]); way = lambda t: base * (1 - t) ** 2 + C * 2 * t * (1 - t) + E * t * t; k = foot - 1
                knots = []
                for t in (.25, .5, .75, .97): n = walk(X, par, D, L, n, k, way(t), .25, g['crook'], .5); k = n - 1; knots.append(k)
                l = np.linalg.norm(E - base); t = start_ + r.uniform(0, .1); q = 1
                arm, step_ = g.get('arm', (2.6, .72)); stops = [(t_, k_) for t_, k_ in zip((.25, .5, .75, .97), knots)]
                while t < 1.0:                                                       # side boughs, now left now right, each with plumes to both sides and one at its end
                    T_ = unit(way(t + .02) - way(t - .02)); side_ = unit(np.cross(T_, [0, 1, 0]) + r.normal(size=3) * .22); q = -q; d = unit(T_ * r.uniform(.5, .95) + side_ * q * r.uniform(.55, 1.15) + np.array([0, r.uniform(-.12, .34) * up - .05 * (1 - up), 0])); long = arm * r.uniform(.45, 1.2) * (1.15 - .62 * t); o = way(t); up_ = np.array([0, r.uniform(.05, .30) * up - .06 * (1 - up), 0]) * long
                    twig_ = lambda v: o + d * long * v + up_ * v * v; k = min(stops, key=lambda c: abs(c[0] - t))[1]; n = walk(X, par, D, L, n, k, twig_(.95), .25, g['crook'], .4); w_ = -1 if r.random() < .5 else 1; v = r.uniform(.15, .4)
                    while v < 1.: e_ = unit(d + np.array([0, .25 * up, 0])); f_ = unit(e_ * .9 + unit(np.cross(e_, [0, 1, 0]) + r.normal(size=3) * .3) * w_ * r.uniform(.4, .95) + np.array([0, r.uniform(-.05, .5) * up - .06 * (1 - up), 0])); s_ = g['bough'] * r.uniform(.6, 1.2) * (1.12 - .3 * v); P.append(twig_(v) + f_ * s_ * .75); size.append(s_); F.append(f_); w_ = -w_; v += step_ / long * r.uniform(.6, 1.4)
                    e_ = unit(d + np.array([0, r.uniform(.1, .5) * up, 0])); s_ = g['bough'] * r.uniform(.9, 1.35); P.append(twig_(1.) + e_ * s_ * .5); size.append(s_); F.append(e_); t += gap_ / l * r.uniform(.55, 1.45)
                P.append(way(1.) + T_ * g['bough'] * .5); size.append(g['bough'] * r.uniform(1., 1.4)); F.append(unit(T_ + [0, .25, 0]))
            P, size, F = np.array(P), np.array(size), np.array(F); keep = r.random(len(P)) > g['holes']; P, size, F = P[keep], size[keep], F[keep]; order = np.argsort(np.linalg.norm(P - X[foot - 1], axis=1)); P, size, F = P[order], size[order], F[order]; self.feathers = F
        if g.get('heart'): e = ball(g['heart'], r, -.2) * [W * .22, H * .16, W * .22] + c; P = np.r_[P, e]; size = np.r_[size, np.full(len(e), g['bough'] * .8)]
        n, _ = reach(X, par, D, L, shut, n, P, .25, g['crook'], g['way'], np.radians(g['rise']), g['firm'], .35, seed + 1)
        # Clumps sit on the outside of a bough, twigs in the clumps. What lies between stays open.
        out = unit(P - c * [1, .7, 1]); Q, S, B = [], [], []
        for i, (p, s) in enumerate(zip(P, size)):
            if self.feathers is not None: q = np.linspace(-.7, .75, max(3, int(g['clumps']))); Q.append(p + self.feathers[i] * (q * s)[:, None]); S.append(np.full(len(q), g['clump'])); B.append(np.full(len(q), i)); continue
            q = ball(max(4, int(round(g['clumps'] * (s / g['bough']) ** 2))), r, -.75); side = (q * out[i]).sum(1) + .35 * q[:, 1]; q = q[side > -.45]; Q.append(p + q * s * r.uniform(.62, 1.0, (len(q), 1)) * [1, .78, 1]); S.append(np.full(len(q), g['clump'])); B.append(np.full(len(q), i))
        Q, S, B = np.concatenate(Q), np.concatenate(S), np.concatenate(B); keep = (Q[:, 1] > g['low'] * .9) & (r.random(len(Q)) > g['holes']); self.pads = P, size, c; self.grow(g, r, seed, X, D, L, par, shut, n, P, Q[keep], S[keep], B[keep], c)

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
        for i in self.dry: load[i] += r.uniform(9, 30)
        for i in range(n - 1, 0, -1): load[self.par[i]] += load[i]
        power = np.log(g['trunk'] / .0045) / np.log(load[1]); self.r = .0045 * np.maximum(load, 1) ** power; self.load = load; self.boughs = P; self.hang = []; self.core = [shade(g, self)] if 'hull' in g else []
        # Lianas: from a bough down to the ground, or in a long loop to the next one.
        up = np.flatnonzero((X[:n, 1] > g['bole'] * .95) & (self.r > .05) & (np.hypot(X[:n, 0], X[:n, 2]) > g['width'] * .12))
        for i in range(g.get('lianas', 0)):
            a = X[r.choice(up)].copy(); loop = i % 3 == 0; b = X[r.choice(up)].copy() if loop else np.array([a[0] + r.normal() * 1.2, -.2, a[2] + r.normal() * 1.2]); t = np.linspace(0, 1, 22)[:, None]; q = a + (b - a) * t; q[:, 1] -= (np.sin(np.pi * t[:, 0]) * r.uniform(4, 9) if loop else 0); q += np.stack([np.sin(t[:, 0] * 9 + i), 0 * t[:, 0], np.cos(t[:, 0] * 7 + i * 2)], 1) * .30 * np.sin(np.pi * t); self.hang.append((q, np.full(22, r.uniform(.030, .062))))

    collar = .62                                                                     # how much a limb swells where it leaves its parent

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
                w = np.minimum(w * (1 + self.collar * np.exp(-np.maximum(0, run - own * .95) / (1.15 * r))), own * .94)
            out.append((P, w))
        return self.core + sorted(out, key=lambda q: -q[1][min(1, len(q[1]) - 1)] * len(q[0]) ** .35) + self.hang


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


def arc(P, w, many=3):
    """More places along a bough, on the curve through those it has: it grew from joint to joint, and wood knows no joints."""
    d = np.sqrt(np.linalg.norm(np.diff(P, axis=0), axis=1)) + 1e-6; t = np.r_[0, np.cumsum(d)]; u = np.interp(np.arange((len(P) - 1) * many + 1) / many, np.arange(len(P)), t); i = np.clip(np.searchsorted(t, u, 'right') - 1, 0, len(P) - 2)
    g = np.gradient(P, t, axis=0); h = t[i + 1] - t[i]; f = ((u - t[i]) / h)[:, None]; h = h[:, None]
    return P[i] * (1 + 2 * f) * (1 - f) ** 2 + P[i + 1] * f * f * (3 - 2 * f) + h * (g[i] * f * (1 - f) ** 2 + g[i + 1] * f * f * (f - 1)), np.interp(u, t, w)


def corners(w): return 16 if w > .25 else 12 if w > .15 else 8 if w > .075 else 6 if w > .045 else 4 if w > .02 else 3


def thinner(P, w, sides, foot=0.):
    """How many corners each ring leaves out: a bough as thick as a man at its fork ends as a twig, and a twig needs three."""
    step = np.ones(len(w), int)
    for i in range(1, len(w)):
        b = step[i - 1]; step[i] = 2 * b if sides % (2 * b) == 0 and sides // (2 * b) >= corners(w[i]) and P[i, 1] >= foot else b
    return step


def tube(P, w, sides, tile, flare=None, step=None):
    """A limb as rings. The trunk gets the swellings and roots of its age."""
    t = unit(np.gradient(P, axis=0)); a = unit(np.cross(t[0], [.31, .17, .93])); A = []
    for q in t: a = unit(a - q * (a @ q)); A.append(a)
    A = np.array(A); B = np.cross(t, A); th = np.linspace(0, 2 * np.pi, sides + 1); R = np.repeat(w[:, None], sides + 1, 1)
    if flare is not None:
        y = P[:, 1][:, None]; r = np.random.default_rng(flare[1]); k = r.integers(4, 7); bend = r.random() * 6; lobe = .5 + .5 * np.cos(th * k + bend) * .8 + .25 * np.cos(th * (k - 2) + 1); R = R * (1 + flare[0] * np.exp(-np.maximum(y + .05, 0) / .30) * (.25 + .95 * lobe) + .16 * np.exp(-np.maximum(y, 0) / 1.1) * (.6 + .6 * lobe) + flare[0] * 1.15 * np.exp(-np.maximum(y - .02, 0) / .17) * np.maximum(0, np.cos(th * k + bend)) ** 3 * (.55 + .45 * np.cos(th * 2 + bend * 3)) + .035 * np.cos(th * 3 + y * .5 + 1) + .025 * np.cos(th * 5 - y * .9))
        if len(flare) > 2 and flare[2] == 'hollow':                                  # an olive of three hundred years: ropes of wood wound around an empty heart
            turn = th + y * .85 + .35 * np.sin(y * 2.1); R = R * (1 + (.20 * np.cos(turn * 3 + .8) + .13 * np.cos(turn * 5 + 2) + .07 * np.cos(turn * 8)) * np.clip(1.5 - y * .30, .25, 1))
            for a0, y0, da, dy, deep in ((1.2, .62, .34, .55, .66), (3.9, 1.05, .25, .38, .50), (5.3, .30, .28, .30, .40)): R = R * (1 - deep * np.exp(-(((turn - a0 + np.pi) % (2 * np.pi) - np.pi) / da) ** 2) * np.exp(-((y - y0) / dy) ** 2))
        if len(flare) > 2 and flare[2] == 'buttress':                                # planks of living wood, taller than the horse, that hold a giant in thin soil
            for i in range(5): a0 = (i + .5 * r.random()) / 5 * 2 * np.pi; up = r.uniform(4.6, 7.2); out_ = r.uniform(3.0, 5.0); da = (th - a0 - .10 * np.sin(y * 1.1 + i) + np.pi) % (2 * np.pi) - np.pi; fall = np.clip(1 - np.maximum(y, 0) / up, 0, 1); R = R + w[0] * out_ * fall ** 3.1 * np.exp(-(da / (.10 + .12 * (1 - fall))) ** 2)
        R *= 1 + .12 * np.exp(-((y - r.uniform(1.2, 2.2)) / .22) ** 2) * np.maximum(0, np.cos(th - r.random() * 6)) ** 4
    n = A[:, None] * np.cos(th)[None, :, None] + B[:, None] * np.sin(th)[None, :, None]; v = P[:, None] + n * R[..., None]; wide = max(1, round(2 * np.pi * w[0] / tile)); run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    # On a plank the bark runs out along its face and back again on the other side, so that it is not drawn out into stripes.
    out_ = (R - w[:, None]) * wide / (2 * np.pi * w[0]) if flare is not None and len(flare) > 2 and flare[2] == 'buttress' else 0
    uv = np.stack(np.broadcast_arrays((np.linspace(0, 1, sides + 1) * wide)[None] + out_, run[:, None] * max(1 / tile, wide / (2 * np.pi * max(w[0], .02)) * .6)), -1); q = sides + 1; f = []; step = np.ones(len(P), int) if step is None else step
    for i in range(len(P) - 1):
        a_, b_ = step[i], step[i + 1]; k = i * q + np.arange(0, sides, b_)
        if a_ == b_: f += [np.c_[k, k + b_, k + q], np.c_[k + b_, k + q + b_, k + q]]
        else: f += [np.c_[k, k + a_, k + q], np.c_[k + a_, k + q + b_, k + q], np.c_[k + a_, k + b_, k + q + b_]]             # from here on every second corner goes
    f = np.concatenate(f)
    v = v.reshape(-1, 3); m = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); [np.add.at(m, f[:, i], c) for i in range(3)]; m = m.reshape(len(P), q, 3); m[:, 0] = m[:, -1] = m[:, 0] + m[:, -1]; m = unit(m.reshape(-1, 3)); m *= np.sign((m * n.reshape(-1, 3)).sum(1, keepdims=True)) + 1e-9
    kept, f = np.unique(f, return_inverse=True); f = f.reshape(-1, 3)
    return v[kept].astype('f4'), unit(m)[kept].astype('f4'), uv.reshape(-1, 2)[kept].astype('f4'), f.astype('i4'), kept // q


def timber(tree, g, most, seed):
    """The limbs as one mesh in about so many triangles, thickest first. A crown with a `base` has all its boughs for the
    lens, and the game draws only the first so many triangles of them where nobody could tell."""
    V, N, U, F, K = [], [], [], [], []; at = used = 0
    limbs = tree.limbs()
    if g.get('foot') == 'buttress': P, w = limbs[0]; j = int(np.argmax(P[:, 1] > 7.4)); hang = len(tree.hang); limbs = [(P[:j + 1], w[:j + 1]), (P[j - 1:], w[j - 1:])] + tree.hang + limbs[1:-hang or None]   # only the planks at the foot need many sides
    for i, (P, w) in enumerate(limbs):
        trunk = i == 0; fine = most > 1e5; thick = w.max() > .1
        if thick and not fine and len(P) > 3: P, w = arc(P, w)
        # A thick bough bends in an arc, also for a lens right below it. Only thin ones may cut a corner.
        k = spare(P, w, .010 if fine else .009 if thick else .048 if 'base' in g else .030, (.05 if trunk else .10) if fine else .03 if trunk else .04 if thick else .16 if 'base' in g else .10)
        if trunk: k |= (P[:, 1] < 2.4)
        P, w = P[k], w[k]
        if trunk:                                                                    # more rings where the roots leave it
            y = P[:, 1]; m = int(np.argmax(y > 1.3)) + 1; old = np.arange(m, dtype=float); new = np.union1d(old, np.interp([.05, .12, .20, .31, .46, .66, .95], y[:m], old)); P = np.r_[np.stack([np.interp(new, old, P[:m, q]) for q in range(3)], 1), P[m:]]; w = np.r_[np.interp(new, old, w[:m]), w[m:]]
        if fine: s = (60 if g.get('foot') == 'buttress' else 36 if 'foot' in g else 12 if w[1] < .16 else 30) if trunk else 10 if w[1] > .16 else 8 if w[1] > .09 else 6 if w[1] > .045 else 4 if w[1] > .02 else 3; step = None; cost = 2 * s * (len(P) - 1)
        else: s = (60 if g.get('foot') == 'buttress' else 36 if 'foot' in g else 12 if w[1] < .16 else 32) if trunk else corners(w[1]); step = thinner(P, w, s, (1e9 if g.get('foot') else 2.4) if trunk else -1e9); cost = int((s // step[:-1] + s // step[1:]).sum())
        if used + cost > most: continue
        used += cost; v, n, u, f, ring = tube(P, w, s, g['tile'], (g['flare'], seed, g.get('foot')) if trunk else None, step); V.append(v); N.append(n); U.append(u); F.append(f + at); at += len(v); K.append((w < g['fine'][0] if 'fine' in g else np.zeros(len(w), bool))[ring])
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


def heart(seed, colour, n=256, gloss=.16, rib=.42):
    """The leaf of a cottonwood: as wide as long, straight across at the stalk, a drawn-out tip, blunt teeth down both sides."""
    r = np.random.default_rng(seed); w = int(n * 1.12); y, x = (np.mgrid[:n, :w] + .5) / n; x = x - w / n / 2 + .02 * np.sin((1 - y) * 3 + seed); t = 1 - y
    half = .50 * np.clip(t / .20, 0, 1) ** .42 * np.clip(1 - np.clip((t - .20) / .80, 0, 1) ** 1.18, 0, 1) ** .92; half = half * (1 + .045 * np.sin(t * 74 + np.sign(x)) * (t < .86)); m = np.clip((half - abs(x)) * n * .6 + .5, 0, 1)
    vein = np.clip(1 - abs(np.sin((t - abs(x) * .82) * 21)) * 9, 0, 1) * (abs(x) > .01); c = np.array(colour) * (1 + gloss * np.sign(x) * np.clip(abs(x) * 30, 0, 1) - .10 * soft(r, n, 7, 7)[:, :n][:, np.minimum(np.arange(w), n - 1)] + .10 * (t - .5))[..., None]
    k = np.maximum(np.clip(1.3 - abs(x) * n * .16, 0, 1), vein * .45)[..., None] * rib; c = c * (1 - k) + (np.array(colour) * [1.7, 1.45, 1.9] + .03) * k; return np.dstack([np.clip(c, 0, .9), m]).astype('f4'), .5


def poplar_leaves(season):
    """Shining above, paler below. In September some are yellow already."""
    late = season != 'summer'; return [[heart(1200 + 20 * k + i, np.array(c) * f) for i, f in enumerate((1, .80, 1.18, .92, 1.08, .86))] + [heart(1210 + 20 * k + i, np.array(c) * [1.55, 1.34, 2.0], gloss=.05) for i in range(3)] + [heart(1216 + 20 * k + i, [.42, .30, .030]) for i in range(8 if late else 0)] for k, c in enumerate(([.054, .090, .024], [.070, .112, .028], [.092, .138, .036], [.062, .098, .027]))]


def pine_leaves(season):
    """A brush of needles, drawn: pairs of stiff needles 12 cm long around the end of a candle."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.030, .048, .026], [.088, .118, .062]), ([.037, .059, .030], [.104, .136, .068]), ([.044, .069, .032], [.124, .154, .070]), ([.054, .070, .034], [.150, .158, .070])):
        pool = []
        for k in range(8):
            r = np.random.default_rng(900 + k); n = 512; im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
            for i in range(27): t = r.random() ** .8; a = r.normal() * (.62 + .35 * t) * .95; o = np.array([n / 2 + r.normal() * 4, n - 14 - t * n * .52]); l = n * r.uniform(.34, .50); e = o + l * np.array([np.sin(a), -np.cos(a)]) + [np.sin(a) * abs(np.sin(a)) * 20, 0]; f = r.random(); c = np.array(deep) * (1 - f) + np.array(tip) * f; c = [.16, .105, .035] if r.random() < .035 else c; m = (o + e) / 2 + [r.normal() * 7, 0]; d.line([tuple(o), tuple(m), tuple(e)], fill=tuple(im8(srgb(np.array(c)))) + (255,), width=8, joint='curve')
            d.line([(n / 2, n), (n / 2, n * .52)], fill=(74, 56, 40, 255), width=11); a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def blossom(seed, colour, view=0., size=256, heart_=(.40, .085, .15), glow_=(.62, .22, .32), thread=(.80, .50, .56)):
    """One flower, painted: five notched petals with fine veins, a rose centre and its stamens. `view` turns it away from the front."""
    r = np.random.default_rng(seed); n = size; y, x = (np.mgrid[:n, :n] + .5) / n * 2 - 1; y = y / max(.32, np.cos(view)); out = np.zeros((n, n, 4)); a0 = r.random() * 6; flat = np.array(colour)
    for k in r.permutation(5):
        a = a0 + k * 2 * np.pi / 5 + r.normal() * .07; u, v = x * np.cos(a) + y * np.sin(a), -x * np.sin(a) + y * np.cos(a); L = r.uniform(.90, .985); t = np.clip(u / L, 0, 1); w = .395 * np.sin(np.pi * t ** .82) ** .62 * (1 - .10 * t) + .02; notch = L * (1 - .15 * np.exp(-(v / .055) ** 2) - .13 * (v / .4) ** 2); m = np.clip((np.minimum(w - abs(v), notch - u)) * n * .5 + .5, 0, 1) * (u > .03)
        vein = .5 + .5 * np.sin(np.arctan2(v, u + .10) * 46 + r.random() * 6); edge = np.clip(np.minimum(w - abs(v), notch - u) / .10, 0, 1); shade = (.80 + .22 * np.clip(t * 1.9, 0, 1)) * (.90 + .10 * edge) * (1 - .055 * vein * (1 - t)) * r.uniform(.90, 1.06) * (1 + .10 * v / .4); c = flat * shade[..., None] * (1 - np.array([.02, .16, .10]) * ((1 - np.clip(t / .50, 0, 1)) + .30 * (1 - edge))[..., None])
        under = np.clip(1 - gaussian_filter(m, 7) * .30, 0, 1)[..., None]; out[..., :3] = out[..., :3] * under * (1 - m[..., None]) + c * m[..., None]; out[..., 3] = np.maximum(out[..., 3], m)
    R = np.hypot(x, y); heart = np.clip((.17 - R) * n * .15, 0, 1)[..., None]; out[..., :3] = out[..., :3] * (1 - heart * .86) + np.array(heart_) * heart * .86; glow = np.exp(-(R / .27) ** 2)[..., None] * .50; out[..., :3] = out[..., :3] * (1 - glow) + np.array(glow_) * glow * (out[..., 3:] > 0)
    for i in range(20):
        a, l = r.random() * 6.283, r.uniform(.20, .46); q = np.clip((x * np.cos(a) + y * np.sin(a)) / l, 0, 1); d = np.hypot(x - q * l * np.cos(a), y - q * l * np.sin(a)); m = np.clip((.011 - d) * n * .5 + .5, 0, 1)[..., None] * .8; out[..., :3] = out[..., :3] * (1 - m) + np.array(thread) * m; m = np.clip((.030 - np.hypot(x - l * np.cos(a), y - l * np.sin(a))) * n * .5 + .5, 0, 1)[..., None]; out[..., :3] = out[..., :3] * (1 - m) + np.array([.55, .30, .10]) * m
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


def needled(colours, first, spread_=(28, 68), long=(.12, .18), wide=6, many=150, wood=(70, 48, 32, 255)):
    """A piece of twig with needles of any length, angle and colour."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in colours:
        pool = []
        for k in range(8):
            r = np.random.default_rng(first + k); n = 384; im = Image.new('RGBA', (n // 2, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.line([(n / 4, n), (n / 4, 40)], fill=wood, width=9)
            for i in range(many): t = i / many; s_ = 1 if i % 2 else -1; o = np.array([n / 4, n - 8 - t * (n - 60)]); a = np.radians(r.uniform(*spread_) * (1 - .55 * t)) * s_ * r.uniform(.35, 1.1); l = n * r.uniform(*long); e = o + l * np.array([np.sin(a), -np.cos(a)]); f = r.random() * .7 + .3 * t; c = np.array(deep) * (1 - f) + np.array(tip) * f; d.line([tuple(o), tuple(e)], fill=tuple(im8(srgb(c))) + (255,), width=wide)
            a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def fir_leaves(season):
    """Abies lasiocarpa: blunt needles, close and swept up, blue with wax."""
    return needled((([.015, .031, .026], [.042, .070, .056]), ([.020, .041, .034], [.056, .090, .070]), ([.027, .053, .043], [.075, .115, .088]), ([.038, .068, .052], [.105, .150, .108])), 740, (34, 74), (.10, .14), 8, 170)


def sugi_leaves(season):
    """Cryptomeria: awls bent in towards the cord. In April still bronze from the frost."""
    return needled((([.022, .030, .013], [.052, .066, .026]), ([.030, .040, .016], [.072, .088, .034]), ([.042, .050, .020], [.098, .108, .042]), ([.062, .060, .024], [.135, .128, .052])), 760, (16, 40), (.13, .19), 9, 120, (62, 52, 28, 255))


def larch_leaves(season):
    """A tuft of thirty soft needles on a short spur."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.040, .068, .019], [.088, .132, .038]), ([.052, .084, .023], [.108, .158, .044]), ([.066, .100, .027], [.130, .182, .050]), ([.084, .116, .030], [.158, .205, .056])):
        pool = []
        for k in range(8):
            r = np.random.default_rng(780 + k); n = 256; im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.line([(n / 2, n), (n / 2, n * .74)], fill=(84, 62, 40, 255), width=10); o = np.array([n / 2, n * .72])
            for i in range(46): a = r.normal() * .85; l = n * r.uniform(.42, .68) * (1 - .10 * abs(a)); e = o + l * np.array([np.sin(a), -np.cos(a)]); f = r.random(); c = np.array(deep) * (1 - f) + np.array(tip) * f; d.line([tuple(o), tuple(e)], fill=tuple(im8(srgb(c))) + (255,), width=5)
            a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def lance(seed, colour, wide=.2, blunt=.8, rib=.35, n=256, split=0., gloss=.22):
    """A blade with a pale rib, one half turned to the light. `split` tears its edge between the veins."""
    r = np.random.default_rng(seed); w = int(np.ceil(n * wide * 1.12 / 2) * 2); y, x = (np.mgrid[:n, :w] + .5) / n; x = x - w / n / 2; t = 1 - y; half = wide / 2 * np.sin(np.pi * np.clip(t * .99 + .005, 0, 1) ** blunt) ** .8
    if split: half = half * (1 - split * np.clip(np.sin(t * 34 + np.sign(x) * .8 + abs(x) * 9) * 3 - 1.6, 0, 1) * (t > .12))
    m = np.clip((half - abs(x)) * n * .6 + .5, 0, 1); veins = .5 + .5 * np.sin((t - abs(x) * 1.2) * 62); c = np.array(colour) * (1 + gloss * np.sign(x) * np.clip(abs(x) * 40, 0, 1) + .06 * veins + .10 * soft(r, n, 9, 22)[:, :w])[..., None]; c = c * (.86 + .26 * t)[..., None]
    k = np.clip(1.4 - abs(x) * n * .22 / max(wide * 4, .4), 0, 1)[..., None] * rib; c = c * (1 - k) + (np.array(colour) * 1.5 + .05) * k; return np.dstack([np.clip(c, 0, .9), m]).astype('f4'), .5


def olive_leaves(season):
    """Grey-green above, silver below. In every bunch some show their pale side."""
    pale = ([.245, .275, .215], [.29, .315, .255]); return [[lance(k * 40 + i, np.array(top) * f, .205, .92) for i, f in enumerate((1, .8, 1.15, .95, 1.05, .9, 1.1))] + [lance(k * 40 + 20 + i, np.array(pale[i % 2]) * q, .205, .92, .2, gloss=.08) for i in range(3 + (k == 2))] for k, (top, q) in enumerate((([.054, .072, .036], .80), ([.070, .090, .046], .92), ([.092, .112, .060], 1.), ([.112, .130, .062], 1.)))]


def gum_leaves(season):
    """Dull olive with a grey bloom on both sides. The young ones at the outside of the crown are paler, hardly warmer."""
    return [[lance(900 + k * 40 + i, np.array(c) * f, .165, .72, .30, gloss=.14) for i, f in enumerate((1, .8, 1.18, .92, 1.06, .86, 1.12, .97))] for k, c in enumerate(([.054, .066, .042], [.070, .083, .050], [.088, .101, .059], [.116, .118, .070]))]


def cypress_leaves(season):
    """A plume of green cords, drawn: no needles, only scales laid one on the other."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.016, .031, .017], [.046, .070, .033]), ([.021, .040, .020], [.060, .092, .040]), ([.028, .051, .024], [.078, .114, .048]), ([.042, .060, .028], [.108, .128, .058])):
        pool = []
        for k in range(8):
            r = np.random.default_rng(1200 + k); n = 384; w = n * 5 // 8; im = Image.new('RGBA', (w, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
            def cord(o, a, l, wd, f):
                p = np.array(o, float); steps = max(3, int(l / 9))
                for i in range(steps): t = i / steps; e = p + l / steps * np.array([np.sin(a), -np.cos(a)]); g_ = np.clip(f + .5 * t + r.normal() * .10, 0, 1); c = np.array(deep) * (1 - g_) + np.array(tip) * g_; s_ = wd * (1 - .55 * t) * (1.15 if i % 2 else .85); d.line([tuple(p), tuple(e)], fill=tuple(im8(srgb(c))) + (255,), width=max(3, int(s_))); p = e; a += r.normal() * .05
            for i in range(17): t = i / 17; q = 1 if i % 2 else -1; o = [w / 2 + r.normal() * 3, n - 6 - t * n * .72]; a = q * np.radians(r.uniform(20, 44)); l = n * (.40 - .20 * t) * r.uniform(.7, 1.1); cord(o, a, l, 13, .1 + .4 * t); [cord(np.array(o) + l * u * np.array([np.sin(a), -np.cos(a)]), a + v * .55, l * .42, 10, .3 + .4 * t) for u, v in ((.35, 1), (.55, -1), (.7, 1))]
            cord([w / 2, n - 4], 0, n * .93, 15, .2); a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def cupressus_leaves(season):
    """The same cords on an old tree in the park: dusty olive, not blue."""
    return [[(np.dstack([np.clip(t[..., :3] * [1.70, 1.14, 1.10], 0, .8), t[..., 3:]]).astype('f4'), f) for t, f in p] for p in cypress_leaves(season)]


def monterey_leaves(season):
    """One tree, one green: dark cords, brighter only at the outermost tips."""
    P = cypress_leaves(season); mean = lambda p: np.mean([t[t[..., 3] > .5][:, :3].mean(0) for t, _ in p], 0); m = [mean(p) for p in P]; want = np.array([[.026, .046, .018], [.031, .054, .021], [.037, .063, .024], [.047, .075, .027]])
    return [[(np.dstack([np.clip(t[..., :3] * (w / a), 0, .8), t[..., 3:]]).astype('f4'), f) for t, f in p] for p, a, w in zip(P, m, want)]


def stone_leaves(season):
    """Pinus pinea: the brushes of a black pine in a fresher, yellower green."""
    return [[(np.dstack([np.clip(t[..., :3] * [1.30, 1.36, .86], 0, .8), t[..., 3:]]).astype('f4'), f) for t, f in p] for p in pine_leaves(season)]


def roman_leaves(season):
    """Pinus pinea as it stands in the parks of Rome: nearly black underneath, olive where the sun reaches it."""
    return [[(np.dstack([np.clip(t[..., :3] * [.80, .90, .62], 0, .8), t[..., 3:]]).astype('f4'), f) for t, f in p] for p in pine_leaves(season)]


def brush_leaves(season):
    """A pencil of needles, twelve side by side, brown and dark at the foot and light where they end one after the other."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.020, .029, .010], [.085, .108, .034]), ([.027, .038, .013], [.128, .156, .047]), ([.036, .049, .016], [.176, .204, .060]), ([.046, .060, .019], [.226, .250, .074])):
        pool = []
        for k in range(6):
            r = np.random.default_rng(3400 + k); n = 384; w = n // 3; im = Image.new('RGBA', (w, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
            for i in range(15):
                a = r.normal() * .13; o = np.array([w / 2 + r.normal() * 7, n - 6 - 50 * r.random()]); l = n * r.uniform(.60, .93); e = o + l * np.array([np.sin(a), -np.cos(a)]); f = r.random(); c = lambda q: tuple(im8(srgb(np.array(deep) * (1 - q) + np.array(tip) * q))) + (255,)
                for j in range(5): t0, t1 = j / 5, (j + 1) / 5; d.line([tuple(o + (e - o) * t0), tuple(o + (e - o) * t1)], fill=c((.12 + .88 * t1 ** 1.2) * (.55 + .45 * f)), width=5 if j < 3 else 4)
            a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def aleppo_leaves(season):
    """Pencils of eight fine needles, grey and light, with air between them."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.040, .054, .030], [.128, .156, .084]), ([.050, .066, .038], [.160, .190, .106]), ([.062, .080, .046], [.196, .226, .130]), ([.034, .046, .026], [.108, .134, .070])):
        pool = []
        for k in range(6):
            r = np.random.default_rng(3700 + k); n = 384; w = n // 3; im = Image.new('RGBA', (w, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
            for i in range(9):
                a = r.normal() * .15; o = np.array([w / 2 + r.normal() * 5, n - 6 - 40 * r.random()]); l = n * r.uniform(.62, .95); e = o + l * np.array([np.sin(a), -np.cos(a)]); f = r.random(); c = lambda q: tuple(im8(srgb(np.array(deep) * (1 - q) + np.array(tip) * q))) + (255,)
                for j in range(5): t0, t1 = j / 5, (j + 1) / 5; d.line([tuple(o + (e - o) * t0), tuple(o + (e - o) * t1)], fill=c((.25 + .75 * t1) * (.6 + .4 * f)), width=5 if j < 3 else 4)
            a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def scots_leaves(season):
    """The same pencils in the bluish green of a Scots pine."""
    return [[(np.dstack([np.clip(t[..., :3] * [.80, .98, 1.42], 0, .8), t[..., 3:]]).astype('f4'), f) for t, f in p] for p in brush_leaves(season)]


def needle_leaves(season):
    """The pencils of the Aleppo pine in the deep bluish green of a forest pine."""
    return [[(np.dstack([np.clip(t[..., :3] * [.62, .80, .70], 0, .8), t[..., 3:]]).astype('f4'), f) for t, f in p] for p in aleppo_leaves(season)]


def pinea_leaves(season):
    """Brushes of a stone pine: many thin needles as long as a finger and a half, dark at their foot and olive in the light."""
    from PIL import ImageDraw
    pools = []
    for deep, tip in (([.022, .027, .008], [.112, .116, .028]), ([.032, .038, .010], [.185, .184, .042]), ([.046, .052, .014], [.270, .258, .062]), ([.064, .070, .018], [.360, .332, .088])):
        pool = []
        for k in range(8):
            r = np.random.default_rng(3300 + k); n = 512; im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
            for i in range(54): t = r.random() ** .7; a = r.normal() * (.46 + .36 * t); o = np.array([n / 2 + r.normal() * 5, n - 10 - t * n * .40]); l = n * r.uniform(.36, .56); e = o + l * np.array([np.sin(a), -np.cos(a)]) + [np.sin(a) * 16, 10 * abs(np.sin(a))]; f = r.random(); m = (o + e) / 2 + [r.normal() * 8, -4]; c = lambda q: tuple(im8(srgb(np.array(deep) * (1 - q) + np.array(tip) * q))) + (255,); d.line([tuple(o), tuple(m)], fill=c(.55 * f), width=4); d.line([tuple(m), tuple(e)], fill=c(.30 + .70 * f), width=3)
            d.line([(n / 2, n), (n / 2, n * .60)], fill=(84, 62, 42, 255), width=12); a = np.asarray(im, 'f4') / 255; t = np.dstack([lin(a[..., :3]), a[..., 3]]); i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); t[..., :3] = t[..., :3][i[0], i[1]]; pool.append((t.astype('f4'), .5))
        pools.append(pool)
    return pools


def giant_leaves(season):
    """Dark and glossy inside, sunlit outside, and a flush of young leaves that open bronze."""
    return [[lance(500 + 30 * k + i, np.array(c) * f, .36, .84, .45) for i, f in enumerate((1, .82, 1.14, .9, 1.06, .95))] + [lance(520 + 30 * k + i, extra, .34, .84, .45) for i, extra in enumerate(more)] for k, (c, more) in enumerate((([.034, .064, .016], []), ([.054, .098, .020], [[.085, .135, .024]]), ([.086, .140, .026], [[.13, .155, .03]]), ([.130, .176, .032], [[.21, .115, .045], [.165, .175, .036]])))]


def cecropia_leaves(season):
    """Dark above, white felt below. In the wind and from beneath the whole tree is silver."""
    return [[lance(640 + 20 * k + i, np.array(c) * f, .30, .95, .5, gloss=.12) for i, f in enumerate((1, .88, 1.12, 1.04))] for k, c in enumerate(([.066, .098, .044], [.105, .140, .070], [.225, .255, .170], [.330, .355, .270]))]


def glory(colours, greens):
    """Eight leaves and eight flowers on one sheet, in this order, see `ordered`."""
    return [[broad(660 + 20 * k + i, np.array(g) * f, .40, .85) for i, f in enumerate((1, .82, 1.16, .92, 1.05, .9, 1.1, 1))] + [blossom(680 + 20 * k + i, np.array(colours[i % len(colours)]) * f, .35 * (i % 3)) for i, f in enumerate((1, .86, 1.1, .94, 1.04, .9, 1, 1.08))] for k, g in enumerate(greens)]


def quaresmeira_leaves(season): return glory(([.290, .055, .420], [.345, .080, .460], [.400, .130, .420]), ([.040, .070, .022], [.054, .092, .026], [.074, .112, .030]))
def ipe_leaves(season): return [[blossom(720 + 20 * k + i, np.array([.800, .520, .030]) * f, .35 * (i % 3)) for i, f in enumerate((1, .84, 1.1, .94, 1.04, .9, .98, 1.06))] for k in range(2)]


def azalea_leaves(season):
    """The mountain azalea of Honshu, rose with a deeper throat. Eight leaves and eight flowers on one sheet, as in `glory`."""
    c = ([.66, .150, .300], [.72, .205, .360], [.60, .115, .255], [.76, .270, .420]); k_ = dict(heart_=(.36, .030, .090), glow_=(.56, .085, .20), thread=(.78, .36, .44))
    return [[broad(1300 + 20 * k + i, np.array(g) * f, .44, .80) for i, f in enumerate((1, .82, 1.16, .92, 1.05, .9, 1.1, 1))] + [blossom(1320 + 20 * k + i, np.array(c[(i + k) % 4]) * f, .40 * (i % 3), **k_) for i, f in enumerate((1, .88, 1.08, .94, 1.04, .9, 1, .96))] for k, g in enumerate(([.040, .074, .022], [.058, .104, .028], [.090, .140, .036]))]
def snow_leaves(season):
    """Shiroyashio, the white one of the same mountains: a green throat, and ivory where a flower is two days old."""
    c = ([.66, .67, .60], [.70, .69, .63], [.60, .56, .43], [.68, .68, .62]); k_ = dict(heart_=(.30, .34, .10), glow_=(.52, .56, .34), thread=(.72, .72, .60))
    return [[broad(1400 + 20 * k + i, np.array(g) * f, .56, .84) for i, f in enumerate((1, .82, 1.16, .92, 1.05, .9, 1.1, 1))] + [blossom(1420 + 20 * k + i, np.array(c[(i + k) % 4]) * f, .40 * (i % 3), **k_) for i, f in enumerate((1, .86, 1.05, .92, 1.02, .88, .97, .9))] for k, g in enumerate(([.046, .086, .024], [.068, .118, .030], [.104, .154, .038]))]


def palm_leaves(season):
    """Leaflets like straps, folded along the rib. The oldest ones are straw."""
    return [[lance(700 + 20 * k + i, np.array(c) * f, w, .62, .5, 512) for i, (f, w) in enumerate(((1, .060), (.85, .052), (1.15, .066), (.95, .058), (1.05, .048)))] for k, c in enumerate(([.040, .072, .018], [.062, .104, .024], [.092, .138, .032], [.150, .108, .066]))]


def bromeliad_leaves(): return [lance(800 + i, c, .13, .55, .1, 256) for i, c in enumerate(([.060, .098, .030], [.085, .120, .036], [.050, .080, .030], [.110, .130, .040], [.34, .050, .030], [.42, .085, .030]))]


def climber_leaves(): return [lance(830 + i, np.array([.032, .068, .018]) * f, .74, .60, .5, 256, .42) for i, f in enumerate((1, 1.3, .8, 1.6, 1.1))]


# Barks that no scan gives --------------------------------------------------------
def broad(seed, colour, wide=.78, blunt=.74): return lance(seed, colour, wide, blunt, .30, 256, .10, .13)
def hazel_leaves(season):
    """Fresh, full and tired leaves on one bush, some of them seen from their paler side."""
    return [[broad(900 + k * 40 + i, np.array(c) * f) for i, f in enumerate((1, .82, 1.14, .92, 1.05, .74, 1.0))] + [broad(920 + k * 40 + i, np.array(c) * [1.5, 1.32, 1.7]) for i in range(2)] for k, c in enumerate(([.046, .086, .024], [.066, .112, .030], [.098, .138, .036]))]
def abele_leaves(season):
    """Populus nigra and its hybrids: broad glossy leaves on flat stalks. No breath of air is so light that they all hang still, so many show their pale side."""
    return [[broad(1300 + k * 40 + i, np.array(c) * f, .84) for i, f in enumerate((1, .84, 1.16, .92, 1.06, .78, 1.0))] + [broad(1320 + k * 40 + i, np.array(c) * [1.75, 1.42, 2.3], .84) for i in range(2)] for k, c in enumerate(([.050, .086, .028], [.066, .108, .032], [.088, .130, .040], [.110, .148, .050]))]
def briar_leaves(season):
    """In June the dog rose flowers white and pale pink. In October the leaves of the bramble are dark, wine red and yellow, and nothing flowers."""
    if season == 'summer': return [[broad(960 + k * 40 + i, np.array(c) * f, .62) for i, f in enumerate((1, .8, 1.2, .9, 1.1, 1, .85, 1.05))] + [blossom(500 + k * 9 + i, [.80, .58, .64], .5 * i) for i in range(k // 2)] for k, c in enumerate(([.040, .078, .026], [.058, .096, .032], [.074, .110, .036]))]
    return [[broad(960 + k * 40 + i, np.array(c) * f, .62) for i, f in enumerate((1, .8, 1.2, .9, 1.1, 1, .85))] + [broad(990 + k * 40, np.array(d), .62)] for k, (c, d) in enumerate((([.038, .062, .022], [.150, .040, .018]), ([.056, .070, .024], [.190, .110, .022]), ([.110, .058, .022], [.240, .170, .030])))]


def soft(r, n, w, h):
    """Noise that closes on itself: blots so wide and so high in pixels, from about -1 to 1."""
    g = gaussian_filter(r.normal(size=(n, n)), (h, w), mode='wrap'); return g / g.std() / 2


def beech_bark(n=512):
    """Smooth and grey like an elephant: fine wrinkles across, blots of pale lichen with a sharp rim, algae, brows where branches were."""
    r = np.random.default_rng(1); step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); y, x = np.mgrid[:n, :n]
    slow = soft(r, n, 40, 26); skin = .30 * slow + .26 * soft(r, n, 9, 1.4) + .24 * soft(r, n, 3.2, .8) + .20 * soft(r, n, .9, .9); crease = step(soft(r, n, 13, 1.1), .52, .95) * step(soft(r, n, 34, 30), -.35, .5)      # wrinkles come in groups
    grain = soft(r, n, .8, .8); blot = soft(r, n, 11, 9) * .62 + soft(r, n, 3.6, 3.2) * .30 + grain * .10; lichen = step(blot, .40, .52); rim = lichen * (1 - step(blot, .52, .62)); second = step(soft(r, n, 6, 5) * .7 + soft(r, n, 2, 2) * .32, .34, .62) * (1 - lichen)
    green = step(soft(r, n, 26, 44) + .25 * soft(r, n, 5, 7), .05, .9); dots = step(soft(r, n, 2.3, .9), .78, 1.05)
    b = np.array([.150, .147, .131]) * (1 + .46 * skin)[..., None]; b = b * (1 - green * .46)[..., None] + np.array([.100, .118, .066]) * (1 + .3 * skin)[..., None] * (green * .46)[..., None]
    for m, c in ((lichen * (.52 + .22 * grain), [.225, .232, .200]), (rim * .22, [.290, .295, .258]), (second * .42, [.180, .172, .142])): b = b * (1 - m[..., None]) + np.array(c) * m[..., None]
    dark = np.maximum(crease * .30 * (1 - .6 * lichen), dots * .22)
    for i in range(5):                                                                # where a branch was the skin folds down to both sides, like a brow over an eye
        cx, cy, w = r.integers(n), r.integers(n), r.uniform(24, 46); dx = (x - cx + n / 2) % n - n / 2; dy = (y - cy + n / 2) % n - n / 2
        for k in range(4): dark = np.maximum(dark, np.exp(-((dy - k * 5.5 + abs(dx) ** 1.35 / w ** .55 * .75) / 1.5) ** 2) * np.exp(-(dx / w) ** 2) * (.40 - .08 * k))
        eye = np.exp(-(dx / (w * .26)) ** 4 - ((dy + w * .42) / (w * .17)) ** 4); dark = np.maximum(dark, eye * .30)
    return b * (1 - dark)[..., None], np.clip(.74 + .12 * skin - .5 * dark, 0, 1)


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


def olive_bark(n=512):
    """Grey ropes of wood with deep black seams between them, a breath of green lichen."""
    r = np.random.default_rng(5); a = soft(r, n, 7, 60); a = a + .5 * soft(r, n, 3, 26); f = .6 * soft(r, n, 2, 7) + .4 * soft(r, n, 1.2, 1.6); seam = np.exp(-(a / .16) ** 2); moss = np.clip(soft(r, n, 24, 40) * 1.5 - .55, 0, 1)[..., None]; b = np.array([.205, .186, .158]) * (1 + .30 * f + .14 * np.clip(a, -1, 1))[..., None]; b = b * (1 - moss * .4) + np.array([.175, .190, .125]) * moss * .4; return b, np.clip(.78 + .16 * f - .74 * seam, 0, 1)


def palm_bark(n=512):
    """Grey and smooth, ringed where every leaf has stood."""
    r = np.random.default_rng(6); y, x = np.mgrid[:n, :n]; f = .5 * soft(r, n, 26, 5) + .5 * soft(r, n, 2, 9); wave = 3 * np.sin(x / n * 2 * np.pi * 2) + 2 * np.sin(x / n * 2 * np.pi * 5 + 1); ring = np.exp(-(((y + wave) % 64 - 32) / 4.2) ** 2); pale = np.clip(soft(r, n, 16, 12) * 1.8 - .7, 0, 1)[..., None]; b = np.array([.225, .208, .178]) * (1 + .26 * f)[..., None]; b = b * (1 - pale * .45) + np.array([.34, .335, .295]) * pale * .45; return b * (1 - .35 * ring)[..., None], np.clip(.80 + .12 * f - .45 * ring, 0, 1)


def cypress_skin():
    """What stands behind the tufts of an old cypress: more of them. BARK/cypress.webp, drawn by thatch.py from a sheet of this very tool."""
    return lin(np.asarray(Image.open(f'{BARK}/cypress.webp').convert('RGB'), 'f4') / 255), np.ones((512, 512), 'f4')


PAINTED = {'cypress': cypress_skin, 'olive': olive_bark, 'palm': palm_bark, 'beech': beech_bark, 'birch': birch_bark, 'cherry': cherry_bark, 'spruce': spruce_bark}

abele = dict(split=(4, .54), thin=.25, shoot=birch_shoot, leaves=abele_leaves, bark='spruce', wood=(.115, .104, .086), twig=(.085, .068, .048), tile=1.3, size=1.02, sprays=4600, tilt=(.30, .75), light=.44, even=(.90, .92), crook=.050, way=.24, rise=66, firm=.60, flare=.34, belly=.40, skirt=-.55, square=2.2, taper=.34, ragged=.24, bough=1.25, clumps=7, clump=.70, twigs=6.5, holes=.14, weep=-.30, limbs=11000, base=5000)
oak = dict(split=(4, .54), thin=.25, shoot=oak_shoot, leaves=oak_leaves, bark='tree_bark_03', wood=(.047, .039, .031), twig=(.075, .060, .048), tile=1.0, size=.82, sprays=5200, fray=1, limbs=13000, base=5000, tilt=(.45, .75), light=.54, even=(.80, .90), crook=.17, way=.42, rise=22, firm=.22, flare=.62, belly=.36, skirt=-.72, square=2.7, taper=0, ragged=.13, bough=2.1, clumps=10, clump=.80, twigs=8.5, holes=.12)
maple = dict(split=(4, .54), thin=.25, shoot=maple_shoot, leaves=maple_leaves, bark='japanese_camphor_bark', wood=(.055, .046, .037), twig=(.085, .062, .048), tile=1.3, size=.80, sprays=5200, fray=1, limbs=13000, base=5000, tilt=(.75, .45), light=.56, even=(.80, .92), crook=.085, way=.30, rise=48, firm=.55, flare=.42, belly=.34, skirt=-.75, square=2.4, taper=.12, ragged=.10, bough=1.6, clumps=7, clump=.82, twigs=8.5, holes=.08)
beech = dict(split=(4, .54), thin=.25, shoot=beech_shoot, leaves=beech_leaves, bark='beech', wood=(.098, .094, .082), twig=(.075, .058, .046), tile=1.2, size=1.0, sprays=5200, fray=1, limbs=13000, base=5000, tilt=(.82, .42), light=.50, even=(.84, .92), crook=.060, way=.44, rise=52, firm=.62, flare=.50, belly=.38, skirt=-.80, square=2.5, taper=.14, ragged=.12, bough=1.9, clumps=9, clump=.86, twigs=8.0, holes=.05)
poplar = dict(shoot=poplar_shoot, leaves=poplar_leaves, bark='tree_bark_03', wood=(.101, .087, .065), twig=(.120, .098, .072), tile=1.0, size=.92, sprays=2700, fray=1, limbs=9000, base=4200, tilt=(.45, .75), light=.42, even=(.86, .94), crook=.115, way=.30, rise=56, firm=.50, flare=.34, belly=.40, skirt=-.62, square=2.2, taper=.22, ragged=.40, bough=1.55, clumps=6, clump=.72, twigs=6.5, holes=.30)
poplar = dict(split=(4, .54), thin=.25, shoot=poplar_shoot, leaves=poplar_leaves, bark='tree_bark_03', wood=(.065, .056, .040), twig=(.120, .098, .072), tile=1.0, size=.82, sprays=2700, fray=1, limbs=10000, base=4200, tilt=(.45, .75), light=.42, even=(.86, .94), crook=.070, way=.30, rise=56, firm=.50, flare=.34, belly=.40, skirt=-.62, square=2.2, taper=.22, ragged=.50, bough=1.35, clumps=5, clump=.58, twigs=6.5, holes=.42)
birch = dict(shoot=birch_shoot, leaves=birch_leaves, bark='birch', wood=(.40, .385, .350), twig=(.060, .042, .036), tile=.9, size=.95, sprays=2500, tilt=(.25, .75), light=.44, even=(.90, .95), crook=.075, way=.26, rise=58, firm=.55, flare=.22, belly=.36, skirt=-.62, square=2.1, taper=.42, ragged=.20, bough=1.05, clumps=6, clump=.62, twigs=6.5, holes=.20, weep=1.25, fine=(.030, .20))
pine = dict(cell=384, shoot=pom_shoot, leaves=scots_leaves, bark='pine_bark', wood=(.092, .070, .055), twig=(.070, .050, .036), tile=1.2, size=.50, sprays=5190, tilt=(.70, .45), light=.30, even=(.92, .92), crook=.050, way=.20, rise=14, firm=.60, flare=.22, belly=.40, skirt=-.70, square=2.1, taper=.30, ragged=.30, bough=1.15, clumps=6, clump=.50, twigs=3.4, holes=.18, turn=.5)
aleppo = dict(pine, sheet='aleppo', shoot=airy_shoot, leaves=aleppo_leaves, wood=(.025, .020, .018), twig=(.080, .068, .058), size=.80, sprays=3400, boughs=34, heart=4, rise=38, way=.22, firm=.40, taper=.34, belly=.42, skirt=-.80, square=1.6, ragged=.62, bough=1.10, clumps=9, clump=.40, twigs=4.6, holes=.46, crook=.085, tilt=(.75, .45), light=.46, limbs=12000, base=6500)
# The pines of the northern woods: the same fine shoots, closer together and longer in the needle, on boughs that stand in storeys.
wald = dict(aleppo, sheet='pine', leaves=needle_leaves, wood=(.092, .070, .055), twig=(.070, .050, .036), size=.74, sprays=4300, boughs=30, rise=16, holes=.24, clump=.46, ragged=.42, clumps=7, crook=.055, light=.38, limbs=12000, base=6500)
cherry = dict(shoot=cherry_shoot, leaves=cherry_leaves, cell=384, bark='cherry', wood=(.058, .046, .042), twig=(.060, .038, .036), tile=.9, size=.86, sprays=3600, tilt=(.60, .55), light=.21, even=(1.10, 1.10), crook=.125, way=.34, rise=30, firm=.30, flare=.55, belly=.42, ragged=.10, clumps=3, clump=.62, twigs=5.4, holes=.10, gap=.92, fan=1.75, dip=.62, flat=.42, weep=.10, turn=.52)
spruce = dict(shoot=spruce_shoot, leaves=spruce_leaves, bark='spruce', wood=(.066, .052, .042), twig=(.050, .034, .024), tile=1.1, size=1.0, sprays=3700, tilt=(.62, .52), light=.40, even=(.90, .90), crook=.030, way=.30, rise=-8, firm=.4, flare=.20, belly=.36, tiers='whorls', cone=.84, drop=.30, gap=.66, ragged=.22, clump=.28, twigs=2.7, holes=.03, flat=.40, weep=.95, outward=.65, turn=.50)
olive = dict(shoot=olive_shoot, leaves=olive_leaves, cell=384, bark='olive', wood=(.112, .100, .084), twig=(.140, .130, .100), tile=.9, size=.66, sprays=3500, tilt=(.55, .60), light=.34, even=(.95, .95), crook=.20, way=.34, rise=40, firm=.30, flare=.60, foot='hollow', belly=.36, skirt=-.55, square=2.2, taper=.05, ragged=.34, bough=.95, clumps=9, clump=.42, twigs=7.0, holes=.20, weep=.30, turn=.55)
# airy: from a few paces one looks between the cushions, so the built tree lets more light in than its pictures from afar.
cypress = dict(airy=.6, shoot=cypress_shoot, leaves=cypress_leaves, cell=384, bark='spruce', wood=(.120, .095, .075), twig=(.050, .040, .026), tile=.9, size=.64, sprays=3300, tilt=(.15, .95), light=.40, even=(.92, .92), crook=.030, way=.30, rise=70, firm=.4, flare=.25, belly=.40, tiers='flame', gap=.42, ragged=.24, clump=.20, twigs=3.2, holes=.02, flat=1.6, weep=-1.5, outward=.16, turn=.50, limbs=5200)
thirsty = dict(tiers='whorls', cone=.95, drop=-.9, gap=.42, side=.18, short=.38, miss=.12, ragged=.88, clump=.12, flat=2.6, twigs=6.2, holes=.06, sprays=2800, size=.215, tips=.85, weep=-.75, outward=.22, limbs=5200, wood=(.066, .053, .042), twig=(.040, .036, .022))
# The same tree as the wind and the drought have left it at Markopoulo: single boughs that turn up like a hand, each one thin plume, and sky between them down to the stem.
starved = dict(thirsty, narrow=.27, least=5, gap=.13, clump=.075, drop=-1.25, weep=-1.15, outward=.55, side=.30, short=.34, miss=.06, sprays=2700, size=.155, tips=.95, cone=.80, flat=3.2)
stone = dict(shoot=pine_shoot, leaves=stone_leaves, bark='pine_bark', wood=(.150, .104, .076), twig=(.095, .066, .046), tile=1.3, size=.78, sprays=3000, tilt=(.85, .35), light=.34, even=(.92, .92), crook=.060, way=.24, rise=36, firm=.45, flare=.24, belly=.12, skirt=-.10, square=2.4, taper=.0, ragged=.20, bough=1.62, clumps=12, clump=.44, twigs=6.0, holes=.05, flat=.46, turn=.52)
roman = dict(stone, leaves=roman_leaves, wood=(.053, .042, .0445), sprays=5200, size=.67, flat=.40, square=2.5, skirt=.02, belly=.06, ragged=.10, holes=.04, clumps=16, clump=.42, twigs=11.0, bough=1.45, turn=.46, rise=48, firm=.55, tilt=(1.1, .25), outward=.42, limbs=11000, base=5000)
pinea = dict(roman, sheet='pinea', cell=384, shoot=tuft_shoot, leaves=pinea_leaves, umbrella=(.80, .80, .0, .22), pads=(9600, .86, .16), boughs=74, bough=1.06, size=.56, clumps=7, clump=.40, twigs=4.2, ragged=.10, holes=.04, light=.62, wood=(.078, .062, .060), limbs=12000)
# The Monterey cypress of the Atlantic coast. While it is young a broad cone, feathers one above the other that turn up at their ends, down to the grass. The old one has lost its point and holds dark shelves over a furrowed grey stem with sky between them.
monterey = dict(sheet='monterey', shoot=cushion_shoot, leaves=cypress_leaves, cell=384, bark='japanese_camphor_bark', wood=(.058, .054, .054), twig=(.060, .050, .036), tile=1.7, size=.54, sprays=11500, tilt=(.62, .62), light=.36, even=(.90, .90), crook=.045, way=.26, rise=20, firm=.45, flare=.45, belly=.30, tiers='whorls', cone=.70, drop=-.20, gap=.56, clump=.34, twigs=3.6, holes=.05, flat=.42, weep=-.55, outward=.78, turn=.50, side=.20, short=.24, miss=.06, ragged=.36, limbs=9000, base=5000)
spreading = {k: v for k, v in monterey.items() if k not in ('tiers', 'cone', 'drop', 'gap', 'side', 'short', 'miss')} | dict(leaves=monterey_leaves, shoot=feather_shoot, belly=.26, skirt=-.55, square=2.2, taper=.12, bough=2.1, clumps=13, clump=.70, twigs=20, ragged=.40, flat=.50, rise=40, firm=.42, way=.34, holes=.03, crook=.085, size=.64, sprays=30000, limbs=9000, tilt=(.35, .80), outward=.62, weep=-.95, light=.30, even=(1.3, 1.3), thin=.40)
giant = dict(shoot=giant_shoot, leaves=giant_leaves, bark='beech', wood=(.132, .122, .098), twig=(.10, .085, .060), tile=2.4, size=1.30, sprays=3900, tilt=(.80, .45), light=.44, even=(.90, .90), crook=.10, way=.24, rise=26, firm=.50, flare=.10, foot='buttress', belly=.34, skirt=-.42, square=2.2, taper=.10, ragged=.26, bough=2.3, clumps=9, clump=.95, twigs=7.5, holes=.12, flat=.42, turn=.46, limbs=8200, lianas=9, guests=((bromeliad_shoot, bromeliad_leaves, 34, 'bough', (.7, 1.15)), (climber_shoot, climber_leaves, 60, 'trunk', (1.1, 1.45))))
# Grey box, the tree of the Cumberland plain west of Sydney: rough and grey as far as a ladder reaches, smooth and pale above, the crown in separate heads.
gum = dict(shoot=gum_shoot, leaves=gum_leaves, boughs=14, cell=384, bark='olive', wood=(.088, .080, .069), twig=(.110, .080, .058), tile=.9, size=.98, sprays=3300, fray=1, tilt=(.45, .75), light=.42, even=(.92, .92), crook=.12, way=.30, rise=52, firm=.45, flare=.30, belly=.50, skirt=-.42, square=2.2, taper=.08, ragged=.34, bough=1.85, clumps=17, clump=.60, twigs=6.5, holes=.10, flat=.95, stray=.060, moody=.045, weep=.70, outward=.35, turn=.44, limbs=7000)
# A shrub: many stems from one root, each with a course of its own, twigs along their whole length and leaves down to the grass.
shrub = dict(shoot=hazel_shoot, leaves=hazel_leaves, bark='beech', wood=(.110, .094, .076), twig=(.090, .066, .044), tile=.5, size=.62, sprays=1500, tilt=(.55, .60), light=.36, even=(.92, .92), crook=.10, way=.30, rise=48, firm=.40, flare=.15, foot='', bole=.12, low=.22, lead=0, belly=.45, ragged=.14, clumps=2, clump=.30, twigs=4.2, holes=.27, gap=.50, fan=.62, dip=.22, flat=.80, weep=.10, turn=.50, limbs=1500)
# The lesser trees of the forest at Rio that one knows from afar: silver hands on a pale candelabrum, purple in Lent, gold in the dry season.
lesser = dict(giant, form='tree', lianas=0, limbs=5200, flare=.18)
for k_ in ('foot', 'guests', 'lianas', 'form'): lesser.pop(k_)
SPECIES = {
    'giant5': dict(lesser, sheet='embauba', cell=384, shoot=cecropia_shoot, leaves=cecropia_leaves, bark='palm', wood=(.300, .285, .245), twig=(.24, .235, .18), height=14.5, width=9.0, bole=6.5, low=7.2, lead=.90, trunk=.13, boughs=13, heart=1, lean=(.5, .3), seed=431, bough=.95, clump=.40, clumps=4, twigs=2.2, size=1.35, sprays=620, holes=.10, ragged=.30, rise=34, crook=.05, flat=.62, turn=.50, light=.34, limbs=3600),
    'giant6': dict(lesser, sheet='quaresmeira', cell=384, shoot=glory_shoot, leaves=quaresmeira_leaves, height=8.8, width=8.6, bole=2.0, low=1.6, lead=.62, trunk=.16, boughs=26, heart=3, lean=(-.4, .3), seed=443, bough=1.05, clump=.60, clumps=7, size=.80, sprays=3600, fray=1, flat=.62, rise=26, holes=.14, ragged=.24, wood=(.115, .100, .080), light=.40),
    'giant7': dict(lesser, sheet='ipe', cell=384, shoot=cherry_shoot, leaves=ipe_leaves, height=15.5, width=11.5, bole=5.0, low=5.0, lead=.72, trunk=.24, boughs=24, heart=2, lean=(.5, -.4), seed=457, bough=1.30, clump=.62, clumps=7, size=.86, sprays=3000, fray=1, flat=.55, rise=32, holes=.22, ragged=.30, wood=(.135, .118, .092), light=.26, even=(1.05, 1.05)),
    'hazel0': dict(shrub, height=3.7, width=4.4, trunk=.085, lean=(.2, -.1), seed=401, tiers=((6, (.22, .50), (.88, 1.02), .05), (8, (.55, .86), (.58, .84), .10), (8, (.80, 1.04), (.26, .50), .16))),
    'hazel1': dict(shrub, height=2.3, width=3.3, trunk=.060, lean=(-.2, .1), seed=409, size=.52, sprays=1100, wood=(.120, .052, .040), twig=(.130, .044, .032), ragged=.26, holes=.30, tiers=((5, (.20, .50), (.80, 1.02), .05), (7, (.55, .95), (.46, .80), .12), (6, (.82, 1.05), (.20, .42), .18))),
    # Canes as long as a man is tall, up in an arch and down again until the tip strikes root.
    'briar0': dict(shrub, shoot=briar_shoot, leaves=briar_leaves, height=1.75, width=4.2, trunk=.050, lean=(.1, .2), seed=419, size=.46, sprays=1300, wood=(.105, .060, .042), twig=(.090, .050, .034), dip=.95, fan=.42, gap=.34, clump=.20, clumps=2, ragged=.24, holes=.24, low=.10, tiers=((6, (.45, .75), (.72, 1.0), .16), (8, (.75, 1.05), (.45, .80), .26), (6, (.55, 1.0), (.22, .42), .16))),
    # In May, before their leaves are full: the rose azalea is a low dome, the white one stands in tiers.
    'azalea0': dict(shrub, sheet='azalea', cell=384, shoot=azalea_shoot, leaves=azalea_leaves, height=1.9, width=3.0, trunk=.052, lean=(.1, .1), seed=461, size=.50, sprays=1150, wood=(.120, .088, .066), twig=(.110, .070, .046), ragged=.20, holes=.10, low=.10, gap=.36, clump=.22, flat=.62, tiers=((7, (.18, .55), (.80, 1.0), .05), (8, (.65, 1.0), (.46, .76), .12), (6, (.85, 1.05), (.20, .40), .16))),
    'azalea1': dict(shrub, sheet='snow', cell=384, shoot=snow_shoot, leaves=snow_leaves, height=2.7, width=3.4, trunk=.062, lean=(-.2, .2), seed=467, size=.54, sprays=1050, wood=(.150, .118, .090), twig=(.120, .080, .050), ragged=.30, holes=.22, low=.12, gap=.44, clump=.26, flat=.46, tiers=((6, (.25, .55), (.84, 1.02), .05), (7, (.60, .95), (.52, .82), .08), (6, (.82, 1.05), (.24, .46), .14))),
    'olive2': dict(olive, height=6.6, width=8.2, bole=1.25, low=1.7, lead=.34, trunk=.50, boughs=26, heart=3, lean=(.8, -.4), seed=211),
    'olive3': dict(olive, height=5.4, width=5.6, bole=1.15, low=1.4, lead=.40, trunk=.26, boughs=18, heart=2, lean=(-.5, .3), seed=223, sprays=2500, turn=.60),
    # For a tub in an arena, seen from three metres: true leaves on small sprays. Not in public/trees until somebody plants it.
    'olive9': dict(olive, height=2.05, width=1.25, bole=1.02, low=1.02, lead=.62, trunk=.034, foot='', flare=.10, boughs=15, heart=3, lean=(.03, .02), seed=271, bough=.16, clump=.10, clumps=8, twigs=5.5, size=.30, sprays=1500, ragged=.10, holes=.04, crook=.12, square=2.0, skirt=-.8, limbs=2600),
    'gum2': dict(gum, height=21.0, width=12.0, bole=6.8, low=6.2, lead=.78, trunk=.24, storeys=((.42, .74, 2, .74), (.55, 1.0, 3, .95), (.68, 1.0, 4, 1.10), (.80, .84, 4, 1.15), (.92, .42, 3, 1.05)), lean=(.9, -.4), seed=601, over=(9.4, 'beech', (.132, .124, .108))),
    'gum3': dict(gum, height=19.0, width=8.4, bole=5.8, low=5.0, lead=.86, trunk=.18, storeys=((.40, .70, 2, .66), (.52, .96, 3, .80), (.62, 1.0, 3, 1.0), (.73, 1.0, 3, 1.05), (.83, .82, 3, 1.0), (.93, .40, 2, .90)), lean=(-.7, .5), seed=617, over=(8.4, 'beech', (.122, .114, .098))),
    'gum4': dict(gum, height=12.0, width=7.8, bole=1.9, low=1.5, lead=.70, trunk=.15, bough=1.35, storeys=((.27, .80, 2, .80), (.42, 1.0, 4, .95), (.58, 1.0, 4, 1.05), (.74, .84, 4, 1.10), (.89, .42, 3, 1.0)), lean=(.5, .8), seed=613, sprays=2900, over=(5.2, 'beech', (.128, .120, .102))),
    'cypress2': dict(cypress, sheet='tufts', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=sprig_shoot, wood=(.062, .050, .040), point=.12, gap=.28, taper=.62, height=14.5, width=2.3, bole=.4, low=.10, lead=.955, trunk=.20, boughs=90, lean=(.10, .05), seed=227, size=0.4, ragged=.26, limbs=1700, over=(.75, 'cypress', (.030, .034, .015)), spire=.42, plumes=(1000, 15, .70, .12, .13, .012), skirt_=.4, bunches=(4600, .29, .17, .02, .50), vary=.24, rust=.10, hull=(.66, .26, 3.0, .12), fill=0.24),
    'cypress3': dict(cypress, sheet='tufts', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=sprig_shoot, wood=(.062, .050, .040), point=.12, gap=.28, taper=.62, height=11.0, width=2.2, bole=.4, low=.08, lead=.955, trunk=.15, boughs=90, lean=(-.15, .10), seed=229, size=0.4, ragged=.40, limbs=1500, over=(.75, 'cypress', (.030, .034, .015)), spire=.52, plumes=(1000, 15, .70, .12, .13, .012), skirt_=.4, bunches=(4600, .29, .17, .02, .50), vary=.24, rust=.10, hull=(.66, .26, 3.0, .12), fill=0.24),
    'stone2': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=14.2, width=15.4, bole=7.2, low=10.0, lead=.50, trunk=.36, lean=(1.0, -.5), seed=233, boughs=170, bough=1.15, size=.44, rise=50, way=0.62, firm=.62, ragged=.26, umbrella=(0.8, 0.8, 0.05, 0.06), pads=(16000, .80, .12), thin=0.425, tufts=(12000, .80, .22, .25), clumps=4, holes=.05, fill=.42),
    'stone3': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=11.0, width=10.8, bole=5.2, low=7.6, lead=0.46, trunk=.26, lean=(-.9, .4), seed=239, crook=.10, boughs=96, bough=1.06, size=.44, rise=44, ragged=.30, holes=.05, umbrella=(0.76, 0.82, 0.05, 0.06), pads=(11000, .86, .14), thin=1.000, tufts=(4600, .80, .22, .25), clumps=4, way=0.6, fill=.42),
    'giant2': dict(giant, height=33.0, width=22.0, bole=17.5, low=19.0, lead=.78, trunk=.66, boughs=25, heart=3, lean=(.8, .5), seed=241),
    'giant3': dict(giant, height=26.0, width=15.0, bole=13.0, low=13.0, lead=.86, trunk=.42, boughs=24, heart=2, lean=(-.9, .6), seed=251, bough=1.8, ragged=.32, sprays=3400, fray=1, lianas=6, turn=.60),
    'giant4': dict({k: v for k, v in giant.items() if k not in ('foot', 'guests', 'lianas')}, height=13.5, width=9.6, bole=3.2, low=1.6, lead=.90, trunk=.17, boughs=26, heart=2, lean=(.9, -.5), seed=269, bough=1.30, clump=.62, clumps=8, size=.96, sprays=4400, fray=1, ragged=.46, holes=.16, skirt=-.62, belly=.36, flat=.34, rise=12, taper=.35, turn=.44, wood=(.105, .092, .072), limbs=5200),
    'palm3': dict(form='palm', shoot=palm_shoot, leaves=palm_leaves, cell=384, bark='palm', wood=(.235, .218, .185), twig=(.10, .12, .045), tile=1.2, size=1.12, light=.42, even=(.92, .92), flare=.35, height=13.5, width=8.0, trunk=.17, fronds=23, long=4.5, seed=257, limbs=5200),
    'cherry0': dict(cherry, height=8.6, width=14.5, bole=1.25, low=1.6, lead=0, trunk=.31, lean=(1.6, .5), seed=151, turn=.62, tiers=((7, (.86, 1.02), (.34, .46), .16), (7, (.58, .84), (.60, .74), .14), (5, (.22, .52), (.86, .97), .06))),
    'cherry1': dict(cherry, height=10.0, width=12.5, bole=1.7, low=2.0, lead=0, trunk=.27, lean=(-1.4, .8), seed=163, turn=.64, tiers=((6, (.80, 1.02), (.40, .54), .15), (7, (.56, .84), (.66, .80), .12), (5, (.20, .50), (.90, .99), .05))),
    'cherry2': dict(cherry, height=7.6, width=8.6, bole=1.9, low=1.0, lead=0, trunk=.21, lean=(.5, .5), seed=167, turn=.40, weep=1.9, outward=.10, dip=1.1, fan=1.0, curtain=4.2, clumps=2, twigs=4.4, crook=.10, tiers=((6, (.72, 1.0), (.62, .74), .34), (6, (.40, .70), (.80, .90), .26), (4, (.12, .36), (.90, .98), .10))),
    'spruce0': dict(spruce, height=21.0, width=8.8, bole=1.0, low=.5, lead=.985, trunk=.28, boughs=96, lean=(.25, .1), seed=173, side=.16, short=.18, miss=.10, ragged=.32, holes=.10, drop=.38, cone=.80),
    'spruce1': dict(spruce, height=25.0, width=6.8, bole=1.0, low=8.8, lead=.985, trunk=.24, boughs=66, lean=(-.35, .1), seed=181, ragged=.42, sprays=2500, cone=.62, side=.26, short=.24, miss=.16, holes=.14, drop=.42, dead=(26, 2.2)),
    # The leader broke and two boughs went on, a third of the needles has gone.
    'spruce2': dict(spruce, height=19.0, width=7.6, bole=1.0, low=3.4, lead=.70, fork=.68, trunk=.29, boughs=70, lean=(.5, -.3), seed=197, ragged=.40, sprays=2400, cone=.60, side=.28, short=.26, miss=.18, holes=.20, drop=.46, dead=(20, 1.4), turn=.66),
    # Subalpine fir: a church spire that sheds its snow.
    'spruce3': dict(spruce, sheet='fir', shoot=spruce_shoot, leaves=fir_leaves, height=18.0, width=4.6, bole=1.0, low=.35, lead=.99, trunk=.20, boughs=112, lean=(.15, -.2), seed=307, side=.18, short=.16, miss=.08, ragged=.30, cone=1.02, drop=.20, gap=.52, sprays=2900, weep=.45, outward=.8, holes=.08, size=.86, turn=.52),
    # Western larch in the field and the planted larches of Karuizawa: tall, thin, open to the sky.
    'spruce4': dict(spruce, sheet='larch', shoot=larch_shoot, leaves=larch_leaves, wood=(.120, .078, .056), twig=(.150, .110, .062), height=24.0, width=8.6, bole=1.4, low=5.4, lead=.985, trunk=.25, boughs=64, lean=(-.4, .5), seed=313, side=.20, short=.22, miss=.10, ragged=.36, cone=.70, drop=.12, gap=.74, sprays=2100, weep=.55, outward=.45, holes=.16, size=1.05, light=.30, turn=.50, dead=(14, 2.6), even=(.92, .92)),
    # Sugi: a round-headed column, the needles in heavy tails, a bare red stem below.
    'spruce5': dict(spruce, sheet='sugi', shoot=sugi_shoot, leaves=sugi_leaves, cell=384, wood=(.150, .092, .064), height=20.0, width=7.4, bole=1.2, low=1.6, lead=.96, trunk=.34, boughs=92, lean=(.2, .3), seed=331, side=.16, short=.20, miss=.10, ragged=.28, cone=.52, drop=.18, gap=.66, clump=.34, sprays=3000, weep=.10, outward=.62, holes=.10, size=.94, turn=.46),
    'spruce6': dict(spruce, sheet='sugi', shoot=sugi_shoot, leaves=sugi_leaves, cell=384, wood=(.150, .092, .064), height=26.0, width=6.6, bole=1.2, low=11.0, lead=.97, trunk=.33, boughs=70, lean=(-.3, -.2), seed=337, side=.24, short=.24, miss=.14, ragged=.38, cone=.50, drop=.22, gap=.66, clump=.34, sprays=2300, weep=.15, outward=.60, holes=.14, size=.96, turn=.44, dead=(16, 5.0)),
    'beech0': dict(beech, quality=70, height=18.5, width=17.5, bole=2.8, low=1.6, lead=.70, trunk=.48, boughs=36, heart=5, lean=(.3, .2), seed=71, turn=.50),
    'beech1': dict(beech, height=21.0, width=14.0, bole=4.6, low=3.0, lead=.82, trunk=.42, boughs=36, heart=5, lean=(-.2, .3), seed=83, turn=.66, ragged=.18),
    # Plains cottonwoods: some lean, some have lost their lower limbs, and no crown is round.
    'poplar0': dict(poplar, height=16.4, width=10.4, bole=3.6, low=3.4, lead=.86, trunk=.27, boughs=27, heart=3, lean=(.9, -.3), seed=503, turn=.62),
    'poplar1': dict(poplar, height=15.2, width=8.0, bole=4.4, low=4.6, lead=.90, trunk=.22, boughs=22, heart=2, lean=(-.7, .5), seed=509, turn=.58, ragged=.46),
    'poplar2': dict(poplar, height=13.8, width=9.6, bole=3.0, low=3.2, lead=.70, trunk=.24, boughs=23, heart=3, lean=(.3, 1.0), seed=521, turn=.66, holes=.34),
    'poplar0': dict(poplar, height=16.6, width=8.6, bole=4.4, low=3.8, lead=.90, trunk=.19, boughs=30, heart=3, lean=(.9, -.3), seed=503, turn=.62),
    'poplar1': dict(poplar, height=15.4, width=6.6, bole=5.0, low=4.8, lead=.93, trunk=.16, boughs=26, heart=2, lean=(-.7, .5), seed=509, turn=.58, ragged=.54),
    'poplar2': dict(poplar, height=14.2, width=7.8, bole=3.6, low=3.6, lead=.78, trunk=.18, boughs=27, heart=3, lean=(.3, 1.0), seed=521, turn=.66, holes=.46),
    # Lombardy poplars along a road: every bough goes up beside the stem and ends below the tip, so the crown is a flame with lesser flames at its sides.
    'poplar3': dict(poplar, height=15.5, width=5.0, bole=1.9, low=2.0, lead=.985, trunk=.14, boughs=40, lean=(.12, -.1), seed=541, turn=.50, tiers='flame', point=.22, taper=.26, gap=.44, ragged=.62, clump=.34, twigs=4.2, holes=.20, flat=1.5, weep=-2.2, outward=.10, rise=66, crook=.045, sprays=1900, limbs=6000),
    'poplar4': dict(poplar, height=14.5, width=5.2, bole=2.8, low=3.2, lead=.97, trunk=.13, boughs=34, lean=(-.2, .15), seed=547, turn=.55, tiers='flame', point=.20, taper=.22, gap=.46, ragged=.66, clump=.38, twigs=4.0, holes=.26, flat=1.5, weep=-2.2, outward=.12, rise=62, crook=.05, sprays=1700, limbs=5000),
    # Young limes of an avenue, clipped to a cone when they were planted and left to grow since: broad below, one leader, twigs standing out of the sides.
    'lime0': dict(poplar, height=11.2, width=5.6, bole=1.9, low=1.7, lead=.985, trunk=.12, boughs=86, lean=(.15, -.10), seed=601, turn=.50, tiers='flame', point=.26, taper=.74, gap=.44, ragged=.46, clump=.40, twigs=5.0, holes=.05, flat=1.35, weep=-1.0, outward=.36, rise=48, crook=.05, sprays=3300, limbs=7000, size=.86, sheet='poplar'),
    'lime1': dict(poplar, height=10.2, width=5.8, bole=2.2, low=2.0, lead=.97, trunk=.11, boughs=74, lean=(-.20, .16), seed=607, turn=.55, tiers='flame', point=.34, taper=.60, gap=.48, ragged=.54, clump=.44, twigs=5.0, holes=.09, flat=1.35, weep=-1.0, outward=.40, rise=44, crook=.06, sprays=3000, limbs=7000, size=.86, sheet='poplar'),
    'birch1': dict(birch, height=15.5, width=7.6, bole=2.8, low=2.2, lead=.95, trunk=.15, boughs=26, heart=3, lean=(.5, -.2), seed=97, turn=.62, spire=(.60, 15)),
    'birch2': dict(birch, height=12.0, width=6.4, bole=1.9, low=1.6, lead=.94, trunk=.11, boughs=20, heart=2, lean=(-.4, .3), seed=101, turn=.44, spire=(.60, 12)),
    # The parks of Rome. Old stone pines have thrown off every bough but the top ones: a bare stem of twelve metres and more, seldom
    # straight, and on it a deep dome of single cushions with sky between them. Old cypresses have grown broad and hang open in
    # storeys, the planted young ones stand like posts.
    'roman0': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=20.5, width=11.6, bole=9.6, low=17.1, lead=0.5, trunk=.31, lean=(1.4, -.8), seed=403, boughs=150, bough=1.12, size=.44, rise=58, way=0.62, firm=.70, umbrella=(0.7, 0.8, 0.04, 0.05), pads=(14000, .74, .10), thin=0.729, tufts=(7000, .80, .22, .25), ragged=.22, clumps=4, holes=.05, fill=.42),
    'roman1': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=16.5, width=16.0, bole=6.6, low=10.8, lead=0.46, trunk=.37, lean=(-1.1, .9), seed=313, boughs=205, bough=1.15, size=.44, rise=50, way=0.62, firm=.62, ragged=.26, umbrella=(0.8, 0.8, 0.05, 0.06), pads=(16000, .80, .12), thin=0.425, tufts=(12000, .80, .22, .25), clumps=4, holes=.05, fill=.42),
    'roman2': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=23.5, width=10.4, bole=12.4, low=20.2, lead=0.58, trunk=.29, lean=(2.2, 1.1), seed=367, crook=.08, boughs=112, bough=1.08, size=.44, rise=60, way=0.6, firm=.72, ragged=.26, holes=.05, umbrella=(0.66, 0.8, 0.03, 0.05), pads=(11000, .72, .08), thin=0.879, tufts=(5800, .80, .22, .25), clumps=4, fill=.42),
    'roman3': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=13.2, width=7.4, bole=5.0, low=8.9, lead=0.44, trunk=.24, lean=(-.6, -.5), seed=331, boughs=62, bough=1.02, size=.44, rise=46, ragged=.28, holes=.05, pads=(9600, .92, .18), thin=1.000, tufts=(3400, .80, .22, .25), clumps=4, umbrella=(0.84, 0.8, 0.05, 0.06), way=0.58, fill=.42),
    'roman4': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=14.4, width=8.8, bole=5.8, low=10.4, lead=0.46, trunk=.27, lean=(1.3, .7), seed=419, crook=.10, boughs=84, bough=1.06, size=.44, rise=44, ragged=.30, holes=.05, umbrella=(0.76, 0.82, 0.05, 0.06), pads=(11000, .86, .14), thin=1.000, tufts=(4600, .80, .22, .25), clumps=4, way=0.6, fill=.42),
    'roman5': dict(pinea, shoot=pom_shoot, leaves=brush_leaves, calm=.45, height=18.2, width=9.8, bole=7.6, low=13.9, lead=0.5, trunk=.28, lean=(-1.2, .6), seed=431, crook=.07, boughs=92, bough=1.08, size=.44, rise=56, way=0.6, firm=.66, ragged=.24, umbrella=(0.72, 0.8, 0.04, 0.05), pads=(11500, .78, .10), thin=0.944, tufts=(5400, .80, .22, .25), clumps=4, holes=.05, fill=.42),
    'cypress4': dict(cypress, sheet='cupressus', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=cord_shoot, wood=(.062, .050, .040), point=.20, gap=.27, taper=.86, height=19.5, width=6.2, bole=1.6, low=1.2, lead=.955, trunk=.25, boughs=130, lean=(.3, -.2), seed=337, ragged=.30, size=.42, clump=.24, limbs=2600, base=2000, over=(2.6, 'cypress', (.030, .034, .015)), spire=.66, plumes=(2100, 26, 0.85, 0.22, 0.3, 0.02), line=[(0, .45), (.04, .80), (.12, .98), (.22, 1), (.40, .94), (.55, .82), (.68, .67), (.80, .48), (.90, .30), (.96, .17), (1, .05)], skirt_=1.7, bunches=(6500, .42, .32, .02, .85), upright=(.30, .17), vary=.16, rust=.07, hull=(.70, .17, 1.9, .20), fill=0.24),
    # No spires either: on photographs 100, 868 and 1740 of the Rome list they swell a man's height above the foot, stand as columns from there and end blunt.
    # The two broad old ones at the ends of the lawn have opened with age: one looks in between their boughs.
    'cypress7': dict(cypress, sheet='tufts', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=sprig_shoot, wood=(.062, .050, .040), point=.20, gap=0.3, taper=.86, height=27.0, width=10.2, bole=1.2, low=0.7, lead=.955, trunk=0.42, boughs=190, lean=(.3, -.2), seed=337, ragged=.36, size=0.62, clump=0.24, limbs=4200, base=3000, over=(1.4, 'cypress', (.030, .034, .015)), spire=.60, plumes=(4300, 26, 0.88, 0.27, 0.36, 0.035), line=[(0, .35), (.06, .72), (.16, 1), (.30, .95), (.45, .83), (.60, .68), (.75, .50), (.88, .33), (.96, .20), (1, .05)], skirt_=1.0, bunches=(6350, .57, .76, .04, 1.9), vary=.20, rust=0.2, hull=(.80, .20, 1.9, .20), fill=0.24),
    # What the two oldest have become (photographs 868, 2171, 2766 and 3131): a bare foot, level boughs, and on each a round cushion as wide as a man is tall, dark
    # under it, with the sky between two of them. No line is left of the cone; the top is two or three knobs.
    'cypress11': dict({k: v for k, v in cypress.items() if k != 'tiers'}, sheet='tufts', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=sprig_shoot, wood=(.062, .050, .040), height=25.0, width=12.0, bole=2.0, low=1.9, lead=.93, trunk=.46, boughs=12, bough=1.78, skirt=-.3, square=2.2, taper=.1, crook=.06, rise=44, firm=.5, way=.34, lean=(.5, -.3), seed=353, ragged=.16, size=.58, clumps=6, clump=.42, twigs=4., flat=.8, holes=.02, limbs=6000, base=3000, sprays=9000,
        storeys=[(.115, .84, 6, 1.0), (.18, 1.0, 9, 1.08), (.20, .42, 3, 1.1), (.255, 1.02, 9, 1.08), (.29, .42, 3, 1.1), (.335, .98, 9, 1.05), (.38, .40, 3, 1.1), (.415, .93, 9, 1.0), (.46, .38, 3, 1.05), (.495, .86, 8, .98), (.54, .34, 3, 1.0), (.575, .79, 7, .95), (.62, .28, 2, 1.0), (.655, .70, 7, .88), (.735, .59, 6, .85), (.76, .1, 1, .95), (.81, .47, 5, .80), (.875, .34, 4, .76), (.925, .20, 3, .70), (.965, .05, 1, .62)], pads=(12700, .84, .55), hollow=.22, vary=.20, fill=.24),
    'cypress5': dict(cypress, sheet='cupressus', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=cord_shoot, wood=(.062, .050, .040), point=.12, gap=.28, taper=.62, height=17.5, width=2.4, bole=.5, low=.3, lead=.955, trunk=.16, boughs=90, lean=(.15, .1), seed=347, size=0.4, ragged=.21, limbs=2000, over=(.75, 'cypress', (.030, .034, .015)), spire=.42, plumes=(1000, 15, .70, .12, .13, .012), skirt_=.4, bunches=(5200, .29, .17, .02, .50), upright=(.22, .14), vary=.24, rust=.06, hull=(.66, .26, 3.0, .12), fill=0.24),
    # The five slim ones at the edge of the lawn, measured against the horses that go by them (photographs 279, 120 and 1740): thirteen metres high and hardly more
    # than one wide, no spire but a pole that ends blunt, as if it had been combed upwards. No tuft on it is longer than a hand.
    'cypress12': dict(cypress, sheet='cupressus', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=cord_shoot, wood=(.062, .050, .040), point=.12, gap=.28, taper=1.15, height=13.0, width=1.5, bole=.3, low=.15, lead=.965, trunk=.13, boughs=80, crook=.012, lean=(.05, .04), seed=359, size=.26, ragged=.13, limbs=1500, over=(.6, 'cypress', (.030, .034, .015)), spire=.42, plumes=(1000, 15, .70, .12, .13, .012), line=[(0, .84), (.04, .95), (.16, 1), (.34, .92), (.50, .80), (.67, .70), (.82, .58), (.92, .46), (.97, .38), (.99, .28), (1, .14)], skirt_=.05, bunches=(6300, .25, .07, .012, .42), upright=(.16, .11), vary=.20, rust=.03, hull=(.66, .26, 3.0, .12), fill=.24),
    'cypress6': dict(cypress, sheet='cupressus', leaves=cupressus_leaves, even=(1.75, 1.75), shoot=cord_shoot, wood=(.062, .050, .040), point=.15, gap=.28, taper=.80, height=16.5, width=5.4, bole=1.4, low=1.3, lead=.955, trunk=.22, boughs=120, lean=(-.2, .1), seed=349, ragged=.36, size=.42, clump=.20, limbs=3000, over=(3.0, 'cypress', (.030, .034, .015)), spire=.70, plumes=(1900, 26, 0.85, 0.23, 0.36, 0.03), line=[(0, .18), (.05, .48), (.12, .82), (.22, 1), (.36, .95), (.50, .84), (.62, .67), (.74, .51), (.85, .39), (.93, .31), (.98, .20), (1, .06)], skirt_=2.2, bunches=(6000, .40, .32, .02, .85), upright=(.30, .17), vary=.16, rust=.07, hull=(.66, .20, 2.5, .20), fill=0.24),
    # Markopoulo: the row behind the judges' house gets no water. Narrow spikes that go up and out one above the other, sky between them,
    # a bare foot. The second one has two leaders, the third is hardly more than a pole with tufts.
    'cypress8': dict(cypress, height=10.4, width=4.0, bole=.7, low=.4, lead=.985, trunk=.060, boughs=64, lean=(.25, -.15), seed=917, **dict(starved, sprays=3300, miss=.04)),
    'cypress9': dict(cypress, height=9.8, width=3.7, bole=.9, low=.5, lead=.74, fork=.46, trunk=.055, boughs=60, lean=(-.3, .2), seed=923, **dict(starved)),
    'cypress10': dict(cypress, height=10.8, width=2.9, bole=1.0, low=.6, lead=.99, trunk=.055, boughs=50, lean=(.25, -.15), seed=931, **dict(starved, sprays=1700, miss=.10)),
    # La Baule: the old one that shows over the bank, a tall cone with two leaders and a broad young one, both dense to the ground.
    'monterey0': dict(spreading, boughs=52, climb=.25, fan=(22, .42, .85, (4, 70)), arm=(3.4, .42), slim=.21, splay=.38, point=.85, bough=1.55, clumps=3, height=17.5, width=15.5, bole=5.6, low=6.4, lead=.10, trunk=.60, lean=(-1.6, .9), seed=533, rise=40, ragged=.45, holes=.05, flat=.4, rough=.60, crook=.10, tufts=(80000, .62, .9, .18), pads=(9000, .34, .2), thin=.0845, fill=.32, size=.30),
    'monterey1': dict(monterey, leaves=monterey_leaves, shoot=feather_shoot, even=(1.3, 1.3), weep=-1.0, tilt=(.35, .80), height=17.0, width=11.5, bole=.9, low=.6, lead=.62, fork=.50, trunk=.50, boughs=135, lean=(-.8, .5), seed=523, cone=.46, belly=.30, drop=-.55, gap=.46, clump=.56, twigs=9.0, holes=.03, side=.34, short=.26, miss=.03, ragged=.34, flat=.55, size=.60, sprays=27000, stop=.925, thin=.25),
    'monterey2': dict(spreading, boughs=56, climb=.35, fan=(25, .42, .88, (4, 74)), arm=(3.4, .42), slim=.21, splay=.38, point=.85, bough=1.55, clumps=3, height=16.5, width=17.0, bole=2.3, low=3.2, lead=.10, trunk=.66, lean=(.8, -.6), seed=547, rise=44, ragged=.36, holes=.05, flat=.4, rough=.60, crook=.09, tufts=(92000, .62, .9, .18), pads=(9000, .3, .2), thin=.0732, fill=.32, size=.30),
    # Kralingen: the Lombardy poplar that stands alone behind the ring, and the grey-green ones in a row along the Kralingseweg.
    'abele0': dict(abele, height=22.0, width=8.4, bole=1.6, low=1.8, lead=.985, trunk=.30, boughs=112, lean=(.35, -.1), seed=571, tiers='flame', point=.34, taper=.34, gap=.55, ragged=.60, clump=.42, twigs=3.6, holes=.09, flat=1.5, weep=-1.9, outward=.12, turn=.50, side=.26, rise=70, sprays=4700, limbs=8000),
    'abele1': dict(abele, height=20.0, width=9.0, bole=4.4, low=3.2, lead=.95, trunk=.28, boughs=44, heart=5, lean=(.6, .3), seed=577, turn=.60),
    'abele2': dict(abele, height=18.0, width=8.0, bole=3.2, low=2.4, lead=.93, trunk=.24, boughs=36, heart=4, lean=(-.7, .4), seed=587, turn=.50, holes=.22, ragged=.32),
    # Rome, round the clock house: pines of forty years, drawn up between the others, forked, with grey stems and airy crowns one looks through.
    'pine5': dict(aleppo, height=16.5, width=11.0, bole=5.0, low=4.6, lead=.96, trunk=.20, lean=(1.5, .5), seed=601),
    'pine6': dict(aleppo, height=14.5, width=10.0, bole=4.0, low=3.8, lead=.94, trunk=.18, lean=(-1.0, .9), seed=613, rise=46, crook=.11, holes=.54, clump=.37),
    'pine1': dict(wald, height=22.4, width=10.4, bole=9.4, low=8.4, lead=.965, trunk=.27, boughs=46, heart=4, lean=(.3, .1), seed=131, taper=.52, holes=.20),
    'pine2': dict(wald, clump=.44, height=18.0, width=8.4, bole=4.6, low=3.8, lead=.96, trunk=.22, boughs=40, heart=4, lean=(-.2, .2), seed=127, taper=.60, belly=.26, holes=.16),
    # The Scots pine of the old Caledonian wood: a bare stem that turns fox red half way up, and a flat, broken crown.
    'pine3': dict(wald, height=17.5, width=12.0, bole=8.6, low=7.4, lead=.84, trunk=.31, boughs=34, heart=4, lean=(.7, .3), seed=277, over=(9.2, 'beech', (.27, .142, .078)), rise=24, taper=.16, belly=.52, bough=1.5, clump=.50, ragged=.50, holes=.30, crook=.085, square=1.6),
    'pine4': dict(wald, height=13.5, width=10.5, bole=4.6, low=4.4, lead=.78, trunk=.29, boughs=30, heart=4, lean=(-1.1, .5), seed=283, over=(6.6, 'beech', (.27, .142, .078)), rise=30, taper=.10, belly=.50, bough=1.55, clump=.50, ragged=.54, holes=.32, crook=.11, square=1.6),
    # The sycamore of the creeks: brown plates at the foot, and above them limbs as white as bone.
    'maple3': dict(maple, height=22.0, width=19.0, bole=4.6, low=4.2, lead=.74, trunk=.56, boughs=30, heart=4, lean=(.8, -.4), seed=293, over=(4.6, 'beech', (.50, .475, .405)), rise=40, ragged=.30, holes=.24, bough=2.3, clump=.92, sprays=3400, turn=.55, size=.95),
    'oak3': dict(oak, base=11000, height=15.0, width=16.5, bole=2.9, low=2.0, lead=.58, trunk=.50, boughs=27, heart=3, lean=(.2, .5), seed=131, turn=.80, ragged=.22, holes=.10, sprays=2100, bare=.50, limbs=11000, light=.52),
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


def upper(g, V):
    """Which wood wears the bark of the upper stem: fox red on a Scots pine, white on a sycamore. The edge is ragged."""
    if 'over' not in g: return np.zeros(len(V), bool)
    a = np.arctan2(V[:, 2], V[:, 0]); return V[:, 1] + .9 * np.sin(a * 2 + 1) + .5 * np.sin(a * 5 + V[:, 1] * 2.1) + .45 * np.sin(a * 9 - V[:, 1] * 5.3 + 2) > g['over'][0]


class Art:
    """What all trees of a species share: their bark, and six shoots in four stages of colour."""

    def __init__(self, g, season):
        r = np.random.default_rng(5); painted = PAINTED.get(g['bark']); load = lambda k, m: np.asarray(Image.open(f"{BARK}/{g['bark']}_{k}.jpg").convert(m).resize((512, 512), Image.LANCZOS), 'f4'); b, h = painted() if painted else (lin(load('diff', 'RGB') / 255), load('disp', 'L')); lo, hi = (0, 1) if painted else np.percentile(h, [3, 90])
        # No light reaches the bottom of a crack. The game also reads the depth from this dark.
        b = b * (.12 + .88 * np.clip((h - lo) / (hi - lo), 0, 1.15) ** 1.3)[..., None]; self.bark = np.dstack([b, np.ones(b.shape[:2])]).astype('f4'); self.tint = np.array(g['wood'], 'f4') / b.mean((0, 1)); self.high = None
        if 'over' in g: u = PAINTED[g['over'][1]]()[0]; self.high = np.dstack([u, np.ones(u.shape[:2])]).astype('f4'), np.array(g['over'][2], 'f4') / u.mean((0, 1))
        self.cell = g.get('cell', CELL); twig = np.ones((8, 8, 4), 'f4'); twig[..., :3] = g['twig']
        shoots = [g['shoot'](np.random.default_rng(100 + i)) for i in range(VARIANTS)]; self.fine, self.far, self.C, self.A = [], [], [], []
        for pool in g['leaves'](season):
            sheets, shapes = atlas(pool, r)
            for s in shoots: self.add(s, sheets, shapes, twig)
        self.stages = len(self.fine) // VARIANTS
        self.crisp = 'bunches' in g
        for shoot, pool, *_ in g.get('guests', ()): self.add(shoot(np.random.default_rng(140)), *atlas(pool(), r), twig)

    def add(self, s, sheets, shapes, twig): a, C, A = dressed(s, sheets, shapes, twig, True); self.fine.append(a); self.far.append(dressed(s, sheets, shapes, twig, False)[0]); self.C.append(C); self.A.append(A)

    def sheet(self, ss=3):
        """The pictures of the sprays: colour, cover, relief and how deep a leaf lies."""
        CELL = self.cell; k = len(self.fine); rows = -(-k // 4); out = np.zeros((rows * CELL, 4 * CELL, 8), 'f4'); n = CELL * ss; down = lambda x: x.reshape(CELL, ss, CELL, ss, -1).mean((1, 3))
        for i, parts in enumerate(self.fine):
            zb = np.full((n, n), -1e9); q = np.zeros((n, n, 8), 'f4')
            for p in parts: v = p['v']; draw(np.stack([(v[:, 0] + .5) * n, (1 - (v[:, 1] + STEM)) * n, v[:, 2]], 1).astype('f8'), p['n'], p['uv'], p['f'], p['tex'], np.ones(3), float(p['leaf']), zb, q)
            if self.crisp:                                                        # a tuft: what stands in front of a leaf, a twig or a plume away, takes light from it
                from scipy.ndimage import gaussian_filter
                z = np.maximum(zb, -.25).astype('f4'); sky = np.ones_like(z)
                for s_, w_ in ((.017, 7.), (.055, 5.2), (.15, 3.2)): sky *= np.clip(1.08 - w_ * np.clip(gaussian_filter(z, s_ * n, mode='nearest') - z, 0, None), .10, 1.08)
                own = q[..., 3] > 0; sky = sky ** 2.1 * (.55 + .62 * np.clip(q[..., 4:7] @ np.array([0, .64, .77]), 0, 1)); q[..., :3] *= np.minimum(2.2, sky / np.mean(sky[own]))[..., None]
            a = q[..., 3:4]; deep = np.where(a[..., 0] > 0, np.clip(zb / .5 + .5, 0, 1), 0)[..., None]; full = np.concatenate([q[..., :3], q[..., 4:7], deep], 2) * a; full, a = down(full), down(a); im = spread(full / np.maximum(a, 1e-6), a); y, x = i // 4 * CELL, i % 4 * CELL; out[y:y + CELL, x:x + CELL] = np.concatenate([im, a], 2)
        return out


STEM = .05                                                                       # this much of a spray's picture lies below the place it grows from


def spread(im, a):
    """Carry the colour of the leaves into the gaps, so that no dark rim shows in the smaller copies."""
    i = distance_transform_edt(a[..., 0] < .5, return_distances=False, return_indices=True); return np.where(a > .5, im, gaussian_filter(im[i[0], i[1]], (1.5, 1.5, 0)))


def through(cloud, extinction):
    """How much light the crown lets through to a point along five axes, and from the sky."""
    q, A = cloud; lo = q.min(0) - .3; hi = q.max(0) + .3; cell = max((hi - lo).max() / 190, .05); n = np.ceil((hi - lo) / cell).astype(int) + 1; k = ((q - lo) / cell).astype(int); grid = gaussian_filter(np.bincount(np.ravel_multi_index(k.T, n), A, n.prod()).reshape(n) / cell ** 2 * extinction, 1.0)
    past = lambda g, ax: np.cumsum(g, ax) - g * .5; back = lambda ax: np.flip(past(np.flip(grid, ax), ax), ax); F = [back(0), past(grid, 0), back(1), back(2), past(grid, 2)]
    def at(P): T = [np.exp(-map_coordinates(g, ((P - lo) / cell - .5).T, order=1, mode='nearest')) for g in F]; return np.stack(T + [.42 * T[2] + .16 * (T[0] + T[1] + T[3]) + .10 * T[4]], 1)
    return at


def shade(g, tree):
    """Nobody sees into an old cypress. Behind its leaves stands a dark body in place of all the dead wood in there."""
    mid, prof = column(g, tree); lo = g['skirt_'] * 1.12 if 'plumes' in g else g['low'] * (1.1 if 'spire' in g else .5); u = np.linspace(.035, .965, 22); y = lo + (g['height'] - lo) * u; return mid(y) + np.stack([0 * y, y, 0 * y], 1), np.maximum(.03, g['width'] / 2 * prof(u) * (.93 - .36 * g['ragged']) - .55 * g['bunches'][2] - .06 if 'bunches' in g else g['width'] / 2 * prof(u) * (1 - .62 * g['ragged']) - g['hull'][3] - .10 * g['size'])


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
    # Counted like this the highest boughs come last and lose their leaves first. The trees that stand in the game were grown so; one that has to be green to its point says `tips`.
    if 'tips' in g: first = size == 1.
    outer = lambda p: np.clip((np.linalg.norm((p - tree.centre) / [g['width'] / 2, g['height'] * .6, g['width'] / 2], axis=1) - .52) / .34, 0, 1)
    # The thinnest twigs are not built, so a tuft all alone would hang in the air.
    from scipy.spatial import cKDTree
    near_ = cKDTree(at); company = np.array([len(q) for q in near_.query_ball_point(at, 1.0)]) >= 7; at, axis, bough, size, first = at[company], axis[company], bough[company], size[company], first[company]
    # A tree that has lost half its leaves keeps those on the low and sheltered boughs.
    if 'bare' in g: high = (at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1]); own = r.normal(size=bough.max() + 1); rank = r.random(len(at)) * .7 + g['bare'] * high + .30 * own[bough]; keep = np.zeros(len(at), bool); keep[np.argsort(rank)[:g['sprays']]] = True
    elif len(at) > g['sprays']: keep = np.zeros(len(at), bool); keep[np.argsort(r.random(len(at)) + ~first - g.get('fray', 0) * outer(at))[:g['sprays']]] = True   # every tip keeps its leaves
    else: keep = np.ones(len(at), bool)
    # At its outline a crown ends in short shoots with sky between them, inside the sprays are large and few.
    at, axis, bough, size = at[keep], axis[keep], bough[keep], size[keep] * g['size'] * r.uniform(.82, 1.16, keep.sum()) * (1 + g.get('fray', 0) * (.10 - .52 * outer(at[keep]))); lift, out_ = g['tilt']; out = unit(at - tree.centre * [1, .75, 1]); out = unit((at - tree.centre) * [1, 0, 1] + [0, .35, 0]) if g.get('tiers') == 'whorls' else out; axis = unit(axis + g.get('outward', .30) * out + r.normal(size=axis.shape) * .15 - np.array([0, g.get('weep', 0), 0])); size = size * np.clip(1.35 * (1 - (at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1])) + .34, 0, 1) if g.get('tiers') == 'whorls' else size
    if g.get('tiers') == 'whorls':                                                 # the last years stand close around the leader and end in one shoot
        up_ = np.clip(((at[:, 1:2] - at[:, 1].min()) / np.ptp(at[:, 1]) - .88) / .12, 0, 1); axis = unit(axis + np.array([0, 2.4, 0]) * up_); size = size * (1 - .55 * up_[:, 0]); own_ = tree.X[np.argmax(tree.X[:, 1])]
        if 'fork' not in g: at = at + (own_ - at) * [1, 0, 1] * up_ * .72
    if 'tips' in g: size = np.maximum(size, g['size'] * g['tips'] * r.uniform(.8, 1.15, len(size)) * (1 - .45 * np.clip(((at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1]) - .90) / .10, 0, 1)))                      # a thirsty cypress keeps its green longest at the very top
    Z = lift * np.array([0, 1., 0]) + out_ * out + r.normal(size=out.shape) * .30; Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); X = np.cross(axis, Z); R = np.stack([X, axis, Z], 2)
    high = (at[:, 1] - at[:, 1].min()) / np.ptp(at[:, 1]); far = np.linalg.norm((at - tree.centre) / [g['width'] / 2, g['height'] * .6, g['width'] / 2], axis=1); own = r.normal(size=bough.max() + 1); wave = np.sin(at @ np.array([.55, .35, -.45]) + 1) * .5; turned = np.clip(g['turn'] + .34 * (high - .5) + .55 * (far - .72) + g.get('moody', .13) * own[bough] + .10 * wave + r.normal(size=len(at)) * .11, 0, .999)
    stage = (turned * art.stages).astype(int); tile = stage * VARIANTS + r.integers(VARIANTS, size=len(at)); tone = np.exp(r.normal(size=(len(at), 1)) * .09 + .07 * own[bough][:, None]) * (1 + r.normal(size=(len(at), 3)) * .035); tone = np.clip(tone, .72, 1.38)
    if 'hull' in g and 'plumes' not in g: at, axis, Z, R, size, tile, tone, out = closed(g, tree, art, r, (at, axis, Z, R, size, tile, tone, out))
    if 'tufts' in g: at, axis, Z, R, size, tile, tone, out = tufted(g, tree, art, r)
    elif 'pads' in g: at, axis, Z, R, size, tile, tone, out = padded(g, tree, art, r)
    if 'plumes' in g: at, axis, Z, R, size, tile, tone, out = plumed(g, tree, art, r)
    if 'bunches' in g: at, axis, Z, R, size, tile, tone, out = bunched(g, tree, art, r)
    if 'guests' in g: at, axis, Z, R, size, tile, tone, out = visit(g, tree, art, r, (at, axis, Z, R, size, tile, tone, out))
    if 'split' in g: at, axis, Z, R, size, tile, tone, out = parted(g, r, (at, axis, Z, R, size, tile, tone, out))
    return at, axis, Z, R, size, tile, tone, out


def parted(g, r, old):
    """Crowns of the woods, seen as pictures: where one spray of a metre stood there are now several small ones, turned each its own way, so that
    a crown is made of leaves and not of twigs as large as a door. `split` is how many and how large. The built tree takes a share, see `thin`."""
    at, axis, Z, R, size, tile, tone, out = old; m, k = g['split']; pick = np.repeat(np.arange(len(at)), m); n = len(pick); X = R[pick][:, :, 0]; s = size[pick]
    along = r.uniform(-.05, .80, n); side = r.normal(size=n) * .27 * (1.15 - .5 * along); at = at[pick] + axis[pick] * (along * s)[:, None] + X * (side * s)[:, None] + Z[pick] * (r.normal(size=n) * .15 * s)[:, None]
    axis = unit(axis[pick] + X * (side * 1.1)[:, None] + r.normal(size=(n, 3)) * .34); Z = unit(Z[pick] + r.normal(size=(n, 3)) * .42); Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); tile = tile[pick] // VARIANTS * VARIANTS + r.integers(VARIANTS, size=n)
    return at, axis, Z, np.stack([np.cross(axis, Z), axis, Z], 2), s * k * r.uniform(.78, 1.22, n), tile, tone[pick] * np.exp(r.normal(size=(n, 1)) * .10), out[pick]


def lumps(p, seed):
    """Smooth noise from 0 to 1, one lump to the metre."""
    i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f); o = 0.
    for k in range(8): e = np.array([k & 1, k >> 1 & 1, k >> 2]); q = i + e; h = np.modf(np.abs(np.sin(q @ np.array([127.1, 311.7, 74.7]) + seed)) * 43758.5453)[0]; o = o + h * np.prod(np.where(e, f, 1 - f), axis=1)
    return o


def column(g, tree):
    """The leader at any height, and how wide a closed crown is there."""
    foot, belly, round_ = g['hull'][:3]; j, way = int(np.argmax(tree.X[:, 1])), []
    while j >= 0: way.append(tree.X[j]); j = tree.par[j]
    way = np.array(way)[::-1]; line = g.get('line')
    if line: X_, Y_ = np.array(line).T; return (lambda y: np.stack([np.interp(y, way[:, 1], way[:, 0]), 0 * y, np.interp(y, way[:, 1], way[:, 2])], 1)), lambda u: np.interp(u, X_, Y_)
    return (lambda y: np.stack([np.interp(y, way[:, 1], way[:, 0]), 0 * y, np.interp(y, way[:, 1], way[:, 2])], 1)), lambda u: (foot + (1 - foot) * np.clip(u / belly, 0, 1) ** .75) * (np.clip((1.012 - u) / (1 - belly), .004, 1) ** g['spire'] if 'spire' in g else 1 - np.clip((u - belly) / (1 - belly), 0, 1) ** round_ * .91)


def closed(g, tree, art, r, old):
    """An old cypress has no gaps: a hundred years of short shoots stand on it like a clipped hedge, in cushions with dark between them,
    from the grass to the tip. `hull` is how full it is at the foot, where it is widest, how round its shoulder is, how deep the
    cushions go and how many of them there are to the metre. Its boughs show only where one leaves the outline."""
    foot, belly, round_, deep, fine, n = g['hull']; W, H, lo = g['width'] / 2, g['height'], g['low'] * (.92 if 'spire' in g else .5); at, axis, Z, R, size, tile, tone, out = old
    mid, prof = column(g, tree); seed = g['seed'] % 97
    def hull(p):
        q = p - mid(p[:, 1]); e = np.stack([q[:, 0], q[:, 2]], 1) / np.maximum(1e-6, np.hypot(q[:, 0], q[:, 2]))[:, None]; ring = np.stack([e[:, 0] * W, p[:, 1], e[:, 1] * W], 1); u = np.clip((p[:, 1] - lo) / (H - lo), 0, 1)
        big = lumps(ring * [.34, .20, .34], seed) - .5; mids = lumps(ring * [1.15, .28, 1.15] + 9, seed + 1) - .5; c = np.clip(.5 + 1.5 * (.7 * (lumps(ring * [fine, fine * .6, fine] + 3, seed + 2) - .5) + .45 * (lumps(ring * [fine * 2.1, fine * 1.4, fine * 2.1], seed + 3) - .5)), 0, 1)
        if 'spire' in g:                                                         # flames one beside the other, twice as tall as wide, and a narrow dark line where two of them meet
            way = ring + .35 * np.stack([np.sin(ring[:, 1] * 1.7 + ring[:, 2] * 2), 0 * u, np.sin(ring[:, 1] * 1.4 + ring[:, 0] * 2 + 2)], 1); a_ = np.abs(lumps(way * [fine * .62, fine * .22, fine * .62] + 3, seed + 2) - .5) * 2; b_ = np.abs(lumps(way * [fine * 1.6, fine * .55, fine * 1.6] + 7, seed + 3) - .5) * 2; c = np.clip(np.clip(a_ * 3.0, 0, 1) ** .7 * .62 + np.clip(b_ * 2.6, 0, 1) ** .8 * .46 - .06, 0, 1)
        return W * prof(u) * (1 + g['ragged'] * (1.3 * big + 1.05 * mids)), c, np.hypot(q[:, 0], q[:, 2]), np.stack([e[:, 0], 0 * u, e[:, 1]], 1)
    t = np.linspace(0, 1, 400); s = np.cumsum(prof(t) + .02); y = lo + (H - lo) * np.interp((np.arange(n) + r.random(n)) / n, (s - s[0]) / (s[-1] - s[0]), t); a = np.arange(n) * 2.39996 + r.normal(size=n) * .4; p = mid(y) + np.stack([np.cos(a), y, np.sin(a)], 1)
    R_, c, _, e = hull(p); inner = r.random(n) < .30; c = np.where(inner, c * .25, c); at2 = mid(y) + np.stack([0 * y, y, 0 * y], 1) + e * np.maximum(.03, R_ - deep * (1 - c) - np.where(inner, .5, .3) * g['size'])[:, None]
    ax2 = unit(np.array([0, .85, 0]) + e * ((.10 + .42 * c) if 'spire' in g else (.45 + .60 * c))[:, None] + r.normal(size=(n, 3)) * (.20 if 'spire' in g else .30)); Z2 = e + r.normal(size=(n, 3)) * .32; Z2 = unit(Z2 - ax2 * (Z2 * ax2).sum(1, keepdims=True)); own = lumps(at2 * .8 + 5, seed + 4)
    turned = np.clip(g['turn'] + .62 * (c - .5) + .30 * (own - .5) + r.normal(size=n) * .10, 0, .999); tile2 = (turned * art.stages).astype(int) * VARIANTS + r.integers(VARIANTS, size=n); tone2 = ((.34 + 1.22 * c ** 1.3) * np.exp(r.normal(size=n) * .26) * (.90 + .24 * own))[:, None] * (1 + r.normal(size=(n, 3)) * .03)
    # Of what grew on the wood itself only that stays which stands in the outline, and here and there a shoot that has got away.
    R0, c0, d0, e0 = hull(at); stray = r.random(len(at)) < .05; keep = (d0 > R0 * .86) & (d0 < R0 * np.where(stray, 1.10, 1.0)) | (at[:, 1] > lo + (H - lo) * .93); tone = tone * (.55 + .6 * c0)[:, None]
    return tuple(np.concatenate([a[keep], b]) for a, b in zip((at, axis, Z, R, size, tile, tone, out), (at2, ax2, Z2, np.stack([np.cross(ax2, Z2), ax2, Z2], 2), g['size'] * r.uniform(.72, 1.12, n) * np.clip(R_ / .5, .55, 1), tile2, np.clip(tone2, .22, 2.0), e)))


def plumed(g, tree, art, r):
    """The skin of an old cypress seen from a hundred paces: some hundreds of plumes, each as long as a forearm, that stand up side by side,
    light at the tip and nearly black where one hides the foot of the next. Here and there one is missing and one looks into the dark.
    `plumes` is how many there are, how many sprays make one, how long and how wide it is, how far it leans out and how many are missing."""
    many, k, long_, wide, lean, miss = g['plumes']; W, H, lo = g['width'] / 2, g['height'], g['skirt_']; mid, prof = column(g, tree); seed = g['seed'] % 97
    t = np.linspace(0, 1, 400); s = np.cumsum(prof(t) + .03); y = lo + (H - lo) * np.interp((np.arange(many) + r.random(many)) / many, (s - s[0]) / (s[-1] - s[0]), t); a = np.arange(many) * 2.39996 + r.normal(size=many) * .5; e = np.stack([np.cos(a), 0 * a, np.sin(a)], 1)
    ring = np.stack([e[:, 0] * W, y, e[:, 2] * W], 1); u = np.clip((y - lo) / (H - lo), 0, 1); big = lumps(ring * [.34, .20, .34], seed) - .5; mids = lumps(ring * [1.0, .42, 1.0] + 9, seed + 1) - .5
    R_ = W * prof(u) * (1 + g['ragged'] * (1.3 * big + 1.05 * mids)); gone = r.random(many) < miss + .10 * (lumps(ring * [.8, .5, .8] + 20, seed + 6) > .72); own = np.exp(r.normal(size=many) * .16) * (.86 + .28 * lumps(ring * .5 + 40, seed + 7)) * np.clip(1 + 1.0 * mids + .4 * big, .50, 1.5); deep = r.random(many) ** 2 * .20 + gone * .45
    fit = np.clip(R_ / 1.1, .42, 1); L = long_ * r.uniform(.60, 1.45, many) * fit; D = wide * r.uniform(.70, 1.30, many) * np.clip(R_ / .8, .5, 1); up = unit(np.array([0, 1., 0]) + e * (lean * r.uniform(.5, 1.6, many) * (1 - .55 * u))[:, None] + r.normal(size=(many, 3)) * .13)
    b = mid(y) + np.stack([0 * y, y, 0 * y], 1) + e * np.maximum(.02, R_ - deep - L * .30)[:, None] - up * (L * .35)[:, None]; side = unit(np.cross(up, e)); face = np.cross(side, up); i = np.repeat(np.arange(many), k); n = len(i)
    v = (np.tile(np.arange(k), many) + r.random(n)) / k; w = r.normal(size=n) * 1.15; q = side[i] * np.sin(w)[:, None] + face[i] * np.cos(w)[:, None] * np.sign((face[i] * e[i]).sum(1))[:, None]; rad = D[i] * np.sin(np.pi * (.16 + .80 * v)) ** .75 * r.uniform(.55, 1., n)
    at = b[i] + up[i] * (L[i] * v)[:, None] + q * rad[:, None]; axis = unit(up[i] + q * (.50 - .35 * v)[:, None] + r.normal(size=(n, 3)) * .16); Z = q + r.normal(size=(n, 3)) * .28; Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); front = .5 + .5 * np.cos(w)
    rise = np.clip(v * 1.15, 0, 1); rise = rise * rise * (3 - 2 * rise); tone = (.27 + 1.24 * rise * (.45 + .55 * front)) * own[i] * np.where(gone[i], .35, 1) * np.exp(r.normal(size=n) * .16); turned = np.clip(.06 + .66 * rise * (.6 + .4 * front) + .12 * (own[i] - 1) + r.normal(size=n) * .10, 0, .999)
    tile = (turned * art.stages).astype(int) * VARIANTS + r.integers(VARIANTS, size=n); size = g['size'] * r.uniform(.72, 1.16, n) * np.clip(R_[i] / .6, .6, 1) * (1.06 - .30 * v)
    return at, axis, Z, np.stack([np.cross(axis, Z), axis, Z], 2), size, tile, np.clip(tone, .10, 2.1)[:, None] * (1 + r.normal(size=(n, 3)) * .03), unit(e[i] + [0, .35, 0])


def bunched(g, tree, art, r):
    """The skin of an old cypress as it is from ten steps: tufts, each a whole fan of plumes on two sheets that cross. They swell out of the
    tree in bosses of a metre, light on top, and between them one looks into the dark.
    `bunches`: how many, how large in metres, how far the bosses stand out, how many of the tufts are missing, how wide a boss is.
    `upright`: how far a tuft leans out, and how much one differs from the next. A slender one has them close to the stem like feathers.
    One in four lies deeper than its neighbours, in their shade: that is the dark one sees everywhere between them."""
    many, big_, boss, miss, wave = g['bunches']; lean, loose = g.get('upright', (.42, .22)); W, H, lo = g['width'] / 2, g['height'], g['skirt_']; mid, prof = column(g, tree); seed = g['seed'] % 97
    t = np.linspace(0, 1, 400); s = np.cumsum(prof(t) + .03); y = lo + (H - lo) * np.interp((np.arange(many) + r.random(many)) / many, (s - s[0]) / (s[-1] - s[0]), t); a = np.arange(many) * 2.39996 + r.normal(size=many) * .5; e = np.stack([np.cos(a), 0 * a, np.sin(a)], 1)
    y[-14:] = H + r.uniform(-.30, .16, 14) * min(1, big_ / .5)                      # the leader ends inside a tuft and not as a bare stick
    ring = np.stack([e[:, 0] * W, y, e[:, 2] * W], 1); u = np.clip((y - lo) / (H - lo), 0, 1); big = lumps(ring * [.34, .20, .34], seed) - .5; lump = lambda p: lumps(p * [1.15 / wave, .80 / wave, 1.15 / wave] + 9, seed + 1); m0 = lump(ring); mids = m0 - .5; small = lumps(ring * [2.6, 1.9, 2.6] + 30, seed + 3) - .5
    R_ = W * prof(u) * (1 + .55 * g['ragged'] * 1.3 * big) + boss * (1.5 * mids + .55 * small) * np.clip(W * prof(u), .3, 1); d = .12; slope = (lump(ring + [0, d, 0]) - m0) / d * boss * 1.5                    # a boss is light above and dark below
    gone = r.random(many) < miss; back = r.random(many) < .27; deep = r.random(many) ** 2 * .06 + gone * .34 + back * r.uniform(.12, .30, many) * big_ / .5; own = np.exp(r.normal(size=many) * g.get('vary', .08)) * np.clip(1 + .70 * mids + .40 * small + .25 * big - .5 * slope, .45, 1.5)
    size = big_ * r.uniform(.72, 1.30, many) * np.clip(R_ / 1.0, .55, 1); up = unit(np.array([0, 1., 0]) * (1 - .15 * r.random(many))[:, None] + e * np.clip(lean - .55 * slope + r.normal(size=many) * loose, -.1, 1.1)[:, None] + r.normal(size=(many, 3)) * .9 * loose)
    b = mid(y) + np.stack([0 * y, y, 0 * y], 1) + e * np.maximum(.02, R_ - deep - size * .22)[:, None] - up * (size * .42)[:, None]
    # Two sheets for each: one looks out, one stands across it, so that the outline of the tree is tufted too.
    i = np.concatenate([np.arange(many), np.arange(many)]); turn = np.concatenate([r.normal(size=many) * .42, np.sign(r.random(many) - .5) * r.uniform(1.05, 1.75, many)]); side = unit(np.cross(up, e)); face = np.cross(side, up); Z = side[i] * np.sin(turn)[:, None] + face[i] * (np.cos(turn) * np.sign((face * e).sum(1))[i])[:, None]; n = len(i)
    axis = unit(up[i] + r.normal(size=(n, 3)) * .10); Z = unit(Z + np.array([0, .22, 0]) + r.normal(size=(n, 3)) * .12); Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); size = size[i] * np.where(np.arange(n) < many, 1, .92); at = b[i] + axis * 0
    turned = np.clip(.36 + .50 * mids[i] + .20 * small[i] + .16 * (own[i] - 1) + r.normal(size=n) * .07, 0, .749) + .25 * (r.random(n) < .006); tile = (turned * art.stages).astype(int) * VARIANTS + r.integers(VARIANTS, size=n); tone = own[i] * np.where(gone[i] | back[i], .36, 1.08) * np.exp(r.normal(size=n) * .08)
    rust = (r.random(many) < g.get('rust', 0) * np.clip(1 + 4 * big, .2, 2.2))[i]                       # dry twigs and cones: here and there a tuft is brown, more of them on one side than on the other
    return at, axis, Z, np.stack([np.cross(axis, Z), axis, Z], 2), size, tile, np.clip(tone, .16, 1.9)[:, None] * (1 + r.normal(size=(n, 3)) * .03) * np.where(rust[:, None], [1.30, 1.0, .90], 1.), unit(e[i] + [0, .35, 0])


def padded(g, tree, art, r):
    """The crown of a stone pine is a roof of round pads. Tufts stand on the upper side of each, close together, and light only on top;
    below it is bare wood, and between two pads one sees into the dark."""
    P, S, c = tree.pads; n, flat, under = g['pads']; share = S ** 2 / (S ** 2).sum(); at, axis, Z, size, tone, turned = [], [], [], [], [], []
    for p, s, q in zip(P, S, share):
        m = max(6, int(round(n * q))); k = np.arange(m) + r.random(m); y = 1 - (1 + under) * k / m; a = k * 2.39996 + r.random() * 6; e = np.stack([np.cos(a) * np.sqrt(np.maximum(0, 1 - y * y)), y, np.sin(a) * np.sqrt(np.maximum(0, 1 - y * y))], 1); away = unit((p - c) * [1, 0, 1] + 1e-6); deep = r.random(m) ** 2.2 * .55
        rim = unit(e * [1, flat, 1]); at.append(p + e * s * (1 - deep)[:, None] * [1, flat, 1] * r.uniform(.86, 1.10, (m, 1)) - e * g['size'] * .42); up = unit(rim * [1, .5, 1] + np.array([0, -.10, 0]) + away * .55 + r.normal(size=(m, 3)) * .26) if 'lay' in g else unit(rim * .85 + np.array([0, .62, 0]) + away * .22 + r.normal(size=(m, 3)) * .20); axis.append(up); Z.append(rim + r.normal(size=(m, 3)) * .3); size.append(r.uniform(.78, 1.18, m)); lit = np.clip(.5 + .5 * y, 0, 1) * (1 - deep); dim = g.get('hollow', .62); tone.append(dim + (1.24 - dim) * lit + r.normal() * .07); turned.append(.18 + .60 * lit + r.normal() * .09 + r.normal(size=m) * .13)
    at, axis, Z, size, tone, turned = map(np.concatenate, (at, axis, Z, size, tone, turned)); Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); tile = (np.clip(turned, 0, .999) * art.stages).astype(int) * VARIANTS + r.integers(VARIANTS, size=len(at)); tone = np.clip(tone, .45, 1.45)[:, None] * (1 + r.normal(size=(len(at), 3)) * .03)
    return at, axis, Z, np.stack([np.cross(axis, Z), axis, Z], 2), size * g['size'], tile, tone, unit((at - c) * [1, .8, 1] + [0, .4, 0])


def tufted(g, tree, art, r):
    """The roof of an old stone pine from a hundred paces: domes of bristling brushes, no longer than a forearm, each light at its tips and
    dark at its foot, with black between one dome and the next. Under the roof nothing is green. There one sees the boughs fan out.
    `tufts` is how many brushes there are, how flat a dome is, how far down its side they go and how many lie deeper, in the dark."""
    P, S, c = tree.pads; n, flat, under, deep_ = g['tufts']; share = S ** 1.8 / (S ** 1.8).sum(); keep = []; at, up, side, size, tone, turned = [], [], [], [], [], []; seed = g['seed'] % 89
    for j, (p, s, q) in enumerate(zip(P, S, share)):
        m = max(8, int(round(n * q))); k = np.arange(m) + r.random(m); y = 1 - (1 + under) * k / m; a = k * 2.39996 + r.random() * 6; h = np.sqrt(np.maximum(0, 1 - y * y)); e = np.stack([np.cos(a) * h, y, np.sin(a) * h], 1) + r.normal(size=(m, 3)) * .05; away = unit((p - c) * [1, 0, 1] + 1e-6)
        b = lumps((p + e * s) * [1.5, 1.7, 1.5], seed + 3) - .5; low = r.random(m) < deep_; into = np.where(low, r.uniform(.10, .30, m), r.random(m) ** 2 * .06); x = p + e * (s * (1 + g.get('rough', .30) * b) - into)[:, None] * [1, flat, 1]
        if 'tilt_' in g: o = unit((p - c) * [1, 0, 1] + 1e-6); x[:, 1] += g['tilt_'] * r.uniform(.4, 1.5) * ((x - p) @ o)  # boughs that rise towards their ends carry their plates aslant
        plume = getattr(tree, 'feathers', None)
        if plume is not None:                                                        # a plume: pointed at its end, thickest before its middle, wider than it is deep
            F = plume[j]; t = 2 * r.random(m) ** .85 - 1; b1 = unit(np.cross(F, [0, 1, 0])); b2 = np.cross(b1, F); f_ = r.random(m) * 2 * np.pi; w = s * g['slim'] * np.sqrt(np.clip(1 - ((t + .25) / 1.25) ** 2, 0, 1)) * (1 + g.get('rough', .30) * b) * (1 - g.get('point', 0.) * np.clip((t + .35) / 1.35, 0, 1)); e = np.cos(f_)[:, None] * b1 + np.sin(f_)[:, None] * b2 * np.sign(b2[1] + 1e-9); x = p + F * (t * s)[:, None] + (np.cos(f_) * w)[:, None] * b1 + (np.sin(f_) * w * flat)[:, None] * b2; x -= e * into[:, None]; y = e[:, 1] * .75 + .25 * t
            u = unit(F * .95 + e * .55 * g.get('splay', 1.) * (1 - .5 * np.clip(t, 0, 1))[:, None] + np.array([0, .30 * g.get('splay', 1.), 0]) + r.normal(size=(m, 3)) * .22); at.append(x - u * g['size'] * .35); up.append(u); side.append(e + r.normal(size=(m, 3)) * .3); size.append(r.uniform(.72, 1.22, m) * np.where(low, 1.1, 1.) * (1 - .45 * g.get('point', 0.) * np.clip(t + .2, 0, 1)))
        elif 'bunch' in g:                                                           # seen from a hundred paces the needles stand together in bunches that point up and outwards, dark at the foot and light at the tip
            per, long_, wide_ = g['bunch']; nc = max(4, m // per); kc = (np.arange(nc) + r.random(nc)) / nc; yc = 1 - (1 + under) * kc; ac = kc * nc * 2.39996 + r.random() * 6; hc = np.sqrt(np.maximum(0, 1 - yc * yc)); ec = np.stack([np.cos(ac) * hc, yc, np.sin(ac) * hc], 1) + r.normal(size=(nc, 3)) * .07
            bc = lumps((p + ec * s) * [1.5, 1.7, 1.5], seed + 3) - .5; uc = unit(unit(ec * [1, flat ** .5, 1]) * .55 + np.array([0, .62, 0]) + away * g.get('thrust', .20) + r.normal(size=(nc, 3)) * .22); foot = p + ec * (s * (1 + g.get('rough', .30) * bc))[:, None] * [1, flat, 1]; Lc = long_ * r.uniform(.65, 1.4, nc); ownc = np.exp(r.normal(size=nc) * .22)
            i = np.repeat(np.arange(nc), m // nc + 1)[:m]; m_ = len(i); v = r.random(m_) ** .8; f_ = r.random(m_) * 2 * np.pi; b1 = unit(np.cross(uc, [.31, .2, 1.])); b2 = np.cross(b1, uc); rad = np.cos(f_)[:, None] * b1[i] + np.sin(f_)[:, None] * b2[i]; w = wide_ * np.sqrt(np.sin(np.pi * np.clip(.12 + .80 * v, 0, 1))) * r.uniform(.5, 1., m_)
            x = foot[i] + uc[i] * (Lc[i] * (v - .55))[:, None] + rad * w[:, None]; u = unit(uc[i] + rad * (.62 - .30 * v)[:, None] + r.normal(size=(m_, 3)) * .14); at.append(x - u * g['size'] * .35); up.append(u); side.append(rad + r.normal(size=(m_, 3)) * .3); size.append(r.uniform(.75, 1.2, m_)); y = yc[i]; low = low[:m_]; b = bc[i]; e = ec[i]
            lit = np.clip(.30 + .70 * y, 0, 1) ** 1.1; rise_ = v * v * (3 - 2 * v); tone.append((.26 + 1.30 * rise_ * (.35 + .65 * lit)) * ownc[i] * (1 + .7 * b) * np.exp(r.normal(size=m_) * .15) * np.exp(r.normal() * .08)); turned.append(.06 + .70 * rise_ * (.5 + .5 * lit) + .3 * b + r.normal(size=m_) * .12); continue
        else: rim = unit(e * [1, flat ** .5, 1]); u = unit(rim * .80 + np.array([0, .55, 0]) + away * g.get('thrust', .20) + r.normal(size=(m, 3)) * .24); at.append(x - u * g['size'] * .35); up.append(u); side.append(rim + r.normal(size=(m, 3)) * .3); size.append(r.uniform(.72, 1.22, m) * np.where(low, 1.1, 1.))
        calm = g.get('calm', 1.); lit = np.clip(.22 + .78 * y, 0, 1) ** 1.25; own = np.exp(r.normal(size=m) * .20 * calm); tone.append(np.where(low, .22, (.34 + 1.34 * lit) * (1 + 1.1 * calm * b)) * own * np.exp(r.normal() * .10)); turned.append(np.where(low, .05, .10 + .74 * lit + .5 * b) + r.normal() * .08 + r.normal(size=m) * .15 * calm)
    at, axis, Z, size, tone, turned = map(np.concatenate, (at, up, side, size, tone, turned)); Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); tile = (np.clip(turned, 0, .999) * art.stages).astype(int) * VARIANTS + r.integers(VARIANTS, size=len(at))
    return at, axis, Z, np.stack([np.cross(axis, Z), axis, Z], 2), size * g['size'], tile, np.clip(tone, .16, 1.9)[:, None] * (1 + r.normal(size=(len(at), 3)) * .03), unit((at - c) * [1, .8, 1] + [0, .4, 0])


def visit(g, tree, art, r, old):
    """What lives on a giant: bromeliads along the boughs, climbers around the trunk, leaves on the lianas."""
    at, axis, Z, size, tile = [], [], [], [], []
    for k, (_, _, n, where, (a, b)) in enumerate(g['guests']):
        t = len(art.fine) - len(g['guests']) + k; y = tree.X[:, 1]; top = g['bole'] if where == 'trunk' else 1e9; pick = np.flatnonzero((y > 1.2) & (y < g['bole'] * .8) & (tree.r > g['trunk'] * .5) if where == 'trunk' else (y > g['bole'] * .9) & (tree.r > .06) & (tree.r < .30) & (abs(tree.D[:, 1]) < .85))
        for i in r.choice(pick, min(n, len(pick)) if where != 'trunk' else n): e = unit(np.r_[r.normal(size=2), 0][[0, 2, 1]]); low = where == 'trunk'; at.append(tree.X[i] + (e * tree.r[i] * 1.02 + [0, r.uniform(-.1, .1), 0] if low else [0, tree.r[i] * .8, 0])); axis.append([0, 1, 0] if low else unit([r.normal() * .3, 1, r.normal() * .3])); Z.append(e); size.append(r.uniform(a, b)); tile.append(t)
    for P, _ in tree.hang:
        for i in range(3, len(P) - 2, 3): at.append(P[i]); axis.append(unit([r.normal() * .5, -.8, r.normal() * .5])); Z.append(unit(r.normal(size=3) * [1, .2, 1])); size.append(r.uniform(.6, 1.25)); tile.append(VARIANTS + r.integers(VARIANTS))
    at, axis, Z, size, tile = map(np.array, (at, axis, Z, size, tile)); Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); R = np.stack([np.cross(axis, Z), axis, Z], 2); tone = np.exp(r.normal(size=(len(at), 1)) * .12) * np.ones(3); return tuple(np.concatenate(q) for q in zip(old, (at, axis, Z, R, size, tile, tone, Z)))


class Palm:
    """One stem and its crown of feathers. Young ones stand, old ones hang, the last are dry and lie against the stem."""

    def __init__(self, g, seed):
        r = np.random.default_rng(seed); H = g['height'] - g['long'] * .52; t = np.linspace(0, 1, 26); bend = np.array([.9, -.4]); y = -.3 + (H + .3) * t; w = g['trunk'] * (1 + .30 * np.exp(-np.maximum(y, 0) / .5) - .10 * t + .10 * np.sin(np.pi * t) ** 2); stem = np.stack([bend[0] * t ** 2, y, bend[1] * t ** 2], 1); self.wood = [(stem, w)]; top = stem[-1]; neck = np.stack([top + [0, d, 0] for d in (0, .35, .75, 1.05)]); self.wood.append((neck, np.array([.13, .15, .11, .05]))); self.at = []; n = g['fronds']; self.centre = top + [0, .8, 0]
        for i in range(n + 2):
            old = i / (n - 1); dry = i >= n; a = i * 2.39996 + r.normal() * .18; L = g['long'] * r.uniform(.86, 1.08) * (.62 if i < 2 else .8 if dry else 1); a0 = np.radians(84 - 62 * min(1, old) ** .9 + r.normal() * 5) if not dry else np.radians(-30); drop = np.radians((78 + 52 * old) if not dry else 58) * r.uniform(.85, 1.1); e = np.array([np.cos(a), 0, np.sin(a)]); s = np.linspace(0, 1, 15); el = a0 - drop * s ** 1.35; d = np.outer(np.cos(el), e) + np.outer(np.sin(el), [0, 1, 0]); P = top + [0, .78 - .5 * min(1.2, old), 0] + e * .10 + np.r_[np.zeros((1, 3)), np.cumsum((d[1:] + d[:-1]) / 2 * L / 14, 0)]; self.wood.append((P, .030 * (1 - .86 * s) + .003)); side = np.array([-e[2], 0, e[0]]); twist = r.normal() * .5
            for u in np.arange(.16, 1.0, .030 / (L / 4.1)):
                p = np.array([np.interp(u, s, P[:, k]) for k in range(3)]); f = unit(np.array([np.interp(u, s, d[:, k]) for k in range(3)])); q_ = np.sin(np.pi * min(1, .12 + .90 * u)) ** .55
                for q in (-1, 1): lift = r.uniform(-.15, .75) - .5 * u; ax = unit(side * q * np.cos(twist * u) + f * (.45 + .9 * u) + np.array([0, lift - .55 * old, 0]) + r.normal(size=3) * .10); self.at.append((p, ax, unit(np.array([0, 1., 0]) + r.normal(size=3) * .35), q_ * r.uniform(.78, 1.1) * (.8 if dry else 1), 3 if dry else 0 if old > .72 else 2 if old < .30 else 1, old))

    def limbs(self): return self.wood


def feathers(g, tree, art):
    r = np.random.default_rng(g['seed'] + 9); at, axis, Z, size, stage, old = map(np.array, zip(*tree.at)); axis = unit(axis - [0, .55, 0]); Z = unit(Z - axis * (Z * axis).sum(1, keepdims=True)); R = np.stack([np.cross(axis, Z), axis, Z], 2); out = unit((at - tree.centre) + [0, .5, 0]); return at, axis, Z, R, size * g['size'], stage * VARIANTS + r.integers(VARIANTS, size=len(at)), np.clip(np.exp(r.normal(size=(len(at), 1)) * .10) * np.ones(3), .72, 1.38), out


def build(name, season, SIDES=8, WIDE=512, TALL=512):
    g = SPECIES[name]; palm = g.get('form') == 'palm'; tree = (Palm if palm else Grown)(g, g['seed']); art = Art(g, season); at, axis, Z, R, size, tile, tone, out = (feathers if palm else dress)(g, tree, art); stems = timber(tree, g, 1e9, g['seed']); w = trees.Tree()
    thin = stems[4][stems[3]].all(1)                                              # young wood is darker than the white of an old birch
    parts = [(stems[3][~thin], art.bark, art.tint), (stems[3][thin], art.bark, art.tint * g.get('fine', (0, 1))[1])]
    if 'over' in g: up = upper(g, stems[0])[stems[3]].sum(1) > 1; parts = [(stems[3][~up], art.bark, art.tint), (stems[3][up], *art.high)]
    for part, tex, tint in parts:
        if len(part): w.items.append((dict(v=stems[0], n=stems[1], uv=stems[2], f=part, tex=tex, leaf=False), np.eye(3, dtype='f4'), np.eye(3, dtype='f4'), np.zeros(3, 'f4'), tint.astype('f4')))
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
    if 'thin' in g: keep = np.random.default_rng(g['seed'] + 3).random(len(s[0])) < g['thin']; s = tuple(q[keep] for q in s); s = (*s[:4], s[4] * g['thin'] ** -g.get('fill', .42), *s[5:])      # what is a picture may have more leaves than what is built
    at, axis, Z, R, size, tile, tone, out = s; tree.collar = .16 if 'base' in g else .62; V, W, U, F, K = timber(tree, g, g.get('limbs', WOOD), g['seed']); base = {}
    if g.get('base', 1e9) < len(F): import boughs; order, base = boughs.first(F, boughs.room(len(at))); F = F[order]; base = {'base': base}
    shine = through(cloud, light); q8 = lambda P: np.clip(np.round(np.sqrt(np.clip(shine(P), 0, 1)) * 255), 0, 255).astype('u1')
    lit = q8(at + axis * size[:, None] * .15 + out * .05); tip = q8(at + axis * size[:, None] * .80 + out * .15); shade = q8(V + W * .12); shade[K] = (shade[K] * np.sqrt(g.get('fine', (0, 1))[1])).astype('u1'); lo = min(V.min(), at.min()); span = max(V.max(), at.max()) - lo; q16 = lambda p: np.clip(np.round((p - lo) / span * 65535), 0, 65535).astype('<u2'); s8 = lambda x: np.clip(np.round(x * 127), -127, 127).astype('i1'); pad = lambda n, t='u1': np.zeros((n, 1), t); n, m = len(V), len(at)
    blocks = [np.c_[q16(V), upper(g, V).astype('<u2')], np.c_[s8(W), pad(n, 'i1')], shade[:, :4], np.c_[shade[:, 4:], pad(n), pad(n)], U.astype('<f4'), F.astype('<u2' if n < 65536 else '<u4'), np.c_[q16(at), tile.astype('<u2')], np.c_[s8(Z), pad(m, 'i1')], lit[:, :4], np.c_[lit[:, 4:], im8(size[:, None] / 1.5), pad(m)], np.c_[im8(tone / 1.5), pad(m)], np.c_[s8(axis), pad(m, 'i1')], tip[:, :4], np.c_[tip[:, 4:], pad(m), pad(m)]]
    raw = b''; where = []
    for b in blocks: raw += b'\0' * (-len(raw) % 4); where.append(len(raw)); raw += np.ascontiguousarray(b).tobytes()
    os.makedirs(OUT + '/near', exist_ok=True); open(f'{OUT}/near/{file}.bin', 'wb').write(raw)
    return dict(wood=n, faces=len(F), **base, wide=n >= 65536, sprays=m, at=where, low=round(float(lo), 4), span=round(float(span), 4), size=1, stem=STEM, rows=int(tile.max() // 4 + 1), file=file, sheet=sheet, barks=[['bark-' + b, *[round(float(x), 3) for x in t]] for b, t in [(g['bark'], art.tint)] + ([(g['over'][1], art.high[1])] if 'over' in g else [])]), len(raw)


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
    name, season, sides, side = job; key = name + ('+' if season == 'summer' else ''); file = name + ('-summer' if season == 'summer' else ''); sheet = f"{SPECIES[name].get('sheet', kind(name))}-{season}"; g, tree, art, w, cloud, s = build(name, season); info, views = pictures(name, w, cloud, g['light'], sides, side); views.append(trees.picture(w, cloud, 0, np.pi / 2, info['roof'], info['roof'], info['roof'] / info['span'], info['span'] / 2, 2, g['light']))
    entry = pack(views, info, file, g['even'][season == 'summer'], g.get('quality', 80)); built, kb = near(name, season, art, g, tree, cloud, g['light'] * g.get('airy', 1), s, name, sheet)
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

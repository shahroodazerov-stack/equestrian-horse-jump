"""Broad leaves and petals with a surface: ribs, the net between them, blades that bulge from rib to rib, tears with a dry
edge, marks of insects. Each is a height field first and a picture afterwards, lit softly from above, so that it holds
when it hangs a metre in front of the lens. Everything comes from curves and random numbers. For south.py.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.interpolate import splprep, splev
from scipy.ndimage import distance_transform_edt, gaussian_filter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import park
from trees import lin, srgb

K, SS = 2, 2                                                             # the sheet has two texels where its plan has one


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def curve(points, n=200):
    """A soft line through all points."""
    p = np.array(points, float); k = min(3, len(p) - 1); tck, _ = splprep(p.T, s=0, k=k); return np.array(splev(np.linspace(0, 1, n), tck)).T


class Blade:
    """x from -1 to 1, y from 0 at the foot, as with the Pen of park.py. h is a height in the same units."""

    def __init__(self, w, h, seed):
        self.W, self.H = w * K * SS, h * K * SS; self.k = self.W / 2; self.r = np.random.default_rng(seed); v, u = np.mgrid[0:self.H, 0:self.W]
        self.X, self.Y = (u + .5) / self.k - 1, (self.H - 8 - v - .5) / self.k; self.m = np.zeros((self.H, self.W)); self.h = np.zeros_like(self.m); self.c = np.zeros((self.H, self.W, 3))

    def at(self, p): p = np.atleast_2d(p); return [tuple(q) for q in np.c_[(p[:, 0] + 1) * self.k, self.H - 8 - p[:, 1] * self.k]]

    def area(self, p): im = Image.new('L', (self.W, self.H)); ImageDraw.Draw(im).polygon(self.at(p), fill=255); return np.asarray(im) > 127

    def lines(self, all_, w):
        """Lines that taper: from w[0] at the start to w[1] at the end."""
        im = Image.new('L', (self.W, self.H)); d = ImageDraw.Draw(im)
        for p in all_:
            q = self.at(p); n = len(q)
            for i in range(n - 1): d.line(q[i:i + 2], fill=255, width=max(1, int(round((w[0] + (w[1] - w[0]) * i / n) * self.k))))
        return np.asarray(im) > 127

    def far(self, mask): return distance_transform_edt(~mask) / self.k   # how far it is to the nearest of them

    def noise(self, s, seed=0, stretch=(1., 1.)):
        r = np.random.default_rng(int(self.r.integers(1 << 30)) if not seed else seed); n = r.normal(size=(self.H, self.W)); n = gaussian_filter(n, (s * self.k * stretch[1], s * self.k * stretch[0]), mode='wrap'); return n / n.std()

    def net(self, s):
        """The finest veins: the borders between points thrown at random."""
        n = int(4 * self.H / self.W / s ** 2 / 4); p = np.zeros((self.H, self.W), bool); p[self.r.integers(0, self.H, n), self.r.integers(0, self.W, n)] = True
        i = distance_transform_edt(~p, return_distances=False, return_indices=True); id_ = i[0] * self.W + i[1]; e = np.zeros_like(p); e[:-1] |= id_[:-1] != id_[1:]; e[:, :-1] |= id_[:, :-1] != id_[:, 1:]; return self.far(e)

    def spots(self, n, size, dry, hole=.4):
        """Where something fed on it, or a drop lay in the sun."""
        ys, xs = np.nonzero(self.m); i = self.r.integers(len(ys), size=n)
        for y, x in zip(ys[i], xs[i]):
            s = size * self.r.uniform(.4, 1.) * self.k; e = int(s * 3) + 2; w = np.s_[max(0, y - e):y + e, max(0, x - e):x + e]; v, u = np.mgrid[w]; d = np.hypot((v - y) * self.r.uniform(.7, 1.3), u - x) / s; self.c[w] += (np.array(dry) - self.c[w]) * smooth(1.9, .9, d)[..., None] * .8
            if self.r.random() < hole: self.m[w] = np.where(d < .8, 0, self.m[w])

    def done(self, relief=1., light=(-.42, .50, .76)):
        h = gaussian_filter(self.h, .8) * self.k * relief; gy, gx = np.gradient(h); n = np.stack([-gx, gy, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); L = np.array(light) / np.linalg.norm(light)
        s = np.clip((n @ L) / L[2], .25, 1.7); hollow = np.clip((h - gaussian_filter(h, .035 * self.k)) / (.018 * self.k), -1, 1); c = self.c * (.30 + .70 * s)[..., None] * (1 + .22 * hollow)[..., None]; a = self.m.astype(float)[..., None]
        q = np.concatenate([np.clip(c, 0, 1) * a, a], 2).reshape(self.H // SS, SS, self.W // SS, SS, 4).mean((1, 3)); q[..., :3] /= np.maximum(q[..., 3:], 1e-3); return q


class Both:
    """A brush that lays down colour and, on a second sheet, how round the thing is that it has just drawn."""

    def __init__(self, c, z): self.c, self.z, self.top = c, z, 0

    def rise(self, n):                                                   # each thing lies a little above the one before it, and swells to its middle
        self.top = (self.top + 7) % 60; return [self.top + 90 * np.sin(i / (n - 1) * np.pi / 2) for i in range(n)] if n > 1 else [self.top]

    def polygon(self, p, fill):
        self.c.polygon(p, fill=fill); q = np.array(p, float); m = q.mean(0)
        for i, h in enumerate(self.rise(4) if fill[3] else [0]): self.z.polygon([tuple(v) for v in m + (q - m) * (1 - .24 * i)], fill=float(h))

    def ellipse(self, b, fill):
        self.c.ellipse(b, fill=fill); x, y, u, v = [float(k) for k in b]; mx, my = (x + u) / 2, (y + v) / 2
        for i, h in enumerate(self.rise(5)): k = np.cos(i / 5 * np.pi / 2) if i else 1.; self.z.ellipse([mx + (x - mx) * k, my + (y - my) * k, mx + (u - mx) * k, my + (v - my) * k], fill=float(h))

    def line(self, p, fill, width=1, joint=None):
        self.c.line(p, fill=fill, width=width, joint=joint)
        for i, h in enumerate(self.rise(3)): self.z.line(p, fill=float(h), width=max(1, int(width * (1 - .36 * i))), joint=joint)


class Relief(park.Pen):
    """The pen of park.py at twice the size. What it draws is round and lies one above the other."""

    def __init__(self, w, h, seed):
        f = 8; self.f, self.w, self.h = f, w * f, h * f; self.im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0)); self.hi = Image.new('F', (self.w, self.h), 0.); self.d = Both(ImageDraw.Draw(self.im), ImageDraw.Draw(self.hi)); self.r = np.random.default_rng(seed); self.k = self.w / 2

    def leaf(self, a, d, l, w, c, vein=None, saw=0, blunt=.8, droop=0.):
        """A blade with a rib: both halves rise from it and fall again to the rim."""
        d = np.array(d, float); d /= np.linalg.norm(d) + 1e-9; e = np.array([-d[1], d[0]]); t = np.linspace(0, 1, 22 if saw else 9); s = np.sin(np.pi * np.clip(t, 0, 1) ** blunt) ** .8 * w * .5 * (1 + (saw * ((np.arange(len(t)) % 2) - .5) if saw else 0)); mid = np.array(a) + np.outer(t * l, d) + np.outer(t ** 2 * droop * l, [0, -1]); top = self.d.rise(1)[0]
        for q, f in ((1, 1.06), (-1, .92)):
            ink = self.ink(np.array(c) * f, .05); side = q * s[:, None] * e; self.d.c.polygon(self.at(np.r_[mid, (mid + side)[::-1]]), fill=ink)
            for i, (u, v) in enumerate(((0, 1), (.14, .84), (.30, .66))): self.d.z.polygon(self.at(np.r_[mid + side * u, (mid + side * v)[::-1]]), fill=float(top + (30, 62, 84)[i]))
        if vein is not None: self.d.c.line(self.at(mid[:-1]), fill=self.ink(vein, .02), width=max(1, int(.005 * self.k)))

    def done(self, relief=1.):
        g = self.f // K; H, W = self.h // g, self.w // g; a = np.asarray(self.im, 'f4') / 255; al = a[..., 3:]; q = np.concatenate([lin(a[..., :3]) * al, al], 2).reshape(H, g, W, g, 4).mean((1, 3)); q[..., :3] /= np.maximum(q[..., 3:], 1e-3); h = np.asarray(self.hi, 'f4').reshape(H, g, W, g).mean((1, 3)) / 90
        soft = gaussian_filter(h, .7); gy, gx = np.gradient(soft); s = np.clip(1 + relief * (1.15 * gy - .75 * gx), .55, 1.45); hollow = np.clip((soft - gaussian_filter(h, 3.)) * 1.1, -.45, .22); q[..., :3] *= (s * (1 + hollow))[..., None]; return q


mix = lambda a, b, t: np.array(a) * (1 - np.asarray(t)[..., None]) + np.array(b) * np.asarray(t)[..., None]


def green(b, vein, second, base=(.030, .088, .012), pale=(.105, .190, .040), deep=(.017, .060, .012)):
    """The colours of a waxy leaf: deep in the middle of a field, yellower towards its ribs, never even."""
    c = mix(base, deep, smooth(.02, .13, vein) * .75); c = mix(c, pale, np.exp(-(vein / .012) ** 2) * .85); c = mix(c, pale, np.exp(-(second / .006) ** 2) * .20)
    return c * (1 + .10 * b.noise(.22) + .05 * b.noise(.05) + .035 * b.noise(.012))[..., None] * (1 + np.array([.10, .02, -.06]) * b.noise(.30)[..., None])


def taro(seed):
    """Xanthosoma: an arrowhead as long as a forearm. Three ribs start where the stalk holds it, a last one runs along the rim."""
    b = Blade(192, 256, seed); r = b.r; half = curve([(0, 2.58), (.17, 2.24), (.42, 1.86), (.68, 1.42), (.85, .98), (.91, .62), (.83, .29), (.62, .09), (.42, .10), (.26, .30), (.12, .54), (0, .64)])
    wave = lambda p, f: p + np.c_[np.sin(p[:, 1] * 9 + f) * .010 * np.sign(p[:, 0]), 0 * p[:, 0]]; rim = np.r_[wave(half, 1.), wave(half[::-1] * [-1, 1], 4.)]; b.m = b.area(rim).astype(float); edge = distance_transform_edt(b.m) / b.k; o = np.array([0, .74])
    ribs = [curve([(0, .62), (.004, 1.6), (0, 2.55)])]; side = []
    for q in (-1, 1):
        ribs.append(curve([o, (q * .30, .60), (q * .60, .22)]))
        for i, y in enumerate((.80, 1.02, 1.26, 1.52, 1.80, 2.08)): e = [.88, .86, .73, .56, .38, .20][i] * r.uniform(.98, 1.02); side.append(curve([(0, y), (q * e * .5, y + .10 + .03 * i), (q * e * .99, y + [.02, .20, .30, .33, .32, .28][i])]))
        for x, y, u, v in ((.20, .65, .42, .86), (.32, .57, .74, .66), (.46, .40, .80, .36), (.36, .54, .40, .16), (.50, .34, .60, .12)): side.append(curve([(q * x, y), (q * (x + u) / 2, (y + v) / 2 + .02), (q * u, v)]))
    between = [curve([(q * .02, y), (q * w * .5, y + .12), (q * w, y + .30)]) for q in (-1, 1) for y, w in zip(np.linspace(.90, 2.2, 12), np.linspace(.86, .20, 12))]
    big, small = b.far(b.lines(ribs, (.022, .008))), b.far(b.lines(side, (.012, .005))); vein = np.minimum(big, small); second = np.minimum(np.minimum(b.far(b.lines(between, (.004, .003))), abs(edge - .045)), b.net(.055) + .002)
    b.h = .040 * (1 - np.exp(-vein / .050)) + .006 * np.exp(-(big / .014) ** 2) + .0035 * (1 - np.exp(-second / .010)) + .004 * b.noise(.10); b.c = green(b, vein, second); b.c = mix(b.c, [.13, .15, .03], smooth(.020, .0, edge) * .7)
    b.spots(7, .016, [.16, .10, .035], .5); return b.done(1.15)


def window(seed):
    """Monstera: a heart as wide as a saddle, slit from its rim almost to the rib, with a row of holes beside it."""
    b = Blade(256, 256, seed); r = b.r; half = curve([(0, 1.96), (.36, 1.86), (.70, 1.58), (.91, 1.20), (.96, .84), (.86, .46), (.64, .18), (.38, .07), (.17, .16), (.06, .36), (0, .46)]); b.m = b.area(np.r_[half, half[::-1] * [-1, 1]]).astype(float)
    ribs = [curve([(0, .40), (.005, 1.2), (0, 1.94)])]; side, cut = [], np.zeros((b.H, b.W), bool)
    for q in (-1, 1):
        ys = np.linspace(.50, 1.62, 7) + r.normal(size=7) * .012; ends = [(.52, .08), (.84, .34), (.98, .68), (.98, 1.02), (.86, 1.36), (.64, 1.68), (.36, 1.88)]; sides = []
        for y, e in zip(ys, ends): p = curve([(0, y), (q * e[0] * .5, (y + e[1]) / 2 + .09), (q * e[0], e[1])]); side.append(p); sides.append(p)
        for i in range(6):
            mid = (sides[i] + sides[i + 1]) / 2; along = np.linspace(0, 1, len(mid))
            if r.random() < .90:                                         # open to the rim, round at its inner end
                a = r.uniform(.36, .52); keep = along > a; p = mid[keep]; t = (along[keep] - a) / (1 - a); n = np.gradient(p, axis=0); n = np.c_[-n[:, 1], n[:, 0]] / np.linalg.norm(n, axis=1, keepdims=True); w = r.uniform(.030, .052) * (np.sqrt(np.clip(t * 9, 0, 1)) * (.8 + .9 * t))[:, None]; tail = p[-1] + (p[-1] - p[-12]) * 1.5
                cut |= b.area(np.r_[p + n * w, [tail + n[-1] * w[-1] * 1.4, tail - n[-1] * w[-1] * 1.4], (p - n * w)[::-1]])
            if r.random() < .8: c = mid[int(len(mid) * r.uniform(.13, .20))]; d = mid[60] - mid[20]; d /= np.linalg.norm(d); u = (b.X - c[0]) * d[0] + (b.Y - c[1]) * d[1]; v = -(b.X - c[0]) * d[1] + (b.Y - c[1]) * d[0]; cut |= (u / r.uniform(.045, .065)) ** 2 + (v / r.uniform(.018, .030)) ** 2 < 1
    b.m[cut] = 0; b.m = (distance_transform_edt(distance_transform_edt(b.m) < .022 * b.k) < .022 * b.k).astype(float); edge = distance_transform_edt(b.m) / b.k; big, small = b.far(b.lines(ribs, (.030, .010))), b.far(b.lines(side, (.014, .005))); vein = np.minimum(big, small); second = np.minimum(b.net(.075), b.noise(.02) ** 2 * .02 + .004)
    b.h = .055 * (1 - np.exp(-vein / .070)) + .012 * np.exp(-(big / .018) ** 2) + .0025 * (1 - np.exp(-second / .012)) - .016 * np.exp(-edge / .03) + .004 * b.noise(.12); b.c = green(b, vein, second, (.024, .078, .012), (.085, .165, .036), (.012, .048, .010)); b.c = mix(b.c, [.10, .13, .03], smooth(.012, .0, edge) * .7)
    b.spots(5, .013, [.15, .10, .04], .3); return b.done(1.1)


def paddle(seed):
    """The leaf of a heliconia or a small banana: hundreds of fine ribs side by side, torn by the wind between them."""
    b = Blade(128, 512, seed); r = b.r; H, foot = 7.75, .55; t = np.linspace(0, 1, 240); w = .92 * np.clip(np.sin(np.pi * np.clip(t * .955 + .045, 0, 1) ** .80), 0, 1) ** .62; y = foot + (H - foot) * t; b.m = b.area(np.r_[np.c_[w, y], np.c_[-w, y][::-1]]).astype(float)
    x = abs(b.X); s = np.sign(b.X); along = b.Y - .30 * x - .34 * x ** 2; torn = np.zeros_like(b.m); dry = np.full_like(b.m, 9.)
    for q in (-1, 1):
        for i in range(r.integers(9, 15)):
            c = r.uniform(foot + .5, H - .5); a = r.uniform(.10, .72); wide = r.uniform(.006, .05) * (1.1 - a); gap = (abs(along - c - .02 * np.sin(b.X * 9)) < wide * np.clip((x - a) / (1 - a), 0, 1) ** .8 * 2) & (x > a) & (s == q); torn[gap] = 1; dry = np.minimum(dry, np.where((s == q) & (x > a - .03), abs(along - c), 9.))
    b.m[torn > 0] = 0; blade = smooth(.040, .075, x); f = along + .004 * b.noise(.3); fine = np.sin(f * 2 * np.pi * 11.5 + s) ; finer = np.sin(f * 2 * np.pi * 34 + 2 * s); line = b.noise(.010, stretch=(9, .8)); rib = x / .030
    b.h = (.0075 * fine + .0016 * finer) * blade - .020 * np.exp(-(x / .10) ** 2) + .055 * np.sqrt(np.clip(1 - (x / .050) ** 2, 0, 1)) + .030 * b.noise(.5) * .5 + .05 * x * (1 - x); c = mix([.034, .094, .012], [.060, .130, .020], .5 + .5 * finer * .6 + .12 * line); c = mix(c, [.085, .160, .028], smooth(.75, 1., fine) * .55 * blade)
    c = c * (1 + .10 * b.noise(.35) + .05 * line)[..., None]; c = mix(c, mix([.150, .225, .060], [.215, .285, .095], smooth(.03, .0, x)), smooth(.060, .042, x)); c = mix(c, [.20, .125, .045], smooth(.030, .0, dry) * .75 * smooth(.1, .4, x)); edge = distance_transform_edt(b.m) / b.k; c = mix(c, [.17, .12, .045], smooth(.030, .004, edge) * smooth(-.2, 1.2, b.noise(.25)) * .8); b.c = c
    stalk = (x < .042) & (b.Y < foot + .2) & (b.Y > 0); b.m[stalk] = 1; b.c[stalk] = [.150, .200, .060]; b.spots(9, .030, [.19, .12, .04], .1); return b.done(1.2)


def claw(seed):
    """Heliconia: boats of wax, scarlet with a yellow and green rim, left and right of a bent stalk."""
    b = Blade(128, 256, seed); r = b.r; P = np.array([[.12 * (1 if i % 2 else -1) * (1 - i / 9), .25 + i * .44] for i in range(8)]); stem = b.far(b.lines([curve(np.r_[[[0, 0]], P])], (.05, .02))); on = stem < .045; b.m[on] = 1; b.c[on] = [.38, .030, .016]; b.h = np.where(on, .10 * np.sqrt(np.clip(1 - (stem / .05) ** 2, 0, 1)), 0)
    for i in range(7, -1, -1):
        q = 1 if i % 2 else -1; L = .92 * (1 - .085 * i); d = np.array([q * 1., .62 + .05 * i]); d /= np.linalg.norm(d); e = np.array([-d[1], d[0]]) * q; a = P[i]; t = np.linspace(0, 1, 40)[:, None]; top = a + d * L * t + [0, .12] * t * t; belly = top - e * (.30 * L * np.sin(np.pi * np.clip(t, 0, 1) ** .55) ** .9)
        m = b.area(np.r_[top, belly[::-1]]); up = b.far(b.lines([top], (.006, .004))); low = b.far(b.lines([belly], (.006, .004))); f = np.clip(up / (up + low + 1e-4), 0, 1); n = b.noise(.03, stretch=(3, .5))
        c = mix([.60, .040, .016], [.42, .018, .014], f ** 1.5); c = mix(c, [.78, .46, .030], smooth(.40, .16, f) * .95); c = mix(c, [.16, .30, .05], smooth(.13, .03, f)); g = .13 * L * np.sqrt(np.clip(f * (1 - f) * 4, 0, 1)); b.m[m] = 1; b.c[m] = (c * (1 + .06 * n)[..., None])[m]; b.h = np.where(m, g + .1, b.h)
    return b.done(.75)


def petals(kind, seed):
    """A poppy from above and from the side: thin silk that was folded small in the bud and never lost the creases."""
    b = Blade(128, 128, seed); r = b.r; red, light, dark = [.56, .036, .012], [.72, .100, .024], [.30, .012, .010]; C = np.array([0, 1.]) if kind == 'open' else np.array([0, .10])
    for i in range(4):
        if kind == 'open': a, wide, R = i * np.pi / 2 + r.normal() * .10, 1.05, .95
        else: a, wide, R = [-.40, .44, -.16, .18][i], .62, [1.55, 1.52, 1.66, 1.60][i]
        u, v = b.X - C[0], b.Y - C[1]; q = np.hypot(u, v); th = (np.arctan2(u, v) - a + np.pi) % (2 * np.pi) - np.pi; g = np.random.default_rng(seed * 9 + i); f = lambda n: sum(np.sin(th * k + g.uniform(0, 6.3)) * g.uniform(.5, 1) for k in n) / len(n)
        rim = R * (np.clip(np.cos(np.clip(th / wide, -1, 1) * np.pi / 2), 0, 1) ** .28) * (1 + .030 * f((5, 9, 16, 27))); m = (q < rim) & (abs(th) < wide); s = np.clip(q / np.maximum(rim, 1e-3), 0, 1); crease = f((22, 31, 47)) * .7 + f((70, 95)) * .5
        shade = (1.05 if i > 1 else .80) * (1 - .30 * smooth(.6, 1., abs(th) / wide)); c = mix(dark, red, smooth(.10, .5, s)); c = mix(c, light, smooth(.70, 1., s) * .65); c = c * (shade * (1 + .10 * crease))[..., None]
        if kind == 'open': c = mix(c, [.018, .012, .020], smooth(.34, .22, s) * .9)
        b.m[m] = 1; b.c[m] = c[m]; b.h = np.where(m, .035 * crease * s ** .8 + .16 * np.sqrt(np.clip(1 - (th / wide) ** 2, 0, 1)) * s + .05 * (i > 1) + (.12 * s * s if kind == 'open' else 0), b.h)
    if kind == 'open':
        q = np.hypot(b.X, b.Y - 1); knob = q < .13; ray = abs(np.sin(np.arctan2(b.X, b.Y - 1) * 5)); b.c[knob] = mix([.16, .20, .075], [.035, .030, .030], smooth(.35, .1, ray) * (q > .03))[knob]; b.h = np.where(knob, .30 + .05 * np.sqrt(np.clip(1 - (q / .13) ** 2, 0, 1)), b.h)
        for i in range(60): a, z = r.random() * 6.283, r.uniform(.17, .33); p = b.at([z * np.sin(a), 1 + z * np.cos(a)])[0]; v, u = np.ogrid[0:b.H, 0:b.W]; o = (u - p[0]) ** 2 + (v - p[1]) ** 2 < (.021 * b.k) ** 2; b.c[o] = [.030, .024, .034]; b.h[o] = .26
    return b.done(.85)


if __name__ == '__main__':                                               # a look at all of them: python3 -I blades.py OUT.png
    import sys

    a = [window(33), window(36), taro(34), claw(35), petals('open', 43), petals('cup', 44), np.rot90(paddle(37)), np.rot90(paddle(38))]; w = 1100; out = np.full((2200, w, 3), .10); x = y = high = 0
    for t in a:
        h, v = t.shape[:2]
        if x + v > w: x, y, high = 0, y + high + 8, 0
        out[y:y + h, x:x + v] = out[y:y + h, x:x + v] * (1 - t[..., 3:]) + t[..., :3] * t[..., 3:]; x += v + 8; high = max(high, h)
    Image.fromarray((np.clip(srgb(np.clip(out, 0, 1)), 0, 1) * 255).astype('u1')).save(sys.argv[1])

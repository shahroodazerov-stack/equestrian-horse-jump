"""Leaves, flowers and twigs of the arenas, modelled leaf by leaf and rendered.

    python -I blooms.py OUT [cell ...]

OUT is public/arena/greens.webp, 2048 x 5120. On top 55 cells of 256 pixels, below
them 16 twigs of 512 at their real size, and under those, half as large, the way each
leaf of a twig looks. Each plant is built as a small model: petals that cup and curl,
leaves with a midrib and side veins, stems, a few leaves that are bent, bitten or
brown. Blender's Cycles renders it from the front. The upper cells lie in soft light
from above, the twigs only in the shade that they throw on themselves, because the
game lights each of their leaves. Petals are white: each arena dyes them. The light of
a cell is brought to the level in `level`, to which the dyes were tuned.

With names of cells only those are made and laid over the sheet in OUT. CELLS=folder
keeps the single pictures, and a picture that lies there is not rendered again.
Needs bpy (Blender as a Python module, from PyPI), numpy, scipy and Pillow. No
photograph is used. A quarter of an hour on four cores.
"""
import sys, os, subprocess, tempfile
import numpy as np
import bpy
from PIL import Image
from scipy import ndimage as nd

pi = np.pi
names = ['box', 'olive', 'geranium', 'rose', 'trail', 'lavender', 'fir', 'pine', 'fern', 'bamboo', 'strap', 'grass', 'dune', 'reed', 'broad', 'croton', 'jungle', 'oleander', 'citrus', 'berry', 'pad', 'holly', 'rhodo', 'grape', 'moss', 'ivy', 'vine', 'cypress', 'feather', 'plume', 'frond',
         'geraniums', 'hydrangeas', 'roses', 'daisies', 'cornflowers', 'bracts', 'oleanders', 'lavenders', 'foxgloves', 'agapanthus', 'marigolds', 'dahlias', 'hibiscus', 'paws', 'heliconia', 'lotus', 'thrift', 'edelweiss', 'gentians', 'lantana', 'rhodos', 'parsley', 'lilacs', 'poppies']
unit = lambda v: v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))
A = lambda *v: np.array(v, float)
UP, OUT = A(0, 0, 1), A(0, -1, 0)      # the lens looks along +y, z is up, a cell is one by one


# ---- single leaves and petals: foot at the origin, long way along y, face to +z ----
shapes = {
    'oval': lambda t: np.sin(pi * t ** .85) ** .8, 'lance': lambda t: np.sin(pi * t ** .72) ** .9 * (1 - .25 * t), 'needle': lambda t: np.minimum(1, t * 9) * (1 - t ** 5) ** .7,
    'heart': lambda t: np.clip(1.25 * np.sqrt(np.clip(t * 6, 0, 1)) * (1 - t) ** .85 * (1 + .9 * t), 0, 2), 'egg': lambda t: np.sin(pi * t ** .62) ** .75, 'round': lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)),
    'wedge': lambda t: (.16 + .84 * t ** .8) * np.sqrt(np.clip(1 - np.clip((t - .72) / .28, 0, 1) ** 2, 0, 1)), 'ray': lambda t: (.35 + .65 * np.sin(pi * np.minimum(t * .62, .5))) * np.sqrt(np.clip(1 - np.clip((t - .86) / .14, 0, 1) ** 2, .02, 1)),
    'petal': lambda t: (.30 + .70 * np.sin(pi / 2 * np.clip(t / .62, 0, 1))) * np.clip(1 - np.clip((t - .62) / .38, 0, 1) ** 2.6, 0, 1) ** .5,
    'point': lambda t: np.sin(pi * t ** .62) ** .85 * (1 - t ** 6) + .01, 'strap': lambda t: np.minimum(1, .55 + t) * (1 - t ** 4) ** .8}


def leaf(shape='oval', wide=.5, nu=7, nv=14, fold=.25, arch=.5, cup=0., wave=0., teeth=0, bite=.0, notch=0., veins=7, rib=.22, vein=.10, edge=-.08, crimp=0., seed=0):
    """One leaf a metre long. fold: how far its halves stand up, arch: how it bends down, cup: sides up at the tip."""
    r = np.random.default_rng(seed); t = np.linspace(0, 1, nv); t = t if teeth else .55 * t + .45 * (.5 - .5 * np.cos(pi * t)); u = np.linspace(-1, 1, nu); w = np.maximum(.002, shapes[shape](t)) * wide / 2
    if teeth: w = w * (1 - bite * ((t * teeth) % 1))
    U, Tt = np.meshgrid(u, t); X = U * w[:, None]; an = arch * t; dy = np.cos(an); dz = -np.sin(an); y = np.concatenate([[0], np.cumsum((dy[1:] + dy[:-1]) / 2)]) / (nv - 1); z = np.concatenate([[0], np.cumsum((dz[1:] + dz[:-1]) / 2)]) / (nv - 1)
    Y = np.repeat(y[:, None], nu, 1); Z = np.repeat(z[:, None], nu, 1) + fold * np.abs(X) + cup * X * X / max(1e-6, wide) * 4 * Tt
    Y = Y - notch * Tt ** 4 * (1 - np.abs(U)) ** 1.5 - .10 * wide * (U * U) * Tt * (shape in ('wedge',))
    if wave: Z = Z + wave * np.sin(Tt * 9 + r.uniform(0, 6) + 2 * np.sign(U)) * np.abs(U) ** 1.5 * wide
    if crimp: Z = Z + crimp * wide * (np.sin(U * 7 + r.uniform(0, 6)) * .6 + np.sin(U * 13 + r.uniform(0, 6)) * .4) * Tt ** 2
    line = np.exp(-((((Tt - .30 * np.abs(U)) * veins) % 1 - .5) / .16) ** 2); c = 1 + rib * np.exp(-(U / .13) ** 2) * (1 - .6 * Tt) + vein * line * (np.abs(U) > .1) + edge * np.abs(U) ** 4
    V = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange((nv - 1) * nu).reshape(nv - 1, nu)[:, :-1].ravel()
    return V, np.stack([i, i + 1, i + nu + 1, i + nu], -1), np.repeat(c.reshape(-1, 1), 3, 1)


def disc(lobes=7, bite=.16, cup=.25, ring=.0, rays=7, wave=.06, slit=.5, n=56, m=7, scallop=.0, seed=0):
    """A round leaf on its stalk, as a pelargonium, a lotus or a vine has it. A metre across, face to +z, tip to +y."""
    r = np.random.default_rng(seed); a = np.linspace(-pi + slit * .5, pi - slit * .5, n); q = np.linspace(.02, 1, m); Q, An = np.meshgrid(q, a)
    R = .5 * (1 - bite * (.5 - .5 * np.cos(An * lobes)) + scallop * np.abs(np.sin(An * lobes * 2.5))) * Q; P = r.uniform(0, 6)
    Z = cup * R * R * 2 + wave * Q * Q * np.sin(An * lobes + P) * .5; line = np.exp(-(np.abs(((An * rays / (2 * pi)) % 1) - .5) / (.05 / np.maximum(Q, .15))) ** 2)
    c = 1 + .20 * line - ring * np.exp(-((Q - .62) / .13) ** 2) + .10 * Q; V = np.stack([R * np.sin(An), R * np.cos(An), Z], -1).reshape(-1, 3)
    i = (np.arange(n - 1)[:, None] * m + np.arange(m - 1)).ravel(); return V, np.stack([i, i + 1, i + m + 1, i + m], -1), np.repeat(c.reshape(-1, 1), 3, 1)


def bell(long=1., mouth=.42, neck=.18, flare=.12, n=14, m=9, split=5, deep=.18):
    """A tube that opens: foxglove, agapanthus. It hangs along +y from its foot."""
    a = np.linspace(0, 2 * pi, n + 1); t = np.linspace(0, 1, m); An, Tt = np.meshgrid(a, t); lip = np.clip((Tt - .8) / .2, 0, 1)
    R = (neck + (mouth - neck) * np.sin(pi / 2 * np.clip(Tt * 1.35, 0, 1)) ** 1.6 + flare * lip ** 2) / 2 * np.minimum(1, .35 + Tt * 5); Y = Tt * long + deep * long * lip * (.5 + .5 * np.cos(An * split))
    V = np.stack([R * np.cos(An), Y, R * np.sin(An)], -1).reshape(-1, 3); w = n + 1; i = (np.arange(m - 1)[:, None] * w + np.arange(n)).ravel()
    return V, np.stack([i, i + 1, i + w + 1, i + w], -1), np.repeat((.80 + .22 * Tt).reshape(-1, 1), 3, 1)


def bead(n=8, m=6, flat=1.):
    a = np.linspace(0, 2 * pi, n + 1); b = np.linspace(-pi / 2, pi / 2, m); An, B = np.meshgrid(a, b); V = np.stack([np.cos(B) * np.cos(An), np.sin(B), np.cos(B) * np.sin(An) * flat], -1).reshape(-1, 3) * .5; w = n + 1
    i = (np.arange(m - 1)[:, None] * w + np.arange(n)).ravel(); return V, np.stack([i, i + 1, i + w + 1, i + w], -1), np.ones((len(V), 3))


def join(*parts):
    V, F, C, k = [], [], [], 0
    for v, f, c in parts: V.append(v); F.append(f + k); C.append(c); k += len(v)
    return np.concatenate(V), np.concatenate(F), np.concatenate(C)


def frame(d, n):
    """Turns y to d and z as near to n as it goes."""
    d = unit(np.atleast_2d(d).astype(float)); n = np.broadcast_to(np.atleast_2d(n), d.shape).astype(float); n = unit(n - (n * d).sum(-1, keepdims=True) * d); return np.stack([np.cross(d, n), d, n], -1)


def move(part, p=(0, 0, 0), d=(0, 1, 0), n=(0, 0, 1), s=1., tint=1.):
    v, f, c = part; return v @ frame(d, n)[0].T * np.asarray(s) + np.asarray(p, float), f, c * np.asarray(tint)


def flower(petal, n, tilt=.35, turn=0., s=1., jit=.10, seed=0, tint=1., foot=.03, lay=0.):
    """Petals in a ring, the face of the flower towards +z. tilt 0 lies flat, 1.5 stands up."""
    r = np.random.default_rng(seed); out = []
    for i in range(n):
        a = turn + 2 * pi * i / n + r.normal(0, jit); b = tilt + r.normal(0, jit * .6); o = A(np.sin(a), np.cos(a), 0); d = o * np.cos(b) + UP * np.sin(b); out.append(move(petal[i % len(petal)] if isinstance(petal, list) else petal, o * foot + UP * lay * (i % 2), d, UP * np.cos(b) - o * np.sin(b), s * r.uniform(.90, 1.08), tint * r.uniform(.94, 1.03)))
    return join(*out)


# ---- a plant ----
class Plant:
    def __init__(self, seed): self.r = np.random.default_rng(seed); self.parts = {'leaf': [], 'petal': [], 'wood': []}

    def add(self, what, part, P, D, N, S, tint=(1, 1, 1), jit=.12):
        """Many of one part: places, directions, faces, sizes. `part` may be a list to choose from."""
        D, N = np.atleast_2d(D), np.atleast_2d(N); k = max(np.atleast_2d(P).shape[0], len(D), len(N)); P = np.broadcast_to(np.atleast_2d(P), (k, 3)).astype(float); S = np.broadcast_to(S, k); tint = np.asarray(tint, float); T = np.broadcast_to(tint, (k, 3)) * (1 + self.r.normal(0, jit, (k, 1))) * (1 + self.r.normal(0, jit * .35, (k, 3)))
        M = frame(np.broadcast_to(D, P.shape), np.broadcast_to(N, P.shape)); some = part if isinstance(part, list) else [part]; which = self.r.integers(0, len(some), k)
        for j, (v, f, c) in enumerate(some):
            at = np.nonzero(which == j)[0]
            if not len(at): continue
            V = np.einsum('nij,kj->nki', M[at], v) * S[at][:, None, None] + P[at][:, None]; F = f[None] + (np.arange(len(at)) * len(v))[:, None, None]; self.parts[what].append((V.reshape(-1, 3), F.reshape(-1, 4), np.clip(c[None] * T[at][:, None], 0, 1.2).reshape(-1, 3)))

    def stem(self, pts, w, colour, what='wood', taper=.6, sides=7):
        """A round stem through some points, smoothed."""
        p = np.asarray(pts, float); t = np.linspace(0, 1, len(p)); q = np.linspace(0, 1, max(8, 4 * len(p))); c = np.stack([np.interp(q, t, p[:, i]) for i in range(3)], -1)
        if len(p) > 2: c = np.stack([nd.gaussian_filter1d(c[:, i], 1.5, mode='nearest') for i in range(3)], -1); c[0], c[-1] = p[0], p[-1]
        d = unit(np.gradient(c, axis=0)); side = unit(np.cross(d, A(.3, .9, .1))); top = np.cross(d, side); a = np.linspace(0, 2 * pi, sides + 1); R = w / 2 * (1 - (1 - taper) * q)
        V = (c[:, None] + R[:, None, None] * (np.cos(a)[None, :, None] * side[:, None] + np.sin(a)[None, :, None] * top[:, None])).reshape(-1, 3); m = sides + 1; i = (np.arange(len(q) - 1)[:, None] * m + np.arange(sides)).ravel()
        self.parts[what].append((V, np.stack([i, i + 1, i + m + 1, i + m], -1), np.broadcast_to(np.asarray(colour, float), (len(V), 3)).copy())); return c

    def ball(self, n, low=-1., front=.55):
        """Directions all over a ball, more of them on the side of the lens. low: no further down than this."""
        z = low + (1 - low) * (np.arange(n) + .5) / n; a = np.arange(n) * 2.39996 + self.r.normal(0, .2, n); q = np.sqrt(1 - z * z); o = np.stack([q * np.cos(a), q * np.sin(a), z], -1); keep = (o[:, 1] < front); return o[keep]

    def mass(self, part, n, size, R=.40, at=(.5, 0, .5), colour=(.2, .4, .1), squash=(1, .8, 1), droop=.15, low=-1.):
        """A clump of leaves around twigs that nobody sees."""
        o = self.ball(int(n * 1.3), low); o = o[self.r.permutation(len(o))[:n]]; k = len(o); q = (.30 + .70 * self.r.random((k, 1)) ** .6); long = size * self.r.uniform(.70, 1.15, k); c = A(*at)
        d = unit(o * A(.9, .25, .9) + self.r.normal(0, .42, (k, 3)) + UP * (.30 - droop)); P = c + o * q * (R - size * .45) * A(*squash) - d * long[:, None] * .30; face = unit(UP * .75 + OUT * .65 + o * .30 + self.r.normal(0, .26, (k, 3)))
        self.add('leaf', part, P, d, face, long, np.asarray(colour) * (.55 + .55 * q))
        for i in range(0, k, max(1, k // 22)): self.stem([c - A(0, 0, .1 * R), c + o[i] * R * .3, P[i]], .010, np.asarray(colour) * A(1.3, .9, .9), taper=.4)

    def spray(self, part, foot, d, length, n, size, colour, angle=.85, bend=.25, wood=(.20, .13, .06), w=.012, pairs=False, taper=.45, start=.12, jit=.12):
        """A twig with its leaves, one after the other or in pairs."""
        d = unit(A(*d)); foot = A(*foot); side0 = unit(np.cross(d, OUT)); q = np.linspace(0, 1, 9)[:, None]; line = foot + d * length * q - UP * bend * length * q * q; self.stem(line, w, wood, taper=.3)
        t = start + (1 - start) * (np.arange(n) + .5) / n; P = np.stack([np.interp(t, q[:, 0], line[:, i]) for i in range(3)], -1); tang = unit(d - 2 * UP * bend * t[:, None]); s = np.where((np.arange(n) if not pairs else np.arange(n)) % 2, 1, -1)[:, None]
        roll = self.r.normal(0, .5, (n, 1)); side = side0 * np.cos(roll) + np.cross(side0, tang) * np.sin(roll); open_ = (angle * (1 - .35 * t) + self.r.normal(0, .14, n))[:, None]; D = tang * np.cos(open_) + side * s * np.sin(open_)
        self.add('leaf', part, P, D, unit(OUT * .8 + UP * .6 + self.r.normal(0, .30, (n, 3))), size * (1 - taper * np.abs(t - .45)) * self.r.uniform(.85, 1.12, n), colour, jit); self.add('leaf', part, line[-1], tang[-1], unit(OUT + UP * .5), size * .8, colour, jit)

    def grow(self, part, foot, d, long, size, step, cols, angle=.9, bend=.2, w=.010, wood=(.30, .22, .13), pairs=False, taper=.35, start=.1, droop=0., old=.05, flat=.55):
        """A shoot with leaves of real size. `cols` are the greens it has, `old` the share of leaves that are bent and brown."""
        d = unit(A(*d)); foot = A(*foot); q = np.linspace(0, 1, 11)[:, None]; side0 = unit(np.cross(d, OUT)); line = foot + d * long * q + side0 * bend * long * q * q - UP * droop * .25 * long * q * q; self.stem(line, w, lin(wood), taper=.35)
        n = max(3, int(long * (1 - start) / step)); t = np.repeat(start + (1 - start) * (np.arange(n) + .4) / n, 2 if pairs else 1); s = np.where(np.arange(len(t)) % 2, 1, -1)[:, None]; k = len(t); P = np.stack([np.interp(t, q[:, 0], line[:, i]) for i in range(3)], -1); g = np.gradient(line, axis=0); tang = unit(np.stack([np.interp(t, q[:, 0], g[:, i]) for i in range(3)], -1))
        roll = (np.arange(k) // (2 if pairs else 1) * 1.57 * (1 - flat) + self.r.normal(0, .35, k))[:, None]; side = side0 * np.cos(roll) + np.cross(side0, tang) * np.sin(roll); o = (angle * (1 - .35 * t) + self.r.normal(0, .15, k))[:, None]; D = unit(tang * np.cos(o) + side * s * np.sin(o) - UP * droop * .5)
        cols = lin(cols); T = cols[self.r.integers(0, len(cols), k)] * (1 + .45 * np.maximum(0, t - .55))[:, None] * (1 + np.maximum(0, t - .6)[:, None] * A(.5, .3, 0)); gone = self.r.random(k) < old; T[gone] = lin((.52, .38, .17)) * self.r.uniform(.6, 1.2, (int(gone.sum()), 1)); S = size * (1 - taper * t) * self.r.uniform(.78, 1.12, k); N = unit(OUT * .75 + UP * .45 + tang * .3 + self.r.normal(0, .42, (k, 3))); bent = [leaf('lance', .30, fold=.9, arch=1.9, seed=i) for i in range(2)]
        self.add('leaf', part, P[~gone], D[~gone], N[~gone], S[~gone], T[~gone], .09)
        if gone.any(): self.add('leaf', bent, P[gone], unit(D[gone] - UP * .5), N[gone], S[gone] * .9, T[gone], .1)
        self.add('leaf', part, line[-1], tang[-1], unit(OUT + UP * .4), size * (1 - taper) * .9, cols[0] * 1.3, .05); return line

    def limb(self, part, foot, d, long, size, step, cols, side=8, reach=.4, spread=.95, bend=.1, w=.012, **o):
        """A twig: a shoot with shorter ones left and right, before and behind."""
        line = self.grow(part, foot, d, long, size, step * 1.1, cols, bend=bend, w=w, **{**o, 'start': .25}); d = unit(A(*d)); s0 = unit(np.cross(d, OUT))
        for i in range(side):
            t = .14 + .74 * i / max(1, side - 1); p = A(*[np.interp(t, np.linspace(0, 1, 11), line[:, k]) for k in range(3)]); s = 1 if i % 2 else -1; a = spread * self.r.uniform(.7, 1.15); y = self.r.uniform(-.75, .55); self.grow(part, p, d * np.cos(a) + (s0 * s + A(0, y, 0)) * np.sin(a), reach * (1 - .66 * t) * self.r.uniform(.8, 1.15), size, step, cols, bend=-s * self.r.uniform(0, .25), w=w * .6, **o)

    def tuft(self, part, n, long, colour, foot=.10, fan=.7, sag=.35, dry=None, z=0., x=.5):
        """Blades from one foot, each bending over at its end."""
        P = np.stack([x + self.r.normal(0, foot, n), self.r.normal(0, foot * .8, n), np.full(n, z)], -1); a = self.r.normal(0, fan * .5, n); b = self.r.normal(0, fan * .4, n); D = unit(np.stack([np.sin(a), np.sin(b), np.cos(a)], -1)); N = unit(np.stack([-np.sign(a) * .3 * sag, -np.ones(n), np.full(n, .5)], -1) + self.r.normal(0, .35, (n, 3)))
        T = np.broadcast_to(np.asarray(colour, float), (n, 3)).copy()
        if dry: T[self.r.random(n) < dry[0]] = dry[1]
        self.add('leaf', part, P, D, N, long * self.r.uniform(.55, 1.0, n), T * self.r.uniform(.75, 1.1, (n, 1)))

    def core(self, at, r, tone=.5):
        """The shade inside a head of flowers: nobody looks through it."""
        self.add('petal', bead(20, 12), at, UP, OUT, 2 * r, (tone, tone, tone * .96), 0)

    def head(self, part, at, R, n, size, low=-.6, squash=1., tilt=.0, lift=0., what='petal', jit=.06, d=None, front=.35, tint=1.):
        """Flowers all over a ball, each looking outwards."""
        o = self.ball(n, low, 2.); d = unit(A(*d)) if d is not None else UP; M = frame(np.cross(A(1, 0, 0), d) if abs(d[0]) < .9 else UP, d)[0]; o = o @ M.T; o = o[o[:, 1] < front]; k = len(o); P = A(*at) + o * R * A(1, 1, squash) * (1 + self.r.normal(0, .035, (k, 1))); spin = unit(np.cross(o, self.r.normal(0, 1, (k, 3))))
        self.add(what, part, P, spin, unit(o + self.r.normal(0, .16, (k, 3))), size * self.r.uniform(.82, 1.1, k), A(1, 1, 1) * tint, jit); return P, o


def lin(c): return np.asarray(c, float) ** 2.2      # colours below are written as one sees them


green = {'olive': (.42, .47, .33), 'box': (.30, .43, .15), 'dark': (.16, .32, .12), 'mid': (.27, .44, .17), 'fresh': (.42, .57, .22), 'grey': (.50, .57, .46), 'straw': (.74, .63, .40), 'stem': (.36, .48, .20)}
green = {k: lin(v) for k, v in green.items()}
cells = {}
def cell(f): cells[f.__name__.rstrip('_')] = f; return f
def many(n, **o): return [leaf(seed=i, **o) for i in range(n)]
vary = lambda k, spread: 1 + spread * (np.arange(k) / max(1, k - 1) - .5)


@cell
def box(g): g.mass(many(3, shape='round', wide=.56, fold=.25, arch=.35, nv=9, nu=5, rib=.5), 520, .080, .44, colour=green['box'], droop=0)
@cell
def olive(g):
    for x, l in ((-.62, .80), (.58, .78), (-.28, .92), (.26, .90), (0, .98)): g.spray(many(3, shape='lance', wide=.20, fold=.35, arch=.3, nv=10, nu=5), (.5, 0, 0), (x, self_y(g), 1), l, 26, .19, green['olive'], angle=.75, bend=.05, wood=lin((.42, .38, .30)))
def self_y(g): return g.r.normal(0, .22)
@cell
def geranium(g):
    d = [disc(7, .13, cup=.20, ring=.42, wave=.03, scallop=.07, seed=i) for i in range(4)]; o = g.ball(30, -.75, .4); k = len(o); P = A(.5, 0, .47) + o * A(.30, .22, .30) * g.r.uniform(.75, 1.05, (k, 1)); g.add('leaf', d, P, unit(o * .7 + UP * .25 + g.r.normal(0, .3, (k, 3))), unit(OUT * 1.6 + UP * .75 + o * .55 + g.r.normal(0, .20, (k, 3))), g.r.uniform(.22, .33, k), lin((.31, .48, .18)), .10)
    for p in P[::2]: g.stem([(.5, .05, .30), A(.5, .05, .3) * .5 + p * .5 + A(0, 0, .04), p], .010, green['fresh'], taper=.7)
@cell
def rose(g):
    l = many(4, shape='egg', wide=.60, fold=.28, arch=.45, teeth=13, bite=.12, nv=27, nu=7, rib=.6, vein=.25)
    for o in np.concatenate([g.ball(52, -.95, .3), unit(g.r.normal(0, 1, (20, 3)) * A(.5, .1, .5) + OUT * .5)]):
        p = A(.5, .05, .45) + o * A(.27, .16, .27) * g.r.uniform(.35, 1); o = o * A(1, .3, 1) + g.r.normal(0, .3, 3); p = p - unit(o) * .05; g.spray(l, p, o + A(0, -.1, .25), .16, 4, .135, lin((.22, .38, .15)), angle=1.0, bend=.3, w=.006, wood=lin((.30, .36, .16)), start=.35, taper=.1)
@cell
def trail(g):
    l = many(4, shape='heart', wide=.80, fold=.12, arch=.5, nu=9, nv=12, veins=5)
    for x, long in ((.50, .95), (.32, .78), (.68, .84), (.42, .58), (.60, .46), (.24, .42), (.76, .5)):
        c = g.stem([(x, 0, 1), (x + g.r.normal(0, .03), -.05, 1 - long * .5), (x + g.r.normal(0, .05), 0, 1 - long)], .007, lin((.38, .42, .20))); n = int(26 * long); t = np.linspace(.04, 1, n); P = np.stack([np.interp(t, np.linspace(0, 1, len(c)), c[:, i]) for i in range(3)], -1); s = np.where(np.arange(n) % 2, 1, -1)
        g.add('leaf', l, P + np.stack([s * .012, 0 * s, 0 * s], -1), unit(np.stack([s * .7, g.r.normal(-.1, .2, n), g.r.normal(-.65, .2, n)], -1)), unit(OUT + UP * .45 + g.r.normal(0, .25, (n, 3))), .115 * (1.1 - .5 * t) * g.r.uniform(.8, 1.15, n), lin((.29, .45, .17)))
@cell
def lavender(g): g.tuft(many(3, shape='needle', wide=.045, arch=.25, nu=3, nv=8, fold=.3), 330, .74, lin((.50, .57, .47)), foot=.13, fan=.95)
def branch(g, foot, d, long, n, size, colour, wood, wide=.09, flat=.35):
    d = unit(A(*d)); foot = A(*foot); g.stem([foot, foot + d * long * .5, foot + d * long], .012, wood, taper=.4); t = np.linspace(.03, 1, n); a = np.arange(n) * 2.39996; s0 = unit(np.cross(d, OUT)); o = s0 * np.cos(a)[:, None] + np.cross(s0, d) * np.sin(a)[:, None] * flat
    g.add('leaf', many(2, shape='needle', wide=wide, arch=.15, nu=3, nv=5, fold=.2, rib=.1), foot + d * long * t[:, None], unit(o + d * .75), unit(np.cross(o, d) + OUT * .6), size * (1.1 - .55 * t) * g.r.uniform(.85, 1.1, n), colour, .10)
@cell
def fir(g):
    c, w = lin((.20, .37, .20)), lin((.40, .28, .17)); branch(g, (.5, 0, 0), (0, 0, 1), .97, 300, .085, c, w)
    for h, a, l in ((.05, 1.15, .50), (.12, .95, .52), (.24, .85, .44), (.38, .75, .36), (.52, .65, .27), (.66, .55, .18)):
        for s in (-1, 1): branch(g, (.5, 0, h), (s * np.sin(a), -.08, np.cos(a)), l, int(420 * l), .070, c, w)
@cell
def pine(g):
    n = 420; o = unit(g.r.normal(0, 1, (n, 3)) + OUT * .5); g.add('leaf', many(3, shape='needle', wide=.034, arch=.2, nu=3, nv=6, fold=.2), A(.5, .1, .5) + o * .03, o, unit(g.r.normal(0, 1, (n, 3)) + OUT), .47 * g.r.uniform(.75, 1.02, n), lin((.24, .41, .18)))
@cell
def fern(g):
    l = many(2, shape='lance', wide=.30, arch=.25, nu=5, nv=9, teeth=8, bite=.35)
    for a, long in ((-1.0, .74), (1.0, .74), (-.55, .92), (.52, .92), (-.25, .70), (.28, .66), (0, 1.0)):
        d = unit(A(np.sin(a), g.r.normal(-.1, .12), np.cos(a))); q = np.linspace(0, 1, 9)[:, None]; line = A(.5, 0, 0) + d * long * q - UP * .16 * long * q ** 2.5 * abs(a); g.stem(line, .010, lin((.42, .40, .18)), taper=.3); n = 46; t = np.repeat(np.linspace(.12, .99, n // 2), 2); s = np.tile([1, -1], n // 2)[:, None]; P = np.stack([np.interp(t, q[:, 0], line[:, i]) for i in range(3)], -1)
        side = unit(np.cross(d, OUT)); g.add('leaf', l, P, unit(side * s + d * .30), unit(OUT + UP * .4 + g.r.normal(0, .12, (n, 3))), .21 * np.sin(pi * np.clip(.10 + .90 * t, 0, 1)) ** .8 * g.r.uniform(.9, 1.08, n) + .012, lin((.32, .46, .17)), .08)
@cell
def bamboo(g):
    for x, z, y in ((0, 1, 0), (-.40, 1, .05), (.44, 1, -.05), (-.8, .8, .1), (.8, .7, .05)): g.spray(many(4, shape='lance', wide=.15, arch=.45, nu=5, nv=12, rib=.15, fold=.15), (.5, 0, 0), (x, y, z), .86, 17, .29, lin((.40, .55, .22)), angle=1.0, bend=.10, wood=lin((.55, .58, .30)), w=.010, start=.25)
@cell
def strap(g): g.tuft(many(4, shape='strap', wide=.060, arch=1.15, nu=5, nv=16, fold=.5, rib=.12, vein=0), 62, 1.0, lin((.29, .48, .18)), foot=.045, fan=1.15)
@cell
def grass(g): g.tuft(many(4, shape='needle', wide=.022, arch=.7, nu=3, nv=12, fold=.4), 190, .99, lin((.40, .53, .24)), foot=.14, fan=.55, dry=(.16, lin((.66, .59, .36))))
def ears(g, n, colour, thick=.05, x=.12, fan=.35, long=.96, part=.30):
    grain_ = many(2, shape='egg', wide=.34, nu=3, nv=6, fold=.4, arch=.2)
    for i in range(n):
        a = g.r.normal(0, fan); x0 = .5 + g.r.normal(0, x * .5); top = A(x0 + long * np.sin(a) * .9, g.r.normal(0, .08), long * g.r.uniform(.84, 1.0) * np.cos(a * .8)); c = g.stem([(x0, 0, 0), A(x0, 0, 0) * .45 + top * .55 - A(np.sin(a) * .05, 0, 0), top], .006, colour * .9, taper=.5); k = 90; t = 1 - part * g.r.random(k); P = np.stack([np.interp(t, np.linspace(0, 1, len(c)), c[:, j]) for j in range(3)], -1); d = unit(top - A(x0, 0, 0)); o = unit(g.r.normal(0, 1, (k, 3)))
        g.add('leaf', grain_, P, unit(d + o * .45), unit(OUT + o), thick * (1.15 - .7 * (t - 1 + part) / part) * g.r.uniform(.8, 1.2, k), colour, .12)
@cell
def dune(g): g.tuft(many(4, shape='needle', wide=.020, arch=.6, nu=3, nv=12, fold=.4), 150, .88, lin((.62, .64, .45)), foot=.13, fan=.75, dry=(.45, green['straw'])); ears(g, 8, lin((.83, .74, .51)), .07)
@cell
def reed(g):
    g.tuft(many(4, shape='needle', wide=.030, arch=.4, nu=5, nv=14, fold=.4), 95, 1.0, lin((.42, .55, .24)), foot=.19, fan=.34, dry=(.15, green['straw']))
    for x, a, h in ((.33, -.05, .86), (.52, .03, .92), (.70, .09, .80)): g.stem([(x, -.06, 0), (x + a, -.08, h - .18)], .009, lin((.50, .54, .28))); g.stem([(x + a, -.08, h - .19), (x + a, -.08, h - .17), (x + a * 1.04, -.08, h - .02), (x + a * 1.05, -.08, h)], .038, lin((.36, .22, .12)), taper=.85, sides=12); g.stem([(x + a * 1.05, -.08, h), (x + a * 1.1, -.08, h + .08)], .006, lin((.62, .55, .34)))
@cell
def broad(g): g.mass(many(5, shape='egg', wide=.72, fold=.18, arch=.55, teeth=15, bite=.07, nu=9, nv=31, veins=8, rib=.75, vein=.38, wave=.05), 58, .29, .46, colour=lin((.28, .47, .19)))
@cell
def croton(g):
    l = many(4, shape='lance', wide=.32, fold=.22, arch=.6, nu=7, nv=14, veins=9, rib=.45, vein=.35, wave=.06); k = 58; o = g.ball(k, -.5, .5); k = len(o); T = np.array([lin(c) for c in ((.66, .16, .10), (.82, .54, .14), (.22, .36, .13), (.72, .32, .10), (.34, .45, .13))])[np.arange(k) % 5]
    g.add('leaf', l, A(.5, .05, .42) + o * .08, unit(o * A(1, .8, 1) + UP * .25), unit(OUT * .7 + UP + g.r.normal(0, .2, (k, 3))), .42 * g.r.uniform(.72, 1.06, k), T)
@cell
def jungle(g): g.add('leaf', leaf('egg', .62, nu=25, nv=60, fold=.12, arch=.12, wave=.05, veins=20, rib=1.3, vein=.55, teeth=9, bite=.05), (.5, 0, 0), UP, OUT, .99, lin((.27, .48, .15)))
@cell
def oleander(g):
    for x, l in ((-.52, .84), (.50, .84), (-.2, .9), (.24, .88), (0, .92)): g.spray(many(4, shape='lance', wide=.15, fold=.3, arch=.35, nu=5, nv=12, rib=.4), (.5, 0, 0), (x, self_y(g), 1), l, 30, .27, lin((.25, .40, .18)), angle=.60, bend=.02, wood=lin((.42, .36, .24)), taper=.25)
@cell
def citrus(g): g.mass(many(4, shape='oval', wide=.46, fold=.25, arch=.40, nu=7, nv=14, rib=.6, vein=.2), 150, .175, .45, colour=lin((.17, .35, .11)))
@cell
def berry(g):
    g.mass(many(3, shape='oval', wide=.38, fold=.25, arch=.5, nu=5, nv=10), 85, .155, .44, colour=lin((.29, .39, .17)))
    for i in range(11): o = unit(g.r.normal(0, 1, 3) + OUT); p = A(.5, -.12, .5) + o * A(.32, .15, .30); g.add('leaf', bead(9, 7), p + g.r.normal(0, .030, (15, 3)), UP, OUT, .034 * g.r.uniform(.8, 1.1, 15), lin((.80, .10, .07)), .06)
@cell
def pad(g): g.add('leaf', disc(9, .02, cup=.10, ring=-.10, rays=18, wave=.03, slit=.30, n=120, m=16), (.5, 0, .5), UP, OUT, .97, lin((.34, .50, .24)))
@cell
def holly(g):
    c, h = lin((.54, .62, .62)), lin((.42, .48, .72)); spike = many(2, shape='lance', wide=.20, nu=5, nv=9, fold=.4, arch=.2); g.mass(many(4, shape='egg', wide=.6, teeth=5, bite=.5, nu=7, nv=26, fold=.3, arch=.5, rib=.5, vein=.3), 24, .24, .36, at=(.5, .1, .30), colour=c)
    for i in range(7): p = A(g.r.uniform(.2, .8), -.05, g.r.uniform(.52, .86)); g.stem([(.5, 0, .1), (.5 * .5 + p[0] * .5, 0, .35), p], .009, h); a = np.linspace(0, 2 * pi, 13)[:12]; o = np.stack([np.cos(a), np.full(12, -.25), np.sin(a)], -1); g.add('leaf', spike, p, o, OUT, .11, h, .06); g.head(bead(6, 5), p + A(0, -.01, .012), .026, 50, .014, what='leaf', tint=h * .9)
@cell
def rhodo(g):
    l = many(4, shape='oval', wide=.36, fold=.22, arch=.55, nu=7, nv=12, rib=.4)
    for o in g.ball(20, -.9, .3): p = A(.5, .06, .47) + o * A(.27, .2, .27); f = unit(o * .5 + OUT * .5 + UP * .6); a = np.arange(11) * 2.39996; s = unit(np.cross(f, A(1, .2, 0))); t = np.cross(f, s); b = (.15 + .5 * np.arange(11) / 11)[:, None]; D = (s * np.cos(a)[:, None] + t * np.sin(a)[:, None]) * np.cos(b) + f * np.sin(b); g.add('leaf', l, p, D, unit(f + g.r.normal(0, .1, (11, 3))), .23 * g.r.uniform(.8, 1.05, 11), lin((.21, .36, .15)))
@cell
def grape(g):
    d = [disc(5, .42, cup=.35, wave=.16, scallop=.16, rays=5, slit=.7, seed=i) for i in range(4)]
    for x, l in ((-.62, .82), (.6, .82), (0, .92), (-.3, .6), (.34, .55)): g.spray(d, (.5, 0, 0), (x, self_y(g), 1), l, 11, .25, lin((.38, .52, .24)), angle=1.0, bend=.08, wood=lin((.52, .28, .18)), taper=.3)
@cell
def moss(g): n = 1700; o = unit(np.concatenate([g.ball(1300, -1, .4), g.r.normal(0, 1, (400, 3)) * A(.8, .1, .8) + OUT * .8])); n = len(o); g.add('leaf', many(3, shape='needle', wide=.16, nu=3, nv=5, arch=.6, fold=.3), A(.5, .1, .42) + o * A(.36, .25, .36) * g.r.uniform(.8, 1, (n, 1)), unit(o * A(1, .3, 1) + g.r.normal(0, .5, (n, 3))), unit(OUT + UP), .10 * g.r.uniform(.6, 1.1, n), lin((.38, .53, .21)))
@cell
def ivy(g):
    d = [disc(5, .34, cup=.2, wave=.10, rays=5, slit=.35, seed=i) for i in range(4)]; g.mass([move(q, (0, .42, 0)) for q in d], 110, .155, .45, colour=lin((.25, .41, .15)))
@cell
def vine(g): g.mass(many(4, shape='heart', wide=.70, fold=.14, arch=.5, nu=7, nv=13, veins=6), 125, .14, .46, colour=lin((.32, .48, .18)))
@cell
def cypress(g):
    for i in range(74): x, z = g.r.uniform(.10, .90), g.r.uniform(.03, .74); branch(g, (x, g.r.uniform(-.1, .15), z), (g.r.normal(0, .35), g.r.normal(-.1, .2), 1), .24, 64, .040, lin((.22, .37, .14)), lin((.30, .30, .14)), wide=.30, flat=.6)
@cell
def feather(g):
    for i in range(34): a = g.r.normal(0, .75); branch(g, (.5 + g.r.uniform(-.2, .2), g.r.uniform(-.1, .1), g.r.uniform(0, .25)), (np.sin(a), g.r.normal(-.1, .25), np.cos(a)), g.r.uniform(.35, .62), 64, .085, lin((.30, .47, .18)), lin((.36, .44, .20)), wide=.13, flat=.8)
@cell
def plume(g): g.tuft(many(3, shape='needle', wide=.018, arch=1.0, nu=3, nv=12, fold=.4), 90, .66, lin((.52, .59, .36)), foot=.07, fan=1.0, dry=(.3, green['straw'])); ears(g, 9, lin((.90, .85, .72)), .055, .08, .36, .98, .34)

@cell
def frond(g):
    k = 74; t = np.repeat(np.linspace(.10, .995, k // 2), 2); s = np.tile([1, -1], k // 2)[:, None]; line = np.stack([.5 + .012 * np.sin(np.linspace(0, 3, 9)), np.zeros(9), np.linspace(0, .97, 9)], -1); g.stem(line, .020, lin((.55, .58, .28)), taper=.2); P = np.stack([np.interp(t, np.linspace(0, 1, 9), line[:, i]) for i in range(3)], -1); a = (1.25 - .85 * t + g.r.normal(0, .06, k))[:, None]
    g.add('leaf', many(4, shape='strap', wide=.066, arch=.35, nu=5, nv=12, fold=.6, rib=.2, vein=0), P, np.sin(a) * s * A(1, 0, 0) + np.cos(a) * UP + g.r.normal(0, .09, (k, 3)) * A(.3, 1, .3), unit(OUT + UP * .3 + g.r.normal(0, .2, (k, 3))), (.50 * np.sin(pi * np.clip(.16 + .80 * t, 0, 1)) ** .7) * g.r.uniform(.92, 1.06, k), lin((.32, .47, .19)) * np.where(g.r.random((k, 1)) < .06, A(2.2, 1.1, .8), 1.), .08)


# ---- flowers, white ----
eye = lin((.90, .72, .20))
notch = [leaf('wedge', .78, nu=7, nv=8, fold=.05, arch=.35, notch=.16, veins=3, rib=-.10, vein=.03, edge=.05, crimp=.05, seed=i) for i in range(3)]
soft = [leaf('wedge', .92, nu=9, nv=10, fold=.02, arch=.45, cup=.15, veins=3, rib=-.12, vein=.04, edge=.05, crimp=.07, seed=i) for i in range(3)]
def flat5(n=5, tilt=.30, eyed=True, p=notch, s=.52): f = [flower(p, n, tilt, s=s, seed=i, turn=i) for i in range(3)]; return f


def stalks(g, heads, colour=green['stem'], w=.010, foot=.5):
    for x, z, r in heads: g.stem([(foot, .03, 0), (foot + (x - foot) * .35, .03, z * .45), (x, 0, z - r * .4)], w, colour)


@cell
def geraniums(g):
    h = ((.27, .68, .18), (.71, .72, .19), (.48, .35, .19), (.84, .30, .12), (.15, .30, .11)); stalks(g, h, w=.012)
    for x, z, r in h:
        P, o = g.head(flat5(p=soft, tilt=.22), (x, 0, z), r * .72, 92, r * .66, low=-.85); g.head(bead(6, 5), (x, 0, z), r * .78, 92, r * .07, low=-.85, what='leaf', tint=lin((.72, .62, .28))); g.core((x, 0, z), r * .66)
@cell
def hydrangeas(g):
    f = [join(flower(soft, 4, .10, s=.50, seed=i, turn=i), move(bead(6, 5), (0, 0, .02), s=.10, tint=.85)) for i in range(3)]
    for x, z, r in ((.31, .66, .27), (.72, .62, .26), (.43, .23, .24)): g.head(f, (x, 0, z), r * .84, 250, r * .42, low=-.95, squash=.90); g.core((x, 0, z), r * .74)
def blossom(r, seed, full=1.):
    """A rose: a tight spiral in the middle, wide petals with rolled rims around it."""
    out = []
    for q, (n, tilt, s, foot, arch) in enumerate(((3, 1.52, .46, .025, .15), (4, 1.45, .54, .05, .25), (5, 1.30, .64, .075, .45), (5, 1.10, .78, .095, .75), (6, .84, .90, .11, .95), (6, .55, .98, .115, .95), (7, .26, 1.0, .11, .80))):
        p = [leaf('petal', 1.02, nu=13, nv=16, fold=0, arch=arch, cup=.75 - .11 * q, veins=2, rib=0, vein=0, edge=.05, crimp=.025, wave=.015, seed=seed * 7 + q * 3 + i) for i in range(3)]; out.append(flower(p, n, tilt, q * .9 + seed, s * .5, .10, seed + q, .84 + .03 * q, foot))
    return join(*out)
@cell
def roses(g):
    f = [blossom(1, i) for i in range(4)]
    for i, (x, z, r) in enumerate(((.27, .72, .19), (.70, .73, .21), (.46, .42, .22), (.82, .34, .16), (.17, .27, .15))): g.stem([(.5, .1, .1), (x, .1, z)], .010, green['stem']); g.add('petal', f, (x, -.02 * i, z), A(.2 * (x - .5), 0, 1), unit(OUT + UP * .45 + A((x - .5) * .7, 0, 0)), 2.0 * r, (1, 1, 1), .02)
def disk(r, colour, n=60):
    P = [];
    for i in range(n): a = i * 2.39996; q = r * np.sqrt((i + .5) / n); P.append(move(bead(5, 4), (q * np.cos(a), q * np.sin(a), .035 * (1 - (q / r) ** 2) + .012), s=r * .26, tint=colour * (.75 + .35 * (i / n))))
    return join(*P)
@cell
def daisies(g):
    ray = [leaf('ray', .23, nu=5, nv=9, fold=.10, arch=.25, veins=2, rib=-.05, vein=.05, seed=i) for i in range(3)]; f = [join(flower(ray, 19, .10, s=.5, seed=i, jit=.05, lay=.01), disk(.13, eye)) for i in range(3)]; h = ((.2, .8, .12), (.5, .86, .12), (.8, .76, .12), (.34, .58, .12), (.66, .56, .12), (.15, .42, .11), (.86, .40, .11), (.48, .32, .11), (.26, .16, .1), (.72, .14, .1)); stalks(g, h, w=.007)
    for x, z, r in h: g.add('petal', f, (x, -.03, z), (g.r.normal(0, .3), 0, 1), unit(OUT + UP * g.r.uniform(.2, .8) + A(g.r.normal(0, .3), 0, 0)), 2.0 * r * g.r.uniform(.9, 1.1), (1, 1, 1), .02)
@cell
def cornflowers(g):
    p = [leaf('wedge', .42, nu=9, nv=8, fold=.35, arch=.35, notch=.45, veins=2, rib=-.1, seed=i, crimp=.05) for i in range(3)]; f = [join(flower(p, 11, .35, s=.5, seed=i), flower(p, 9, .8, .3, .32, seed=i + 5, tint=.82), flower(p, 7, 1.2, .1, .22, seed=i + 9, tint=.6)) for i in range(3)]; h = ((.2, .8, .115), (.5, .88, .11), (.8, .78, .115), (.34, .60, .115), (.68, .56, .115), (.15, .42, .11), (.86, .36, .11), (.48, .34, .115)); stalks(g, h, green['grey'], .007)
    for x, z, r in h: g.add('petal', f, (x, -.03, z), (g.r.normal(0, .3), 0, 1), unit(OUT + UP * g.r.uniform(.3, .9)), 2.1 * r, (1, 1, 1), .03)
@cell
def bracts(g):
    p = [leaf('egg', .80, nu=7, nv=10, fold=.12, arch=.25, veins=5, rib=.10, vein=.10, wave=.05, crimp=.03, seed=i) for i in range(4)]; f = [join(flower(p, 3, .75, s=.5, seed=i, turn=i), move(bell(.35, .10, .05), (0, 0, 0), UP, OUT, .7), move(flower(notch, 5, .2, s=.07), (0, 0, .26))) for i in range(4)]; g.head(f, (.5, .05, .5), .36, 210, .25, low=-.98, front=.5); g.core((.5, .06, .5), .27, .42); g.mass(many(2, shape='egg', wide=.6), 14, .13, .40, colour=lin((.30, .46, .17)))
@cell
def oleanders(g):
    p = [leaf('wedge', .85, nu=9, nv=10, fold=.02, arch=.35, cup=.25, notch=-.05, veins=2, rib=-.08, crimp=.05, seed=i) for i in range(3)]; f = [join(flower(p, 5, .28, s=.5, seed=i, turn=i, lay=.02), flower(notch, 5, 1.1, s=.12, tint=.8), move(bead(6, 5), (0, 0, .03), s=.07, tint=lin((.85, .74, .35)))) for i in range(3)]; g.mass(many(2, shape='lance', wide=.2), 16, .24, .40, at=(.5, .15, .45), colour=lin((.27, .42, .19)))
    for x, z, r in ((.30, .70, .22), (.70, .66, .22), (.48, .32, .22), (.84, .32, .12), (.16, .34, .12)): g.head(f, (x, 0, z), r * .66, 26, r * .80, low=-.8); g.core((x, 0, z), r * .52)
@cell
def lavenders(g):
    b = [join(move(bell(1, .5, .28, .2, n=8, m=6, split=4), tint=.86), move(flower(notch, 4, .2, s=.35), (0, 1, 0), (0, 0, 1), (0, 1, 0))) for i in range(2)]
    for i in range(40):
        a = g.r.normal(0, .38); x = .5 + g.r.normal(0, .12); l = g.r.uniform(.60, .97); y = g.r.uniform(-.12, .12); top = A(x + l * np.sin(a) * .8, y, l * np.cos(a)); g.stem([(x, y, 0), A(x, y, 0) * .4 + top * .6 + A(-np.sin(a) * .03, 0, 0), top], .005, lin((.50, .58, .44))); d = unit(top - A(x, y, 0))
        for q in range(8): t = 1 - q * .031 - .02 * (q > 5); k = 9; an = np.arange(k) * 2 * pi / k + q; s = unit(np.cross(d, OUT)); o = s * np.cos(an)[:, None] + np.cross(s, d) * np.sin(an)[:, None]; g.add('petal', b, A(x, y, 0) + (top - A(x, y, 0)) * t + o * .006, unit(o * .8 + d), unit(np.cross(o, d)), .030 * (1.05 - .07 * abs(q - 3)) * g.r.uniform(.8, 1.15, k), (1, 1, 1), .10)
@cell
def foxgloves(g):
    b = join(bell(1, .50, .26, .16, n=16, m=10, split=5, deep=.16), move(flower(many(1, shape='egg', wide=.5), 5, .9, s=.24, tint=lin((.42, .56, .28))), (0, -.02, 0), OUT, UP))
    for x, l in ((.24, .86), (.52, .99), (.79, .80)):
        g.stem([(x, .02, 0), (x + .02, .02, l)], .014, lin((.44, .55, .28))); k = 34; t = np.arange(k) / k; an = np.arange(k) * 2.39996; o = np.stack([np.cos(an), -np.abs(np.sin(an)) * .9 - .1, np.zeros(k)], -1); s = (.040 + .085 * t) * g.r.uniform(.93, 1.07, k); g.add('petal', b, np.stack([x + .02 * (1 - .6 * t), np.full(k, .01), l * (.98 - .62 * t)], -1) + o * .010, unit(o * .75 - UP * (.35 + .5 * t[:, None])), unit(o * .5 + UP), s, (1, 1, 1), .05)
@cell
def agapanthus(g):
    b = [join(bell(.55, .34, .12, .3, n=10, m=7, split=5), move(flower(many(2, shape='oval', wide=.36, vein=0, rib=-.2), 6, .55, s=.62, seed=i), (0, .42, 0), OUT * -1, (0, 1, 0))) for i in range(2)]
    for x, z, r in ((.24, .66, .22), (.62, .77, .23), (.84, .40, .17)):
        foot = .5 + (x - .5) * .3; g.stem([(foot, .03, 0), (x, 0, z)], .016, lin((.44, .55, .27))); o = g.ball(86, -.62, .4); c = A(x, 0, z)
        for q in o[::2]: g.stem([c, c + q * r * .62], .004, lin((.48, .56, .34)), taper=.8, sides=5)
        g.add('petal', b, c + o * r * .55, o, unit(np.cross(o, A(.2, .9, .1))), r * .64 * g.r.uniform(.85, 1.1, len(o)), (1, 1, 1), .05)
@cell
def marigolds(g):
    p = [leaf('wedge', .75, nu=9, nv=7, fold=0, arch=.75, notch=.10, crimp=.16, veins=2, rib=0, vein=.0, seed=i) for i in range(4)]
    for x, z, r in ((.23, .77, .18), (.64, .81, .18), (.50, .48, .19), (.81, .46, .17), (.17, .32, .15), (.62, .18, .17)):
        k = 190; o = g.ball(k, -.35, 2.); M = frame(np.cross(A(1, 0, 0), unit(OUT + UP * .55)), unit(OUT + UP * .55))[0]; o = o @ M.T; ax = unit(OUT + UP * .55); g.add('petal', p, A(x, .02, z) + o * r * A(.60, .42, .60), unit(o + ax * .35 + g.r.normal(0, .22, o.shape)), unit(ax + g.r.normal(0, .35, o.shape)), r * .48 * g.r.uniform(.8, 1.1, len(o)), (1, 1, 1), .05); g.core((x, .02, z), r * .55, .6); k = 26; q = unit(ax * .8 + g.r.normal(0, .55, (k, 3))); g.add('petal', p, A(x, .02, z) + ax * r * .36 + q * r * .10, q, unit(ax + g.r.normal(0, .5, (k, 3))), r * .42 * g.r.uniform(.8, 1.1, k), (1, 1, 1), .05)
@cell
def dahlias(g):
    f = []
    for j in range(2):
        out = []
        for q in range(9): p = [leaf('point', .42 - .01 * q, nu=7, nv=9, fold=.55, arch=-.25 + .1 * (q < 3), veins=2, rib=-.12, vein=.02, seed=q + i) for i in range(2)]; out.append(flower(p, 15 - q, .05 + q * .155, q * .5 * 2 * pi / (15 - q), .5 * (1 - q * .085), .03, j * 9 + q, .98 - .015 * q, .02 + .004 * q))
        f.append(join(*out))
    for i, (x, z, r) in enumerate(((.30, .68, .28), (.74, .60, .24), (.44, .23, .22))): g.stem([(.5, .1, 0), (x, .1, z)], .012, green['stem']); g.add('petal', f, (x, -.03 * i, z), (.1, 0, 1), unit(OUT + UP * .35 + A((x - .5) * .6, 0, 0)), 2.05 * r, (1, 1, 1), .02)
@cell
def hibiscus(g):
    p = [leaf('wedge', 1.12, nu=15, nv=16, fold=.0, arch=.55, cup=.22, veins=4, rib=-.10, vein=.05, crimp=.05, wave=.02, seed=i) for i in range(4)]; col = [move(bead(5, 4), (.045 * np.cos(i * 2.4), .045 * np.sin(i * 2.4), .16 + .012 * i), s=.035, tint=lin((.93, .76, .32))) for i in range(22)]
    f = [join(flower(p, 5, .42, i, .5, .06, i, 1., .02, .015), move(bell(.42, .035, .04, 0, n=8, m=5), (0, 0, 0), UP, OUT, 1, lin((.90, .66, .42))), *col) for i in range(3)]
    for i, (x, z, r) in enumerate(((.30, .68, .29), (.74, .56, .25), (.40, .22, .21))): g.add('petal', f[i], (x, -.03 * i, z), (.3 * i, 0, 1), unit(OUT + A(.25 * (x - .5), 0, .30)), 2.0 * r, (1, 1, 1), .02)
@cell
def paws(g):
    b = join(bell(1, .20, .16, .10, n=10, m=8, split=6, deep=.10), *[move(many(1, shape='lance', wide=.3)[0], (0, .95, 0), (np.sin(a) * .8, .7, np.cos(a) * .8), (np.cos(a), 0, -np.sin(a)), .22) for a in np.linspace(0, 5.2, 6)]); c = lin((.56, .24, .16))
    for x, l, a in ((.28, .84, -.25), (.5, .97, .02), (.74, .86, .22)):
        top = A(x + a * .35, 0, l - .10); g.stem([(.5, .02, 0), (x, .02, l * .5), top], .011, c)
        for j in range(16): t = j / 15; s = 1 if j % 2 else -1; q = A(x, .02, l * .55) + (top - A(x, .02, l * .55)) * t; d = unit(A(s * (.75 - .3 * t) + a, -.25 - .3 * (j % 3), .65)); g.stem([q, q + d * .03], .007, c); g.add('petal', b, q + d * .03, d, unit(OUT + UP), .135 * g.r.uniform(.85, 1.08), (1, 1, 1), .04)
@cell
def heliconia(g):
    c = lin((.80, .14, .08)); p = leaf('lance', .34, nu=9, nv=16, fold=1.1, arch=-.25, veins=2, rib=.1); v, f, q = p; q = q * (1 + np.clip((v[:, 1:2] - .55) * 1.4, 0, 1) * A(.1, 3.6, .5)); p = (v, f, q)
    for x, l, a in ((.30, .84, -.12), (.68, .97, .10)):
        g.stem([(x, 0, 0), (x + a * .6, 0, l * .6), (x + a, 0, l)], .020, lin((.66, .18, .09)), what='leaf')
        for j in range(8): t = .34 + .64 * j / 8; s = 1 if j % 2 else -1; g.add('leaf', p, (x + a * t, 0, l * t), (s * .95, -.18, .42 + .3 * t), (-s * .3, -.55, .8), .34 * (1.12 - .8 * t) + .03, c, .04); g.add('petal', leaf('lance', .2, nv=8), (x + a * t + s * .02, -.02, l * t + .01), (s * .7, -.2, .75), OUT, .13 * (1.1 - .8 * t), lin((.95, .85, .45)))
@cell
def lotus(g):
    g.stem([(.5, .1, 0), (.5, .02, .30)], .022, lin((.44, .53, .29))); out = []
    for q, (n, tilt, s) in enumerate(((9, .10, .98), (9, .45, 1.0), (8, .80, .96), (6, 1.10, .86), (5, 1.35, .72))): p = [leaf('point', .46, nu=9, nv=14, fold=.0, arch=-.55, cup=.55, veins=4, rib=-.03, vein=.03, seed=q * 3 + i) for i in range(2)]; out.append(flower(p, n, tilt, q * .35, .47 * s, .05, q, .95 + .01 * q, .045))
    out.append(disk(.055, eye, 26)); g.add('petal', join(*out), (.5, 0, .32), (0, 1, .25), unit(UP + OUT * .28), 1., (1, 1, 1), 0)
@cell
def thrift(g):
    h = tuple((x, z, .10) for x, z in ((.18, .70), (.42, .86), (.66, .80), (.87, .62), (.32, .52), (.56, .58), (.76, .42), (.13, .40))); stalks(g, h, lin((.48, .53, .33)), .006); f = flat5(p=soft, tilt=.4)
    for x, z, r in h: g.head(f, (x, 0, z), r * .76, 60, r * .60, low=-.5, squash=.85); g.core((x, 0, z), r * .66)
@cell
def edelweiss(g):
    p = [leaf('lance', .34, nu=5, nv=10, fold=.15, arch=.35, veins=2, rib=.05, seed=i) for i in range(3)]; f = [join(flower(p, 8, .10, i, .5, .12, i), flower(p, 6, .35, i + .4, .33, .12, i + 4, .95), *[move(disk(.055, lin((.86, .80, .50)), 14), (.075 * np.cos(a), .075 * np.sin(a), .02)) for a in np.arange(5) * 1.257], move(disk(.055, lin((.86, .80, .50)), 14), (0, 0, .03))) for i in range(3)]
    for x, z in ((.24, .74), (.62, .80), (.44, .46), (.82, .46), (.18, .28), (.62, .18)): g.stem([(x + .02, .05, z - .16), (x, .02, z)], .008, green['grey']); g.add('petal', f, (x, 0, z), (g.r.normal(0, .5), 0, 1), unit(OUT + UP * .5), .31, (1, 1, 1), .02)
@cell
def gentians(g):
    p = [leaf('egg', .74, nu=7, nv=9, fold=.05, arch=.30, veins=3, rib=-.12, seed=i) for i in range(3)]; f = [join(flower(p, 5, .25, i, .5, .05, i), flower(p, 5, .5, i + .63, .16, .05, i, .7), move(bead(6, 5), (0, 0, -.01), s=.10, tint=.45)) for i in range(3)]
    for x, z in ((.22, .76), (.54, .82), (.82, .70), (.36, .48), (.68, .44), (.18, .26), (.52, .18), (.84, .20)): g.add('petal', f, (x, 0, z), (g.r.normal(0, 1), 0, 1), unit(OUT + UP * .5 + A(g.r.normal(0, .3), 0, 0)), .235, (1, 1, 1), .03)
    g.mass(many(2, shape='egg', wide=.4), 26, .12, .40, at=(.5, .15, .46), colour=lin((.30, .46, .19)))
@cell
def lantana(g):
    f = flat5(p=soft, tilt=.12)
    for x, z, r in ((.24, .74, .15), (.60, .80, .16), (.42, .46, .16), (.80, .48, .15), (.17, .30, .12), (.62, .19, .15)):
        d = unit(OUT + UP * .45); g.head(f, (x, 0, z), r * .84, 96, r * .50, low=-.35, d=d); g.core((x, 0, z), r * .74); g.head(f, A(x, 0, z) + d * r * .06, r * .84, 70, r * .36, low=.80, d=d, tint=lin((.98, .82, .22)))
@cell
def rhodos(g):
    p = [leaf('wedge', .95, nu=9, nv=12, fold=.0, arch=.60, cup=.2, veins=3, rib=-.08, crimp=.10, seed=i) for i in range(4)]; pin = [move(bell(.42, .012, .012, 0, n=5, m=6), (0, 0, 0), unit(UP + A(.25 * np.cos(a), .25 * np.sin(a), 0)), OUT, 1, lin((.92, .80, .62))) for a in np.arange(6) * 1.05]; f = [join(flower(p, 5, .55, i, .5, .06, i, 1, .02, .01), *pin) for i in range(3)]; g.mass(many(2, shape='oval', wide=.36), 10, .24, .44, at=(.5, .2, .42), colour=lin((.22, .37, .16)))
    for x, z, r in ((.27, .71, .25), (.72, .64, .24), (.45, .26, .22)): g.head(f, (x, 0, z), r * .62, 30, r * .86, low=-.75); g.core((x, 0, z), r * .50)
@cell
def parsley(g):
    f = flower(notch, 5, .15, s=.5)
    for x, z, r in ((.27, .74, .21), (.68, .84, .22), (.52, .52, .18), (.86, .50, .13)):
        k = A(x, 0, z - .15); g.stem([(.5, .02, 0), (.5 + (x - .5) * .4, .02, z * .4), k], .009, lin((.44, .53, .29)))
        for i in range(17): a = i * 2.39996; q = r * np.sqrt((i + .5) / 17); c = A(x + q * np.cos(a), q * np.sin(a) * .8, z - .10 * (q / r) ** 2); g.stem([k, k * .4 + c * .6 + A(0, 0, -.01), c], .004, lin((.50, .57, .34)), sides=5); m = 17; b = np.arange(m) * 2.39996; w = .034 * np.sqrt((np.arange(m) + .5) / m); g.add('petal', f, c + np.stack([w * np.cos(b), w * np.sin(b), .010 - 8 * w * w], -1), unit(g.r.normal(0, 1, (m, 3))), unit(UP + OUT * .5 + g.r.normal(0, .2, (m, 3))), .021, (1, 1, 1), .05)
@cell
def lilacs(g):
    f = [join(flower(soft, 4, .08, i, .5, .06, i), move(bell(.55, .13, .10, 0, n=6, m=3), (0, 0, -.5), UP, OUT, 1, .8), move(bead(5, 4), (0, 0, .0), s=.09, tint=.6)) for i in range(3)]; bud = move(bead(6, 5), s=(.6, 1, .6), tint=.8)
    for x, z, a, l in ((.27, .14, -.34, .66), (.55, .20, .04, .78), (.80, .12, .36, .62)):
        d = unit(A(np.sin(a), -.12, np.cos(a))); foot = A(x, 0, z); g.stem([(.5, .05, 0), foot, foot + d * l], .010, lin((.40, .44, .24))); k = 330; t = g.r.random(k) ** .85; an = g.r.uniform(0, 2 * pi, k); w = (.118 * (1 - t) ** .75 + .012) * (1 + .22 * np.sin(t * 26 + np.floor(an * 1.3))); s = unit(np.cross(d, OUT)); o = s * np.cos(an)[:, None] + np.cross(s, d) * np.sin(an)[:, None]; P = foot + d * l * t[:, None] + o * w[:, None]
        late = t > .80; g.add('petal', f, P[~late], unit(g.r.normal(0, 1, (int((~late).sum()), 3))), unit(o[~late] + d * .35), .062 * g.r.uniform(.8, 1.12, int((~late).sum())), (1, 1, 1), .07); g.add('petal', bud, P[late], unit(o[late] + d), OUT, .026 * g.r.uniform(.7, 1.1, int(late.sum())), (1, 1, 1), .08)
@cell
def poppies(g):
    f = []
    for j in range(3): p = [leaf('wedge', 1.35, nu=17, nv=12, fold=0, arch=-.10, cup=.55, veins=9, rib=0, vein=.05, crimp=.09, wave=.03, seed=j * 5 + i) for i in range(4)]; dark = lin((.10, .10, .05)); f.append(join(flower(p, 2, .75, j, .5, .05, j, 1., .02), flower(p, 2, .55, j + pi / 2, .52, .05, j + 7, .96, .02), move(bead(9, 7), (0, 0, .07), s=.12, tint=lin((.45, .52, .28))), *[move(bead(5, 4), (.10 * np.cos(i * .42), .10 * np.sin(i * .42), .09 + .01 * (i % 3)), s=.035, tint=dark) for i in range(15)]))
    for i, (x, z, r) in enumerate(((.28, .70, .22), (.70, .74, .23), (.50, .32, .22))): g.stem([(.5, .06, 0), (.5 + (x - .5) * .6, .06, z * .5), (x, .02, z)], .009, green['stem']); g.add('petal', f[i], (x, -.02, z), (.2, 0, 1), unit(OUT + UP * .55 + A((x - .5) * .5, 0, 0)), 2.1 * r, (1, 1, 1), .02)


# ---- twigs at their real size: a cell is so many metres wide ----
twigs = {}
def twig(metres): return lambda f: twigs.setdefault(f.__name__, (metres, f)) and f
bronze = lambda *c: [A(*q) * 1.25 for q in c]
O, L2 = bronze((.36, .41, .27), (.33, .39, .25), (.40, .44, .31), (.52, .55, .45)), bronze((.25, .37, .13), (.29, .41, .14), (.22, .34, .12))
B2 = bronze((.20, .31, .09), (.24, .36, .10), (.16, .26, .08), (.30, .41, .13)); bark = (.42, .39, .32)


@twig(.46)
def oliveT(g):
    p = many(4, shape='lance', wide=.21, fold=.35, arch=.3, nu=5, nv=10, rib=.35, vein=0)
    for a, l, b in ((-.52, .74, .10), (.50, .78, -.10), (.02, .92, .05)): g.limb(p, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .122, .026, O, side=9, reach=.40, spread=.75, bend=b, wood=bark, pairs=True, angle=.7, old=.02)
@twig(.46)
def oliveS(g):
    p = many(4, shape='lance', wide=.20, fold=.35, arch=.3, nu=5, nv=10, rib=.35, vein=0)
    for a, l, b in ((-.38, .80, .12), (.05, .93, -.08), (.42, .74, -.14)): g.grow(p, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .118, .030, O, bend=b, wood=bark, pairs=True, angle=.7, old=.02)
lime = many(5, shape='heart', wide=.86, fold=.14, arch=.38, nu=9, nv=31, teeth=15, bite=.08, veins=6, rib=.4, vein=.22, wave=.03)
@twig(.56)
def limeT(g):
    for a, l, b in ((-.60, .70, .1), (.58, .72, -.1), (0, .86, -.05)): g.limb(lime, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .118, .040, L2, side=7, reach=.36, bend=b, wood=(.36, .30, .20), angle=1.05, droop=.35)
@twig(.56)
def limeS(g):
    for a, l, b in ((-.5, .66, .1), (.02, .88, .1), (.5, .62, -.14)): g.grow(lime, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .112, .042, L2, bend=b, wood=(.36, .30, .20), angle=1.05, droop=.35)
silver, S2 = many(5, shape='egg', wide=.76, fold=.18, arch=.45, nu=7, nv=23, teeth=11, bite=.12, veins=7, rib=.4, vein=.2), bronze((.33, .45, .15), (.38, .50, .17), (.29, .41, .13))
@twig(.52)
def birchT(g):
    for a, l, b in ((-.58, .74, -.08), (.55, .78, .1), (0, .92, .08)): g.limb(silver, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .080, .031, S2, side=10, reach=.38, spread=.72, bend=b, wood=(.32, .24, .19), w=.008, angle=1.0, droop=.45)
@twig(.52)
def birchS(g):
    for a, l, b in ((-.42, .80, -.12), (-.1, .92, .1), (.22, .86, .16), (.5, .70, .16)): g.grow(silver, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .076, .034, S2, bend=b, wood=(.32, .24, .19), w=.007, angle=1.0, droop=.5)
@twig(.42)
def bayT(g):
    p = many(5, shape='oval', wide=.42, fold=.24, arch=.45, nu=7, nv=14, veins=8, rib=.7, vein=.18, wave=.04)
    for a, l, b in ((-.60, .70, .1), (.58, .72, -.08), (0, .86, .05)): g.limb(p, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .175, .040, bronze((.12, .24, .07), (.15, .28, .08), (.18, .32, .09), (.10, .20, .06)), side=8, reach=.34, spread=.85, bend=b, wood=(.30, .34, .16), angle=.9, old=.03)
@twig(.38)
def roseT(g):
    # Five leaflets on one stalk.
    q = many(3, shape='egg', wide=.66, fold=.2, arch=.35, nu=7, nv=23, teeth=11, bite=.12, veins=6, rib=.4, vein=.2); p = [join(move(q[i], (0, .46, 0), s=.54), *[move(q[(i + j) % 3], (0, y, 0), (sx, .45, 0), s=z) for j, (y, sx, z) in enumerate(((.44, .9, .46), (.44, -.9, .46), (.16, 1, .38), (.16, -1, .38)))], move(leaf('needle', .035, nv=5), s=.5)) for i in range(3)]
    for a, l, b in ((-.60, .72, .08), (.60, .70, -.1), (0, .88, -.05)): g.limb(p, (.5, 0, 0), (np.sin(a), 0, np.cos(a)), l, .235, .085, bronze((.19, .30, .12), (.22, .34, .12), (.27, .34, .13), (.16, .26, .10)), side=7, reach=.32, bend=b, wood=(.34, .34, .16), angle=1.0, taper=.45)


def needles(g, line, size, step, cols, wide=.09, angle=.85, tip=.4, flat=.45, start=0.):
    """Needles all round a shoot, more of them left and right."""
    c = np.asarray(line, float); L = np.linalg.norm(np.diff(c, axis=0), axis=1).sum(); n = max(8, int(L / step) * 2); t = start + (1 - start) * (np.arange(n) + .5) / n; q = np.linspace(0, 1, len(c)); P = np.stack([np.interp(t, q, c[:, i]) for i in range(3)], -1); G = np.gradient(c, axis=0); d = unit(np.stack([np.interp(t, q, G[:, i]) for i in range(3)], -1)); s = unit(np.cross(d, OUT)); a = np.arange(n) * 2.39996; o = s * np.cos(a)[:, None] + np.cross(s, d) * np.sin(a)[:, None] * flat; b = (angle * (1 - tip * t) * g.r.uniform(.75, 1.2, n))[:, None]
    cols = lin(cols); T = cols[g.r.integers(0, len(cols), n)] * (1 + .5 * np.maximum(0, t - .7) * 3)[:, None]; g.add('leaf', many(3, shape='needle', wide=wide, arch=.2, nu=3, nv=5, fold=.2, rib=.1, vein=0), P, unit(d * np.cos(b) + o * np.sin(b)), unit(np.cross(o, d) + OUT * .7), size * (1 - .3 * t ** 3) * g.r.uniform(.8, 1.12, n), T, .10)
def bough(g, foot, d, l, sag=.0, w=.010, wood=(.36, .26, .16)):
    d, foot = unit(A(*d)), A(*foot); q = np.linspace(0, 1, 8)[:, None]; line = foot + d * l * q + UP * sag * l * q * q; g.stem(line, w, lin(wood), taper=.4); return line
F2 = bronze((.17, .265, .14), (.19, .29, .15), (.15, .24, .13))
@twig(.62)
def firT(g):
    needles(g, bough(g, (.5, 0, 0), (.02, 0, 1), .97, w=.013), .027, .0024, F2)
    for i in range(24):
        t = .03 + .86 * i / 23; s = 1 if i % 2 else -1; a = g.r.uniform(.80, 1.05); d = unit(A(s * np.sin(a), g.r.uniform(-.25, .25), np.cos(a))); l = .50 * (1 - t) ** .75 * g.r.uniform(.8, 1.1) + .05; line = bough(g, (.5 + .02 * t, 0, t * .97), d, l, .12, .006); needles(g, line, .026, .0024, F2)
        for j in range(5): u = .16 + .16 * j; p = A(*[np.interp(u, np.linspace(0, 1, 8), line[:, k]) for k in range(3)]); e = d + unit(np.cross(d, OUT)) * (1 if j % 2 else -1) * .95 + A(0, g.r.normal(0, .3), 0); needles(g, bough(g, p, e, .16 * (1 - .6 * t) * (1.1 - u), 0, .004), .023, .0026, F2)
@twig(.40)
def firS(g):
    for a, l, b in ((-.62, .62, .2), (.60, .66, .2), (-.28, .84, .1), (.30, .80, .1), (.0, .95, .02)):
        d = unit(A(np.sin(a), g.r.uniform(-.2, .2), np.cos(a))); line = bough(g, (.5, 0, 0), d, l, b, .010); needles(g, line, .042, .0034, F2)
        for i in range(6): t = .2 + .11 * i; p = A(*[np.interp(t, np.linspace(0, 1, 8), line[:, k]) for k in range(3)]); e = d + unit(np.cross(d, OUT)) * (1 if i % 2 else -1) * .9 + A(0, g.r.normal(0, .3), 0); needles(g, bough(g, p, e, .22 * (1.2 - t), .05, .006), .038, .0036, F2)
P2 = bronze((.25, .35, .13), (.22, .32, .12), (.29, .38, .15))
@twig(.42)
def pineT(g):
    for a, l in ((-.75, .50), (.72, .52), (-.36, .68), (.38, .64), (0, .72)): y = g.r.uniform(-.2, .2); needles(g, bough(g, (.5, 0, 0), (np.sin(a), y, np.cos(a)), l, .06, .019, (.42, .31, .21)), .24, .0022, P2, .017, .95, .65, .9, .42)
@twig(.30)
def padT(g):
    for i in range(26): x = .5 + g.r.normal(0, .20); needles(g, bough(g, (x, g.r.normal(0, .12), .04 + .30 * g.r.random()), ((x - .5) * 1.7 + g.r.normal(0, .18), g.r.normal(0, .2), 1), .30, .1, .012, (.36, .26, .17)), .16, .0056, bronze((.17, .29, .11), (.20, .33, .12), (.23, .33, .13)), .030, .95, .5, .9)
@twig(.34)
def cypressT(g):
    k = bronze((.16, .25, .10), (.19, .29, .11), (.14, .22, .09))
    for i in range(30):
        x = .5 + g.r.normal(0, .15); l = g.r.uniform(.32, .55); d = unit(A((x - .5) * 1.1 + g.r.normal(0, .12), g.r.normal(0, .15), 1)); line = bough(g, (x, g.r.normal(0, .1), g.r.uniform(0, .38)), d, l, 0, .006, (.22, .27, .12)); needles(g, line, .024, .0042, k, .38, .45, .2, .7)
        for j in range(9): t = .12 + .09 * j; p = A(*[np.interp(t, np.linspace(0, 1, 8), line[:, q]) for q in range(3)]); e = d + unit(np.cross(d, OUT)) * (1 if j % 2 else -1) * .62 + A(0, g.r.normal(0, .3), 0); needles(g, bough(g, p, e, .17 * (1.15 - t), .05, .004, (.22, .27, .12)), .022, .0042, k, .40, .45, .2, .7)
@twig(.58)
def bambooT(g):
    p = many(5, shape='lance', wide=.14, arch=.55, nu=5, nv=12, rib=.2, fold=.15, vein=.05); cols = lin(bronze((.30, .43, .14), (.36, .48, .17), (.26, .38, .12), (.44, .48, .20)))
    for a, l, b in ((-.62, .62, -.1), (.0, .86, .02), (.60, .66, -.1), (-.28, .76, 0), (.30, .74, 0)):
        d = unit(A(np.sin(a), g.r.normal(0, .15), np.cos(a))); line = bough(g, (.5, 0, 0), d, l, b, .008, (.50, .54, .26))
        # Leaves hang in hands of four to six from each joint.
        for i in range(8): t = .16 + .83 * i / 7; at = A(*[np.interp(t, np.linspace(0, 1, 8), line[:, k]) for k in range(3)]); k = 5; e = (np.arange(k) - 2) * .42 + g.r.normal(0, .2, k); s = 1 if i % 2 else -1; D = unit(d * np.cos(e)[:, None] + unit(np.cross(d, OUT)) * np.sin(e)[:, None] + A(s * .5, 0, -.25) + g.r.normal(0, .15, (k, 3))); g.add('leaf', p, at, D, unit(OUT + UP * .5 + g.r.normal(0, .4, (k, 3))), .20 * g.r.uniform(.7, 1.1, k), cols[g.r.integers(0, 4, k)], .08)
clip = many(5, shape='round', wide=.62, fold=.30, arch=.35, nu=5, nv=9, rib=.4, vein=0)
@twig(.34)
def boxT(g):
    # Short shoots in every direction, and here and there one that somebody has broken. It thins out
    # towards its rim, so that a clipped ball does not show the squares.
    n = 330; u = np.sqrt((np.arange(n) + .5) / n); a = np.arange(n) * 2.39996
    for i in range(n):
        if u[i] > .62 and g.r.random() < (u[i] - .62) * 1.6: continue
        p = A(.5 + .43 * u[i] * np.cos(a[i]), g.r.uniform(-.10, .10), .5 + .43 * u[i] * np.sin(a[i])); d = unit(A(np.cos(a[i]) * u[i] * .5, -.75, np.sin(a[i]) * u[i] * .5 + .2) + g.r.normal(0, .55, 3)); g.grow(clip, p, d, .10, .050, .020, B2, w=.004, wood=(.34, .37, .17), pairs=True, start=.0, taper=.15, old=.35 if g.r.random() < .035 else .015, flat=0)
@twig(.24)
def boxS(g):
    for i in range(15): x = .5 + g.r.normal(0, .17); g.grow(clip, (x, g.r.normal(0, .08), 0), ((x - .5) * 1.4 + g.r.normal(0, .18), g.r.normal(0, .2), 1), g.r.uniform(.42, .92), .078, .036, bronze((.25, .37, .11), (.32, .45, .14), (.20, .31, .09)), bend=g.r.normal(0, .1), w=.006, wood=(.36, .40, .18), pairs=True, taper=.3, start=.04, old=.02, flat=.2)


# ---- the studio ----
def studio(size, samples, sunny):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = 1; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.transparent_max_bounces = 4
    s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = size; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '16'; s.view_settings.view_transform = 'Standard'; s.cycles.filter_width = 1.0
    w = bpy.data.worlds.new('sky'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62 if sunny else 1.05
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 1.5 if sunny else 0; sun.data.angle = .9; sun.rotation_euler = (np.radians(38), np.radians(14), 0); s.collection.objects.link(sun)
    cam = bpy.data.objects.new('lens', bpy.data.cameras.new('lens')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1; cam.location = (.5, -5, .5); cam.rotation_euler = (pi / 2, 0, 0); s.collection.objects.link(cam); s.camera = cam
    for name, rough, glow in (('leaf', .55, .22), ('petal', .85, .30), ('wood', .8, 0)):
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); at = t.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; b = t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .25 if name == 'leaf' else .05; t.links.new(at.outputs[0], b.inputs['Base Color']); out = t.nodes.new('ShaderNodeOutputMaterial'); last = b
        if glow: tr = t.nodes.new('ShaderNodeBsdfTranslucent'); t.links.new(at.outputs[0], tr.inputs[0]); mix = t.nodes.new('ShaderNodeMixShader'); mix.inputs[0].default_value = glow; t.links.new(b.outputs[0], mix.inputs[1]); t.links.new(tr.outputs[0], mix.inputs[2]); last = mix
        t.links.new(last.outputs[0], out.inputs[0])
    # Paints each point with the way it looks: right is red, up is green, the lens is blue.
    m = bpy.data.materials.new('way'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); at = t.nodes.new('ShaderNodeNewGeometry'); a = t.nodes.new('ShaderNodeSeparateXYZ'); b = t.nodes.new('ShaderNodeCombineXYZ'); e = t.nodes.new('ShaderNodeEmission'); out = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(at.outputs['Normal'], a.inputs[0])
    for i, (axis, k) in enumerate(((0, .5), (2, .5), (1, -.5))): q = t.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = k; q.inputs[2].default_value = .5; t.links.new(a.outputs[axis], q.inputs[0]); t.links.new(q.outputs[0], b.inputs[i])
    t.links.new(b.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], out.inputs[0])
    return s


def shoot(scene, plant, path, ways=False):
    made = []
    for name, parts in plant.parts.items():
        if not parts: continue
        V, F, C = join(*parts); me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype('i4').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype='i4') * 4); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.update(calc_edges=True)
        a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.clip(C, 0, 1), np.ones((len(C), 1))], 1).astype('f4').ravel()); me.materials.append(bpy.data.materials[name]); o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); made.append(o)
    scene.render.filepath = path; bpy.ops.render.render(write_still=True)
    if ways: view = scene.view_layers[0]; view.material_override = bpy.data.materials['way']; scene.cycles.use_denoising = False; scene.render.filepath = path.replace('.png', '-way.png'); bpy.ops.render.render(write_still=True); view.material_override = None; scene.cycles.use_denoising = True
    for o in made: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)


# How light each cell is on the whole, between 0 and 1.
level = dict(box=0.23, olive=0.38, geranium=0.30, rose=0.22, trail=0.30, lavender=0.43, fir=0.24, pine=0.24, fern=0.29, bamboo=0.38, strap=0.27, grass=0.35, dune=0.54, reed=0.36, broad=0.30, croton=0.28, jungle=0.35, oleander=0.26, citrus=0.17, berry=0.25, pad=0.36, holly=0.45, rhodo=0.19, grape=0.38, moss=0.32, ivy=0.22, vine=0.25, cypress=0.17, feather=0.26, plume=0.54, frond=0.47, geraniums=0.71, hydrangeas=0.72, roses=0.68, daisies=0.75, cornflowers=0.73, bracts=0.72, oleanders=0.67, lavenders=0.55, foxgloves=0.67, agapanthus=0.66, marigolds=0.67, dahlias=0.64, hibiscus=0.74, paws=0.67, heliconia=0.31, lotus=0.73, thrift=0.70, edelweiss=0.75, gentians=0.73, lantana=0.68, rhodos=0.67, parsley=0.67, lilacs=0.68, poppies=0.71, oliveT=0.39, oliveS=0.39, limeT=0.26, limeS=0.27, birchT=0.33, birchS=0.34, bayT=0.18, roseT=0.22, firT=0.19, firS=0.23, pineT=0.25, padT=0.22, cypressT=0.18, bambooT=0.38, boxT=0.22, boxS=0.26)


def light_of(a): m = a[..., 3] > .6; return (a[..., :3] @ A(.3, .59, .11))[m].mean() if m.any() else 1.
decode = lambda v: np.where(v < .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
encode = lambda v: np.where(v < .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-6) ** (1 / 2.4) - .055)


def shrink(path, to):
    """Smaller, with the colour weighed by its cover, and under the holes the colour of the nearest leaf, so that no dark rim shows from afar."""
    a = np.asarray(Image.open(path).convert('RGBA'), 'f4') / 255; k = len(a) // to; half = lambda q: q.reshape(to, k, to, k, -1).mean((1, 3)); al = half(a[..., 3:]); c = encode(half(decode(a[..., :3]) * a[..., 3:]) / np.maximum(al, 1e-4)); near = nd.distance_transform_edt(al[..., 0] < .5, return_distances=False, return_indices=True); c = np.where(al < .5, c[near[0], near[1]], c)
    al[:2] = al[-2:] = 0; al[:, :2] = al[:, -2:] = 0; return c, al


def main():
    out, *only = sys.argv[1:]
    if out == '--shoot':  # one of the helpers started below
        tmp, *only = only; sort = None
        for name in only:
            small = name in names
            if sort != small: scene = studio(512, 28, True) if small else studio(1024, 12, False); sort = small
            g = Plant(100 + names.index(name)) if small else Plant(300 + list(twigs).index(name)); (cells[name] if small else twigs[name][1])(g); shoot(scene, g, os.path.join(tmp, name + '.png'), not small)
        return
    every = [*names, *twigs]; only = [n for n in every if n in (only or every)]; sheet = np.zeros((5120, 2048, 4), 'f4'); sheet[4096:] = encode(A(.5, .5, 1, 1)); sheet[4096:, :, 3] = 1
    if len(only) < len(every): sheet = (np.asarray(Image.open(out).convert('RGBA'), 'f4') / 255).copy()
    tmp = os.environ.get('CELLS') or tempfile.mkdtemp(); os.makedirs(tmp, exist_ok=True); k = os.cpu_count() or 1; new = [n for n in only if not os.path.exists(os.path.join(tmp, n + '.png'))]
    jobs = [subprocess.Popen([sys.executable, '-I', '-W', 'ignore', os.path.abspath(__file__), '--shoot', tmp, *new[i::k]], stdout=subprocess.DEVNULL) for i in range(min(k, len(new)))]
    if any([j.wait() for j in jobs]): raise SystemExit('A cell could not be rendered.')
    for name in only:
        small = name in names; size = 256 if small else 512; i = names.index(name) if small else list(twigs).index(name); n = 2048 // size; x, y = i % n * size, i // n * size + (0 if small else 2048)
        c, al = shrink(os.path.join(tmp, name + '.png'), size); c = np.clip(c * level[name] / light_of(np.concatenate([c, al], -1)), 0, 1); sheet[y:y + size, x:x + size] = np.concatenate([c, al], -1); print(f'{name:12} cover {al.mean():.2f}')
        if not small: c, al = shrink(os.path.join(tmp, name + '-way.png'), 256); c = encode(.5 + (decode(c) - .5) * np.clip(al * 2, 0, 1)); sheet[4096 + i // 4 * 256:, i % 4 * 256:][:256, :256, :3] = c
    im = Image.fromarray(np.round(np.clip(sheet, 0, 1) * 255).astype('u1'), 'RGBA'); im.save(out, quality=90, method=6, exact=True); print(out, os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__': main()

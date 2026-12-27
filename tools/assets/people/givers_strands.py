"""Single hairs for the three people of the prize-giving, for the lens that stands beside them.

    python3 givers_strands.py public/crowd/givers.bin public/crowd/givers-hair.bin

The scalp comes out of the packed people, so nothing else is needed. givers.py combs them out of flat bundles, which is what the ring sees. From three metres a bundle is a scale, and a
head of hair looks tiled. Here every hair is a line of points from the scalp to its tip, grown with the same comb.
web/people/cast-locks.ts draws them over the bundles, which it lays down flat.

How much light comes to a point through all the other hairs is counted here, from 26 sides, and kept as a middle and
a direction, so the ceremony has nothing to count and the head may turn as it likes.

The file: how many people and how many points a hair has (uint32), then for each: how many hairs (uint32), how many
units of a step make a metre (float32). Then for each person, one after the other: roots (n * 3 int16, 12000 to a
metre), steps from point to point (n * (K-1) * 3 int8), light at the root, the middle and the tip
(n * 3 * 4 int8: middle, x, y, z, 127 is one), tone, kind and the tone of the lock (n * 3 uint8).
"""
import json, re, struct, sys, os, zlib
import numpy as np
from scipy.spatial import cKDTree
from cast_hair import LINE, Scalp, ramp, unit_
from crowd import noise
from human import normals
from cast_strands import grow, roots, skull

K, UNIT, CELL = 6, 12000, .0022


class Packed(Scalp):
    """The scalp of cast_hair.py from the points that the game has."""
    def __init__(z, who, P, S, F):
        ball = P[S[:, 3] == 4]; ball = ball[ball[:, 1] > ball[:, 1].max() - .034]; lo, hi = (np.array([f(ball[ball[:, 2] * s > 0], 0) for s in (-1, 1)]).mean(0) for f in (np.min, np.max)); lo[2] = hi[2] = 0; eye = np.array([hi[0] - (hi[1] - lo[1]) / 2 * 1.04, (lo[1] + hi[1]) / 2, 0]); z.who, z.eye, z.c = who, eye, eye + [-.085, .02, 0]
        f = F[(S[F, 3] == 1).all(1)]; c = P[f].mean(1) - eye; f = f[(c[:, 1] > -.10) & (np.linalg.norm(c - [-.085, .02, 0], axis=1) < .17)]; at, i = np.unique(P[f].reshape(-1, 3), axis=0, return_inverse=True); f = i.reshape(-1, 3); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
        z.v, z.f, z.n = at, f, normals(at, f); r = at - eye; out = ((at - z.c) * z.n).sum(1); z.n = z.n * (1 if np.median(out) > 0 else -1)
        ear = (abs(r[:, 2]) > .062) & (r[:, 0] < -.055) & (r[:, 0] > -.125) & (r[:, 1] < .030) & (r[:, 1] > -.070); side = ~ear & (abs(r[:, 2]) > .045) & (r[:, 0] < 0) & (r[:, 0] > -.17) & (abs(r[:, 1]) < .075); g = lambda a: np.stack([np.ones(len(a)), a[:, 0], a[:, 1], a[:, 0] ** 2, a[:, 1] ** 2, a[:, 0] * a[:, 1]], 1)
        w = np.linalg.lstsq(g(r[side]), abs(r[side, 2]), rcond=None)[0]; z.ear = ear & (abs(r[:, 2]) > g(r) @ w + .0045); 
        # A corner of the skin every centimetre is too few to lay a hair on: above the ears it lay under the skin, and a bald patch stood there.
        g_ = z.f[~z.ear[z.f].any(1)]; a, b, c = (z.v[g_[:, i]] for i in range(3)); area = np.linalg.norm(np.cross(b - a, c - a), axis=1); rs = np.random.default_rng(5); t = rs.choice(len(g_), 60000, p=area / area.sum()); m = rs.dirichlet([1, 1, 1], len(t))[..., None]
        z.P, z.N = (z.v[g_[t]] * m).sum(1), unit_((z.n[g_[t]] * m).sum(1)); z.tree = cKDTree(z.P)


def packed(file):
    """Points, bones with kinds, and the long list of triangles of each person (web/people/cast-pack.ts)."""
    b = open(file, 'rb').read(); h = struct.unpack('<I', b[:4])[0]
    for q in json.loads(b[4:4 + h])['people']:
        a, n = q['data']; d = np.frombuffer(zlib.decompress(b[4 + h + a:4 + h + a + n]), 'u1'); at = 0
        def read(rows, cols, wide):
            nonlocal at
            m = rows * cols; v = d[at:at + m * wide].reshape(wide, cols, rows).astype(int); v = v[0] + (v[1] << 8 if wide == 2 else 0); at += m * wide; at += (4 - at % 4) % 4; return (np.cumsum(v, 1) % 256 ** wide).T
        P = read(q['points'], 3, 2).astype('u2').astype('i2') / UNIT; read(q['points'], 2, 2); read(q['points'], 3, 1); S = read(q['points'], 7, 1); read(q['moving'], 1, 2); read(q['moving'], 18, 2); yield q['who'], P, S, np.frombuffer(d[at:at + 6 * q['full']].tobytes(), '<u2').reshape(-1, 3).astype(int)


def madame(z, r):
    knot = z.c + [-.074, -.022, 0]; q, nn = roots(z, 18000, r, .028); d = q - z.eye; top = ramp(d[:, 1], .050, .090); part_ = d[:, 2] + .022 + .0016 * noise(q * 90, 77); side = np.where(part_ > 0, 1., -1.); front = ramp(d[:, 0], -.075, -.01)
    way = unit_(knot - q) + np.stack([0 * top, -.35 * (1 - top) * front, side * (1.15 * front * top)], 1) + (ramp(d[:, 0], -.060, -.025) * ramp(d[:, 1], .095, .070))[:, None] * np.stack([-.5 + 0 * top, .45 - .9 * ramp(abs(part_), .010, .045), .95 * side], 1) + .07 * np.stack([noise(q * 60, 34), 0 * top, noise(q * 60, 35)], 1) + r.normal(0, .035, q.shape)
    near = np.linalg.norm(q - knot, axis=1); layer = r.random(len(q)) ** .7; lift = np.exp(-(part_ / .006) ** 2) * top * front; free = r.random(len(q)) < .022
    long = np.minimum(.066 * (.70 + .5 * r.random(len(q))), near + .004); lie = (.0032 + .0092 * top * (1 - .45 * front) + .0032 * (1 - top) * front) * (.52 + .50 * layer) * (1 - .6 * lift); edge = ramp(z.line(q), -.001, .017); lie = lie * (.22 + .78 * edge) + free * .0035 * r.random(len(q)); long = np.where(free, long * .7, long) * (.45 + .55 * np.maximum(edge, r.random(len(q))))
    P = grow(z, r, q, nn, way, long, lambda t: lie * np.where(t < .4, (t / .4) ** .6, 1 - .16 * ((t - .4) / .6) ** 2), K, .012, lock=.35, locks=1500); return np.vstack([P, coiled(knot + [-.010, 0, 0], r)])


def coiled(c, r, n=5200, R=.0335, deep=.027):
    """The knot of givers.py: one thick lock, turned and laid round itself, and every hair of it follows the turn."""
    ax = unit_(np.array([[-1., -.16, 0.]]))[0]; e1 = unit_(np.cross(ax, [0, 0, 1.])[None])[0]; e2 = np.cross(ax, e1); turns = 2.1; t = np.linspace(0, 1, K)[None]
    def high(rad, th): u = np.clip(rad / R, 0, 1.12); coil = (u * turns - th / (2 * np.pi)) % 1.; return deep * np.sqrt(np.clip(1.06 - u ** 2.4, .0, 2)) + .0062 * np.sqrt(np.clip(1 - (2 * coil - 1) ** 2, 0, 1)) * ramp(u, .02, .25) * ramp(u, 1.14, .92) - .003
    rad0 = np.clip(r.random(n) ** .58 * R * 1.05, .003, None); th = r.random(n)[:, None] * 2 * np.pi + t * ((.030 + .030 * r.random(n)) / np.maximum(rad0, .010))[:, None]; rad = np.clip(rad0[:, None] + R / turns * (th - th[:, :1]) / (2 * np.pi) + .0012 * np.sin(t * 5 + r.random(n)[:, None] * 9), .003, R * 1.06)
    up = (.0006 + .0024 * r.random(n) + .004 * r.random(n) * (r.random(n) < .04))[:, None] * np.sin(np.pi * np.clip(t, .06, .97)) ** .6
    return c + (rad * np.cos(th))[..., None] * e1 + (rad * np.sin(th) * 1.06)[..., None] * e2 + (high(rad, th) + up)[..., None] * ax


def president(z, r):
    """White, fine and not much of it, combed straight back with water in the morning: one sees the scalp between."""
    q, nn = roots(z, 11000, r, .034); d = q - z.eye; top = ramp(d[:, 1], .050, .095)
    way = np.stack([-1. + 0 * top, -.55 * (1 - top) - .1, .22 * np.sign(d[:, 2]) * (1 - top) + .25 * top], 1) + .12 * np.stack([noise(q * 45, 24), noise(q * 45, 26), noise(q * 45, 25)], 1) + r.normal(0, .06, q.shape); layer = r.random(len(q)); free = r.random(len(q)) < .05
    long = (.026 + .024 * top) * (.60 + .7 * r.random(len(q))); lie = (.0018 + .0042 * top + .0020 * ramp(d[:, 1], .03, .0)) * (.25 + .90 * layer) + free * .004 * r.random(len(q))
    return grow(z, r, q, nn, way, long, lambda t: lie * np.where(t < .5, (2 * t) ** .7, 1 - .10 * (2 * t - 1)), K, .020, lock=.40, locks=900)


def steward(z, r):
    """Cut yesterday because of today, the top pushed over to the right with wet fingers. At the brow it stands up and goes back."""
    q, nn = roots(z, 21000, r, .022); d = q - z.eye; top = ramp(d[:, 1], .045, .085); front = ramp(d[:, 0], -.050, -.006) * ramp(d[:, 1], .035, .055)
    way = np.stack([-.35 - .25 * top - .50 * front, -1.0 * (1 - top) * (1 - front) + 1.1 * front, .75 * np.maximum(top, .8 * front) + .10 * np.sign(d[:, 2]) * (1 - top)], 1) + .24 * np.stack([noise(q * 55, 24), 0 * d[:, 0], noise(q * 55, 25)], 1) + r.normal(0, .10, q.shape)
    edge = z.thick(q, .030); uneven = 1 + .55 * noise(q * 95, 27) + .25 * noise(q * 210, 28); long = (.0070 + .0175 * np.maximum(top, .8 * front)) * (.55 + .7 * r.random(len(q))) * (.5 + .5 * edge) * np.clip(uneven, .55, 1.6); layer = r.random(len(q)); lie = (.0012 + .0062 * top + .0034 * front) * (.25 + .90 * layer) * (.35 + .65 * edge) * np.clip(uneven, .6, 1.7)
    # Some at the front have dried since and fall over the brow, a few together.
    fell = (noise(q * 130, 29) > .42) & (front > .35) & (r.random(len(q)) < .30); way[fell] = np.array([.55, -.75, .35]) + r.normal(0, .12, (fell.sum(), 3)); long[fell] = .012 + .012 * r.random(fell.sum()); lie[fell] = .0016 + .0016 * r.random(fell.sum())
    return grow(z, r, q, nn, way, long, lambda t: lie * np.where(t < .55, (t / .55) ** .75, 1 + .10 * (t - .55)), K, .035, lock=.50, locks=1400)


def light(P, egg, through, wide):
    """The share of the light that arrives, fitted to a middle and a direction for each point."""
    n = len(P); lo = P.reshape(-1, 3).min(0) - CELL; size = np.ceil((P.reshape(-1, 3).max(0) - lo) / CELL).astype(int) + 3; grid = np.zeros(size); step = P[:, 1:] - P[:, :-1]; long = np.linalg.norm(step, axis=2)
    for t in (.125, .375, .625, .875): c = ((P[:, :-1] + step * t - lo) / CELL).astype(int); np.add.at(grid, tuple(c.reshape(-1, 3).T), (long / 4 * wide / CELL ** 3).ravel())
    i = np.arange(26) + .5; y = 1 - 2 * i / 26; a = i * 2.39996; ways = np.c_[np.sqrt(1 - y * y) * np.cos(a), y, np.sqrt(1 - y * y) * np.sin(a)]; at = P[:, [0, K // 2, K - 1]].reshape(-1, 3); seen = np.zeros((len(at), 26)); c, ax = egg[:3], egg[3:]
    for k, w in enumerate(ways):
        tau = np.zeros(len(at))
        for s in range(1, 17): g = ((at + w * .0030 * (s - .35) - lo) / CELL).astype(int); ok = ((g >= 0) & (g < size)).all(1); tau[ok] += grid[tuple(g[ok].T)] * .0030
        p, q = (at - c) / (ax * .97), w / ax; A, B, C = q @ q, p @ q, (p ** 2).sum(1) - 1; D = B * B - A * C; deep = np.where((B < 0) & (D > 0), np.sqrt(np.maximum(D, 0)) / np.sqrt(A), 0); seen[:, k] = np.exp(-tau * (1 - through) * .9) * (1 - .93 * np.minimum(1, deep / .030))
    X = np.c_[np.ones(26), ways]; fit = seen @ np.linalg.pinv(X).T; print('   light: middle %.2f, off by %.3f' % (fit[:, 0].mean(), np.abs(np.clip(fit @ X.T, 0, 1) - seen).mean())); return fit.reshape(n, 3, 4)


def main():
    people, out = sys.argv[1:3]; made = []; looks = dict(madame=(madame, .66, .00020, .16, 900), president=(president, .84, .00018, .10, 700), steward=(steward, .52, .00020, .0, 1100))
    # The hairlines stand with the bundles, and that file wants the bodies of MakeHuman when it is read as a module.
    LINE.update(eval('dict(' + re.search(r"LINE\.update\((.*?)\]\)\n", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'givers.py')).read(), re.S)[1] + '])'))
    for w, *body in packed(people):
        if w not in looks: continue
        comb, through, wide, grey, locks = looks[w]; z = Packed(w, *body); r = np.random.default_rng(71); P = comb(z, r); egg = skull(z.P[z.thick(z.P) > .5]); n = len(P)
        fine = UNIT * min(1, 126 / (np.abs(np.diff(P, axis=1)).max() * UNIT)); root = np.round(P[:, 0] * UNIT).astype(int); step = np.zeros((n, K - 1, 3), int); at = root / UNIT
        for k in range(1, K): step[:, k - 1] = np.clip(np.round((P[:, k] - at) * fine), -127, 127); at = at + step[:, k - 1] / fine
        off = np.abs(at - P[:, -1]).max() * 1000; L = np.clip(np.round(light(P, egg, through, wide) * 127), -127, 127).astype('i1'); own = cKDTree(P[:locks, 0]).query(P[:, 0])[1]; look = np.c_[r.integers(0, 256, n), np.where(r.random(n) < grey, 255, 0), r.integers(0, 256, locks)[own]].astype('u1')
        made.append((struct.pack('<If', n, fine), root.astype('<i2').tobytes() + step.astype('i1').tobytes() + L.tobytes() + look.tobytes())); print(w, n, 'hairs, tip off by %.2f mm' % off, len(made[-1][1]) // 1024, 'KB', flush=True)
    open(out, 'wb').write(struct.pack('<II', len(made), K) + b''.join(h for h, _ in made) + b''.join(b for _, b in made))


if __name__ == '__main__': main()

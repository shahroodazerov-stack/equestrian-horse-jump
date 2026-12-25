"""Single hairs for the portraits of the people of the career.

    python3 cast_strands.py DATA OUT_DIR [tomek hanneke philippa]

At the ring their hair is a few thousand flat bundles (cast_hair.py), and from two metres one sees
that. A portrait is drawn once and never in a ride, so there every hair may be there: tens of
thousands of them, each a line of points from the scalp to its tip. tools/shoot/cast-portrait-page.ts
draws them in the place of the bundles. They follow the same comb, so it stays the same haircut.

A file: how many hairs, how many points each (4 bytes each), the middle and the half axes of the skull
(six float32), then x, y, z of every point of the resting figure as int16, 12000 to a metre.
"""
import os, struct, sys
import numpy as np
from scipy.spatial import cKDTree
import cast_hair, crowd_cast as cast
from cast_hair import ramp, unit_
from crowd import noise


def roots(z, n, r, wide):
    """Spread evenly over the scalp, thinner towards the hairline."""
    a, b, c = (z.v[z.f[:, i]] for i in range(3)); area = np.linalg.norm(np.cross(b - a, c - a), axis=1); got = np.zeros((0, 3))
    while len(got) < n:
        t = r.choice(len(z.f), 2 * n, p=area / area.sum()); m = r.dirichlet([1, 1, 1], len(t)); q = (z.v[z.f[t]] * m[..., None]).sum(1); got = np.vstack([got, q[r.random(len(q)) < z.thick(q, wide)]])
    return z.onto(got[:n])


def grow(z, r, q, nn, way, long, high, K, bend=.05, curl=None, lock=0., locks=0):
    """high(t) is the height of a hair over the scalp on its way. Hairs of one lock lean together towards their ends."""
    n = len(q); d = unit_(way - nn * (way * nn).sum(1, keepdims=True)); at, no, path, up = q.copy(), nn, [], []
    drift = r.normal(0, bend, q.shape)
    for k in range(K):
        t = k / (K - 1); path.append(at); up.append(no)
        if k < K - 1: at, no = z.onto(at + d * (long / (K - 1))[:, None]); d = unit_(d - no * (d * no).sum(1, keepdims=True) + drift)
    P, N = np.stack(path, 1), np.stack(up, 1); T = np.linspace(0, 1, K)
    if locks:
        own = cKDTree(q[:locks]).query(q)[1]; pull = lock * T[None, :, None] ** 1.4 * r.uniform(.5, 1., n)[:, None, None]; P = P + (P[own] - q[own][:, None] + q[:, None] * .35 + q[own][:, None] * .65 - P) * pull
        a, b = z.onto(P.reshape(-1, 3)); P, N = a.reshape(P.shape), b.reshape(P.shape)
    P = P + N * np.stack([high(t) for t in T], 1)[..., None]
    if curl:
        wide, turns = curl; s = unit_(np.cross(N, np.gradient(P, axis=1) + 1e-6).reshape(-1, 3)).reshape(P.shape); a = turns * 2 * np.pi * T[None] + r.uniform(0, 6.3, n)[:, None]; g = np.minimum(T * 4, 1)[None, :, None]; f = unit_(np.cross(s, N).reshape(-1, 3)).reshape(P.shape); P = P + g * wide * (s * np.cos(a)[..., None] + f * np.sin(a)[..., None])
    # Nobody's hair grows through an ear: such a hair ends before it.
    if z.ear.any():
        near = cKDTree(z.v[z.ear]).query(P.reshape(-1, 3))[0].reshape(n, K) < .0035; first = np.where(near.any(1), near.argmax(1), K - 1); keep = first > 1; stop = np.maximum(first, 1) / (K - 1); out = np.empty_like(P)
        for k in range(K): u = T[k] * stop * (K - 1); i = np.minimum(u.astype(int), K - 2); w = (u - i)[:, None]; j = np.arange(n); out[:, k] = P[j, i] * (1 - w) + P[j, i + 1] * w
        P = out[keep]
    return P


def skull(q):
    """The egg that fits the scalp: what keeps the light of the far side away."""
    a = np.c_[q ** 2, q[:, :2]]; k = np.linalg.lstsq(a, np.ones(len(q)), rcond=None)[0]; c = np.r_[-k[3:5] / (2 * k[:2]), 0]; return np.r_[c, np.sqrt((1 + (k[:3] * c ** 2).sum()) / k[:3])]


def tomek(z, r):
    q, nn = roots(z, 60000, r, .034); d = q - z.eye; top = ramp(d[:, 1], .036, .085); side = 1 - top; c = z.c + [-.045, .10, .010]
    way = (q - c) * [1.2, .5, 1.] / .10 + np.array([.50, 0, -.42]) * top[:, None] + np.array([-.35, -1.0, 0]) * side[:, None] + .35 * np.stack([noise(q * 55, 24), 0 * d[:, 0], noise(q * 55, 25)], 1) + r.normal(0, .16, q.shape)
    front = ramp(d[:, 0], -.035, -.004) * top; edge = z.thick(q, .034) * (.75 + .5 * noise(q * 210, 41)); long = (.0085 + .0165 * top * (1 - .25 * front)) * (.55 + .6 * r.random(len(q))) * (.45 + .55 * edge); lie = (.0022 + .0058 * top) * (.25 + .95 * r.random(len(q))) * (.5 + .5 * edge); tip = lie * .75 + .0035 * front * r.random(len(q)) + .0022 * r.random(len(q)) ** 3
    return grow(z, r, q, nn, way, long, lambda t: np.where(t < .5, lie * (2 * t) ** .75, lie + (tip - lie) * (2 * t - 1)), 6, .06, lock=.42, locks=2600)


def hanneke(z, r):
    q, nn = roots(z, 52000, r, .022); d = q - z.eye; top = ramp(d[:, 1], .046, .090); part_ = d[:, 2] + .026 + .0022 * noise(q * 90, 77); over = np.where(part_ > 0, 1., -1.); front = ramp(d[:, 0], -.055, .0) * ramp(d[:, 1], .03, .06); back = ramp(d[:, 0], -.09, -.13)
    way = np.stack([.10 * front - .30 * (1 - top) + .55 * front * (part_ > 0) - .5 * back * top, -1.10 * (1 - .55 * top), over * (.9 * top + .15)], 1) + .16 * np.stack([noise(q * 38, 34), 0 * top, noise(q * 38, 35)], 1) + r.normal(0, .05, q.shape)
    low = ramp(d[:, 1], .0, -.04); long = (.048 + .020 * top + .008 * front - .022 * low) * (.70 + .50 * r.random(len(q))); layer = r.random(len(q)) ** .8; lift = np.exp(-(part_ / .010) ** 2) * top; lie = (.0040 + .0105 * top - .0020 * low) * (.12 + .95 * layer) * (1 - .45 * lift); fly = r.random(len(q)) < .012; lie = np.where(fly, lie + .004 * r.random(len(q)), lie)
    return grow(z, r, q, nn, way, long, lambda t: lie * np.where(t < .35, (t / .35) ** .6, 1 - .30 * ((t - .35) / .65) ** 2), 12, .012, lock=.50, locks=1500)


def philippa(z, r):
    q, nn = roots(z, 60000, r, .040); full = ramp(z.line(q), -.002, .030); long = (.0030 + .0050 * full) * (.6 + .6 * r.random(len(q))); lie = (.0010 + .0044 * full) * (.25 + .95 * r.random(len(q)))
    return grow(z, r, q, nn, r.normal(0, 1., q.shape), long, lambda t: lie * t ** .7, 8, .30, curl=(.0008, 1.6), lock=.55, locks=5200)


def main():
    data, out, *who = sys.argv[1:]; os.makedirs(out, exist_ok=True); shop = (cast.Library(data + '/mpfb/data', data + '/sys'), cast.Closet(data))
    for w in who or list(cast.WHO):
        p, names, s = cast.person(w, shop); eye = (p.J('l-eye') + p.J('r-eye')) / 2; z = cast_hair.Scalp(p, w, eye); np.savez(f'{out}/{w}-scalp.npz', v=z.v, f=z.f, eye=eye)
        P = dict(tomek=tomek, hanneke=hanneke, philippa=philippa)[w](z, np.random.default_rng(71)); egg = skull(z.P[z.thick(z.P) > .5]); a = np.round(P * 12000).astype('<i2'); open(f'{out}/{w}.bin', 'wb').write(struct.pack('<II6f', *a.shape[:2], *egg) + a.tobytes()); print(w, a.shape, 'eye', eye.round(4), 'skull', egg.round(4), os.path.getsize(f'{out}/{w}.bin') // 1024, 'KB', flush=True)


if __name__ == '__main__': main()

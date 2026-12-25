"""The back of a dressage coat: two broad tails, cut in one curve from the side of the waist.

In front the coat ends at the waist (web/costume/fabrics.ts cuts it there). From the side seam its edge runs
round the hip and down into the tails. Above the first joint they lie on the coat and go with it, below it seven
joints for each lay them over the saddle and the horse (web/people/ride-tails.ts)."""
import numpy as np
from human import normals
from tailor import Surface
from dress import BONES, K, grid, ramp, unit

TOP, S0, STEP, N, FIRST = .108, .104, .084, 7, len(BONES) + 2
LONG = S0 + STEP * N
ARMS = [K[n + S] for S in 'LR' for n in ('Arm', 'Elbow', 'Fore', 'Twist', 'Hand')]


def wide(s):
    """How far each tail reaches out from the middle of the back, along the cloth: to the side seam at the waist, a hand's breadth further down."""
    return .128 + .090 * (1 - ramp(s, .0, .235)) ** 1.35 + .012 * ramp(s, .28, LONG)


def inner(s, k):
    """Where each begins: the left one laps over the right one by four centimetres until they are past the saddle, and they part towards the hem."""
    return np.full_like(s, .002) if k > 0 else -.044 * (1 - ramp(s, .42, .66)) - .002


def rings(r, W):
    """The outline of the coat on its pattern: how far out it is for every height, every five degrees from the middle of the back to the front."""
    from scipy.ndimage import gaussian_filter
    ys = np.arange(TOP - S0 - .02, TOP + .021, .01); az = np.radians(np.arange(0, 151, 5.)); trunk = (W[:, ARMS].sum(1) < .3) & (np.abs(r[:, 2]) < .24) & (r[:, 1] < TOP + .06) & (r[:, 1] > ys[0] - .05); q = r[trunk]
    a, R = np.arctan2(np.abs(q[:, 2]), .02 - q[:, 0]), np.hypot(q[:, 2], .02 - q[:, 0]); out = np.zeros((len(ys), len(az)))
    for i, y in enumerate(ys):
        w = np.exp(-((q[:, 1] - y) / .010) ** 2)[None] * np.exp(-((a[None] - az[:, None]) / .09) ** 2); out[i] = (w @ R) / w.sum(1)
    return ys, az, gaussian_filter(out, 1.0, mode='nearest')


def tails(o):
    from scipy.interpolate import RegularGridInterpolator
    b = o.parts['wool'][0]; r, p, W = b['r'], b['p'], b['w'][:, :len(BONES)]; pattern, cloth = Surface(r, b['f']), Surface(p, b['f']); ys, az, R = rings(r, b['w']); far = RegularGridInterpolator((ys, az), R, bounds_error=False, fill_value=None)
    o.parts['tails'] = []; found = []; nu, top = 27, 13; u = np.linspace(0, 1, nu); s_ = np.linspace(0, S0, top); t = np.linspace(0, STEP * N, 43)[1:]; s = np.r_[s_, S0 + t]; nv = len(s)
    arc = np.linspace(0, az[-1], 181); lift = np.interp(s_, [0, .012, S0], [.0030, .0042, .0075])
    for j, k in enumerate((-1, 1)):
        in_ = inner(s, k); A_ = in_[:, None] + (wide(s) - in_)[:, None] * u; P = []
        for i, h in enumerate(s_):
            y = TOP - h; ring = np.stack([.02 - far((y, arc)) * np.cos(arc), far((y, arc)) * np.sin(arc)], 1); way = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ring, axis=0), axis=1))]; a = np.abs(A_[i])
            P.append(np.stack([np.interp(a, way, ring[:, 0]), np.full(nu, y), k * np.sign(A_[i]) * np.interp(a, way, ring[:, 1])], 1))
        P = np.array(P).reshape(-1, 3); c, n, d, i, w = pattern.near(P); q = (cloth.mix(p, i, w) + unit(cloth.mix(b['n'], i, w)) * (np.repeat(lift, nu) + (.0016 if k < 0 else 0))[:, None]).reshape(top, nu, 3); m = cloth.mix(W, i, w).reshape(top, nu, -1)
        for _ in range(10):                                 # the creases of the coat don't go through to it
            q[1:-1] = .5 * q[1:-1] + .25 * (q[2:] + q[:-2]); q[:, 1:-1] = .5 * q[:, 1:-1] + .25 * (q[:, 2:] + q[:, :-2]); m[:, 1:-1] = .5 * m[:, 1:-1] + .25 * (m[:, 2:] + m[:, :-2])
        # Where it leaves the coat every row is carried by one joint. In a row the cloth stands as round as the hip,
        # and as round as the back of the horse at the hem: its outer edge hangs lower than its inner one.
        near = np.abs(A_[top - 1]) < .10; A = q[-1][near].mean(0); d = (q[-1] - q[-4])[near].mean(0); d[2] = 0; d = unit(d); side = np.array([0, 0, 1.]); n = np.cross(d, side); n = n * np.sign(-n[0])
        off = q[-1] - A; along, flat, deep = off @ d, off @ side + A[2], off @ n; W0 = m[-1][near].mean(0); go = ramp(s_, .02, S0)[:, None, None]; m = m * (1 - go) + W0 * go; low = []
        for x, a in zip(t, A_[top:]):
            g = np.exp(-(x / .10) ** 1.5); z = k * a * (1 - .5 * (a / .30) ** 2 * (1 - g)); sink = -a * a / (2 * .24) * (1 - .82 * ramp(x, .12, .34)); f = np.sin(a / .043 * 2 * np.pi + 1.1 + 1.7 * j + 2.2 * x) * .0034 * ramp(x, .05, .30) * (1 - .85 * ramp(x, .38, .56)) * ramp(np.abs(a), .0, .03)
            low.append(A + np.outer(x + along * np.exp(-x / .08), d) + np.outer(flat * g + z * (1 - g) - A[2], side) + np.outer(deep * g + (sink + f) * (1 - g), n))
        X = np.concatenate([q, low]); M = np.zeros((nv, nu, FIRST + 2 * N)); M[:top, :, :len(BONES)] = m; c = t / STEP; i = np.minimum(np.floor(c).astype(int), N - 1); f = c - i; f = f * f * (3 - 2 * f)
        for e in range(len(t)):
            M[top + e, :, FIRST + j * N + i[e]] += 1 - f[e]; M[top + e, :, FIRST + j * N + min(i[e] + 1, N - 1)] += f[e]
        w_ = wide(s) - in_; U = u * w_[:, None]; V = np.repeat(s[:, None], nu, 1); g = grid(nv, nu); m = np.cross(X.reshape(-1, 3)[g[:, 1]] - X.reshape(-1, 3)[g[:, 0]], X.reshape(-1, 3)[g[:, 2]] - X.reshape(-1, 3)[g[:, 0]]); turn = m[:, 0].sum() > 0
        g = g[:, ::-1] if turn else g; n_ = normals(X.reshape(-1, 3), g).reshape(X.shape)
        # The hem is turned: three millimetres of cloth stand at the edge, and a finger's breadth goes back under it.
        def under(P_, n__, inn):
            return [P_ - n__ * .0010 - inn * .0006, P_ - n__ * .0026, P_ - n__ * .0036 + inn * .009]
        inn = unit(X[:, -2] - X[:, -1]); more = under(X[:, -1], n_[:, -1], inn); X = np.concatenate([X] + [q[:, None] for q in more], 1); nw = X.shape[1]; pick = np.r_[np.arange(nu), [nu - 1] * 3]
        n_ = n_[:, pick]; M = M[:, pick]; U, V = U[:, pick], V[:, pick]; inn = unit(X[-2] - X[-1]); X = np.concatenate([X] + [q[None] for q in under(X[-1], n_[-1], inn)], 0); rows = np.r_[np.arange(nv), [nv - 1] * 3]; M, U, V = M[rows], U[rows], V[rows]; nh = len(rows)
        edge = np.minimum.reduce([U, w_[rows][:, None] - U, LONG - V, np.full_like(U, .1)]); g = grid(nh, nw); g = g[:, ::-1] if turn else g
        rest = np.stack([U, V, np.repeat((k * np.r_[u, [1] * 3])[None], nh, 0)], -1); size = nh * nw
        o.add('tails', X.reshape(-1, 3), g, M.reshape(size, -1), np.stack([U + .3 * j, V], -1).reshape(-1, 2), rest.reshape(-1, 3), np.stack([edge / .1, V / LONG, np.ones_like(U), np.zeros_like(U)], -1).reshape(-1, 4))
        lead = np.argsort(-W0)[:4]; found.append(dict(at=A.round(4).tolist(), way=d.round(4).tolist(), pull=[[int(b_), round(float(W0[b_] / W0[lead].sum()), 4)] for b_ in lead if W0[b_] > .001]))
    o.tailed = dict(step=STEP, joints=N, sides=found); print('tails', found)
    # Nobody wears the body protector or the collar for home over it: they throw no shade on it.
    away = {k: o.parts.get(k, []) for k in ('vest', 'stand')}; o.parts.update({k: [] for k in away}); o.shade(o.parts['tails']); o.parts.update(away)
    return []

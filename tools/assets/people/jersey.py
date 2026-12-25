"""The arms of a jersey, worn under the body protector across country and under the quilted vest at home.

A step of refit.py. The coat is cut close and lined, and painted in a bright colour its sleeves
looked like rubber. Thin sports cloth lies on the upper side of an arm, hangs from the under side
and gathers in the crook of the elbow. It finds these folds itself: a tube of threads that do not
stretch, a little stiffness, weight, and the arm of this rider in it, bent as he holds the reins.
The solver is that of sleeve.py. `at` is the way round in metres and the way from the shoulder.
"""
import numpy as np

ROUND, STEP, HEAD, RIB = 64, .0050, .030, .030        # points round the arm, metres between two rows, how far it goes up under the vest, how wide the knitted cuff is
AROUND = np.pi + np.arange(ROUND) / ROUND * 2 * np.pi                          # it begins on the under side, where the seam is
ease = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)


def spine(S, E, W, end):
    """From above the shoulder round the elbow to the wrist: places, directions and a frame that does not twist."""
    a, b = unit(E - S), unit(W - E); L1, L2 = np.linalg.norm(E - S), np.linalg.norm(W - E); soft = .055; s = np.arange(-HEAD, L1 + L2 + end, .001)
    way = np.where((s < L1)[:, None], a, b).astype(float); t = np.clip((s - L1 + soft) / (2 * soft), 0, 1)[:, None]; way = unit(a * (1 - ease(t)) + b * ease(t))
    p = S + np.vstack([[0, 0, 0], np.cumsum(.0005 * (way[1:] + way[:-1]), 0)]) - a * HEAD; miss = W - p[np.argmin(np.abs(s - L1 - L2))]; p = p + miss * ease((s - L1 + .1) / .2)[:, None]
    way = unit(np.gradient(p, axis=0)); up = np.zeros_like(p); u = np.array([0, 1., 0])
    for i in range(len(p)):
        u = unit(u - way[i] * (u @ way[i])); up[i] = u
    return s, p, way, up, np.cross(way, up)


def under(o, side, p, way, up, out, s):
    """How thick the arm is, for every place on the way and every direction: skin, and the glove on it."""
    import trimesh
    a = AROUND; d = up[:, None] * np.cos(a)[None, :, None] + out[:, None] * np.sin(a)[None, :, None]; org = np.repeat(p[:, None], ROUND, 1); R = np.full((len(p), ROUND), np.nan)
    arms = o.arms(o.body.v) > -.03; f = o.now.f[arms[o.now.f].all(1) & (o.now.v[o.now.f][:, :, 2].mean(1) * side > 0)]
    ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(o.now.v, f, process=False)); loc, i, _ = ray.intersects_location(org.reshape(-1, 3), d.reshape(-1, 3), multiple_hits=False); R.reshape(-1)[i] = np.linalg.norm(loc - org.reshape(-1, 3)[i], axis=1)
    R[R > .080] = np.nan
    for q in o.parts['glove']:
        if q['p'][:, 2].mean() * side < 0:
            continue
        ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(q['p'], q['f'], process=False)); loc, i, _ = ray.intersects_location(org.reshape(-1, 3), d.reshape(-1, 3), multiple_hits=True); r = np.linalg.norm(loc - org.reshape(-1, 3)[i], axis=1); g = np.zeros(R.size); np.maximum.at(g, i[r < .05], r[r < .05]); g = g.reshape(R.shape); R = np.fmax(R, np.where(g > 0, g, np.nan))
    # Where the trunk is in the way there is no skin of the arm: what lies beside it says how thick it is.
    known = np.isfinite(R); w = known * 1.; v = np.where(known, R, 0)
    for _ in range(400):
        w = .25 * (np.roll(w, 1, 1) + np.roll(w, -1, 1) + np.vstack([w[:1], w[:-1]]) + np.vstack([w[1:], w[-1:]])); v = .25 * (np.roll(v, 1, 1) + np.roll(v, -1, 1) + np.vstack([v[:1], v[:-1]]) + np.vstack([v[1:], v[-1:]])); w[known], v[known] = 1, R[known]
    R = v / np.maximum(w, 1e-9)
    for _ in range(10):
        R = .25 * (np.roll(R, 1, 1) + np.roll(R, -1, 1) + np.vstack([R[:1], R[:-1]]) + np.vstack([R[1:], R[-1:]]))
    return np.clip(R, .018, .085)


def pairs(n):
    """Pairs of points in groups in which no point comes twice, each with how it gives."""
    i, j = np.meshgrid(np.arange(n), np.arange(ROUND), indexing='ij'); at = lambda i, j: i * ROUND + j % ROUND; out = []
    def group(di, dj, soft, colour, m):
        for c in range(m):
            ok = (i + di < n) & (colour(i, j) == c); out.append((at(i[ok], j[ok]), at(i[ok] + di, j[ok] + dj), soft))
    group(1, 0, 4e-6, lambda i, j: i % 2, 2); group(0, 1, 4e-6, lambda i, j: j % 2, 2); group(1, 1, 4e-5, lambda i, j: i % 2, 2); group(1, -1, 4e-5, lambda i, j: i % 2, 2)
    for k, soft in ((2, 1.5e-4), (4, 2.2e-4)):
        group(k, 0, soft, lambda i, j, k=k: i // k % 2, 2); group(0, k, soft, lambda i, j, k=k: j // k % 2, 2)
    return out


def hang(R, frame, rows, cut, long, give, seed, steps=1500):
    s, p, way, up, out = frame; a = AROUND; n = len(rows); k = np.searchsorted(s, rows).clip(0, len(s) - 1); thin = .0016
    place = lambda k, r: p[k][:, None] + up[k][:, None] * (r * np.cos(a))[..., None] + out[k][:, None] * (r * np.sin(a))[..., None]
    P = place(k, R[k] + .006).reshape(-1, 3); rng = np.random.default_rng(seed); bump = rng.normal(size=(n, ROUND, 3))
    for _ in range(14): bump = .25 * (np.roll(bump, 1, 1) + np.roll(bump, -1, 1) + np.vstack([bump[:1], bump[:-1]]) + np.vstack([bump[1:], bump[-1:]]))
    P = P + bump.reshape(-1, 3) / bump.std() * .0006
    # How it was cut: a straight tube, wider than the arm and longer than the way. Knitted cloth gives way by itself where
    # the elbow closes, so only a part of what is too long there has to go into folds.
    turn = np.gradient(way, s, axis=0)[k]; g = 1 - ((turn * up[k]).sum(1)[:, None] * np.cos(a) + (turn * out[k]).sum(1)[:, None] * np.sin(a)) * cut[:, None]
    far = np.cumsum(STEP * long * np.where(g < 1, 1 - give * (1 - g), 1 + .5 * (g - 1)), 0); chord = lambda i, dj: 2 * cut[i] * np.sin(np.pi * dj / ROUND); G = []
    for i, j, c in pairs(n):
        ri, rj, ci, cj = i // ROUND, j // ROUND, i % ROUND, j % ROUND; dj = np.minimum((cj - ci) % ROUND, (ci - cj) % ROUND); ahead = .5 * (far[rj, ci] - far[ri, ci] + far[rj, cj] - far[ri, cj]); G.append((i, j, np.hypot(ahead, .5 * (chord(ri, dj) + chord(rj, dj))), c))
    dt = 1 / 800; mass = .17 * STEP * (.32 / ROUND); w = np.full(n * ROUND, 1 / mass); top = np.arange(3 * ROUND); w[top] = 0; free = w > 0; V = np.zeros_like(P); held = P[top].copy(); near = np.repeat(k, ROUND); span = np.arange(-24, 25, 3); cuff = np.repeat(rows > rows[-1] - RIB, ROUND)
    for q in range(steps):
        wind = (1 - ease(q / (steps * .7))) * 6 * np.array([np.sin(q * .021), np.sin(q * .013), np.sin(q * .017)]); V[free] += (np.array([0, -9.81, 0]) + wind) * dt; Q = P + V * dt * free[:, None]
        for i, j, d0, c in G:
            d = Q[j] - Q[i]; l = np.linalg.norm(d, axis=1); f = (l - d0) / np.maximum(l * (w[i] + w[j] + c / dt ** 2), 1e-12); d *= f[:, None]; Q[i] += d * w[i][:, None]; Q[j] -= d * w[j][:, None]
        # The arm in it: the nearest place on the way, and how thick the arm is there in this direction.
        near = near if q % 3 else (lambda c: c[np.arange(len(Q)), np.argmin(((p[c] - Q[:, None]) ** 2).sum(-1), 1)])((near[:, None] + span).clip(0, len(s) - 1)); d = Q - p[near]; d -= way[near] * (d * way[near]).sum(-1, keepdims=True); r = np.linalg.norm(d, axis=1)
        t = np.arctan2((d * out[near]).sum(-1), (d * up[near]).sum(-1)) / (2 * np.pi) * ROUND + ROUND / 2; t = t % ROUND; j = t.astype(int) % ROUND; t = t - np.floor(t); need = R[near, j] * (1 - t) + R[near, (j + 1) % ROUND] * t + thin; inn = (r < need) & free
        Q[inn] += d[inn] / np.maximum(r[inn], 1e-6)[:, None] * (need - r)[inn][:, None]; Q[inn] -= .85 * (Q[inn] - P[inn])
        # The knitted cuff holds on to the wrist.
        m = cuff & (r > need + .0008); Q[m] -= d[m] / r[m][:, None] * (.25 * (r - need - .0008)[m])[:, None]
        Q[top] = held; V = (Q - P) / dt * .990; f = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 1.0 / np.maximum(f, 1e-9)); P = Q
    return P.reshape(n, ROUND, 3)


def even(o):
    """The body protector was smoothed when it was made and its place on the flat pattern was not. The blocks are drawn on that,
    and had ragged sides. From the one to the other it is a smooth way: a polynomial of the fourth degree has it."""
    for b in o.parts['vest']:
        p, was = b['p'], b['r']; x = (p - p.mean(0)) / .25; A = np.stack([x[:, 0] ** i * x[:, 1] ** j * x[:, 2] ** k for i in range(5) for j in range(5 - i) for k in range(5 - i - j)], 1)
        if b is o.parts['vest'][0]:
            mid, fit = p.mean(0), np.linalg.lstsq(A, was, rcond=None)[0]
        x = (p - mid) / .25; b['r'] = np.stack([x[:, 0] ** i * x[:, 1] ** j * x[:, 2] ** k for i in range(5) for j in range(5 - i) for k in range(5 - i - j)], 1) @ fit
        d = np.linalg.norm(b['r'] - was, axis=1) * 1000; print('flat pattern of the vest moved by', d.mean().round(1), 'mm, at most', d.max().round(1))


def jersey(o):
    from tailor import Surface
    even(o)
    fit = o.F.fit; coat = o.parts['wool'][0]; over = Surface(coat['p'], coat['f']); o.parts['jersey'] = []
    for S, side in (('L', -1), ('R', 1)):
        a, b, c = (np.array(fit[n + S]) for n in ('shoulder', 'elbow', 'wrist')); frame = spine(a, b, c, .004); s, p, way, up, out = frame; R = under(o, side, *frame[1:], s)
        rows = np.arange(s[0], s[-1], STEP); k = np.searchsorted(s, rows).clip(0, len(s) - 1); body = R[k].mean(1); end = rows[-1] - rows
        # Eight millimetres of air round the upper arm, a little less at the wrist, and none under the ribs of the cuff.
        cut = body + np.interp(rows, [-.03, .06, .20, .30, rows[-1] - .07, rows[-1] - RIB, rows[-1]], [.004, .0075, .0085, .0085, .0070, .0030, .0008]); P = hang(R, frame, rows, cut, 1.06, .72, 5 + side)
        # At the shoulder it goes under the yoke, which is the upper end of the coat (country.ts shows only that of it).
        c_, n_, d_, *_ = over.near(P.reshape(-1, 3)); lie = c_ + n_ * np.repeat(np.interp(rows, [-.03, -.005, .02], [-.0040, -.0004, .0020]), ROUND)[:, None]; k_ = np.repeat(1 - ease((rows + .004) / .046), ROUND)[:, None]; P = (P.reshape(-1, 3) * (1 - k_) + lie * k_).reshape(P.shape)
        # Two rounds of smoothing take the needle marks out of the folds, and the hem is turned in.
        for _ in range(2):
            P[3:-1] = .6 * P[3:-1] + .1 * (P[2:-2] + P[4:] + np.roll(P, 1, 1)[3:-1] + np.roll(P, -1, 1)[3:-1])
        # What it is drawn over, the glove and the cuff of the shirt, stays under it.
        for b in o.parts['glove'] + [q for q in o.parts['linen'] if len(q['p']) == 576]:
            c_, n_, d_, *_ = Surface(b['p'], b['f']).near(P.reshape(-1, 3)); side_ = np.linalg.norm(P.reshape(-1, 3) - c_ - d_[:, None] * n_, axis=1); need = np.where((side_ < .003) & (abs(d_) < .008), np.clip(.0013 - d_, 0, .006), 0).reshape(-1, ROUND)
            for _ in range(3):
                q = np.pad(need, ((1, 1), (0, 0))); need = np.maximum(need, .5 * np.maximum(np.maximum(q[2:], q[:-2]), np.maximum(np.roll(need, 1, 1), np.roll(need, -1, 1))))
            r_ = P - p[k][:, None]; P = P + r_ / np.linalg.norm(r_, axis=2, keepdims=True) * need[..., None]
        mid = p[k[-1]]; inner = [P[-1] + (mid - P[-1]) * .05 + way[k[-1]] * .0008, P[-1] + (mid - P[-1]) * .085 - way[k[-1]] * .001, P[-1] + (mid - P[-1]) * .085 - way[k[-1]] * .010]; P = np.vstack([P, np.stack(inner)]); n = len(P)
        P = np.concatenate([P, P[:, :1]], 1); q = P.reshape(-1, 3); m = ROUND + 1; i, j = (x.ravel() for x in np.meshgrid(np.arange(n - 1), np.arange(ROUND), indexing='ij')); f = np.vstack([np.c_[i * m + j, i * m + j + 1, (i + 1) * m + j], np.c_[i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j]])
        nor = np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]); mid = np.repeat(p[np.r_[k, k[-1:], k[-1:], k[-1:]]], m, 0)
        if (nor * (q[f[:, 0]] - mid[f[:, 0]])).sum() < 0:
            f = f[:, ::-1]; nor = -nor
        N = np.zeros_like(q)
        for x in range(3): np.add.at(N, f[:, x], nor)
        N = N.reshape(n, m, 3); N[:, 0] = N[:, -1] = N[:, 0] + N[:, -1]; N = unit(N).reshape(-1, 3)
        _, _, _, i, w = over.near(q); W, rest = over.mix(coat['w'], i, w), over.mix(coat['r'], i, w); W = W.reshape(n, m, -1)
        for _ in range(8):
            W[1:-1] = .5 * W[1:-1] + .25 * (W[2:] + W[:-2]); W[:, :-1] = .5 * W[:, :-1] + .25 * (np.roll(W[:, :-1], 1, 1) + np.roll(W[:, :-1], -1, 1)); W[:, -1] = W[:, 0]
        far = np.r_[rows, rows[-1:] + .001, rows[-1:] + .003, rows[-1:] + .012]; edge = np.r_[end, 0, 0, 0]; x = np.arange(m) / ROUND
        col = np.stack([np.repeat(np.clip(edge / .1, 0, 1), m), np.repeat(np.clip(.2 + far / .8, 0, 1), m), np.ones(n * m), np.tile(x, n)], 1); uv = np.stack([np.tile(x * .33, n), np.repeat(far, m)], 1)
        o.add('jersey', q, f, W.reshape(n * m, -1), uv, rest, col, N); print(S, 'jersey', n * m, 'points, stands off the arm by', ((np.linalg.norm(q - mid, axis=1).reshape(n, m)[: len(k), :-1] - R[k])[8:-10] * 1000).mean().round(1), 'mm')
    # Its own shade: nobody wears the coat over it.
    away = {k: o.parts[k] for k in ('wool', 'collar', 'linen', 'tails', 'badge', 'stand') if k in o.parts}; o.parts.update({k: [] for k in away}); o.shade(o.parts['jersey']); o.parts.update(away)
    for q in o.parts['jersey']:
        q['c'][:, 2] = .25 + .75 * q['c'][:, 2]
    return []

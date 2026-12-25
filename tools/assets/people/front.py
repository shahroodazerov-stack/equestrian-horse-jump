"""The front of the show coat, sewn after the simulation: closed below the top button, open above it.

The simulated coat has a slit down the front and a raw edge about the opening, and the cloth crumples at
both. Here the slit is closed and the edge runs evenly. Each lapel is a surface of its own: it starts in
one point at the top button, left over right, comes out of the coat over a round roll line and lies on
the chest up to its corner."""
import collections
import numpy as np
from human import normals
from tailor import Surface
from dress import K, grid, unit

ROLL, THICK = .0030, .0019
SLEEVE = {K[n + S] for S in 'LR' for n in ('Elbow', 'Fore')}


def soft(x, by):
    """Smoother along the first axis. The ends stay where they are."""
    from scipy.ndimage import gaussian_filter1d
    n = int(4 * by); q = np.pad(x, ((n, n),) + ((0, 0),) * (x.ndim - 1), mode='reflect', reflect_type='odd'); return gaussian_filter1d(q, by, axis=0, mode='nearest')[n:-n]


def rim_of(b):
    """The edge about the opening, from its lowest point up one side, round the neck and down the other."""
    f = b['f']; e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); nb = collections.defaultdict(list)
    for a, d in u[c == 1]:
        nb[a].append(d); nb[d].append(a)
    s = min((a for a in nb if b['r'][a, 1] > .29 and b['r'][a, 0] > .05), key=lambda a: b['r'][a, 1]); way, seen = [s], {s}
    while True:
        on = [x for x in nb[way[-1]] if x not in seen]
        if not on:
            return np.array(way)
        way.append(on[0]); seen.add(on[0])


def even(x, rounds, closed=True):
    """A line without its small kinks. It does not shrink."""
    for i in range(2 * rounds):
        k = (.5, -.52)[i % 2]; d = .5 * (np.roll(x, 1, 0) + np.roll(x, -1, 0)) - x
        if not closed:
            d[0] = d[-1] = 0
        x = x + k * d
    return x


def lay(b, A, B):
    """Left lies over right by a finger's breadth. The cloth below only makes trouble there: it is drawn back to the edge above it."""
    import scipy.sparse as sp
    from scipy.sparse.csgraph import dijkstra
    r, g = b['r'], b['f']; side = {}
    for name, X in (('A', A), ('B', B)):
        t = g[np.isin(g, X[2:-2]).any(1)]; side[name] = r[t].mean(1)[:, 2].mean()
    under, over = (A, B) if side['A'] < side['B'] else (B, A)
    e = np.unique(np.sort(np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1), axis=0); long = np.linalg.norm(r[e[:, 0]] - r[e[:, 1]], axis=1); G = sp.coo_matrix((long, (e[:, 0], e[:, 1])), (len(r),) * 2).tocsr()
    d, _, k = dijkstra(G, directed=False, indices=under[1:], min_only=True, return_predecessors=True, limit=.034); w = np.clip(1 - np.where(np.isfinite(d), d, 9) / .032, 0, 1); w = (w * w * (3 - 2 * w))[:, None]; k = np.where(k < 0, under[1], k)
    y = r[:, 1].copy(); line = np.array(over)[np.argsort(y[over], kind='stable')]
    for key in ('r', 'p'):
        x = b[key]; go = np.stack([np.interp(y, y[line], x[line, c]) for c in range(3)], 1) - x; go = go[k]; b[key] = x + go * w


def close(b, top):
    """Close the slit and smooth the cloth beside it. Returns the edge of the opening that is left."""
    import scipy.sparse as sp
    way = rim_of(b); r = b['r']; n = len(way)
    up = next(i for i in range(1, n) if r[way[i], 1] > top - .001); down = next(i for i in range(1, n) if r[way[-i], 1] > top - .001)
    A, B = list(way[:up + 1]), [way[0]] + list(way[-1:-down - 1:-1]); f = []; i = j = 0
    while i < len(A) - 1 or j < len(B) - 1:
        a = i < len(A) - 1 and (j == len(B) - 1 or r[A[i + 1], 1] <= r[B[j + 1], 1])
        t = [A[i], B[j], A[i + 1] if a else B[j + 1]]; i, j = (i + 1, j) if a else (i, j + 1)
        if len(set(t)) == 3:
            f.append(t)
    f = np.array(f); old = b['p'].copy(); lay(b, A, B); m = {tuple(t[[i, (i + 1) % 3]]) for t in b['f'] for i in range(3)}
    if sum((f[k, i], f[k, (i + 1) % 3]) in m for k in range(len(f)) for i in range(3)) > sum((f[k, (i + 1) % 3], f[k, i]) in m for k in range(len(f)) for i in range(3)):
        f = f[:, ::-1]                                      # two neighbours run along their common edge in opposite directions
    b['f'] = np.vstack([b['f'], f]); edge = way[up:n - down + 1]
    # The edge first: it runs evenly, in the pattern and on the rider, and takes the cloth beside it along.
    from scipy.spatial import cKDTree
    d, k = cKDTree(r[edge]).query(r); w = np.clip(1 - d / .022, 0, 1); w = (w * w * (3 - 2 * w))[:, None]
    for key in ('r', 'p'):
        x = b[key]; go = np.zeros((len(edge), 3)); front = np.clip((r[edge, 0] - .0) / .05, 0, 1)[:, None]; go = (even(x[edge], 60) - x[edge]) * front; b[key] = x + go[k] * w
    # Then the closed front.
    g = b['f']; N = len(r); e = np.unique(np.sort(np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1), axis=0)
    M = sp.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (N, N)).tocsr(); M = sp.diags(1 / np.maximum(np.asarray(M.sum(1)).ravel(), 1)) @ M
    q = b['r']; low = q[way[0], 1]; far = np.hypot(np.clip(low - q[:, 1], 0, 9) + np.clip(q[:, 1] - top, 0, 9), q[:, 2] + .0095); free = np.where(q[:, 0] > .04, np.clip(1.6 - far / .020, 0, 1), 0); free[edge] = 0
    for key, rounds in (('p', 90), ('r', 40)):
        x = b[key]
        for i in range(rounds):
            x = x + (.6, -.602)[i % 2] * free[:, None] * (M @ x - x)
        for i in range(6):
            x = x + .5 * free[:, None] * (M @ x - x)
        b[key] = x
    b['n'] = normals(b['p'], b['f'])
    q = b['r']; d = cKDTree(q[edge]).query(q)[0]; mine = (q[:, 0] > .02) & (np.abs(q[:, 2]) < .11) & (q[:, 1] > low - .06); b['c'][mine, 0] = np.clip(np.minimum(d[mine], .099) / .1, 0, 1)
    return edge, old


def tight(x, d):
    """The cord that is drawn over a profile: how far it lies above it."""
    k = [0]
    for i in range(1, len(x)):
        while len(k) > 1 and (d[k[-1]] - d[k[-2]]) * (x[i] - x[k[-1]]) < (d[i] - d[k[-1]]) * (x[k[-1]] - x[k[-2]]):
            k.pop()
        k.append(i)
    return np.interp(x, x[k], d[k]) - d


def ease(o, b):
    """A sleeve is a tube that hangs from the shoulder. The simulated one lay on every muscle of the arm. It gets a
    finger's breadth of room, and from the shoulder to the elbow and on to the cuff it runs straight."""
    from scipy.interpolate import RegularGridInterpolator
    from scipy.ndimage import gaussian_filter, gaussian_filter1d
    p = b['p'].copy(); fit = o.F.fit; long = fit['upper'] + fit['fore']; down = (b['c'][:, 1] - .2) * .8; ts = np.arange(-.01, long + .0001, .01); A = 24; az = np.linspace(-np.pi, np.pi, A, endpoint=False)
    for S in 'LR':
        mine = b['w'][:, [K[n + S] for n in ('Arm', 'Elbow', 'Fore', 'Twist')]].sum(1); at = np.where((mine > .35) & (down > -.02))[0]; t, x = down[at], p[at]
        line = np.array([x[np.abs(t - s) < .012].mean(0) for s in ts]); line = gaussian_filter1d(line, 1.5, axis=0, mode='nearest'); T = unit(np.gradient(line, axis=0)); ax = unit(np.cross(T, [0, 0, 1.])); ay = np.cross(T, ax)
        of = lambda a: np.stack([np.interp(t, ts, a[:, k]) for k in range(3)], 1); r = x - of(line); X, Y = unit(of(ax)), unit(of(ay)); a, R = np.arctan2((r * Y).sum(1), (r * X).sum(1)), np.hypot((r * X).sum(1), (r * Y).sum(1))
        # How wide the tube is all round and all along, gaps filled from what lies near.
        w = np.exp(-((t[:, None] - ts[None]) / .008) ** 2); v = np.exp(-(np.angle(np.exp(1j * (a[:, None] - az[None]))) / .20) ** 2); n = w.T @ v; G = (w.T @ (v * R[:, None]) + 1e-4 * .04) / (n + 1e-4)
        go = np.zeros_like(G); e = np.argmin(np.abs(ts - fit['upper'])); top = np.argmin(np.abs(ts - .02)); end = len(ts) - 4
        for k in range(A):
            go[top:e + 1, k] = tight(ts[top:e + 1], G[top:e + 1, k]); go[e:end, k] = tight(ts[e:end], G[e:end, k])
        ramp = lambda u, lo, hi: (lambda q: q * q * (3 - 2 * q))(np.clip((u - lo) / (hi - lo), 0, 1))
        go = np.minimum(.85 * go, .014) + .0052 * ramp(ts, .03, .10)[:, None]; go *= (ramp(ts, .0, .05) * (1 - ramp(ts, long - .10, long - .045)))[:, None]; go = gaussian_filter(np.hstack([go] * 3), 1.2, mode='nearest')[:, A:2 * A]
        by = RegularGridInterpolator((ts, np.r_[az, np.pi]), np.hstack([go, go[:, :1]]), bounds_error=False, fill_value=0)(np.stack([np.clip(t, ts[0], ts[-1]), a], 1))
        # In the crook of the elbow the cloth is pushed together, and beside the chest there is no room.
        crook = np.exp(-((t - fit['upper']) / .045) ** 2); way = unit(X * np.cos(a)[:, None] + Y * np.sin(a)[:, None]); into = np.clip(-way[:, 2] * (1 if S == 'R' else -1) * np.sign(fit['elbowR'][2]), 0, 1) * (1 - ramp(t, .10, .22))
        by = by * (1 - .55 * crook) * (1 - .8 * into) * ramp(mine[at], .35, .95); p[at] += way * by[:, None]; print('sleeve', S, 'wider by', (by.mean() * 1000).round(1), 'to', (by.max() * 1000).round(1), 'mm')
    b['p'] = p; b['n'] = normals(p, b['f'])


def span(o, b):
    """Worsted with canvas behind it hangs from the breast and spans over the hollow below it. The simulated cloth
    lies in that hollow like a diving suit. Moves the front forward there and returns by how much, for every point."""
    from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator, RegularGridInterpolator
    from scipy.ndimage import gaussian_filter
    r, p = b['r'], b['p']; at = (r[:, 0] > .02) & (np.abs(r[:, 2]) < .19) & (r[:, 1] > .0) & (r[:, 1] < .50)
    ys, zs = np.arange(.06, .4401, .01), np.arange(-.16, .1601, .01); Y, Z = np.meshgrid(ys, zs, indexing='ij'); a = -o.F.fit['pitch']; ahead = np.array([np.cos(a), -np.sin(a), 0]); up = np.array([np.sin(a), np.cos(a), 0])
    g = LinearNDInterpolator(r[at][:, 1:], p[at])(Y, Z); g = np.where(np.isnan(g), NearestNDInterpolator(r[at][:, 1:], p[at])(Y, Z), g); g = gaussian_filter(g, (1.3, 1.3, 0), mode='nearest'); D, H, W = g @ ahead, g @ up, g[..., 2]
    go = np.zeros_like(D); low = np.argmin(np.abs(ys - .10))
    for j in range(len(zs)):                                # from the breast down to the narrowest place of the waist
        go[low:, j] = .9 * tight(H[low:, j], D[low:, j])
    mid = np.abs(zs) < .125
    for i in range(low, len(ys)):                           # and from one side of the breast to the other
        go[i, mid] += .7 * tight(W[i, mid], (D + go)[i, mid])
    # Canvas doesn't follow a small round place either: it takes the edge off the breast itself. Nothing is drawn below the coat.
    wide = gaussian_filter(np.pad(D + go, 9, mode='edge'), (3.2, 2.6))[9:-9, 9:-9] - D; edge = np.clip((ys - .09) / .05, 0, 1)[:, None] * np.clip((.43 - ys) / .05, 0, 1)[:, None] * np.clip((.145 - np.abs(zs)) / .04, 0, 1)[None]; go += edge * np.clip(wide - go, -.006, .010) * .8
    go = gaussian_filter(np.pad(go, 6), 1.1)[6:-6, 6:-6]; read = lambda G: RegularGridInterpolator((ys, zs), G, bounds_error=False, fill_value=0)(r[:, 1:])
    m = np.clip((r[:, 0] - .02) / .05, 0, 1); m = m * m * (3 - 2 * m); by = read(go) * m
    # Where it spans it has less of the creases that it had in the hollow.
    flat = np.clip(by / .008, 0, 1) * .7; crease = np.where(by > 1e-5, p @ ahead - read(D), 0); b['p'] = p + ahead * (by - flat * np.clip(crease, -.012, .012))[:, None]; b['n'] = normals(b['p'], b['f']); print('the front spans by', (by.max() * 1000).round(1), 'mm'); return by


def lapels(o, b, edge, top, wide):
    from scipy.interpolate import LinearNDInterpolator
    r, p, W = b['r'], b['p'], b['w']; R = r[edge]; cut = np.argmin(np.where(R[:, 0] < .03, 9, 0) + R[:, 1]); half = np.argmin(R[:, 0]); first, second = np.arange(0, half), np.arange(len(R) - 1, half, -1)
    if R[first[5], 2] < R[second[5], 2]:
        first, second = second, first                       # z > 0 first
    # The opening is filled for the moment, so that the lapels have something to lie on where they cross it.
    Y = np.linspace(R[:, 1].min(), top + .075, 26); rows = []
    for y in Y:
        ends = []
        for s in (first, second):
            m = np.argmax(R[s, 1] >= y); a = s[m]; ends.append((R[a], p[edge][a], W[edge][a]))
        rows += [tuple(ends[0][k] * (1 - t) + ends[1][k] * t for k in range(3)) for t in np.linspace(0, 1, 9)[1:-1]]
    keep = (r[:, 0] > .02) & (np.abs(r[:, 2]) < .17) & (r[:, 1] > top - .06) & (r[:, 1] < top + .14)
    fr, fp, fw = (np.vstack([x[keep], np.array([q[k] for q in rows])]) for k, x in enumerate((r, p, W))); at = LinearNDInterpolator(fr[:, [1, 2]], np.hstack([fr[:, :1], fp, fw]))
    cloth = Surface(p, b['f']); gorge = top + o.CLOSED - .050; S, U = 44, 17; s = np.linspace(0, 1, S)[:, None]; u = np.linspace(0, 1, U)[None]
    for side, branch in ((1, first), (-1, second)):
        y_ = R[(np.abs(R[:, 2]) < .03) & (R[:, 0] > .05), 1].min() - .002; y0 = y_ + (gorge + .013 - y_) * s ** 1.05; k = branch[np.argsort(R[branch, 1], kind='stable')]; k = k[R[k, 0] > .02]; b_ = k
        o.low = y_; rim = np.interp(y0, R[k, 1], side * R[k, 2]); start = -.013 * side; t = np.clip((y0 - y0[0]) / .030, 0, 1)
        zin = np.where(y0 < y0[0] + .030, start + (np.interp(y0[0] + .030, R[k, 1], side * R[k, 2]) - start) * t, rim); zin = np.minimum(zin, np.maximum(rim, start)) if side > 0 else zin
        zin = soft(zin, 3.2); wide_ = wide * (s ** .86) * (1 + .10 * np.sin(np.pi * s)) + .0004
        z = side * (zin + wide_ * u); y = y0 - .016 * u * s ** 2 - .006 * u * (1 - s) * s
        a = at(np.stack([y, z], -1).reshape(-1, 2)); bad = np.isnan(a[:, 0]); assert not bad.any(), ('lapel off the cloth', int(bad.sum()))
        rest = np.stack([a[:, 0].reshape(S, U), y, z], -1); X = a[:, 1:4].reshape(S, U, 3); w = a[:, 4:]
        for _ in range(90):                                 # the chest under it has folds, the lapel spans them
            Q = np.pad(X, ((1, 1), (1, 1), (0, 0)), mode='reflect', reflect_type='odd'); X = X + .5 * (.25 * (Q[2:, 1:-1] + Q[:-2, 1:-1] + Q[1:-1, 2:] + Q[1:-1, :-2]) - X)
        way = np.gradient(X, axis=1); along = np.gradient(X, axis=0); N = unit(np.cross(way, along)); N[0] = N[1] = N[2]
        M = cloth.near(X.reshape(-1, 3))[1].reshape(X.shape)
        if (N * M).sum() < 0:
            N = -N
        for _ in range(8):
            Q = np.pad(M, ((1, 1), (1, 1), (0, 0)), mode='edge'); M = unit(M + Q[2:, 1:-1] + Q[:-2, 1:-1] + Q[1:-1, 2:] + Q[1:-1, :-2])
        m_ = np.clip((s - .04) / .14, 0, 1)[..., None]; N = unit(N * m_ + M * (1 - m_))   # in the point where it starts it has no direction of its own
        lift = THICK + .0008 + .0034 * np.exp(-(u / .22) ** 2) * np.clip(s * 5, .15, 1)
        for _ in range(4):                                  # nowhere nearer to the cloth than this
            q = X + N * lift[..., None]; c, m, d, *_ = cloth.near(q.reshape(-1, 3)); d = np.where((np.linalg.norm(q.reshape(-1, 3) - c - d[:, None] * m, axis=1) < .0008) & (np.abs(d) < .03), d, 1).reshape(S, U); need = np.clip(THICK + .0005 - d, 0, .01)
            for _ in range(5):
                Q = np.pad(need, 1, mode='edge'); need = np.maximum(need, .25 * (Q[2:, 1:-1] + Q[:-2, 1:-1] + Q[1:-1, 2:] + Q[1:-1, :-2]))
            lift = lift + need
        O = X + N * lift[..., None]; t = unit(O[:, 1] - O[:, 0]); t[0] = t[1] = t[2]; n0, n1 = N[:, 0], N[:, -1]; e = unit(O[:, -1] - O[:, -2]); e[0] = e[1] = e[2]; t, n0, n1, e = (unit(soft(x, 2.)) for x in (t, n0, n1, e))
        grow = np.clip(s * 6, .12, 1); C = O[:, 0] - n0 * ROLL * grow; cols = [C - n0 * ROLL * grow + t * .013 * grow, C - n0 * ROLL * grow]
        cols += [C + ROLL * grow * (np.cos(h) * n0 - np.sin(h) * t) for h in np.radians((140, 100, 62, 28))]
        cols += list(O.transpose(1, 0, 2)); E = O[:, -1]; cols += [E + e * .0007 - n1 * .0004, E + e * .0008 - n1 * .0012, E - n1 * THICK, E - e * .007 * grow - n1 * THICK]
        P = np.stack(cols, 1); in_, out_ = 6, 4; pick = np.r_[np.zeros(in_, int), np.arange(U), np.full(out_, U - 1)]
        r_ = rest[:, pick]; n_ = N[:, pick]
        lid = P[-1:].copy(); lid[0, in_ - 1:-1] -= n_[-1, in_ - 1:-1] * THICK; brim = P[-1:].copy(); on = unit(P[-1] - P[-2]); brim[0] += on * .0006 - n_[-1] * .0004; lid += on[None] * .0002
        P = np.vstack([P, brim, lid]); r_ = np.vstack([r_, r_[-1:], r_[-1:]]); row = np.r_[np.arange(S), S - 1, S - 1]
        w_ = w.reshape(S, U, -1)[row][:, pick]; long = np.linalg.norm(np.diff(O[:, 4], axis=0), axis=1).sum(); across = np.r_[np.linspace(-.016, -.002, in_), np.zeros(U), np.linspace(.001, .009, out_)]
        ws = (wide_[row] * u)[:, np.clip(np.arange(P.shape[1]) - in_, 0, U - 1)] + across; ed = np.minimum(np.maximum((wide_[row][:, 0][:, None] - ws), 0), np.maximum(((1 - s[row]) * long), 0)); ed[:, in_ + U:] = 0; ed[S:] = 0
        g = grid(P.shape[0], P.shape[1]); q = P.reshape(-1, 3); m = np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]); mid = g[np.isin(g[:, 0] % P.shape[1], np.arange(in_ + 2, in_ + U - 2))]
        if (np.cross(q[mid[:, 1]] - q[mid[:, 0]], q[mid[:, 2]] - q[mid[:, 0]]) @ N.reshape(-1, 3).mean(0)).sum() < 0:
            g = g[:, ::-1]
        area = np.linalg.norm(np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]), axis=1); g = g[area > 1e-10]
        col = np.stack([np.clip(ed / .1, 0, 1), 0 * ws, np.ones_like(ws), np.full_like(ws, .5)], -1).reshape(-1, 4)
        o.add('wool', q, g, w_.reshape(len(q), -1), np.stack([s[row] * long + 0 * ws, ws], -1).reshape(-1, 2), r_.reshape(-1, 3), col)
        # Between the roll line and the edge of the coat, low in the opening, the cloth below shows. It closes the gap.
        y = y_ - .022 + np.linspace(0, 1, 18)[:, None] * .051; h = np.maximum(y - y_ + .005, 0); k0 = np.interp(y, y0[:, 0], zin[:, 0]); k1 = np.maximum(np.interp(y, R[b_, 1], side * R[b_, 2]), [[(side * R[b_, 2])[R[b_, 1] <= max(a, R[b_, 1].min()) + .003].max()] for a in y[:, 0]]); v = np.r_[np.linspace(-.25, 1.25, 9), 1.8, 2.4][None]; gap = np.maximum(k1 - k0, .0)
        z = side * (k0 + .002 + (gap + .004) * v); a = at(np.stack([y + 0 * v, z], -1).reshape(-1, 2)); q = a[:, 1:4]; g = grid(18, 11)
        c, m, *_ = cloth.near(q); m = soft(m.reshape(18, 11, 3), 2.).reshape(-1, 3); up_ = np.clip((h - .008) / .006, 0, 1); beyond = (.002 - gap + (gap + .004) * v)
        # In the lower corner nothing lies over it: there it is as high as the coat, and dips under its edge.
        sink = .0006 + up_ * (.0018 + .0095 * np.clip((v - .55) / .45, 0, 1)) + (1 - up_) * np.maximum(.9 * np.clip(beyond + .0005, 0, .0032), .5 * np.clip(y_ + .002 - y, 0, .0056)); q = q - unit(m) * sink.reshape(-1, 1)
        if (np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]) @ m.mean(0)).sum() < 0:
            g = g[:, ::-1]
        o.add('wool', q, g, a[:, 4:], np.stack([(y + 0 * v).ravel(), z.ravel()], -1), np.stack([a[:, 0], (y + 0 * v).ravel(), z.ravel()], -1), np.tile([.99, 0, 1, .5], (len(q), 1)))


def front(o):
    wool = o.parts['wool']; b = wool[0]; top = o.F.fit['front'][1]; before = Surface(b['p'], b['f'])
    b['c'] = b['c'].copy(); edge, old = close(b, top); by = span(o, b); ease(o, b); go = b['p'] - old
    # What is sewn on goes along with the cloth: buttons, flag, pockets.
    now = Surface(b['p'], b['f'])
    for q in o.parts['button']:                             # a button stays round
        m = q['p'].mean(0)[None]; _, n0, d, *_ = before.near(m); c, n1, *_ = now.near(m)
        if q['r'].any() or abs(d[0]) < .01:
            x, a = np.cross(n0[0], n1[0]), n0[0] @ n1[0]; k = np.array([[0, -x[2], x[1]], [x[2], 0, -x[0]], [-x[1], x[0], 0]]); T = np.eye(3) + k + k @ k / (1 + a)
            q['p'] = (q['p'] - m) @ T.T + c + n1 * max(d[0], .0012); q['n'] = q['n'] @ T.T
    for name in ('badge', 'wool'):
        for q in o.parts[name][1 if name == 'wool' else 0:]:
            c, n, d, i, k = before.near(q['p']); q['p'] = q['p'] + before.mix(go, i, k)
            if name == 'badge':
                q['p'] = q['p'] - n * (np.clip(d, 0, .004) * .45)[:, None]
    # The old lapels go, and so does the turned edge in front: the new ones cover it.
    wool[:] = [q for q in wool if not (.25 < q['c'][:, 3].mean() < .75 and q['r'][:, 1].min() > .28 and len(q['p']) > 300)]
    for q in wool:
        if q['c'][:, 3].max() < .75 and 0 < q['c'][:, 3].min():
            q['c'][:, 0] = .99                              # pockets are too small for a line of stitches
        if q['c'][:, 3].min() > .75:
            r = q['r']; m = (r[:, 0] > .04) & (np.abs(r[:, 2]) < .075) & (r[:, 1] > .27) & (r[:, 1] < top + o.CLOSED - .030); q['f'] = q['f'][~m[q['f']].any(1)]
    from scipy.spatial import cKDTree
    n = len(wool); lapels(o, b, edge, top, .056 if o.female else .064)
    # Under the lapels the raw edge sinks a little and has no stitches: nothing of it may come through.
    r = b['r']; rim = edge[r[edge, 0] > .045]; d = cKDTree(r[rim]).query(r)[0]; t = np.clip(1.25 - d / .016, 0, 1) * np.clip((r[:, 1] - r[rim, 1].min() - .004) / .010, 0, 1); b['p'] = b['p'] - b['n'] * (.0034 * t * t * (3 - 2 * t))[:, None]; b['n'] = normals(b['p'], b['f'])
    b['c'][(d < .03) & (r[:, 0] > .03), 0] = .99
    # The slit was dark inside. Now that it is closed the front sees the sky like the cloth beside it.
    was = b['c'][:, 2].copy(); o.crook = (); o.shade([b]); r = b['r']; m = np.clip((.10 - np.abs(r[:, 2])) / .03, 0, 1) * np.clip((r[:, 0] - .03) / .03, 0, 1) * np.clip((r[:, 1] - top + .20) / .03, 0, 1); m = np.maximum(m, np.clip(by / .006, 0, 1)); b['c'][:, 2] = was + (b['c'][:, 2] - was) * m
    return wool[n:]


def stand(o):
    """The collar of the jacket for work at home. It closes the opening of the coat: a yoke from the edge
    of the coat up to the neck, and a collar that stands round it, over that of the shirt."""
    from scipy.spatial import cKDTree
    # Under the buttoned coat the shirt lies deeper. When the rider folds it came out beside the top button.
    for q in o.parts['linen']:
        if not q['r'].any():                                # the cuffs have no place in the pattern and stay as they are
            continue
        t = np.clip((o.low + .026 - q['r'][:, 1]) / .016, 0, 1); q['p'] = q['p'] - q['n'] * (.0065 * t * t * (3 - 2 * t))[:, None]
    b = o.parts['wool'][0]; r, p, W = b['r'], b['p'], b['w']; cloth = Surface(p, b['f']); shirt, band = sorted(o.parts['linen'], key=lambda q: -len(q['p']))[:2]
    foot = np.array(o.F.fit['neck']); axis = unit(np.subtract(o.F.fit['skull'], foot)); K_ = 96
    Q = band['p'].reshape(-1, K_, 3); QR = band['r'].reshape(-1, K_, 3); QW = band['w'].reshape(-1, K_, W.shape[1]); mid = Q[2].mean(0)
    # Column 0 is in front, the others go round towards z > 0.
    front = int(np.argmax(QR[2][:, 0])); order = (front + np.arange(K_) * (1 if QR[2][(front + 8) % K_, 2] > QR[2][front, 2] else -1)) % K_; Q, QR, QW = Q[:, order], QR[:, order], QW[:, order]
    # The edge of the coat from the lowest point in front round the neck, one point for each column.
    f = b['f']; e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); nb = collections.defaultdict(list)
    for a, d in u[c == 1]:
        nb[a].append(d); nb[d].append(a)
    s = min((a for a in nb if r[a, 1] > o.F.fit['front'][1] - .02 and r[a, 0] > .05 and abs(r[a, 2]) < .05), key=lambda a: r[a, 1] + .2 * abs(r[a, 2] + .004)); way, seen = [s], {s}
    while True:
        n_ = [x for x in nb[way[-1]] if x not in seen]
        if not n_:
            break
        way.append(n_[0]); seen.add(n_[0])
    way = np.array(way); way = way if r[way[4], 2] > r[way[-4], 2] else np.r_[way[:1], way[:0:-1]]
    x = np.vstack([p[way], p[way[:1]]]); at = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; at /= at[-1]
    side = unit(np.cross(axis, unit(Q[2][0] - mid))); ahead = np.cross(side, axis); side = side if (Q[2][K_ // 4] - mid) @ side > 0 else -side
    az = np.unwrap(np.arctan2((x - mid) @ side, (x - mid) @ ahead)); az = np.maximum.accumulate((az - az[0]) / (az[-1] - az[0])); key = .5 * az + .5 * at; key = key + np.arange(len(key)) * 1e-7; key /= key[-1]
    col = np.arange(K_) / K_; take = lambda a: np.stack([np.interp(col, key, a[np.r_[way, way[:1]], j]) for j in range(a.shape[1])], 1)
    E = take(p); ring = lambda a, n: [a := .5 * a + .25 * (np.roll(a, 1, 0) + np.roll(a, -1, 0)) for _ in range(n)][-1]; E = ring(E, 6)
    tan = unit(np.roll(E, -1, 0) - np.roll(E, 1, 0)); nor = cloth.near(E)[1]; out = unit(ring(np.cross(tan, nor), 10)); out = out if ((E - mid) * out).sum() > 0 else -out
    # The coat ends below the yoke. The last channel says how near the edge a point is, up to .2, and
    # home-jacket.ts cuts there. A show coat does not mind it.
    near = cKDTree(p[way]).query(p)[0]; gone = near < .0165; b['c'][:, 3] = .2 * np.clip(1 - near / .035, 0, 1)
    # From the coat, 31 mm outside its edge, over the edge and up to the neck.
    # It walks there over the cloth in small steps, because the shoulder is round.
    walk, x, go = [E], E, out
    for _ in range(16):
        c, n, *_ = cloth.near(x + go * .002); c = .7 * c + .3 * ring(c, 2); go = unit(c - x); go = unit(ring(go, 2)); walk.append(c); x = c
    def lay(d, lift):
        k = d / .002; j = int(k); c, n, _, i, w = cloth.near(walk[j] * (1 - k + j) + walk[j + 1] * (k - j)); return c + unit(ring(n, 3)) * lift, cloth.mix(r, i, w), cloth.mix(W, i, w)
    # It begins flush with the cloth and lies on it for as long as there is cloth, so no edge crosses the chest.
    low = [lay(*q) for q in ((.0310, .0000), (.0275, .0003), (.0240, .0005), (.0212, .0006), (.0186, .0006), (.0160, .0007))]; flush = len(low)
    radial = Q[3] - mid; radial = unit(radial - (radial @ axis)[:, None] * axis); base = Q[1] + radial * .0045 - axis * .001
    # Behind and beside the neck the coat reaches higher than the foot of the shirt's collar. There this one begins higher too.
    sill = (E - mid) @ axis; sill = np.max([np.roll(sill, k) for k in range(-4, 5)], 0); sill = ring(sill[:, None], 24)[:, 0] + .0050
    # A point that has to go up slides along the collar, which leans in towards the neck.
    seat = [base] + [Q[k] + radial * off + axis * up for k, off, up in ((1, .0045, -.001), (2, .0047, .0), (3, .0050, .001), (4, .0056, .003), (5, .0064, .006))]
    h = np.stack([(q - mid) @ axis for q in seat]); h = np.maximum.accumulate(h + np.arange(6)[:, None] * 1e-6, 0); k = np.arange(6)[:, None]; to = sill + .0012 * k; to = np.minimum(.5 * (h + to + np.sqrt((to - h) ** 2 + 4e-6)), h[5] - (5 - k) * .0008)
    seat = np.stack([[[np.interp(to[i, j], h[:, j], [q[j, x] for q in seat]) for x in range(3)] for j in range(K_)] for i in range(6)]); base = seat[0]
    M = 14; t = np.linspace(0, 1, M + 2)[1:-1]; rows = list(low); a, ar, aw = low[-1]
    blend = lambda A, B, k: A * (1 - k) + B * k
    for k in t:
        q = k * k * (3 - 2 * k); rows.append((blend(a, base, k), blend(ar, QR[1], k), blend(aw, QW[1], q)))
    first = len(rows); high = np.linalg.norm(Q[5] - Q[2], axis=1).mean()
    rows += [(seat[k], QR[k], QW[k]) for k in range(1, 6)]
    for row, off, up in ((6, .0062, .0072), (7, .0046, .0076), (8, .0034, .0062), (9, .0030, .001), (3, .0030, .000)):
        rows.append((Q[row] + radial * off + axis * up, QR[row], QW[row]))
    P, R_, W_ = (np.stack([q[j] for q in rows]) for j in range(3)); fixed = np.zeros(len(P), bool); fixed[:flush] = True; fixed[first:] = True; whole = Surface(p, b['f'][~gone[b['f']].all(1)]); free = np.where(~fixed)[0]
    def lap(X):
        Y = np.zeros_like(X); Y[1:-1] = .25 * (X[2:] + X[:-2]) + .25 * (np.roll(X, 1, 1) + np.roll(X, -1, 1))[1:-1] - X[1:-1]; return Y
    # The yoke is taut like a skin between the coat and the foot of the collar, and rests on the coat where it meets it.
    def rest(X, by):
        q = X.reshape(-1, 3); c, n, d, *_ = whole.near(q); near = (np.linalg.norm(q - c - d[:, None] * n, axis=1) < .002) & (np.abs(d) < .03); return (q + n * np.where(near, np.clip(by - d, 0, .012), 0)[:, None]).reshape(X.shape)
    for i in range(600):
        Y = .42 * (P[2:] + P[:-2]) + .08 * (np.roll(P, 1, 1) + np.roll(P, -1, 1))[1:-1]; P[free] = Y[free - 1]
        if i % 20 == 19:
            P[free] = rest(P[free], .0009)
    # Its seam at the foot of the collar is a little round, and it leaves the coat in one line.
    for bend, times in ((np.arange(first - 4, first + 2), 24), (np.arange(flush, flush + 7), 60)):
        for i in range(times):
            P[bend] -= .42 * lap(lap(P))[bend]
    P[free] = rest(P[free], .0008)
    for i in range(6):
        P[free] += .5 * lap(P)[free]
    n = len(P); P, R_, W_ = (np.concatenate([a, a[:, :1]], 1) for a in (P, R_, W_)); L = np.vstack([np.zeros((1, K_ + 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=-1), axis=0)]); L = np.repeat(L.mean(1)[:, None], K_ + 1, 1)
    top = L[first + 5]; ed = np.where(np.arange(n)[:, None] < first + 6, np.abs(top - L), 0); g = grid(n, K_ + 1); q = P.reshape(-1, 3); m = np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]); mask = g[:, 0] // (K_ + 1) < first + 4
    if (m[mask] * (q[g[mask]].mean(1) - mid)).sum() < 0:
        g = g[:, ::-1]
    N = normals(q, g).reshape(n, K_ + 1, 3); N[:, 0] = N[:, -1] = unit(N[:, 0] + N[:, -1])
    # Where it lies on the coat it takes the light like the coat.
    like = np.clip((flush + 5 - np.arange(n)) / 6, 0, 1)[:, None, None]; like = like * like * (3 - 2 * like); N = unit(N * (1 - like) + like * cloth.near(q)[1].reshape(n, K_ + 1, 3))
    U = np.repeat((np.arange(K_ + 1) / K_ * .42)[None], n, 0)                                # the last channel is 1 on the collar and 0 on the yoke
    o.parts['stand'] = []; o.add('stand', q, g, W_.reshape(len(q), -1), np.stack([U, L], -1).reshape(-1, 2), R_.reshape(-1, 3), np.stack([np.clip(ed / .1, 0, 1), 0 * U + .2, 0 * U + 1, 0 * U + (np.arange(n) >= first)[:, None]], -1).reshape(-1, 4), n=N.reshape(-1, 3))
    # At home nobody wears the collar, the lapels and the shirt it covers: they throw no shade on it.
    away = {k: o.parts[k] for k in ('collar', 'linen', 'tails', 'vest', 'badge')}; wool = o.parts['wool']; o.parts.update({k: [] for k in away}); o.parts['wool'] = [q for q in wool if q['c'][:, 3].max() < .25]
    was = wool[0]['c'][:, 2].copy(); o.crook = (); o.shade(o.parts['stand'] + [b])
    # Under the collar of the show coat and under the flag the cloth was dark. Without them one sees it.
    d = cKDTree(p[way]).query(p)[0]; t = np.clip((.075 - d) / .02, 0, 1) * (W[:, [i for i in range(W.shape[1]) if i in SLEEVE]].sum(1) < .5); flag = cKDTree(np.vstack([q['p'] for q in away['badge']])).query(p)[0]; t = np.maximum(t, np.clip((.030 - flag) / .012, 0, 1)); b['c'][:, 2] = was + np.maximum(b['c'][:, 2] * .9 - was, 0) * t; q_ = o.parts['stand'][0]['c']; q_[:, 2] = .3 + .7 * q_[:, 2]; _, _, _, i, w = cloth.near(P[0]); q_[:, 2] = (q_[:, 2].reshape(n, -1) * (1 - like[..., 0]) + like[..., 0] * cloth.mix(b['c'][:, 2:3], i, w)[None, :, 0]).ravel(); o.parts.update(away); o.parts['wool'] = wool
    return []

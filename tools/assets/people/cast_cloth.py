"""Clothes for the people of the career, cut as solids and not as sheets.

The wardrobe of the public is made of thin sheets that lie inside each other. Squeezed
under a second layer they came through as shards. Here every garment is a body of its
own: the distance to the skin is known at every point of a grid, a sweater is all that
lies between one distance and the next, a cut is a plane or a curve through it, and every
edge is round and as thick as the cloth. A layer that starts further out than another can
never lie below it. Folds are part of the solid.

Everything is in metres in the frame of the resting body: x ahead, y up, z to its right.
"""
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter, map_coordinates, zoom
from scipy.spatial import cKDTree
from crowd import noise, unit
from human import normals

ramp = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
ridge = lambda n: 1 - 2.1 * np.abs(n)                    # a fold is round on top and narrow below


class Room:
    """How far every point around the trunk and the arms is from the skin, with the hollows
    between breasts, shoulder blades and under the arms spanned as cloth spans them."""
    def __init__(z, p, low=-.16, span=.030, h=.006, keep=None):
        lib = p.lib; z.p, z.h = p, h; f = lib.faces[lib.group == 'body']; tri = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); own = np.unique(f); n = normals(p.h.v, tri)
        names = np.array(lib.bones); is_ = lambda *b: np.array([x.startswith(b) for x in names]); arm = lib.W[:, is_('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')].sum(1); z.arm = arm
        a, b = [], []                                      # corners, middles and the middles of the edges
        for w in ((1, 0, 0), (1/3, 1/3, 1/3), (.5, .5, 0), (0, .5, .5), (.5, 0, .5)): a.append(np.einsum('ijk,j->ik', p.h.v[tri], w)); b.append(np.einsum('ijk,j->ik', n[tri], w))
        P, N, A = np.vstack(a), np.vstack(b), np.concatenate([arm[tri].mean(1)] * 5); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
        hi = p.rest['neck_01'][1] + .17; on_ = (P[:, 1] > low - .10) & (P[:, 1] < hi + .1); P, N, A = P[on_], N[on_], A[on_]; wide = abs(p.rest['hand_l'][2]) + .06
        z.lo = np.array([-.24, low, -wide]); z.n = np.ceil((np.array([.32, hi, wide]) - z.lo) / h).astype(int) + 1; g = np.stack(np.meshgrid(*[z.lo[i] + h * np.arange(z.n[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
        import os, zlib
        store = f'{keep}/room-{zlib.crc32(np.round(p.h.v, 6).tobytes()):08x}.npz' if keep is not None and isinstance(keep, str) else None
        top = int((p.rest['neck_01'][1] + .085 - z.lo[1]) / h); zs = abs(p.rest['upperarm_l'][2]); from scipy.ndimage import label
        def far(keep, trunk=None):
            """Near the skin its own slope tells inside from outside. Further away that would guess, so there the outside is what can be reached from outside."""
            t = cKDTree(P[keep]); d, j = t.query(g, k=6, distance_upper_bound=.16, workers=2); ok = np.isfinite(d); j = np.where(ok, j, 0); w = np.where(ok, 1 / (d + .0015) ** 3, 0); s = ((g[:, None] - P[keep][j]) * N[keep][j]).sum(2); s = (s * w).sum(1) / np.maximum(w.sum(1), 1e-9); d0 = np.where(ok[:, 0], d[:, 0], .16); s, d0 = s.reshape(z.n), d0.reshape(z.n)
            if trunk is None: free = ~((d0 < .014) & (s < 0))[:, :top]; lab, _ = label(free); inside = s < 0; inside[:, :top] = lab != lab[0, -1, 0]; z.inside = inside
            else: inside = z.inside & (abs(g[:, 2]).reshape(z.n) < zs + .02)
            deep = d0 > .010; return np.where(deep, np.where(inside, -d0, d0), np.where(s < 0, -np.minimum(d0, -s * 1.2 + .001), np.minimum(np.maximum(s, .75 * d0), d0)))
        def spanned(q, r):
            q = gaussian_filter(q, 1.0); inside = edt(q < r) * h - h / 2; c = np.where(q < r, r - inside, q); c = gaussian_filter(c, 2.0); return smin(gaussian_filter(q, 1.8) - .0005, c, .006)
        if store and os.path.exists(store): q = np.load(store); z.all, z.trunk = q['all'], q['trunk']
        else:
            z.all = spanned(far(np.ones(len(P), bool)), span * .62).astype('f4'); z.trunk = spanned(far(A < .5, True), span).astype('f4')
            if store: np.savez(store, all=z.all, trunk=z.trunk)
        z.tree = cKDTree(p.h.v[own]); z.own = own
        z.axes = {s: (p.rest['upperarm_' + s], p.rest['lowerarm_' + s], p.rest['hand_' + s]) for s in 'lr'}

    def of(z, grid, q): return map_coordinates(grid, ((q - z.lo) / z.h).T, order=1, mode='nearest')

    def along(z, q):
        """The arm nearest to each point: how far down the upper and the lower arm, how far out, the angle round it, and which."""
        out = [np.full(len(q), 9.) for _ in range(3)]; ang = np.zeros(len(q)); left = q[:, 2] < 0
        for s in 'lr':
            a, e, w = z.axes[s]; m = left == (s == 'l'); r = q[m]; d1, d2 = unit(e - a), unit(w - e); t1, t2 = (r - a) @ d1, (r - e) @ d2; L1, L2 = np.linalg.norm(e - a), np.linalg.norm(w - e); up = t2 < 0; c = np.where(up[:, None], a + np.outer(np.clip(t1, 0, L1), d1), e + np.outer(np.clip(t2, 0, 1.3 * L2), d2)); v = r - c
            out[0][m] = t1 / L1; out[1][m] = t2 / L2; out[2][m] = np.linalg.norm(v, axis=1); x = unit(np.cross(d1, [0, 1, 0.])); y = np.cross(d1, x); ang[m] = np.arctan2(v @ y, v @ x)
        return *out, ang

    def weights(z, v, soft=14, side=None):
        """The bones that move the cloth: those of the skin below, evened out over a hand's breadth, so that all layers move as one."""
        W = z.p.lib.W[z.own]; d, j = z.tree.query(v, k=10); w = 1 / (d + .006) ** 2; w /= w.sum(1, keepdims=True); W = (W[j] * w[..., None]).sum(1); t = cKDTree(v); _, k = t.query(v, k=16)
        for _ in range(soft): W = W[k].mean(1)
        return W / W.sum(1, keepdims=True)

    def folds(z, q, body=.0030, sleeve=.0050, seed=0, sag=.11):
        """Cloth hangs from the shoulder, is pressed together over the belt and in the crook of the arm."""
        t1, t2, r, a = z.along(q); warp = np.stack([noise(q * 8, seed + 1), noise(q * 8, seed + 2), noise(q * 8, seed + 3)], 1); n1 = z.p.rest['neck_01'][1]
        on = ramp(r, .115, .085) * ramp(t1, .10, .35); s_ = .30 * np.clip(t1, 0, 1) + .26 * np.clip(t2, 0, 2); crook = np.exp(-((s_ - .30) / .055) ** 2); low = ramp(s_, .34, .46)
        s = s_; ring_ = ridge(noise(np.stack([s * 36 + warp[:, 0] * .9, np.cos(a) * 1.15 + warp[:, 1] * .3, np.sin(a) * 1.15 + 3 * (q[:, 2] > 0)], 1), seed + 4)); spiral = ridge(noise(np.stack([s * 20 + .55 * a + warp[:, 1], np.cos(a) * .9, np.sin(a) * .9 + 5 * (q[:, 2] > 0)], 1), seed + 5))
        S = sleeve * ((.25 + .95 * crook + .55 * low) * ring_ + .42 * spiral)
        u = q + warp * .022; belt = np.exp(-((q[:, 1] - sag) / .075) ** 2); lying = ridge(noise(u * [13, 40, 13], seed + 6)); hang = ridge(noise(u * [30, 9, 30], seed + 7)); pull = ridge(noise(np.stack([u[:, 0] * 14, u[:, 1] * 24 + abs(u[:, 2]) * 22, u[:, 2] * 10], 1), seed + 8)); chest = np.exp(-((q[:, 1] - (n1 - .20)) / .10) ** 2) * ramp(abs(q[:, 2]), .05, .13)
        return on * S + (1 - on) * body * (.95 * belt * lying + .55 * (1 - belt) * hang + .75 * chest * pull + .25 * noise(q * 19, seed + 9))


def nets(room, field, lo, hi, h=.005):
    """The surface where the field is nought: one vertex in each cell it crosses, then drawn exactly onto it."""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); H = 3 * h; m = np.ceil((hi - lo) / H).astype(int) + 1; c = np.stack(np.meshgrid(*[lo[i] + H * np.arange(m[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3); C = field(c).reshape(m)
    n = (m - 1) * 3 + 1; F = zoom(C, n / m, order=1, grid_mode=False, mode='nearest'); idx = np.nonzero(abs(F) < 2.4 * H); q = lo + h * np.stack(idx, 1); F[idx] = np.concatenate([field(q[i:i + 400000]) for i in range(0, len(q), 400000)])
    s = F < 0; F[0], F[-1], F[:, 0], F[:, -1], F[:, :, 0], F[:, :, -1] = (np.maximum(a, 1e-4) for a in (F[0], F[-1], F[:, 0], F[:, -1], F[:, :, 0], F[:, :, -1])); s = F < 0
    k = np.stack(np.meshgrid(*[[0, 1]] * 3, indexing='ij'), -1).reshape(-1, 3); cut = lambda a: tuple(slice(o, a.shape[i] - 1 + o) for i, o in enumerate(0 * k[0])); tot = sum(s[tuple(slice(o[i], n[i] - 1 + o[i]) for i in range(3))].astype('i1') for o in k); live = (tot > 0) & (tot < 8); cells = np.stack(np.nonzero(live), 1); name = np.full(n - 1, -1); name[live] = np.arange(len(cells)); at, many = np.zeros((len(cells), 3)), np.zeros(len(cells))
    for a in range(8):
        for ax in range(3):
            if k[a][ax]: continue
            b = k[a].copy(); b[ax] = 1; p, q = cells + k[a], cells + b; fp, fq = F[tuple(p.T)], F[tuple(q.T)]; x = (fp < 0) != (fq < 0); t = fp[x] / (fp[x] - fq[x]); at[x] += p[x] + np.outer(t, b - k[a]); many[x] += 1
    v = lo + h * at / many[:, None]; tris = []
    for ax in range(3):
        o1, o2 = [e for e in range(3) if e != ax]; g = np.nonzero(np.diff(s.astype('i1'), axis=ax)); g = np.stack(g, 1); g = g[(g[:, o1] > 0) & (g[:, o2] > 0) & (g[:, o1] < n[o1] - 1) & (g[:, o2] < n[o2] - 1)]; e1, e2 = np.eye(3, dtype=int)[o1], np.eye(3, dtype=int)[o2]; a, b, c_, d = (name[tuple((g - x).T)] for x in (0 * e1, e1, e1 + e2, e2)); up = s[tuple(g.T)] ^ (ax == 1); quad = np.stack([a, b, c_, d], 1); quad[~up] = quad[~up][:, ::-1]; tris += [quad[:, [0, 1, 2]], quad[:, [0, 2, 3]]]
    f = np.concatenate(tris); f = f[(f >= 0).all(1)]; e = .0012
    for _ in range(2):
        g = np.stack([(field(v + d) - field(v - d)) / (2 * e) for d in np.eye(3) * e], 1); l = (g * g).sum(1); step = field(v)[:, None] * g / np.maximum(l, .15)[:, None]; v = v - step * np.minimum(1, .5 * h / np.maximum(np.linalg.norm(step, axis=1, keepdims=True), 1e-9))
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=len(v))[:, None]
    for w in (.35, -.36): v = v + w * (np.stack([np.bincount(e[:, 0], v[e[:, 1], i], len(v)) for i in range(3)], 1) / np.maximum(deg, 1) - v)
    n_ = normals(v, f); g = np.stack([(field(v + d) - field(v - d)) for d in np.eye(3) * .002], 1)
    if (n_ * g).sum(1).mean() < 0: f = f[:, ::-1]
    return v, f


def worn(p, room, name, v, f, W=None, **k):
    t = np.ones((4, 4, 4), 'f4'); t[..., :3] = .5; q = dict(v=v, f=f, uv=np.zeros((len(f), 3, 2)), W=room.weights(v) if W is None else W, tex=t, mask=0., solid=False, alpha=False, fold=0., quilt=0., name=name, **k); q['out'] = normals(v, f); return q


def capsule(q, a, b, r0, r1):
    d = b - a; t = np.clip((q - a) @ d / (d @ d), 0, 1); return np.linalg.norm(q - a - np.outer(t, d), axis=1) - (r0 + (r1 - r0) * t)


# Tomek ------------------------------------------------------------------------
def tomek(p, room):
    n1 = p.rest['neck_01']; B = lambda q: room.of(room.all, q); T = lambda q: room.of(room.trunk, q); low = -.085; out = []; zs = abs(p.rest['upperarm_l'][2])
    # The vest: where its armhole runs, and how far it stands open.
    hole = lambda q: abs(q[:, 2]) - (zs - .036 + .012 * ramp(q[:, 1], n1[1] - .20, n1[1] - .10) + .20 * ramp(q[:, 1], n1[1] - .235, n1[1] - .335))
    gap = lambda y: .036 + .020 * ramp(y, n1[1] - .20, n1[1] + .02) + .026 * ramp(y, .10, -.06); hem = -.045
    under = lambda q: ramp(hole(q), .010, -.012) * ramp(q[:, 1], hem - .01, hem + .03)          # what the vest covers
    cuffs = {'l': .30, 'r': .36}
    def sweater(q):
        t1, t2, r, a = room.along(q); left = q[:, 2] < 0; cut = np.where(left, cuffs['l'], cuffs['r']); w = noise(np.stack([np.cos(a) * 1.3, np.sin(a) * 1.3, 3. * left], 1), 41); c = t2 - cut - .030 * w
        cover = under(q); off = .0125 + .0050 * ramp(q[:, 1], .16, .02) * ramp(q[:, 1], low + .03, low + .075) - .0025 * cover; rib = ramp(q[:, 1], low + .058, low + .050) * (r > .11); off = off - .0050 * rib
        roll = ramp(c, -.215, -.195) ; seam = np.exp(-((c + .100) / .014) ** 2); arm = (r < .12) & (t1 > .5); off = off + arm * (.0085 * roll - .0050 * seam * roll + .0025 * ramp(c, -.10, -.04)); f = B(q) - off - room.folds(q, seed=11) * (1 - .75 * cover) * (1 - .55 * roll * arm)
        f = smax(f, np.where(arm, c * .24, -1.), .007); f = smax(f, low + .004 * noise(q * 7, 42) - q[:, 1], .007)
        # A flat neckline inside the hood, and the hood itself: a thick roll that lies round the neck and hangs down behind.
        f = smax(f, q[:, 1] - (n1[1] + .012 - .55 * (q[:, 0] - n1[0])), .006); s = abs(q[:, 2]); k = np.stack([q[:, 0], q[:, 1], s], 1) + .010 * np.stack([noise(q * 16, 43), noise(q * 16, 44), noise(q * 16, 45)], 1)
        path = [np.array(x) for x in ((n1[0] + .094, n1[1] - .086, .009), (n1[0] + .084, n1[1] - .036, .036), (n1[0] + .036, n1[1] + .018, .072), (n1[0] - .030, n1[1] + .050, .080), (n1[0] - .076, n1[1] + .046, .042), (n1[0] - .090, n1[1] + .036, .0))]; rad = (.0095, .0135, .0200, .0270, .0310, .0320)
        hood = capsule(k, path[0], path[1], rad[0], rad[1])
        for i in range(1, 5): hood = smin(hood, capsule(k, path[i], path[i + 1], rad[i], rad[i + 1]), .012)
        bag = (np.linalg.norm((k - [n1[0] - .108, n1[1] - .040, 0]) / [.058, .098, .118], axis=1) - 1) * .056; hood = smin(hood, bag, .030); back = ramp(-q[:, 0], .050 - n1[0], .085 - n1[0])
        # Double cloth, so it is round; one fold hangs across it from side to side, and its opening is an edge above that.
        sagging = lambda y0, deep: q[:, 1] - (n1[1] + y0 + deep * s * s); hood = hood + back * np.exp(-(s / .080) ** 6) * (.0055 * np.exp(-(sagging(-.032, 4.2) / .0070) ** 2) - .0030 * np.exp(-(sagging(-.056, 3.8) / .018) ** 2) - .0012 * noise(q * 26, 47))
        hood = hood - .0052 * ridge(noise(np.stack([k[:, 0] * 22, (q[:, 1] + .7 * k[:, 2]) * 30, k[:, 2] * 12], 1), 46)) * ramp(-q[:, 0], -.09, .02) * (1 - .88 * back) - .0016 * ridge(noise(q * 34, 47)) * (1 - back)
        return smin(f, hood, .009)
    lo, hi = [-.21, low - .02, -.50], [.26, n1[1] + .11, .50]; v, f = nets(room, sweater, lo, hi); out.append(worn(p, room, 'hoodie', v, f))
    def shirt(q):
        neck = q[:, 1] - (n1[1] + .024 - .62 * (q[:, 0] - n1[0])); return smax(smax(B(q) - .0078 - .0036 * ramp(neck, -.019, -.0165) - .0008 * ridge(noise(q * [30, 18, 30], 48)), neck, .0025), n1[1] - .14 - q[:, 1], .003)
    v, f = nets(room, shirt, [-.13, n1[1] - .15, -.13], [.18, n1[1] + .08, .13], .0035); out.append(worn(p, room, 'tshirt', v, f))
    def quilt(q):
        y = q[:, 1] + .010 * abs(q[:, 2]) + .0045 * noise(q * 9, 51); band = np.sqrt(np.abs(np.sin(np.pi * y / .068)) + .004); front = ramp(q[:, 0], .0, .06); edge = np.minimum(-hole(q), np.where(front > 0, abs(q[:, 2]) - gap(q[:, 1]), 1.)); return band * ramp(edge, .004, .030) * ramp(q[:, 1], hem + .004, hem + .03) * ramp(q[:, 1], n1[1] + .055, n1[1] + .02), band
    def vest(q):
        skin_ = smin(T(q), np.maximum(B(q), hole(q) - .012), .012); band, _ = quilt(q); neck = np.hypot(q[:, 0] - n1[0] + .006, q[:, 2]); pull = ridge(noise(np.stack([q[:, 0] * 30, q[:, 1] * 11, q[:, 2] * 30], 1), 52)); puck = noise(q * [70, 22, 70], 53)
        outer = skin_ - .0205 - .0150 * band * (1 + .22 * pull + .16 * noise(q * 16, 54)) - .0016 * puck * band - .006 * ramp(q[:, 1], .10, -.03); shell = smax(outer, -(skin_ - .0125), .003)
        shell = smax(shell, hole(q), .007); shell = smax(shell, hem - .006 * noise(q * 6, 55) - q[:, 1], .006); shell = smax(shell, np.where(q[:, 0] > .02, gap(q[:, 1]) - abs(q[:, 2]), -1.), .006)
        # The collar stands under the hood and ends at the throat.
        return smax(shell, q[:, 1] - (n1[1] + .020 - .60 * ramp(q[:, 0], .0, .12) * .075), .006)
    v, f = nets(room, vest, [-.20, hem - .03, -.27], [.24, n1[1] + .07, .27], .0045); q = worn(p, room, 'padded vest', v, f); q.update(hole=hole, gap=gap, band=quilt, hem=hem); out.append(q); return out


# Hanneke ----------------------------------------------------------------------
def hanneke(p, room):
    n1 = p.rest['neck_01']; B = lambda q: room.of(room.all, q); hem = -.125; out = []
    gap = lambda y: .004 + .034 * ramp(y, n1[1] - .24, n1[1] - .02) + .030 * ramp(y, .02, -.12)
    def shirt(q):
        s = abs(q[:, 2]); neck = q[:, 1] - (n1[1] + .038 - .60 * (q[:, 0] - n1[0])); f = B(q) - .0055 - .0016 * ridge(noise(q * [28, 14, 28], 61)); f = smax(f, neck, .003)
        # The collar: a band that stands, and a leaf that falls over it, open at the throat.
        r = B(q); c = q[:, 1] - (n1[1] + .055 - .62 * (q[:, 0] - n1[0])); away = np.hypot(q[:, 0] - n1[0], q[:, 2]); leaf = smax(smax(np.abs(r - .0125 - .35 * np.maximum(0, -c)) - .0024, c, .002), away - .084 - .034 * ramp(q[:, 0], .03, .09), .002); leaf = smax(leaf, np.where(q[:, 0] > n1[0] + .02, .010 + .55 * np.maximum(0, -c) - s, -1.), .002); f = smin(f, leaf, .003); f = smax(f, np.where(q[:, 0] > n1[0] + .02, .50 * (q[:, 1] - n1[1] + .050) - s, -1.), .008); return smax(f, .05 - q[:, 1], .003)
    v, f = nets(room, shirt, [-.13, .04, -.15], [.20, n1[1] + .10, .15], .0035); out.append(worn(p, room, 'shirt', v, f))
    def coat(q):
        t1, t2, r, a = room.along(q); arm = (r < .11) & (t1 > .5); s = abs(q[:, 2]); base = B(q); off = .0195 + .010 * ramp(q[:, 1], .16, -.06) + .003 * arm * ramp(t2, .3, .9) - .0095 * ramp(r, .12, .09) * ramp(t1, -.15, .25) * ramp(t2, .1, -.3); fold = room.folds(q, .0042, .0050, 21, .06); f = base - off - fold; f = smax(f, -(base - off + .0085 - .5 * fold), .003)
        f = smax(f, np.where(arm, (t2 - .97 + .02 * np.cos(a)) * .24, -1.), .006); f = smax(f, hem + .005 * noise(q * 6, 62) - q[:, 1], .006); f = smax(f, np.where(q[:, 0] > .02, gap(q[:, 1]) + .003 * noise(q * [0, 20, 0], 63) - s, -1.), .006); f = smax(f, q[:, 1] - (n1[1] + .026 - .50 * (q[:, 0] - n1[0])), .005)
        # Two pockets with flaps, and the storm flap over the zip.
        for sg in (-1, 1):
            w, y = (q[:, 2] - sg * .088), q[:, 1] - .005 + .10 * (abs(q[:, 2]) - .088); d = np.maximum(np.maximum(abs(w) - .058, abs(y + .055) - .062), -q[:, 0]); f = np.where(d < .02, smin(f, smax(base - off - fold - .0050, d, .004), .003), f); d = np.maximum(np.maximum(abs(w) - .061, abs(y - .000) - .024), -q[:, 0]); f = np.where(d < .02, smin(f, smax(base - off - fold - .0100, d, .003), .002), f)
        # The corduroy collar lies down over the shoulders.
        c = q[:, 1] - (n1[1] + .058 - .66 * (q[:, 0] - n1[0])); stand = .016 + .30 * np.maximum(0, -c) * ramp(-c, 0., .05); away = np.hypot(q[:, 0] - n1[0], q[:, 2]); leaf = smax(smax(smax(base - stand - .0140, .0135 - base, .003), c, .007), away - .104 - .030 * ramp(q[:, 0], .03, .10), .005); leaf = smax(leaf, np.where(q[:, 0] > n1[0] + .02, .018 + .42 * np.maximum(0, -c) - s, -1.), .005); return smin(f, leaf, .003)
    v, f = nets(room, coat, [-.21, hem - .02, -.52], [.24, n1[1] + .12, .52]); q = worn(p, room, 'wax jacket', v, f); q.update(gap=gap, hem=hem, collar=lambda q: (q[:, 1] - (n1[1] + .058 - .66 * (q[:, 0] - n1[0])))); out.append(q); return out


# Philippa ---------------------------------------------------------------------
def philippa(p, room):
    n1 = p.rest['neck_01']; B = lambda q: room.of(room.all, q); hem = -.66; out = []; hip = p.h.v[room.own]; hip = hip[abs(hip[:, 1] + .02) < .03]; hip = hip[abs(hip[:, 2]) < .25]; cx, a0, b0 = (hip[:, 0].max() + hip[:, 0].min()) / 2, np.ptp(hip[:, 0]) / 2, np.ptp(hip[:, 2]) / 2
    gap = lambda y: .014 + .058 * ramp(y, n1[1] - .34, n1[1] - .04) + .050 * ramp(y, .05, -.55); lap = lambda y: .058 + .072 * ramp(y, .16, n1[1] - .12) - .050 * ramp(y, n1[1] - .10, n1[1] + .01)
    def knit(q):
        neck = q[:, 1] - (n1[1] + .020 - .60 * (q[:, 0] - n1[0])); return smax(smax(B(q) - .0085 - .0022 * ridge(noise(q * [24, 12, 24], 71)), neck, .004), -.03 - q[:, 1], .003)
    v, f = nets(room, knit, [-.15, -.05, -.16], [.22, n1[1] + .08, .16], .0045); out.append(worn(p, room, 'jumper', v, f))
    def coat(q):
        t1, t2, r, a = room.along(q); y = q[:, 1]; arm = (r < .12) & (t1 > .5) & (y > -.10); s = abs(q[:, 2]); down = np.maximum(0, .02 - y); an = np.arctan2(q[:, 2] / (b0 + .03), (q[:, 0] - cx) / (a0 + .03)); wave = .010 * ramp(down, .05, .5) * np.cos(an * 7 + .8 * np.sin(an * 3)); A_, B_ = a0 + .026 + .080 * down, b0 + .014 + .078 * down
        skirt = (np.hypot((q[:, 0] - cx) / A_, q[:, 2] / B_) - 1) * np.minimum(A_, B_) - wave; low_ = ramp(y, .07, -.09); base = B(q) * (1 - low_) + skirt * low_; off = .0205 + .005 * ramp(y, .20, .0) + .004 * arm * ramp(t2, .1, .9) - .0045 * ramp(r, .12, .09) * ramp(t1, -.15, .25) * ramp(t2, .1, -.3); fold = room.folds(q, .0040, .0050, 31, .02) * np.where(y < -.02, .4, 1.)
        flat = base - off - fold; lapel = np.where(q[:, 0] > .0, smax(smax(s - lap(y) - .05 * ramp(y, n1[1] - .125, n1[1] - .105) * ramp(y, n1[1] - .075, n1[1] - .095), .17 - y, .01), y - n1[1] + .035, .01), .1); f = flat; near_ = lapel < .02; f = np.where(near_, smin(f, smax(flat - .0090, lapel, .005), .003), f)
        f = smax(f, -(base - off + .0105 - .5 * fold), .003); f = smax(f, np.where(arm, (t2 - .95 + .02 * np.cos(a)) * .25, -1.), .007); f = smax(f, hem - y, .007); f = smax(f, np.where(q[:, 0] > .0, gap(y) - s, -1.), .007); f = smax(f, y - (n1[1] + .022 - .50 * (q[:, 0] - n1[0])), .005)
        c = y - (n1[1] + .050 - .62 * (q[:, 0] - n1[0])); b_ = room.of(room.all, q); stand = .021 + .34 * np.maximum(0, -c) * ramp(-c, 0., .05); away = np.hypot(q[:, 0] - n1[0], q[:, 2]); leaf = smax(smax(smax(b_ - stand - .0165, .0140 - b_, .003), c, .008), away - .116 - .016 * ramp(q[:, 0], .0, .08), .007); leaf = smax(leaf, np.where(q[:, 0] > n1[0], .046 + .22 * np.maximum(0, -c) - s, -1.), .007); return smin(f, leaf, .004)
    v, f = nets(room, coat, [-.26, hem - .02, -.56], [.30, n1[1] + .12, .56], .006); W = room.weights(v)
    # A skirt goes with both legs: between them it belongs to both.
    bones = list(p.lib.bones); y = v[:, 1]; k = ramp(y, .04, -.10); right = ramp(v[:, 2], -.09, .09); hipshare = 1 - .80 * ramp(y, .03, -.30); knee = ramp(y, p.rest['calf_l'][1] + .07, p.rest['calf_l'][1] - .07); S = np.zeros_like(W); S[:, bones.index('pelvis')] = hipshare
    for s, w in (('l', 1 - right), ('r', right)): S[:, bones.index('thigh_' + s)] = (1 - hipshare) * w * (1 - knee); S[:, bones.index('calf_' + s)] = (1 - hipshare) * w * knee
    sleeve = room.along(v)[2] < .115; k = np.where(sleeve & (y > -.12) & (abs(v[:, 2]) > b0 + .045), 0, k); q = worn(p, room, 'camel coat', v, f, W * (1 - k[:, None]) + S * k[:, None]); q.update(gap=gap, hem=hem, lap=lap); out.append(q); return out


SEWN = dict(tomek=tomek, hanneke=hanneke, philippa=philippa)

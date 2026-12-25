"""Riding gloves: a hand modelled straight, closed round the rein by its own joints.

Five states of one hand, from flat to clenched, are kept as shapes over the same
vertices. The game moves between them (web/people/hands.ts). The knuckles of the base
mesh lie a finger's breadth too far forward, so the bones of the fingers are laid anew.
"""
import numpy as np
from human import about, axis, skin, normals, triangles

unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
ease = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
ramp = lambda x, a, b: ease((x - a) / (b - a))
STATES = ('flat', 'half', 'open', 'soft', 'hard')
# Flexion in degrees at knuckle, middle and end joint: index, middle, ring, little finger.
CURL = dict(flat=((9, 7, 5), (8, 6, 5), (9, 7, 5), (11, 8, 6)), half=((30, 40, 20), (28, 34, 18), (28, 34, 18), (30, 34, 18)),
            open=((56, 84, 40), (50, 66, 34), (44, 56, 30), (40, 50, 26)), soft=((66, 97, 46), (72, 97, 50), (74, 97, 52), (72, 92, 50)), hard=((74, 104, 58), (81, 104, 62), (84, 105, 64), (84, 101, 62)))
# The thumb at the rein: its tip over the middle joint of the first finger, behind it and out of the palm (metres), where its
# last part looks, and how far it is turned at the root (three ways) and bent at knuckle and end joint (radians).
THUMB = dict(open=(.0222, .005, -.002, (-.40, .74, .50), (0, .1, 0, .28, .60)), soft=(.0202, .007, -.002, (-.48, .68, .50), (0, .1, 0, .36, .80)),
             hard=(.0190, .008, -.002, (-.60, .62, .50), (0, .1, 0, .45, 1.)))
# How far a straight finger turns towards its neighbour, and how much of it in a fist.
CLOSE = (-1.5, -1., 9., 17.)
BACK = (1.68, 1.55, 1.62, 1.75)                              # the true knuckle behind the middle joint, in parts of the bone of the base
NAMES = ('thumb', 'index', 'middle', 'ring', 'pinky')


def loop(p, f, uv, fu, W):
    """One round of Loop's subdivision, corners of the pattern kept apart."""
    e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); o = np.r_[f[:, 2], f[:, 0], f[:, 1]]
    u, inv, n = np.unique(e, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); N = len(p)
    def points(a, smooth=True):
        s = np.zeros((len(u), a.shape[1])); np.add.at(s, inv, a[o]); mid = (a[u[:, 0]] + a[u[:, 1]]) / 2
        E = np.where((n == 2)[:, None], .75 * mid + .125 * s, mid)
        nb = np.zeros((N, a.shape[1])); c = np.zeros(N)
        for i, j in ((0, 1), (1, 0)):
            np.add.at(nb, u[:, i], a[u[:, j]]); np.add.at(c, u[:, i], 1)
        rim = np.zeros(N, bool); rim[u[n == 1]] = True; b = np.where(c == 3, 3 / 16, 3 / (8 * np.maximum(c, 1)))
        V = np.where(rim[:, None], a, a * (1 - c * b)[:, None] + nb * b[:, None])
        return np.vstack([V, E])
    k = len(f); a, b, c = N + inv[:k], N + inv[k:2 * k], N + inv[2 * k:]
    F = np.vstack([np.c_[f[:, 0], a, c], np.c_[a, f[:, 1], b], np.c_[c, b, f[:, 2]], np.c_[a, b, c]])
    eu = np.sort(np.vstack([fu[:, [0, 1]], fu[:, [1, 2]], fu[:, [2, 0]]]), 1); uu, iu = np.unique(eu, axis=0, return_inverse=True); iu = iu.ravel(); M = len(uv)
    a, b, c = M + iu[:k], M + iu[k:2 * k], M + iu[2 * k:]
    FU = np.vstack([np.c_[fu[:, 0], a, c], np.c_[a, fu[:, 1], b], np.c_[c, b, fu[:, 2]], np.c_[a, b, c]])
    return points(p), F, np.vstack([uv, (uv[uu[:, 0]] + uv[uu[:, 1]]) / 2]), FU, points(W)


def ring_of(n, f):
    from scipy.sparse import coo_matrix, diags
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); A.data[:] = 1
    return diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A


def frames(p, f, first):
    n = normals(p, f); t = p[first] - p; t = unit(t - n * (t * n).sum(1)[:, None]); return np.stack([t, np.cross(n, t), n], 2)


class Hand:
    """The straight hand of one side, x to the thumb, y along the fingers, z out of the palm."""
    def __init__(self, figure, s):
        L, h = figure.lib, figure.h; self.s = s; J = self.J = lambda n: h.joint(f'joint-{s}-{n}')
        f = lambda i, j: J(f'finger-{i}-{j}')
        self.H = J('hand'); y = unit(f(3, 1) - self.H); x = f(2, 1) - f(5, 1); x = unit(x - y * (x @ y)); z = figure.normal(s, y, x)
        self.M = np.stack([x, y, z], 1); self.turn = np.sign(np.linalg.det(self.M)); own = self.own = lambda p: (np.asarray(p) - self.H) @ self.M
        B = {b: i for i, b in enumerate(L.bones)}; fingers = [[B[f'{n}_0{q}_{s}'] for q in (1, 2, 3)] for n in NAMES]
        mine = [B['hand_' + s], B['lowerarm_' + s]] + sum(fingers, [])
        d = unit(self.H - J('elbow')); q = L.group == 'body'; far = (h.v - self.H) @ d
        ok = (L.W[:, mine].sum(1) > .5) & (far > -.062); use = q & ok[L.faces].all(1)
        tri, tu = triangles(L.faces[use]), triangles(L.ft[use]) if False else None
        # Both triangle lists must drop the same halves.
        F, U = L.faces[use], L.ft[use]; keep = F[:, 2] != F[:, 3]; tri = np.vstack([F[:, [0, 1, 2]], F[keep][:, [0, 2, 3]]]); tu = np.vstack([U[:, [0, 1, 2]], U[keep][:, [0, 2, 3]]])
        i, tri = np.unique(tri, return_inverse=True); tri = tri.reshape(-1, 3); j, tu = np.unique(tu, return_inverse=True); tu = tu.reshape(-1, 3)
        p, uv, W = own(h.v[i]), L.vt[j], L.W[i][:, mine]
        if np.einsum('i,i->', np.cross(p[tri[:, 1]] - p[tri[:, 0]], p[tri[:, 2]] - p[tri[:, 0]]).sum(1) * 0 + 1, np.ones(len(tri))) < 0: pass
        self.joint = np.array([[own(f(a, b)) for b in (1, 2, 3, 4)] for a in range(1, 6)])
        for a in range(4):                                     # the true knuckles
            k = self.joint[a + 1]; k[0] = k[1] + (k[0] - k[1]) * BACK[a]; k[0, 2] -= .0015
        # No nails under leather: the tips are rounded, then everything is given its thickness.
        A = ring_of(len(p), tri); tip = np.zeros(len(p))
        for a in range(5):
            e = self.joint[a, 3]; tip = np.maximum(tip, 1 - ramp(np.linalg.norm(p - e, axis=1), .009, .019))
        for i in range(60):                                    # smooth without shrinking
            p = p + ((.5, -.525)[i % 2] * (.25 + .75 * tip))[:, None] * (A @ p - p)
        p, tri, uv, tu, W = loop(p, tri, uv, tu, W); n = normals(p, tri)
        if (n * (p - [0, .06, .012])).sum(1).mean() < 0:
            tri, tu = tri[:, ::-1], tu[:, ::-1]; n = -n
        cuff = 1 - ramp(p[:, 1], -.030, .010); tip = np.max([1 - ramp(np.linalg.norm(p - self.joint[a, 3], axis=1), .004, .017) for a in range(5)], 0)
        slim = W[:, 2:].sum(1); slim = ramp(slim, .1, .9)
        p = p + n * (.0011 + .0019 * cuff + .0016 * slim + .0004 * tip)[:, None]
        # A thumb is broad at the nail and round at its end. The smoothing above leaves a point.
        k = self.joint[0]; d = unit(k[3] - k[2]); r = (p - k[2]) @ d / np.linalg.norm(k[3] - k[2]); n = normals(p, tri); n = n - np.outer(n @ d, d)
        p = p + n * (np.interp(r, (.1, .45, .8, 1., 1.12, 1.25), (0, .0006, .0017, .0021, .0014, 0)) * ramp(W[:, 4], .15, .8))[:, None]
        # The hem lies straight across the wrist.
        self.p, self.f, self.uv, self.fu, self.A = p, tri, uv, tu, ring_of(len(p), tri)
        self.W = self.weights(W); self.first = np.full(len(p), -1); r = self.A.tocsr(); self.first = r.indices[r.indptr[:-1]]
        # From the straight hand to its place in the riding pose, and the forearm behind it.
        self.place, self.arm = figure.mats_['hand_' + s], figure.mats_['lowerarm_' + s]

    def weights(self, W):
        """hand, forearm, then three bones for each finger."""
        p = self.p; share = np.stack([W[:, 2 + 3 * a:5 + 3 * a].sum(1) for a in range(5)], 1); palm = W[:, 0]
        near = []
        for a in range(1, 5):
            k = self.joint[a]; d = unit(k[1] - k[0]); r = p - k[0]; r = r - np.outer(r @ d, d); near.append(np.abs(r[:, 0]))
        soft = np.exp(-(np.array(near).T / .0075) ** 2) + 1e-9; soft /= soft.sum(1, keepdims=True)
        out = np.zeros((len(p), 17)); out[:, 1] = W[:, 1]
        thumb = W[:, 2:5]; out[:, 2:5] = thumb; rest = np.clip(1 - W[:, 1] - thumb.sum(1), 0, 1); used = 0
        fing = share[:, 1:]; part = fing + palm[:, None] * soft; part /= np.maximum(part.sum(1, keepdims=True), 1e-9)
        for a in range(1, 5):
            k = self.joint[a]; d1, d2, d3 = unit(k[1] - k[0]), unit(k[2] - k[1]), unit(k[3] - k[2])
            b1 = ramp((p - k[0]) @ d1, -.010, .012); b2 = ramp((p - k[1]) @ unit(d1 + d2), -.0065, .0065); b3 = ramp((p - k[2]) @ unit(d2 + d3), -.0055, .0055)
            w = rest * part[:, a - 1]; o = 2 + 3 * a
            out[:, o], out[:, o + 1], out[:, o + 2] = w * b1 * (1 - b2), w * b1 * b2 * (1 - b3), w * b1 * b2 * b3
        out[:, 0] = 1 - out[:, 1:].sum(1)
        for _ in range(3):
            out = .5 * out + .5 * (self.A @ out)
        return out

    def finger(self, a, curl, close):
        """Turns of the three bones of a finger, bent so far against the back of the hand."""
        k = self.joint[a]; d = [unit(k[q + 1] - k[q]) for q in range(3)]; lean = np.radians(CLOSE[a - 1] * close)
        side = np.arctan2(-d[0][0], d[0][1]); out = []; M = np.eye(4); want = 0
        now = [np.arctan2(v[2], np.hypot(v[0], v[1])) for v in d]
        for q in range(3):
            want += np.radians(curl[q]); by = (want - now[q]) - (0 if q == 0 else prev); prev = want - now[q]
            ax = np.array([np.cos(side + lean * 0), np.sin(side + lean * 0), 0]); R = axis(ax, by)
            if q == 0:
                R = axis([0, 0, 1], -lean) @ R
            M = M @ about(R, k[q]); out.append(M)
        return out

    def thumb(self, target, aim, want):
        """The three bones of the thumb, its tip on `target`, its last part along `aim`, the joints near `want`."""
        from scipy.optimize import least_squares
        k = self.joint[0]; fl = unit(np.array([-.52, -.22, .82])); want = np.array(want, float)
        def chain(x):
            M = about(axis([1, 0, 0], x[0]) @ axis([0, 1, 0], x[1]) @ axis([0, 0, 1], x[2]), k[0]); a = M @ about(axis(fl, x[3]), k[1]); return [M, a, a @ about(axis(fl, x[4]), k[2])]
        def miss(x):
            m = chain(x); T = m[2] @ np.append(k[3], 1); d = unit(m[2][:3, :3] @ (k[3] - k[2]))
            return np.r_[(T[:3] - target) / .002, (d - aim) * 1.5, (x - want) * [.35, .35, .5, 1.6, 1.6]]
        # From three beginnings, because a thumb gets to one place in more than one way.
        r = min((least_squares(miss, x) for x in (want, want * [0, 0, 0, 1, 1], want + [.3, 0, 0, 0, 0])), key=lambda r: r.cost); m = chain(r.x)
        return m, r.x, (m[2] @ np.append(k[3], 1))[:3] - target

    def pose(self, state, curl=None, thumb=None):
        c = CURL[state] if curl is None else curl; close = dict(flat=.62, half=.8).get(state, 1.); turns = [self.finger(a, c[a - 1], close) for a in range(1, 5)]
        k = self.joint
        if state in ('flat', 'half'):
            g = .35 if state == 'flat' else .55; T = [about(axis([0, 0, 1], .20 * g) @ axis([1, 0, 0], .05), k[0, 0])]; fl = unit(np.array([-.52, -.22, .82])); T.append(T[0] @ about(axis(fl, .10 * g), k[0, 1])); T.append(T[1] @ about(axis(fl, .3 * g), k[0, 2])); off = 0
        else:
            # The thumb is bent like a roof and presses the rein with its tip onto the first finger, a little
            # behind the middle joint: it never lies along it and never looks over the front of the fist.
            t, back, over, aim, want = THUMB[state]
            m = (turns[0][1] @ np.append(k[1, 1], 1))[:3]; T, x, off = self.thumb(m + [t, -back, over], unit(np.array(aim, float)), want); off = np.linalg.norm(off)
        arm = np.linalg.inv(self.place @ self.frame()) @ self.arm @ self.frame(); mats = [np.eye(4), arm] + T + sum(turns, [])
        q = skin(self.p, self.W, mats)
        # Skin does not cave in where a bone turns: the bend is made on a smoothed hand and its form laid back on.
        a, b = self.p, q
        for _ in range(9):
            a = a + .55 * (self.A @ a - a); b = b + .55 * (self.A @ b - b)
        R0, R1 = frames(a, self.f, self.first), frames(b, self.f, self.first); d = np.einsum('nji,nj->ni', R0, self.p - a); m = b + np.einsum('nij,nj->ni', R1, d)
        # Where flesh is pressed together it stays inside itself.
        rim = 1 - ramp(self.p[:, 1], -.02, .0); m = m * (1 - rim)[:, None] + q * rim[:, None]
        for _ in range(2):
            m = m + (.30 * (1 - rim))[:, None] * (self.A @ m - m)
        m = m + normals(m, self.f) * .0003
        return m, off

    def frame(self):
        M = np.eye(4); M[:3, :3], M[:3, 3] = self.M, self.H; return M

    def out(self, q):
        """From the straight hand's own frame into the riding pose."""
        A = self.place @ self.frame(); return q @ A[:3, :3].T + A[:3, 3]


def picture(shots, size=420, tone=(.30, .30, .33)):
    """Meshes in a row, seen from given sides."""
    import trimesh
    from PIL import Image
    tiles = []
    for p, f, eye, at, up, wide in shots:
        m = trimesh.Trimesh(p, f, process=False); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(m); n = normals(p, f)
        eye, at = np.array(eye, float), np.array(at, float); fw = unit(at - eye); r = unit(np.cross(fw, up)); u = np.cross(r, fw)
        g = (np.arange(size) + .5) / size - .5; X, Y = np.meshgrid(g * wide, -g * wide); O = eye + r * X.reshape(-1, 1) + u * Y.reshape(-1, 1)
        loc, ri, ti = ray.intersects_location(O, np.tile(fw, (len(O), 1)), multiple_hits=False)
        img = np.full((size * size, 3), .78); b = trimesh.triangles.points_to_barycentric(p[f[ti]], loc); N = unit((n[f[ti]] * b[..., None]).sum(1)); N *= -np.sign((N @ fw))[:, None]
        l1 = unit(u * .8 - fw * .5 - r * .5); dark = ray.intersects_any(loc + N * 3e-4, np.tile(l1, (len(loc), 1)))
        h = unit(l1 - fw); img[ri] = np.array(tone) * (.35 + .25 * (N @ u)[:, None] + .75 * np.clip(N @ l1, 0, 1)[:, None] * (1 - .8 * dark)[:, None]) + .22 * (np.clip(N @ h, 0, 1) ** 24 * (1 - dark))[:, None]
        tiles.append((np.clip(img, 0, 1) ** (1 / 1.6) * 255).astype('u1').reshape(size, size, 3))
    return Image.fromarray(np.hstack(tiles))


def ribbon(P, up, width, thick):
    """A flat strap along a path, its broad face looking to `up`."""
    from scipy.interpolate import CubicSpline
    P, up = np.asarray(P, float), np.asarray(up, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, t[-1], 22)
    C, U = CubicSpline(t, P)(u), unit(CubicSpline(t, up)(u)); T = unit(np.gradient(C, axis=0)); U = unit(U - T * (U * T).sum(1)[:, None]); S = np.cross(T, U)
    sec = np.array([[1, .45], [.82, 1], [-.82, 1], [-1, .45], [-1, -.45], [-.82, -1], [.82, -1], [1, -.45]]); n, k = len(u), len(sec)
    p = (C[:, None] + S[:, None] * (sec[:, 0] * width / 2)[None, :, None] + U[:, None] * (sec[:, 1] * thick / 2)[None, :, None]).reshape(-1, 3)
    i, j = (a.ravel() for a in np.meshgrid(np.arange(n - 1), np.arange(k), indexing='ij')); j2 = (j + 1) % k
    f = np.vstack([np.c_[i * k + j, (i + 1) * k + j, (i + 1) * k + j2], np.c_[i * k + j, (i + 1) * k + j2, i * k + j2]])
    if (np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]) * (p[f[:, 0]] - np.repeat(C, k, 0)[f[:, 0]])).sum() < 0:
        f = f[:, ::-1]
    return p, f, np.stack([np.repeat(u, k), np.tile(sec[:, 0] * width / 2, n)], 1), np.tile((1 - abs(sec[:, 0])) * width / 2 * 10, n)


# Where the leather goes in the closed hand, in its own frame: in between ring and little finger,
# up through the palm, out over the first finger under the thumb. The game hangs the reins on the two ends.
def path(h, q):
    def at(a, u, q=q):
        k = h.joint[a]; T = q['turns'][a - 1]; m, e = (T[1] @ np.append(k[1], 1))[:3], (T[0] @ np.append(k[0], 1))[:3]; return e + (m - e) * u
    gap = (at(3, .80) + at(4, .86)) / 2; top = at(1, .92)
    return gap, top


SHEET = 1024


def sheet(h):
    """The pattern of the glove, drawn once for all hands, two pictures one above the other.
    Below: two slopes and how far it is worn or soiled. Above: thread, stretch cloth, dark of the folds."""
    from scipy.interpolate import CubicSpline
    from scipy.spatial import cKDTree
    from scipy.ndimage import gaussian_filter, distance_transform_edt
    N = SHEET; uv = h.at; F = h.fu; P = h.p[h.of]; W = h.W[h.of]; nn = normals(h.p, h.f)[h.of]
    A = np.zeros((N, N, 3)); B = np.zeros((N, N, 17)); C = np.zeros((N, N, 3)); hit = np.zeros((N, N), bool)
    q = uv * N - .5
    for t in F:
        a, b, c = q[t]; lo = np.maximum(np.floor(q[t].min(0)).astype(int), 0); hi = np.minimum(np.ceil(q[t].max(0)).astype(int) + 1, N); X, Y = np.meshgrid(np.arange(lo[0], hi[0]), np.arange(lo[1], hi[1])); D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(D) < 1e-9 or not X.size: continue
        v = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / D; w = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / D; ok = (v > -.02) & (w > -.02) & (v + w < 1.02); x, y, v, w = X[ok], Y[ok], v[ok][:, None], w[ok][:, None]
        for G, src in ((A, P), (B, W), (C, nn)): G[y, x] = src[t[0]] * (1 - v - w) + src[t[1]] * v + src[t[2]] * w
        hit[y, x] = True
    i = distance_transform_edt(~hit, return_distances=False, return_indices=True); p, w, n = (G[i[0], i[1]].reshape(-1, G.shape[2]) for G in (A, B, C)); mm = p * 1e3; x, y, z = mm.T; n = unit(n)
    rng = np.random.default_rng(5); waves = [(rng.normal(size=(9, 3)), rng.random(9) * 6.28) for _ in range(9)]
    def noise(k, size):                                        # soft, over so many millimetres
        d, o = waves[k]; return np.sin(p @ (d.T * (1.35e3 / size)) + o).sum(1) / 3.2
    line = lambda d, wide: np.exp(-(d / wide) ** 2)
    front, back, out_ = ramp(n[:, 2], .15, .55), ramp(-n[:, 2], .10, .45), ramp(n[:, 2], .35, -.05)
    H, T, thread, stretch, dark = (np.zeros(len(p)) for _ in range(5))
    def stitches(s, way, on, long=2.7):
        """A row of thread at s = 0: each stitch a little rope that pulls the leather down round it."""
        nonlocal H, thread, dark
        u = way / long; r = np.abs(u - np.round(u)); st = (1 - ramp(r, .30, .40)) * on; H += .26 * st * line(s, .36) - .20 * on * line(s, 1.0); thread = np.maximum(thread, st * (1 - ramp(np.abs(s), .30, .52))); dark += .45 * on * line(s, .85) * (1 - st * line(s, .4))
    def seam(s, way, on, twice=False):
        """The edge of a piece that lies on another one: it lies where s < 0."""
        nonlocal H, dark
        H += on * (.52 * (1 - ramp(s, -.35, .45)) * ramp(s, -9., -.4) - .34 * line(s - .55, .5)); dark += .85 * on * line(s - .5, .55); stitches(s + 1.9, way, on)
        if twice: stitches(s + 4.3, way + 1.2, on)
    def pleats(c, on, wave, deep):
        """Elastic sewn in behind the leather draws it together in round ribs."""
        nonlocal H, dark
        r = .5 + .5 * np.cos(6.2832 * c / wave); H += deep * on * r ** .7; dark += .75 * on * (1 - r) ** 3
    # The knuckles, on the back of the hand: how far a point lies ahead of the line through them.
    K = np.array([h.joint[a][0] for a in (1, 2, 3, 4)]) * 1e3; ahead = y - CubicSpline(np.r_[-46, K[::-1, 0], 38], np.r_[62, K[::-1, 1], 82.])(np.clip(x, -46, 38))
    thumb = ramp(w[:, 2:5].sum(1), .35, .65)
    # A back of stretch cloth, let into the leather, and over the knuckles a strap that is drawn into ribs.
    a_ = np.maximum(np.abs(x + 4 + .10 * (y - 45)) - 25, 0); s = np.hypot(a_, np.maximum(np.abs(y - 48 - .10 * x) - 11, 0)) - 6.5; body_ = out_ * (1 - thumb); inside = body_ * (1 - ramp(s, -.3, .3)); stretch = np.maximum(stretch, inside)
    seam(-s, np.arctan2(y - 48, x + 4) * 27, body_ * ramp(n[:, 2], .1, -.25) * ramp(s, -9, -7), True); H += inside * .05 * np.sin(6.2832 * x / 1.05) * np.sin(6.2832 * y / 1.05)
    knuckle = body_ * ramp(ahead, -12.5, -11.5) * (1 - ramp(ahead, 8.5, 9.5)); pleats(ahead + .5 * noise(6, 22.), knuckle, 3.5, .62)
    for a in (1, 2, 3, 4):                                     # and over each knuckle a pad
        c = np.hypot(x - K[a - 1, 0], (ahead + 1.) * .85); H += 1.5 * body_ * line(c, 7.5)
    # Seams run where the pattern was cut: along both sides of every finger and down the edge of the hand.
    e = np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); cutline = u[c == 1]; ww = np.sort(h.of[cutline], 1); same, inv, c2 = np.unique(ww, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); two = c2[inv] > 1
    cut, rim = cutline[two], cutline[~two]; s_ = np.linspace(0, 1, 7)[:, None, None]; pts = (P[cut[:, 0]] * (1 - s_) + P[cut[:, 1]] * s_).reshape(-1, 3); d = cKDTree(pts).query(p)[0] * 1e3; hem = cKDTree(P[np.unique(rim)]).query(p)[0] * 1e3
    away = ramp(y, 12, 20); H += -.62 * line(d, .55) + .50 * line(d - 1.6, 1.); dark += .95 * line(d, .7); stitches(d - 2.3, y + .6 * x + .5 * z, away * ramp(-n[:, 2], -.6, -.2)); far = ramp(d, 2.5, 5.)
    # The thumb is set in: a ring of stitches where it leaves the hand, and a patch of its own where the rein rubs.
    k = h.joint[0] * 1e3; dd = unit(k[2] - k[0]); c = (mm - k[1]) @ dd + 3.5; side = mm - k[1]; side = side - np.outer(side @ dd, dd); e1 = unit(np.cross(dd, [0, 0, 1.])); e2 = np.cross(dd, e1); turn = np.arctan2(side @ e2, side @ e1) * 14
    c = c + 4.5 * np.cos(turn / 14 - .6); seam(-c, turn, ramp(w[:, 2:5].sum(1), .12, .3) * far)
    # Where the fingers bend: ribs on the back, deep creases inside.
    for a in range(5):
        k = h.joint[a] * 1e3; m = w[:, 2 + 3 * a:5 + 3 * a].sum(1); own_ = ramp(m, .35, .75)
        for b in (1, 2):
            if a == 0 and b == 1: continue
            dd = unit(unit(k[b] - k[b - 1]) + unit(k[b + 1] - k[b])); c = (mm - k[b]) @ dd; r = mm - k[b]; r = r - np.outer(r @ dd, dd); side = np.linalg.norm(r, axis=1); inner = ramp(r @ unit([-.52, -.22, .82] if a == 0 else [0, -.3, 1.]), 0, 4.); outer = ramp(-(r @ unit([-.52, -.22, .82] if a == 0 else [0, -.3, 1.])), 0, 3.5)
            for o, deep in ((-2.8, .42), (0., .85), (2.6, .50)):
                crease = line(c - o + .5 * noise(b, 7.) - .02 * side ** 2 * np.sign(o + .1), .6) * own_ * inner; H -= deep * crease; dark += .8 * deep * crease
            reach = 6.6 if b == 1 or a == 0 else 3.4; pleats(c, own_ * outer * far * (1 - ramp(np.abs(c), reach, reach + 1.)), 2.65, .40)
            # The leather beside a joint is pulled into slack folds that run out along the finger.
            slack = own_ * outer * far * (line(c - 11, 4.) + line(c + 11, 4.)); H += .22 * slack * noise(7, 4.); dark += .12 * slack * ramp(-noise(7, 4.), .2, .8)
        # Rows of small holes along the back of the fingers let the hand breathe.
        if a:
            dd = unit(k[1] - k[0]); c = (mm - k[1]) @ dd; lat = (mm - k[1]) @ unit(np.cross(dd, [0, 0, 1.])); row = np.round(c / 2.9); hole = np.hypot(c - row * 2.9, (lat - 1.45 * (row % 2)) - np.round((lat - 1.45 * (row % 2)) / 2.9) * 2.9)
            on = out_ * own_ * ramp(-c, 9.5, 10.5) * ramp(ahead, 11., 12.) * (1 - ramp(np.abs(lat), 4.6, 5.2)); H -= .45 * on * line(hole, .62); dark += on * line(hole, .60)
    # Leather that is worn follows the hand: long soft folds from the crook of the thumb to the wrist, and across it.
    web = ramp(n[:, 0], .0, .5) * ramp(y, 8, 24) * (1 - ramp(y, 66, 84)) * (1 - .6 * thumb); f_ = (y * .55 + x * .62 - z * .5) / 6.4 + .55 * noise(1, 26.); r = .5 + .5 * np.sin(6.2832 * f_); H += web * far * (1.05 * r ** 2.2 + .25 * noise(5, 6.)); dark += .30 * web * (1 - r) ** 4
    bend_ = line(y - 9, 8.5) * (1 - .8 * back); f_ = (y + 2.2 * noise(2, 24.)) / 5.6; r = .5 + .5 * np.sin(6.2832 * f_); H += bend_ * .95 * r ** 2.; dark += .34 * bend_ * (1 - r) ** 4
    # The palm: the three lines of the hand, folds that run into the crook of the thumb.
    def curve(Q, wide, deep):
        nonlocal H, dark
        Q = np.array(Q, float); t = CubicSpline(np.arange(len(Q)), Q)(np.linspace(0, len(Q) - 1, 200)); d, i = cKDTree(t).query(np.stack([x + 1.1 * noise(1, 9.), y + 1.1 * noise(2, 9.)], 1)); g = line(d, wide) * front * np.sin(np.pi * np.clip(i / 199 * .96 + .02, 0, 1)) ** .6; H -= deep * g; dark += .5 * deep * g
    curve([(-39, 70), (-16, 73), (8, 80), (20, 92)], .9, .75); curve([(33, 66), (12, 62), (-10, 52), (-30, 40)], .9, .70); curve([(34, 70), (14, 60), (4, 40), (6, 14)], 1.1, .85)
    for o in (-7., -3.4, 4., 8.5):
        curve([(34, 66 + o * .5), (24, 58 + o), (12, 48 + 1.7 * o)], .8, .34)
    for o in (0, 5.5, 11):
        curve([(-37, 58 - o), (-24, 60 - o * 1.3), (-12, 56 - 1.6 * o)], .8, .26)
    palm = front * ramp(y, 0, 14) * (1 - ramp(w[:, 5:].sum(1), .5, .9)); H += (.34 * noise(4, 15.) + .22 * noise(5, 7.)) * palm * .6
    # Suede where the rein runs: a patch below the little finger and one along the first finger.
    s1 = np.hypot(np.maximum(abs(x + 27) - 9, 0), np.maximum(abs(y - 74) - 12, 0)) - 6.; seam(s1, np.arctan2(y - 74, x + 27) * 17, front); patch = front * (s1 < 0)
    H += .10 * patch * np.sin(6.2832 * (x + .5 * y) / 1.1) * np.sin(6.2832 * (y - .5 * x) / 1.1); T += .10 * patch
    # The wrist: gathered on the inside, a tab that closes on the back, and the hem turned over.
    H += .42 * np.sin(6.2832 * (x + .8 * noise(2, 14.)) / 3.4) * front * line(y - 13, 9.)
    s2 = np.hypot(np.maximum(abs(x + 4) - 15, 0), np.maximum(abs(y - 17) - 4.5, 0)) - 4.; tab = back * (1 - ramp(s2, -.4, .4)); H += .75 * tab; seam(s2, np.arctan2(y - 17, x + 4) * 15, back); 
    m_ = np.stack([(x + 13) / 4.4, (y - 17) / 4.9], 1); r = np.linalg.norm(m_, axis=1); hoof = tab * np.maximum((1 - ramp(np.abs(r - .80), .11, .21)) * ramp(m_[:, 1], -.66, -.52), 1 - ramp(np.maximum(np.abs(m_[:, 0]) * 1.9 - .5 * (.12 - m_[:, 1]), np.abs(m_[:, 1] + .22) - .30), -.04, .08)); H += .42 * hoof; dark += .25 * tab * line(r - 1.05, .12)
    stitches(hem - 5.5, x + z, 1.); H += .30 * (1 - ramp(hem, 6.4, 7.4)); dark += .6 * line(hem - 7., .6)
    # Worn: polished and paler where it rubs, a little sand in the folds.
    H += .10 * noise(6, 9.) * far; T += .10 * noise(4, 24.) + .07 * noise(5, 8.) + .14 * front * ramp(w[:, 5:].sum(1), .5, .9) + .16 * thumb * ramp(-n[:, 2], -.2, .5) * noise(3, 18.)
    H, T, thread, stretch, dark = (v.reshape(N, N) for v in (H, T, thread, stretch, np.clip(dark, 0, 1))); H = gaussian_filter(H, .6)
    gy, gx = np.gradient(H); q3 = p.reshape(N, N, 3) * 1e3; jx = np.linalg.norm(np.gradient(q3, axis=1), axis=2); jy = np.linalg.norm(np.gradient(q3, axis=0), axis=2); med = np.median(jx[hit]); jx, jy = np.clip(gaussian_filter(np.where(hit, jx, med), 3), .08, .6), np.clip(gaussian_filter(np.where(hit, jy, med), 3), .08, .6)
    print('   a texel of the glove is', round(float(med), 3), 'mm'); low, high = np.stack([.5 - gx / jx / 2.4, .5 - gy / jy / 2.4, .5 + T], -1), np.stack([thread, stretch, dark], -1)
    return (np.clip(np.vstack([low, high]), 0, 1)[::-1] * 255 + .5).astype('u1')


def pair(figure, vary=(0., 0.)):
    """Both hands as the outfit wants them. Left and right are not alike: one rein is held a little firmer."""
    figure.mats_ = dict(zip(figure.lib.bones, figure.matrices())); h = Hand(figure, 'r'); ids = np.unique(np.stack([h.f.ravel(), h.fu.ravel()], 1), axis=0, return_inverse=True); h.of, corner = ids[0][:, 0], ids[0][:, 1]; tri = ids[1].reshape(-1, 3)
    # The pattern of the hand fills the sheet. What belongs to the forearm is laid round the wrist, into its free corner.
    lo, hi = np.array([.3614, .0115]), np.array([.5541, .1968]); inside = ((h.uv > lo - .002) & (h.uv < hi + .002)).all(1)[corner]; uv = (h.uv[corner] - lo) / (hi - lo).max() * .98 + .01
    bad = ~inside[tri].all(1); q = h.p[h.of]; low = q[:, 1].min(); v_ = np.unique(tri[bad]); keep = np.setdiff1d(v_, np.unique(tri[~bad])); both = np.setdiff1d(v_, keep)
    new = np.full(len(q), -1); new[both] = len(q) + np.arange(len(both)); new[keep] = keep; at = np.vstack([uv, uv[both]]); h.of = np.r_[h.of, h.of[both]]; tri[bad] = new[tri[bad]]; q = h.p[h.of]; use = np.unique(tri[bad])
    ang = np.arctan2(q[use, 2] - .002, q[use, 0] + .002) / (2 * np.pi) + .5; at[use] = np.stack([.50 + .36 * ang, .66 + .30 * (q[use, 1] - low) / .06], 1)
    print('   round the wrist', bad.sum(), 'of', len(tri), 'reaches', q[use, 1].min().round(3), q[use, 1].max().round(3)); a = at[tri[bad], 0]; wrap = np.ptp(a, axis=1) > .18
    tb = tri[bad].copy(); far_ = wrap[:, None] & (a < .68); more = np.unique(tb[far_]); m2 = np.full(len(at), -1); m2[more] = len(at) + np.arange(len(more)); at = np.vstack([at, at[more] + [.36, 0]]); h.of = np.r_[h.of, h.of[more]]; tb[far_] = m2[tb[far_]]; tri[bad] = tb
    uv = at; h.at = uv; h.fu = tri; out = []
    for s, k, by in (('l', -1, vary[0]), ('r', 1, vary[1])):
        g = h if s == 'r' else Hand.__new__(Hand)
        if s == 'l':
            g.__dict__.update(h.__dict__); m = Hand(figure, 's' if False else 'l'); g.M, g.H, g.place, g.arm, g.s = m.M, m.H, m.place, m.arm, 'l'
        g.place, g.arm = figure.mats_['hand_' + s], figure.mats_['lowerarm_' + s]; shapes, turned = [], []
        extra = np.array([[2, 3, 0], [0, -4, 2], [-3, 5, 0], [6, -5, 4]]) * by
        for st in STATES:
            c = np.array(CURL[st], float) + extra * (.4 if st in ('flat', 'hard') else 1.); q, _ = g.pose(st, c); n = normals(q, h.f)
            if (n * (q - q.mean(0))).sum(1).mean() < 0: n = -n
            if st == 'soft':
                turns = [g.finger(a, c[a - 1], 1.) for a in range(1, 5)]; gap, top = path(g, dict(turns=turns))
            shapes.append(q); turned.append(n)
        # The leather in the hand.
        mid = np.array([0, gap[1] - .012, max(gap[2] - .012, .022)]); line = [gap + [-.002, .016, .006], gap + [0, .002, 0], np.array([gap[0] + .010, *mid[1:]]), np.array([.008, *mid[1:]]), np.array([top[0] - .006, mid[1], mid[2] + .002]), top + [.0125, -.010, -.004], top + [.0135, .006, .004]]
        r, rf, ruv, edge = ribbon(line, [[1, 0, 0], [1, 0, .1], [.6, -.5, -.6], [0, -.6, -.8], [.4, -.6, -.6], [1, -.1, 0], [1, .1, .1]], .0165, .0034); rn = normals(r, rf); hidden = np.tile(np.array([0, .070, .008]), (len(r), 1))
        A = g.place @ g.frame(); wrist = lambda q: g.out(q); flip = np.linalg.det(g.M) < 0; V = len(h.of)
        turn = lambda n: unit(n @ A[:3, :3].T)
        P = np.stack([np.vstack([wrist(q)[h.of], wrist(hidden if i < 2 else r)]) for i, q in enumerate(shapes)]); Nn = np.stack([np.vstack([turn(n)[h.of], turn(rn)]) for n in turned])
        t = tri[:, ::-1] if flip else tri; f = np.vstack([t, (rf[:, ::-1] if flip else rf) + V]); fn = np.cross(P[3][f[:, 1]] - P[3][f[:, 0]], P[3][f[:, 2]] - P[3][f[:, 0]]); good = (fn[:len(t)] * Nn[3][f[:len(t), 0]]).sum(1)
        if np.median(np.sign(good)) < 0: f[:len(t)] = f[:len(t), ::-1]
        good = (fn[len(t):] * Nn[3][f[len(t):, 0]]).sum(1)
        if np.median(np.sign(good)) < 0: f[len(t):] = f[len(t):, ::-1]
        out.append(dict(p=P, n=Nn, f=f, uv=np.vstack([uv, ruv]), arm=np.r_[h.W[h.of, 1], np.zeros(len(r))], rein=np.r_[np.zeros(V), np.ones(len(r))], edge=np.r_[np.ones(V), edge], gap=wrist(gap[None])[0], over=wrist((top + [.0135, .006, .004])[None])[0], under=wrist((top + [.0125, -.010, -.004])[None])[0]))
    return h, out


def store(path_, hands):
    """Count, box, then for each state the places and the directions of all points of both hands."""
    P, N = np.concatenate([h['p'] for h in hands], 1), np.concatenate([h['n'] for h in hands], 1); lo, hi = P.min((0, 1)), P.max((0, 1)); c, s = (lo + hi) / 2, (hi - lo) / 2 + 1e-6
    q = np.round((P - c) / s * 32767).astype('<i2'); o = N / np.abs(N).sum(-1, keepdims=True); xy = o[..., :2]; low = o[..., 2:] < 0; xy = np.where(low, (1 - np.abs(xy[..., ::-1])) * np.where(xy >= 0, 1, -1), xy)
    with open(path_, 'wb') as f:
        f.write(np.array([P.shape[1], P.shape[0]], '<u4').tobytes() + np.r_[c, s].astype('<f4').tobytes() + q.tobytes() + np.round(xy * 127).astype('i1').tobytes())


if __name__ == '__main__':
    import sys
    from human import Library
    from figure import Figure
    data, which, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; F = Figure(Library(data + '/mpfb/data', data + '/sys'), which); F.mats_ = dict(zip(F.lib.bones, F.matrices()))
    h = Hand(F, 'r'); print(len(h.p), 'vertices', len(h.f), 'triangles', len(h.uv)); from PIL import Image
    c = np.array([0, .075, .02]); rows = []
    for st in (sys.argv[4].split(',') if len(sys.argv) > 4 else STATES):
        q, off = h.pose(st); print(st, 'thumb misses by', np.round(off * 1e3, 1), 'mm')
        D = .5; W_ = .20
        # x is up: thumb side, outer side (back), front of the fist, palm side, from above
        rows.append(np.asarray(picture([(q, h.f, c + e * D, c, u, W_) for e, u in ((np.array([.25, .1, -1]), [1, 0, 0]), (np.array([.15, .9, -.35]), [1, 0, 0]), (np.array([.15, .1, 1]), [1, 0, 0]), (np.array([1, -.25, -.05]), [0, 1, 0]))], 380)))
    Image.fromarray(np.vstack(rows)).save(out)
    if len(sys.argv) > 5:
        h, two = pair(F, (1., -.6)); Image.fromarray(sheet(h)).save(sys.argv[5], quality=92, method=6); sh = []
        for t in two:
            q = t['p'][3]; c = q.mean(0) + [.03, 0, 0]
            for e, u in (([.2, .3, 1.], [0, 1, 0]), ([.2, .3, -1.], [0, 1, 0]), ([1, .3, .2], [0, 1, 0]), ([-.5, 1, 0.], [1, 0, 0])): sh.append((q, t['f'], c + np.array(e) * .5, c, u, .2))
        picture(sh, 380).save(sys.argv[5].rsplit('.', 1)[0] + '-two.png')
        for t in two: print('in between the fingers', t['gap'].round(4), 'over the first finger', t['under'].round(4), t['over'].round(4), 'grip', F.fit.get('gripR'))

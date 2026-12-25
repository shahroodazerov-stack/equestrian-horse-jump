"""Skin of the riders' heads: a layout that spends its texels on the face, and
the maps that go with it.

    python3 -I skin.py DATA WHICH WORK OUT        (after dress.py, as often as needed)

NAME.webp          pigment: red brown pigment, green blood, blue above .16 lips, below
                   it how deep in a pore or a furrow the place lies. .5 is the
                   tone of the rider, so any of the seven skin tones can wear it
NAME-relief.webp   slope of the surface across (left half) and up (right half)
NAME-shade.webp    red open sky, green how thin the flesh is, blue oil
NAME-sun.webp      how low and how high the sun may stand before nose, chin,
                   helmet or strap hide it: twelve bearings, 30 degrees apart,
                   low edges in the upper two rows, high edges in the lower two
"""
import os, pickle, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

WIDE, HIGH = 2048, 1536
MID, EYE = .4825, .840                                   # middle of the face and height of the eyes in the old layout
MM = 819.                                                # millimetres to one unit of the old layout


def spread(knots, size):
    """Texels for each millimetre along one axis, integrated to a place on the sheet."""
    x = np.linspace(knots[0][0], knots[-1][0], 4000); k = np.array(knots)
    from scipy.ndimage import gaussian_filter1d
    d = gaussian_filter1d(np.interp(x, k[:, 0], k[:, 1]), 60, mode='nearest')
    s = np.r_[0, np.cumsum((d[1:] + d[:-1]) / 2 * np.diff(x))]
    return x, s / s[-1] * size, d * size / s[-1]


ACROSS = spread([(-278, 1.0), (-165, 1.1), (-140, 4.2), (-88, 4.6), (-62, 7.6), (62, 7.6), (88, 4.6), (140, 4.2), (165, 1.1), (278, 1.0)], WIDE - 16)
DOWN = spread([(-166, .5), (-62, .7), (-44, 6.8), (92, 7.2), (104, 5.), (130, 4.)], 1130)


def islands(uv, f):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n = len(uv)
    _, own = connected_components(coo_matrix((np.ones(3 * len(f)), (np.r_[f[:, 0], f[:, 1], f[:, 2]], np.r_[f[:, 1], f[:, 2], f[:, 0]])), shape=(n, n)), directed=False)
    big = np.argmax(np.bincount(own)); mid = np.array([uv[own == i].mean(0) for i in range(own.max() + 1)])
    head = ((mid > uv[own == big].min(0)) & (mid < uv[own == big].max(0))).all(1); throat = (mid[:, 1] > .8) & ~head
    return head[own], throat[own]


def layout(uv, f):
    """The new place of every vertex in texels, x to the rider's left, y down."""
    head, throat = islands(uv, f); new = np.full((len(uv), 2), 6.)
    x = (uv[head, 1] - MID) * MM; y = (uv[head, 0] - EYE) * MM
    new[head] = np.stack([8 + np.interp(x, *ACROSS[:2]), 4 + np.interp(y, *DOWN[:2])], 1)
    new[throat] = np.stack([560 + (uv[throat, 0] - .239) * MM * 3.4, HIGH - 6 - (uv[throat, 1] - .791) * MM * 2.62], 1)
    return new, head, throat


class Sheet:
    """Every texel knows its triangle, and so its place and normal on the head."""
    def __init__(self, at, f, scale=1):
        import trimesh
        from trimesh.ray.ray_pyembree import RayMeshIntersector
        self.w, self.h = WIDE // scale, HIGH // scale; self.f = f
        q = np.c_[at / scale, np.zeros(len(at))]; r = RayMeshIntersector(trimesh.Trimesh(q, f, process=False), scale_to_box=False)
        X, Y = np.meshgrid(np.arange(self.w) + .5, np.arange(self.h) + .5); o = np.c_[X.ravel(), Y.ravel(), np.full(X.size, 9.)]
        loc, i, t = r.intersects_location(o, np.tile([0, 0, -1.], (len(o), 1)), multiple_hits=False)
        a, b, c = (q[f[t, k], :2] for k in range(3)); p = loc[:, :2]; cr = lambda u, v: u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; A = cr(b - a, c - a)
        self.i, self.t = i, t; self.b = np.stack([cr(b - p, c - p), cr(c - p, a - p), cr(a - p, b - p)], 1) / A[:, None]
        on = np.zeros(self.w * self.h, bool); on[i] = True; self.on = on.reshape(self.h, self.w)
        from scipy.ndimage import distance_transform_edt
        self.near = distance_transform_edt(~self.on, return_distances=False, return_indices=True)

    def bake(self, a, fill=True):
        a = np.asarray(a, float); one = a.ndim == 1; a = a.reshape(len(a), -1)
        out = np.zeros((self.w * self.h, a.shape[1])); out[self.i] = (a[self.f[self.t]] * self.b[..., None]).sum(1); out = out.reshape(self.h, self.w, -1)
        if fill:
            out = out[self.near[0], self.near[1]]
        return out[..., 0] if one else out



def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def blob(p, at, size):
    return np.exp(-(((p - at) / size) ** 2).sum(-1))


def value(p, seed=0):
    """Smooth noise in three dimensions, -1 to 1, one lump to a unit."""
    from numba import njit
    global _value
    try:
        f = _value
    except NameError:
        @njit(cache=False)
        def f(p, seed):
            out = np.empty(len(p))
            for n in range(len(p)):
                x, y, z = p[n]; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); a, b, c = x - i, y - j, z - k
                a, b, c = a * a * a * (a * (a * 6 - 15) + 10), b * b * b * (b * (b * 6 - 15) + 10), c * c * c * (c * (c * 6 - 15) + 10); s = 0.
                for q in range(8):
                    u, v, w = q & 1, (q >> 1) & 1, q >> 2
                    h = ((i + u) * 73856093) ^ ((j + v) * 19349663) ^ ((k + w) * 83492791) ^ (seed * 2654435761); h &= 0xffffffff; h = ((h ^ (h >> 15)) * 2246822519) & 0xffffffff; h = ((h ^ (h >> 13)) * 3266489917) & 0xffffffff; h ^= h >> 16
                    s += (h / 2147483648. - 1.) * (a if u else 1 - a) * (b if v else 1 - b) * (c if w else 1 - c)
                out[n] = s
            return out
        _value = f
    return f(p.reshape(-1, 3), seed).reshape(p.shape[:-1])


def pits(h, at, size, deep, mx, my, turn=None, long=1.):
    """Press pits into a height map. Places in texels, sizes in millimetres. turn (a picture of angles) and long draw them out."""
    from numba import njit
    @njit(cache=False)
    def go(h, at, size, deep, mx, my, c, s, long):
        H, W = h.shape
        for n in range(len(at)):
            x, y = at[n]; i, j = int(y), int(x)
            if i < 0 or j < 0 or i >= H or j >= W: continue
            ax, ay = mx[i, j], my[i, j]; r = 2.4 * size[n] * long; rx, ry = int(r / ax) + 1, int(r / ay) + 1
            for a in range(max(0, i - ry), min(H, i + ry + 1)):
                for b in range(max(0, j - rx), min(W, j + rx + 1)):
                    u, v = (b + .5 - x) * ax, (a + .5 - y) * ay; d = (((u * c[n] + v * s[n]) / long) ** 2 + (v * c[n] - u * s[n]) ** 2) / size[n] ** 2
                    if d < 5.8: h[a, b] -= deep[n] * (np.exp(-d) - .28 * np.exp(-d * .42))
    k = np.zeros(len(at)) if turn is None else turn[np.clip(at[:, 1].astype(int), 0, h.shape[0] - 1), np.clip(at[:, 0].astype(int), 0, h.shape[1] - 1)]
    go(h, at, size, deep, mx, my, np.cos(k), np.sin(k), long)


def strokes(turn, long, wide, rng):
    """Fine lines along a field of angles, about 1 in the ridges and -1 in the furrows: noise smeared out along the way."""
    from numba import njit
    from scipy.ndimage import gaussian_filter
    n = gaussian_filter(rng.standard_normal(turn.shape), wide)
    @njit(cache=False)
    def go(n, c, s, long):
        H, W = n.shape; out = np.zeros((H, W))
        for i in range(H):
            for j in range(W):
                t = n[i, j]
                for way in (-1., 1.):
                    x, y, u, v = float(j), float(i), c[i, j] * way, s[i, j] * way
                    for k in range(long):
                        x += u; y += v; a, b = int(y + .5), int(x + .5)
                        if a < 0 or b < 0 or a >= H or b >= W: break
                        t += n[a, b] * (1 - k / long); e = c[a, b] * u + s[a, b] * v; e = 1. if e > 0 else -1.; u, v = c[a, b] * e, s[a, b] * e
                out[i, j] = t
        return out
    a = go(n, np.cos(turn), np.sin(turn), long); return a / (2 * a.std())


# How each skin has lived: threads of blood that have burst, sore places, lines, pores, freckles, blood near the surface, brown patches, beard, and the photographs it borrows from.
LIFE = dict(elena=dict(threads=9, sore=3, lines=.80, brows=1.08, pores=1.35, freckle=.42, blood=1.05, moles=((21, -69, .95), (-33, -38, .6), (-8, 47, .55)), scars=((-31, 31, -27, 20, .55),), patch=.8, beard=0., photo='young_caucasian_female/young_lightskinned_female_diffuse', old='middleage_caucasian_female/middleage_lightskinned_female_diffuse', seed=3),
            marcus=dict(threads=2, sore=4, lines=1.0, pores=1.35, freckle=.12, blood=.85, moles=((-26, -58, .9), (39, -22, .6)), scars=((9, -91, 17, -96, .8), (36, 28, 40, 18, .6)), patch=1.0, beard=1., photo='young_african_male/young_darkskinned_male_diffuse', old='middleage_african_male/middleage_darkskinned_male_diffuse', seed=8),
            marta=dict(threads=22, sore=2, lines=1.35, brows=1.04, pores=1.45, freckle=1.0, blood=1.45, moles=((-17, -80, .8), (44, -48, 1.0)), scars=((19, -47, 24, -56, .7),), patch=.9, beard=0., photo='../../skins/skins/toigo_light_skin_female_ginger/young_lightskinned_female_diffuse_ginger', old='old_caucasian_female/old_lightskinned_female_diffuse', seed=5),
            # Thirty years of wind on fair skin. full: a beard that stands, whiskers() says where.
            halvard=dict(threads=46, sore=4, lines=2.4, brows=.79, pores=1.6, freckle=.55, blood=1.55, lips=.52, moles=((-29, -34, .8), (41, -8, .7), (12, 38, .5)), scars=((-20, 47, -9, 43, .6),), patch=.9, beard=0., full=1., photo='middleage_caucasian_male/middleage_lightskinned_male_diffuse', old='old_caucasian_male/old_lightskinned_male_diffuse', seed=14),
            # Freckles thick across the nose and thinner over the cheeks, on brown skin.
            luana=dict(threads=3, sore=2, lines=.25, brows=1.15, pores=1.15, freckle=2.1, spot=1.35, dark=1.75, blood=.95, moles=((15, -52, .85), (-37, -20, .6), (-12, -96, .6)), scars=((27, 44, 33, 40, .5),), patch=.75, beard=0., photo='young_african_female/young_darkskinned_female_diffuse', old='middleage_african_female/middleage_darkskinned_female_diffuse', seed=22),
            # Even, pale and well looked after, and he sleeps badly: tired, the shade under the eyes.
            valentin=dict(threads=8, sore=3, lines=.45, brows=.97, pores=.95, freckle=.06, blood=.72, moles=((31, -44, .7),), scars=(), patch=.45, beard=.72, tired=2.1, photo='young_caucasian_male/young_lightskinned_male_diffuse', old='middleage_caucasian_male/middleage_lightskinned_male_diffuse', seed=9))
RED = ['young_caucasian_female/young_lightskinned_female_diffuse', 'young_caucasian_female2/young_lightskinned_female_diffuse2', 'young_asian_female/young_lightskinned_female_diffuse3', 'young_caucasian_male2/young_lightskinned_male_diffuse2', 'middleage_caucasian_female/middleage_lightskinned_female_diffuse']


BEARINGS, TILE = 12, (384, 288)


def whiskers(q, lips, low):
    """How thick a full beard stands, 0 to 1. q in millimetres from between the eyes, lips the points of
    the lips, low the lower edge of the chin. dress.py sets the hairs by the same rule."""
    m = lips.mean(0); half = np.ptp(lips[:, 2]) / 2; z = q[..., 2] - m[2] * np.clip(1 - abs(q[..., 2]) / 60, 0, 1); a, y = abs(z), q[..., 1]; top, base = lips[:, 1].max(), lips[:, 1].min()
    # The upper edge: under the nose, down round the corner of the mouth, along the cheek and up before the ear.
    edge = np.interp(a, [0, 5, half, half + 8, half + 18, 58, 66, 74], [top + 8.5, top + 12.5, top + 7, top + 2, m[1] - 2, m[1] + 9, m[1] + 30, m[1] + 48]) + 1.8 * np.sin(q[..., 0] * .31) * smooth(a, half, half + 12)
    d = smooth(edge - y, -1.5, np.where(a < half + 4, 5., 16.)) * smooth(y, low - 13, low + 3) * (1 - smooth(low + 11 - y, 0, 8) * smooth(-q[..., 0], 8, 26)) * smooth(q[..., 0], -92, -76)
    # Below, it ends at the line between chin and throat, and that line climbs with the jaw to the lobe of the ear.
    d = d * smooth(y - np.interp(-q[..., 0], [18, 45, 70, 90], [low - 6, low + 9, low + 30, low + 44]) + 1.6 * np.sin(z * .37) + 1.4 * np.sin(q[..., 0] * .29), -9, 7)
    # Bare round the lips, and thin on both sides of the tuft below the lower one.
    from scipy.spatial import cKDTree
    d = d * smooth(cKDTree(lips).query(q.reshape(-1, 3), workers=2)[0].reshape(a.shape), -.6, 2.2)
    return d * (1 - .36 * np.exp(-((a - 13) / 6.5) ** 2 - ((y - base + 7) / 5.5) ** 2)) * (1 - .35 * smooth(a, half + 4, half + 14) * smooth(y, m[1] - 24, m[1] - 4))


def horizon(part, V, F, at, f):
    """The coarse shadow picture of the game cannot draw a nose or a peak on a face. This can: for
    each point and each bearing, the part of the sky arc in which the sun reaches it."""
    import trimesh
    from scipy.ndimage import gaussian_filter as blur, median_filter
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    w_, h_ = TILE
    X, Y = np.meshgrid(np.arange(w_) + .5, np.arange(h_) + .5); q = np.c_[at * [w_ / WIDE, h_ / HIGH], np.zeros(len(at))]
    loc, i, t = RayMeshIntersector(trimesh.Trimesh(q, f, process=False), scale_to_box=False).intersects_location(np.c_[X.ravel(), Y.ravel(), np.full(X.size, 9.)], np.tile([0, 0, -1.], (X.size, 1)), multiple_hits=False)
    a, b, c = (q[f[t, k], :2] for k in range(3)); p = loc[:, :2]; cr = lambda u, v: u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; A = cr(b - a, c - a); B = np.stack([cr(b - p, c - p), cr(c - p, a - p), cr(a - p, b - p)], 1) / A[:, None]
    P, N = ((part[k][f[t]] * B[..., None]).sum(1) for k in ('p', 'n')); N /= np.linalg.norm(N, axis=1, keepdims=True)
    on = np.zeros(w_ * h_, bool); on[i] = True; on = on.reshape(h_, w_); from scipy.ndimage import distance_transform_edt; near = distance_transform_edt(~on, return_distances=False, return_indices=True)
    ray = RayMeshIntersector(trimesh.Trimesh(V, F, process=False)); org = P + N * .0009; n = len(P); el = np.radians(np.arange(-15, 91, 5.25)); m = len(el); out = np.zeros((2, BEARINGS, h_, w_))
    way = lambda az, e: np.stack([np.cos(e) * np.cos(az), np.sin(e), np.cos(e) * np.sin(az)], -1); free = lambda o, d: ~ray.intersects_any(o, d)
    for k in range(BEARINGS):
        az = 2 * np.pi * k / BEARINGS; D = way(az, el); face = N @ D.T; seen = np.zeros((n, m), bool)
        for j in range(m):
            g = face[:, j] > .03; seen[g, j] = free(org[g], np.tile(D[j], (int(g.sum()), 1)))
        blind = face <= .03                                                # turned away: the light itself decides there
        best, lo, hi, now, start = np.zeros(n), np.zeros(n, int) - 1, np.zeros(n, int) - 1, np.zeros(n), np.full(n, -1)
        for j in range(m):                                                 # the brightest unbroken stretch of the arc
            ok = seen[:, j] | blind[:, j]; start = np.where(ok & (start < 0), j, start); now = np.where(ok, now + seen[:, j] * np.maximum(face[:, j], 0) * np.exp(-((el[j] - .6) / .5) ** 2) + 1e-6, 0); better = ok & (now > best); best[better] = now[better]; lo[better] = start[better]; hi[better] = j; start = np.where(ok, start, -1)
        none = (lo < 0) | (el[np.clip(hi, 0, m - 1)] < .2); lo[none] = hi[none] = -1; edge = []          # one arc for each point, so that no light leaks where two would meet
        for at_, step in ((lo, -1), (hi, 1)):
            end = (at_ + step < 0) | (at_ + step >= m) | (at_ < 0); good, bad = el[np.clip(at_, 0, m - 1)].copy(), el[np.clip(at_ + step, 0, m - 1)].copy(); g = ~end
            for _ in range(4):
                e = (good + bad) / 2; s = free(org[g], way(np.full(int(g.sum()), az), e[g])); good[g] = np.where(s, e[g], good[g]); bad[g] = np.where(s, bad[g], e[g])
            e = (good + bad) / 2; e[end] = step * np.pi / 2; edge.append(e)
        # A point the sun never reaches closes the arc in the middle of its neighbours'.
        ok = np.zeros(w_ * h_, bool); ok[i[~none]] = True; idx = distance_transform_edt(~ok.reshape(h_, w_), return_distances=False, return_indices=True); mid = np.zeros(w_ * h_); mid[i] = (np.maximum(edge[0], -.2) + np.minimum(edge[1], 1.3)) / 2; mid = mid.reshape(h_, w_)[idx[0], idx[1]].ravel()[i]
        for s in (0, 1):
            z = np.zeros(w_ * h_); z[i] = np.where(none, mid + (.09 if s == 0 else -.09), edge[s]) / np.pi + .5; z = z.reshape(h_, w_); out[s, k] = blur(median_filter(z[near[0], near[1]], 7), 1.2)
    return np.vstack([np.hstack([out[s, r * 6 + c] for c in range(6)]) for s in (0, 1) for r in (0, 1)])


def maps(part, parts, name, fit, data, out, brow=None):
    """Bake the three pictures of one head and give its vertices their new places."""
    from PIL import Image
    from scipy.ndimage import gaussian_filter as blur, map_coordinates
    from scipy.spatial import cKDTree
    life = LIFE[name]; rng = np.random.default_rng(life['seed']); raw, f = part['uv'], part['f']; at, head, throat = layout(raw, f)
    S = Sheet(at, f); on = S.on; UV = S.bake(raw); P = S.bake(part['r']) * 1000; lip = np.clip(S.bake(part['lip']), 0, 1)      # millimetres from between the eyes
    # Millimetres to a texel, each way.
    def pace(axis):
        d = np.linalg.norm(np.gradient(P, axis=axis), axis=-1); d = np.where(on, d, np.nan); m = np.nanmedian(d); return np.clip(blur(np.nan_to_num(np.clip(d, m * .2, m * 6), nan=m), 6), .05, 1.5)
    mx, my = pace(1), pace(0); k = on & (P[..., 0] > 10); print('texel', np.median(mx[k]).round(3), np.median(my[k]).round(3), 'mm')
    def photo(n):
        im = np.asarray(Image.open(os.path.normpath(f'{data}/sys/skins/{n}.png')).convert('RGB')).astype(float) / 255; H, W = im.shape[:2]; im = np.where(im > .04045, ((im + .055) / 1.055) ** 2.4, im / 12.92)
        return np.stack([map_coordinates(im[..., k], [(1 - UV[..., 1]) * H - .5, UV[..., 0] * W - .5], order=1, mode='nearest') for k in range(3)], -1)
    # Brown and red parted by what each takes from red and green light.
    def parted(im):
        r, g = -np.log(np.maximum(im[..., 0], .004)), -np.log(np.maximum(im[..., 1], .004)); D = .35 * 1. - .15 * .65
        return (r * 1. - .15 * g) / D, (.35 * g - .65 * r) / D
    # Landmarks.
    r = part['r'] * 1000
    # The red of the lips as five photographs agree on it. It follows the ridge of the figure's mouth.
    raws = [np.asarray(Image.open(os.path.normpath(f'{data}/sys/skins/{n}.png')).convert('RGB')).astype(float) for n in RED]; im = np.mean(raws, 0); H_, W_ = im.shape[:2]
    rosy = [map_coordinates(im[..., k], [(1 - UV[..., 1]) * H_ - .5, UV[..., 0] * W_ - .5], order=1, mode='nearest') for k in (0, 1)]; rosy = blur(np.log(np.maximum(rosy[0], 1) / np.maximum(rosy[1], 1)), 1.6)
    from scipy.ndimage import grey_closing
    lip = grey_closing(smooth(rosy, .235, .43) * smooth(lip, .45, .8), (21, 21)); part['lip'] = map_coordinates(lip, [at[:, 1] - .5, at[:, 0] - .5], order=1) * (part['lip'] > .4)
    mid = abs(r[:, 2]) < 14; tip = r[np.argmax(np.where(mid & (r[:, 1] > -60), r[:, 0], -99))]; lips = r[(part['lip'] > .5) & head]; mouth = np.array([lips[:, 0].max(), lips[:, 1].mean(), lips[:, 2].mean()]); half = np.ptp(lips[:, 2]) / 2
    ear = r[np.argmax(np.where(r[:, 1] > -60, r[:, 2], 0))]; low = r[mid & (r[:, 0] > mouth[0] - 25)][:, 1].min(); print('nose', tip.round(), 'mouth', mouth.round(), half.round(), 'chin', round(low), 'ear', ear.round())
    side = abs(P[..., 2]); p2 = np.stack([side, P[..., 1]], -1); front = smooth(P[..., 0], mouth[0] - 75, mouth[0] - 45)
    # Distance to the opening of the lids, so that painted lashes and whites go.
    lids = cKDTree(part['rim']); L = np.full(on.shape, 40.); w = (side < 60) & (abs(P[..., 1]) < 28); L[w] = lids.query(P[w] / 1000)[0] * 1000
    clean = 1 - smooth(L, 2.0, 7.0)                                      # one where the photographs show an eye
    def calm(a, s=22):
        k = (1 - clean) * on + 1e-6; return a * (1 - clean) + clean * blur(a * k, s) / blur(k, s)

    # The way the skin folds: round the eye, across the forehead, down and out over the cheek, towards the lips, round the neck.
    ty, tx = np.gradient(blur(np.minimum(L, 24.), 3)); two = 0
    for a, w in ((np.arctan2(tx, -ty), 3. * smooth(L, 17, 7)), (np.zeros(on.shape), 1.2 * smooth(P[..., 1], 14, 26) + .8 * smooth(P[..., 1], low + 6, low - 8)),
                 (np.where(P[..., 2] > 0, 1., -1.) * np.where(P[..., 2] * (X_ := np.gradient(blur(P[..., 2], 4), axis=1)) * np.sign(P[..., 2]) > 0, 1., -1.) * .95, 1. * smooth(P[..., 1], 6, -12) * smooth(P[..., 1], low - 4, low + 14)),
                 (np.pi / 2 - .035 * P[..., 2] * np.sign(X_), 1.6 * blob(np.stack([side, P[..., 1]], -1), [0, mouth[1] + 9], [22, 5]) + 1.0 * blob(np.stack([side, P[..., 1]], -1), [0, mouth[1] - 12], [18, 5]))):
        two = two + w * np.exp(2j * a)
    two = blur(two.real, 9) + 1j * blur(two.imag, 9); turn = np.angle(two) / 2
    own = np.random.default_rng(life['seed'] + 100)                      # what came later draws its own lots, so that freckles stay where they were
    folds, fine_ = strokes(turn, 26, 1.7, own), strokes(turn, 12, .95, own)

    # Pigment -------------------------------------------------------------
    red = 0
    for n in RED:
        m, h = parted(photo(n)); red = red + h / len(RED)
    red = calm(red); lipless = np.where(lip > .02, np.nan, red); k = np.isfinite(lipless) * on * 1.; red0 = np.where(lip > .02, blur(np.nan_to_num(lipless) * k, 14) / np.maximum(blur(k, 14), 1e-3), red); base = np.median(red0[(front > .9) & (lip < .01) & on]); red0 = np.clip(red0 - base, -1.2, 1.6)
    m, h = parted(photo(life['photo'])); m, h = calm(m), calm(h); band = lambda a, lo, hi: blur(a, lo) - blur(a, hi)
    fine = np.clip(band(m, .8, 26), -.8, .8); veins = np.clip(band(h, 1.2, 22), -.8, .8)
    n1, n2, n3 = value(P / 9., 1), value(P / 3.1, 2), value(P / 1.15, 3)
    nose = blob(p2, [0, tip[1] + 1], [13, 10]); wing = blob(p2, [16, tip[1] - 3], [6, 8]); cheek = blob(p2, [37, tip[1] + 2], [20, 17]); chin = blob(p2, [0, low + 12], [15, 10]); ears = smooth(side, ear[2] - 12, ear[2] - 4) * smooth(P[..., 1], -48, -40)
    under = blob(p2, [30, -15], [15, 6]); lidup = blob(p2, [31, 8], [17, 6]) ; brow_ = blob(p2, [0, 48], [60, 26]); jaw = smooth(P[..., 1], low + 26, low + 2) * front; around = np.clip(blob(p2, [0, mouth[1]], [32, 15]) - lip, 0, 1)
    # Beside the nose the photographs are full of shadow. What is dark there is no pigment.
    corner = blob(p2, [18, -8], [18, 20]); fine = fine * (1 - .75 * corner); red0, veins = (np.where(a < 0, a * (1 - .85 * corner), a) for a in (red0, veins))
    blood = .42 * red0 + .24 * np.maximum(veins, -.4) + life['blood'] * (.55 * nose + .45 * wing + .42 * cheek * (1 + .35 * n1) + .22 * chin + .75 * ears + .12 * lidup + .20 * under) - .22 * brow_ - .16 * jaw - .10 * around + .10 * n1 + .13 * n2 + .11 * n3
    # Blood lies in a net: pale islands of some millimetres, redder between them, and round every pore a little.
    bent = P + 1.6 * np.stack([value(P / 4.3, 31), value(P / 4.3, 32), value(P / 4.3, 33)], -1); isle = value(bent / 4.6, 34) + .6 * value(bent / 2.1, 35); net = .5 - abs(isle) * 1.6
    warm = np.clip(.35 + cheek + nose + wing + .6 * chin + .4 * under, 0, 1.4); mottle = .30 * net + .26 * value(bent / 1.35, 36) + .20 * value(P / .72, 37); blood += (.38 + .42 * warm) * mottle * on * (1 - .8 * smooth(lip, .1, .6))
    # Under the jaw no sun has spotted the skin: what the photographs have there reads as a rash.
    throaty = np.maximum(smooth(P[..., 1], low + 4, low - 12), smooth(side, 48, 60) * smooth(P[..., 1], -72, -88)); fine = fine * (1 - .80 * throaty); blood -= throaty * (.32 * np.clip(red0, 0, 2) + .28 * veins)
    edge = np.exp(-(L / 1.5) ** 2); blood += .30 * edge; upper = np.exp(-(L / .9) ** 2) * (P[..., 1] > 0)
    brown = .34 * fine * life['patch'] + .06 * n1 + .05 * n2 + .05 * n3 + .10 * under + .04 * lidup + .14 * around - .10 * cheek + .10 * brow_ * .5
    # Years of sun lie on the skin in clouds, with small grains in them.
    cloud = value(bent / 11., 41) + .7 * value(bent / 5.2, 42) + .5 * value(bent / 2.4, 43); brown += life['patch'] * (1 - .8 * smooth(lip, .1, .6)) * (.13 * cloud + .10 * value(P / 1.05, 44) + .07 * value(P / .55, 45)) * (1 - .6 * throaty)
    # Freckles: many small ones where the sun falls, a few moles.
    tri = np.linalg.norm(np.cross(r[f[:, 1]] - r[f[:, 0]], r[f[:, 2]] - r[f[:, 0]]), axis=1) * (at[f].max(1) - at[f].min(1) > 0).all(1)
    def strew(n, chance):
        i = rng.choice(len(f), n, p=tri / tri.sum()); u = rng.random((n, 2)); u[u.sum(1) > 1] = 1 - u[u.sum(1) > 1]; b = np.c_[1 - u.sum(1), u]; q = (r[f[i]] * b[..., None]).sum(1); k = rng.random(n) < chance(q); return q[k], (at[f[i]] * b[..., None]).sum(1)[k]
    sun = lambda q: np.clip(1.2 * blob(np.c_[abs(q[:, 2]), q[:, 1]], [24, tip[1] + 8], [30, 20]) + .35 * blob(np.c_[abs(q[:, 2]), q[:, 1]], [0, 40], [60, 30]), 0, 1) * (q[:, 0] > mouth[0] - 70)
    spots = np.zeros(on.shape); q, a = strew(int(6400 * life['freckle']), sun); n = len(q)
    if n: pits(spots, a, np.clip(rng.lognormal(np.log(.72 * life.get('spot', 1.)), .52, n), .3, 2.3 * life.get('spot', 1.)), rng.uniform(.10, .60, n) * life.get('dark', 1.), mx, my)
    q, a = strew(150, lambda q: np.where(q[:, 1] < 40, .11, 0)); pits(spots, a, np.clip(rng.lognormal(np.log(.8), .3, len(q)), .5, 1.6), rng.uniform(.8, 1.9, len(q)), mx, my)
    brown += np.clip(-spots, 0, 2.2) * (1 - lip) * (.9 + .8 * (life['freckle'] > .9))
    # What only this face has: a few moles in their places, and old scars, pale, smooth and a little drawn in.
    for mz, my_, big in life['moles']:
        g = np.exp(-(((P[..., 2] - mz) / big) ** 2 + ((P[..., 1] - my_) / (big * .9)) ** 2) ** 1.5) * (P[..., 0] > mouth[0] - 80); brown += 1.35 * g; blood += .25 * g
    # Threads of blood that wind and split beside the nose and over the cheek, and a few sore places on the way to healing.
    for _ in range(life['threads']):
        s_ = own.choice([-1, 1]); at0 = np.array([s_ * (own.uniform(13, 21) if own.random() < .6 else own.uniform(24, 46)), tip[1] + own.normal(1, 7)]); way = own.uniform(0, 2 * np.pi); d_ = np.full(on.shape, 9.); near_ = (abs(P[..., 2] - at0[0]) < 11) & (abs(P[..., 1] - at0[1]) < 11) & (P[..., 0] > mouth[0] - 70)
        if near_.sum() < 50: continue
        dots, todo = [], [(at0, way, own.uniform(3.5, 9.))]
        while todo and len(dots) < 260:
            a_, w_, left = todo.pop()
            while left > 0:
                w_ += own.normal(0, .30); a_ = a_ + .16 * np.array([np.cos(w_), np.sin(w_)]); left -= .16; dots.append(a_)
                if own.random() < .035: todo.append((a_, w_ + own.choice([-1, 1]) * own.uniform(.5, 1.1), left * .6))
        dots = np.array(dots); d_[near_] = cKDTree(dots).query(np.stack([P[near_][:, 2], P[near_][:, 1]], 1), distance_upper_bound=1.5)[0]; blood += np.exp(-(d_ / .13) ** 2) * own.uniform(.55, 1.25) * (.7 + .5 * n3) + .12 * np.exp(-(np.minimum(d_, 9) / .9) ** 2)
    sore = np.zeros(on.shape)
    for _ in range(life['sore']):
        z0, y0, big = own.choice([-1, 1]) * own.uniform(8, 48), own.choice([own.uniform(24, 44), own.uniform(low + 6, tip[1] + 2)]), own.uniform(.55, 1.15); g = np.exp(-(((P[..., 2] - z0) ** 2 + (P[..., 1] - y0) ** 2) / big ** 2)) * (P[..., 0] > mouth[0] - 70); sore += g * smooth(L, 6, 9)
        blood += (.75 * g + .30 * np.exp(-(((P[..., 2] - z0) ** 2 + (P[..., 1] - y0) ** 2) / (2.6 * big) ** 2)) * (P[..., 0] > mouth[0] - 70)) * smooth(L, 6, 9); brown += .18 * g * smooth(L, 6, 9)
    scar = np.zeros(on.shape)
    for z0, y0, z1, y1, big in life['scars']:
        a_ = np.array([z1 - z0, y1 - y0], float); t_ = np.clip(((P[..., 2] - z0) * a_[0] + (P[..., 1] - y0) * a_[1]) / (a_ @ a_), 0, 1); d_ = np.hypot(P[..., 2] - z0 - t_ * a_[0] - .5 * np.sin(t_ * 5), P[..., 1] - y0 - t_ * a_[1]) + .12 * n3
        scar = np.maximum(scar, np.exp(-(d_ / big) ** 2) * (.55 + .45 * np.sin(np.pi * t_)) * (P[..., 0] > mouth[0] - 80))
    brown = brown * (1 - .7 * scar) - .30 * scar; blood = blood * (1 - .5 * scar) + .10 * scar
    # The hairs of a shaved beard lie under the skin and darken it.
    beard = life['beard'] * np.clip(smooth(P[..., 1], mouth[1] + 16, mouth[1] - 4) * smooth(side, 78, 58) * front - .0 + blob(p2, [0, mouth[1] + 11], [24, 6]), 0, 1) * (1 - smooth(lip, .0, .3)) * smooth(P[..., 1], low - 34, low - 8)
    if life['beard']:
        stub = np.zeros(on.shape); q, a = strew(60000, lambda q: (q[:, 1] < mouth[1] + 18) * 1.); pits(stub, a, rng.uniform(.13, .20, len(q)), rng.uniform(.5, 1.1, len(q)), mx, my); brown += beard * (.34 + 1.35 * np.clip(-stub, 0, 1.3))
    full = np.zeros(on.shape)
    if life.get('full'):
        # Between the hairs that stand (dress.py) the ground is drawn: short strokes of hair along their way.
        full = whiskers(P, lips, low) * on * (1 - smooth(lip, .05, .45)); fall = value(np.stack([P[..., 2] * 2.6 + .8 * n1, P[..., 1] * .45, P[..., 0] * 1.4], -1), 21); line_ = lambda k, s: value(np.stack([P[..., 2] * k + 1.1 * n1 + .16 * P[..., 1], P[..., 1] * .34 + s, P[..., 0] * k * .6], -1), 21 + s); hair_ = np.clip(.5 + 1.1 * (.6 * line_(3.4, 1) + .4 * line_(6.1, 2)), 0, 1)
        # Towards its edge the ground is made of single strokes, and nowhere is it one even tone.
        full = np.clip(full ** 1.35 * (.42 + 1.05 * hair_) + .10 * fall * full, 0, 1); fall = fall + 1.5 * (hair_ - .5); beard = np.maximum(beard, full)
        brown = np.minimum(brown, .45) * (1 - full) + full * (1.62 + .34 * fall); blood = blood * (1 - .7 * full)
    if life.get('tired'):
        g = life['tired'] * blob(np.stack([side, P[..., 1]], -1), [25, -14], [12, 5.5]) + .45 * life['tired'] * blob(p2, [19, 4], [7, 7]); brown += .42 * g; blood += .34 * g
    # A darker ground under the hairs of the brow, and scalp under the hair.
    # The ground follows how thick the hairs stand, so it runs out where they do, and every
    # hair is drawn into it once more as a soft stroke.
    if brow is not None:
        a_, b_ = brow[:, :3] * 1000, brow[:, 3:] * 1000; a_ = 1.5 * a_ - .5 * b_; t_ = np.linspace(0, 1, 40)[:, None, None]; dots = (a_ + (b_ - a_) * t_); w = (P[..., 1] > 0) & (P[..., 1] < 62) & (side < 78) & on
        to = P[w]; dots = to[cKDTree(to).query(dots.reshape(-1, 3), workers=2)[1]].reshape(dots.shape)      # the hairs hover over the skin: down onto it
        few = dots[::6].reshape(-1, 3); t = cKDTree(few); dens = lambda q: np.exp(-(t.query(q, k=48, distance_upper_bound=4.)[0] / 1.25) ** 2).sum(1); ref = np.percentile(dens(few), 70); thick_ = np.zeros(on.shape); thick_[w] = np.clip(dens(P[w]) / ref, 0, 1.15)
        d = np.full(on.shape, 99.); d[w] = cKDTree(dots.reshape(-1, 3)).query(P[w])[0]; stroke = np.exp(-(d / .15) ** 2)
        ground = blur(thick_, 1.5) ** 1.5; cover_ = life.get('brows', 1.8) * (.36 * ground + .34 * stroke * np.clip(1.6 * thick_, 0, 1)); zone = smooth(P[..., 1], 0, 5) * smooth(P[..., 1], 62, 55) * (side < 78)
        # The shader takes brown beyond a half up here for hair. Whatever is none stays below.
        brown = np.where(zone > 0, np.minimum(brown, .46), brown) + cover_ * zone
    else: ground = np.zeros(on.shape)
    brown += 1.5 * upper
    # Skin darkens where the hair begins.
    if 'line' in part:
        d = S.bake(part['line']) * 1000 + 1.2 * n2; brown += .30 * smooth(d, -6, 1) * (side > 25) * (P[..., 1] > -75) * (1 - .8 * ears)
    # Red lips have no drawn line round them: the colour runs out over a millimetre.
    red_lip = smooth(lip + (.10 * n2 + .08 * n3) * (lip > .02) * (lip < .98), .08, .74); red_lip = blur(red_lip, 4.)
    # The corners of the mouth are a small fold with shade in it. Bare, the fold caught the lamps like a wet thread.
    ends = [lips[np.argmin(lips[:, 2])], lips[np.argmax(lips[:, 2])]]; fold = lambda q: sum(np.exp(-((q[..., 1] - e[1] + .10 * np.maximum((q[..., 2] - e[2]) * np.sign(e[2]), 0)) / 1.5) ** 2 - (((q[..., 2] - e[2]) * np.sign(e[2]) - 1.) / 3.4) ** 2) for e in ends) * (q[..., 0] > ends[0][0] - 9)
    blood += .40 * fold(P); brown += .18 * fold(P)

    # Relief, in millimetres ----------------------------------------------
    # Only what is fine: lumps of some millimetres are what the lens still sees from five metres, and there they read as clay.
    h = .007 * value(P / 2.3, 4) + .012 * value(P / 1.1, 5)
    oily = np.clip(nose + .8 * wing + .55 * blob(p2, [0, 40], [38, 24]) + .55 * chin + .45 * blob(p2, [22, tip[1] + 6], [14, 16]), 0, 1)
    # Fine furrows between small plates of skin.
    seeds, _ = strew(150000, lambda q: (q[:, 0] > -95) * 1.); t = cKDTree(seeds); w = on & (P[..., 0] > mouth[0] - 110); d, _ = t.query(P[w], k=2, workers=2); g = np.zeros(on.shape); g[w] = np.exp(-((d[:, 1] - d[:, 0]) / .16) ** 2); h -= .023 * g * (1 - red_lip) * (.7 + .5 * value(P / 6., 9)); h += .010 * sore
    q, a = strew(130000, lambda q: (q[:, 0] > mouth[0] - 85) * np.clip(.28 + .72 * np.clip(blob(np.c_[abs(q[:, 2]), q[:, 1]], [16, tip[1] + 4], [24, 22]) + .5 * blob(np.c_[abs(q[:, 2]), q[:, 1]], [0, 42], [45, 26]) + .5 * blob(np.c_[abs(q[:, 2]), q[:, 1]], [0, low + 12], [16, 11]), 0, 1), 0, 1))
    z = np.clip(blob(np.c_[abs(q[:, 2]), q[:, 1]], [10, tip[1] + 2], [17, 15]) + .7 * blob(np.c_[abs(q[:, 2]), q[:, 1]], [26, tip[1] + 4], [14, 14]), 0, 1); shy = np.exp(-(lids.query(q / 1000)[0] * 1000 / 7) ** 2)
    # Pores: most are hardly there, some are wide open, and on the cheek they are drawn out along the folds.
    open_ = np.clip(own.lognormal(0, .30, len(q)), .55, 1.85); pits(h, a, (.128 + .062 * z) * open_, life['pores'] * (.022 + .036 * z) * open_ ** 1.2 * own.uniform(.35, 1.5, len(q)) * (1 - .8 * shy), mx, my, turn, 1.45)
    # The fine lines that every skin has, the youngest too: closest round the eyes, then across the forehead.
    aged = .45 + .55 * min(life['lines'], 2.2); where = .85 * smooth(L, 1.2, 3.) * smooth(L, 16, 6) * smooth(P[..., 1], 7, 0) + .55 * smooth(P[..., 1], 16, 28) + .30 * smooth(P[..., 1], 4, -10) + .5 * throaty; where = where * (1 - red_lip) * (P[..., 0] > mouth[0] - 100) * (1 - .7 * nose)
    cut = np.clip(-folds - .55, 0, 2.2); h -= aged * where * (.030 * cut * (.7 + .6 * value(P / 7., 51)) + .013 * np.clip(-fine_ - .3, 0, 2.))
    pores = h.copy()
    # Lines that photographs of older faces show in the same places: at the eye, beside the nose, across the brow.
    lum = calm(np.log(np.maximum(photo(life['old']).mean(-1), .003)), 14) * 1.; crease = np.clip(-band(lum, 1.4, 8.) - .03, 0, .15); old = blur(crease, 1.7) * (1 - smooth(P[..., 1], 20, 32) * smooth(side, 24, 38)) * (1 - smooth(P[..., 1], 3, 8) * smooth(P[..., 1], 42, 34) * smooth(side, 10, 17)) * smooth(P[..., 1], -34, -20) * smooth(P[..., 0], mouth[0] - 80, mouth[0] - 60) * (1 - smooth(lip, 0, .2)) * smooth(L, 1., 3.) * (1 - .8 * ears)
    # Between lid and brow the photograph shows its own brow, which lies elsewhere on this head: scribbles on the lid.
    h -= life['lines'] * .9 * old * (1 - .85 * corner)
    # Lines made by squinting into the sun: a fan from the outer corner, two folds under the lid.
    for k in (-1, 1):
        q = part['rim']; q = q[np.sign(q[:, 2]) == k] * 1000; o = q[np.argmax(abs(q[:, 2]))]; u, v = (side - abs(o[2])), P[..., 1] - o[1]; own = (np.sign(P[..., 2]) == k) & (u > -26) & (u < 30) & (abs(v) < 30)
        rr, th = np.hypot(u + 5, v), np.arctan2(v, u + 5)
        for th0, dp, ln in ((.62, .5, 15), (.30, .9, 19), (-.04, 1., 21), (-.36, .8, 18), (-.70, .45, 14)):
            c_ = th0 + rng.normal(0, .05) + .010 * (rr - 9); h -= own * life['lines'] * .085 * dp * np.exp(-((th - c_) * rr / .50) ** 2) * smooth(rr, 6, 10) * smooth(rr, ln, ln - 8)
        for dv, dp in ((5.6, .8), (8.8, .6)):
            y0 = -dv - 3.2 * np.sqrt(np.clip(1 - ((u + 15) / 17) ** 2, 0, 1)); h -= own * life['lines'] * .065 * dp * np.exp(-((v - y0) / .60) ** 2) * smooth(abs(u + 15), 16, 9)
    # Rings of the neck.
    for y0, dp in ((low - 26, .055), (low - 47, .045)): h -= dp * np.exp(-((P[..., 1] - y0 - .10 * side + .7 * value(P / 21., 1)) / 2.6) ** 2) * smooth(P[..., 1], low - 8, low - 18) * (.5 + .5 * n1)
    # Lips: creases run from the wet line out to the edge, deeper on the lower lip.
    hz = P[..., 2] - mouth[2]; lower = smooth(P[..., 1], mouth[1] + 1.5, mouth[1] - 1.5); s = hz * (1 - .10 * (P[..., 1] - mouth[1]) / 6 * np.sign(.5 - lower)) + .35 * value(P / 2.2, 11); one = lambda x, k: value(np.stack([x, x * 0 + k, x * 0 + .5], -1), 12)
    c1 = np.exp(-(one(s / 1.25, 3.) / .20) ** 2); c2 = np.exp(-(one(s / .62, 7.) / .24) ** 2); body = red_lip * smooth(abs(hz), half + 1, half - 7)
    h -= body * (.080 * c1 + .035 * c2) * (.75 + .4 * lower) * (.6 + .4 * value(P / 3.5, 13)); h += .022 * blur(np.exp(-((lip - .42) / .20) ** 2) * (lip > .02), 5) * smooth(abs(hz), half, half - 12)
    if life['beard']: h += beard * .05 * np.clip(-stub, 0, 1.2)
    h = h * (1 - .8 * scar) - .035 * scar
    h *= 1 - .5 * throaty; h *= 3.6; h = h * on + blur(h, 3) * ~on; across = np.gradient(h, axis=1) / mx; up = -np.gradient(h, axis=0) / my; far = ~on & (blur(on * 1., 2) < .02); across[far] = up[far] = 0
    print('slope', np.percentile(abs(across[on]), [50, 90, 99]).round(3), 'height', np.percentile(h[on], [1, 50, 99]).round(3))
    # A pore is a dark hole. A crease is only shade: coloured as deeply, the lines at an old eye were scratches.
    hollow = np.clip(-band(pores * 3.6 * (1 - .5 * throaty), .6, 5.) - .22 * band(h, .6, 5.), 0, .12) / .12 * (1 - .9 * full) * smooth(P[..., 1], low - 12, low + 6) * (1 - .8 * corner)

    # The people of the career carry their skin in a picture of their whole body: they ask for the numbers (cast_face.py).
    if part.get('ask'):
        oil = np.clip(.34 + .52 * oily + .24 * red_lip - .24 * cheek - .12 * beard + .10 * n1 + .10 * value(P / 24., 15), 0, 1); return dict(on=on, near=S.near, brown=brown, blood=blood, red=red_lip * life.get('lips', .9), pit=np.clip(1.25 * hollow - .10, 0, 1), h=h, oil=np.maximum(oil, np.exp(-(L / 1.) ** 2)), lids=L, at=P)
    to8 = lambda *a: (np.clip(np.stack(a, -1), 0, 1) * 255 + .5).astype('u1'); fill = lambda a: a[S.near[0], S.near[1]]
    scale = lambda a, k: fill(.5 + a * k); os.makedirs(out, exist_ok=True)
    Image.fromarray(to8(scale(brown + np.minimum((hollow - .2) * .15 * (1 - red_lip), np.where((P[..., 1] > 0) & (P[..., 1] < 62), np.maximum(.48 - brown, 0), 9.)), .22), scale(blood + (hollow - .2) * .24, .22), fill(np.where(red_lip > .015, .16 + .84 * red_lip * life.get('lips', .9), .13 * np.clip(1.25 * hollow - .10, 0, 1))))).save(f'{out}/{name}.webp', quality=92, method=6)
    Image.fromarray(np.hstack([to8(.5 + across * .625)[..., 0], to8(.5 + up * .625)[..., 0]])).save(f'{out}/{name}-relief.webp', quality=92, method=6)
    if os.environ.get('PIGMENT'): return                                 # a try of colours and relief alone takes a third of the time

    # Shade ----------------------------------------------------------------
    Q = Sheet(at, f, 4); p, nrm = Q.bake(part['p']), Q.bake(part['n']); nrm /= np.maximum(np.linalg.norm(nrm, axis=-1, keepdims=True), 1e-9); import trimesh
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    V, F, o = [], [], 0
    for mat, a in parts.items():
        for b in a:
            if mat not in ('strand', 'eye', 'locks', 'vest') and (b['p'][:, 1].max() > .35): V.append(b['p']); F.append(b['f'] + o); o += len(b['p'])
    ray = RayMeshIntersector(trimesh.Trimesh(np.vstack(V), np.vstack(F), process=False)); w = Q.on; pp, nn = p[w], nrm[w]; tt = np.cross(nn, np.where(abs(nn[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]])); tt /= np.linalg.norm(tt, axis=1, keepdims=True); ss = np.cross(nn, tt); acc = np.zeros(len(pp)); wall = np.zeros(len(pp)); N = 72
    for i in range(N):
        u = (i + rng.random(len(pp))) / N; a_ = rng.random(len(pp)) * 2 * np.pi; rr = np.sqrt(u); d = tt * (rr * np.cos(a_))[:, None] + ss * (rr * np.sin(a_))[:, None] + nn * np.sqrt(1 - u)[:, None]; org = pp + nn * .0004
        loc, ri, _ = ray.intersects_location(org, d, multiple_hits=False); x = np.full(len(pp), 9.); x[ri] = np.linalg.norm(loc - org[ri], axis=1); acc += np.clip(x / .16, 0, 1) ** .7; wall += (x < .012) / N
    open_ = np.zeros(w.shape); open_[w] = acc / N; walls = np.zeros(w.shape); walls[w] = wall
    # Flesh: how far a ray travels inside before it leaves on the other side.
    solid = RayMeshIntersector(trimesh.Trimesh(part['p'], f, process=False)); thick = np.zeros(len(pp)); M = 24
    for i in range(M):
        u = (i + rng.random(len(pp))) / M * .35; a_ = rng.random(len(pp)) * 2 * np.pi; rr = np.sqrt(u); d = -(nn * np.sqrt(1 - u)[:, None] + tt * (rr * np.cos(a_))[:, None] + ss * (rr * np.sin(a_))[:, None]); org = pp - nn * .0003
        loc, ri, _ = solid.intersects_location(org, d, multiple_hits=False); x = np.full(len(pp), .05); x[ri] = np.linalg.norm(loc - org[ri], axis=1); thick += np.exp(-x / .0042) / M
    thin = np.zeros(w.shape); thin[w] = thick * (1 - np.exp(-(cKDTree(part['rim']).query(Q.bake(part['r'])[w])[0] / .015) ** 2)); near = Q.near; open_, thin = (blur(a[near[0], near[1]], s_) for a, s_ in ((open_, .9), (thin, 1.4)))
    # The nostrils of the figure are shallow, and a shallow one is as pale as a cheek. Nobody sees to the end of a real one.
    q_ = Q.bake(part['r']) * 1000; pit = np.clip(1.8 * blob(np.stack([abs(q_[..., 2]), q_[..., 1]], -1), [8., tip[1] - 5.], [7., 6.]), 0, 1) * (q_[..., 0] > mouth[0] - 14); m_ = pit > .6; print('nostrils', m_.sum(), np.percentile(walls[m_], [10, 30, 50, 70, 90]).round(2)); pit = blur(pit * smooth(walls, .08, .28), .8); open_ = open_ * (1 - .97 * pit) * (1 - .52 * np.clip(fold(q_), 0, 1)); thin = thin * (1 - .8 * pit)
    sun = horizon(part, np.vstack(V), np.vstack(F), at, f)
    size = (WIDE // 2, HIGH // 2); grow = lambda a: np.asarray(Image.fromarray(a.astype('f')).resize(size, Image.BICUBIC)); less = lambda a: np.asarray(Image.fromarray(a.astype('f')).resize(size, Image.BOX))
    oil = np.clip(.34 + .52 * oily + .24 * red_lip - .24 * cheek - .12 * beard + .10 * n1 + .10 * value(P / 24., 15), 0, 1)
    # The rims of the lids are always wet.
    oil = np.maximum(oil, np.exp(-(L / 1.0) ** 2))

    Image.fromarray(to8(grow(open_), grow(np.clip(thin * 1.25, 0, 1)), less(oil))).save(f'{out}/{name}-shade.webp', quality=97, method=6)
    Image.fromarray(to8(sun)[..., 0]).save(f'{out}/{name}-sun.webp', quality=86, method=6)
    part['uv'] = np.stack([at[:, 0] / WIDE, 1 - at[:, 1] / HIGH], 1)
    # What lies in the sockets and the mouth reads one dark, wet corner of the sheet.
    part['c'][:, 3] = (head | throat) * 1.
    # How tightly the head is rounded at each point, one over millimetres in thirds.
    own, g = part['own'], part['whole']; q = np.zeros((own.max() + 1, 3)); nq = q.copy(); q[own], nq[own] = part['p'] * 1000, part['n']; e = np.unique(np.sort(np.concatenate([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1), axis=0)
    d = q[e[:, 0]] - q[e[:, 1]]; k = ((nq[e[:, 0]] - nq[e[:, 1]]) * d).sum(1) / np.maximum((d * d).sum(1), .04); bend, num = np.zeros(len(q)), np.zeros(len(q))
    for a in (0, 1): np.add.at(bend, e[:, a], k); np.add.at(num, e[:, a], 1)
    bend = abs(bend / np.maximum(num, 1))
    for _ in range(5):
        s_ = np.zeros(len(q)); np.add.at(s_, e[:, 0], bend[e[:, 1]]); np.add.at(s_, e[:, 1], bend[e[:, 0]]); bend = .4 * bend + .6 * s_ / np.maximum(num, 1)
    part['c'][:, 1] = np.clip(bend[own] / .33, 0, 1); print('bend', np.percentile(bend, [10, 50, 90, 99]).round(3))
    print({k: os.path.getsize(f'{out}/{name}{k}.webp') // 1024 for k in ('', '-relief', '-shade', '-sun')}, 'KB')


if __name__ == '__main__':
    data, which, work, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
    d = pickle.load(open(f'{work}/parts{which}.pkl', 'rb')); maps(d['parts']['skin'][0], d['parts'], d['spec']['name'], d['fit'], data, out, d.get('brow'))

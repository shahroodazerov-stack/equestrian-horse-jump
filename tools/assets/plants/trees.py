"""Pictures of real trees that can be lit again.

    python3 -I trees.py SCANS OUT [name ...]

SCANS holds one folder per Poly Haven model (CC0). Each tree is drawn from
six sides and from above. Beside its colour every pixel stores how much
light would reach it from the right, the left, above, the front and the
back, and from an open sky, so the game can put the sun anywhere. Light is
followed through the crown with a grid of measured leaf area.

Olives, umbrella pines and cypresses are assembled from scanned branches.
"""
import json, os, sys
import numpy as np
import numba as nb
from PIL import Image

unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
DATA = OUT = ''


class Scan:
    """Every variant of one download, as lists of surfaces."""
    kept = {}

    def __new__(cls, name):
        if name not in cls.kept:
            cls.kept[name] = object.__new__(cls); cls.kept[name].read(name)
        return cls.kept[name]

    def read(self, name):
        root = f'{DATA}/{name}/'; g = json.load(open(root + name + '.gltf')); blobs = [np.fromfile(root + b['uri'], 'u1') for b in g['buffers']]
        def take(i):
            a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1'}[a['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
            o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return blobs[v['buffer']][o:o + a['count'] * n * np.dtype(t).itemsize].view(t).reshape(-1, n)
        looks = []
        for m in g['materials']:
            p = m.get('pbrMetallicRoughness', {}); t = p.get('baseColorTexture')
            uri = g['images'][g['textures'][t['index']]['source']]['uri']; im = np.asarray(Image.open(root + uri).convert('RGB'), 'f4') / 255; rgb = lin(im); al = np.ones(rgb.shape[:2], 'f4')
            for k in ('alpha', 'opacity'):
                q = root + uri.replace('_diff_', f'_{k}_').rsplit('.', 1)[0] + '.png'
                if os.path.exists(q):
                    al = np.asarray(Image.open(q).convert('L').resize(rgb.shape[1::-1]), 'f4') / 255
            looks.append(np.dstack([rgb, al]).astype('f4'))
        self.parts = {}
        for n in g['nodes']:
            if 'mesh' not in n: continue
            key = n['name'].replace(name, '').replace('_LOD0', '').strip('_').lower(); out = []
            for q in g['meshes'][n['mesh']]['primitives']:
                a = q['attributes']; v = take(a['POSITION']).astype('f4') * np.array(n.get('scale', [1, 1, 1]), 'f4'); leaf = bool(looks[q['material']][..., 3].min() < .5) or 'lea' in g['materials'][q['material']]['name'] or 'twig' in g['materials'][q['material']]['name']
                out.append(dict(v=v, n=take(a['NORMAL']).astype('f4'), uv=(take(a[k[0]]) if (k := sorted(k for k in a if k.startswith('TEXCOORD'))) else np.zeros((len(v), 2))).astype('f4'), f=take(q['indices']).reshape(-1, 3).astype('i4'), tex=looks[q['material']], leaf=leaf))
            self.parts[key] = out

    def __getitem__(self, k):
        return self.parts[k] if k in self.parts else list(self.parts.values())[0]


def turn(yaw=0, pitch=0, roll=0):
    c, s = np.cos, np.sin
    Y = np.array([[c(yaw), 0, s(yaw)], [0, 1, 0], [-s(yaw), 0, c(yaw)]]); X = np.array([[1, 0, 0], [0, c(pitch), -s(pitch)], [0, s(pitch), c(pitch)]]); Z = np.array([[c(roll), -s(roll), 0], [s(roll), c(roll), 0], [0, 0, 1]])
    return Y @ X @ Z


class Tree:
    def __init__(self): self.items = []; self.tint = np.ones(3)

    def add(self, parts, at=(0, 0, 0), size=1., R=None, tint=(1, 1, 1), leaves=True, wood=True, squash=(1, 1, 1)):
        R = np.eye(3) if R is None else R
        for p in parts:
            if (leaves if p['leaf'] else wood): self.items.append((p, (R * size * np.array(squash)).astype('f4'), R.astype('f4'), np.array(at, 'f4'), np.array(tint, 'f4')))
        return self

    def limb(self, pts, radii, bark, sides=10, wrap=2.):
        """A bent, tapering stem with scanned bark."""
        pts = np.array(pts, float); radii = np.array(radii, float); t = unit(np.gradient(pts, axis=0)); up = np.array([.31, .17, .93]); a = unit(np.cross(t, up)); b = np.cross(t, a); th = np.linspace(0, 2 * np.pi, sides + 1)
        n = a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]; v = pts[:, None] + n * radii[:, None, None]
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, sides + 1)[None] * max(1, round(radii[0] * 6.28 / wrap * 1.5)), run[:, None] / wrap), -1)
        k = np.arange((len(pts) - 1) * (sides + 1)).reshape(-1, sides + 1)[:, :-1].ravel(); q = sides + 1; f = np.r_[np.c_[k, k + 1, k + q], np.c_[k + 1, k + q + 1, k + q]]
        self.items.append((dict(v=v.reshape(-1, 3).astype('f4'), n=n.reshape(-1, 3).astype('f4'), uv=uv.reshape(-1, 2).astype('f4'), f=f.astype('i4'), tex=bark, leaf=False), np.eye(3, dtype='f4'), np.eye(3, dtype='f4'), np.zeros(3, 'f4'), np.ones(3, 'f4')))
        return self

    def centre(self):
        lo, hi = self.bounds(); c = (lo + hi) / 2 * [1, 0, 1]; self.items = [(p, M, R, at - c.astype('f4'), t) for p, M, R, at, t in self.items]; return self

    def bounds(self):
        lo, hi = np.full(3, 1e9), np.full(3, -1e9)
        for p, M, _, at, _ in self.items:
            q = p['v'][::max(1, len(p['v']) // 4000)] @ M.T + at; lo = np.minimum(lo, q.min(0)); hi = np.maximum(hi, q.max(0))
        return lo, hi

    def scatter(self):
        """Centre and area of a sample of the leaves and of the wood."""
        P, A = [], []
        for p, M, _, at, _ in self.items:
            f = p['f']; k = max(1, len(f) // 60000, len(f) * len(self.items) // 12000000); f = f[::k]; v = p['v']; a, b, c = (v[f[:, i]] @ M.T for i in range(3)); area = np.linalg.norm(np.cross(b - a, c - a), axis=1) * .5 * k
            if p['tex'][..., 3].min() < .5:
                uv = p['uv'][f].mean(1); t = p['tex']; al = t[(np.floor((uv[:, 1] % 1) * t.shape[0])).astype(int) % t.shape[0], np.floor((uv[:, 0] % 1) * t.shape[1]).astype(int) % t.shape[1], 3]; area = area * (.25 + .75 * (al > .4))
            P.append((a + b + c) / 3 + at); A.append(area)
        return np.concatenate(P), np.concatenate(A)


@nb.njit(cache=True, fastmath=True)
def draw(V, N, UV, F, tex, tint, flag, zb, out):
    H, W = zb.shape; th, tw = tex.shape[0], tex.shape[1]
    for t in range(len(F)):
        a, b, c = F[t]; x0, y0, x1, y1, x2, y2 = V[a, 0], V[a, 1], V[b, 0], V[b, 1], V[c, 0], V[c, 1]; area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(area) < 1e-9: continue
        for y in range(max(0, int(np.ceil(min(y0, y1, y2) - .5))), min(H - 1, int(np.floor(max(y0, y1, y2) - .5))) + 1):
            for x in range(max(0, int(np.ceil(min(x0, x1, x2) - .5))), min(W - 1, int(np.floor(max(x0, x1, x2) - .5))) + 1):
                px, py = x + .5, y + .5; w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area; w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area; w2 = 1 - w0 - w1
                if w0 < 0 or w1 < 0 or w2 < 0: continue
                z = w0 * V[a, 2] + w1 * V[b, 2] + w2 * V[c, 2]
                if z <= zb[y, x]: continue
                u = w0 * UV[a, 0] + w1 * UV[b, 0] + w2 * UV[c, 0]; v = w0 * UV[a, 1] + w1 * UV[b, 1] + w2 * UV[c, 1]; e = tex[int(np.floor(v * th)) % th, int(np.floor(u * tw)) % tw]
                if e[3] < .4: continue
                zb[y, x] = z; nx = w0 * N[a, 0] + w1 * N[b, 0] + w2 * N[c, 0]; ny = w0 * N[a, 1] + w1 * N[b, 1] + w2 * N[c, 1]; nz = w0 * N[a, 2] + w1 * N[b, 2] + w2 * N[c, 2]; l = max(1e-6, (nx * nx + ny * ny + nz * nz) ** .5)
                if nz < 0: l = -l
                o = out[y, x]; o[0] = e[0] * tint[0]; o[1] = e[1] * tint[1]; o[2] = e[2] * tint[2]; o[3] = 1; o[4] = nx / l; o[5] = ny / l; o[6] = nz / l; o[7] = flag


def light(cloud, B, img, zb, scale, w, h, ss, base, extinction):
    """Transmission of the crown along five axes, seen by each pixel."""
    P, A = cloud; q = P @ B; lo = q.min(0) - .3; hi = q.max(0) + .3; cell = max((hi - lo).max() / 110, .05); n = np.ceil((hi - lo) / cell).astype(int) + 1
    k = ((q - lo) / cell).astype(int); grid = np.bincount(np.ravel_multi_index(k.T, n), A, n.prod()).reshape(n) / cell ** 2 * extinction
    from scipy.ndimage import gaussian_filter, map_coordinates
    grid = gaussian_filter(grid, .8)
    past = lambda g, ax: np.cumsum(g, ax) - g * .5
    R = np.flip(past(np.flip(grid, 0), 0), 0); L = past(grid, 0); U = np.flip(past(np.flip(grid, 1), 1), 1); F = np.flip(past(np.flip(grid, 2), 2), 2); K = past(grid, 2)
    y, x = np.nonzero(img[..., 3] > 0); p = np.stack([((x + .5) / ss - w / 2) / scale, (h - (y + .5) / ss) / scale - base, zb[y, x]], 1); at = ((p - lo) / cell - .5).T; nrm = img[y, x, 4:7]; leaf = img[y, x, 7]
    T = [np.exp(-map_coordinates(g, at, order=1, mode='nearest')) for g in (R, L, U, F, K)]; out = np.zeros((*img.shape[:2], 6), 'f4')
    for i, (t, d) in enumerate(zip(T, ([1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]))):
        c = nrm @ np.array(d, 'f4'); face = np.where(c > 0, c, -c * .55 * leaf); out[y, x, i] = t * (.22 * leaf + (1 - .22 * leaf) * face)
    out[y, x, 5] = .42 * T[2] + .16 * (T[0] + T[1] + T[3]) + .10 * T[4]
    return out


def picture(tree, cloud, az, el, w, h, scale, base, ss=3, extinction=.42):
    D = np.array([np.cos(el) * np.sin(az), np.sin(el), np.cos(el) * np.cos(az)]); X = unit(np.cross([0, 1., 0], D)) if el < 1.5 else np.array([np.cos(az), 0, -np.sin(az)]); Y = np.cross(D, X); B = np.stack([X, Y, D], 1).astype('f4')
    zb = np.full((h * ss, w * ss), -1e9); out = np.zeros((h * ss, w * ss, 8), 'f4')
    for p, M, R, at, tint in tree.items:
        q = (p['v'] @ M.T + at) @ B; V = np.stack([(q[:, 0] * scale + w / 2) * ss, (h - (q[:, 1] + base) * scale) * ss, q[:, 2]], 1).astype('f8'); draw(V, (p['n'] @ R.T) @ B, p['uv'], p['f'], p['tex'], tint * tree.tint, float(p['leaf']), zb, out)
    lit = light(cloud, B, out, zb, scale, w, h, ss, base, extinction); a = out[..., 3:4]
    full = np.concatenate([out[..., :3], lit], 2) * a; full = full.reshape(h, ss, w, ss, 9).mean((1, 3)); a = a.reshape(h, ss, w, ss, 1).mean((1, 3))
    return np.concatenate([full[..., :3] / np.maximum(a, 1e-6), a, full[..., 3:] / np.maximum(a, 1e-6)], 2)


# Specimens -----------------------------------------------------------------
def rng(k): return np.random.default_rng(k)


def bark(name, mat):
    return next(p['tex'] for v in Scan(name).parts.values() for p in v if not p['leaf'] and p['tex'].shape and mat in name + str(mat))


def curve(a, b, bend, n=9):
    t = np.linspace(0, 1, n)[:, None]; return np.array(a) * (1 - t) + np.array(b) * t + np.array(bend) * (4 * t * (1 - t))


def olive(k):
    """Old trees with split trunks. The leaves are given the grey bloom of an olive."""
    s = Scan(['island_tree_01', 'island_tree_02'][k])['']; return Tree().add(s, wood=False, tint=(.92, .93, 1.65)).add(s, leaves=False, tint=(1.05, 1, .95))


def crowned(k):
    """The limbs of one scan under a closed summer crown, like a lime or a plane."""
    r = rng(60 + k); t = Tree(); frame = Scan('jacaranda_tree')['']; size = [.62, .70][k]; squash = [(.86, 1.12, .86), (1.05, .92, 1.05)][k]; t.add(frame, size=size, leaves=False, tint=(1.1, 1.05, 1.0), squash=squash)
    twigs = max((p for p in frame if not p['leaf']), key=lambda p: len(p['f']))['v'] * size * np.array(squash); twigs = twigs[twigs[:, 1] > 4.2]; at = [twigs[r.integers(len(twigs))]]
    while len(at) < 64:                                                  # spread the sprays evenly over the branch tips
        c = twigs[r.integers(len(twigs), size=60)]; at.append(c[np.linalg.norm(c[:, None] - np.array(at)[None], axis=2).min(1).argmax()])
    leafy = [[p for p in Scan(n)[''] if p['leaf'] or len(p['f']) > 1e5] for n in ('island_tree_01', 'island_tree_02')]
    for i, c in enumerate(at): t.add(leafy[i % 2], c - [0, 2.0, 0], .62 + .25 * r.random(), turn(r.random() * 6.28, (r.random() - .5) * .7, (r.random() - .5) * .7), np.array([[.62, .78, .70], [.70, .80, .62]][k]) * (.88 + .24 * r.random()))
    return t


def stone(k):
    """Pinus pinea. Bare, reddish trunk under a flat parasol."""
    r = rng(80 + k); t = Tree(); s = Scan('pine_sapling_small'); wood = Scan('pine_sapling_small')['a'][0]['tex']; H = 11.; R = 4.5 + .5 * k; top = np.array([.5 - k * .9, 6.4, .3]); red = wood.copy(); red[..., :3] *= np.array([1.5, 1.1, .85])
    t.limb(curve([0, -.3, 0], top, [-.22 + .4 * k, 0, .15], 16), np.linspace(.34, .21, 16), red, 14, 2.9)
    for i in range(7):
        a = i * 2.4 + r.random() * .5; d = R * (.22 + .26 * r.random()); node = np.array([np.cos(a) * d, 6.9 + .5 * r.random(), np.sin(a) * d]) + top * [1, 0, 1]; root = top - [0, 1.3 * r.random() ** 2, 0]
        t.limb(curve(root, node, [np.cos(a) * .35, -.25 + .3 * r.random(), np.sin(a) * .35]), np.linspace(.13, .07, 9), red, 9, 1.)
        for j in range(4):
            b = a + (j - 1.5) * .55 + r.normal() * .15; e = R * (.55 + .33 * r.random()); at = np.array([np.cos(b) * e, 8.2 - .06 * e + .5 * r.random(), np.sin(b) * e]) + top * [1, 0, 1]
            t.limb(curve(node, at, [np.cos(b) * .2, -.18, np.sin(b) * .2]), np.linspace(.065, .02, 9), red, 6, 1.)
    n = 760; lobes = np.array([[np.cos(i * 2.4) * R * .62 * (i > 0), np.sin(i * 2.4) * R * .62 * (i > 0)] for i in range(9)]) + r.normal(size=(9, 2)) * .3
    for i in range(n):
        q = (i + .5) / n; d = R * np.sqrt(q); a = i * 2.39996; x, z = np.cos(a) * d, np.sin(a) * d; dome = np.sqrt(max(0, 1 - (d / R) ** 2 * .97)); lump = np.exp(-((lobes - [x, z]) ** 2).sum(1) / 1.7).max(); y = 7.55 + (1.45 + 1.35 * lump) * dome - 1.7 * dome * r.random() ** 2; lean = .85 * d / R
        t.add(s['abc'[i % 3]], np.array([x, y, z]) + top * [1, 0, 1], .72 + .34 * r.random(), turn(np.pi / 2 - a, 0, 0) @ turn(0, lean + (r.random() - .5) * .6, 0) @ turn(r.random() * 6.28), np.array([.80, .92, .62]) * (.8 + .4 * r.random()), wood=False)
    return t


def thinned(parts, share, seed=7):
    """A part of the needles of a scan, whole ones. A tree of a thousand sprays needs no more."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    out = []; r = rng(seed)
    for p in parts:
        if not p['leaf']: continue
        f = p['f']; _, first = np.unique(p['v'].round(5), axis=0, return_inverse=True); g = first.ravel()[f]; n = g.max() + 1
        k, lab = connected_components(coo_matrix((np.ones(len(g) * 2), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), shape=(n, n)), directed=False)
        f = f[(r.random(k) < share)[lab[g[:, 0]]]]; used, f = np.unique(f, return_inverse=True); out.append({**p, 'v': p['v'][used], 'n': p['n'][used], 'uv': p['uv'][used], 'f': f.reshape(-1, 3).astype('i4')})
    return out


def grove(k):
    """Pinus pinea in a closed wood by the sea: a short bare trunk that forks, and over it a deep dome of cushions with shade between them."""
    r = rng(120 + k); t = Tree(); s = Scan('pine_sapling_small'); few = [thinned(s[q], .20) for q in 'abc']; wood = s['a'][0]['tex'].copy(); wood[..., :3] *= np.array([1.35, 1.12, .95]); R = [4.9, 4.5, 5.3][k]; low, deep = [4.9, 5.6, 4.3][k], [5.0, 4.6, 5.3][k]; top = np.array([.5 - .45 * k, low - 1.2, .35 - .3 * k])
    t.limb(curve([0, -.3, 0], top, [-.30 + .3 * k, 0, .18], 16), np.linspace(.33, .23, 16), wood, 14, 2.9); lobes = []
    n = [38, 33, 42][k]
    for i in range(n):                                                    # cushions: large ones hang at the rim, smaller ones sit higher up
        q = (i + .5) / n; e = R * .82 * np.sqrt(1 - q); a = i * 2.39996 + r.normal() * .25; size = (1.62 - .42 * q) * (.80 + .40 * r.random()); up = low + .75 + (deep - 1.55) * (1 - (e / R) ** 2 * 1.35) + r.normal() * .28
        lobes.append((np.array([np.cos(a) * e * (1 + .04 * r.normal()), up, np.sin(a) * e]) + top * [.8, 0, .8], size))
    for i in range(6):                                                    # five or six limbs carry them
        a = i * 1.07 + r.random() * .4; d = R * (.34 + .14 * r.random()); node = np.array([np.cos(a) * d, low + .35 + .5 * r.random(), np.sin(a) * d]) + top * [1, 0, 1]
        t.limb(curve(top - [0, .9 * r.random() ** 2, 0], node, [np.cos(a) * .3, -.2, np.sin(a) * .3]), np.linspace(.15, .085, 9), wood, 9, 1.)
        for c, size in sorted(lobes, key=lambda o: np.linalg.norm(o[0] - node))[:4]: t.limb(curve(node, c - [0, size * .35, 0], [0, -.18, 0]), np.linspace(.07, .022, 9), wood, 6, 1.)
    dark = np.ones((160, 160, 4), 'f4'); dark[..., :3] = np.array([.071, .109, .025]) * (.45 + .9 * r.random((160, 160, 1)) ** 1.4)
    for c, size in lobes:
        m = int(80 * size ** 2); warm = .90 + .22 * r.random()
        # The needles inside a cushion keep each other in the dark: nobody looks through it.
        u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 15), np.linspace(.04, np.pi - .04, 9)); w = .60 * size * (1 + .20 * np.sin(3 * u + c[0]) * np.sin(2 * v + c[2])); d = np.stack([np.cos(u) * np.sin(v), np.cos(v), np.sin(u) * np.sin(v)], -1); P = (c + d * w[..., None] * [1, .62, 1]).reshape(-1, 3)
        g = np.arange(8 * 15).reshape(8, 15)[:, :14].ravel(); t.items.append((dict(v=P.astype('f4'), n=d.reshape(-1, 3).astype('f4'), uv=np.stack([u, v], -1).reshape(-1, 2).astype('f4'), f=np.r_[np.c_[g, g + 1, g + 15], np.c_[g + 1, g + 16, g + 15]].astype('i4'), tex=dark, leaf=True), np.eye(3, dtype='f4'), np.eye(3, dtype='f4'), np.zeros(3, 'f4'), np.ones(3, 'f4')))
        for i in range(m):                                                # tufts stand off it on all sides but the lower one
            q = (i + .5) / m; y = 1 - 1.86 * q; w = np.sqrt(max(0, 1 - y * y)); a = i * 2.39996 + r.random() * .5; out = np.array([np.cos(a) * w, y * .66, np.sin(a) * w]); at = c + out * size * (.60 + .20 * r.random())
            t.add(few[i % 3], at - np.array([0, .12, 0]), .56 + .24 * r.random(), turn(np.pi / 2 - a, 0, 0) @ turn(0, 1.0 * w + (r.random() - .5) * .5, 0) @ turn(r.random() * 6.28), np.array([.76, 1.05, .48]) * warm * (.82 + .36 * r.random()), wood=False)
    return t


def cypress(k):
    """Cupressus sempervirens, a dark flame of upright sprays."""
    r = rng(100 + k); t = Tree(); s = Scan('fir_sapling'); H = 10.; W = .92 + .2 * k
    t.limb(curve([0, -.2, 0], [0, 8.5, 0], [.06, 0, 0]), np.linspace(.16, .03, 9), Scan('pine_sapling_small')['a'][0]['tex'], 9, 1.)
    n = 640
    for i in range(n):
        q = (i + .5) / n; y = .25 + 9.1 * q ** 1.08; wide = W * np.interp(q, [0, .08, .3, .6, .85, 1], [.55, .85, 1, .82, .42, .04]) * (1 + .13 * np.sin(q * 23 + k)); a = i * 2.39996; d = wide * (.45 + .42 * r.random()); at = np.array([np.cos(a) * d, y - .25, np.sin(a) * d])
        t.add(s['abc'[i % 3]], at, .55 + .32 * r.random(), turn(np.pi / 2 - a, 0, 0) @ turn(0, .10 + .22 * r.random(), 0) @ turn(r.random() * 6.28), np.array([.50, .60, .48]) * (.8 + .4 * r.random()), wood=False, squash=(.75, 1.15, .75))
    return t


def macrocarpa(k):
    """Hesperocyparis macrocarpa in a park by the sea: a stout trunk, clumps of dark sprays that climb, a ragged outline, gaps where the wind took a limb."""
    r = rng(140 + k); t = Tree(); s = Scan('fir_sapling'); wood = Scan('pine_sapling_small')['a'][0]['tex'].copy(); wood[..., :3] *= np.array([.95, .92, .90]); H = [14.5, 12.5, 16.][k]; R = [3.5, 4.1, 3.2][k]; few = [thinned(s[q], .55) for q in 'abc']
    t.limb(curve([0, -.3, 0], [.25 - .3 * k, H * .86, .1], [.18, 0, -.12], 14), np.linspace(.46, .05, 14), wood, 12, 2.6); lobes = []; n = [58, 60, 62][k]; gap = r.random() * 6.28
    for i in range(n):
        q = ((i + .5) / n) ** 1.12; y = H * (.085 + .87 * q); a = i * 2.39996 + r.normal() * .3; wide = R * np.interp(q, [0, .10, .32, .62, .85, 1], [.62, .92, 1, .70, .36, .06]) * (.80 + .40 * r.random()); size = np.interp(q, [0, .5, 1], [1.45, 1.20, .62]) * (.8 + .4 * r.random())
        if np.cos(a - gap) > .86 and .18 < q < .34: continue
        c = np.array([np.cos(a) * max(0, wide - size * .55), y, np.sin(a) * max(0, wide - size * .55)]); lobes.append((c, size))
        if i % 2 == 0: t.limb(curve([0, max(.8, y - .55 * wide - .4), 0], c, [np.cos(a) * .1, -.22, np.sin(a) * .1]), np.linspace(.12 * (1 - .6 * q), .02, 9), wood, 6, 1.)
    dark = np.ones((160, 160, 4), 'f4'); dark[..., :3] = np.array([.050, .072, .024]) * (.45 + .9 * r.random((160, 160, 1)) ** 1.4)
    for c, size in lobes:
        u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 15), np.linspace(.04, np.pi - .04, 9)); w = .40 * size * (1 + .34 * np.sin(3 * u + c[0]) * np.sin(2 * v + c[2])); d = np.stack([np.cos(u) * np.sin(v), np.cos(v), np.sin(u) * np.sin(v)], -1); P = (c + d * w[..., None] * [1, 1.15, 1]).reshape(-1, 3)
        g = np.arange(8 * 15).reshape(8, 15)[:, :14].ravel(); t.items.append((dict(v=P.astype('f4'), n=d.reshape(-1, 3).astype('f4'), uv=np.stack([u, v], -1).reshape(-1, 2).astype('f4'), f=np.r_[np.c_[g, g + 1, g + 15], np.c_[g + 1, g + 16, g + 15]].astype('i4'), tex=dark, leaf=False), np.eye(3, dtype='f4'), np.eye(3, dtype='f4'), np.zeros(3, 'f4'), np.ones(3, 'f4')))
        m = int(46 * size ** 2) + 6; warm = .88 + .26 * r.random()
        for i in range(m):                                                # sprays stand off a clump, outwards and up
            q = (i + .5) / m; y = 1 - 1.8 * q; w = np.sqrt(max(0, 1 - y * y)); a = i * 2.39996 + r.random() * .5; at = c + np.array([np.cos(a) * w, y * .9, np.sin(a) * w]) * size * (.30 + .46 * r.random())
            t.add(few[i % 3], at - np.array([0, .25, 0]), .62 + .32 * r.random(), turn(np.pi / 2 - a, 0, 0) @ turn(0, .55 * w + .30 * r.random(), 0) @ turn(r.random() * 6.28), np.array([.60, .74, .46]) * warm * (.78 + .44 * r.random()), wood=False, squash=(.85, 1.05, .85))
    return t


def norfolk(k):
    """Araucaria heterophylla: a mast with a wheel of six branches every yard. Each branch is a flat fan, broadest past its middle, whose side
    shoots stand off like the teeth of a comb; from below the wheels lie over each other like shelves and hide the mast."""
    r = rng(160 + k); t = Tree(); s = Scan('fir_sapling'); H = [17., 14.][k]; few = [thinned(s[q], .45) for q in 'abc']; wood = Scan('pine_sapling_small')['a'][0]['tex']
    t.limb(curve([0, -.3, 0], [.12, H * .985, .05], [.05, 0, .06], 18), np.linspace(.30, .025, 18), wood, 11, 2.2); y = 1.7 - .5 * k
    while y < H * .975:
        q = y / H; L = 3.5 * (1 - q) ** .74 * min(1, .72 + q * 1.6) + .26; n = 6 if q < .85 else 5; spin = r.random() * 6.28
        for i in range(n):
            if r.random() < .04: continue
            a = spin + i * 6.283 / n + r.normal() * .09; l = L * (.88 + .22 * r.random()); rise = .08 + .34 * q; side = np.array([-np.sin(a), 0, np.cos(a)])
            at = lambda e: np.array([np.cos(a) * l * e, y + l * (rise * e - .20 * np.sin(np.pi * min(1, e * .9)) + .15 * e ** 4), np.sin(a) * l * e])
            t.limb([at(e) for e in np.linspace(0, .97, 7)], np.linspace(.050 * (1 - .6 * q), .012, 7), wood, 5, 1.); m = max(4, int(l / .135)); lit = .84 + .30 * r.random()
            for u in range(m):
                e = .13 + .87 * (u + .5) / m; broad = (.16 + .40 * np.sin(np.pi * min(1, .12 + .86 * e)) ** .8) * min(1, l / 2.2)
                for w in (-1, 0, 1):                                      # the shoot on the branch and one to either side, a little lower at its tip
                    if w and broad < .12: continue
                    size = (.52 + .12 * r.random()) * (1.05 - .30 * e) * (1. if w == 0 else .92); way = a + w * (.95 + .20 * r.random())
                    t.add(few[(u + w) % 3], at(e) + side * w * broad * .42 - np.array([0, .05 + .05 * abs(w), 0]), size, turn(np.pi / 2 - way, 0, 0) @ turn(0, 1.20 + .22 * r.random(), 0) @ turn(r.random() * 6.28), np.array([.62, .84, .44]) * lit * (.82 + .36 * r.random()), wood=False, squash=(.72, 1., .62))
        y += (.92 - .50 * q) * (.92 + .16 * r.random())
    return t


def fronds():
    """The crown and the stem of the garden date palm, from palm.py."""
    import struct
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'public', 'flora'); b = open(root + '/palm.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); a = g['meshes'][0]['primitives'][0]; im = np.asarray(Image.open(root + '/palm.webp').convert('RGBA'), 'f4') / 255; tex = np.dstack([lin(im[..., :3]), im[..., 3]]).astype('f4')
    def take(i):
        q = g['accessors'][i]; w = g['bufferViews'][q['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5120: 'i1', 5121: 'u1'}[q['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[q['type']]; z = np.dtype(t).itemsize; o = 28 + n + w.get('byteOffset', 0) + q.get('byteOffset', 0); step = w.get('byteStride', k * z); raw = np.frombuffer(b, 'u1', step * (q['count'] - 1) + k * z, o)
        return raw[np.arange(q['count'])[:, None] * step + np.arange(k * z)].copy().view(t).reshape(-1, k)
    v = take(a['attributes']['POSITION']).astype('f4'); f = take(a['indices']).reshape(-1, 3).astype('i4'); far = np.hypot(v[:, 0], v[:, 2])[f].max(1); y = v[:, 1][f].max(1); crown = (far > .42) | (y > 4.4); uv = take(a['attributes']['TEXCOORD_0']).astype('f4') / 65535; nrm = take(a['attributes']['NORMAL']).astype('f4') / 127
    return [dict(v=v, n=nrm, uv=uv, f=f[k], tex=tex, leaf=l) for k, l in ((crown, True), (~crown, False))]


def palm(k):
    """A coconut palm leaning to the light, a straight cabbage palm and a full date palm."""
    crown, stem = fronds(); t = Tree(); r = rng(140 + k)
    if k == 2: return t.add([crown, stem], tint=(.92, 1, .9))
    H = [9.6, 7.4][k]; lean = np.array([[1.5, 0, .5], [.12, 0, -.1]][k]); bark_ = stem['tex'][..., :3].reshape(-1, 3); grey = np.ones((256, 64, 4), 'f4'); rings = .8 + .2 * np.sin(np.arange(256) / 256 * 2 * np.pi * 14)[:, None] + r.normal(size=(256, 64)) * .05; grey[..., :3] = np.array([[.27, .235, .19], [.25, .21, .165]][k]) * rings[..., None]
    t.limb(curve([0, -.3, 0], lean + [0, H, 0], -lean * .22, 18), np.interp(np.linspace(0, 1, 18), [0, .06, .2, 1], [[.30, .21, .155, .115], [.27, .23, .2, .17]][k]), grey, 12, 2.4)
    size = [.92, .78][k]
    for i in range(2): t.add([crown], lean + [0, H - 4.62 * size + .05 - .28 * i, 0], size * (1 - .06 * i), turn(1.1 * i + k), np.array([[.84, 1.02, .80], [.80, .92, .78]][k]) * (1 - .1 * i))
    return t


def gum(k):
    """Eucalyptus: pale, smooth limbs with open, drooping olive-grey leaves."""
    r = rng(170 + k); t = Tree(); frame = Scan('jacaranda_tree')['']; size, squash = [(.78, (.80, 1.42, .80)), (.70, (1.0, 1.22, .95))][k]; pale = [dict(p, tex=np.dstack([np.clip(p['tex'][..., :3].mean(2, keepdims=True) * 2.6 * np.array([1.06, 1, .88]), 0, .72), p['tex'][..., 3:]]).astype('f4')) for p in frame if not p['leaf']]; t.add(pale, size=size, squash=squash)
    twigs = max(pale, key=lambda p: len(p['f']))['v'] * size * np.array(squash); twigs = twigs[twigs[:, 1] > 5.4]; at = [twigs[r.integers(len(twigs))]]
    while len(at) < 40: c = twigs[r.integers(len(twigs), size=60)]; at.append(c[np.linalg.norm(c[:, None] - np.array(at)[None], axis=2).min(1).argmax()])
    leafy = [[p for p in Scan(n)[''] if p['leaf']] for n in ('island_tree_01', 'island_tree_02')]
    for i, c in enumerate(at): t.add(leafy[i % 2], c - [0, 1.7, 0], .50 + .22 * r.random(), turn(r.random() * 6.28, (r.random() - .5) * .9, (r.random() - .5) * .9), np.array([.88, .86, 1.22]) * (.85 + .3 * r.random()), squash=(.9, 1.1, .9))
    return t


def birch(k):
    """A slender crown on a white stem."""
    r = rng(190 + k); t = Tree(); white = np.ones((256, 128, 4), 'f4'); n = r.random((256, 1)) < .10; marks = np.where(n & (r.random((256, 128)) < .6), .07, .56 + .06 * r.normal(size=(256, 128))); white[..., :3] = np.clip(marks, .03, .75)[..., None] * [1, .98, .93]; H = 12.5
    t.limb(curve([0, -.3, 0], [.4, H, .2], [.25, 0, -.2], 18), np.interp(np.linspace(0, 1, 18), [0, .1, 1], [.17, .13, .02]), white, 10, 1.4); leafy = [[p for p in Scan(m)[''] if p['leaf']] for m in ('island_tree_01', 'island_tree_02')]
    for i in range(46):
        q = (i + .5) / 46; y = 2.6 + 9.6 * q; d = 2.5 * np.interp(q, [0, .25, .6, 1], [.55, 1, .75, .12]) * (.45 + .6 * r.random()); a = i * 2.39996; at = np.array([np.cos(a) * d, y, np.sin(a) * d]); t.limb(curve([.3 * q, y - .9, .1], at, [0, .25, 0]), np.linspace(.035, .008, 9), white * [.5, .45, .42, 1], 5, 1.)
        t.add(leafy[i % 2], at - [0, 1.35, 0], .36 + .16 * r.random(), turn(r.random() * 6.28, (r.random() - .5) * .8, (r.random() - .5) * .8), np.array([.86, 1.0, .72]) * (.88 + .24 * r.random()), squash=(.9, 1.15, .9))
    return t


def dyed(parts, colour, keep=.35, even=.6):
    """The same leaves in another season: a new colour carrying the light and dark of the photograph."""
    out = []
    for p in parts:
        t = p['tex'].copy(); y = t[..., :3] @ [.25, .65, .10]; m = max(1e-4, float(y[t[..., 3] > .5].mean())); q = np.clip(y / m, .25, 2.2) ** even; t[..., :3] = np.clip(q[..., None] * np.array(colour) * (1 - keep) + keep * t[..., :3] / m * np.dot(colour, [.25, .65, .1]), 0, .92); out.append(dict(p, tex=t.astype('f4')))
    return out


def seasonal(k, seed, colours, size, squash, sprays=60, spray=.62, keep=.2, bark_=(1.1, 1.05, 1.0)):
    """The limbs of one scan under blossom or autumn leaves."""
    r = rng(seed); t = Tree(); frame = Scan('jacaranda_tree')['']; t.add(frame, size=size, leaves=False, tint=bark_, squash=squash)
    twigs = max((p for p in frame if not p['leaf']), key=lambda p: len(p['f']))['v'] * size * np.array(squash); twigs = twigs[twigs[:, 1] > 6.6 * size * squash[1]]; at = [twigs[r.integers(len(twigs))]]
    while len(at) < sprays: c = twigs[r.integers(len(twigs), size=60)]; at.append(c[np.linalg.norm(c[:, None] - np.array(at)[None], axis=2).min(1).argmax()])
    leafy = [[p for p in Scan(n)[''] if p['leaf']] for n in ('island_tree_01', 'island_tree_02')]; sets = [dyed(l, c, keep) for c in colours for l in leafy]
    for i, c in enumerate(at): t.add(sets[r.integers(len(sets))], c - [0, 2.0, 0], spray + .25 * r.random(), turn(r.random() * 6.28, (r.random() - .5) * .8, (r.random() - .5) * .8), np.ones(3) * (.82 + .36 * r.random()))
    return t


def giant(k):
    """A rainforest emergent: buttresses, a bare stem, a spreading crown, and lianas let down from it."""
    r = rng(210 + k); t = Tree(); wood = Scan('pine_sapling_small')['a'][0]['tex'].copy(); g = wood[..., :3].mean(2, keepdims=True); wood[..., :3] = np.clip(g * [1.9, 1.75, 1.45], 0, .8); H = [21., 15.][k]; R = [7.4, 5.2][k]
    t.limb(curve([0, -.4, 0], [.5, H, .3], [.35, 0, -.3], 22), np.interp(np.linspace(0, 1, 22), [0, .05, .14, .6, 1], [.95, .62, .44, .34, .24]) * [1, .72][k], wood, 16, 3.)
    for i in range(7): a = i * .9 + r.random() * .3; d = (1.9 + .9 * r.random()) * [1, .7][k]; t.limb(curve([np.cos(a) * d, -.3, np.sin(a) * d], [0, 3.4 + r.random(), 0], [-.32 * np.cos(a) * d, -.75, -.32 * np.sin(a) * d], 8), np.linspace(.13, .26, 8), wood, 7, 2.)
    leafy = [[p for p in Scan(n)[''] if p['leaf']] for n in ('island_tree_01', 'island_tree_02')]; green = [dyed(l, c, .5) for l in leafy for c in ([.055, .115, .022], [.080, .140, .030], [.040, .090, .024])]; tips = []
    for i in range(11):
        a = i * 2.4 + r.random() * .4; d = R * (.30 + .58 * ((i % 4) / 3)); y = H * (.80 + .22 * r.random()); root = np.array([.45, H * (.62 + .30 * r.random()), .25]); tip = np.array([np.cos(a) * d, y, np.sin(a) * d]); t.limb(curve(root, tip, [0, -.8 + r.random(), 0]), np.linspace(.17, .05, 9), wood, 8, 1.5); tips.append(tip)
        for j in range(3): b = a + (j - 1) * .8; e = tip + [np.cos(b) * 1.8, .9 + .8 * r.random(), np.sin(b) * 1.8]; t.limb(curve(tip * .8 + root * .2, e, [0, -.3, 0]), np.linspace(.07, .025, 9), wood, 6, 1.); tips.append(e)
    for i, c in enumerate(tips): t.add(green[r.integers(len(green))], c - [0, 2.4, 0], .80 + .35 * r.random(), turn(r.random() * 6.28, (r.random() - .5) * .5, (r.random() - .5) * .5), np.ones(3) * (.8 + .4 * r.random()), squash=(1.2, .82, 1.2))
    for i in range([15, 9][k]): c = tips[r.integers(len(tips))]; low = c[1] * (.10 + .5 * r.random()); a = r.random() * 6.28; t.limb(curve(c, [c[0] * .8 + np.cos(a), low, c[2] * .8 + np.sin(a)], [np.cos(a), -1.6 * r.random(), np.sin(a)], 14), np.full(14, .022 + .02 * r.random()), wood, 5, 1.)
    for i in range(16): y = 2 + (H * .7) * r.random(); a = r.random() * 6.28; t.add(Scan('fern_02')['a'], np.array([np.cos(a) * .38 + .3, y, np.sin(a) * .38]), 1.2 + r.random(), turn(a, .6), (.8, 1.05, .7))
    return t


def thicket(k):
    """The green wall at the edge of a rainforest: broad leaves from the ground to the canopy."""
    r = rng(230 + k); t = Tree(); wood = Scan('pine_sapling_small')['a'][0]['tex']; H = [11., 7.][k]; W = [3.6, 3.][k]
    for i in range(4): a = i * 1.6; t.limb(curve([.5 * np.cos(a), -.3, .5 * np.sin(a)], [1.7 * np.cos(a), H * .82, 1.7 * np.sin(a)], [.3, 0, .2], 12), np.linspace(.15, .03, 12), wood, 7, 1.)
    leafy = [[p for p in Scan(n)[''] if p['leaf']] for n in ('island_tree_01', 'island_tree_02')]; green = [dyed(l, c, .5) for l in leafy for c in ([.060, .125, .022], [.095, .165, .032], [.045, .098, .026])]; big = [dyed(Scan('pachira_aquatica_01')[q], c, .5) for q in ('leaves_c', 'leaves_d', 'leaves_a') for c in ([.075, .150, .028], [.055, .118, .024])]
    for i in range(54): q = (i + .5) / 54; y = H * (.04 + .88 * q); d = W * np.interp(q, [0, .3, .7, 1], [.95, 1, .82, .25]) * (.45 + .5 * r.random()); a = i * 2.39996; t.add(green[r.integers(6)], [np.cos(a) * d, y - 1.3, np.sin(a) * d], .5 + .22 * r.random(), turn(r.random() * 6.28, (r.random() - .5) * .8, (r.random() - .5) * .8), np.ones(3) * (.75 + .5 * r.random()))
    for i in range(34): q = r.random(); a = i * 2.39996; d = W * np.interp(q, [0, .3, .7, 1], [1, 1.05, .85, .3]) * .95; t.add(big[r.integers(6)], [np.cos(a) * d, H * .85 * q ** 1.4, np.sin(a) * d], 1.2 + .6 * r.random(), turn(r.random() * 6.28, .3), np.ones(3) * (.9 + .4 * r.random()))
    return t


def blade(n=256):
    """A banana leaf: a pale rib, fine veins, and the tears the wind makes along them."""
    r = rng(5); u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, 4 * n)); vein = .5 + .5 * np.sin((v * 150 - abs(u) * 9) * 2.2); half = np.clip(np.sin(np.pi * np.clip(v * .97 + .03, 0, 1) ** .72) ** .62, 0, 1); edge = abs(u) < half
    base = np.stack([.075 + .02 * vein, .155 + .035 * vein, .026 + .006 * vein], -1) * (1 - .18 * abs(u))[..., None]; rib = np.exp(-(u / .035) ** 2)[..., None]; base = base * (1 - rib) + rib * [.30, .34, .11]; tip = np.clip((v - .93) / .07, 0, 1)[..., None]; base = base * (1 - .6 * tip) + .6 * tip * [.25, .17, .06]
    for i in range(26): v0 = .12 + .82 * r.random(); s = r.choice([-1, 1]); w = .0022 + .003 * r.random(); deep = .15 + .6 * r.random(); edge &= ~((abs(v - v0 - .055 * (abs(u) - .5)) < w * (abs(u) - deep) * 3) & (np.sign(u) == s) & (abs(u) > deep))
    return np.dstack([base, edge.astype(float)]).astype('f4')


def banana(k):
    r = rng(250 + k); t = Tree(); tex = blade(); stem = np.ones((64, 64, 4), 'f4'); stem[..., :3] = np.array([.17, .19, .07]) * (.8 + .4 * r.random((64, 64, 1)))
    for q in range([1, 3][k]):
        o = np.array([[0, 0, 0], [.9, 0, .5], [-.7, 0, .8]][q]); H = 2.4 - .5 * q * k; t.limb(curve(o - [0, .2, 0], o + [.1, H, 0], [.05, 0, 0]), np.linspace(.17, .09, 9), stem, 10, 1.)
        for i in range(10):
            a = i * 2.4 + q; L = (1.9 + .9 * r.random()) * (1 - .12 * q); w = .30 + .07 * r.random(); rise = 1.35 - .10 * i; droop = 1.1 + .16 * i + .3 * r.random(); s = np.linspace(0, 1, 14); ang = rise - droop * s ** 1.3; x = np.r_[0, np.cumsum(np.cos(ang[:-1]))] * L / 13; y = np.r_[0, np.cumsum(np.sin(ang[:-1]))] * L / 13; u = np.linspace(-1, 1, 5)
            P = np.stack([np.repeat(x[:, None], 5, 1), y[:, None] + .32 * w * abs(u)[None] - .10 * w * u[None] ** 2, np.repeat((u * w)[None], 14, 0)], -1).reshape(-1, 3) @ turn(-a).T + o + [0, H - .15 + .04 * i, 0]; uv = np.stack([np.repeat((u * .5 + .5)[None], 14, 0), np.repeat(s[:, None], 5, 1)], -1).reshape(-1, 2)
            j = np.arange(13 * 5).reshape(13, 5)[:, :4].ravel(); f = np.r_[np.c_[j, j + 1, j + 5], np.c_[j + 1, j + 6, j + 5]]; e = P[f]; n = np.zeros_like(P); c = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); [np.add.at(n, f[:, m], c) for m in range(3)]
            t.items.append((dict(v=P.astype('f4'), n=unit(n).astype('f4'), uv=uv.astype('f4'), f=f.astype('i4'), tex=tex, leaf=True), np.eye(3, dtype='f4'), np.eye(3, dtype='f4'), np.zeros(3, 'f4'), (np.ones(3) * (.8 + .45 * r.random())).astype('f4')))
    return t


def treefern(k):
    r = rng(260 + k); t = Tree(); wood = Scan('pine_sapling_small')['a'][0]['tex'].copy(); wood[..., :3] *= .55; H = 3.6; t.limb(curve([0, -.2, 0], [.25, H, .1], [.2, 0, 0], 12), np.linspace(.17, .12, 12), wood, 10, .7); fern = dyed(Scan('fern_02')['b'], [.085, .165, .035], .55)
    for i in range(3): t.add(fern, [.25, H - .12 - .16 * i, .1], 3.9 - .3 * i, turn(i * 1.1 + r.random()), np.ones(3) * (1.05 - .15 * i), squash=(1, .8, 1))
    return t


def bamboo(k):
    r = rng(270 + k); t = Tree(); cane = np.ones((256, 32, 4), 'f4'); ring = np.exp(-((np.arange(256) % 64 - 60) / 2.) ** 2)[:, None, None]; cane[..., :3] = np.array([.17, .24, .05]) * (.85 + .3 * r.random((256, 32, 1))) * (1 - .55 * ring) + ring * [.20, .19, .12]; leafy = dyed([p for p in Scan('island_tree_01')[''] if p['leaf']], [.13, .20, .04], .4)
    for i in range(13):
        a = i * 2.4; d = .28 * np.sqrt(i); H = 7.5 + 3 * r.random(); lean = np.array([np.cos(a) * (.7 + 1.3 * r.random()), 0, np.sin(a) * (.7 + 1.3 * r.random())]); foot = np.array([np.cos(a) * d, -.2, np.sin(a) * d]); t.limb(curve(foot, foot + lean + [0, H, 0], -lean * .25, 16), np.linspace(.052, .016, 16), cane, 8, 1.6)
        for j in range(5): q = .45 + .55 * (j + r.random() * .6) / 5; c = foot + lean * q ** 1.8 + [0, H * q, 0]; t.add(leafy, c - [0, .75, 0], .26 + .12 * r.random(), turn(r.random() * 6.28, .5 * r.random(), .3), np.ones(3) * (.85 + .3 * r.random()), squash=(1.2, .8, 1.2))
    return t


pink, shell, rose = [.80, .50, .57], [.86, .68, .70], [.70, .33, .44]
gold, amber, rust, scarlet, moss = [.52, .30, .035], [.50, .19, .020], [.32, .10, .022], [.46, .050, .022], [.24, .22, .035]

def whole(name, key='', tint=(1, 1, 1)): return Tree().add(Scan(name)[key], tint=tint)


SPECIMENS = {
    'olive0': lambda: olive(0), 'olive1': lambda: olive(1), 'leaf0': lambda: whole('jacaranda_tree', tint=(.80, .92, .80)), 'leaf1': lambda: crowned(0), 'leaf2': lambda: crowned(1),
    'stone0': lambda: stone(0), 'stone1': lambda: stone(1), 'grove0': lambda: grove(0), 'grove1': lambda: grove(1), 'grove2': lambda: grove(2), 'cypress0': lambda: cypress(0), 'cypress1': lambda: cypress(1),
    'macro0': lambda: macrocarpa(0), 'macro1': lambda: macrocarpa(1), 'macro2': lambda: macrocarpa(2), 'norfolk0': lambda: norfolk(0), 'norfolk1': lambda: norfolk(1),
    'fir0': lambda: whole('fir_tree_01', 'a', (.85, .95, .85)).centre(), 'fir1': lambda: whole('fir_tree_01', 'b', (.85, .95, .85)).centre(), 'pine0': lambda: whole('pine_tree_01', 'a').centre(),
    'bush0': lambda: whole('didelta_spinosa', 'large', (.55, .72, .7)).centre(), 'bush1': lambda: whole('searsia_lucida', 'a').centre(), 'bush2': lambda: whole('searsia_burchellii', 'medium').centre(), 'small0': lambda: whole('tree_small_02'),
    'palm0': lambda: palm(0), 'palm1': lambda: palm(1), 'palm2': lambda: palm(2), 'gum0': lambda: gum(0), 'gum1': lambda: gum(1), 'birch0': lambda: birch(0),
    'blossom0': lambda: seasonal(0, 300, (pink, shell, pink), .62, (1.12, .92, 1.12), 72, .62, .05, (.62, .55, .55)), 'blossom1': lambda: seasonal(1, 301, (shell, pink, rose), .52, (1., 1.05, 1.), 60, .56, .05, (.62, .55, .55)),
    'maple0': lambda: seasonal(0, 310, (scarlet, amber, rust), .56, (1., 1.05, 1.), 62), 'beech0': lambda: seasonal(0, 311, (gold, amber, gold), .70, (.95, 1.12, .95), 72), 'beech1': lambda: seasonal(1, 312, (rust, amber, moss), .74, (1.05, .98, 1.05), 72), 'oak0': lambda: seasonal(2, 313, (moss, gold, moss), .72, (1.1, .9, 1.1), 72),
    'giant0': lambda: giant(0), 'giant1': lambda: giant(1), 'thicket0': lambda: thicket(0), 'thicket1': lambda: thicket(1), 'banana0': lambda: banana(0), 'banana1': lambda: banana(1), 'treefern0': lambda: treefern(0), 'bamboo0': lambda: bamboo(0)}
SIDES = 6
WIDE, TALL = 512, 512


def one(name):
    t = SPECIMENS[name](); lo, hi = t.bounds(); cloud = t.scatter(); reach = max(-lo[0], hi[0], -lo[2], hi[2]) * 1.03; top = hi[1] * 1.02; h = TALL; scale = (h - 6) / top; w = int(np.ceil(2 * reach * scale / 8) * 8)
    if w > WIDE: scale *= WIDE / w; w = WIDE; h = int(np.ceil((top * scale + 6) / 8) * 8)
    views = [picture(t, cloud, i * 2 * np.pi / SIDES, .06, w, h, scale, 4 / scale) for i in range(SIDES)]; roof = min(w, 384); over = picture(t, cloud, 0, np.pi / 2, roof, roof, roof / (2 * reach), reach)
    return name, dict(w=w, h=h, metres=[round(w / scale, 3), round(h / scale, 3)], base=round(4 / scale, 3), roof=roof, span=round(2 * reach, 3), top=round(float(hi[1]), 3)), views + [over]


def start(d): global DATA; DATA = d


def main():
    from multiprocessing import Pool
    global DATA, OUT
    DATA, OUT = sys.argv[1:3]; names = sys.argv[3:] or list(SPECIMENS); os.makedirs(OUT, exist_ok=True)
    with Pool(2, start, (DATA,), maxtasksperchild=1) as pool:
        for name, info, views in pool.imap(one, names):
            np.savez(f'{OUT}/{name}.npz', *[v.astype('f2') for v in views], info=json.dumps(info)); print(name, info, flush=True)


if __name__ == '__main__':
    main()

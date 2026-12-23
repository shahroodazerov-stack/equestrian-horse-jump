"""Whole trees for the few that stand beside the horse.

    python3 -I near.py SCANS OUT [name ...]

The same specimens as trees.py. The wood keeps its scanned shape in some
thousand triangles. The crown becomes sprays: small pictures of the real
leaves, placed where the scan has leaf area. Every spray and every vertex of
the wood stores how much light reaches it along five axes and from the sky,
measured in the same way as the pictures, so that both take the same sun.
"""
import hashlib, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trees
from trees import unit, srgb, draw

HERE = os.path.dirname(os.path.abspath(__file__))
CELL, TILES, CARDS = 256, 8, 2900
WOOD = {'giant0': 9000, 'giant1': 9000}


def pieces(v, f):
    """Number of the connected piece of every triangle."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _, w = np.unique(np.round(v * 2000).astype(np.int64), axis=0, return_inverse=True); g = w.ravel()[f]; m = g.max() + 1
    return connected_components(coo_matrix((np.ones(2 * len(g), 'u1'), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), (m, m)), directed=False)[1][g[:, 0]]


def single(v, n, f):
    """One side of a surface that was modelled with two: the one its normals point from."""
    _, w = np.unique(np.round(v * 2000).astype(np.int64), axis=0, return_inverse=True); face = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); good = np.argsort(-(face * n[f].mean(1)).sum(1), kind='stable'); _, i = np.unique(np.sort(w.ravel()[f[good]], 1), axis=0, return_index=True); return f[np.sort(good[i])]


def shorter(v, n, uv, f, target):
    """The same surface in about this many triangles, as new vertices and faces."""
    f = single(v, n, f)
    # Scans keep a vertex per facet. Join those that share a place and a bark coordinate.
    _, first, w = np.unique(np.c_[np.round(v * 2000), np.round(uv * 4096)].astype(np.int64), axis=0, return_index=True, return_inverse=True); w = w.ravel(); own = np.unique(f); m = np.stack([np.bincount(w[own], n[own, i], len(first)) for i in range(3)], 1); n[first] = unit(m).astype('f4'); f = first[w[f]].astype('u4'); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    # A vertex that no face uses would still hold its place fast.
    keep, f = np.unique(f, return_inverse=True); f = f.reshape(-1, 3); v, n, uv = v[keep], n[keep], uv[keep]
    with tempfile.TemporaryDirectory() as d:
        np.concatenate([v, n, uv], 1).astype('<f4').tofile(d + '/v'); f.astype('<u4').tofile(d + '/f'); subprocess.run(['node', HERE + '/near.mjs', d + '/v', d + '/f', d + '/o', str(target)], check=True); g = np.fromfile(d + '/o', '<u4').reshape(-1, 3)
    return v, n, uv, g


def timber(tree, target):
    """Trunk and limbs as one mesh, with the number of its bark for each vertex."""
    looks, V, N, U, L, F = [], [], [], [], [], []; at = 0; many = []; times = {}
    for p, *_ in tree.items: times[id(p)] = times.get(id(p), 0) + 1
    for p, M, R, o, tint in tree.items:
        # Fine twigs that come with every spray are in the pictures of the sprays.
        if p['leaf'] or len(p['f']) < 20 or times[id(p)] > 6 and len(p['f']) > 20000: continue
        key = id(p['tex']); hit = next((i for i, (k, _, _) in enumerate(looks) if k == key), None)
        if hit is None: hit = len(looks); looks.append((key, p['tex'], tint * tree.tint))
        many.append((p, M, R, o, hit))
    total = sum(len(p['f']) for p, *_ in many); heavy = total > target * 1.6
    for p, M, R, o, hit in many:
        v, n, uv, f = p['v'], p['n'].copy(), p['uv'].copy(), p['f']
        if heavy and len(f) > 1500:
            l = pieces(v, f); a = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1) * .5; size = np.bincount(l, a); keep = np.argsort(-size)[:240]; f = f[np.isin(l, keep)]; l = pieces(v, f)
            if np.ptp(uv, 0).max() > 4:                                      # long limbs repeat their bark: bring each back near zero
                own = np.zeros(len(v), int); own[f] = l[:, None]; k = np.unique(f); c = np.maximum(1, np.bincount(own[k])); uv[k] -= np.floor(np.stack([np.bincount(own[k], uv[k, i]) / c for i in (0, 1)], 1))[own[k]]
            share = len(p['f']) and max(900, int(target * (.62 if len(keep) == 1 or size.max() > .5 * size.sum() else .38))); v, n, uv, f = shorter(v, n, uv, f, share)
        used, f = np.unique(f, return_inverse=True); f = f.reshape(-1, 3)
        V.append(v[used] @ M.T + o); N.append(unit(n[used] @ np.linalg.inv(M).astype('f4'))); U.append(uv[used]); L.append(np.full(len(used), hit)); F.append(f + at); at += len(used)
    return looks, np.concatenate(V), np.concatenate(N), np.concatenate(U), np.concatenate(L), np.concatenate(F)


def shine(cloud, P, extinction=.42):
    """What the crown lets through to each point from +x, -x, above, +z, -z, and from the sky."""
    from scipy.ndimage import gaussian_filter, map_coordinates
    q, A = cloud; lo = q.min(0) - .3; hi = q.max(0) + .3; cell = max((hi - lo).max() / 110, .05); n = np.ceil((hi - lo) / cell).astype(int) + 1; k = ((q - lo) / cell).astype(int); grid = gaussian_filter(np.bincount(np.ravel_multi_index(k.T, n), A, n.prod()).reshape(n) / cell ** 2 * extinction, .8)
    past = lambda g, ax: np.cumsum(g, ax) - g * .5; back = lambda ax: np.flip(past(np.flip(grid, ax), ax), ax); at = ((P - lo) / cell - .5).T
    T = [np.exp(-map_coordinates(g, at, order=1, mode='nearest')) for g in (back(0), past(grid, 0), back(1), back(2), past(grid, 2))]
    return np.stack(T + [.42 * T[2] + .16 * (T[0] + T[1] + T[3]) + .10 * T[4]], 1)


def foliage(tree):
    """A sample of the leaves: place, area, normal and colour."""
    P, A, N, C = [], [], [], []; quota = max(3000, 3000000 // max(1, sum(i[0]['leaf'] for i in tree.items)))
    for p, M, R, o, tint in tree.items:
        if not p['leaf']: continue
        f = p['f']; k = max(1, len(f) // quota); f = f[::k]; v = p['v']; a, b, c = (v[f[:, i]] @ M.T for i in range(3)); x = np.cross(b - a, c - a); area = np.linalg.norm(x, axis=1) * .5 * k; uv = p['uv'][f].mean(1); t = p['tex']; e = t[np.floor((uv[:, 1] % 1) * t.shape[0]).astype(int) % t.shape[0], np.floor((uv[:, 0] % 1) * t.shape[1]).astype(int) % t.shape[1]]
        area = area * (.25 + .75 * (e[:, 3] > .4)); mean = (t[..., :3] * (t[..., 3:] > .5)).sum((0, 1)) / max(1, (t[..., 3] > .5).sum()); P.append((a + b + c) / 3 + o); A.append(area); N.append(unit(x)); C.append(np.broadcast_to((.5 * mean + .5 * np.average(e[:, :3], axis=0, weights=e[:, 3] + 1e-6)) * tint * tree.tint, (len(f), 3)))
    return np.concatenate(P), np.concatenate(A), np.concatenate(N), np.concatenate(C).astype('f4')


def spray(tree, c, s, D, r, ss=3):
    """The leaves within a ball, seen from D: colour, cover, normal and how deep they lie."""
    X = unit(np.cross([0, 1., 0], D)); Y = np.cross(D, X); B = np.stack([X, Y, D], 1).astype('f4'); n = CELL * ss; zb = np.full((n, n), -1e9); out = np.zeros((n, n, 8), 'f4'); bump = r.normal(size=(5, 3)) * 3.5 / s
    for p, M, R, o, tint in tree.items:
        v = p['v']; lo, hi = v.min(0), v.max(0); corners = np.array([[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]) @ M.T + o
        if (corners.min(0) > c + s * .6).any() or (corners.max(0) < c - s * .6).any(): continue
        q = v @ M.T + o - c; m = q[p['f']].mean(1); k = np.linalg.norm(m, axis=1) < s * (.40 + .055 * np.sin(m @ bump.T).sum(1))
        if not k.any(): continue
        f = p['f'][k]; used, f = np.unique(f, return_inverse=True); e = q[used] @ B; V = np.stack([(e[:, 0] / s + .5) * n, (.5 - e[:, 1] / s) * n, e[:, 2]], 1).astype('f8'); draw(V, (p['n'][used] @ R.T) @ B, p['uv'][used], f.reshape(-1, 3).astype('i4'), p['tex'], tint * tree.tint, float(p['leaf']), zb, out)
    a = out[..., 3:4]; deep = np.where(a[..., 0] > 0, np.clip(zb / s + .5, 0, 1), 0)[..., None]; full = np.concatenate([out[..., :3], out[..., 4:7], deep], 2) * a; down = lambda x: x.reshape(CELL, ss, CELL, ss, -1).mean((1, 3)); full, a = down(full), down(a); return np.concatenate([full / np.maximum(a, 1e-6), a], 2)


def spread(im, a):
    """Carry the colour of the leaves into the gaps, so that no dark rim shows in the smaller copies."""
    from scipy.ndimage import gaussian_filter
    out = im * a; w = a.copy(); keep = im.copy(); fill = np.zeros_like(im); got = np.zeros_like(a)
    for s in (1, 2, 4, 8, 16):
        q = np.stack([gaussian_filter(out[..., i], s) for i in range(im.shape[2])], 2); k = gaussian_filter(w[..., 0], s)[..., None]; new = (got < .5) & (k > .02); fill = np.where(new, q / np.maximum(k, 1e-6), fill); got = np.where(new, 1, got)
    return np.where(a > .5, keep, np.where(got > .5, fill, (im * a).sum((0, 1)) / a.sum()))


def one(name):
    r = np.random.default_rng(int(hashlib.md5(name.encode()).hexdigest()[:8], 16)); tree = trees.SPECIMENS[name](); lo, hi = tree.bounds(); cloud = tree.scatter(); P, A, N, C = foliage(tree); top = hi[1]; s = np.clip(.060 * top, .42, 1.15)
    for _ in range(6):                                                       # as many sprays as the crown can carry
        pitch = s * .60; g = np.floor(P / pitch).astype(int); g -= g.min(0); u, w = np.unique(np.ravel_multi_index(g.T, g.max(0) + 1), return_inverse=True); area = np.bincount(w, A); need = .16 * pitch ** 2; full = area > need
        if full.sum() <= CARDS: break
        s *= max(1.03, (full.sum() / CARDS) ** .4)
    mean = lambda x: np.stack([np.bincount(w, A * x[:, i]) for i in range(3)], 1) / area[:, None]; at, colour = mean(P)[full], mean(C)[full]; size = np.clip((area[full] / (1.6 * pitch ** 2)) ** .22, .70, 1.2) * (.9 + .25 * r.random(full.sum()))
    # The pictures: well filled places of every colour the crown has.
    order = np.argsort(colour @ [1, -.6, .3]); dense = area[full]; picks = [max(order[i * len(order) // TILES:(i + 1) * len(order) // TILES], key=lambda j: -abs(dense[j] - np.quantile(dense, .86)) + 1e-3 * r.random()) for i in range(TILES)]
    middle = np.array([0, np.average(P[:, 1], weights=A) - .1 * top, 0]); sheet = np.zeros((2 * CELL, 4 * CELL, 8), 'f4')
    for i, j in enumerate(picks): D = unit(unit(at[j] - middle) + r.normal(size=3) * .25); D[1] = np.clip(D[1], -.3, .8); im = spray(tree, at[j], s, unit(D), r); im[..., :7] = spread(im[..., :7], im[..., 7:]); sheet[i // 4 * CELL:(i // 4 + 1) * CELL, i % 4 * CELL:(i % 4 + 1) * CELL] = im
    cover = [float((sheet[i // 4 * CELL:(i // 4 + 1) * CELL, i % 4 * CELL:(i % 4 + 1) * CELL, 7] > .4).mean()) for i in range(TILES)]
    own = np.array([(sheet[i // 4 * CELL:(i // 4 + 1) * CELL, i % 4 * CELL:(i % 4 + 1) * CELL, :3] * (q := sheet[i // 4 * CELL:(i // 4 + 1) * CELL, i % 4 * CELL:(i % 4 + 1) * CELL, 7:])).sum((0, 1)) / max(1e-6, q.sum()) for i in range(TILES)])
    far = ((np.log(colour[:, None] + .01) - np.log(own[None] + .01)) ** 2).sum(2) + r.random((len(at), TILES)) * .06; tile = far.argmin(1); tone = np.clip(colour / np.maximum(own[tile], 1e-4), .72, 1.38)
    out = unit(at - middle) + [0, .25, 0]; nrm = unit(out + r.normal(size=out.shape) * .45); lit = np.sqrt(np.clip(shine(cloud, at + unit(out) * s * .22), 0, 1))
    looks, V, W, U, L, F = timber(tree, WOOD.get(name, 6500)); shade = np.sqrt(np.clip(shine(cloud, V + W * .12), 0, 1))
    box = np.array([min(V.min(0).min(), at.min()), max(V.max(), at.max())]); span = box[1] - box[0]; q16 = lambda p: np.clip(np.round((p - box[0]) / span * 65535), 0, 65535).astype('<u2'); u8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype('u1'); s8 = lambda x: np.clip(np.round(x * 127), -127, 127).astype('i1'); pad = lambda n: np.zeros((n, 1), 'u1')
    blocks = [np.c_[q16(V), L.astype('<u2')], np.c_[s8(W), pad(len(V)).astype('i1')], np.c_[u8(shade[:, :4])], np.c_[u8(shade[:, 4:]), pad(len(V)), pad(len(V))], U.astype('<f4'), F.astype('<u2' if len(V) < 65536 else '<u4'), np.c_[q16(at), tile.astype('<u2')], np.c_[s8(nrm), s8(r.random((len(at), 1)) * 2 - 1)], u8(lit[:, :4]), np.c_[u8(lit[:, 4:]), u8(size[:, None] / 1.5), pad(len(at))], np.c_[u8(tone / 1.5), pad(len(at))]]
    raw = b''; where = []
    for b in blocks: raw += b'\0' * (-len(raw) % 4); where.append(len(raw)); raw += np.ascontiguousarray(b).tobytes()
    open(f'{trees.OUT}/{name}.bin', 'wb').write(raw); im8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype('u1')
    Image.fromarray(np.dstack([im8(srgb(np.clip(sheet[..., :3], 0, 1))), im8(sheet[..., 7])])).save(f'{trees.OUT}/{name}.webp', quality=86, method=6, exact=True); Image.fromarray(im8(np.dstack([sheet[..., 3:5] * .5 + .5, sheet[..., 6]]))).save(f'{trees.OUT}/{name}-n.webp', quality=82, method=6)
    barks = []
    for _, tex, tint in looks:
        h = 'bark-' + hashlib.md5(np.ascontiguousarray(tex[::7, ::7, :3]).tobytes()).hexdigest()[:8]; barks.append([h, *np.round(np.asarray(tint, float), 3).tolist()])
        if not os.path.exists(f'{trees.OUT}/{h}.webp'): Image.fromarray(im8(srgb(np.clip(tex[..., :3], 0, 1)))).resize((512, 512), Image.LANCZOS).save(f'{trees.OUT}/{h}.webp', quality=84, method=6)
    return name, dict(wood=len(V), faces=len(F), wide=len(V) >= 65536, sprays=len(at), at=where, low=round(float(box[0]), 4), span=round(float(span), 4), size=round(float(s), 3), barks=barks), dict(cover=np.round(cover, 2).tolist(), kb=len(raw) >> 10)


def main():
    from multiprocessing import Pool
    trees.DATA, trees.OUT = sys.argv[1:3]; names = sys.argv[3:]; os.makedirs(trees.OUT, exist_ok=True); book = trees.OUT + '/near.json'; known = json.load(open(book)) if os.path.exists(book) else {}
    with Pool(2, trees.start, (trees.DATA,), maxtasksperchild=1) as pool:
        for name, info, note in pool.imap_unordered(run, [(n, trees.OUT) for n in names]):
            known[name] = info; json.dump(known, open(book, 'w'), separators=(',', ':')); print(name, info, note, flush=True)


def run(job): trees.OUT = job[1]; return one(job[0])


if __name__ == '__main__':
    main()

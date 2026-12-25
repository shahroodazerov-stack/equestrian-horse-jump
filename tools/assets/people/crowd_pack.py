"""One file for all near figures of the public, read by web/people/crowd-pack.ts.

    4 bytes  length of the table    table in JSON    then the numbers and pictures it points to

Numbers are stored value by value over all vertices, each as the difference to
the one before, and squeezed by deflate. The pictures of everybody lie beside it
in three sheets of squares, four in a row and in the order of the table: colour,
slope, and the small picture of the third level. What a point of cloth belongs to
stands above the ten bits of its place across the picture. tools/assets/compress.mjs makes of
each a texture array that stays compressed on the graphics card.
"""
import json, os, struct, zlib
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT, SHIFT = 6000., 2000.                              # positions and movements of the face, steps a metre
SOFT = .4                                               # how smoothly the sheet of slopes runs, see relief


def squeeze(a):
    """Differences down each column, low bytes and high bytes apart."""
    a = np.asarray(a); d = np.diff(a.astype('i8'), axis=0, prepend=np.zeros((1,) + a.shape[1:], 'i8')); w = a.dtype.itemsize
    b = (d % (1 << 8 * w)).astype({1: '<u1', 2: '<u2'}[w]).T.copy().view('u1').reshape(-1, w).T; return b.tobytes()


def deflate(b, step=4096):
    """A new table of codes every few thousand bytes, because low bytes, high bytes and bones look nothing alike. It saves a twentieth."""
    out = []
    for how in (zlib.Z_DEFAULT_STRATEGY, zlib.Z_FILTERED):
        c = zlib.compressobj(9, zlib.DEFLATED, 15, 9, how); out.append(b''.join(c.compress(b[i:i + step]) + c.flush(zlib.Z_BLOCK) for i in range(0, len(b), step)) + c.flush())
    return min(out, key=len)


SHEETS = ('', '-slope', '-far')                         # figures.webp, figures-slope.webp, figures-far.webp


def sheets(out, tiles):
    """The squares of everybody, each kind in one picture."""
    for k, name in enumerate(SHEETS):
        n, _, deep = tiles[0][k].shape; whole = np.zeros((-(-len(tiles) // 4) * n, 4 * n, deep), 'u1')
        for i, t in enumerate(tiles): whole[i // 4 * n:i // 4 * n + n, i % 4 * n:i % 4 * n + n] = t[k]
        # A slope is three numbers and no colour: kept like a photograph, two of them would be half as fine as the third.
        Image.fromarray(whole).save(f'{os.path.dirname(out)}/figures{name}.webp', method=6, exact=True, **(dict(lossless=True, quality=90) if name == '-slope' else dict(quality=88, alpha_quality=85, use_sharp_yuv=True)))
    layers = open(HERE + '/../compress-sets.mjs').read(); assert f"figures-far':{{srgb:1,layers:{len(tiles)}," in layers, f'{len(tiles)} people: say so in tools/assets/compress-sets.mjs, then run node tools/assets/compress.mjs crowd/figures'


def squares(out, n):
    """The other way round, for those who stay as they are."""
    got = []
    for name in SHEETS: a = np.asarray(Image.open(f'{os.path.dirname(out)}/figures{name}.webp')); w = a.shape[1] // 4; got.append([a[i // 4 * w:i // 4 * w + w, i % 4 * w:i % 4 * w + w] for i in range(n)])
    return [list(t) for t in zip(*got)]


def small3(q):
    """A turn in 32 bits: which part is the largest, and the other three."""
    q = q / np.linalg.norm(q, axis=-1, keepdims=True); k = abs(q).argmax(-1); s = np.sign(np.take_along_axis(q, k[..., None], -1)); q = q * s; out = k.astype('u4')
    rest = np.array([[1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2]])[k]; v = np.take_along_axis(q, rest, -1); v = np.round((v * np.sqrt(2) * .5 + .5) * 1023).astype('u4'); return (out << 30) | (v[..., 0] << 20) | (v[..., 1] << 10) | v[..., 2]


def walk(lists):
    """Neighbouring triangles follow each other, so that their numbers and places are close."""
    import subprocess, tempfile
    with tempfile.TemporaryDirectory() as d:
        np.concatenate([[len(lists)]] + [np.concatenate([[a.size], a.ravel()]) for a in lists]).astype('<u4').tofile(d + '/a'); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crowd-order.mjs'), d + '/a', d + '/b'], check=True); raw = np.fromfile(d + '/b', '<u4').astype(int)
    at = np.cumsum([0] + [a.size for a in lists]); return [raw[at[i]:at[i + 1]].reshape(-1, 3) for i in range(len(lists))]


def behind(a):
    """Each index as the distance to the highest one so far: mostly nothing or very little."""
    a = a.ravel(); top = np.maximum.accumulate(np.concatenate([[-1], a]))[:-1] + 1; b = (top - a).astype('<u2'); return b.view('u1').reshape(-1, 2).T.tobytes()


def calm(c, used):
    """Fill what no triangle shows with something smooth. It costs nothing to store."""
    c = c.astype('f4'); w = used.astype('f4')[..., None]; levels = [(c * w, w)]
    while levels[-1][0].shape[0] > 2: a, b = levels[-1]; h = a.shape[0] // 2; levels.append(tuple(q.reshape(h, 2, h, 2, -1).sum((1, 3)) for q in (a, b)))
    out = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)
    for a, b in levels[-2::-1]: up = np.repeat(np.repeat(out, 2, 0), 2, 1); k = np.minimum(b, 1); out = (a / np.maximum(b, 1e-6)) * k + up * (1 - k)
    return np.where(used[..., None], c, out).clip(0, 255).astype('u1')


def distant(z):
    """The third level: places with their slope, the picture's places, bones, triangles, and one small picture."""
    from crowd_far import TILE, far, oct16
    q = far(z); u, first = np.unique(q['F'].ravel(), return_index=True); order = u[np.argsort(first)]; new = np.full(len(q['P']), -1); new[order] = np.arange(len(order)); F = new[q['F']]; P, N, W, uv, K = (q[k][order] for k in ('P', 'N', 'W', 'uv', 'kind'))
    top = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); w5 = np.floor(w * 63).astype(int); w5[:, 0] += 63 - w5.sum(1); top = np.where(w5 > 0, top, 0)
    streams = [np.hstack([np.round(P * UNIT).astype('i2'), oct16(N)[:, None]]), np.hstack([top, w5[:, 1:], K[:, None]]).astype('u1').astype('i1'), np.round(np.clip(uv, 0, TILE) * 64).astype('i2')]
    tile = calm(q['tile'], q['used']); return dict(far=[len(P), len(F)]), [deflate(b''.join(squeeze(s) for s in streams) + F.astype('<u2').tobytes())], tile


def leaning(points, own, full):
    """The slope of the bare triangles at each vertex, as the function of the same name in web/people/crowd-smooth.ts works it out."""
    q = points[own[full]].astype('i8'); c = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]).astype(float); n = np.zeros((len(points), 3))
    for k in range(3): np.add.at(n, own[full[:, k]], c)
    l = np.linalg.norm(n, axis=1, keepdims=True); return np.where(l > 0, n / np.maximum(l, 1e-9), [0., 1, 0])[own]


def relief(slope, uv, f, lean, own, deep, size=256):
    """The sheet keeps only what a slope is more than that of the triangles. Written down as a whole it broke at every
    seam, because two halves of an arm lie on it a dozen squares wide and an edge is half a square off. And both sides
    of a seam have to say the same where they meet, so the sheet is not the mean of the finer one: it is the one that,
    read as the game reads it, comes nearest to it and agrees with itself along every seam. Triangles that take their
    slope from somewhere else (`deep` is false) add nothing, and between the pieces it runs smoothly from one to the
    next: a compressed square of four by four holds two directions and no more."""
    from crowd_near import paint
    from scipy.sparse import coo_matrix, csr_matrix, diags, identity
    from scipy.sparse.linalg import cg
    T, B = paint(uv, f, 512, 512); y, x = np.nonzero(T >= 0); t = T[y, x]; g = f[t]; b1, b2 = B[y, x].T.astype(float)[..., None]; m = lean[g[:, 0]] * (1 - b1 - b2) + lean[g[:, 1]] * b1 + lean[g[:, 2]] * b2; m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-9
    n = slope[y, x, :3] / 127.5 - 1; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-6; d = n - m; d *= np.minimum(1, .8 / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)) * deep[t][:, None]
    def read(at):      # which four squares make up a place, given in squares of the finer sheet
        a = np.clip(at / 2 - .5, 0, size - 1.001); i = a.astype(int); r = a - i; rows = np.repeat(np.arange(len(at)), 4); cols = np.stack([i[:, 1] * size + i[:, 0], i[:, 1] * size + i[:, 0] + 1, (i[:, 1] + 1) * size + i[:, 0], (i[:, 1] + 1) * size + i[:, 0] + 1], 1).ravel()
        return csr_matrix((np.stack([(1 - r[:, 0]) * (1 - r[:, 1]), r[:, 0] * (1 - r[:, 1]), (1 - r[:, 0]) * r[:, 1], r[:, 0] * r[:, 1]], 1).ravel(), (rows, cols)), (len(at), size * size))
    # The edges that lie on the sheet twice, each side in the same direction.
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); turn = own[e[:, 0]] > own[e[:, 1]]; e[turn] = e[turn][:, ::-1]; key = own[e[:, 0]].astype('i8') * (own.max() + 1) + own[e[:, 1]]; order = np.argsort(key, kind='stable'); same = key[order][1:] == key[order][:-1]; a, b = e[order[:-1][same]], e[order[1:][same]]; cut = (a != b).any(1); a, b = a[cut], b[cut]
    long = np.maximum(np.linalg.norm(uv[a[:, 1]] - uv[a[:, 0]], axis=1), np.linalg.norm(uv[b[:, 1]] - uv[b[:, 0]], axis=1)); many = np.clip(np.ceil(long).astype(int), 1, 60) + 1; which = np.repeat(np.arange(len(a)), many); s = np.concatenate([np.linspace(0, 1, k) for k in many])[:, None] if len(a) else np.zeros((0, 1))
    side = lambda q: uv[q[which, 0]] * (1 - s) + uv[q[which, 1]] * s; A = read(np.stack([x + .5, y + .5], 1)); C = (read(side(a)) - read(side(b))) * 2.5
    # Each square and its neighbours to the right and below.
    i = np.arange(size * size).reshape(size, size); p, q = (np.concatenate([u.ravel(), v.ravel()]) for u, v in ((i[:, :-1], i[:-1]), (i[:, 1:], i[1:]))); one = np.ones(len(p)); k = np.arange(len(p)); D = coo_matrix((np.concatenate([one, -one]), (np.concatenate([k, k]), np.concatenate([p, q]))), (len(p), size * size)).tocsr()
    M = (A.T @ A + C.T @ C + D.T @ D * SOFT + identity(size * size) * .002).tocsr()
    out = np.stack([cg(M, A.T @ d[:, k], maxiter=300, rtol=1e-4, M=diags(1 / M.diagonal()))[0] for k in range(3)], 1); return np.clip(out, -1, 1).reshape(size, size, 3)


def wisps(z):
    """Hair that the simplifying has left as one or two loose triangles is no lock any more, but a black shard in the air beneath an ear."""
    f = z['full'].reshape(-1, 3); hair = np.nonzero(z['kind'][f[:, 0]] == 2)[0]
    if not len(hair): return f
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _, own = np.unique(np.round(z['P'] * UNIT), axis=0, return_inverse=True); own = own.ravel()[f[hair]]; n = own.max() + 1
    part = connected_components(coo_matrix((np.ones(2 * len(own)), (own[:, [0, 1]].ravel(), own[:, [1, 2]].ravel())), (n, n)), directed=False)[1][own[:, 0]]
    q = z['P'][f[hair]]; area = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1) / 2; many, size = np.bincount(part), np.bincount(part, area); keep = np.ones(len(f), bool); keep[hair] = (many[part] > 2) | (size[part] > .0008); return f[keep]


def flecks(z, f):
    """A white shirt came through a dark jacket here and there when the picture was taken. A small bright place with dark cloth
    all around it takes the colour of that cloth."""
    from crowd_near import paint
    from scipy.ndimage import binary_dilation, find_objects, label
    c = z['colour'].copy(); T, _ = paint(z['uv'], f, 512, 512); cloth = np.zeros(T.shape, bool); on = T >= 0; cloth[on] = z['kind'][f[T[on], 0]] == 0; cloth[471:] = False
    light = c[..., :3] @ np.array([.2126, .7152, .0722]); names, n = label((light > 95) & cloth & (z['slope'][..., 3] < 190))
    for i, at in enumerate(find_objects(names), 1):
        at = tuple(slice(max(0, q.start - 3), q.stop + 3) for q in at); spot = names[at] == i
        if spot.sum() > 170: continue
        spot = binary_dilation(spot, iterations=1); ring = binary_dilation(spot, iterations=2) & ~spot; dark = ring & cloth[at] & (light[at] < 70)
        if dark.sum() > .72 * ring.sum(): c[at][spot, :3] = np.median(c[at][dark, :3], 0)
    # In a closed suit white has its place at the collar, in the opening above the first button, and at the wrists.
    if ((z['slope'][..., 3] > 190) & cloth).sum() < 50 and np.median(light[cloth]) < 45 and ((light > 150) & cloth).sum() > 2000:
        T, B = paint(z['uv'], f, 512, 512); y, x = np.nonzero(cloth & (light > 60)); g = f[T[y, x]]; b1, b2 = B[y, x].T.astype(float)[..., None]; at = z['P'][g[:, 0]] * (1 - b1 - b2) + z['P'][g[:, 1]] * b1 + z['P'][g[:, 2]] * b2 - z['joints'].reshape(-1, 3)[5]
        out = (at[:, 1] < -.15) & (abs(at[:, 2]) < .25) & (abs(at[:, 2]) > np.where(at[:, 1] > -.36, .064 - .15 * (-.15 - at[:, 1]), 0)); c[y[out], x[out], :3] = np.median(c[cloth & (light < 60), :3], 0)
    return c


def worn(z, *lists):
    """What each triangle of cloth belongs to: 0 the shirt, which takes a colour, 1 what keeps its own, 2 trousers. The
    bodies carry it in the fourth channel of their slope, where compressing smeared one into the other. Here it goes
    with the vertices, and those between two of them are there twice. Returns which vertex each new one was, what it
    belongs to, and the lists in the new numbers."""
    from crowd_near import paint
    tone = z['slope'][..., 3]; out = []
    for f in lists:
        T, _ = paint(z['uv'], f, 512, 512); y, x = np.nonzero(T >= 0); many = np.zeros((len(f), 3)); v = tone[y, x]; np.add.at(many, (T[y, x], np.where(v > 190, 0, np.where(v < 100, 2, 1))), 1)
        c = z['uv'][f].mean(1).clip(0, 511).astype(int); v = tone[c[:, 1], c[:, 0]]; alone = many.sum(1) == 0; many[alone, np.where(v > 190, 0, np.where(v < 100, 2, 1))[alone]] = 1
        out.append(np.where(z['kind'][f[:, 0]] == 0, many.argmax(1), 1))
    key = [f * 3 + g[:, None] for f, g in zip(lists, out)]; all_ = np.unique(np.concatenate([k.ravel() for k in key])); return all_ // 3, all_ % 3, [np.searchsorted(all_, k) for k in key]


def tucked(z):
    """The dark of a mouth is a strip of three rows behind the lips. In a wide shout its lower rows came through the
    chin of nearly everybody. They go back, column by column, until the skin is in front of them in every face."""
    from crowd_near import EYE, SKIN, tracer
    P, uv, F, kind = z['P'].copy(), z['uv'], z['full'], z['kind']; row = np.array([20 + 17 * t for t in (-1, -.72, -.38, 0, .38, .72, 1)])
    at = next(k for k in np.flatnonzero(kind == EYE) if k + 21 <= len(P) and (kind[k:k + 21] == EYE).all() and (abs(uv[k:k + 21, 0] - np.tile(row, 3)) < .6).all())
    head = F[(kind[F] == SKIN).all(1)]; head = head[np.linalg.norm(P[head].mean(1) - P[at:at + 21].mean(0), axis=1) < .09]
    t, w = (q.ravel() for q in np.meshgrid(np.linspace(0, 1, 9), (0, .25, .5, .75))); deepest = 0; gone = np.zeros((3, 7))
    for _ in range(40):
        push = np.zeros((3, 7)); deepest = 0
        for joy, fright, shout in ((1, 0, 0), (1, 0, .5), (1, 0, 1), (.6, 0, 1), (0, 0, 1), (0, 1, 0), (0, 1, 1)):
            V = P + z['M0'] * joy + z['M1'] * fright + z['M2'] * shout; s = V[at:at + 21].reshape(3, 7, 3); q = (s[1][:-1, None] * ((1 - t) * (1 - w))[:, None] + s[1][1:, None] * ((1 - t) * w)[:, None] + s[2][:-1, None] * (t * (1 - w))[:, None] + s[2][1:, None] * (t * w)[:, None])
            ray = tracer(V, head); L, j, f = ray.intersects_location(q.reshape(-1, 3), np.broadcast_to([-1., 0, 0], (q.size // 3, 3)), multiple_hits=True)
            if not len(j): continue
            deep = np.linalg.norm(L - q.reshape(-1, 3)[j], axis=1); out = (ray.mesh.triangles_cross[f][:, 0] > 0) & (deep < .0095)
            for k, d in zip(j[out], deep[out]):
                c, n = divmod(k, len(t)); deepest = max(deepest, d)
                for r in (2,) if t[n] > .4 else (1, 2): push[r, c:c + 2] = 1
        if not push.any(): break
        # Behind a short chin there is no room: there the lower edge goes up instead of further back.
        up = push * (gone >= 10); gone += push; P[at + 7:at + 21, 0] -= .001 * (push - up)[1:].ravel(); P[at + 7:at + 21, 1] += .001 * up[1:].ravel()
    P[at + 7:at + 21, 0] -= .001 * (gone[1:] > 0).ravel(); return P, deepest


def one(a):
    from crowd_near import lighter
    work, kind, i = a; z = dict(np.load(f'{work}/{kind}-{i:02d}.npz')); z['P'], left = tucked(z)
    assert not left, f'{kind}{i}: the mouth is still {left * 1e3:.1f} mm in front of the chin'
    whole = wisps(z); less = lighter(z); was, wear, lists = worn(z, whole, less[np.isin(less, whole).all(1)]); full, lite = walk(lists)
    # Vertices in the order in which the triangles ask for them.
    u, first = np.unique(full.ravel(), return_index=True); order = u[np.argsort(first)]; new = np.full(len(was), -1); new[order] = np.arange(len(order)); full, lite = new[full], new[lite]; assert lite.min() >= 0; wear, order = wear[order], was[order]
    P, uv, W, M0, M1, M2, K = (z[k][order] for k in ('P', 'uv', 'W', 'M0', 'M1', 'M2', 'thing'))
    M0, M1, M2 = (np.where(np.linalg.norm(m, axis=1, keepdims=True) < .0007, 0, m) for m in (M0, M1, M2))      # what moves by less than a millimetre stays where it is
    M2 = M2[:, :2]                                           # a jaw turns about a line from ear to ear: a shout goes down and back, and hardly to the side
    # On a broad face with small lips a laugh hardly shows. Theirs goes a little further.
    c = P - z['joints'].reshape(-1, 3)[5]; corner = (c[:, 0] > .04) & (c[:, 1] < -.012) & (c[:, 1] > -.05) & (abs(c[:, 2]) > .018) & (abs(c[:, 2]) < .034); M0 = M0 * np.clip(.0046 / M0[corner, 1].mean(), 1, 1.3)
    # A seam of the picture splits a point of the surface. Its place and its bones are written once.
    raw = np.hstack([np.round(P * UNIT), np.round(M0 * SHIFT), np.round(M1 * SHIFT), np.round(M2 * SHIFT), K[:, None], z['kind'][order][:, None]]).astype('i8'); _, at, own = np.unique(raw, axis=0, return_index=True, return_inverse=True); own = own.ravel(); turn = np.argsort(at); back = np.empty_like(turn); back[turn] = np.arange(len(turn)); at, own = at[turn], back[own]
    top = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); w5 = np.floor(w * 63).astype(int); w5[:, 0] += 63 - w5.sum(1); top = np.where(w5 > 0, top, 0); face = np.abs(raw[:, 3:11]).sum(1) > 0; f = at[face[at]]
    streams = [raw[at, :3].astype('i2'), np.hstack([top, w5[:, 1:], z['kind'][order][:, None] + 16 * K[:, None] + 8 * face[:, None]])[at].astype('u1').astype('i1'), np.clip(raw[f, 3:11], -127, 127).astype('i1'), np.round(np.clip(uv, 0, 511.4) * 2).astype('i2') + 1024 * np.stack([wear, 0 * wear], 1).astype('i2')]
    body = b''.join(squeeze(s) for s in streams) + behind(own) + behind(full) + squeeze(lite.ravel()[:, None].astype('i2')) + np.round(z['joints'] * UNIT).astype('<i2').tobytes() + small3(z['turns']).astype('<u4').tobytes()
    from crowd_near import paint
    from scipy.ndimage import binary_dilation
    used = paint(z['uv'], whole, 512, 512)[0] >= 0; used = binary_dilation(used, iterations=2); used[471:] = True; tint = flecks(z, whole); colour = calm(tint, used); colour[..., 3] = np.where(used, tint[..., 3], 255)
    # Hair, eyes, teeth, glasses and the skin of the head take their slope from the sheet of the heads or from none.
    lean = np.zeros((len(z['P']), 3)); lean[order] = leaning(raw[at, :3], own, full); point = np.zeros(len(z['P']), int); point[order] = own; kind_ = z['kind'][whole[:, 0]]; high = z['P'][whole].mean(1)[:, 1] - z['joints'].reshape(-1, 3)[5, 1]
    slope = (relief(z['slope'], z['uv'], whole, lean, point, ~np.isin(kind_, (2, 4, 5)) & ~((kind_ == 1) & (high > 0))) * 127.5 + 128).clip(0, 255).astype('u1')
    parts = [deflate(squeeze(s)) for s in streams]; os.environ.get('DEBUG') and print([len(p) for p in parts], len(at), len(P))
    more, blobs, small = distant(z)
    return dict(kind=kind, who=i, n=len(P), points=len(at), faces=int(len(f)), moves=8, full=len(full), lite=len(lite), floor=round(float(z['floor']), 4), poses=[str(p) for p in z['poses']], **more), [deflate(body)] + blobs, (colour, slope, small)


def pack(work, out, people):
    from multiprocessing import Pool
    import glob
    people = [(k, i) for k, i in people if k != 'pair' and os.path.exists(f'{work}/{k}-{i:02d}.npz')]; table, data, at, names, tiles = [], [], 0, [], []
    with Pool(2) as pool:
        for row, blobs, own in pool.imap(one, [(work, k, i) for k, i in people]):
            tiles.append(own)
            for p in row['poses']:
                if p not in names: names.append(p)
            row['poses'] = [names.index(p) for p in row['poses']]; row['at'] = []
            for b in blobs: row['at'].append([at, len(b)]); data.append(b); at += len(b)
            table.append(row)
    pairs = []
    for f in sorted(glob.glob(f'{work}/pair-*.npz')):
        z = np.load(f); b = small3(z['turns']).astype('<u4').tobytes(); pairs.append(dict(who=int(f[-6:-4]), of=z['who'].tolist(), quiet=int(z['quiet']), acts=z['acts'].tolist(), at=[at, len(b)])); data.append(b); at += len(b)
    head = json.dumps(dict(poses=names, people=table, pairs=pairs), separators=(',', ':')).encode(); os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    open(out, 'wb').write(struct.pack('<I', len(head)) + head + b''.join(data)); size = lambda k: sum(r['at'][k][1] for r in table) / 1e6
    sheets(out, tiles)
    print(f'{len(table)} people, {os.path.getsize(out) / 1e6:.2f} MB: shape and bearing {size(0):.2f}, light level {size(1):.2f}. {sum(r["full"] for r in table) / len(table):.0f} and {sum(r["lite"] for r in table) / len(table):.0f} triangles, {sum(r["n"] for r in table) / len(table):.0f} vertices each')


def splice(work, old, people):
    """Take a few people anew into a file that exists, and leave everybody else as they are."""
    raw = open(old, 'rb').read(); n = struct.unpack('<I', raw[:4])[0]; head = json.loads(raw[4:4 + n]); base = 4 + n; blob = lambda a: raw[base + a[0]:base + a[0] + a[1]]; names = head['poses']
    rows = {(r['kind'], r['who']): (r, [blob(a) for a in r['at']]) for r in head['people']}; pairs = [(q, blob(q['at'])) for q in head.get('pairs', [])]
    tiles = dict(zip(rows, squares(old, len(rows))))
    for k, i in people:
        row, blobs, tiles[k, i] = one((work, k, i)); names += [p for p in row['poses'] if p not in names]; row['poses'] = [names.index(p) for p in row['poses']]; print(k, i, row['full'], row['lite'], sum(map(len, blobs)) // 1000, 'KB'); rows[k, i] = (row, blobs)
    at, data = 0, []
    for row, blobs in rows.values():
        row['at'] = []
        for b in blobs: row['at'].append([at, len(b)]); data.append(b); at += len(b)
    for q, b in pairs: q['at'] = [at, len(b)]; data.append(b); at += len(b)
    head = json.dumps(dict(poses=names, people=[r for r, _ in rows.values()], pairs=[q for q, _ in pairs]), separators=(',', ':')).encode(); open(old, 'wb').write(struct.pack('<I', len(head)) + head + b''.join(data)); print(f'{os.path.getsize(old) / 1e6:.3f} MB'); sheets(old, [tiles[k] for k in rows])

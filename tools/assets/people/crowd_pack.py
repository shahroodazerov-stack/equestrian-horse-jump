"""One file for all near figures of the public, read by web/people/crowd-pack.ts.

    4 bytes  length of the table    table in JSON    then the numbers and pictures it points to

Numbers are stored value by value over all vertices, each as the difference to
the one before, and squeezed by deflate. The pictures of everybody lie beside it
in three sheets of squares, four in a row and in the order of the table: colour,
slope, and the small picture of the third level. tools/assets/compress.mjs makes of
each a texture array that stays compressed on the graphics card.
"""
import json, os, struct, zlib
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT, SHIFT = 6000., 2000.                              # positions and movements of the face, steps a metre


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
        n = tiles[0][k].shape[0]; whole = np.zeros((-(-len(tiles) // 4) * n, 4 * n, 4), 'u1')
        for i, t in enumerate(tiles): whole[i // 4 * n:i // 4 * n + n, i % 4 * n:i % 4 * n + n] = t[k]
        Image.fromarray(whole, 'RGBA').save(f'{os.path.dirname(out)}/figures{name}.webp', quality=82, method=6, exact=True, alpha_quality=85)
    layers = open(HERE + '/../compress-sets.mjs').read(); assert f"figures-far':{{srgb:1,layers:{len(tiles)}," in layers, f'{len(tiles)} people: say so in tools/assets/compress-sets.mjs, then run node tools/assets/compress.mjs crowd/figures'


def squares(out, n):
    """The other way round, for those who stay as they are."""
    got = []
    for name in SHEETS: a = np.asarray(Image.open(f'{os.path.dirname(out)}/figures{name}.webp').convert('RGBA')); w = a.shape[1] // 4; got.append([a[i // 4 * w:i // 4 * w + w, i % 4 * w:i % 4 * w + w] for i in range(n)])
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


def relief(slope, uv, f, lean):
    """The sheet keeps only what a slope is more than that of the triangles. Written down as a whole it broke at every
    seam, because two halves of an arm lie on it a dozen squares wide and an edge is half a square off."""
    from crowd_near import paint
    from scipy.ndimage import distance_transform_edt as edt
    T, B = paint(uv, f, 512, 512); y, x = np.nonzero(T >= 0); g = f[T[y, x]]; b1, b2 = B[y, x].T.astype(float)[..., None]; m = lean[g[:, 0]] * (1 - b1 - b2) + lean[g[:, 1]] * b1 + lean[g[:, 2]] * b2; m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-9
    n = slope[y, x, :3] / 127.5 - 1; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-6; d = n - m; d *= np.minimum(1, 1 / np.maximum(abs(d).max(1, keepdims=True), 1e-6)); whole = np.zeros((512, 512, 4)); whole[y, x] = np.hstack([d, np.ones((len(d), 1))])
    q = whole.reshape(256, 2, 256, 2, 4).sum((1, 3)); idx = edt(q[..., 3] == 0, return_distances=False, return_indices=True); q = q[idx[0], idx[1]]; return q[..., :3] / q[..., 3:]


def one(a):
    from crowd_near import lighter
    work, kind, i = a; z = np.load(f'{work}/{kind}-{i:02d}.npz'); full, lite = walk([z['full'], lighter(z)])
    # Vertices in the order in which the triangles ask for them.
    u, first = np.unique(full.ravel(), return_index=True); order = u[np.argsort(first)]; new = np.full(len(z['P']), -1); new[order] = np.arange(len(order)); full, lite = new[full], new[lite]; assert lite.min() >= 0
    P, uv, W, M0, M1, K = (z[k][order] for k in ('P', 'uv', 'W', 'M0', 'M1', 'thing'))
    M0, M1 = (np.where(np.linalg.norm(m, axis=1, keepdims=True) < .0007, 0, m) for m in (M0, M1))      # what moves by less than a millimetre stays where it is
    # On a broad face with small lips a laugh hardly shows. Theirs goes a little further.
    c = P - z['joints'].reshape(-1, 3)[5]; corner = (c[:, 0] > .04) & (c[:, 1] < -.012) & (c[:, 1] > -.05) & (abs(c[:, 2]) > .018) & (abs(c[:, 2]) < .034); M0 = M0 * np.clip(.0046 / M0[corner, 1].mean(), 1, 1.3)
    # A seam of the picture splits a point of the surface. Its place and its bones are written once.
    raw = np.hstack([np.round(P * UNIT), np.round(M0 * SHIFT), np.round(M1 * SHIFT), K[:, None], z['kind'][order][:, None]]).astype('i8'); _, at, own = np.unique(raw, axis=0, return_index=True, return_inverse=True); own = own.ravel(); turn = np.argsort(at); back = np.empty_like(turn); back[turn] = np.arange(len(turn)); at, own = at[turn], back[own]
    top = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); w5 = np.floor(w * 63).astype(int); w5[:, 0] += 63 - w5.sum(1); top = np.where(w5 > 0, top, 0); face = np.abs(raw[:, 3:9]).sum(1) > 0; f = at[face[at]]
    streams = [raw[at, :3].astype('i2'), np.hstack([top, w5[:, 1:], z['kind'][order][:, None] + 16 * K[:, None] + 8 * face[:, None]])[at].astype('u1').astype('i1'), np.clip(raw[f, 3:9], -127, 127).astype('i1'), np.round(np.clip(uv, 0, 511.9) * 2).astype('i2')]
    body = b''.join(squeeze(s) for s in streams) + behind(own) + behind(full) + squeeze(lite.ravel()[:, None].astype('i2')) + np.round(z['joints'] * UNIT).astype('<i2').tobytes() + small3(z['turns']).astype('<u4').tobytes()
    from crowd_near import paint
    from scipy.ndimage import binary_dilation
    used = paint(z['uv'], z['full'], 512, 512)[0] >= 0; used = binary_dilation(used, iterations=2); used[471:] = True; colour = calm(z['colour'], used); colour[..., 3] = np.where(used, z['colour'][..., 3], 255)
    slope = calm(z['slope'], used).astype('f4'); slope[..., 3] = z['slope'][..., 3]; lean = np.zeros((len(z['P']), 3)); lean[order] = leaning(raw[at, :3], own, full); n = relief(z['slope'], z['uv'], z['full'], lean); slope = slope.reshape(256, 2, 256, 2, 4).mean((1, 3)); slope = np.dstack([n * 127.5 + 127.5, np.where(slope[..., 3] > 190, 255, np.where(slope[..., 3] < 100, 76, 128))]).clip(0, 255).astype('u1')
    parts = [deflate(squeeze(s)) for s in streams]; os.environ.get('DEBUG') and print([len(p) for p in parts], len(at), len(P))
    more, blobs, small = distant(z)
    return dict(kind=kind, who=i, n=len(P), points=len(at), faces=int(len(f)), full=len(full), lite=len(lite), floor=round(float(z['floor']), 4), poses=[str(p) for p in z['poses']], **more), [deflate(body)] + blobs, (colour, slope, small)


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

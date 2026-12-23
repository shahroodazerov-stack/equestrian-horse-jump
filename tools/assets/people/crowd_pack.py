"""One file for all near figures of the public, read by web/people/crowd-pack.ts.

    4 bytes  length of the table    table in JSON    then the numbers and pictures it points to

Numbers are stored value by value over all vertices, each as the difference to
the one before, and squeezed by deflate. The pictures are WebP.
"""
import io, json, os, struct, zlib
import numpy as np
from PIL import Image

ORDER = {'watch': 0}
UNIT, SHIFT = 24000., 2000.                              # positions and movements of the face, steps a metre


def squeeze(a):
    """Differences down each column, low bytes and high bytes apart."""
    a = np.asarray(a); d = np.diff(a.astype('i8'), axis=0, prepend=np.zeros((1,) + a.shape[1:], 'i8')); w = a.dtype.itemsize
    b = (d % (1 << 8 * w)).astype({1: '<u1', 2: '<u2'}[w]).T.copy().view('u1').reshape(-1, w).T; return b.tobytes()


def image(a, quality):
    f = io.BytesIO(); Image.fromarray(a, 'RGBA').save(f, 'WEBP', quality=quality, method=6, exact=True, alpha_quality=70); return f.getvalue()


def small3(q):
    """A turn in 32 bits: which part is the largest, and the other three."""
    q = q / np.linalg.norm(q, axis=-1, keepdims=True); k = abs(q).argmax(-1); s = np.sign(np.take_along_axis(q, k[..., None], -1)); q = q * s; out = k.astype('u4')
    rest = np.array([[1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2]])[k]; v = np.take_along_axis(q, rest, -1); v = np.round((v * np.sqrt(2) * .5 + .5) * 1023).astype('u4'); return (out << 30) | (v[..., 0] << 20) | (v[..., 1] << 10) | v[..., 2]


def one(a):
    work, kind, i = a; z = np.load(f'{work}/{kind}-{i:02d}.npz'); full, lite = z['full'], z['lite']
    # Vertices in the order in which the triangles ask for them.
    u, first = np.unique(full.ravel(), return_index=True); order = u[np.argsort(first)]; new = np.full(len(z['P']), -1); new[order] = np.arange(len(order)); full, lite = new[full], new[lite]; assert lite.min() >= 0
    P, uv, W, M0, M1, K = (z[k][order] for k in ('P', 'uv', 'W', 'M0', 'M1', 'thing'))
    # A seam of the picture splits a point of the surface. Its place and its bones are written once.
    raw = np.hstack([np.round(P * UNIT), np.round(M0 * SHIFT), np.round(M1 * SHIFT), K[:, None], z['kind'][order][:, None]]).astype('i8'); _, at, own = np.unique(raw, axis=0, return_index=True, return_inverse=True); own = own.ravel(); turn = np.argsort(at); back = np.empty_like(turn); back[turn] = np.arange(len(turn)); at, own = at[turn], back[own]
    top = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); w5 = np.floor(w * 63).astype(int); w5[:, 0] += 63 - w5.sum(1); top = np.where(w5 > 0, top, 0); face = np.abs(raw[:, 3:9]).sum(1) > 0; f = at[face[at]]
    streams = [raw[at, :3].astype('i2'), np.hstack([top, w5[:, 1:], z['kind'][order][:, None] + 16 * K[:, None] + 8 * face[:, None]])[at].astype('u1').astype('i1'), np.clip(raw[f, 3:9], -127, 127).astype('i1'), own[:, None].astype('i2'), np.round(np.clip(uv, 0, 511.9) * 4).astype('i2'), full.astype('i2'), lite.astype('i2')]
    body = b''.join(squeeze(s) for s in streams) + np.round(z['joints'] * UNIT).astype('<i2').tobytes() + small3(z['turns']).astype('<u4').tobytes()
    q, r = int(os.environ.get('Q', 64)), int(os.environ.get('R', 64)); slope = z['slope'].astype('f4'); slope = slope.reshape(256, 2, 256, 2, 4).mean((1, 3)); n = slope[..., :3] / 127.5 - 1; n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-6; slope = np.dstack([n * 127.5 + 127.5, np.where(slope[..., 3] > 190, 255, 128)]).clip(0, 255).astype('u1')
    parts = [zlib.compress(squeeze(s), 9) for s in streams]; os.environ.get('DEBUG') and print([len(p) for p in parts], len(at), len(P))
    return dict(kind=kind, who=i, n=len(P), points=len(at), faces=int(len(f)), full=len(full), lite=len(lite), floor=round(float(z['floor']), 4), poses=[str(p) for p in z['poses']]), [zlib.compress(body, 9), image(z['colour'], q), image(slope, r)]


def pack(work, out, people):
    from multiprocessing import Pool
    people = [(k, i) for k, i in people if os.path.exists(f'{work}/{k}-{i:02d}.npz')]; table, data, at, names = [], [], 0, []
    with Pool(2) as pool:
        for row, blobs in pool.imap(one, [(work, k, i) for k, i in people]):
            for p in row['poses']:
                if p not in names: names.append(p)
            row['poses'] = [names.index(p) for p in row['poses']]; row['at'] = []
            for b in blobs: row['at'].append([at, len(b)]); data.append(b); at += len(b)
            table.append(row)
    head = json.dumps(dict(poses=names, people=table), separators=(',', ':')).encode(); os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    open(out, 'wb').write(struct.pack('<I', len(head)) + head + b''.join(data)); size = lambda k: sum(r['at'][k][1] for r in table) / 1e6
    print(f'{len(table)} people, {os.path.getsize(out) / 1e6:.2f} MB: shape and bearing {size(0):.2f}, colour {size(1):.2f}, slopes {size(2):.2f}. {sum(r["full"] for r in table) / len(table):.0f} and {sum(r["lite"] for r in table) / len(table):.0f} triangles, {sum(r["n"] for r in table) / len(table):.0f} vertices each')

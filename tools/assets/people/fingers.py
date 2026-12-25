"""Which finger each point of a glove belongs to.

    python3 tools/assets/people/fingers.py public/rider elena marcus ...

Five states of the whole hand lie in NAME-hands.bin (gloves.py). For each point two bytes are written behind
them: how far it is from the first finger to the little one (0 to 3, in 85ths) and how much of it goes with the
thumb (0 to 255). On a finger these are whole numbers, over the palm and the web between two fingers they run
softly from one to the other, so that a hand in which every finger has a state of its own stays one skin.
Run it again when gloves.py has made new hands. What is there already is replaced.
"""
import json, struct, sys
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import spsolve


def triangles_of(path):
    f = open(path, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); b = f[28 + n:]
    p = next(p for m in j['meshes'] for p in m['primitives'] if p['extras']['part'] == 'hide')
    def read(i, k, kinds={5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(kinds[a['componentType']]); s = v.get('byteStride') or t.itemsize * k
        raw = np.frombuffer(b, 'u1', s * (a['count'] - 1) + t.itemsize * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)); at = np.arange(a['count'])[:, None] * s + np.arange(t.itemsize * k)
        return raw[at].copy().view(t).reshape(-1, k)
    A = p['attributes']; ids = read(A['_REST'], 3)[:, 0]; tint = read(A['COLOR_0'], 4)[:, 3]; T = read(p['indices'], 1)[:int(p['extras'].get('base') or 1e9), 0].reshape(-1, 3)
    glove = (tint < 128)[T].all(1); return ids[T[glove]], j['extras']['fit']


def own(P, fit, side):
    """Into the frame of the hand: along the fingers, up to the thumb, out of the palm."""
    S = 'R' if side > 0 else 'L'; c, d = np.cos(fit['pitch']), np.sin(fit['pitch']); a = -.073 * side; e, f = np.cos(a), np.sin(a)
    return (P - np.array(fit['gap' + S]) - [.003, 0, 0]) @ (np.array([[e, 0, f], [0, 1, 0], [-f, 0, e]]) @ np.array([[c, -d, 0], [d, c, 0], [0, 0, 1]])) * [1, 1, side]


def spread(A, value, known):
    """What is known on the fingers runs softly over the skin between them."""
    free = np.flatnonzero(~known); L = (diags(np.asarray(A.sum(1)).ravel()) - A).tocsr(); out = value.copy()
    out[free] = spsolve(L[free][:, free].tocsc(), -L[free][:, known] @ value[known]); return out


def share(P, T, fit):
    """P: states by points by place, T: triangles. The points of a seam lie twice, they are taken as one."""
    n = P.shape[1]; out = np.zeros((n, 2)); out[:, 0] = 1.2
    for side in (-1, 1):
        mine = np.flatnonzero(np.sign(P[3, :, 2]) == side); worn = np.zeros(n, bool); worn[T.ravel()] = True; mine = mine[worn[mine]]
        _, one = np.unique(np.round(P[3, mine] * 1e5).astype(int), axis=0, return_inverse=True); one = one.ravel(); m = one.max() + 1; flat = np.zeros((m, 3)); flat[one] = own(P[0, mine], fit, side)
        to = np.full(n, -1); to[mine] = one; t = to[T[(to[T] >= 0).all(1)]]; e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = e[e[:, 0] != e[:, 1]]
        A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(m, m)).tocsr(); A.data[:] = 1
        x, z = flat[:, 0], flat[:, 2]; k, c = connected_components(A); real = c == np.argmax(np.bincount(c))   # without the leather in the hand
        on = np.flatnonzero(real & (x > .0315)); k, c = connected_components(A[on][:, on]); size = np.bincount(c); four = np.flatnonzero(size > 200); four = four[np.argsort([-flat[on[c == b], 1].mean() for b in four])]
        assert len(four) == 4, (side, size)
        along, thumb, known = np.zeros(m), np.zeros(m), ~real
        for i, b in enumerate(four): along[on[c == b]] = i; known[on[c == b]] = True
        along[~real] = 1.2; fingers = known & real
        first = real & (z < -.031) & (x < .02); assert first.sum() > 300; root_ = real & ((z > .004) | (x < -.095)) & ~first
        along = spread(A, along, known); thumb[first] = 1; thumb = spread(A, thumb, fingers | first | root_ | ~real)
        out[mine] = np.stack([along[one], thumb[one]], 1); print('   side', side, 'fingers', [int((c == b).sum()) for b in four], 'thumb', int(first.sum()))
    return out


def write(where, name):
    path = f'{where}/{name}-hands.bin'; b = open(path, 'rb').read(); n, s = (int(v) for v in np.frombuffer(b, '<u4', 2)); box = np.frombuffer(b, '<f4', 6, 8); P = np.frombuffer(b, '<i2', 3 * n * s, 32).reshape(s, n, 3) / 32767 * box[3:] + box[:3]
    T, fit = triangles_of(f'{where}/{name}-suit.glb'); print(name, n, 'points'); q = np.clip(share(P, T, fit) * [85, 255], 0, 255).round().astype('u1')
    open(path, 'wb').write(b[:32 + 8 * n * s] + q.tobytes())


if __name__ == '__main__':
    for name in sys.argv[2:]:
        write(sys.argv[1], name)

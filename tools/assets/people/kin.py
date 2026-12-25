"""Faces for the riders whom nobody has a name for. A body of ours lends its clothes, its skin and
its hair, and gets another head from heads.json (NAME-1, NAME-2 and so on): public/rider/kin/NAME-1.bin.

  python3 tools/assets/people/kin.py /opt/mh/data public/rider [0 1 2]

Only the shape of the face differs. The lids stay as they are, because they lie on the eye, and so
does what a strap, a helmet, a collar or a lock of hair touches. face.py's movements hold for all.

File: a line of JSON (counts and a scale), then for each vertex of skin and of strand the row it
reads, with 0 for none, then row by row how far it lies away, then how its light turns.
"""
import json, os, struct, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figure
from face import model, normals
from figure import Figure, teeth
from human import Library

WORN = ('hide', 'shell', 'hard', 'collar', 'linen', 'wool')


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def dense(part, step=.004):
    """Points all over a part and not only at its corners: a strap has long triangles."""
    P, t = part['POSITION'], part['index'].reshape(-1, 3); out = [P]
    for _ in range(4):
        a = P[t]; far = np.linalg.norm(a - a[:, [1, 2, 0]], axis=2).max(1) > step; a = a[far]
        if not len(a): break
        m = (a + a[:, [1, 2, 0]]) / 2; out.append(m.reshape(-1, 3)); P = np.concatenate([a, m], 1).reshape(-1, 3); i = np.arange(len(a))[:, None] * 6; t = np.concatenate([i + [0, 3, 5], i + [3, 1, 4], i + [5, 4, 2], i + [3, 4, 5]])
    return np.vstack(out)


def single(path):
    """The points of the single hairs that groom.py has laid."""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + n]); return np.frombuffer(b, '<i2', h['hairs'] * h['points'] * 4, 4 + n).reshape(-1, 4)[:, :3] * h['scale'] + h['mid']


class Kin:
    """One body and whatever faces it is given."""
    def __init__(self, lib, which, out, data):
        import trimesh
        self.lib, self.which, self.data = lib, which, data; F = self.F = Figure(lib, which); h = F.h; self.name = F.spec['name']
        g = model(f'{out}/{self.name}.glb'); self.skin, self.hair = g['skin'], g['strand']; suit = model(f'{out}/{self.name}-suit.glb')
        q = lib.faces[lib.group == 'body']; f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
        self.eyes = [h.joint('joint-l-eye'), h.joint('joint-r-eye')]; E = self.E = sum(self.eyes) / 2
        f = f[(np.linalg.norm(h.v[f] - E, axis=2) < .26).all(1)]; self.k, i = np.unique(f, return_inverse=True); F0 = i.reshape(f.shape)
        self.cut = lambda P: trimesh.remesh.subdivide_loop(P, F0, 1); self.V, self.f = self.cut(h.v[self.k]); self.at = self.skin['_REST'] * 2 + E
        self.own = cKDTree(self.V).query(self.at)[1]; self.n = normals(self.V, self.f); self.M = F.matrices()[lib.bones.index('head')][:3, :3]
        # Room to move: none under what lies on the skin, all of it three centimetres away.
        P = self.skin['POSITION']; self.inside = np.flatnonzero((self.skin['COLOR_0'][:, 3] > .15) & (self.skin['COLOR_0'][:, 3] < .5))
        near = np.vstack([dense(suit[p]) for p in WORN if p in suit]); locks = np.vstack([g['hair']['POSITION'], single(f'{out}/{self.name}-hair.bin')])
        room = smooth(cKDTree(near).query(P)[0], .007, .030) * smooth(cKDTree(locks).query(P)[0], .003, .016)
        lids = np.min([np.linalg.norm(self.at - e, axis=1) for e in self.eyes], 0); self.room = room * smooth(lids, .0175, .031)
        self.near = [np.exp(-(np.linalg.norm(self.V - e, axis=1) / .030) ** 2)[:, None] for e in self.eyes]
        self.still = teeth(h, data, E)[0]; self.tooth = cKDTree(self.still).query(self.at[self.inside] - E)[1]
        # Every hair goes with the skin at its root.
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components
        H, tri = self.hair['POSITION'], self.hair['index'].reshape(-1, 3); e = np.vstack([tri[:, :2], tri[:, 1:]]); nh, self.of = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(H),) * 2), directed=False)
        order = np.lexsort((self.hair['TEXCOORD_0'][:, 1], self.of)); first = np.r_[True, self.of[order][1:] != self.of[order][:-1]]; root = np.empty(nh, int); root[self.of[order][first]] = order[first]
        d, self.by = cKDTree(P).query(H[root], k=4); w = 1 / np.maximum(d, 2e-4) ** 2; self.w = w / w.sum(1, keepdims=True)

    def face(self, c):
        """The head c on this body, as shift and turn of each vertex of skin, and the shift of each hair."""
        keep = figure.HEADS[self.name]; figure.HEADS[self.name] = {**keep, 'c': list(c)}
        try: G = Figure(self.lib, self.which)
        finally: figure.HEADS[self.name] = keep
        h, b = G.h, self.F.worn.b[self.k]; b1 = self.cut(np.c_[b, b, b])[0][:, :1]; V, _ = self.cut(h.v[self.k])
        # Between the lids nothing may change, so the head is hung on the eyes of the body, both of them.
        go = [h.joint(j) - e for j, e in zip(('joint-l-eye', 'joint-r-eye'), self.eyes)]; mid = sum(go) / 2; d = V - self.V - mid * b1
        for g, w in zip(go, self.near): d -= (g - mid) * w * b1
        p = d[self.own] * self.room[:, None]; new = self.V.copy(); r1 = np.zeros(len(self.V)); np.maximum.at(r1, self.own, self.room); new = self.V + d * r1[:, None]
        n = (normals(new, self.f) - self.n)[self.own]
        p[self.inside] = (teeth(h, self.data, sum(self.eyes) / 2 + mid)[0] - self.still)[self.tooth]; n[self.inside] = 0
        p, n = p @ self.M.T, n @ self.M.T; return p, n, (p[self.by] * self.w[..., None]).sum(1)


def bake(lib, which, out, data):
    K = Kin(lib, which, out, data); ns = len(K.at); os.makedirs(out + '/kin', exist_ok=True)
    for name in (n for n in figure.HEADS if n.startswith(K.name + '-')):
        p, n, s = K.face(figure.HEADS[name]['c']); way = np.linalg.norm(p, axis=1); P, N = np.vstack([p, s]), np.vstack([n, np.zeros_like(s)])
        on = (np.linalg.norm(P, axis=1) > 1.5e-4) | (np.linalg.norm(N, axis=1) > .03); row = np.zeros(len(on), int); row[on] = np.arange(on.sum()) + 1; scale = abs(P).max() / 32767
        head = json.dumps(dict(rows=int(on.sum()), skin=ns, strand=len(K.of), scale=scale), separators=(',', ':')).encode(); head += b' ' * (-(len(head) + 4) % 4)
        raw = struct.pack('<I', len(head)) + head + np.concatenate([row[:ns], row[ns:][K.of]]).astype('<u2').tobytes() + np.round(P[on] / scale).astype('<i2').tobytes() + np.round(np.clip(N[on], -1, 1) * 127).astype('i1').tobytes()
        path = f'{out}/kin/{name}.bin'; open(path, 'wb').write(raw); print(path, len(raw) // 1024, 'KB', int(on.sum()), f'rows, up to {way.max() * 1e3:.1f} mm')


if __name__ == '__main__':
    data, out = sys.argv[1:3]; lib = Library(data + '/mpfb/data', data + '/sys')
    for w in [int(a) for a in sys.argv[3:]] or range(3): bake(lib, w, out, data)

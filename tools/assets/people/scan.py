"""Heads from the scans of ICT-FaceKit Light (MIT, University of Southern California), worn by the
MakeHuman figure (CC0).

The model gives a hundred ways in which scanned heads differ and fifty-three movements of the
face. A person of ours is a mix of all hundred, drawn by chance and pushed towards an age, a sex
and an origin (heads.json), so nobody who was scanned can be found in it. scan_wrap.npz says where
on the scanned head each point of the figure lies: the figure keeps its points, its layout, its
bones and everything that is fitted to it, and takes the shape and the movements.

DATA/ict is the folder FaceXModel of https://github.com/ICT-VGL/ICT-FaceKit. Frame and units as
in human.py. scan_wrap.npz was found once, by laying the figure on the scanned head by its lids, lips,
ears and middle line and then by the nearest skin. It holds for every body, so it is never made again.
"""
import glob, json, os
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import splu

HERE = os.path.dirname(os.path.abspath(__file__))
TURN = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], float)      # ICT to our frame, and centimetres to metres below
BALLS = (21451, 23021, 24591)                                  # where the left ball begins, the right one, and what follows


def load(folder):
    """The model as arrays, read once and kept beside it."""
    store = os.path.join(folder, 'ict.npz')
    if not os.path.exists(store):
        def verts(p):
            return np.array([l.split()[1:4] for l in open(p) if l.startswith('v ')], np.float32)
        faces, mats, mat = [], [], ''
        for l in open(f'{folder}/generic_neutral_mesh.obj'):
            p = l.split()
            if p and p[0] == 'usemtl':
                mat = p[1]
            elif p and p[0] == 'f':
                i = [int(a.split('/')[0]) - 1 for a in p[1:]]; faces.append(i + [i[-1]] * (4 - len(i))); mats.append(mat)
        still = verts(f'{folder}/generic_neutral_mesh.obj'); names = sorted(os.path.basename(p)[:-4] for p in glob.glob(folder + '/*.obj')); names = [n for n in names if 'identity' not in n and 'generic' not in n]
        np.savez(store, g=still, ids=np.stack([verts(f'{folder}/identity{i:03d}.obj') - still for i in range(100)]), ex=np.stack([verts(f'{folder}/{n}.obj') - still for n in names]), names=names, f=np.array(faces), mat=np.array(mats))
    return dict(np.load(store))


def similar(a, b, w):
    """Size, turn and shift that bring a on to b."""
    w = w / w.sum(); ma, mb = w @ a, w @ b; H = ((a - ma) * w[:, None]).T @ (b - mb); U, q, Vt = np.linalg.svd(H); q[2] *= np.sign(np.linalg.det(U @ Vt)); Vt[2] *= np.sign(np.linalg.det(U @ Vt))
    R = Vt.T @ U.T; k = q.sum() / (w @ ((a - ma) ** 2).sum(1)); return k, R, mb - k * R @ ma


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Scan:
    @staticmethod
    def of(lib):
        """One for each library, because it takes two seconds to read. It lies beside the MakeHuman data."""
        if not hasattr(lib, 'scan'):
            lib.scan = Scan(os.path.normpath(lib.data + '/../../ict'))
        return lib.scan

    def __init__(self, folder):
        d = load(folder); m = lambda a: a.astype(float) @ TURN.T / 100
        self.still, self.ways, self.moves = m(d['g']), m(d['ids']), {str(n): m(e) for n, e in zip(d['names'], d['ex'])}
        z = np.load(HERE + '/scan_wrap.npz'); self.k, self.tri, self.b, self.w, self.X = z['k'].astype(int), z['tri'].astype(int), z['b'].astype(float), z['w'].astype(float), z['X'].astype(float)
        self.M = sp.csr_matrix((z['m'].astype(float), z['at'], z['ptr']), shape=(len(self.tri), len(self.k)))      # the cut that dress.py and face.py make, as numbers
        F = z['F'].astype(int); e = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); n = len(e); i = np.arange(n)
        G = sp.coo_matrix((np.r_[-np.ones(n), np.ones(n)], (np.r_[i, i], e.T.ravel())), shape=(n, len(self.k))).tocsr(); self.A = sp.diags(self.w) @ self.M
        self.solve = splu((self.A.T @ self.A + 2e-3 * (G.T @ G) + 1e-7 * sp.eye(len(self.k))).tocsc()).solve
        f, mat = d['f'], d['mat']; self.mouth = {n: f[mat == n] for n in ('M_Teeth', 'M_GumsTongue')}
        self.rest = self.X + self.lay(self.still, self.M @ self.X)

    def on(self, d):
        return (d[self.tri] * self.b[..., None]).sum(1)

    def lay(self, d, less=0.):
        """A field on the scanned head, carried to the points of the figure."""
        return self.solve(self.A.T @ (self.w[:, None] * (self.on(d) - less)))

    def person(self, c):
        """The head c: points of the figure, and all of the model's own."""
        d = np.tensordot(np.asarray(c, float), self.ways, 1); return self.rest + self.lay(d), self.still + d


class Worn:
    """One scanned head on one figure. v and raw of the figure are changed, nothing else is. Who wears
    no helmet takes the whole head."""
    def __init__(self, scan, h, c, neck=(-.105, -.055), whole=False, aged=(0., 1.), rest=None):
        self.scan = scan; k = scan.k; old = h.v[k]; own, full = scan.person(c); lib = h.lib; E = (h.joint('joint-l-eye') + h.joint('joint-r-eye')) / 2; self.E0 = E
        # It sits where the old skull sat: the crown and the ears decide, the face has its say.
        fine = scan.M @ old - E; w = scan.w ** 2 * np.where(fine[:, 1] > .03, 3., 1.) * (fine[:, 1] > -.12); self.k, self.R, self.o = similar(scan.on(full), fine + E, w)
        new = self.put(own); r = old - E; collar = r[:, 1] + .55 * np.clip(r[:, 0] + .160, 0, 1)
        # The helmet is built on the crown and the collar on the neck. Both stay as they were.
        b = (1 if whole else 1 - smooth(r[:, 1], .046, .084)) * smooth(collar, *neck); self.b = np.zeros(len(h.v)); self.b[k] = b
        self.full = self.put(full); v = h.v.copy(); v[k] = old + (new - old) * b[:, None]
        if aged[0]:
            # Few of the scanned were old. What sinks and hangs after sixty comes from the figure, everywhere but at
            # the lids. aged: how much of it, and how much of that at the lips, which grow thin.
            a, y = (type(h)(lib, age=t, **h.kind).v[k] for t in (.95, .5)); at = np.linalg.norm(r - np.sign(r[:, 2:]) * [0, 0, .031], axis=1); s, R, o = similar(y, a, w0 := np.exp(-((r - [0, -.03, 0]) ** 2).sum(1) / .09 ** 2)); lips = np.exp(-((r[:, 1] + .064) / .013) ** 2) * (1 - smooth(abs(r[:, 2]), .022, .034))
            v[k] += aged[0] * (a - (s * y @ R.T + o)) * (b * smooth(at, .015, .032) * np.minimum(1, 1.6 * w0) * (1 - (1 - aged[1]) * lips))[:, None]
        h.set(v); self.h = h
        if rest:                                       # how this face is carried when nothing moves it
            v = v + self.way(rest); self.full = self.full + self.field(rest) @ self.R.T * self.k; h.set(v)
        # The ball that shows between the lids of the model: the helpers that carry our eye take its middle
        # and its size, measured the way dress.py measures them. The joints go along.
        for i, side in enumerate('lr'):
            ball = scan.still[BALLS[i]:BALLS[i + 1]]; q = ball - (ball.max(0) + ball.min(0)) / 2; a = np.degrees(np.arccos(q[:, 0] / np.linalg.norm(q, axis=1))); q = self.full[BALLS[i]:BALLS[i + 1]][(a > 26) & (a < 75) & (np.linalg.norm(q, axis=1) > .0142)]
            x = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q ** 2).sum(1), rcond=None)[0]; mid, size = x[:3], np.sqrt(x[3] + x[:3] @ x[:3]); on = np.unique(lib.faces[lib.group == f'helper-{side}-eye']); v = h.v.copy()
            cube = lib.cubes[f'joint-{side}-eye']; v[cube] = mid + (v[cube] - v[cube].mean(0))
            for _ in range(4):
                h.set(v); p = h.fit(lib.assets + '/eyes/high-poly')['v']; p = p[np.sign(p[:, 2]) == 2 * i - 1]; r = np.ptp(p[:, 1]) / 2; c = np.array([p[:, 0].max() - r * 1.03, *((p.max(0) + p.min(0)) / 2)[1:]]); v = v.copy(); v[on] = mid + (v[on] - c) * size / r
            h.set(v); setattr(self, 'eye_' + side, (mid, size))

    def put(self, p):
        return p @ self.R.T * self.k + self.o

    def way(self, mix):
        """A movement of the face, as a shift of every point of the figure. mix: {name of ours: how much}."""
        d = np.zeros((len(self.h.v), 3)); f = self.field(mix); d[self.scan.k] = self.scan.lay(f) @ self.R.T * self.k; return d * self.b[:, None]

    def field(self, mix):
        out = np.zeros_like(self.scan.still)
        for n, a in mix.items():
            m = self.scan.moves; n = n.replace('Left', '_L').replace('Right', '_R') if n not in ('mouthLeft', 'mouthRight', 'jawLeft', 'jawRight') else n
            for q in ((n,) if n in m else (n + '_L', n + '_R')):
                out += m[q] * a
        return out

    def inside(self, mix=None):
        """Teeth, then gums and tongue, of the model's own, moved as mix says."""
        p = self.full if mix is None else self.full + self.field(mix) @ self.R.T * self.k; return p, self.scan.mouth

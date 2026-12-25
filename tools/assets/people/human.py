"""Parametric people from the MakeHuman base mesh (CC0).

Frame: +x forwards, +y up, +z to the person's right, metres.
Paths are passed in; nothing here writes to disk.
"""
import gzip, json, os
import numpy as np

SWAP = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], float)      # MakeHuman to this frame


def read_obj(path):
    v, vt, faces, uvs, groups, group = [], [], [], [], [], ''
    names = []
    for line in open(path, encoding='utf-8', errors='replace'):
        p = line.split()
        if not p:
            continue
        if p[0] == 'v':
            v.append([float(a) for a in p[1:4]])
        elif p[0] == 'vt':
            vt.append([float(a) for a in p[1:3]])
        elif p[0] == 'g':
            group = p[1] if len(p) > 1 else ''
        elif p[0] == 'f':
            q = [a.split('/') for a in p[1:]]
            i = [int(a[0]) - 1 for a in q]
            t = [int(a[1]) - 1 if len(a) > 1 and a[1] else 0 for a in q]
            if len(i) == 3:
                i.append(i[2]); t.append(t[2])
            faces.append(i[:4]); uvs.append(t[:4]); names.append(group)
    return np.array(v), np.array(vt or [[0, 0]]), np.array(faces), np.array(uvs), np.array(names)


def triangles(quads):
    """Split quads, dropping the empty half of a repeated corner."""
    a, b = quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]
    return np.concatenate([a, b[quads[:, 2] != quads[:, 3]]])


class Library:
    def __init__(self, data, assets):
        self.data, self.assets = data, assets
        self.base, self.vt, self.faces, self.ft, self.group = read_obj(f'{data}/3dobjs/base.obj')
        self.cubes = {}
        for f, g in zip(self.faces, self.group):
            if g.startswith('joint-'):
                self.cubes.setdefault(g, set()).update(f)
        self.cubes = {k: np.array(sorted(v)) for k, v in self.cubes.items()}
        self.rig = json.load(open(f'{data}/rigs/standard/rig.game_engine.json'))
        w = json.load(open(f'{data}/rigs/standard/weights.game_engine.json'))['weights']
        self.bones = [b for b in self.rig if b != 'Root']
        self.W = np.zeros((len(self.base), len(self.bones)))
        for i, b in enumerate(self.bones):
            for k, x in w.get(b, []):
                self.W[k, i] = x
        s = self.W.sum(1, keepdims=True)
        self.W /= np.where(s > 0, s, 1)
        self.macro = json.load(open(f'{data}/targets/macrodetails/macro.json'))['macrotargets']
        self.cache = {}

    def target(self, name):
        if name not in self.cache:
            path = f'{self.data}/targets/{name}.target.gz'
            if not os.path.exists(path):                # the packs of the community lie beside it, unpacked
                path = os.path.normpath(f'{self.data}/../../targets/{name}.target')
            if not os.path.exists(path):
                self.cache[name] = None
            else:
                d = np.zeros_like(self.base)
                for line in (gzip.open if path.endswith('.gz') else open)(path, 'rt'):
                    p = line.split()
                    if len(p) == 4 and not p[0].startswith('#'):
                        d[int(p[0])] = [float(a) for a in p[1:]]
                self.cache[name] = d
        return self.cache[name]

    def parts(self, kind, value):
        """Names and weights of the two ends that a slider lies between."""
        for p in self.macro[kind]['parts']:
            if p['lowest'] <= value <= p['highest']:
                t = np.clip((value - p['lowest']) / (p['highest'] - p['lowest']), 0, 1)
                return [(n, w) for n, w in ((p['low'], 1 - t), (p['high'], t)) if n and w > 1e-4]
        return []


class Human:
    """gender 0 female to 1 male; age .5 is about 25; every other slider is 0..1."""

    def __init__(self, lib, gender=0., age=.5, muscle=.5, weight=.5, height=.5, proportions=.7,
                 race=(1, 0, 0), cup=.4, firmness=.6, more=(), head=None):
        self.lib = lib; self.kind = dict(gender=gender, race=race)
        v = lib.base.copy()
        G, A = lib.parts('gender', gender), lib.parts('age', age)
        M, K = lib.parts('muscle', muscle), lib.parts('weight', weight)
        P, H = lib.parts('proportions', proportions), lib.parts('height', height)
        C, F = lib.parts('cupsize', cup), lib.parts('firmness', firmness)
        def add(name, w):
            nonlocal v
            d = lib.target(name)
            if d is not None and w:
                v = v + d * w
        for g, wg in G:
            for a, wa in A:
                for r, wr in zip(('caucasian', 'african', 'asian'), race):
                    add(f'macrodetails/{r}-{g}-{a}', wg * wa * wr)
                for m, wm in M:
                    for k, wk in K:
                        w = wg * wa * wm * wk
                        add(f'macrodetails/universal-{g}-{a}-{m}-{k}', w)
                        for p, wp in P:
                            add(f'macrodetails/proportions/{g}-{a}-{m}-{k}-{p}', w * wp)
                        for h, wh in H:
                            add(f'macrodetails/height/{g}-{a}-{m}-{k}-{h}', w * wh)
                        for c, wc in C:
                            for f, wf in F:
                                add(f'breast/{g}-{a}-{m}-{k}-{c}-{f}', w * wc * wf)
        for name, w in more:
            assert lib.target(name) is not None, name
            add(name, w)
        self.raw = v                                   # MakeHuman units, for fitted assets
        body = np.unique(lib.faces[lib.group == 'body'])
        self.ground = v[body, 1].min()
        self.root = 0                                  # moved to the hips once a pose is wanted
        self.v = self.metres(v)
        if head:                                       # somebody of heads.json
            from figure import wear
            self.worn = wear(self, head)

    def metres(self, v):
        return ((v - [0, self.ground, 0]) @ SWAP.T) * .1 - self.root

    def set(self, v):
        """Other points for the same person, in metres. What is fitted to it follows."""
        self.v = v; self.raw = (v + self.root) * 10 @ SWAP + [0, self.ground, 0]

    def joint(self, name, v=None):
        return (self.v if v is None else v)[self.lib.cubes[name]].mean(0)

    def ends(self, bone):
        out = []
        for e in ('head', 'tail'):
            s = self.lib.rig[bone][e]
            if s['strategy'] == 'CUBE':
                out.append(self.joint(s['cube_name']))
            elif s['strategy'] == 'MEAN':
                out.append(self.v[s['vertex_indices']].mean(0))
            else:
                out.append(self.v[s['vertex_index']])
        return out

    def fit(self, folder):
        """Fit a MakeHuman asset. Returns verts, quads, uv, uv quads, weights, hidden body verts."""
        name = next(f for f in os.listdir(folder) if f.endswith('.mhclo'))
        rows, scale, hidden, mode, obj = [], {}, [], '', ''
        for line in open(f'{folder}/{name}', encoding='utf-8', errors='replace'):
            p = line.split()
            if not p or p[0].startswith('#'):
                continue
            if p[0] == 'obj_file':
                obj = p[1]
            elif p[0] in ('x_scale', 'y_scale', 'z_scale'):
                scale['xyz'.index(p[0][0])] = (int(p[1]), int(p[2]), float(p[3]))
            elif p[0] == 'verts':
                mode = 'verts'
            elif p[0] == 'delete_verts':
                mode = 'hide'
            elif mode == 'verts' and (p[0].isdigit()):
                if len(p) == 1:
                    rows.append([int(p[0])] * 3 + [1, 0, 0, 0, 0, 0])
                else:
                    rows.append([float(a) for a in p[:9]])
            elif mode == 'hide':
                q = [a for a in p if a == '-' or a.isdigit()]
                i = 0
                while i < len(q):
                    if i + 2 < len(q) and q[i + 1] == '-':
                        hidden.extend(range(int(q[i]), int(q[i + 2]) + 1)); i += 3
                    else:
                        if q[i] != '-':
                            hidden.append(int(q[i]))
                        i += 1
        R = np.array(rows)
        idx, w, off = R[:, :3].astype(int), R[:, 3:6], R[:, 6:9]
        s = np.ones(3)
        for a, (i, j, d) in scale.items():
            s[a] = abs(self.raw[i, a] - self.raw[j, a]) / d
        v = (self.raw[idx] * w[..., None]).sum(1) + off * s
        base, vt, f, ft, _ = read_obj(f'{folder}/{os.path.basename(obj)}')
        W = (self.lib.W[idx] * np.clip(w, 0, None)[..., None]).sum(1)
        W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        return dict(v=self.metres(v), f=f, vt=vt, ft=ft, W=W, hidden=np.array(hidden, int))


def turn(a, b):
    """Smallest rotation from direction a to direction b."""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    c, x = a @ b, np.cross(a, b)
    if c < -.9999:
        return np.diag([-1., -1., 1.])
    K = np.array([[0, -x[2], x[1]], [x[2], 0, -x[0]], [-x[1], x[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)


def axis(v, a):
    v = np.asarray(v, float) / np.linalg.norm(v)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def about(R, p, q=None):
    M = np.eye(4)
    M[:3, :3] = R
    M[:3, 3] = (p if q is None else q) - R @ p
    return M


def skin(v, W, mats):
    """Dual quaternion blend, so bent elbows and knees keep their volume."""
    from scipy.spatial.transform import Rotation as Ro
    M = np.asarray(mats)
    S = np.cbrt(np.linalg.det(M[:, :3, :3]))
    q = Ro.from_matrix(M[:, :3, :3] / S[:, None, None]).as_quat()[:, [3, 0, 1, 2]]
    t = M[:, :3, 3]
    def mul(a, b):
        w1, x1, y1, z1 = np.moveaxis(a, -1, 0); w2, x2, y2, z2 = np.moveaxis(b, -1, 0)
        return np.stack([w1*w2-x1*x2-y1*y2-z1*z2, w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2], -1)
    d = .5 * mul(np.concatenate([np.zeros((len(t), 1)), t], 1), q)
    lead = np.argmax(W, 1)
    sign = np.sign(np.einsum('vk,bk->vb', q[lead], q)); sign[sign == 0] = 1
    w = W * sign
    Q, D, s = w @ q, w @ d, W @ S
    n = np.linalg.norm(Q, axis=1, keepdims=True)
    Q, D = Q / n, D / n
    con = Q * [1, -1, -1, -1]
    p = v * s[:, None]
    r = p + 2 * np.cross(Q[:, 1:], np.cross(Q[:, 1:], p) + Q[:, :1] * p)
    return r + 2 * mul(D, con)[:, 1:]


def normals(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    o = np.zeros_like(v)
    for k in range(3):
        np.add.at(o, f[:, k], n)
    return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-12)

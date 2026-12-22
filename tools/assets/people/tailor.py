"""Cut a jacket and breeches on the standing body, then let real cloth settle
while the body sits down and takes up the reins.

    python3 -I tailor.py DATA WHICH WORK TACK.glb
"""
import os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from human import Library, normals, triangles
from figure import Figure, SIDES
import igl

unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
ease = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
ramp = lambda x, a, b: ease((x - a) / (b - a))


class Surface:
    """Closest point, signed distance and weights on a body."""
    def __init__(self, v, f, W=None):
        self.v, self.f, self.W, self.n = v, f, W, normals(v, f)
        self.P, self.F = np.asfortranarray(v), np.asfortranarray(f.astype(np.int64))
        self.box = igl.AABB(); self.box.init(self.P, self.F)

    def at(self, x):
        d, i, c = self.box.squared_distance(self.P, self.F, np.asfortranarray(np.atleast_2d(x)))
        c = np.asarray(c); i = np.asarray(i).ravel()
        return i, self.bary(i, c), c

    def bary(self, i, c):
        a, b, e = (self.v[self.f[i, k]] for k in range(3))
        v0, v1, v2 = b - a, e - a, c - a
        d00, d01, d11, d20, d21 = ((s * t).sum(1) for s, t in ((v0, v0), (v0, v1), (v1, v1), (v2, v0), (v2, v1)))
        D = np.maximum(d00 * d11 - d01 * d01, 1e-18)
        v, w = (d11 * d20 - d01 * d21) / D, (d00 * d21 - d01 * d20) / D
        return np.stack([1 - v - w, v, w], 1)

    def mix(self, a, i, b):
        return (a[self.f[i]] * b.reshape(b.shape + (1,) * (a.ndim - 1))).sum(1)

    def near(self, x):
        i, b, c = self.at(x)
        n = unit(self.mix(self.n, i, b)); r = x - c
        s = np.sign((r * n).sum(1)); s[s == 0] = 1
        return c, n, np.linalg.norm(r, axis=1) * s, i, b


def remesh(v, f, size, rounds=8):
    """MeshLab and Blender ship different builds of one library, so it runs apart."""
    import subprocess, tempfile
    with tempfile.TemporaryDirectory() as d:
        np.savez(d + '/a.npz', v=v, f=f, size=size, rounds=rounds)
        subprocess.run([sys.executable, '-I', os.path.abspath(__file__), '--remesh', d], check=True, stdout=subprocess.DEVNULL)
        o = np.load(d + '/b.npz')
        return o['v'], o['f']


def remesh_here(d):
    import pymeshlab as ml
    a = np.load(d + '/a.npz')
    m = ml.MeshSet(verbose=False); m.add_mesh(ml.Mesh(a['v'], a['f']))
    m.meshing_isotropic_explicit_remeshing(targetlen=ml.PureValue(float(a['size'])), iterations=int(a['rounds']), checksurfdist=False)
    c = m.current_mesh()
    np.savez(d + '/b.npz', v=c.vertex_matrix(), f=c.face_matrix())


def edges(f):
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1)
    return np.unique(e, axis=0, return_counts=True)


def laplacian(n, f):
    from scipy.sparse import coo_matrix, diags
    e, _ = edges(f)
    A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr()
    return diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A


def cut(v, f, field):
    """Keep field > 0. Nearby vertices move onto the line so no slivers remain."""
    s = field(v)
    e, _ = edges(f)
    a, b = s[e[:, 0]], s[e[:, 1]]
    k = a * b < 0
    e, a, b = e[k], a[k], b[k]
    t = a / (a - b)
    best = np.full(len(v), 1.); to = v.copy()
    for i, j, u in ((e[:, 0], e[:, 1], t), (e[:, 1], e[:, 0], 1 - t)):
        o = np.argsort(-u)
        i, j, u = i[o], j[o], u[o]
        q = u < .42
        i, j, u = i[q], j[q], u[q]
        better = u < best[i]
        to[i[better]] = v[i[better]] + (v[j[better]] - v[i[better]]) * u[better, None]
        best[i[better]] = u[better]
    moved = best < 1
    v = np.where(moved[:, None], to, v)
    s = np.where(moved, 0, s)
    out, new, extra = [], {}, []
    def mid(i, j):
        key = (min(i, j), max(i, j))
        if key not in new:
            t = s[i] / (s[i] - s[j])
            new[key] = len(v) + len(extra); extra.append(v[i] + (v[j] - v[i]) * t)
        return new[key]
    S = s[f]
    whole = (S >= 0).all(1) & (S > 0).any(1)
    out.append(f[whole])
    part = f[(S > 0).any(1) & (S < 0).any(1)]
    more = []
    for tri in part:
        poly = []
        for q in range(3):
            i, j = tri[q], tri[(q + 1) % 3]
            if s[i] >= 0:
                poly.append(i)
            if s[i] * s[j] < 0:
                poly.append(mid(i, j))
        for q in range(1, len(poly) - 1):
            more.append([poly[0], poly[q], poly[q + 1]])
    f = np.concatenate(out + ([np.array(more)] if more else []))
    v = np.concatenate([v, np.array(extra)]) if extra else v
    return compact(v, f)


def compact(v, f, *more):
    k, i = np.unique(f, return_inverse=True)
    return (v[k], i.reshape(f.shape)) + tuple(a[k] for a in more)


def largest(v, f):
    import trimesh
    g = trimesh.graph.connected_component_labels(trimesh.graph.face_adjacency(f), node_count=len(f))
    return compact(v, f[g == np.bincount(g).argmax()])


def shell(body, v, f, gap, rounds, pull=.5):
    """A smooth skin that never comes closer to the body than gap."""
    L = laplacian(len(v), f)
    for i in range(rounds):
        v = v + pull * (L @ v - v)
        c, n, d, *_ = body.near(v)
        need = np.clip(gap - d, 0, None)
        v = v + n * need[:, None]
    return v


def pc2(path, frames):
    a = np.asarray(frames, 'f')
    with open(path, 'wb') as o:
        o.write(struct.pack('<12siiffi', b'POINTCACHE2\0', 1, a.shape[1], 0., 1., a.shape[0])); o.write(a.tobytes())


B = lambda a: np.stack([a[..., 0], -a[..., 2], a[..., 1]], -1)   # to Blender axes
UB = lambda a: np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1)


def simulate(work, cloth, colliders, settings, frames):
    """cloth: dict(v, f, path (frames, n, 3), pin). colliders: list of dict(f, path)."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 0, frames - 1
    def mesh(name, v, f, path):
        me = bpy.data.meshes.new(name)
        me.vertices.add(len(v)); me.vertices.foreach_set('co', B(v).astype('f').ravel())
        me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.astype('i').ravel())
        me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, 'i')); me.polygons.foreach_set('loop_total', np.full(len(f), 3, 'i'))
        me.update(); me.validate()
        o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
        file = f'{work}/{name}.pc2'; pc2(file, B(path))
        k = o.modifiers.new('path', 'MESH_CACHE'); k.cache_format = 'PC2'; k.filepath = file
        k.frame_start = 0; k.interpolation = 'LINEAR'
        return o
    for i, c in enumerate(colliders):
        o = mesh(f'body{i}', c['path'][0], c['f'], c['path'])
        k = o.modifiers.new('hit', 'COLLISION')
        o.collision.thickness_outer = c.get('gap', .003); o.collision.thickness_inner = .012
        o.collision.cloth_friction = c.get('grip', 6); o.collision.use_culling = True
    o = mesh('cloth', cloth['path'][0], cloth['f'], cloth['path'])
    g = o.vertex_groups.new(name='pin')
    q = np.round(cloth['pin'], 3)
    for w in np.unique(q):
        if w > 0:
            g.add(np.nonzero(q == w)[0].tolist(), float(w), 'REPLACE')
    m = o.modifiers.new('cloth', 'CLOTH'); s = m.settings
    s.vertex_group_mass = 'pin'
    for k, x in settings.items():
        if k in ('self', 'distance_min'):
            continue
        setattr(s, k, x)
    m.collision_settings.collision_quality = 4
    m.collision_settings.distance_min = settings.get('distance_min', .002) if 'distance_min' in settings else .002
    m.collision_settings.use_self_collision = bool(settings.get('self'))
    if settings.get('self'):
        m.collision_settings.self_distance_min = settings['self']
    m.point_cache.frame_start, m.point_cache.frame_end = 0, frames - 1
    dg = bpy.context.evaluated_depsgraph_get()
    for i in range(frames):
        sc.frame_set(i)
    dg = bpy.context.evaluated_depsgraph_get()
    me = o.evaluated_get(dg).data
    a = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', a)
    return UB(a.reshape(-1, 3).astype(float))


def hull(points, n=96):
    """Convex outline of a cross-section, as a radius for each angle about its centre."""
    from scipy.spatial import ConvexHull
    h = points[ConvexHull(points).vertices]; c = (h.max(0) + h.min(0)) / 2
    a = np.linspace(-np.pi, np.pi, n, endpoint=False); d = np.stack([np.cos(a), np.sin(a)], 1)
    q = np.roll(h, -1, 0) - h; no = np.stack([q[:, 1], -q[:, 0]], 1); off = ((h - c) * no).sum(1)
    k = d @ no.T
    r = np.where(k > 1e-9, off / np.where(k > 1e-9, k, 1), 9).min(1)
    return c, r


class Wardrobe:
    def __init__(self, data, which, work):
        self.lib = Library(data + '/mpfb/data', data + '/sys')
        F = self.F = Figure(self.lib, which); self.work = work
        self.female = F.spec['body']['gender'] < .5
        tri = triangles(self.lib.faces[self.lib.group == 'body'])
        self.keep = np.unique(tri)
        v, f, W = compact(F.h.v, tri, F.W)
        self.body = Surface(v, f, W)
        self.J = lambda n: F.h.joint('joint-' + n)
        self.bone = {b: i for i, b in enumerate(self.lib.bones)}

    def limb(self, v, a, b):
        """Fraction along a bone and distance from it."""
        d = b - a; L = np.linalg.norm(d); t = (v - a) @ d / L
        return t, L, np.linalg.norm(v - a - np.outer(t, d / L), axis=1)

    def arms(self, v):
        """How far towards the hand a point is: metres past the shoulder, else negative."""
        out = np.full(len(v), -1.)
        W = self.body.mix(self.body.W, *self.body.at(v)[:2])
        for s, k in SIDES:
            w = sum(W[:, self.bone[b + '_' + s]] for b in ('upperarm', 'lowerarm', 'hand'))
            t, L, r = self.limb(v, self.J(s + '-elbow'), self.J(s + '-hand'))
            u, Lu, _ = self.limb(v, self.J(s + '-shoulder'), self.J(s + '-elbow'))
            q = np.where(t > 0, Lu + t, u)
            out = np.where((w > .5) & (np.sign(v[:, 2]) == k), q, out)
        self.arm_length = Lu + L
        return out

    def jacket(self, size=.0085):
        b = self.body; J = self.J
        neck = J('neck'); C = neck + [0, .004, 0]
        waist = .115 if self.female else .10
        v, f = b.v, b.f
        # Everything between the neck, the wrists and the top of the leg.
        keep = (v[:, 1] < C[1] + .12) & (v[:, 1] > -.16)
        arm = self.arms(v); keep &= ~((arm > self.arm_length + .05))
        v, f = compact(v, f[keep[f].all(1)])
        v, f = largest(v, f)
        v, f = remesh(v, f, size)
        v = shell(b, v, f, .0045, 40)
        # Straight falls over chest, back and hips: the tailor bridges hollows.
        v = self.bridge(v, waist)
        v = shell(b, v, f, .0052, 6)
        v, f = remesh(v, f, size, 3)
        top = .285 if self.female else .275
        neckline = lambda p: (C[1] + .010 - .62 * np.clip(p[:, 0] - C[0] + .045, 0, 1) + .10 * abs(p[:, 2])) - p[:, 1]
        self.waist, self.top, self.C = waist, top, C
        v, f = cut(v, f, neckline); v, f = largest(v, f)
        L = self.arm_length
        v, f = cut(v, f, lambda p: L - .004 - self.arms(p)); v, f = largest(v, f)
        hem = lambda p: p[:, 1] + .052 + .012 * ramp(-p[:, 0], -.02, .10)
        v, f = cut(v, f, hem); v, f = largest(v, f)
        v, f = self.skirts(v, f, size)
        front = lambda p: p[:, 0] > .02
        # Lapels open above the top button, the skirts swing apart below the last.
        v, f = cut(v, f, lambda p: np.where(front(p) & (p[:, 1] > top), abs(p[:, 2]) - self.vee(p[:, 1]), np.where(front(p), np.hypot(p[:, 1] - top, p[:, 2]) + .0001, .05)))
        low = waist - .030
        self.low = low
        away = lambda y: .0015 + .20 * np.clip(low - y, 0, 1) + 2.2 * np.clip(-.055 - y, 0, 1) ** 1.35
        v, f = cut(v, f, lambda p: np.where(front(p) & (p[:, 1] < low), abs(p[:, 2]) - away(p[:, 1]), np.where(front(p), np.hypot(p[:, 1] - low, p[:, 2]) + .0001, .05)))
        v, f = cut(v, f, lambda p: np.where(~front(p) & (p[:, 1] < waist - .06), abs(p[:, 2]) - .0012, np.where(~front(p), np.hypot(p[:, 1] - waist + .06, p[:, 2]) + .0001, .05)))
        v, f = largest(v, f)
        return v, f

    def vee(self, y):
        """Half width of the opening between the lapels."""
        return .052 * np.clip((y - self.top) / (self.C[1] - .05 - self.top), 0, 2) ** .82

    def skirts(self, v, f, size, drop=.092):
        """Hang the skirts of the coat from the hips, past the point where the legs part."""
        e, n = edges(f); e = e[n == 1]
        e = e[(v[e][:, :, 1].mean(1) < 0)]
        link = {}
        for a, b in e:
            link.setdefault(a, []).append(b); link.setdefault(b, []).append(a)
        loop = [e[0, 0]]; last = None
        while True:
            q = [k for k in link[loop[-1]] if k != last]
            last = loop[-1]
            if q[0] == loop[0] and len(loop) > 2:
                break
            loop.append(q[0])
        loop = np.array(loop); p = v[loop]
        c, r = hull(p[:, [0, 2]]); d = p[:, [0, 2]] - c
        t = (np.arctan2(d[:, 1], d[:, 0]) + np.pi) / (2 * np.pi) * len(r)
        i = np.floor(t).astype(int); R = r[i % len(r)] * (1 - t + i) + r[(i + 1) % len(r)] * (t - i)
        u = d / np.linalg.norm(d, axis=1, keepdims=True); m = np.linalg.norm(d, axis=1)
        rows = [p]; K = int(np.ceil(drop / size))
        for k in range(1, K + 1):
            q = k / K
            rad = m + (R + .012 * q - m) * ease(min(1, q * 2.2))
            back = ramp(-u[:, 0], -.2, .8)
            y = p[:, 1] - drop * q * (.86 + .24 * back)
            rows.append(np.stack([c[0] + u[:, 0] * rad, y, c[1] + u[:, 1] * rad], 1))
        N = len(loop); ids = [loop] + [len(v) + k * N + np.arange(N) for k in range(K)]
        g = []
        for a, b in zip(ids, ids[1:]):
            a2, b2 = np.roll(a, -1), np.roll(b, -1)
            g += [np.c_[a, b, b2], np.c_[a, b2, a2]]
        g = np.vstack(g)
        w = np.vstack([v] + rows[1:])
        o = np.cross(w[g[:, 1]] - w[g[:, 0]], w[g[:, 2]] - w[g[:, 0]])
        if (o[:, [0, 2]] * (w[g[:, 0]][:, [0, 2]] - c)).sum() < 0:
            g = g[:, ::-1]
        return remesh(w, np.vstack([f, g]), size, 4)

    def bridge(self, v, waist):
        arm = self.arms(v); torso = arm < -.0
        y = v[:, 1]; out = v.copy()
        for h in np.arange(-.15, .50, .01):
            band = torso & (abs(y - h) < .012)
            if band.sum() < 30:
                continue
            p = v[band][:, [0, 2]]
            near = abs(p[:, 1]) < .30
            c, r = hull(p[near])
            q = torso & (abs(y - h) <= .005)
            d = v[q][:, [0, 2]] - c; a = np.arctan2(d[:, 1], d[:, 0]); n = len(r)
            t = (a + np.pi) / (2 * np.pi) * n; i = np.floor(t).astype(int) % n; u = (t - np.floor(t))
            R = r[i] * (1 - u) + r[(i + 1) % n] * u; m = np.hypot(*d.T)
            # Suppress the waist but leave no hollow between the breasts or along the spine.
            k = .92 * ramp(h, waist - .02, waist + .10) * (1 - ramp(h, .36, .44)) + .75 * (1 - ramp(h, waist - .06, waist + .01))
            new = c + d * ((1 - k) + k * R / np.maximum(m, 1e-6))[:, None]
            out[q, 0], out[q, 2] = new[:, 0], new[:, 1]
        return out

    def breeches(self, size=.0078):
        b = self.body; v, f = b.v, b.f
        waist = .125
        keep = (v[:, 1] < waist + .06) & (self.arms(v) < -.0) & (v[:, 1] > self.J('l-ankle')[1] + .03)
        v, f = compact(v, f[keep[f].all(1)]); v, f = largest(v, f)
        v, f = remesh(v, f, size)
        v = shell(b, v, f, .0022, 22, .5)
        v, f = cut(v, f, lambda p: waist - p[:, 1]); v, f = largest(v, f)
        end = self.J('l-knee')[1] - .17
        v, f = cut(v, f, lambda p: p[:, 1] - end); v, f = largest(v, f)
        return v, f

    def follow(self, v, frames):
        i, b, _ = self.body.at(v)
        W = self.body.mix(self.body.W, i, b)
        from scipy.sparse import eye
        return W

    def path(self, v, W, ts):
        return np.stack([self.F.posed(v, W, t) for t in ts])


SEAT = np.array([-.036, 1.741, 0])                     # the hip joints over the saddle, in the horse's frame


def saddle(path):
    import trimesh
    v, f = [], []; o = 0
    for g in trimesh.load(path, process=False).geometry.values():
        p = np.asarray(g.vertices)
        k = (abs(p[:, 0]) < .42) & (p[:, 1] > 1.30) & (abs(p[:, 2]) < .36)
        t = np.asarray(g.faces); t = t[k[t].all(1)]
        if len(t):
            q, t = compact(p, t); v.append(q); f.append(t + o); o += len(q)
    return np.vstack(v) - SEAT, np.vstack(f)


def smooth_weights(W, f, n):
    L = laplacian(len(W), f)
    for _ in range(n):
        W = .5 * W + .5 * (L @ W)
    return W / W.sum(1, keepdims=True)


def main():
    data, which, work = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    os.makedirs(work, exist_ok=True)
    w = Wardrobe(data, which, work); b = w.body
    move, hold = 46, 26
    ts = np.concatenate([[0, 0], ease(np.linspace(0, 1, move)), np.ones(hold)])
    body = w.path(b.v, b.W, ts)
    out = dict(body=body[-1], body_f=b.f, body_W=b.W, body_rest=b.v)

    v, f = w.breeches(); print('breeches', len(v), flush=True)
    W = smooth_weights(w.follow(v, ts), f, 3); path = w.path(v, W, ts)
    y = v[:, 1]; end = w.J('l-knee')[1] - .17
    pin = np.clip(ramp(y, .09, .12) + 1 - ramp(y, end + .01, end + .05), .22, 1)
    s = simulate(work, dict(f=f, path=path, pin=pin), [dict(f=b.f, path=body, gap=.0018, grip=14)],
                 dict(quality=9, mass=.2, tension_stiffness=60, compression_stiffness=14, shear_stiffness=14, bending_stiffness=.5,
                      tension_damping=8, compression_damping=8, shear_damping=6, pin_stiffness=3., air_damping=1.5, distance_min=.0016, shrink_min=.05), len(ts))
    out.update(breeches=s, breeches_f=f, breeches_W=W, breeches_rest=v)
    print('breeches moved', np.linalg.norm(s - path[-1], axis=1).max().round(3), flush=True)

    v, f = w.jacket(); print('jacket', len(v), flush=True)
    W = smooth_weights(w.follow(v, ts), f, 4); path = w.path(v, W, ts)
    arm = w.arms(v)
    neckline = ramp(v[:, 1], w.C[1] - .075, w.C[1] - .035) * (arm < .03)
    cuff = ramp(arm, w.arm_length - .035, w.arm_length - .012)
    front = (v[:, 0] > .02) * np.exp(-(v[:, 2] / .02) ** 2) * ramp(v[:, 1], w.low - .02, w.low + .01) * (1 - ramp(v[:, 1], w.top, w.top + .03))
    pin = np.clip(np.maximum.reduce([neckline, cuff, .35 * front]), .012, 1)
    legs = dict(f=b.f, path=body, gap=.0042, grip=5)
    sv, sf = saddle(sys.argv[4]); lift = np.concatenate([[0, 0], ease(np.linspace(0, 1, move)), np.ones(hold)])
    seat = dict(f=sf, path=np.stack([sv - [0, .45 * (1 - k), 0] for k in lift]), gap=.003, grip=3)
    s = simulate(work, dict(f=f, path=path, pin=pin), [legs, seat],
                 dict(quality=10, mass=.34, tension_stiffness=38, compression_stiffness=24, shear_stiffness=16, bending_stiffness=.9,
                      tension_damping=12, compression_damping=12, shear_damping=9, pin_stiffness=1., air_damping=1.5, distance_min=.0022, self=.0028), len(ts))
    print('jacket moved', np.linalg.norm(s - path[-1], axis=1).max().round(3), flush=True)
    for _ in range(2):
        s = s + .35 * (laplacian(len(s), f) @ s - s)
    out.update(jacket=s, jacket_f=f, jacket_W=W, jacket_rest=v, jacket_arm=arm)
    for k in ('waist', 'top', 'low', 'C', 'arm_length'):
        out['cut_' + k] = np.asarray(getattr(w, k))
    np.savez(f'{work}/cloth{which}.npz', **out)


if __name__ == '__main__':
    remesh_here(sys.argv[2]) if sys.argv[1] == '--remesh' else main()

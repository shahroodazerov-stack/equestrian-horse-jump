"""Flower beds, ferns and planters for the arena.

    python3 -I beds.py SCANS SOIL OUT

SCANS holds one folder per Poly Haven model, SOIL is a picture of earth (all
CC0). The leaves and blooms are cut from photographs of a gazania and
folded into cards, the ferns and clay pots are scans. Everything shares one
sheet. OUT receives flora.webp, meadow.webp and flora.glb, each kind at two or three levels.

COLOR_0 holds openness to the sky, petal or not, which of the two dyes of
a bed a bloom takes with its tone within that half, and how freely the wind
moves it.
"""
import json, struct, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import trees
from trees import Scan, turn, unit, srgb

tau = 2 * np.pi
# Where things lie on the photograph, in 512ths: from base to tip, half width.
LEAVES = [((22, 292), (279, 188), 38), ((381, 338), (143, 326), 40), ((462, 54), (310, 134), 40), ((478, 294), (349, 268), 23), ((364, 398), (484, 356), 27), ((238, 56), (298, 105), 19)]
HEADS = [((94, 420), 81), ((260, 435), 61)]
STEMS = [((172, 82), (438, 250), 7), ((332, 494), (494, 394), 7)]
SIZE = 2048


def sheet(soil, out):
    s = np.zeros((SIZE, SIZE, 4), 'f4'); s[..., :3] = .1
    def lay(t, x, y, w, dark=-1.):
        t = np.asarray(t, 'f4')
        if t.shape[0] != w: t = np.dstack([np.asarray(Image.fromarray(t[..., i]).resize((w, w), Image.LANCZOS)) for i in range(4)])
        c = t[..., :3].copy(); solid = (t[..., 3] > .6) & (t[..., :3].max(-1) > dark)
        if not solid.all():  # carry the colour of the edge outwards
            i = distance_transform_edt(~solid, return_distances=False, return_indices=True); c = c[i[0], i[1]]
        s[y:y + w, x:x + w, :3] = c; s[y:y + w, x:x + w, 3] = t[..., 3]
    g = Scan('flower_gazania')['h'][0]['tex'].copy()
    g[..., :3] *= [.82, 1.02, .62]  # a watered bed, not a dry hillside
    p = g[..., 0] > 1.9 * g[..., 1]; g[p, :3] /= [.82, 1.02, .62]
    lay(g, 0, 0, 1024); lay(Scan('fern_02')['b'][0]['tex'], 1024, 0, 1024); lay(Scan('calathea_orbifolia_01')['a'][0]['tex'], 0, 1024, 1024)
    lay(Scan('potted_plant_02')['pot'][0]['tex'], 1024, 1024, 512)
    e = np.asarray(Image.open(soil).convert('RGB').resize((512, 512), Image.LANCZOS), 'f4') / 255; e = trees.lin(e); e *= .05 / e.mean(); lay(np.dstack([e, np.ones((512, 512))]), 1536, 1024, 512)
    lay(Scan('potted_plant_01')['pot'][0]['tex'], 1024, 1536, 512); lay(Scan('rock_moss_set_01')['rock01'][0]['tex'] * [1.5, 1.45, 1.5, 1], 1536, 1536, 512)
    keep(s, out)
    # The second sheet holds what grows wild.
    s[:] = 0; s[..., :3] = .1; lay(Scan('grass_medium_01')['mid_b'][0]['tex'], 0, 0, 1024, .025); lay(Scan('grass_medium_02')['c'][0]['tex'], 1024, 0, 1024); lay(Scan('dandelion_01')['c'][0]['tex'], 0, 1024, 1024)
    for i, k in enumerate('abca'): lay(sprig(k, i * 1.7), 1024 + i % 2 * 512, 1024 + i // 2 * 512, 512)
    keep(s, out.replace('flora.webp', 'meadow.webp'))


def sprig(kind, side):
    """The top of a young fir, photographed upright: what brush fences are stuffed with."""
    t = trees.Tree().add([p for p in Scan('fir_sapling')[kind]]).centre(); lo, hi = t.bounds(); span = max(hi[1] - lo[1], 1.05 * max(hi[0] - lo[0], hi[2] - lo[2])) * 1.02
    a = trees.picture(t, t.scatter(), side, .05, 512, 512, 512 / span, -lo[1] + .01, 2)[..., :4].copy(); y = a[..., :3] @ [.2, .7, .1]; a[..., :3] *= .075 / max(1e-4, y[a[..., 3] > .5].mean()); return a


def keep(s, out):
    Image.fromarray((np.dstack([srgb(np.clip(s[..., :3], 0, 1)), np.clip(s[..., 3], 0, 1)]) * 255 + .5).astype('u1')).save(out, quality=88, alpha_quality=85, method=6, exact=True)

CELL = {'fern_02': (1024, 0, 1024), 'calathea_orbifolia_01': (0, 1024, 1024), 'potted_plant_02': (1024, 1024, 512), 'soil': (1536, 1024, 512), 'potted_plant_01': (1024, 1536, 512), 'rock_moss_set_01': (1536, 1536, 512),
        'grass_medium_01': (0, 0, 1024), 'grass_medium_02': (1024, 0, 1024), 'dandelion_01': (0, 1024, 1024)}


def fewer(p, n):
    """Collapse edges of a scan without tearing its picture."""
    import bpy
    k, i = np.unique(np.round(p['v'], 6), axis=0, return_inverse=True); f = i.ravel()[p['f']]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f = f[ok]; w = p['uv'][p['f'][ok]].reshape(-1, 2)
    m = bpy.data.meshes.new('scan'); m.from_pydata(k.tolist(), [], f.tolist()); m.uv_layers.new(name='uv').data.foreach_set('uv', w.astype('f4').ravel()); o = bpy.data.objects.new('scan', m); bpy.context.scene.collection.objects.link(o)
    q = o.modifiers.new('fewer', 'DECIMATE'); q.ratio = n / len(f); m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles(); t = len(m.loop_triangles)
    c = np.empty(t * 3, 'i4'); m.loop_triangles.foreach_get('loops', c); v = np.empty(len(m.vertices) * 3, 'f4'); m.vertices.foreach_get('co', v); l = np.empty(len(m.loops), 'i4'); m.loops.foreach_get('vertex_index', l); w = np.empty(len(m.loops) * 2, 'f4'); m.uv_layers[0].data.foreach_get('uv', w)
    v = v.reshape(-1, 3); f = l[c].reshape(-1, 3); nn = np.zeros_like(v); e = v[f]; fn = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); [np.add.at(nn, f[:, j], fn) for j in range(3)]
    q = np.c_[v[f.ravel()], w.reshape(-1, 2)[c], unit(nn)[f.ravel()]]; q, i = np.unique(np.round(q, 5), axis=0, return_inverse=True)
    return dict(v=q[:, :3], uv=q[:, 3:5], n=q[:, 5:], f=i.reshape(-1, 3))


class Bed:
    def __init__(self, seed, near):
        self.r = np.random.default_rng(seed); self.near = near == 0; self.P, self.N, self.U, self.C, self.F, self.n = [], [], [], [], [], 0

    def put(self, v, n, uv, f, petal=0., dye=0., sway=0.):
        k = len(v); n = np.array(n, float); n[np.linalg.norm(n, axis=1) < 1e-9] = [0, 1, 0]; self.P.append(v); self.N.append(unit(n)); self.U.append(uv); self.F.append(f + self.n); self.n += k
        c = np.zeros((k, 4)); c[:, 0] = 1; c[:, 1] = petal; c[:, 2] = dye; c[:, 3] = sway; self.C.append(c)

    def grid(self, v, uv, **o):
        """Rows by columns of points."""
        a, b = v.shape[:2]; i = np.arange(a * b).reshape(a, b); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); f = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
        n = np.cross(np.gradient(v, axis=1), np.gradient(v, axis=0)); self.put(v.reshape(-1, 3), n.reshape(-1, 3), uv.reshape(-1, 2), f[:, ::-1], **o)

    def leaf(self, at, yaw, size, rise, droop, sway=.3):
        a, b, w = LEAVES[self.r.integers(len(LEAVES))]; a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; e = np.array([-d[1], d[0]]); k = size / 256
        t = np.linspace(0, 1, 6 if self.near else 3); ang = rise - droop * t; s = L * k; x = np.r_[0, np.cumsum(np.cos(ang)[:-1] * np.diff(t))] * s; y = np.r_[0, np.cumsum(np.sin(ang)[:-1] * np.diff(t))] * s
        u = np.array([-1, 0, 1.]); half = w * k; fold = .32 * half * (1 - .5 * t); lean = self.r.uniform(-.5, .5) * half
        p = np.stack([np.broadcast_to(x[:, None], (len(t), 3)), y[:, None] + fold[:, None] * abs(u) + lean * u * t[:, None], np.broadcast_to(half * u, (len(t), 3))], -1)
        uv = (a + d * (t[:, None, None] * L) + e * (u[None, :, None] * w)) * 2 / SIZE; q = p @ turn(yaw).T + at
        self.grid(q, uv, sway=sway); return q

    def bloom(self, at, size, tilt, yaw, dye, foot, trumpet=False, stem=True):
        """An open daisy, or a petunia: the petals alone, joined into a funnel."""
        c, r = HEADS[self.r.integers(2)]; c = np.array(c, float); m = 8 if self.near else 6; h = np.arange(m) / m * tau + self.r.uniform(0, tau); R = turn(yaw, tilt); bend = self.r.uniform(-.14, .24)
        rings = ([.16, .62, 1.] if trumpet else [.5, 1.]) if self.near else [1.]; grow = 1.04 if self.near else 1.12
        v, n, uv = [[0, -.42 * size if trumpet else .04 * size, 0]], [[0, 1, 0]], [c + [r * .46, 0] if trumpet else c]
        for j, q in enumerate(rings):
            for i, g in enumerate(h):
                frill = (.10 * (-1) ** i * q ** 3 + self.r.uniform(-.05, .05)) if trumpet else 0; up = (-.34 * (1 - q) ** 1.6 + .10 * q if trumpet else .10 * q + bend * q * q) + frill; k = .46 + .50 * q if trumpet else q * grow
                v.append([np.cos(g) * q * size, size * up, np.sin(g) * q * size]); lean = -.8 * (1 - q) - .12 if trumpet else -.35 * q; n.append([lean * np.cos(g), 1, lean * np.sin(g)]); uv.append(c + r * k * np.array([np.cos(g), np.sin(g)]))
        f = [[0, 1 + (i + 1) % m, 1 + i] for i in range(m)]
        for j in range(len(rings) - 1):
            for i in range(m): a, b = 1 + j * m + i, 1 + j * m + (i + 1) % m; f += [[a, b, a + m], [b, b + m, a + m]]
        # No two flowers have quite the same tone.
        self.put(np.array(v) @ R.T + at, np.array(n) @ R.T, np.array(uv) * 2 / SIZE, np.array(f), 1., .5 * dye + self.r.uniform(.01, .47), .9)
        if self.near and stem:
            a, b, w = STEMS[self.r.integers(2)]; a, b = np.array(a, float), np.array(b, float); d = unit(b - a); e = np.array([-d[1], d[0]]); s = np.linspace(0, 1, 3); mid = (np.array(foot) + at) / 2 + [0, .12 * abs(at[1] - foot[1]), 0]; line = np.outer((1 - s) ** 2, foot) + np.outer(2 * s * (1 - s), mid) + np.outer(s * s, at)
            th = np.linspace(0, tau, 4); v = line[:, None] + .0032 * np.stack([np.cos(th), 0 * th, np.sin(th)], -1)[None]; uv = a + (b - a) * (.08 + .84 * s[:, None, None]) + e * (np.linspace(-.7, .7, 4)[None, :, None] * w); self.grid(v, uv * 2 / SIZE, sway=.5)

    def scan(self, name, part, at=(0, 0, 0), size=1., yaw=0., tris=0, sway=.0, squash=(1, 1, 1)):
        for p in [Scan(name)[part][0]]:
            p = fewer(p, tris) if tris else p; x, y, w = CELL[name]; R = turn(yaw); self.put(p['v'] * squash * size @ R.T + at, p['n'] @ R.T, (np.mod(p['uv'], 1) * .996 + .002) * w / SIZE + np.array([x, y]) / SIZE if w == 512 else p['uv'] * w / SIZE + np.array([x, y]) / SIZE, p['f'], sway=sway)

    def earth(self, rad, y, high):
        a = 30 if self.near else 14; b = 8 if self.near else 3; th = np.linspace(0, tau, a + 1); s = np.linspace(0, 1, b); q = s[:, None] * rad; x, z = q * np.cos(th), q * np.sin(th)
        h = y + high * (1 - s[:, None] ** 3) + .016 * np.sin(9 * x + 4 * z) * np.sin(7 * z - 3 * x) * (1 - s[:, None]) * (rad > .5); X, Y, W = CELL['soil']; uv = np.stack([X + 256 + x / rad * 235, Y + 256 + z / rad * 235], -1) / SIZE; self.grid(np.stack([x, h, z], -1)[:, ::-1], uv[:, ::-1])

    def plants(self, count, rad, ground, size, heads, inner=0., trumpet=0.):
        """Rosettes spread evenly, their blooms standing over the leaves."""
        G = tau * .381966; spots = [(np.sqrt(inner ** 2 + (1 - inner ** 2) * (i + .5) / count) * rad, i * G + self.r.uniform(-.2, .2)) for i in range(count)]
        n = 12 if self.near else 6
        for r, a in spots:
            at = np.array([r * np.cos(a), ground(r), r * np.sin(a)]); s = size * self.r.uniform(.82, 1.2)
            for j in range(n):
                o = j / n; self.leaf(at + [0, .01, 0], j * G + self.r.uniform(-.3, .3), s * self.r.uniform(.8, 1.15) * (1 if self.near else 1.12), .35 + 1.0 * o, .5 + .9 * self.r.uniform(.5, 1), .25)
        r2 = np.random.default_rng(len(spots) + heads)
        for i in range(heads):
            q = np.sqrt(inner ** 2 * .8 + (1 - inner ** 2 * .8) * (i + r2.uniform()) / heads) * rad * 1.05; a = i * G + r2.uniform(-.3, .3); y = ground(min(q, rad)) + size * r2.uniform(.34, .66) - .25 * size * (q / rad) ** 4; o = np.array([q * np.cos(a), y, q * np.sin(a)]); b = o * [.88, 0, .88] + [0, ground(min(q, rad)), 0]
            yaw = np.pi / 2 - a + r2.uniform(-.7, .7); drift = np.sin(3.1 * o[0] / rad + 1.3) + np.sin(2.7 * o[2] / rad + .4) + .5 * np.sin(5 * o[0] / rad - 4 * o[2] / rad)
            other = drift + r2.uniform(-.5, .5) > .35; funnel = r2.uniform() < (trumpet if not other else trumpet ** 3)
            self.bloom(o, size * (.128 if funnel else .118) * r2.uniform(.68, 1.18), .10 + .75 * (q / rad) ** 3 + r2.uniform(0, .55) ** 1.5, yaw, float(other), b, funnel, i % 4 == 0)

    def done(self, shade=None):
        import trimesh
        P, N, U, C, F = [np.concatenate(a) for a in (self.P, self.N, self.U, self.C, self.F)]
        m = shade or trimesh.Trimesh(P, F, process=False); r = np.random.default_rng(3); d = unit(r.normal(size=(40, 3))); d[:, 1] = abs(d[:, 1]) + .08; d = unit(d); up = N * np.sign(N[:, 1:2] + 1e-6); seen = np.zeros(len(P)); all_ = np.zeros(len(P))
        for q in d:
            w = .35 + .65 * np.maximum(up @ q, 0); hit = m.ray.intersects_any(P + q * .012 + up * .003, np.broadcast_to(q, P.shape)); seen += w * ~hit; all_ += w
        C[:, 0] = np.clip(.10 + .98 * (seen / all_) ** .8, 0, 1); return dict(p=P, n=N, uv=U, c=C, f=F), m


def write(path, meshes):
    data = bytearray(); views, acc, out = [], [], []
    def put(a, kind, norm=False, target=34962, span=False, stride=0):
        views.append(dict(buffer=0, byteOffset=len(data), byteLength=a.nbytes, target=target)); data.extend(a.tobytes()); data.extend(b'\0' * (-len(data) % 4))
        if stride: views[-1]['byteStride'] = stride
        e = dict(bufferView=len(views) - 1, componentType={'float32': 5126, 'uint8': 5121, 'uint16': 5123, 'int8': 5120, 'uint32': 5125}[str(a.dtype)], count=len(a), type=kind)
        if norm: e['normalized'] = True
        if span: e.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        acc.append(e); return len(acc) - 1
    for name, d in meshes.items():
        n = np.c_[np.round(d['n'] * 127), np.zeros(len(d['n']))].astype('i1'); f = d['f'].ravel()
        out.append(dict(name=name, primitives=[dict(attributes=dict(POSITION=put(d['p'].astype('f4'), 'VEC3', span=True), NORMAL=put(n, 'VEC3', True, stride=4), TEXCOORD_0=put(np.round(np.clip(d['uv'], 0, 1) * 65535).astype('u2'), 'VEC2', True), COLOR_0=put(np.round(np.clip(d['c'], 0, 1) * 255).astype('u1'), 'VEC4', True)), indices=put(f.astype('u4' if len(d['p']) > 65535 else 'u2'), 'SCALAR', target=34963))]))
        print(name, len(d['f']), 'triangles')
    g = dict(extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], asset=dict(version='2.0', generator='The Last Stride'), scene=0, scenes=[dict(nodes=list(range(len(out))))], nodes=[dict(name=m['name'], mesh=i) for i, m in enumerate(out)], meshes=out, buffers=[dict(byteLength=len(data))], bufferViews=views, accessors=acc)
    doc = json.dumps(g, separators=(',', ':')).encode(); doc += b' ' * (-len(doc) % 4)
    open(path, 'wb').write(struct.pack('<4s4I', b'glTF', 2, len(doc) + len(data) + 28, len(doc), 0x4E4F534A) + doc + struct.pack('<II', len(data), 0x004E4942) + bytes(data)); print((len(doc) + len(data)) // 1024, 'KB')


def build(kind, level):
    b = Bed(41 + kind, level); f = lambda a, c: c if level else a
    if kind < 3:
        g = lambda r: .20 * (1 - (r / 1.16) ** 3) - .012
        b.earth(1.10, -.016, .2)
        b.plants(f(64, 38), 1.06, g, .33, f(700, 420), inner=[.36, .3, .33][kind], trumpet=[.97, 0, .7][kind])
        if kind == 0: b.scan('fern_02', f('b', 'a'), (0, .15, 0), f(1.55, 2.4), .4, sway=.6); b.scan('fern_02', f('c', 'd'), (.05, .24, -.04), f(1.25, 1.7), 2.3, sway=.6)
        if kind == 1:
            for i in range(3): b.scan('fern_02', f('bcb'[i], 'ada'[i]), (.27 * np.cos(i * 2.1), .14, .27 * np.sin(i * 2.1)), f(1.15, 1.75), i * 2.1 + .5, sway=.6)
        if kind == 2: b.scan('calathea_orbifolia_01', 'a', (0, .13, 0), 1.75, .8, f(2400, 700), .45); b.scan('fern_02', f('c', 'd'), (.1, .12, .1), f(1.1, 1.6), 1., sway=.6)
    if kind == 3:
        b.scan('potted_plant_02', 'pot', (0, -.004, 0), .96, 0, f(1100, 260)); b.earth(.205, .262, .01); b.plants(f(6, 4), .15, lambda r: .268, .22, f(38, 28), trumpet=1)
    if kind == 4:
        b.scan('potted_plant_01', 'pot', (0, -.002, 0), .82, 0, f(1300, 300)); b.earth(.155, .385, .01); b.plants(f(5, 4), .13, lambda r: .39, .20, f(26, 19), trumpet=1); b.scan('fern_02', 'a', (0, .39, 0), 1.15, .7, sway=.6)
    if kind == 5:  # a drift of flowers edged with field stones, for the open country
        g = lambda r: .12 * (1 - (r / .55) ** 3) - .02
        b.earth(.55, -.05, .13); b.plants(f(17, 10), .44, g, .24, f(170, 104), trumpet=.8); b.scan('fern_02', 'a', (0, .08, 0), 1.1, .7, sway=.6)
        for i in range(11):
            a = i / 11 * tau + b.r.uniform(-.1, .1); b.scan('rock_moss_set_01', f'rock0{1 + i % 6}', (.55 * np.cos(a), -.03, .55 * np.sin(a)), b.r.uniform(.055, .085), b.r.uniform(0, tau), f(170, 26))
    if kind in (6, 7, 8, 9):  # green tufts, dry tufts, tall seeding grass, and dandelions in the green
        pick = {6: [('grass_medium_01', k) for k in ('mid_b', 'mid_c', 'small_a', 'mid_a')], 7: [('grass_medium_02', k) for k in 'abcd'], 8: [('grass_medium_01', 'tall_a'), ('grass_medium_02', 'e'), ('grass_medium_01', 'tall_b'), ('grass_medium_01', 'tall_c'), ('grass_medium_02', 'e')], 9: [('dandelion_01', 'c'), ('grass_medium_01', 'small_a'), ('dandelion_01', 'd')]}[kind]
        n = [6, 5, 3][level]
        for i in range(n):
            name, part = pick[i % len(pick)]; a = i * 2.4; q = .19 * np.sqrt((i + .3) / n) if n > 1 else 0; had = len(Scan(name)[part][0]['f']); want = {6: (330, 64, 26), 7: (300, 60, 26), 8: (290, 64, 26), 9: (700, 150, 60)}[kind][level]
            b.scan(name, part, (q * np.cos(a), -.012, q * np.sin(a)), b.r.uniform(.85, 1.25) * [1, 1.12, 1.35][level], a * 3.1, min(had, want), sway=.75)
    if kind == 10:  # a metre of fir tops packed upright and cut level; the top is at zero
        rows = f(5, 3); each = f(17, 9)
        for j in range(rows):
            for i in range(each):
                k = b.r.integers(4); w = b.r.uniform(.17, .25) * f(1, 1.3); high = b.r.uniform(.40, .50); x = (i + b.r.uniform(.1, .9)) / each - .5; z = ((j + .5) / rows - .5) * .27 + b.r.uniform(-.03, .03); yaw = b.r.uniform(-.7, .7) + (np.pi / 2 if i % 4 == 0 else 0)
                lean = np.array([b.r.uniform(-.10, .10), 0, b.r.uniform(-.05, .05) + .10 * (j / (rows - 1) - .5)]); cut = b.r.uniform(-.035, .0); foot = -.44; X = np.array([np.cos(yaw), 0, np.sin(yaw)]) * w; t = np.linspace(0, 1, 4)[:, None]; u = np.array([-1, 1.])
                line = np.array([x, foot, z]) + t * (lean + [0, cut - foot, 0]); v = line[:, None] + u[None, :, None] * X * (.55 + .45 * t[:, None]); v[..., 2] = np.clip(v[..., 2], -.178, .178)
                part = (cut - foot) / high; uv = np.stack([1024 + k % 2 * 512 + 256 + np.broadcast_to(u * 200, (4, 2)), 1024 + k // 2 * 512 + 508 - np.broadcast_to(t * min(1, part) * 480, (4, 2))], -1) / SIZE
                b.grid(v, uv, sway=.12)
                n = np.array([0., 1., 0]) * .8 + np.array([0, 0, 1.]) * (j / (rows - 1) - .5) * 1.3; b.N[-1] = np.broadcast_to(unit(n), b.N[-1].shape).copy(); b.C[-1][:, 3] = np.repeat(t[:, 0] ** 2 * .35, 2).reshape(-1)
    if kind in (6, 7, 8, 9):
        c = b.C; p = b.P
        for i in range(len(c)): c[i][:, 3] = np.clip(p[i][:, 1] / .3, 0, 1) ** .7
    return b


if __name__ == '__main__':
    trees.DATA, soil, out = sys.argv[1:4]
    sheet(soil, out + '/flora.webp'); res = {}
    for k, name in enumerate(['bed0', 'bed1', 'bed2', 'pot', 'urn', 'patch', 'green', 'dry', 'tall', 'wild', 'brush']):
        res[name], m = build(k, 0).done(); res[name + '-far'], _ = build(k, 1).done()
        if 5 < k < 10: res[name + '-thin'], _ = build(k, 2).done()
    write(out + '/flora.glb', res)

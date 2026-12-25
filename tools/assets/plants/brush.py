"""The brush of the fences in open country: tips of fir and cypress and thin birch, packed upright and cut level.

    python3 -I brush.py FLORA [shape]

FLORA is public/flora, as beds.py leaves it. Four sprays are modelled needle by needle
with the tools of ../blooms.py and rendered in the shade that they throw on themselves,
because the game lights them. They go into the lower right quarter of meadow.webp. The
metre of brush that is built from them, near and far, takes the place of `brush` and
`brush-far` in flora.glb. Everything else in both files stays as it is.

COLOR_0 is as in beds.py: openness to the sky, petal, dye, and how freely the wind moves
it. With `shape` only the metre is built again and the picture stays. Needs bpy and what beds.py needs. CELLS=folder keeps the four renderings. Own work.
"""
import json, os, struct, sys, tempfile
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [here, os.path.join(here, '..')]
import blooms
from beds import write
from blooms import A, OUT, UP, Plant, bough, bronze, needles, unit

SIZE = 2048
SKY = A(0, 1, 0)
wood = (.215, .170, .145)


def besom(g):
    """Birch as it is cut for a broom: no leaves, only twigs that part again and again."""
    def part(p, d, l, w, deep):
        line = bough(g, p, d, l, g.r.normal(0, .05), w, tuple(A(*wood) * g.r.uniform(.8, 1.35)))
        if not deep: return
        for i in range(5): t = .22 + .15 * i; q = A(*[np.interp(t, np.linspace(0, 1, 8), line[:, k]) for k in range(3)]); s = 1 if i % 2 else -1; e = unit(A(*d)) + unit(np.cross(d, OUT)) * s * g.r.uniform(.28, .55) + A(0, g.r.normal(0, .25), 0); part(q, e, l * (1.02 - t) * g.r.uniform(.6, .85), w * .55, deep - 1)
    for i in range(13): x = .5 + g.r.normal(0, .12); part((x, g.r.normal(0, .08), 0), ((x - .5) * 1.3 + g.r.normal(0, .10), g.r.normal(0, .12), 1), g.r.uniform(.62, .97), .0085, 2)


def spruce(g):
    """A broad tip with this year's growth on it, lighter than the rest."""
    old, new = bronze((.18, .29, .13), (.21, .32, .14), (.16, .26, .12)), bronze((.30, .43, .17), (.27, .40, .16))
    for a, l, b in ((-.74, .62, .2), (.70, .60, .2), (-.40, .80, .1), (.36, .84, .1), (.0, .96, .02)):
        d = unit(A(np.sin(a), g.r.uniform(-.2, .2), np.cos(a))); line = bough(g, (.5, 0, 0), d, l, b, .011); needles(g, line, .050, .0030, old)
        for i in range(9):
            t = .14 + .09 * i; p = A(*[np.interp(t, np.linspace(0, 1, 8), line[:, k]) for k in range(3)]); e = d + unit(np.cross(d, OUT)) * (1 if i % 2 else -1) * .9 + A(0, g.r.normal(0, .35), 0); m = .27 * (1.2 - t); twig = bough(g, p, e, m, .05, .006); needles(g, twig, .044, .0032, old)
            needles(g, bough(g, twig[-1], e, .035, 0, .004), .034, .0026, new)


# The four sprays: how many metres a cell is wide, how light it is on the whole, how often it is taken.
sprays = [(spruce, .40, .074, .50), (blooms.twigs['firS'][1], .40, .064, .27), (blooms.twigs['cypressT'][1], .34, .068, .18), (besom, .42, .040, .05)]


def sheet(path):
    tmp = os.environ.get('CELLS') or tempfile.mkdtemp(); os.makedirs(tmp, exist_ok=True); s = np.asarray(Image.open(path).convert('RGBA'), 'f4') / 255; s = s.copy(); scene = None
    for i, (make, _, light, _) in enumerate(sprays):
        name = os.path.join(tmp, f'brush-{make.__name__}.png')
        if not os.path.exists(name): scene = scene or blooms.studio(1024, 12, False); g = Plant(700 + i); make(g); blooms.shoot(scene, g, name)
        c, al = blooms.shrink(name, 512); c = blooms.decode(c)
        # Needles that were cut last week have lost the blue of the living tree, and dust and wax make them greyer.
        if make is not besom: y = (c @ A(.2, .7, .1))[..., None]; c = (y * .34 + c * .66) * A(1.24, 1, .86)
        c = blooms.encode(np.clip(c * light / (c @ A(.2, .7, .1))[al[..., 0] > .5].mean(), 0, 1)); x, y = 1024 + i % 2 * 512, 1024 + i // 2 * 512; s[y:y + 512, x:x + 512] = np.concatenate([c, al], -1); print(make.__name__, 'covers', round(float(al.mean()), 2))
    Image.fromarray(np.round(np.clip(s, 0, 1) * 255).astype('u1'), 'RGBA').save(path, quality=88, alpha_quality=85, method=6, exact=True)


class Metre:
    """Cards of sprays. x along the fence, y up with zero where the shears went, z across it."""
    def __init__(self, seed, near): self.r = np.random.default_rng(seed); self.near = near; self.P, self.N, self.U, self.C, self.F, self.n = [], [], [], [], [], 0

    def card(self, foot, tip, yaw, k=None, size=1., bow=.0, floor=-.44):
        """A spray from foot to tip. Its middle stands forward, as a real one has depth, and it bows out by `bow`."""
        r = self.r; k = r.choice(4, p=[q[3] for q in sprays]) if k is None else k; metres = sprays[k][1] * size; foot, tip = A(*foot), A(*tip); d = unit(tip - foot); m, n = (4, 3) if self.near else (2, 2); t = np.linspace(0, 1, m); u = np.linspace(-1, 1, n)
        side = unit(np.cross(d, A(np.sin(yaw), 0, np.cos(yaw)))); front = unit(np.cross(side, d)); front = front if front[2] * (tip[2] + foot[2] + 1e-4) >= 0 else -front; long = np.linalg.norm(tip - foot); T, W = np.meshgrid(t, u, indexing='ij')
        v = foot + d * (T * long)[..., None] + side * (W * metres / 2)[..., None] + front * ((1 - W * W) * metres * .13 + bow * np.sin(np.pi * .8 * T))[..., None]
        # From the tip downwards the picture keeps its size, so that a short card shows a tip and not a small tree.
        px, py = 1024 + k % 2 * 512, 1024 + k // 2 * 512; uv = np.stack([px + 256 + W * 252, py + 6 + (1 - T) * min(1., long / metres) * 502], -1) / SIZE
        z = v[..., 2]; out = np.clip(z / .15, -1, 1); n_ = unit(SKY * .62 + front * .35 + np.stack([side[0] * W * .45, 0 * W, out * .75 + side[2] * W * .45], -1) + r.normal(0, .06, v.shape))
        y = v[..., 1]; top = np.exp(np.minimum(0, y + .02) / .12); face = np.exp(-np.maximum(0, .165 - abs(z)) / .045) * np.clip(1 + y * 1.1, .4, 1) * .85; o = .27 + .73 * np.maximum(top, face)
        i = np.arange(v.shape[0] * v.shape[1]).reshape(v.shape[:2]); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); f = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; V = v.reshape(-1, 3); g = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]]).sum(0)
        if g @ n_.reshape(-1, 3).mean(0) < 0: f = f[:, ::-1]
        self.P.append(V); self.N.append(n_.reshape(-1, 3)); self.U.append(uv.reshape(-1, 2)); self.C.append(np.stack([o, 0 * o, 0 * o, .06 + .30 * T * T], -1).reshape(-1, 4)); self.F.append(f + self.n); self.n += len(V)

    def done(self): return dict(p=np.concatenate(self.P), n=np.concatenate(self.N), uv=np.concatenate(self.U), c=np.concatenate(self.C), f=np.concatenate(self.F))


def metre(near):
    b = Metre(5, near); r = b.r; rows, each, big = (6, 13, 1.) if near else (3, 8, 1.35)
    for j in range(rows):
        for i in range(each):
            x = (i + r.uniform(.05, .95)) / each - .5; z = ((j + .5) / rows - .5) * .29 + r.uniform(-.02, .02); cut = r.uniform(-.05, .005); lean = A(r.normal(0, .06), 0, r.normal(0, .02) + .12 * z); b.card(A(x, -.42, z) - lean, A(x, cut, z) + lean, r.uniform(-.75, .75) + (1.35 if i % 5 == 0 else 0), size=big * r.uniform(.72, 1.0))
    # What leans out of both faces, a tip over a tip.
    for s in (-1, 1):
        n = 20 if near else 7
        for i in range(n): x = (i + r.uniform(.1, .9)) / n - .5; y = -.015 - .17 * ((i * .618) % 1); b.card((x, r.uniform(-.38, -.32), s * .075), (x + r.normal(0, .05), y, s * r.uniform(.135, .185)), r.uniform(-.35, .35), size=big * r.uniform(.60, .85), bow=.015)
    # The loose tips over the firm green, up to a hand and a half high, as the rules of the sport allow. A horse goes through them.
    for i in range(36 if near else 10):
        x = ((i + r.uniform(.1, .9)) / (36 if near else 10) - .5); x = ((x + .5) * 5 % 1) - .5; z = r.uniform(-.11, .11); tip = r.uniform(.105, .185) if i % 6 else r.uniform(.05, .10); long = r.uniform(.30, .40); lean = A(r.normal(0, .035), 0, .22 * z + r.normal(0, .012))
        b.card(A(x, tip - long, z) - lean, A(x, tip, z) + lean, r.uniform(-.9, .9), k=int(r.choice(4, p=[.40, .30, .18, .12])), size=big * r.uniform(.62, .9), floor=-.44)
    # And the few that spring up again behind the shears.
    for i in range(6 if near else 2): x = (i + r.uniform(.1, .9)) / (6 if near else 2) - .5; b.card((x, -.22, r.uniform(-.09, .09)), (x + r.normal(0, .05), r.uniform(.03, .10), r.uniform(-.11, .11)), r.uniform(-.8, .8), k=int(r.choice([0, 1, 3])), size=r.uniform(.45, .65))
    return b.done()


def read(path):
    """The meshes of a GLB that beds.py has written, in its own form."""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); d = b[28 + n:]
    def get(i, scale=1.):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5126: '<f4', 5121: 'u1', 5123: '<u2', 5120: 'i1', 5125: '<u4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        step = v.get('byteStride', k * t.itemsize) // t.itemsize; q = np.frombuffer(d, t, a['count'] * step, v.get('byteOffset', 0)).reshape(-1, step)[:, :k]; return q / scale if scale > 1 else q
    out = {}
    for m in j['meshes']: p = m['primitives'][0]; at = p['attributes']; out[m['name']] = dict(p=get(at['POSITION']), n=get(at['NORMAL'], 127.), uv=get(at['TEXCOORD_0'], 65535.), c=get(at['COLOR_0'], 255.), f=get(p['indices']))
    return out


if __name__ == '__main__':
    flora = sys.argv[1]; res = read(flora + '/flora.glb')
    if 'shape' not in sys.argv: sheet(flora + '/meadow.webp')
    res['brush'], res['brush-far'] = metre(True), metre(False); write(flora + '/flora.glb', res)

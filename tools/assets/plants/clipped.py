"""The face of a clipped box hedge, for the sheet of surfaces that everything in a ring is built from.

    python3 -I tools/assets/plants/clipped.py public/arena

Two thousand shoots stand side by side in a tile of eighty centimetres, each with its pairs of small leaves, and end
where the shears went along: most of them within a finger of one plane, some a little behind it, a few cut across and
brown at the edge. Between them one looks a hand deep into old wood. Blender renders the tile twice from straight in
front, once in the light of an even sky and once painted with the way each leaf looks. It closes on itself.

The two pictures take the place of the layer `hedge` in craft.webp and craft-n.webp (see ../craft.py, which knows the
order), all other layers stay as they are. The mean of the colour is printed for the table in web/arena/fences-craft.ts.
The leaves are those of `boxT` in ../blooms.py, so that a hedge and the shoots standing out of it are one plant.
CELLS=folder keeps the renderings. Two minutes on four cores.
"""
import os, sys, tempfile
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import blooms as B

A, unit, METRES, N, LAYER = B.A, B.unit, .80, 512, 24


def face(seed=7):
    g = B.Plant(seed); r = g.r; n = 2300; size = .0195 / METRES
    # One shoot in each square of a grid, shaken, so that no bald place is left.
    m = int(np.ceil(np.sqrt(n))); x, z = [q.ravel() for q in np.meshgrid((np.arange(m) + .5) / m, (np.arange(m) + .5) / m)]
    x = x + r.normal(0, .30 / m, len(x)); z = z + r.normal(0, .30 / m, len(x))
    # The shears never go quite straight: soft waves of a finger, and single hollows.
    wave = .010 * np.sin(2 * np.pi * (x + .3)) * np.cos(2 * np.pi * (z * 2 + .1)) + .006 * np.sin(2 * np.pi * (2 * x + z)); wave += np.where(r.random(len(x)) < .10, r.uniform(.02, .06, len(x)), 0)
    old, new = B.bronze((.13, .21, .06), (.16, .26, .08), (.18, .28, .08)), B.bronze((.22, .34, .10), (.27, .39, .12), (.31, .43, .14))
    for i in range(len(x)):
        long = r.uniform(.060, .095); d = unit(A(r.normal(0, .38), -1, .30 + r.normal(0, .34))); tip = A(x[i], wave[i] + abs(r.normal(0, .007)), z[i]); fresh = r.random() < .42
        g.grow(B.clip, tip - d * long, d, long, size * r.uniform(.85, 1.12), .0155, new if fresh else old, w=.0035, wood=(.34, .37, .17), pairs=True, start=.0, taper=.12, old=.30 if r.random() < .03 else .012, flat=0)
    # Older leaves further in, larger and darker, and the bare wood behind them.
    k = 2600; P = np.stack([r.random(k), r.uniform(.05, .10, k), r.random(k)], -1); g.add('leaf', B.clip, P, unit(r.normal(0, 1, (k, 3)) * A(1, .4, 1)), unit(B.OUT + r.normal(0, .5, (k, 3))), size * 1.25, B.lin((.17, .25, .08)), .15)
    for i in range(130): p = A(r.random(), r.uniform(.07, .12), r.random()); g.stem([p, p + A(r.normal(0, .12), r.normal(0, .02), r.uniform(.05, .25))], r.uniform(.003, .008), (.22, .17, .10))
    # Whatever crosses a border comes in again on the other side.
    for what, parts in g.parts.items():
        out = []
        for V, F, C in parts:
            for ox in (-1, 0, 1):
                for oz in (-1, 0, 1):
                    W = V + A(ox, 0, oz); lo, hi = W[:, [0, 2]].min(0), W[:, [0, 2]].max(0)
                    if (hi > -.02).all() and (lo < 1.02).all(): out.append((W, F, C))
        g.parts[what] = out
    return g


def layer(sheet, a, quality):
    """Lays one square into a sheet, bottom row first, as craft.py does."""
    im = np.asarray(Image.open(sheet).convert('RGB')).copy(); j, i = LAYER // 4 * N, LAYER % 4 * N; im[j:j + N, i:i + N] = (np.clip(a[::-1], 0, 1) * 255 + .5).astype('u1'); Image.fromarray(im).save(sheet, quality=quality, method=6); print(sheet, os.path.getsize(sheet) // 1024, 'KB')


def main():
    out = sys.argv[1]; keep = os.environ.get('CELLS') or tempfile.mkdtemp(); os.makedirs(keep, exist_ok=True); path = f'{keep}/clipped.png'
    if not os.path.exists(path):
        s = B.studio(N * 2, 48, False); s.render.threads = os.cpu_count(); s.cycles.max_bounces = 3; B.shoot(s, face(), path, ways=True)
    half = lambda q: q.reshape(N, 2, N, 2, -1).mean((1, 3)); read = lambda p: np.asarray(Image.open(p).convert('RGBA'), 'f4') / 255
    a, w = read(path), read(path.replace('.png', '-way.png')); solid = half(a[..., 3:]); deep = A(.010, .014, .006)
    # `shoot` lays white light on it. What is open to the sky keeps its colour, what is overhung is dark.
    c = half(B.decode(a[..., :3]) * a[..., 3:]) + deep * (1 - solid); way = (half(w[..., :3] * w[..., 3:]) + .5 * (1 - half(w[..., 3:])))[..., :2]
    # The game divides by the mean. Eight bits hold a dark green better when it is lifted first.
    c = np.clip(c * 3.2, 0, 1)
    print('hedge:', [round(float(v), 3) for v in c.mean((0, 1))]); Image.fromarray((np.clip(B.encode(c), 0, 1) * 255).astype('u1')).save(f'{keep}/colour.png'); Image.fromarray((np.dstack([way, np.ones((N, N))]) * 255).astype('u1')).save(f'{keep}/way.png')
    layer(f'{out}/craft.webp', B.encode(c), 88); layer(f'{out}/craft-n.webp', np.dstack([.5 + (way - .5) * .85, np.full((N, N), .50)]), 88)


if __name__ == '__main__': main()

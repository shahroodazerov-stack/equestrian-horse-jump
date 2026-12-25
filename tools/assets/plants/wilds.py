"""What grows beside the cross-country tracks: ferns, broad leaves of the
rainforest, meadow flowers, lavender, heather, reeds and fallen leaves.

    python3 -I wilds.py SCANS OUT

SCANS holds one folder per Poly Haven model (CC0). Ferns, leaves and grass
are scans. The flowers are drawn petal by petal in blossoms.py. OUT receives
wilds.webp and wilds.glb, each kind at three levels for the distance.

    python3 -I wilds.py flowers OUT      draws only the flowers anew on the sheet that is there
"""
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import trees, beds
from blossoms import SMALL as SPRITE, paint
from trees import Scan, turn, unit
from beds import Bed, SIZE

tau = 2 * np.pi
cell = lambda n: (1024 + SPRITE.index(n) % 4 * 256, 1024 + SPRITE.index(n) // 4 * 256)
beds.CELL = {'fern_02': (0, 0, 1024), 'anthurium_botany_01': (1024, 0, 512), 'celandine_01': (1536, 0, 512), 'nettle_plant': (1024, 512, 512), 'weed_plant_02': (1536, 512, 512), 'grass_medium_01': (0, 1024, 1024)}


def sheet(out, old=None):
    from scipy.ndimage import distance_transform_edt
    s = np.zeros((SIZE, SIZE, 4), 'f4'); s[..., :3] = .1
    if old is not None: s[...] = old; s[..., :3] = trees.lin(s[..., :3])
    def lay(t, x, y, w, dark=-1.):
        t = np.asarray(t, 'f4')
        if t.shape[0] != w: t = np.dstack([np.asarray(Image.fromarray(t[..., i]).resize((w, w), Image.LANCZOS)) for i in range(4)])
        c = t[..., :3].copy(); solid = (t[..., 3] > .6) & (t[..., :3].max(-1) > dark)
        if solid.any() and not solid.all(): i = distance_transform_edt(~solid, return_distances=False, return_indices=True); c = c[i[0], i[1]]
        s[y:y + w, x:x + w, :3] = c; s[y:y + w, x:x + w, 3] = t[..., 3]
    for n, (x, y, w) in beds.CELL.items() if old is None else (): lay(list(Scan(n).parts.values())[0][0]['tex'], x, y, w, .025 if 'grass' in n else -1.)
    for i, n in enumerate(SPRITE): lay(paint(n, 30 + i), *cell(n), 256)
    beds.keep(s, out)


def card(b, at, w, h, yaw, tilt, sprite, sway=.8, cross=False, bend=0., flat=False, rows=2):
    """A picture of a flower on one or two crossed planes, or lying open to the sky."""
    x, y = cell(sprite); pad = 6
    for k in range(2 if cross else 1):
        R = turn(yaw + k * np.pi / 2, tilt); u = np.array([-.5, .5]); t = np.linspace(0, 1, rows)
        if flat: v = np.stack([np.broadcast_to(u * w, (2, 2)), np.zeros((2, 2)), np.broadcast_to(((np.array([0, 1.]) - .5) * h)[:, None], (2, 2))], -1); t = np.array([0, 1.])
        else: v = np.stack([np.broadcast_to(u * w, (rows, 2)), np.broadcast_to((t * h)[:, None], (rows, 2)), np.broadcast_to((bend * t ** 2)[:, None], (rows, 2))], -1)
        uv = np.stack([np.broadcast_to(x + pad + (u + .5) * (256 - 2 * pad), (len(t), 2)), np.broadcast_to((y + 256 - pad - t * (256 - 2 * pad))[:, None], (len(t), 2))], -1) / SIZE; b.grid(v @ R.T + at, uv, sway=sway)


def stem(b, a, c, w=.004):
    """A green thread cut from the picture of the grass."""
    a, c = np.array(a, float), np.array(c, float); s = np.linspace(0, 1, 3)[:, None]; mid = (a + c) / 2 + [0, .06 * abs(c[1] - a[1]), 0]; L = (1 - s) ** 2 * a + 2 * s * (1 - s) * mid + s * s * c; side = unit(np.cross(c - a, [.3, .2, 1.])) * w
    x, y = cell('lavender'); uv = np.stack(np.broadcast_arrays(x + 128 + np.array([-3, 3.])[None], (y + 236 - s * 12)), -1) / SIZE; b.grid(L[:, None] + np.array([-1, 1.])[None, :, None] * side, uv, sway=.6)


def build(kind, level):
    b = Bed(70 + KINDS.index(kind), level); r = b.r; f = lambda *a: a[level]; G = tau * .381966
    def grass(n, size=1., tris=(300, 60, 24), parts=('mid_b', 'mid_c', 'mid_a', 'tall_a')):
        for i in range(n): a = i * G; q = .22 * np.sqrt((i + .3) / n); p = parts[i % len(parts)]; b.scan('grass_medium_01', p, (q * np.cos(a), -.012, q * np.sin(a)), size * r.uniform(.85, 1.2) * [1, 1.15, 1.4][level], a * 3.1, min(tris[level], len(Scan('grass_medium_01')[p][0]['f'])), sway=.7)
    def heads(names, n, rad, low, high, size, stems=True):
        for i in range(n):
            a = i * G + r.uniform(-.3, .3); q = rad * np.sqrt((i + .5) / n); y = r.uniform(low, high); foot = [q * .7 * np.cos(a), 0, q * .7 * np.sin(a)]; at = np.array([q * np.cos(a), y, q * np.sin(a)]); w = size * r.uniform(.8, 1.2) * [1, 1.15, 1.45][level]
            if stems and level < 2: stem(b, foot, at)
            card(b, at, w, w, r.uniform(0, tau), r.uniform(-.6, .6), names[i % len(names)], .9, flat=True)
            if level == 0: card(b, at - [0, w * .25, 0], w * .8, w * .5, r.uniform(0, tau), 0, names[i % len(names)], .9)
    if kind == 'fern':
        for i in range(f(3, 3, 2)): a = i * 2.2; b.scan('fern_02', 'bcad'[i] if level == 0 else 'adad'[i], (.24 * np.cos(a), -.02, .24 * np.sin(a)), f(1.15, 1.7, 2.1) * r.uniform(.85, 1.15), a + .5, f(900, 230, 60), sway=.6)
    if kind == 'broad':
        for i in range(f(3, 3, 2)): a = i * 2.2; b.scan('anthurium_botany_01', 'abc'[i % 3], (.26 * np.cos(a), -.03, .26 * np.sin(a)), 1.5 * r.uniform(.8, 1.2), a + .5, f(1500, 260, 70), sway=.5)
    if kind == 'meadow': grass(f(5, 4, 3), 1.05); heads(['daisy', 'butter', 'daisy', 'corn', 'butter', 'daisy'], f(16, 12, 8), .34, .16, .38, .046)
    if kind == 'poppy': grass(f(5, 4, 3), 1.05); heads(['poppy', 'poppy', 'poppy', 'daisy', 'corn'], f(13, 10, 7), .34, .22, .46, .075)
    if kind == 'alpine': grass(f(4, 4, 3), .8); heads(['butter', 'corn', 'daisy', 'butter'], f(18, 13, 8), .34, .10, .26, .038); [card(b, [.2 * np.cos(i * G), .02, .2 * np.sin(i * G)], .10, .38, i, r.uniform(-.2, .2), ['lupin', 'bell'][i % 2], .7, cross=level == 0) for i in range(f(5, 4, 2))]
    if kind == 'lavender':
        n = f(46, 26, 12)
        for i in range(n): a = i * G; q = np.sqrt((i + .5) / n); t = np.array([.20 * q * np.cos(a), .06, .20 * q * np.sin(a)]); L = r.uniform(.42, .58) * (1 - .25 * q); yaw = np.pi / 2 - a; card(b, t, f(.075, .10, .16), L, yaw + r.uniform(-.6, .6), .75 * q + r.uniform(-.08, .08), 'lavender', .8, rows=f(3, 2, 2), bend=.05)
        for i in range(f(3, 2, 1)): b.scan('weed_plant_02', 'abc'[i], (0, 0, 0), f(1.7, 2, 2.3), i * 2., f(240, 60, 24), sway=.2)
    if kind == 'heather':
        n = f(58, 30, 13)
        for i in range(n): a = i * G; q = np.sqrt((i + .5) / n); t = np.array([.34 * q * np.cos(a), -.01, .34 * q * np.sin(a)]); card(b, t, f(.075, .11, .19), r.uniform(.22, .36) * (1 - .3 * q), np.pi / 2 - a + r.uniform(-.8, .8), .6 * q + r.uniform(-.15, .15), 'heather', .4, rows=2)
    if kind == 'reed':
        grass(f(5, 4, 3), 2.6, (260, 60, 26), ('tall_a', 'tall_b', 'tall_c', 'tall_a'))
        for i in range(f(6, 5, 3)): a = i * G; q = .22 * np.sqrt((i + .5) / 6); card(b, [q * np.cos(a), .35, q * np.sin(a)], .16, r.uniform(1.0, 1.4), r.uniform(0, tau), r.uniform(-.12, .12), 'reed' if i % 3 else 'plume', .8, rows=f(3, 2, 2), bend=.08, cross=level == 0)
    if kind == 'dune':
        grass(f(6, 5, 3), 1.7, (280, 60, 26), ('tall_a', 'tall_b', 'mid_c', 'tall_c'))
        for i in range(f(4, 3, 2)): a = i * G; card(b, [.16 * np.cos(a), .2, .16 * np.sin(a)], .15, r.uniform(.55, .85), r.uniform(0, tau), r.uniform(-.2, .2), 'plume', .9, rows=f(3, 2, 2), bend=.10)
    if kind == 'weeds':
        for i in range(f(4, 3, 2)): a = i * 1.9; b.scan('nettle_plant', ['tall_a', 'tall_b', 'medium_a', 'tall_a'][i], (.15 * np.cos(a), -.01, .15 * np.sin(a)), r.uniform(1.8, 2.7), a, f(520, 110, 36), sway=.6)
        for i in range(f(3, 2, 2)): a = i * 2.1 + .8; b.scan('weed_plant_02', 'abc'[i], (.2 * np.cos(a), -.01, .2 * np.sin(a)), 1.7, a, f(420, 90, 30), sway=.4)
        if level < 2: card(b, [.1, .1, .05], .14, .5, .4, .1, 'thistle', .7, cross=True)
    if kind in ('leaves', 'petals'):
        n = f(46, 26, 12); s = ['maple', 'beech', 'oak', 'beech'] if kind == 'leaves' else ['petal']; w = .085 if kind == 'leaves' else .030; n = n if kind == 'leaves' else n * 2
        for i in range(n): a = i * G; q = .62 * np.sqrt((i + .5) / n); k = w * r.uniform(.7, 1.25) * [1, 1.3, 1.9][level]; card(b, [q * np.cos(a), .012 + .02 * r.random(), q * np.sin(a)], k, k, r.uniform(0, tau), r.uniform(-.45, .45), s[i % len(s)], .12, flat=True)
    return b


KINDS = ['fern', 'broad', 'meadow', 'poppy', 'alpine', 'lavender', 'heather', 'reed', 'dune', 'weeds', 'leaves', 'petals']
if __name__ == '__main__':
    if sys.argv[1] == 'flowers': out = sys.argv[2] + '/wilds.webp'; sheet(out, np.asarray(Image.open(out).convert('RGBA'), 'f4') / 255); sys.exit()
    trees.DATA, out = sys.argv[1:3]
    sheet(out + '/wilds.webp'); res = {}
    for k in KINDS:
        for level, end in enumerate(('', '-far', '-thin')): res[k + end], _ = build(k, level).done()
    beds.write(out + '/wilds.glb', res)

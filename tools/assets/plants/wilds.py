"""What grows beside the cross-country tracks: ferns, broad leaves of the
rainforest, meadow flowers, lavender, heather, reeds and fallen leaves.

    python3 -I wilds.py SCANS OUT

SCANS holds one folder per Poly Haven model (CC0). Ferns, leaves and grass
are scans. The flowers are painted here petal by petal. OUT receives
wilds.webp and wilds.glb, each kind at three levels for the distance.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import trees, beds
from trees import Scan, turn, unit
from beds import Bed, SIZE

tau = 2 * np.pi
SPRITE = ['poppy', 'daisy', 'butter', 'corn', 'lavender', 'heather', 'reed', 'lupin', 'maple', 'beech', 'oak', 'petal', 'plume', 'bell', 'thistle', 'clover']
cell = lambda n: (1024 + SPRITE.index(n) % 4 * 256, 1024 + SPRITE.index(n) // 4 * 256)
beds.CELL = {'fern_02': (0, 0, 1024), 'anthurium_botany_01': (1024, 0, 512), 'celandine_01': (1536, 0, 512), 'nettle_plant': (1024, 512, 512), 'weed_plant_02': (1536, 512, 512), 'grass_medium_01': (0, 1024, 1024)}


def paint(name, seed):
    n = 1024; r = np.random.default_rng(seed); im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = n / 2
    def col(k, v=.12): f = 1 + r.uniform(-v, v); return tuple(int(np.clip(x * f, 0, 255)) for x in k) + (255,)
    def petal(cx, cy, a, l, w, k, tip=1., steps=18):
        t = np.linspace(0, 1, steps); half = w * np.sin(np.pi * t ** tip * .97 + .03) ** .7; x = np.r_[t, t[::-1]] * l; y = np.r_[half, -half[::-1]] + r.normal(size=2 * steps) * w * .03; ca, sa = np.cos(a), np.sin(a)
        d.polygon([(cx + u * ca - v * sa, cy + u * sa + v * ca) for u, v in zip(x, y)], fill=col(k))
        for j in range(5): v = (j - 2) * w * .3; d.line([(cx + .15 * l * ca - v * .4 * sa, cy + .15 * l * sa + v * .4 * ca), (cx + .86 * l * ca - v * sa, cy + .86 * l * sa + v * ca)], fill=col(tuple(q * .86 for q in k), .04), width=5)
    if name == 'poppy':
        for i in range(6): petal(c, c, i * tau / 6 + r.uniform(-.1, .1), 470, 250, (214, 38, 24) if i % 2 else (196, 26, 18), .8)
        for i in range(40): a = r.uniform(0, tau); q = r.uniform(60, 150); d.ellipse([c + q * np.cos(a) - 14, c + q * np.sin(a) - 14, c + q * np.cos(a) + 14, c + q * np.sin(a) + 14], fill=(28, 18, 24, 255))
        d.ellipse([c - 62, c - 62, c + 62, c + 62], fill=(96, 112, 60, 255))
    if name in ('daisy', 'corn', 'butter'):
        m, k, w, l = {'daisy': (19, (242, 240, 232), 62, 470), 'corn': (13, (62, 84, 206), 96, 460), 'butter': (6, (246, 200, 24), 225, 450)}[name]
        for i in range(m): petal(c, c, i * tau / m + r.uniform(-.06, .06), l * r.uniform(.9, 1.04), w, k)
        e = {'daisy': (226, 168, 26), 'corn': (78, 44, 120), 'butter': (214, 156, 18)}[name]; b = 118 if name != 'corn' else 96
        for i in range(260): a = i * 2.4; q = b * np.sqrt(i / 260); s = 13; d.ellipse([c + q * np.cos(a) - s, c + q * np.sin(a) - s, c + q * np.cos(a) + s, c + q * np.sin(a) + s], fill=col(e, .25))
    if name in ('lavender', 'heather', 'lupin', 'bell'):
        k, rows, wide, big = {'lavender': ((132, 98, 190), 15, 95, 46), 'heather': ((184, 92, 158), 22, 120, 38), 'lupin': ((96, 88, 196), 17, 190, 66), 'bell': ((202, 92, 160), 11, 210, 84)}[name]
        d.line([(c, 1010), (c, 60)], fill=(92, 112, 66, 255), width=20)
        for i in range(rows):
            t = i / (rows - 1); y = 60 + 760 * t; w = wide * (.28 + .72 * min(1, t * 2.2)); gap = name == 'lavender' and i in (12, 13)
            if gap: continue
            for j in range(5): x = c + (j - 2) / 2 * w; b = big * r.uniform(.8, 1.15) * (.6 + .4 * min(1, t * 2)); q = tuple(np.array(k) * np.clip(1.18 - .10 * abs(j - 2) - .25 * (1 - t), .6, 1.3)); d.ellipse([x - b * .72, y - b, x + b * .72, y + b * 1.1], fill=col(q, .16)); d.ellipse([x - b * .3, y - b * .6, x + b * .25, y], fill=col(tuple(np.array(q) * 1.22), .1))
        if name == 'heather':
            for i in range(30): y = r.uniform(300, 1000); x = c + r.uniform(-90, 90); d.line([(c, y + 30), (x, y - 20)], fill=(82, 100, 52, 255), width=9)
    if name == 'reed':
        d.line([(c, 1010), (c, 40)], fill=(150, 132, 84, 255), width=16); d.rounded_rectangle([c - 46, 150, c + 46, 700], 46, fill=(104, 66, 36, 255))
        for i in range(900): x, y = c + r.uniform(-42, 42), r.uniform(165, 690); d.line([(x, y), (x + r.uniform(-4, 4), y + 14)], fill=col((122, 80, 46), .3), width=4)
    if name == 'plume':
        d.line([(c, 1010), (c, 200)], fill=(176, 156, 104, 255), width=12)
        for i in range(900): t = r.random(); y = 60 + 720 * t; w = 190 * np.sin(np.pi * min(1, t * .9 + .08)) ** .7; x = c + r.uniform(-1, 1) * w * .4; d.line([(x, y), (x + np.sign(x - c) * r.uniform(20, w * .7 + 20), y - r.uniform(20, 90))], fill=col((224, 206, 164), .14), width=4)
    if name == 'thistle':
        d.line([(c, 1010), (c, 420)], fill=(104, 124, 82, 255), width=26); d.ellipse([c - 130, 330, c + 130, 600], fill=(98, 118, 76, 255))
        for i in range(300): a = r.uniform(-1.1, 1.1); l = r.uniform(230, 340); d.line([(c + 80 * np.sin(a), 390), (c + l * np.sin(a) * .9, 390 - l * np.cos(a))], fill=col((164, 84, 178), .2), width=7)
    if name == 'clover':
        for i in range(3): petal(c, c + 40, -np.pi / 2 + (i - 1) * 2.05, 420, 210, (74, 128, 48), .9)
    if name == 'petal': petal(120, c, 0, 780, 300, (246, 206, 214), .85)
    if name in ('maple', 'beech', 'oak'):
        k = {'maple': (206, 62, 24), 'beech': (204, 138, 40), 'oak': (158, 92, 38)}[name]
        if name == 'maple':
            pts = []
            for i in range(61):
                a = -np.pi / 2 + (i / 60 - .5) * 1.86 * np.pi; lobe = abs(np.sin((i / 60) * np.pi * 5 + 0)) ** .55; q = (210 + 270 * lobe * (1 - .32 * abs(i / 60 - .5) * 2)) * (1 + .07 * np.sin(i * 2.6)); pts.append((c + q * np.cos(a), c + 70 + q * np.sin(a)))
            d.polygon(pts + [(c, c + 140)], fill=col(k))
            for i in range(5): a = -np.pi / 2 + (i - 2) * .72; d.line([(c, c + 130), (c + 400 * np.cos(a), c + 90 + 400 * np.sin(a))], fill=col(tuple(q * .62 for q in k)), width=12)
        else:
            t = np.linspace(0, 1, 60); w = (270 if name == 'beech' else 220) * np.sin(np.pi * t ** .85) ** .75 * (1 if name == 'beech' else 1 + .24 * np.sin(t * 34)); d.polygon([(c + x, 60 + 860 * y) for x, y in zip(np.r_[w, -w[::-1]], np.r_[t, t[::-1]])], fill=col(k))
            d.line([(c, 60), (c, 1010)], fill=col(tuple(q * .66 for q in k)), width=14)
            for i in range(9): y = 160 + i * 82; [d.line([(c, y + 60), (c + s * 200 * np.sin(np.pi * (i + 1) / 11), y - 20)], fill=col(tuple(q * .72 for q in k)), width=8) for s in (-1, 1)]
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)), 'f4') / 255; al = a[..., 3:]; g = r.normal(size=(64, 64)); g = np.asarray(Image.fromarray(g.astype('f4')).resize((n, n), Image.BICUBIC)); rgb = trees.lin(a[..., :3] / np.maximum(al, 1e-3)) * (1 + .10 * g[..., None]) * al; q = np.concatenate([rgb, al], 2).reshape(256, 4, 256, 4, 4).mean((1, 3)); q[..., :3] /= np.maximum(q[..., 3:], 1e-3); return q


def sheet(out):
    from scipy.ndimage import distance_transform_edt
    s = np.zeros((SIZE, SIZE, 4), 'f4'); s[..., :3] = .1
    def lay(t, x, y, w, dark=-1.):
        t = np.asarray(t, 'f4')
        if t.shape[0] != w: t = np.dstack([np.asarray(Image.fromarray(t[..., i]).resize((w, w), Image.LANCZOS)) for i in range(4)])
        c = t[..., :3].copy(); solid = (t[..., 3] > .6) & (t[..., :3].max(-1) > dark)
        if solid.any() and not solid.all(): i = distance_transform_edt(~solid, return_distances=False, return_indices=True); c = c[i[0], i[1]]
        s[y:y + w, x:x + w, :3] = c; s[y:y + w, x:x + w, 3] = t[..., 3]
    for n, (x, y, w) in beds.CELL.items(): lay(list(Scan(n).parts.values())[0][0]['tex'], x, y, w, .025 if 'grass' in n else -1.)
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
    trees.DATA, out = sys.argv[1:3]
    sheet(out + '/wilds.webp'); res = {}
    for k in KINDS:
        for level, end in enumerate(('', '-far', '-thin')): res[k + end], _ = build(k, level).done()
    beds.write(out + '/wilds.glb', res)

"""Date palms for the gulf arena and the planters of the southern venues.

    python3 -I palm.py BARK OUT

BARK is the folder with the photographed palm_bark of Poly Haven (CC0). Every
leaflet of a frond is painted once at a high resolution, on one sheet with the
bark. The crown folds those half fronds over an arching rib. OUT receives
palm.webp and palm.glb: a whole tree and a potted palm, each at two levels.
COLOR_0 is openness to the sky, unused, unused, and freedom in the wind.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from beds import write
from trees import srgb, lin, unit

tau = 2 * np.pi
SIZE = 2048; LONG, WIDE = 3.2, .40       # metres of frond that one strip covers
grid = lambda a, b: np.stack(np.meshgrid(a, b, indexing='ij'), -1)


def strip(seed, dry, short=1.):
    """Half a frond seen from above: the rib along the top edge, tip to the right."""
    k = 3; w, h = SIZE * k, 256 * k; r = np.random.default_rng(seed)
    pic = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(pic); sx, sy = w / LONG, h / WIDE
    n = 88; order = np.linspace(.20, .985, n); order = order + r.uniform(-.003, .003, n)
    for t in order[r.permutation(n)]:
        x = .06 + t * 2.92; reach = (.10 + .41 * np.sin(np.pi * np.clip((t - .08) / 1.0, 0, 1)) ** .62) * r.uniform(.88, 1.08) * short
        a = np.radians(58 - 34 * t + r.normal(0, 4.5)); q = np.linspace(0, 1, 9); bend = r.normal(0, .035) + .02
        cx = x + np.cos(a) * reach * q + bend * reach * q * q * 2; cy = np.sin(a) * reach * q - .3 * bend * reach * q * q
        half = .0125 * (np.sin(np.pi * np.clip(q * .86 + .12, 0, 1)) ** .55) * (1 - q ** 5) * r.uniform(.85, 1.15) + .0008
        nx, ny = -np.sin(a), np.cos(a)
        hue = np.array([86, 104, 58]) * r.uniform(.80, 1.18) + r.normal(0, 4, 3) + np.array([14, 6, -4]) * t
        straw = np.array([170, 142, 92]) * r.uniform(.75, 1.05)
        if dry: hue = straw * r.uniform(.7, 1.)
        tip = r.random() < .16
        for s, gain in ((1, .86), (-1, 1.12)):
            for i in range(8):
                f = q[i]; c = hue * gain * (.72 + .34 * min(1, f * 3)); c = c + (straw - c) * np.clip((f - (.72 if tip else .93)) * 5, 0, 1)
                p = [(cx[i], cy[i]), (cx[i + 1], cy[i + 1]), (cx[i + 1] + s * nx * half[i + 1], cy[i + 1] + s * ny * half[i + 1]), (cx[i] + s * nx * half[i], cy[i] + s * ny * half[i])]
                d.polygon([(u * sx, v * sy) for u, v in p], fill=(*[int(min(255, max(0, z))) for z in c], 255))
        d.line([(u * sx, v * sy) for u, v in zip(cx[:8], cy[:8])], fill=(*[int(min(255, z * 1.42)) for z in hue], 255), width=3)
    # The rib itself, pale and flat above.
    rib = lambda t: (.017 * (1 - t) ** .8 + .003); xs = np.linspace(0, 1, 60)
    d.polygon([(0, 0)] + [(x * 2.95 * sx, rib(x) * sy) for x in xs] + [(2.95 * sx, 0)], fill=(150, 140, 88, 255) if not dry else (150, 122, 82, 255))
    a = np.asarray(pic, 'f4') / 255; a = a.reshape(256, k, SIZE, k, 4); cover = a[..., 3].mean((1, 3)); c = (lin(a[..., :3]) * a[..., 3:]).mean((1, 3)) / np.maximum(cover, 1e-4)[..., None]
    i = distance_transform_edt(cover < .5, return_distances=False, return_indices=True); c = c[i[0], i[1]]
    fine = gaussian_filter(r.normal(size=(256, SIZE)), (1.2, 5)); c = c * (1 + .5 * fine[..., None] / fine.std() * .16)
    return np.dstack([c, cover])


def boots(bark):
    """The cut bases of old fronds, staggered round the stem."""
    n = 1024; b = np.asarray(Image.open(bark + '/palm_bark_Diffuse.jpg').convert('RGB').resize((n, n), Image.LANCZOS), 'f4') / 255; b = lin(b); b *= .155 / b.mean()
    v, u = np.mgrid[0:n, 0:n] / n; high = np.zeros((n, n)); tone = np.ones((n, n)); r = np.random.default_rng(3); fray = gaussian_filter(r.normal(size=(n, n)), (6, 1.5), mode='wrap'); fray /= fray.std()
    for row in range(-1, 6):
        for col in range(-1, 5):
            cx = (col + .5 * (row % 2) + .03 * np.sin(row * 7 + col)) / 4; cy = row / 5; x = (u - cx) * 4; y = (v - cy) * 5   # y grows downwards
            wide = np.clip(.60 - .34 * np.abs(y + .15) ** 1.3, .05, 1); inside = np.clip((wide - np.abs(x + .02 * fray)) * 9, 0, 1) * np.clip((y + .74) * 6, 0, 1) * np.clip((.55 - y) * 5, 0, 1)
            h = inside * (.42 + .58 * np.clip((.55 - y) / 1.2, 0, 1)); cut = np.clip((y + .74) * 12, 0, 1) * np.clip((-.52 - y) * 12, 0, 1) * inside
            m = h > high; high = np.where(m, h, high); tone = np.where(m, 1.05 + .75 * cut + .18 * np.sin(col * 5.1 + row * 3.3), tone)
    c = b * (tone * (.24 + .95 * high ** .8) * (1 + .10 * fray))[..., None] * [1.12, 1., .84]
    return np.dstack([c, np.ones((n, n))]), high


class Mesh:
    def __init__(s): s.P, s.N, s.U, s.C, s.F, s.n = [], [], [], [], [], 0
    def grid(s, p, uv, n, sky, sway):
        a, b = p.shape[:2]; i = np.arange(a * b).reshape(a, b) + s.n
        s.F.append(np.concatenate([np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 3)]))
        s.P.append(p.reshape(-1, 3)); s.N.append(unit(n).reshape(-1, 3)); s.U.append(uv.reshape(-1, 2)); s.C.append(np.stack([np.broadcast_to(sky, (a, b)), np.zeros((a, b)), np.zeros((a, b)), np.broadcast_to(sway, (a, b))], -1).reshape(-1, 4)); s.n += a * b
    def done(s): return dict(p=np.concatenate(s.P), n=np.concatenate(s.N), uv=np.concatenate(s.U), c=np.clip(np.concatenate(s.C), 0, 1), f=np.concatenate(s.F))


def crown(m, foot, count, length, level, r, old=1., slim=1.):
    """New spears stand at the centre, mature fronds arch over, old ones hang."""
    K = [11, 5][level]; turn = r.uniform(0, tau)
    for i in range(count):
        t = i / (count - 1); a = turn + i * 2.39996 + r.normal(0, .1); size = length * r.uniform(.88, 1.08) * (.72 + .28 * min(1, t * 3))
        rise = np.radians(86 - 88 * t ** .85 * old + r.normal(0, 5)); droop = np.radians(38 + 66 * t + r.normal(0, 7)) * old ** .5
        q = np.linspace(0, 1, K + 1); ang = rise - droop * q ** 1.5; step = size / K
        out = np.concatenate([[0], np.cumsum(np.cos((ang[1:] + ang[:-1]) / 2) * step)]); up = np.concatenate([[0], np.cumsum(np.sin((ang[1:] + ang[:-1]) / 2) * step)])
        side = r.normal(0, .10) * q ** 2 * size; D = np.array([np.cos(a), 0, np.sin(a)]); S = np.array([-np.sin(a), 0, np.cos(a)]); Y = np.array([0, 1., 0])
        c = foot + D * (out[:, None] + .05) + Y * up[:, None] + S * side[:, None]; T = np.cos(ang)[:, None] * D + np.sin(ang)[:, None] * Y; U = -np.sin(ang)[:, None] * D + np.cos(ang)[:, None] * Y
        roll = r.normal(0, .25) + r.normal(0, .5) * q; dead = t > .93 and old >= 1; row = 3 if dead else i % 3
        sky = np.clip(.30 + .75 * q - .22 * t, .16, 1); sway = q ** 1.3 * min(1, size / 2.6)
        for layer in range([2, 1][level]):
            fold = np.radians([18, 52][layer] if level == 0 else 32) + .1 * np.sin(q * 9 + i)
            for s in (-1, 1):
                w = WIDE * size / LONG * 1.12 * slim; e = np.linspace(0, 1, [3, 2][level])
                lean = s * roll; X = np.cos(fold + lean)[:, None] * S * s + np.sin(fold + lean)[:, None] * U
                sag = -.16 * (1 + t) * w; p = c[:, None] + X[:, None] * (e[None, :, None] * w) + Y * (e ** 2 * sag)[None, :, None]
                uv = np.stack([np.broadcast_to((q * .985)[:, None], p.shape[:2]), np.broadcast_to((((row + layer) % 3 if row < 3 else 3) + .012 + .975 * e)[None] / 8, p.shape[:2])], -1)
                n = np.cross(T, X) * s; n = n * np.sign(n[:, 1:2] + 1e-6); n = np.broadcast_to((n * .8 + Y * .45 + D * .2)[:, None], p.shape)
                m.grid(p, uv, n, sky[:, None] * (1 - .1 * layer), sway[:, None])
        if level == 0:  # the rib, a tapering three-sided bar
            h = np.linspace(0, 1, 4) * tau + np.pi / 2; w = (.022 * (1 - q) ** 1.2 + .003) * size / 3
            p = c[:, None] - U[:, None] * .006 + (np.cos(h)[None, :, None] * S + np.sin(h)[None, :, None] * U[:, None]) * w[:, None, None] * [1, 1, 1]
            uv = np.stack([np.broadcast_to(q[:, None] * .7, p.shape[:2]), np.full(p.shape[:2], .006 / 8 + row / 8)], -1); m.grid(p, uv, p - c[:, None], sky[:, None], sway[:, None])


def stem(m, base, high, wide, level, relief, rows, r, lean):
    A = [40, 12][level]; H = int(high / [.045, .30][level]); a = np.linspace(0, tau, A + 1); v = np.linspace(0, 1, H + 1); g = grid(v, a)
    px = ((g[..., 1] / tau * 2) % 1 * 1023).astype(int); py = ((1 - (g[..., 0] * rows) % 1) * 1023).astype(int) % 1024; bump = relief[py, px]
    rad = wide * (1 + .55 * (1 - v) ** 7 + .30 * v ** 6) ; R = rad[:, None] + bump * wide * .26; q = v * v
    p = np.stack([R * np.cos(a) + (lean[0] * q)[:, None], np.broadcast_to((base + v * high)[:, None], R.shape), R * np.sin(a) + (lean[1] * q)[:, None]], -1)
    n = np.stack([np.cos(a) * np.ones_like(R), .25 * np.ones_like(R), np.sin(a) * np.ones_like(R)], -1)
    if level == 0:
        du = np.roll(p[:, :-1], -1, 1) - np.roll(p[:, :-1], 1, 1); dv = np.gradient(p[:, :-1], axis=0); k = unit(np.cross(dv, du)); k = np.concatenate([k, k[:, :1]], 1); k *= np.sign((k * n).sum(-1, keepdims=True)); n = .6 * k + .4 * n
    # Leave out the repeat: the sheet is not periodic, so unroll across it once.
    uv = np.stack([.5 * (g[..., 1] / tau * 2 % 1.0001), .5 + .5 * (1 - (g[..., 0] * rows) % 1.0001)], -1)
    for i in range(H):   # a row at a time, so that the picture can start again
        u0 = np.floor(v[i] * rows + 1e-6); vv = 1 - (v[i:i + 2] * rows - u0)
        for lo, hi in ((0, A // 2), (A // 2, A)):
            j = slice(lo, hi + 1); w = np.stack([np.broadcast_to((np.arange(lo, hi + 1) - lo) / (A // 2) * .5, (2, hi - lo + 1)), np.broadcast_to(.5 + .5 * np.clip(vv, 0, 1)[:, None], (2, hi - lo + 1))], -1)
            m.grid(p[i:i + 2, j], w, n[i:i + 2, j], np.clip(1 - .55 * v[i:i + 2, None] ** 5, .3, 1) * (.45 + .55 * bump[i:i + 2, j]), 0)


def tree(level, relief):
    r = np.random.default_rng(12); m = Mesh(); lean = np.array([.22, .10]); stem(m, -.25, 4.55, .17, level, relief, 9, r, lean)
    crown(m, np.array([lean[0], 4.24, lean[1]]), [46, 34][level], 2.9, level, r); return m.done()


def potted(level, relief):
    r = np.random.default_rng(5); m = Mesh(); a = np.linspace(0, tau, [33, 13][level])
    prof = [(.0, .0), (.27, .0), (.30, .03), (.375, .50), (.415, .515), (.42, .60), (.40, .615), (.365, .60), (.36, .555), (0, .57)]
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        R = np.array([r0, r1])[:, None]; p = np.stack([R * np.cos(a), np.broadcast_to(np.array([y0, y1])[:, None], (2, len(a))), R * np.sin(a)], -1); d = np.array([y1 - y0, r0 - r1]); d = d / np.hypot(*d); n = np.stack([np.cos(a) * d[0], np.full_like(a, d[1]), np.sin(a) * d[0]], -1)
        soil = y0 == .555; uv = np.stack([.5 + (.25 if not soil else .375) + np.broadcast_to(np.cos(a) * .10, (2, len(a))), np.broadcast_to((.75 + .1 * np.array([y0, y1]) + .125 * soil)[:, None], (2, len(a)))], -1); m.grid(p, uv, np.broadcast_to(n, p.shape), .35 if r1 < .37 and y0 > .5 else np.array([[.6 + .4 * min(1, y0 * 4)], [.6 + .4 * min(1, y1 * 4)]]), 0)
    for i in range(3):
        o = np.array([.12 * np.cos(i * 2.1), 0, .12 * np.sin(i * 2.1)]); c = Mesh(); stem(c, .45, [.95, .62, .78][i], .042, 1, relief, 3, r, np.array([.05 * np.cos(i * 2.1), .05 * np.sin(i * 2.1)]))
        P, N, U, C, F = c.done().values(); P[:, [0, 2]] += o[[0, 2]]; m.P.append(P); m.N.append(N); m.U.append(U); m.C.append(C); m.F.append(F + m.n); m.n += len(P)
        crown(m, np.array([o[0] * 1.4, .45 + [.95, .62, .78][i] - .03, o[2] * 1.4]), [13, 9][level], [1.45, 1.2, 1.3][i], level, r, .72, 1.05)
    return m.done()


if __name__ == '__main__':
    bark, out = sys.argv[1:3]; s = np.zeros((SIZE, SIZE, 4), 'f4')
    for i in range(3): s[i * 256:(i + 1) * 256] = strip(i + 1, False)
    s[768:1024] = strip(9, True, .8); t, relief = boots(bark); s[1024:, :1024] = t
    v, u = np.mgrid[0:1024, 0:1024] / 1024; r = np.random.default_rng(1); cloud = sum(gaussian_filter(r.normal(size=(1024, 1024)), k, mode='wrap') * k for k in (2, 9, 40)); cloud /= cloud.std()
    pot = np.array([.60, .56, .49]) * (1 + .045 * cloud)[..., None]; soil = np.array([.045, .032, .022]) * (1 + .35 * cloud)[..., None]; s[1024:, 1024:, :3] = np.where((v > .62)[..., None], soil, pot); s[1024:, 1024:, 3] = 1
    Image.fromarray((np.dstack([srgb(np.clip(s[..., :3], 0, 1)), np.clip(s[..., 3], 0, 1)]) * 255 + .5).astype('u1')).save(out + '/palm.webp', quality=86, alpha_quality=85, method=6, exact=True)
    write(out + '/palm.glb', {'date': tree(0, relief), 'date-far': tree(1, relief), 'cane': potted(0, relief), 'cane-far': potted(1, relief)})

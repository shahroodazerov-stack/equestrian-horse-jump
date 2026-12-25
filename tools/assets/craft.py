"""Surfaces for everything the set dresser builds: fences, planters, numbers.

    python3 -I craft.py SOURCES WEAR LEAF OUT_DIR

SOURCES holds the 1K photographs from Poly Haven (NAME_d.jpg, _n, _r, _a) and
ambientCG (NAME/NAME_1K-JPG_Color.jpg and so on), all CC0. WEAR is
public/wear/wear.webp. LEAF is a leaf set of ambientCG for the clipped hedge. Its layer is only
a stand-in: run plants/clipped.py afterwards, which lays modelled box leaves over it.
Out come two sheets of 512 px squares, four in a row in the order of `order`,
because many graphics cards take no picture longer than 8192 px: craft.webp has the colour, craft-n.webp the normal in red and green
and the roughness in blue. The mean of each colour is printed for the table in
web/arena/fences-craft.ts, which paints with colour / mean.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

src, wear, leaf, out = sys.argv[1:5]
N = 512
rng = np.random.default_rng(2612)
order = ['paint', 'wood', 'oak', 'bark', 'brick', 'travertine', 'marble', 'granite', 'sandstone', 'coral', 'plaster', 'clay', 'iron', 'zinc',
         'brass', 'rust', 'canvas', 'wicker', 'reed', 'shingle', 'soil', 'pebble', 'moss', 'glaze', 'hedge', 'wear', 'stone']
photo = {'wood': 'rough_wood', 'oak': 'oak_veneer_01', 'bark': 'pine_bark', 'brick': 'red_brick', 'travertine': 'Travertine003', 'marble': 'Marble012',
         'granite': 'Granite002B', 'sandstone': 'sandstone_cracks', 'coral': 'coral_mud_01', 'plaster': 'white_plaster_02', 'clay': 'clay_plaster',
         'iron': 'blue_metal_plate', 'zinc': 'Metal051A', 'brass': 'Metal048C', 'rust': 'rust_coarse_01', 'canvas': 'rough_linen', 'wicker': 'Wicker008A',
         'reed': 'reed_roof_03', 'shingle': 'WoodSiding013', 'soil': 'farm_soil', 'pebble': 'ganges_river_pebbles', 'moss': 'Moss002', 'stone': 'concrete_wall_008'}
# How much of the slow change across a photograph stays, and its contrast.
calm = {'wood': (.5, 1), 'iron': (.3, .55), 'plaster': (.35, .6), 'clay': (.4, .8), 'stone': (.4, .8), 'canvas': (1, .8), 'travertine': (1, .8), 'brass': (.5, .8), 'reed': (.4, 1), 'soil': (.5, 1), 'sandstone': (.5, .9), 'coral': (.3, .55), 'marble': (.6, .6)}
plain = ('iron', 'canvas', 'zinc', 'plaster', 'stone')

linear = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 1e-9, None) ** (1 / 2.4) - .055)
blur = lambda a, s: gaussian_filter(a, (s, s, 0) if a.ndim == 3 else s, mode='wrap')


def read(name, what):
    for f in ([f'{src}/{name}_{what}.jpg'] if '_' in name else []) + [f"{src}/{name}/{name}_1K-JPG_{ {'d': 'Color', 'n': 'NormalGL', 'r': 'Roughness', 'a': 'AmbientOcclusion', 'o': 'Opacity'}[what]}.jpg"]:
        try:
            im = Image.open(f)
        except FileNotFoundError:
            continue
        a = np.asarray(im.convert('L' if what in 'rao' else 'RGB').resize((N, N), Image.LANCZOS), 'f4') / 255
        return a
    return None


def bumps(h, k):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.dstack([-gx, gy, np.ones_like(h)])
    return n / np.linalg.norm(n, axis=2, keepdims=True) * .5 + .5


def noise(*octaves):
    a = np.zeros((N, N), 'f4')
    for s, k in octaves:
        g = blur(rng.standard_normal((N, N)).astype('f4'), s)
        a += k * g / g.std()
    return a


def own(name):
    w = np.asarray(Image.open(wear).convert('RGB').resize((N, N), Image.LANCZOS), 'f4') / 255
    if name == 'wear':
        return w, w
    if name == 'paint':
        # Brush marks run along U over timber that was sanded, not quite flat.
        g = rng.standard_normal((N, N)).astype('f4')
        g = gaussian_filter(g, (.8, 42), mode='wrap'); g /= g.std()
        h = .5 * g + 1.1 * (w[..., 0] - .5) * 4
        c = np.clip(.80 + .012 * g + .05 * (w[..., 0] - .5) + noise((70, .010)), 0, 1)
        return np.dstack([c, c, c * .99]), np.dstack([bumps(h * .010, 9)[..., :2], np.clip(.40 + .03 * g + .10 * (w[..., 2] - .4), 0, 1)])
    if name == 'glaze':
        # Fired glaze: waves you see in the reflection, pinholes, a few specks.
        h = noise((22, 1), (7, .35)); p = noise((1.2, 1)) > 3.6
        c = np.clip(.86 + noise((30, .012), (3, .006)) - .25 * p, 0, 1)
        return np.dstack([c, c, c * .985]), np.dstack([bumps(h * .02, 9)[..., :2], np.clip(.10 + .02 * noise((12, 1)) + .4 * p, 0, 1)])
    if name == 'hedge':
        # Some thousand small leaves laid over each other, the deep ones dark.
        d = np.asarray(Image.open(f'{leaf}_Color.jpg').convert('RGB'), 'f4') / 255
        o = np.asarray(Image.open(f'{leaf}_Opacity.jpg').convert('L'), 'f4') / 255
        s = d.shape[0] // 3
        cut = [(d[j * s:(j + 1) * s, i * s:(i + 1) * s], o[j * s:(j + 1) * s, i * s:(i + 1) * s]) for j in range(2) for i in range(3)]
        c = np.zeros((N, N, 3), 'f4') + (.012, .018, .008); nn = np.dstack([np.full((N, N), .5), np.full((N, N), .5), np.ones((N, N))]).astype('f4')
        M = 5200
        for k in range(M):
            t = k / M; a, m = cut[rng.integers(6)]
            q = int(rng.uniform(19, 30)); turn = rng.uniform(0, 360)
            im = Image.fromarray((np.dstack([a, m]) * 255).astype('u1'), 'RGBA').resize((int(q * .72), q), Image.LANCZOS).rotate(turn, expand=True, resample=Image.BICUBIC)
            p = np.asarray(im, 'f4') / 255; h, v = p.shape[:2]
            y = (np.arange(h) + rng.integers(N)) % N; x = (np.arange(v) + rng.integers(N)) % N; at = np.ix_(y, x)
            tint = np.array([.62, .80, .42]) * (.16 + .84 * t ** 1.7) * rng.uniform(.75, 1.15)
            # Each leaf is a shallow gutter, tilted its own way.
            yy, xx = np.mgrid[0:h, 0:v]; r = np.radians(turn); across = ((xx - v / 2) * np.cos(r) - (yy - h / 2) * np.sin(r)) / q
            tx, ty = rng.normal(0, .22, 2); nx = .5 + .5 * (tx + 1.0 * across * np.cos(r)); ny = .5 + .5 * (ty + 1.0 * across * np.sin(r))
            m = p[..., 3:4] > .5
            c[at] = np.where(m, linear(p[..., :3]) * tint * 1.5, c[at])
            nn[at] = np.where(m, np.dstack([nx, ny, np.full((h, v), .50)]), nn[at])
        return srgb(c), np.clip(nn, 0, 1)


colour, detail = [], []
for name in order:
    if name in photo:
        d, n, r, a = [read(photo[name], k) for k in 'dnra']
        lin = linear(d); keep, contrast = calm.get(name, (.7, 1))
        m = lin.mean((0, 1)); low = blur(lin, 60); lin = np.clip(lin - (1 - keep) * (low - m), 0, None)
        lin = np.clip(m + contrast * (lin - m), 0, None)
        if a is not None:
            lin *= .35 + .65 * (a / max(1e-3, np.percentile(a, 90))).clip(0, 1)[..., None]
        if name in plain:
            # Takes any paint: grey, and light enough to keep its steps.
            g = lin.mean(2); lin = np.dstack([.5 * g / g.mean()] * 3)
        c = srgb(lin); n = np.dstack([n[..., 0], n[..., 1], r])
    else:
        c, n = own(name)
    c = np.clip(c, 0, 1); m = linear(c).mean((0, 1))
    print(f" {name}:[{', '.join(f'{v:.3f}' for v in m)}],")
    # Bottom row first: a texture array cannot be turned over on its way to the card.
    colour.append(c[::-1]); detail.append(n[::-1])
for parts, f, q in ((colour, 'craft', 80), (detail, 'craft-n', 84)):
    parts = parts + [np.zeros((N, N, 3), 'f4')] * (-len(parts) % 4)
    sheet = np.concatenate([np.concatenate(parts[i:i + 4], 1) for i in range(0, len(parts), 4)])
    Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/{f}.webp', quality=q, method=6)

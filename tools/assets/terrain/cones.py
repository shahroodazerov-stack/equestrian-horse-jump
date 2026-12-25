"""Mountains that close a view, dressed by rule: Mount Asama over Karuizawa, Beinn a' Ghlo over Blair Atholl.

    python3 -I cones.py fetch TILES
    python3 -I cones.py bake TILES OUT [name...]

Heights: Terrain Tiles on AWS (SRTM, GSI and others for Japan, Ordnance Survey and EU-DEM for Scotland). Pictures:
Sentinel-2 cloudless 2016 by EOX, CC BY 4.0, contains modified Copernicus Sentinel data 2016. They only say where
wood ends and bare ground begins. Everything else comes from height, steepness, hollows and the side to the sun.
As in glacier.py the land is laid out in rings as the game sees it, a third of its size, around the middle of the
course. OUT/NAME.webp is reflectance, NAME-form.webp slope and openness, NAME.bin heights and what can be seen."""
import math, os, subprocess, sys
import numpy as np
from PIL import Image
# summit; compass from which it is seen; metres of the game from the middle of the course to the summit; real metres to
# one of the game; height of the plain; what the eye adds; half the view; first ring and last (as in web/wild-peaks.ts)
LANDS = dict(
    asama=dict(at=(36.4064, 138.5231), look=318., reach=2971., scale=3.0, plain=1010., tall=1.34, span=1.05, near=940., far=4300., eyes=520.),
    atholl=dict(at=(56.8390, -3.6890), look=48., reach=2700., scale=3.3, plain=190., tall=1.55, span=1.15, near=940., far=4200., eyes=520.))
Z = 13; CIRC = 40075016.7


def tiles_of(L):
    lat, lon = L['at']; n = 2 ** Z; size = CIRC * math.cos(math.radians(lat)) / n; X = (lon + 180) / 360 * n; Y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n; r = 11500 / size
    return n, size, X, Y, range(int(X - r), int(X + r) + 1), range(int(Y - r), int(Y + r) + 1)


if sys.argv[1] == 'fetch':
    out = sys.argv[2]; os.makedirs(out, exist_ok=True); want = []
    for L in LANDS.values():
        _, _, _, _, xs, ys = tiles_of(L)
        for x in xs:
            for y in ys: want += [(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', f'{out}/dem-{Z}-{x}-{y}.png'), (f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/GoogleMapsCompatible/{Z}/{y}/{x}.jpg', f'{out}/sat-{Z}-{x}-{y}.jpg')]
    want = [(u, p) for u, p in want if not os.path.exists(p)]; print(len(want), 'tiles')
    subprocess.run(['curl', '-s', '-f', '--parallel', '--parallel-max', '8', '--retry', '3', '-m', '60', '-K', '-'], input=''.join(f'url = "{u}"\noutput = "{p}"\n' for u, p in want).encode()); sys.exit()
from scipy.ndimage import gaussian_filter, map_coordinates
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * np.asarray(t)[..., None]
V = lambda *a: np.array(a, 'f4')
rng = np.random.default_rng(11); grid = [rng.random((256, 256)).astype('f4') for _ in range(6)]
def noise(x, y, n=0): return map_coordinates(grid[n], [np.mod(y, 256), np.mod(x, 256)], order=1, mode='grid-wrap')
def cloud(x, y, k, n=0): return .5 * noise(x * k, y * k, n) + .27 * noise(x * k * 2.1 + 9, y * k * 2.1, n) + .15 * noise(x * k * 4.3, y * k * 4.3 + 5, n) + .08 * noise(x * k * 8.9, y * k * 8.9, n)


def bake(name, L, tiles, out, CW=3584, CH=896):
    n, size, X, Y, xs, ys = tiles_of(L); G = size / 256
    dem = np.zeros((len(ys) * 256, len(xs) * 256), 'f4'); sat = np.zeros((*dem.shape, 3), 'f4')
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            a = np.asarray(Image.open(f'{tiles}/dem-{Z}-{x}-{y}.png').convert('RGB'), 'f4'); s = np.s_[j * 256:j * 256 + 256, i * 256:i * 256 + 256]; dem[s] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768; sat[s] = lin(np.asarray(Image.open(f'{tiles}/sat-{Z}-{x}-{y}.jpg').convert('RGB'), 'f4') / 255)
    dem = gaussian_filter(dem, .8); cx, cy = (X - xs[0]) * 256 - .5, (Y - ys[0]) * 256 - .5
    def read(a, e, m): return map_coordinates(a, [cy - m / G, cx + e / G], order=1, mode='nearest')
    q = math.radians(L['look']); K = L['scale']
    def ground(s, t): d = (s - L['reach']) * K; t = t * K; return d * math.sin(q) - t * math.cos(q), d * math.cos(q) + t * math.sin(q)
    def rings(c, r, edge): i = (np.arange(c) + (0 if edge else .5)) / (c - (1 if edge else 0)); j = (np.arange(r) + (0 if edge else .5)) / (r - (1 if edge else 0)); a, d = np.meshgrid((i * 2 - 1) * L['span'], L['near'] * (L['far'] / L['near']) ** j); return d * np.cos(a), d * np.sin(a), d
    def game(s, t): e, m = ground(s, t); d = np.hypot(s, t); a = np.abs(np.arctan2(t, s)) / L['span']; k = ss(L['near'] + 40, L['near'] + 640, d) * ss(1., .72, a); return np.maximum(0, read(dem, e, m) - L['plain']) / K * L['tall'] * k - 26 * (1 - ss(L['near'], L['near'] + 420, d) * ss(1., .8, a))
    s, t, d = rings(CW, CH, False); e, m = ground(s, t); z = read(dem, e, m); g = 16.
    hx = (read(dem, e + g, m) - read(dem, e - g, m)) / (2 * g); hy = (read(dem, e, m + g) - read(dem, e, m - g)) / (2 * g); steep = np.hypot(hx, hy)
    hollow = [read(gaussian_filter(dem, k / G), e, m) - z for k in (32, 80, 220)]; north = -(hy * .87 - hx * .5) / np.maximum(steep, .05)
    c = np.stack([read(sat[..., k], e, m) for k in range(3)], -1); green = (c[..., 1] - c[..., 0]) / (c[..., 1] + c[..., 0] + 1e-3); lum = c @ V(.3, .6, .1); grain = np.clip(lum / (gaussian_filter(lum, (5, 7)) + .004), .6, 1.6)
    big, mid, small, fleck = cloud(e, m, 1 / 900., 0), cloud(e, m, 1 / 260., 1), cloud(e, m, 1 / 60., 2), cloud(e, m, 1 / 17., 3); crown = noise(e / 11., m / 11., 0) * .5 + noise(e / 6.3 + 7, m / 6.3, 1) * .5
    print(name, 'green', np.percentile(green, [5, 25, 50, 75, 95]).round(3), 'highest', z.max().round(), 'steep', np.percentile(steep, [50, 90, 99]).round(2))
    # Runs that water and snow have cut follow the line of fall: turn the noise with the slope around the summit.
    turn = np.arctan2(m, e); far = np.hypot(e, m); run = .55 * noise(turn * 46 + 3, far / 900., 4) + .30 * noise(turn * 101, far / 520. + 9, 5) + .15 * noise(turn * 233 + 7, far / 260., 2)
    if name == 'asama':
        # Ash and slag, brown and purple, redder at the rim, paler where stones have run. Below 2,050 m the larches begin, first single, then closed.
        ash = mix(V(.098, .074, .066), V(.150, .104, .092), ss(.25, .75, run)); ash = mix(ash, V(.165, .082, .066), .75 * ss(.50, .72, big + .25 * (run - .5)) * ss(1900, 2350, z)); ash = mix(ash, V(.060, .050, .052), .8 * ss(1.5, 7, hollow[0] + 3 * (run - .5)))
        ash = mix(ash, V(.185, .158, .138), .6 * ss(.62, .80, noise(turn * 71 + 5, far / 1500., 1)) * ss(.35, .55, steep))
        rock = mix(V(.070, .062, .060), V(.150, .130, .118), small); ash = mix(ash, rock, ss(.85, 1.15, steep + .3 * (small - .5)))
        line = 1980 + 210 * (mid - .5) + 170 * (small - .5) - 120 * ss(0, 9, hollow[1]) + 60 * north; cover = ss(150, -170, z - line + 240 * (fleck - .5)) * (1 - ss(.95, 1.25, steep))
        heath = mix(V(.100, .080, .042), V(.080, .084, .036), mid); ash = mix(ash, heath, .75 * ss(260, 20, z - line) * (1 - ss(.7, 1., steep)))
        larch = mix(V(.046, .056, .024), V(.098, .118, .042), np.clip(crown * 1.2 - .1, 0, 1)); larch = mix(larch, V(.078, .116, .036), .75 * ss(1700, 1250, z + 160 * (mid - .5))); fir = mix(V(.014, .024, .014), V(.032, .050, .024), crown)
        wood = mix(larch, fir, ss(.50, .62, cloud(e, m, 1 / 420., 5) + .12 * north)); col = mix(ash, wood, cover)
        # April: snow lies in the runs, in long white strokes down the cone, broader on the side away from the sun.
        wander = turn + .035 * (mid - .5) + .012 * (small - .5); stroke = .58 * noise(wander * 62 + 4, far / 1300., 3) + .42 * noise(wander * 170, far / 700. + 5, 0)
        rest = 1.9 * (stroke - .5) + hollow[0] / 7 + hollow[1] / 26 + .30 * north + (z - 2330) / 620 + .35 * (fleck - .5) + .3 * (small - .5); snow = ss(.10, .26, rest) * ss(1850, 2060, z + 260 * (stroke - .5)) * (1 - .95 * cover)
        col = mix(col, V(.60, .62, .635) * (.92 + .12 * fleck)[..., None], snow)
    else:
        # Heather after its flower: mauve brown on dry ribs, burnt strips of all ages, bents and moss in the wet, grey scree under the tops.
        heath = mix(V(.056, .036, .030), V(.118, .070, .066), ss(.2, .8, mid + .35 * (small - .5))); burnt = noise(e / 150. + 1.6 * noise(e / 420., m / 420., 3), m / 330. + 1.2 * noise(e / 380. + 7, m / 380., 2), 4); heath = mix(heath, V(.128, .100, .060), .55 * ss(.70, .76, burnt) * ss(860, 640, z)); heath = mix(heath, V(.040, .028, .024), .55 * ss(.24, .19, burnt) * ss(860, 640, z))
        bent = mix(V(.112, .100, .044), V(.076, .090, .034), mid); wet = ss(-.5, 3.5, hollow[0] + .3 * hollow[1] + 3 * (small - .5)); col = mix(heath, bent, np.clip(wet * .9 + ss(.12, .04, steep) * .5, 0, 1)); col = mix(col, bent * 1.15, .55 * ss(420, 260, z))
        stony = np.zeros_like(z)
        # Stones run the way water does: a grain of noise drawn out along the line of fall.
        gx, gy = gaussian_filter(np.gradient(dem, axis=1) / G, 1.5), gaussian_filter(-np.gradient(dem, axis=0) / G, 1.5)
        for way in (-1, 1):
            u, w = e.copy(), m.copy()
            for k in range(9):
                a, b = read(gx, u, w), read(gy, u, w); l = np.hypot(a, b) + .02; stony += (.6 * noise(u / 17., w / 17., 4) + .4 * noise(u / 41., w / 41., 5)) / 18; u += way * 15 * a / l; w += way * 15 * b / l
        stony = np.clip(.5 + (stony - .5) * 2.6, 0, 1); scree = mix(V(.098, .092, .088), V(.182, .172, .160), ss(.3, .75, stony)); col = mix(col, scree, .9 * ss(.62, .80, .75 * stony + .35 * mid + (z - 820) / 1000) * ss(.26, .46, steep)); col = mix(col, V(.128, .118, .088), .7 * ss(900, 1040, z + 120 * (small - .5)))
        burn = ss(5.5, 9.5, hollow[0] + .35 * hollow[1]); col = mix(col, V(.050, .046, .036), .75 * burn); col = mix(col, V(.42, .43, .43), .8 * ss(.80, .86, noise(turn * 160, far / 700., 1)) * ss(8.5, 11, hollow[0] + .35 * hollow[1]))
        pine = ss(.58, .66, cloud(e, m, 1 / 520., 5) + (330 - z) / 900) * ss(480, 380, z); col = mix(col, mix(V(.014, .022, .014), V(.034, .046, .022), crown), pine)
    col *= (1 + .45 * (grain - 1))[..., None]
    open_ = np.ones_like(z)
    for k in range(8):
        a = k * math.pi / 4 + .2; rise = np.zeros_like(z)
        for o in (35, 80, 170, 360, 750): rise = np.maximum(rise, (read(dem, e + o * math.sin(a), m + o * math.cos(a)) - z) / o)
        open_ -= rise / np.sqrt(1 + rise ** 2) / 8
    open_ *= 1 - .35 * np.clip(hollow[0] / 9, 0, 1)
    os.makedirs(out, exist_ok=True); Image.fromarray((srgb(np.clip(col, .004, .8)) * 255 + .5).astype('u1')).save(f'{out}/{name}-near.webp', quality=84, method=6)
    FW, FH = CW // 2, CH // 2; s2, t2, _ = rings(FW, FH, False); g = 5.; hs = (game(s2 + g, t2) - game(s2 - g, t2)) / (2 * g); ht = (game(s2, t2 + g) - game(s2, t2 - g)) / (2 * g); l = np.sqrt(1 + hs ** 2 + ht ** 2)
    form = np.stack([-hs / l * .5 + .5, -ht / l * .5 + .5, open_[1::2, 1::2]], -1); Image.fromarray((np.clip(form, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/{name}-near-form.webp', quality=90, method=6)
    MW, MH = 225, 81; s3, t3, _ = rings(MW, MH, True); h3 = game(s3, t3); view = np.zeros(h3.shape, bool)
    for k in range(9):
        r = 0 if k == 8 else L['eyes']; a, o = r * math.cos(k * math.pi / 4), r * math.sin(k * math.pi / 4); free = h3 > -20
        for u in np.linspace(.03, .97, 80): x, y = s3 + (a - s3) * u, t3 + (o - t3) * u; on = np.hypot(x, y) > L['near']; free &= ~on | (h3 + 4 + (5 - h3 - 4) * u > game(np.where(on, x, L['near']), np.where(on, y, 0)) - 2)
        view |= free
    v = view.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): v |= np.roll(np.roll(view, dy, 0), dx, 1)
    v[:, [0, -1]] = False; raw = np.clip((h3 + 40) * 64, 0, 65535).astype('<u2'); raw = (raw & 0xfffe) | v.astype('<u2'); open(f'{out}/{name}-near.bin', 'wb').write(np.array([MW, MH], '<u2').tobytes() + raw.tobytes())
    print('triangles', 2 * int((v[1:, 1:] | v[:-1, 1:] | v[1:, :-1] | v[:-1, :-1]).sum()), 'highest', h3.max().round(), 'at', np.degrees(math.atan(h3.max() / L['reach'])).round(1), 'degrees')
    return col, form, h3, s3, t3


if __name__ == '__main__':
    for name in sys.argv[4:] or LANDS: bake(name, LANDS[name], *sys.argv[2:4])

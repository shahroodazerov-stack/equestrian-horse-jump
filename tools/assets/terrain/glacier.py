"""The mountains beyond the falls of Montana: the head of Lake McDonald in Glacier National Park.

    python3 -I glacier.py fetch TILES            elevation and aerial pictures, 60 MB
    python3 -I glacier.py bake TILES OUT

Elevation: Terrain Tiles on AWS (USGS 3DEP). Pictures: NAIP, U.S. Department of Agriculture, public domain.
The land is laid out as the game sees it, a third of its size, in rings around the lip of the falls: a column for
every direction, rows that lie closer together near by. The pictures were taken in late summer after two fires.
What stands on a slope is read from them, then the slope is dressed for June: closed fir forest, green avalanche
chutes, snow in the gullies and below the north faces. OUT/glacier.webp is reflectance, glacier-form.webp the
slope along and across the valley and how open a place lies, glacier.bin the heights and what can be seen of them.
After that `npx tsx tools/assets/terrain/around.ts write` rides the whole course past them and lets the ends sink."""
import math, os, subprocess, sys
import numpy as np
from PIL import Image
LAT, LON = 48.612, -113.885          # middle of the survey
LIP, BEARING, SCALE = (420., 200.), 11., 3.05   # metres east and north of it, compass of the valley, real metres to one of the game
WATER, TALL = 961., 1.26             # the lake, and what the eye adds to a height it looks up at
SPAN, NEAR, FAR = 1.42, 560., 3500.  # must agree with web/wild-peaks.ts
R = 20037508.342789244
X = LON / 180 * R; Y = math.log(math.tan(math.pi / 4 + math.radians(LAT) / 2)) * 6378137; K = 1 / math.cos(math.radians(LAT))
WEST, EAST, SOUTH, NORTH = -11500., 11500., -5000., 11500.
Z = 14; TILE = 2 * R / 2 ** Z; NX, NY, W, H = 3, 2, 6600, 4736


def fetch(tiles):
    want = []; os.makedirs(tiles, exist_ok=True); x0, x1, y0, y1 = X + WEST * K, X + EAST * K, Y + SOUTH * K, Y + NORTH * K
    for x in range(int((x0 + R) / TILE), int((x1 + R) / TILE) + 1):
        for y in range(int((R - y1) / TILE), int((R - y0) / TILE) + 1): want.append((f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', f'{tiles}/dem-{x}-{y}.png'))
    for i in range(NX):
        for j in range(NY):
            a, b = x0 + (x1 - x0) * i / NX, x0 + (x1 - x0) * (i + 1) / NX; c, d = y0 + (y1 - y0) * j / NY, y0 + (y1 - y0) * (j + 1) / NY
            for name, w, h, bands in (('rgb', W // NX, H // NY, '0,1,2'), ('nir', W // NX // 2, H // NY // 2, '3,3,3')):
                want.append((f'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox={a},{c},{b},{d}&bboxSR=3857&imageSR=3857&size={w},{h}&format=png24&bandIds={bands}&f=image', f'{tiles}/{name}-{i}-{j}.png'))
    want = [(u, p) for u, p in want if not (os.path.exists(p) and os.path.getsize(p) > 5000)]; print(len(want), 'files')
    subprocess.run(['curl', '-s', '-f', '--parallel', '--parallel-max', '8', '--retry', '3', '-m', '200', '-K', '-'], input=''.join(f'url = "{u}"\noutput = "{p}"\n' for u, p in want).encode())


if sys.argv[1] == 'fetch': fetch(sys.argv[2]); sys.exit()
from numba import njit, prange
from scipy.ndimage import gaussian_filter, map_coordinates
tiles, out = sys.argv[2:4]
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * (t[..., None] if {np.ndim(a), np.ndim(b)} & {1, 3} else t)
rng = np.random.default_rng(7)
grid = [rng.random((256, 256)).astype('f4') for _ in range(6)]
def noise(x, y, n=0): return map_coordinates(grid[n], [np.mod(y, 256), np.mod(x, 256)], order=1, mode='grid-wrap')
def cloud(x, y, k, n=0): return .5 * noise(x * k, y * k, n) + .27 * noise(x * k * 2.1 + 9, y * k * 2.1, n) + .15 * noise(x * k * 4.3, y * k * 4.3 + 5, n) + .08 * noise(x * k * 8.9, y * k * 8.9, n)

# The survey as one sheet, in metres east and north of its middle.
xs = range(int((X + WEST * K + R) / TILE), int((X + EAST * K + R) / TILE) + 1); ys = range(int((R - Y - NORTH * K) / TILE), int((R - Y - SOUTH * K) / TILE) + 1)
dem = np.zeros((len(ys) * 256, len(xs) * 256), 'f4')
for i, x in enumerate(xs):
    for j, y in enumerate(ys): a = np.asarray(Image.open(f'{tiles}/dem-{x}-{y}.png').convert('RGB'), 'f4'); dem[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
G = TILE / 256 / K; ox = (xs[0] * TILE - R - X) / K; oy = (R - ys[0] * TILE - Y) / K
dem = gaussian_filter(dem, 1.0)
def height(e, n, a=dem, order=1): return map_coordinates(a, [(oy - n) / G - .5, (e - ox) / G - .5], order=order, mode='nearest')
photo = np.zeros((H, W, 3), 'f4'); near = np.zeros((H // 2, W // 2), 'f4')
for i in range(NX):
    for j in range(NY):
        photo[(NY - 1 - j) * H // NY:(NY - j) * H // NY, i * W // NX:(i + 1) * W // NX] = np.asarray(Image.open(f'{tiles}/rgb-{i}-{j}.png').convert('RGB'), 'f4') / 255
        near[(NY - 1 - j) * H // NY // 2:(NY - j) * H // NY // 2, i * W // NX // 2:(i + 1) * W // NX // 2] = np.asarray(Image.open(f'{tiles}/nir-{i}-{j}.png').convert('RGB'), 'f4')[..., 0] / 255
def seen(e, n, a): k = a.shape[1] / (EAST - WEST); at = [(NORTH - n) * k - .5, (e - WEST) * k - .5]; return np.stack([map_coordinates(a[..., c], at, order=1, mode='nearest') for c in range(3)], -1) if a.ndim == 3 else map_coordinates(a, at, order=1, mode='nearest')

b = math.radians(BEARING)      # s runs up the valley, t to the left, as in web/wild-peaks.ts
def ground(s, t): t = -t; return LIP[0] + SCALE * (s * math.sin(b) + t * math.cos(b)), LIP[1] + SCALE * (s * math.cos(b) - t * math.sin(b))
def rings(cols, rows, edge): i = (np.arange(cols) + (0 if edge else .5)) / (cols - (1 if edge else 0)); j = (np.arange(rows) + (0 if edge else .5)) / (rows - (1 if edge else 0)); a, d = np.meshgrid((i * 2 - 1) * SPAN, NEAR * (FAR / NEAR) ** j); return d * np.cos(a), d * np.sin(a), d
# Behind the falls the ground begins below the meadow and rises to meet the survey.
def game(s, t, order=1): e, n = ground(s, t); d = np.hypot(s, t); return (height(e, n, order=order) - WATER) / SCALE * TALL * ss(420, 900, d) - 24 * (1 - ss(560, 980, d))

CW, CH = 4096, 1024
s, t, d = rings(CW, CH, False); e, n = ground(s, t); z = height(e, n)
g = 14.; hx = (height(e + g, n) - height(e - g, n)) / (2 * g); hy = (height(e, n + g) - height(e, n - g)) / (2 * g); steep = np.hypot(hx, hy); up = 1 / np.sqrt(1 + steep ** 2)
wide = [gaussian_filter(dem, k / G) for k in (28, 75, 210)]; hollow = [height(e, n, w) - z for w in wide]      # above zero in a gully, below on a rib
facing = -(hy * .87 - hx * .5) / np.maximum(steep, .05)          # one where a slope looks north north-east
face = ss(.0, 1., -facing * .5 + .5)
c = lin(seen(e, n, photo)); ir = lin(seen(e, n, near)); L = c @ np.array([.3, .6, .1]); green = (ir - c[..., 0]) / (ir + c[..., 0] + 1e-3)
# Take the light of that morning out again.
az, el = math.radians(128), math.radians(40); sun = np.array([math.cos(el) * math.sin(az), math.cos(el) * math.cos(az), math.sin(el)])
cos = np.maximum(0, (-hx * sun[0] - hy * sun[1] + sun[2]) * up); shut = np.ones_like(z)
for k in np.geomspace(40, 2600, 26): shut = np.minimum(shut, np.clip(.5 + (z + 6 + k * math.tan(el) - height(e + k * math.sin(az), n + k * math.cos(az))) / (k * .06 + 6), 0, 1))
light = .16 + .95 * cos * shut; flat = L / light; mean = lambda a, k: gaussian_filter(a, (k * .7, k)); grain = np.clip(L / (mean(L, 7) + .004), .45, 1.9)
A = e, n
big, mid, small, fleck = cloud(*A, 1 / 900., 0), cloud(*A, 1 / 260., 1), cloud(*A, 1 / 60., 2), cloud(*A, 1 / 17., 3)
# What grows. In a chute the snow breaks every trunk: alder and grass, light green, always along the line of fall.
line = 1880 + 260 * (big - .5) + 190 * (mid - .5) + 120 * (small - .5) - 90 * np.clip(hollow[1] / 12, -1, 1) - 60 * facing
bush = ss(.20, .42, green) * ss(.034, .060, flat); chute = np.maximum(bush * ss(1120, 1300, z), ss(3.0, 9.0, hollow[0] + .35 * hollow[1] + 5 * (small - .5)) * ss(.42, .62, steep) * ss(1250, 1450, z + 160 * (mid - .5)))
chute = np.clip(chute * ss(1080, 1240, z), 0, 1)
cliff = ss(.95, 1.35, steep + .30 * (small - .5)); bare = ss(.055, .10, flat) * (1 - ss(.22, .36, green)) * ss(1500, 1750, z + 200 * (small - .5))
trees = ss(120, -130, z - line + 230 * (fleck - .5)) * (1 - cliff) * (1 - .96 * ss(.35, .65, chute + .5 * (fleck - .5))) * (1 - .9 * bare)
trees = np.clip(trees + .8 * ss(.62, .74, cloud(*A, 1 / 22., 4)) * ss(330, 40, z - line) * (1 - cliff) * (1 - chute), 0, 1)      # single firs above the wood
grass = ss(.12, .34, green) * ss(300, 80, z - line - 200) * (1 - cliff)
print('green', np.percentile(green, [5, 25, 50, 75, 95]).round(2), 'flat', np.percentile(flat, [5, 25, 50, 75, 95]).round(3), 'steep', np.percentile(steep, [50, 75, 95, 99]).round(2))
# Beds of mud and lime laid flat in an old sea and tilted since: dark, pale, now and then red or green.
bed = z + .13 * e + .05 * n + 26 * (big - .5) + 9 * (small - .5); band = lambda k, o: .5 + .5 * np.sin(bed / k + o)
layers = .42 * band(17., 0) * band(6.1, 1.3) + .30 * noise(bed / 23., np.full_like(bed, 3.3), 4) + .28 * noise(bed / 7., np.full_like(bed, 9.3), 5)
tone = c / (mean(L, 3)[..., None] + .004); tone = tone / np.maximum(tone @ np.array([.3, .6, .1]), .2)[..., None]; tone = mix(np.ones(3), np.clip(tone, .55, 1.6), np.full_like(z, .55)); tone[..., 1] *= mix(1., .955, ss(.1, .3, green))
red = ss(.55, .72, noise(bed / 95., np.full_like(bed, 21.7), 2) + .25 * (big - .5)); lime = ss(.60, .75, noise(bed / 70., np.full_like(bed, 51.7), 3))
rock = (.070 + .215 * layers + .06 * (small - .5))[..., None] * np.array([1.05, 1., .93]) * tone
rock = rock * mix(np.ones(3), np.array([1.24, .90, .78]), red * .55) * mix(np.ones(3), np.array([1.22, 1.20, 1.12]), lime * .8)
scree = (.125 + .10 * (mid - .3) + .05 * (fleck - .5))[..., None] * np.array([1.06, 1., .92]) * mix(np.ones(3), np.array([1.15, .93, .84]), red * .35)
col = mix(scree, rock, ss(.48, .78, steep + .25 * (small - .5)))
meadow = mix(np.array([.105, .122, .045]), np.array([.066, .100, .028]), ss(.2, .45, green)) * (.72 + .6 * fleck)[..., None]
col = mix(col, meadow, np.clip(np.maximum(grass, chute * ss(2150, 1750, z)), 0, 1) * (1 - .8 * cliff))
crown = noise(e / 11., n / 11., 0) * .5 + noise(e / 6.3 + 7, n / 6.3, 1) * .5
old = ss(.35, .65, cloud(*A, 1 / 420., 5)); wood = mix(np.array([.014, .026, .014]), np.array([.034, .056, .022]), np.clip(crown * 1.15 - .1 + .35 * (mid - .5), 0, 1)) * mix(np.ones(3), np.array([1.35, 1.22, .85]), old * .55)
col = mix(col, wood, trees)
# June: what the avalanches brought down, what the wind drove behind a crest, what the sun never finds.
rest = hollow[0] / 4.2 + hollow[1] / 13 + .6 * hollow[2] / 60 + .62 * facing * ss(.25, .6, steep) + (z - 2070) / 260 + 1.5 * (small - .5) + 1.3 * (mid - .5) + .5 * (fleck - .5) - 1.15 * ss(.95, 1.5, steep) + .5 * ss(.35, .12, steep) * ss(2000, 2300, z)
snow = ss(.92, 1.12, rest) * ss(1500, 1800, z + 260 * np.clip(hollow[0] / 9, -1, 1)) * (1 - .97 * ss(.25, .6, trees))
shed = snow * ss(1.1, 1.35, steep); snow = snow * (1 - .75 * shed)
# Its edge melts grey and thin, last year's dust lies on it in pale runs.
old_ = np.array([.50, .505, .51]); new = np.array([.66, .685, .71]); col = mix(col, mix(old_, new, ss(1.0, 2.0, rest) * (.6 + .4 * small)) * (.90 + .14 * fleck)[..., None], snow)
col *= (mix(1., np.clip(grain, .6, 1.5), .75 * (1 - snow)) * mix(1., np.clip(grain, .5, 1.7), .35 * trees))[..., None]
# How much sky a place sees.
open_ = np.ones_like(z)
for q in range(8):
    a = q * math.pi / 4 + .2; rise = np.zeros_like(z)
    for k in (30, 70, 150, 320, 700): rise = np.maximum(rise, (height(e + k * math.sin(a), n + k * math.cos(a)) - z) / k)
    open_ -= (rise / np.sqrt(1 + rise ** 2)) / 8
open_ *= 1 - .32 * np.clip(hollow[0] / 10, 0, 1); col = np.clip(col * mix(1., .55, np.clip(hollow[0] / 14, 0, 1) * (1 - snow))[..., None], .004, .8)
os.makedirs(out, exist_ok=True); Image.fromarray((srgb(col) * 255 + .5).astype('u1')).save(f'{out}/glacier.webp', quality=88, method=6)
FW, FH = 2048, 512; s2, t2, d2 = rings(FW, FH, False); g = 5.; hs = (game(s2 + g, t2) - game(s2 - g, t2)) / (2 * g); ht = (game(s2, t2 + g) - game(s2, t2 - g)) / (2 * g); l = np.sqrt(1 + hs ** 2 + ht ** 2)
form = np.stack([-hs / l * .5 + .5, -ht / l * .5 + .5, map_coordinates(open_, [np.linspace(0, CH - 1, FH)[:, None].repeat(FW, 1), np.linspace(0, CW - 1, FW)[None].repeat(FH, 0)], order=1)], -1)
Image.fromarray((np.clip(form, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/glacier-form.webp', quality=93, method=6)
MW, MH = 321, 113; s3, t3, d3 = rings(MW, MH, True); h3 = game(s3, t3, 1)
# Seen from anywhere on the course: a ray from each point to six places on it.
eyes = [(-347, 428, 5), (101, 270, 8), (-40, -250, 4), (-630, -290, 6), (-460, 40, 4), (-650, 365, 8), (-130, 0, 30)]; view = np.zeros(h3.shape, bool)
for (a, o, y) in eyes:
    free = np.ones(h3.shape, bool)
    for k in np.linspace(.03, .97, 90): p, q = s3 + (a - s3) * k, t3 + (o - t3) * k; m = np.hypot(p, q) > NEAR; free &= ~m | (h3 + 3 + (y - h3 - 3) * k > game(np.where(m, p, NEAR), np.where(m, q, 0)) - 1.5)
    view |= free
v = view.copy()
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1): v |= np.roll(np.roll(view, dy, 0), dx, 1)
raw = np.clip((h3 + 40) * 64, 0, 65535).astype('<u2'); raw = (raw & 0xfffe) | v.astype('<u2'); open(f'{out}/glacier.bin', 'wb').write(np.array([MW, MH], '<u2').tobytes() + raw.tobytes())
print('triangles', 2 * int((v[1:, 1:] | v[:-1, 1:] | v[1:, :-1] | v[:-1, :-1]).sum()), 'of', 2 * (MW - 1) * (MH - 1), 'highest', h3.max().round())

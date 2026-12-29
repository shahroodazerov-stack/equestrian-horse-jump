"""The skin of an old cypress, one square that repeats: tuft beside tuft, each a fan of plumes, and the dark
between them. It lies on the body that stands behind the tufts of cypress4 to cypress7 (`shade` in grow.py), where nobody sees in.

  python3 thatch.py SHEET OUT.webp      SHEET is the sheet of single plumes that grow.py draws for cypress2 (cupressus-autumn.webp, its relief beside it)

Everything comes out of those own sheets: no photograph, no scan."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

N, SIDE = 1024, 2.4                                                                 # pixels while painting, metres that they cover
r = np.random.default_rng(41); px = N / SIDE
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - .055)
art = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype('f4') / 255; rel = np.asarray(Image.open(sys.argv[1].replace('.webp', '-n.webp')).convert('RGB')).astype('f4') / 255
C = art.shape[1] // 4; cells = [(np.dstack([lin(art[j * C:j * C + C, i * C:i * C + C, :3]), art[j * C:j * C + C, i * C:i * C + C, 3:]]), rel[j * C:j * C + C, i * C:i * C + C, 2]) for j in range(4) for i in range(4)]
# Tufts: domes on a loose grid that closes on itself, taller than wide. Of each the plumes fan out, those in its middle stand highest.
m = 6; gx, gy = np.meshgrid(np.arange(m), np.arange(m)); tufts = np.stack([(gx + .5 * (gy % 2) + r.uniform(-.34, .34, gx.shape)) / m, (gy + r.uniform(-.34, .34, gx.shape)) / m], -1).reshape(-1, 2) * SIDE
wide = r.uniform(.15, .27, len(tufts)); tall = wide * r.uniform(1.0, 1.5, len(tufts)); out = r.uniform(.16, .34, len(tufts)); tint = r.uniform(.80, 1.20, len(tufts)); warm = r.uniform(-.3, .8, len(tufts))
wrap = lambda d: (d + SIDE / 2) % SIDE - SIDE / 2
def dome(p):
    d = wrap(p[:, None] - tufts[None]); q = (d[..., 0] / wide) ** 2 + (d[..., 1] / tall) ** 2; h = out * np.sqrt(np.clip(1 - q, 0, 1)) - .10 * np.clip(q - 1, 0, 3); k = h.argmax(1); i = np.arange(len(p)); return h[i, k], k, d[i, k]
Z = np.full((N, N), -9., 'f4'); RGB = np.zeros((N, N, 3), 'f4')
n = 2100; at = r.random((n, 2)) * SIDE; h, k, d = dome(at)
for i in np.argsort(h):
    size = r.uniform(.17, .30) * (1.1 if h[i] < 0 else 1); fan = d[i] / np.array([wide[k[i]], tall[k[i]]]); way = np.array([fan[0] * 1.1, 1.0 + fan[1] * .75]) + r.normal(size=2) * .28; ang = np.arctan2(way[0], way[1])
    rgba, deep = cells[r.integers(16)]; s = max(8, int(round(size * px / .80))); turn = lambda a, mode: np.asarray(Image.fromarray(a, mode).resize((s, s), Image.LANCZOS).rotate(-np.degrees(ang), Image.BICUBIC, expand=True)).astype('f4') / 255
    im = turn((np.clip(np.dstack([srgb(rgba[..., :3]), rgba[..., 3:]]), 0, 1) * 255).astype('u1'), 'RGBA'); b = turn((deep * 255).astype('u1'), 'L')
    H, W = im.shape[:2]; x = int(at[i, 0] * px) - W // 2; y = N - int(at[i, 1] * px) - H // 2; X = (np.arange(W) + x) % N; Y = (np.arange(H) + y) % N
    yy, xx = np.mgrid[0:H, 0:W]; along = ((xx - W / 2) * np.sin(ang) - (yy - H / 2) * np.cos(ang)) / px                   # metres from the middle towards the tip
    z = h[i] + along * .42 + (b - .5) * .05 + r.normal() * .012; J, I = np.nonzero((im[..., 3] > .45) & (z > Z[np.ix_(Y, X)]))
    own = tint[k[i]] * r.uniform(.80, 1.20) * (.86 + 1.1 * np.clip(along[J, I] / size + .3, 0, .6)); Z[Y[J], X[I]] = z[J, I]; RGB[Y[J], X[I]] = lin(im[J, I, :3]) * own[:, None] * np.array([1 + .16 * warm[k[i]], 1, 1 - .14 * warm[k[i]]])
Z = np.where(Z < -8, Z[Z > -8].min(), Z)
# How much of the sky each spot sees: what stands higher round about, at the width of a twig, of a plume and of a tuft.
sky = np.ones((N, N), 'f4')
for s, w in ((.010, 16.), (.035, 9.), (.11, 6.4)): sky *= np.clip(1.10 - w * np.clip(gaussian_filter(Z, s * px, mode='wrap') - Z, 0, None), .06, 1)
RGB *= (sky ** 1.15)[..., None]; small = RGB.reshape(N // 2, 2, N // 2, 2, 3).mean((1, 3)); print('mean', small.mean((0, 1)).round(4), 'quarter to nine tenths', np.quantile(small[..., 1], (.05, .25, .5, .75, .9)).round(4))
small *= .115 / np.quantile(small[..., 1], .9); Image.fromarray((np.clip(srgb(small), 0, 1) * 255 + .5).astype('u1')).save(sys.argv[2], quality=86, method=6)

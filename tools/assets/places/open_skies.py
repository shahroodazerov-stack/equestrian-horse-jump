"""Skies photographed over open country, with the land taken out.

    python3 open_skies.py ID NAME SRC.hdr public/sky [mirror] [clouds=.93] [low=1.3] [tint=1,1,1] [sat=1] [q=96] [sun=30]

skies.py takes Poly Haven's "pure sky" panoramas. There are few of them, and so one bank of cumulus stood over five
shows. A panorama with a level horizon does as well: whatever stands above the horizon is found column by column (darker
than the sky over it, or without blue), and the air right above it is drawn down to the ground. Trees and stands of the
ring hide that strip. Writes the plate (4096 x 1024, the whole hemisphere) and the sharp lowest third for the dome alone
(8192 x 768, see fine.py), both with the sun at the first column and its disc taken out.

`clouds` for banks of cumulus down to the horizon: land is then what is less blue than this share of its red or green.

`low` is how many degrees over the horizon are always filled (hills far off), `tint` a white balance, `sat` how much of its
colour the sky keeps: these were developed far bluer than a camera beside a ring sees it.

`q` is how fine the file is packed. A thin veil has soft tones only: at 88 it fell into flat squares, seen beside a flag.
    47 pansy_shell_bank sat=.75 low=2.6 q=96        51 horn-koppe_spring tint=.98,1,.94 q=96

`sun` brings a high sun down to so many degrees, and the clouds round it with it: up to eight degrees over the horizon nothing
moves, above that the sky is drawn together. High thin cloud stands far up, where no lens in a ring looks. In a photograph taken
towards a mountain it lies right over the ridge.
    71 fransmanshoek_hill mirror sun=30 q=97        49 hay_bales sat=.9 q=100, then hay_bales.py

`raw=FILE.npz` also keeps the light itself and how high the land stood, for rosendal.py: where a hill took a quarter of the horizon,
the clouds of another picture of that hour go in.

Source: Poly Haven, CC0. NAME goes into content/skies.json by hand, with the elevation that is printed.
"""
import cv2, numpy as np, sys, os
i, name, src, out, *how = sys.argv[1:]; opt = dict(v.split('=') for v in how if '=' in v); Y = np.array([.2126, .7152, .0722], np.float32); top = 33.75
a = cv2.imread(src, cv2.IMREAD_UNCHANGED)[:, :, ::-1].astype(np.float32); H, W, _ = a.shape; a = a[:H // 2] * np.array([float(v) for v in opt.get('tint', '1,1,1').split(',')], np.float32)
if 'mirror' in how: a = a[:, ::-1].copy()
h = H // 2; deg = 90 / h; L = a @ Y; k = np.unravel_index(np.argmax(cv2.GaussianBlur(L, (0, 0), 3)), L.shape)
a = np.roll(a, -k[1], 1); L = np.roll(L, -k[1], 1); el = (np.pi / 2 - (np.arange(h) + .5) / H * np.pi).astype(np.float32); up = el[k[0]]; az = ((np.arange(W) + .5) / W * 2 * np.pi).astype(np.float32)
# The land: from the horizon upwards, until a degree of sky lies over it.
ref = cv2.GaussianBlur(np.median(L[h - round(16 / deg):h - round(9 / deg)], 0)[None], (0, 0), 60)[0]
dark = (L < .52 * ref) | (a[..., 2] < 1.02 * a[..., 1]) & (L < .8 * ref) | (a[..., 2] < .86 * a[..., 1])
rim = np.zeros(W, int); n = round(1.1 / deg)
if 'clouds' in opt:
    # Banks of cumulus stand on the horizon, and their grey undersides are as dark as a far wood. Land is what has a colour of its own
    # (green, brown, sand) or is nearly black, and hangs together with the ground. The glare round a low sun is warm too, but bright.
    warm = np.minimum(a[..., 2] / np.maximum(a[..., 0], 1e-6), a[..., 2] / np.maximum(a[..., 1], 1e-6)) < float(opt['clouds']); hue = warm & (L < 1.25 * ref) | (L < .36 * ref); m = round(24 / deg); low_ = hue[-m:].astype(np.uint8); low_[-round(.8 / deg):] = 1
    low_ = cv2.morphologyEx(np.concatenate([low_[:, -300:], low_, low_[:, :300]], 1), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); _, tag = cv2.connectedComponents(low_); land = (tag == tag[-1, W // 2])[:, 300:-300]
    rim = np.where(land.any(0), m - land.argmax(0), 0); rim = cv2.dilate(rim.astype(np.float32)[None], np.ones((1, 25)))[0] + round(.25 / deg)
else:
  for x in range(W):
      col = dark[:, x][::-1][:round(14 / deg)]; q = np.flatnonzero(col)
      if len(q):
          e = q[0] if q[0] < 2 * n else -1
          for v in q:
              if v - e > n: break
              e = v
          rim[x] = max(0, e + 1)
wide = cv2.dilate(np.concatenate([rim[-200:], rim, rim[:200]]).astype(np.float32)[None], np.ones((1, 71))); rim = np.ceil(cv2.GaussianBlur(wide, (0, 0), 14)[0][200:-200]) + round(.12 / deg)
rim = np.maximum(rim, float(opt.get('low', 1.3)) / deg)  # hills far off are blue and no darker than the sky
print("land", 'mean', round(float(rim.mean() * deg), 2), 'most', round(float(rim.max() * deg), 2), 'degrees')
air = np.empty((W, 3), np.float32); m = round(.7 / deg)
for x in range(W): t = h - int(rim[x]); air[x] = a[t - m:t, x].mean(0)
def round_blur(v, s): p = np.concatenate([v[-4 * s:], v, v[:4 * s]])[None]; return cv2.GaussianBlur(p, (0, 0), s)[0][4 * s:-4 * s]
near, far = round_blur(air, 80 if 'clouds' in opt else 10), round_blur(air, 220)
# Below the edge the sky goes on as in a mirror, and further down it is only air.
rows = np.arange(h)[:, None]; below = (h - rim)[None]; back = np.clip(np.where(rows > below, 2 * below - rows, rows), 0, h - 1).astype(int); a = np.take_along_axis(a, back[..., None], 0)
f = np.clip((rows - below) / (4 / deg), 0, 1); f = f * f * (3 - 2 * f); g = np.clip((rows - below + m) / (3.5 / deg), 0, 1); g = (g * g * (3 - 2 * g) * .9)[..., None]; f = f[..., None]
a = (a * (1 - g) + (near[None] * (1 - f) + far[None] * f) * g).astype(np.float32); del back, f, g
if 'clouds' in opt:
    # A twig or a bird that was left standing alone in the air: small, far darker than what is round it and never blue. The air goes over it.
    low_ = a[-round(26 / deg):]; bad = ((low_ @ Y < .68 * cv2.GaussianBlur(low_ @ Y, (0, 0), 30)) & (low_[..., 2] < 1.6 * low_[..., 0])).astype(np.uint8); _, tag, size, _ = cv2.connectedComponentsWithStats(bad); bad = (bad > 0) & (size[tag, 4] > 25) & (size[tag, 4] < 4000); bad = bad.astype(np.uint8); good = 1 - cv2.dilate(bad, np.ones((15, 15), np.uint8)).astype(np.float32); soft = lambda v: cv2.GaussianBlur(v, (0, 0), 14)
    k_ = cv2.GaussianBlur(good, (0, 0), 3)[..., None]; low_[:] = low_ * k_ + (1 - k_) * soft(low_ * good[..., None]) / np.maximum(soft(good), 1e-3)[..., None]
if 'sun' in opt:
    # The slope of the law first, smoothed, then its sum: a curve without a corner that meets the sun and the zenith.
    to, was = float(opt['sun']), float(np.degrees(up)); e = np.linspace(0, 90, 9001); knots = [0, 8, (8 + to) / 2, to, (to + 90) / 2, 90], [0, 8.6, 8.6 + (was - 8.6) * .42, was, was + (90 - was) * .62, 90]
    v = cv2.GaussianBlur(np.gradient(np.interp(e, *knots), e)[None], (0, 0), 250)[0]; v = np.concatenate([[0], np.cumsum(v)[:-1]]) * .01; k_ = e <= to; v = np.where(k_, v * was / np.interp(to, e, v), was + (v - np.interp(to, e, v)) * (90 - was) / (v[-1] - np.interp(to, e, v)))
    row = np.clip((90 - np.interp(np.degrees(el), e, v)) / deg - .5, 0, h - 1).astype(np.float32); a = cv2.remap(a, np.broadcast_to(np.arange(W, dtype=np.float32), (h, W)).copy(), np.broadcast_to(row[:, None], (h, W)).copy(), cv2.INTER_LINEAR); up = np.radians(to).astype(np.float32)
L = a @ Y; d = np.degrees(np.arccos(np.clip(np.sin(el)[:, None] * np.sin(up) + np.cos(el)[:, None] * np.cos(up) * np.cos(az), -1, 1)))
limit = np.median(L[(d > 6) & (d < 9)]) * (1 + 2.2 * np.exp(-(d / 4.5) ** 2)); s = np.minimum(1, limit / np.maximum(L, 1e-6)); a *= (1 + (s - 1) * np.clip((14 - d) / 6, 0, 1))[..., None]
a /= float(((a @ Y) * (np.sin(el) * np.cos(el))[:, None]).sum() * (np.pi / H) * (2 * np.pi / W))
sat = float(opt.get('sat', 1)); a = np.maximum(0, a * sat + (a @ Y)[..., None] * (1 - sat))
if 'raw' in opt: np.savez(opt['raw'], a=a.astype(np.float32), rim=rim * deg)
def put(b, path, q):
    x = (b / (b + 1)) ** (1 / 2.2) * 255 + np.random.default_rng(int(i)).random((*b.shape[:2], 1)) - .5; os.makedirs(os.path.dirname(path), exist_ok=True)
    cv2.imwrite(path, np.clip(np.round(x), 0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, q]); print(path, os.path.getsize(path) // 1024, 'KB')
put(cv2.resize(a, (4096, 1024), interpolation=cv2.INTER_AREA), f'{out}/{i}.webp', int(opt.get('q', 90)))
put(cv2.resize(a[-round(h * top / 90):], (8192, 768), interpolation=cv2.INTER_AREA), f'{out}/fine/{name}.webp', int(opt.get('q', 88)))
print(i, name, 'sun at', round(float(np.degrees(up)), 1))

# The face of a grown cypress hedge, nine metres by four and a half, side by side with itself both ways: public/arena/cypress-wall.webp
# and -n.webp. Nothing is painted. Some forty thousand single sprays of public/arena/thuja-frond.webp (cut by tools/assets/thuja.py out
# of the scanned twig) are laid over each other from the dark inside outwards, bough by bough, as they grow: a bough comes out between
# two others and lifts itself, its shoots leave it to both sides like feathers, the ends are pale, and between the boughs one looks
# into a black hole. Measured against photographs 0174 and 0182 of Vejer.   python3 -I tools/assets/cypress-wall.py [out]
import sys, os, base64
import numpy as np, cv2
from PIL import Image
here = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); out = sys.argv[1] if len(sys.argv) > 1 else here + '/public/arena'
W, H, M = 2048, 1024, 9.0; k = W / M; r = np.random.default_rng(30)
sheet = np.asarray(Image.open(here + '/public/arena/thuja-frond.webp').convert('RGBA')).astype(np.float32) / 255; F = 128; fronds = []
for i in range(4):
    q = sheet[:, i * F:(i + 1) * F]; lum = (q[..., :3] ** 2.2).mean(2); fine = lum / np.maximum(cv2.GaussianBlur(lum, (0, 0), 9), 1e-3); fronds.append(np.dstack([np.clip(.35 + .65 * fine, .3, 1.8), q[..., 3]]))
lin = lambda *c: (np.asarray(c, np.float32) / 255) ** 2.2
old, green, ends, brown = lin(58, 76, 38), lin(98, 114, 50), lin(152, 160, 80), lin(104, 86, 54)
turns, sizes = 64, [.12, .155, .20, .26, .34]; ready = {}
def spray(f, i, s, short):
    q = ready.get((f, i, s, short))
    if q is None:
        L = sizes[s] * k; n = int(L * 1.6) | 1; sy = L * (.50 + .25 * short) / (F * 2); sx = L * .44 / F; an = i * 2 * np.pi / turns; c_, s_ = np.cos(an), np.sin(an)
        m = np.array([[c_ * sx, -s_ * sy, 0], [s_ * sx, c_ * sy, 0]], np.float32); m[:, 2] = np.array([n / 2, n / 2]) - m[:, :2] @ np.array([F / 2, F * 1.0])
        src = cv2.GaussianBlur(fronds[f], (0, 0), max(.1, .34 / min(sx, sy))); q = cv2.warpAffine(src, m, (n, n), flags=cv2.INTER_LINEAR)
        dark = cv2.GaussianBlur(np.roll(q[..., 1], max(1, n // 10), 0), (0, 0), n * .06); Y, X = np.mgrid[0:n, 0:n].astype(np.float32) - n / 2
        q = np.dstack([q, dark, np.clip(.5 + (X * s_ - Y * c_) / (L * (.50 + .25 * short)), 0, 1)]); ready[(f, i, s, short)] = q
    return q
work = []
def bough(x, y, L, lean, deep, sun, hue):
    s_, c_ = np.sin(lean), np.cos(lean); n = int(14 + 26 * L)
    for i in range(n):
        t = (i + .8 * r.random()) / n; e = 1 if i % 2 else -1; way = e * r.uniform(.30, 1.05) * (1.05 - .75 * t); bend = lean * (1 - .35 * t)
        u = x + s_ * L * t + e * c_ * .11 * L * r.random(); v = y + c_ * L * t - e * s_ * .11 * L * r.random(); big = np.clip(r.normal(2.4 - 1.2 * t + 1.2 * (L - .7), .8), 0, 4)
        work.append((deep + .16 * t + r.normal(0, .035), u + .5 * sizes[int(big)] * np.sin(bend + way), v + .5 * sizes[int(big)] * np.cos(bend + way), bend + way + r.normal(0, .16), int(big), int(r.integers(3)), sun * (.40 + .80 * t ** 1.1) * r.uniform(.66, 1.38), hue + .55 * t + r.normal(0, .15)))
# Where the big holes are: slow noise over the wall, the same at both its edges.
gx, gy = np.meshgrid(np.arange(64), np.arange(32)); field = np.zeros((32, 64), np.float32)
for a in range(1, 9):
    for b in range(0, 6): field += r.normal(0, 1 / (a * .6 + b + .8)) * np.sin(2 * np.pi * (a * gx / 64 + b * gy / 32) + r.uniform(0, 6.3)) + r.normal(0, 1 / (a * .6 + b + .8)) * np.sin(2 * np.pi * (a * gx / 64 - b * gy / 32) + r.uniform(0, 6.3))
field = (field - field.mean()) / field.std(); at = lambda x, y: field[int(y / (M / 2) * 32) % 32, int(x / M * 64) % 64]
for i in range(620): bough(r.uniform(0, M), r.uniform(0, M / 2), r.uniform(.5, .9), r.normal(0, .7), -1.05 + .25 * r.random(), .15, -.35)
for n, base, sun, need in ((210, -.62, .42, -.5), (185, -.28, .92, -.05), (150, .02, 1.50, .15)):
    i = 0
    while i < n:
        x, y = r.uniform(0, M), r.uniform(0, M / 2)
        if at(x, y) < need + r.normal(0, .35): continue
        i += 1; q = r.random(); bough(x, y - .3, r.uniform(.55, 1.15), r.normal(0, .50), base + .12 * at(x, y) + r.normal(0, .08), sun * r.uniform(.68, 1.28), r.normal(0, .16) + (.55 if q < .14 else -1.1 if q < .155 else -.35 if q < .40 else 0) + .30 * np.sin(2 * np.pi * x / M * 3 + 1) + .2 * np.sin(2 * np.pi * x / M * 5))
work.sort(key=lambda w: w[0]); print(len(work), 'sprays')
colour = np.zeros((H, W, 3), np.float32) + np.array([.004, .005, .003], np.float32); depth = np.full((H, W), -1.25, np.float32); nx = np.zeros((H, W), np.float32); ny = np.zeros((H, W), np.float32)
for z, u, v, turn, s, short, light, hue in work:
    q = spray(int(r.integers(4)), int(round(turn / (2 * np.pi) * turns)) % turns, s, short); n = q.shape[0]; w = np.ix_(np.arange(int(H - v * k) - n // 2, int(H - v * k) - n // 2 + n) % H, np.arange(int(u * k) - n // 2, int(u * k) - n // 2 + n) % W)
    al = np.clip(q[..., 1] * 1.6 - .3, 0, 1)[..., None]; t = q[..., 3:4]; c = (green + (old - green) * np.clip(.75 * (1 - t) - .8 * hue, 0, 1.1) + (ends - green) * np.clip(t - .50 + .6 * hue, 0, 1)) if hue > -.62 else brown * (.7 + .4 * t)
    here_ = colour[w] * (1 - .74 * q[..., 2:3]); colour[w] = here_ + (c * light * (.58 + .66 * t) * q[..., :1] - here_) * al
    d = depth[w]; depth[w] = d + (z + .10 * t[..., 0] - d) * al[..., 0]; nx[w] += (np.sin(turn) * .30 + .30 * np.sin(z * 91) - nx[w]) * al[..., 0]; ny[w] += (np.cos(turn) * .30 - ny[w]) * al[..., 0]
def soft(m, s): e = int(s * 4) + 1; b = np.pad(m, e, mode='wrap'); return cv2.GaussianBlur(b, (0, 0), s)[e:-e, e:-e]
shade = np.clip(1 - 1.15 * np.clip(soft(depth, 30) - depth, 0, 1) - 1.1 * np.clip(soft(depth, 8) - depth, 0, 1), .07, 1); colour *= shade[..., None]
form = soft(depth, 1.3) * .5 + soft(depth, 6) * .9; gx = (np.roll(form, -1, 1) - np.roll(form, 1, 1)) * 5.0; gy = (np.roll(form, -1, 0) - np.roll(form, 1, 0)) * 5.0
n = np.dstack([-gx + .5 * nx, gy + .5 * ny, np.ones_like(gx)]); n[..., :2] -= n[..., :2].mean((0, 1)); n /= np.linalg.norm(n, axis=2, keepdims=True)
picture = np.clip(colour, 0, 1) ** (1 / 2.2) * 255; g = picture.reshape(-1, 3); print('mean', g.mean(0).round(), 'std', g.mean(1).std().round(), 'low, mid, high', np.percentile(g[:, 1], [5, 50, 95]).round())
# Its shape, for the mesh (web/arena/real/cypress-wall-form.ts): the boughs stand out of the wall, and pass each other as one rides by.
deep = cv2.resize(soft(depth, 9), (80, 40), interpolation=cv2.INTER_AREA); lo, hi = np.percentile(deep, [1, 99]); deep = np.clip((deep - lo) / (hi - lo) * 255, 0, 255).round().astype(np.uint8)
open(sys.argv[2] if len(sys.argv) > 2 else here + '/web/arena/real/cypress-wall-form.ts', 'w').write('// Written by tools/assets/cypress-wall.py: how far the boughs of the hedge stand out, 80 by 40 points over nine metres by four and a half, from the top.\nexport const wide=80,high=40,depth=\'' + base64.b64encode(deep.tobytes()).decode() + '\'\n')
Image.fromarray(picture.astype(np.uint8)).save(out + '/cypress-wall.webp', quality=80, method=6); Image.fromarray(((cv2.resize(n, (W // 2, H // 2), interpolation=cv2.INTER_AREA) * .5 + .5) * 255).round().astype(np.uint8)).save(out + '/cypress-wall-n.webp', quality=80, method=6)
print([os.path.getsize(out + '/' + f) // 1024 for f in ('cypress-wall.webp', 'cypress-wall-n.webp')], 'KB')

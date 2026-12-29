# A thuja that is clipped once a year, from near: public/arena/thuja.webp (its skin, 1.2 m by 1.2 m, side by side with itself both ways),
# thuja-n.webp (which way each spray lies) and thuja-frond.webp (four single sprays that stand out of it).
# Nothing is painted. Shoots are cut out of the photograph of a branch and laid over each other from the dark inside outwards, about as many as grow on that much of a bush. Measured against photographs of the bushes at Falsterbo (0161, 0115).
#   python3 -I tools/assets/thuja.py OUT BRANCH.png
import sys, os
import numpy as np, cv2
from PIL import Image
here = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); out = sys.argv[1] if len(sys.argv) > 1 else here + '/public/arena'
S, M = 1024, 1.2; k = S / M; r = np.random.default_rng(18)
# The branch: Thuja Occidentalis Tree by Gerhald, https://sketchfab.com/3d-models/33bf4b5dec10498faa13fcdc9ead6d4d, CC BY 4.0. Its base colour (1024 by 1024, four
# branches on white) is the second argument; the one at the upper right is used.
twig = np.asarray(Image.open(sys.argv[2]).convert('RGB').crop((512, 0, 1024, 512))).astype(np.float32)
a = np.clip((236 - twig.min(2)) / 46, 0, 1); rgb = (twig / 255) ** 2.2; own = rgb.mean(2) / rgb[a > .9].mean(); own = np.where(a > .3, own, 1); own = np.clip(.12 + .88 * own, .22, 2.4)
# Four shoots of it, each from its fork to its tip: x and y of both, and how wide it is there.
shoots = [((270, 214), (270, 506), 300), ((270, 6), (270, 506), 336), ((272, 196), (84, 320), 128), ((276, 150), (402, 344), 138)]
# Of the two side shoots only what grows on them.
only = [None, None, [(276, 188), (236, 194), (196, 222), (160, 205), (150, 230), (125, 232), (80, 322), (100, 322), (134, 316), (152, 311), (185, 300), (200, 290), (225, 292), (240, 278), (255, 262), (262, 225), (276, 214)],
        [(270, 150), (290, 160), (325, 186), (350, 188), (385, 196), (412, 245), (395, 250), (402, 265), (410, 285), (410, 312), (408, 350), (388, 348), (378, 322), (360, 324), (350, 302), (335, 297), (318, 287), (300, 266), (290, 251), (283, 236), (281, 190), (270, 176)]]
F = 128; fronds = []
yy, xx = np.mgrid[0:F * 2, 0:F].astype(np.float32)
for ((x0, y0), (x1, y1), w), edge in zip(shoots, only):
    a_ = a
    if edge: mask = np.zeros_like(a); cv2.fillPoly(mask, [np.array(edge, np.int32)], 1.); a_ = a * mask
    L = np.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; t = 1.02 * (1 - yy / (F * 2 - 1)); s = (xx / (F - 1) - .5) * w * 1.04
    mx = x0 + ux * L * t - uy * s; my = y0 + uy * L * t + ux * s; blur = max(.1, .42 * L / (F * 2)); mx, my = mx.astype(np.float32), my.astype(np.float32)
    al = cv2.remap(cv2.GaussianBlur(a_, (0, 0), blur), mx, my, cv2.INTER_LINEAR, borderValue=0); lum = cv2.remap(cv2.GaussianBlur(own, (0, 0), blur), mx, my, cv2.INTER_LINEAR, borderValue=1)
    fronds.append(np.dstack([lum, al]))
def pale(c): return np.asarray(c, np.float32) / 255
lin = lambda c: pale(c) ** 2.2
# The colours of the photograph: a fifth is brown from last winter, most is a yellow green, the ends are nearly yellow.
old, green, ends, brown = lin((54, 68, 10)), lin((128, 144, 24)), lin((208, 208, 98)), lin((146, 116, 60))
ready = {}; turns, sizes = 48, [.050, .066, .085, .108, .135]
def spray(f, i, s, short):                                              # `short`: how much of its length one sees of a spray that points at him
    q = ready.get((f, i, s, short))
    if q is None:
        L = sizes[s] * k; n = int(L * 1.5) | 1; sy = L * (.40 + .30 * short) / (F * 2); sx = L * .46 / F; an = i * 2 * np.pi / turns; c_, s_ = np.cos(an), np.sin(an)
        m = np.array([[c_ * sx, -s_ * sy, 0], [s_ * sx, c_ * sy, 0]], np.float32); m[:, 2] = np.array([n / 2, n / 2]) - m[:, :2] @ np.array([F / 2, F * 1.0])
        src = cv2.GaussianBlur(fronds[f], (0, 0), max(.1, .36 / min(sx, sy))); q = cv2.warpAffine(src, m, (n, n), flags=cv2.INTER_LINEAR)
        dark = cv2.GaussianBlur(np.roll(q[..., 1], max(1, n // 14), 0), (0, 0), n * .05); along = np.zeros((n, n), np.float32); Y, X = np.mgrid[0:n, 0:n].astype(np.float32) - n / 2
        along = np.clip(.5 + (X * s_ - Y * c_) / (L * (.40 + .30 * short)), 0, 1); q = np.dstack([q, dark, along]); ready[(f, i, s, short)] = q
    return q
work = []
for gen, (n, base, sun, big) in enumerate(((5200, -.9, .22, 3.4), (3400, -.6, .46, 2.6), (3000, -.3, .92, 1.7), (2700, 0, 1.46, 1.2))):
    # They come out of the mass in tufts: a few boughs end here, a hole is left there.
    knots = r.uniform(0, M, (int(n / 7), 2)); lean = r.normal(0, .42, len(knots)); tone = r.uniform(.72, 1.28, len(knots)); hue = r.normal(0, .25, len(knots)) + .9 * (r.random(len(knots)) < (.19 if gen < 3 else .03)) * -1
    for i in range(n):
        j = int(r.integers(len(knots))); u, v = knots[j] + r.normal(0, .035, 2)
        work.append((base + r.normal(0, .10), u, v, lean[j] + r.normal(0, .40), int(np.clip(r.normal(big, .8), 0, 4)), int(r.integers(3)), sun * tone[j] * r.uniform(.70, 1.32), hue[j] + r.normal(0, .18)))
work.sort(key=lambda w: w[0]); colour = np.zeros((S, S, 3), np.float32) + np.array([.004, .005, .001], np.float32); depth = np.full((S, S), -1.2, np.float32); nx = np.zeros((S, S), np.float32); ny = np.zeros((S, S), np.float32)
for z, u, v, turn, s, short, light, hue in work:
    q = spray(int(r.integers(4)), int(round(turn / (2 * np.pi) * turns)) % turns, s, short); n = q.shape[0]; ys = np.arange(int(v * k) - n // 2, int(v * k) - n // 2 + n) % S; xs = np.arange(int(u * k) - n // 2, int(u * k) - n // 2 + n) % S; w = np.ix_(ys, xs)
    al = np.clip(q[..., 1] * 1.6 - .3, 0, 1)[..., None]; t = q[..., 3:4]; c = (green + (old - green) * .55 * (1 - t) + (ends - green) * np.clip(t - .45 + .5 * hue, 0, 1)) if hue > -.55 else brown * (.75 + .4 * t)
    here_ = colour[w] * (1 - .60 * q[..., 2:3]); colour[w] = here_ + (c * light * (.62 + .60 * t) * q[..., :1] - here_) * al
    d = depth[w]; depth[w] = d + (z + .10 * t[..., 0] - d) * al[..., 0]; side = np.sin(turn), np.cos(turn)
    lift = .75 - .5 * short / 2; nx[w] += (side[0] * -lift * .55 + .35 * np.sin(z * 91) - nx[w]) * al[..., 0]; ny[w] += (side[1] * -lift * .55 + .25 - ny[w]) * al[..., 0]
def soft(m, s): e = int(s * 4) + 1; b = np.pad(m, e, mode='wrap'); return cv2.GaussianBlur(b, (0, 0), s)[e:-e, e:-e]
shade = np.clip(1 - 1.15 * np.clip(soft(depth, 18) - depth, 0, 1) - 1.5 * np.clip(soft(depth, 5) - depth, 0, 1), .10, 1); colour *= shade[..., None]
form = soft(depth, 1.0) * .5 + soft(depth, 4) * .8; gx = (np.roll(form, -1, 1) - np.roll(form, 1, 1)) * 3.2; gy = (np.roll(form, -1, 0) - np.roll(form, 1, 0)) * 3.2
n = np.dstack([-gx + .5 * nx, gy + .5 * ny, np.ones_like(gx)]); n[..., :2] -= n[..., :2].mean((0, 1)); n /= np.linalg.norm(n, axis=2, keepdims=True)
picture = np.clip(colour, 0, 1) ** (1 / 2.2) * 255; g = picture.reshape(-1, 3); print('mean', g.mean(0).round(), 'std', g.mean(1).std().round(1), 'low, mid, high', np.percentile(g[:, 1], [5, 50, 95]).round())
Image.fromarray(picture.astype(np.uint8)).save(out + '/thuja.webp', quality=80, method=6)
Image.fromarray(((cv2.resize(n, (512, 512), interpolation=cv2.INTER_AREA) * .5 + .5) * 255).round().astype(np.uint8)).save(out + '/thuja-n.webp', quality=78, method=6)
# The single sprays have the green of a cypress; for a thuja the game takes most of the blue out of it (web/arena/real/thuja.ts).
old, green, ends = lin((58, 76, 38)), lin((98, 114, 50)), lin((170, 174, 92)); card = np.zeros((F * 2, F * 4, 4), np.float32)
for i, q in enumerate(fronds):
    t = 1 - yy / (F * 2 - 1); c = old + (green - old) * np.clip(t * 1.8, 0, 1)[..., None]; c = c + (ends - c) * np.clip(t * 1.5 - .75, 0, 1)[..., None]; card[:, i * F:(i + 1) * F, :3] = np.clip(c * q[..., :1] * 1.05, 0, 1) ** (1 / 2.2); card[:, i * F:(i + 1) * F, 3] = np.clip(q[..., 1] * 1.3, 0, 1)
Image.fromarray((card * 255).round().astype(np.uint8), 'RGBA').save(out + '/thuja-frond.webp', quality=84, method=6, exact=True)
print([os.path.getsize(out + '/' + f) // 1024 for f in ('thuja.webp', 'thuja-n.webp', 'thuja-frond.webp')], 'KB')

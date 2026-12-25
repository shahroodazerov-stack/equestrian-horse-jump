"""Sawn ends of logs, photographed, for the fences and wood piles of open country.

    python3 -I ends.py ENDS OUT

ENDS holds four textures of ambientCG (CC0) as TreeEnd00N_2K-JPG_Color.jpg, _NormalGL.jpg and
_Opacity.jpg, N = 2..5. No trunk is a circle, but a cap of a log is laid out as one: each
picture is drawn out from its middle until its outline is round, and lies in a quarter of the
sheet with a radius of .232. OUT receives ends.png and ends-n.png: slope in red and green,
height in blue, as country.py writes them for the other sheets.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

source, out = sys.argv[1:3]
CELL, R = 512, .232 * 2
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055)
# How light the wood is on the whole, how much of its colour is left by rain and sun, and whether its bark is on the picture.
KINDS = [(2, .235, .80, True), (3, .205, .85, True), (4, .270, .72, False), (5, .245, .80, False)]


def outline(mask):
    """For 720 directions from the middle: how far the wood reaches, without the splinters of the bark, and the same without its small bays."""
    y, x = np.nonzero(mask); cx, cy = x.mean(), y.mean(); a = np.arange(720) / 720 * 2 * np.pi; t = np.arange(0, 1100, 1.)
    px, py = (np.clip((c + np.outer(f(a), t)).round().astype(int), 0, 2047) for c, f in ((cx, np.cos), (cy, np.sin)))
    inside = mask[py, px]; far = np.where(inside.any(1), inside.shape[1] - 1 - inside[:, ::-1].argmax(1), 0).astype('f4')
    far = np.array([np.median(np.take(far, range(i - 5, i + 6), mode='wrap')) for i in range(720)]); soft = lambda w: np.convolve(np.r_[far[-90:], far, far[:90]], np.hanning(w) / np.hanning(w).sum(), 'same')[90:-90]
    return cx, cy, soft(9), soft(121)


def sample(a, x, y):
    x, y = np.clip(x, 0, a.shape[1] - 1.001), np.clip(y, 0, a.shape[0] - 1.001); i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v


colour, relief = np.zeros((2 * CELL, 2 * CELL, 3), 'f4'), np.zeros((2 * CELL, 2 * CELL, 3), 'f4')
for i, (n, light, keep, bark) in enumerate(KINDS):
    name = f'{source}/TreeEnd00{n}_2K-JPG_'; c, m = (np.asarray(Image.open(name + k + '.jpg').convert('RGB'), 'f4') / 255 for k in ('Color', 'NormalGL')); mask = np.asarray(Image.open(name + 'Opacity.jpg').convert('L')) > 128
    cx, cy, far, calm = outline(mask); q = 2 * ((np.mgrid[0:CELL * 3, 0:CELL * 3] + .5) / (CELL * 3) - .5); v, u = q; rho = np.hypot(u, v) / (2 * R); a = np.arctan2(v, u) % (2 * np.pi)
    at = lambda f: np.interp(a, np.arange(721) / 720 * 2 * np.pi, np.r_[f, f[0]])
    # The rings follow the trunk, and only the rim follows every bay of the bark.
    k = np.clip(rho, 0, 1) ** 6; s = np.minimum(rho, .975) * (at(calm) * (1 - k) + at(far) * k); x, y = cx + np.cos(a) * s, cy + np.sin(a) * s
    small = lambda d: d.reshape(CELL, 3, CELL, 3, -1).mean((1, 3)); c, m, rho = small(sample(lin(c), x, y)), small(sample(m, x, y)), small(rho)[..., 0]
    grey = c @ np.array([.2126, .7152, .0722]); wood = rho < .8; c = grey[..., None] * (1 - keep) * np.array([1.04, 1, .93]) + c * keep; c *= light / grey[wood].mean()
    # A trunk that lost its bark on the way to the picture gets the thin dark line of it back.
    if not bark: k = np.clip((rho - .952) / .022, 0, 1)[..., None]; c = c * (1 - k) + np.array([.085, .062, .045]) * (.8 + .4 * grey / grey.mean())[..., None] * k
    # What is darker than the wood round it is a crack, a saw mark or a gap in the bark.
    g = np.clip(grey / grey.mean(), 0, 2); soft = np.asarray(Image.fromarray((g * 127).astype('u1')).filter(ImageFilter.GaussianBlur(9)), 'f4') / 127
    o = np.s_[i // 2 * CELL:i // 2 * CELL + CELL, i % 2 * CELL:i % 2 * CELL + CELL]; colour[o] = c; relief[o] = np.dstack([m[..., 0], m[..., 1], np.clip(.82 + (1.5 if n != 2 else .7) * (g - soft), 0, 1)])
    # Beyond the rim lies nothing that is ever seen, only what the smaller copies of the sheet mix in: calm bark.
    k = np.clip((rho - 1.0) / .02, 0, 1)[..., None]; rim = colour[o][(rho > .95) & (rho < .985)].mean(0); colour[o] = colour[o] * (1 - k) + rim * k; relief[o] = relief[o] * (1 - k) + np.array([.5, .5, .7]) * k
save = lambda a, name: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/{name}.png')
save(srgb(colour), 'ends'); save(relief, 'ends-n')

"""Birch bark for logs and rods in open country.

    python3 -I birch.py WALLS OUT

WALLS holds sakura_bark of Poly Haven (CC0) as sakura_bark_diff_2k.jpg, _nor_gl_2k.jpg and
_disp_2k.jpg. A cherry has the skin of a birch under another colour: paper that runs round
the trunk, breathing pores in rows across it, and long tears where the trunk outgrew it. So
the relief is the photograph, and the colour is laid on it: white paper, pink where the last
layer has peeled, black in the pores, the tears and the scars under each branch that fell.
OUT receives birch.png and birch-n.png as country.py writes the other sheets: slope in red
and green, height in blue. A tile is about a metre.
"""
import sys
import numpy as np
from PIL import Image

walls, out = sys.argv[1:3]
N = 1024
rng = np.random.default_rng(41)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055)
A = lambda *v: np.array(v, 'f4')
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def soft(a, sx, sy):
    """A blur that runs over the edge of the tile, sx pixels wide and sy high."""
    f = np.fft.rfft2(a); u, v = np.fft.rfftfreq(a.shape[1]), np.fft.fftfreq(a.shape[0])[:, None]
    return np.fft.irfft2(f * np.exp(-2 * np.pi ** 2 * ((u * sx) ** 2 + (v * sy) ** 2)), a.shape).astype('f4')


def cloud(sx, sy):
    n = soft(rng.normal(size=(N, N)), sx, sy); return n / n.std()


def picture(name): return np.asarray(Image.open(f'{walls}/sakura_bark_{name}_2k.jpg').convert('RGB').resize((N, N), Image.LANCZOS), 'f4') / 255


tone, slope, h = picture('diff') @ A(.2, .7, .1), picture('nor_gl'), picture('disp')[..., 0]
fine = soft(h, 5, .7) - soft(h, 5, 5); fine /= fine.std()
tear = soft(h, 14, 14) - soft(h, 1.2, 2.5); tear /= tear.std()
# Pores: rows of short dark dashes. The photograph has them everywhere, a birch only in places, and there they are longer.
pore = step(1.0, 2.6, fine + .75 * cloud(26, 1.1) + .55 * cloud(60, 30) - .55)
yy, xx = np.mgrid[0:N, 0:N].astype('f4')
near = lambda d: (d + N / 2) % N - N / 2


def dash(x, y, long, thick, k): 
    dx, dy = near(xx - x), near(yy - y - 1.5 * np.sin((xx - x) / long * 4)); return k * step(1., .55, np.hypot(dx / long, dy / (thick * (1 + .35 * np.sin(dx * .31 + y)))))


for _ in range(170): pore = np.maximum(pore, dash(rng.uniform(0, N), rng.uniform(0, N), rng.uniform(7, 34) * rng.choice([1, 1, 1.7]), rng.uniform(.9, 2.3), rng.uniform(.55, 1)))
# Where a branch has gone: a black eyebrow over a knot, cracked, wider than it is high.
scar, rough = np.zeros((N, N), 'f4'), cloud(3, 2) * .5 + cloud(8, 4) * .6
for _ in range(9):
    x, y, w = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(26, 62); dx, dy = near(xx - x) / w, near(yy - y) / w
    brow = np.abs(dy - .55 * np.abs(dx) ** 1.15 + .12) / (.17 * np.clip(1.15 - np.abs(dx), .01, 1)) + .52 * rough; knot = np.hypot(dx / .50, (dy - .20) / .31) + .42 * rough
    scar = np.maximum(scar, np.where(np.abs(dx) < 1.15, np.maximum(step(1.25, .55, brow), .92 * step(1.15, .6, knot)), 0))
gash = step(1.7, 3.6, tear + .35 * cloud(4, 14)) * step(-.3, .9, cloud(46, 120))
# The paper.
c = np.ones((N, N, 3), 'f4') * A(.560, .535, .480); c *= (1 + .055 * cloud(120, 22) + .035 * cloud(30, 2.2) + .35 * (tone / soft(tone, 40, 40) - 1))[..., None]
peel = .75 * step(.75, 1.7, cloud(95, 15) + .25 * cloud(16, 2)); c = c * (1 - peel[..., None]) + A(.47, .335, .245) * (1 + .05 * cloud(40, 2)[..., None]) * peel[..., None]
grey = .42 * step(.3, 2.0, cloud(70, 90)); c = c * (1 - grey[..., None]) + A(.27, .275, .215) * grey[..., None]
dark = np.maximum(.86 * pore, np.maximum(scar, .9 * gash)); c = c * (1 - dark[..., None]) + A(.040, .033, .029) * (1 + .3 * np.clip(rough, -1, 1))[..., None] * dark[..., None]
# Pores and scars lie a little deeper or stand up from the paper, and the light has to show it.
low = soft(1 - .55 * scar - .30 * pore, .8, .8); gy, gx = (np.roll(low, -1, 0) - np.roll(low, 1, 0)) / 2, (np.roll(low, -1, 1) - np.roll(low, 1, 1)) / 2
n = np.dstack([.5 + (slope[..., 0] - .5) * .85 - gx * .9, .5 + (slope[..., 1] - .5) * .85 + gy * .9, np.clip(.85 - .55 * scar - .25 * pore - .55 * gash + .05 * np.clip(fine, -2, 2), 0, 1)])
save = lambda a, name: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/{name}.png')
save(srgb(c), 'birch'); save(n, 'birch-n')

"""The face of a clipped hedge, seen from straight in front: yew, and leaves for box and beech.

    python3 -I hedge.py OUT

Drawn here, shoot by shoot, from the deepest to the outermost: twigs with their needles in two ranks, or small
leaves on a twig. What lies deeper is darker, what was cut last week is short and stands out. Both tiles close on
themselves. OUT receives hedge-yew.webp and hedge-leaf.webp. Red and green are the slope of the surface to the right
and upwards, blue is how bright a needle is, alpha is how far out it lies (it starts at .3, so that no colour is lost).
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

N, SS = 1024, 2


class Tile:
    """Three drawings that grow together: slope, brightness and depth. Whatever crosses a border comes in again on the other side."""

    def __init__(self, seed): self.r = np.random.default_rng(seed); self.n = N * SS; self.a = Image.new('RGB', (self.n, self.n), (128, 128, 20)); self.z = Image.new('L', (self.n, self.n), 0); self.da, self.dz = ImageDraw.Draw(self.a), ImageDraw.Draw(self.z)

    def poly(self, p, slope, bright, depth):
        p = np.asarray(p) * self.n; lo, hi = p.min(0), p.max(0); c = tuple(int(v) for v in np.clip([128 + 127 * slope[0], 128 + 127 * slope[1], 255 * bright], 0, 255)); d = int(np.clip(depth, 0, 1) * 255)
        for ox in {0, self.n * (lo[0] < 0) - self.n * (hi[0] >= self.n)}:
            for oy in {0, self.n * (lo[1] < 0) - self.n * (hi[1] >= self.n)}: q = [(x + ox, y + oy) for x, y in p]; self.da.polygon(q, fill=c); self.dz.polygon(q, fill=d)

    def blade(self, a, d, l, w, bright, depth, blunt=.8, n=4, tilt=0., keel=.55):
        """A needle or a leaf: two halves that lean away from the rib, so one of them takes the light."""
        d = np.array(d) / np.hypot(*d); e = np.array([-d[1], d[0]]); t = np.linspace(0, 1, n + 1); s = np.sin(np.pi * np.clip(t * .96 + .04, 0, 1) ** blunt) ** .7 * w / 2; m = np.array(a) + np.outer(t * l, d)
        for q in (1, -1): k = e * q * keel + d * tilt; self.poly(np.r_[m, (m + q * s[:, None] * e)[::-1]], (k[0], -k[1]), bright * (1.12 if q > 0 else .88), depth)

    def done(self):
        a = np.asarray(self.a, 'f4').reshape(N, SS, N, SS, 3).mean((1, 3)) / 255; z = np.asarray(self.z, 'f4').reshape(N, SS, N, SS).mean((1, 3)) / 255
        # What is overhung sees less of the sky than what stands out beside it.
        hang = np.clip((gaussian_filter(z, 7, mode='wrap') - z) * 1.7, 0, 1); a[..., 2] *= (1 - .75 * hang); return np.dstack([a, z])


def yew(seed=3):
    """Taxus baccata: flat needles two to three centimetres long, left and right of a green twig. The tile is 80 cm wide."""
    t = Tile(seed); r = t.r; many = 3400; cm = 1 / 80
    for i in range(many):
        f = i / many; z = f ** .8; p = r.random(2); a = r.normal() * 1.15 - np.pi / 2; L = cm * r.uniform(4.5, 9) * (1 - .45 * (f > .8)); d = np.array([np.cos(a), np.sin(a)]); e = np.array([-d[1], d[0]]); own = r.normal() * .10; fresh = r.random() < .10 + .30 * f; b = (.16 + .62 * z ** 1.6) * (1 + own) * (1.35 if fresh else 1); lean = r.normal() * .35; m = int(L / cm / .34)
        t.poly([p - e * cm * .08, p + d * L - e * cm * .05, p + d * L + e * cm * .05, p + e * cm * .08], (0, 0), b * .7, z)
        for j in range(m):
            u = (j + r.random() * .4) / m; q = 1 if j % 2 else -1; l = cm * r.uniform(1.5, 2.5) * (1 - .55 * u ** 3) * (.5 + .5 * min(1, u * 5)); g = np.radians(r.uniform(48, 66) - 22 * u) * q; h = d * np.cos(g) + e * np.sin(g); side = 1 - .16 * (q * np.sign(lean) > 0); t.blade(p + d * L * u, h, l, cm * .30, b * side * r.uniform(.82, 1.18), z + .05 * u, .55, 3, lean * q * .5, .45)
    return t.done()


def leaves(seed=5):
    """Box and beech: oval leaves in two ranks on short shoots, each a little hollow. The tile is some forty leaves wide."""
    t = Tile(seed); r = t.r; many = 1500; w = 1 / 34
    for i in range(many):
        f = i / many; z = f ** .8; p = r.random(2); a = r.normal() * 1.2 - np.pi / 2; d = np.array([np.cos(a), np.sin(a)]); e = np.array([-d[1], d[0]]); m = r.integers(4, 8); L = w * m * .62; own = r.normal() * .10; b = (.17 + .60 * z ** 1.5) * (1 + own)
        t.poly([p - e * w * .05, p + d * L - e * w * .03, p + d * L + e * w * .03, p + e * w * .05], (0, 0), b * .6, z)
        for j in range(m): q = 1 if j % 2 else -1; g = np.radians(r.uniform(38, 74)) * q * (1 - .8 * (j == m - 1)); h = d * np.cos(g) + e * np.sin(g); s = w * r.uniform(1.0, 1.6); t.blade(p + d * L * j / m, h, s, s * r.uniform(.50, .66), b * r.uniform(.72, 1.30) * (1.3 if r.random() < .10 else 1), z + .06 * j / m, .85, 7, r.normal() * .45, .50)
    return t.done()


if __name__ == '__main__':
    for name, t in (('yew', yew), ('leaf', leaves)):
        q = t(); q[..., 3] = .3 + .7 * q[..., 3]; f = f'{sys.argv[1]}/hedge-{name}.webp'; Image.fromarray(np.clip(np.round(q * 255), 0, 255).astype('u1'), 'RGBA').save(f, quality=74, alpha_quality=50, method=6, exact=True); print(f, os.path.getsize(f) >> 10, 'KB', 'brightness', round(float(q[..., 2].mean()), 3), 'height', round(float(q[..., 3].mean()), 3))

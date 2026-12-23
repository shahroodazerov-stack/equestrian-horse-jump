"""Twelve finishes of buildings on two sheets, four across and three down.

    python3 -I finishes.py SRC_DIR public/places

finishes.webp holds each colour divided by its own mean (one half stands for
one, square root coded), so every part brings its own paint. finishes-n.webp
holds the slope in red and green and the roughness in blue.
SRC_DIR holds NAME-d.jpg, NAME-n.jpg, NAME-r.jpg from Poly Haven and Wood049
from ambientCG, all CC0. The steel, the sheet, the canvas, the joints of the
stone, the fibre and the glass are drawn here.
"""
import sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]; N = 512; rng = np.random.default_rng(1924)
Y, X = np.mgrid[0:N, 0:N] / N

def noise(k, stretch=(1, 1), seed=0, fall=1.0):
    """Tiling noise, zero mean and unit deviation, with k waves across the tile."""
    r = np.random.default_rng(seed + 77); f = np.fft.fft2(r.normal(size=(N, N)))
    fy, fx = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N, indexing='ij'); q = np.hypot(fx / stretch[0], fy / stretch[1])
    a = np.real(np.fft.ifft2(f * (1 / (1 + (q / k) ** 2)) ** fall * (q > 0))); return (a - a.mean()) / a.std()
def slope(h, metres):
    """Tangent slope of a height in metres, coded about one half."""
    d = metres / N; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * d); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * d)
    n = np.stack([-gx, gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n[..., :2] * .5 + .5
def line(u, at, w): d = np.abs((u - at + .5) % 1 - .5); return np.clip(1 - d / w, 0, 1)
def ease(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def photo(n, keep=1.0):
    g = lambda s: np.asarray(Image.open(f'{src}/{n}-{s}.jpg').convert('RGB').resize((N, N), Image.LANCZOS), 'f4') / 255
    a = g('d'); a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); a /= a.mean((0, 1)); m = a.mean(2, keepdims=True)
    return m + (a - m) * keep, g('n')[..., :2], g('r')[..., 0]
grey = lambda h: np.repeat(h[..., None], 3, 2)
def join(a, b): return np.clip(a + b - .5, 0, 1)
layers = []
def put(c, n, r): layers.append((c / c.mean((0, 1)), n, np.clip(r, 0.02, 1)))

# 0 painted steel, 2 m along the member: orange peel, runs of the brush, a few freckles of rust.
h = .00012 * noise(60, seed=1) + .00008 * noise(14, (.2, 1), 2); spot = ease(noise(26, seed=3), 3.1, 3.9)
c = grey(1 + .022 * noise(3, (.4, 1), 4) + .012 * noise(40, seed=5)); c = c * (1 - .55 * spot[..., None] * np.array([.25, .62, .85])); put(c, slope(h, 2), .42 + .03 * noise(5, seed=6) + .3 * spot)
# 1 cast concrete, 2.5 m: two lifts of shuttering, a fin of grout in each seam, four tie holes.
c, n, r = photo('concrete_layers_02'); h = np.zeros((N, N))
seam = np.maximum(line(Y, 0, .0035), line(Y, .5, .0035)); seam = np.maximum(seam, line(X, 0, .003)); h += .0035 * seam; c = c * .8 + .2
for j in (.125, .375, .625, .875):
    for i in (.12, .38, .62, .88):
        d = np.hypot(X - i, Y - j); h -= .012 * ease(d, .0085, .006); c = c * (1 - .55 * grey(ease(d, .0095, .007))); c = c * (1 - .10 * grey(ease(np.abs(X - i), .012, .0) * ease(Y - j, .0, .02) * ease(Y - j, .2, .03)))
for q in range(2): c[int(q * N / 2):int((q + 1) * N / 2)] *= 1 + .05 * (q - .5)
c = c * (1 - .22 * grey(np.maximum(line(Y, 0, .012), line(Y, .5, .012)) * (.6 + .4 * np.clip(noise(6, seed=8), -1, 1)))); put(c, join(slope(h, 2.5), .5 + .8 * (n - .5)), .86 + .06 * noise(8, seed=9))
# 2 precast units, 1 m: fine blasted face, small blow holes.
c, n, r = photo('granular_concrete'); hole = ease(noise(46, seed=11), 2.5, 3.2); put((c * .55 + .45) * (1 - .45 * grey(hole)), join(slope(-.003 * hole, 1), .5 + .55 * (n - .5)), .8 + .05 * noise(6, seed=12))
# 3 galvanised steel, 0.5 m: crystals of zinc, each facing its own way.
p = rng.random((900, 2)); own = rng.random(900); d1 = np.full((N, N), 9.); who = np.zeros((N, N), int)
for k, (x, y) in enumerate(p):
    d = np.hypot((X - x + .5) % 1 - .5, ((Y - y + .5) % 1 - .5) * (.8 + .5 * own[k])); m = d < d1; d1[m] = d[m]; who[m] = k
a = own[who] * 6.283; f = .5 + .5 * np.sin(own[who] * 97); n = np.stack([.5 + .035 * np.cos(a), .5 + .035 * np.sin(a)], -1)
put(grey(.86 + .28 * f + .05 * noise(4, seed=14)), n, .36 + .16 * f + .05 * noise(5, seed=15))
# 4 roof sheet, 1 m across the ribs: four trapezes 40 mm deep, a lap and rows of screws.
u = (X * 4) % 1; h = .040 * (ease(u, .10, .24) - ease(u, .62, .76)); s = np.zeros((N, N))
for i in range(4): d = np.hypot((X - (i + .92) / 4 + .5) % 1 - .5, (Y - .5)); s = np.maximum(s, ease(d, .012, .007))
c = grey(1 - .16 * (ease(u, .02, .10) - ease(u, .10, .2)) - .16 * (ease(u, .68, .78) - ease(u, .78, .92)) + .02 * noise(3, (1, .15), 16)); c *= 1 - .5 * grey(line(X, .985, .004)) - .3 * grey(s) ; put(c, np.clip(.5 + .9 * (slope(h + .004 * s, 1) - .5), 0, 1), .46 + .04 * noise(4, (1, .2), 17))
# 5 stretched canvas, 3 m: welded seams, soft strain from corner to corner.
h = .0012 * (line(X, .25, .012) > 0) + .0012 * (line(X, .75, .012) > 0) + .0011 * noise(4, (.35, 1), 18) + .00004 * noise(120, seed=19); put(grey(1 - .07 * ((line(X, .25, .012) > 0) | (line(X, .75, .012) > 0)) + .015 * noise(4, seed=20)), slope(h, 3), .62 + .03 * noise(20, seed=21))
# 6 planed timber, 1 m, grain along x.
c, n, r = photo('wood'); put(c * .85 + .15, .5 + .45 * (n - .5), .55 + .25 * (r - r.mean()) * 2)
# 7 brick, 1 m.
c, n, r = photo('red_brick_03', .75); put(c, n, .55 + .45 * r)
# 8 cut stone, 2 m: courses of half a metre, blocks of one metre, fine joints.
c, n, r = photo('concrete_wall_007', .5); row = np.floor(Y * 4); q = (X * 2 + .5 * (row % 2)) % 1; edge = np.maximum(line(Y * 4, 0, .016), line(q, 0, .009)); tone = np.random.default_rng(5).normal(size=(4, 2))[row.astype(int), (np.floor(X * 2 + .5 * (row % 2)) % 2).astype(int)]
put((c * .5 + .5) * grey((1 + .055 * tone) * (1 - .38 * edge)), join(slope(-.006 * edge + .0009 * noise(9, seed=22), 2), .5 + .5 * (n - .5)), .8 + .05 * noise(7, seed=23))
# 9 render, 2 m.
c, n, r = photo('painted_plaster_wall', .5); put(c * .7 + .3, .5 + .7 * (n - .5), .84 + .05 * noise(6, seed=24))
# 10 moulded glass-fibre, 2 m: gelcoat with the weave printing through.
h = .00004 * np.sin(X * 6.2832 * 64) * np.sin(Y * 6.2832 * 64) + .0004 * noise(5, seed=25); put(grey(1 + .02 * noise(3, seed=26)), slope(h, 2), .3 + .03 * noise(6, seed=27))
# 11 dark glass, 2 m: a little dust, rain marks that dried.
put(grey(1 + .10 * noise(3, (1, .3), 28)), slope(.0002 * noise(3, seed=29), 2), .08 + .05 * np.clip(noise(12, (1, .15), 30), 0, 3))

A = np.zeros((3 * N, 4 * N, 3), 'u1'); B = A.copy()
for i, (c, n, r) in enumerate(layers):
    j, k = divmod(i, 4); q = slice(j * N, j * N + N), slice(k * N, k * N + N)
    A[q] = np.clip(np.sqrt(np.clip(c, 0, 2) * .5) * 255 + .5, 0, 255); B[q] = np.clip(np.concatenate([n, r[..., None]], -1) * 255 + .5, 0, 255)
Image.fromarray(A).save(out + '/finishes.webp', quality=84, method=6); Image.fromarray(B).save(out + '/finishes-n.webp', quality=86, method=6)

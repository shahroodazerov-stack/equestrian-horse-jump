"""The soil of every ridden path: trodden, rained on and trodden again.

A scan of wet earth gives the crumbs and the colour, laid down in patches that
turn each a different way, so that nothing repeats within the tile. Then horses
go over it. Every hoof presses its hole into what is there, squeezes a rim out of
it and tears the edge as it leaves. Between them comes rain: it melts what stands,
and washes silt into the hollows, where it settles level.

  python3 -I tools/assets/mud.py SCANS public/wild      two minutes

SCANS is a folder with brown_mud_03_diff_4k.jpg and brown_mud_03_disp_4k.png from
https://polyhaven.com/a/brown_mud_03 (CC0, Rob Tuytel). It writes the ninth part of
ground.webp (colour, height) and of ground-n.webp (slope, how open it is to the sky).
Then press both: node tools/assets/compress.mjs wild/ground wild/ground-n
KEEP=folder also saves the tile alone, lit by a low sun, to look at.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from numba import njit
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from ridden import lump, noise, shaded, slump

SIZE, SPAN, SCAN, OUT, DEEP = 2048, 3.2, 1.3, 1024, .045     # points, metres, metres of the scan, points kept, metres of height either way
TX = SPAN / SIZE
# Mean of the layer in linear light. web/wild-ground.ts knows it and gives every landscape its own colour from there.
MEAN = np.array([.222, .170, .106])
linear = lambda c: np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
coded = lambda c: np.where(c < .0031308, c * 12.92, 1.055 * np.clip(c, 1e-6, None) ** (1 / 2.4) - .055)


def patches(folder, r):
    """Height in metres and colour in linear light, sewn from pieces of the scan that lie every which way."""
    d = np.asarray(Image.open(os.path.join(folder, 'brown_mud_03_disp_4k.png')).convert('RGB'), np.float32)[..., 0] / 255
    c = np.asarray(Image.open(os.path.join(folder, 'brown_mud_03_diff_4k.jpg')).convert('RGB'), np.float32) / 255
    n = 1024; k = 4096 // n; small = lambda a: a.reshape(n, k, n, k, -1).mean((1, 3)).squeeze()
    d = small(d); c = linear(small(c)); soft = lambda a, s: nd.gaussian_filter(a, s, mode='wrap')
    light = c @ [.3, .6, .1]; low = soft(light, 70); c = c / low[..., None] * low.mean()
    d = (d - soft(d, 150)) * .085 + .0022 * (light / soft(light, 6) - 1).clip(-.6, .8)      # Eight bits are coarse: the finest crumbs come from the picture.
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) * TX; best = np.full((SIZE, SIZE), -1e9, np.float32); near = best.copy(); pick = np.zeros((SIZE, SIZE), int); second = pick.copy()
    ragged = .16 * (noise(SIZE, 14, 1) - .5) + .10 * (noise(SIZE, 41, 2) - .5) + .05 * (noise(SIZE, 130, 3) - .5); seeds = []
    for i in range(14):
        px, py = r.uniform(0, SPAN, 2); seeds.append((px, py, r.uniform(0, 6.283), *r.uniform(0, SCAN, 2)))
        dx = (x - px + SPAN / 2) % SPAN - SPAN / 2; dy = (y - py + SPAN / 2) % SPAN - SPAN / 2; w = -np.hypot(dx, dy) + ragged * (1 if i % 2 else -1)
        over = w > best; second = np.where(over, pick, np.where(w > near, i, second)); near = np.where(over, best, np.maximum(near, w)); pick = np.where(over, i, pick); best = np.maximum(best, w)
    def take(which):
        s = np.array(seeds, np.float32)[which]; dx = (x - s[..., 0] + SPAN / 2) % SPAN - SPAN / 2; dy = (y - s[..., 1] + SPAN / 2) % SPAN - SPAN / 2; a, b = np.cos(s[..., 2]), np.sin(s[..., 2])
        at = [((dx * b + dy * a + s[..., 4]) / SCAN * n) % n, ((dx * a - dy * b + s[..., 3]) / SCAN * n) % n]; get = lambda m: nd.map_coordinates(m, at, order=1, mode='grid-wrap')
        return get(d), np.dstack([get(c[..., q]) for q in range(3)])
    (h, col), (h2, col2) = take(pick), take(second)
    # Along a seam the higher crumb wins.
    m = np.clip(.5 + (best - near) / .06 * .5 + (h - h2) / .012 * .35, 0, 1); m = np.where(best - near > .06, 1, m); m = m * m * (3 - 2 * m)
    return (h2 + (h - h2) * m).astype(np.float32), (col2 + (col - col2) * m[..., None]).astype(np.float32)


@njit(fastmath=True, cache=True)
def sole(h, wet, rough, fine, tx, cx, cy, fx, fy, sink, toe, slide, brake, pull, wide):
    """One hoof in soft earth. wet: how freshly each point was pressed smooth."""
    n, m = h.shape; s = 0.; c = 0
    for j in range(n):
        for i in range(m):
            dx = (i + .5) * tx - cx; dy = (j + .5) * tx - cy
            if dx * dx + dy * dy < .0040: s += h[j, i]; c += 1
    lev = s / max(1, c); moved = 0.; total = 0.; ring = np.zeros((n, m), np.float32)
    for j in range(n):
        for i in range(m):
            dx = (i + .5) * tx - cx; dy = (j + .5) * tx - cy; u = dx * fx + dy * fy; v = -dx * fy + dy * fx
            if u * u + v * v > .090: continue
            w1 = rough[j, i] - .5; w2 = rough[(j * 3 + 11) % n, (i * 3 + 29) % m] - .5; u += .017 * w1; v += .015 * w2
            a = u
            if u < 0: a = min(0., u + slide * (1 - brake))
            elif brake > 0: a = max(0., u - slide * brake)
            # Round at the toe, cut straight at the heels with a notch for the frog.
            e = (abs(a / .068) ** 2.35 + abs(v / wide) ** 2.35) ** (1 / 2.35)
            if a < -.046: e = max(e, 1 + (-.046 - a - .020 * np.exp(-(v / .016) ** 2)) / .045)
            if e < 1.13:
                q = min(1., max(0., (1.13 - e) / .17)); q = q * q * (3 - 2 * q)
                iron = np.exp(-((e - .80) / .13) ** 2) * (1. if a > -.040 else .35); frog = np.exp(-((a + .020) / .030) ** 2 - (v / .012) ** 2)
                deep = sink * (1 + .24 * a / .068) + toe * np.exp(-((a - .042) / .028) ** 2 - (v / .050) ** 2) + .0042 * iron - .0050 * frog
                # A little of the old floor shows through, and the shoe sucks up small tongues as it leaves.
                to = lev - deep + .0055 * w1 * (1 + pull) + .0012 * fine[j, i] + .10 * (h[j, i] - lev)
                d = (h[j, i] - to) * q
                if d > 0: moved += d
                h[j, i] -= d; wet[j, i] = max(wet[j, i] * (1 - q), q * (.55 + .45 * min(1., deep * 26)))
            k = (e - 1.25) / .17
            if abs(k) < 1.7:
                l = np.sqrt(u * u + v * v) + 1e-4; g = np.exp(-k * k * 1.5) * max(.05, .62 + .70 * u / l * (2 * brake - 1) + .35 * abs(v) / l) * (.10 + 2.0 * max(0., rough[(j + 23) % n, (i + 41) % m] - .12)); ring[j, i] = g; total += g
    if total > 0:
        k = moved * .62 / total
        for j in range(n):
            for i in range(m):
                if ring[j, i] > 0: d = min(.024, ring[j, i] * k); h[j, i] += d; wet[j, i] = max(wet[j, i], min(.8, d * 55))


def ridden(h, r):
    """A hundred hoofs and three showers."""
    n = lambda c, s: noise(SIZE, c, 900 + s); h = h + .034 * (n(3, 1) - .5) + .020 * (n(7, 2) - .5) + .010 * (n(16, 7) - .5); wet = np.zeros_like(h, np.float32); silt = np.zeros_like(wet); h = h.astype(np.float32)
    rough = (.5 * n(120, 3) + .3 * n(260, 4) + .2 * n(520, 5)).astype(np.float32); rough = (rough - rough.min()) / np.ptp(rough); fine = (r.normal(0, 1, h.shape)).astype(np.float32); fine = nd.gaussian_filter(fine, 1.2, mode='wrap'); fine /= fine.std()
    hold = (2.0 + 1.6 * n(90, 6)).astype(np.float32); half = 210; soft = lambda a, m: nd.gaussian_filter(a, m / TX, mode='wrap'); rounds = (30, 22, 15, 11)
    for shower, prints in enumerate(rounds):
        for q in range(prints):
            # Two prints of one side nearly cover each other. Most point down the path, which is along x.
            x, y = r.uniform(0, SPAN, 2); a = r.normal(0, .30) + (np.pi if r.random() < .06 else 0)
            for twin in range(2 if r.random() < .45 else 1):
                kind = r.random(); sink = min(.040, .013 * np.exp(r.normal(0, .55))) * (.8 if kind > .7 else 1); toe = r.uniform(.002, .022); slide = r.uniform(.0, .022) if kind < .7 else r.uniform(.03, .13); brake = 1. if kind > .86 else r.uniform(0, .4)
                cx, cy = int(x / TX), int(y / TX); I = np.arange(cx - half, cx + half) % SIZE; J = np.arange(cy - half, cy + half) % SIZE; g = np.ix_(J, I); a_, b_ = h[g].copy(), wet[g].copy(); shift = int(r.integers(0, SIZE)), int(r.integers(0, SIZE))
                sole(a_, b_, rough[np.ix_((J + shift[0]) % SIZE, (I + shift[1]) % SIZE)].copy(), fine[g].copy(), TX, (half + x / TX - cx) * TX, (half + y / TX - cy) * TX, np.cos(a), np.sin(a), sink, toe, slide, brake, r.uniform(0, 1.2), r.uniform(.056, .064))
                for _ in range(int(r.integers(3, 12))):
                    t = r.normal(np.pi, .8); far = r.uniform(.085, .24); f = r.uniform(0, 6.283); lump(a_, b_, (half + x / TX - cx) * TX + far * np.cos(a + t), (half + y / TX - cy) * TX + far * np.sin(a + t), .003 + .011 * r.random() ** 2.6, r.uniform(.5, .9), np.cos(f), np.sin(f), r.uniform(0, 6), TX)
                h[g] = a_; wet[g] = b_; x = (x + r.normal(.055, .03) * np.cos(a)) % SPAN; y = (y + r.normal(.0, .03)) % SPAN; a += r.normal(0, .12)
        slump(h, hold, TX, 5)
        if shower < len(rounds) - 1:
            # Rain rounds every edge and carries the finest earth down.
            h = .30 * h + .70 * soft(h, .0065); mean = soft(h, .11); hollow = np.clip((mean - .009 - h) / .010, 0, 1); level = soft(h * hollow, .03) / np.maximum(soft(hollow, .03), 1e-3); h = np.where(hollow > 0, h + (np.maximum(level, h) - h) * .7 * hollow, h).astype(np.float32); silt = np.maximum(silt * .7, hollow); wet = wet * .35
            h -= soft(h, .55) * .55; h = h.astype(np.float32)
    return h, wet, silt * (1 - wet)


def blades(r):
    """Grass that was trodden in: colour, how much of it covers, drawn at twice the size."""
    k = 1; im = Image.new('RGBA', (SIZE * k, SIZE * k)); d = ImageDraw.Draw(im); tones = [(96, 98, 42), (128, 112, 58), (150, 128, 78), (74, 80, 34), (108, 88, 52)]; clump = r.uniform(0, SPAN, (34, 2))
    for i in range(620):
        x, y = (clump[r.integers(0, 34)] + r.normal(0, .12, 2)) if r.random() < .75 else r.uniform(0, SPAN, 2); x, y = x / TX, y / TX; a = r.normal(0, .7) + (np.pi if r.random() < .5 else 0); long = r.uniform(.02, .075) / TX; bend = r.normal(0, .7); pts = []
        for q in range(8): pts.append((x, y)); a += bend / 7; x += np.cos(a) * long / 7; y += np.sin(a) * long / 7
        tone = tuple(int(v * r.uniform(.7, 1.15)) for v in tones[r.integers(0, 5)]) + (int(r.uniform(120, 255)),)
        for ox in (-SIZE, 0, SIZE):
            for oy in (-SIZE, 0, SIZE): d.line([(u + ox, v + oy) for u, v in pts], fill=tone, width=int(r.integers(2, 4)))
    a = np.asarray(im, np.float32) / 255; return linear(a[..., :3]), a[..., 3]


def tile(folder):
    r = np.random.default_rng(31); h0, col = patches(folder, r); h, wet, silt = ridden(h0, r); soft = lambda a, m: nd.gaussian_filter(a, m / TX, mode='wrap')
    # Where a shoe pressed the crumbs flat the picture of the scan is flat too: what it shows there is only its tone.
    tone = np.dstack([soft(col[..., q], .010) for q in range(3)]); smooth = np.clip(np.maximum(wet, silt * .8), 0, 1)[..., None] * .72; col = col + (tone - col) * smooth
    fine = nd.gaussian_filter(r.normal(0, 1, h.shape), .8, mode='wrap'); fine /= fine.std(); col *= (1 + .07 * fine)[..., None]
    # Fresh cut earth is dark and damp, settled silt dries pale.
    col *= (1 - .24 * wet + .20 * silt)[..., None]
    ink, over = blades(r); over = over * np.clip(1.1 - 1.5 * nd.gaussian_filter(wet, 6, mode='wrap'), .1, 1) * (.45 + .55 * noise(SIZE, 60, 77)); col += (ink - col) * over[..., None]; h = h + over * .0012
    h = h - np.median(h); h = np.where(h < -.030, -.030 - .016 * np.tanh((-.030 - h) / .016), h).astype(np.float32); _, sky = shaded(h, TX); two = lambda a: a.reshape(OUT, 2, OUT, 2, -1).mean((1, 3)).squeeze()
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * TX); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * TX); k = 1 / np.sqrt(1 + gx * gx + gy * gy)
    hollow = np.clip(1 + 11 * (h - soft(h, .06)), .35, 1.05); sky = np.clip(sky * hollow, .12, 1)
    col = two(col); col *= MEAN / col.mean((0, 1)); return two(h), col, two(-gx * k), two(gy * k), two(sky)


def look(h, col, sky, folder):
    """Dry in a low sun, and wet with water in the holes."""
    tx = SPAN / OUT; h = np.tile(h, (2, 2)); col = np.tile(col, (2, 2, 1)); sky = np.tile(sky, (2, 2)); sun, _ = shaded(h, tx, (.62, .35, .42)); dry = col * (sun[..., None] * np.array([2.3, 2.1, 1.8]) + sky[..., None] * np.array([.5, .56, .66])); water = np.clip((-.012 - h) / .003, 0, 1)[..., None]
    wet = col * np.array([.41, .40, .355]) * (sky[..., None] * 1.9) * (1 - .5 * water) + water * .30; Image.fromarray((coded(np.clip(np.hstack([dry, wet]), 0, 1)) * 255).astype(np.uint8)).save(os.path.join(folder, 'mud.png'))


if __name__ == '__main__':
    folder, out = sys.argv[1:3]; h, col, nx, ny, sky = tile(folder); print('height', np.percentile(h, [1, 10, 50, 90, 99]).round(4), 'slope', np.abs(nx).mean().round(3), 'open', sky.mean().round(3))
    if os.environ.get('KEEP'): look(h, col, sky, os.environ['KEEP']); np.savez_compressed(os.path.join(os.environ['KEEP'], 'mud.npz'), h=h, col=col, nx=nx, ny=ny, sky=sky)
    byte = lambda a: np.clip(np.round(a), 0, 255).astype(np.uint8)
    for name, part, how in (('ground', np.dstack([byte(coded(col) * 255), byte(128 + h / DEEP * 127).clip(8)]), dict(quality=90, alpha_quality=95, method=6, exact=True)), ('ground-n', byte(np.dstack([.5 + .5 * nx, .5 + .5 * ny, sky]) * 255), dict(quality=92, method=6))):
        path = os.path.join(out, name + '.webp'); sheet = np.array(Image.open(path)); sheet[2 * OUT:3 * OUT, 0:OUT] = part; Image.fromarray(sheet).save(path, **how); print(path, os.path.getsize(path) // 1024, 'KB')

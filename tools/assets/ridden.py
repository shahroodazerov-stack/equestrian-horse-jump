"""Sand that horses have really gone over, worked out instead of painted.

A hoof presses a hole, the sand it moves goes into a rim, the toe digs in as it
leaves and throws a heap and clods behind it, and what stands too steep runs
back. That is done for one print after the other, horse by horse, on a tile that
repeats after 10.24 metres.

  python3 tools/assets/ridden.py bed    SCANS public/footing/sand-bed.webp      a minute and a half
  python3 tools/assets/ridden.py prints SCANS public/footing/sand-prints.webp   single prints, for the ride that is on
  python3 tools/assets/ridden.py crumb  SCANS public/footing/sand-crumb.webp    grains, crumbs and felt from close by
  python3 tools/assets/ridden.py ridden SCANS public/footing/sand-ridden.webp   for Performance

SCANS is a folder with farm_soil_disp_4k.png, farm_soil_diff_4k.jpg and
farm_soil_ao_4k.jpg from https://polyhaven.com/a/farm_soil (CC0, Amal Kumar).
web/nature/arena-sand.ts reads the files. Needs numpy, scipy, numba, Pillow.
"""
import sys, os
import numpy as np
from numba import njit
from PIL import Image
from scipy import ndimage as nd



# ---- noise that repeats after n cells
def noise(size, cells, seed):
    r = np.random.default_rng(seed).random((cells, cells), np.float32)
    t = np.arange(size, dtype=np.float32) * cells / size
    i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f); j = (i + 1) % cells; i %= cells
    a = r[i][:, i] * (1 - f) + r[i][:, j] * f
    b = r[j][:, i] * (1 - f) + r[j][:, j] * f
    return a * (1 - f[:, None]) + b * f[:, None]


@njit(fastmath=True, cache=True)
def slump(h, hold, steep, rounds):
    """What stands steeper than it can runs down, a little each round."""
    n, m = h.shape
    for k in range(rounds):
        for jj in range(1, n - 1):
            j = jj if k & 1 else n - 1 - jj
            for ii in range(1, m - 1):
                i = ii if k & 2 else m - 1 - ii
                a = h[j, i]; lim = steep * hold[j, i]
                for q in range(8):
                    dj = (0, 0, 1, -1, 1, 1, -1, -1)[q]; di = (1, -1, 0, 0, 1, -1, 1, -1)[q]
                    far = lim * (1. if q < 4 else 1.4142)
                    d = a - h[j + dj, i + di]
                    if d > far:
                        s = (d - far) * .22; a -= s; h[j + dj, i + di] += s
                h[j, i] = a


@njit(fastmath=True, cache=True)
def lump(h, turned, x, y, r, tall, sx, sy, seed, tx):
    """A clod: a crooked lump with a flat foot."""
    n, m = h.shape; R = int(r / tx * 1.3) + 2; cx = int(x / tx); cy = int(y / tx)
    for j in range(max(0, cy - R), min(n, cy + R + 1)):
        for i in range(max(0, cx - R), min(m, cx + R + 1)):
            dx = (i + .5) * tx - x; dy = (j + .5) * tx - y
            u = dx * sx + dy * sy; v = (dy * sx - dx * sy) * 1.35
            a = np.arctan2(v, u); w = r * (1 + .22 * np.sin(a * 2 + seed * 1.7) + .20 * np.sin(a * 3 + seed) + .14 * np.sin(a * 5 + seed * 2.7) + .08 * np.sin(a * 9 + seed))
            q = 1 - (u * u + v * v) / (w * w)
            if q > 0:
                h[j, i] += r * tall * np.sqrt(q); turned[j, i] = max(turned[j, i], min(1., q * 2.5))


@njit(fastmath=True, cache=True)
def crumble(h, tx, many, seed):
    """Crumbs that rolled over everything since, soles as well. The tile goes on beyond its edges."""
    np.random.seed(seed); n = h.shape[0]
    for _ in range(many):
        x = np.random.random() * n; y = np.random.random() * n; r = (.0028 + .0085 * np.random.random() ** 5) / tx; t = 6.283 * np.random.random(); long = 1 + .7 * np.random.random(); up = tx * (.35 + .45 * np.random.random())
        R = int(r) + 2; c = np.cos(t); q = np.sin(t)
        for j in range(int(y) - R, int(y) + R + 1):
            for i in range(int(x) - R, int(x) + R + 1):
                dx = i + .5 - x; dy = j + .5 - y; u = dx * c + dy * q; v = (dy * c - dx * q) * long; k = 1 - (u * u + v * v) / (r * r)
                if k > 0: h[j % n, i % n] += up * r * np.sqrt(k)


@njit(fastmath=True, cache=True)
def tread(h, turned, hold, rough, tx, cx, cy, fx, fy, sink, toe, slide, brake, side, throw, wide, seed):
    """One hoof in the middle of a window. (fx, fy) is where the toe points."""
    n, m = h.shape
    # The level it lands on: the mean of what lies there.
    s = 0.; c = 0
    for j in range(n):
        for i in range(m):
            dx = (i + .5) * tx - cx; dy = (j + .5) * tx - cy
            if dx * dx + dy * dy < .0036: s += h[j, i]; c += 1
    lev = s / max(1, c)
    moved = 0.
    ring = np.zeros((n, m), np.float32); total = 0.; heap = np.zeros((n, m), np.float32); heaped = 0.
    for j in range(n):
        for i in range(m):
            dx = (i + .5) * tx - cx; dy = (j + .5) * tx - cy
            u = dx * fx + dy * fy; v = -dx * fy + dy * fx
            if u * u + v * v > .105: continue
            w1 = rough[j, i] - .5; u += .012 * w1; v += .011 * (rough[(j * 3 + 11) % n, (i * 3 + 29) % m] - .5)
            # A hoof that slides draws its hole out behind it, one that brakes pushes on.
            a = u
            if u < 0: a = min(0., u + slide * (1 - brake))
            elif brake > 0: a = max(0., u - slide * brake)
            e = (abs(a / .069) ** 2.3 + abs(v / wide) ** 2.3) ** (1 / 2.3)
            if a < -.052: e = max(e, 1 + (-.052 - a) / .05)
            if e < 1.16:
                inside = min(1., max(0., (1.16 - e) / .30)); inside = inside * inside * (3 - 2 * inside)
                iron = np.exp(-((e - .84) / .11) ** 2) * (1. if a > -.045 else .3); frog = np.exp(-((a + .022) / .024) ** 2 - (v / .011) ** 2)
                deep = sink * (1 + .30 * a / .069) + toe * np.exp(-((a - .046) / .026) ** 2 - (v / .048) ** 2) + .0024 * iron - .0020 * frog + .0035 * (rough[(j + 53) % n, (i + 17) % m] - .5)
                to = lev - deep
                if h[j, i] > to:
                    d = (h[j, i] - to) * inside; h[j, i] -= d; moved += d
                    turned[j, i] = max(turned[j, i], inside * min(1., .10 + max(0., deep - .004) * 30))
                else:
                    # It walks loose sand into what was hollow.
                    h[j, i] += (to - h[j, i]) * inside * .55
            # The rim stands where the sand was pushed: to the side of the turn, before a braking foot, behind a pushing one.
            k = (e - 1.24) / .20
            if abs(k) < 1.6:
                lead = u / (np.sqrt(u * u + v * v) + 1e-4); out = v / (np.sqrt(u * u + v * v) + 1e-4)
                g = np.exp(-k * k * 1.6) * max(.08, .55 + .75 * lead * (2 * brake - 1) + .8 * side * out) * (.2 + 1.6 * rough[j, i]); ring[j, i] = g; total += g
            # The heap that the toe throws lies on the heel of its own print and behind it.
            t = -u - .015
            if t > 0 and t < .30:
                g = np.exp(-((t - .075) / .055) ** 2) + .35 * np.exp(-t / .10); b = v / (.045 + .30 * t)
                g *= np.exp(-b * b * 1.7) * (.15 + 1.7 * rough[j, i]); heap[j, i] = g; heaped += g
    if total > 0:
        k = moved * (.42 - .18 * throw) / total
        for j in range(n):
            for i in range(m):
                if ring[j, i] > 0:
                    d = min(.018, ring[j, i] * k); h[j, i] += d; turned[j, i] = max(turned[j, i], min(1., d * 130))
    if heaped > 0 and throw > 0:
        k = moved * .55 * throw / heaped
        for j in range(n):
            for i in range(m):
                if heap[j, i] > 0:
                    d = min(.024, heap[j, i] * k); h[j, i] += d; turned[j, i] = max(turned[j, i], min(1., d * 170))
    return moved * tx * tx


def one(h, turned, hold, rough, tx, x, y, fx, fy, kind, r, strength=1.):
    """A print of one kind. kind: 0 walk and trot, 1 canter, 2 push, 3 landing."""
    sink = [.0035, .0055, .0075, .0105][kind] * r.uniform(.75, 1.3) * strength
    toe = [.0040, .0095, .0170, .0075][kind] * r.uniform(.6, 1.4) * strength
    slide = [.004, .012, .020, .042][kind] * r.uniform(.4, 1.5)
    brake = [r.uniform(.2, .6), r.uniform(0, .5), 0., 1.][kind]
    throw = [.25, .60, .85, .35][kind] * r.uniform(.6, 1.2)
    side = r.uniform(-.8, .8)
    tread(h, turned, hold, rough, tx, x, y, fx, fy, sink, toe, slide, brake, side, throw, r.uniform(.058, .065), 0)
    # Clods: many small ones close by, a few large ones far.
    for _ in range(int([16, 46, 84, 50][kind] * r.uniform(.6, 1.4))):
        size = .0032 + .0125 * r.random() ** 3.4; far = .05 + r.exponential([.05, .09, .13, .07][kind]); a = r.normal(0, .55)
        if kind == 3 and r.random() < .6: a += np.pi
        if r.random() < .22: a = r.uniform(0, 6.283); far = .085 + .03 * r.random()
        if far > .29: continue
        px = x - np.cos(a) * far * fx + np.sin(a) * far * fy; py = y - np.cos(a) * far * fy - np.sin(a) * far * fx
        t = r.uniform(0, 6.283); lump(h, turned, px, py, size, r.uniform(.5, .95), np.cos(t), np.sin(t), r.uniform(0, 6), tx)
    slump(h, hold * 1.7, tx * .92, 4)


def bed(size=2048, tx=.005, passes=400, seed=7, quiet=.0, soil=None):
    """A tile that has been harrowed once and ridden on ever since."""
    r = np.random.default_rng(seed); span = size * tx
    n = lambda c, s: noise(size, c, seed * 100 + s)
    h = (.012 * (n(5, 1) - .5) + .007 * (n(13, 2) - .5) + .004 * (n(37, 3) - .5) + .003 * (n(101, 4) - .5)).astype(np.float32)
    turned = np.zeros_like(h); hold = (.52 + .50 * n(61, 5) * n(23, 6) + .30 * n(211, 7)).astype(np.float32)
    if soil is not None: h += .50 * np.tile(soil, (size // soil.shape[0] + 1,) * 2)[:size, :size]
    rough = (.55 * n(173, 8) + .45 * n(419, 9)).astype(np.float32); rough = (rough - rough.min()) / np.ptp(rough)
    half = 66; count = 0
    def put(x, y, fx, fy, kind, strength):
        cx, cy = int(np.floor(x / tx)), int(np.floor(y / tx)); I = np.arange(cx - half, cx + half) % size; J = np.arange(cy - half, cy + half) % size
        g = np.ix_(J, I); w = h[g].copy(); t = turned[g].copy()
        one(w, t, hold[g].copy(), rough[np.ix_((J + count * 37) % size, (I + count * 91) % size)].copy(), tx, (half + x / tx - cx) * tx, (half + y / tx - cy) * tx, fx, fy, kind, r, strength)
        # Freshly turned sand is crumbs. Their shape is that of the scanned soil.
        if soil is not None:
            q = soil[np.ix_((J * 1 + count * 131) % soil.shape[0], (I + count * 57) % soil.shape[1])]; w += q * np.clip(t - turned[g] * .55, 0, 1) * .9
        h[g] = w; turned[g] = t
    for horse in range(passes):
        # Straight or in a wide bend across the tile, at one of three paces.
        a = r.uniform(0, 6.283); x, y = r.uniform(0, span, 2); bend = r.normal(0, .05); gait = r.choice(3, p=[.25, .3, .45]); far = 0.; length = r.uniform(7, 12)
        stride = [1.7, 2.6, 3.5][gait] * r.uniform(.92, 1.08); lead = r.choice([-1, 1])
        # Where the four feet of one stride come down, along and across.
        feet = [[(0, .11), (.42, -.10), (.02, -.11), (.46, .10)], [(0, .10), (.12, -.10), (1.3, -.10), (1.42, .10)], [(0, -.11 * lead), (.95, .11 * lead), (1.05, -.10 * lead), (1.95, .09 * lead)]][gait]
        while far < length:
            for k, (on, out) in enumerate(feet):
                b = a + bend * on; fx, fy = np.cos(b), np.sin(b); on += r.normal(0, .05); out += r.normal(0, .025)
                yaw = b + r.normal(0, .12); kind = 0 if gait < 2 else (1 if r.random() < .82 else 2 if r.random() < .5 else 3)
                put(x + fx * on - fy * out, y + fy * on + fx * out, np.cos(yaw), np.sin(yaw), kind, r.uniform(.6, 1.15) * (1 - quiet)); count += 1
            a += bend * stride; x += np.cos(a) * stride; y += np.sin(a) * stride; far += stride
        if horse % 24 == 23: turned *= .72  # The top dries again.
        if horse % 40 == 39: h -= nd.gaussian_filter(h, 160, mode='wrap') * .5
    print(count, 'prints on', round(span * span), 'm2')
    return h, turned


def shaded(h, tx, sun=(.62, .35, .55)):
    """For looking at it: sun, cast shadow and open sky."""
    s = np.array(sun); s = s / np.linalg.norm(s)
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * tx); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * tx)
    l = (-gx * s[0] - gy * s[1] + s[2]) / np.sqrt(1 + gx * gx + gy * gy); dark = np.zeros_like(h)
    flat = np.hypot(s[0], s[1])
    for k in range(1, 26):
        d = k * 1.3; over = nd.shift(h, (-s[1] / flat * d, -s[0] / flat * d), order=1, mode='grid-wrap') - h - s[2] / flat * d * tx; dark = np.maximum(dark, over / (.001 + d * tx * .06))
    sky = np.clip(.86 + 9 * (h - nd.gaussian_filter(h, .035 / tx, mode='wrap')) + 22 * (h - nd.gaussian_filter(h, .009 / tx, mode='wrap')), .25, 1.1)
    return np.clip(l, 0, 1) * (1 - np.clip(dark, 0, 1)), sky


def look(h, turned, tx, name, crop=None):
    sun, sky = shaded(h, tx); c = np.array([.60, .54, .44]); light = (sun[..., None] * np.array([1.15, 1.08, .98]) * .85 + sky[..., None] * np.array([.30, .32, .35])) * c * (1 - .16 * turned[..., None])
    a = (np.clip(light, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
    if crop: a = a[crop[1]:crop[1] + crop[3], crop[0]:crop[0] + crop[2]]
    Image.fromarray(a).save(name)


def crumbs(folder, size, span=2.):
    """The scanned soil as heights in metres on a tile of two metres, without its slow waves."""
    d = np.asarray(Image.open(os.path.join(folder, 'farm_soil_disp_4k.png')), np.float32) / 65535 * .10
    d = d - nd.gaussian_filter(d, 4096 / span * .022, mode='wrap')
    k = 4096 // size
    return d.reshape(size, k, size, k).mean((1, 3)) if k > 1 else d


def soil_at(folder, tx, span=2.):
    """The crumbs with so many metres to a point, still repeating after two metres."""
    d = crumbs(folder, 1024); k = round(span / tx)
    return nd.zoom(d, k / 1024, order=1, mode='grid-wrap', grid_mode=True).astype(np.float32)


def prints(folder, n=256, tx=.0025, seed=5):
    """Sixteen single prints on level sand, four of each kind. The toe points to the right."""
    r = np.random.default_rng(seed); soil = np.tile(soil_at(folder, tx), (2, 2)); sheet = np.zeros((4 * n, 4 * n, 3)); sheet[..., 0] = 128
    edge = np.minimum(np.arange(n), np.arange(n)[::-1]) / 20.; fade = np.clip(np.minimum(edge[:, None], edge[None]), 0, 1)
    for k in range(16):
        h = np.zeros((n, n), np.float32); t = np.zeros_like(h); q = lambda c, s: noise(n, c, seed * 50 + k * 10 + s)
        hold = (.52 + .5 * q(19, 1) * q(7, 2) + .3 * q(60, 3)).astype(np.float32); rough = .55 * q(23, 4) + .45 * q(53, 5); rough = ((rough - rough.min()) / np.ptp(rough)).astype(np.float32)
        # The print lies a little ahead of the middle, because what it throws lies behind it.
        x, y = n * tx * .62, n * tx * .5; one(h, t, hold, rough, tx, x, y, 1., 0., k // 4, r, 1.); slump(h, hold * 1.7, tx * .92, 14)
        cut = nd.gaussian_filter(nd.binary_fill_holes(nd.binary_opening(h < -.0012, iterations=3)).astype(float), 1.6); cut = np.clip(cut * 1.15, 0, 1)
        h += soil[k * 37:k * 37 + n, k * 29:k * 29 + n] * np.clip(np.maximum(t, .22 * cut), 0, 1) * .9
        c = sheet[k // 4 * n:(k // 4 + 1) * n, k % 4 * n:(k % 4 + 1) * n]; c[..., 0] = np.clip(128 + h * fade / .03 * 127 + r.uniform(-.35, .35, h.shape) * (abs(h) > 1e-4), 0, 255); c[..., 1] = cut * fade * 255; c[..., 2] = np.clip(t, 0, 1) * fade * 255
    return sheet


def felt(size, span, seed=3):
    """Shreds of the felt that is mixed into the sand: bent hairs, one to three centimetres long."""
    from PIL import ImageDraw
    r = np.random.default_rng(seed); im = Image.new('L', (size * 2, size * 2)); d = ImageDraw.Draw(im); px = size * 2 / span
    for _ in range(int(260 * span * span)):
        x, y = r.uniform(0, size * 2, 2); a = r.uniform(0, 6.283); long = r.uniform(.010, .034) * px; bend = r.normal(0, .5); tone = int(r.uniform(70, 235)); pts = []
        for k in range(9): pts.append((x, y)); a += bend / 4; x += np.cos(a) * long / 8; y += np.sin(a) * long / 8
        for ox in (-size * 2, 0, size * 2):
            for oy in (-size * 2, 0, size * 2): d.line([(u + ox, v + oy) for u, v in pts], fill=tone, width=2 if r.random() < .7 else 3)
    return np.asarray(im.resize((size, size), Image.BOX), np.float32)


@njit(cache=True)
def strew(h, tx, crumbs):
    """Lay every crumb on the sand: a flattened, dented ball, partly sunk. The higher one wins, so each keeps its outline."""
    n = h.shape[0]
    for c in range(crumbs.shape[0]):
        x, y, r, flat, turn, sunk, d1, d2, p1, p2 = crumbs[c]; reach = int(r * 1.7 / tx) + 2; cx = int(x / tx); cy = int(y / tx); ground = h[cy % n, cx % n]; ct, st = np.cos(turn), np.sin(turn)
        for j in range(-reach, reach + 1):
            for i in range(-reach, reach + 1):
                u = ((cx + i) * tx - x); v = ((cy + j) * tx - y); a = (u * ct + v * st) / r; b = (v * ct - u * st) / (r * flat); t = np.arctan2(b, a)
                q = np.sqrt(a * a + b * b) / (1 + d1 * np.cos(2 * t + p1) + d2 * np.cos(5 * t + p2) + .5 * d2 * np.cos(9 * t + p1))
                if q < 1:
                    top = ground + r * (.80 * flat * np.sqrt(1 - q * q) ** .8 - sunk)
                    if top > h[(cy + j) % n, (cx + i) % n]: h[(cy + j) % n, (cx + i) % n] = top


def crumb(size=1536, span=1.5):
    """Red, green: slope of the crumbs, -1 to 1. Blue: light and dark. Alpha: felt. A metre and a half."""
    tx = span / size; r = np.random.default_rng(9); soft = lambda a, m: nd.gaussian_filter(a, m / tx, mode='wrap')
    wave = lambda m: (lambda a: a / a.std())(soft(r.random((size, size), np.float32) - .5, m)); grain = wave(.0006)
    # Shaken sand lies smooth between its crumbs. Where a hoof has thrown some, they lie close together.
    busy = np.clip(.5 + .5 * wave(.045) + .35 * wave(.015), .06, 1.6); h = .0011 * wave(.022) + .00042 * wave(.006) + .00016 * grain
    rows = []
    for count, small, large in ((60000, .0012, .0024), (19000, .0024, .0042), (2100, .0042, .0075), (110, .0075, .0120)):
        count = int(count * span * span / 4); m = count * 3; x, y = r.uniform(0, span, (2, m)); keep = np.nonzero(r.random(m) * 1.6 < busy[(y / tx).astype(int) % size, (x / tx).astype(int) % size])[0][:count]; k = len(keep)
        rows.append(np.stack([x[keep], y[keep], small * (large / small) ** r.random(k), r.uniform(.55, 1, k), r.uniform(0, 6.283, k), r.uniform(.12, .50, k), r.uniform(0, .26, k), r.uniform(.03, .15, k), r.uniform(0, 6.283, k), r.uniform(0, 6.283, k)], 1))
    rows = np.concatenate(rows)[::-1].astype(np.float64); bare = h.copy(); h = h.astype(np.float64); strew(h, tx, np.ascontiguousarray(rows)); on = np.clip((h - bare) / .0012, 0, 1); h = nd.gaussian_filter(h, .55, mode='wrap') + .00010 * grain
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * tx); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * tx); k = 1 / np.sqrt(1 + (gx * gx + gy * gy) / 1.2); gx *= k; gy *= k
    # The hollows between the crumbs see less sky. Single grains of quartz are glassy, light or dark.
    deep = sum(np.clip(soft(h, m) - h, 0, None) / m * w for m, w in ((.0018, 1.), (.004, .9), (.009, .7))); speck = r.random((size, size), np.float32); quartz = nd.gaussian_filter((speck > .988).astype(np.float32) - .9 * (speck < .010), .6, mode='wrap')
    light = .56 - .42 * np.clip(deep, 0, .7) + .030 * on + .034 * grain + .020 * wave(.004) + .42 * quartz; light += .5 - light.mean()
    print('slope', np.abs(gx).mean(), 'light', light.std(), 'deep', deep.mean())
    return np.stack([.5 + .5 * gx, .5 + .5 * gy, np.clip(light, 0, 1), felt(size, span) / 255], -1) * 255


def settled(h, tx, soil):
    """What became of it by the afternoon: here and there the leveller smeared the old prints, and crumbs lie on all of it."""
    size = h.shape[0]; o = noise(size, 9, 11) * .6 + noise(size, 31, 12) * .4; o = (o - o.mean()) / o.std(); kept = 1 / (1 + np.exp(-(o + .1) * 3.2))
    low = nd.gaussian_filter(h, .045 / tx, mode='wrap'); h = (low * .6 + (h - low) * (.38 + .62 * kept) + .45 * np.tile(soil, (size // soil.shape[0] + 1,) * 2)[:size, :size]).astype(np.float32)
    crumble(h, tx, int(1620 * (size * tx) ** 2), 3); return h


def save(a, path, **how):
    a = np.clip(np.round(a), 0, 255).astype(np.uint8); Image.fromarray(a).save(path, **how); print(path, os.path.getsize(path) // 1024, 'KB', a.shape)


if __name__ == '__main__':
    what, folder, out = sys.argv[1], sys.argv[2], sys.argv[3]; whole = dict(lossless=True, quality=100, method=6, exact=True)
    if what == 'bed':
        # Half a centimetre to a point, height between -3 and 3 cm. In grey the eye of WebP is good for a quarter of a millimetre.
        soil = soil_at(folder, .005); h, t = bed(soil=soil); h = settled(h - np.median(h), .005, soil); look(h, t * 0, .005, '/tmp/bed.png', (0, 0, 1200, 800))
        save(128 + h / .03 * 127, out, quality=94, method=6)
    if what == 'prints': save(prints(folder), out, **whole)
    if what == 'crumb':
        # Without loss: a lossy WebP keeps red against green at half the size only, and slopes turn into hair.
        a = crumb(); a[..., :3] = np.round(a[..., :3] / 4) * 4; a[..., 3] = np.round(a[..., 3] / 32) * 32; save(a, out, **whole)
    if what == 'ridden':
        # What Performance and the barn read: slope and hollow of four metres.
        tx = 4 / 1024; h, t = bed(size=1024, tx=tx, passes=70, seed=11, soil=soil_at(folder, tx)); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * tx); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * tx); _, sky = shaded(h, tx)
        save(np.stack([.5 + .5 * np.clip(gx * -.6, -1, 1), .5 + .5 * np.clip(gy * .6, -1, 1), np.clip(sky, 0, 1)], -1) * 255, out, **whole)

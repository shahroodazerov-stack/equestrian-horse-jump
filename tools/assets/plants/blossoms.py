"""The small things of a meadow and a wood, each on a square of its own: daisies, buttercups, foxgloves, thistles, clover,
leaves of autumn, a petal of a cherry. Drawn as surfaces with a height (blades.py) from curves and random numbers.

    python3 -I blossoms.py OUT.png      all sixteen side by side, to look at
"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import south
from blades import Blade, Relief, curve, mix, petals, smooth
from trees import srgb, unit

SMALL = ['poppy', 'daisy', 'butter', 'corn', 'lavender', 'heather', 'reed', 'lupin', 'maple', 'beech', 'oak', 'petal', 'plume', 'bell', 'thistle', 'clover']
tau, G = 2 * np.pi, 2.39996


def squeeze(t, w):
    """A tall drawing on a square card: the card is as narrow as the flower, so that the flower gets its shape back."""
    p = t.copy(); p[..., :3] *= p[..., 3:]; p = np.dstack([np.asarray(Image.fromarray(p[..., i].astype('f4')).resize((w, 256), Image.BOX if t.shape[1] > w * 1.5 else Image.LANCZOS)) for i in range(4)]); p[..., 3] = np.clip(p[..., 3], 0, 1); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:], 1e-3), 0, 1); q = np.zeros((256, 256, 4)); a = (256 - w) // 2; q[:, a:a + w] = p; return q


def disc(b, R, light, dark, n):
    """The middle of a daisy: a cushion of tubes set in spirals, open at the rim, still shut in the middle."""
    q = np.hypot(b.X, b.Y - 1); d = np.full(q.shape, 9.); own = np.zeros(q.shape)
    for i in range(n):
        z = R * np.sqrt((i + .5) / n); u = np.hypot(b.X - z * np.cos(i * G), b.Y - 1 - z * np.sin(i * G)); k = u < d; d[k] = u[k]; own[k] = i / n
    s = R / np.sqrt(n) * 1.1; m = q < R + s * .4; dot = np.clip(1 - (d / s) ** 2, 0, 1); c = mix(dark, light, dot ** .7 * (.45 + .55 * smooth(.05, .55, own))); b.m[m] = 1; b.c[m] = c[m]; b.h = np.where(m, .30 + .16 * np.sqrt(np.clip(1 - (q / (R * 1.15)) ** 2, 0, 1)) + .030 * dot, b.h)


def rays(b, n, R, wide, colour, layers=2, droop=.05, notch=.030, crease=.012):
    """Petals round a middle, the rows of them one above the other. Every petal has two folds and a torn tip."""
    u, v = b.X, b.Y - 1; q = np.hypot(u, v); a0 = np.arctan2(u, v)
    for l in range(layers):
        for i in b.r.permutation(n):
            a = (i + .5 * l) * tau / n + b.r.normal() * .035; r = R * b.r.uniform(.90, 1.03) * (1 - .05 * l); x = q * np.sin((a0 - a + np.pi) % tau - np.pi); y = q * np.cos(a0 - a); t = np.clip(y / r, 0, 1); w = wide * np.sin(np.pi * np.clip(t * .80 + .12, 0, 1)) ** .55 * b.r.uniform(.9, 1.08); e = np.clip(abs(x) / w, 0, 1); rim = r - notch * (1 + np.cos(x / wide * np.pi * 3)) * .5 - .35 * wide * e ** 3
            m = (y > 0) & (y < rim) & (abs(x) < w); tone = b.r.uniform(.86, 1.06); f = np.cos(x / wide * np.pi * 2.2); c = colour(t, e, f) * tone; b.m[m] = 1; b.c[m] = c[m]; b.h = np.where(m, .05 * l + b.r.uniform(0, .03) + crease * f + .030 * np.sqrt(np.clip(1 - e * e, 0, 1)) - droop * t * t, b.h)


def daisy(seed):
    b = Blade(128, 128, seed); rays(b, 17, .94, .098, lambda t, e, f: mix(mix([.50, .50, .42], [.76, .75, .70], smooth(.10, .55, t)), [.60, .59, .60], e ** 2 * .5)); disc(b, .235, [.72, .43, .022], [.28, .13, .008], 150); return b.done(.9)


def butter(seed):
    """Five petals as if they were lacquered, green in the depth, a wreath of stamens."""
    b = Blade(128, 128, seed); u, v = b.X, b.Y - 1; q = np.hypot(u, v); a0 = np.arctan2(u, v)
    for i in range(5):
        a = i * tau / 5 + b.r.normal() * .06; th = (a0 - a + np.pi) % tau - np.pi; wide = .80; e = np.clip(abs(th) / wide, 0, 1); rim = .93 * np.cos(e * np.pi / 2) ** .30 * (1 + .012 * np.sin(th * 17 + i)) - .045 * np.exp(-(th / .10) ** 2); m = (q < rim) & (abs(th) < wide); t = np.clip(q / np.maximum(rim, 1e-3), 0, 1); vein = np.cos(th * 34) * .5 + np.cos(th * 61 + i) * .5; c = mix([.42, .30, .006], [.78, .50, .010], smooth(.12, .5, t)); c = mix(c, [.84, .62, .05], smooth(.45, .7, t) * smooth(.95, .75, t) * (1 - e) * .7)
        b.m[m] = 1; b.c[m] = (c * (1 + .045 * vein)[..., None] * b.r.uniform(.90, 1.05))[m]; b.h = np.where(m, .012 * i + .22 * t * t + .06 * np.sqrt(np.clip(1 - e * e, 0, 1)) + .003 * vein, b.h)
    for i in range(70): z, a = b.r.uniform(.10, .30), b.r.random() * tau; o = np.hypot(u - z * np.sin(a), v - z * np.cos(a)) < .026; b.c[o] = [.66, .42, .02]; b.h[o] = .34
    disc(b, .12, [.42, .46, .06], [.16, .20, .02], 34); return b.done(.8)


def spike(kind, seed):
    """Foxglove and heather."""
    if kind == 'bell':
        p = Relief(80, 256, seed); r = p.r; H = 6.3; g = np.array([.085, .135, .040]); p.line([[0, 0], [.05, H * .5], [0, H]], g, .09); n = 30
        for i in range(n - 1, -1, -1):
            t = i / (n - 1); y = .8 + (H - 1.0) * t ** .9; q = 1 if i % 2 else -1; s = (1 - t) ** .55; a = np.array([q * r.uniform(.02, .10), y]); d = unit(np.array([q * r.uniform(.35, .95), -.62 + .55 * t]))
            if t > .80: p.leaf(a, [q * .8, .9 - .5 * r.random()], .34, .20, g * r.uniform(1., 1.5), None, 0, .7); continue
            l = .30 + .62 * s; w = .20 + .36 * s; c = np.array([.40, .060, .235]) * r.uniform(.8, 1.2) + np.array([.02, .05, .02]) * t; p.leaf(a, d, l, w, c, None, 0, 1.25); e = a + d * l * .86; p.leaf(e - d * .10, d, .20 * (s + .2), w * .82, np.array([.56, .26, .42]), None, 0, .9)
            for _ in range(4): p.leaf(e + r.normal(size=2) * w * .14, d, .045, .035, np.array([.16, .012, .070]))
        return squeeze(p.done(), 176)
    p = Relief(96, 256, seed); r = p.r; g = np.array([.075, .105, .032])
    for x, top in ((-.36, 4.0), (.34, 4.3), (.02, 5.2)):
        P = np.array([[x * .25, 0], [x * .8, top * .5], [x, top]]); at = lambda t: (1 - t) ** 2 * P[0] + 2 * t * (1 - t) * P[1] + t * t * P[2]; p.line([at(t) for t in np.linspace(0, 1, 9)], [.105, .070, .040], .035)
        for i in range(90): t = r.random(); q = r.choice([-1, 1]); p.leaf(at(t), [q * .8, .9], .15, .05, g * r.uniform(.7, 1.3))
        for i in range(120): t = 1 - .72 * (i / 120) ** 1.0; q = r.uniform(-1, 1); c = at(t) + [q * .23 * (1.15 - t * .7), .05]; p.leaf(c, [q * .7, -.8], r.uniform(.14, .21), .13, np.array([.33, .105, .235]) * r.uniform(.7, 1.35), None, 0, 1.2)
    return squeeze(p.done(), 208)


def reed(seed):
    """Typha: brown felt on a stalk, the spent male flowers a thin grey thread above it."""
    b = Blade(128, 128, seed); f = b.noise(.004, stretch=(1, 5)); g = b.noise(.05); x = abs(b.X + .012 * np.sin(b.Y * 2.2)); st = x < .017; b.m[st] = 1; b.c[st] = [.20, .165, .070]; b.h[st] = .02; R = .088 * np.clip(1 - ((b.Y - 1.12) / .55) ** 14, 0, 1) ** .5; k = x < R; b.m[k] = 1; b.c[k] = (np.array([.135, .058, .022]) * (1 + .22 * f + .10 * g)[..., None])[k]; b.h = np.where(k, np.sqrt(np.clip(R * R - x * x, 0, None)) + .0016 * f, b.h); up = (x < .028 + .010 * f) & (b.Y > 1.69) & (b.Y < 1.95); b.m[up] = 1; b.c[up] = (np.array([.30, .24, .15]) * (1 + .2 * f)[..., None])[up]; return b.done(.8)


def plume(seed):
    p = Relief(128, 128, seed); r = p.r; at = lambda t: np.array([.07 * np.sin(t * 2.6), .02 + 1.86 * t]); p.line([at(t) for t in np.linspace(0, .97, 12)], [.34, .26, .13], .020)
    for i in range(420): t = r.uniform(.36, .985); q = r.choice([-1, 1]); w = np.sin(np.pi * np.clip((t - .30) / .70 * .86 + .06, 0, 1)) ** .8; d = [q * r.uniform(.25, .85), 1.]; a = at(t) + [q * .06 * w * r.random(), 0]; l = (.12 + .32 * w) * r.uniform(.5, 1.); p.leaf(a, d, l, .020, np.array([.56, .46, .30]) * r.uniform(.62, 1.25), None, 0, .8, .12)
    for i in range(160): t = r.uniform(.40, .97); q = r.choice([-1, 1]); w = np.sin(np.pi * np.clip((t - .30) / .70 * .86 + .06, 0, 1)) ** .8; c = at(t) + [q * .20 * w * r.random(), .05]; p.leaf(c, [q * .4, 1], .065, .030, np.array([.46, .34, .19]) * r.uniform(.7, 1.2))
    return p.done()


def thistle(seed):
    p = Relief(128, 128, seed); r = p.r; g = np.array([.095, .125, .062]); p.line([[0, 0], [0, .9]], g, .055)
    for i in range(210): a = r.uniform(-1.08, 1.08); l = r.uniform(.52, .74) * (1 - .10 * abs(a)); o = np.array([.17 * np.sin(a), 1.12]); p.line([o, o + [l * .5 * np.sin(a) * .75, l * .5], o + [l * np.sin(a), l * np.cos(a * .8)]], np.array([.30, .070, .33]) * r.uniform(.65, 1.35), .013)
    for i in range(60): a = r.uniform(-1., 1.); l = r.uniform(.60, .78); o = np.array([.17 * np.sin(a) + l * np.sin(a), 1.12 + l * np.cos(a * .8)]); p.leaf(o, [np.sin(a), 1], .05, .020, np.array([.52, .22, .56]))
    for j in range(9, -1, -1):
        y = .72 + .052 * j; w = .27 * np.sin(np.pi * np.clip((j + 1.6) / 12.5, 0, 1)) ** .7
        for i in r.permutation(9): u = (i - 4 + .5 * (j % 2)) / 4; p.leaf([u * w * .92, y - .04], [u * .75, 1], .17, .075, g * r.uniform(.8, 1.35) * (1.1 - .3 * abs(u)), None, 0, .62); p.line([[u * w * .92 + u * .10, y + .10], [u * w * .92 + u * .17, y + .155]], [.34, .30, .15], .008)
    return p.done()


def clover(seed):
    """Three leaflets, each with its pale arrow and a rim that is finely toothed."""
    b = Blade(128, 128, seed); o = np.array([0, .78])
    for i in range(3):
        a = (i - 1) * 2.06 + b.r.normal() * .05; d = np.array([np.sin(a), np.cos(a)]); y = (b.X - o[0]) * d[0] + (b.Y - o[1]) * d[1]; x = (b.X - o[0]) * d[1] - (b.Y - o[1]) * d[0]; L = .86; t = np.clip(y / L, 0, 1); w = .43 * np.sin(np.pi * np.clip(t * .72 + .03, 0, 1)) ** .72; rim = L - .075 * np.exp(-(x / .09) ** 2) - .85 * np.clip(abs(x) - .10, 0, 1) ** 2 * 1.4; m = (y > .015) & (y < rim) & (abs(x) < w * (1 + .012 * np.sin(y * 150)))
        rib = abs(x); side = abs(((y - abs(x) * .85) * 17) % 1 - .5) * 2; vee = np.exp(-((y - .40 + abs(x) * .75) / .050) ** 2) * smooth(.0, .06, w - abs(x)); c = mix([.046, .118, .018], [.080, .165, .032], smooth(.75, 1., side) * .6); c = mix(c, [.105, .195, .050], np.exp(-(rib / .012) ** 2)); c = mix(c, [.185, .265, .115], vee * .75)
        b.m[m] = 1; b.c[m] = (c * b.r.uniform(.88, 1.1))[m]; b.h = np.where(m, .05 * i + .16 * abs(x) - .10 * x * x + .006 * side, b.h)
    b.c *= (1 + .08 * b.noise(.12))[..., None]; return b.done(.9)


def cherry(seed):
    b = Blade(128, 128, seed); half = curve([(-.93, 1.), (-.55, 1.30), (-.05, 1.57), (.45, 1.60), (.80, 1.40), (.93, 1.14), (.84, 1.0)]); b.m = b.area(np.r_[half, (half * [1, -1] + [0, 2])[::-1]]).astype(float); u, v = b.X + 1.05, b.Y - 1; q = np.hypot(u, v); th = np.arctan2(v, u); vein = np.cos(th * 46 + 2 * q); t = np.clip(q / 1.95, 0, 1); e = np.clip(abs(v) / .6, 0, 1); c = mix([.62, .20, .30], [.80, .60, .64], smooth(.02, .45, t)); c = mix(c, [.84, .70, .72], smooth(.6, 1., t) * .6); b.c = c * (1 + .030 * vein + .025 * b.noise(.1))[..., None]; b.h = .16 * e ** 2 + .10 * t ** 2 + .0035 * vein + .012 * b.noise(.14); return b.done(.8)


def fallen(kind, seed):
    """A leaf from the ground: colour that has run out from between its veins, a brown rim, holes, a stalk."""
    b = Blade(128, 128, seed); r = b.r; mir = lambda h: np.r_[h, h[::-1] * [-1, 1]]
    if kind == 'maple':
        h = np.array([(0, 1.96), (.05, 1.79), (.15, 1.80), (.11, 1.62), (.22, 1.56), (.14, 1.40), (.15, 1.24), (.30, 1.32), (.34, 1.45), (.46, 1.45), (.76, 1.66), (.71, 1.47), (.85, 1.39), (.70, 1.27), (.62, 1.13), (.38, 1.00), (.56, .96), (.68, 1.02), (.77, .92), (.97, .89), (.83, .79), (.79, .67), (.61, .70), (.38, .64), (.41, .51), (.29, .42), (.12, .46), (0, .41)]); h = np.concatenate([np.linspace(p, q, 9)[:-1] + np.outer(np.sin(np.linspace(0, np.pi, 9)[:-1]), [-.012 * np.sign(p[0] + .01), 0]) for p, q in zip(h[:-1], h[1:])]); o = (0, .43); ribs = [curve([o, (x * .5 * (.94), (y + .43) / 2 + .02), (x, y)]) for q in (-1, 1) for x, y in ((q * .70, 1.60), (q * .90, .885), (q * .35, .50))] + [curve([o, (.01, 1.2), (0, 1.90)])]; side = [curve([a[int(200 * t)], a[int(200 * t)] + unit((a[-1] - a[0]) @ np.array([[np.cos(z), -np.sin(z)], [np.sin(z), np.cos(z)]])) * .30 * (1.1 - t) * np.linalg.norm(a[-1] - a[0])]) for a in ribs for t in (.28, .42, .56, .70, .82) for z in (-.75, .75)]; young, old, brown = [.52, .040, .012], [.62, .18, .014], [.20, .050, .018]; m = b.area(mir(h))
    elif kind == 'beech':
        t = np.linspace(0, 1, 160); y = .32 + 1.60 * t; w = .56 * np.sin(np.pi * t ** 1.10 * .985 + .008) ** .82 * (1 + .018 * np.sin(t * 58)); m = b.area(mir(np.c_[w, y])); ribs = [curve([(0, .32), (.01, 1.1), (0, 1.90)])]; side = [curve([(0, .42 + i * .155), (q * .30, .60 + i * .155), (q * .58, .80 + i * .148)]) for q in (-1, 1) for i in range(8)]; young, old, brown = [.50, .235, .020], [.40, .120, .018], [.17, .066, .022]
    else:
        pts = [(0, 1.92), (.17, 1.86), (.24, 1.70), (.17, 1.58), (.34, 1.54), (.44, 1.40), (.36, 1.27), (.24, 1.24), (.42, 1.18), (.55, 1.05), (.47, .92), (.25, .92), (.40, .84), (.44, .71), (.34, .62), (.16, .68), (.22, .54), (.13, .43), (0, .40)]; m = b.area(mir(curve(pts, 300))); ribs = [curve([(0, .38), (.01, 1.1), (0, 1.88)])]; side = [curve([(0, y), (q * x * .5, y + .10), (q * x, y + .20)]) for q in (-1, 1) for x, y in ((.36, .50), (.48, .82), (.38, 1.18), (.16, 1.52))]; young, old, brown = [.30, .135, .030], [.225, .080, .022], [.115, .046, .018]
    b.m = m.astype(float); edge = np.where(m, 1, 0); from scipy.ndimage import distance_transform_edt; edge = distance_transform_edt(edge) / b.k; big, small = b.far(b.lines(ribs, (.022, .007))), b.far(b.lines(side, (.011, .004))); vein = np.minimum(big, small); net = b.net(.060); n = b.noise(.16)
    c = mix(young, old, smooth(-.6, .9, n)); c = mix(c, brown, smooth(.05, .0, edge + .02 * b.noise(.06)) * .8); c = mix(c, brown, smooth(1.1, 1.9, b.noise(.09)) * .8); pale = np.array(old) * 1.25 + [.05, .05, .01]; c = mix(c, pale, np.exp(-(vein / .012) ** 2) * .75); b.c = c * (1 + .10 * b.noise(.03) + .06 * smooth(.012, 0, net))[..., None]
    b.h = .030 * (1 - np.exp(-vein / .045)) + .010 * np.exp(-(big / .016) ** 2) + .003 * (1 - np.exp(-net / .010)) + .030 * b.noise(.22) + .05 * smooth(.10, 0, edge); b.spots(6, .022, brown, .5); st = (abs(b.X - .02 * np.sin(b.Y * 5)) < .017) & (b.Y < .46) & (b.Y > .02); b.m[st] = 1; b.c[st] = np.array(brown) * 1.5; b.h[st] = .05; return b.done(1.)


def lavender(seed):
    p = Relief(128, 128, seed); p.line([[0, 0], [0, .7]], south.grey, .035); south.head(p, [0, .66], [0, 1], 1.16, .40); return p.done()


def paint(name, seed):
    if name == 'poppy': return petals('open', seed)
    if name == 'corn': return south.flower('corn', seed)
    if name == 'lupin': return squeeze(south.lupin(seed, .45), 180)
    if name in ('bell', 'heather'): return spike(name, seed)
    if name in ('maple', 'beech', 'oak'): return fallen(name, seed)
    return dict(daisy=daisy, butter=butter, lavender=lavender, reed=reed, plume=plume, thistle=thistle, clover=clover, petal=cherry)[name](seed)


if __name__ == '__main__':
    o = np.full((1024, 1024, 3), .10)
    for i, n in enumerate(SMALL): t = paint(n, 30 + i); y, x = i // 4 * 256, i % 4 * 256; o[y:y + 256, x:x + 256] = o[y:y + 256, x:x + 256] * (1 - t[..., 3:]) + t[..., :3] * t[..., 3:]
    Image.fromarray((srgb(np.clip(o, 0, 1)) * 255).astype('u1')).save(sys.argv[1])

"""Herbs drawn by hand. The Alban hills: lavender stem by stem, poppies and
cornflowers. The Atlantic forest: leaves with windows, lobster claws, taro and
long ferns. The valleys of Montana: silky lupin.

    python3 -I south.py FLORA

All of it is drawn here, part by part, the way each plant is built. FLORA is
public/flora; it receives south.webp and south.glb, each kind at three levels
for the distance.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import beds, grow, park
from blades import K, Relief, claw, paddle, petals, taro, window
from beds import Bed
from park import G, S, strip, tau
from trees import srgb, turn, unit

CELL = {'spike0': (0, 0, 64, 512), 'spike1': (64, 0, 64, 512), 'spike2': (128, 0, 64, 512), 'bunch': (192, 0, 256, 256), 'sage': (192, 256, 256, 256), 'window': (448, 0, 256, 256), 'window1': (704, 0, 256, 256), 'taro': (448, 256, 192, 256), 'claw': (640, 256, 128, 256), 'cup': (768, 256, 128, 128), 'open': (896, 256, 128, 128), 'corn': (768, 384, 128, 128), 'cornside': (896, 384, 128, 128),
        'paddle0': (0, 512, 128, 512), 'paddle1': (128, 512, 128, 512), 'frond0': (256, 512, 192, 512), 'frond1': (448, 512, 192, 512), 'stalks': (640, 512, 128, 512), 'reed': (960, 0, 64, 256),
        'lupin0': (768, 512, 64, 256), 'lupin1': (832, 512, 64, 256), 'lupin2': (896, 512, 64, 256), 'lupin3': (960, 512, 64, 256), 'silk': (768, 768, 256, 256)}
park.CELL = CELL
grey, bloom, deep = np.array([.135, .165, .098]), np.array([.200, .140, .400]), np.array([.092, .058, .200])


def head(p, a, d, l, w, late=0., fine=True):
    """A flower head of lavender: whorls of narrow calyces that stand up and out, felted and dark, here and there an open
    flower with its two lips between them, one whorl alone further down."""
    d = unit(np.array(d, float)); e = np.array([-d[1], d[0]]); r = p.r; n = max(4, int(round(l / (w * .46)))); dry = np.array([.150, .118, .110])
    for i in range(-1, n):
        t = (i + .5) / n if i >= 0 else -.24; k = w * (.60 + .48 * np.sin(np.pi * np.clip(t * .85 + .12, 0, 1))) if i >= 0 else w * .50; c0 = np.array(a) + d * l * t; m = 9 if fine else 5
        for j in r.permutation(m):
            u = (j / (m - 1) - .5) * 2 + r.normal() * .08; f = r.random(); c = c0 + e * u * k * .20 + d * w * r.normal() * .07; col = (deep * (1 - f) + bloom * f) * (1.08 - .25 * abs(u)); col = col * (1 - late) + dry * late * r.uniform(.8, 1.3)
            p.leaf(c, d * (1.05 - .45 * abs(u)) + e * u * .95, k * r.uniform(.42, .56), w * .185, col, None, 0, .72)
        for j in range(r.integers(1, 4) if late < .3 else r.integers(0, 2)):
            u = r.uniform(-.9, .9); c = c0 + e * u * k * .52 + d * w * r.uniform(.12, .34); col = np.array([.330, .250, .580]) * r.uniform(.8, 1.15)
            for q in (-1, 0, 1): p.leaf(c, d * (.8 - .9 * abs(q)) + e * (q * .8 + u * .3), w * .17, w * .13, col * (1 - .10 * abs(q)), None, 0, 1.)


def spike(seed):
    p = Relief(64, 512, seed); r = p.r; H = 15.6; b = r.uniform(-.25, .25); top = np.array([b, H]); m = [b * .2, H * .5]; t = np.linspace(0, 1, 9)[:, None]; P = (1 - t) ** 2 * [0, 0] + 2 * t * (1 - t) * np.array(m) + t * t * (top - [0, 3.2]); p.line(P, grey * .95, .13); q = unit(P[-1] - P[-2]); p.line([P[-1], P[-1] + q * 3], grey * .8, .10); head(p, P[-1], q, 3.1, .95, .5 if seed % 3 == 2 else 0.); return p.done()


def bunch(seed):
    """Forty stems as a fan, for the plants further off."""
    p = Relief(256, 256, seed); r = p.r
    for i in range(300): a = np.clip(r.normal() * .55, -1.1, 1.1); l = r.uniform(.35, .85); x = r.normal() * .16; p.line([[x, r.uniform(-.1, .06)], [x + l * np.sin(a) * .5, l * .55], [x + l * np.sin(a), l * np.cos(a)]], grey * r.uniform(.42, 1.05), .012)
    for i in r.permutation(52): a = (i / 51 - .5) * 1.46 + r.normal() * .04; l = r.uniform(1.18, 1.56) * (1 - .10 * abs(a)); x = .10 * a; e = np.array([np.sin(a), np.cos(a)]); o = np.array([x, .05]); m = o + e * l * .5 + [0, .05]; b = o + e * l; p.line([o, m, b], grey * r.uniform(.7, 1.1), .011); head(p, b, e + [0, .12], r.uniform(.20, .31), .080, .45 * (r.random() < .16), False)
    return p.done()


def sage(seed):
    """The cushion below: narrow leaves, grey with felt."""
    p = Relief(256, 256, seed); r = p.r
    for i in range(420): a = r.normal() * .75; x = np.clip(r.normal() * .32, -.62, .62); y = min(1.2, abs(r.normal()) * .55); l = r.uniform(.20, .44); p.leaf([x, y], [np.sin(a), np.cos(a)], l, .045, grey * r.uniform(.40, 1.25) * [1, 1, 1.05], None, 0, .7, .05)
    return p.done()


def frond(seed):
    """A long fern of the forest floor: pinnae in pairs that touch each other, each cut to its rib like a comb, paler and
    younger towards the tip, with brown ones among the lowest."""
    p = Relief(192, 512, seed); r = p.r; H = 5.2; n = 27; green, young, brown = np.array([.033, .086, .013]), np.array([.080, .142, .024]), np.array([.150, .088, .032])
    for i in range(n - 1, -1, -1):
        t = (i + .5) / n; y = .35 + (H - .42) * t; L = .95 * np.sin(np.pi * (t * .885 + .10)) ** .80
        for q in (-1, 1):
            d = unit(np.array([q, .24 + .60 * t + r.normal() * .05])); l = L * r.uniform(.90, 1.04); m = max(6, int(23 * l)); old = r.random() < .22 * (t < .25); hang = r.uniform(.04, .15); shade = r.uniform(.80, 1.15); wide = .086 * min(1., (H / n) / .19)
            place = lambda u: np.array([0, y]) + d * l * u + [0, -hang * u * u * l]
            for j in range(m, 0, -1):
                u = (j - .4) / m; c = place(u); w = wide * np.clip(1.06 - u, 0, 1) ** .55 * min(1, .55 + 4 * u) + .010; f = (green * (1 - .7 * t * u) + young * .7 * t * u) if not old else green * .4 + brown * .7 * min(1, u + .3)
                for s in (-1, 1): p.leaf(c, unit(d * .62 + s * np.array([-d[1], d[0]])), w * r.uniform(.94, 1.06), l / m * 1.12, f * shade * (1.12 if s * q > 0 else .84) * r.uniform(.90, 1.12), None, 0, .55)
            p.line([place(u) for u in np.linspace(0, .97, 6)], np.array([.105, .150, .038]), .011)
    p.line([[0, 0], [.01, H * .6], [0, H]], [.13, .118, .045], .030); return p.done()


def flower(kind, seed):
    """A cornflower from above and from the side."""
    p = Relief(128, 128, seed); r = p.r; blue = np.array([.095, .125, .47])
    if kind == 'corn':
        for i in range(11): a = i * tau / 11 + r.normal() * .08; d = np.array([np.sin(a), np.cos(a)]); e = np.array([-d[1], d[0]]); o = np.array([0, 1]) + d * .18; p.d.polygon(p.at([o, o + d * .52 + e * .10, o + d * .76 + e * .20, o + d * .62 + e * .06, o + d * .78, o + d * .62 - e * .06, o + d * .76 - e * .20, o + d * .52 - e * .10]), fill=p.ink(blue * r.uniform(.75, 1.3), .06))
        for i in range(24): a = r.random() * tau; q = r.uniform(0, .26); p.line([[0, 1], [q * np.cos(a), 1 + q * np.sin(a)]], [.11, .040, .26], .05, .2)
    if kind == 'cornside':
        for i in range(9): a = (i / 8 - .5) * 2.3; d = np.array([np.sin(a), np.cos(a)]); e = np.array([-d[1], d[0]]); o = np.array([0, .62]); p.d.polygon(p.at([o, o + d * .55 + e * .09, o + d * .92 + e * .17, o + d * .78, o + d * .92 - e * .17, o + d * .55 - e * .09]), fill=p.ink(blue * r.uniform(.7, 1.3), .06))
        x, y = p.at([0, .40])[0]; s = .19 * p.k; p.d.ellipse([x - s * .85, y - s * 1.3, x + s * .85, y + s * 1.3], fill=p.ink([.10, .12, .055]))
    return p.done()


def stalks(seed):
    """Hairy stems and the leaves of a poppy at their foot, cut to the rib into narrow lobes, and a bud that still hangs."""
    p = Relief(128, 512, seed); r = p.r; g = np.array([.100, .140, .058])
    def cut(a, d, l, f):
        d = unit(np.array(d, float)); m = 8
        for j in range(m, 0, -1):
            u = j / (m + .5); c = np.array(a) + d * l * u + [0, -.18 * l * u * u]
            for s in (-1, 1): e = unit(d * .85 + s * np.array([-d[1], d[0]])); k = l * .30 * np.sin(np.pi * min(1, u * .8 + .16)) * r.uniform(.8, 1.2); p.leaf(c, e, k, k * .30, f * r.uniform(.85, 1.1), None, 0, .8); p.leaf(c + e * k * .45, unit(e + d * .8 * s), k * .45, k * .20, f, None, 0, .8)
        p.leaf(np.array(a) + d * l * .86 + [0, -.14 * l], d, l * .26, l * .085, f); p.line([a, np.array(a) + d * l * .5 + [0, -.045 * l], np.array(a) + d * l * .9 + [0, -.146 * l]], f * 1.25, .022)
    for i in range(7):
        x = (i / 6 - .5) * 1.3; b = [np.clip(x * 1.1 + r.normal() * .08, -.92, .92), r.uniform(3.4, 5.6)]; P = [[x * .4, -.1], [x * .9, b[1] * .5], b]; p.line(P, g * r.uniform(.7, 1.2), .034)
        for _ in range(60): u = r.random(); c = np.array(P[0]) * (1 - u) ** 2 + 2 * u * (1 - u) * np.array(P[1]) + u * u * np.array(P[2]); p.line([c, c + [r.choice([-1, 1]) * .055, r.uniform(-.01, .03)]], g * 1.7, .006)
    for i in range(13): x = np.clip(r.normal() * .20, -.4, .4); cut([x, r.uniform(-.05, .5)], [np.clip(r.normal() * .7 - x, -.7, .7), 1], r.uniform(.8, 1.7), g * r.uniform(.6, 1.1))
    for i in range(4): cut([r.uniform(-.4, .4), r.uniform(.8, 2.)], [r.uniform(-.6, .6), .9], r.uniform(.5, .9), g * r.uniform(.8, 1.15))
    c = np.array([.52, 4.5]); p.line([[.30, 0], [.46, 3.2], [.50, 4.75], [.56, 4.72], [.55, 4.55]], g, .030); p.leaf(c + [.03, .14], [0, -1], .30, .19, g * .85, None, 0, .9); return p.done()


def lupin(seed, open_):
    """Lupinus sericeus: a loose spike of pea flowers in whorls. The lowest are over and brown, those in the
    middle stand open with a pale patch on the banner, the top is still grey bud. open_ says how far it has come."""
    p = Relief(64, 256, seed); r = p.r; H = 7.7; g = np.array([.150, .172, .108]); blue, pale, white, brown = [np.array(c) for c in ([.112, .104, .330], [.225, .215, .450], [.400, .385, .510], [.165, .118, .080])]
    lean = r.uniform(-.25, .25); X = lambda y: lean * (y / H) ** 2; foot = r.uniform(3.0, 3.6); p.line([[X(y), y] for y in np.linspace(0, H - .3, 9)], g, .15)
    n = r.integers(13, 17)
    for i in range(n):                                                   # from the foot to the tip, the later ones lie on top
        t = i / (n - 1); y = foot + (H - foot - .25) * t ** .92; late = np.clip((open_ - t) / .30, 0, 1); bud = np.clip((t - open_ - .18) / .25, 0, 1); wide = .66 * (1 - .74 * t ** 1.5); size = .36 * (1 - .46 * t)
        for j in r.permutation(5):
            u = (j - 2) / 2 + r.normal() * .10; c = np.array([X(y) + u * wide, y + .12 * (1 - abs(u)) + r.normal() * .05]); q = np.sign(u) or 1.; f = r.uniform(.78, 1.20) * (1.06 - .20 * abs(u))
            if r.random() < .13: continue                                # one that fell, or never opened
            if late > .75 and r.random() < .80:                          # over: a dry rag or a small silky pod
                a = np.array([q * .75, .55]); p.leaf(c - a * .05, a, size * 1.5, .19, (g * 1.25 if r.random() < .5 else brown) * f, None, 0, .7, .2); continue
            if bud > .5: p.leaf(c - [u * .12, .22], [u * .55, 1], size * 2.0, size * 1.25, (np.array([.205, .222, .215]) * bud + blue * 1.3 * (1 - bud) * .8) * f); continue
            fade = .55 * late; body = blue * (1 - fade) + np.array([.150, .080, .165]) * fade; 
            p.line([[X(y), y - .10], c], g * .9, .04)
            # Wings below, the banner behind and above them, bent back, its middle white and later wine red.
            o = np.array([u * .75 + r.normal() * .15, 1.]); p.leaf(c - [0, size * .30], o, size * 1.75, size * 1.30, (pale * (1 - fade) + body * fade) * f, None, 0, .62); p.leaf(c - [0, size * .05], o, size * .85, size * .34, (white * (1 - late) + np.array([.30, .12, .22]) * late) * f, None, 0, .7)
            for z in (-1, 1): p.leaf(c - [0, size * .22], [u * 1.1 + z * .62, .12 + .3 * r.random()], size * 1.15, size * .78, body * f * r.uniform(.85, 1.1), None, 0, .6)
    return p.done()


def silk(seed):
    """The leaves of a lupin: seven to nine narrow fingers from one point, grey with silky hair, held at all heights."""
    p = Relief(256, 256, seed); r = p.r; g = np.array([.118, .150, .078])
    for i in range(34):
        x = r.normal() * .34; y = r.uniform(.25, 1.45) * (1 - .35 * abs(x)); c = np.array([x * 1.25, y]); p.line([[x * .30, 0], [x * .8, y * .55], c], g * r.uniform(.6, .9), .016); m = r.integers(7, 10); a0 = r.normal() * .5; squash = r.uniform(.45, .95); f = r.uniform(.55, 1.25)
        for j in range(m): a = a0 + (j / (m - 1) - .5) * 4.6; d = np.array([np.sin(a), np.cos(a) * squash]); p.leaf(c, d, r.uniform(.24, .34) * np.hypot(*d), .062, g * f * (1.15 if np.cos(a) > 0 else .85), None, 0, .62, .10)
    return p.done()


def reed(seed):
    p = Relief(64, 256, seed); p.line([[0, 0], [0, 7.9]], [.115, .160, .040], .5); p.line([[-.12, 0], [-.12, 7.9]], [.16, .22, .055], .16); return p.done()


def sheet(flora):
    s = np.zeros((S * K, S * K, 4), 'f4'); s[..., :3] = .1
    art = {f'spike{i}': spike(20 + i) for i in range(3)} | dict(bunch=bunch(31), sage=sage(32), window=window(33), window1=window(36), taro=taro(34), claw=claw(35), paddle0=paddle(37), paddle1=paddle(38), frond0=frond(39), frond1=frond(40), stalks=stalks(41), reed=reed(42), silk=silk(43)) | {f'lupin{i}': lupin(60 + i, o) for i, o in enumerate((.10, .34, .62, .22))} | {k: petals(k, 50 + i) for i, k in enumerate(('open', 'cup'))} | {k: flower(k, 52 + i) for i, k in enumerate(('corn', 'cornside'))}
    for n, t in art.items(): x, y = [K * v for v in CELL[n][:2]]; i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); h, w = t.shape[:2]; s[y:y + h, x:x + w, :3] = t[..., :3][i[0], i[1]]; s[y:y + h, x:x + w, 3] = t[..., 3]
    Image.fromarray(grow.im8(np.dstack([srgb(np.clip(s[..., :3], 0, 1)), s[..., 3]])), 'RGBA').save(flora + '/south.webp', quality=82, method=6, alpha_quality=70, exact=True)


def face(b, at, yaw, tilt, name, w):
    """A flower that lies open to the sky."""
    x, y, cw, ch = CELL[name]; q = np.array([[[-.5, 0, -.5], [.5, 0, -.5]], [[-.5, 0, .5], [.5, 0, .5]]]) * w; R = turn(yaw, tilt); b.grid(q @ R.T + at, np.array([[[x + 1, y + 1], [x + cw - 1, y + 1]], [[x + 1, y + ch - 1], [x + cw - 1, y + ch - 1]]]) / S, sway=1.)


def blade(b, at, yaw, name, l, w, arc, rows, cols, cup=.2, hang=.0, wave=.0, wax=0., foot=0.):
    """A broad leaf with a body: it rises from its rib like a shallow boat, its rims hang again and run in waves, one half
    higher than the other. foot is how far the picture reaches behind the place where the stalk holds it."""
    if cols < 2: strip(b, at, yaw, name, l, w, arc, rows); b.C[-1][:, 2] = wax; return
    x, y, cw, ch = CELL[name]; r = b.r; fine = 24; s = np.linspace(0, 1, fine * rows + 1); a = arc[0] + (arc[1] - arc[0]) * s; m = np.stack([np.sin(a), np.cos(a)], 1); d = np.r_[[[0, 0]], np.cumsum((m[1:] + m[:-1]) / 2 * l / (fine * rows), 0)]; d -= d[int(foot * fine * rows)]; d, m, t = d[::fine], m[::fine], s[::fine]
    u = np.linspace(-1, 1, cols + 1); N = np.stack([-m[:, 1], m[:, 0]], 1); half = w / 2 * u; v = abs(u); lean, f1, f2 = r.normal() * .16, r.uniform(0, tau), r.uniform(0, tau); h = w / 2 * (cup * (v - .15 * v * v)[None, :] * (1 - .35 * t)[:, None] - hang * (v ** 2.6)[None, :] + lean * u[None, :] * np.sin(np.pi * t)[:, None] + wave * (v ** 1.6)[None, :] * np.where(u > 0, np.sin(t[:, None] * 11 + f1), np.sin(t[:, None] * 9.4 + f2)))
    q = np.zeros((rows + 1, cols + 1, 3)); q[..., 0] = d[:, :1] + N[:, :1] * h; q[..., 1] = d[:, 1:] + N[:, 1:] * h; q[..., 2] = half; uv = np.stack([np.broadcast_to(x + 1.5 + (u + 1) / 2 * (cw - 3), q.shape[:2]), np.broadcast_to((y + ch - 2 - t * (ch - 4))[:, None], q.shape[:2])], -1) / S; b.grid(q @ turn(yaw).T + at, uv, sway=1., dye=wax)


KINDS = ['lavandin', 'campo', 'window', 'heliconia', 'taro', 'fronds', 'lupin']


def build(kind, level):
    b = Bed(130 + KINDS.index(kind), level); r = b.r; f = lambda *a: a[level]; ring = lambda i, n, q: np.array([q * np.sqrt((i + .4) / n) * np.cos(i * G), -.015, q * np.sqrt((i + .4) / n) * np.sin(i * G)])
    if kind == 'lavandin':                                               # a dome of stems on a grey cushion
        for i in range(f(6, 4, 0)): a = i * G; strip(b, ring(i, 6, .16) + [0, .02, 0], -a, 'sage', .30, f(.36, .42, .5), (.35, .95), f(2, 1, 1))
        for i in range(f(7, 5, 3)): a = i * (G if level < 2 else np.pi / 3); strip(b, ring(i, 7, .13 if level < 2 else .0) + [0, .03, 0], -a, 'bunch', r.uniform(.50, .60), f(.58, .66, .86), (f(.10, .10, .0), f(.34, .32, .0)), f(2, 1, 1))
        for i in range(f(34, 0, 0)): a = i * G; q = np.sqrt((i + .5) / 34); strip(b, ring(i, 34, .17) + [0, .05, 0], -a + r.normal() * .3, f'spike{i % 3}', r.uniform(.44, .60) * (1.04 - .14 * q), .062, (.12 + .50 * q, .30 + .72 * q), 2)
    if kind == 'campo':
        for i in range(f(4, 3, 2)): strip(b, ring(i, 4, .22), i * 2.2, 'stalks', r.uniform(.42, .62), f(.16, .19, .26), (r.uniform(-.1, .1), r.uniform(.05, .3)), f(2, 1, 1), cross=level == 0)
        for i in range(f(12, 9, 6)):
            corn = i % 4 == 3; at = ring(i, 12, .40); h = r.uniform(.34, .56) * (1.05 if corn else 1); top = np.array([at[0] * 1.1, h, at[2] * 1.1]); w = (.050 if corn else .078) * r.uniform(.8, 1.15) * f(1, 1.12, 1.35)
            if level < 2: strip(b, [at[0] * .8, 0, at[2] * .8], -i * G, 'reed', h * 1.0, .0055, (.02, .02), 1)
            strip(b, top - [0, w * .35, 0], r.uniform(0, tau), 'cornside' if corn else 'cup', w * .95, w, (0, .0), 1, cross=level < 2)
            if level < 2: face(b, top + [0, w * .32, 0], r.uniform(0, tau), r.uniform(-.5, .5), 'corn' if corn else 'open', w * 1.05)
    def stem(a, c, w):                                                   # a green stalk from the ground to the foot of its leaf
        a, c = np.array(a, float), np.array(c, float); x, y, cw, ch = CELL['reed']; side = unit(np.cross(c - a, [.3, .2, 1.])) * w; t = np.linspace(0, 1, 3)[:, None, None]; m = (a + c) / 2 + [0, .10 * abs(c[1] - a[1]), 0]; P = (1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * c; b.grid(P + np.array([-1, 1.])[None, :, None] * side, np.stack(np.broadcast_arrays(x + 32 + np.array([-9, 9.])[None], y + 250 - t[..., 0] * 240), -1) / S, sway=.5)
    if kind == 'window':
        for i in range(f(8, 6, 4)): a = i * G; at = ring(i, 8, .16); rise = r.uniform(.35, .95); out = r.uniform(.22, .52); top = at + [out * np.cos(a), rise, out * np.sin(a)]; L = r.uniform(.36, .54) * f(1, 1.05, 1.2); [stem(at, top, .009) for _ in range(level < 2)]; blade(b, top, -a, 'window1' if i % 2 else 'window', L, L * 1.02, (r.uniform(.9, 1.3), r.uniform(1.9, 2.5)), f(6, 3, 1), f(6, 4, 1), .30, .22, .05, 1., .22)
    if kind == 'taro':
        for i in range(f(6, 5, 3)): a = i * G; at = ring(i, 6, .12); rise = r.uniform(.40, 1.05); out = r.uniform(.12, .40); top = at + [out * np.cos(a), rise, out * np.sin(a)]; L = r.uniform(.42, .66); [stem(at, top, .010) for _ in range(level < 2)]; blade(b, top, -a, 'taro', L, L * .78, (r.uniform(1.1, 1.5), r.uniform(2.0, 2.6)), f(7, 3, 1), f(6, 4, 1), .34, .16, .09, .8, .27)
    if kind == 'heliconia':
        for i in range(f(9, 7, 4)): a = i * G; at = ring(i, 9, .24); blade(b, at + [0, r.uniform(.05, .5), 0], -a, f'paddle{i % 2}', r.uniform(.95, 1.55), r.uniform(.24, .33), (r.uniform(.02, .16), r.uniform(.55, 1.55)), f(9, 5, 2), f(4, 2, 1), .36, .20, .10, .7)
        for i in range(f(3, 3, 2)): a = i * 2.2 + .6; at = ring(i, 3, .22); rise = r.uniform(.75, 1.20); top = at * [1.5, 1, 1.5] + [0, rise, 0]; [stem(at, top, .009) for _ in range(level < 2)]; strip(b, top - [0, .02, 0], -a, 'claw', r.uniform(.36, .50), .21, (0, r.uniform(.1, .4)), 1, cross=level == 0)
    if kind == 'fronds':
        for i in range(f(11, 8, 5)): a = i * G; blade(b, ring(i, 11, .09), -a + r.normal() * .2, f'frond{i % 2}', r.uniform(.75, 1.25), r.uniform(.28, .38) * f(1, 1.05, 1.15), (r.uniform(.15, .55), r.uniform(1.5, 2.3)), f(9, 5, 2), f(4, 2, 1), .20, .34, .03, .06)
    if kind == 'lupin':                                                  # some stand alone, some bring ten spikes out of one crown
        n = f(9, 7, 4)
        for i in range(f(5, 4, 2)): a = i * (G if level < 2 else np.pi / 2); strip(b, ring(i, 5, .10 if level < 2 else 0.) - [0, .02, 0], -a, 'silk', r.uniform(.26, .38), f(.30, .34, .44), (r.uniform(.0, .2), r.uniform(.2, .6)), f(2, 1, 1))
        for i in range(n): a = i * G; q = np.sqrt((i + .5) / n); strip(b, ring(i, n, .19) + [0, .015, 0], r.uniform(0, tau), 'lupin%d' % [0, 1, 3, 1, 2, 0, 1, 3, 2][i], r.uniform(.30, .54) * (1.06 - .26 * q), f(.072, .078, .105), (r.uniform(-.05, .10), r.uniform(.02, .34) * (.4 + q)), f(2, 1, 1), cross=level < 2)
    for i in range(len(b.C)): b.C[i][:, 3] = np.clip(b.P[i][:, 1] / .9, 0, 1) ** .8
    return b


if __name__ == '__main__':
    flora = sys.argv[1]; sheet(flora); res = {}
    for k in KINDS:
        for level, end in enumerate(('', '-far', '-thin')): res[k + end], _ = build(k, level).done()
    beds.write(flora + '/south.glb', res)

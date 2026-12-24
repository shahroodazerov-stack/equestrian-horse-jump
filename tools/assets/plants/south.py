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
from beds import Bed
from park import G, S, Pen, strip, tau
from trees import srgb, turn, unit

CELL = {'spike0': (0, 0, 64, 512), 'spike1': (64, 0, 64, 512), 'spike2': (128, 0, 64, 512), 'bunch': (192, 0, 256, 256), 'sage': (192, 256, 256, 256), 'window': (448, 0, 256, 256), 'window1': (704, 0, 256, 256), 'taro': (448, 256, 192, 256), 'claw': (640, 256, 128, 256), 'cup': (768, 256, 128, 128), 'open': (896, 256, 128, 128), 'corn': (768, 384, 128, 128), 'cornside': (896, 384, 128, 128),
        'paddle0': (0, 512, 128, 512), 'paddle1': (128, 512, 128, 512), 'frond0': (256, 512, 192, 512), 'frond1': (448, 512, 192, 512), 'stalks': (640, 512, 128, 512), 'reed': (960, 0, 64, 256),
        'lupin0': (768, 512, 64, 256), 'lupin1': (832, 512, 64, 256), 'lupin2': (896, 512, 64, 256), 'lupin3': (960, 512, 64, 256), 'silk': (768, 768, 256, 256)}
park.CELL = CELL
grey, bloom, deep = np.array([.145, .175, .100]), np.array([.250, .155, .500]), np.array([.105, .058, .235])


def head(p, a, d, l, w, late=0.):
    """A flower head of lavender: whorls of calyces with open lips here and there, one whorl alone below them."""
    d = unit(np.array(d, float)); e = np.array([-d[1], d[0]]); n = max(4, int(round(l / (w * .52))))
    for i in range(-1, n):
        t = (i + .5) / n if i >= 0 else -.20; k = w * (.62 + .5 * np.sin(np.pi * np.clip(t * .85 + .12, 0, 1))) if i >= 0 else w * .55
        for j in range(7): u = (j - 3) / 3; c = np.array(a) + d * (l * t + p.r.normal() * w * .10 + abs(u) * w * .10) + e * u * k * .5; f = p.r.random(); col = deep * (1 - f) + bloom * f; col = col * (1 - late) + np.array([.17, .125, .13]) * late; x, y = p.at(c)[0]; s = w * p.k * p.r.uniform(.11, .19); p.d.ellipse([x - s, y - s * 1.7, x + s, y + s * 1.3], fill=p.ink(col, .14))
        for j in range(3): c = np.array(a) + d * (l * t + p.r.normal() * w * .16) + e * p.r.uniform(-.6, .6) * k; x, y = p.at(c)[0]; s = w * p.k * .10; p.d.ellipse([x - s, y - s, x + s, y + s], fill=p.ink(np.array([.42, .30, .70]) * (1 - .5 * late), .1))


def spike(seed):
    p = Pen(64, 512, seed); r = p.r; H = 15.6; b = r.uniform(-.25, .25); top = np.array([b, H]); m = [b * .2, H * .5]; t = np.linspace(0, 1, 9)[:, None]; P = (1 - t) ** 2 * [0, 0] + 2 * t * (1 - t) * np.array(m) + t * t * (top - [0, 3.2]); p.line(P, grey * .95, .13); q = unit(P[-1] - P[-2]); p.line([P[-1], P[-1] + q * 3], grey * .8, .10); head(p, P[-1], q, 3.1, .95, .5 if seed % 3 == 2 else 0.); return p.done()


def bunch(seed):
    """Forty stems as a fan, for the plants further off."""
    p = Pen(256, 256, seed); r = p.r
    for i in range(300): a = r.normal() * .62; l = r.uniform(.35, .95); x = r.normal() * .16; p.line([[x, 0], [x + l * np.sin(a) * .5, l * .55], [x + l * np.sin(a), l * np.cos(a)]], grey * r.uniform(.42, 1.05), .012)
    for i in r.permutation(52): a = (i / 51 - .5) * 1.72 + r.normal() * .05; l = r.uniform(1.25, 1.62) * (1 - .10 * abs(a)); x = .10 * a; e = np.array([np.sin(a), np.cos(a)]); o = np.array([x, .05]); m = o + e * l * .5 + [0, .05]; b = o + e * l; p.line([o, m, b], grey * r.uniform(.7, 1.1), .011); head(p, b, e + [0, .12], r.uniform(.20, .31), .074, .45 * (r.random() < .16))
    return p.done()


def sage(seed):
    """The cushion below: narrow leaves, grey with felt."""
    p = Pen(256, 256, seed); r = p.r
    for i in range(420): a = r.normal() * .75; x = r.normal() * .34; y = abs(r.normal()) * .55; l = r.uniform(.22, .52); p.leaf([x, y], [np.sin(a), np.cos(a)], l, .045, grey * r.uniform(.40, 1.25) * [1, 1, 1.05], None, 0, .7, .05)
    return p.done()


def window(seed):
    """Monstera: a heart as wide as a saddle, slit from its rim almost to the rib, with a row of holes beside it."""
    p = Pen(256, 256, seed); r = p.r; t = np.linspace(-np.pi, np.pi, 90); rad = .92 * (1 - .10 * np.cos(t)); X = np.sin(t) * rad * (.98 - .12 * (np.cos(t) > 0) * np.cos(t)); Y = 1.02 + np.cos(t) * .92; Y = np.where(abs(t) > 2.72, Y + (abs(t) - 2.72) * 1.05, Y); green = np.array([.022, .066, .010])
    for q, f in ((-1, .82), (1, 1.18)): k = X * q >= -.001; p.d.polygon(p.at(np.r_[np.c_[X[k], Y[k]][np.argsort(-Y[k])] if False else np.c_[np.where(X * q > 0, X, 0), Y]]), fill=p.ink(green * f, .02))
    rib = lambda y: np.array([0, y]); ys = np.linspace(.42, 1.62, 6)
    for q in (-1, 1):
        for y in ys: e = np.array([q * .95 * np.sqrt(max(.02, 1 - ((y + .30 - 1.02) / .95) ** 2)) * .93, y + .30]); p.line([rib(y), (rib(y) + e) / 2 + [0, .05], e], green * 1.7, .014)
        for i, y in enumerate((ys[1:] + ys[:-1]) / 2 + .05):
            if r.random() < .12: continue
            a = np.array([q * r.uniform(.30, .44), y + .13]); e = np.array([q * 1.10, y + .42]); w = r.uniform(.062, .100); p.d.polygon(p.at([a, e + [0, w * 1.5], e - [0, w * 1.5]]), fill=(0, 0, 0, 0)); x_, y_ = p.at(a)[0]; s = w * p.k * .7; p.d.ellipse([x_ - s, y_ - s, x_ + s, y_ + s], fill=(0, 0, 0, 0))
            if r.random() < .6: x_, y_ = p.at([q * .17, y + .07])[0]; s = .034 * p.k; p.d.ellipse([x_ - s * 1.3, y_ - s, x_ + s * 1.3, y_ + s], fill=(0, 0, 0, 0))
    p.line([[0, .30], [0, 1.9]], green * 2.4, .026); return p.done()


def taro(seed):
    """Xanthosoma: an arrowhead of thin leaf that glows against the sun."""
    p = Pen(192, 256, seed); green = np.array([.032, .090, .010]); H = 2.6
    for q, f in ((-1, .84), (1, 1.14)): p.d.polygon(p.at([[0, .62], [q * .30, .10], [q * .62, .06], [q * .86, .42], [q * .93, .85], [q * .80, 1.40], [q * .45, 2.05], [0, H]]), fill=p.ink(green * f, .02))
    for q in (-1, 1):
        for y, x, o in ((.70, .50, -.50), (.80, .84, -.05), (1.05, .86, .28), (1.35, .68, .42), (1.70, .46, .42)): p.line([[0, y], [q * x * .5, y + o * .42], [q * x, y + o]], green * 1.9, .016)
    p.line([[0, .55], [0, H - .05]], green * 2.2, .034); return p.done()


def claw(seed):
    """Heliconia: boats of wax, scarlet with a yellow and green rim, left and right of a bent stalk."""
    p = Pen(128, 256, seed); r = p.r; red = np.array([.56, .035, .018]); P = np.array([[.12 * (1 if i % 2 else -1) * (1 - i / 9), .25 + i * .44] for i in range(8)]); p.line(np.r_[[[0, 0]], P], red * .8, .09)
    for i in range(7, -1, -1): q = 1 if i % 2 else -1; L = .92 * (1 - .085 * i); d = unit(np.array([q * 1., .62 + .05 * i])); e = np.array([-d[1], d[0]]) * q; a = P[i]; t = np.linspace(0, 1, 12)[:, None]; mid = a + d * L * t + [0, .10] * t * t; low = mid - e * .20 * np.sin(np.pi * t ** .62) ** .9; p.d.polygon(p.at(np.r_[mid, low[::-1]]), fill=p.ink(red * r.uniform(.85, 1.2), .05)); p.d.polygon(p.at(np.r_[mid, (mid - e * .075 * np.sin(np.pi * t ** .7))[::-1]]), fill=p.ink([.70, .42, .030], .05)); p.line(mid[6:], [.16, .26, .04], .035)
    return p.done()


def paddle(seed):
    """The leaf of a heliconia or a small banana, torn by the wind between its veins."""
    p = Pen(128, 512, seed); r = p.r; H = 7.8; t = np.linspace(0, 1, 60); w = .90 * np.sin(np.pi * np.clip(t * .97 + .02, 0, 1) ** .72) ** .55; green = np.array([.042, .104, .012]); y = .6 + (H - .6) * t
    for q, f in ((-1, .84), (1, 1.14)): p.d.polygon(p.at(np.r_[np.c_[np.zeros(60), y], np.c_[q * w, y][::-1]]), fill=p.ink(green * f, .02))
    for q in (-1, 1):
        for i in range(46): u = (i + .5) / 46; ww = np.interp(u, t, w); yy = .6 + (H - .6) * u; p.line([[0, yy], [q * np.interp(min(1, u + .034), t, w) * .95, yy + .26]], green * r.uniform(1.12, 1.55), .012)
        for i in range(r.integers(4, 8)): u = r.uniform(.12, .92); yy = .6 + (H - .6) * u; k = r.uniform(.03, .10); p.d.polygon(p.at([[q * r.uniform(.12, .5), yy + .1], [q * 1.1, yy + .36 + k], [q * 1.1, yy + .30 - k]]), fill=(0, 0, 0, 0))
    p.line([[0, 0], [0, H - .1]], green * 2.6, .06); return p.done()


def frond(seed):
    """A long fern of the forest floor: pinnae in pairs, each cut like a comb."""
    p = Pen(192, 512, seed); r = p.r; H = 5.2; n = 21; green = np.array([.046, .112, .013])
    for i in range(n - 1, -1, -1):
        t = (i + .5) / n; y = .35 + (H - .4) * t; L = .97 * np.sin(np.pi * (t * .885 + .10)) ** .80
        for q in (-1, 1):
            d = unit(np.array([q, .28 + .55 * t + r.normal() * .04])); l = L * r.uniform(.9, 1.05); m = max(5, int(15 * l))
            for j in range(m): u = (j + .5) / m; c = np.array([0, y]) + d * l * u + [0, -.10 * u * u * l]; w = .092 * (1 - u) ** .5 + .012; [p.leaf(c, unit(d * .75 + s * np.array([-d[1], d[0]])), w, .045, green * (1.14 if s > 0 else .80) * r.uniform(.85, 1.25), None, 0, .6) for s in (-1, 1)]
            p.line([[0, y], np.array([0, y]) + d * l * .96], green * 1.5, .010)
    p.line([[0, 0], [.01, H * .6], [0, H]], [.12, .105, .040], .026); return p.done()


def flower(kind, seed):
    """A poppy from above and from the side, a cornflower from above and from the side."""
    p = Pen(128, 128, seed); r = p.r; red, blue = np.array([.50, .046, .026]), np.array([.095, .125, .47])
    if kind == 'open':
        for i in range(4): a = i * tau / 4 + r.normal() * .1; [p.d.polygon(p.at([[0, 1]] + [[(.55 + .40 * np.cos(u * .9)) * np.sin(a + u) * 1.0, 1 + (.55 + .40 * np.cos(u * .9)) * np.cos(a + u)] for u in np.linspace(-1.0, 1.0, 13)]), fill=p.ink(red * (1.15 if i % 2 else .80), .04))]
        for i in range(46): a = r.random() * tau; q = r.uniform(.12, .30); x, y = p.at([q * np.cos(a), 1 + q * np.sin(a)])[0]; p.d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=p.ink([.014, .010, .014]))
        x, y = p.at([0, 1])[0]; s = .14 * p.k; p.d.ellipse([x - s, y - s, x + s, y + s], fill=p.ink([.10, .13, .05]))
    if kind == 'cup':
        for a, f in ((-.42, .72), (.42, .80), (-.14, 1.10), (.2, 1.22)): t = np.linspace(-1, 1, 15); p.d.polygon(p.at([[0, .10]] + [[a * .7 + .62 * u, 1.22 + .26 * np.cos(u * 1.5) + r.normal() * .03] for u in t]), fill=p.ink(red * f, .04))
    if kind == 'corn':
        for i in range(11): a = i * tau / 11 + r.normal() * .08; d = np.array([np.sin(a), np.cos(a)]); e = np.array([-d[1], d[0]]); o = np.array([0, 1]) + d * .18; p.d.polygon(p.at([o, o + d * .52 + e * .10, o + d * .76 + e * .20, o + d * .62 + e * .06, o + d * .78, o + d * .62 - e * .06, o + d * .76 - e * .20, o + d * .52 - e * .10]), fill=p.ink(blue * r.uniform(.75, 1.3), .06))
        for i in range(24): a = r.random() * tau; q = r.uniform(0, .26); p.line([[0, 1], [q * np.cos(a), 1 + q * np.sin(a)]], [.11, .040, .26], .05, .2)
    if kind == 'cornside':
        for i in range(9): a = (i / 8 - .5) * 2.3; d = np.array([np.sin(a), np.cos(a)]); e = np.array([-d[1], d[0]]); o = np.array([0, .62]); p.d.polygon(p.at([o, o + d * .55 + e * .09, o + d * .92 + e * .17, o + d * .78, o + d * .92 - e * .17, o + d * .55 - e * .09]), fill=p.ink(blue * r.uniform(.7, 1.3), .06))
        x, y = p.at([0, .40])[0]; s = .19 * p.k; p.d.ellipse([x - s * .85, y - s * 1.3, x + s * .85, y + s * 1.3], fill=p.ink([.10, .12, .055]))
    return p.done()


def stalks(seed):
    """Hairy stems and the cut leaves of a poppy at their foot, a bud that still hangs."""
    p = Pen(128, 512, seed); r = p.r; g = np.array([.110, .150, .050])
    for i in range(7): x = (i / 6 - .5) * 1.3; b = [x * 1.1 + r.normal() * .08, r.uniform(3.4, 5.6)]; p.line([[x * .4, 0], [x * .9, b[1] * .5], b], g * r.uniform(.7, 1.2), .035); p.leaf([x * .5, r.uniform(.3, 1.6)], [r.normal(), .9], r.uniform(.8, 1.5), .26, g * r.uniform(.6, 1.1), None, .9, .7, .15)
    for i in range(16): p.leaf([r.normal() * .22, r.uniform(0, .5)], [r.normal() * .9, 1], r.uniform(.8, 1.9), .20, g * r.uniform(.5, 1.05), None, .9, .7, .2)
    x, y = p.at([.5, 4.6])[0]; p.d.ellipse([x - 12, y - 18, x + 12, y + 18], fill=p.ink(g * .8)); return p.done()


def lupin(seed, open_):
    """Lupinus sericeus: a loose spike of pea flowers in whorls. The lowest are over and brown, those in the
    middle stand open with a pale patch on the banner, the top is still grey bud. open_ says how far it has come."""
    p = Pen(64, 256, seed); r = p.r; H = 7.7; g = np.array([.150, .172, .108]); blue, pale, white, brown = [np.array(c) for c in ([.112, .104, .330], [.265, .258, .515], [.560, .545, .600], [.165, .118, .080])]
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
            fade = .55 * late; body = blue * (1 - fade) + np.array([.150, .080, .165]) * fade; x, y_ = p.at(c)[0]; k = p.k * size
            p.line([[X(y), y - .10], c], g * .9, .04)
            # Wings below, the banner behind and above them, bent back, its middle white and later wine red.
            p.d.ellipse([x - k * .66, y_ - k * .25, x + k * .66, y_ + k * .62], fill=p.ink(body * f, .08)); p.d.ellipse([x - k * .56, y_ - k * .92, x + k * .56, y_ + k * .16], fill=p.ink((pale * (1 - fade) + body * fade) * f, .08))
            p.d.ellipse([x - k * .24, y_ - k * .66, x + k * .24, y_ - k * .06], fill=p.ink((white * (1 - late) + np.array([.30, .12, .22]) * late) * f, .06))
    return p.done()


def silk(seed):
    """The leaves of a lupin: seven to nine narrow fingers from one point, grey with silky hair, held at all heights."""
    p = Pen(256, 256, seed); r = p.r; g = np.array([.118, .150, .078])
    for i in range(34):
        x = r.normal() * .34; y = r.uniform(.25, 1.45) * (1 - .35 * abs(x)); c = np.array([x * 1.25, y]); p.line([[x * .30, 0], [x * .8, y * .55], c], g * r.uniform(.6, .9), .016); m = r.integers(7, 10); a0 = r.normal() * .5; squash = r.uniform(.45, .95); f = r.uniform(.55, 1.25)
        for j in range(m): a = a0 + (j / (m - 1) - .5) * 4.6; d = np.array([np.sin(a), np.cos(a) * squash]); p.leaf(c, d, r.uniform(.24, .34) * np.hypot(*d), .062, g * f * (1.15 if np.cos(a) > 0 else .85), None, 0, .62, .10)
    return p.done()


def reed(seed):
    p = Pen(64, 256, seed); p.line([[0, 0], [0, 7.9]], [.115, .160, .040], .5); p.line([[-.12, 0], [-.12, 7.9]], [.16, .22, .055], .16); return p.done()


def sheet(flora):
    s = np.zeros((S, S, 4), 'f4'); s[..., :3] = .1
    art = {f'spike{i}': spike(20 + i) for i in range(3)} | dict(bunch=bunch(31), sage=sage(32), window=window(33), window1=window(36), taro=taro(34), claw=claw(35), paddle0=paddle(37), paddle1=paddle(38), frond0=frond(39), frond1=frond(40), stalks=stalks(41), reed=reed(42), silk=silk(43)) | {f'lupin{i}': lupin(60 + i, o) for i, o in enumerate((.10, .34, .62, .22))} | {k: flower(k, 50 + i) for i, k in enumerate(('open', 'cup', 'corn', 'cornside'))}
    for n, t in art.items(): x, y = CELL[n][:2]; i = distance_transform_edt(t[..., 3] < .5, return_distances=False, return_indices=True); h, w = t.shape[:2]; s[y:y + h, x:x + w, :3] = t[..., :3][i[0], i[1]]; s[y:y + h, x:x + w, 3] = t[..., 3]
    Image.fromarray(grow.im8(np.dstack([srgb(np.clip(s[..., :3], 0, 1)), s[..., 3]])), 'RGBA').save(flora + '/south.webp', quality=82, method=6, alpha_quality=70, exact=True)


def face(b, at, yaw, tilt, name, w):
    """A flower that lies open to the sky."""
    x, y, cw, ch = CELL[name]; q = np.array([[[-.5, 0, -.5], [.5, 0, -.5]], [[-.5, 0, .5], [.5, 0, .5]]]) * w; R = turn(yaw, tilt); b.grid(q @ R.T + at, np.array([[[x + 1, y + 1], [x + cw - 1, y + 1]], [[x + 1, y + ch - 1], [x + cw - 1, y + ch - 1]]]) / S, sway=1.)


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
        for i in range(f(8, 6, 4)): a = i * G; at = ring(i, 8, .16); rise = r.uniform(.35, .95); out = r.uniform(.22, .52); top = at + [out * np.cos(a), rise, out * np.sin(a)]; L = r.uniform(.36, .54) * f(1, 1.05, 1.2); [stem(at, top, .009) for _ in range(level < 2)]; strip(b, top, -a, 'window1' if i % 2 else 'window', L, L * 1.02, (r.uniform(.9, 1.3), r.uniform(1.9, 2.5)), f(3, 2, 1), f(.22, .2, 0))
    if kind == 'taro':
        for i in range(f(6, 5, 3)): a = i * G; at = ring(i, 6, .12); rise = r.uniform(.40, 1.05); out = r.uniform(.12, .40); top = at + [out * np.cos(a), rise, out * np.sin(a)]; L = r.uniform(.42, .66); [stem(at, top, .010) for _ in range(level < 2)]; strip(b, top, -a, 'taro', L, L * .78, (r.uniform(1.1, 1.5), r.uniform(2.0, 2.6)), f(3, 2, 1), f(.2, .2, 0))
    if kind == 'heliconia':
        for i in range(f(9, 7, 4)): a = i * G; at = ring(i, 9, .24); strip(b, at + [0, r.uniform(.05, .5), 0], -a, f'paddle{i % 2}', r.uniform(.95, 1.55), r.uniform(.24, .33), (r.uniform(.02, .16), r.uniform(.45, 1.35)), f(4, 3, 2), f(.22, .2, 0))
        for i in range(f(3, 3, 2)): a = i * 2.2 + .6; at = ring(i, 3, .22); rise = r.uniform(.75, 1.20); top = at * [1.5, 1, 1.5] + [0, rise, 0]; [stem(at, top, .009) for _ in range(level < 2)]; strip(b, top - [0, .02, 0], -a, 'claw', r.uniform(.36, .50), .21, (0, r.uniform(.1, .4)), 1, cross=level == 0)
    if kind == 'fronds':
        for i in range(f(11, 8, 5)): a = i * G; strip(b, ring(i, 11, .09), -a + r.normal() * .2, f'frond{i % 2}', r.uniform(.75, 1.25), r.uniform(.26, .36) * f(1, 1.05, 1.15), (r.uniform(.15, .55), r.uniform(1.5, 2.3)), f(5, 3, 2), f(.25, .2, 0))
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

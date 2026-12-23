"""What stands in an English park in October: bracken going brown, dock and
nettle gone to seed, thistle with its down, rushes, and the leaves that fell.

    python3 -I park.py LEAVES FLORA

LEAVES holds one folder per ambientCG leaf set (CC0), see grow.py: the fallen
leaves are scans. The rest is drawn here, part by part, the way each plant is
built. FLORA is public/flora; it receives park.webp and park.glb, each kind at
three levels for the distance.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import beds, grow, trees
from beds import Bed
from trees import lin, srgb, turn, unit

S, SS, tau, G = 1024, 4, 2 * np.pi, 2.39996
CELL = {'gold': (0, 0, 256, 512), 'rust': (256, 0, 256, 512), 'late': (512, 0, 256, 512), 'thistle': (768, 0, 256, 512), 'dock': (0, 512, 128, 512), 'nettle': (128, 512, 128, 512), 'rush': (256, 512, 192, 512), 'blade0': (448, 512, 64, 256), 'blade1': (448, 768, 64, 256)}
LITTER = (512, 512, 128)


class Pen:
    """A drawing in metres-free units: x from -1 to 1, y from 0 at the foot to 1 at the top."""

    def __init__(self, w, h, seed): self.w, self.h = w * SS, h * SS; self.im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im); self.r = np.random.default_rng(seed); self.k = self.w / 2

    def at(self, p): return [(self.w / 2 + q[0] * self.k, self.h - 8 - q[1] * self.k) for q in np.atleast_2d(p)]

    def ink(self, c, v=.08): c = np.array(c) * (1 + self.r.normal() * v) * (1 + self.r.normal(size=3) * v * .3); return tuple(int(v) for v in np.clip(srgb(np.clip(c, 0, 1)) * 255, 0, 255)) + (255,)

    def line(self, p, c, w, v=.05): self.d.line(self.at(p), fill=self.ink(c, v), width=max(1, int(w * self.k)), joint='curve')

    def leaf(self, a, d, l, w, c, vein=None, saw=0, blunt=.8, droop=0.):
        """A blade from its stalk to its tip, one half in the light, the other turned away."""
        d = unit(np.array(d, float)); e = np.array([-d[1], d[0]]); t = np.linspace(0, 1, 22 if saw else 9); s = np.sin(np.pi * np.clip(t, 0, 1) ** blunt) ** .8 * w * .5 * (1 + (saw * ((np.arange(len(t)) % 2) - .5) if saw else 0)); mid = np.array(a) + np.outer(t * l, d) + np.outer(t ** 2 * droop * l, [0, -1])
        for q, f in ((1, 1.12), (-1, .80)): self.d.polygon(self.at(np.r_[mid, (mid + q * s[:, None] * e)[::-1]]), fill=self.ink(np.array(c) * f, .05))
        if vein is not None: self.line(mid[:-1], vein, .004, .02)

    def done(self):
        a = np.asarray(self.im.filter(ImageFilter.GaussianBlur(1.2)), 'f4') / 255; al = a[..., 3:]; rgb = lin(a[..., :3] / np.maximum(al, 1e-3)) * al; h, w = self.h // SS, self.w // SS; q = np.concatenate([rgb, al], 2).reshape(h, SS, w, SS, 4).mean((1, 3)); q[..., :3] /= np.maximum(q[..., 3:], 1e-3); return q


def bracken(age, seed):
    """Pteridium: a triangle of pinnae in pairs, each a small fern itself. Autumn comes from the tips."""
    p = Pen(256, 512, seed); r = p.r; H = 3.80; green, gold, rust, brown = [np.array(c) for c in ([.085, .125, .022], [.36, .235, .035], [.255, .105, .024], [.105, .052, .022])]
    def tone(t): t = np.clip(t, 0, .999) * 3; i = int(t); f = t - i; return [green, gold, rust, brown][i] * (1 - f) + [green, gold, rust, brown][i + 1] * f
    y = .10; n = 26; rows = []
    for i in range(n): rows.append((y, i)); y += (H - y) * (.118 if i < 8 else .135)
    for y, i in rows[::-1]:                                              # the lower ones lie on top
        t = y / H; L = .97 * (1 - t) ** .82 * (1.0 if i else .86)
        for q in (-1, 1):
            if r.random() < .05: continue
            a = np.radians(r.uniform(66, 80) - 18 * t); d = np.array([q * np.sin(a), np.cos(a)]); l = L * r.uniform(.86, 1.04); base = np.array([0, y + q * .012]); own = age + r.normal() * .12; m = max(5, int(17 * l + 4)); curve = r.uniform(-.10, .16)
            place = lambda u: base + d * l * u + np.array([0, curve * l * u * u])
            for j in range(m, 0, -1):
                u = j / (m + .5); c = place(u); w = .26 * l ** .55 * (1 - u) ** .75 * (.55 + .9 * min(1, u * 5)) * .78 + .012; o = own + .34 * (u - .5) + .25 * (t - .4) + r.normal() * .07
                for s in (-1, 1): e = unit(d * .42 + s * np.array([-d[1], d[0]])); p.leaf(c, e, w * r.uniform(.8, 1.1), .050 * (.5 + .6 * l), tone(o) * (.78 if s * q < 0 else 1.12), None, 0, .62, r.uniform(-.1, .25))
            p.leaf(place(.94), d, .07 * min(1, 4 * l), .03 * min(1, 4 * l), tone(own + .3)); p.line([place(u) for u in np.linspace(0, .97, 7)], tone(own + .25) * .85 + .02, .012)
    p.line([[0, 0], [.01, H * .5], [0, H * .99]], np.array([.19, .11, .035]) if age < .7 else np.array([.12, .062, .025]), .022); return p.done()


def dock(seed):
    """Rumex: rust-brown whorls of seed in broken tiers up a ribbed red stalk."""
    p = Pen(128, 512, seed); r = p.r; rust = np.array([.098, .043, .021]); H = 7.7
    def spike(a, b, n, w):
        a, b = np.array(a), np.array(b); p.line([a, (a + b) / 2 + [.02, .02], b], rust * .8, .035)
        for t in np.linspace(.04, 1, n):
            c = a + (b - a) * t
            for k in range(int(18 + 18 * (1 - t))): e = r.normal(size=2) * [w * (1.05 - .7 * t), w * .55]; s = r.uniform(.024, .046); x, y = p.at(c + e)[0]; s *= p.k; f = rust * r.uniform(.45, 1.75) * (1.2 if e[0] < 0 else .85); p.d.ellipse([x - s, y - s * 1.25, x + s, y + s * 1.25], fill=p.ink(f, .15))
    p.line([[0, 0], [.03, 3], [0, H]], [.13, .062, .026], .075)
    for i in range(9): y = 2.3 + i * .52; q = 1 if i % 2 else -1; L = (1.9 - .16 * i) * r.uniform(.7, 1.1); spike([0, y], [q * min(.72, .42 * L), min(H, y + L * .95)], int(5 + 4 * L), .085)
    spike([0, 3.4], [0, H], 24, .115); return p.done()


def nettle(seed):
    """Urtica: square stem, crossed pairs of toothed leaves that yellow from below, strings of seed."""
    p = Pen(128, 512, seed); r = p.r; H = 7.6; p.line([[0, 0], [.05, 3], [0, H]], [.10, .085, .032], .06); y = .9; i = 0; rows = []
    while y < H - .25: rows.append((y, i)); y += .62 * (1 - .55 * y / H); i += 1
    for y, i in rows[::-1]:
        t = y / H; L = (.98 if i % 2 else .55) * (1 - .62 * t)
        for q in (-1, 1):
            for k in range(3): a = [q * .03, y + .05]; b = [q * r.uniform(.12, .5) * L, y - r.uniform(.25, .6)]; [p.leaf(np.array(a) + (np.array(b) - a) * u, r.normal(size=2), .06, .05, np.array([.17, .14, .06]) * r.uniform(.7, 1.3)) for u in np.linspace(.2, 1, 9)]
            if r.random() < .18 + .4 * (1 - t) ** 2: continue
            f = np.clip(1.25 - 1.5 * t + r.normal() * .2, 0, 1); p.leaf([q * .06, y], [q, .25 + r.normal() * .15], L * .92, L * .44, np.array([.048, .078, .020]) * (1 - f) + np.array([.20, .155, .030]) * f, np.array([.10, .11, .04]), .20, .62, r.uniform(.35, .8))
    return p.done()


def thistle(seed):
    """Cirsium in autumn: a grey dead candelabra, spiny rags of leaves, white down where the flowers were."""
    p = Pen(256, 512, seed); r = p.r; H = 3.7; stem = np.array([.150, .108, .058]); tops = []
    def limb(a, b, w): m = (np.array(a) + b) / 2 + [r.normal() * .03, -.04]; p.line([a, m, b], stem, w); tops.append(np.array(b))
    p.line([[0, 0], [.03, 1.5], [-.01, H - .3]], stem, .040); tops.append(np.array([-.01, H - .3]))
    for i in range(7): y = 1.35 + i * .30; q = 1 if i % 2 else -1; b = [q * r.uniform(.30, .62) * (1.1 - .10 * i), min(H - .15, y + r.uniform(.5, .95))]; limb([0, y], b, .022); limb((np.array([0, y]) + b) / 2, np.array(b) + [q * r.uniform(-.28, .10), -r.uniform(.12, .3)], .016)
    for i in range(15):
        y = .18 + i * .17; q = 1 if i % 2 else -1; L = r.uniform(.26, .55) * (1.1 - .05 * i); d = unit(np.array([q, r.uniform(-.4, .5)])); c = np.array([.16, .125, .062]) if r.random() < .62 else np.array([.10, .115, .055])
        p.leaf([0, y], d, L, L * .20, c, None, .5, .6, .4)
        for u in np.linspace(.15, .95, 7): [p.leaf(np.array([0, y]) + d * L * u + [0, -.4 * L * u * u], [q * .6, s], L * .20 * (1.2 - u), .035, c * r.uniform(.8, 1.3)) for s in (-1, 1)]
    for c in tops:
        if r.random() < .5:                                             # blown open
            for k in range(120): a = r.uniform(-1.9, 1.9); l = r.uniform(.05, .155) * (1.1 - .15 * abs(a)); p.line([c, c + l * np.array([np.sin(a), np.cos(a)])], np.array([.27, .215, .145]) * r.uniform(.55, 1.2), .006)
        x, y = p.at(c - [0, .035])[0]; s = .055 * p.k; p.d.ellipse([x - s, y - s, x + s, y + s * 1.2], fill=p.ink([.12, .085, .042]))
    return p.done()


def rush(seed):
    """Juncus: round leafless stems, dark green, some straw, a brown tuft of flowers under each tip."""
    p = Pen(192, 512, seed); r = p.r
    for i in range(46):
        x = r.normal() * .10; b = np.array([np.clip(x * 2.2 + r.normal() * .34, -.93, .93), r.uniform(2.6, 5.15)]); old = r.random() < .28; c = np.array([.26, .19, .080]) if old else np.array([.050, .082, .026]) * r.uniform(.6, 1.5); m = np.array([x + .25 * (b[0] - x), b[1] * .55]); t = np.linspace(0, 1, 9)[:, None]; P = (1 - t) ** 2 * [x, 0] + 2 * t * (1 - t) * m + t * t * b; p.line(P, c, .024)
        if r.random() < .55:
            q = P[7]
            for k in range(26): x_, y_ = p.at(q + r.normal(size=2) * [.045, .055])[0]; s = .015 * p.k; p.d.ellipse([x_ - s, y_ - s * 1.5, x_ + s, y_ + s * 1.5], fill=p.ink(np.array([.135, .075, .032]) * r.uniform(.6, 1.7)))
    return p.done()


def fallen(leaves):
    """Sixteen fallen leaves: scans of oak, beech and maple, dyed to what lies on the ground in October."""
    grow.LEAVES = leaves; oak, green, beech, gold = grow.cut('L012', 3, 6), grow.cut('L016', 0, 2), grow.cut('L015', 0, 4)[1:] + grow.cut('L011', 0, 3), grow.cut('L028', 1, 12)
    tan, ochre, brown, dark, straw, amber = [.27, .175, .090], [.32, .195, .062], [.155, .088, .044], [.090, .054, .031], [.37, .275, .135], [.31, .165, .048]
    pick = [(oak[0], tan), (oak[1], brown), (oak[2], ochre), (oak[3], brown), (oak[4], dark), (green[0], straw), (beech[0], amber), (beech[1], brown), (beech[2], ochre), (beech[3], tan), (gold[6], straw), (gold[1], ochre), (gold[2], brown), (gold[3], tan), (gold[4], [.42, .29, .060]), (gold[5], [.22, .080, .036])]; out = []
    for i, (leaf, c) in enumerate(pick): t, _ = grow.dye(leaf, c, .55 if i < 10 else .30); body = np.flatnonzero((t[..., 3] > .5).sum(1) > t.shape[1] * .07); t = t[max(0, body[0] - 2):min(len(t), body[-1] + len(t) // 12)]; h, w = t.shape[:2]; k = 118 / max(h, w); q = grow.small(t, max(8, int(w * k)), max(8, int(h * k))); s = np.zeros((128, 128, 4), 'f4'); y, x = (128 - q.shape[0]) // 2, (128 - q.shape[1]) // 2; s[y:y + q.shape[0], x:x + q.shape[1]] = q; out.append(s)
    return out


def sheet(leaves, flora):
    from scipy.ndimage import distance_transform_edt
    s = np.zeros((S, S, 4), 'f4'); s[..., :3] = .1
    def lay(t, x, y):
        solid = t[..., 3] > .5; i = distance_transform_edt(~solid, return_distances=False, return_indices=True); h, w = t.shape[:2]; s[y:y + h, x:x + w, :3] = t[..., :3][i[0], i[1]]; s[y:y + h, x:x + w, 3] = t[..., 3]
    for n, t in dict(gold=bracken(.30, 3), rust=bracken(.62, 4), late=bracken(.92, 8), thistle=thistle(5), dock=dock(6), nettle=nettle(7), rush=rush(8)).items(): lay(t, *CELL[n][:2])
    # The leaves at the foot of a dock are its own, from the scan in wilds.webp.
    w = np.asarray(Image.open(flora + '/wilds.webp').convert('RGBA'), 'f4') / 255
    for n, (x, y, a, b, k), c in (('blade0', (1550, 560, 1672, 822, 0), [.21, .095, .028]), ('blade1', (1690, 890, 2040, 1022, 1), [.115, .105, .030])):
        t = w[y:b, x:a].copy(); t[..., :3] = lin(t[..., :3]); t[..., 3] *= t[..., :3].max(-1) > .006; t = np.rot90(t, k); t, _ = grow.dye((t, .5), c, .7); lay(grow.small(t, 64, 256), *CELL[n][:2])
    for i, t in enumerate(fallen(leaves)): lay(t, LITTER[0] + i % 4 * 128, LITTER[1] + i // 4 * 128)
    a = np.dstack([srgb(np.clip(s[..., :3], 0, 1)), s[..., 3]]); Image.fromarray(grow.im8(a), 'RGBA').save(flora + '/park.webp', quality=80, method=6, alpha_quality=70, exact=True)


def strip(b, at, yaw, name, l, w, arc, rows, fold=0., cross=False, tip=1., wide=(1., 1.), roll=0.):
    """A picture along an arc: it leaves the ground at the angle arc[0] and ends at arc[1], both from upright."""
    x, y, cw, ch = CELL[name]; t = np.linspace(0, 1, rows + 1); a = arc[0] + (arc[1] - arc[0]) * t; m = np.stack([np.sin(a), np.cos(a)], 1); d = np.r_[[[0, 0]], np.cumsum((m[1:] + m[:-1]) / 2 * l / rows, 0)]; R = turn(yaw); u = np.array([-1, 0, 1.]) if fold else np.array([-1, 1.])
    for k in range(2 if cross else 1):
        q = np.zeros((rows + 1, len(u), 3)); half = w / 2 * np.linspace(*wide, rows + 1)[:, None] * u; c, s_ = np.cos(k * np.pi / 2 + roll), np.sin(k * np.pi / 2 + roll); N = np.stack([-m[:, 1], m[:, 0]], 1)   # across the arc, seen from above
        q[..., 2] = half * c; q[..., 0] = d[:, :1] + N[:, :1] * -(half * s_ + abs(half) * fold); q[..., 1] = d[:, 1:] + N[:, 1:] * (abs(half) * fold + half * s_)
        uv = np.stack([np.broadcast_to(x + 1.5 + (u + 1) / 2 * (cw - 3), q.shape[:2]), np.broadcast_to((y + ch - 2 - t * tip * (ch - 4))[:, None], q.shape[:2])], -1) / S; b.grid(q @ R.T + at, uv, sway=1.)
    return R @ np.array([d[-1, 0], d[-1, 1], 0]) + at


KINDS = ['bracken', 'dock', 'thistle', 'rush', 'nettle']


def build(kind, level):
    b = Bed(90 + KINDS.index(kind), level); r = b.r; f = lambda *a: a[level]; ring = lambda i, n, q: np.array([q * np.sqrt((i + .4) / n) * np.cos(i * G), -.015, q * np.sqrt((i + .4) / n) * np.sin(i * G)])
    if kind == 'bracken':
        for i in range(f(15, 10, 4)):
            at = ring(i, 15, .40); a = -i * G + r.normal() * .5; rise = r.uniform(.22, .50); lean = r.uniform(.05, .22); top = at + turn(a) @ np.array([np.sin(lean), np.cos(lean), 0]) * rise; x, y, w, h = CELL['late']
            if level < 2: side = turn(a) @ np.array([0, 0, 1.]) * .0055; t = np.linspace(0, 1, 2)[:, None, None]; b.grid(at + (top - at) * t + np.array([-1, 1.])[None, :, None] * side, np.stack(np.broadcast_arrays(x + 128 + np.array([-2, 2.])[None], y + h - 6 - t[..., 0] * 20), -1) / S, sway=.3)
            else: top = top * [1, .8, 1]
            strip(b, top, a, ['gold', 'rust', 'rust', 'late'][i % 4], r.uniform(.38, .66), f(.23, .27, .40) * r.uniform(.85, 1.2), (lean + .30, r.uniform(1.6, 2.45)), f(4, 3, 2), f(.34, .3, 0))
    if kind == 'dock':
        for i in range(f(3, 3, 2)): strip(b, ring(i, 3, .16), i * 2.2, 'dock', r.uniform(.45, .95), f(.125, .14, .16), (r.uniform(-.05, .05), r.uniform(.05, .30)), f(3, 2, 1), cross=level < 2)
        for i in range(f(7, 4, 0)): strip(b, ring(i, 7, .12), i * G, 'blade0' if i % 3 else 'blade1', r.uniform(.16, .30), r.uniform(.05, .075), (r.uniform(.5, .9), r.uniform(1.6, 2.5)), f(3, 2, 1), .25)
    if kind == 'thistle':
        for i in range(f(3, 2, 2)): strip(b, ring(i, 3, .22), i * 2.3, 'thistle', r.uniform(.70, 1.10), f(.42, .44, .48), (r.uniform(-.06, .06), r.uniform(.0, .22)), f(3, 2, 1), cross=level < 2)
    if kind == 'nettle':
        for i in range(f(9, 7, 4)): strip(b, ring(i, 9, .40), i * G * 2, 'nettle', r.uniform(.55, 1.0), f(.20, .22, .30), (r.uniform(-.08, .08), r.uniform(.05, .40)), f(3, 2, 1), cross=level < 2)
    if kind == 'rush':
        for i in range(f(8, 6, 4)): a = -i * G; strip(b, ring(i, 8, .15), a, 'rush', r.uniform(.60, .95), f(.36, .38, .44), (r.uniform(.02, .16), r.uniform(.12, .62)), f(3, 2, 1), roll=r.uniform(-.5, .5))
    for i in range(len(b.C)): b.C[i][:, 3] = np.clip(b.P[i][:, 1] / .8, 0, 1) ** .8
    return b


if __name__ == '__main__':
    leaves, flora = sys.argv[1:3]; sheet(leaves, flora); res = {}
    for k in KINDS:
        for level, end in enumerate(('', '-far', '-thin')): res[k + end], _ = build(k, level).done()
    beds.write(flora + '/park.glb', res)

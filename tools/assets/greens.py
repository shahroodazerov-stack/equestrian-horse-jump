"""Leaves and flowers for the planters of the 32 arenas, on one sheet.

    python3 -I greens.py LEAVES FLORA OUT

greens_near.py fills the last free cells afterwards.
LEAVES holds photographs of leaves from ambientCG (LeafSet005, 009, 010, 023,
024, Foliage001, 002, 008, CC0), FLORA is public/flora/flora.webp for the fern
(palm.webp beside it has the palm).
Sprigs are laid out of those leaves, light over dark as they grow. Petals are
drawn here, white, so that each arena can dye them. Out comes a sheet of 8 by 8
cells of 256 pixels; the order is `cells`, and web/arena/planters-leaves.ts
repeats it.
Below it lie the twigs of the small trees: 4 by 4 cells of 512 pixels, each as
many centimetres wide as `twigs` says, with leaves at their real size. Under
those, at half the size, stands which way every leaf of a twig looks.
A fourth argument names an earlier sheet whose upper part is kept as it is:
drawing the twigs alone takes a quarter of the time.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt

src, flora, out = sys.argv[1:4]
keep = sys.argv[4] if len(sys.argv) > 4 else None
C, S = 256, 2
N = C * S
rng = np.random.default_rng(77)
U = rng.uniform
pi = np.pi


def cut(name, box, turn=0):
    """One leaf, stalk down, cropped to its outline."""
    c = Image.open(f'{src}/{name}/{name}_1K-JPG_Color.jpg').convert('RGB'); o = Image.open(f'{src}/{name}/{name}_1K-JPG_Opacity.jpg').convert('L')
    w, h = c.size; b = [int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)]
    im = Image.merge('RGBA', (*c.crop(b).split(), o.crop(b))).rotate(turn, expand=True, resample=Image.BICUBIC)
    a = np.asarray(im)[..., 3] > 90; y, x = np.where(a)
    return np.asarray(im.crop((x.min(), y.min(), x.max() + 1, y.max() + 1)), 'f4') / 255


grid = lambda n, nx, ny, turn=0: [cut(n, (i / nx, j / ny, (i + 1) / nx, (j + 1) / ny), turn) for j in range(ny) for i in range(nx)]
round_ = grid('LeafSet009', 3, 2)
lobed = grid('LeafSet010', 2, 2)
heart = grid('LeafSet023', 2, 3, 90)
oval = grid('LeafSet024', 3, 3)[:6]
toothed = [cut('LeafSet005', (.46, 0, .72, 1)), cut('LeafSet005', (.74, 0, 1, 1))]
blade = [cut('Foliage001', (i / 9.2 + .035, 0, (i + 1) / 9.2 + .03, 1)) for i in (0, 1, 3, 5, 6, 7)]
strap = [cut('Foliage008', (0, j / 7 + .005, 1, (j + 1) / 7 - .002), 90) for j in (0, 3, 5, 6)]
seed = [cut('Foliage002', (i / 4 + .02, 0, (i + 1) / 4, 1)) for i in range(4)]


def dye(leaf, col, spread=.12):
    """The veins of the photograph in another green."""
    lum = leaf[..., :3] @ (.3, .55, .15); m = leaf[..., 3] > .5; k = (lum / lum[m].mean())[..., None]
    c = np.array(col) * (1 + rng.normal(0, spread)) * (1 + rng.normal(0, spread * .35, 3))
    return np.dstack([np.clip(c * (.30 + .70 * k), 0, 1), leaf[..., 3]])


class Cell:
    n = N

    def __init__(self, n=N):
        self.n = n; self.im = Image.new('RGBA', (n, n)); self.a = None

    def put(self, spr, x, y, angle, length, ratio=None, light=1., pivot=1.):
        """Lay a sprite with its foot at x, y (cell units, y up), pointing `angle` from upright, clockwise."""
        h, w = spr.shape[:2]; L = max(3, int(length * self.n)); W = max(2, int(L * (ratio or w / h)))
        s = spr.copy(); s[..., :3] = np.clip(s[..., :3] * light, 0, 1)
        im = Image.fromarray((s * 255).astype('u1'), 'RGBA').resize((W, L), Image.LANCZOS)
        big = Image.new('RGBA', (2 * max(W, L) + 4,) * 2); c = big.width // 2
        big.paste(im, (c - W // 2, c - int(L * pivot))); big = big.rotate(-np.degrees(angle), resample=Image.BICUBIC)
        self.im.alpha_composite(big, *self._at(big, x, y)) if self._ok(big, x, y) else self._clip(big, x, y)

    def _at(self, big, x, y):
        return ((int(x * self.n) - big.width // 2, int((1 - y) * self.n) - big.height // 2),)

    def _ok(self, big, x, y):
        (a, b), = self._at(big, x, y); return a >= 0 and b >= 0 and a + big.width <= self.n and b + big.height <= self.n

    def _clip(self, big, x, y):
        (a, b), = self._at(big, x, y); l, t = max(0, -a), max(0, -b); r, d = min(big.width, self.n - a), min(big.height, self.n - b)
        if r > l and d > t: self.im.alpha_composite(big.crop((l, t, r, d)), (a + l, b + t))

    def stem(self, pts, w, col=(.30, .36, .16)):
        d = ImageDraw.Draw(self.im); q = [(x * self.n, (1 - y) * self.n) for x, y in pts]
        d.line(q, fill=tuple(int(v * 255) for v in col) + (255,), width=max(1, int(w * self.n)), joint='curve')


# ---- petals, drawn white ----
def petal(shape, tone=1., vein=.10, base=.72, tip=1., split=0.):
    """One petal upright in 96 x 96: shape(t) is the half width at height t."""
    n = 96; y, x = np.mgrid[0:n, 0:n]; t = 1 - y / (n - 1); u = (x - n / 2) / (n / 2)
    w = shape(t); a = np.clip((w - abs(u)) * 14 + .5, 0, 1) * (t > .005)
    if split: a *= np.clip((abs(u) * 1.2 + (1 - t) * 3.2 - split) * 12, 0, 1)
    v = u / np.maximum(w, .02); g = base + (tip - base) * np.clip(t * 1.35, 0, 1) ** .8
    g = g * (1 - .16 * v ** 2 * (t < .9)) * (1 - vein * (np.cos(v * 9) > .75) * (1 - t)) * (1 - .12 * np.exp(-(v / .10) ** 2)) * tone
    return np.dstack([np.clip(g, 0, 1)] * 3 + [a]).astype('f4')


full = lambda k=.9, p=.55: lambda t: k * np.sin(pi * np.clip(t, 0, 1) ** p) ** .75
slim = lambda k=.34: lambda t: k * np.sin(pi * np.clip(t * .96 + .02, 0, 1)) ** .55
notch = lambda k=.95: lambda t: k * np.clip(t * 1.25, 0, 1) ** .7 * np.clip((1.02 - t) * 7, 0, 1) ** .5
P = {'full': petal(full()), 'slim': petal(slim()), 'notch': petal(notch(), split=.35), 'wide': petal(full(1., .45), vein=.2), 'ray': petal(slim(.26), base=.9), 'paper': petal(full(.86, .62), vein=.35, base=.80)}


def floret(kind, n, eye=None, r=.2, cup=.0, layers=1, twist=0.):
    """A flower seen from the front as a sprite of 2r."""
    m = 200; c = Cell.__new__(Cell); c.im = Image.new('RGBA', (N, N))
    for q in range(layers):
        k = 1 - q / layers * .62; order = rng.permutation(n)
        for i in order: c.put(P[kind], .5, .5, 2 * pi * (i + .5 * q) / n + rng.normal(0, .05) + twist, .47 * k, light=(.80 + .20 * q / max(1, layers - 1) if layers > 1 else 1) * U(.90, 1.02), pivot=1 - cup)
    if eye is not None:
        col, er = eye; d = ImageDraw.Draw(c.im)
        for i in range(60):
            a, b = U(0, 2 * pi), er * np.sqrt(U(0, 1)); x, y = .5 + b * np.cos(a), .5 + b * np.sin(a); s = er * .22; v = U(.6, 1.1)
            d.ellipse([(x - s) * N, (y - s) * N, (x + s) * N, (y + s) * N], fill=tuple(int(min(1, k * v) * 255) for k in col) + (255,))
    return np.asarray(c.im.resize((m, m), Image.LANCZOS), 'f4') / 255


def ball(c, flower, x, y, r, n, size, squash=1., dark=.45, bias=.35):
    """Florets over a dome: the lower and outer ones in shade, the front ones last."""
    p = []
    for i in range(n):
        z = 1 - (i + .5) / n; a = i * 2.39996; q = np.sqrt(1 - z * z); p.append((z, q * np.cos(a), q * np.sin(a)))
    for z, u, v in sorted(p):
        light = np.clip(dark + (1 - dark) * (.50 + .5 * (bias * 1.6 * v + .75 * z)), 0, 1.04) * U(.90, 1.05)
        c.put(flower[rng.integers(len(flower))], x + r * u, y + r * v * squash, U(0, 6.3), size * (.62 + .38 * z) * 2, light=light, pivot=.5)


def mass(c, leaves, col, n, size, ratio=None, spread=.46, x=.5, y=.5, dark=.32, flat=1., out=.6, jit=.14):
    for i in range(n):
        t = i / n; a, r = U(0, 2 * pi), spread * np.sqrt(U(0, 1)) * (1 - .25 * t)
        c.put(dye(leaves[rng.integers(len(leaves))], col, jit), x + r * np.cos(a), y + r * np.sin(a) * flat, np.arctan2(np.cos(a), np.sin(a)) * out + rng.normal(0, .8), size * U(.7, 1.1), ratio, dark + (1 - dark) * t ** .8, .5)


def spray(c, leaves, col, n, size, ratio, x0=.5, y0=0., lean=0., length=.9, bend=.0, angle=.9, wood=(.34, .28, .18), taper=.45, back=None, droop=0., w=.014, light=1.):
    pts = []
    for i in range(17):
        t = i / 16; pts.append((x0 + length * t * np.sin(lean) + bend * t * t, y0 + length * t * np.cos(lean) - droop * t * t))
    c.stem(pts, w, wood)
    for i in range(n):
        t = .08 + .92 * (i + .5) / n; j = min(15, int(t * 16)); (x, y), (u, v) = pts[j], pts[j + 1]; d = np.arctan2(u - x, v - y); s = 1 if i % 2 else -1
        q = dye(leaves[rng.integers(len(leaves))], back if back is not None and U(0, 1) < .35 else col)
        c.put(q, x, y, d + s * angle * (1 - .55 * t) + rng.normal(0, .12), size * (1 - taper * t) * U(.85, 1.1), ratio, light * U(.72, 1.06))


def tuft(c, blades, col, n, length, ratio, x=.5, fan=.8, y=0., dry=None, jit=.12, spread=.10):
    for i in range(n):
        t = i / n; a = rng.normal(0, fan * .5)
        k = col if dry is None or U(0, 1) > dry[0] else dry[1]
        c.put(dye(blades[rng.integers(len(blades))], k, jit), x + rng.normal(0, spread) * .5 + a * .06, y, a, length * U(.6, 1.05) * (1 - .12 * abs(a)), ratio, .5 + .5 * t)


needle = np.zeros((90, 12, 4), 'f4'); yy, xx = np.mgrid[0:90, 0:12]; needle[..., :3] = (.75 + .25 * (abs(xx - 5.5) < 1.6))[..., None]; needle[..., 3] = np.clip((5.6 * np.sin(pi * np.clip((90 - yy) / 90 * .92 + .05, 0, 1)) ** .5 - abs(xx - 5.5)) * 1.5, 0, 1)
G = {'olive': (.36, .42, .27), 'silver': (.55, .60, .47), 'box': (.27, .40, .12), 'dark': (.13, .26, .09), 'mid': (.24, .40, .13), 'fresh': (.40, .55, .18), 'grey': (.46, .53, .44), 'straw': (.72, .60, .36), 'blue': (.42, .52, .56)}
cells = {}
cell = lambda f: cells.setdefault(f.__name__, f)


@cell
def box(c): mass(c, round_, G['box'], 260, .085, .8, .43, dark=.22)
@cell
def olive(c):
    for a, b in ((-.5, .02), (.45, -.02), (.0, .0), (-.2, .04), (.25, -.04)): spray(c, oval, G['olive'], 26, .19, .24, lean=a, bend=b, length=.92 - abs(a) * .3, back=G['silver'], angle=.75)
@cell
def geranium(c): mass(c, lobed + round_, (.27, .44, .15), 60, .22, .95, .38, dark=.35)
@cell
def rose(c): mass(c, toothed + oval, (.20, .36, .13), 80, .19, .62, .40, dark=.3)
@cell
def trail(c):
    for x, l, b in ((.5, .97, .04), (.33, .80, -.05), (.67, .86, .03), (.42, .6, .02), (.6, .5, 0)): spray(c, heart, (.25, .42, .13), 20, .13, .78, x0=x, y0=.99, lean=pi, length=l, bend=b, angle=1.1, w=.008, taper=.35)
@cell
def lavender(c): tuft(c, [needle], (.45, .54, .42), 170, .72, .030, fan=1.25, spread=.34)
@cell
def fir(c):
    for x, l, a in ((.5, .96, 0), (.5, .62, .75), (.5, .62, -.75), (.5, .40, 1.15), (.5, .40, -1.15)): spray(c, [needle], (.17, .33, .17), 120, .085, .17, lean=a, length=l, angle=1.05, taper=.35, wood=(.36, .26, .15), w=.012)
@cell
def pine(c):
    for i in range(230):
        a = U(0, 2 * pi); c.put(dye(needle[None][0], (.20, .37, .14), .16), .5 + .05 * np.cos(a), .5 + .05 * np.sin(a), a + pi / 2 * 0 + rng.normal(0, .2), .43 * U(.75, 1.05), .034, .42 + .58 * i / 230)
@cell
def fern(c):
    im = Image.open(flora).convert('RGBA'); w = im.width; f = np.asarray(im.crop((int(w * .543), int(w * .052), int(w * .628), int(w * .474))), 'f4') / 255
    for a, l in ((-.95, .75), (.95, .75), (-.5, .92), (.5, .92), (0, .98)): c.put(f, .5, 0, a, l, .26, U(.9, 1.1))
@cell
def bamboo(c):
    for a, b, y in ((.0, .1, .0), (-.35, -.05, .1), (.4, .1, .05)): spray(c, oval, (.36, .52, .17), 17, .30, .16, y0=y, lean=a, bend=b, length=.85, angle=1.35, droop=.05, wood=(.50, .54, .24), w=.013, taper=.2)
@cell
def strap_(c): tuft(c, strap, (.25, .45, .13), 40, .95, .055, fan=1.0)
@cell
def grass(c): tuft(c, blade, (.36, .50, .20), 90, .96, .028, fan=.62, dry=(.18, (.62, .55, .32)), spread=.3)
@cell
def dune(c):
    tuft(c, blade, (.58, .60, .40), 80, .88, .026, fan=.8, dry=(.45, G['straw']), spread=.3)
    for i in range(7): c.put(dye(seed[i % 4], (.80, .70, .46)), .5 + U(-.12, .12), 0, U(-.42, .42), .97 * U(.85, 1), None, 1)
@cell
def reed(c):
    tuft(c, blade, (.38, .52, .20), 60, .97, .034, fan=.34, dry=(.15, G['straw']), spread=.5)
    for x, a in ((.35, -.05), (.52, .03), (.68, .09)): c.stem([(x, 0), (x + a, .80)], .008, (.45, .50, .22)); c.stem([(x + a * .85, .68), (x + a, .82)], .034, (.33, .19, .09)); c.stem([(x + a, .82), (x + a * 1.08, .90)], .006, (.6, .52, .3))
@cell
def broad(c): mass(c, toothed, (.24, .44, .15), 34, .36, .74, .34, dark=.35)
@cell
def croton(c):
    k = [(.62, .13, .08), (.80, .52, .10), (.18, .33, .10), (.70, .28, .08), (.30, .42, .10)]
    for i in range(64):
        a, r = U(0, 2 * pi), .30 * np.sqrt(U(0, 1)); c.put(dye(oval[i % 6], k[i % 5], .1), .5 + r * np.cos(a), .46 + r * np.sin(a), a * 0 + np.arctan2(np.cos(a), np.sin(a)) + rng.normal(0, .3), .36 * U(.7, 1.1), .30, .45 + .55 * i / 64, .9)
@cell
def jungle(c):
    n = 256; y, x = np.mgrid[0:n, 0:n]; t = 1 - y / n; u = (x - n / 2) / (n / 2); w = .62 * np.sin(pi * np.clip(t, 0, 1) ** .8) ** .6
    rip = .10 * (np.sin((t + .35 * abs(u)) * 70) > .93); a = np.clip((w - abs(u) - rip * (abs(u) > .3)) * 30, 0, 1); v = .75 + .25 * np.sin((t - .55 * abs(u)) * 95) ** 2
    g = np.array([.22, .44, .10]) * v[..., None] * (1 + .25 * (u < 0))[..., None]; g[abs(u) < .035] = (.55, .64, .28); c.put(np.dstack([np.clip(g, 0, 1), a]).astype('f4'), .5, .0, 0, .99, 1.0)
@cell
def oleander(c):
    for a in (-.45, .42, -.15, .2, 0): spray(c, oval, (.20, .37, .14), 24, .27, .17, lean=a, length=.86, angle=.62, taper=.25)
@cell
def citrus(c): mass(c, oval, (.13, .31, .07), 110, .185, .52, .42, dark=.30)
@cell
def berry(c):
    mass(c, oval, (.25, .36, .13), 70, .17, .36, .42, dark=.35); d = ImageDraw.Draw(c.im)
    for k in range(9):
        x, y = U(.22, .78), U(.25, .8)
        for i in range(12):
            u, v = x + rng.normal(0, .035), y - U(0, .10); s = .017
            for q, col in ((1, (150, 14, 12)), (.62, (205, 34, 22)), (.25, (250, 190, 170))): d.ellipse([(u - s * q) * N, (1 - v - s * q) * N, (u + s * q) * N, (1 - v + s * q) * N], fill=col + (255,))
@cell
def pad(c):
    n = 256; y, x = np.mgrid[0:n, 0:n]; u, v = (x - n / 2) / (n / 2), (n / 2 - y) / (n / 2); r = np.hypot(u, v); a = np.arctan2(v, u)
    m = np.clip((.95 + .02 * np.sin(a * 9) - r) * 40, 0, 1) * (1 - np.clip((.10 - abs(a - 1.3)) * 30, 0, 1)); k = .80 + .20 * r - .14 * (abs(np.sin(a * 9)) < .05) * (r < .9)
    c.put(np.dstack([np.array([.30, .47, .20]) * k[..., None], m]).astype('f4'), .5, .5, 0, .98, 1, pivot=.5)
@cell
def holly(c):
    for i in range(26): c.put(dye(P['slim'], (.50, .60, .62), .1), .5 + U(-.22, .22), .30 + U(-.2, .2), rng.normal(0, 1.2), .34, .28, .5 + .5 * i / 26)
    for k in range(6):
        x, y = U(.2, .8), U(.45, .85); c.stem([(.5, .1), (x, y)], .008, (.45, .52, .58))
        for i in range(13): c.put(dye(P['ray'], (.44, .54, .72), .08), x, y, 2 * pi * i / 13, .12, .22, U(.8, 1.05))
        for i in range(34): a, r = U(0, 6.3), .032 * np.sqrt(U(0, 1)); c.put(dye(P['full'], (.32, .38, .66), .15), x + r * np.cos(a), y + r * np.sin(a) * 1.3, U(0, 6), .024, .8, 1, .5)
@cell
def rhodo(c):
    for k in range(9):
        x, y = U(.22, .78), U(.22, .78); L = .5 + .5 * k / 8
        for i in range(10): c.put(dye(oval[i % 6], (.17, .32, .11), .1), x, y, 2 * pi * i / 10 + U(-.2, .2), .26, .32, L * U(.8, 1.05))
@cell
def grape(c):
    for a in (-.6, .55, .0): spray(c, round_, (.34, .50, .20), 11, .27, .98, lean=a, length=.80, angle=1.0, wood=(.5, .22, .14), taper=.3)
@cell
def moss(c): mass(c, [needle], (.34, .50, .16), 900, .11, .16, .40, dark=.25, y=.42)
@cell
def ivy(c): mass(c, heart, (.21, .38, .11), 90, .15, .85, .42, dark=.3)
@cell
def vine(c): mass(c, oval, (.28, .45, .14), 90, .14, .70, .42, dark=.3)
@cell
def cypress(c):
    for i in range(46):
        t = i / 46; x, y = U(.15, .85), U(.05, .8); spray(c, [needle], (.18, .34, .12), 14, .075, .28, x0=x, y0=y, lean=rng.normal(0, .35), length=.2, angle=.55, w=.007, light=.35 + .65 * t, wood=(.16, .28, .10))
@cell
def feather(c):
    for i in range(24): spray(c, [needle], (.26, .44, .14), 22, .10, .16, x0=.5 + U(-.2, .2), y0=U(0, .3), lean=rng.normal(0, .8), length=U(.35, .6), angle=.8, w=.006, light=.45 + .55 * i / 24, wood=(.3, .4, .16))
@cell
def plume(c):
    tuft(c, blade, (.48, .56, .32), 50, .62, .022, fan=1.1, dry=(.3, G['straw']), spread=.25)
    for i in range(8):
        a = rng.normal(0, .3); x = .5 + U(-.1, .1); top = (x + .9 * np.sin(a), .95 * np.cos(a)); c.stem([(x, 0), top], .005, (.66, .58, .36))
        for j in range(110): t = U(.66, 1.02); c.put(dye(P['slim'], (.90, .84, .70), .08), x + (top[0] - x) * t, top[1] * t, a + rng.normal(0, .5), .075 * (1.2 - t), .15, U(.75, 1.05))
@cell
def frond(c):
    # Half a palm leaf from the photograph, laid down twice.
    im = Image.open(flora.replace('flora.webp', 'palm.webp')).convert('RGBA'); w = im.width
    f = im.crop((int(w * .16), int(w * .125), w, int(w * .240))).rotate(90, expand=True); f = np.asarray(f, 'f4') / 255
    h = int(N * .99); g = Image.fromarray((np.clip(f * (1.25, 1.2, 1.1, 1), 0, 1) * 255).astype('u1'), 'RGBA').resize((int(N * .40), h), Image.LANCZOS)
    c.im.alpha_composite(g, (N // 2, N - h)); c.im.alpha_composite(g.transpose(Image.FLIP_LEFT_RIGHT), (N // 2 - g.width, N - h))


# ---- flowers ----
four = [floret('notch', 4, ((.80, .82, .55), .03)) for _ in range(3)]
five = [floret('notch', 5, ((.86, .80, .50), .035)) for _ in range(3)]
wide5 = [floret('wide', 5, ((.85, .75, .30), .05), twist=k) for k in range(3)]


@cell
def f_geranium(c):
    for x, y, r in ((.27, .68, .19), (.72, .72, .20), (.48, .34, .20), (.82, .30, .13), (.15, .30, .12)): c.stem([(.5, 0), (x, y)], .010, (.42, .50, .22)); ball(c, five, x, y, r * .78, 34, r * .34)
@cell
def f_hydrangea(c):
    for x, y, r in ((.30, .66, .27), (.72, .58, .25), (.42, .26, .23)): ball(c, four, x, y, r * .86, 120, r * .22, .88, dark=.40)
@cell
def f_rose(c):
    for x, y, r in ((.27, .72, .19), (.70, .73, .21), (.46, .42, .22), (.82, .34, .16), (.17, .27, .15)):
        for q in range(5):
            k = 1 - q * .19
            for i in range(7 - q): c.put(P['wide'], x, y, 2 * pi * i / (7 - q) + q * .7 + U(-.1, .1), r * k, .95, .62 + .38 * (1 - k) + .10 * U(-1, 1) + .06, 1)
        for i in range(4): c.put(P['full'], x + U(-.01, .01), y - r * .12, U(-1.2, 1.2), r * .30, 1.1, .66)
@cell
def f_daisy(c):
    d = [floret('ray', 17, ((.93, .68, .10), .10)) for _ in range(3)]
    for i, (x, y) in enumerate(((.2, .8), (.5, .86), (.8, .76), (.34, .58), (.66, .56), (.15, .42), (.86, .40), (.48, .32), (.26, .16), (.72, .14))): c.stem([(.5, 0), (x, y)], .006, (.35, .46, .2)); c.put(d[i % 3], x, y, U(0, 6), .25 * U(.8, 1.05), U(.75, 1), .82 + .18 * (y), .5)
@cell
def f_cornflower(c):
    for x, y in ((.2, .8), (.5, .88), (.8, .78), (.34, .60), (.68, .56), (.15, .42), (.86, .36), (.48, .34)):
        c.stem([(.5, 0), (x, y)], .006, (.42, .50, .36))
        for q, (n, l) in enumerate(((13, .115), (10, .075), (8, .045))):
            for i in range(n): c.put(P['notch'], x, y, 2 * pi * i / n + q, l, .42, (.95, .72, .5)[q] * U(.88, 1.05))
@cell
def f_bract(c):
    for i in range(130):
        t = i / 130; a, r = U(0, 6.3), .42 * np.sqrt(U(0, 1)); x, y = .5 + r * np.cos(a), .5 + r * np.sin(a); b = U(0, 6.3)
        for k in range(3): c.put(P['paper'], x, y, b + k * 2.1, .085 * U(.8, 1.1), .92, .48 + .52 * t ** .7 * U(.9, 1.05))
        if i % 3 == 0: c.put(floret_white, x, y, 0, .03, 1, 1, .5)
floret_white = np.dstack([np.full((8, 8), .98), np.full((8, 8), .94), np.full((8, 8), .72), np.ones((8, 8))]).astype('f4')
@cell
def f_oleander(c):
    for x, y, r in ((.30, .70, .22), (.70, .66, .22), (.48, .32, .22), (.84, .32, .12), (.16, .34, .12)): ball(c, wide5, x, y, r * .75, 15, r * .52, dark=.55)
@cell
def f_lavender(c):
    for i in range(34):
        a = rng.normal(0, .42); x = .5 + rng.normal(0, .15); l = U(.62, .96); tip = (x + l * np.sin(a) * .8, l * np.cos(a)); c.stem([(x, 0), tip], .005, (.46, .55, .40)); L = .5 + .5 * i / 34
        for j in range(30):
            t = 1 - .30 * j / 30; q = (x + (tip[0] - x) * t, tip[1] * t); c.put(P['full'], q[0], q[1], a + (1 if j % 2 else -1) * U(.5, 1.3), .034, .7, L * U(.62, 1.02))
@cell
def f_foxglove(c):
    for x, l in ((.24, .86), (.52, .99), (.79, .80)):
        c.stem([(x, 0), (x + .02, l)], .013, (.40, .52, .24))
        for j in range(26):
            t = j / 26; y = l * (.97 - .64 * t); s = 1 if j % 2 else -1; k = .035 + .075 * t; c.put(P['full'], x + .015 * s, y, pi - s * (.55 + .2 * U(-1, 1)), k * 1.45, .72, U(.74, 1.0)); c.put(P['full'], x + .015 * s + s * k * .75, y - k * 1.05, pi - s * .5, k * .42, 1.3, .55)
@cell
def f_agapanthus(c):
    for x, y, r in ((.24, .66, .19), (.62, .78, .21), (.84, .42, .15)):
        c.stem([(.5 + (x - .5) * .3, 0), (x, y)], .014, (.40, .52, .22))
        for i in range(70):
            z = 1 - (i + .5) / 70 * 1.75; a = i * 2.4; q = np.sqrt(max(0, 1 - z * z)); u, v = q * np.cos(a), q * np.sin(a)
            if i % 2: c.stem([(x, y), (x + r * u * .8, y + r * v * .8)], .004, (.42, .52, .3))
            c.put(five[i % 3] if z > .2 else P['full'], x + r * u * .85, y + r * v * .85, np.arctan2(u, v), r * .42, .85, .62 + .38 * (.5 + .5 * v) * U(.9, 1.05), .4)
@cell
def f_marigold(c):
    for x, y, r in ((.24, .76, .18), (.64, .80, .19), (.44, .48, .20), (.80, .46, .17), (.17, .32, .15), (.62, .18, .17)):
        for q in range(7):
            k = 1 - q * .135
            for i in range(17 - q): c.put(P['notch'], x, y, 2 * pi * i / (17 - q) + q * 1.3 + U(-.12, .12), r * k, .52, .50 + .072 * q * U(.85, 1.15) + .06)
@cell
def f_dahlia(c):
    for x, y, r in ((.30, .68, .28), (.74, .60, .24), (.44, .23, .22)):
        for q in range(8):
            k = 1 - q * .12
            for i in range(16 - q): c.put(P['full'], x, y, 2 * pi * (i + .5 * (q % 2)) / (16 - q), r * k, .36, .58 + .055 * q + .06 * U(-1, 1))
@cell
def f_hibiscus(c):
    for x, y, r, a in ((.30, .68, .29, .2), (.74, .56, .25, 1.1), (.40, .22, .21, 2.2)):
        for i in range(5): c.put(P['wide'], x, y, a + 2 * pi * i / 5, r, 1.0, U(.80, .98))
        for i in range(5): c.put(P['slim'], x, y, a + 2 * pi * i / 5, r * .36, .5, .42)
        c.stem([(x, y), (x + r * .55 * np.sin(a), y + r * .55 * np.cos(a))], .013, (.95, .72, .35))
@cell
def f_paw(c):
    for x, l, a in ((.3, .84, -.22), (.5, .98, .02), (.72, .86, .20)):
        tip = (x + l * np.sin(a) * .5, l); c.stem([(.5, 0), (x, l * .5), tip], .010, (.52, .20, .12))
        for j in range(17): t = .70 + .30 * j / 17; q = (x + (tip[0] - x) * (t * 2 - 1), l * t); s = 1 if j % 2 else -1; c.put(P['slim'], q[0], q[1], a + s * U(.5, 1.0), .13, .36, U(.7, 1)); c.put(P['notch'], q[0] + s * .075, q[1] + .085, a + s * .8, .035, .8, 1)
@cell
def f_heliconia(c):
    for x, l, a in ((.30, .82, -.12), (.68, .95, .10)):
        c.stem([(x, 0), (x + a, l)], .020, (.70, .16, .06))
        for j in range(7): t = .36 + .62 * j / 7; s = 1 if j % 2 else -1; k = .30 * (1.15 - t); q = dye(P['full'], (.80, .10, .05), .06); q[:40, :, 1] += .45 * np.linspace(1, 0, 40)[:, None]; c.put(np.clip(q, 0, 1), x + a * t, l * t, s * 1.0, k, .30, U(.85, 1.05))
@cell
def f_lotus(c):
    for x, y, r in ((.5, .30, .44),):
        for q, (n, sp, k) in enumerate(((7, 1.45, 1), (7, 1.15, 1), (5, .72, .98), (3, .30, .92))):
            for i in range(n): a = (i / (n - 1) * 2 - 1) * sp; c.put(P['full'], x, y, a, r * k * (1 + .08 * np.cos(a)), .40, (.70, .82, .92, 1)[q] * U(.93, 1.03))
    c.stem([(.5, 0), (.5, .3)], .02, (.40, .50, .25))
@cell
def f_thrift(c):
    for i, (x, y) in enumerate(((.2, .70), (.42, .84), (.66, .80), (.86, .62), (.32, .52), (.56, .58), (.76, .42), (.14, .40))): c.stem([(.5, 0), (x, y)], .006, (.44, .50, .28)); ball(c, five, x, y, .068, 22, .034, .85, dark=.5)
@cell
def f_edelweiss(c):
    for x, y in ((.24, .74), (.62, .80), (.44, .46), (.82, .46), (.18, .28), (.62, .18)):
        for q in range(2):
            for i in range(8): c.put(P['slim'], x, y, 2 * pi * (i + .5 * q) / 8 + U(-.1, .1), .15 * (1 - .3 * q) * U(.8, 1.1), .36, U(.78, .96))
        ball(c, [np.dstack([np.full((9, 9), .85), np.full((9, 9), .78), np.full((9, 9), .40), np.ones((9, 9))]).astype('f4')], x, y, .03, 9, .010)
@cell
def f_gentian(c):
    for x, y in ((.22, .76), (.54, .82), (.82, .70), (.36, .48), (.68, .44), (.18, .26), (.52, .18), (.84, .20)):
        for i in range(5): c.put(P['full'], x, y, 2 * pi * i / 5 + x * 5, .12, .8, U(.8, 1))
        for i in range(5): c.put(P['slim'], x, y, 2 * pi * i / 5 + x * 5, .05, .5, .35)
@cell
def f_lantana(c):
    y5 = [np.clip(f * (1, .80, .16, 1), 0, 1).astype('f4') for f in five]
    for x, y, r in ((.24, .74, .15), (.60, .80, .16), (.42, .46, .16), (.80, .48, .15), (.17, .30, .12), (.62, .19, .15)): ball(c, five, x, y, r * .85, 30, r * .30); ball(c, y5, x, y, r * .36, 9, r * .26, dark=.8)
@cell
def f_rhodo(c):
    for x, y, r in ((.29, .68, .26), (.72, .62, .24), (.44, .25, .21)): ball(c, wide5, x, y, r * .72, 19, r * .46, .92, dark=.5)
@cell
def f_parsley(c):
    for x, y, r in ((.27, .74, .21), (.68, .84, .22), (.52, .52, .18), (.86, .50, .13)):
        c.stem([(.5, 0), (x, y - .14)], .008, (.40, .50, .24))
        for i in range(15):
            a = i * 2.4; q = r * np.sqrt((i + .5) / 15); u, v = x + q * np.cos(a), y + q * np.sin(a) * .34; c.stem([(x, y - .14), (u, v)], .004, (.46, .55, .30))
            for j in range(16): c.put(P['full'], u + rng.normal(0, .018), v + rng.normal(0, .010), U(0, 6), .017, 1, U(.80, 1), .5)
@cell
def f_lilac(c):
    for x, y, a, l in ((.28, .22, -.35, .62), (.56, .30, .05, .68), (.80, .18, .42, .55)):
        for j in range(150): t = U(0, 1); w = .105 * (1 - t) ** .7 + .012; b = rng.normal(0, .5); c.put(four[j % 3], x + l * t * np.sin(a) + w * b, y + l * t * np.cos(a), U(0, 6), .042, 1, np.clip(.62 + .30 * t + .22 * j / 150 - .22 * abs(b), .45, 1.03), .5)
@cell
def f_poppy(c):
    for x, y, r in ((.28, .70, .22), (.70, .74, .23), (.50, .32, .22)):
        for i in range(6): c.put(P['wide'], x, y, 2 * pi * i / 6 + x * 9, r, 1.1, .66 + .06 * i)


# ---- twigs at their real size ----
T, TN = 512, 1024
rng2 = np.random.default_rng(5)


class Twig(Cell):
    """A cell in metres, with a second picture that keeps the way each leaf looks."""
    def __init__(self, metres):
        super().__init__(TN); self.m = metres; self.way = Image.new('RGBA', (TN, TN)); self.todo = []

    def leaf(self, spr, x, y, a, cm, ratio, depth, tone=1., tilt=.45, fold=.40):
        """Foot at x, y in cell units; `depth` 0 lies at the back in the shade, 1 in front."""
        self.todo.append((depth + rng2.normal(0, .06), spr, x, y, a, cm / 100 / self.m, ratio, tone, tilt, fold))

    def wood(self, pts, cm, col):
        self.todo.append((-.2, pts, cm / 100 / self.m, col))

    def draw(self):
        for q in sorted(self.todo, key=lambda q: q[0]):
            if len(q) == 4:
                self.stem(q[1], q[2], q[3]); continue
            d, spr, x, y, a, l, ratio, tone, tilt, fold = q
            roll, pitch = rng2.normal(0, tilt), rng2.normal(0, tilt * .8); L = max(4, int(l * TN * np.cos(pitch * .8))); W = max(3, int(l * TN * ratio * max(.30, np.cos(roll * 1.25))))
            k = np.clip(d, 0, 1) ** .8; light = tone * (.30 + .74 * k) * (1 + .10 * np.sin(roll))
            im = np.asarray(Image.fromarray((np.clip(spr, 0, 1) * 255).astype('u1'), 'RGBA').resize((W, L), Image.LANCZOS), 'f4') / 255
            u = np.linspace(-1, 1, W)[None, :]; half = 1 + .13 * np.sign(u) * np.sign(roll + .01); rib = 1 + .22 * np.exp(-(u / .10) ** 2) * (W > 9)
            c = im.copy(); c[..., :3] *= light * (half * rib)[..., None]
            across = np.sin(roll) * .85 + fold * np.sign(u) * np.minimum(1, abs(u) * 4) * np.ones((L, 1)); along = np.sin(pitch) * .8
            nx, ny = across * np.cos(a) + along * np.sin(a), -across * np.sin(a) + along * np.cos(a)
            n = np.dstack([nx * .5 + .5, ny * .5 + .5, np.full_like(nx, k), im[..., 3]])
            size = 2 * max(W, L) + 4; o = size // 2, x, y
            for to, src_ in ((self.im, c), (self.way, n)):
                big = Image.new('RGBA', (size, size)); big.paste(Image.fromarray((np.clip(src_, 0, 1) * 255).astype('u1'), 'RGBA'), (o[0] - W // 2, o[0] - L)); big = big.rotate(-np.degrees(a), resample=Image.BICUBIC)
                left, top = int(x * TN) - o[0], int((1 - y) * TN) - o[0]; l0, t0 = max(0, -left), max(0, -top); r, b = min(size, TN - left), min(size, TN - top)
                if r > l0 and b > t0: to.alpha_composite(big.crop((l0, t0, r, b)), (left + l0, top + t0))


def line(x, y, a, length, bend=0., n=12):
    """A shoot from x, y towards `a` (0 is up, clockwise), curling by `bend`."""
    p = [(x, y, a)]
    for i in range(n): a += bend / n; x += length / n * np.sin(a); y += length / n * np.cos(a); p.append((x, y, a))
    return p


def along(p, t):
    j = min(len(p) - 2, int(t * (len(p) - 1))); k = t * (len(p) - 1) - j; return [p[j][q] * (1 - k) + p[j + 1][q] * k for q in range(3)]


def leaves_on(c, p, spr, cols, cm, ratio, step, angle, depth, start=.12, pairs=False, taper=.35, tone=1., tilt=.45, droop=0., jit=.16):
    """Leaves left and right along a shoot, smaller and younger towards its end."""
    L = sum(np.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) for i in range(len(p) - 1)) * c.m * 100; n = max(2, int(L * (1 - start) / step))
    for i in range(n + 1):
        t = start + (1 - start) * i / n; x, y, a = along(p, min(t, .999)); end = i == n
        for s in ((0,) if end else (-1, 1) if pairs else (1 if i % 2 else -1,)):
            col = cols[rng2.integers(len(cols))]; young = 1 + .28 * max(0, t - .6)
            b = a + s * angle * (1 - .35 * t) + rng2.normal(0, jit); b += droop * np.sin(pi - b) * .9
            c.leaf(dye2(spr[rng2.integers(len(spr))], col), x, y, b, cm * (1 - taper * t) * rng2.uniform(.78, 1.12), ratio * rng2.uniform(.88, 1.12), depth + rng2.normal(0, .12), tone * young, tilt)


def dye2(leaf, col, spread=.10):
    lum = leaf[..., :3] @ (.3, .55, .15); m = leaf[..., 3] > .5; k = (lum / lum[m].mean())[..., None]
    c = np.array(col) * (1 + rng2.normal(0, spread)) * (1 + rng2.normal(0, spread * .4, 3)); return np.dstack([np.clip(c * (.45 + .55 * k), 0, 1), leaf[..., 3]])


def branch(c, spr, cols, cm, ratio, step, angle, side=9, reach=.40, lean=0., length=.92, bend=0., x=.5, y=.0, spread=.95, wood=(.34, .30, .22), w=.5, first=.16, pairs=False, tilt=.45, droop=0., taper=.35, tone=1., back=True):
    """A twig: one shoot with shorter ones left and right, each with its leaves."""
    p = line(x, y, lean, length, bend); c.wood([q[:2] for q in p], w, wood)
    for i in range(side):
        t = first + (.90 - first) * i / max(1, side - 1); X, Y, a = along(p, t); s = 1 if i % 2 else -1; l = reach * (1 - .68 * t) * rng2.uniform(.75, 1.15)
        q = line(X, Y, a + s * spread * rng2.uniform(.7, 1.15), l, -s * rng2.uniform(.1, .6) + droop * s * .8, 8); c.wood([v[:2] for v in q], w * .55, wood)
        leaves_on(c, q, spr, cols, cm, ratio, step, angle, rng2.choice([.18, .45, .8, .95]) if back else .7, .10, pairs, taper, tone, tilt, droop)
    leaves_on(c, p, spr, cols, cm, ratio, step * 1.15, angle, .85, .22, pairs, taper, tone, tilt, droop)


def needles(c, p, cm, ratio, step, angle, col, depth, tone=1., start=0., jit=.18):
    L = sum(np.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) for i in range(len(p) - 1)) * c.m * 100; n = max(4, int(L / step))
    for i in range(n):
        t = start + (1 - start) * i / n; x, y, a = along(p, t); young = 1 + .35 * max(0, t - .7) * 3
        for s in (-1, 1): c.leaf(dye2(needle, col, .13), x, y, a + s * angle * (1 - .5 * t) * rng2.uniform(.55, 1.2), cm * (1 - .35 * t ** 3) * rng2.uniform(.8, 1.1), ratio, depth + rng2.normal(0, .16), tone * young, .5, .0)


O, B2, L2 = [(.36, .41, .27), (.33, .39, .25), (.40, .44, .31), (.56, .59, .50)], [(.17, .27, .09), (.20, .31, .10), (.15, .24, .08)], [(.25, .37, .13), (.29, .41, .14), (.22, .34, .12)]
soft = [heart[0], heart[2], heart[4], toothed[0], toothed[1]]
twigs = {}
twig = lambda m: lambda f: twigs.setdefault(f.__name__, (m, f))


@twig(.46)
def t_olive(c):
    for a, l, b in ((-.52, .74, .3), (.50, .78, -.25), (.02, .92, .12)): branch(c, oval, O, 5.6, .20, 1.15, .62, side=8, reach=.36, lean=a, length=l, bend=b, wood=(.42, .39, .32), pairs=True, spread=.75, w=.4)
@twig(.46)
def t_olive2(c):
    for a, l, b in ((-.38, .80, .25), (.05, .93, -.18), (.42, .74, -.35)): p = line(.5, .0, a, l, b); c.wood([q[:2] for q in p], .32, (.45, .42, .34)); leaves_on(c, p, oval, O, 5.4, .19, 1.35, .62, .7, .16, True)
@twig(.56)
def t_lime(c):
    for a, l, b in ((-.60, .70, .2), (.58, .72, -.3), (0, .86, -.15)): branch(c, soft, L2, 6.2, .86, 2.3, 1.0, side=7, reach=.34, lean=a, length=l, bend=b, spread=.95, droop=.25, tilt=.62, w=.4)
@twig(.56)
def t_lime2(c):
    for a, l, b in ((-.5, .66, .3), (.02, .88, .2), (.5, .62, -.4)): p = line(.5, .02, a, l, b); c.wood([q[:2] for q in p], .32, (.33, .27, .18)); leaves_on(c, p, soft, L2, 6.0, .84, 2.3, 1.05, .7, .15, droop=.3, tilt=.62)
@twig(.52)
def t_birch(c):
    for a, l, b in ((-.58, .74, -.2), (.55, .78, .25), (0, .92, .2)): branch(c, [toothed[0], toothed[1], heart[1], heart[3]], [(.33, .45, .15), (.38, .50, .17), (.29, .41, .13)], 3.9, .74, 1.6, 1.0, side=9, reach=.36, lean=a, length=l, bend=b, wood=(.30, .22, .17), w=.24, spread=.72, droop=.35, tilt=.65)
@twig(.52)
def t_birch2(c):
    for a, l, b in ((-.42, .80, -.35), (-.1, .92, .3), (.22, .86, .5), (.5, .70, .5)): p = line(.5, .0, a, l, b); c.wood([q[:2] for q in p], .2, (.30, .22, .17)); leaves_on(c, p, [toothed[0], toothed[1], heart[1]], [(.33, .45, .15), (.40, .52, .18)], 3.6, .72, 1.9, 1.0, .7, .12, droop=.4, tilt=.65)
@twig(.42)
def t_bay(c):
    for a, l, b in ((-.60, .70, .25), (.58, .72, -.2), (0, .86, .1)): branch(c, oval, [(.12, .24, .07), (.15, .28, .08), (.18, .32, .09), (.10, .20, .06)], 6.8, .40, 1.7, .85, side=7, reach=.32, lean=a, length=l, bend=b, spread=.85, wood=(.28, .32, .14), tilt=.5, w=.4)
@twig(.38)
def t_rose(c):
    for a, l, b in ((-.60, .72, .2), (.60, .70, -.3), (0, .88, -.12)): branch(c, [toothed[0], toothed[1], oval[1], oval[4]], [(.19, .30, .12), (.22, .34, .12), (.27, .34, .13), (.16, .26, .10)], 3.7, .66, 1.35, .95, side=8, reach=.34, lean=a, length=l, bend=b, spread=.9, wood=(.30, .30, .14), tilt=.6, w=.34)
@twig(.62)
def t_fir(c):
    k = (.17, .265, .14); p = line(.5, 0, 0, .97, .05); c.wood([q[:2] for q in p], .7, (.33, .24, .15)); needles(c, p, 1.7, .10, .22, .85, k, .85)
    for i in range(24):
        t = .03 + .86 * i / 23; x, y, a = along(p, t); s = 1 if i % 2 else -1; q = line(x, y, a + s * rng2.uniform(.80, 1.05), .50 * (1 - t) ** .75 * rng2.uniform(.8, 1.1) + .05, -s * rng2.uniform(.2, .5), 8); d = rng2.choice([.35, .6, .85, 1.]); c.wood([v[:2] for v in q], .3, (.35, .25, .15)); needles(c, q, 1.6, .10, .24, .80, k, d)
        for j in range(5):
            u = .16 + .16 * j; X, Y, b = along(q, u); w = line(X, Y, b + (1 if j % 2 else -1) * .8, .14 * (1 - .6 * t) * (1.1 - u), 0, 3); needles(c, w, 1.4, .10, .26, .8, k, d - .1)
@twig(.40)
def t_fir2(c):
    k = (.18, .285, .14)
    for x0, a, l, b in ((.5, -.62, .62, .55), (.5, .60, .66, -.55), (.5, -.28, .84, .35), (.5, .30, .80, -.3), (.5, .0, .95, .1)):
        p = line(x0, 0, a, l, b); d = rng2.choice([.5, .75, .95]); c.wood([q[:2] for q in p], .4, (.36, .26, .16)); needles(c, p, 1.7, .10, .20, .80, k, d)
        for i in range(6): t = .2 + .11 * i; x, y, e = along(p, t); s = 1 if i % 2 else -1; needles(c, line(x, y, e + s * .75, .20 * (1.2 - t), -s * .3, 5), 1.5, .10, .22, .8, k, d - .1)
@twig(.42)
def t_pine(c):
    k = (.25, .35, .13)
    for a, l, b in ((-.75, .50, .5), (.72, .52, -.5), (-.36, .68, .2), (.38, .64, -.2), (0, .72, .1)):
        p = line(.5, 0, a, l, b); d = rng2.choice([.45, .7, .95]); c.wood([q[:2] for q in p], .8, (.40, .29, .19))
        for i in range(120): t = .45 + .55 * rng2.random() ** .6; x, y, e = along(p, min(t, .999)); c.leaf(dye2(needle, k, .14), x, y, e + rng2.normal(0, .62) * (1.35 - t * .5), 10.5 * rng2.uniform(.7, 1.05), .018, d + rng2.normal(0, .2), 1, .35, 0)
@twig(.30)
def t_pad(c):
    k = (.17, .29, .11)
    for i in range(26):
        x = .5 + rng2.normal(0, .20); y = .06 + .30 * rng2.random(); a = (x - .5) * 1.7 + rng2.normal(0, .18); d = rng2.uniform(.2, 1); p = line(x, y, a, .30, 0, 3); c.wood([q[:2] for q in p], .4, (.33, .23, .15))
        for j in range(60): t = rng2.random(); X, Y, e = along(p, min(t, .999)); c.leaf(dye2(needle, k, .14), X, Y, e + rng2.normal(0, .55), 5.2 * rng2.uniform(.7, 1.05), .030, d + rng2.normal(0, .15), 1 + .25 * t, .35, 0)
@twig(.34)
def t_cypress(c):
    k = (.16, .25, .10)
    for i in range(30):
        x = .5 + rng2.normal(0, .15); y = rng2.uniform(0, .38); a = (x - .5) * 1.1 + rng2.normal(0, .12); d = rng2.uniform(.15, 1); p = line(x, y, a, rng2.uniform(.32, .55), rng2.normal(0, .2), 6); c.wood([q[:2] for q in p], .16, (.17, .22, .09))
        for j in range(9): t = .15 + .09 * j; X, Y, e = along(p, t); s = 1 if j % 2 else -1; needles(c, line(X, Y, e + s * .55, .15 * (1.15 - t), -s * .3, 4), .75, .30, .20, .45, k, d)
        needles(c, p, .75, .30, .20, .4, k, d + .05)
@twig(.58)
def t_bamboo(c):
    g = [(.30, .43, .14), (.36, .48, .17), (.26, .38, .12), (.52, .52, .24)]
    for a, l, b in ((-.62, .62, -.6), (.0, .86, .3), (.60, .66, .7), (-.28, .76, .3), (.30, .74, -.4)):
        p = line(.5, .02, a, l, b); c.wood([q[:2] for q in p], .24, (.46, .50, .22)); d = rng2.choice([.4, .7, .95])
        # Leaves hang in hands of four to six from each joint.
        for i in range(7):
            x, y, e = along(p, .2 + .79 * i / 6)
            for j in range(5): c.leaf(dye2(oval[rng2.integers(6)], g[rng2.integers(4)]), x, y, e + (j - 2) * .42 + rng2.normal(0, .2) + (.5 if np.sin(e) > 0 else -.5), 11 * rng2.uniform(.7, 1.1), .125, d + rng2.normal(0, .15), 1, .5)
@twig(.34)
def t_box(c):
    # Thins out towards its rim, so that a clipped ball does not show the squares.
    for i in range(2600):
        x, y = rng2.uniform(.03, .97), rng2.uniform(.03, .97); q = np.hypot(x - .5, y - .5); d = i / 2600 * .95 + .02
        if q > .48 or rng2.random() < (q - .30) * 4.5: continue
        c.leaf(dye2(round_[rng2.integers(len(round_))], [(.20, .31, .09), (.24, .36, .10), (.16, .26, .08), (.30, .41, .13)][rng2.integers(4)]), x, y, rng2.uniform(0, 6.3), 1.75 * rng2.uniform(.8, 1.15), .62, d, 1, .6)
@twig(.24)
def t_box2(c):
    for i in range(13):
        x = .5 + rng2.normal(0, .17); p = line(x, 0, (x - .5) * 1.4 + rng2.normal(0, .18), rng2.uniform(.42, .92), rng2.normal(0, .3)); c.wood([q[:2] for q in p], .14, (.32, .36, .15)); leaves_on(c, p, round_ + oval[:3], [(.25, .37, .11), (.32, .45, .14), (.20, .31, .09)], 1.8, .60, .85, .85, rng2.uniform(.2, 1), .08, True, .3)


if keep: sheet = np.asarray(Image.open(keep).convert('RGBA'), 'f4')[:8 * C] / 255
else:
    sheet = np.zeros((8 * C, 8 * C, 4), 'f4')
    print(len(cells), ' '.join(cells))
    for k, (name, f) in enumerate(cells.items()):
        c = Cell(); f(c); a = np.asarray(c.im, 'f4') / 255
        # Shrink with the colour weighed by its cover, then run the colour out under the edge.
        p = a[..., :3] * a[..., 3:]; q = lambda z: z.reshape(C, S, C, S, -1).mean((1, 3)); w = q(a[..., 3:]); rgb = q(p) / np.maximum(w, 1e-4)
        i = distance_transform_edt(w[..., 0] < .35, return_distances=False, return_indices=True); rgb = rgb[i[0], i[1]]
        w[:2] = w[-2:] = 0; w[:, :2] = w[:, -2:] = 0
        y, x = divmod(k, 8); sheet[y * C:(y + 1) * C, x * C:(x + 1) * C] = np.dstack([rgb, w])


def shrink(im, half):
    """Smaller, with the colour weighed by its cover and run out under the edge."""
    a = np.asarray(im, 'f4') / 255; n = len(a) // half; q = lambda z: z.reshape(n, half, n, half, -1).mean((1, 3)); w = q(a[..., 3:]); rgb = q(a[..., :3] * a[..., 3:]) / np.maximum(w, 1e-4)
    i = distance_transform_edt(w[..., 0] < .35, return_distances=False, return_indices=True); return rgb[i[0], i[1]], w


low = np.zeros((4 * T, 4 * T, 4), 'f4'); way = np.ones((2 * T, 4 * T, 4), 'f4'); way[..., :2] = .5
to_srgb = lambda v: np.where(v < .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-6) ** (1 / 2.4) - .055)
for k, (name, (metres, f)) in enumerate(twigs.items()):
    c = Twig(metres); f(c); c.draw(); y, x = divmod(k, 4); rgb, w = shrink(c.im, TN // T); w[:2] = w[-2:] = 0; w[:, :2] = w[:, -2:] = 0
    low[y * T:(y + 1) * T, x * T:(x + 1) * T] = np.dstack([rgb, w]); n, w = shrink(c.way, 2 * TN // T); n[..., :2] = .5 + (n[..., :2] - .5) * np.clip(w * 2, 0, 1)
    way[y * T // 2:(y + 1) * T // 2, x * T // 2:(x + 1) * T // 2, :3] = n; print(name, metres, len(c.todo), 'cover', round(float(low[y * T:(y + 1) * T, x * T:(x + 1) * T, 3].mean()), 2))
# The renderer reads the sheet as colour, so the directions are written that way too.
way[..., :3] = to_srgb(way[..., :3])
sheet = np.vstack([sheet, low, way])
Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype('u1'), 'RGBA').save(out, quality=84, method=6, exact=True)

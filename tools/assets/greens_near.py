"""What stands nearest to the lens, for the free cells of the plant sheet.

    python3 -I greens_near.py SHEET OUT

Single florets of a hydrangea in sprays of five or six, one large leaf with its
veins, a hosta leaf, petunias, cyclamen, heather, and four large cells with
grasses, salvia and a hanging petunia. Everything is drawn here from curves, no
photograph is used. Petals are grey, so that each arena can dye them; whatever
has a colour of its own (a brown edge, a stalk) keeps it.
SHEET is public/arena/greens.webp as tools/assets/blooms.py left it. Its other
cells are not touched. The order is `cells` and `near` in web/arena/planters-leaves.ts.
"""
import sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]
rng = np.random.default_rng(1225)
U = rng.uniform
pi = np.pi
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
S = 4


class Cell:
    def __init__(self, n):
        self.n = n; self.w = n * S
        self.rgb = np.zeros((self.w, self.w, 3), 'f4'); self.a = np.zeros((self.w, self.w), 'f4')

    # One leaf or petal: `f` gets metres along and across (0..1, -1..1 of the length)
    # and answers with colour and outline. What lies under its rim gets a little shade.
    def stamp(self, x, y, ang, L, f, squash=1., shade=.30, turn=0.):
        w = self.w; x *= w; y = (1 - y) * w; L *= w; R = int(L * 1.25) + 3
        x0, x1, y0, y1 = max(0, int(x - R)), min(w, int(x + R)), max(0, int(y - R)), min(w, int(y + R))
        if x1 <= x0 or y1 <= y0: return
        yy, xx = np.mgrid[y0:y1, x0:x1].astype('f4'); u = (xx - x) / L; v = -(yy - y) / L
        if squash != 1.:
            c, s = np.cos(turn), np.sin(turn); p, q = u * c + v * s, -u * s + v * c; q = q / squash; u, v = p * c - q * s, p * s + q * c
        c, s = np.cos(ang), np.sin(ang); a, b = u * c + v * s, -u * s + v * c
        col, d = f(a, b); m = np.clip(d * L / 1.5 + .5, 0, 1)
        dark = np.clip(1 + d * L / (S * 5.), 0, 1) * shade * (m < 1)
        A = self.a[y0:y1, x0:x1]; C = self.rgb[y0:y1, x0:x1]
        C *= (1 - dark)[..., None]; C[...] = C * (1 - m)[..., None] + np.clip(col, 0, 1) * m[..., None]; A[...] = np.maximum(A, m)

    def line(self, pts, w0, w1, col, col2=None):
        n = len(pts); w = self.w
        for i in range(n - 1):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]; t = (i + .5) / (n - 1); r = (w0 + (w1 - w0) * t) * w / 2
            ax, ay, bx, by = x0 * w, (1 - y0) * w, x1 * w, (1 - y1) * w
            X0, X1, Y0, Y1 = int(max(0, min(ax, bx) - r - 2)), int(min(w, max(ax, bx) + r + 3)), int(max(0, min(ay, by) - r - 2)), int(min(w, max(ay, by) + r + 3))
            if X1 <= X0 or Y1 <= Y0: continue
            yy, xx = np.mgrid[Y0:Y1, X0:X1].astype('f4'); dx, dy = bx - ax, by - ay; k = np.clip(((xx - ax) * dx + (yy - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1)
            side = ((xx - ax) * dy - (yy - ay) * dx) / (np.hypot(dx, dy) + 1e-6); d = np.hypot(xx - ax - k * dx, yy - ay - k * dy)
            m = np.clip(r - d + .5, 0, 1); c = np.array(col) if col2 is None else np.array(col) * (1 - t) + np.array(col2) * t
            c = c * (1 + .28 * np.clip(side / max(r, .7), -1, 1))[..., None]
            A = self.a[Y0:Y1, X0:X1]; C = self.rgb[Y0:Y1, X0:X1]; C[...] = C * (1 - m)[..., None] + np.clip(c, 0, 1) * m[..., None]; A[...] = np.maximum(A, m)

    def done(self):
        n, w = self.n, self.w; a = self.a.reshape(n, S, n, S).mean((1, 3)); c = (self.rgb * self.a[..., None]).reshape(n, S, n, S, 3).mean((1, 3)) / np.maximum(a, 1e-4)[..., None]
        # Colour runs on under the outline, or the rim of every petal is black from afar.
        have = a > .02; c[~have] = 0
        for _ in range(48):
            if have.all(): break
            k = have.astype('f4'); s = sum(np.roll(k, d, x) for d, x in ((1, 0), (-1, 0), (1, 1), (-1, 1))); v = sum(np.roll(c * k[..., None], d, x) for d, x in ((1, 0), (-1, 0), (1, 1), (-1, 1)))
            new = ~have & (s > 0); c[new] = v[new] / s[new][:, None]; have |= new
        c[~have] = c[a > .5].mean(0)
        return np.dstack([c, a])


G = lambda v: np.stack([v, v, v * .985], -1)


def petal(wide, tone, brown=0., green=0., notch=.06, veins=7):
    ph = U(0, 6.3); lean = U(-.10, .10); br = U(.2, .8); cup = U(-.7, .7)
    def f(a, b):
        t = np.clip(a, 0, 1.2); w = wide * np.sin(pi * np.clip(t, 0, 1) ** .62) ** .72 * (1 + .05 * np.sin(t * 9 + ph)); w = np.where(t > 1, 0, w)
        q = b - lean * t * t; d = np.minimum(w - np.abs(q), 1 - notch * np.exp(-(q / .07) ** 2) - a); d = np.where(a < .0, a, d)
        s = q / np.maximum(w, .03); fan = np.abs(((s * veins * .5 + .5) % 1) - .5) * 2
        v = tone * (.70 + .30 * sm(.02, .55, t)) * (1 - .13 * sm(.75, 1., fan) * sm(.05, .3, t)) * (1 - .10 * np.exp(-(q / .025) ** 2) * (t < .85)) * (1 + .10 * cup * s) * (1 - .10 * sm(.78, 1.05, t))
        c = G(v); c = c * (1 - green) + green * v[..., None] * np.array([.80, .95, .52])
        if brown:
            e = sm(.10, .0, d) * sm(br - .25, br + .1, t + .25 * np.sin(q * 11 + ph)) * brown; c = c * (1 - e[..., None]) + e[..., None] * np.array([.42, .27, .13])
        return c, d
    return f


def floret(c, x, y, r, tone=1., squash=1., turn=0., brown=0., green=0., n=4):
    a0 = U(0, 6.3)
    for i in (0, 2, 1, 3)[:n]: c.stamp(x, y, a0 + i * pi / 2 + U(-.12, .12), r * U(.90, 1.08), petal(U(.50, .60), tone * U(.90, 1.03), brown if U() < .6 else 0, green), squash, .19, turn)
    k = r * .13
    c.stamp(x - 0, y, 0, k, lambda a, b: (np.array([.86, .86, .62]) * (.70 + .30 * np.clip(b + .5, 0, 1))[..., None], .9 - np.hypot(a, b)), 1., .22)


def spray(brown, green, size, count):
    def draw(c):
        at = []
        for i in range(count * 60):
            a, q = U(0, 6.3), .345 * U() ** .5; p = (.5 + q * np.cos(a), .5 + q * np.sin(a))
            if all(np.hypot(p[0] - o[0], p[1] - o[1]) > size * .80 for o in at): at.append(p)
            if len(at) >= count: break
        for x, y in at: c.line([(.5 + .1 * (x - .5), .5 + .1 * (y - .5)), (x, y)], .016, .012, (.36, .46, .22))
        for i, (x, y) in enumerate(at):
            q = np.hypot(x - .5, y - .5); floret(c, x, y, size * U(.88, 1.10), .74 + .24 * (i + 1) / len(at), 1 - .9 * q * U(.5, 1.1), np.arctan2(y - .5, x - .5) + pi / 2, brown * (U() < .7), green * U(.6, 1))
    return draw


def leaf(cols, old=0., teeth=26, wide=.36, veins=8, cream=0.):
    ph = U(0, 6.3)
    def f(a, b):
        t = np.clip(a, 0, 1); w = wide * (np.sin(pi * t ** .78) ** .82) * (1 - .10 * t); saw = ((t * teeth) % 1); w = w * (1 - (.055 * saw if teeth else .012 * np.sin(t * 40)))
        d = np.where(a < 0, a, np.where(a > 1, 1 - a, w - np.abs(b))); s = np.abs(b) / np.maximum(w, .02)
        c = np.broadcast_to(np.array(cols[0]), a.shape + (3,)).copy()
        n = np.sin(a * 23 + ph) * np.sin(b * 31 + ph * 2) * .5 + np.sin(a * 61 + b * 47) * .25; c *= (1 + .10 * n)[..., None]
        if cream or not teeth:
            # Veins that run with the leaf, as a hosta has them, each lane a little hollow.
            lane = (s * 6.2) % 1; c *= (1 - .28 * np.exp(-((lane - .0) / .10) ** 2) - .28 * np.exp(-((lane - 1) / .10) ** 2) + .16 * np.sin(pi * lane))[..., None]
            e = sm(.60, .70, s + .16 * np.sin(a * 13 + ph) * np.sin(a * 5 + 1) + .10 * np.sign(b) * np.sin(a * 21)) * cream; c = c * (1 - e[..., None]) + e[..., None] * np.array([.82, .80, .58]) * (.86 + .14 * np.sin(pi * lane))[..., None]
        else:
            # Side veins leave the rib at an angle and bend forward; the skin is quilted between them.
            k = (t - s * .19 - .05 * s * s) * veins * 1.12 + (b > 0) * .5; z = np.abs((k % 1) - .5) * 2; c *= (1 + .24 * (1 - z ** 2) - .12)[..., None]
            v = sm(.80, .97, z) * sm(1.02, .75, s); c = c * (1 - .55 * v[..., None]) + .55 * v[..., None] * np.array(cols[1])
            net = sm(.86, .98, np.abs(np.sin(k * 9 + s * 3)) * np.abs(np.sin(s * 15 + k * 4))); c *= (1 - .10 * net)[..., None]
        rib = np.exp(-(b / (.012 * (1.25 - t))) ** 2); c = c * (1 - .85 * rib[..., None]) + .85 * rib[..., None] * np.array(cols[1])
        c *= np.where(b > 0, 1.10, .86)[..., None] * (1 - .20 * sm(.8, 1., s))[..., None]
        if old:
            m = sm(.45, .9, s * .55 + t * .35 + .30 * np.sin(a * 9 + ph) * np.sin(b * 14 + ph)) * old; c = c * (1 - m[..., None]) + m[..., None] * np.array([.52, .47, .14]); m = sm(.74, .86, s * .5 + t * .42 + .26 * np.sin(a * 17 + ph) * np.sin(b * 23 - ph)) * old; c = c * (1 - m[..., None]) + m[..., None] * np.array([.33, .19, .09])
            for (x, y, r) in ((.42, .17, .045), (.66, -.12, .03)): d = np.minimum(d, np.hypot(a - x, b - y) - r * (1 + .3 * np.sin(np.arctan2(b - y, a - x) * 5)))
        return c, d
    return f


def c_leaf(old, cols):
    def draw(c): c.line([(.5, .0), (.505, .10)], .034, .026, (.42, .50, .24)); c.stamp(.505, .06, pi / 2 + .02, .915, leaf(cols, old, wide=.47))
    return draw


def c_hosta(c): c.line([(.5, .0), (.5, .10)], .05, .03, (.36, .50, .22)); c.stamp(.5, .05, pi / 2, .92, leaf([(.17, .34, .13), (.42, .55, .30)], 0, 0, .46, cream=1.))


def trumpet(c, x, y, r, tone=1.):
    ph = U(0, 6.3); star = U() < .3; sq, tu = U(.72, 1), U(0, 3)
    def f(a, b):
        R, g = np.hypot(a, b), np.arctan2(b, a) + ph; edge = .86 + .075 * np.cos(g * 5) + .022 * np.sin(g * 23) + .015 * np.sin(g * 41); m = np.abs(((g / (2 * pi) * 5) % 1) - .5) * 2
        v = tone * (.62 + .38 * sm(.10, .50, R)) * (1 - .10 * sm(.80, 1, np.abs(((g / (2 * pi) * 25) % 1) - .5) * 2) * sm(.8, .3, R)) * (1 - .16 * sm(.86, 1., m) * sm(.05, .4, R)) * (1 + .09 * np.sin(g * 5 + 1.2) * R) * (1 - .55 * sm(.17, .05, R))
        return G(v), edge - R
    c.stamp(x, y, 0, r, f, sq, .42, tu)
    c.stamp(x, y, 0, r * .10, lambda a, b: (np.broadcast_to(np.array([.62, .58, .30]), a.shape + (3,)), .8 - np.hypot(a, b)), 1, 0)


GREEN = [(.21, .36, .13), (.44, .56, .28)]


def c_petunia(c):
    for i in range(11): a = U(0, 6.3); c.stamp(.5 + .24 * np.cos(a), .5 + .24 * np.sin(a), a, U(.14, .20), leaf([(.22 * U(.8, 1.2), .37 * U(.85, 1.15), .13), GREEN[1]], 0, 0, .34))
    for x, y, r in ((.30, .33, .20), (.70, .30, .185), (.50, .55, .21), (.24, .70, .17), (.74, .69, .20), (.50, .86, .115)): trumpet(c, x, y, r, U(.88, 1.03))


def c_cyclamen(c):
    for i, (x, h) in enumerate(((.18, .62), (.34, .84), (.50, .70), (.63, .90), (.80, .66), (.90, .46), (.08, .42))):
        b = [(.5 + (x - .5) * (.25 + .75 * t ** .8), h * t * (1.02 - .02 * t)) for t in np.linspace(0, 1, 9)]; c.line(b, .013, .010, (.40, .16, .13), (.45, .22, .18)); n = 5; a0 = U(-.2, .2)
        for k in (0, 4, 1, 3, 2): c.stamp(x, h - .01, pi / 2 + a0 + (k - 2) * .42 + U(-.1, .1), U(.13, .17), petal(.30, .80 + .06 * (2 - abs(k - 2)), notch=0, veins=5), 1, .35)
        c.stamp(x, h - .012, 0, .030, lambda a, b: (np.broadcast_to(np.array([.46, .46, .455]), a.shape + (3,)), .8 - np.hypot(a, b * 1.3)), 1, 0)


def c_heather(c):
    for i in range(15):
        x = .5 + .40 * ((i * .618) % 1 - .5) * 2; h = U(.55, .97); p = [(.5 + (x - .5) * (.45 + .55 * t), h * t) for t in np.linspace(0, 1, 12)]; c.line(p, .010, .006, (.36, .27, .18), (.35, .42, .20))
        for t in np.linspace(.12, .55, 16):
            q = np.interp(t, np.linspace(0, 1, 12), [k[0] for k in p]); 
            for s in (-1, 1): c.stamp(q, h * t, pi / 2 - s * U(.5, 1.0), U(.022, .034), lambda a, b, g=U(.8, 1.2): (np.broadcast_to(np.array([.25, .36, .15]) * g, a.shape + (3,)), .16 * np.sin(pi * np.clip(a, 0, 1)) - np.abs(b)), 1, .2)
        for t in np.linspace(.42, .99, 26):
            q = np.interp(t, np.linspace(0, 1, 12), [k[0] for k in p])
            for s in (-1, 1): r = U(.014, .021) * (1.25 - .5 * t); tone = U(.72, 1.); c.stamp(q + s * r * U(.5, 1.0), h * t, 0, r, lambda a, b, tone=tone: (G(tone * (.72 + .28 * np.clip(b + .5, 0, 1))), .9 - np.hypot(a * 1.15, b)), 1, .3)


def culm(c, x0, x1, h, w, col, col2, sag=.0, n=18):
    p = [(x0 + (x1 - x0) * (.35 * t + .65 * t * t), h * (t - sag * t ** 3)) for t in np.linspace(0, 1, n)]; c.line(p, w, w * .45, col, col2); return p


# Feather reed grass in September: stalks of this year still green, most ripe, a few of the last year bleached and bent.
def b_plume(c):
    for i in range(64): x = .5 + U(-.10, .10); h = U(.22, .52); g = U(.7, 1.15); dry = U() < .25; culm(c, x, x + U(-.30, .30), h, .0065, (.18 * g, .27 * g, .09 * g) if not dry else (.46, .38, .22), (.33 * g, .42 * g, .16 * g) if not dry else (.60, .52, .34), U(0, .3), 12)
    for i in range(27):
        age = U(); x = .5 + U(-.07, .07); X = x + U(-.38, .38) * (.5 + .5 * U()); h = U(.62, .965) * (.78 if age > .9 else 1)
        a, b = ((.30, .38, .15), (.47, .40, .30)) if age < .22 else ((.50, .43, .24), (.62, .53, .36)) if age < .86 else ((.56, .51, .40), (.70, .66, .55))
        p = culm(c, x, X, h, .0055, a, b, .22 if age > .9 else .05); xs, ys, ts = [k[0] for k in p], [k[1] for k in p], np.linspace(0, 1, 18); head = U(.24, .33)
        for t in np.linspace(1 - head, 1, 46):
            q, y = np.interp(t, ts, xs), np.interp(t, ts, ys); m = np.sin(pi * np.clip((t - 1 + head) / head, 0, 1) ** .7); d = np.arctan2(np.interp(min(1, t + .04), ts, ys) - np.interp(t - .04, ts, ys), np.interp(min(1, t + .04), ts, xs) - np.interp(t - .04, ts, xs))
            for s in (-1, 1): L = (.010 + .026 * m) * U(.6, 1.25); e = d + s * U(.16, .55); g = U(.78, 1.14); c.line([(q, y), (q + L * np.cos(e), y + L * np.sin(e))], .0042, .0014, np.array(b) * g)


def b_sedge(c):
    for i in range(150):
        x = .5 + U(-.12, .12); X = x + U(-.46, .46); h = U(.35, .95) * (1 - .5 * abs(X - .5)); g = U(.65, 1.2); dry = U(); a = (.16 * g, .27 * g, .08 * g); b = (.36 * g, .46 * g, .17 * g) if dry > .2 else (.58, .48, .27)
        culm(c, x, X, h, U(.006, .011), a, b, U(0, .42), 14)


# Salvia: whorls on a square stalk, lowest ones over and brown, the tip still in bud.
def b_salvia(c):
    for i in range(17):
        x = .5 + U(-.22, .22); X = x + (x - .5) * U(.4, 1.3); h = U(.55, .97); p = culm(c, x, X, h, .009, (.24, .32, .14), (.26, .20, .24), 0); xs, ys, ts = [k[0] for k in p], [k[1] for k in p], np.linspace(0, 1, 18); at = lambda t: (np.interp(t, ts, xs), np.interp(t, ts, ys))
        for t in np.arange(.06, .50, .07):
            q, y = at(t)
            for s in (-1, 1): g = U(.75, 1.15); c.stamp(q, y, pi / 2 - s * U(.7, 1.25), U(.07, .115) * (1.2 - t), leaf([(.23 * g, .36 * g, .16 * g), (.42, .52, .30)], 0, 14, .24, 6))
        for t in np.arange(.46, .99, .040):
            q, y = at(t); over = t < .46 + .12 * U(); m = (1.12 - t) ** .5
            for s in np.linspace(-1, 1, 5):
                r = .021 * m * U(.8, 1.2); a = pi / 2 - s * 1.25
                c.stamp(q, y, a, r * .80, lambda a_, b_, o=over: (np.broadcast_to(np.array([.30, .22, .15] if o else [.26, .20, .27]), a_.shape + (3,)), .34 * np.sin(pi * np.clip(a_, 0, 1) ** .6) - np.abs(b_)), 1, .25)
                if not over: tone = U(.70, 1.02); c.stamp(q + .008 * m * np.cos(a), y + .008 * m * np.sin(a), a + U(-.3, .3), r * 1.75, lambda a_, b_, k=tone: (G(k * (.65 + .35 * np.clip(a_ * 1.4, 0, 1))), .30 * np.sin(pi * np.clip(a_, 0, 1) ** 1.2) - np.abs(b_)), 1, .3)


# Hangs from its upper edge: leafy runners with a flower where the light is.
def b_hang(c):
    for i in range(13):
        x = .10 + .80 * ((i + .5) / 13) + U(-.03, .03); L = U(.45, .95); X = x + U(-.10, .10); p = [(x + (X - x) * t + .02 * np.sin(t * 7 + i), 1 - L * t) for t in np.linspace(0, 1, 16)]; c.line(p, .009, .005, (.30, .40, .18)); xs, ys, ts = [k[0] for k in p], [k[1] for k in p], np.linspace(0, 1, 16)
        for t in np.arange(.02, 1., .045 / L):
            q, y = np.interp(t, ts, xs), np.interp(t, ts, ys); s = 1 if int(t * 100) % 2 else -1; g = U(.75, 1.2); c.stamp(q, y, -pi / 2 + s * U(.5, 1.3), U(.045, .07) * (1.15 - .4 * t), leaf([(.21 * g, .35 * g, .12 * g), GREEN[1]], 0, 0, .33))
    for i in range(30):
        x, y = U(.10, .90), 1 - .90 * U() ** 1.3 - .05; Y = int((1 - y) * c.w); X = int(x * c.w)
        if c.a[Y - 8:Y + 8, X - 8:X + 8].mean() < .4: continue
        trumpet(c, x, y, U(.040, .058), U(.86, 1.03))


small = [spray(0, 0, .168, 10), spray(.95, 0, .162, 9), spray(0, .85, .125, 13), c_leaf(0, [(.17, .33, .10), (.47, .58, .30)]), c_leaf(.9, [(.24, .36, .11), (.50, .56, .28)]), c_hosta, c_petunia, c_cyclamen, c_heather]
large = [b_plume, b_sedge, b_salvia, b_hang]
im = np.asarray(Image.open(src).convert('RGBA')).astype('f4') / 255; im = im.copy()
def put(draw, x, y, n):
    c = Cell(n); draw(c); r = c.done(); m = 2; r[:m, :, 3] = 0; r[:, :m, 3] = 0; r[:, -m:, 3] = 0
    im[y:y + n, x:x + n] = r
for i, d in enumerate(small): k = 55 + i; put(d, k % 8 * 256, k // 8 * 256, 256)
for i, d in enumerate(large): put(d, 1024 + i % 2 * 512, 4096 + i // 2 * 512, 512)
Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('u1'), 'RGBA').save(out, quality=93, method=5, exact=True)

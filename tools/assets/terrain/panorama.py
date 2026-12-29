"""Render the horizon of a real place from its elevation data.

    python3 -I panorama.py TILES OUT [name...]

A ray for every column walks outwards over the ground and keeps what rises
above all that came before it. Pictures from orbit give the colour of the land. Rock,
scrub and the crowns of trees are grown at the scale the survey cannot
resolve. The result holds reflectance, so the game can light it: NAME.webp has
the colour and the skyline, NAME-form.webp the surface normal and the distance.
"""
import json, math, os, sys
import numpy as np
from numba import njit, prange
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from places import PLACES, SITES, LANDS

# The pictures were graded to please. Bring them back to measured reflectance.
# Places on the open sea: the arena draws that water itself, so the picture is clear where it lies.
OPEN = ('monaco', 'ramatuelle')
TONE = dict(athens=(.64, .76, .80), monaco=(.86, .93, .92), rome=(.9, .95, .9), alula=(.46, .50, .93))
# Above Monaco the limestone lies bare in cliffs and gullies between the scrub, and below them the hillside is built up to the last terrace.
LIME = dict(monaco=1.)
# Up to here, in metres, the arena sets up the real houses of the survey one by one: none are painted there.
REAL = dict(monaco=1900.)
# A white town on its hill: where it stands, in degrees, and how far it reaches along and across, in metres.
WHITE = dict(vejer=(36.2524, -5.9660, 520., 330.))
# Seen from orbit in late summer, when the fields are burnt. The tour at Vejer rides from February to April: then they are green, with brown between.
SPRING = dict(vejer=.82)
# Pictures from orbit are taken in high summer and wash scrub out to straw. Against a photo from the ring the slopes are half as light and
# nearly grey. Only bare rock, a quarry for instance, keeps most of its light.
SCRUB = dict(athens=(.50, .62, .52))
# Sand and sandstone come out of the same pictures pink and green, most of the sand burnt out. Only how light they are is worth keeping: the
# lightness at the fifth, fiftieth and ninety-fifth hundredth, and the colour from dark rock to sand, measured on photographs from the ring.
DESERT = dict(alula=((.11, .17, .25), (1.30, .92, .66), (1.25, .97, .66)))
# Blocks of sandstone that stand on a floor of sand: the survey rounds them into dunes, but from orbit one sees where each of them ends.
BLOCKS = ('alula',)
HALF, PAD, ROWS, SS = 6112, 16, 512, 2      # half a turn, its margins, height, samples
CIRC = 40075016.7
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)


def scrub(rgb, light, grey, rock):
    y = rgb @ np.array([.21, .72, .07], 'f4'); t = np.clip((y - .36) / .20, 0, 1); t = t * t * (3 - 2 * t)
    q = rgb * (1 - grey * (1 - .5 * t))[..., None] + (y * grey * (1 - .5 * t))[..., None] * np.array([1.05, 1.01, .84], 'f4')
    return q * (light + (rock - light) * t)[..., None]


def desert(rgb, solid, out, dark, sand):
    y = rgb @ np.array([.21, .72, .07], 'f4'); y = np.interp(y, np.percentile(y[solid], (5, 50, 95)), out).astype('f4'); t = np.clip((y - out[1] * .8) / (out[2] - out[1]), 0, 1)[..., None]
    return y[..., None] * (np.array(dark, 'f4') * (1 - t) + np.array(sand, 'f4') * t)


def mosaic(tiles, kind, z, lat, lon, reach):
    n = 2 ** z; size = CIRC * math.cos(math.radians(lat)) / n; X = (lon + 180) / 360 * n; Y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n; r = reach / size
    x0, x1, y0, y1 = int(X - r), int(X + r), int(Y - r), int(Y + r); out = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 3), 'f4')
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            p = f'{tiles}/{kind}-{z}-{x}-{y}.' + ('png' if kind == 'dem' else 'jpg')
            if os.path.exists(p): out[(y - y0) * 256:(y - y0) * 256 + 256, (x - x0) * 256:(x - x0) * 256 + 256] = np.asarray(Image.open(p).convert('RGB'), 'f4')
    g = size / 256; frame = np.array([(X - x0) * 256 - .5, (Y - y0) * 256 - .5, 1 / g, g])   # column and row of the eye, pixels a metre
    if kind == 'dem': return np.maximum(out[..., 0] * 256 + out[..., 1] + out[..., 2] / 256 - 32768, 0), frame
    return lin(out / 255).astype('f4'), frame


def tileable(n, seed, k0, octaves, ridged=False, gain=.5):
    """Periodic noise on n by n cells, starting with k0 waves."""
    r = np.random.default_rng(seed); out = np.zeros((n, n), 'f4'); w = 1.; g = np.arange(n) / n
    for o in range(octaves):
        k = k0 * 2 ** o
        if k > n // 2: break
        c = np.pad(r.normal(size=(k, k)), 3, mode='wrap'); q = g * k + 3; a = map_coordinates(c, np.meshgrid(q, q, indexing='ij'), order=3).astype('f4')
        out += w * ((1 - np.abs(a) * 1.2) if ridged else a); w *= gain
    return (out - out.mean()) / out.std()


def crowns(n, seed, count):
    """A closed wood from above: height of the canopy, and a tone for each tree."""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(seed); p = r.random((count, 2)) * n; R = n / math.sqrt(count) * r.uniform(.55, 1.05, count); tone = r.normal(0, 1, count); t = cKDTree(p, boxsize=n)
    g = np.stack(np.meshgrid(np.arange(n), np.arange(n), indexing='ij'), -1).reshape(-1, 2) + .5; d, i = t.query(g, 5); h = np.sqrt(np.maximum(0, 1 - (d / R[i]) ** 2)) * (.6 + .4 * (R[i] / R.max())); k = h.argmax(1); q = np.arange(len(g))
    return h[q, k].reshape(n, n).astype('f4'), tone[i[q, k]].reshape(n, n).astype('f4')


@njit(inline='always')
def look(a, c, r):
    h, w = a.shape
    c = min(max(c, 0.), w - 1.001); r = min(max(r, 0.), h - 1.001); i = int(r); j = int(c); f = r - i; g = c - j
    return (a[i, j] * (1 - g) + a[i, j + 1] * g) * (1 - f) + (a[i + 1, j] * (1 - g) + a[i + 1, j + 1] * g) * f
@njit(inline='always')
def wrap(a, x, y):
    n = a.shape[0]; x = x % n; y = y % n; i = int(y); j = int(x); f = y - i; g = x - j; i %= n; j %= n; k = (i + 1) % n; l = (j + 1) % n
    return (a[i, j] * (1 - g) + a[i, l] * g) * (1 - f) + (a[k, j] * (1 - g) + a[k, l] * g) * f
@njit(inline='always')
def smooth(a, b, x):
    t = min(1., max(0., (x - a) / (b - a))); return t * t * (3 - 2 * t)


@njit(inline='always')
def ground(e, n, d, N, nf, F, ff):
    k = smooth(10500., 12500., max(abs(e), abs(n)))
    h = 0.
    if k < 1: h += (1 - k) * look(N, nf[0] + e * nf[2], nf[1] - n * nf[2])
    if k > 0: h += k * look(F, ff[0] + e * ff[2], ff[1] - n * ff[2])
    return h
@njit(inline='always')
def pick(m, f, e, n): return look(m, f[0] + e * f[2], f[1] - n * f[2])


@njit(inline='always')
def dice(i, j, k):
    v = math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453
    return v - math.floor(v)
@njit(inline='always')
def house(e, n, town):
    """One house to a cell of the terraces, askew and never two alike: its height over the ground, 0 for the gaps."""
    a = .42 + .25 * math.sin(e / 310.) + .2 * math.sin(n / 270.); u = (e * math.cos(a) + n * math.sin(a)) / 25.; v = (n * math.cos(a) - e * math.sin(a)) / 21.; i = math.floor(u); j = math.floor(v)
    if dice(i, j, 1) > .80 * town: return 0.
    x = abs(u - i - .5 - .22 * (dice(i, j, 2) - .5)); y = abs(v - j - .5 - .22 * (dice(i, j, 3) - .5))
    if x > .24 + .20 * dice(i, j, 4) or y > .20 + .20 * dice(i, j, 5): return 0.
    return 6.5 + 7. * dice(i, j, 6) + (13. * dice(i, j, 7) if dice(i, j, 8) < .34 else 0.)


@njit(inline='always')
def relief(e, n, d, wood, rock, scrub, G, C, B, tree):
    """What stands on the surveyed ground, in metres."""
    h = 0.
    if rock > .01:
        h += rock * (17. * wrap(G, e / 3.1 + n * .13, n / 3.1) + 4.2 * wrap(G, n / .83, e / .83) + 1.3 * wrap(B, e / .5, n / .5))
    if wood > .01: h += wood * tree * wrap(C, e / .62, n / .62)
    if scrub > .01: h += scrub * (.5 * max(0., wrap(B, e / .42, n / .42)) + 2.3 * wrap(C, e / .23, n / .23))
    return h


@njit(parallel=True, fastmath=True)
def march(bearing, columns, rows, e0, e1, eye, N, nf, F, ff, wood, rock, scrub, mf, wood2, rock2, scrub2, mf2, S0, s0, S1, s1, S2, s2, shade, G, C, B, T, tree, low, high, sea, snow0, snow1, clear, lime, built):
    A = np.zeros((rows, columns, 4), np.float32); M = np.zeros((rows, columns, 4), np.float32); de = (e1 - e0) / rows
    base = ground(0., 0., 0., N, nf, F, ff) + eye
    for c in prange(columns):
        a = bearing - math.pi + (c + .5) / columns * 2 * math.pi; sa = math.sin(a); ca = math.cos(a); d = low; top = e0; row = 0; g_ = 0.; p_ = 0.
        while d < high and row < rows:
            e = d * sa; n = d * ca; h0 = ground(e, n, d, N, nf, F, ff)
            # The landscape of the game lies here. Its own hills take over.
            if d < clear * 3.6: h0 = min(h0, base - eye) + max(0., h0 - base + eye) * smooth(clear, clear * 3.6, d)
            near = max(abs(e), abs(n)) < 8600.
            if near: w = pick(wood, mf, e, n); r = pick(rock, mf, e, n); s = pick(scrub, mf, e, n)
            else: w = pick(wood2, mf2, e, n); r = pick(rock2, mf2, e, n); s = pick(scrub2, mf2, e, n)
            home = 0.; k = pick(built, mf, e, n) * (smooth(250., 105., h0) if lime > .1 else smooth(400., 230., h0)) if lime > 0. and near and d < 5200. else 0.
            if k > .05 and h0 > 2.: home = house(e, n, k)
            if lime < .1 and home > 11.: home = 11. + (home - 11.) * .25
            if home > 0.: w = 0.; r = 0.; s = 0.
            h = h0 + home + relief(e, n, d, w, r, s, G, C, B, tree) - d * d / 14780000.
            t = math.atan2(h - base, d)
            if t > top:
                q = max(2.2, d * .0006)
                hx = ground(e + q, n, d, N, nf, F, ff) + relief(e + q, n, d, w, r, s, G, C, B, tree) - ground(e - q, n, d, N, nf, F, ff) - relief(e - q, n, d, w, r, s, G, C, B, tree)
                hy = ground(e, n + q, d, N, nf, F, ff) + relief(e, n + q, d, w, r, s, G, C, B, tree) - ground(e, n - q, d, N, nf, F, ff) - relief(e, n - q, d, w, r, s, G, C, B, tree)
                if home > 0.:
                    hx += house(e + q, n, k) - house(e - q, n, k); hy += house(e, n + q, k) - house(e, n - q, k)
                    # The wall that is seen looks at whoever sees it.
                    if hx * hx + hy * hy < 4. and t < math.atan2(h0 + home - 1.4 - base, d): hx = 2 * q * 3. * sa; hy = 2 * q * 3. * ca
                nx = -hx / (2 * q); ny = -hy / (2 * q); l = 1 / math.sqrt(1 + nx * nx + ny * ny); nx *= l; ny *= l; nz = l
                if near: m = S0; f = s0
                elif max(abs(e), abs(n)) < 30000.: m = S1; f = s1
                else: m = S2; f = s2
                cr = pick(m[0], f, e, n); cg = pick(m[1], f, e, n); cb = pick(m[2], f, e, n); k = pick(shade, nf, e, n) if max(abs(e), abs(n)) < 12000. else 1.
                if h0 < .6 and sea:
                    cr = .012; cg = .030; cb = .042; nx = .10 * wrap(B, e / 3., n / 3.); ny = .10 * wrap(B, n / 3., e / 3.); nz = 1.; k = 1.
                else:
                    # Give back the grain that ten metre pixels average away.
                    crown = wrap(C, e / .62, n / .62); u = w * (.32 + .95 * crown) * (1 + .16 * wrap(T, e / .62, n / .62)) + (1 - w)
                    y = .3 * cr + .6 * cg + .1 * cb; beds = wrap(G, (e + n) / 9., h0 / 1.05 + 9. * wrap(G, e / 40., n / 40.)) ; v = 1 + r * (.30 * beds + .26 * wrap(B, e / .7, h / .7)) + .10 * wrap(B, e / .3, n / .3)
                    spots = smooth(.05, .55, wrap(B, e / .55, n / .55) * .8 + wrap(B, n / .19, e / .19) * .5 + .35 * wrap(G, e / 11., n / 11.)); bush = wrap(C, e / .23, n / .23); x = .90 * s * (.25 + .75 * spots) * smooth(.12, .5, bush * (.55 + .75 * spots))
                    cr = (cr * (1 - .65 * w) + .65 * w * y * .80) * u * max(.3, v); cg = (cg * (1 - .65 * w) + .65 * w * y * 1.14) * u * max(.3, v); cb = (cb * (1 - .65 * w) + .65 * w * y * .44) * u * max(.3, v)
                    cr = cr * (1 + .30 * s * (1 - spots)) * (1 - x) + x * .046 * (.6 + .8 * bush); cg = cg * (1 + .30 * s * (1 - spots)) * (1 - x) + x * .050 * (.6 + .8 * bush); cb = cb * (1 + .30 * s * (1 - spots)) * (1 - x) + x * .024 * (.6 + .8 * bush)
                if lime > 0. and h0 > .6:
                    if home > 0.:
                        g_ = dice(math.floor(home * 731.), 3, 11); p_ = dice(math.floor(home * 731.), 5, 12)
                    else:
                        lean = math.hypot(ground(e + 24., n, d, N, nf, F, ff) - ground(e - 24., n, d, N, nf, F, ff), ground(e, n + 24., d, N, nf, F, ff) - ground(e, n - 24., d, N, nf, F, ff)) / 48.
                        # Along the wall one counts by the angle at which it is seen: every face of it looks at the harbour.
                        z_ = a * 1560.; crag = smooth(1.5, 2.6, lean)
                        g_ = lime * smooth(.94, 1.03, lean + .16 * wrap(G, z_ / 5.3, h0 / 5.3) + .22 * wrap(B, z_ / 1.3, h0 / .8) + .16 * wrap(B, z_ / .4, h0 / .3) - .30 * smooth(.35, .8, wrap(C, e / .31, n / .31)) * (1 - crag)) * smooth(140., 330., h0 + 60. * wrap(G, e / 14., n / 14.))
                        flute = wrap(B, z_ / .30, h0 / 1.05); bed = wrap(G, z_ / 13., h0 / .62 + 5. * wrap(G, z_ / 60., h0 / 60.)); crack = smooth(.20, .02, abs(wrap(B, z_ / .74, h0 / 3.1))) * smooth(-.5, .7, wrap(G, z_ / 10., h0 / 8.))
                        p_ = 1.04 + .09 * wrap(G, z_ / 9., h0 / 2.4) + (.05 + .10 * crag) * flute + .11 * wrap(B, z_ / .11, h0 / .13) - .50 * crag * crack - .30 * smooth(1.0, 1.7, bed) + .08 * smooth(.6, 1.4, -bed)
                        # Holm oak and juniper hold on along the ledges.
                        g_ *= 1 - .92 * smooth(1.25, 1.75, bed + .35 * wrap(B, z_ / .5, h0 / .3)); rust = .62 * smooth(.75, 1.8, wrap(G, z_ / 3.4, h0 / 5.) + .3 * wrap(B, z_ / .5, h0 / .6)) * crag
                        # Scrub and holm oak are nearly black against the stone.
                        y = min(.085, .3 * cr + .6 * cg + .1 * cb) * (.34 + 1.10 * wrap(C, e / .31, n / .31)) * (1 + .20 * wrap(T, e / .31, n / .31)); f_ = (1 - g_) * .86; cr = cr * (1 - f_) + f_ * y * .80; cg = cg * (1 - f_) + f_ * y * .88; cb = cb * (1 - f_) + f_ * y * .50
                        p_ = max(.35, p_); cr = cr * (1 - g_) + g_ * .205 * p_ * (1 + .10 * rust); cg = cg * (1 - g_) + g_ * .198 * p_ * (1 - .16 * rust); cb = cb * (1 - g_) + g_ * .178 * p_ * (1 - .42 * rust)
                    if home > 0.:
                        cr, cg, cb = (.33, .18, .11) if home < 11. else (.30, .29, .27); k = 1.
                if h0 > snow0 - 300. and snow0 > 0.:
                    # Snow keeps off the steep faces and runs far down the gullies.
                    lie = smooth(snow0, snow1, h0 + 210. * wrap(G, e / 9., n / 9.) + 120. * wrap(B, e / 2.1, n / 2.1) - 260. * w) * smooth(.40, .66, nz + .10 * wrap(G, n / 2.6, e / 2.6) + .05 * wrap(B, e / .8, n / .8))
                    cr = cr * (1 - lie) + .575 * lie; cg = cg * (1 - lie) + .590 * lie; cb = cb * (1 - lie) + .615 * lie
                k = min(1.15, max(.35, k)); ld = math.log(d / 200.) / math.log(500.)
                while row < rows and e0 + (row + .5) * de <= t:
                    if home > 0. and lime > 0.:
                        # Below the eave the wall: floors, windows, a paint for each house.
                        up = base + d * math.tan(e0 + (row + .5) * de) + d * d / 14780000. - h0; roof = up > home - 1.; wide = d * de
                        y = 1. if roof else 1. - .62 * (1. if up % 3.1 > 1.15 and up % 3.1 < 2.7 else 0.) * (1. if (e * ca - n * sa) % 3.4 < 1.9 else .35) * smooth(3.2, 1.1, wide) - .24 * smooth(1.1, 3.2, wide)
                        if roof: cr, cg, cb = (.33, .18, .11) if home < 11. else (.30, .29, .27)
                        elif g_ < .45: cr, cg, cb = .47 * y, .42 * y, .335 * y
                        elif g_ < .68: cr, cg, cb = .46 * y, .35 * y, .24 * y
                        else: cr, cg, cb = .50 * y, .49 * y, .46 * y
                        # Whitewash, and as often as not a white terrace for a roof.
                        if lime < .1:
                            v_ = (.26 + .17 * g_) * (.30 + .70 * y); cr, cg, cb = (.24, .165, .115) if roof and home < 9.4 else (v_, v_ * .985, v_ * .94)
                        k = .82 + .3 * p_
                    j = rows - 1 - row; A[j, c, 0] = cr * k; A[j, c, 1] = cg * k; A[j, c, 2] = cb * k; A[j, c, 3] = 0. if h0 < .6 and sea else 1.; M[j, c, 0] = nx; M[j, c, 1] = ny; M[j, c, 2] = nz; M[j, c, 3] = ld; row += 1
                top = t
            d += max(1.6, d * .00055)
    return A, M


def cliffs(H, hf, east, north, reach, bands, seed=7):
    """The survey has a sample every fourteen metres and rounds a wall of rock into a slope. Between two heights the climb is
    gathered into its middle third again; the foot of the wall wanders with the noise, as beds and gullies have it."""
    y, x = np.mgrid[0:H.shape[0], 0:H.shape[1]].astype('f4'); e = (x - hf[0]) / hf[2]; n = -(y - hf[1]) / hf[2]; st = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    r = np.random.default_rng(seed); w = [gaussian_filter(r.normal(size=H.shape).astype('f4'), k) for k in (9, 3.2)]; w = [a / a.std() for a in w]; here = st(reach, reach * .72, np.hypot(e - east, (n - north) * .8)); out = H.copy()
    for low, high, wander, much in bands:
        a = low + wander * w[0] + .45 * wander * w[1]; b = a + (high - low); t = np.clip((out - a) / (b - a), 0, 1); out = out + here * much * (a + (b - a) * (.10 * t + .90 * st(.34, .60, t)) - out) * ((t > 0) & (t < 1))
    return out.astype(H.dtype)


def masks(sat, frame, H, hf, tall, bare=1.):
    """Woodland, bare rock and open scrub, told apart by colour and steepness."""
    y, x = np.mgrid[0:sat.shape[1], 0:sat.shape[2]].astype('f4'); e = (x - frame[0]) * frame[3]; n = -(y - frame[1]) * frame[3]; c = hf[0] + e * hf[2]; r = hf[1] - n * hf[2]
    gy, gx = np.gradient(gaussian_filter(H, 1.2), hf[3]); s = map_coordinates(np.hypot(gx, gy), [r, c], order=1, mode='nearest'); h = map_coordinates(H, [r, c], order=1, mode='nearest')
    R, G_, B_ = sat; Y = .3 * R + .6 * G_ + .1 * B_; green = (G_ - R) / np.maximum(Y, 1e-3); st = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    wood = st(.02, .22, green) * st(.085, .045, Y) * st(tall + 150, tall - 150, h); rock = np.maximum(st(.62 * bare, 1.05 * bare, s), st(.35, .65, s) * st(.05, .12, Y)) * (1 - .8 * bare * wood); scrub = (1 - wood) * (1 - .7 * rock) * st(.05, .17, s) * (.45 + .55 * st(.32, .10, Y))
    return [gaussian_filter(m, .8).astype('f4') for m in (wood, rock, scrub)]


def blocks(H, hf, sat, sf, times=3, seed=5):
    """A survey with a sample every thirty metres makes a dune of a rock forty metres wide. The picture from orbit has its outline and the
    joints it is cut by, so the rock rises there as a wall, as high as the survey has the ground around its middle."""
    from scipy.ndimage import binary_opening, distance_transform_edt, maximum_filter, minimum_filter
    st = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); r = np.random.default_rng(seed)
    n = H.shape[0] * times; g = hf[3] / times; f = np.array([times * hf[0] + (times - 1) / 2, times * hf[1] + (times - 1) / 2, 1 / g, g])
    fine = zoom(H, times, order=1, grid_mode=True, mode='nearest').astype('f4'); fine = gaussian_filter(fine, 1.2)
    y, x = np.mgrid[0:n, 0:n].astype('f4'); e = (x - f[0]) * g; m = -(y - f[1]) * g; at = [sf[1] - m * sf[2], sf[0] + e * sf[2]]; del x, y
    # Rock is darker and redder than sand. Fields are dark as well, but green.
    R, G_, B_ = sat.transpose(2, 0, 1); Y = .3 * R + .6 * G_ + .1 * B_; warm = R / np.maximum(G_, 1e-3); rock = st(1.16, 1.34, gaussian_filter(warm, .6)) * st(.62, .50, Y) * st(.10, .03, gaussian_filter((warm < 1.04).astype('f4'), 14))   # no block among fields and palms
    crack = np.clip((gaussian_filter(Y, 3.2) - gaussian_filter(Y, .5)) / np.maximum(gaussian_filter(Y, 3.2), .02), 0, .4)
    here = map_coordinates(rock, at, order=1, mode='constant'); cut = map_coordinates(crack, at, order=1, mode='constant'); wide = 1 - st(8000., 8800., np.maximum(np.abs(e), np.abs(m)))
    noise = lambda k: (lambda a: a / a.std())(gaussian_filter(r.normal(size=(n, n)).astype('f4'), k))
    n0 = noise(1.3); inside = here + .10 * n0 + .10 * noise(3.) > .5; inside = binary_opening(inside, iterations=1)
    # The lowest ground within eighty metres is the sand the rock stands on: beside it the survey still has a slope of its own making.
    floor = gaussian_filter(minimum_filter(fine, 29), 14.); rise = np.maximum(fine - floor, 0); most = gaussian_filter(maximum_filter(rise, 21), 6.)
    # Bare fields and the road have the colour of rock, but nothing rises there.
    inside &= most > 5. + .9 * noise(12.)
    d = distance_transform_edt(inside).astype('f4') * g; out = distance_transform_edt(~inside).astype('f4') * g
    top = gaussian_filter(maximum_filter(rise, 7), 3.); top = np.maximum(top, np.minimum(26., 4. + .55 * gaussian_filter(maximum_filter(np.minimum(d, 40.), 9), 3.)))
    # Two families of joints, never evenly spaced: the long one runs a little east of north, as on the picture, the other across it.
    c_ = math.cos(.33); s_ = math.sin(.33); u = e * c_ - m * s_; v = e * s_ + m * c_
    def joints(p, q, near, along, half):
        z = r.normal(size=(2048, 512)).astype('f4'); k = map_coordinates(z, [(p / near) % 2048, (q / along) % 512], order=3, mode='grid-wrap').astype('f4'); return st(half, 0., np.abs(k))
    joint = np.maximum(joints(u + 7. * noise(6.), v, 34., 240., .30) * st(-.9, .3, noise(14.)), .85 * joints(v + 9. * noise(6.), u, 52., 90., .20) * st(-.3, .7, noise(11.)))
    wall = .50 * st(0., 6.5, d) + .30 * st(5., 15., d) + .20 * st(12., 46., d); h = top * wall * (1 + .10 * noise(5.)); h *= 1 - np.clip(.55 * joint + 1.9 * cut, 0, .82)
    # Beds of seven metres, each set back a little from the one below.
    q = h / 7.2 + .18 * noise(7.); b = np.floor(q); h = .45 * h + .55 * np.maximum(0, 7.2 * (b + st(.22, .78, q - b))) * (h > .3)
    h = np.where(inside, h + .7 * n0 * st(3., 12., d), 0.); scree = top * .16 * np.exp(-out / 11.) * ~inside
    solid = wide * inside; new = np.where(inside, np.maximum(floor + h, floor), np.minimum(fine, floor + .22 * rise) + scree); new = fine * (1 - wide) + wide * new
    ys, xs = np.mgrid[0:sat.shape[0], 0:sat.shape[1]].astype('f4'); E = (xs - sf[0]) * sf[3]; M = -(ys - sf[1]) * sf[3]
    return new.astype('f4').copy(), f, map_coordinates(solid.astype('f4'), [f[1] - M * f[2], f[0] + E * f[2]], order=1, mode='constant').astype('f4')


def render(tiles, out, name):
    lat, lon, eye, north = PLACES[name]; N, nf = mosaic(tiles, 'dem', 13, lat, lon, 13000); F, ff = mosaic(tiles, 'dem', 11, lat, lon, 75000)
    N = gaussian_filter(N, .9); F = gaussian_filter(F, .6); site = LANDS.get(name) or SITES.get(name, {}); snow = site.get('snow', (0., 0.)); sea = name in OPEN or site.get('coast', False); start = site.get('near', 690.) if site else 190.; open_ = site.get('clear', 0); open_ = float(site.get('band', 0) if isinstance(open_, list) else open_)   # a list is a box of the survey, band says the same for the horizon
    # The Tete de Chien over Monaco, a wall of a hundred and fifty metres, and the lower beds below it.
    # It is a tower that stands alone, then a notch, then a second, longer wall under the ridge; right and left of them the slope is only steep.
    if name == 'monaco':
        N = zoom(N, 2, order=1, grid_mode=True, mode='nearest'); nf = np.array([2 * nf[0] + .5, 2 * nf[1] + .5, 2 * nf[2], nf[3] / 2]); N = gaussian_filter(N, 1.)
        y, x = np.mgrid[0:N.shape[0], 0:N.shape[1]].astype('f4'); e = (x - nf[0]) / nf[2]; n = -(y - nf[1]) / nf[2]; hill = lambda E, M, R, Q, turn=0.: np.exp(-(np.hypot(((e - E) * math.cos(turn) + (n - M) * math.sin(turn)) / R, ((n - M) * math.cos(turn) - (e - E) * math.sin(turn)) / Q) ** 4))
        N = N + 52. * hill(-1560., -352., 95., 92.) - 62. * hill(-1500., -238., 130., 27., .35) + 16. * hill(-1500., -120., 130., 78., .6)
        N = cliffs(N, nf, -1545., -345., 215., ((352., 500., 9., .96),)); N = cliffs(N, nf, -1445., -130., 175., ((402., 530., 12., .90),), 11); N = cliffs(N, nf, -1330., -330., 330., ((205., 262., 20., .55),), 13)
    if site.get('level'): # the survey from orbit measured the roofs of the town
        k = site['level']; base_ = float(np.median(N[int(nf[1]) - 20:int(nf[1]) + 20, int(nf[0]) - 20:int(nf[0]) + 20])); N = np.where(N < .6, N, base_ + (gaussian_filter(N, 6) - base_) * k).astype(N.dtype)
    # Lakes the radar could not read: latitude, longitude and radius in metres.
    lakes = [((lo - lon) * 111320 * math.cos(math.radians(lat)), (la - lat) * 111320, R) for la, lo, R in site.get('lakes', [])]
    def lake(shape, f):
        y, x = np.mgrid[0:shape[0], 0:shape[1]].astype('f4'); e = (x - f[0]) / f[2]; n = -(y - f[1]) / f[2]; k = np.zeros(shape[:2], 'f4')
        for X, Y, R in lakes: k = np.maximum(k, np.clip((R + 60 - np.hypot(e - X, n - Y) + 90 * np.sin(np.arctan2(n - Y, e - X) * 3)) / 60, 0, 1))
        return k
    if lakes: N = (N * (1 - lake(N.shape, nf)) + .4 * lake(N.shape, nf)).astype(N.dtype); F = (F * (1 - lake(F.shape, ff)) + .4 * lake(F.shape, ff)).astype(F.dtype)
    s = [mosaic(tiles, 'sat', z, lat, lon, r) for z, r in ((14, 9000), (12, 32000), (10, 85000))]
    # Light from the south-east lies on the pictures already. Take most of it out.
    def flat(img, f, H, hf):
        y, x = np.mgrid[0:img.shape[0], 0:img.shape[1]].astype('f4'); e = (x - f[0]) * f[3]; n = -(y - f[1]) * f[3]; gy, gx = np.gradient(gaussian_filter(H, 1.), hf[3]); r = hf[1] - n * hf[2]; c = hf[0] + e * hf[2]
        nx = -map_coordinates(gx, [r, c], order=1, mode='nearest'); ny = map_coordinates(gy, [r, c], order=1, mode='nearest'); l = 1 / np.sqrt(1 + nx ** 2 + ny ** 2); t = (nx * .29 - ny * .41 + .86) * l / .86
        return (img / np.clip(t * .8 + .2, .30, 1.4)[..., None] ** .8 * 1.25 * TONE.get(name, (1, 1, 1))).transpose(2, 0, 1).astype('f4').copy()
    S0, S1, S2 = flat(*s[0], N, nf), flat(*s[1], F, ff), flat(*s[2], F, ff); hewn = None
    if name in BLOCKS:
        k = int(12700 * nf[2]); c, r = int(nf[0]) - k, int(nf[1]) - k; N = N[r:r + 2 * k, c:c + 2 * k]; nf = np.array([nf[0] - c, nf[1] - r, nf[2], nf[3]]); N, nf, hewn = blocks(N, nf, *s[0])
    tall = dict(calgary=2150, monaco=1500).get(name, 5000)
    if name in SPRING:
        def grown(S):
            Y = .3 * S[0] + .6 * S[1] + .1 * S[2]; t = np.clip(((S[0] - S[1]) / np.maximum(Y, 1e-3) + .03) / .15, 0, 1); t = t * t * (3 - 2 * t) * SPRING[name] * (1 - np.clip((Y - .34) / .12, 0, 1))
            return (S * (1 - t) + t * Y * np.array([.70, .84, .34])[:, None, None]).astype('f4').copy()
        S0, S1, S2 = grown(S0), grown(S1), grown(S2)
    if lakes:
        k = lake(S0.shape[1:], (*s[0][1][:2], 1 / s[0][1][3])); S0 = S0 * (1 - k) + k * np.array([.020, .046, .050], 'f4')[:, None, None]; S0 = S0.astype('f4').copy()
    if name in ('flathead', 'asama'): tall = 1900
    m0 = masks(S0, s[0][1], N, nf, tall, dict(monaco=.62).get(name, 1.))
    if hewn is not None: m0 = [m0[0] * 0, (.45 * hewn).astype('f4'), m0[2] * 0]
    if lakes: m0 = [(m * (1 - k)).astype('f4') for m in m0]
    m1 = masks(S1, s[1][1], F, ff, tall, dict(monaco=.62).get(name, 1.))
    shade = 1 - np.clip((gaussian_filter(N, 14 if name == 'monaco' else 7) - N) / 60, -.12, .5); shade = shade.astype('f4')
    lime = LIME.get(name, .01 if name in WHITE else 0.)
    # Whatever is pale or red from above and not too steep has a roof on it.
    st = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); built = gaussian_filter(np.maximum(st(.10, .20, S0.mean(0)), st(.02, .10, S0[0] - S0[1])) * (1 - m0[0]) * (1 - m0[1]), 2.2).astype('f4') if lime else np.zeros((2, 2), 'f4'); built = np.clip(built * 1.7, 0, 1).astype('f4')
    if name in REAL:
        y_, x_ = np.mgrid[0:built.shape[0], 0:built.shape[1]]; f = s[0][1]; built = (built * np.clip((np.hypot(x_ - f[0], y_ - f[1]) * f[3] - REAL[name]) / 160., 0, 1)).astype('f4')
    if name in WHITE:
        y, x = np.mgrid[0:S0.shape[1], 0:S0.shape[2]].astype('f4'); f = s[0][1]; la, lo, R, Q = WHITE[name]; e = (x - f[0]) * f[3] - (lo - lon) * 111320 * math.cos(math.radians(lat)); n = -(y - f[1]) * f[3] - (la - lat) * 111320
        built = (built * 0 + gaussian_filter(st(1.12, .82, np.hypot(e / R, n / Q)) * st(.06, .13, S0.mean(0)), 1.4)).clip(0, .92).astype('f4')
    G = tileable(2048, 1, 6, 8, True, .55); B = tileable(1024, 2, 24, 5, False, .6); C, T = crowns(1024, 3, 5200)
    tree = dict(calgary=15., athens=7., monaco=8.).get(name, 12.); arg = (N, nf, F, ff, *m0, s[0][1], *m1, s[1][1], S0, s[0][1], S1, s[1][1], S2, s[2][1], shade, G, C, B, T, tree)
    A, M = march(math.radians(north), 1440, 720, math.radians(-2), math.radians(30), eye, *arg, start, 78000., sea, *map(float, snow), open_, lime, built); high = 32 * (1 - np.argmax(A[..., 3].any(1)) / 720) - 2
    e0, e1 = -1.2, high * 1.04 + .4; A, M = march(math.radians(north), HALF * 2 * SS, ROWS * SS, math.radians(e0), math.radians(e1), eye, *arg, start, 78000., sea, *map(float, snow), open_, lime, built)
    k = lambda a: a.reshape(ROWS, SS, HALF * 2, SS, 4).mean((1, 3)); cover = k(A)[..., 3]; A = k(np.dstack([A[..., :3] * A[..., 3:], A[..., 3]])); M = k(M * A.repeat(SS, 0).repeat(SS, 1)[..., 3:] ** 0 * 1.)
    w = np.maximum(cover, 1e-3)[..., None]; rgb = A[..., :3] / w; form = M / w
    # Let colour and distance run on past the skyline, for clean filtering.
    solid = cover > .5; first = np.argmax(solid, 0); r = np.arange(ROWS)[:, None]; src = np.where(r < first, first, r); c = np.arange(HALF * 2)[None]; rgb = rgb[src, c]; form = form[src, c]
    print(name, 'rises to %.1f degrees' % high, 'mean', rgb[solid].mean(0).round(3), flush=True)
    if name in SCRUB: rgb = scrub(rgb, *SCRUB[name])
    if name in DESERT: rgb = desert(rgb, solid, *DESERT[name])
    def fold(a): a = np.concatenate([a[:, -PAD:], a, a[:, :PAD]], 1); return np.concatenate([a[:, :HALF + 2 * PAD], a[:, HALF:HALF * 2 + 2 * PAD]], 0)
    pic = np.dstack([srgb(np.clip(rgb * 1.6, 0, 1)), cover]); Image.fromarray((fold(pic) * 255 + .5).astype('u1')).save(f'{out}/{name}.webp', quality=dict(monaco=88).get(name, 80), alpha_quality=90, method=6, exact=True)
    # The normal in the frame of the arena: x to the right of north, z towards the south.
    a = math.radians(north); x = form[..., 0] * math.cos(a) - form[..., 1] * math.sin(a); z = -(form[..., 0] * math.sin(a) + form[..., 1] * math.cos(a)); f = np.dstack([x * .5 + .5, z * .5 + .5, form[..., 3]]); f = f.reshape(ROWS // 2, 2, HALF, 2, 3).mean((1, 3))
    g = np.concatenate([f[:, -PAD // 2:], f, f[:, :PAD // 2]], 1); g = np.concatenate([g[:, :HALF // 2 + PAD], g[:, HALF // 2:HALF + PAD]], 0)
    Image.fromarray((np.clip(g, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/{name}-form.webp', quality=84, method=6)
    return dict(low=round(e0, 3), high=round(e1, 3))


if __name__ == '__main__':
    tiles, out, *names = sys.argv[1:]; os.makedirs(out, exist_ok=True); p = out + '/land.json'; book = json.load(open(p)) if os.path.exists(p) else {}
    for name in names or PLACES: book[name] = render(tiles, out, name); json.dump(book, open(p, 'w'), indent=1)

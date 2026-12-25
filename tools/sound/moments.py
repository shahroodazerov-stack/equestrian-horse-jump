"""What goes wrong in a ride of revision 22: he looks, jumps aside, trips and
slides, the rider loses an iron, is thrown about, or falls.

Run by build.py. The sounds of the tack are the horse of horse.py heard closer.
A fall is a real body on a judo mat and on earth, in one or two blows, with the
grass or the sand over it. It is dull and short: nothing here is meant to hurt.
"""
RATE_OUT = 32000
LONG = {'huff': 100, 'skid': 100, 'skidsand': 100, 'fallen': 100, 'fallensand': 100}

CLOSE = 479792    # craigsmith: a horse breathing close to the microphone
SNORTS = 531429   # Garuda1982: two snorts
HAPPY = 322454    # GoodListener: a long blow (CC BY 4.0)
HARNESS = 642555  # Thimblerig: rings and buckles on a horse (CC BY 4.0)
JINGLE = 675421   # craigsmith: a bridle jingles in a gallop
BELT = 536187     # IENBA: a leather belt, twisted
SADDLE = 481925   # craigsmith: a saddle and its fittings
SEAT = 481831     # craigsmith: a rider sits down on a saddle. Birds above 4 kHz
WETGRASS = 854489 # serøutōnin--deprivəd: feet dragged through long grass
SOAKED = 231317   # jonccox: steps in mud and grass
DUNES = 851733    # IENBA: a hand through thick sand
STOMP = 543699    # WeanBekker: heavy impacts on sand
BOOT = 504383     # Joao_Janz: a boot slides on gravel
JUDO = 862876     # nicoproson: judo, bodies on a mat
MAT = 637241      # kyles: a body on a gym mat
STEP = 816802      # Luisa_Sanchez: a horse on grass, contact microphone
DIRT = 504626     # leonelmail: a body on earth, two blows
COLLAPSE = 395567 # SoundsForHim: somebody drops into long grass

CHEEK = 754955    # AlexTerziyski: clicks of a tongue
NECK = 443214     # Topschool: a hand that pats a horse

# The steps of that horse that stand alone, see hooves.py.
THUMPS = [.301, .706, .848, 1.107, 1.18, 1.307, 1.556, 1.646, 2.009, 2.093, 2.652, 2.728, 2.949, 3.045, 3.177, .419]


def times(x):
    return np.arange(len(x)) / RATE


def swell(x, rise, hold, tau):
    t = times(x)
    return x * np.minimum(1, t / rise) ** 1.3 * np.exp(-np.maximum(0, t - hold) / tau)


def huffs():
    # One breath through the nose, sharp at the front: he has seen something.
    spots = [(HAPPY, 1.9), (SNORTS, .17), (CLOSE, 2.6), (CLOSE, 12.55), (HAPPY, 2.32), (SNORTS, 28.98), (CLOSE, 15.24), (CLOSE, 4.44)]
    for i, (n, at) in enumerate(spots):
        x = tame(piece(n, at, at + .44, 260, 9000, speed=.92 + .05 * (i * 3 % 5), into=.008, out=.12), 2.6)
        e = envelope(x, 2)
        x = x[max(0, int(np.argmax(e > e.max() * .16)) - round(.006 * RATE)):]
        yield fade(swell(x, .022, .12 + .02 * (i % 3), .07), .002, .03)


def passes(n, a, b, count, low):
    """The loudest passes of a foot or a hand, .3 s apart or more."""
    e = envelope(band(source(n)[round(a * RATE):round(b * RATE)], low), 60)[::441]
    out = []
    for i in np.argsort(-e):
        t = a + i / 100
        if t > a + .2 and t < b - .5 and all(abs(t - u) > .3 for u in out):
            out.append(t)
        if len(out) == count:
            break
    return sorted(out)


# The breaths of horse.py, from the same two horses.
BLOWN = 675425   # craigsmith: a horse that has just galloped in
DRAWN = [(CLOSE, 4.42, 0.42), (CLOSE, 11.43, 0.39), (CLOSE, 25.04, 0.38), (CLOSE, 6.27, 0.38), (CLOSE, 12.54, 0.36), (BLOWN, 11.05, 0.38), (CLOSE, 6.78, 0.26), (CLOSE, 13.28, 0.35), (BLOWN, 12.94, 0.32), (CLOSE, 8.03, 0.38), (CLOSE, 14.49, 0.3), (BLOWN, 13.56, 0.34)]


# He draws the next one while the hind feet come under him. Nobody has a recording of that from close by
# that is not mostly wind, so it is his own breath again: without the chest, narrower and higher, and with
# the shape of air going in, which grows slowly and is cut off when the ribs are full.
def draws():
    for k in range(12):
        n, at, length = DRAWN[k]
        x = band(piece(n, max(0, at - .01), at + length + .05, 500, 5200, speed=1.12 + .05 * (k * 5 % 4), into=.012, out=.09), 750, 4600)
        t = np.arange(len(x)) / RATE
        # Even it out first, so that nothing is left of the breath going out.
        env = np.maximum(envelope(x, 14), envelope(x, 14).max() * .06)
        x = x / env
        long = .19 + .02 * (k * 3 % 4)
        x = x[round(.03 * RATE):][:round(long * RATE)]
        t = np.arange(len(x)) / RATE
        shape = np.minimum(1, .12 + .88 * (t / (.55 * long)) ** 1.3) * np.minimum(1, np.maximum(0, long - t) / (.24 * long)) ** .8
        yield fade(x * shape, .002, .012)


def scrapes(sand):
    # Two feet, one after the other, that shove the ground away sideways.
    main = passes(DUNES if sand else WETGRASS, 0, 40 if sand else 35, 16, 900)
    for i in range(8):
        r = np.random.default_rng((1100 if sand else 1080) + i)
        parts = []
        for k, at in enumerate((0, 95 + 60 * r.random())):
            t = main[(i * 2 + k * 5) % 16]
            x = tame(piece(DUNES if sand else WETGRASS, t - .1, t + .24, 450, 6500 if sand else 5200, speed=.85 + .2 * r.random(), into=.004, out=.08), 2.4)
            parts.append((swell(x, .022, .06 + .03 * r.random(), .045), -3 * k, at))
            # The weight behind it: a foot that pushes, not a hand that strokes.
            under = hit(STOMP, [5.4, 6.2, 8.3, 9.8, 11.6, 13.65, 15.7][(i + 3 * k) % 7], .16, 60, 900, tau=.03, hold=.03) if sand else hit(SOAKED, [.412, 1.752, 3.194, 4.754, 6.08][(i + 2 * k) % 5], .16, 60, 1100, tau=.03, hold=.03)
            parts.append((under, -5 - 2 * k, at + 6))
        yield mix(*parts)


def skids(sand):
    # One foot goes away under him: longer, even, and it stops short.
    main = passes(DUNES if sand else WETGRASS, 0, 40 if sand else 35, 16, 900)
    for i in range(6):
        r = np.random.default_rng((1140 if sand else 1120) + i)
        a, b = main[(i * 3 + 1) % 16], main[(i * 3 + 8) % 16]
        n = DUNES if sand else WETGRASS
        x = mix((tame(piece(n, a - .16, a + .2, 380, 6000, speed=.8 + .12 * r.random(), into=.02, out=.05), 2.2), 0), (tame(piece(n, b - .1, b + .22, 380, 5000, speed=.8 + .12 * r.random(), into=.05, out=.05), 2.2), -2, 90))
        grit = piece(BOOT, .12 + .05 * i, .46 + .05 * i, 250, 7000 if sand else 2600, speed=.85 + .06 * (i % 3), into=.03, out=.06)
        yield mix((swell(x, .05, .2 + .05 * r.random(), .05), 0), (swell(grit, .04, .2, .06), -4 if sand else -9, 15))


# A judo throw, a mat, and earth: where each blow is.
BLOWS = [(JUDO, 17.559), (MAT, .816), (JUDO, 14.243), (DIRT, .45), (JUDO, 13.441), (JUDO, 15.608)]


def falls(sand):
    # Hip or shoulder first, then the rest of him. The ground gives a little.
    for i in range(5):
        r = np.random.default_rng((1180 if sand else 1160) + i)
        first, second = BLOWS[i], BLOWS[(i * 2 + 3) % 6 if (i * 2 + 3) % 6 != i else (i * 2 + 4) % 6]
        gap = 85 + 70 * r.random()
        body = lambda n, at, speed: hit(n, at, .34, 45, 1500, speed=speed, hold=.07, tau=.06, reach=.05)
        parts = [(body(*first, .9 + .08 * r.random()), 0, 0), (body(*second, .86 + .1 * r.random()), -4.5, gap),
                 # Boots, gloves and a body protector.
                 (hit(DIRT, .607, .3, 250, 3200, hold=.06, tau=.05), -9, gap + 20)]
        if sand:
            parts += [(swell(tame(piece(DUNES, t - .05, t + .32, 500, 7000, into=.004, out=.1), 2.4), .012, .07, .08), g, d) for t, g, d in [([39.27, 47.6, 38.1, 41.4, 50.4][i], -3, 4), ([40.4, 39.5, 47.5, 40.7, 38.2][i], -6, gap + 6)]]
            parts.append((hit(STOMP, [5.4, 8.3, 9.8, 11.6, 15.7][i], .25, 40, 1200, hold=.05, tau=.05), -4, 2))
        else:
            parts += [(swell(piece(COLLAPSE, .84 + .01 * i, 1.24, 400, 6500, speed=.8 + .07 * i, into=.004, out=.12), .01, .05, .1), -9, 3), (swell(piece(COLLAPSE, 1.8, 2.1, 400, 5000, speed=.85 + .05 * i, into=.01, out=.1), .02, .06, .07), -13, gap)]
        yield tame(mix(*parts), 3)


def clucks():
    # What one says to a horse that should go on: a click in the cheek, or two of them.
    for i, (at, n, gap) in enumerate([(1.49, 2, 172), (3.09, 1, 0), (5.52, 2, 158), (10.69, 1, 0), (6.63, 2, 186), (2.31, 1, 0)]):
        x = hit(CHEEK, at, .07, 600, 9000, hold=.02, tau=.012, reach=.03)
        yield mix((x, 0), (hit(CHEEK, [3.09, 1.49, 10.69, 5.52, 1.49, 3.09][i], .07, 600, 9000, hold=.02, tau=.012, reach=.03, speed=1.05), -1.5, gap)) if n > 1 else x


def pats():
    # A flat hand on the neck of a horse, and the neck under it.
    for i, at in enumerate([.88, 1.16, 1.41, 1.7, 1.99, 2.29, 2.58, 2.86]):
        yield tame(mix((hit(NECK, at, .15, 90, 6500, hold=.03, tau=.03, reach=.05), 0), (hit(STEP, THUMPS[i], .14, 60, 420, speed=1.25, hold=.02, tau=.03, reach=.025), -7)), 3)


def swings():
    # An empty iron swings against the buckle of the girth. Small and hard, with
    # a short ring to it, and it never meets the same place twice.
    for i in range(12):
        r = np.random.default_rng(1200 + i)
        a = [2.44, 2.1, 1.33, 2.47, 2.2, 1.42][i % 6]
        x = piece(HARNESS, a, a + .22, 1100, 8500, speed=.52 + .3 * r.random(), into=.001, out=.13)
        y = hit(JINGLE, [4.868, 7.327, 4.379, 2.486][i % 4], .12, 800, 8500, speed=.62 + .3 * r.random(), hold=.008, tau=.02, reach=.015)
        z = piece(SADDLE, 8.2 + i * .23, 8.36 + i * .23, 250, 3000, into=.004, out=.1)
        yield damp(mix((y, 0), (x, -2 - 3 * r.random(), 1 + 5 * r.random()), (z, -9, 0)), .03 + .03 * r.random(), .045)


def heaves():
    # The whole rider goes to one side of the saddle, and the flaps take him.
    windows = [2.0, 2.24, 3.12, 3.3, 4.0, 3.05, 2.1, 3.42]
    for i, a in enumerate(windows):
        r = np.random.default_rng(1230 + i)
        x = piece(SEAT, a, min(4.26, a + .42), 120, 3300, speed=.82 + .1 * r.random(), into=.025, out=.2)
        c = [.7, 2.4, 6.3, 7.4, 1.5, 8.1, 3.0, 6.9][i]
        y = piece(BELT, c, c + .2, 260, 3200, speed=.55 + .15 * r.random(), into=.01, out=.08)
        z = piece(SADDLE, [2.55, 3.9, 6.9, 8.6, 16, 18, 20.6, 25.6][i], [2.9, 4.25, 7.25, 8.95, 16.35, 18.35, 20.95, 25.95][i], 180, 3600, into=.03, out=.15)
        yield mix((swell(x, .03, .14, .09), 0), (y, -4 - 3 * r.random(), 20 + 60 * r.random()), (z, -3, 10))


def thuds():
    # The weight of a horse on two feet at once, as he pushes off and as he lands.
    # From inside the ground and next to nothing above 900 Hz: a turf or a sand
    # with an edge to it lies over it anyway.
    n = len(THUMPS)
    for i in range(10):
        a, b = (hit(STEP, THUMPS[(i * 3 + k * 7 + 1) % n], .2, 36, 620 + 60 * (i % 4), speed=.7 + .05 * ((i + k) % 4), hold=.04, tau=.045, reach=.025, edge=16) for k in (0, 1))
        c = hit(STOMP, [5.4, 6.2, 8.3, 9.8, 11.6, 13.65, 15.7][i % 7], .22, 60, 900, speed=.75 + .04 * (i % 3), hold=.03, tau=.05)
        yield tame(mix((a, 0), (b, -2, 26 + 3 * (i % 6)), (c, -8, 2)), 3)


def groups():
    return {'huff': huffs(), 'draw': draws(), 'scrape': scrapes(False), 'scrapesand': scrapes(True), 'skid': skids(False), 'skidsand': skids(True),
            'fallen': falls(False), 'fallensand': falls(True), 'swing': swings(), 'heave': heaves(), 'thud': thuds(), 'cluck': clucks(), 'pat': pats()}

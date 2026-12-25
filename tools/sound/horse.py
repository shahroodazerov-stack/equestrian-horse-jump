"""The horse himself, the leather on him, and the ground a foot takes with it.

Run by build.py. A horse at the canter breathes once in every stride, 110 times a
minute, so there are 28 breaths, each from another moment of three real horses. A
blow is the long breath of a horse who has finished, a snort flutters in the
nostrils, and a grunt is what the effort over a big oxer pushes out of him.
"""
RATE_OUT = 32000
LONG = {'blow': 200, 'snort': 200}

CLOSE = 479792   # craigsmith: a horse breathing close to the microphone
RIDDEN = 870717  # CHallSmith: heard from the saddle
BLOWN = 675425   # craigsmith: a horse that has just galloped in
SNORTS = 531429  # Garuda1982: two snorts
HAPPY = 322454   # GoodListener: a long blow (CC BY 4.0)
NOISY = 32043    # ERH: a snort with a strong flutter (CC BY 4.0)
NICKER = 322449  # GoodListener: a nicker (CC BY 4.0)
HARNESS = 642555 # Thimblerig: rings and buckles on a horse (CC BY 4.0)
JINGLE = 675421  # craigsmith: a bridle jingles in a gallop
BELT = 536187    # IENBA: a leather belt, twisted
SADDLE = 481925  # craigsmith: a saddle and its fittings
WETGRASS = 854489 # serøutōnin--deprivəd: feet dragged through long grass
SOAKED = 231317  # jonccox: steps in mud and grass
DUNES = 851733   # IENBA: a hand through thick sand
STOMP = 543699   # WeanBekker: heavy impacts on sand

# Where each breath starts and how long it lasts.
BREATHS = [(CLOSE, 4.42, .42), (CLOSE, 6.27, .38), (CLOSE, 6.78, .26), (CLOSE, 8.03, .38), (CLOSE, 8.61, .3), (CLOSE, 9.76, .4), (CLOSE, 10.63, .33), (CLOSE, 11.43, .39), (CLOSE, 12.54, .36),
           (CLOSE, 13.28, .35), (CLOSE, 14.49, .3), (CLOSE, 17.14, .35), (CLOSE, 17.93, .22), (CLOSE, 22.44, .4), (CLOSE, 25.04, .38),
           (RIDDEN, 4.89, .2), (RIDDEN, 16.91, .24), (RIDDEN, 17.66, .27), (RIDDEN, 19.8, .26), (RIDDEN, 21.44, .29), (RIDDEN, 27.12, .22), (RIDDEN, 12.73, .26), (RIDDEN, 18.42, .18),
           (BLOWN, 11.05, .38), (BLOWN, 12.94, .32), (BLOWN, 13.56, .34), (BLOWN, 18.6, .3), (BLOWN, 17.73, .34)]


def breath(n, at, length, low, high, speed=1.):
    x = piece(n, max(0, at - .01), at + length + .05, low, high, speed=speed, into=.012, out=.09)
    return x


def quick(x, top=.045, hold=.1, tau=.075):
    """The breath of a horse at work: out at once and gone before the next foot."""
    t = np.arange(len(x)) / RATE
    env = envelope(x, 12)
    first = np.nonzero(env > env.max() * .3)[0][0]
    x = x[max(0, first - round(.03 * RATE)):]
    t = t[:len(x)]
    return fade(tame(x, 2.6) * np.minimum(1, (t / top) ** 1.3) * np.exp(-np.maximum(0, t - hold) / tau), .002, .04)


def puffs():
    # In another order than they were breathed, so that neighbours in the group
    # come from different horses.
    for k in range(28):
        n, at, length = BREATHS[k * 11 % 28]
        x = breath(n, at, length, 260 if n == RIDDEN else 170, 5600, .92 + .04 * (k * 3 % 5))
        # A trace of the chest behind the nostrils.
        m, u, long = BREATHS[(k * 11 + 9) % 28]
        yield level(mix((quick(x), 0), (quick(band(breath(m, u, long, 150, 900, .8), 0, 900)), -9, 6)), 0, 100)


def blows():
    spots = [(HAPPY, 1.86, .98), (SNORTS, .15, .68), (CLOSE, 2.56, .84), (CLOSE, 12.5, .58), (SNORTS, 28.96, .68), (CLOSE, 15.22, .46)]
    for i, (n, at, length) in enumerate(spots):
        x = breath(n, at, length, 130, 7500, .9 + .03 * (i % 4))
        yield tame(x, 2.8)


def snorts():
    # The flutter is thirty to forty small bursts a second. Where the recording has
    # little of it, a second snort lies under the first.
    for i, (n, at, length) in enumerate([(NOISY, 1.26, .6), (SNORTS, .15, .62), (CLOSE, 15.2, .47), (NOISY, 1.28, .5), (SNORTS, 28.96, .6), (CLOSE, 19.17, .36)]):
        x = breath(n, at, length, 160, 9500, .88 + .05 * (i * 2 % 5))
        yield mix((x, 0), (breath(NOISY, 1.27 + .02 * i, .5, 400, 8000, .95 + .04 * i), -5, 30)) if n != NOISY else x


def grunts():
    # The start of a nicker, lower, under a breath that is pressed out.
    for i, at in enumerate([.18, .36, .52, .7, 1.84, 2.0]):
        voice = band(piece(NICKER, at, at + .24, 100, 1700, speed=.84 + .05 * (i % 4), into=.02, out=.12), 95)
        n, u, length = BREATHS[(i * 5 + 2) % 28]
        yield level(mix((voice, 0), (quick(breath(n, u, length, 200, 3500, .85)), -4, 14)), 0, 100)


def creaks():
    # The seat moves on the saddle, and now and then the leather speaks.
    windows = [2.55, 3.2, 3.9, 4.6, 6.9, 7.7, 8.6, 9.6, 16.0, 17.0, 18.0, 20.6, 21.7, 25.6]
    for i, a in enumerate(windows):
        r = np.random.default_rng(900 + i)
        # A real one, sat down in close to the microphone (craigsmith 481831), has most
        # of its sound from 150 to 900 Hz: thick leather over a tree of wood.
        x = piece(SADDLE, a, a + .34, 110, 3800, eq=[(210, 9, .7), (430, 11, .6), (2600, -3, .7)], into=.07, out=.2)
        c = .55 + 2.7 * r.random() if i % 2 else 6.15 + 2.3 * r.random()
        y = piece(BELT, c, c + .12 + .12 * r.random(), 170, 3000, eq=[(420, 7, .7)], speed=.62 + .2 * r.random(), into=.01, out=.05)
        yield level(mix((x, 0), (y, -3 - 6 * r.random(), 30 + 90 * r.random())), 0, 100)


def rings():
    # A bit in its rings, and the rings of a martingale. Short, high, never a bell.
    for i in range(14):
        r = np.random.default_rng(930 + i)
        a = [2.44, 2.1, 1.3, 2.47, 2.2, 1.42][i % 6]
        x = piece(HARNESS, a, a + .2, 2300, 9000, speed=.78 + .5 * r.random(), into=.004, out=.12)
        b = [2.0, 2.62, 5.95, 6.1, 6.42, 6.55, 3.4][i % 7]
        y = piece(JINGLE, b, b + .16, 4300, 12000, speed=.85 + .3 * r.random(), into=.01, out=.09)
        yield damp(mix((x, 0), (y, -5 - 4 * r.random(), 12 + 40 * r.random())), .05 + .05 * r.random(), .05)


def irons():
    # A stirrup against a girth buckle, when a horse lands.
    for i in range(6):
        r = np.random.default_rng(960 + i)
        x = piece(HARNESS, 2.45 + .01 * i, 2.75, 900, 8000, speed=.5 + .05 * i, into=.003, out=.16)
        y = piece(SADDLE, 8.2 + i * .37, 8.4 + i * .37, 300, 5000, into=.01, out=.1)
        yield damp(mix((x, 0), (y, -4, 5)), .04, .06)


def sweeps(n, a, b, count, low):
    """The loudest passes of a foot or a hand, .3 s apart or more."""
    x = band(source(n)[round(a * RATE):round(b * RATE)], low)
    e = envelope(x, 60)[::441]
    out = []
    for i in np.argsort(-e):
        t = a + i / 100
        if t > a + .2 and t < b - .4 and all(abs(t - u) > .3 for u in out):
            out.append(t)
        if len(out) == count:
            break
    return sorted(out)


def drawn(n, t, low, high, length, r, rise):
    x = tame(piece(n, t - .1, t + length, low, high, speed=.9 + .25 * r.random(), into=.01, out=.05), 2.4)
    x = band(x, low * .7)
    u = np.arange(len(x)) / RATE
    # It gives, and falls back: nothing is struck here.
    return x * np.minimum(1, u / rise) ** 1.4 * np.exp(-np.maximum(0, u - rise) / (.045 + .035 * r.random()))


def brush():
    long, short = sweeps(WETGRASS, 0, 40, 14, 900), [.412, 1.752, 3.194, 4.754, 6.08, 6.17]
    for i, t in enumerate(long):
        r = np.random.default_rng(980 + i)
        yield level(mix((drawn(WETGRASS, t, 500, 6200, .3, r, .05 + .03 * r.random()), 0), (drawn(SOAKED, short[i % 6] + .06, 300, 3500, .2, r, .03), -7, 25)), 0, 100)


def drag():
    spots = sweeps(DUNES, 0, 40, 14, 900)
    for i, t in enumerate(spots):
        r = np.random.default_rng(1000 + i)
        yield level(mix((drawn(DUNES, t, 420, 7000, .3, r, .035 + .03 * r.random()), 0), (drawn(STOMP, [5.4, 6.2, 8.3, 9.8, 11.6, 13.65, 15.7][i % 7], 250, 5000, .25, r, .03), -4, 10)), 0, 100)


def groups():
    return {'puff': puffs(), 'blow': blows(), 'snort': snorts(), 'grunt': grunts(), 'creak': creaks(), 'ring': rings(), 'iron': irons(), 'brush': brush(), 'drag': drag()}

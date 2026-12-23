"""The stand answers: a breath in for a rub, a groan for a rail.

Run by build.py. The recordings are groups of ten to a hundred people, and one
full football stadium for the mass behind them. Several groups at slightly
different speeds, a little apart, make a stand; the engine adds more takes and
the stadium for a big one. No words, no music, nobody who could be recognised.
"""
RATE_OUT = 32000


def glide(x, a, b):
    """Play from speed a to speed b: a groan sinks."""
    n = len(x)
    at = np.cumsum(np.linspace(a, b, int(n / min(a, b)) + 1))
    at = at[at < n - 1]
    up = signal.resample_poly(x, 4, 1)
    return np.interp(at * 4, np.arange(len(up)), up)


def swell(x, peak, rise=1.6, fall=2.):
    """Up to its loudest at `peak` seconds and away again."""
    t = np.arange(len(x)) / RATE
    end = t[-1]
    return x * np.where(t < peak, (t / peak) ** rise, np.clip((end - t) / (end - peak), 0, 1) ** fall)


def people(n, a, b, speed=1., low=140, high=7000, ms=250):
    x = piece(n, a, b, low, high, speed=speed, into=.03, out=.12)
    return level(x, 0, ms)


# Breath with no voice in it, found by measuring how periodic each 60 ms is.
BREATHS = [(480774, 28.05, 28.6), (324897, 6.86, 7.22), (480774, 38.02, 38.52), (870634, .02, .44), (480774, 4.12, 4.56), (480774, 14.02, 14.5), (480774, 28.62, 29.0)]
# The start of a gasp, where a few already have voice.
VOICED = [(870627, .76, 1.36), (480774, 37.46, 38.1), (480774, 14.18, 14.86), (488472, 10.17, 10.8), (106237, 4.0, 4.6), (480774, 3.55, 4.2), (870627, .9, 1.5), (106237, 4.1, 4.7)]
GROANS = [(619007, .37, 1.68), (870630, .18, 2.3), (763884, 3.0, 4.95), (763880, 1.05, 2.8), (324897, 7.3, 9.1), (324897, 1.05, 2.5), (324897, 11.6, 13.3), (324897, 15.45, 17.0), (763880, 6.7, 8.2), (763884, 2.55, 4.6)]


def gasps():
    for k in range(10):
        r = np.random.default_rng(300 + k)
        parts = []
        for j in range(5):
            n, a, b = BREATHS[(k * 3 + j) % len(BREATHS)]
            x = people(n, a, b, .78 + .26 * r.random(), 600, 4300)
            peak = min(.24 + .12 * r.random(), len(x) / RATE * .75)
            parts.append((swell(x, peak), -2 * r.random(), 70 * r.random()))
        n, a, b = VOICED[k % len(VOICED)]
        x = people(n, a, b, .94 + .12 * r.random(), 260, 3800)
        parts.append((swell(x, .2 + .06 * r.random(), 1.2, 1.6), -2 - 3 * r.random(), 40 + 50 * r.random()))
        x = mix(*parts)
        yield level(damp(x, .42 + .12 * r.random(), .1), 0, 200)


def groans():
    for k in range(10):
        r = np.random.default_rng(400 + k)
        parts = []
        for j in range(4):
            n, a, b = GROANS[(k * 4 + j * 3) % len(GROANS)]
            up = .95 + .13 * r.random()
            x = glide(people(n, a, b, 1, 130, 5200, 400), up, up * (.86 + .06 * r.random()))
            parts.append((swell(x, .22 + .14 * r.random(), .8, 1.5), -4 * r.random(), 110 * r.random() * (j > 0)))
        yield level(mix(*parts), 0, 400)


def stands():
    # Thousands at once: no single voice left, only the shape. A wave in a football
    # stadium, cut to the length of a groan. The waves at 5
    # and 25 s have a whistle in them.
    for k, a in enumerate([40.1, 46.1, 110.0, 184.0, 235.0]):
        up = .97 + .02 * k
        x = glide(people(829456, a, a + 2.7, 1, 150, 4200, 400), up, up * .9)
        yield level(swell(x, .34 + .04 * (k % 3), 1.1, 1.7), 0, 400)


def groups():
    return {'gasp': gasps(), 'groan': groans(), 'mass': stands()}

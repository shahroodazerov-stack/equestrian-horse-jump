"""The sounds of the menus: a brass plate on leather, a small latch, and pages.

Run by build.py. Everything is short, soft and dry, because it is heard ten
thousand times. The takes of a group leave with the same loudness over 400 ms, the
time in which an ear adds up something so short.
"""
RATE_OUT = 44100
LONG = {'slide': 400, 'press': 400, 'page': 400, 'paper': 400, 'back': 400}

STROP = 786672    # fthrll: a razor drawn over a leather strop, metal on leather
JACKET = 770050   # Vrymaa: a leather jacket put on and taken off
BRIEFCASE = 545521 # rsellick: the brass latches of a briefcase
LATCH = 397595    # Nightflame: a small latch
SLIDES = 484920   # SpaceJoe: pages drawn over pages
TURN = 511402     # KikeVilaplana: a page turned
SHEETS = 398026   # swordofkings128: paper handled
THICK = 235970    # fabiopx: a book with thick pages
BOUND = 767085    # YourDarlingFluff: papers in a leather book


def shaped(x, rise, hold, tau, bend=1.2):
    t = np.arange(len(x)) / RATE
    return x * np.minimum(1, t / rise) ** bend * np.exp(-np.maximum(0, t - hold) / tau)


def even(x, ms=18, how=.7):
    """Friction without its crackle: the plate is polished and the leather is old."""
    e = envelope(x, ms)
    return x * (e.max() / np.maximum(e, e.max() * .05)) ** how * db(-6)


def prompt(x, lead=.012):
    """Nothing may wait: 12 ms before it can be heard it begins."""
    e = envelope(x, 1)
    return fade(x[max(0, int(np.argmax(e > e.max() * .1)) - round(lead * RATE)):], .003, .02)


def slides():
    # 140 ms on leather, as long as the plate moves, then it settles.
    spots = [22.42, 22.99, 23.51, 24.23, 24.97, 18.13]
    settle = [(LATCH, 6.882), (LATCH, 7.36), (BRIEFCASE, 4.466), (LATCH, 6.882), (BRIEFCASE, 4.466), (LATCH, 7.36)]
    for i, at in enumerate(spots):
        x = even(piece(STROP, at, at + .15, 300, 4200, speed=.84 + .04 * (i % 4), into=.006, out=.02), 30, .5)[:round(.15 * RATE)]
        t = np.arange(len(x)) / RATE
        x = fade(x * np.sin(np.pi * np.minimum(1, (t + .012) / .162)) ** .8, .004, .02)
        m, u = settle[i]
        y = hit(m, u, .07, 160, 2600, hold=.006, tau=.014, speed=.88 + .06 * (i * 2 % 5))
        yield prompt(mix((level(x), 0), (y, -4, 128)))


def presses():
    # A small brass latch goes in: two parts, the tongue and the stop.
    spots = [(BRIEFCASE, 2.291), (BRIEFCASE, 6.282), (BRIEFCASE, 9.788), (BRIEFCASE, .611), (LATCH, 4.73), (BRIEFCASE, 11.331)]
    for i, (n, at) in enumerate(spots):
        x = hit(n, at, .09, 220, 5200, eq=[(2600, -3, .8)], hold=.012, tau=.016, speed=.9 + .05 * (i * 3 % 5), reach=.012)
        y = hit(BRIEFCASE, 4.466, .06, 120, 900, hold=.005, tau=.012, speed=.9 + .06 * (i % 4))
        yield mix((x, 0), (y, -5, 1))


def pages(back=False):
    # A flap of leather comes in: air first, then it lies. Going back it only lifts.
    spots = [(JACKET, 30.5), (JACKET, 32.25), (BOUND, 2.36), (JACKET, 27.3), (BOUND, 4.1)] if not back else [(JACKET, 23.05), (BOUND, 10.82), (JACKET, 25.3), (BOUND, 2.0), (JACKET, 28.98)]
    lies = [(SHEETS, 3.491), (BOUND, 5.073), (BOUND, .814), (SHEETS, 3.491), (BOUND, 2.707)]
    for i, (n, at) in enumerate(spots):
        x = even(piece(n, at, at + .24, 200, 3400 if back else 4200, speed=.8 + .05 * (i * 2 % 4), into=.01, out=.05), 25, .5)
        if back:
            yield prompt(fade(shaped(level(x), .02, .05, .045), .002, .03)[:round(.17 * RATE)])
            continue
        m, u = lies[i]
        y = hit(m, u, .09, 90, 1500, hold=.015, tau=.02, speed=.8 + .05 * (i % 3), reach=.02)
        yield prompt(mix((fade(shaped(level(x), .06, .085, .03), .003, .03)[:round(.16 * RATE)], 0), (y, -3, 84)))


def papers():
    # One sheet drawn over another, and it stops.
    spots = [(SLIDES, 1.16), (TURN, .1), (SLIDES, 2.33), (THICK, 2.32), (TURN, 4.05), (SLIDES, 6.46)]
    for i, (n, at) in enumerate(spots):
        x = piece(n, at, at + .24, 350, 7000, eq=[(5500, -3, .7)], speed=.94 + .04 * (i % 4), into=.008, out=.05)
        yield prompt(fade(shaped(tame(x, 2.6), .035, .11, .035), .003, .03)[:round(.215 * RATE)])


def groups():
    return {'slide': slides(), 'press': presses(), 'page': pages(), 'paper': papers(), 'back': pages(True)}

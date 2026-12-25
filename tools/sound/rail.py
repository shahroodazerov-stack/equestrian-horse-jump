"""The jump pole: 3.5 m of solid softwood, 10 cm thick, 15 kg or more, in two shallow cups.

Run by build.py, which lends its tools. No free recording of a horse hitting a pole
was found, so each sound is layered from timber of about that size.
"""
BEAMS = 676730   # obbus: hammers and mallets on beams, planks and timbers
MALLET = 535629  # leo153: a wooden mallet
LOG = 610008     # deadrobotmusic: a log struck
HOOF = 479679    # craigsmith: a horse on a wooden floor, horn on timber


# How a free beam of that size bends: 3.5 m, 10 cm, spruce. The first two modes
# (33 and 90 Hz) are felt more than heard.
MODES = [176, 287, 424, 583, 757]


def pole(x, place, size=1., much=13):
    """Ring a sound the way the pole would, struck at `place` (0 the middle, 1 the end)."""
    for n, f in enumerate(MODES):
        x = bell(x, f / size, much * (.35 + .65 * abs(np.cos((n + 3.5) * np.pi * (.5 + place / 2)))) - n, 11)
    return x


def dry(t, n=BEAMS, **k):
    """A dull, dry strike on thick timber."""
    return hit(n, t, k.pop('length', .26), low=k.pop('low', 110), **{'hold': .03, 'tau': .05, **k})


def body(t, speed=1., tau=.045, **k):
    """The low, hollow note of a heavy timber, much shorter than it rang in the room."""
    return hit(BEAMS, t, .3, low=95, high=900, hold=.018, tau=tau, speed=speed, **k)


def horn(t, **k):
    """The hoof itself, on wood."""
    return hit(HOOF, t, .14, low=260, high=5200, hold=.012, tau=.03, **k)


def knocks():
    # From a light front rub that still takes the pole to a full hit. The heavier
    # the blow, the more low body and the less click.
    plan = [
        # recording, dry strike, body, its pitch, hoof, where along the pole
        (BEAMS, 30.98, 6.51, 1.12, 6.14, .1), (BEAMS, 32.03, 1.03, 1.18, 8.196, .32), (MALLET, 3.09, 11.53, 1.05, 7.392, .2), (BEAMS, 36.4, 3.01, 1.2, 12.312, .05),
        (BEAMS, 29.29, 13.04, 1.1, 13.292, .4), (BEAMS, 33.35, 8.0, 1.08, 5.7, .15), (LOG, .03, 14.49, 1.15, 6.552, .25), (BEAMS, 34.47, 5.0, 1.0, 12.82, 0),
        (BEAMS, 22.5, 16.0, 1.08, 16.864, .35), (MALLET, 7.95, 10.02, 1.0, 6.976, .12), (BEAMS, 38.95, 6.51, .96, 17.668, .22), (BEAMS, 37.5, 1.03, 1.0, 19.418, .45),
        (LOG, .03, 3.01, .94, 20.716, .08), (BEAMS, 22.5, 13.04, .92, 21.54, .3), (BEAMS, 37.5, 8.0, .92, 17.292, .18), (BEAMS, 38.95, 11.53, .9, 21.894, .38)]
    for i, (n, a, b, turn, h, place) in enumerate(plan):
        w = i / (len(plan) - 1)
        yield mix((pole(dry(a, n=n, high=4200 - 1700 * w, speed=1.06 - .14 * w, low=150 - 40 * w), place, 1.03 - .06 * (i % 3)), 0),
                  (body(b, turn), -16 + 7 * w), (horn(h), -9 - 4 * w))


# (recording, from, to): horn and boot sliding over painted or planed wood.
SLIDES = [(848369, .78, 1.0), (641391, 4.6, 4.78), (848369, 2.98, 3.16), (701275, .7, .86), (848369, 5.45, 5.63), (104013, .24, .37),
          (848369, 7.66, 7.84), (641391, 4.7, 4.88), (701275, 1.3, 1.45), (848369, 9.45, 9.6), (104013, .33, .46), (701275, 2.6, 2.77)]


def rubs():
    # A soft touch and a short brush. No low body: the pole has not moved yet.
    taps = [32.03, 30.98, 29.29, 33.35, 36.4, 31.0, 25.0, 34.47, 30.98, 32.03, 29.29, 33.35]
    for i, (n, a, b) in enumerate(SLIDES):
        x = piece(n, a, b, 420, 2300 if n == 701275 else 3400, into=.005 + .003 * (i % 3), out=.075)
        x = pole(x, .1 + .07 * (i % 5), .9 + .05 * (i % 4), 9)
        tap = pole(dry(taps[i], low=230, high=1500, tau=.018, hold=.008, length=.12, speed=1.1 + .04 * (i % 4)), .07 * i % .5, .95 + .03 * (i % 3), 10)
        # Every third one brushes first and touches last, as a trailing toe does.
        yield mix((x, -2), (tap, -3 - i % 3, 6 + 3 * (i % 4))) if i % 3 != 2 else mix((x, -2), (tap, -4, 60 + 8 * (i % 5)))


# Small blows of a gate, a latch and a pipe: wood lifted and dropped in metal.
CLICKS = [(322192, 4.94), (322192, 4.997), (322192, 5.196), (322192, 5.39), (322193, 6.721), (322193, 6.793), (322193, 6.966), (322193, 7.134),
          (126041, .482), (126041, .605), (583057, .642), (583057, 3.744), (583057, 7.86), (345312, 1.806), (345312, 3.492), (345312, 5.57)]
PIPES = [(486294, 3.332), (486294, 4.556), (486294, 5.678), (126041, 1.172), (788015, 1.348), (451942, .166)]


def seat(k, i, high=1300, metal=-3):
    """The pole knocking once in its cup: dull wood, with the cup around it."""
    n, t = CLICKS[(k * 5 + i * 3) % len(CLICKS)]
    wood = [22.5, 37.5, 38.95, 32.03, 30.98, 29.29][(k + i * 2) % 6]
    return mix((pole(dry(wood, low=140, high=high, hold=.006, tau=.02, length=.13, speed=1.0 + .05 * ((k + i) % 5)), .8 + .04 * (i % 4), 1.0, 9), 0),
               (hit(n, t, .09, low=700, high=7000, hold=.008, tau=.022), metal))


def seats():
    # One drop back into the cups. In the newest ridings the engine places every one
    # of them where the pole on the screen does it, so they come alone.
    for i in range(16):
        yield mix((seat(i, i * 3 % 7, 1250 + 90 * (i % 4), -4 - i % 3), 0),
                  # Fifteen kilos behind it: the timber answers once, low and short.
                  (body([1.03, 3.01, 5.0, 6.51, 8.0, 11.53, 13.04, 14.49][i % 8], .94 + .05 * (i * 3 % 7), .03), -6 - i % 3, 1))


def rattles():
    # After a rub: the pole rolls up one side of the cup and back, each stroke
    # shorter and softer, until it lies still. A pole of 5 cm in a cup a centimetre
    # wider swings about four times a second, so the blows start 120 ms apart.
    for k in range(9):
        r = np.random.default_rng(100 + k)
        t, step, g, parts = 0, 104 + 40 * r.random(), 0, []
        for i in range(6 + k % 4):
            parts.append((seat(k, i, 1500 - 60 * i), g, t))
            # The other end of the pole, in the other cup.
            parts.append((seat(k + 3, i + 1, 1100, -5), g - 5 - 3 * r.random(), t + 5 + 17 * r.random()))
            t += step
            step *= .78 + .12 * r.random()
            g -= 1.6 + 2.2 * r.random() + (2 if i % 2 else 0)
        yield mix(*parts)
    # And three that are one real gate settling in its latch, over dull wood.
    for n, a, b, w in [(322192, 4.87, 5.46, 38.95), (322193, 6.64, 7.27, 22.5), (322193, 1.04, 1.4, 37.5)]:
        x = pole(piece(n, a, b, 190, 5200, into=.002, out=.08), .8, 1, 9)
        yield mix((x, 0), (seat(n, 0), -7), (seat(n, 2), -13, 118), (seat(n, 4), -18, 214))


def looses():
    # After a knock: once or twice against the lip of the cup, then nothing until
    # it lands. More metal than the rattle, and it does not settle.
    for k in range(10):
        r = np.random.default_rng(200 + k)
        n, t = PIPES[k % len(PIPES)]
        lip = lambda i, g: mix((seat(k + i, i, 1900, -1), 0), (hit(*PIPES[(k + i) % len(PIPES)], .16, low=420, high=5200, hold=.01, tau=.03, speed=.92 + .16 * r.random()), g))
        parts = [(lip(0, -1), 0, 0), (lip(2, -3), -3 - 3 * r.random(), 46 + 40 * r.random())]
        if k % 3:
            parts.append((lip(3, -1), -5 - 4 * r.random(), 118 + 60 * r.random()))
        yield mix(*parts)


def lands(ground, i, ring=-9, brush=None, low=48, high=2600, tau=.055):
    """A pole coming down flat: the ground takes the blow, the wood answers."""
    n, t = ground
    wood = pole(dry([22.5, 37.5, 38.95, 32.03][i % 4], low=130, high=1500, hold=.02, tau=.04, speed=.96 + .04 * (i % 4)), .15 * i % 1, 1 + .03 * (i % 3 - 1), 13)
    parts = [(hit(n, t, .42, low=low, high=high, hold=.05, tau=tau, edge=18), 0), (wood, ring, 1.5)]
    # Fifteen kilos also come down as weight, below what these logs had.
    parts.append((hit(676730, [6.51, 13.04, 1.03, 8.0][i % 4], .3, low=50, high=260, hold=.03, tau=.05, speed=.72 + .05 * (i % 3)), -3))
    if brush:
        parts.append(brush)
    return mix(*parts)


TURF = [(584891, 3.935), (550918, .754), (584891, 7.323), (550918, 3.222), (584891, 8.575), (550918, 9.444), (584891, 11.073), (550918, 13.412), (584894, 5.474), (550918, 6.0), (584894, 3.618), (857862, 20.062)]
SAND = [(543699, 6.088), (543699, 6.582), (543699, 9.68), (543699, 13.98), (543699, 15.616), (543699, 17.416), (543699, 17.818), (543699, 19.218), (683788, 9.262), (683788, 5.438)]
GRASS = [(331167, 2.124), (331167, 5.41), (331167, 6.762), (331167, 7.918), (331167, 9.466), (331167, 3.104)]
SOFT = [(584891, 4.186), (584891, 7.505), (584891, 11.25), (550918, 6.76), (550918, 10.444), (584894, 6.705), (584894, 4.635), (550918, 3.936)]


def on_grass():
    for i, g in enumerate(TURF):
        n, t = GRASS[i % 6]
        yield lands(g, i, -5 - i % 3, (hit(n, t, .24, low=700, high=6500, hold=.03, tau=.07), -17, 3))


def on_sand():
    # Sand gives way: a duller, shorter blow, and a spray that falls back.
    for i, g in enumerate(SAND):
        n, t = SAND[(i * 3 + 1) % 8]
        yield lands(g, i, -8 - i % 3, (hit(n, t, .3, low=1100, high=7000, hold=.05, tau=.09), -15, 10), high=1500, tau=.04)


def hops(ground, ring, sand):
    # The bounce: lighter, higher, and the wood rings freer.
    for i, (n, t) in enumerate(ground):
        wood = pole(dry([37.5, 32.03, 22.5, 30.98][i % 4], low=150, high=1500, hold=.012, tau=.028, length=.18, speed=1.0 + .05 * (i % 4)), .2 * i % 1, 1, 12)
        yield mix((hit(n, t, .22, low=60, high=1200 if sand else 2200, hold=.025, tau=.035, edge=16), 0), (wood, ring - i % 2))


def rolls(grass):
    # Two turns over the ground, slowing. The wood is hardly heard.
    for i, (n, a, b) in enumerate([(554128, .72, 1.35), (554128, 3.2, 3.9), (554128, 6.6, 7.2), (554128, 9.9, 10.6), (554128, 12.6, 13.2), (584891, 12.0, 12.6)]):
        x = pole(piece(n, a, b, 90, 2400 if grass else 1100, into=.03, out=.4), .3 + .1 * i, 1, 8)
        t = np.arange(len(x)) / RATE
        # Turning over: louder and softer about six times a second, then slower.
        yield x * (.55 + .45 * np.sin(2 * np.pi * (6.5 * t - 3 * t * t) + i))


def clashes():
    # Pole on pole: two solid timbers, both free to ring.
    for i, (n, t) in enumerate([(734628, .453), (734628, 3.253), (521675, 6.102), (734628, 5.623), (316728, 6.64), (512874, 41.544), (734628, 14.958), (316728, 36.774), (575904, 1.802), (512874, 11.838)]):
        x = hit(n, t, .4, low=95, high=4200, hold=.03, tau=.06)
        ring = lambda j, size: pole(dry([37.5, 22.5, 38.95, 29.29][(i + j) % 4], low=140, high=2300, hold=.02, tau=.05), .17 * (i + j) % 1, size, 13)
        yield mix((pole(x, .1 * i, 1, 7), 0), (ring(0, .97), -4), (ring(1, 1.05), -6, 7 + 2 * (i % 5)))


def groups():
    return {'rub': rubs(), 'knock': knocks(), 'rattle': rattles(), 'seat': seats(), 'loose': looses(), 'fallgrass': on_grass(), 'fallsand': on_sand(), 'clash': clashes(),
            'hopgrass': hops(SOFT, -5, False), 'hopsand': hops([SAND[i] for i in (3, 0, 5, 1, 7, 2, 6, 4)], -8, True), 'rollgrass': rolls(True), 'rollsand': rolls(False)}

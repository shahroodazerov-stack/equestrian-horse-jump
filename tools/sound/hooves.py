"""One hoof on turf, sand, wet ground, water, wood and road, sixteen takes each.

Run by build.py. Sixteen because the engine picks a take from the stride and the
leg: four strides before anything can come back. `wet` is only the wet part and
is laid over turf or sand as far as the ground is wet.
"""
STEP = 816802     # Luisa_Sanchez: a horse on grass, contact microphone
GALLOP = 41180    # dobroide: a loose horse gallops past on pasture (CC BY 4.0)
STOMP = 543699    # WeanBekker: heavy impacts on sand
SPRAY = 683788    # Elements-Library: hard impact on sand
MUD = 870717      # CHallSmith: riding through mud
SOAKED = 231317   # jonccox: steps in mud and grass
SPLASH = 861370   # ChristopherJngs: stomps in shallow water
FLOOR = 479679    # craigsmith: a horse on a wooden floor
ROAD = 139325     # Oscar de Ávila: a trot on a rural road
HILL = 182504     # swiftoid: clip-clop downhill

THUMPS = [.301, .706, .848, 1.107, 1.18, 1.307, 1.556, 1.646, 2.009, 2.093, 2.652, 2.728, 2.949, 3.045, 3.177, .419]
STRIDES = [.182, 1.247, 1.658, 1.776, 2.323, 2.752, 2.846, 3.414]
# Every other step in those two, so that a take ends before the next hoof.
OTHERS = {STEP: [.208, 1.758, 2.221, 2.466, 3.478], GALLOP: [.299, 1.383, 1.916, 2.464, 3.312]}


def alone(n, times, i, length, **k):
    t = times[i % len(times)]
    after = min([u - t for u in times + OTHERS[n] if u > t] + [length + .02])
    return hit(n, t, min(length, after - .02), reach=.025, edge=16, **k)


def thump(i, high, speed=1., tau=.03):
    """The weight coming down, from inside the ground."""
    return alone(STEP, THUMPS, i, .2, low=48, high=high, hold=.03, tau=tau, speed=speed)


def turf():
    # The computed takes were right in weight but had nothing above 1 kHz: no sod
    # giving way, no grass. That is what these add.
    brush = [(SOAKED, .412), (SOAKED, 1.752), (SOAKED, 3.194), (SOAKED, 6.08), (GALLOP, 1.776), (GALLOP, 2.752), (GALLOP, 3.414)]
    for i in range(16):
        n, t = brush[i % 7]
        yield mix((thump(i, 700, .84 + .05 * (i % 5), .042), -2),
                  (alone(GALLOP, STRIDES, i * 3, .24, low=130, high=2600, hold=.045, tau=.05, speed=.92 + .06 * (i % 4)), -3),
                  (hit(n, t, .18, low=420, high=5600, hold=.03, tau=.045, speed=.9 + .05 * (i % 5), reach=.03, edge=12), -10 - i % 3, 2))


SANDS = [5.276, 6.088, 6.582, 8.184, 9.2, 9.68, 10.202, 11.472, 12.534, 13.536, 13.98, 14.424, 15.616, 16.57, 17.416, 17.818, 19.218, 20.106]


def sand():
    # A horse on sand is heard as a soft blow and then the sand moving: slower to
    # rise than turf, twice as long, and mostly above 400 Hz. The real canter shows
    # two bursts 45 ms apart: the foot going in and the foot pushing off.
    for i in range(16):
        grains = hit(STOMP, SANDS[(i * 5 + 3) % 18], .34, low=360, high=8000, hold=.1, tau=.08, speed=.86 + .05 * (i % 4), reach=.03, edge=14)
        t = np.arange(len(grains)) / RATE
        grains = grains * np.minimum(1, .12 + t / .032)
        yield mix((thump(i + 5, 420, .8 + .04 * (i % 5), .025), -12),
                  (tame(hit(STOMP, SANDS[i], .22, low=130, high=1700, hold=.035, tau=.045, reach=.03, edge=16), 2.4), -7),
                  (tame(grains, 2.4), 0, 4),
                  (tame(hit(STOMP, SANDS[(i * 7 + 9) % 18], .24, low=420, high=7500, hold=.04, tau=.06, speed=.9 + .06 * (i % 3), reach=.03, edge=12), 2.2), -3, 42 + 5 * (i % 5)),
                  (hit(SPRAY, [1.304, 3.46, 5.438, 7.362, 9.262, 11.008][i % 6], .24, low=1400, high=9000, hold=.08, tau=.08, edge=10), -8, 22 + 3 * (i % 4)))


def wet():
    # The squelch going in, and the ground letting go of the hoof again.
    spots = [(MUD, 4.374), (MUD, 5.002), (MUD, 7.642), (MUD, 8.328), (SOAKED, .412), (SOAKED, 1.752), (MUD, 27.19), (MUD, 29.378), (SOAKED, 4.754), (MUD, 30.844), (MUD, 9.686), (SOAKED, 6.17), (MUD, 28.488), (SOAKED, 3.194), (MUD, 2.456), (MUD, 3.322)]
    for i, (n, t) in enumerate(spots):
        m, u = spots[(i * 7 + 4) % 16]
        # Some begin with a pop that is over in a millisecond: rounded, or it ticks.
        yield mix((tame(hit(n, t, .17, low=260, high=4600, hold=.05, tau=.04, reach=.03, edge=12), 2), 0),
                  (tame(hit(m, u, .13, low=700, high=5200, hold=.03, tau=.03, reach=.03, edge=10), 2), -7, 62 + 7 * (i % 5)))


def water():
    drops = [.2, 2.985, 5.657, 8.327, 10.337, 12.771, 14.176, 15.223, 16.499, 17.808, 19.047, 5.889, 14.008, 11.56, 16.708, 15.487]
    # A boot in a puddle is all spray. A horse displaces water: most of a real
    # step lies below 800 Hz, so the stomps are slowed and given a body.
    for i, t in enumerate(drops):
        yield mix((hit(SPLASH, t, .4, low=120, high=3400, eq=[(420, 8, .8)], hold=.12, tau=.1, speed=.74 + .05 * (i % 4), reach=.03, edge=14), 0),
                  (hit(SPLASH, drops[(i * 5 + 3) % 16], .34, low=700, high=7000, hold=.08, tau=.11, reach=.03, edge=12), -10, 48 + 8 * (i % 4)),
                  (thump(i, 420, .9, .045), -8))


def wood():
    # Boards with air under them, a ramp or a bridge. Two real ones (craigsmith 479700 and
    # 479789) have their weight from 150 to 900 Hz and fall away above it.
    for i, t in enumerate([5.7, 6.552, 6.976, 7.392, 8.196, 9.43, 12.108, 12.82, 13.292, 16.864, 17.292, 17.668, 19.046, 19.418, 20.716, 21.54]):
        yield mix((hit(FLOOR, t, .4, low=85, high=7000, eq=[(260, 7, .7), (620, 4, .8), (1900, -3, .9)], hold=.14, tau=.13, speed=1 + .02 * (i % 4), edge=16), 0), (thump(i, 260, .9), -8))


def road():
    spots = [(ROAD, 36.517), (ROAD, 37.107), (HILL, 7.28), (ROAD, 38.009), (ROAD, 38.544), (HILL, 9.874), (ROAD, 39.141), (ROAD, 39.39), (HILL, 7.536), (ROAD, 39.696), (ROAD, 39.985), (HILL, 8.706), (ROAD, 40.989), (ROAD, 43.018), (HILL, 10.942), (ROAD, 43.874)]
    for i, (n, t) in enumerate(spots):
        # This road, or this horse's shoes, rings at 790 Hz under every step.
        x = hit(n, t, .24, low=170, high=11000, eq=[(790, -9, 3), (3400, 8, .8)] if n == ROAD else [(3400, 3, .8)], hold=.05, tau=.06, speed=.95 + .035 * (i % 4), reach=.02)
        yield mix((x, 0), (thump(i, 300, .95, .02), -16))


def groups():
    return {'turf': turf(), 'sand': sand(), 'wet': wet(), 'water': water(), 'wood': wood(), 'road': road()}

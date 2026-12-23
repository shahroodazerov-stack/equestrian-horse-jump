"""The stand between its answers: talk, applause, one person clapping, a dog.

Run by build.py. The engine plays the talk as overlapping grains (web/sound/bed.ts)
and builds an applause from the rest (web/sound/ovation.ts). Dense crowds are left
as they are. Where single voices stand out they are cut into pieces of a word or
two and laid in another order, under the air of forty metres: people one can tell
apart, and nobody who can be understood.
"""
from scipy import ndimage

RATE_OUT = 24000
FORM = 'mp3'
LONG = {'open': 3000, 'hall': 3000, 'few': 3000, 'kids': 3000, 'far': 3000, 'clap': 1000, 'roar': 1000, 'some': 1000, 'one': 1000, 'ooh': 400, 'bark': 200, 'flag': 1000, 'neigh': 400}

OUTSIDE = 129344  # Awesoman: a crowd outdoors, dense, no voice in front
MURMUR = 746444   # imagefilm.berlin: people waiting for an open-air event (CC BY 4.0)
FOYER = 546676    # trezz77: the foyer of a large theatre
FORTY = 160494    # Bansemer: about forty people outdoors
PARK = 868247     # mihnelis: children in a park
STADIUM = 829456  # itmightgetloud: a full football stadium
HALL = 611604     # JORDI77RS: a concert hall applauds and stops, person by person
CHOIR = 735565    # pluralz: 500 to 1000 people
CONCERT = 130568  # benfree: the roar at an open-air concert
MATCH = 675056    # craigsmith: a small stand outdoors cheers, claps and stops
GOLF = 486219     # craigsmith: polite people round a green
STREET = 417554   # Wakerone: a few people in a street
THIRTY = 462362   # Breviceps: thirty people
HANDS = 267930    # anagar: claps, one by one
SLOW = 154399     # semccab: slow claps
OOH = 870651      # CHallSmith: a group says ooh
DOG = 464400      # michael_grinnell: one bark
DOGS = 705299     # felix.blume: dogs far away, with their echo
CLOTH = 451958    # kyles: flags in a high wind, crisp cloth
WHINNY = 347036   # Kubuzz: a horse calls at a local show


def level_out(x, seconds=2.5, most=6.):
    """Take the slow swells out of a bed. The engine makes its own."""
    n = round(seconds * RATE)
    e = np.sqrt(ndimage.uniform_filter1d(x * x, n) + 1e-12)
    g = np.clip(np.median(e) / e, 1 / db(most), db(most))
    return x * ndimage.uniform_filter1d(g, n // 2)


def talk(n, a, b, low=110, high=6500, eq=(), speed=1.):
    return level_out(piece(n, a, b, low, high, eq, speed, into=.05, out=.05))


def apart(n, spots, seconds, seed, high):
    """Pieces of .35 to .8 s in another order, equal in power where they meet."""
    r = np.random.default_rng(seed)
    x = level_out(np.concatenate([piece(n, a, b, 170, high, into=.02, out=.02) for a, b in spots]), 1.5, 8)
    out, at, join = np.zeros(round((seconds + 2) * RATE)), 0, round(.09 * RATE)
    ramp = np.sin(np.pi / 2 * np.arange(join) / join)
    last = 0
    while at < seconds * RATE:
        k = round((.35 + .45 * r.random()) * RATE)
        i = int(r.integers(0, len(x) - k))
        while abs(i - last) < 1.5 * RATE:
            i = int(r.integers(0, len(x) - k))
        last = i
        y = x[i:i + k].copy()
        y[:join] *= ramp
        y[-join:] *= ramp[::-1]
        out[at:at + k] += y
        at += k - join
    y = out[:round(seconds * RATE)]
    # One late return from the other side of the ring.
    late = round(.071 * RATE)
    y[late:] += .22 * band(y, 0, 1400)[:-late]
    return fade(y, .05, .05)


def opens():
    for a, b in [(.6, 13.8), (21, 34.2)]:
        yield talk(OUTSIDE, a, b)
    # Between 18 and 31 s somebody close to the microphone eats from a bag.
    for a, b in [(45, 58), (66, 79)]:
        yield talk(MURMUR, a, b, 130, 6000)


def halls():
    for a, b in [(1, 14.4), (22.5, 36), (43, 57)]:
        yield talk(FOYER, a, b, 120, 5200)


def fews():
    # Insects sing above 6 kHz in this one.
    for k in range(3):
        yield apart(FORTY, [(.5, 16.8), (18.6, 20.6), (21.6, 29.2)], 9, 510 + k, 2700)


def kids():
    for k in range(2):
        yield apart(PARK, [(4, 14), (36, 44), (63.8, 66.6), (90.8, 97), (108.8, 114)], 7, 520 + k, 3400)


def far():
    for a, b in [(152, 162), (200, 210)]:
        yield talk(STADIUM, a, b, 80, 1500)


def claps():
    for n, a in [(HALL, 3), (HALL, 9.5), (HALL, 16), (HALL, 22.5), (CHOIR, 3.2), (CHOIR, 9), (CHOIR, 13.5)]:
        # A hall colours it. Outdoors there is more of the hands and less of the room.
        yield level_out(piece(n, a, a + 4.8, 260, 11000, [(1500, -3, .7), (5200, 4, .7)], into=.03, out=.03), 1.5)


def roars():
    # Each begins with its own rush and falls by itself.
    for n, a, b, up in [(CONCERT, .1, 7, .97), (CONCERT, 9.2, 16.2, 1.03), (STADIUM, 45.7, 52.6, 1.), (STADIUM, 109.6, 116.4, .98), (MATCH, 60.9, 67.4, .94), (MATCH, 51.2, 57.8, .96)]:
        x = piece(n, a, b, 190, 7500, speed=up, into=.12, out=1.2)
        t = np.arange(len(x)) / RATE
        yield x * np.minimum(1, .15 + t / .7) * np.exp(-np.maximum(0, t - 2.6) / 2.4)


def some():
    for n, a, b, low in [(MATCH, 20.8, 24.9, 500), (HALL, 36.2, 40.8, 300), (GOLF, 5.2, 9.7, 500), (THIRTY, .02, 4.3, 300), (STREET, .1, 3.3, 300), (MATCH, 55.2, 58.6, 500), (HALL, 34.6, 39.6, 300)]:
        yield level_out(piece(n, a, b, low, 11000, into=.02, out=.3), 1.2, 9)


def onsets(n, a, b, gap=.11):
    """Where a clap begins: a jump of the level in 6 ms."""
    x = band(source(n)[round(a * RATE):round(b * RATE)], 700)
    q = round(.003 * RATE)
    e = np.log(np.sqrt((x[:len(x) // q * q].reshape(-1, q) ** 2).mean(1)) + 1e-5)
    rise = e[3:] - np.minimum.reduce([e[:-3], e[1:-2]])
    out = []
    for i in np.argsort(-rise):
        if rise[i] < 1.6 or len(out) > 30:
            break
        t = a + (i + 3) * .003
        if all(abs(t - u) > gap for u in out):
            out.append(t)
    # Another pair of hands close behind it would be heard as a stammer.
    out = sorted(out)
    return [t for t, u in zip(out, out[1:] + [b + 1]) if u - t > .15]


def ones():
    """One person, two to four seconds, slower and softer before they stop."""
    hands = [(HANDS, t) for t in onsets(HANDS, .1, 5.6)] + [(STREET, t) for t in onsets(STREET, 2.4, 5.5, .2)] + [(SLOW, t) for t in onsets(SLOW, .2, 5.2, .5)]
    for k in range(12):
        r = np.random.default_rng(700 + k)
        # Two of them stay with one pair of hands for all of their claps.
        own = [hands[int(i)] for i in r.choice(len(hands), 5, replace=False)]
        up, pace, seconds = .84 + .34 * r.random(), .215 + .075 * r.random(), 2. + 1.7 * r.random()
        parts, t = [], 0.
        while t < seconds:
            u = t / seconds
            n, at = own[int(r.integers(5))]
            x = hit(n, at + .004, .13, 420, 10500, hold=.02, tau=.028, speed=up * (.97 + .06 * r.random()), reach=.012, edge=14)
            parts.append((x, -1.8 * r.random() - 9 * max(0, u - .55) ** 1.3 - (3 if t == 0 else 0), 1000 * t))
            t += pace * (1 + .05 * r.normal()) * (1 + .5 * max(0, u - .6))
        yield mix(*parts)


def oohs():
    # Close people said ooh into a microphone. Several groups, a little apart, and
    # soft: the breath of a stand that has seen something.
    for k in range(8):
        r = np.random.default_rng(800 + k)
        parts = []
        for j in range(4):
            n, a, b = OOH, .3 + .25 * r.random(), 2.3 + .3 * r.random()
            x = band(piece(n, a, b, 150, 3000, speed=.82 + .42 * r.random(), into=.08, out=.3), 150, 1500 + 900 * r.random())
            t = np.arange(len(x)) / RATE
            top = .34 + .16 * r.random()
            parts.append((x * np.minimum(1, t / top) ** 1.2 * np.exp(-np.maximum(0, t - top) / .3), -5 * r.random(), 160 * r.random()))
        yield level(mix(*parts), 0, 250)


def barks():
    yield mix((hit(DOG, .06, .4, 200, 2600), 0), (band(hit(DOG, .06, .4, 200, 900), 0, 900), -13, 95))
    for a, b in [(16.45, 17.95), (29., 29.75), (113., 114.2), (35.7, 37.2)]:
        yield piece(DOGS, a, b, 260, 3000, into=.02, out=.25)


def flags():
    for a, b in [(1.5, 9.3), (8.2, 16), (37.4, 45.2), (46.5, 54.3)]:
        yield level_out(piece(CLOTH, a, b, 240, 5200, [(700, -3, .8)], into=.05, out=.05), 2.5, 5)


def neighs():
    # The next horse waits outside the ring and calls. Air and distance take the
    # top, and a stand or a wood gives a little of it back.
    for a, b, speed in [(1.34, 3.75, .97), (1.36, 3.3, 1.09), (1.8, 3.72, .88)]:
        x = piece(WHINNY, a, b, 380, 2700, speed=speed, into=.05, out=.25)
        soft = band(x, 0, 1500)
        yield mix((x, 0), (soft, -9, 93), (soft, -13, 171), (band(x, 0, 1100), -17, 266))


def groups():
    return {'open': opens(), 'hall': halls(), 'few': fews(), 'kids': kids(), 'far': far(), 'clap': claps(), 'roar': roars(), 'some': some(), 'one': ones(), 'ooh': oohs(), 'bark': barks(), 'flag': flags(), 'neigh': neighs()}

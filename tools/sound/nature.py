"""The open country: water, wind and insects without an end, birds one phrase at a time,
and the noises of a yard.

Run by build.py. A bed has two takes, one for each ear, from different stretches. Its
last second runs into its first one, so the engine only has to loop it. A bird is one
phrase or call as it was sung. The air around it is taken out by its own spectrum, so
that no patch of hiss comes and goes with the bird. The yard is heard across thirty
metres: less top, and a wall that gives a little of it back.
"""
from scipy import ndimage

RATE_OUT = 32000
FORM = 'mp3'
KBIT = 64
LOOPS = ('stream', 'falls', 'surf', 'leaves', 'cicadas', 'insects', 'summer', 'rain', 'drum')
BIRDS = ('meadowlark', 'thrush', 'curlew', 'skylark', 'gull', 'oystercatcher', 'blackbird', 'robin', 'warbler', 'cuckoo', 'tinamou', 'piha', 'toucan', 'hoopoe',
         'finch', 'cardinal', 'quail', 'dove', 'sparrow', 'swallow', 'pigeon', 'rook')
# A bed is judged by the whole of it, everything else by its loudest half second.
LONG = {**{g: 60000 for g in LOOPS}, **{g: 500 for g in BIRDS + ('sweep', 'bucket', 'latch', 'hammer')}, 'tractor': 3000}

BROOK = 733774     # gerainsan: a forest stream under a small stone bridge
MIRADOR = 735357   # Vrymaa: a big waterfall from across the valley
GULF = 200833      # belloisec: waves on a deserted island in the Gulf (CC BY 4.0)
GUSTS = 714265     # bruno.auzet: gusts in the leaves of one tree
PROVENCE, PINES, OLIVES = 437018, 437019, 437021  # SamuelGremaud: cicadas in Provence, three places
ECUADOR = 516157   # pmoss2: a night at the edge of the jungle
MEADOW = 414907    # DanGasior: a meadow on a summer afternoon
GRASS = 584268     # SamsterBirdies: steady rain on grass and leaves
CANVAS = 817155    # craigsmith: rain on a tent
SHERMAN = 63549    # aguasonic: a western meadowlark, close (CC BY 4.0)
DELTA = 65810      # aguasonic: another one, with two songs (CC BY 4.0)
SHAWNEE = 188812   # kvgarlic: a wood thrush in the morning
ALASKA = 824788    # selsel: a hermit thrush
MOOR = 72892       # Benboncan: a curlew, close and clean (CC BY 4.0)
SCHELDE = 565300   # klankbeeld: curlews court on the mudflats (CC BY 4.0)
ACHILL = 848753    # iainmccurdy: a skylark (CC BY 4.0)
ROOF = 538016      # Canardo55: a herring gull on a roof
NOCTURNAL = 871298 # naturenotesuk: herring gulls overhead (CC BY 4.0)
SHETLAND = 437035  # straget: an oystercatcher guards its young (CC BY 4.0)
MAAS = 797983      # klankbeeld: an oystercatcher flies over (CC BY 4.0)
EVENING = 811988   # richwise: a blackbird, very close
WINDOW = 784986    # freemaster2: a robin, cleaned by its maker
YOKOHAMA = 524526  # warukunai: a bush warbler near a house
DENMARK = 121203   # inchadney: a cuckoo at night (CC BY 4.0)
WALES = 474062     # MeicalJones: a cuckoo, with a blackbird above it (CC BY 4.0)
PIEDRAS = 653741   # nonamethefish: a little tinamou, short whistles
UPLAND = 653743    # nonamethefish: another tinamou, long whistles
PIHA = 789765      # RTB45: a screaming piha (CC BY 4.0)
FORTUNA = 812935   # zachrau: two toucans call to each other
SPRING = 51031     # dobroide: a hoopoe under a singing blackcap (CC BY 4.0)
TREE = 423701      # straget: a chaffinch high in a tree
CLOSE = 737543     # itinerantmonk108: a cardinal from two feet away
TOP = 616883       # TRP: a cardinal on the top of a tree
TORONTO = 511791   # deleted_user_11205508: cardinals in March
BOBWHITE = 871301  # Jon5515: two bobwhites answer each other (CC BY 4.0)
GOLF = 826096      # TheKingOfGeeks360: a bobwhite on a golf course
DOVE = 456930      # nathankwright: a mourning dove
TREETOP = 383160   # BeeProductive: a house sparrow
FLAT = 670176      # freemaster2: house sparrows
WIRE = 267269      # YleArkisto: a barn swallow on a wire (CC BY 4.0)
RAIN = 816581      # naturenotesuk: a wood pigeon in the rain (CC BY 4.0)
COO = 607224       # D4XX: one phrase of a wood pigeon
BRNO = 744595      # genghisattenborough: a rook in a park
NEST = 434847      # mike_stranks: a rookery on a windy day
STRAW = 734668     # Vrymaa: a stiff straw broom outdoors
PUSH = 108276      # klakmart: a wide broom on concrete
CONCRETE = 522330  # cyoung510: a push broom
GRAVEL = 413070    # tomstales: a metal bucket put down on gravel
HANDLE = 436461    # rabban625: a metal bucket and its handle
GATE = 710871      # NapierFreesound: the metal latch of a wooden gate
BOLT = 391794      # Alexbuk: a door bolt slides and strikes
YARD = 590114      # Troutpack: the latch of a gate (CC BY 4.0)
EICHER = 157822    # viertelnachvier: an old Eicher tractor idles (CC BY 4.0)
ALLGAIER = 157839  # viertelnachvier: a Porsche Allgaier of 1957 (CC BY 4.0)
FARRIER, SHOE = 180243, 180238  # SilverPadfoot: a farrier nails a shoe (CC BY 4.0)
ANVIL = 321889     # Duasun: a hammer on an anvil


def even(x, seconds=2.5, most=6.):
    """Take the slow swells out of a bed."""
    n = round(seconds * RATE)
    e = np.sqrt(ndimage.uniform_filter1d(x * x, n) + 1e-12)
    g = np.clip(np.median(e) / e, 1 / db(most), db(most))
    return x * ndimage.uniform_filter1d(g, n // 2)


def loop(n, a, seconds, low=0, high=0, eq=(), steady=None, calm=0):
    """A stretch whose end runs into its beginning, equal in power for a second."""
    x = piece(n, a, a + seconds + 1, low, high, eq, into=0, out=0)
    if steady:
        x = even(x, *steady)
    if calm:
        # Single blows that stand so many times above the rest of it are rounded off.
        top = calm * np.sqrt(np.mean(x * x))
        x = top * np.tanh(x / top)
    up = np.sin(np.pi / 2 * (np.arange(RATE) + .5) / RATE)
    y = x[:-RATE].copy()
    y[:RATE] = y[:RATE] * up + x[-RATE:] * up[::-1]
    return y


def hush(x, by):
    """What is always there is the air, and it goes down by so many dB. The bird stays."""
    _, _, s = signal.stft(x, RATE, nperseg=1024, noverlap=768)
    p = ndimage.uniform_filter(np.abs(s) ** 2, 3) + 1e-15
    air = np.percentile(p, 30, axis=1, keepdims=True)
    g = np.sqrt(np.clip(1 - 3 * air / p, db(-by) ** 2, 1))
    return signal.istft(s * ndimage.gaussian_filter(g, (1, 1.5)), RATE, nperseg=1024, noverlap=768)[1][:len(x)]


def call(n, a, b, low, high=0, by=15, into=.04, out=.25):
    """One phrase from a to b seconds, and nothing else."""
    lead = min(a, 1.)
    x = band(source(n)[round((a - lead) * RATE):round((b + 1) * RATE)], low, high, 4)
    if by:
        x = hush(x, by)
    return fade(x[round(lead * RATE):][:round((b - a) * RATE)], into, out)


def across(x, high):
    """From the other side of a yard."""
    return mix((band(x, 0, high, 1), 0), (band(x, 0, high * .45), -13, 83), (band(x, 0, high * .3), -17, 137))


def streams():
    # The bridge hums a little at 290 Hz.
    for a in (.4, 32.):
        yield loop(BROOK, a, 12, 180, 0, [(290, -7, 4)], (2.5, 4))


def falls():
    for a in (.5, 15.6):
        yield loop(MIRADOR, a, 12, 60, 0, [(105, -4, .7)])


def surfs():
    # Before 17 s there are gulls in it.
    for a in (16.9, 38.6):
        yield loop(GULF, a, 20, 60)


def leaves():
    for a in (5., 78.):
        yield loop(GUSTS, a, 16, 110, 0, (), (5, 4))


def cicadas():
    # Three singers for each ear, the nearest one alone in front.
    for one, two, three in (((PROVENCE, 1.), (PINES, 12.), (OLIVES, 3.)), ((PINES, 20.5), (OLIVES, 14.), (PROVENCE, 18.5))):
        yield mix((loop(*one, 10, 900), 0), (loop(*two, 10, 900), -5), (loop(*three, 10, 900, 9000), -8))


def insects():
    # Crickets that never stop, a frog once a second, and now and then a cicada far up.
    for a in (20.5, 44.5):
        yield loop(ECUADOR, a, 14, 260, 0, [(11000, -8, .8)], (3, 4))


def summers():
    # Somebody passes at 45 s.
    for a in (16.5, 71.):
        yield loop(MEADOW, a, 24, 190, 0, (), (4, 4))


def rains():
    # A drop now and then falls right beside the microphone. It would come round every time.
    for a in (18., 66.):
        yield loop(GRASS, a, 16, 160, 0, (), None, 5)


def drums():
    for a in (4., 32.):
        yield loop(CANVAS, a, 12, 120)


# Where each phrase is: recording, from, to, high-pass, and what else it needs.
PHRASES = {
    'meadowlark': [(SHERMAN, 5.85, 7.75, 1100), (DELTA, 33.75, 35.6, 1100), (SHERMAN, 55.3, 57.3, 1100), (DELTA, 84.7, 86.9, 1100)],
    'thrush': [(SHAWNEE, 19.35, 21.2, 1500), (SHAWNEE, 59.3, 60.9, 1500), (ALASKA, 12.4, 14., 1700), (ALASKA, 67.8, 69.6, 1700)],
    'curlew': [(SCHELDE, 22.55, 25.4, 1050), (MOOR, 0, 6.9, 700, 0, 0), (SCHELDE, 18.6, 19.7, 1050), (SCHELDE, 37.2, 40.1, 900), (SCHELDE, 57.5, 60.7, 1050)],
    'skylark': [(ACHILL, a, a + long, 1500, 0, 0, .3, .5) for a, long in ((2.6, 4.4), (13.4, 4.3), (23., 4.5), (31.4, 4.7))],
    'gull': [(ROOF, 8.25, 12.9, 450), (NOCTURNAL, .35, 2.45, 500), (ROOF, 14.3, 18.95, 450)],
    'oystercatcher': [(SHETLAND, 5.5, 8.6, 1400), (MAAS, 3.75, 5.8, 1500), (SHETLAND, 10.5, 14.8, 1400), (SHETLAND, 18.7, 20.7, 1400)],
    'blackbird': [(EVENING, 4.55, 8.4, 1000), (EVENING, 14.1, 17.6, 1000), (EVENING, 33., 36.2, 1000), (EVENING, 40.45, 44., 1000)],
    'robin': [(WINDOW, 8.75, 11.2, 1700), (WINDOW, 28.35, 31.4, 1700), (WINDOW, 42.4, 45.45, 1700), (WINDOW, 63.3, 65.75, 1700)],
    'warbler': [(YOKOHAMA, .75, 2.5, 1000), (YOKOHAMA, 11.3, 12.8, 900), (YOKOHAMA, 28.3, 30.4, 1000), (YOKOHAMA, 53.7, 55.4, 900)],
    'cuckoo': [(DENMARK, 9.45, 13.6, 420, 1500), (WALES, 5., 8.1, 420, 1000), (DENMARK, 1.6, 4.4, 420, 1500), (DENMARK, 17.2, 20., 420, 1500)],
    'tinamou': [(PIEDRAS, 5., 6.5, 1600, 1950), (UPLAND, 14.4, 20.3, 1150, 1500), (PIEDRAS, 22.5, 24., 1500, 1950)],
    'piha': [(PIHA, 1.75, 3.6, 1500), (PIHA, 8.5, 10.35, 1500), (PIHA, 26.3, 28.2, 1500)],
    'toucan': [(FORTUNA, 17., 19.3, 1000), (FORTUNA, 22.05, 24.7, 1000), (FORTUNA, 37.6, 39.5, 1000), (FORTUNA, 45.4, 47.3, 1000)],
    'hoopoe': [(SPRING, 21.85, 25.5, 430, 760), (SPRING, 8.15, 11.4, 430, 760), (SPRING, 27., 28.1, 430, 760)],
    'finch': [(TREE, 1.4, 4., 1900), (TREE, 9.1, 11.5, 1900), (TREE, 32.4, 35.1, 1900), (TREE, 58.6, 61.1, 1900)],
    'cardinal': [(CLOSE, 0, 4.1, 1300), (TOP, 133.6, 138., 1300), (TORONTO, 2.3, 6.7, 1300)],
    'quail': [(BOBWHITE, 1.7, 3.1, 1100), (GOLF, 15.7, 17.1, 1100), (BOBWHITE, 8.75, 10.2, 1100), (BOBWHITE, 36.2, 37.7, 1100)],
    'dove': [(DOVE, a, a + 4.7, 360, 1100) for a in (3.35, 16.3, 27.75)],
    'sparrow': [(TREETOP, 4.5, 7., 1500), (TREETOP, 18.8, 21.1, 1500), (FLAT, 2.7, 3.8, 1700), (TREETOP, 35.4, 37.4, 1500)],
    'swallow': [(WIRE, 7.8, 12.4, 1500), (WIRE, 12.65, 17.95, 1500), (WIRE, 44.6, 48.75, 1500)],
    'pigeon': [(RAIN, 44.1, 49.15, 300, 900), (COO, 0, 2.9, 300, 900), (RAIN, 7.55, 10.4, 300, 900), (RAIN, 83.95, 86.8, 300, 900)],
}


def rooks():
    # Far away over the trees: only what is left of them after two hundred metres.
    for n, a, b in ((BRNO, 4.3, 8.), (NEST, 29.4, 33.), (BRNO, 12.4, 15.5)):
        yield level(across(call(n, a, b, 500, 3400, into=.15, out=.5), 1900))


def sweeps():
    for n, a, b in ((STRAW, 4.82, 6.9), (PUSH, 11.9, 14.85), (CONCRETE, 6.72, 8.6)):
        yield across(tame(piece(n, a, b, 260, 9000, into=.03, out=.15)), 5200)


def buckets():
    for n, a, b in ((GRAVEL, 10.4, 12.), (HANDLE, 20.8, 22.4), (GRAVEL, 18.85, 20.6), (HANDLE, 8.6, 10.5)):
        yield across(piece(n, a, b, 220, 9000, into=.01, out=.3), 4600)


def latches():
    for n, a, b in ((GATE, 10.75, 12.3), (BOLT, 15., 16.3), (YARD, 3.45, 4.5)):
        yield across(piece(n, a, b, 240, 9000, into=.01, out=.3), 4800)


def tractors():
    for n, a in ((EICHER, 56.6), (ALLGAIER, 73.)):
        yield across(piece(n, a, a + 8.5, 55, 2600, into=2.2, out=2.8), 1300)


def hammers():
    for n, a, b in ((FARRIER, 2.2, 5.), (ANVIL, 17.5, 20.), (SHOE, 15.2, 18.3)):
        yield across(tame(piece(n, a, b, 420, 9000, into=.005, out=.5), 2), 5200)


def groups():
    return {'stream': streams(), 'falls': falls(), 'surf': surfs(), 'leaves': leaves(), 'cicadas': cicadas(), 'insects': insects(), 'summer': summers(), 'rain': rains(), 'drum': drums(),
            **{g: [call(*p) for p in spots] for g, spots in PHRASES.items()}, 'rook': rooks(),
            'sweep': sweeps(), 'bucket': buckets(), 'latch': latches(), 'tractor': tractors(), 'hammer': hammers()}

"""What lies round a show: a harbour, a town, a village, an airfield behind the trees.

Run by build.py. The beds go round without an end, one stretch for each ear, and the
calls are single events from far away, as nature.py does it for the open country.
"""
import runpy

_nature = runpy.run_path(str(HERE / 'nature.py'), init_globals=globals())
loop, call, across = _nature['loop'], _nature['call'], _nature['across']

# All of it is far away. Nothing is left up there above 11 kHz.
RATE_OUT = 24000
FORM = 'mp3'
KBIT = 56
LOOPS = ('harbour', 'city', 'nave', 'masts', 'cowbells', 'crickets')
CALLS = ('ferry', 'ship', 'copter', 'siren', 'bells', 'train', 'plane', 'wings', 'buoy')
LONG = {**{g: 60000 for g in LOOPS}, **{g: 1000 for g in CALLS}, 'wings': 300}

CREEK = 692542     # DangerLaef: water laps against a bank on a windy day
SKYLINE = 756717   # EvanBoyerman: a city in the evening, from far away (CC BY 4.0)
HALYARDS = 538010  # bruno.auzet: halyards clatter in a port
HERD, MEADOW = 59900, 59901  # deleted_user_229898: cows with bells
CRICKETS = 530751  # kevp888: crickets on a summer night in France (CC BY 4.0)
STATEN, SLIP = 261846, 261847  # nathanvladimirovich: the Staten Island ferry
FUNNEL = 208714    # monotraum: a ship's horn over the water
FOG = 507471       # Danjocross: a fog horn far away
ROTOR = 472785     # richwise: a helicopter flies past far away
ENGINES = 568971   # TRP: fire engines at seven in the morning, far away
TOWERS = 411489    # mikewest: church bells in an Italian town
FREIGHT = 591873   # FunWithSound: the horn of a goods train
JET = 392481       # gpag1: an aeroplane high up
FLOCK = 701283     # 5ro4: pigeons take off
FLIGHT = 479605    # craigsmith: a bird beats its wings
BUOY = 675693      # craigsmith: a bell buoy


def harbours():
    for a in (4., 22.):
        yield loop(CREEK, a, 14, 90, 0, (), (4, 5), 5)


def cities():
    for a in (20., 96.):
        yield loop(SKYLINE, a, 18, 45, 0, (), (4, 5), 5)


def naves():
    # The same town through a roof of glass, and the hall hums along with it.
    rng = np.random.default_rng(1900)
    t = np.arange(3 * RATE) / RATE
    for a in (120., 160.):
        x = loop(SKYLINE, a, 18, 45, 0, (), (4, 5), 5)
        hall = band(rng.standard_normal(len(t)), 60, 900, 1) * np.exp(-6.9 * t / 4.6)
        wet = signal.fftconvolve(np.tile(x, 2), hall)[len(x):2 * len(x)]
        yield mix((band(x, 45, 420, 1), 0), (level(wet, loud(x)), -2))


def masts():
    for a in (30., 172.):
        yield loop(HALYARDS, a, 18, 240, 0, (), (4, 4), 6)


def herds():
    yield across(loop(HERD, 30, 20, 420, 0, (), (4, 4), 6), 5200)
    yield across(loop(MEADOW, 12, 20, 420, 0, (), (4, 4), 6), 5200)


def nights():
    for a in (20., 140.):
        yield loop(CRICKETS, a, 14, 1500, 0, (), (3, 4), 6)


def groups():
    far = lambda x, top=2600: across(x, top)
    return {'harbour': harbours(), 'city': cities(), 'nave': naves(), 'masts': masts(), 'cowbells': herds(), 'crickets': nights(),
            'ferry': [far(call(SLIP, 0, 3.35, 70, 0, 0, .05, .9), 3000), far(call(STATEN, .2, 5.2, 70, 0, 8, .3, 1.4), 2600)],
            'ship': [call(FUNNEL, 2.7, 9.6, 55, 1800, 12, .4, 1.6), call(FOG, .5, 7.9, 50, 1600, 8, .2, 1.6), call(FUNNEL, 10.7, 16.8, 55, 1800, 12, .4, 1.6)],
            'copter': [call(ROTOR, 3, 23, 40, 1800, 0, 7, 8), call(ROTOR, 22, 40, 40, 1500, 0, 6, 8)],
            'siren': [far(call(ENGINES, 11, 21, 300, 0, 16, 2.5, 4)), far(call(ENGINES, 62, 73, 300, 0, 16, 2.5, 4))],
            'bells': [far(call(TOWERS, 8, 20, 160, 0, 6, 1.5, 5), 3400), far(call(TOWERS, 46, 57, 160, 0, 6, 2, 5), 3000), far(call(TOWERS, 74, 87, 160, 0, 6, 2, 6), 2600)],
            'train': [far(call(FREIGHT, .1, 9.8, 160, 0, 8, .1, 2), 2200), far(call(FREIGHT, 10.4, 20.2, 160, 0, 8, .3, 2), 1900)],
            'plane': [call(JET, 1.5, 12.5, 45, 1700, 0, 3, 4)],
            'wings': [call(FLOCK, 0, 1.15, 180, 0, 6, .02, .25), call(FLOCK, 1.7, 3.7, 180, 0, 6, .05, .4), call(FLIGHT, 8.6, 10.9, 180, 0, 8, .05, .5), call(FLIGHT, 12.8, 16., 180, 0, 8, .05, .8)],
            'buoy': [far(call(BUOY, 6.6, 13.5, 260, 0, 10, .1, 2.5), 3200), far(call(BUOY, 33.5, 40, 260, 0, 10, .1, 2.5), 3200), far(call(BUOY, 72, 79, 260, 0, 10, .1, 2.5), 3000)]}

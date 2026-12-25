"""The one big moment of each course across the country: birds that rise from the sand, jets,
a steam train on its viaduct, a gust through the cherries, a herd beside the ride, balloons,
deer, macaws. And the wall of water when a horse lands in a pond.

Run by build.py. The beds go round without an end, one stretch for each ear, for as long as
the moment lasts. The calls come once in it.
"""
import runpy

_nature = runpy.run_path(str(HERE / 'nature.py'), init_globals=globals())
loop, call, across = _nature['loop'], _nature['call'], _nature['across']

RATE_OUT = 24000
FORM = 'mp3'
KBIT = 56
LOOPS = ('flock', 'steam', 'gust', 'herd')
CALLS = ('jets', 'whistle', 'temple', 'burner', 'macaw', 'deer', 'plunge')
LONG = {**{g: 60000 for g in LOOPS}, **{g: 1000 for g in CALLS}}

STARLINGS = 545942   # ilesinge: a cloud of starlings
ROLLBY = 575545      # Andy_Gardner: a steam train rolls by a windy wood
GROVE = 826772       # dhi67540: gusts build up in a grove (CC BY 4.0)
RUNNERS = 479736     # craigsmith: a small herd of horses runs
ANGELS = 328446      # ibisradio: jets in formation fly over
WHISTLE = 870877     # CHallSmith: a steam whistle far away
BURNER = 778358      # YannSauvin: the burner of a hot-air balloon
GASVUUR = 243763     # NickPeeters: another one
ARARAS = 811332      # ricardoemfield: red-and-green macaws in the Amazon forest (CC BY 4.0)
ROE = 710264         # mattl83: roe deer bark at sunset
PLUNGES = ((442773, .0, 1.9), (676380, .0, 1.7), (811439, .16, 2.3))  # qubodup, SieuAmThanh, designerschoice (CC BY 4.0)
BONSHO = 232333      # Mista Bumpy: a temple bell in a valley


def slower(x, up, down):
    """The same wings or hooves for the other ear, a little deeper: two of one kind and not one twice."""
    y = signal.resample_poly(x, up, down)
    n = RATE // 2
    ramp = np.sin(np.pi / 2 * (np.arange(n) + .5) / n)
    z = y[:-n].copy()
    z[:n] = z[:n] * ramp + y[-n:] * ramp[::-1]
    return z


def groups():
    # The wings are what one hears of a flock. Below 260 Hz there is only the wind.
    wings, hooves = loop(STARLINGS, .25, 8, 260, 0, (), (2.5, 4)), loop(RUNNERS, 4, 7.5, 45, 0, (), (2.5, 4))
    return {'flock': [wings, slower(wings, 27, 25)],
            'steam': [loop(ROLLBY, a, 12, 40, 0, (), (5, 6)) for a in (66, 78)],
            'gust': [loop(GROVE, a, 16, 110, 0, (), (5, 3)) for a in (42, 60)],
            'herd': [hooves, slower(hooves, 16, 15)],
            'jets': [call(ANGELS, .1, 19.4, 40, 0, 0, 1.5, 3)],
            'whistle': [across(call(WHISTLE, 1.4, 6.9, 180, 0, 8, .1, 1.2), 3400), across(call(WHISTLE, 8.2, 12.6, 180, 0, 8, .2, 1.2), 3400)],
            'temple': [call(BONSHO, 43.4, 56, 50, 1800, 6, .02, 3), call(BONSHO, 66.9, 79.4, 50, 1800, 6, .02, 3)],
            # A burst of flame lasts two or three seconds, then the balloon is silent again.
            'burner': [call(BURNER, 12.4, 15.5, 45, 0, 0, .06, .5), call(GASVUUR, 12.9, 15.4, 45, 0, 0, .05, .4), call(BURNER, 4.8, 7.2, 45, 0, 0, .05, .5)],
            'macaw': [call(ARARAS, a, b, 500, 0, 6, .03, .3) for a, b in ((.4, 2.9), (7.4, 8.8), (9.4, 11.6), (15., 17.))],
            'deer': [across(call(ROE, a, b, 160, 0, 8, .03, .6), 5200) for a, b in ((7.4, 9.4), (15.9, 17.9), (23.4, 25.4))],
            'plunge': [call(n, a, b, 50, 0, 0, .002, .5) for n, a, b in PLUNGES]}

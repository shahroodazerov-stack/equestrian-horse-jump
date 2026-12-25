"""Birds that fly up beside the way: their wings, and what they call when they go.

Run by build.py. web/flush.ts says which flock rises and when. The gulls and the rooks
have their voices in nature.mp3. The owl of web/sound/barn.ts is here too.
"""
import runpy

_nature = runpy.run_path(str(HERE / 'nature.py'), init_globals=globals())
call = _nature['call']

RATE_OUT = 24000
FORM = 'mp3'
KBIT = 56
LONG = {g: 300 for g in ('rise', 'whirr', 'raven', 'goose', 'duck', 'egret', 'parakeet', 'starling', 'hawk', 'owl')}

PIGEONS = 616623     # TRP: a flock of pigeons flies away
DUCK = 719107        # OwennewO: a duck beats its wings
TAKING = 499679      # Hope-Sounds: birds take off
LEAVES = 575525      # 1888software: a red-tailed hawk flies away
YELLOWSTONE = 519591 # Nivatius: a common raven
OVERHEAD = 572720    # TRP: ravens croak overhead
RAVEN = 328846       # deleted_user_958643: a raven calls
HONKS, CHATTER, CANADA = 423346, 859152, 389302   # Kinoton, qubodup, AlanCat: Canada geese
QUACK = 456770       # WavJunction.com: a mallard quacks and flies away
EGRET = 541377       # joericortens: a great egret
PARAKEETS, KRAMER = 854188, 384525   # GammaGool, UrbanSoundBcn: ring-necked parakeets
ROOST = 717445       # TRP: a large flock of starlings leaves its trees
TAILS, CRIES = 616926, 875513        # TRP, loganzsound: red-tailed hawks
OWL = 202917         # sean.townsend: a male tawny owl, for the nights in the yard


def quicker(x, by):
    """The same wings on a smaller bird."""
    return signal.resample_poly(x, 20, round(20 * by))


def groups():
    return {'rise': [call(PIGEONS, 1.05, 4.2, 170, 0, 6, .02, .9), call(TAKING, .25, 1.75, 200, 0, 6, .03, .4), call(DUCK, .55, 1.9, 110, 0, 6, .03, .3), call(LEAVES, 0, 1.0, 160, 0, 6, .02, .3)],
            # A grouse goes up like something that bursts.
            'whirr': [quicker(call(DUCK, .55, 1.9, 110, 0, 6, .004, .5), 1.9), quicker(call(TAKING, .25, 1.75, 160, 0, 6, .004, .5), 1.6)],
            'raven': [call(YELLOWSTONE, 3.85, 5.95, 300), call(OVERHEAD, 2.55, 4.1, 300), call(YELLOWSTONE, 6.55, 8.75, 300), call(RAVEN, .05, 2.2, 300)],
            'goose': [call(HONKS, .35, 3.6, 250, 0, 6, .03, .5), call(CHATTER, 3.15, 5.7, 250, 0, 6, .03, .4), call(CANADA, .3, 3.4, 250, 0, 6, .03, .5), call(HONKS, 26.3, 28.7, 250, 0, 6, .03, .4)],
            'duck': [call(QUACK, 6.85, 9.3, 300, 0, 6, .03, .4), call(QUACK, 9.5, 11.8, 300, 0, 6, .03, .4), call(QUACK, 12.05, 14.1, 300, 0, 6, .03, .4)],
            'egret': [call(EGRET, 4.2, 4.95, 250), call(EGRET, 6.35, 7.1, 250), call(EGRET, 7.9, 8.65, 250)],
            'parakeet': [call(PARAKEETS, 18.25, 20.6, 900, 0, 6, .03, .4), call(PARAKEETS, 15.3, 16.65, 900, 0, 6, .03, .3), call(KRAMER, 35.9, 37.75, 900, 0, 6, .03, .3)],
            # All of them at once, and the air under their wings.
            'starling': [call(ROOST, 288.7, 291.9, 260, 0, 6, .05, 1.2), call(ROOST, 306.8, 308.9, 260, 0, 6, .05, .9)],
            # One long call, and the answer that shakes.
            'owl': [call(OWL, 1.9, 3.25, 350, 0, 6, .04, .3), call(OWL, 6.55, 9.0, 350, 0, 6, .04, .3), call(OWL, 18.4, 20.85, 350, 0, 6, .04, .3)],
            'hawk': [call(TAILS, 6.65, 7.4, 900, 0, 6, .02, .3), call(CRIES, .0, .8, 900, 0, 6, .02, .3), call(TAILS, 4.5, 5.1, 900, 0, 6, .02, .25)]}

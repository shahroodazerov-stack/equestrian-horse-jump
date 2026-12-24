"""The people of the career in person: a body, a face, clothes and habits of their own.

    crowd_cast.py DATA WORK build tomek [hanneke ...]     one file each in WORK, 3 minutes
    crowd_cast.py DATA WORK clay OUT.png tomek [pose=watch,rail] [az=.4] [face]   the shapes alone, 20 s
    crowd_cast.py DATA WORK proof OUT.png tomek [pose=watch+joy] [az=.4] [face] [lod=1]
    crowd_cast.py DATA WORK pack public/crowd/cast.bin tomek hanneke

They use the skeleton, the wardrobe and the poses of the public (crowd.py,
crowd_near.py) but have ten times the pixels: every garment keeps its own shape
and the normal map it was made with, and what one only sees close up (stubble,
a sunburn, wax worn off at an elbow, stitches) is painted in millimetres on the
body and not on a flat sheet. The next one needs a line in WHO, a function that
paints (`worn_...`) and a list of poses. All of them are invented.
"""
import json, os, struct, sys, zlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import crowd as C, crowd_near as N
from crowd import Closet, Library, Person, hexa, linear, noise, srgb, unit
from human import Human, about, axis, normals, skin
from scipy.spatial import cKDTree
from crowd_near import BONES, UP, CLOTH, SKIN, HAIRY, LEATHER, EYE, THING, tracer, sample

SIZE, STRIP = 2048, 112
N.SIZE, N.STRIP = SIZE, STRIP
ramp = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
near = lambda p, q, r: np.exp(-((p - q) ** 2).sum(1) / r ** 2)
both = lambda n, w: [(n.replace('L-', 'l-'), w), (n.replace('L-', 'r-'), w)]

N.STAND.update({'male_casualsuit05': .021, 'elvs_hooded_sweat_jacket1': .017}); N.TROUSERS.update({'mindfront_male_trousers_1': .024, 'mindfront_male_trousers_2': .020, 'punkduck_female_tight_jeans': .012})
N.HAIR.update({'elvs_short_side_do'})

WHO = dict(
    tomek=dict(tall=1.68, body=dict(gender=1., age=.56, muscle=.60, weight=.40, height=.4, proportions=.50, race=(1., 0., 0.), more=[
        ('torso/measure-shoulder-dist-incr', .55), ('torso/torso-vshape-incr', .35), *both('legs/L-leg-valgus-decr', .9), ('head/head-round', .75), ('head/head-scale-horiz-incr', .25), *both('cheek/L-cheek-volume-incr', .45), *both('cheek/L-cheek-bones-incr', .25),
        ('nose/nose-point-width-incr', .45), ('nose/nose-scale-vert-decr', .30), ('nose/nose-volume-incr', .25), ('nose/nose-point-up', .25), ('mouth/mouth-scale-horiz-incr', .30), ('mouth/mouth-upperlip-volume-decr', .25), ('chin/chin-width-incr', .25), ('chin/chin-prominent-decr', .10),
        *both('ears/L-ear-wing-incr', .55), *both('ears/L-ear-scale-incr', .25), ('forehead/forehead-scale-vert-incr', .20), ('asym/asym-brown-1-l', .35), ('asym/asym-mouth-1-r', .30), ('asym/asym-jaw-1-l', .25), ('asym/asym-eye-3-l', .25), ('eyebrows/eyebrows-trans-up', .45), *both('eyes/L-eye-height2-incr', .35), ('faceunits/browInnerUp', .28), ('faceunits/mouthSmileLeft', .16), ('faceunits/mouthSmileRight', .10), ('faceunits/eyeSquintLeft', .12), ('faceunits/eyeSquintRight', .12)]),
        skin='middleage_caucasian_male', tan=(1.0, .90, .82), eyes='brownlight', hair=0x7d6a50, brow='eyebrow006',
        wear=[dict(name='mindfront_male_trousers_1', push=.002, fold=.002), dict(name='toigo_ankle_boots_male', push=.004, fold=0.), dict(name='elvs_hooded_sweat_jacket1', push=.006, fold=.003), dict(name='vest', colour=0x9a4324, loose=.030, fold=.0030, quilt=0., cut=.40), dict(name='short01', colour=0x7d6a50, keep=0.)]),
    hanneke=dict(tall=1.60, body=dict(gender=0., age=.845, muscle=.52, weight=.27, height=.4, proportions=.62, race=(1., 0., 0.), cup=.25, firmness=.3, more=[
        ('head/head-scale-horiz-decr', .30), ('head/head-oval', .35), *both('cheek/L-cheek-bones-incr', .60), *both('cheek/L-cheek-volume-decr', .65), *both('cheek/L-cheek-inner-decr', .35), ('nose/nose-hump-incr', .65), ('nose/nose-scale-vert-incr', .30), ('nose/nose-width2-incr', .25), ('nose/nose-point-down', .20),
        ('asym/asym-nose-1-l', .95), ('asym/asym-nose-2-l', .60), ('chin/chin-prominent-incr', .20), ('chin/chin-width-decr', .25), ('eyebrows/eyebrows-trans-up', .30), ('faceunits/mouthSmileLeft', .06), ('faceunits/eyeSquintLeft', .22), ('faceunits/eyeSquintRight', .18), ('mouth/mouth-upperlip-volume-decr', .45), ('mouth/mouth-lowerlip-volume-decr', .40), ('mouth/mouth-angles-down', .20), *both('eyes/L-eye-eyefold-down', .45), *both('eyes/L-eye-bag-incr', .35),
        ('neck/measure-neck-circ-decr', .35), *both('ears/L-ear-lobe-incr', .4), ('asym/asym-brown-2-r', .35), ('asym/asym-eye-5-r', .3), ('torso/measure-bust-circ-decr', .3)]),
        skin='old_caucasian_female', tan=(1.0, .915, .83), eyes='grey', hair=0xdedad0, brow='eyebrow002',
        wear=[dict(name='punkduck_female_tight_jeans', colour=0x6f6350, keep=0., push=.004, fold=.0025), dict(name='punkduck_riding_boots', colour=0x51301c, keep=0., push=.012, fold=0.), dict(name='male_casualsuit05', region='high', push=.006, fold=.003), dict(name='short03', colour=0xd6d0c4, keep=0.)]),
    philippa=dict(tall=1.74, body=dict(gender=0., age=.80, muscle=.50, weight=.66, height=.4, proportions=.60, race=(0., 1., 0.), cup=.60, firmness=.45, more=[
        ('head/head-oval', .60), *both('cheek/L-cheek-bones-incr', .45), *both('cheek/L-cheek-volume-incr', .50), ('nose/nose-width2-decr', .25), ('nose/nose-point-width-decr', .20), ('nose/nose-scale-vert-incr', .15), ('chin/chin-width-decr', .45), ('chin/chin-height-decr', .20), ('chin/chin-prominent-incr', .10),
        ('mouth/mouth-scale-horiz-incr', .10), ('mouth/mouth-lowerlip-volume-incr', .20), ('asym/asym-brown-1-r', .30), ('asym/asym-mouth-1-l', .30), ('asym/asym-jaw-1-r', .20), ('asym/asym-eye-3-r', .25), ('forehead/forehead-scale-vert-incr', .25), ('eyebrows/eyebrows-trans-up', .55), ('eyebrows/eyebrows-angle-up', .35), ('faceunits/browInnerUp', .42), *both('eyes/L-eye-height2-incr', .45), *both('eyes/L-eye-scale-incr', .20), ('faceunits/eyeSquintLeft', .10), ('faceunits/eyeSquintRight', .12), ('faceunits/mouthSmileLeft', .12), ('faceunits/mouthSmileRight', .16), *both('eyes/L-eye-bag-incr', .30), *both('eyes/L-eye-eyefold-down', .30)]),
        skin='middleage_african_female', tan=(.92, .86, .82), eyes='brown', hair=0x86827c, brow='eyebrow002',
        wear=[dict(name='punkduck_female_tight_jeans', colour=0x24252b, keep=0., push=.007, fold=.004), dict(name='toigo_ankle_boots_male', push=.003, fold=0.), dict(name='janexx_old_female_sweater', colour=0xd8d2c4, mask=0., push=.003, fold=.002), dict(name='mindfront_cardigan_long_open_front', colour=0xb08a5a, push=.024, fold=.006), dict(name='short01', colour=0x86827c, keep=0.)]))

# The face -------------------------------------------------------------------
# Six movements of its own for each: four moods, and lids that close.
M_ = lambda **k: [(n + s, w) for n, w in k.items() for s in ('Left', 'Right')] 
FACES = dict(
    tomek=dict(joy=[('jawOpen', .22), *M_(mouthSmile=.92, cheekSquint=.75, mouthUpperUp=.55, eyeSquint=.35, browOuterUp=.30, mouthDimple=.4)], worry=[('browInnerUp', 1.), *M_(browDown=.25, mouthFrown=.35, mouthPress=.35, eyeWide=.15)],
               warm=M_(mouthSmile=.42, cheekSquint=.40, eyeSquint=.22, mouthDimple=.25), cold=[*M_(mouthPress=.7, browDown=.35, eyeSquint=.15), ('mouthShrugLower', .25)], hurt=[('browInnerUp', .8), ('jawOpen', .10), *M_(eyeWide=.35, mouthFrown=.45, mouthStretch=.2)], blink=M_(eyeBlink=1.)),
    hanneke=dict(joy=[*M_(mouthSmile=.55, cheekSquint=.8, eyeSquint=.55, mouthDimple=.3), ('jawOpen', .03)], worry=[('browInnerUp', .75), *M_(browDown=.45, mouthPress=.5, mouthFrown=.25)],
                 warm=M_(cheekSquint=.62, eyeSquint=.42, mouthSmile=.10), cold=[*M_(mouthPress=.6, eyeSquint=.12, browOuterUp=.12), ('mouthShrugLower', .2)], hurt=[('browInnerUp', .55), ('jawOpen', .07), *M_(eyeWide=.30, mouthFrown=.30)], blink=M_(eyeBlink=1.)),
    philippa=dict(joy=[*M_(mouthSmile=.70, cheekSquint=.7, eyeSquint=.35, mouthDimple=.3), ('jawOpen', .06)], worry=[('browInnerUp', .85), *M_(browDown=.15, mouthPress=.55)], warm=M_(mouthSmile=.34, cheekSquint=.45, eyeSquint=.25), cold=[*M_(mouthPress=.6, eyeSquint=.2, browDown=.2), ('mouthShrugLower', .15)],
                  hurt=[('browInnerUp', .9), ('mouthShrugLower', .35), *M_(mouthPress=.5, mouthFrown=.35)], blink=M_(eyeBlink=1.)))
MOODS = ('joy', 'worry', 'warm', 'cold', 'hurt', 'blink')

# What they do ----------------------------------------------------------------
POSES = dict(
    tomek=dict(
        watch=dict(arms=('grip', 'pocket'), legs='easeL', side=.055, lean=-.02, nod=-.03), towel=dict(arms=('grip', 'rub'), legs='easeL', side=.050, lean=-.05, nod=-.06), other=dict(arms=('hang', 'hip'), legs='easeR', side=-.055, lean=-.01, nod=-.02),
        still=dict(arms=('grip', 'hang'), legs='bow', lean=-.05, nod=.0), low=dict(arms='knee', legs='low', lean=-.34, nod=.26, rise=-.11), toes=dict(arms=('grip', 'hang'), legs='toes', lean=.02, nod=.05, rise=.05), rail=dict(arms='hold', legs='easeL', side=.04, lean=-.20, nod=.10),
        mount=dict(arms='hold', legs='mount', lean=-.42, nod=.30, rise=.30), over=dict(arms='hold', legs='over', lean=-.50, nod=.34, rise=.52), head=dict(arms='head', legs='bow', lean=-.04, nod=-.12), raise_=dict(arms=('raise', 'pump'), legs='bow', lean=.05, nod=.10), pump=dict(arms=('grip', 'pump'), legs='bow', lean=.0, nod=.06),
        clapA=dict(arms='clapA', legs='bow', lean=-.02), clapB=dict(arms='clapB', legs='bow', lean=-.02)),
    hanneke=dict(
        watch=dict(arms='behind', legs='firm', lean=.015, nod=-.01), other=dict(arms='behind', legs='easeR', side=-.030, lean=.010, nod=-.01), beat=dict(arms='behind', legs='firm', lean=.015, nod=-.01), side=dict(arms=('pocket', 'hang'), legs='easeL', side=.030, lean=.01), forward=dict(arms='behind', legs='firm', lean=-.09, nod=.05),
        ready=dict(arms='hang', legs='low', lean=-.20, nod=.16, rise=-.045), rail=dict(arms='hold', legs='firm', lean=-.10, nod=.05), clapA=dict(arms='clapA', legs='firm'), clapB=dict(arms='clapB', legs='firm')),
    philippa=dict(watch=dict(arms=('lap', 'thigh'), legs='sit', lean=.02, nod=.0), list=dict(arms=('lap', 'sheet'), legs='sit', lean=-.04, nod=-.30), other=dict(arms=('thigh', 'lap'), legs='sit', lean=-.05, nod=.02), scarf=dict(arms=('lap', 'chin'), legs='sit', lean=-.06, nod=.02),
                  up=dict(arms='hang', legs='firm', lean=.01, nod=.0), clapA=dict(arms='clapA', legs='sit', lean=-.03), clapB=dict(arms='clapB', legs='sit', lean=-.03)))
# The right hand of Hanneke counts strides with its first finger. The other three are part of the hand.
COUNTS = {'hanneke'}


class Star(Person):
    """A person from WHO. Whatever a rolled sleeve leaves bare comes back."""
    def __init__(self, lib, closet, spec, who):
        self.who = who; super().__init__(lib, closet, spec)

    def wear(self, name, **k):
        super().wear(name, **k)
        if self.who == 'tomek' and name.startswith('elvs_hooded'):
            arm = self.lib.W[:, [i for i, b in enumerate(self.lib.bones) if b.startswith(('lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky'))]].sum(1); self.hide -= set(np.nonzero(arm > .02)[0].tolist())
        if name.startswith('male_casualsuit05'): self.hide -= set(np.nonzero(self.h.v[:, 1] > self.rest['neck_01'][1] - .05)[0].tolist())

    def complexion_(self): return self.spec['skin']


def tall_as(lib, body, tall):
    lo, hi = 0., 1.
    ground = np.unique(lib.faces[lib.group == 'body'])
    for _ in range(7):
        m = (lo + hi) / 2; v = Human(lib, **{**body, 'height': m}).v[ground, 1]; t = v.max() - v.min()
        if t < tall: lo = m
        else: hi = m
    return {**body, 'height': (lo + hi) / 2}


def person(who, shop):
    s = {**WHO[who]}; s['body'] = tall_as(shop[0], s['body'], s.pop('tall')); s.update(glasses=None, act='hang', yaw=0., paper=0); p = Star(*shop, s, who); p.elbows = .27; names = N.names_of(p); N.tailor(p, names); return p, names, s


def loops(f):
    """Edges with a triangle on one side only."""
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, n = np.unique(e, axis=0, return_counts=True); return u[n == 1]


def opened(p, q):
    """The vest hangs open: the strip down the middle goes, and what is left of the edge is
    drawn onto one line. The collar ends below the hood."""
    while len(q['v']) < 16000: q['f'], q['uv'], q['v'], q['W'] = C.split(q['f'], q['uv'], q['v'], q['W'])
    v, f = q['v'], q['f']; n1 = p.rest['neck_01']; low = v[:, 1].min(); w = lambda y: .034 + .018 * ramp(y, n1[1] - .16, n1[1] + .02) + .024 * ramp(y, .12, low)
    top = lambda a: n1[1] + .022 - .050 * ramp(a[:, 0], .02, .10); c = v[f].mean(1); keep = ~((c[:, 0] > 0) & (abs(c[:, 2]) < w(c[:, 1]))) & (c[:, 1] < top(c)); f = f[keep]; e = np.unique(loops(f)); m = e[(v[e, 0] > .02) & (abs(v[e, 2]) < w(v[e, 1]) + .022) & (v[e, 1] < n1[1] - .01) & (v[e, 1] > low + .012)]
    v = v.copy(); v[m, 2] = np.sign(v[m, 2]) * w(v[m, 1]); u, i = np.unique(f, return_inverse=True); q.update(v=v[u], W=q['W'][u], f=i.reshape(f.shape), uv=q['uv'][keep], front=w)
    # Down, stitched across every seven centimetres, thicker in the middle of each chamber. The edge is bound.
    v, f = q['v'], q['f']; edge = np.unique(loops(f)); d = cKDTree(v[edge]).query(v)[0]; n = normals(v, f); y = v[:, 1] + .006 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 3); band = np.sqrt(abs(np.sin(np.pi * y / .071))); warp = 1 + .35 * noise(v * 21, 31) + .2 * noise(v * 47, 32)
    q['v'] = v + n * ((.0165 * band * warp - .006) * ramp(d, .0, .022) - .006 * (1 - ramp(d, 0., .008)))[:, None]; q['edge'] = d; q['band'] = band; q['solid'] = False


def rolled(p, q):
    """The sleeves of the sweater end below the elbow in a turned-up roll."""
    v, f, W = q['v'], q['f'], q['W']; bones = p.lib.bones; keep = np.ones(len(f), bool); v = v.copy(); more = []
    for s in 'lr':
        e, w = p.rest['lowerarm_' + s], p.rest['hand_' + s]; L = np.linalg.norm(w - e); d = (w - e) / L; arm = W[:, [i for i, b in enumerate(bones) if b.endswith('_' + s) and b.startswith(('lowerarm', 'hand', 'upperarm'))]].sum(1) > .6; t = (v - e) @ d; cut = L * (.36 if s == 'l' else .41); past = arm & (t > cut)
        k = past[f].all(1); keep &= ~k; g = f[keep]; b = np.unique(loops(g)); b = b[arm[b] & (abs(t[b] - cut) < .035)]; v[b] -= np.outer(t[b] - cut, d) * .9
        x = unit(np.cross(d, [0, 0, 1.])); y = np.cross(d, x); r0 = v[b] - e - np.outer((v[b] - e) @ d, d); a0 = np.arctan2(r0 @ y, r0 @ x); r_ = np.linalg.norm(r0, axis=1); A = 40; an = np.arange(A) / A * 2 * np.pi; rad = np.array([np.median(r_[np.argsort(abs((a0 - a + np.pi) % (2 * np.pi) - np.pi))[:6]]) for a in an]); rad = .25 * np.roll(rad, 1) + .5 * rad + .25 * np.roll(rad, -1)
        prof = [(-.046, -.002), (-.044, .0065), (-.034, .0100), (-.020, .0094), (-.017, .0072), (-.014, .0112), (.000, .0128), (.012, .0112), (.017, .0060), (.012, .0010), (-.004, -.0010)]; V, UV = [], []
        for j, (along, out) in enumerate(prof):
            wob = .0024 * np.sin(an * 5 + j * .9 + (s == 'l')) + .0018 * np.sin(an * 9 - j * 1.7); V.append(e + np.outer(cut + along * (1 + .14 * np.sin(an * 2 + 1)) + wob * .8, d) + (np.cos(an)[:, None] * x + np.sin(an)[:, None] * y) * (rad + out * 1.05 + wob)[:, None])
        V = np.vstack(V); F = [[j * A + i, j * A + (i + 1) % A, (j + 1) * A + (i + 1) % A, (j + 1) * A + i] for j in range(len(prof) - 1) for i in range(A)]; F = np.array(F); F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
        n = normals(V, F); out = V - e - np.outer((V - e) @ d, d); 
        if (n * out).sum(1).mean() < 0: F = F[:, ::-1]
        w_ = np.zeros((len(V), len(bones))); bend_ = np.clip(.5 - ((V - e) @ d) / .10, 0, .3); w_[:, bones.index('lowerarm_' + s)] = 1 - bend_; w_[:, bones.index('upperarm_' + s)] = bend_; more.append((V, F, w_))
    f = f[keep]; u, i = np.unique(f, return_inverse=True); f = i.reshape(f.shape); V, F, W_, uv = [v[u]], [f], [W[u]], [q['uv'][keep]]; o = len(u); q['first'] = o
    ref = np.median(q['uv'].reshape(-1, 2), 0)
    for a, b, c in more: V.append(a); F.append(b + o); W_.append(c); uv.append(np.broadcast_to(ref, (len(b), 3, 2))); o += len(a)
    out_ = np.zeros((o, 3)); out_[:len(u)] = q['out'][u] if 'out' in q else 0
    q.update(v=np.vstack(V), f=np.vstack(F), W=np.vstack(W_), uv=np.concatenate(uv)); q['out'] = normals(q['v'], q['f']) if not 'out' in q else np.where(np.linalg.norm(out_, axis=1, keepdims=True) > 0, out_, normals(q['v'], q['f']))


def eased(p, q):
    """Around the armholes the sweater was squeezed under the vest and its folds went through each
    other. There it is ironed, and then lifted off the skin again."""
    v, f = q['v'], q['f']; _, one, inv = np.unique(np.round(v, 5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); g = inv[f]; e = np.unique(np.sort(np.concatenate([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1), axis=0); e = e[e[:, 0] != e[:, 1]]
    from scipy.sparse import coo_matrix
    n = len(one); A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); deg = np.maximum(np.asarray(A.sum(1)).ravel(), 1); u = v[one].copy(); on = np.zeros(n)
    for s in 'lr': j = p.rest['upperarm_' + s]; out = unit(p.rest['lowerarm_' + s] - j); on = np.maximum(on, ramp(np.linalg.norm(u - (j + out * .035 - [0, .015, 0]), axis=1), .135, .075))
    for _ in range(30): u += (A @ u / deg[:, None] - u) * (.6 * on)[:, None]
    body = p.h.v[np.unique(p.lib.faces[p.lib.group == 'body'])]; nb = normals(p.h.v, p.lib.faces[p.lib.group == 'body'])[np.unique(p.lib.faces[p.lib.group == 'body'])]; d, k = cKDTree(body).query(u); high = ((u - body[k]) * nb[k]).sum(1); u += nb[k] * (np.clip(.011 - high, 0, .03) * (on > .02))[:, None]; q['v'] = u[inv]
    if 'out' in q: q['out'] = normals(u, g)[inv]


def sleeveless(p, c):
    """Skin that can show on Tomek: head, neck, the opening of the sweater, and from the rolled sleeves down."""
    n1 = p.rest['neck_01']; keep = (c[:, 1] > n1[1] - .03) & (abs(c[:, 2]) < .085) | (c[:, 0] > n1[0]) & (c[:, 1] > n1[1] - .22) & (abs(c[:, 2]) < .075)
    for s in 'lr': e, w = p.rest['lowerarm_' + s], p.rest['hand_' + s]; keep |= ((c - e) @ unit(w - e) > .02) & (np.linalg.norm(c - w, axis=1) < .30)
    return keep


def closed(p, hi):
    """Three fingers of the right hand close for good, so that the first can move by itself."""
    q = next(q for q in hi if q['name'] == 'skin'); p.pose(arms='behind', legs='firm', rng=np.random.default_rng(3)); bones = p.lib.bones; H = np.linalg.inv(p.M['hand_r']); own = [i for i, b in enumerate(bones) if b.endswith('_r') and b.startswith(('middle', 'ring', 'pinky'))]; w = q['W'][:, own]; on = w.sum(1) > .01
    v = np.c_[q['v'], np.ones(len(q['v']))]; to = np.zeros((len(v), 3)); turn = np.zeros((len(v), 3))
    for j, i in enumerate(own): M = H @ p.M[bones[i]]; to += w[:, j:j + 1] * (v @ M.T)[:, :3]; turn += w[:, j:j + 1] * (q['n'] @ M[:3, :3].T)
    rest_ = 1 - w.sum(1, keepdims=True); q['v'] = np.where(on[:, None], to + rest_ * q['v'], q['v']); q['n'] = np.where(on[:, None], unit_(turn + rest_ * q['n']), q['n'])
    W = q['W'].copy(); W[:, bones.index('hand_r')] += W[:, own].sum(1); W[:, own] = 0; q['W'] = W


unit_ = lambda a: a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-9)


def shapes(p, names, who):
    """All that is worn and all that is skin, as fine as it is made."""
    for q, name in zip(p.parts, names):
        if name == 'vest': opened(p, q)
        if who == 'tomek' and name.startswith('elvs_hooded'): rolled(p, q)
    eye = (p.J('l-eye') + p.J('r-eye')) / 2; q = p.parts[len(p.spec['wear']) - 1]; v = q['v']; r = v - eye
    if who == 'tomek':                                       # twelve hours under a cap: flat on top, a ring where its edge sat
        head = p.h.v[np.unique(p.lib.faces[p.lib.group == 'body'])]; head = head[head[:, 1] > eye[1] - .10]; t_ = cKDTree(head); d_, j_ = t_.query(v, k=3); near_ = head[j_].mean(1); q['v'] = near_ + (v - near_) * (1 - .42 * ramp(r[:, 1], .055, .100))[:, None]; c = eye + [-.085, .02, 0]; d = q['v'] - c; q['v'] = q['v'] - unit_(d * [1, 0, 1]) * (.0045 * np.exp(-((r[:, 1] - .058 - .10 * (r[:, 0] + .08) * 0) / .012) ** 2))[:, None]
        N.beneath(p.parts[names.index('toigo_ankle_boots_male')], p.parts[names.index('mindfront_male_trousers_1')], .005, False)
    elif who == 'philippa':                                  # cropped to a centimetre, so the head has its own shape
        head = p.h.v[np.unique(p.lib.faces[p.lib.group == 'body'])]; head = head[head[:, 1] > eye[1] - .10]; near_ = head[cKDTree(head).query(v, k=4)[1]].mean(1); d = np.linalg.norm(v - near_, axis=1, keepdims=True); q['v'] = near_ + (v - near_) / np.maximum(d, 1e-5) * (.0035 + np.minimum(d, .03) * .16)
    else:                                                    # she cuts it herself: the fringe ends over the brow
        line = .036 + .016 * ramp(r[:, 2] * np.sign(r[r[:, 1] < .01][r[r[:, 1] < .01][:, 0] > 0, 2].mean() if ((r[:, 1] < .01) & (r[:, 0] > 0)).any() else 1), .04, -.05) + .010 * noise(v * [1, 0, 1] * 70, 7) + .006 * noise(v * [1, 0, 1] * 170, 8); on = ramp(r[:, 0], -.030, -.012) * (r[:, 1] < line); q['v'] = v + np.outer(on * (line - r[:, 1]) * .88, [0, 1, 0])
    if 'vest' in names:
        vest = p.parts[names.index('vest')]; hood = p.parts[names.index('elvs_hooded_sweat_jacket1')]; vest['out'] = normals(vest['v'], vest['f']); y = p.rest['neck_01'][1] - .035; keep = hood['v'][:, 1] > y; was = hood['v'].copy(); N.beneath(hood, vest, .010, False); hood['v'][keep] = was[keep]; eased(p, hood)
    hi = []
    for q, name in zip(p.parts, names):
        v, n = N.folded(q) if q['fold'] else (q['v'], normals(q['v'], q['f'])); hi.append(dict(name=name, v=v, n=n, f=q['f'], uv=q['uv'], W=q['W'], tex=q['tex'], alpha=q['alpha'], mask=0., src=q))
    under_ = np.vstack([q['v'] for q in hi if q['name'] in N.STAND or q['name'] in N.TROUSERS or 'boots' in q['name']]); bare = next(q for q in hi if q['name'] == 'skin'); lead = np.array(p.lib.bones)[bare['W'].argmax(1)]
    trunk = np.isin(lead, [b for b in p.lib.bones if b.startswith(('pelvis', 'spine', 'clavicle', 'upperarm', 'thigh', 'calf'))]); d = cKDTree(under_).query(bare['v'])[0]; bare['v'] = bare['v'] - bare['n'] * (.010 * np.clip((.020 - d) / .008, 0, 1) * trunk)[:, None]
    if who in COUNTS: closed(p, hi)
    return hi


def normalmap(closet, name):
    try: d = closet.folder(name)
    except FileNotFoundError: return
    m = next((f for f in os.listdir(d) if f.endswith('.mhmat')), None)
    for line in open(f'{d}/{m}', encoding='utf-8', errors='replace') if m else ():
        a = line.split()
        if len(a) > 1 and a[0] in ('normalmapTexture', 'bumpTexture') and os.path.exists(f'{d}/{os.path.basename(a[1])}') and 'eyebrow' not in a[1]:
            from PIL import Image
            im = Image.open(f'{d}/{os.path.basename(a[1])}').convert('RGB'); im = im.resize((min(2048, im.width), min(2048, im.height)), Image.LANCZOS); t = np.asarray(im).astype('f4') / 255 * 2 - 1; return np.dstack([t, np.ones(t.shape[:2])]).astype('f4')


def clay(who, shop, out, opts):
    """The shapes alone, in one tone, to look at before anything is baked."""
    if 'hair' in opts: WHO[who]['wear'][-1]['name'] = opts['hair']; WHO[who]['wear'][-1].update(dict(style=opts['style']) if 'style' in opts else {})
    p, names, s = person(who, shop); hi = shapes(p, names, who); tiles = []; face = 'face' in opts
    for q, h in zip(p.parts, hi): q.update(v=h['v'], W=h['W'], fold=0., quilt=0.)
    for name in opts.get('pose', 'watch').split(','):
        parts = p.pose(rng=np.random.default_rng(5), **POSES[who][name]); lift = POSES[who][name].get('rise', 0.)
        for q, n_ in zip(parts, names): q['tex'] = q['tex'] * [1, 1, 1, 1]
        C.shade(parts, 24)
        for az in (float(a) for a in opts.get('az', '.5').split(',')):
            if face: e = p.eye; X = unit(np.cross([0, 1., 0], [np.cos(az), 0, np.sin(az)])); mv = X * (e @ X); parts_ = [dict(q, v=q['v'] - mv) for q in parts]; im = C.picture(parts_, az, .03, 420, 460, 1300., -e[1] + .19, ss=2)
            else: im = C.picture(parts, az, .06, 330, 640, 340., -p.floor + .06 + lift, ss=2)
            nn = im[..., 4:7]; sun = np.array([.45, .62, .62]); lit = .30 + .25 * nn[..., 1] + .95 * np.clip(nn @ sun, 0, 1); rgb = im[..., :3] * lit[..., None] * 1.5; tiles.append(srgb(np.where(im[..., 3:4] > .3, rgb, .16)))
    from PIL import Image
    Image.fromarray((np.hstack(tiles) * 255).astype('u1')).save(out)


# Colour, relief and roughness -------------------------------------------------
class Sheet:
    """Every texel knows its place on the body at rest, in metres. `h` is how far it stands out there."""
    def __init__(z, hi, P, Nn, F, part, uv, kind, closet, shop_lib):
        z.hi = hi; H = SIZE; T, B = N.paint(uv, F, SIZE, H); z.y, z.x = np.nonzero(T >= 0); t = z.t = T[z.y, z.x]; b1, b2 = B[z.y, z.x].T.astype(float); b0 = 1 - b1 - b2; f = F[t]
        mix = lambda a: a[f[:, 0]] * b0[:, None] + a[f[:, 1]] * b1[:, None] + a[f[:, 2]] * b2[:, None]
        pos, nor = mix(P), unit_(mix(Nn)); n = len(t); z.rgb = np.zeros((n, 3)); z.a = np.ones(n); z.nor = nor.copy(); z.at = pos.copy(); z.h = np.zeros(n); z.rough = np.full(n, .85); z.part = part[t]; z.tri = np.zeros(n, int); z.w = np.zeros((n, 3)); z.name = np.array([q['name'] for q in hi])[z.part]; z.raw = np.zeros((n, 3))
        for k in np.unique(z.part):
            m = np.nonzero(z.part == k)[0]; q = hi[k]; ray = tracer(q['v'], q['f']); far = np.full(len(m), 9.); tri = np.full(len(m), -1); loc = np.zeros((len(m), 3))
            def nearest(o, d, reach, outward):
                L, r, j = ray.intersects_location(o, d, multiple_hits=outward); dist = np.linalg.norm(L - o[r], axis=1); good = dist < reach
                if outward: good &= (ray.mesh.triangles_cross[j] * nor[m[r]]).sum(1) > 0
                r, j, L, dist = r[good], j[good], L[good], dist[good]; o_ = np.lexsort((dist, r)); r, j, L, dist = r[o_], j[o_], L[o_], dist[o_]; first = np.unique(r, return_index=True)[1]; r, j, L, dist = r[first], j[first], L[first], dist[first]; on = dist < far[r]; r, j, L, dist = r[on], j[on], L[on], dist[on]; far[r] = dist; tri[r] = j; loc[r] = L
            if q['name'] in N.HAIR:
                for sign in (1, -1): nearest(pos[m] + nor[m] * (sign * .0008), nor[m] * -sign, .005, False)
            else: out = .003 if q['name'] in ('skin', 'eyes') else .008; nearest(pos[m] + nor[m] * out, -nor[m], out + (.006 if q['name'] in ('skin', 'eyes') else .012), True)
            lost = tri < 0
            if lost.any(): c = q['v'][q['f']].mean(1); j = cKDTree(c).query(pos[m[lost]])[1]; tri[lost] = j; loc[lost] = c[j]
            g = q['f'][tri]; a, b, c = (q['v'][g[:, i]] for i in range(3)); w = bary(a, b, c, loc); z.tri[m] = tri; z.w[m] = w; z.at[m] = (a * w[:, :1] + b * w[:, 1:2] + c * w[:, 2:]); no = unit_(sum(q['n'][g[:, i]] * w[:, i:i + 1] for i in range(3)))
            tuv = q['uv'][tri]; u = sum(tuv[:, i] * w[:, i:i + 1] for i in range(3)); e = sample(q['tex'], u[:, 0], u[:, 1]); z.rgb[m] = e[:, :3]; z.a[m] = e[:, 3] if q['name'] in N.HAIR else 1; nm = normalmap(closet, q['name']); z.raw[m] = e[:, :3]
            if nm is not None:                               # the folds and seams that came with the garment
                e1, e2 = b - a, c - a; d1, d2 = tuv[:, 1] - tuv[:, 0], tuv[:, 2] - tuv[:, 0]; det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; det = np.where(abs(det) < 1e-14, 1e-14, det)[:, None]; tx = unit_((e1 * d2[:, 1:] - e2 * d1[:, 1:]) / det); ty = unit_((e2 * d1[:, :1] - e1 * d2[:, :1]) / det); s_ = sample(nm, u[:, 0], u[:, 1])[:, :3]; k = {'elvs_hooded_sweat_jacket1': 1.4}.get(q['name'], 1.15); flat = tri >= len(q['f']) if False else np.zeros(len(tri), bool)
                if 'first' in q['src']: flat = (g >= q['src']['first']).any(1)
                b_ = unit_(tx * (s_[:, :1] * k) + ty * (s_[:, 1:2] * k) + no * np.maximum(s_[:, 2:], .2)); no = np.where(flat[:, None], no, b_)
            z.nor[m] = no

    def carry(z, k, a):
        """A number at each point of a piece, brought to its texels."""
        m = z.part == k; g = z.hi[k]['f'][z.tri[m]]; return (np.asarray(a)[g] * z.w[m]).sum(1)

    def grid(z, a, fill=0.):
        g = np.full((SIZE, SIZE) + a.shape[1:], fill, 'f4'); g[z.y, z.x] = a; return g

    def soft(z, a, sigma):
        """The mean of the neighbours on the sheet, nothing from outside of a piece."""
        import cv2
        on = z.grid(np.ones(len(a))); g = z.grid(a) if a.ndim > 1 else z.grid(a[:, None])[..., 0]; w = cv2.GaussianBlur(on, (0, 0), sigma); g = cv2.GaussianBlur(g, (0, 0), sigma); return (g / (w if g.ndim < 3 else w[..., None]) .clip(1e-4))[z.y, z.x]

    def relief(z):
        """Turn the height into slopes, on the surface itself."""
        P, h, on, n = z.grid(z.at), z.grid(z.h), z.grid(np.ones(len(z.h))) > .5, z.grid(z.nor); d = []
        for ax in (1, 0):
            f_, b_ = np.roll(P, -1, ax), np.roll(P, 1, ax); dp = (f_ - b_) / 2; dh = (np.roll(h, -1, ax) - np.roll(h, 1, ax)) / 2; ok = np.roll(on, -1, ax) & np.roll(on, 1, ax) & (np.linalg.norm(dp, axis=2) < .004); d.append((dp * ok[..., None], dh * ok, ok))
        (px, hx, o1), (py, hy, o2) = d; nn = n; a = np.cross(py, nn); b = np.cross(nn, px); det = (px * a).sum(2); g = (a * hx[..., None] + b * hy[..., None]) / np.where(abs(det) < 1e-12, 1e-12, det)[..., None]; g[~(o1 & o2)] = 0; l = np.linalg.norm(g, axis=2, keepdims=True); g *= np.minimum(1, 1.1 / np.maximum(l, 1e-6)); z.nor = unit_((nn - g)[z.y, z.x])

    def sky(z, everything, rays=22, step=3):
        """Light in folds and under a collar, on every ninth texel and softened in between."""
        import cv2
        m = np.nonzero((z.x % step == 0) & (z.y % step == 0))[0]; ao, tot, r = np.zeros(len(m)), 0, np.random.default_rng(6)
        for i in range(rays): d = N.cosine(z.nor[m], r, i, rays); L, j, _ = everything.intersects_location(z.at[m] + z.nor[m] * .003, d, multiple_hits=False); q = np.full(len(m), 9.); q[j] = np.linalg.norm(L - z.at[m][j], axis=1); w = .6 + .4 * d[:, 1]; ao += w * np.clip(q / .13, 0, 1) ** .6; tot = tot + w
        g = np.zeros((SIZE, SIZE), 'f4'); c = g.copy(); g[z.y[m], z.x[m]] = ao / tot; c[z.y[m], z.x[m]] = 1; w = cv2.GaussianBlur(c, (0, 0), 2.6); return (cv2.GaussianBlur(g, (0, 0), 2.6) / np.maximum(w, 1e-4))[z.y, z.x]


def bary(a, b, c, p):
    e0, e1, e2 = b - a, c - a, p - a; d00, d01, d11, d20, d21 = (e0 * e0).sum(1), (e0 * e1).sum(1), (e1 * e1).sum(1), (e2 * e0).sum(1), (e2 * e1).sum(1); den = d00 * d11 - d01 * d01 + 1e-18; w1 = np.clip((d11 * d20 - d01 * d21) / den, 0, 1); w2 = np.clip((d00 * d21 - d01 * d20) / den, 0, 1); return np.stack([1 - w1 - w2, w1, w2], 1)


def lum(a): return a @ C.LUM
def toward(z, m, colour, k): z.rgb[m] = z.rgb[m] * (1 - k[:, None]) + np.asarray(colour) * k[:, None]


def flesh(z, p, hi, who, eye):
    """Skin: lines that are really there, pores, what sun and wind have done, and hair on it."""
    m = np.nonzero(z.name == 'skin')[0]; at = z.at[m]; q = at - eye; head = at[:, 1] > p.rest['neck_01'][1]; old = who == 'hanneke'; L = lum(z.rgb[m]); g = np.zeros(len(z.a)); g[m] = L; fine, wide = z.soft(np.where(z.name == 'skin', g, 0), 1.0)[m], z.soft(np.where(z.name == 'skin', g, 0), 9.)[m]; line = np.clip(fine / np.maximum(wide, 1e-3) - 1, -.5, .25); ll = np.vstack(N.lipline(p)); lip = cKDTree(ll).query(at)[0]; lips = 1 - ramp(lip, .003, .0065)
    face = head * ramp(q[:, 0], -.09, -.04)
    z.h[m] += line * (.0030 if old else .0016) * (1 - lips * .5); z.rgb[m] *= (1 + line * (.9 if old else .5) * face)[:, None]
    z.h[m] += (.000035 * noise(at * 900, 41) + .00003 * noise(at * 1700, 42)) * (1 + face); z.rough[m] = .54 - .08 * near(q, np.array([.02, -.02, 0]), .05) + .05 * noise(at * 160, 43) - .10 * lips
    blood = lambda k, c=(1.05, .74, .66): z.rgb.__setitem__(m, z.rgb[m] * (1 + (np.array(c) - 1) * k[:, None]))
    nose = near(q * [1, 1, 1.1], np.array([.030, -.034, 0]), .024) + .6 * near(q, np.array([.022, -.010, 0]), .016); cheek = near(q * [1, 1.2, 1], np.array([-.004, -.036, .044]), .026) + near(q * [1, 1.2, 1], np.array([-.004, -.036, -.044]), .026); ear = ramp(abs(q[:, 2]), .066, .078) * ramp(q[:, 0], -.045, -.075) * head
    patchy = .75 + .5 * noise(at * 70, 44) + .25 * noise(at * 190, 45); blood(np.clip((nose * 1.0 + cheek * .5 + ear * .65 + .18 * face) * patchy, 0, 1.15) * (1. if who == 'tomek' else .55 if old else .30))
    hand = z.at[m][:, 1] < p.rest['lowerarm_l'][1]; knuckle = sum(near(at, p.J(f'{s}-finger-{i}-{j}'), .010) for s in 'lr' for i in range(1, 6) for j in (1, 2, 3)); blood(np.clip(knuckle * .55, 0, .8) * (~head), (1.02, .78, .72)); z.h[m] += (~head) * .00012 * np.maximum(0, knuckle) * noise(at * [500, 900, 500], 46)
    # Under a brow and between lids: a shade warmer and darker, or the eyes float.
    lid = sum(near(q * [1, 1.6, 1], (p.J(f'{s}-eye') - eye) + [.012, 0, 0], .016) for s in 'lr'); z.rgb[m] *= (1 - np.clip(lid, 0, 1)[:, None] * [.10, .20, .20])
    # Hands that are out in every weather, with the yard in every line of them.
    z.rgb[m] *= np.where(head[:, None], 1, [.80, .66, .55] if who == 'tomek' else [.90, .79, .70] if old else [.97, .95, .93]); dirt(z, m, (~head) * (.30 if who == 'tomek' else .16 if old else 0.) * (.35 + knuckle), 0x4d3a2a, 62)
    if who == 'tomek':
        # Three days: short hairs that lie downwards, thick on chin and lip, thin on the cheek. The skin under them is a little grey.
        y = q[:, 1]; side = abs(q[:, 2]); edge = -.052 - .020 * ramp(side, .058, .030) + .004 * noise(at * 120, 47); beard = ramp(y, edge + .012, edge - .010) * ramp(y, -.158, -.128) * ramp(q[:, 0], -.085, -.060); moust = np.exp(-((y + .062) / .0085) ** 2) * ramp(side, .034, .024) * ramp(q[:, 0], -.01, .01); beard = np.clip(np.maximum(beard * (.72 + .28 * ramp(side, .055, .03)), moust), 0, 1) * (1 - lips) * head * (1 - .5 * near(q, np.array([.01, -.083, 0]), .007))
        st = noise(at * [1050, 420, 1050], 48) + .7 * noise(at * [1900, 700, 1900], 49); hair_ = ramp(st, .12, .55); toward(z, m, hexa(0x8d7460), beard * .30); toward(z, m, hexa(0x4e3b29), beard * hair_ * .62); z.h[m] += beard * hair_ * .00022; z.rough[m] += beard * .16
    else:
        was = z.rgb[m].copy(), z.h[m].copy()
        # Fifty summers: brown spots at temples and on the hands, fine crossing lines on cheek and neck.
        sp = ramp(noise(at * 95, 51) + .5 * noise(at * 240, 52), .62, .92) * (.9 * ramp(abs(q[:, 2]), .030, .055) * head + .8 * (~head)); toward(z, m, z.rgb[m] * [.66, .52, .42], np.clip(sp * .55, 0, 1)); cross_ = np.abs(noise(at * [240, 330, 240] + noise(at * 60, 53)[:, None] * 2, 54)); z.h[m] -= .00011 * ramp(.16 - cross_, 0, .16) * ramp(abs(q[:, 2]), .018, .05) * head
        # Crow's feet, the furrows from nose to mouth, lines over the lip and across the brow.
        for s in (-1, 1):
            c = np.array([.006, .0, s * .047]); d = q - c; r = np.hypot(d[:, 1], (d[:, 2] * s) - (d[:, 0]) * .8); a = np.arctan2(d[:, 1], (d[:, 2] * s) - d[:, 0] * .8)
            for i, a0 in enumerate((-.75, -.38, -.05, .30, .62)): w = np.exp(-((a - a0 - .12 * np.sin(r * 160 + i)) * r / .0011) ** 2) * ramp(r, .004, .010) * ramp(r, .034 - .003 * i, .018) * (np.sign(d[:, 2]) == s) * (q[:, 0] < .02) * head; z.h[m] -= .00042 * w; z.rgb[m] *= (1 - .20 * w)[:, None]
        for i, yy in enumerate((.046, .055, .065)): w = np.exp(-((q[:, 1] - yy - .003 * np.cos(q[:, 2] * 70 + i) - .0015 * noise(at * 50, 55 + i)) / .0012) ** 2) * ramp(abs(q[:, 2]), .042, .025) * ramp(q[:, 0], .0, .02) * (.7 + .3 * noise(at * 60, 58 + i)); z.h[m] -= .00030 * w; z.rgb[m] *= (1 - .13 * w)[:, None]
        w = ramp(np.cos(q[:, 2] * 1900 + 1.5 * noise(at * 200, 61)), .72, 1.) * np.exp(-((q[:, 1] + .066) / .007) ** 2) * ramp(abs(q[:, 2]), .026, .016) * ramp(q[:, 0], .0, .02) * (1 - lips); z.h[m] -= .00016 * w
        if not old: z.rgb[m] = was[0] + (z.rgb[m] - was[0]) * .35; z.h[m] = was[1] + (z.h[m] - was[1]) * .55
    # Brows and lashes, drawn on the skin beneath them with their own hairs.
    up = head
    for brow in (b for b in hi if b['alpha']):
        nr = m[(np.linalg.norm(q, axis=1) < .11) & up]; rb = tracer(brow['v'], brow['f']); o = z.at[nr] + z.nor[nr] * .012; L_, r, j = rb.intersects_location(o, -z.nor[nr], multiple_hits=False); ok = np.linalg.norm(L_ - o[r], axis=1) < .017; r, j, L_ = r[ok], j[ok], L_[ok]; g_ = brow['f'][j]; w = bary(*(brow['v'][g_[:, i]] for i in range(3)), L_); tuv = brow['uv'][j]; u = sum(tuv[:, i] * w[:, i:i + 1] for i in range(3)); e = sample(brow['tex'], u[:, 0], u[:, 1]); a = np.clip(e[:, 3] * (1.15 if brow['name'] != 'brow' or not old else .62), 0, .92)[:, None]; tint = e[:, :3] * (.62 if who == 'tomek' else .55 if old else .20); z.rgb[nr[r]] = z.rgb[nr[r]] * (1 - a) + (tint + z.rgb[nr[r]] * .10) * a; z.h[nr[r]] += .00035 * a[:, 0]; z.rough[nr[r]] = .62


def scalp(z, p, hi, who, eye, hue):
    """Skin under hair has its colour. Hair itself: locks, strands, and what the sun has bleached."""
    m = np.nonzero(z.name == 'skin')[0]; hair = next(b for b in hi if b['name'] in N.HAIR); sk = m[z.at[m][:, 1] > p.rest['neck_01'][1]]; rh = tracer(hair['v'], hair['f']); L, r, j = rh.intersects_location(z.at[sk] + z.nor[sk] * .0005, z.nor[sk], multiple_hits=False); g = hair['f'][j]; w = bary(*(hair['v'][g[:, i]] for i in range(3)), L); tuv = hair['uv'][j]; u = sum(tuv[:, i] * w[:, i:i + 1] for i in range(3)); thick = sample(hair['tex'], u[:, 0], u[:, 1])[:, 3] > .3; r, L = r[thick], L[thick]; d = np.full(len(sk), 1.); d[r] = np.linalg.norm(L - z.at[sk][r], axis=1); k = np.clip((.030 - d) / .014, 0, 1) * .85 * (1 - N.window(z.at[sk], eye)); toward(z, sk, hue * .5, k); z.rough[sk] = np.where(k > .5, .7, z.rough[sk])
    m = np.nonzero(np.isin(z.name, list(N.HAIR)))[0]; at = z.at[m] - (eye + [-.085, .02, 0]); y = lum(z.rgb[m]); y = y / np.percentile(y, 60); a = np.arctan2(at[:, 2], at[:, 0]); strand = noise(np.stack([np.cos(a) * 95, np.sin(a) * 95, at[:, 1] * 34], 1), 21) + .7 * noise(np.stack([np.cos(a) * 210, np.sin(a) * 210, at[:, 1] * 60], 1), 22); lock = noise(np.stack([np.cos(a) * 24, np.sin(a) * 24, at[:, 1] * 12], 1), 23); top = ramp(at[:, 1], .02, .09)
    if who == 'philippa': strand, lock = 1.1 * noise(at * 430, 21) + .7 * noise(at * 900, 22), .5 * noise(at * 60, 23)      # coils, no strands
    base = hue * (np.clip(y, .62, 1.4) ** .8)[:, None]; grey = np.array(hexa(dict(hanneke=0x8f8b84, philippa=0x7c7974, tomek=0x54432f)[who])); z.rgb[m] = base * (1 + .20 * strand + .10 * lock)[:, None]; toward(z, m, grey, np.clip(.30 * ramp(lock, .1, .7) + .22 * (1 - ramp(at[:, 1], -.10, .02)), 0, .8)); z.rgb[m] *= (1 + .14 * top)[:, None]; z.h[m] += .00042 * strand + .0007 * lock; z.rough[m] = .55


def dirt(z, m, amount, colour, seed): toward(z, m, hexa(colour), np.clip(amount * (.55 + .6 * noise(z.at[m] * 38, seed) + .4 * noise(z.at[m] * 130, seed + 1)), 0, .9))


def worn_tomek(z, p, hi, names):
    fl = p.floor; at_ = z.at
    # The sweater: grey marl, washed a hundred times.
    k = names.index('elvs_hooded_sweat_jacket1'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .55, 1.35); marl = .10 * noise(at * [620, 300, 620], 71) + .08 * noise(at * 1100, 72); z.rgb[m] = hexa(0x7d7c7b) * (y ** .55 * (1 + marl) * (1 + .07 * noise(at * 26, 73)))[:, None]; z.h[m] += .00012 * noise(at * [700, 380, 700], 74) + .0011 * noise(at * [38, 74, 38], 75); z.rough[m] = .95
    cuff = sum(near(at, p.rest['lowerarm_' + s] + (p.rest['hand_' + s] - p.rest['lowerarm_' + s]) * .38, .075) for s in 'lr'); rib = np.sin(np.arctan2(at[:, 2], at[:, 0]) * 190) * ramp(at[:, 1], at[:, 1].min() + .055, at[:, 1].min() + .050); z.h[m] += .0005 * rib; z.rgb[m] *= (1 + .10 * rib)[:, None]; dirt(z, m, .22 * cuff + .25 * ramp(at[:, 1], .10, -.02) * ramp(at[:, 0], .0, .1), 0x4a3f31, 76)
    # The vest: nylon gone pale on every ridge, dark in the stitches, a zip along both edges.
    k = names.index('vest'); q = hi[k]['src']; m = np.nonzero(z.part == k)[0]; at = at_[m]; band, d = z.carry(k, q['band']), z.carry(k, q['edge']); pale = ramp(band, .72, 1.) * (.45 + .5 * noise(at * 24, 81)); z.rgb[m] = np.array(hexa(0x70291a)); toward(z, m, hexa(0x99583f), np.clip(pale * .55, 0, .7)); z.rgb[m] *= (.62 + .38 * ramp(band, .05, .45))[:, None]; crease = noise(at * [95, 60, 95] + noise(at * 30, 82)[:, None] * 1.5, 83); z.h[m] += .0014 * crease * (1.25 - band) + .0004 * noise(at * 210, 84); z.rough[m] = .62 + .12 * noise(at * 40, 85)
    stitch = (band < .16) * ramp(np.sin((at[:, 0] - at[:, 2]) * 1050), .0, .5); toward(z, m, hexa(0x4a1c10), stitch * .7); front = (at[:, 0] > .03) & (abs(at[:, 2]) < .13) & (d < .012); tape = front * ramp(d, .012, .009); toward(z, m, hexa(0x2a2624), tape); teeth = tape * (abs(d - .0035) < .0022) * (np.sin(at[:, 1] * 1900) > -.2); toward(z, m, hexa(0x8d8a80), teeth); z.h[m] += .0007 * teeth; z.rough[m] = np.where(teeth > .5, .4, z.rough[m]); dirt(z, m, .32 * ramp(noise(at * 15, 86), .15, .7) + .25 * ramp(at[:, 1], .14, .0), 0x3b2a20, 87)
    # Work trousers, once dark blue.
    k = names.index('mindfront_male_trousers_1'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .3, 1.9); knee = sum(near(at * [1, .8, 1], p.rest['calf_' + s] * [1, .8, 1] + [.05, .01, 0], .085) for s in 'lr'); z.rgb[m] = hexa(0x363d49) * (y ** .8)[:, None]; toward(z, m, hexa(0x6d7a8a), np.clip(.55 * knee * (.7 + .5 * noise(at * 40, 91)) + .16 * ramp(y, 1.1, 1.6), 0, .7)); z.h[m] += .00010 * noise(at * [900, 500, 900], 92); z.rough[m] = .92; dirt(z, m, .75 * ramp(at[:, 1], fl + .26, fl + .06) + .22 * knee, 0x6e5a41, 93)
    k = names.index('toigo_ankle_boots_male'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .3, 1.6); z.rgb[m] = hexa(0x4a3120) * (y ** .8)[:, None]; z.h[m] += .0003 * noise(at * 150, 95) + .0006 * noise(at * [60, 160, 60], 96) * near(at[:, 1:2], np.array([fl + .07]), .03); z.rough[m] = .62; dirt(z, m, .25 + .7 * ramp(at[:, 1], fl + .075, fl + .015), 0x8a7455, 97); z.rough[m] = np.where(at[:, 1] < fl + .05, .92, z.rough[m])


def scarf(z, p, everything, hi, lower):
    """Dark blue silk, twice around the neck and knotted at the side: narrow folds, a soft shine."""
    x0, w, h, y0 = 672, 236, STRIP - 6, z.y0; yy, xx = np.mgrid[0:h, 0:w]; c = np.ones((h, w, 3)) * hexa(0x111c3c); dots = (np.hypot((xx % 24) - 12, (yy % 24) - 12) < 1.5) | (np.hypot(((xx + 12) % 24) - 12, ((yy + 12) % 24) - 12) < 1.5); c[dots] = hexa(0x8f8468); z.spot(x0, y0, w, h, hexa(0x14224a), .34); z.c[y0:y0 + h, x0:x0 + w, :3] = srgb(c)
    n1, hd = p.rest['neck_01'], p.J('head') if hasattr(p, 'J') else p.rest['head']; wt = np.zeros(26); wt[BONES.index('neck_01')] = .45; wt[BONES.index('spine_03')] = .55; A, B = 42, 11; an = np.arange(A) / A * 2 * np.pi; V, UV, WW = [], [], []
    axis_ = lambda t: n1 + (hd - n1) * (t * .62) + np.array([.004, -.012, 0])
    for j in range(B):
        t = j / (B - 1); c0 = axis_(t); d = np.stack([np.cos(an), np.zeros(A), np.sin(an)], 1); o = np.repeat(c0[None], A, 0); o[:, 1] += .010 * np.cos(an) * -1 - .020 * np.clip(np.cos(an), 0, 1) * (1 - t); L, r, _ = everything.intersects_location(o + d * .16, -d, multiple_hits=False); rad = np.full(A, .066); rad[r] = np.clip(np.linalg.norm(L - o[r], axis=1), .050, .098); rad = np.minimum(rad, .098)
        for _ in range(3): rad = .25 * np.roll(rad, 1) + .5 * rad + .25 * np.roll(rad, -1)
        fold = .0050 * np.sin(j * 1.55 + 1.2 * np.sin(an * 2 + .4) + an) + .0030 * np.sin(j * 2.9 + an * 3); puff = .010 * np.sin(np.pi * np.clip(t, .02, .98)) ** .6; V.append(o + d * (rad + .004 + puff + fold)[:, None]); UV.append(np.stack([x0 + 4 + (w - 8) * abs(np.arange(A) / A * 2 - 1), np.full(A, y0 + 3 + (h - 6) * t)], 1)); WW.append(np.repeat(((1 - t) * np.eye(26)[BONES.index('spine_03')] + t * np.eye(26)[BONES.index('neck_01')])[None], A, 0))
    V = np.vstack(V); F = np.array([[j * A + i, j * A + (i + 1) % A, (j + 1) * A + (i + 1) % A, (j + 1) * A + i] for j in range(B - 1) for i in range(A)]); F = np.concatenate([F[:, [0, 2, 1]], F[:, [0, 3, 2]]]); n = normals(V, F); out = V - V.mean(0)
    if (n * out).sum(1).mean() < 0: F = F[:, ::-1]; n = -n
    z.add(V, F, np.vstack(UV), np.vstack(WW), CLOTH, n=n)
    # The knot, and two ends that lie on the coat.
    k0 = V[np.argmin(((V - (n1 + [.10, -.012, -.030])) ** 2).sum(1))]; K = pipe([k0 + [.000, .016, .002], k0 + [.010, .006, 0], k0 + [.012, -.006, -.002], k0 + [.004, -.018, -.003]], .0135, 9); z.add(*K, [x0 + 40, y0 + 60], 'spine_03', CLOTH)
    for tail, (dz, L0) in enumerate(((-.016, .15), (.022, .115))):
        P, uv = [], []; x_ = k0[0]
        for a in range(11):
            t = a / 10; y = k0[1] - .012 - L0 * t; mid = k0[2] + dz * (1.2 * t + .2 * np.sin(t * 5)); half = .008 + .021 * t
            for b in range(5):
                u = b / 4 * 2 - 1; q = np.array([1., y, mid + half * u]); L, r, _ = everything.intersects_location(q[None], np.array([[-1., 0, 0]]), multiple_hits=False); x = L[0][0] if len(L) else x_; P.append([x + .006 + .004 * np.cos(u * 4 + t * 3 + tail) + .004 * (1 - t), y - .010 * abs(u) * t, q[2]]); uv.append([x0 + 6 + 90 * (u + 1) + 30 * tail, y0 + 4 + (h - 10) * t])
        F = np.array([[a * 5 + b, a * 5 + b + 1, (a + 1) * 5 + b + 1, (a + 1) * 5 + b] for a in range(10) for b in range(4)]); F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); P = np.array(P); n = normals(P, F)
        if n[:, 0].mean() < 0: F = F[:, ::-1]; n = -n
        z.add(P, F, uv, 'spine_03', CLOTH, n=n)


def studs(z, p):
    gold = z.ink(0xc99a3c, .22); v = p.h.v[np.unique(p.lib.faces[p.lib.group == 'body'])]; eye = (p.J('l-eye') + p.J('r-eye')) / 2; e = v[(v[:, 1] > eye[1] - .075) & (v[:, 1] < eye[1] + .03) & (v[:, 0] < eye[0] - .05)]
    for s in (-1, 1):
        ear = e[e[:, 2] * s > (e[:, 2] * s).max() - .016]; low = ear[ear[:, 1] < ear[:, 1].min() + .010].mean(0); c = low + [.003, .002, s * .0035]; a = np.arange(8) / 8 * 2 * np.pi; V = np.vstack([c + [0, 0, s * .0025], c + np.stack([np.cos(a) * .0032, np.sin(a) * .0032, 0 * a], 1)]); F = np.array([[0, 1 + i, 1 + (i + 1) % 8] for i in range(8)]); z.add(V, F if s > 0 else F[:, ::-1], gold, 'head', THING, thing=9)


def sheet(z, p):
    """The start list, folded once, with a thumb on it."""
    x = z.next; w, h = 70, STRIP - 6; z.next += w + 4; z.spot(x, z.y0, w, h, hexa(0xd9d5c8), .85); yy = np.arange(h)[:, None]; xx = np.arange(w)[None]; g = np.random.default_rng(4).random((h, w)); ink_ = ((yy % 7) < 2) & (yy > 12) & (yy < h - 6) & (xx > 6) & (xx < 14 + 44 * np.random.default_rng(8).random((h, 1)).repeat(7, 0)[:h]) & (g > .25); z.c[z.y0:z.y0 + h, x:x + w, :3][ink_] = srgb(hexa(0x55524c))
    a, b = p.rest['hand_r'], p.rest['middle_01_r']; d = unit(b - a); th = unit(p.rest['thumb_02_r'] - a); side = unit(th - d * (th @ d)); face = np.cross(d, side); c = b + d * .035 - face * .0; P, uv = [], []
    for j, v_ in enumerate((-1, 0, 1)):
        for i, u in enumerate((-1, -.33, .33, 1)): P.append(c + d * v_ * .105 + side * u * .052 + face * (.006 * np.cos(u * 2) + .010 * (v_ == 0))); uv.append([x + 1 + (w - 2) * (u + 1) / 2, z.y0 + 1 + (h - 2) * (1 - (v_ + 1) / 2)])
    F = np.array([[j * 4 + i, j * 4 + i + 1, j * 4 + i + 5, j * 4 + i + 4] for j in range(2) for i in range(3)]); F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); z.add(np.array(P), F, uv, 'hand_r', THING)


def worn_philippa(z, p, hi, names):
    fl = p.floor; at_ = z.at
    # Camel hair: a nap that lies downwards, brushed lighter on every ridge.
    k = names.index('mindfront_cardigan_long_open_front'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .6, 1.3); nap = .06 * noise(at * [900, 260, 900], 131) + .05 * noise(at * [380, 120, 380], 132); z.rgb[m] = hexa(0x86633f) * (y ** .4 * (1 + nap + .07 * noise(at * 11, 133)))[:, None]; z.h[m] += .00010 * noise(at * [900, 260, 900], 131) + .0006 * noise(at * [26, 12, 26], 134); z.rough[m] = .97
    k = names.index('janexx_old_female_sweater'); m = np.nonzero(z.part == k)[0]; at = at_[m]; rib = np.sin(np.arctan2(at[:, 2], at[:, 0]) * 210); z.rgb[m] = hexa(0xb3a992) * (1 + .06 * rib + .05 * noise(at * 500, 135))[:, None]; z.h[m] += .0004 * rib; z.rough[m] = .95
    k = names.index('punkduck_female_tight_jeans'); m = np.nonzero(z.part == k)[0]; at = at_[m]; z.rgb[m] = hexa(0x1a1b20) * (1 + .10 * noise(at * [700, 420, 700], 136) + .06 * noise(at * 20, 137))[:, None]; z.h[m] += .0009 * noise(at * [44, 80, 44], 138); z.rough[m] = .93
    k = names.index('toigo_ankle_boots_male'); m = np.nonzero(z.part == k)[0]; at = at_[m]; z.rgb[m] = hexa(0x0f0e0f) * (1 + .15 * noise(at * 90, 139))[:, None]; z.h[m] += .0002 * noise(at * [60, 160, 60], 140); z.rough[m] = np.where(at[:, 1] < fl + .03, .9, .30)


def worn_hanneke(z, p, hi, names):
    fl = p.floor; at_ = z.at; n1 = p.rest['neck_01']
    k = names.index('male_casualsuit05'); m = np.nonzero(z.part == k)[0]; at = at_[m]; raw = z.raw[m]; y = lum(raw); red = raw[:, 0] / np.maximum(raw[:, 1], 1e-3)
    # Which sheet is the shirt: its islands are the ones with red threads in the picture they came with.
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    f = hi[k]['f']; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); nn = len(hi[k]['v']); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (nn, nn))); own = lab[f[z.tri[m], 0]]; share = np.bincount(own, red > 1.6, lab.max() + 1) / np.maximum(np.bincount(own, minlength=lab.max() + 1), 1); shirt = share[own] > .06; print('  shirt', shirt.mean().round(3), 'of the jacket', len(share), 'sheets')
    y = np.clip(y / np.percentile(y[~shirt], 60), .35, 1.7); coat = ~shirt; big = noise(at * 13, 101); z.rgb[m] = hexa(0x262c1e) * (y ** .9 * (1 + .12 * big + .07 * noise(at * 55, 102)))[:, None]
    elbow = sum(near(at * [1, .75, 1], p.rest['lowerarm_' + s] * [1, .75, 1] + [-.045, -.005, 0], .062) for s in 'lr'); cuff = sum(near(at, p.rest['hand_' + s], .055) for s in 'lr'); hem = ramp(at[:, 1], at[:, 1].min() + .035, at[:, 1].min()); g = np.zeros(len(z.a)); g[m] = y; ridge = ramp(g[m] / np.maximum(z.soft(g, 5.)[m], .05), 1.04, 1.30); wear = np.clip(1.05 * elbow * (.75 + .5 * noise(at * 45, 103)) + .40 * cuff * (.5 + noise(at * 60, 104)) + .45 * hem * (.5 + noise(at * 40, 105)) + .28 * ridge, 0, .92) * coat
    toward(z, m, hexa(0x82805f), wear * .85); fold_ = noise(at * [60, 95, 60] + noise(at * 22, 106)[:, None] * 1.8, 107); z.h[m] += coat * (.0009 * fold_ + .00012 * noise(at * 500, 108)); line = ramp(.10 - abs(fold_), 0, .10) * coat * ramp(noise(at * 17, 109), .0, .5); toward(z, m, hexa(0x5d6247), line * .35); z.rough[m] = np.where(coat, .50 + .34 * wear + .10 * big, .9)
    c = coat & (at[:, 1] > n1[1] - .055) & (np.linalg.norm((at - n1) * [1, .7, 1], axis=1) < .105); rib = np.sin(np.arctan2(at[:, 2], at[:, 0] + .02) * 150); cc = c * 1.; toward(z, m, hexa(0x3d2918), cc); z.rgb[m] *= (1 + .16 * rib * cc)[:, None]; z.h[m] += .0005 * rib * cc; z.rough[m] = np.where(c, .95, z.rough[m]); dirt(z, m, .30 * ramp(noise(at * 9, 110), .2, .8) * coat, 0x3a3327, 111)
    # A shirt with a thin check, the collar gone soft.
    t = shirt * 1.; a = np.arctan2(at[:, 2], at[:, 0] + .03) * .12; toward(z, m, hexa(0xc9c2ae), t); ln = lambda v, w, o: ramp(np.cos((v / w + o) * 2 * np.pi), .72, .90); toward(z, m, hexa(0x5a6b52), t * .55 * np.maximum(ln(at[:, 1], .022, 0), ln(a, .022, 0))); toward(z, m, hexa(0x8a4a35), t * .45 * np.maximum(ln(at[:, 1], .022, .5), ln(a, .022, .5)))
    k = names.index('punkduck_female_tight_jeans'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .6, 1.4); seat = sum(near(at, p.rest['calf_' + s] + [.02, .05, (-1 if s == 'r' else 1) * .05], .085) for s in 'lr'); z.rgb[m] = hexa(0x8a7a60) * (y ** .5 * (1 + .06 * noise(at * 30, 121)))[:, None]; toward(z, m, hexa(0x6d5b43), np.clip(seat, 0, 1) * .5); z.h[m] += .0009 * noise(at * [44, 90, 44], 122) + .00012 * noise(at * [900, 300, 900], 123); z.rough[m] = .93
    k = names.index('punkduck_riding_boots'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .5, 1.5); ank = np.exp(-((at[:, 1] - fl - .115) / .055) ** 2); cr = noise(at * [40, 120, 40] + noise(at * 18, 131)[:, None], 132); z.rgb[m] = hexa(0x4b2c1a) * (y ** .4 * (1 + .14 * noise(at * 20, 133)))[:, None]; toward(z, m, hexa(0x8a6242), np.clip(.35 * ramp(cr, .2, .8) * ank + .25 * ramp(noise(at * 33, 134), .3, .8), 0, .6)); z.h[m] += .0022 * cr * ank + .0004 * noise(at * 190, 135); z.rough[m] = .47 + .12 * noise(at * 25, 136); dirt(z, m, .85 * ramp(at[:, 1], fl + .10, fl + .015) + .10, 0x6d5a42, 137); z.rough[m] = np.where(at[:, 1] < fl + .06, .85, z.rough[m])



# Things of their own ----------------------------------------------------------
class Extra:
    def __init__(z, A, colour, slope, top): z.A, z.c, z.s, z.y0, z.next = A, colour, slope, top + 3, 920
    def ink(z, c, rough=.6, w=10):
        """A plain colour on the strip at the lower edge."""
        x = z.next; z.next += w + 4; z.spot(x - 2, z.y0 - 2, w + 4, STRIP - 4, hexa(c) if isinstance(c, int) else c, rough); return [x + w / 2, z.y0 + 40]
    def spot(z, x, y, w, h, c, rough=.6, a=1.): z.c[y:y + h, x:x + w, :3] = srgb(np.asarray(c, float)); z.c[y:y + h, x:x + w, 3] = a; z.s[y:y + h, x:x + w, :3] = .5; z.s[y:y + h, x:x + w, 3] = rough
    def add(z, P, F, uv, W, kind, n=None, thing=0, M=None):
        P, F = np.asarray(P, float), np.asarray(F); uv = np.broadcast_to(np.asarray(uv, float), (len(P), 2)); A = z.A
        if isinstance(W, str): b = W; W = np.zeros((len(P), 26)); W[:, BONES.index(b)] = 1
        for k, v in (('P', P), ('F', F), ('uv', uv), ('W', W), ('kind', np.full(len(P), kind)), ('thing', np.full(len(P), thing)), ('N', normals(P, F) if n is None else np.broadcast_to(n, P.shape)), ('M', np.zeros((len(P), 6, 3)) if M is None else M)): A[k].append(v)


def pipe(path, r, n=5, closed_=False):
    """A cord or a wire along points."""
    path = np.asarray(path, float); d = np.roll(path, -1, 0) - np.roll(path, 1, 0)
    if not closed_: d[0], d[-1] = path[1] - path[0], path[-1] - path[-2]
    d = unit_(d); x = np.cross(d, [.31, .2, .93]); x = unit_(x); y = np.cross(d, x); a = np.arange(n) / n * 2 * np.pi; V = (path[:, None] + r * (np.cos(a)[None, :, None] * x[:, None] + np.sin(a)[None, :, None] * y[:, None])).reshape(-1, 3); L = len(path); F = []
    for i in range(L if closed_ else L - 1):
        for j in range(n): a_, b, c, e = i * n + j, i * n + (j + 1) % n, (i + 1) % L * n + (j + 1) % n, (i + 1) % L * n + j; F += [[a_, b, c], [a_, c, e]]
    return V, np.array(F)[:, ::-1]


def mouth(z, p, who, moves):
    """Teeth above, dark below, behind the lips. Tomek lost the corner of one to a pony."""
    y0, W, H = z.y0, 196, STRIP - 6; yy, xx = np.mgrid[0:H, 0:W]; u = (xx + .5) / W * 2 - 1; img = np.ones((H, W, 3)) * hexa(0x2a0d0c); teeth = 9; t = (np.sign(u) * abs(u) ** .85) * teeth / 2 + .5 * (teeth % 2 == 0); cell = np.floor(t + .5); f = t + .5 - cell; tall = 46 - 7 * abs(cell) * (abs(cell) < 3) + 0 * f; tall = tall - 5 * (abs(f - .5) * 2) ** 3
    if who == 'tomek': tall = tall - np.where(cell == 1, 17 * np.clip((f - .45) / .4, 0, 1), 0)
    on = (yy < tall) & (abs(f - .5) < .46); ivory = np.array([.27, .23, .17]) if who == 'tomek' else np.array([.21, .17, .12]); img = np.where(on[..., None], ivory * (1 - .10 * abs(cell))[..., None] * (.72 + .28 * np.clip(yy / 26, 0, 1))[..., None], img); img = np.where(((yy > 78) & (abs(u) < .75))[..., None], hexa(0x6a2a28), img); z.c[y0:y0 + H, 0:W, :3] = srgb(img); z.c[y0:y0 + H, 0:W, 3] = 1; z.s[y0:y0 + H, 0:W, :3] = .5; z.s[y0:y0 + H, 0:W, 3] = .28
    ul, ll = N.lipline(p); m = (ul.mean(0) + ll.mean(0)) / 2; front = max(ul[:, 0].max(), ll[:, 0].max()); wide = np.percentile(abs(np.vstack([ul, ll])[:, 2] - m[2]), 95) * .80; lib = p.h.lib; own = np.unique(lib.faces[lib.group == 'body']); q = own[np.argsort(np.linalg.norm(p.h.v[own] - ll.mean(0), axis=1))[:14]]; drop = moves[:, q].mean(1); P, uv, F, M = [], [], [], []
    for r, (dy, deep, k) in enumerate(((.011, .0180, 0.), (-.0015, .0180, 0.), (-.006, .0200, 1.))):
        for zz in np.linspace(-1, 1, 9): P.append([front - deep - .026 * zz * zz, m[1] + dy - (.0030 * (1 - zz * zz) if r == 1 else 0), m[2] + zz * wide]); uv.append([3 + 190 * (zz + 1) / 2, y0 + (1, 48, H - 3)[r]]); M.append(drop * k)
    for r in range(2):
        for c in range(8): a = r * 9 + c; F += [[a, a + 1, a + 10], [a, a + 10, a + 9]]
    z.add(P, F, uv, 'head', EYE, n=[1, 0, 0], M=np.array(M))


def lashes(z, hi, moves, own_all, lower, dye_):
    q = next(b for b in hi if b['name'] == 'lash'); x0, w, h = 204, 224, STRIP - 6; t = q['tex']; from PIL import Image; a = np.asarray(Image.fromarray((np.clip(t[..., 3], 0, 1) * 255).astype('u1')).resize((w, h), Image.LANCZOS)) / 255.; z.spot(x0, z.y0, w, h, dye_, .5); z.c[z.y0:z.y0 + h, x0:x0 + w, 3] = np.clip(a * 1.25, 0, 1); f = q['f']; tuv = q['uv'].reshape(-1, 2); P = q['v'][f].reshape(-1, 3); F = np.arange(len(P)).reshape(-1, 3); W = q['W'][f.ravel()] @ lower.T
    j = cKDTree(z.body).query(P)[1]; z.add(P, F, np.stack([x0 + (tuv[:, 0] % 1.0001) * w, z.y0 + (1 - tuv[:, 1] % 1.0001) * h], 1), W, HAIRY, n=np.repeat(unit_(np.cross(P[1::3] - P[0::3], P[2::3] - P[0::3])), 3, 0), thing=9, M=moves[:, j].transpose(1, 0, 2))


def locks(z, q, hue, eye, seed, n, reach, wide, lower, lift=(.0035, .006)):
    """Strands in flat bundles, laid on the wig along the way it was combed."""
    y0, r = z.y0, np.random.default_rng(700 + seed); h = STRIP - 6
    for k in range(4):                                       # four pictures of a bundle
        x0 = 436 + k * 58; yy, xx = np.mgrid[0:h, 0:56]; a = np.zeros((h, 56)); shade = np.ones((h, 56))
        for i in range(13):
            c = 3 + 50 * r.random(); bend_ = (r.random() - .5) * 12; end = .55 + .45 * r.random(); t = yy / h; mid = c + bend_ * t * t + 1.2 * np.sin(t * 5 + i); w = (1.7 + 1.0 * r.random()) * np.clip((end - t) / .35, 0, 1) ** .7; on = np.clip(w - abs(xx - mid) + .5, 0, 1); b = .72 + .55 * r.random(); shade = np.where(on > a, b, shade); a = np.maximum(a, on)
        z.spot(x0, y0, 56, h, hue, .50); z.c[y0:y0 + h, x0:x0 + 56, :3] = srgb(hue * shade[..., None] * (.80 + .3 * (yy / h))[..., None]); z.c[y0:y0 + h, x0:x0 + 56, 3] = a
    v = q['v']; c = eye + [-.085, .02, 0]; d = v - c; out = unit_(d); ray = tracer(v, q['f']); tri = r.choice(len(q['f']), n * 5); w = r.dirichlet([1, 1, 1], len(tri)); p = (v[q['f'][tri]] * w[..., None]).sum(1); nn = unit_((q['n'][q['f'][tri]] * w[..., None]).sum(1)); nn *= np.sign((nn * (p - c)).sum(1))[:, None]; free = ~ray.intersects_any(p + nn * .002, nn); face = (p[:, 0] > eye[0] - .028) & (p[:, 1] < eye[1] + .060); ok = np.nonzero(free & ~face)[0][:n]; p, nn = p[ok], nn[ok]
    crown = c + [-.035, .115, .012]; flow = (p - crown) * [1.15, .5, 1] / .10 + [0, -.75, 0] + r.normal(0, .22, p.shape); flow -= nn * (flow * nn).sum(1, keepdims=True); flow = unit_(flow); side = np.cross(nn, flow); L = reach * (.65 + .7 * r.random((len(p), 1))); B = wide * (.7 + .6 * r.random((len(p), 1))); up = lift[0] + lift[1] * r.random((len(p), 1)) ** 2; low = eye[1] + .034 * (p[:, :1] > eye[0] - .06)
    P, uv, F = [], [], []; W = np.repeat(q['W'][q['f'][tri[ok], 0]] @ lower.T, 6, 0); pic = r.integers(0, 4, len(p)); rows = []
    for t, hh in ((0, -.0015), (.55, .8), (1, 1.)): rows += [p + flow * L * t + nn * (up * hh) - side * B / 2, p + flow * L * t + nn * (up * hh) + side * B / 2]
    P = np.stack(rows, 1).reshape(-1, 3); x = 436 + pic * 58; uv = np.stack([np.stack([x + (1 if s_ == 0 else 55), np.full(len(p), y0 + 1 + (h - 2) * t)], 1) for t in (0, .55, 1) for s_ in (0, 1)], 1).reshape(-1, 2); o = np.arange(len(p))[:, None, None] * 6; F = (o + np.array([[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4]])).reshape(-1, 3); z.add(P, F, uv, W, HAIRY, n=np.repeat(unit_(nn + .25 * flow), 6, 0), thing=9)


def towel(z, p, everything, hi, lower):
    """An old towel over the left shoulder: rubbed thin, two blue stripes at each end."""
    x0, w, h, y0 = 672, 236, STRIP - 6, z.y0; yy, xx = np.mgrid[0:h, 0:w]; g = np.random.default_rng(5); terry = .86 + .14 * g.random((h, w)); c = hexa(0xb9b29d) * terry[..., None]; v = yy / h
    for a, b in ((.035, .060), (.075, .085), (.915, .925), (.940, .965)): c = np.where(((v > a) & (v < b))[..., None], hexa(0x4a6480) * terry[..., None], c)
    stain = noise(np.stack([xx.ravel() / 40, yy.ravel() / 22, 0 * xx.ravel()], 1), 5).reshape(h, w); c = c * (1 - .30 * np.clip(stain, 0, 1) ** 1.2)[..., None] * np.array([1, .97, .90]); z.c[y0:y0 + h, x0:x0 + w, :3] = srgb(c); z.c[y0:y0 + h, x0:x0 + w, 3] = 1; z.s[y0:y0 + h, x0:x0 + w, :3] = .5; z.s[y0:y0 + h, x0:x0 + w, 3] = .96
    sh = p.J('l-shoulder'); z0 = sh[2] * .66; hit = lambda o, d: (lambda L, r, j: L[0] if len(L) else None)(*everything.intersects_location(np.array([o]), np.array([d], float), multiple_hits=False)); A_, B_ = 9, []; wid = .185; col = []
    for b in range(A_):
        t = b / (A_ - 1) - .5; zz = z0 + t * wid * .80 + .010 * np.sin(b * 1.9); front, back = [], []; x_ = None
        for y in np.linspace(sh[1] - .02, sh[1] - .37 + .03 * t, 15):
            q = hit([1, y, zz + (sh[1] - y) * .10 * -t], [-1, 0, 0]); x = q[0] if q is not None else .08; x_ = x if x_ is None else max(x, x_ - .004); front.append([x_ + .015, y, zz - (sh[1] - y) * .10 * t])
        x_ = None
        for y in np.linspace(sh[1] - .02, sh[1] - .30 - .02 * t, 13):
            q = hit([-1, y, zz], [1, 0, 0]); x = q[0] if q is not None else -.09; x_ = x if x_ is None else min(x, x_ + .004); back.append([x_ - .014, y, zz])
        top = []
        for x in np.linspace(front[0][0] - .012, back[0][0] + .012, 9): q = hit([x, sh[1] + .085, zz], [0, -1, 0]); top.append([x, min(q[1] if q is not None else sh[1], sh[1] + .075) + .009, zz])
        col.append(np.array(front[::-1] + top + back))
    G = np.stack(col, 1); 
    for _ in range(4): G[1:-1] = .25 * G[:-2] + .5 * G[1:-1] + .25 * G[2:]
    R_, K = G.shape[:2]; c_ = G.mean(1, keepdims=True); f_ = np.sin(np.arange(K) * 2.1 + .5)[None] * .0065 + .004 * np.sin(np.arange(R_)[:, None] * .5 + np.arange(K)[None] * 1.3); F = np.array([[[a * K + b, (a + 1) * K + b, (a + 1) * K + b + 1], [a * K + b, (a + 1) * K + b + 1, a * K + b + 1]] for a in range(R_ - 1) for b in range(K - 1)]).reshape(-1, 3); n = normals(G.reshape(-1, 3), F); 
    if n[:, 1].reshape(R_, K)[R_ // 2].mean() < 0: F = F[:, ::-1]; n = -n
    P = G.reshape(-1, 3) + n * f_.reshape(-1, 1) + n * .004; L_, r_i, _ = everything.intersects_location(P - n * .004, n, multiple_hits=False); far_ = np.linalg.norm(L_ - P[r_i], axis=1); near_ = far_ < .045; push = np.zeros(len(P)); push[r_i[near_]] = far_[near_] + .010; P = P + n * push[:, None]; s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c_[:, 0], axis=0), axis=1))]; s_ /= s_[-1]; uv = np.stack([np.tile(x0 + 2 + (w - 4) * np.arange(K) / (K - 1), R_), np.repeat(y0 + 1 + (h - 2) * s_, K)], 1); vest = next(q for q in hi if q['name'] == 'vest'); d_, j_ = cKDTree(vest['v']).query(P, k=12); W = (vest['W'][j_] @ lower.T * (1 / (d_ + .004))[..., None]).sum(1); W /= W.sum(1, keepdims=True);  # it lies on the vest, so it goes where the vest goes
    z.add(P, F, uv, W, CLOTH)


def pick(z, p, everything):
    red, steel = z.ink(0xa5341f, .45), z.ink(0x83868a, .35); y = .035; q = everything.intersects_location(np.array([[-1., y, .082]]), np.array([[1., 0, 0]]), multiple_hits=False)[0]; x = (q[0][0] if len(q) else -.12) - .008
    V, F = pipe([[x, y - .02, .082], [x - .002, y + .03, .084], [x - .003, y + .062, .086]], .0078, 7); z.add(V, F, red, 'pelvis', THING); V, F = pipe([[x - .003, y + .06, .086], [x - .004, y + .088, .087], [x - .006, y + .108, .089], [x - .022, y + .116, .090], [x - .032, y + .108, .090]], .0032, 6); z.add(V, F, steel, 'pelvis', THING)


def glasses(z, p, everything, hi, lower):
    """Reading glasses on a cord. She puts them on for a list and for nothing else."""
    horn, wire, cord = z.ink(0x3a2416, .30), z.ink(0x9a8f7a, .3), z.ink(0x2b2119, .8); n1 = p.rest['neck_01']; yg = n1[1] - .205; coat = next(q for q in hi if q['name'] == 'male_casualsuit05'); tree = cKDTree(coat['v']); wt = lambda P: coat['W'][tree.query(P, k=3)[1]].mean(1) @ lower.T
    def front(y, zz): q = everything.intersects_location(np.array([[1., y, zz]]), np.array([[-1., 0, 0]]), multiple_hits=False)[0]; return q[0][0] if len(q) else .1
    x = max(front(yg + d, s * .03) for d in (-.015, 0, .015) for s in (-1, 0, 1)) + .010; tilt = axis([0, 0, 1], .30); a = np.arange(18) / 18 * 2 * np.pi; put = lambda q: np.asarray(q) @ tilt.T + [x, yg, .004]
    for s in (-1, 1):
        e = np.stack([0 * a, .0165 * np.sin(a) * (1 - .12 * np.cos(2 * a)), s * .031 + .0225 * np.cos(a)], 1); V, F = pipe(put(e), .0017, 5, True); z.add(V, F, horn, wt(V), THING, thing=9)
        V, F = pipe(put([[-.002, .007, s * .053], [-.010, .006, s * .055], [-.013, .003, s * .03], [-.014, .000, -s * .035]]), .0015, 4); z.add(V, F, horn, wt(V), THING, thing=9)
        # The cord: up over the breast, over the collar and round behind the neck.
        path = [put([-.010, .006, s * .056])]; y1 = n1[1] + .010
        for t in np.linspace(.10, 1, 11): y = yg + (y1 - yg) * t; zz = s * (.056 + .016 * np.sin(t * np.pi / 2)); path.append([front(y, zz) + .0035, y, zz])
        for ph in np.linspace(1.35, np.pi, 8): d = np.array([np.cos(ph), 0, s * np.sin(ph)]); o = np.array([n1[0] - .005, y1 + .018 * np.sin((ph - 1.35) / 1.8 * np.pi / 2), 0]); q = everything.intersects_location(np.array([o + d * .4]), np.array([-d]), multiple_hits=False)[0]; path.append((q[0] if len(q) else o + d * .07) + d * .0035)
        path = np.array(path); k = path.copy(); k[1:-1] = .25 * path[:-2] + .5 * path[1:-1] + .25 * path[2:]; V, F = pipe(k, .0014, 4); z.add(V, F, cord, wt(V), THING, thing=9)
    V, F = pipe(put([[0, .005, -.0095], [.001, .008, 0], [0, .005, .0095]]), .0016, 4); z.add(V, F, horn, wt(V), THING, thing=9)


# Building --------------------------------------------------------------------
def build(who, shop, work):
    import time, xatlas
    t0 = time.time(); tick = lambda s: print(f'  {who} {s} {time.time() - t0:.0f} s', flush=True); lib, closet = shop; p, names, s = person(who, shop); hi = shapes(p, names, who); rest, h = p.rest, p.h; head_y = rest['neck_01'][1]; eye = (p.J('l-eye') + p.J('r-eye')) / 2
    for q, name in zip(hi, names):
        if name in N.HAIR: q['tex'] = q['tex'].copy(); y = lum(q['tex'][..., :3]); q['tex'][..., :3] *= (np.clip(y / np.percentile(y[q['tex'][..., 3] > .5], 60), .05, 3) ** -.45)[..., None]
    solid = [q for q in hi if not q['alpha']]; join = lambda l: (np.vstack([q['v'] for q in l]), np.vstack([q['f'] + o for q, o in zip(l, np.cumsum([0] + [len(q['v']) for q in l]))])); everything = tracer(*join(solid)); worn = tracer(*join([q for q in solid if q['name'] not in N.HAIR]))
    S = np.array([[0., 0, 1], [0, 1, 0], [-1, 0, 0]]) * .1; body_moves = np.stack([sum(lib.target('faceunits/' + n) * w for n, w in FACES[who][k]) @ S.T for k in MOODS]); sk = names.index('skin'); own = cKDTree(h.v).query(p.parts[sk]['v'])[1]; moves = body_moves[:, own]
    lower = np.zeros((26, len(lib.bones)))
    for a, b in enumerate(lib.bones):
        c = N.bone_of(b)
        if who in COUNTS and b.endswith('_r') and b.startswith(('middle', 'ring', 'pinky')): c = 'hand_r'
        lower[BONES.index(c), a] = 1
    # Which triangles stay: all that can ever be seen, thinned as far as their outline allows.
    flesh_ = h.v[np.unique(h.lib.faces[h.lib.group == 'body'])]; jobs, which = [], []; lipd = np.minimum(*(cKDTree(l).query(hi[sk]['v'])[0] for l in N.lipline(p)))
    for k, q in enumerate(hi):
        name = q['name']
        if q['alpha']: continue
        v, f = q['v'], q['f']; vis = N.seen(everything if name == 'eyes' else tracer(*join([o for o in solid if o is not q and o['name'] not in N.HAIR])), v, f, 48); keep = vis > (.0 if name in N.HAIR else .008)
        if name == 'skin': hd = v[f, 1].min(1) > head_y; keep[hd] &= N.seen(everything, v, f[hd], 48) > .008; lips = np.abs(moves[0]).sum(1) > .001; nr = np.zeros(len(v), bool); nr[np.unique(f[keep])] = True; keep &= sleeveless(p, v[f].mean(1)) if who == 'tomek' else True; keep |= (lipd[f] < .0055).all(1) | (nr[f].any(1) & lips[f].all(1))
        elif name in N.HAIR: keep[:] = True
        else:
            # Under a vest the sweater ends out of sight, also when an arm goes up.
            # Sheets that lie inside their own garment come through it as shards. What is behind an opening is the back of the outer one.
            if name in ('elvs_hooded_sweat_jacket1', 'male_casualsuit05'):
                c = v[f].mean(1); out_ = unit_(c - flesh_[cKDTree(flesh_).query(c)[1]]); fn = unit_(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])); L_, r_, j_ = tracer(v, f).intersects_location(c + out_ * .0008, out_, multiple_hits=False); inner = np.zeros(len(f), bool); inner[r_] = (np.linalg.norm(L_ - c[r_], axis=1) < .013) & ((fn[r_] * out_[r_]).sum(1) < -.2) & ((fn[j_] * out_[r_]).sum(1) > .2); keep &= ~inner; print('  ', name, 'inside', int(inner.sum()), 'of', len(f))
            if 'hooded' in name: arm = q['W'][:, [i for i, b in enumerate(lib.bones) if b.startswith(('upperarm', 'clavicle', 'lowerarm'))]].sum(1); keep |= (arm > .10)[f].any(1)
            for _ in range(3 if 'hooded' in name else 2): nr = np.zeros(len(v), bool); nr[np.unique(f[keep])] = True; keep |= nr[f].sum(1) >= 2
            if name in ('elvs_hooded_sweat_jacket1', 'male_casualsuit05'): keep &= ~inner
        f = f[keep]; bone = np.array(lib.bones)[q['W'].argmax(1)]; fields = [q['n']]; weights = [.012 if name == 'skin' else .009] * 3
        if name == 'skin':
            d = np.linalg.norm((v - (eye + [0, -.035, 0])) * [.6, 1, 1.1], axis=1); face = np.clip(1.6 - d / .062, 0, 1); hand = np.array([b.startswith(('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')) for b in bone]); fields += [v * (3.2 * face + 1.4 * hand + .7 * (v[:, 1] > head_y))[:, None], moves[0] * 3., moves[5] * 4., np.clip(1 - lipd / .010, 0, 1)[:, None] * v * 3.]; weights += [1.] * 12; want = 3700
        else: want = {'eyes': 200, 'vest': 1300, 'elvs_hooded_sweat_jacket1': 1500, 'male_casualsuit05': 2600, 'mindfront_male_trousers_1': 1100, 'punkduck_female_tight_jeans': 500, 'toigo_ankle_boots_male': 700, 'punkduck_riding_boots': 800}.get(name, 1500)
        jobs.append((v, f, np.hstack(fields), weights, want, 0)); which.append(k)
    short = N.shorten(jobs); print('  ', {hi[k]['name']: (len(j[1]), len(f)) for k, j, f in zip(which, jobs, short)}); P, Nn, W, Fl, part, kind, M = [], [], [], [], [], [], []; o = 0
    for k, f in zip(which, short):
        q = hi[k]; u, inv = np.unique(f, return_inverse=True); f = inv.reshape(f.shape); name = q['name']; P.append(q['v'][u]); Nn.append(q['n'][u]); W.append(q['W'][u] @ lower.T); Fl.append(f + o); part += [k] * len(f); o += len(u); kind += [SKIN if name == 'skin' else EYE if name == 'eyes' else HAIRY if name in N.HAIR else LEATHER if 'boots' in name else CLOTH] * len(u); M.append(moves[:, u].transpose(1, 0, 2) if name == 'skin' else np.zeros((len(u), 6, 3)))
    P, Nn, W, Fl, part, kind, M = np.vstack(P), np.vstack(Nn), np.vstack(W), np.vstack(Fl), np.array(part), np.array(kind), np.vstack(M); tick('shapes')
    is_skin = kind == SKIN; d = np.linalg.norm((P - (eye + [0, -.03, 0])) * [.5, 1, 1], axis=1); grow = np.ones(len(P)); grow[is_skin] = 1.5 + 1.75 * np.clip(2. - d / .062, 0, 1)[is_skin]; grow[kind == EYE] = 3.4; grow[kind == HAIRY] = 1.35; grow[P[:, 1] < p.floor * .5] *= .8; g3 = ((P - eye) * grow[:, None]).astype('f4')
    atlas = xatlas.Atlas(); atlas.add_mesh(g3, Fl.astype('u4')); co = xatlas.ChartOptions(); co.max_cost = 9; co.normal_deviation_weight = 1.; co.max_iterations = 3; co.roundness_weight = .01; co.straightness_weight = 6; po = xatlas.PackOptions(); po.padding = 5; po.bruteForce = False; po.create_image = False; lo, up, best = 480., 1150., None
    for _ in range(7):
        t = (lo + up) / 2; po.texels_per_unit = t; po.resolution = 0; atlas.generate(co, po)
        if atlas.atlas_count == 1 and max(atlas.width, atlas.height) <= SIZE and min(atlas.width, atlas.height) <= SIZE - STRIP: lo = t; vm, idx, uv = atlas[0]; uv = uv * [atlas.width, atlas.height]; best = (t, vm.astype(int), idx.astype(int), uv if atlas.height <= SIZE - STRIP else uv[:, ::-1].copy(), atlas.chart_count)
        else: up = t
    t, vm, idx, uv, charts = best; P, Nn, W, kind, M = P[vm], Nn[vm], W[vm], kind[vm], M[vm]; tick(f'unwrapped, {t:.0f} texels a metre, {charts} pieces')
    z = Sheet(hi, P, Nn, idx, part, uv, kind, closet, lib); tick('sampled'); hue = hexa(s['hair']); flesh(z, p, hi, who, eye); scalp(z, p, hi, who, eye, hue); globals()['worn_' + who](z, p, hi, names); e_ = z.name == 'eyes'; z.rough[e_] = .07; g_ = lum(z.rgb[e_])[:, None]; z.rgb[e_] = g_ + (z.rgb[e_] - g_) * (.05 if who == 'hanneke' else .85); z.rgb[e_] *= [.84, .83, .80]; z.relief(); tick('painted'); ao = z.sky(everything); ao = np.where(np.isin(z.name, list(N.HAIR)), .66 + .34 * ao, np.where(z.name == 'skin', .30 + .70 * ao, .20 + .80 * ao)); tick('sky')
    q = np.dstack([z.grid(z.rgb * ao[:, None]), z.grid(np.clip((z.a - .10) / .55, 0, 1)), z.grid(z.nor), z.grid(np.clip(z.rough, .04, 1))]); empty = z.grid(np.ones(len(z.a))) < .5
    from scipy.ndimage import distance_transform_edt as edt
    i1 = edt(empty | (q[..., 3] < .3), return_distances=False, return_indices=True); i2 = edt(empty, return_distances=False, return_indices=True); r_ = q[i2[0], i2[1]]; colour = np.dstack([srgb(q[i1[0], i1[1], :3]), r_[..., 3]]); slope = np.dstack([r_[..., 4:7] * .5 + .5, r_[..., 7]]); used = ~empty; used[SIZE - STRIP:] = True
    # A wig is full of holes between its cards. Hair is closed and only frays at its ends.
    from scipy.ndimage import gaussian_filter
    shell = z.grid(np.isin(z.name, list(N.HAIR)) * 1.) > .5; a_ = np.where(shell, colour[..., 3], 0); w_ = gaussian_filter(shell * 1., 7); full_ = gaussian_filter(a_, 7) / np.maximum(w_, .05); colour[..., 3] = np.where(shell, np.maximum(a_, ramp(full_, .42, .62)), colour[..., 3])
    A = dict(P=[P], N=[Nn], W=[W], uv=[uv], kind=[kind], M=[M], F=[idx], thing=[np.zeros(len(P), int)]); x = Extra(A, colour, slope, SIZE - STRIP); x.body = h.v; mouth(x, p, who, body_moves); lashes(x, hi, body_moves, own, lower, hexa(0x4a443c) if who == 'hanneke' else hexa(0x1c130d)); hair = next(q for q in hi if q['name'] in N.HAIR)
    hm = np.isin(z.name, list(N.HAIR)) & (z.a > .6); own_hue = np.median(z.rgb[hm] * ao[hm][:, None], 0) * 1.04
    if who == 'tomek': locks(x, hair, own_hue, eye, 1, 400, .019, .0070, lower, (.0015, .0045)); towel(x, p, worn, hi, lower); pick(x, p, worn)
    elif who == 'philippa': scarf(x, p, worn, hi, lower); studs(x, p); sheet(x, p)
    else: locks(x, hair, own_hue, eye, 2, 420, .036, .0080, lower, (.0012, .0030)); glasses(x, p, worn, hi, lower)
    n0, F2 = 0, []
    for v_, f_ in zip(A['P'], A['F']): F2.append(f_ + n0); n0 += len(v_)
    P, Nn, W, uv, kind, M, thing = (np.concatenate(A[k]) for k in ('P', 'N', 'W', 'uv', 'kind', 'M', 'thing')); full = np.vstack(F2); nb, nv = len(idx), len(vm); fields = np.hstack([uv[:nv] / SIZE * .5, Nn[:nv] * .006]); lite = np.vstack([*N.shorten([(P[:nv], full[:nb][part == k], fields, [1.] * 5, max(24, int((part == k).sum() * (.22 if hi[k]['name'] == 'skin' else .17 if who != 'philippa' else .30 if 'cardigan' in hi[k]['name'] else .10))), 0) for k in np.unique(part)]), full[nb:][thing[full[nb:, 0]] == 0]])
    from scipy.spatial.transform import Rotation as Ro
    src = dict(N.SOURCE); 
    if who in COUNTS: src.update(fingers_r='index_01_r', tips_r='index_02_r')
    turns, poses, rises = [], [], []
    for j, (name, kw) in enumerate(POSES[who].items()):
        p.pose(rng=np.random.default_rng(40 + j), **kw); R = {b: p.R[src[b]] for b in BONES}
        if name == 'beat':                                   # the finger comes down once for each stride
            for b in ('fingers_r', 'tips_r'): R[b] = R['hand_r'] @ Ro.from_rotvec(Ro.from_matrix(R['hand_r'].T @ R[b]).as_rotvec() * (.05 if b == 'fingers_r' else .15)).as_matrix()
        turns.append(Ro.from_matrix(np.stack([(R[b] if UP[b] is None else R[UP[b]].T @ R[b]) for b in BONES])).as_quat()); poses.append(name); rises.append(kw.get('rise', 0.))
    J = [rest[src[b]] if b.startswith(('fingers', 'tips')) and who in COUNTS and b.endswith('_r') else np.mean([rest[f'{f}_{"01" if b.startswith("fingers") else "02"}{b[-2:]}'] for f in ('index', 'middle', 'ring', 'pinky')], 0) if b.startswith(('fingers', 'tips')) else rest['thumb_01' + b[-2:]] if b.startswith('thumb') else rest[b] for b in BONES]
    np.savez(f'{work}/{who}.npz', P=P, N=Nn, W=W, uv=uv, kind=kind, M=M, thing=thing, full=full, lite=lite, joints=np.array(J), turns=np.array(turns), poses=np.array(poses), rises=np.array(rises), floor=p.floor, colour=(np.clip(colour, 0, 1) * 255 + .5).astype('u1'), slope=(np.clip(slope, 0, 1) * 255 + .5).astype('u1'), used=used, eye=eye); tick(f'done: {len(P)} vertices, {len(full)} / {len(lite)} triangles')


def bent(z, pose, add=None):
    """The figure bent as the game does it. `add` is a mood."""
    from scipy.spatial.transform import Rotation as Ro
    k = list(z['poses']).index(pose); local = Ro.from_quat(z['turns'][k]).as_matrix(); J = z['joints']; G, M = {}, []
    for b, name in enumerate(BONES): u = UP[name]; R = local[b] if u is None else G[u][:3, :3] @ local[b]; at = J[b] if u is None else (G[u] @ np.append(J[b], 1))[:3]; G[name] = about(R, J[b], at); M.append(G[name])
    P = z['P'] + (z['M'][:, MOODS.index(add)] if add in MOODS else 0); return skin(P, z['W'], M), M


def pack(work, out, whos, quality=(90, 90)):
    """4 bytes: length of the table; the table; then numbers and pictures. web/people/cast-pack.ts reads it."""
    import io
    from PIL import Image
    from crowd_pack import calm, small3, squeeze
    table, body, at = [], [], 0
    def put(b):
        nonlocal at
        body.append(b); a = at; at += len(b); return [a, len(b)]
    def image(a, q):
        f = io.BytesIO(); Image.fromarray(a, 'RGBA').save(f, 'WEBP', quality=q, method=6, exact=True, alpha_quality=80); return f.getvalue()
    for who in whos:
        z = dict(np.load(f'{work}/{who}.npz')); u, first = np.unique(np.concatenate([z['full'].ravel(), z['lite'].ravel()]), return_index=True); order = u[np.argsort(first)]; new = np.full(len(z['P']), -1); new[order] = np.arange(len(order)); W = z['W'][order]; top = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); w8 = np.floor(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
        M = np.round(np.clip(z['M'][order] * 20000, -32000, 32000)).astype('i2'); moving = np.nonzero(abs(M).reshape(len(M), -1).max(1) > 2)[0]
        streams = [squeeze(np.round(z['P'][order] * 12000).astype('i2')), squeeze(np.round(np.clip(z['uv'][order] / SIZE, 0, 1) * 65535).astype('u2')), squeeze(np.round(z['N'][order] * 127 + 128).astype('u1')), squeeze(np.hstack([top, z['kind'][order][:, None], w8]).astype('u1')), squeeze(moving.astype('u2')[:, None]), squeeze(M[moving].reshape(-1, 18)), new[z['full']].astype('<u2').tobytes(), new[z['lite']].astype('<u2').tobytes(), np.round(z['joints'] * 6000).astype('<i2').tobytes(), small3(z['turns'].reshape(-1, 4)).astype('<u4').tobytes()]
        # Numbers are aligned to four bytes for the reader.
        raw = b''.join(s + b'\0' * (-len(s) % 4) for s in streams); used = z['used']; from scipy.ndimage import binary_dilation as grow_; used = grow_(used, iterations=6)
        row = dict(who=who, points=len(order), moving=len(moving), full=len(z['full']), lite=len(z['lite']), floor=float(z['floor']), poses=[str(a) for a in z['poses']], rises=[float(a) for a in z['rises']], data=put(zlib.compress(raw, 9)), colour=put(image(calm(z['colour'], used), quality[0])), slope=put(image(calm(z['slope'], used), quality[1]))); table.append(row); print(who, {k: row[k][1] // 1024 for k in ('data', 'colour', 'slope')}, 'KB')
    head = json.dumps(dict(moods=list(MOODS), people=table), separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4); open(out, 'wb').write(struct.pack('<I', len(head)) + head + b''.join(body)); print(out, os.path.getsize(out) // 1024, 'KB')


def main():
    data, work, what, *rest = sys.argv[1:]; os.makedirs(work, exist_ok=True); shop = lambda: (Library(data + '/mpfb/data', data + '/sys'), Closet(data)); opts = dict((a.split('=') + [''])[:2] for a in rest if a not in WHO); who = [a for a in rest if a in WHO]
    if what == 'clay': return clay(who[0], shop(), rest[0], opts)
    if what == 'build':
        q = shop()
        for w in who: build(w, q, work)
    if what == 'pack': return pack(work, rest[0], who)
    if what == 'proof':
        for i, w in enumerate(who):
            z = dict(np.load(f'{work}/{w}.npz')); z['thing'] = np.where(z['thing'] == 9, 0, z['thing']); np.savez(f'{work}/job-{90 + 2 * i}.npz', **z)
        N.skin_low = bent; N.proof(work, rest[0], [('job', 90 + 2 * i) for i in range(len(who))], opts)


if __name__ == '__main__': main()

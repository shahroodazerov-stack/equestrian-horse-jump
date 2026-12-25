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
import crowd as C, crowd_near as N, cast_cloth, cast_face, cast_hair, cast_hand
from crowd import Closet, Library, Person, hexa, linear, noise, srgb, unit
from human import Human, about, axis, normals, skin, triangles
from scipy.spatial import cKDTree
from crowd_near import BONES, UP, CLOTH, SKIN, HAIRY, LEATHER, EYE, THING, tracer, sample

SIZE, STRIP = 2048, 168
N.SIZE, N.STRIP = SIZE, STRIP
ridge = cast_cloth.ridge
ramp = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
near = lambda p, q, r: np.exp(-((p - q) ** 2).sum(1) / r ** 2)
both = lambda n, w: [(n.replace('L-', 'l-'), w), (n.replace('L-', 'r-'), w)]

N.STAND.update({'male_casualsuit05': .021, 'elvs_hooded_sweat_jacket1': .017}); N.TROUSERS.update({'mindfront_male_trousers_1': .024, 'mindfront_male_trousers_2': .020, 'punkduck_female_tight_jeans': .012})
N.HAIR.update({'elvs_short_side_do'})

WHO = dict(
    tomek=dict(tall=1.68, body=dict(gender=1., age=.62, muscle=.66, weight=.27, height=.4, proportions=.50, race=(1., 0., 0.), more=[
        ('torso/measure-shoulder-dist-incr', .55), ('torso/torso-vshape-incr', .35), *both('legs/L-leg-valgus-decr', .9), ('head/head-rectangular', .45), ('head/head-scale-horiz-decr', .10), *both('cheek/L-cheek-volume-decr', .50), *both('cheek/L-cheek-inner-decr', .25), *both('cheek/L-cheek-bones-incr', .55),
        ('nose/nose-point-width-incr', .35), ('nose/nose-hump-incr', .30), ('nose/nose-volume-incr', .30), ('mouth/mouth-scale-horiz-incr', .30), ('mouth/mouth-upperlip-volume-decr', .45), ('mouth/mouth-lowerlip-volume-decr', .20), ('chin/chin-width-incr', .35), ('chin/chin-height-incr', .15), ('chin/chin-prominent-incr', .15),
        *both('ears/L-ear-wing-incr', .55), *both('ears/L-ear-scale-incr', .25), ('forehead/forehead-scale-vert-incr', .10), ('asym/asym-brown-1-l', .45), ('asym/asym-mouth-1-r', .35), ('asym/asym-jaw-1-l', .35), ('asym/asym-nose-1-l', .45), ('asym/asym-eye-3-l', .25), ('eyebrows/eyebrows-trans-down', .30), *both('eyes/L-eye-bag-incr', .30), *both('eyes/L-eye-eyefold-down', .25), ('faceunits/browInnerUp', .10), ('faceunits/mouthSmileLeft', .16), ('faceunits/mouthSmileRight', .10), ('faceunits/eyeSquintLeft', .16), ('faceunits/eyeSquintRight', .12)]),
        skin='middleage_caucasian_male', tan=(.76, .690, .640), eyes='brownlight', hair=0x574836, brow='eyebrow006',
        wear=[dict(name='mindfront_male_trousers_1', push=.002, fold=.002), dict(name='toigo_ankle_boots_male', push=.004, fold=0.)]),
    hanneke=dict(tall=1.60, body=dict(gender=0., age=.845, muscle=.52, weight=.27, height=.4, proportions=.62, race=(1., 0., 0.), cup=.25, firmness=.3, more=[
        ('head/head-scale-horiz-decr', .30), ('head/head-oval', .35), *both('cheek/L-cheek-bones-incr', .60), *both('cheek/L-cheek-volume-decr', .65), *both('cheek/L-cheek-inner-decr', .35), ('nose/nose-hump-incr', .65), ('nose/nose-scale-vert-incr', .30), ('nose/nose-width2-incr', .25), ('nose/nose-point-down', .20),
        ('asym/asym-nose-1-l', .95), ('asym/asym-nose-2-l', .60), ('chin/chin-prominent-incr', .20), ('chin/chin-width-decr', .25), ('eyebrows/eyebrows-trans-up', .30), ('faceunits/mouthSmileLeft', .06), ('faceunits/eyeSquintLeft', .22), ('faceunits/eyeSquintRight', .18), ('mouth/mouth-upperlip-volume-decr', .45), ('mouth/mouth-lowerlip-volume-decr', .40), ('mouth/mouth-angles-down', .20), *both('eyes/L-eye-eyefold-down', .45), *both('eyes/L-eye-bag-incr', .35),
        ('neck/measure-neck-circ-decr', .35), *both('ears/L-ear-lobe-incr', .4), ('asym/asym-brown-2-r', .35), ('asym/asym-eye-5-r', .3), ('torso/measure-bust-circ-decr', .3), ('torso/measure-shoulder-dist-decr', .45)]),
        skin='old_caucasian_female', tan=(.77, .715, .670), eyes='grey', hair=0xdedad0, brow='eyebrow002',
        wear=[dict(name='punkduck_female_tight_jeans', colour=0x6f6350, keep=0., push=.004, fold=.0025), dict(name='punkduck_riding_boots', colour=0x51301c, keep=0., push=.012, fold=0.)]),
    philippa=dict(tall=1.74, body=dict(gender=0., age=.80, muscle=.52, weight=.56, height=.4, proportions=.60, race=(0., 1., 0.), cup=.60, firmness=.45, more=[
        ('head/head-oval', .25), *both('cheek/L-cheek-bones-incr', .75), *both('cheek/L-cheek-volume-incr', .08), *both('cheek/L-cheek-inner-decr', .20), ('nose/nose-width2-decr', .25), ('nose/nose-point-width-decr', .20), ('nose/nose-scale-vert-incr', .15), ('chin/chin-width-decr', .45), ('chin/chin-height-decr', .20), ('chin/chin-prominent-incr', .10),
        ('mouth/mouth-scale-horiz-incr', .10), ('mouth/mouth-lowerlip-volume-incr', .20), ('asym/asym-brown-1-r', .40), ('asym/asym-mouth-1-l', .15), ('asym/asym-jaw-1-r', .25), ('asym/asym-nose-1-r', .35), ('asym/asym-eye-3-r', .25), ('forehead/forehead-scale-vert-decr', .30), ('eyebrows/eyebrows-trans-up', .05), ('eyebrows/eyebrows-angle-up', .30), ('faceunits/browInnerUp', .10), *both('eyes/L-eye-height2-incr', .22), *both('eyes/L-eye-scale-incr', .20), ('faceunits/eyeSquintLeft', .10), ('faceunits/eyeSquintRight', .12), ('mouth/mouth-angles-down', .12), *both('eyes/L-eye-bag-incr', .30), *both('eyes/L-eye-eyefold-down', .30)]),
        skin='middleage_african_female', tan=(.50, .69, .82), eyes='brown', hair=0x5e5b56, brow='eyebrow002',
        wear=[dict(name='punkduck_female_tight_jeans', colour=0x24252b, keep=0., push=.007, fold=.004), dict(name='toigo_ankle_boots_male', push=.003, fold=0.)]))

# The face -------------------------------------------------------------------
# Six movements of its own for each: four moods, and lids that close.
M_ = lambda **k: [(n + s, w) for n, w in k.items() for s in ('Left', 'Right')] 
FACES = dict(
    tomek=dict(joy=[('jawOpen', .22), *M_(mouthSmile=.92, cheekSquint=.75, mouthUpperUp=.55, eyeSquint=.35, browOuterUp=.30, mouthDimple=.4)], worry=[('browInnerUp', 1.), *M_(browDown=.25, mouthFrown=.35, mouthPress=.35, eyeWide=.15)],
               warm=M_(mouthSmile=.42, cheekSquint=.40, eyeSquint=.22, mouthDimple=.25), cold=[*M_(mouthPress=.7, browDown=.35, eyeSquint=.15), ('mouthShrugLower', .25)], hurt=[('browInnerUp', .8), ('jawOpen', .10), *M_(eyeWide=.35, mouthFrown=.45, mouthStretch=.2)], blink=M_(eyeBlink=1.)),
    hanneke=dict(joy=[*M_(mouthSmile=.55, cheekSquint=.8, eyeSquint=.55, mouthDimple=.3), ('jawOpen', .03)], worry=[('browInnerUp', .75), *M_(browDown=.45, mouthPress=.5, mouthFrown=.25)],
                 warm=M_(cheekSquint=.62, eyeSquint=.42, mouthSmile=.10), cold=[*M_(mouthPress=.6, eyeSquint=.12, browOuterUp=.12), ('mouthShrugLower', .2)], hurt=[('browInnerUp', .55), ('jawOpen', .07), *M_(eyeWide=.30, mouthFrown=.30)], blink=M_(eyeBlink=1.)),
    philippa=dict(joy=[*M_(mouthSmile=.95, cheekSquint=.60, eyeSquint=.50, mouthDimple=.35, mouthUpperUp=.55, browOuterUp=.25), ('jawOpen', .20)], worry=[('browInnerUp', 1.), *M_(browDown=.25, mouthPress=.45, mouthFrown=.30)], warm=M_(mouthSmile=.55, cheekSquint=.60, eyeSquint=.32, mouthDimple=.15), cold=[*M_(mouthPress=.8, eyeSquint=.25, browDown=.45, mouthFrown=.22), ('mouthShrugLower', .07)],
                  hurt=[('browInnerUp', .9), ('mouthShrugLower', .10), *M_(mouthPress=.35, mouthFrown=.60, eyeWide=.12)], blink=M_(eyeBlink=1.)))
MOODS = ('joy', 'worry', 'warm', 'cold', 'hurt', 'blink')

# What they do ----------------------------------------------------------------
POSES = dict(
    tomek=dict(
        watch=dict(arms=('pocket', 'hang'), legs='easeL', side=.055, lean=-.02, nod=-.03), towel=dict(arms=('grip', 'pocket'), legs='easeL', side=.050, lean=-.05, nod=-.06), other=dict(arms=('hang', 'hip'), legs='easeR', side=-.055, lean=-.01, nod=-.02),
        still=dict(arms=('pocket', 'hang'), legs='bow', lean=-.05, nod=.0), low=dict(arms='knee', legs='low', lean=-.34, nod=.26, rise=-.11), toes=dict(arms=('pocket', 'hang'), legs='toes', lean=.02, nod=.05, rise=.05), rail=dict(arms='hold', legs='easeL', side=.04, lean=-.20, nod=.10),
        mount=dict(arms='hold', legs='mount', lean=-.42, nod=.30, rise=.30), over=dict(arms='hold', legs='over', lean=-.50, nod=.34, rise=.52), head=dict(arms='head', legs='bow', lean=-.04, nod=-.12), raise_=dict(arms=('cheer', 'cheer'), legs='bow', lean=.05, nod=.10), pump=dict(arms=('hang', 'pump'), legs='bow', lean=.0, nod=.06),
        clapA=dict(arms='clapA', legs='bow', lean=-.02), clapB=dict(arms='clapB', legs='bow', lean=-.02)),
    hanneke=dict(
        watch=dict(arms='back', legs='firm', lean=.015, nod=-.01), other=dict(arms='back', legs='easeR', side=-.030, lean=.010, nod=-.01), beat=dict(arms='back', legs='firm', lean=.015, nod=-.01), side=dict(arms=('pocket', 'hang'), legs='easeL', side=.030, lean=.01), forward=dict(arms='back', legs='firm', lean=-.09, nod=.05),
        ready=dict(arms='hang', legs='low', lean=-.20, nod=.16, rise=-.045), rail=dict(arms='hold', legs='firm', lean=-.10, nod=.05), clapA=dict(arms='clapA', legs='firm'), clapB=dict(arms='clapB', legs='firm')),
    philippa=dict(watch=dict(arms=('pocket', 'aside'), legs='easeL', side=.030, lean=.02, nod=.0), list=dict(arms=('pocket', 'sheet'), legs='easeL', side=.030, lean=-.02, nod=-.30), other=dict(arms='aside', legs='easeR', side=-.032, lean=.01, nod=.0), scarf=dict(arms=('chin', 'aside'), legs='firm', lean=-.04, nod=.02),
                  up=dict(arms='aside', legs='firm', lean=.01, nod=.0), clapA=dict(arms='clapA', legs='firm', lean=-.01), clapB=dict(arms='clapB', legs='firm', lean=-.01)))
# The right hand of Hanneke counts strides with its first finger. The other three are part of the hand.
COUNTS = {'hanneke'}
# Hands that are seen from a metre and a half (cast_hand.py), each with how old they are and whose; and what lies under a garment and is never seen.
HANDS, UNDER = {}, {}
# Doors for people in files of their own (givers.py): who is old, how deep the lines of the others are, what a brow is
# made of, how many triangles a garment may have, which garments stand against the sky, what somebody carries, and which skin is never seen.
OLD, LINES, BROWS, WANT, OUTER, EXTRAS, HIDE = {'hanneke'}, {}, {}, {}, {'wax jacket', 'camel coat', 'padded vest', 'hoodie'}, {}, {}


class Star(Person):
    """A person from WHO."""
    def __init__(self, lib, closet, spec, who):
        self.who = who; super().__init__(lib, closet, spec)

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
    s = {**WHO[who]}; s['body'] = {**tall_as(shop[0], s['body'], s.pop('tall')), 'head': who}; s.update(glasses=None, act='hang', yaw=0., paper=0); p = Star(*shop, s, who); p.elbows = .27; names = N.names_of(p); N.tailor(p, names); return p, names, s


def sleeveless(p, c):
    """Skin that can show on Tomek: head, neck, the opening of the sweater, and from the rolled sleeves down."""
    n1 = p.rest['neck_01']; keep = (c[:, 1] > n1[1] - .03) & (abs(c[:, 2]) < .085) | (c[:, 0] > n1[0]) & (c[:, 1] > n1[1] - .22) & (abs(c[:, 2]) < .075)
    for s in 'lr': e, w = p.rest['lowerarm_' + s], p.rest['hand_' + s]; keep |= ((c - e) @ unit(w - e) > .02) & (np.linalg.norm(c - w, axis=1) < .30)
    return keep


def closed(p, hi):
    """Three fingers of the right hand close for good, so that the first can move by itself."""
    q = next(q for q in hi if q['name'] == 'skin'); p.pose(arms='back', legs='firm', rng=np.random.default_rng(3)); bones = p.lib.bones; H = np.linalg.inv(p.M['hand_r']); own = [i for i, b in enumerate(bones) if b.endswith('_r') and b.startswith(('middle', 'ring', 'pinky'))]; w = q['W'][:, own]; on = w.sum(1) > .01
    v = np.c_[q['v'], np.ones(len(q['v']))]; to = np.zeros((len(v), 3)); turn = np.zeros((len(v), 3))
    for j, i in enumerate(own): M = H @ p.M[bones[i]]; to += w[:, j:j + 1] * (v @ M.T)[:, :3]; turn += w[:, j:j + 1] * (q['n'] @ M[:3, :3].T)
    rest_ = 1 - w.sum(1, keepdims=True); q['v'] = np.where(on[:, None], to + rest_ * q['v'], q['v']); q['n'] = np.where(on[:, None], unit_(turn + rest_ * q['n']), q['n'])
    W = q['W'].copy(); W[:, bones.index('hand_r')] += W[:, own].sum(1); W[:, own] = 0; q['W'] = W


unit_ = lambda a: a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-9)


def shapes(p, names, who, store=None):
    """All that is worn and all that is skin, as fine as it is made."""
    p.room = room = cast_cloth.Room(p, keep=store); sewn = cast_cloth.SEWN[who](p, room); top = sewn[-1]['v'][:, 1].min() if who != 'tomek' else sewn[0]['v'][:, 1].min(); n1 = p.rest['neck_01']
    for q, name in zip(p.parts, names):                      # trousers lie close where something hangs over them
        if name in N.TROUSERS: d = room.of(room.all, q['v']); q['v'] = q['v'] - q.get('out', normals(q['v'], q['f'])) * (np.maximum(0, d - .007) * ramp(q['v'][:, 1], max(top, -.16) - .01, max(top, -.16) + .03))[:, None]
    if who == 'philippa': q = p.parts[names.index('punkduck_female_tight_jeans')]; q['v'] = q['v'] - normals(q['v'], q['f']) * (.015 * ramp(q['v'][:, 1], -.62, -.50) * ramp(q['v'][:, 1], .16, .06))[:, None]      # nothing of them comes through the coat when she sits
    if who == 'tomek': N.beneath(p.parts[names.index('toigo_ankle_boots_male')], p.parts[names.index('mindfront_male_trousers_1')], .005, False)
    p.parts += sewn; names += [q['name'] for q in sewn]; hi = []
    for q, name in zip(p.parts, names):
        v, n = N.folded(q) if q['fold'] else (q['v'], normals(q['v'], q['f'])); hi.append(dict(name=name, v=v, n=n, f=q['f'], uv=q['uv'], W=q['W'], tex=q['tex'], alpha=q['alpha'], mask=0., src=q))
    under_ = np.vstack([q['v'] for q in hi if q['name'] in SEWN or q['name'] in N.TROUSERS or 'boots' in q['name']]); bare = next(q for q in hi if q['name'] == 'skin'); lead = np.array(p.lib.bones)[bare['W'].argmax(1)]
    trunk = np.isin(lead, [b for b in p.lib.bones if b.startswith(('pelvis', 'spine', 'clavicle', 'upperarm', 'thigh', 'calf'))]); d = cKDTree(under_).query(bare['v'])[0]; bare['v'] = bare['v'] - bare['n'] * (.008 * np.clip((.020 - d) / .008, 0, 1) * trunk * ramp(bare['v'][:, 1], n1[1] - .02, n1[1] - .09))[:, None]
    if who == 'tomek':                                       # and the neck goes down inside the collar of the T-shirt
        v = bare['v']; low = v[:, 1] - (n1[1] + .024 - .62 * (v[:, 0] - n1[0])); bare['v'] = v - bare['n'] * (.0065 * ramp(-low, .0015, .009) * ramp(v[:, 1], n1[1] - .10, n1[1] - .07) * (abs(v[:, 2]) < .10))[:, None]
        t1, t2, r, _ = room.along(bare['v']); bare['v'] = bare['v'] - bare['n'] * (.0060 * (r < .09) * (t1 > .8) * ramp(t2 - np.where(v[:, 2] < 0, .30, .36), .000, -.035))[:, None]      # the arm goes into the rolled sleeve
    if who in COUNTS: closed(p, hi)
    return hi


SEWN = {'hoodie', 'tshirt', 'padded vest', 'shirt', 'wax jacket', 'jumper', 'camel coat'}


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
    p, names, s = person(who, shop); hi = shapes(p, names, who, opts.get('store')); tiles = []; face = 'face' in opts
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


def was_(p, at, eye):
    """Where a place on the skin lay on the figure before it got a head of its own, seen from the eyes. The
    lines and colours below were drawn there, so they come to lie at the same nose and the same mouth."""
    if not hasattr(p, 'plain'):
        k = {a: b for a, b in p.spec['body'].items() if a != 'head'}; o = Human(p.lib, **k); e = (o.joint('joint-l-eye') + o.joint('joint-r-eye')) / 2; u = np.unique(p.lib.faces[p.lib.group == 'body']); p.plain = cKDTree(p.h.v[u]), (o.v[u] - e) - (p.h.v[u] - eye)
    t, d = p.plain; w, j = t.query(at, k=4); w = 1 / (w + .0005) ** 2; w /= w.sum(1, keepdims=True); return at - eye + (d[j] * w[..., None]).sum(1)


def flesh(z, p, hi, who, eye):
    """Skin: lines that are really there, pores, what sun and wind have done, and hair on it."""
    m = np.nonzero(z.name == 'skin')[0]; at = z.at[m]; q = was_(p, at, eye); head = at[:, 1] > p.rest['neck_01'][1]; old = who in OLD; L = lum(z.rgb[m]); g = np.zeros(len(z.a)); g[m] = L; fine, wide = z.soft(np.where(z.name == 'skin', g, 0), 1.0)[m], z.soft(np.where(z.name == 'skin', g, 0), 9.)[m]; line = np.clip(fine / np.maximum(wide, 1e-3) - 1, -.5, .25); ll = np.vstack(N.lipline(p)); lip = cKDTree(ll).query(at)[0]; lips = 1 - ramp(lip, .003, .0065)
    face = head * ramp(q[:, 0], -.09, -.04)
    z.h[m] += line * (.0030 if old else .0016) * (1 - lips * .5); z.rgb[m] *= (1 + line * (.9 if old else .5) * face)[:, None]
    z.h[m] += (.000035 * noise(at * 900, 41) + .00003 * noise(at * 1700, 42)) * (1 + face); z.rough[m] = (.63 if who == 'philippa' else .54) - .08 * near(q, np.array([.02, -.02, 0]), .05) + .05 * noise(at * 160, 43) - .10 * lips
    blood = lambda k, c=(1.05, .74, .66): z.rgb.__setitem__(m, z.rgb[m] * (1 + (np.array(c) - 1) * k[:, None]))
    nose = near(q * [1, 1, 1.1], np.array([.030, -.034, 0]), .024) + .6 * near(q, np.array([.022, -.010, 0]), .016); cheek = near(q * [1, 1.2, 1], np.array([-.004, -.036, .044]), .026) + near(q * [1, 1.2, 1], np.array([-.004, -.036, -.044]), .026); ear = ramp(abs(q[:, 2]), .066, .078) * ramp(q[:, 0], -.045, -.075) * head
    patchy = .75 + .5 * noise(at * 70, 44) + .25 * noise(at * 190, 45); blood(np.clip((nose * .62 + cheek * .5 + ear * .65 + .18 * face) * patchy, 0, 1.15) * (1. if who == 'tomek' else .55 if old else .30))
    hand = z.at[m][:, 1] < p.rest['lowerarm_l'][1]; knuckle = sum(near(at, p.J(f'{s}-finger-{i}-{j}'), .010) for s in 'lr' for i in range(1, 6) for j in (1, 2, 3)); blood(np.clip(knuckle * .55, 0, .8) * (~head), (1.02, .78, .72)); z.h[m] += (~head) * .00012 * np.maximum(0, knuckle) * noise(at * [500, 900, 500], 46)
    # Under a brow and between lids: a shade warmer and darker, or the eyes float.
    lid = sum(near(q * [1, 1.6, 1], (p.J(f'{s}-eye') - eye) + [.012, 0, 0], .016) for s in 'lr'); z.rgb[m] *= (1 - np.clip(lid, 0, 1)[:, None] * [.10, .20, .20])
    near_ = np.clip(sum(near(q * [1, 1, 1], (p.J(f'{s}-eye') - eye) + [.012, .006, 0], .026) for s in 'lr') * 1.5, 0, 1)[:, None] * (.62 if old else .45); z.rgb[m] = z.rgb[m] * (1 - near_) + lum(z.rgb[m])[:, None] * np.array([1.16, .97, .84]) * near_
    # Around the lips the photographs are stained: there the skin takes the colour it has on the cheek.
    bare = np.median(z.rgb[m[np.argsort(np.linalg.norm([q[:, 0], q[:, 1] + .045, abs(q[:, 2]) - .040], axis=0))[:3000]]], 0); stain = (1 - ramp(lip, .008, .024)) * (1 - lips) * head * (.75 if old else .45); z.rgb[m] = z.rgb[m] * (1 - stain[:, None]) + (.5 * lum(z.rgb[m]) + .5 * lum(bare[None]))[:, None] * bare / lum(bare[None]) * stain[:, None]
    # Hands that are out in every weather, with the yard in every line of them.
    z.rgb[m] *= np.where(head[:, None], 1, [.94, .87, .82] if who in HANDS and old else [.80, .66, .55] if who == 'tomek' else [.90, .79, .70] if old else [.97, .95, .93]); dirt(z, m, (~head) * (.30 if who == 'tomek' else .16 if old and who not in HANDS else 0.) * (.35 + knuckle), 0x4d3a2a, 62)
    if who == 'tomek':
        # Three days: short hairs that lie downwards, thick on chin and lip, thin on the cheek. The skin under them is a little grey.
        y = q[:, 1]; side = abs(q[:, 2]); edge = -.052 - .020 * ramp(side, .058, .030) + .004 * noise(at * 120, 47); beard = ramp(y, edge + .012, edge - .010) * ramp(y, -.158, -.128) * ramp(q[:, 0], -.085, -.060); moust = np.exp(-((y + .062) / .0085) ** 2) * ramp(side, .034, .024) * ramp(q[:, 0], -.01, .01); beard = np.clip(np.maximum(beard * (.72 + .28 * ramp(side, .055, .03)), moust), 0, 1) * (1 - lips) * head * (1 - .5 * near(q, np.array([.01, -.083, 0]), .007))
        st = noise(at * [1050, 420, 1050], 48) + .7 * noise(at * [1900, 700, 1900], 49); hair_ = ramp(st, .12, .55); toward(z, m, hexa(0x82684f), beard * .40); toward(z, m, hexa(0x4e3b29), beard * hair_ * .30); z.h[m] += beard * hair_ * .00022; z.rough[m] += beard * .16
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
        if not old: z.rgb[m] = was[0] + (z.rgb[m] - was[0]) * LINES.get(who, .35); z.h[m] = was[1] + (z.h[m] - was[1]) * 1.57 * LINES.get(who, .35)
    # Brows and lashes, drawn on the skin beneath them with their own hairs.
    up = head
    for brow in (b for b in hi if b['alpha']):
        nr = m[(np.linalg.norm(q, axis=1) < .11) & up]; rb = tracer(brow['v'], brow['f']); o = z.at[nr] + z.nor[nr] * .012; L_, r, j = rb.intersects_location(o, -z.nor[nr], multiple_hits=False); ok = np.linalg.norm(L_ - o[r], axis=1) < .017; r, j, L_ = r[ok], j[ok], L_[ok]; g_ = brow['f'][j]; w = bary(*(brow['v'][g_[:, i]] for i in range(3)), L_); tuv = brow['uv'][j]; u = sum(tuv[:, i] * w[:, i:i + 1] for i in range(3)); e = sample(brow['tex'], u[:, 0], u[:, 1]); a = np.clip(e[:, 3] * (1.15 if brow['name'] != 'brow' or not old else .62), 0, .92)[:, None]; tint = (np.outer(lum(e[:, :3]), [.95, .93, .88]) * .9 if old else e[:, :3] * .40 if who == 'tomek' else np.outer(.6 + .8 * noise(z.at[nr[r]] * [500, 900, 500], 57), BROWS.get(who, [.036, .029, .025])))
        if who == 'philippa': a = a * np.clip(.62 + .75 * noise(z.at[nr[r]] * [420, 760, 420], 58), .10, .92)[:, None]; 
        z.rgb[nr[r]] = z.rgb[nr[r]] * (1 - a) + (tint + z.rgb[nr[r]] * .10) * a; z.h[nr[r]] += .00035 * a[:, 0]; z.rough[nr[r]] = .62
        if who == 'tomek' and brow['name'] == 'brow':
            # The picture has the brow of a film star. His is straight, thick and blond, and its hairs stand every way.
            on = z.at[nr[r]][a[:, 0] > .25] - eye
            for sg in (-1, 1):
                o_ = on[on[:, 2] * sg > .006]; c_ = np.polyfit(abs(o_[:, 2]), o_[:, 1], 2); lo_, hi_ = np.percentile(abs(o_[:, 2]), [2, 97]); n2 = z.at[nr][:, 2] * sg; k_ = nr[(n2 > lo_ - .008) & (n2 < hi_ + .008)]; d = z.at[k_] - eye; t_ = np.clip((abs(d[:, 2]) - lo_) / (hi_ - lo_), 0, 1); mid_ = np.polyval(c_, abs(d[:, 2])) - .0022 + .0015 * t_
                half = .0056 * (1 - t_) ** .55 + .0014; e_ = abs(d[:, 1] - mid_ + .0012 * noise(z.at[k_] * 210, 63)) / half; grain = .55 + .9 * noise(np.stack([d[:, 0] * 500, (d[:, 1] - .8 * abs(d[:, 2])) * 1500, (abs(d[:, 2]) + .5 * d[:, 1]) * 330], 1), 64); al = np.clip((1 - ramp(e_, .45, 1.15)) * ramp(abs(d[:, 2]), lo_ - .004, lo_ + .005) * ramp(abs(d[:, 2]), hi_ + .006, hi_ - .006) * grain, 0, .82); z.rgb[k_] = z.rgb[k_] * (1 - al[:, None]) + np.array(hexa(0x5d4429)) * al[:, None]; z.h[k_] += .0004 * al; z.rough[k_] = np.maximum(z.rough[k_], .62)


def hands_(z, p, who):
    if who in HANDS: m = np.nonzero(z.name == 'skin')[0]; cast_hand.paint(z, p, m, z.at[m], z.nor[m], *HANDS[who][:1], HANDS[who][2])


def scalp(z, p, hi, who, eye, hue):
    """Where hair grows the skin has its shade, in short strokes that thin out towards the edge."""
    m = np.nonzero(z.name == 'skin')[0]; m = m[z.at[m][:, 1] > eye[1] - .10]; at = z.at[m]; t = p.scalp.thick(at, dict(tomek=.022, philippa=.036, steward=.024).get(who, .016)); a = np.arctan2(at[:, 2], at[:, 0] - eye[0] + .085); st = noise(np.stack([np.cos(a) * 120, np.sin(a) * 120, at[:, 1] * 40], 1), 21) + .6 * noise(at * 900, 22) if who != 'philippa' else noise(at * 1400, 21) + .7 * noise(at * 700, 22)
    if who == 'philippa': d = at - eye; bare_ = np.median(z.rgb[m][(abs(d[:, 2]) < .03) & (d[:, 1] > .035) & (d[:, 1] < .052) & (d[:, 0] > -.03)], 0); toward(z, m, bare_ * .82, .92 * ramp(p.scalp.line(at), -.030, -.004) * ramp(d[:, 0], -.02, -.04))      # the photograph has black hair there
    ear = cKDTree(p.scalp.v[p.scalp.ear]).query(at)[0] < dict(tomek=.011).get(who, .004); k = np.clip(t * (dict(tomek=.95).get(who, .72) + dict(tomek=.22).get(who, .5) * st) * dict(tomek=1., hanneke=1.1, philippa=.46).get(who, 1.), 0, .97) * ~ear
    if who in cast_face.FACE: k = cast_face.roots(p.scalp, at, z.rgb[m] @ C.LUM, hue) * ~ear; hue = hue * .85 + .22 * (z.rgb[m] @ C.LUM).mean() * np.array([1.08, 1., .92]); hue = np.minimum(hue, np.median(z.rgb[m], 0)) if cast_face.FACE[who]['deep'] > .5 else hue  # grey hair does not make a dark scalp grey
    toward(z, m, hue * dict(tomek=.40, hanneke=.55, philippa=.52).get(who, .45), k); z.rough[m] = np.where(k > .3, .78, z.rough[m]); z.h[m] += .00015 * st * t


def dirt(z, m, amount, colour, seed): toward(z, m, hexa(colour), np.clip(amount * (.55 + .6 * noise(z.at[m] * 38, seed) + .4 * noise(z.at[m] * 130, seed + 1)), 0, .9))


def lies(p, at): return p.room.of(p.room.all, at)


def worn_tomek(z, p, hi, names):
    fl = p.floor; at_ = z.at; n1 = p.rest['neck_01']
    # The sweater: grey marl, washed a hundred times, brushed inside, ribbed at the hem and the rolled cuffs.
    k = names.index('hoodie'); m = np.nonzero(z.part == k)[0]; at = at_[m]; t1, t2, r, an = p.room.along(at); arm = (r < .12) & (t1 > .5); cut = np.where(at[:, 2] < 0, .30, .36); marl = .16 * noise(at * [1300, 420, 1300], 71) + .10 * noise(at * [520, 170, 520], 72); z.rgb[m] = hexa(0x737477) * (1 + marl + .05 * noise(at * 26, 73))[:, None]; z.h[m] += .00016 * noise(at * [1300, 500, 1300], 74) + .00022 * noise(at * [180, 90, 180], 75); z.rough[m] = .95
    rib = np.where(arm & (abs(t2 - cut + .08) < .10), np.sin(an * 46), np.where(~arm & (at[:, 1] < -.030), np.sin(np.arctan2(at[:, 2], at[:, 0]) * 150), 0.)); z.h[m] += .00045 * rib; z.rgb[m] *= (1 + .09 * rib)[:, None]; seam = np.exp(-(((np.hypot((at[:, 0] - n1[0]) * 1., at[:, 1] - n1[1] + .10) - .118)) / .0022) ** 2) * (abs(at[:, 2]) > .175) * (abs(at[:, 2]) < .24); z.h[m] -= .0007 * seam; z.rgb[m] *= (1 - .22 * seam)[:, None]
    dirt(z, m, .20 * arm * ramp(t2, -.1, .3) + .22 * ramp(at[:, 1], .10, -.04) * ramp(at[:, 0], .0, .1), 0x4a3f31, 76)
    k = names.index('tshirt'); m = np.nonzero(z.part == k)[0]; at = at_[m]; z.rgb[m] = hexa(0x20283a) * (1 + .07 * noise(at * [900, 420, 900], 77) + .06 * noise(at * 30, 78))[:, None]; z.rough[m] = .93; z.h[m] += .0001 * noise(at * [900, 420, 900], 77)
    # The vest: nylon gone pale on every ridge, dark in the stitches, a zip along both edges.
    k = names.index('padded vest'); q = hi[k]['src']; m = np.nonzero(z.part == k)[0]; at = at_[m]; _, band = q['band'](at); hole, front = q['hole'](at), np.where(at[:, 0] > .02, abs(at[:, 2]) - q['gap'](at[:, 1]), 1.); pale = ramp(band, .80, 1.) * (.35 + .5 * noise(at * 24, 81)); z.rgb[m] = np.array(hexa(0x6b2918)) * (1 + .05 * noise(at * 60, 88))[:, None]; toward(z, m, hexa(0x9c5a40), np.clip(pale * .42, 0, .6)); z.rgb[m] *= (.60 + .40 * ramp(band, .06, .42))[:, None]
    crease = ridge(noise(np.stack([at[:, 0] * 90, at[:, 1] * 34, at[:, 2] * 90], 1) + noise(at * 30, 82)[:, None] * 1.2, 83)); z.h[m] += .00075 * crease * ramp(band, .9, .25) + .0004 * noise(at * [130, 60, 130], 84) + .00002 * noise(at * 2600, 89); z.rough[m] = .60 + .10 * noise(at * 40, 85)
    stitch = ramp(band, .20, .12) * ramp(np.sin((at[:, 0] - at[:, 2]) * 1500), -.2, .4); toward(z, m, hexa(0x46180d), stitch * .6); z.h[m] -= .0006 * ramp(band, .17, .08)
    tape = ramp(front, .0135, .0120); toward(z, m, hexa(0x201d1c), tape); z.h[m] -= .0004 * ramp(abs(front - .0135), .0016, 0); teeth = tape * (abs(front - .0030) < .0030) * ramp(np.sin(at[:, 1] * 2100), -.3, .2); toward(z, m, hexa(0x77756e), teeth * .9); z.h[m] += .0009 * teeth; z.rough[m] = np.where(teeth > .5, .35, np.where(tape > .5, .85, z.rough[m]))
    bind = ramp(abs(hole + .009), .0014, .0004); z.h[m] -= .0009 * bind; toward(z, m, hexa(0x46180d), bind * .7); dirt(z, m, .30 * ramp(noise(at * 15, 86), .15, .7) + .22 * ramp(at[:, 1], .10, -.03), 0x3b2a20, 87)
    # Work trousers, once dark blue.
    k = names.index('mindfront_male_trousers_1'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .3, 1.9); knee = sum(near(at * [1, .8, 1], p.rest['calf_' + s] * [1, .8, 1] + [.05, .01, 0], .085) for s in 'lr'); z.rgb[m] = hexa(0x363d49) * (y ** .8)[:, None]; toward(z, m, hexa(0x6d7a8a), np.clip(.55 * knee * (.7 + .5 * noise(at * 40, 91)) + .16 * ramp(y, 1.1, 1.6), 0, .7)); z.h[m] += .00010 * noise(at * [900, 500, 900], 92); z.rough[m] = .92; dirt(z, m, .75 * ramp(at[:, 1], fl + .26, fl + .06) + .22 * knee, 0x6e5a41, 93)
    k = names.index('toigo_ankle_boots_male'); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .3, 1.6); z.rgb[m] = hexa(0x4a3120) * (y ** .8)[:, None]; z.h[m] += .0003 * noise(at * 150, 95) + .0006 * noise(at * [60, 160, 60], 96) * near(at[:, 1:2], np.array([fl + .07]), .03); z.rough[m] = .62; dirt(z, m, .25 + .7 * ramp(at[:, 1], fl + .075, fl + .015), 0x8a7455, 97); z.rough[m] = np.where(at[:, 1] < fl + .05, .92, z.rough[m])


def scarf(z, p, hi, lower):
    """Dark blue silk, twice around the neck and knotted at the side: narrow folds, a soft shine."""
    x0, w, h, y0 = 672, 236, STRIP - 6, z.y0; yy, xx = np.mgrid[0:h, 0:w]; c = np.ones((h, w, 3)) * hexa(0x0c1330); dots = (np.hypot((xx % 24) - 12, (yy % 24) - 12) < 1.5) | (np.hypot(((xx + 12) % 24) - 12, ((yy + 12) % 24) - 12) < 1.5); c[dots] = hexa(0x5b5547); z.spot(x0, y0, w, h, hexa(0x0c1330), .56); z.c[y0:y0 + h, x0:x0 + w, :3] = srgb(c)
    pick_ = lambda *l: [q for q in hi if q['name'] in l]; under_, over_ = (tracer(np.vstack([q['v'] for q in l]), np.vstack([q['f'] + o for q, o in zip(l, np.cumsum([0] + [len(q['v']) for q in l]))])) for l in (pick_('skin', 'jumper'), pick_('camel coat'))); gap = pick_('camel coat')[0]['src']['gap']
    n1, hd = p.rest['neck_01'], p.J('head') if hasattr(p, 'J') else p.rest['head']; wt = np.zeros(26); wt[BONES.index('neck_01')] = .45; wt[BONES.index('spine_03')] = .55; A, B = 42, 11; an = np.arange(A) / A * 2 * np.pi; V, UV, WW = [], [], []
    axis_ = lambda t: n1 + (hd - n1) * (t * .62) + np.array([.004, -.012, 0])
    for j in range(B):
        t = j / (B - 1); c0 = axis_(t); d = np.stack([np.cos(an), np.zeros(A), np.sin(an)], 1); o = np.repeat(c0[None], A, 0); o[:, 1] += .010 * np.cos(an) * -1 - .020 * np.clip(np.cos(an), 0, 1) * (1 - t); L, r, _ = under_.intersects_location(o + d * .16, -d, multiple_hits=False); rad = np.full(A, .066); rad[r] = np.clip(np.linalg.norm(L - o[r], axis=1), .050, .098); wall = np.full(A, .30); L, r, _ = over_.intersects_location(o + d * .035, d, multiple_hits=False); wall[r] = np.linalg.norm(L - o[r], axis=1); wall = np.minimum(np.minimum(np.roll(wall, 1), np.roll(wall, -1)), wall)
        for _ in range(3): rad = .25 * np.roll(rad, 1) + .5 * rad + .25 * np.roll(rad, -1); wall = np.minimum(wall, .25 * np.roll(wall, 1) + .5 * wall + .25 * np.roll(wall, -1))
        fold = .0050 * np.sin(j * 1.55 + 1.2 * np.sin(an * 2 + .4) + an) + .0030 * np.sin(j * 2.9 + an * 3); puff = .010 * np.sin(np.pi * np.clip(t, .02, .98)) ** .6; V.append(o + d * np.minimum(rad + .004 + puff + fold, wall - .0045)[:, None]); UV.append(np.stack([x0 + 4 + (w - 8) * abs(np.arange(A) / A * 2 - 1), np.full(A, y0 + 3 + (h - 6) * t)], 1)); WW.append(np.repeat(((1 - t) * np.eye(26)[BONES.index('spine_03')] + t * np.eye(26)[BONES.index('neck_01')])[None], A, 0))
    V = np.vstack(V); F = np.array([[j * A + i, j * A + (i + 1) % A, (j + 1) * A + (i + 1) % A, (j + 1) * A + i] for j in range(B - 1) for i in range(A)]); F = np.concatenate([F[:, [0, 2, 1]], F[:, [0, 3, 2]]]); n = normals(V, F); out = V - V.mean(0)
    if (n * out).sum(1).mean() < 0: F = F[:, ::-1]; n = -n
    z.add(V, F, np.vstack(UV), np.vstack(WW), CLOTH, n=n, thing=9); A2, rows = A // 3, (0, 3, 6, 10); at_ = lambda j, i: rows[j] * A + (i % A2) * 3; G = np.array([[at_(j, i), at_(j, i + 1), at_(j + 1, i + 1), at_(j + 1, i)] for j in range(3) for i in range(A2)]); G = np.concatenate([G[:, [0, 2, 1]], G[:, [0, 3, 2]]]); G = G if (normals(V, G)[np.unique(G)] * out[np.unique(G)]).sum(1).mean() > 0 else G[:, ::-1]; z.add(V, G, np.vstack(UV), np.vstack(WW), CLOTH, n=n, thing=8)
    # The knot, and two ends that lie on the coat.
    k0 = V[np.argmin(((V - (n1 + [.10, -.012, -.012])) ** 2).sum(1))]; K = pipe([k0 + [.000, .016, .002], k0 + [.010, .006, 0], k0 + [.012, -.006, -.002], k0 + [.004, -.018, -.003]], .0135, 9); z.add(*K, [x0 + 40, y0 + 60], 'spine_03', CLOTH)
    for tail, (dz, L0) in enumerate(((-.011, .15), (.016, .115))):
        P, uv = [], []; x_ = k0[0]
        for a in range(11):
            t = a / 10; y = k0[1] - .012 - L0 * t; mid = k0[2] * (1 - .7 * t) + dz * (1.2 * t + .2 * np.sin(t * 5)); half = .008 + .017 * t; wide = gap(np.array([y]))[0] - .007
            for b in range(5):
                u = b / 4 * 2 - 1; q = np.array([1., y, np.clip(mid + half * u, -wide, wide)]); L, r, _ = under_.intersects_location(q[None], np.array([[-1., 0, 0]]), multiple_hits=False); x = L[0][0] if len(L) else x_; P.append([x + .006 + .004 * np.cos(u * 4 + t * 3 + tail) + .004 * (1 - t), y - .010 * abs(u) * t, q[2]]); uv.append([x0 + 6 + 90 * (u + 1) + 30 * tail, y0 + 4 + (h - 10) * t])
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
    fl = p.floor; at_ = z.at; n1 = p.rest['neck_01']
    # Camel hair: matt and dense, a nap brushed downwards, a shade lighter where it is worn, stitched a finger's breadth from every edge.
    k = names.index('camel coat'); q = hi[k]['src']; m = np.nonzero(z.part == k)[0]; at = at_[m]; nap = .055 * noise(at * [1500, 330, 1500], 131) + .045 * noise(at * [600, 130, 600], 132) + .05 * noise(at * [90, 26, 90], 133); big = noise(at * 11, 134); z.rgb[m] = hexa(0x76553a) * (1 + nap + .05 * big)[:, None]; edge = np.where(at[:, 0] > .0, abs(at[:, 2]) - q['gap'](at[:, 1]), 1.); toward(z, m, hexa(0x8c6b4a), .25 * ramp(edge, .012, .002) + .10 * ramp(big, .2, .8)); st = ramp(abs(edge - .011), .0013, .0003) + ramp(abs(at[:, 1] - q['hem'] - .03), .0015, .0004); z.h[m] += .00007 * noise(at * [1500, 330, 1500], 131) + .00016 * noise(at * [420, 120, 420], 135) - .0008 * np.clip(st, 0, 1); z.rgb[m] *= (1 - .12 * np.clip(st, 0, 1))[:, None]; z.rough[m] = .98
    # Fine wool, the colour of milk with a little tea in it.
    k = names.index('jumper'); m = np.nonzero(z.part == k)[0]; at = at_[m]; rib = np.sin(np.arctan2(at[:, 2], at[:, 0]) * 230); z.rgb[m] = hexa(0xb5aa95) * (1 + .05 * rib + .04 * noise(at * 500, 136))[:, None]; z.h[m] += .00028 * rib; z.rough[m] = .95
    k = names.index('punkduck_female_tight_jeans'); m = np.nonzero(z.part == k)[0]; at = at_[m]; z.rgb[m] = hexa(0x1a1b20) * (1 + .10 * noise(at * [700, 420, 700], 136) + .06 * noise(at * 20, 137))[:, None]; z.h[m] += .0009 * noise(at * [44, 80, 44], 138); z.rough[m] = .93
    k = names.index('toigo_ankle_boots_male'); m = np.nonzero(z.part == k)[0]; at = at_[m]; z.rgb[m] = hexa(0x0f0e0f) * (1 + .15 * noise(at * 90, 139))[:, None]; z.h[m] += .0002 * noise(at * [60, 160, 60], 140); z.rough[m] = np.where(at[:, 1] < fl + .03, .9, .30)


def worn_hanneke(z, p, hi, names):
    fl = p.floor; at_ = z.at; n1 = p.rest['neck_01']
    # Waxed cotton: dark where the wax still is, dry and pale where thirty years have rubbed it off.
    k = names.index('wax jacket'); q = hi[k]['src']; m = np.nonzero(z.part == k)[0]; at = at_[m]; t1, t2, r, an = p.room.along(at); arm = (r < .11) & (t1 > .5); big, mid_ = noise(at * 13, 101), noise(at * 48, 102); z.rgb[m] = hexa(0x2b3220) * (1 + .14 * big + .08 * mid_ + .05 * noise(at * [1200, 900, 1200], 103))[:, None]
    elbow = sum(near(at * [1, .75, 1], p.rest['lowerarm_' + s] * [1, .75, 1] + [-.045, -.005, 0], .055) for s in 'lr'); hem = ramp(at[:, 1], q['hem'] + .035, q['hem']); cuff = arm * ramp(t2, .86, .95); edge = np.where(at[:, 0] > .02, abs(at[:, 2]) - q['gap'](at[:, 1]), 1.); crack = ridge(noise(np.stack([at[:, 0] * 60, at[:, 1] * 85, at[:, 2] * 60], 1) + noise(at * 22, 106)[:, None] * 1.6, 107)); rub = np.clip(.80 * elbow * (.7 + .5 * noise(at * 45, 104)) + .35 * cuff + .30 * hem + .28 * ramp(edge, .010, .0) + .16 * ramp(big + .6 * mid_, .3, 1.1), 0, .85) * (.7 + .4 * noise(at * 120, 105)); toward(z, m, hexa(0x6f6d50), np.clip(rub, 0, 1) * .75)
    z.h[m] += .00022 * crack + .00018 * noise(at * [150, 110, 150], 109) + .00003 * noise(at * [1200, 900, 1200], 108); st = ramp(abs(edge - .008), .0012, .0003); z.h[m] -= .0006 * st; z.rough[m] = np.clip(.46 + .34 * rub + .08 * big, .3, .95)
    # The collar: corduroy, gone bald at the fold.
    c = q['collar'](at); away = np.hypot(at[:, 0] - n1[0], at[:, 2]); c_ = (c > -.075 - .05 * ramp(at[:, 0], .02, .10)) & (away < .112 + .030 * ramp(at[:, 0], .03, .10)) & (lies(p, at) > .0268 + .30 * np.maximum(0, -c) * ramp(-c, 0., .05)); rib = np.sin(np.arctan2(at[:, 2], at[:, 0] - n1[0] + .02) * 120); cc = c_ * 1.; toward(z, m, hexa(0x3f2b1b), cc); z.rgb[m] *= (1 + .20 * rib * cc)[:, None]; z.h[m] += .00055 * rib * cc; toward(z, m, hexa(0x6a5238), cc * .45 * ramp(c, -.012, -.001)); z.rough[m] = np.where(c_, .95, z.rough[m]); dirt(z, m, .22 * ramp(noise(at * 9, 110), .2, .8), 0x3a3327, 111)
    # A shirt with a thin check, the collar gone soft.
    k = names.index('shirt'); m = np.nonzero(z.part == k)[0]; at = at_[m]; a = np.arctan2(at[:, 2], at[:, 0] + .03) * .12; z.rgb[m] = hexa(0xc4bdaa) * (1 + .04 * noise(at * [1400, 1400, 1400], 112))[:, None]; ln = lambda v, w, o: ramp(np.cos((v / w + o) * 2 * np.pi), .72, .90); toward(z, m, hexa(0x5a6b52), .55 * np.maximum(ln(at[:, 1], .022, 0), ln(a, .022, 0))); toward(z, m, hexa(0x8a4a35), .45 * np.maximum(ln(at[:, 1], .022, .5), ln(a, .022, .5))); z.rough[m] = .9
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
    z.add(P, F, uv, 'head', EYE, n=[1, 0, 0], M=np.array(M), thing=8 if p.h.worn is not None else 0)
    if p.h.worn is None: return
    # Near by, the teeth, gums and tongue of the scanned head: what can be seen between the lips.
    worn, all_, F, part_, o = p.h.worn, [], [], [], 0; still, parts = worn.inside(); moved = [worn.inside(dict(FACES[who][k]))[0] for k in MOODS]
    for i, name in enumerate(('M_Teeth', 'M_GumsTongue')):
        f = triangles(parts[name]); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; c = still[f].mean(1) - p.root; f = f[(c[:, 0] > front - (.030 if i == 0 else .040)) & ((normals(still, f)[f].mean(1)[:, 0] > -.25) if i == 0 else True)]
        u, g = np.unique(f, return_inverse=True); g = g.reshape(f.shape); v = still[u] - p.root; g = N.shorten([(v, g, normals(v, g), [.004] * 3, (640, 220)[i], 0)])[0]; k = np.unique(g); g = np.searchsorted(k, g); u = u[k]; all_.append(u); F.append(g + o); part_ += [i] * len(u); o += len(u)
    u, F, part_ = np.concatenate(all_), np.vstack(F), np.array(part_); P = still[u] - p.root; M = np.stack([m[u] - still[u] for m in moved], 1); dark = np.clip((front - .013 - P[:, 0]) / .028, 0, 1); x0, wide_ = 440, 24
    xx, yy = np.meshgrid(np.arange(wide_), np.arange(H)); deep = (yy / H)[..., None]; pink = np.array([.33, .095, .085]) * (1 - .93 * deep ** .8); bone = np.array([.56, .50, .39] if who == 'tomek' else [.52, .45, .34] if who == 'hanneke' else [.54, .49, .40]) * (1 - .95 * deep ** .8)
    for i, c in enumerate((bone, pink)): z.c[y0:y0 + H, x0 + i * wide_:x0 + (i + 1) * wide_, :3] = srgb(np.broadcast_to(c, (H, wide_, 3))); z.c[y0:y0 + H, x0 + i * wide_:x0 + (i + 1) * wide_, 3] = 1; z.s[y0:y0 + H, x0 + i * wide_:x0 + (i + 1) * wide_, :3] = .5; z.s[y0:y0 + H, x0 + i * wide_:x0 + (i + 1) * wide_, 3] = (.24, .30)[i]
    z.add(P, F, np.stack([x0 + wide_ * (part_ + .5), y0 + 2 + (H - 5) * dark], 1), 'head', EYE, n=normals(P, F), M=M, thing=9)


def lashes(z, hi, moves, own_all, lower, dye_, dense=1.25):
    q = next(b for b in hi if b['name'] == 'lash'); x0, w, h = 204, 224, STRIP - 6; t = q['tex']; from PIL import Image; a = np.asarray(Image.fromarray((np.clip(t[..., 3], 0, 1) * 255).astype('u1')).resize((w, h), Image.LANCZOS)) / 255.; z.spot(x0, z.y0, w, h, dye_, .5); z.c[z.y0:z.y0 + h, x0:x0 + w, 3] = np.clip(a * dense, 0, 1); f = q['f']; tuv = q['uv'].reshape(-1, 2); P = q['v'][f].reshape(-1, 3); F = np.arange(len(P)).reshape(-1, 3); W = q['W'][f.ravel()] @ lower.T
    j = cKDTree(z.body).query(P)[1]; z.add(P, F, np.stack([x0 + (tuv[:, 0] % 1.0001) * w, z.y0 + (1 - tuv[:, 1] % 1.0001) * h], 1), W, HAIRY, n=np.repeat(unit_(np.cross(P[1::3] - P[0::3], P[2::3] - P[0::3])), 3, 0), thing=9, M=moves[:, j].transpose(1, 0, 2))


def towel(z, p, everything, hi, lower):
    """An old towel, folded once and thrown over the left shoulder: rubbed thin, two blue stripes and a fringe at each end."""
    x0, w, h, y0 = 672, 236, STRIP - 6, z.y0; yy, xx = np.mgrid[0:h, 0:w]; g = np.random.default_rng(5); terry = .80 + .20 * g.random((h, w)); c = hexa(0xaca48c) * terry[..., None]; v = (yy + .5) / h
    for a, b in ((.075, .100), (.115, .125), (.880, .890), (.905, .930)): c = np.where(((v > a) & (v < b))[..., None], hexa(0x3f5872) * terry[..., None], c)
    stain = noise(np.stack([xx.ravel() / 40, yy.ravel() / 22, 0 * xx.ravel()], 1), 5).reshape(h, w); c = c * (1 - .30 * np.clip(stain, 0, 1) ** 1.2)[..., None] * np.array([1, .97, .90]); z.c[y0:y0 + h, x0:x0 + w, :3] = srgb(c); fringe = np.minimum(v, 1 - v); z.c[y0:y0 + h, x0:x0 + w, 3] = np.where(fringe < .030, ((xx + 2 * np.sin(yy * .6)) % 7 < 4.2) & (fringe > .012 * g.random((1, w))), 1.); z.s[y0:y0 + h, x0:x0 + w, :3] = .5; z.s[y0:y0 + h, x0:x0 + w, 3] = .97
    sh = p.J('l-shoulder'); z0 = sh[2] * .60; K, wid = 21, .150; room = p.room; D = lambda q: np.minimum(room.of(room.trunk, q), room.of(room.all, q)) - .0435; col = []; x = np.arange(-.24, .26, .0025)
    for b in range(K):
        t = b / (K - 1) - .5; front, back = [], []; ys = np.linspace(sh[1] - .01, sh[1] - .36 + .02 * t, 22); yb = np.linspace(sh[1] - .01, sh[1] - .27 - .02 * t, 17); fan = lambda y: z0 + t * wid * (.72 + 1.0 * (sh[1] - y))
        for y in ys: q = np.stack([x, 0 * x + y, 0 * x + fan(y)], 1); k = np.nonzero(D(q) < 0)[0]; e = x[k.max()] if len(k) else .10; front.append([max(e, front[-1][0] - .003) if front else e, y, fan(y)])
        for y in yb: q = np.stack([x, 0 * x + y, 0 * x + fan(y)], 1); k = np.nonzero(D(q) < 0)[0]; e = x[k.min()] if len(k) else -.09; back.append([min(e, back[-1][0] + .003) if back else e, y, fan(y)])
        top = []; yy_ = np.arange(sh[1] - .05, sh[1] + .13, .0025)
        for u in np.linspace(front[0][0], back[0][0], 13)[1:-1]: q = np.stack([0 * yy_ + u, yy_, 0 * yy_ + fan(sh[1])], 1); k = np.nonzero(D(q) < 0)[0]; top.append([u, yy_[k.max()] if len(k) else sh[1], fan(sh[1])])
        col.append(np.array(front[::-1] + top + back))
    G = np.stack(col, 1)
    for _ in range(5): G[1:-1] = .25 * G[:-2] + .5 * G[1:-1] + .25 * G[2:]
    for _ in range(3): G[:, 1:-1] = .25 * G[:, :-2] + .5 * G[:, 1:-1] + .25 * G[:, 2:]
    R_, K = G.shape[:2]; quads = lambda R, K: np.array([[[a * K + b, (a + 1) * K + b, (a + 1) * K + b + 1], [a * K + b, (a + 1) * K + b + 1, a * K + b + 1]] for a in range(R - 1) for b in range(K - 1)]).reshape(-1, 3); F = quads(R_, K); n = normals(G.reshape(-1, 3), F).reshape(R_, K, 3)
    if n[R_ // 2, :, 1].mean() < 0: F = F[:, ::-1]; n = -n
    # Folds run down from the shoulder, where it is gathered. One half lies over the other: that edge is a step.
    u = np.linspace(0, 1, K)[None]; s_ = np.linspace(-1, 1, R_)[:, None]; pleat = .0055 * np.sin(u * 17 + 1.1 * np.sin(s_ * 3) + .4) + .0035 * np.sin(u * 31 - 2 * s_ + 1); step = .0065 * ramp(u - .04 * np.sin(s_ * 5), .60, .64); P = G + n * (.0060 + (np.maximum(pleat, -.002) * (1 - .35 * abs(s_)) + step))[..., None]; rim = lambda A: np.concatenate([A[:, :1], A, A[:, -1:]], 1); Q = rim(P); N_ = rim(n); Q[:, 0] -= n[:, 0] * .010; Q[:, -1] -= n[:, -1] * .012; Q[:, 0, 2] += np.sign(P[:, 1, 2] - P[:, 0, 2]) * .004; Q[:, -1, 2] += np.sign(P[:, -2, 2] - P[:, -1, 2]) * .004
    K2 = K + 2; F2 = quads(R_, K2); F2 = F2 if (F2[0] == quads(2, K2)[0]).all() and (F[0] == quads(2, K)[0]).all() else F2[:, ::-1]; V = Q.reshape(-1, 3); nn = normals(V, F2); d_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G.mean(1), axis=0), axis=1))]; d_ /= d_[-1]; uu = np.r_[0, np.arange(K) / (K - 1), 1]; uv = np.stack([np.tile(x0 + 2 + (w - 4) * uu, R_), np.repeat(y0 + 1 + (h - 2) * d_, K2)], 1); vest = next(q for q in hi if q['name'] == 'padded vest'); d1, j1 = cKDTree(vest['v']).query(V, k=30); W = (vest['W'][j1] @ lower.T * (1 / (d1 + .01))[..., None]).sum(1); W /= W.sum(1, keepdims=True)      # it lies on the vest, so it goes where the vest goes
    # It lies on top, always: wherever something below would show through, it is lifted, and its neighbours with it.
    from scipy.ndimage import maximum_filter, gaussian_filter as gf_
    for _ in range(2):
        L_, r_, _j = everything.intersects_location(V + nn * .020, -nn, multiple_hits=False); up_ = np.zeros(len(V)); up_[r_] = np.maximum(0, .020 - np.linalg.norm(L_ - V[r_] - nn[r_] * .020, axis=1) + .0045); up_ = up_.reshape(R_, K2); up_ = np.maximum(up_, gf_(maximum_filter(up_, 3), (1.2, .7))); V = V + nn * up_.ravel()[:, None]; nn = normals(V, F2)
    z.add(V, F2, uv, W, CLOTH, n=nn, thing=9); rows, cols = np.r_[0:R_ - 1:4, R_ - 1], np.r_[0:K2 - 1:5, K2 - 1]; pick_ = (rows[:, None] * K2 + cols[None]).ravel(); F3 = quads(len(rows), len(cols)); F3 = F3 if (F2[0] == quads(2, K2)[0]).all() else F3[:, ::-1]; z.add(V[pick_], F3, uv[pick_], W[pick_], CLOTH, n=nn[pick_], thing=8)      # and plainer for the light level


def strings(z, p, hi, lower):
    """The cord of the hood: two ends, knotted, never the same length."""
    cord, tip = z.ink(0xb7b2a4, .9), z.ink(0x8f8a7d, .9); n1 = p.rest['neck_01']; room = p.room; body = next(q for q in hi if q['name'] == 'hoodie'); tree = cKDTree(body['v']); x = np.arange(.0, .24, .002); wt = lambda P: body['W'][tree.query(P, k=4)[1]].mean(1) @ lower.T
    for s, L0 in ((-1, .125), (1, .150)):
        path = [[n1[0] + .092, n1[1] - .072, s * .0125]]
        for t in np.linspace(.12, 1, 9): y = n1[1] - .078 - L0 * t; zz = s * (.014 + .012 * np.sin(t * 2.4) + .004 * t); q = np.stack([x, 0 * x + y, 0 * x + zz], 1); e = x[np.nonzero(room.of(room.all, q) < .0175)[0].max()]; path.append([e + .0025 + .004 * (1 - t), y, zz])
        path = np.array(path); path[1:-1] = .25 * path[:-2] + .5 * path[1:-1] + .25 * path[2:]; V, F = pipe(path, .0021, 6); z.add(V, F, cord, wt(V), CLOTH, thing=9); e = path[-1]; V, F = pipe([e + [0, .005, 0], e + [.001, .001, 0], e + [0, -.004, 0]], .0042, 7); z.add(V, F, cord, wt(V), CLOTH, thing=9); V, F = pipe([e + [0, -.003, 0], e + [.0005, -.012, 0], e + [.001, -.020, 0]], .0026, 6); z.add(V, F, tip, wt(V), CLOTH, thing=9)


def pick(z, p, everything):
    red, steel = z.ink(0xa5341f, .45), z.ink(0x83868a, .35); y = .035; q = everything.intersects_location(np.array([[-1., y, .082]]), np.array([[1., 0, 0]]), multiple_hits=False)[0]; x = (q[0][0] if len(q) else -.12) - .008
    V, F = pipe([[x, y - .02, .082], [x - .002, y + .03, .084], [x - .003, y + .062, .086]], .0078, 7); z.add(V, F, red, 'pelvis', THING); V, F = pipe([[x - .003, y + .06, .086], [x - .004, y + .088, .087], [x - .006, y + .108, .089], [x - .022, y + .116, .090], [x - .032, y + .108, .090]], .0032, 6); z.add(V, F, steel, 'pelvis', THING)


def glasses(z, p, everything, hi, lower):
    """Reading glasses on a cord. She puts them on for a list and for nothing else."""
    horn, wire, cord = z.ink(0x3a2416, .30), z.ink(0x9a8f7a, .3), z.ink(0x2b2119, .8); n1 = p.rest['neck_01']; yg = n1[1] - .205; coat = next(q for q in hi if q['name'] == 'wax jacket'); tree = cKDTree(coat['v']); wt = lambda P: coat['W'][tree.query(P, k=3)[1]].mean(1) @ lower.T
    def front(y, zz): q = everything.intersects_location(np.array([[1., y, zz]]), np.array([[-1., 0, 0]]), multiple_hits=False)[0]; return q[0][0] if len(q) else .1
    x = max(front(yg + d, s * .03) for d in (-.015, 0, .015) for s in (-1, 0, 1)) + .010; tilt = axis([0, 0, 1], .30); a = np.arange(18) / 18 * 2 * np.pi; put = lambda q: np.asarray(q) @ tilt.T + [x, yg, .004]
    for s in (-1, 1):
        e = np.stack([0 * a, .0165 * np.sin(a) * (1 - .12 * np.cos(2 * a)), s * .031 + .0225 * np.cos(a)], 1); V, F = pipe(put(e), .0017, 5, True); z.add(V, F, horn, wt(V), THING, thing=9)
        V, F = pipe(put([[-.002, .007, s * .053], [-.010, .006, s * .055], [-.013, .003, s * .03], [-.014, .000, -s * .035]]), .0015, 4); z.add(V, F, horn, wt(V), THING, thing=9)
        # The cord: up over the breast, over the collar and round behind the neck.
        path = [put([-.010, .006, s * .056])]; y1 = n1[1] + .010
        for t in np.linspace(.10, 1, 11): y = yg + (y1 - yg) * t; zz = s * (.056 + .016 * np.sin(t * np.pi / 2)); path.append([front(y, zz) + .0050, y, zz])
        for ph in np.linspace(1.35, np.pi, 8): d = np.array([np.cos(ph), 0, s * np.sin(ph)]); o = np.array([n1[0] - .005, y1 + .018 * np.sin((ph - 1.35) / 1.8 * np.pi / 2), 0]); q = everything.intersects_location(np.array([o + d * .4]), np.array([-d]), multiple_hits=False)[0]; path.append((q[0] if len(q) else o + d * .07) + d * .0035)
        path = np.array(path); k = path.copy(); k[1:-1] = .25 * path[:-2] + .5 * path[1:-1] + .25 * path[2:]; V, F = pipe(k, .0014, 4); z.add(V, F, cord, wt(V), THING, thing=9)
    V, F = pipe(put([[0, .005, -.0095], [.001, .008, 0], [0, .005, .0095]]), .0016, 4); z.add(V, F, horn, wt(V), THING, thing=9)


# Hair -------------------------------------------------------------------------
def tomeks(x, p, eye, hue, lower):
    """Ash blond, three weeks after the barber and twelve hours under a cap: flat on top, a dent all round, the ends below it stand off."""
    z = p.scalp; cast_hair.bundles(x, 1130, 8, hue * [.86, .88, .92], 11, strands=15, thin=.80, tip=1.36, fan=(1.0, .35), end=(.35, .65), vary=(.55, .80), root=.66)
    def look(q, n, r):
        d = q - z.eye; top = ramp(d[:, 1], .040, .085); side = 1 - top; c = z.c + [-.045, .10, .010]; way = (q - c) * [1.2, .5, 1.] / .10 + np.array([.50, 0, -.42]) * top[:, None] + np.array([-.35, -1.0, 0]) * side[:, None] + .20 * np.stack([noise(q * 55, 24), 0 * d[:, 0], noise(q * 55, 25)], 1) + r.normal(0, .13, q.shape); ring = np.exp(-((d[:, 1] - .052 + .10 * (d[:, 0] + .085) * .15) / .010) ** 2) * ramp(d[:, 0], .0, -.03); below = ramp(d[:, 1], .050, .036) * ramp(d[:, 1], -.05, .0)
        front = ramp(d[:, 0], -.035, -.004) * top; long = (.0140 + .0130 * top * (1 - .35 * front)) * (.65 + .7 * r.random(len(q))); high = (.0011 + .0046 * top + .0012 * below) * (.4 + .9 * r.random(len(q))) * (1 - .70 * ring); return way, long, .0062 - .0022 * front, high, high * .9 + (.0026 * below + .0060 * front * r.random(len(q)) + .0016 * top * r.random(len(q)) ** 2) * (1 - .8 * ring) + .0006
    cast_hair.comb(x, z, 4200, look, lower, HAIRY, 1130, 8, 21, steps=1, curl=.16, edge=.034, plain=420)


def hannekes(x, p, eye, hue, lower):
    """White and straight, cut by herself before a mirror: parted on her left, the fringe pushed to the other side, the nape a little ragged."""
    z = p.scalp; cast_hair.bundles(x, 1130, 8, np.array([.60, .585, .55]), 12, strands=16, thin=1.25, tip=1.35)
    def look(q, n, r):
        d = q - z.eye; top = ramp(d[:, 1], .050, .090); part_ = d[:, 2] + .026; over = np.where(part_ > 0, 1., -1.); front = ramp(d[:, 0], -.055, .0) * ramp(d[:, 1], .03, .06); back = ramp(d[:, 0], -.09, -.13); way = np.stack([.10 * front - .30 * (1 - top) + .55 * front * (part_ > 0) - .5 * back * top, -1.10 * (1 - .55 * top), over * (.9 * top + .15)], 1) + r.normal(0, .10, q.shape); low = ramp(d[:, 1], .0, -.04); long = (.046 + .016 * top + .010 * front - .022 * low) * (.75 + .45 * r.random(len(q))); layer = r.random(len(q)); lift = np.exp(-(part_ / .012) ** 2) * top; high = (.0040 + .0090 * top - .0020 * low) * (.35 + .75 * layer) * (1 - .55 * lift); return way, long, .0075, high, high * (.45 + .35 * layer) + .0016
    cast_hair.comb(x, z, 1650, look, lower, HAIRY, 1130, 8, 22, steps=3)


def philippas(x, p, eye, hue, lower):
    z = p.scalp; grey = np.array([.185, .178, .168]); cast_hair.nap(x, z, grey, lower, HAIRY, 1130); cast_hair.bundles(x, 1964, 2, grey, 13, strands=11, thin=1.2, tip=1.3, w=40)
    def look(q, n, r): way = r.normal(0, 1., q.shape); full = ramp(z.line(q), .0, .026); high = (.0030 + .0022 * r.random(len(q))) * (.18 + .82 * full); return way, .0012 + .0018 * full, .0010 + .0026 * full, high * .7, high
    cast_hair.comb(x, z, 1500, look, lower, HAIRY, 1964, 2, 23, steps=1, w=40, far=False, edge=.060)


def tuck(P, N, f, kind, M, eye):
    """Lips that press fold inwards, and the lining of the mouth, thinned as it is, came out through the chin. What
    faces backwards there stays three millimetres behind what faces forward, in every mood."""
    r = P - eye; near = (kind == SKIN) & (r[:, 0] > -.045) & (r[:, 1] < -.050) & (r[:, 1] > -.115) & (abs(r[:, 2]) < .036); out, lining = np.nonzero(near & (N[:, 0] > .25))[0], np.nonzero(near & (N[:, 0] < .12))[0]; M = M.copy(); rest = cKDTree(P[out][:, 1:]).query(P[lining][:, 1:], k=5)[1]; behind = np.clip((P[out][rest, 0].min(1) - P[lining, 0] - .0015) / .0015, 0, 1)
    # The edge of a lip is seen and stays. It lies where the profile dips between the lips, and a centimetre below that nothing is an edge.
    import trimesh
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    y = np.arange(-.055, -.095, -.0005); hit, ray, _ = RayMeshIntersector(trimesh.Trimesh(P, f[near[f].all(1)], process=False)).intersects_location(np.c_[np.full(len(y), .3), y, np.zeros(len(y))] + eye, np.tile([-1., 0, 0], (len(y), 1)), multiple_hits=False)
    x = np.full(len(y), -9.); x[ray] = hit[:, 0]; mouth = y[max(range(12, len(y) - 12), key=lambda i: min(x[i - 12:i].max(), x[i + 1:i + 13].max()) - x[i])] + eye[1]
    behind = np.maximum(behind, np.clip((mouth - P[lining, 1] - .007) / .004, 0, 1)); print('  mouth', round(1e3 * (mouth - eye[1])), 'mm from the eyes')
    # The gum of the lower row hangs on the jaw, and where a smile thins the lip it would come through as well.
    gum = np.nonzero((kind == EYE) & (r[:, 0] > -.045) & (P[:, 1] < mouth - .010) & (r[:, 1] > -.115) & (abs(r[:, 2]) < .036))[0]; lining, behind = np.r_[lining, gum], np.r_[behind, np.ones(len(gum))]
    for i in range(M.shape[1]):
        q, s_ = P[lining] + M[lining, i], P[out] + M[out, i]; d, j = cKDTree(s_[:, 1:]).query(q[:, 1:], k=5); over = np.clip(q[:, 0] - (s_[j, 0].min(1) - .003), 0, .005) * (d[:, 0] < .006) * behind; M[lining, i, 0] -= over; print('  lining taken back', list(MOODS)[i], int((over > 0).sum()), 'of', len(lining), 'at most', round(1000 * over.max(), 1), 'mm')
    return M


HAIRDO = dict(tomek=tomeks, hanneke=hannekes, philippa=philippas)


def unholed(f, head, keep, most=60):
    """What nobody sees is left out, but a few triangles alone in a face are a hole, whatever the rays say: a fold under the lip, a lobe."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    out = np.nonzero(head & ~keep)[0]; g = f[out]; n = f.max() + 1
    _, own = connected_components(coo_matrix((np.ones(2 * len(g)), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), (n, n)), False)
    patch = own[g[:, 0]]; size = np.bincount(patch, minlength=n); back = size[patch] <= most; keep = keep.copy(); keep[out[back]] = True
    print('  holes closed', len(np.unique(patch[back])), 'triangles', back.sum(), 'larger ones', sorted(size[size > most].tolist())); return keep


# Building --------------------------------------------------------------------
def handed(p, hi, sk, who, lib, moves):
    """The two movements of the hands lie where a face has its first two."""
    if who not in HANDS: return moves
    rest, wide = cast_hand.ways(p, hi[sk]['v'], hi[sk]['W'], list(lib.bones)); on = np.abs(rest).sum(1) + np.abs(wide).sum(1) > 1e-7; out = moves.copy(); out[:, on] = 0; out[0] += rest; out[1] += wide; print('  the fingers move by at most', round(np.linalg.norm(rest, axis=1).max(), 3), round(np.linalg.norm(wide, axis=1).max(), 3)); return out


def build(who, shop, work):
    import time, xatlas
    t0 = time.time(); tick = lambda s: print(f'  {who} {s} {time.time() - t0:.0f} s', flush=True); lib, closet = shop; p, names, s = person(who, shop); hi = shapes(p, names, who, work); rest, h = p.rest, p.h; head_y = rest['neck_01'][1]; eye = (p.J('l-eye') + p.J('r-eye')) / 2; p.scalp = cast_hair.Scalp(p, who, eye); tick('sewn')
    solid = [q for q in hi if not q['alpha']]; join = lambda l: (np.vstack([q['v'] for q in l]), np.vstack([q['f'] + o for q, o in zip(l, np.cumsum([0] + [len(q['v']) for q in l]))])); everything = tracer(*join(solid)); worn = tracer(*join([q for q in solid if q['name'] not in N.HAIR]))
    body_moves = np.stack([h.worn.way(dict(FACES[who][k])) if h.worn is not None else sum(lib.target('faceunits/' + n) * w for n, w in FACES[who][k]) @ (np.array([[0., 0, 1], [0, 1, 0], [-1, 0, 0]]) * .1).T for k in MOODS]);      # who has no scanned head moves by the drawn ones
    sk = names.index('skin'); own = cKDTree(h.v).query(p.parts[sk]['v'])[1]; moves = body_moves[:, own]
    lower = np.zeros((26, len(lib.bones)))
    for a, b in enumerate(lib.bones):
        c = N.bone_of(b)
        if who in COUNTS and b.endswith('_r') and b.startswith(('middle', 'ring', 'pinky')): c = 'hand_r'
        lower[BONES.index(c), a] = 1
    # Which triangles stay: all that can ever be seen, thinned as far as their outline allows.
    flesh_ = h.v[np.unique(h.lib.faces[h.lib.group == 'body'])]; jobs, which = [], []; hip_ = rest['pelvis']; lipd = np.minimum(*(cKDTree(l).query(hi[sk]['v'])[0] for l in N.lipline(p)))
    for k, q in enumerate(hi):
        name = q['name']
        if q['alpha']: continue
        v, f = q['v'], q['f']; vis = N.seen(everything if name == 'eyes' else tracer(*join([o for o in solid if o is not q and o['name'] not in N.HAIR])), v, f, 48); keep = vis > (.0 if name in N.HAIR else .008)
        if name == 'skin': hd = v[f, 1].min(1) > head_y; side_ = (abs(v[f[hd]].mean(1)[:, 2]) > .050) & (v[f[hd]].mean(1)[:, 1] > eye[1] - .10); keep[hd] = (vis[hd] > .008) & (N.seen(everything, v, f[hd], 48) > .008) | side_; lips = np.abs(moves[0]).sum(1) > .001; nr = np.zeros(len(v), bool); nr[np.unique(f[keep])] = True; keep = unholed(f, hd, keep); keep &= sleeveless(p, v[f].mean(1)) if who == 'tomek' else True; keep |= (lipd[f] < .012).all(1) | (nr[f].any(1) & lips[f].all(1))
        if name == 'skin' and who in HIDE: keep &= ~HIDE[who](p, v[f].mean(1))
        if (who, name) in UNDER: keep &= ~UNDER[who, name](p, v[f].mean(1), hi)
        if name == 'skin' and who == 'tomek':                 # the neck goes on well inside the collar, so that its cut edge is never seen
            c_ = v[f].mean(1); nk = (abs(c_[:, 1] - head_y) < .075) | (abs(c_[:, 2]) > .058) & (abs(c_[:, 1] - eye[1] + .03) < .08)      # and the ears are whole
            for _ in range(4): nr = np.zeros(len(v), bool); nr[np.unique(f[keep])] = True; keep |= nr[f].any(1) & nk
        elif name in N.HAIR: keep[:] = True
        else:
            if name == 'tshirt': keep |= v[f].mean(1)[:, 1] - (head_y + .024 - .62 * (v[f].mean(1)[:, 0] - rest['neck_01'][0])) > -.024
            if name == 'hoodie': arm = q['W'][:, [i for i, b in enumerate(lib.bones) if b.startswith(('upperarm', 'lowerarm'))]].sum(1); keep |= (arm > .12)[f].any(1) & (p.room.of(p.room.all, v[f].mean(1)) > .0065)
            for _ in range(2): nr = np.zeros(len(v), bool); nr[np.unique(f[keep])] = True; keep |= nr[f].sum(1) >= 2
            if name in SEWN and name != 'camel coat':        # the lining stays only where one looks into the garment. Thinned out, it came through in dark shards.
                c_, n_ = v[f].mean(1), unit_(q['n'][f].sum(1)); L_, r_, j_ = everything.intersects_location(c_ + n_ * .0008, n_, multiple_hits=False); whose = np.concatenate([np.full(len(o['f']), i) for i, o in enumerate(hi) if not o['alpha']]); lining = np.zeros(len(f), bool); lining[r_] = (whose[j_] != k) & (np.linalg.norm(L_ - c_[r_], axis=1) < .08); hid = np.zeros(len(f), bool); hid[lining] = N.seen(everything, v, f[lining], 48) < .05; keep &= ~hid
        stands = ramp(v[:, 1] - (rest['neck_01'][1] + .020 - .62 * (v[:, 0] - rest['neck_01'][0])), 0, .010) if name == 'white shirt' else None
        if stands is not None: keep |= (stands[f] > .5).any(1)      # a collar is looked at from in front, from above and past the neck: it is whole, or its edge is torn
        f = f[keep]; bone = np.array(lib.bones)[q['W'].argmax(1)]; fields = [q['n']]; weights = [.012 if name == 'skin' else .010] * 3
        if stands is not None: fields += [v * (4. * stands)[:, None]]; weights += [1.] * 3
        if name == 'skin':
            d = np.linalg.norm((v - (eye + [0, -.035, 0])) * [.6, 1, 1.1], axis=1); face = np.clip(1.6 - d / .062, 0, 1); hand = np.array([b.startswith(('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')) for b in bone]); fields += [v * (3.2 * face + (3.0 if who in HANDS else 1.4) * hand + .7 * (v[:, 1] > head_y))[:, None], moves[0] * 3., moves[5] * 4., np.clip(1 - lipd / .010, 0, 1)[:, None] * v * 3.]; weights += [1.] * 12; want = 4400 if who not in HANDS else 4600
        else: want = {'eyes': 400, 'padded vest': 2800, 'hoodie': 3200, 'tshirt': 900, 'wax jacket': 6650, 'shirt': 1100, 'camel coat': 6900, 'jumper': 900, 'mindfront_male_trousers_1': 1100, 'punkduck_female_tight_jeans': 500, 'toigo_ankle_boots_male': 700, 'punkduck_riding_boots': 800, **WANT}.get(name, 1500)
        if name in OUTER:      # what stands against the sky at a metre and a half: shoulders, upper arms, collar
            near_ = sum(np.exp(-(((v - (rest['upperarm_' + b] + [0, .02, 0])) ** 2).sum(1)) / .115 ** 2) for b in 'lr') + .6 * np.exp(-(((v - (rest['neck_01'] + [0, .02, 0])) ** 2).sum(1)) / .11 ** 2); fields += [v * (2.2 * np.clip(near_, 0, 1))[:, None]]; weights += [1.] * 3
        jobs.append((v, f, np.hstack(fields), weights, want, 0)); which.append(k)
    short = N.shorten(jobs); print('  ', {hi[k]['name']: (len(j[1]), len(f)) for k, j, f in zip(which, jobs, short)}); moves = handed(p, hi, sk, who, lib, moves); P, Nn, W, Fl, part, kind, M = [], [], [], [], [], [], []; o = 0
    for k, f in zip(which, short):
        q = hi[k]; u, inv = np.unique(f, return_inverse=True); f = inv.reshape(f.shape); name = q['name']; P.append(q['v'][u]); Nn.append(q['n'][u]); W.append(q['W'][u] @ lower.T); Fl.append(f + o); part += [k] * len(f); o += len(u); kind += [SKIN if name == 'skin' else EYE if name == 'eyes' else HAIRY if name in N.HAIR else LEATHER if 'boots' in name or 'shoe' in name else CLOTH] * len(u); M.append(moves[:, u].transpose(1, 0, 2) if name == 'skin' else np.zeros((len(u), 6, 3)))
    P, Nn, W, Fl, part, kind, M = np.vstack(P), np.vstack(Nn), np.vstack(W), np.vstack(Fl), np.array(part), np.array(kind), np.vstack(M); tick('shapes')
    is_skin = kind == SKIN; d = np.linalg.norm((P - (eye + [0, -.03, 0])) * [.5, 1, 1], axis=1); grow = np.ones(len(P)); grow[is_skin] = 1.5 + (2.7 if who in cast_face.FACE else 1.75) * np.clip(2. - d / .062, 0, 1)[is_skin]; grow[kind == EYE] = 3.4; grow[kind == HAIRY] = 1.35; grow[P[:, 1] < p.floor * .5] *= .8; grow = np.where(is_skin & (np.min([np.linalg.norm(P - (rest['hand_' + b] * .45 + rest['middle_01_' + b] * .55), axis=1) for b in 'lr'], 0) < .135), HANDS[who][1], grow) if who in HANDS else grow; grow[(kind == CLOTH) & (P[:, 1] < -.18)] *= .70 if who in HANDS else 1.; g3 = ((P - eye) * grow[:, None]).astype('f4')
    atlas = xatlas.Atlas(); atlas.add_mesh(g3, Fl.astype('u4')); co = xatlas.ChartOptions(); co.max_cost = 9; co.normal_deviation_weight = 1.; co.max_iterations = 3; co.roundness_weight = .01; co.straightness_weight = 6; po = xatlas.PackOptions(); po.padding = 5; po.bruteForce = False; po.create_image = False; lo, up, best = 480. if who not in HANDS else 330., 1150., None
    for _ in range(7):
        t = (lo + up) / 2; po.texels_per_unit = t; po.resolution = 0; atlas.generate(co, po)
        if atlas.atlas_count == 1 and max(atlas.width, atlas.height) <= SIZE and min(atlas.width, atlas.height) <= SIZE - STRIP: lo = t; vm, idx, uv = atlas[0]; uv = uv * [atlas.width, atlas.height]; best = (t, vm.astype(int), idx.astype(int), uv if atlas.height <= SIZE - STRIP else uv[:, ::-1].copy(), atlas.chart_count)
        else: up = t
    t, vm, idx, uv, charts = best; P, Nn, W, kind, M = P[vm], Nn[vm], W[vm], kind[vm], M[vm]; tick(f'unwrapped, {t:.0f} texels a metre, {charts} pieces')
    z = Sheet(hi, P, Nn, idx, part, uv, kind, closet, lib); tick('sampled'); hue = np.array(hexa(s['hair'])); flesh(z, p, hi, who, eye); drawn = cast_face.skin(z, p, hi, who, eye, os.path.dirname(lib.assets)) if who in cast_face.FACE else None; hands_(z, p, who); scalp(z, p, hi, who, eye, hue); globals()['worn_' + who](z, p, hi, names); e_ = z.name == 'eyes'; z.relief()      # the game paints the eyes itself; only the shade of the lids comes from here
    tick('painted'); ao = bare = z.sky(everything); ao = np.where(np.isin(z.name, list(N.HAIR)), .66 + .34 * ao, np.where(z.name == 'skin', .30 + .70 * ao if who not in cast_face.FACE else .62 + .38 * ao, .20 + .80 * ao)); z.rough[e_] = np.clip(ao[e_], .05, 1); tick('sky'); a_ = np.clip((z.a - .10) / .55, 0, 1); a_ = np.where(z.name == 'skin', .6 + .4 * np.clip(bare, 0, 1), a_) if who in cast_face.FACE else a_      # how much of the sky a place on the skin sees goes along, so that a lamp cannot shine into an eye socket (cast-body.ts)
    q = np.dstack([z.grid(z.rgb * ao[:, None]), z.grid(a_), z.grid(z.nor), z.grid(np.clip(z.rough, .04, 1))]); empty = z.grid(np.ones(len(z.a))) < .5
    from scipy.ndimage import distance_transform_edt as edt
    i1 = edt(empty | (q[..., 3] < .3), return_distances=False, return_indices=True); i2 = edt(empty, return_distances=False, return_indices=True); r_ = q[i2[0], i2[1]]; colour = np.dstack([srgb(q[i1[0], i1[1], :3]), r_[..., 3]]); slope = np.dstack([r_[..., 4:7] * .5 + .5, r_[..., 7]]); used = ~empty; used[SIZE - STRIP:] = True
    A = dict(P=[P], N=[Nn], W=[W], uv=[uv], kind=[kind], M=[M], F=[idx], thing=[np.zeros(len(P), int)]); x = Extra(A, colour, slope, SIZE - STRIP); x.body = h.v; mouth(x, p, who, body_moves)
    if drawn: tree = cKDTree(x.body); cast_face.lashes(x, drawn[0], body_moves, tree, HAIRY, who)
    else: lashes(x, hi, body_moves, own, lower, *dict(hanneke=(hexa(0x6a645a), .75), tomek=(hexa(0x6b4d30), .62)).get(who, (hexa(0x1c130d), 1.)))
    HAIRDO[who](x, p, eye, hue, lower)
    if who in EXTRAS: EXTRAS[who](x, p, worn, hi, lower)
    elif who == 'tomek': towel(x, p, worn, hi, lower); strings(x, p, hi, lower); pick(x, p, worn)
    elif who == 'philippa': scarf(x, p, hi, lower); studs(x, p); sheet(x, p)
    else: glasses(x, p, worn, hi, lower)
    n0, F2 = 0, []
    for v_, f_ in zip(A['P'], A['F']): F2.append(f_ + n0); n0 += len(v_)
    P, Nn, W, uv, kind, M, thing = (np.concatenate(A[k]) for k in ('P', 'N', 'W', 'uv', 'kind', 'M', 'thing')); full = np.vstack(F2); nb, nv = len(idx), len(vm); fields = np.hstack([uv[:nv] / SIZE * .5, Nn[:nv] * .006]); lite = np.vstack([*N.shorten([(P[:nv], full[:nb][part == k], fields, [1.] * 5, max(24, int((part == k).sum() * (.148 if hi[k]['name'] == 'skin' else .118 if hi[k]['name'] == 'camel coat' else .078))), 0) for k in np.unique(part)]), full[nb:][np.isin(thing[full[nb:, 0]], (0, 8))]]); full = np.vstack([full[:nb], full[nb:][thing[full[nb:, 0]] != 8]])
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
    M = tuck(P, Nn, full, kind, M, eye); np.savez(f'{work}/{who}.npz', P=P, N=Nn, W=W, uv=uv, kind=kind, M=M, thing=thing, full=full, lite=lite, joints=np.array(J), turns=np.array(turns), poses=np.array(poses), rises=np.array(rises), floor=p.floor, colour=(np.clip(colour, 0, 1) * 255 + .5).astype('u1'), slope=(np.clip(slope, 0, 1) * 255 + .5).astype('u1'), used=used, eye=eye); tick(f'done: {len(P)} vertices, {len(full)} / {len(lite)} triangles')


def bent(z, pose, add=None):
    """The figure bent as the game does it. `add` is a mood."""
    from scipy.spatial.transform import Rotation as Ro
    k = list(z['poses']).index(pose); local = Ro.from_quat(z['turns'][k]).as_matrix(); J = z['joints']; G, M = {}, []
    for b, name in enumerate(BONES): u = UP[name]; R = local[b] if u is None else G[u][:3, :3] @ local[b]; at = J[b] if u is None else (G[u] @ np.append(J[b], 1))[:3]; G[name] = about(R, J[b], at); M.append(G[name])
    P = z['P'] + (z['M'][:, MOODS.index(add)] if add in MOODS else 0); return skin(P, z['W'], M), M


QUALITY = 90, 90                                           # of the pictures of colour and of slope
# Whose pictures are kept at half their size: nobody comes nearer to them than three metres.
HALF = set()
# Triangles that go before the packing, by person: a function of the finished body.
TRIM = {}


def pack(work, out, whos):
    """4 bytes: length of the table; the table; then numbers and pictures. web/people/cast-pack.ts reads it."""
    quality = QUALITY
    import io
    from PIL import Image
    from crowd_pack import calm, small3, squeeze
    table, body, at = [], [], 0
    def put(b):
        nonlocal at
        body.append(b); a = at; at += len(b); return [a, len(b)]
    def image(a, q, who):
        f = io.BytesIO(); i = Image.fromarray(a, 'RGBA'); i = i.reduce(2) if who in HALF else i; i.save(f, 'WEBP', quality=q, method=6, exact=True, alpha_quality=80); return f.getvalue()
    for who in whos:
        z = dict(np.load(f'{work}/{who}.npz')); z['full'] = z['full'][~TRIM[who](z)] if who in TRIM else z['full']; u, first = np.unique(np.concatenate([z['full'].ravel(), z['lite'].ravel()]), return_index=True); order = u[np.argsort(first)]; new = np.full(len(z['P']), -1); new[order] = np.arange(len(order)); W = z['W'][order]; top = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); w8 = np.floor(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
        M = np.round(np.clip(z['M'][order] * 20000, -32000, 32000)).astype('i2'); moving = np.nonzero(abs(M).reshape(len(M), -1).max(1) > 2)[0]
        streams = [squeeze(np.round(z['P'][order] * 12000).astype('i2')), squeeze(np.round(np.clip(z['uv'][order] / SIZE, 0, 1) * 65535).astype('u2')), squeeze(np.round(z['N'][order] * 127 + 128).astype('u1')), squeeze(np.hstack([top, z['kind'][order][:, None], w8]).astype('u1')), squeeze(moving.astype('u2')[:, None]), squeeze(M[moving].reshape(-1, 18)), new[z['full']].astype('<u2').tobytes(), new[z['lite']].astype('<u2').tobytes(), np.round(z['joints'] * 6000).astype('<i2').tobytes(), small3(z['turns'].reshape(-1, 4)).astype('<u4').tobytes()]
        # Numbers are aligned to four bytes for the reader.
        raw = b''.join(s + b'\0' * (-len(s) % 4) for s in streams); used = z['used']; from scipy.ndimage import binary_dilation as grow_; used = grow_(used, iterations=6)
        row = dict(who=who, points=len(order), moving=len(moving), full=len(z['full']), lite=len(z['lite']), floor=float(z['floor']), poses=[str(a) for a in z['poses']], rises=[float(a) for a in z['rises']], data=put(zlib.compress(raw, 9)), colour=put(image(calm(z['colour'], used), quality[0], who)), slope=put(image(calm(z['slope'], used), quality[1], who))); table.append(row); print(who, {k: row[k][1] // 1024 for k in ('data', 'colour', 'slope')}, 'KB')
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

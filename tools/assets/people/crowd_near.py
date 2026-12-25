"""The nearest of the public as figures of about 2,500 triangles. Everybody on
the cards of crowd.py exists here once more with the same face, clothes and
bearing, so that a card can hand over to its figure without anyone noticing.

    crowd_near.py DATA WORK build [seated:0,3 rail:2 ...]   one file per person in WORK
    crowd_near.py DATA WORK proof OUT.png [seated:0,3] [az=.4] [pose=watch,up] [big=2] [lod=1] [face]
    crowd_near.py DATA WORK pack public/crowd/near.bin      everyone in one file for the game

A figure keeps the vertices of its garments, so it bends as they do. Folds,
seams, brows and lashes are baked from the full figure into two small pictures:
colour with the outline of the hair, and the slope of the surface in the frame
of the resting body with the mask of the cloth that takes its colour in the game.
"""
import json, os, struct, subprocess, sys, tempfile, zlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import crowd as C
from crowd import BROWN, SAND, SILVER, Closet, Library, Person, RAIL, SEATED, FANS, STANDING, dressed, hexa, linear, noise, srgb, unit
from human import axis, normals
import numba as nb
from scipy.spatial import cKDTree
from PIL import Image

SIZE, STRIP = 512, 40                                    # a tile, and the strip for things held and worn
HERE = os.path.dirname(os.path.abspath(__file__))
PLAINHAIR = {'culturalibre_hair_05', 'culturalibre_hair_17'}
HAIR = PLAINHAIR | {'bob02', 'toigo_blunt_bob', 'toigo_curled_under_bob', 'toigo_inverted_bob', 'elvs_short_daisy_hair', 'elvs_daisy_hair', 'elvs_hazel_hair', 'elvs_adrienne_hair', 'elvs_lady_hippy_hair', 'elvs_lara_hair', 'short01', 'short02', 'short03', 'short04', 'bob01', 'long01', 'ponytail01', 'braid01'}
LOOSE = {'elvs_daisy_hair', 'elvs_hazel_hair'}
HATS = {'toigo_maga_hat', 'fedora_cocked', 'elvs_male_flat_cap1', 'mindfront_knitted_hat_01', 'culturalibre_cl_don_quixote_hat', 'elvs_charity_veil1', 'culturalibre_cl_bowler_hat'}
# What the surface is, for the light in the game.
CLOTH, SKIN, HAIRY, LEATHER, EYE, THING = range(6)
CENTRE, SWELL = np.array([.035, .015, 0.]), .7          # a head's own picture: its middle, from the joint, and how much larger that is drawn; both once more in web/people/crowd-heads.ts

# Skeleton --------------------------------------------------------------------
BONES = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'] + [b + s for b in ('clavicle', 'upperarm', 'lowerarm', 'hand', 'fingers', 'tips', 'thumb', 'thigh', 'calf', 'foot') for s in ('_l', '_r')]
UP = {'pelvis': None, 'spine_01': 'pelvis', 'spine_02': 'spine_01', 'spine_03': 'spine_02', 'neck_01': 'spine_03', 'head': 'neck_01'}
for s_ in ('_l', '_r'):
    UP.update({'clavicle' + s_: 'spine_03', 'upperarm' + s_: 'clavicle' + s_, 'lowerarm' + s_: 'upperarm' + s_, 'hand' + s_: 'lowerarm' + s_, 'fingers' + s_: 'hand' + s_, 'tips' + s_: 'fingers' + s_, 'thumb' + s_: 'hand' + s_,
               'thigh' + s_: 'pelvis', 'calf' + s_: 'thigh' + s_, 'foot' + s_: 'calf' + s_})
def bone_of(b):
    """Which of the 26 bones carries a bone of the full skeleton."""
    s = b[-2:]
    if b.startswith(('index', 'middle', 'ring', 'pinky')): return ('fingers' if '_01' in b else 'tips') + s
    if b.startswith('thumb'): return 'thumb' + s
    return 'foot' + s if b.startswith('ball') else b
SOURCE = {b: ('middle_01' + b[-2:] if b.startswith('fingers') else 'middle_02' + b[-2:] if b.startswith('tips') else 'thumb_02' + b[-2:] if b.startswith('thumb') else b) for b in BONES}


# Poses -----------------------------------------------------------------------
# Each by name: how to hold the arms (left, right), the trunk, the head. The
# first five are the five pictures on the card of a seated guest.
def films(s):
    """What comes up when it gets exciting: a telephone, or the field glasses of those who have come for forty years."""
    return 'glass' if s['body']['age'] > .74 else 'phone'


def seated_poses(i, s):
    rng = np.random.default_rng(300 + i); act = s['act']; yaw = s['yaw']; lap = act == 'knees'
    watch = dict(arms=act, lean=(-.42 - .12 * rng.random()) if lap else .10 * rng.random() - .10, twist=yaw * .3, yaw=yaw * (act not in ('phone', 'read')), nod=-.40 if act == 'read' else .22 if lap else -.04)
    clap = dict(lean=-.10, yaw=yaw * .3, nod=.02); up = dict(legs='stand', lean=-.03, nod=.05)
    return dict(
        watch=watch, clapA=dict(arms='clapA', **clap), clapB=dict(arms='clapB', **clap),
        bad=dict(arms='head' if i % 3 else 'mouth', lean=-.16 if i % 3 else -.26, yaw=0, nod=-.20 if i % 2 else -.05),
        up=dict(arms='clapup' if i % 2 else 'raise', **up),
        lap=dict(arms='lap', lean=.02), thighs=dict(arms='thigh', lean=-.08), fold=dict(arms='fold', lean=.04), chin=dict(arms=('brace', 'chin') if i % 2 else ('chin', 'brace'), lean=-.12, nod=-.02),
        knees=dict(arms='knees', lean=-.46, nod=.24), clasp=dict(arms='clasp', lean=-.30, nod=.10), mouth=dict(arms=('lap', 'mouth') if i % 2 else ('mouth', 'lap'), lean=-.16, nod=-.02),
        head=dict(arms='head', lean=-.10, nod=-.14), nape=dict(arms='nape', lean=.08, nod=.06), talk=dict(arms=('thigh', 'talk') if i % 2 else ('talk', 'thigh'), lean=-.06), phone=dict(arms=films(s), lean=-.04, nod=-.02),
        point=dict(arms=('thigh', 'point'), lean=-.16), fist=dict(arms=('thigh', 'fist'), lean=-.10, nod=.04), read=dict(arms='read', lean=-.06, nod=-.38), drink=dict(arms=('lap', 'drink'), lean=.02, nod=.05), cup=dict(arms=('lap', 'cup'), lean=-.02),
        rise=dict(arms='thigh', lean=-.52, nod=.34, seat=.63, feet=.24)) | C.sits(i, s) | (dict(watch=C.settled(i, s), other=C.settled(i, s, 1)) if 'sit' in s else {}) | standing_poses(i, s)


def standing_poses(i, s):
    up = dict(legs='stand', lean=-.02, nod=.02)
    return dict(
        stand=dict(arms='hang' if i % 2 else ('hang', 'pocket'), **up), sclapA=dict(arms='clapA', **up), sclapB=dict(arms='clapB', **up), raise_=dict(arms='raise', legs='stand', lean=.05, nod=.10),
        pump=dict(arms=('fist', 'pump') if i % 2 else ('pump', 'fist'), legs='stand', lean=.02, nod=.06), shead=dict(arms='head', legs='stand', lean=-.04, nod=-.12), smouth=dict(arms=('brace', 'mouth') if i % 2 else ('mouth', 'brace'), legs='stand', lean=-.04, nod=-.04),
        sphone=dict(arms=films(s), **up), hug=dict(arms=('hang', 'over'), legs='stand', lean=-.02, nod=.02), wave=dict(arms=('hang', 'wave'), **up), sfold=dict(arms='fold', **up), stalk=dict(arms=('pocket', 'talk') if i % 2 else ('talk', 'pocket'), **up), spoint=dict(arms=('hang', 'point'), **up), sdrink=dict(arms=('pocket', 'drink'), **up),
        highA=dict(arms='highA', legs='stand', lean=.02, nod=.07), highB=dict(arms='highB', legs='stand', lean=.02, nod=.07), shout=dict(arms='shout', legs='stand', lean=-.10, nod=.05), one=dict(arms=('hang', 'raise') if i % 2 else ('raise', 'pocket'), legs='stand', lean=.01, nod=.07),
        lead=dict(arms=('hang', 'lead'), **up), led=dict(arms=('led', 'hang'), legs='stand', lean=.01, nod=.06))


def poses_of(kind, i, s):
    """All poses of one person: [(name, keywords, seed)]. The seeds are those of the cards."""
    if kind == 'seated' and not len(SEATED) <= i < len(SEATED) + len(FANS): return [(n, k, i) for n, k in seated_poses(i, s).items()]
    if kind == 'seated': return [('watch', dict(arms=('lap', 'raise'), yaw=.1, lean=-.05, nod=.03), i)]
    if kind == 'loge': return [(n, k, s['card']) for n, k in seated_poses(s['card'], s).items()]
    act, yaw = s['act'], s['yaw']; reach = 'rail' in act
    watch = dict(arms=act, legs='stand', yaw=0 if act in ('tele', 'phone', 'read') else yaw, twist=0 if reach else yaw * .25, nod=-.38 if act == 'read' else -.05, lean=-.05 if act == 'tele' else -.34 if act == 'rail' else 0)
    out = [('watch', watch, 700 + 2 * i)]
    return out + [(n, k, i) for n, k in standing_poses(i, s).items()] + job_poses(kind, i)


# People with a job at the ring. They are always figures and have no card of their own:
# with Performance the crew, a steward or an official stands in for them.
JOBS = [
    ('f', 25, 'c', .4, 'ponytail01/bun', C.MOUSE, ('polo', 0x2b3d5c, 0), 'dark', '', None, 'fold', 0, 'J'),          # the groom
    ('m', 58, 'c', .6, 'short04', SILVER, 'field', 'beige', 'capg', 'clear', 'fold', 0, 'J'),                 # the course builder
    ('f', 42, 'c', .4, 'ponytail01', BROWN, 'gilet', 'dark', '', None, 'behind', 0, 'J'),                          # the vet
    ('m', 38, 'c', .5, 'short02/up', BROWN, 'shirt', 'beige', '', None, 'tray', 0, 'S'),                           # fetches the drinks
    # Four of the ring crew in the uniform of a big show in a hall.
    ('f', 27, 'c', .4, 'long01', C.CHESTNUT, 'crew', 'beige', '', None, 'hang', 0, 'J'),
    ('f', 33, 'c', .4, 'ponytail01', C.DARK, 'crew', 'beige', '', None, ('hang', 'pocket'), 0, 'J'),
    ('m', 29, 'c', .5, 'short01', BROWN, 'crew', 'beige', '', None, 'behind', 0, 'J'),
    ('m', 24, 'b', .5, 'short01', C.DARK, 'crew', 'beige', '', None, ('pocket', 'hang'), 0, 'J'),
    ('m', 27, 'c', .4, 'short02/up', C.DARK, 'waiter', 'black', '', None, ('hang', 'salver'), 0, 'J'),              # waits on the boxes
]
# Who has a table at the ring. They have no card of their own either: far away somebody of the sheet of
# those who sit stands in for them, the number at the end, and they sit in every way that one does.
LOGE = [
    ('m', 41, 'c', .5, 'short02/up', BROWN, 'navysuit', 'none', '', None, 'lap', .0, 'F', dict(card=14)),
    ('f', 46, 'c', .4, 'toigo_curled_under_bob', C.CHESTNUT, 'costume', 'black', '', None, 'lap', .0, 'F', dict(card=15)),
    ('f', 31, 'c', .4, 'elvs_daisy_hair', C.FAIR, 'coat', 'black', '', None, 'lap', .0, 'F', dict(card=23)),
    ('m', 36, 'b', .5, 'short01', C.DARK, 'darksuit', 'none', '', 'clear', 'lap', .0, 'F', dict(card=6)),
    ('f', 33, 'b', .4, 'ponytail01/bun', C.DARK, 'trousersuit', 'none', '', None, 'lap', .0, 'F', dict(card=16)),
]


def job_poses(kind, i):
    if kind == 'job' and i == 3: return [('tray', dict(arms='tray', legs='stand', lean=-.02, nod=-.10), i)]
    if kind == 'job' and i == 8: return [('watched', dict(arms=('behind', 'salver'), legs='stand', lean=.01, nod=-.02), i)]
    return works(kind, i)


def works(kind, i):
    """What only those do who work: kneel behind a long lens, sit on a low stool, get ready to run, pick up a rail."""
    if kind == 'standing' and i in (21, 22, 23): return [('kneel', dict(arms='tele', legs='kneel', lean=-.12, nod=-.03), i)]
    # Both hands on a rail that lies on the ground, for those who go in and pick it up.
    lift = [('lift', dict(arms='hang', legs='low', lean=-1.12, nod=-.62, rise=-.33), i)] if kind == 'standing' or i >= 4 else []
    if kind == 'job' or kind == 'standing' and i in (27, 28):
        return lift + [('stool', dict(arms='thigh' if i % 2 else ('thigh', 'lap'), lean=-.30, nod=.16, seat=.36, feet=.34), i), ('ready', dict(arms='hang', legs='stand', lean=-.30, nod=.22), i), ('watched', dict(arms=('brace', 'chin') if i % 2 else ('hip', 'hang'), legs='stand', lean=-.03, nod=-.02), i)]
    return []


def row_of(kind, i):
    """The same line of the wardrobe, dressed as crowd.py dresses it."""
    if kind == 'job':
        s = dressed(i + 300, JOBS[i]); s['job'] = i
        if i == 0: s['wear'] = plainly(s['wear'], 'joepal_crude_t-shirt_female'); s['wear'] = [dict(name='shoes01', colour=0x4b3323) if isinstance(w, dict) and w['name'].startswith('shoes') else w for w in s['wear']]      # yard boots
        return s
    if kind == 'loge': s = dressed(i + 400, LOGE[i]); s['card'] = LOGE[i][-1]['card']; return s
    if kind == 'seated':
        s = dressed(i, C.seat_row(i)); s['wear'] = plainly(s['wear'], old=SCOOP) if i in (4, 37) else plainly(s['wear'], 'joepal_crude_t-shirt_female', 'toigo_basic_tucked_t-shirt') if i == 1 else s['wear']      # her jeans begin where the other shirt has already ended
        return s
    s = dressed(i + (100 if kind == 'standing' else 200), (STANDING if kind == 'standing' else RAIL)[i])
    if kind == 'standing' and 21 <= i <= 28: s['wear'] = plainly(s['wear'])
    if kind == 'standing' and i in (5, 18): s['wear'] = plainly(s['wear'], old=SCOOP)
    return s


SCOOP = 'elvs_crude_t-shirt_male'                         # cut so low at the neck that a man seems to wear a blouse


def plainly(wear, name='toigo_basic_tucked_t-shirt', old='namuhekam_male_polo_shirt'):
    """Whoever works lifts the arms. The polo shirt is sewn double and tears at the sleeve
    then, so they wear a shirt of one sheet."""
    return [dict(name=name, colour=w['colour'], push=.004, fold=.004, **(dict(mask=w['mask']) if 'mask' in w and 'polo' not in old else {})) if isinstance(w, dict) and w['name'] == old else w for w in wear]      # who has a job wears white, and the game paints it


# How far from the skin each layer may stand, in metres. The wardrobe was cut for
# bodies of every size and hangs on ours like something borrowed.
STAND = dict([(n, .010) for n in ('elvs_crude_t-shirt_male', 'joepal_crude_t-shirt_female', 'namuhekam_male_polo_shirt', 'elvs_ruffle_sleeve_peasant_blouse_1', 'toigo_keyhole_tank_top')] + [('toigo_basic_tucked_t-shirt', .007)] +
             [(n, .011) for n in ('elvs_male_shirt_untucked_bd1', 'elvs_male_shirt_tie_tucked1', 'female_elegantsuit01', 'male_casualsuit03', 'toigo_female_suit_2', 'toigo_female_suit')] + [(n, .014) for n in ('mindfront_knitted_sweater_02', 'mindfront_knitted_sweater_01', 'toigo_fisherman_sweater', 'janexx_old_female_sweater')] +
             [('elvs_hooded_sweat_jacket1', .018), ('male_casualsuit05', .021), ('elvs_emt_uniform_jacket_male', .023), ('elvs_emt_uniform_jacket_female', .023), ('mindfront_m_suit_01', .017), ('toigo_male_suit_3', .017), ('toigo_male_suit_tie_and_jacket', .017), ('male_elegantsuit01', .017), ('vest', .026)])
TROUSERS = {'elvs_male_trouser': .020, 'punkduck_male_classic_jeans': .017, 'male_casualsuit04': .018, 'female_casualsuit01': .015, 'punkduck_female_tight_jeans': .012}
TUCKED = {'toigo_basic_tucked_t-shirt', 'female_elegantsuit01', 'elvs_male_shirt_tie_tucked1'}       # worn inside the trousers. An 'untucked' shirt has the word in its name too
JACKETS = {'male_casualsuit05', 'elvs_emt_uniform_jacket_male', 'elvs_emt_uniform_jacket_female', 'mindfront_m_suit_01', 'toigo_male_suit_3', 'toigo_male_suit_tie_and_jacket', 'male_elegantsuit01', 'elvs_hooded_sweat_jacket1'}


def tailor(p, names):
    """Take every garment in until it stands no further from the skin than such cloth
    does: least at shoulder and armpit, more at waist and hem. Lining and outer sheet
    keep their order, because all of them come nearer by the same share."""
    h, lib, rest = p.h, p.lib, p.rest; f = lib.faces[lib.group == 'body']; f = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
    n = normals(h.v, f); at = ((1/3, 1/3, 1/3), (.5, .5, 0), (0, .5, .5), (.5, 0, .5)); c, m = ([np.einsum('ijk,j->ik', a[f], w) for w in at] for a in (h.v, n))
    B = np.vstack([h.v[np.unique(f)]] + c); N = np.vstack([n[np.unique(f)]] + m); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; tree = cKDTree(B)
    ramp = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1)); near = lambda v, q, r: np.exp(-(((v - q) ** 2).sum(1)) / r ** 2)
    waist = .55 * rest['spine_01'][1] + .45 * rest['spine_03'][1]; double = 'vest' in names
    for q, name in zip(p.parts, names):
        low = name in TROUSERS; L = STAND.get(name) or TROUSERS.get(name)
        if not L: continue
        if 'toigo_keyhole_tank_top' in names: L = .022 if 'keyhole' in name else .009 if name in TUCKED else L      # the bib over the shirt
        v = q['v']; d, j = tree.query(v, k=4); w = 1 / (d + .002) ** 2; w /= w.sum(1, keepdims=True); nb = (N[j] * w[..., None]).sum(1); nb /= np.linalg.norm(nb, axis=1, keepdims=True) + 1e-9; gap = ((v[:, None] - B[j]) * N[j]).sum(2); gap = (gap * w).sum(1)
        y = v[:, 1]; sh = near(v, rest['upperarm_l'] + [0, .02, 0], .105) + near(v, rest['upperarm_r'] + [0, .02, 0], .105)
        if low: limit = L * (.42 + .58 * ramp(y, -.02, -.16)) * (1 + .55 * ramp(y, p.floor * .55, p.floor * .92))
        else:
            tucked = name in TUCKED; own = L * (.72 if double and name != 'vest' else 1); limit = own * (1 - .55 * np.clip(sh, 0, 1)) * (1 + .35 * np.exp(-((y - waist) / .07) ** 2)) + (0 if tucked else .016 * ramp(y, .10, -.06)) + (.006 * ramp(y, .0, -.12) if name in JACKETS else 0)
            if name in JACKETS: limit = limit + .012 * near(v, rest['neck_01'] + [.03, .02, 0], .09)     # a collar stands
        # A fold is not made by one point. Neighbours move together, and all sheets by one share.
        _, k = cKDTree(v).query(v, k=min(36, len(v))); share_ = np.minimum(1, limit / np.maximum(gap[k].max(1), 1e-4))
        for _ in range(3): share_ = .4 * share_ + .6 * share_[k].mean(1); nb = nb[k].mean(1)
        shift = -np.maximum(gap, 0) * (1 - share_)
        # The lining lies a little deeper, or it comes through where both are nearly on the skin.
        g = q['f']; e = np.concatenate([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.maximum(np.bincount(e[:, 0], minlength=len(v)), 1); inner = ((normals(v, g) * nb).sum(1) < 0) * 1.
        for _ in range(4): inner = .5 * inner + .5 * np.bincount(e[:, 0], inner[e[:, 1]], len(v)) / deg
        shift = shift - (.009 if name in JACKETS else .0065) * np.clip(1.6 * inner - .3, 0, 1)
        q['out'] = nb / (np.linalg.norm(nb, axis=1, keepdims=True) + 1e-9); q['v'] = v + q['out'] * shift[:, None]; q['fold'] = .0022 if 'suit_01' in name or 'male_suit' in name or 'elegantsuit01' in name and 'female' not in name else min(q['fold'], .0032 if name in JACKETS else .38 * L)


    for q, name in zip(p.parts, names):
        # A bib and a waistcoat hang from the collar bone. They do not follow an arm that goes up.
        if name in ('toigo_keyhole_tank_top', 'vest'):
            for b in ('_l', '_r'):
                a = [i for i, n in enumerate(p.lib.bones) if n.startswith(('upperarm', 'lowerarm')) and n.endswith(b)]; w = q['W'][:, a].sum(1); q['W'] = q['W'].copy(); q['W'][:, a] = 0; q['W'][:, p.lib.bones.index('clavicle' + b)] += .55 * w; q['W'][:, p.lib.bones.index('spine_03')] += .45 * w
    tops = [(q, n) for q, n in zip(p.parts, names) if n in STAND]; low = [(q, n) for q, n in zip(p.parts, names) if n in TROUSERS]
    for q, n in low:
        for o, m in tops:
            if m in TUCKED: beneath(o, q, .005, False)
            else: beneath(q, o, .011)
    bib = next((q for q, n in tops if n in ('toigo_keyhole_tank_top', 'vest')), None)
    for q, n in tops:
        if bib is not None and q is not bib: beneath(q, bib, .004, False)
    # Two sheets of one garment move as one, and so do trousers with the shirt that hangs over them.
    # Every piece came with weights of its own, and at a shoulder that goes up they cut through each other.
    for q, n in tops:
        inner, _ = covered(q['v'], q['out'], [q], .03, -.002)
        if 20 < inner.sum() < len(inner) - 20: q['W'] = along(q['W'], q['v'], inner * 1., q['v'][~inner], q['W'][~inner])
    for q, n in low:
        for o, m in tops:
            if m not in TUCKED: inside, _ = covered(q['v'], q['out'], [o]); q['W'] = along(q['W'], q['v'], np.clip(edge_of(q['v'], inside) / .03, 0, 1) * inside, o['v'], o['W'])


def along(W, v, k, o, Wo):
    """Weights that go over to those of the nearest cloth, by the share k."""
    d, j = cKDTree(o).query(v, k=4); w = 1 / (d + .001) ** 2; w /= w.sum(1, keepdims=True); k = (k * np.clip((.06 - d[:, 0]) / .02, 0, 1))[:, None]; return W * (1 - k) + (Wo[j] * w[..., None]).sum(1) * k


def covered(v, n, garments, reach=.06, back=.012):
    """Which points have cloth over them, and how far away it is."""
    far = np.full(len(v), 9.)
    for o in garments:
        L, r, _ = tracer(o['v'], o['f']).intersects_location(v - n * back, n, multiple_hits=False); far[r] = np.minimum(far[r], np.linalg.norm(L - v[r], axis=1))
    return far < reach, far


def islands(v, f, least):
    """Which triangles hang together with more than `least` square metres of others. A scrap of skin that somebody could see
    through a gap of the collar floats in the air as soon as he turns."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    lab = connected_components(coo_matrix((np.ones(2 * len(f)), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (len(v), len(v))), directed=False)[1][f[:, 0]]
    return np.bincount(lab, np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1) / 2)[lab] > least


def edge_of(v, inside):
    """How far it is to the nearest point that is not covered."""
    return cKDTree(v[~inside]).query(v)[0] if (~inside).any() else np.full(len(v), 9.)


def layer(name):
    """What is worn over what."""
    return 0 if name == 'skin' else 5 if name == 'scarf' else 4 if name in ('toigo_keyhole_tank_top', 'vest') or 'cardigan' in name else 2 if name in TROUSERS else 1 if name in TUCKED else 3 if name in STAND or name == 'robe' else None


def tuck(P, out, F, part, names, still, room=.008):
    """With few triangles a shirt no longer runs where it ran with many, and what is worn
    beneath looks out between two of its corners. So the lower layer goes in there, but not
    so far that a wrist or a neck turns inside out, and both sides of a seam go together."""
    P = P.copy(); moved = np.zeros(len(P)); one = np.unique(np.hstack([np.round(P * 1e5), np.round(out * 50)]), axis=0, return_inverse=True)[1].ravel(); parts = sorted((layer(names[k]), k) for k in np.unique(part) if layer(names[k]) is not None); at = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [1/3, 1/3, 1/3], [.6, .2, .2], [.2, .6, .2], [.2, .2, .6]])
    for low, k in reversed(parts):
        over = np.isin(part, [j for up, j in parts if up > low]); f = F[part == k]
        if not over.any(): continue
        ray = tracer(P, F[over]); back, most = (.014, .012) if low == 0 else (.03, .072); edges = one[np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])]; many = np.maximum(np.bincount(edges.ravel(), minlength=len(P)), 1)
        for _ in range(4):
            S = np.einsum('ij,kjc->kic', at, P[f]).reshape(-1, 3); n = np.einsum('ij,kjc->kic', at, out[f]).reshape(-1, 3); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; L, r, _j = ray.intersects_location(S - n * back, n, multiple_hits=True); gap = ((L - S[r]) * n[r]).sum(1); on = gap < room; need = np.zeros(len(S)); np.maximum.at(need, r[on], room - gap[on]); need = need.reshape(len(f), -1).max(1); push = np.zeros(len(P))
            np.maximum.at(push, one[f.ravel()], np.repeat(need, 3)); push = np.minimum(push, .010 if low == 0 else .03)
            for _ in range(2 if low == 0 else 0): push = np.maximum(push, np.bincount(edges.ravel(), push[edges[:, ::-1]].ravel(), len(P)) / many)      # a dent, and no pit
            step = np.minimum(push[one] * .6 * ~still, most - moved); P -= out * step[:, None]; moved += step
    return P


def beneath(q, over, room, hem=True):
    """What another garment covers keeps `room` below it, or it comes through in the next pose."""
    v, o = q['v'], over['v']; n = q.get('out'); n = normals(v, q['f']) if n is None else n; m = over['out']; tree = cKDTree(o); d, j = tree.query(v, k=6); near_ = d[:, 0] < .05
    # Only the outer sheet counts, and only where there is cloth on both sides of the place.
    gap = np.where((normals(o, over['f'])[j] * m[j]).sum(2) > 0, ((o[j] - v[:, None]) * m[j]).sum(2), 9.); gap = gap.min(1); c = (o[j].mean(1) - v); side = c - m[j[:, 0]] * (c * m[j[:, 0]]).sum(1, keepdims=True); inside = near_ & (np.linalg.norm(side, axis=1) < .012)
    if hem: inside &= v[:, 1] > o[:, 1].min() + .004
    push = np.where(inside & (gap < 5), np.clip(room - gap, 0, .035), 0.); _, k = cKDTree(v).query(v, k=9)
    for _ in range(3): push = np.maximum(push, .5 * push + .5 * push[k].mean(1))
    q['v'] = v - n * push[:, None]


def slighter(s):
    """The sliders give every man the shoulders of a swimmer. A crowd has few of those."""
    male = s['body']['gender'] > .5; s = dict(s); s['body'] = dict(s['body'])
    if s['body']['age'] < .3: return s
    if 'sit' in s: s['body']['more'] = s['body'].get('more', []) + ([('arms/l-upperarm-muscle-decr', .3), ('arms/r-upperarm-muscle-decr', .3)] if s['body']['muscle'] < .9 else []); return s
    s['body']['more'] = [('torso/measure-shoulder-dist-decr', .75 if male else .45), ('torso/torso-muscle-dorsi-decr', .8 if male else .5), ('torso/torso-vshape-decr', .35 if male else .0), ('arms/' + 'l-upperarm-muscle-decr', .7), ('arms/' + 'r-upperarm-muscle-decr', .7)]
    s['wear'] = [dict(w, cut=.22, loose=.020, quilt=.009) if isinstance(w, dict) and w['name'] == 'vest' and 'neck' not in w else w for w in s['wear']]; return s
def everyone(): return [('seated', i) for i in range(C.people_in('seated'))] + [('standing', i) for i in range(len(STANDING))] + [('rail', i) for i in range(len(RAIL))] + [('pair', i) for i in range(len(C.PAIRS))] + [('job', i) for i in range(len(JOBS))] + [('loge', i) for i in range(len(LOGE))]


# Building --------------------------------------------------------------------
def names_of(p):
    """What each piece of the wardrobe is."""
    return [w['name'] if isinstance(w, dict) else w for w in p.spec['wear']] + ['skin', 'brow', 'lash', 'eyes']


def folded(q):
    """The garment at rest with its creases, as Person.pose lays them."""
    v = q['v']; n = normals(v, q['f'])
    if q['fold']:
        r0 = v; w = np.sort(q['W'], 1); joint = np.clip(1.4 * (1 - w[:, -1]), 0, 1); warp = np.stack([noise(r0 * 9, 5), noise(r0 * 9, 6), noise(r0 * 9, 7)], 1) * .035; k = (r0 + warp) * [17, 46, 17]
        g = 1 - 2.2 * abs(noise(k, 1)); g2 = 1 - 2.2 * abs(noise((r0 + warp * 1.6) * [34, 60, 34], 2)); slack = .42 + .9 * joint + .35 * np.exp(-((r0[:, 1] - .10) / .10) ** 2)
        # Lining and outer sheet crease as one, or they come through each other.
        v = v + (q['out'] if 'out' in q else n) * (q['fold'] * slack * (.75 * g + .4 * g2 + .5 * noise(r0 * 13, 3)))[:, None]; n = normals(v, q['f'])
        if q['quilt']: v = v + n * (q['quilt'] * np.sqrt(abs(np.sin(np.pi * r0[:, 1] / .062))) - .5 * q['quilt'])[:, None]; n = normals(v, q['f'])
    return v, n


def lipline(p):
    """The edges of the upper and of the lower lip."""
    h = p.h; tar = lambda n: h.lib.target('faceunits/' + n); body = np.unique(h.lib.faces[h.lib.group == 'body']); v = h.v[body]
    return [v[a[body] > .4 * a[body].max()] for a in (np.linalg.norm(tar('mouthRollUpper'), axis=1), np.linalg.norm(tar('mouthRollLower'), axis=1))]


def teeth(p, faces, y0):
    """What one sees in an open mouth: a strip along the bend on which the base figure has its teeth. The upper
    row belongs to the skull and stays when the lips draw back. The lower edge goes with the jaw."""
    lib = p.h.lib; v = p.h.v; row = lambda n: np.unique(lib.faces[lib.group == f'helper-{n}-teeth']); up, low = row('upper'), row('lower'); half = v[up, 2].max() * .98; mid = v[up, 2].mean(); foot = v[up, 1].min()
    goes = [sum(lib.target('faceunits/' + n) * w for n, w in faces[k]) @ FRAME.T for k in MOODS]; P, uv, M = [], [], ([], [], [])
    def at(k, z): n = k[np.argsort(abs(v[k, 2] - mid - z) - (v[k, 0] - v[k, 0].min()) * .15)[:3]]; return n, v[n, 0].max()
    for r in range(3):
        for t in (-1, -.72, -.38, 0, .38, .72, 1):
            n, x = at(low if r == 2 else up, t * half); P.append([min(x, at(up, t * half)[1]) - (.003 if r == 2 else .0005), (foot + .0110, foot - .0015, v[low, 1].max() - .008)[r] + .003 * t * t * (r < 2), mid + t * half]); uv.append([20 + 17 * t, y0 + (1, 13, 37)[r]])
            for g, o in zip(goes, M): o.append(g[n].mean(0) if r == 2 else [0, 0, 0])
    F = [t for r in range(2) for a in range(r * 7, r * 7 + 6) for t in ([a, a + 1, a + 8], [a, a + 8, a + 7])]; return np.array(P), np.array(F), np.array(uv), *(np.array(o) for o in M)


def carried(hair, skin, moves):
    """Hair that lies on a cheek goes out with it when the cheek swells in a laugh."""
    near, i = cKDTree(skin[0]).query(hair, 3); n = skin[1][i]; near = np.clip((.026 - near[:, :1]) / .014, 0, 1); return [near * (n * np.maximum((m[i] * n).sum(2), 0)[..., None]).mean(1) for m in moves]


def under(hair, hat, middle):
    """Hair that would come through a hat lies flat beneath it."""
    d = hair['v'] - middle; r = np.linalg.norm(d, axis=1); d = d / r[:, None]; ray = tracer(hat['v'], hat['f']); L, j, _ = ray.intersects_location(np.broadcast_to(middle, d.shape), d, multiple_hits=False); far = np.full(len(r), 9.); far[j] = np.linalg.norm(L - middle, axis=1)
    hair['v'] = middle + d * np.minimum(r, np.maximum(far - .007, .06))[:, None]; hair['n'] = normals(hair['v'], hair['f'])


def over(hair, cloth, chin):
    """Long hair lies on the coat. A wig is made for bare shoulders, so its locks ended inside a padded one."""
    from scipy.spatial import cKDTree
    low = np.nonzero(hair['v'][:, 1] < chin)[0]
    if not len(low) or not cloth: return
    V, N = np.vstack([q['v'] for q in cloth]), np.vstack([q['n'] for q in cloth]); v = hair['v'][low]; far, i = cKDTree(V).query(v, 6); n = N[i].mean(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    deep = ((v[:, None] - V[i]) * n[:, None]).sum(2).mean(1); lift = np.clip(.011 - deep, 0, .075) * np.clip((.10 - far[:, 0]) / .03, 0, 1) * np.clip((chin - v[:, 1]) / .03, 0, 1)
    # A lock moves as one, and keeps its thickness.
    j = cKDTree(v).query(v, min(24, len(v)))[1]; step = (n * lift[:, None])[j].mean(1); more = np.maximum(lift - (step * n).sum(1), 0)
    hair['v'][low] = v + step + n * more[:, None]; hair['n'] = normals(hair['v'], hair['f'])


def crest(hair, v, f, c, hat):
    """A wig dives under the skin where it ends, and two coarse meshes cross there in
    steps. So its rim lies on the skin, and crowd_heads.py draws where the hair begins."""
    d = hair - c; r = np.linalg.norm(d, axis=1); d = d / r[:, None]; O = np.broadcast_to(c, d.shape); far = np.full(len(r), 9.); ray = tracer(v, f); L, j, t = ray.intersects_location(O, d, multiple_hits=True)
    out = (ray.mesh.triangles_cross[t] * d[j]).sum(1) > 0; q = np.linalg.norm(L - c, axis=1); out &= q > .055; np.minimum.at(far, j[out], q[out])      # the skull comes first on the way out, then an ear
    up = np.where((r < far + .0028) & (r > far - .022) & (far < .15), far + .0028, r)
    if hat is not None:
        L, j, _ = tracer(hat['v'], hat['f']).intersects_location(O, d, multiple_hits=False); top = np.full(len(r), 9.); top[j] = np.linalg.norm(L - c, axis=1); up = np.maximum(r, np.minimum(up, top - .003))
    return c + d * up[:, None]


def tracer(v, f):
    import trimesh
    return trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(v, f, process=False))


def cosine(n, rng, i, k):
    N = len(n); t = np.cross(n, np.where(abs(n[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]])); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; b = np.cross(n, t)
    u = (i + rng.random(N)) / k; q = rng.random(N) * 2 * np.pi; m = np.sqrt(u); return t * (m * np.cos(q))[:, None] + b * (m * np.sin(q))[:, None] + n * np.sqrt(1 - u)[:, None]


def seen(ray, v, f, k=40):
    """Triangles that any light reaches from outside."""
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; c = v[f].mean(1); hit = np.zeros(len(f)); r = np.random.default_rng(4)
    for i in range(k): hit += ~ray.intersects_any(c + n * .0008, cosine(n, r, i, k))
    return hit / k


def lit(ray, v, n, k=24):
    """Places that the sky reaches past the clothes, a fifth of it or more."""
    r = np.random.default_rng(5); return sum(~ray.intersects_any(v + n * .001, cosine(n, r, i, k)) for i in range(k)) > .2 * k


def shorten(parts):
    """parts: (v, f, fields, weights, wanted, prune). Returns the short lists."""
    with tempfile.TemporaryDirectory() as d:
        b = [struct.pack('<I', len(parts))]
        for v, f, a, w, want, prune in parts: b += [struct.pack('<5I', len(v), a.shape[1], want, len(f), prune), np.asarray(w, '<f4').tobytes(), v.astype('<f4').tobytes(), a.astype('<f4').tobytes(), f.astype('<u4').tobytes()]
        open(d + '/a', 'wb').write(b''.join(b)); subprocess.run(['node', HERE + '/crowd-lite.mjs', d + '/a', d + '/b'], check=True); raw = np.fromfile(d + '/b', '<u4')
    out, at = [], 0
    for _ in parts: n = int(raw[at]); out.append(raw[at + 1:at + 1 + 3 * n].reshape(-1, 3).astype(int)); at += 1 + 3 * n
    return out


def lighter(z, limit=.012, share=.3):
    """The second level. Skin and hair as built. Cloth loses triangles only as long as
    it keeps its outline, or a jacket pulls back over the shirt it covers."""
    full, kind, thing = z['full'], z['kind'], z['thing']; cloth = (kind[full] == CLOTH).all(1) & (thing[full] == 0).all(1); old = z['lite']; rest = old[~((kind[old] == CLOTH).all(1) & (thing[old] == 0).all(1))]; f = full[cloth]
    fields = np.hstack([z['uv'] / SIZE * .10, z['N'] * .004]); os.environ['ERR'] = str(limit); short = shorten([(z['P'], f, fields, [1] * 5, int(len(f) * share), 0)])[0]; os.environ.pop('ERR'); return np.vstack([short, rest])


def sample(tex, u, v):
    h, w = tex.shape[:2]; x, y = (u % 1) * w - .5, ((1 - v) % 1) * h - .5; i, j = np.floor(x).astype(int), np.floor(y).astype(int); a, b = (x - i)[:, None], (y - j)[:, None]
    g = lambda p, q: tex[q % h, p % w]
    return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b


@nb.njit(cache=True)
def paint(uv, f, W, H):
    """For every texel its triangle and the place on it."""
    T = np.full((H, W), -1, 'i4'); B = np.zeros((H, W, 2), 'f4'); D = np.full((H, W), -1e9)
    for t in range(len(f)):
        x0, y0 = uv[f[t, 0]]; x1, y1 = uv[f[t, 1]]; x2, y2 = uv[f[t, 2]]; area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(area) < 1e-9: continue
        for y in range(max(0, int(min(y0, y1, y2) - 1.5)), min(H - 1, int(max(y0, y1, y2) + 1.5)) + 1):
            for x in range(max(0, int(min(x0, x1, x2) - 1.5)), min(W - 1, int(max(x0, x1, x2) + 1.5)) + 1):
                px, py = x + .5, y + .5; w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area; w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area; w2 = 1 - w0 - w1; low = min(w0, w1, w2)
                # A little over the edge as well, but a texel inside belongs to its own triangle.
                if low < -.35 or low <= D[y, x]: continue
                if low < 0:
                    d = low * abs(area) ** .5
                    if d < -1.6: continue
                D[y, x] = min(low, 0.); T[y, x] = t; B[y, x, 0] = w1; B[y, x, 1] = w2
    return T, B


def faces_of(kind, i):
    """Nobody laughs like the next one: a quarter with the mouth closed, a third show teeth,
    the others all of it, and one corner always goes further up than the other. The cheeks
    make the smile. A mouth that only opens is a snarl. The third is a shout: the jaw drops
    and the brows fly up. Over a laugh it is joy, over a fright it is a scream."""
    r = np.random.default_rng([500 + i, len(kind)]); how = r.random(); w = lambda a, b: a + (b - a) * r.random(); lean = .16 * (r.random() - .5)
    side = lambda n, v, k=1.: ((n + 'Left', v * (1 + k * lean)), (n + 'Right', v * (1 - k * lean)))
    if how < .25: cheer = ((('jawOpen', .0), *side('mouthSmile', w(.90, 1.15), 2), *side('mouthDimple', w(.35, .60)), *side('cheekSquint', w(.55, .85))))
    elif how < .60: cheer = ((('jawOpen', w(.07, .15)), *side('mouthSmile', w(1.0, 1.25), 2), *side('mouthDimple', w(.25, .50)), *side('cheekSquint', w(.80, 1.1)), *side('mouthUpperUp', w(.14, .26))))
    else: cheer = ((('jawOpen', w(.30, .50)), *side('mouthSmile', w(1.2, 1.45), 2), *side('mouthStretch', w(.10, .30)), *side('cheekSquint', w(1., 1.25)), *side('mouthUpperUp', w(.20, .34)), *side('mouthLowerDown', w(.10, .25))))
    cheer += (*side('browOuterUp', w(.10, .45)), *side('eyeSquint', w(.15, .35)))
    dismay = (('jawOpen', w(.02, .34)), ('browInnerUp', w(.6, 1.)), *side('mouthFrown', w(.45, .85)), ('mouthFunnel', w(0, .35)), *side('eyeWide', w(.2, .6)), *side('browOuterUp', w(0, .25)))
    # Together with the laugh no jaw comes down further than it can.
    shout = (('jawOpen', w(.62, .92) - .8 * dict(cheer)['jawOpen']), *side('mouthUpperUp', w(.05, .22)), *side('mouthLowerDown', w(.10, .30)), *side('mouthStretch', w(.0, .22)), ('browInnerUp', w(.35, .75)), *side('browOuterUp', w(.45, .95)), *side('eyeWide', w(.15, .45)))
    return dict(cheer=cheer, dismay=dismay, shout=shout)


FRAME = np.array([[0., 0, 1], [0, 1, 0], [-1, 0, 0]]) * .1       # from the frame of the targets to ours


MOODS = 'cheer', 'dismay', 'shout'


def moods(p, skin, faces):
    """How far each vertex of the skin goes for a laugh, for a fright and for a shout."""
    own = cKDTree(p.h.v).query(skin)[1]                      # the vertex of the base figure that it is
    return [sum(p.h.lib.target('faceunits/' + n) * w for n, w in faces[k])[own] @ FRAME.T for k in MOODS]


# A pair of targets pulls the same thing one way and the other. How far a face may go from the mean, 1 is as far as the slider goes.
PULLS = dict(head=dict(scale_horiz=.40, scale_vert=.30, scale_depth=.25), nose=dict(hump=.65, width1=.5, width2=.5, width3=.6, scale_vert=.45, scale_depth=.55, volume=.5, nostrils_width=.5, greek=.4, flaring=.4),
             mouth=dict(scale_horiz=.55, upperlip_height=.5, upperlip_volume=.5, lowerlip_height=.5, lowerlip_volume=.5, cupidsbow=.5, philtrum_volume=.4), chin=dict(width=.55, height=.45, prominent=.55, jaw_drop=.4, bones=.55, prognathism=.25),
             forehead=dict(scale_vert=.4, temple=.45), neck=dict(measure_neck_circ=.25))
TURNS = dict(nose=(('point-up', 'point-down', .5), ('base-up', 'base-down', .4), ('curve-convex', 'curve-concave', .5), ('trans-up', 'trans-down', .3)), mouth=(('angles-up', 'angles-down', .4), ('trans-up', 'trans-down', .3)),
             eyebrows=(('angle-up', 'angle-down', .6), ('trans-up', 'trans-down', .5)), forehead=(('trans-forward', 'trans-backward', .4),))
SIDES_ = dict(cheek=(('bones-incr', 'bones-decr', .6), ('volume-incr', 'volume-decr', .5), ('inner-incr', 'inner-decr', .4)), ears=(('wing-incr', 'wing-decr', .5), ('scale-incr', 'scale-decr', .4), ('lobe-incr', 'lobe-decr', .5)),
              eyes=(('corner2-up', 'corner2-down', .55), ('corner1-up', 'corner1-down', .3), ('height2-incr', 'height2-decr', .35), ('scale-incr', 'scale-decr', .25), ('trans-out', 'trans-in', .3), ('eyefold-up', 'eyefold-down', .5)))


def own_face(kind, i, body):
    """The sliders for age and origin give one face to everybody of the same kind. Here
    each gets a nose, a jaw and brows of their own, and like all of us a left side that
    is not quite the right one."""
    r = np.random.default_rng([4100 + i, len(kind)]); out = []; child = body['age'] < .3; far = .5 if child else 1.; pull = lambda: far * float(np.clip(r.normal(0, .62), -1.25, 1.25))
    def one(up, down, w):
        k = pull() * w; abs(k) > .04 and out.append((up if k > 0 else down, abs(k)))
    out.append(('head/head-' + r.choice(['oval', 'round', 'square', 'rectangular', 'triangular', 'diamond', 'invertedtriangular']), far * (.15 + .50 * r.random())))
    for part, what in PULLS.items():
        for name, w in what.items(): name = name.replace('_', '-'); q = f'{part}/{name}' if name.startswith('measure') else f'{part}/{part}-{name}'; one(q + '-incr', q + '-decr', w)
    for part, what in TURNS.items():
        for a, b, w in what: one(f'{part}/{part}-{a}', f'{part}/{part}-{b}', w)
    for part, what in SIDES_.items():
        for a, b, w in what:
            k = pull() * w; q = part.rstrip('s')
            for side in 'lr':
                m = k * (1 + .35 * (r.random() - .5)); abs(m) > .04 and out.append((f'{part}/{side}-{q}-{a if m > 0 else b}', abs(m)))
    # Eyes that the sliders for age and origin had all but closed.
    wide = {('seated', 27): .8, ('seated', 4): .7, ('seated', 33): .6, ('seated', 31): .45, ('rail', 7): .45, ('standing', 8): .45, ('job', 3): .45, ('rail', 3): .4, ('seated', 2): .35, ('standing', 24): .35}.get((kind, i), 0)
    if wide: out = [o for o in out if 'height2' not in o[0] and 'eyefold' not in o[0]] + [(f'eyes/{q}-eye-{n}', wide * w) for q in 'lr' for n, w in (('height2-incr', 1.), ('eyefold-up', .8), ('scale-incr', .4))]
    old = float(np.clip((body['age'] - .55) / .35, 0, 1)); heavy = float(np.clip((body['weight'] - .55) / .4, 0, 1))
    if not child: out += [('head/head-fat-incr', .5 * heavy * r.random() + .001), ('neck/neck-double-incr', .55 * max(heavy, .5 * old) * r.random() + .001), ('mouth/mouth-laugh-lines-in', .7 * old * r.random() + .001), ('eyes/l-eye-bag-incr', .6 * old * r.random() + .001)]; out.append(('eyes/r-eye-bag-incr', out[-1][1]))
    for n in r.choice(['jaw-1', 'jaw-2', 'mouth-1', 'mouth-2', 'nose-1', 'nose-3', 'brown-1', 'brown-2', 'eye-2', 'eye-5', 'cheek-1', 'temple-1'], 3, replace=False): out.append((f'asym/asym-{n}-{r.choice(["l", "r"])}', far * (.15 + .35 * r.random())))
    return out


def dressed_up(kind, i, shop):
    """Somebody at rest in all their pieces, as the pictures are taken from them."""
    lib, closet = shop; s = slighter(row_of(kind, i)); s['wear'] = [dict(w, push=0.) if isinstance(w, dict) and w['name'] in HAIR else w for w in s['wear']]      # pressed in below a hat it is gone at the temples too, and `under` sees to the hat
    s['body'] = dict(s['body']); s['body']['more'] = list(s['body'].get('more', ())) + own_face(kind, i, s['body']); p = Person(lib, closet, s); p.elbows = .27; names = names_of(p); tailor(p, names); h = p.h; rest = p.rest
    assert len(names) == len(p.parts), (names, len(p.parts))
    head_y = rest['neck_01'][1]; hi = []
    for q, name in zip(p.parts, names):
        v, n = folded(q); f = q['f']
        if 'quixote' in name:                                    # the brim has a piece cut out for a chin: to the back with it
            from scipy.spatial.transform import Rotation as Ro
            c = (v.min(0) + v.max(0)) / 2; up = np.linalg.eigh(np.cov((v - c).T))[1][:, 0]; T = Ro.from_rotvec(up * np.pi).as_matrix(); v, n = (v - c) @ T.T * 1.03 + c + [-.014, .008, 0], n @ T.T
        tex = q['tex']
        if name in HAIR:                                         # dyed fair, the shaded ends of a wig stay black
            y = tex[..., :3] @ [.2126, .7152, .0722]; m = np.percentile(y[tex[..., 3] > .5], 60); tex = tex.copy(); tex[..., :3] *= (np.clip(y / m, .02, 3) ** -.5)[..., None]
        hi.append(dict(name=name, v=v, n=n, f=f, uv=q['uv'], W=q['W'], tex=tex, mask=q['mask'], alpha=q['alpha']))
    # Skin that lies close beneath a garment gives way, or it shows through where the cloth creases.
    under_ = np.vstack([q['v'] for q in hi if q['name'] in STAND or q['name'] in TROUSERS] or [np.full((1, 3), 9.)]); bare = next(q for q in hi if q['name'] == 'skin'); trunk = np.isin(np.array(lib.bones)[bare['W'].argmax(1)], [b for b in lib.bones if b.startswith(('pelvis', 'spine', 'clavicle', 'upperarm', 'lowerarm', 'thigh', 'calf'))]); near_ = cKDTree(under_).query(bare['v'])[0]
    bare['v'] = bare['v'] - bare['n'] * ((.017 if 'toigo_keyhole_tank_top' in names else .008) * np.clip((.018 - near_) / .006, 0, 1) * trunk)[:, None]
    # Skin beneath cloth goes along with it, and far from the edge nobody will ever see it.
    worn = [q for q in hi if q['name'] in STAND or q['name'] in TROUSERS]; inside, _ = covered(bare['v'], bare['n'], worn) if worn else (np.zeros(len(bare['v']), bool), 0)
    if worn: worn = [q for q in worn if layer(q['name']) < 4]; inside |= (near_ < .035) & ~lit(tracer(np.vstack([q['v'] for q in worn]), np.vstack([q['f'] + o for q, o in zip(worn, np.cumsum([0] + [len(q['v']) for q in worn]))])), bare['v'], bare['n'])      # an armpit
    inside &= trunk; far = edge_of(bare['v'], inside); limb = np.array(lib.bones)[bare['W'].argmax(1)]
    room = np.select([np.char.startswith(limb.astype(str), b) for b in ('pelvis', 'spine', 'clavicle', 'upperarm', 'lowerarm')], [.08, .08, .085, .028, .022], .03); rises = np.ones(len(bare['v'])); bare['lost'] = inside & (far > room)
    # A shirt that hangs over the trousers goes up with raised arms, and there is a belly beneath it that stays.
    low, loose = [q for q in hi if q['name'] in TROUSERS], [q for q in hi if q['name'] in STAND and q['name'] not in TUCKED]
    if low and loose:
        belted, _ = covered(bare['v'], bare['n'], low); hips = bare['v'][:, 1] > rest['pelvis'][1] - .10; line = np.maximum(edge_of(bare['v'], belted), edge_of(bare['v'], ~belted)); bare['lost'] &= ~(hips & trunk & (line < .075))
        belt = np.percentile(bare['v'][belted & hips & trunk][:, 1], 95) if (belted & hips & trunk).any() else rest['pelvis'][1]; rises = np.where(np.isin(limb, [b for b in lib.bones if b.startswith(('pelvis', 'spine'))]), .3 + .7 * np.clip((bare['v'][:, 1] - belt - .05) / .08, 0, 1), 1)
    bare['near'] = inside & ~bare['lost']
    bare['v'] = bare['v'] - bare['n'] * (.014 * np.clip((far - .010) / .025, 0, 1) * inside * np.isin(limb, [b for b in lib.bones if b.startswith(('pelvis', 'spine', 'clavicle'))]))[:, None]      # what stays beneath a shirt keeps clear of it
    if worn: bare['W'] = along(bare['W'], bare['v'], np.clip(far / .02 - np.char.startswith(limb.astype(str), 'lowerarm'), 0, 1) * inside * rises, np.vstack([q['v'] for q in worn]), np.vstack([q['W'] for q in worn]))
    cover = next((q for q in hi if q['name'] in HATS and 'veil' not in q['name']), None); thatch = next((q for q in hi if q['name'] in HAIR), None)
    if cover and thatch: under(thatch, cover, (h.joint('joint-l-eye') + h.joint('joint-r-eye')) / 2 + [-.085, .02, 0])
    if thatch and thatch['name'] in LOOSE: over(thatch, [q for q in hi if q['name'] in STAND or q['name'] == 'scarf'], (h.joint('joint-l-eye')[1] + h.joint('joint-r-eye')[1]) / 2 - .10)
    return p, s, names, hi, cover


def build(data, kind, i, shop, work):
    lib = shop[0]; p, s, names, hi, cover = dressed_up(kind, i, shop); h = p.h; rest = p.rest; head_y = rest['neck_01'][1]
    # What blocks light and sight: everything but brows, lashes and thin hair.
    solid = [q for q in hi if not q['alpha']]; V, F, o = [], [], 0
    for q in solid: V.append(q['v']); F.append(q['f'] + o); o += len(q['v'])
    everything = tracer(np.vstack(V), np.vstack(F))
    # What one garment takes from another holds in every pose. What a body hides from
    # itself does not: an armpit opens. Only the head keeps still, so its inside goes.
    def without(k):
        V, F, o = [], [], 0
        for q in solid:
            if q is not k and q['name'] not in HAIR: V.append(q['v']); F.append(q['f'] + o); o += len(q['v'])
        return tracer(np.vstack(V), np.vstack(F))
    skin = next(q for q in hi if q['name'] == 'skin'); hair = next((q for q in hi if q['name'] in HAIR), None)
    s['faces'] = faces_of(kind, i); moves = moods(p, skin['v'], s['faces'])
    # Low figure, one garment at a time.
    child = p.spec['body']['age'] < .3; jobs, which = [], []
    for k, q in enumerate(hi):
        name = q['name']
        if q['alpha']: continue
        v, f = q['v'], q['f']; vis = seen(everything if name in HAIR or name == 'eyes' else without(q), v, f); keep = vis > (.0 if name in HAIR else .012)
        if name == 'skin':
            keep = (keep | q['near'][f].any(1)) & ~q['lost'][f].all(1)
            head = v[f, 1].min(1) > head_y; keep[head] &= seen(everything, v, f[head]) > .012
            lip = np.minimum(cKDTree(lipline(p)[0]).query(v)[0], cKDTree(lipline(p)[1]).query(v)[0]); keep |= (lip[f] < .0045).all(1); lips = np.abs(moves[0]).sum(1) > .002; near = np.zeros(len(v), bool); near[np.unique(f[keep])] = True; keep |= near[f].any(1) & lips[f].all(1)
            for _ in range(2): near = np.zeros(len(v), bool); near[np.unique(f[keep])] = True; keep |= near[f].any(1) & (abs(v[f, 1].mean(1) - head_y + .02) < .06)      # a wide collar shows more of a neck than one looks for
            if 'scarf' in names:                                 # it stays where it is when a head turns, and one saw through the neck to its other side
                near = (v[f, 1].mean(1) > head_y - .08) & (v[f, 1].mean(1) < head_y + .10) & ~keep; V, F, o = [], [], 0
                for w in solid:
                    if w['name'] != 'scarf' and w['name'] not in HAIR: V.append(w['v']); F.append(w['f'] + o); o += len(w['v'])
                keep[near] = seen(tracer(np.vstack(V), np.vstack(F)), v, f[near]) > .012
            if hair is not None:                                 # the hairline is drawn a finger further in than the wig ends, and there has to be a forehead beneath it
                top_ = (v[f, 1].min(1) > head_y + .06) & covered(v, q['n'], [hair], .05, .012)[0][f].any(1); live = np.unique(f[keep & (v[f, 1].min(1) > head_y)]); keep |= top_ & (cKDTree(v[live]).query(v[f].mean(1))[0] < .024)
        else:                                                    # with the next two rings of triangles, or a collar has teeth like a saw
            for _ in range(2): near = np.zeros(len(v), bool); near[np.unique(f[keep])] = True; keep |= near[f].any(1)
            out = p.parts[k].get('out')
            if name in STAND:                                    # the lining, but for its edge
                inside, _ = covered(v, out, [q], .03, -.002); gone = inside & (edge_of(v, inside) > .022); arm = q['W'][:, [b.startswith('upperarm') for b in lib.bones]].sum(1)
                if 'polo' in name: gone &= ((arm < .03) | (arm > .97)) & (v[:, 1] < rest['neck_01'][1] - .06)      # its sleeves and collar are sewn on, and gape
                keep &= ~gone[f].all(1)
            if name.startswith('shoes'):
                legs = [o for o in hi if o['name'] in TROUSERS]
                if legs: inside, _ = covered(v, q['n'], legs); keep &= ~(inside & (edge_of(v, inside) > .012))[f].all(1)
            if name in TROUSERS:                                 # what hangs under a shirt goes, but for the hand's width that raised arms uncover
                tops = [o for o in hi if o['name'] in STAND and o['name'] not in TUCKED]
                if tops: inside, _ = covered(v, out, tops); keep &= ~(inside & (edge_of(v, inside) > .085))[f].all(1)
        # A sleeve that comes out of a vest is covered at rest and bare in the next pose.
        if 'vest' in names and name in STAND and name != 'vest': keep |= (q['W'][:, [b.startswith(('upperarm', 'lowerarm')) for b in lib.bones]].sum(1)[f] > .30).all(1)
        if name == 'skin' or name in STAND or name in TROUSERS: k_ = np.nonzero(keep)[0]; small = ~islands(v, f[k_], .0006 if name == 'skin' else .0003); keep[k_[small & (v[f[k_], 1].min(1) < head_y + .02)]] = False
        f = f[keep]; fields = [q['n'] * 1.]; weights = [.006 if name in ('skin', 'eyes') else .004] * 3
        area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2
        bone = np.array(lib.bones)[q['W'].argmax(1)]
        if name == 'skin':
            c = h.joint('joint-head') if 'joint-head' in lib.cubes else rest['head']; e = (h.joint('joint-l-eye') + h.joint('joint-r-eye')) / 2
            d = np.linalg.norm((v - (e + [0, -.035, 0])) * [.6, 1, 1.1], axis=1); face = np.clip(1.5 - d / .062, 0, 1); hand = np.array([b.startswith(('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')) for b in bone])
            k_ = 2.6 * face + 1.1 * hand + .5 * (v[:, 1] > head_y); fields += [v * k_[:, None]]; weights += [1., 1., 1.]; bare = np.isin(np.char.partition(bone.astype(str), '_')[:, 0], ['lowerarm', 'upperarm', 'calf', 'thigh'])[np.unique(f)].mean()
            fields += [moves[0] * 3., np.clip(1 - lip / .010, 0, 1)[:, None] * v * 3.]; weights += [1.] * 6
            want = 1122 + (150 if bare > .1 else 0) + (40 if hair is not None else 0)
        elif name == 'eyes': want = 40
        elif name in HAIR: want = 510 if name != 'short01' else 350
        elif name in HATS: want = 340 if 'quixote' in name else 210 if 'veil' in name else 220 if 'fedora' in name else 210
        elif name.startswith('shoes'): want = 110
        elif 'boots' in name: want = 170
        else:                                                    # where cloth bends in another pose it keeps more corners
            want = int(np.clip(805 * area, 230, 880)); bend = q['W'] @ np.array([[b.startswith(g) and b.endswith(e) for g, e in (('spine_03', ''), ('clavicle', '_l'), ('clavicle', '_r'), ('upperarm', '_l'), ('upperarm', '_r'), ('lowerarm', '_l'), ('lowerarm', '_r'), ('thigh', '_l'), ('thigh', '_r'))] for b in lib.bones], float); fields += [bend]; weights += [float(os.environ.get('BEND', .02))] * bend.shape[1]
        jobs.append((v, f, np.hstack(fields), weights, want, 0)); which.append(k)
    short = shorten(jobs)
    # One list of vertices for the whole figure.
    P, N, W, Fl, part, kindof, ms, outs = [], [], [], [], [], [], ([], [], []), []; o = 0; lower = np.zeros((len(BONES), len(lib.bones))); 
    for a, b in enumerate(lib.bones): lower[BONES.index(bone_of(b)), a] = 1
    for k, f in zip(which, short):
        q = hi[k]; u, inv = np.unique(f, return_inverse=True); f = inv.reshape(f.shape); name = q['name']
        P.append(q['v'][u]); N.append(q['n'][u]); outs.append(p.parts[k].get('out', q['n'])[u]); W.append(q['W'][u] @ lower.T); Fl.append(f + o); part += [k] * len(f); o += len(u)
        kindof += [SKIN if name == 'skin' else EYE if name == 'eyes' else HAIRY if name in HAIR else LEATHER if name.startswith('shoes') or 'boots' in name else CLOTH] * len(u)
        for m, g in zip(ms, moves): m.append(g[u] if name == 'skin' else np.zeros((len(u), 3)))
    P, N, W, Fl, part, kindof, M = np.vstack(P), np.vstack(N), np.vstack(W), np.vstack(Fl), np.array(part), np.array(kindof), np.stack([np.vstack(m) for m in ms])
    if hair is not None: k = kindof == HAIRY; P[k] = crest(P[k], P, Fl[[hi[q]['name'] == 'skin' for q in part]], rest['head'] + CENTRE, cover)
    if hair is not None: k, sk = kindof == HAIRY, kindof == SKIN; M[:, k] = carried(P[k], (P[sk], N[sk]), M[:, sk])
    # Unwrap. The hands get the most room. A head has a picture of its own, see crowd_heads.py, so it needs little here.
    import xatlas
    grow = np.ones(len(P)); is_skin = kindof == SKIN; e = (h.joint('joint-l-eye') + h.joint('joint-r-eye')) / 2; d = np.linalg.norm((P - (e + [0, -.03, 0])) * [.5, 1, 1], axis=1)
    grow[is_skin] = 1.15; finger = np.isin(W.argmax(1), [k for k, b in enumerate(BONES) if b.startswith(('hand', 'fingers', 'tips', 'thumb'))]); grow[is_skin & finger] = 2.1; grow[is_skin & (P[:, 1] > rest['head'][1] - .080)] = .30; grow[kindof == EYE] = .5; grow[kindof == HAIRY] = 1.25; grow[(kindof == CLOTH) & (P[:, 1] > head_y + .08)] = 1.15; grow[(P[:, 1] < p.floor * .45)] *= .72
    # Scale each triangle by its own factor: the pieces are cut apart anyway where it changes.
    atlas = xatlas.Atlas(); g3 = (P - e) * grow[:, None]; atlas.add_mesh(g3.astype('f4'), Fl.astype('u4')); co = xatlas.ChartOptions(); co.max_cost = float(os.environ.get('COST', 7)); co.normal_deviation_weight = float(os.environ.get('DEV', 1.2)); co.normal_seam_weight = float(os.environ.get('SEAM', 1)); co.max_iterations = 4; co.roundness_weight = .01; co.straightness_weight = float(os.environ.get('STRAIGHT', 6)); po = xatlas.PackOptions(); po.padding = 2; po.bruteForce = True; po.create_image = False
    lo, hi_, best = 130., 250., None                         # nearly everybody lies between
    for step in range(12):
        if step == 5:
            if best: break
            lo, hi_ = 50., 134.
        t = (lo + hi_) / 2; po.texels_per_unit = t; po.resolution = 0; atlas.generate(co, po); os.environ.get('DEBUG') and print(round(t), atlas.atlas_count, atlas.width, atlas.height, atlas.chart_count, atlas.utilization); ok = atlas.atlas_count == 1 and max(atlas.width, atlas.height) <= SIZE and min(atlas.width, atlas.height) <= SIZE - STRIP
        if ok: lo = t; vm, idx, uv = atlas[0]; uv = uv * [atlas.width, atlas.height]; best = (t, vm.astype(int), idx.astype(int), uv if atlas.height <= SIZE - STRIP else uv[:, ::-1].copy(), atlas.chart_count)
        else: hi_ = t
    t, vm, idx, uv, charts = best
    if os.environ.get('DEBUG'):
        cc = np.zeros(len(P), int)
        print({hi[k]['name']: (int((part == k).sum()), len(np.unique(idx[part == k]))) for k in np.unique(part)})
    out = np.vstack(outs)[vm]; P, N, W, kindof, M = P[vm], N[vm], W[vm], kindof[vm], M[:, vm]; Fl = idx
    colour, slope = bake(hi, everything, P, N, Fl, part, uv, s, hair, e, head_y)
    loose = P; P = tuck(P, out, Fl, part, [q['name'] for q in hi], P[:, 1] > rest['head'][1] - .085)      # a scarf does not press in a chin
    # The strip at the lower edge: things in the hand, glasses, the dark of a mouth.
    A = dict(P=[P], N=[N], W=[W], uv=[uv], kind=[kindof], **{f'M{k}': [m] for k, m in enumerate(M)}, F=[Fl], thing=[np.zeros(len(P), int)]); extras(p, s, A, colour, slope, SIZE - STRIP, e)
    if hair is not None: wisps(hair, A, colour, e, i + {'seated': 0, 'standing': 100, 'rail': 200, 'job': 300, 'loge': 400}[kind], cover is not None)
    n0 = 0; F2 = []
    for v_, f_ in zip(A['P'], A['F']): F2.append(f_ + n0); n0 += len(v_)
    P, N, W, uv, kindof, M0, M1, M2, thing = (np.concatenate(A[k]) for k in ('P', 'N', 'W', 'uv', 'kind', 'M0', 'M1', 'M2', 'thing')); full = np.vstack(F2)
    # A shorter list over the same vertices for those further away. Things and glasses stay whole.
    base = len(Fl); body = full[:base]; fields = np.hstack([uv[:len(vm)] / SIZE * .35, N[:len(vm)] * .004]); cat = part; short = shorten([(P[:len(vm)], body[cat == k], fields, [1, 1, 1, 1, 1], max(24, int((cat == k).sum() * (.34 if hi[k]['name'] == 'skin' else .36))), 0) for k in np.unique(cat)]); lite = np.vstack(short + [full[base:]])
    # Poses, as turns of each bone against the one that carries it.
    poses, turns = turns_of(p, kind, i, s)
    joints = np.array([np.mean([rest[f'{f}_{"01" if b.startswith("fingers") else "02"}{b[-2:]}'] for f in ('index', 'middle', 'ring', 'pinky')], 0) if b.startswith(('fingers', 'tips')) else rest['thumb_01' + b[-2:]] if b.startswith('thumb') else rest[b] for b in BONES])
    top = np.sort(W, 1)[:, ::-1]
    np.savez_compressed(f'{work}/{kind}-{i:02d}.npz', P=P, N=N, W=W, uv=uv, kind=kindof, M0=M0, M1=M1, M2=M2, thing=thing, full=full, lite=lite, joints=joints, turns=np.array(turns), poses=np.array(poses), floor=p.floor, colour=(np.clip(colour, 0, 1) * 255 + .5).astype('u1'), slope=(np.clip(slope, 0, 1) * 255 + .5).astype('u1'), when=s['when'], loose=loose, out=out)
    print(f'{kind} {i:2d} {len(P):5d} vertices {len(full):5d} / {len(lite):5d} triangles, {charts} charts, {t:.0f} texels a metre, 4th weight {top[:, 3].max():.2f}', flush=True)


def window(at, eye):
    """How much a place on the head belongs to the open face, from the brows down."""
    ramp = lambda t: np.clip(t, 0, 1); return ramp((eye[1] + .040 - at[:, 1]) / .012) * ramp((.060 - np.abs(at[:, 2] - eye[2])) / .012) * ramp((at[:, 0] - eye[0] + .060) / .020)


def bake(hi, everything, P, N, F, part, uv, s, hair, eye, head_y):
    H = SIZE; ss = 2; T, B = paint(uv * ss, F, SIZE * ss, H * ss); y, x = np.nonzero(T >= 0); t = T[y, x]; b1, b2 = B[y, x].T.astype(float); b0 = 1 - b1 - b2; f = F[t]
    mix = lambda a: a[f[:, 0]] * b0[:, None] + a[f[:, 1]] * b1[:, None] + a[f[:, 2]] * b2[:, None]
    pos, nor = mix(P), mix(N); nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9; rgb = np.zeros((len(t), 3)); alpha = np.ones(len(t)); wash = np.zeros(len(t)); real = nor.copy(); where = pos.copy(); pt = part[t]
    hats = any(q['name'] in HATS for q in hi); hue = hexa(s['hair'])
    for k in np.unique(pt):
        m = np.nonzero(pt == k)[0]; q = hi[k]; ray = tracer(q['v'], q['f']); far = np.full(len(m), 9.); tri = np.full(len(m), -1); loc = np.zeros((len(m), 3))
        def nearest(o, d, reach, outward):
            L, r, j = ray.intersects_location(o, d, multiple_hits=outward); dist = np.linalg.norm(L - o[r], axis=1); good = dist < reach
            if outward: good &= (ray.mesh.triangles_cross[j] * nor[m[r]]).sum(1) > 0
            r, j, L, dist = r[good], j[good], L[good], dist[good]; order = np.lexsort((dist, r)); r, j, L, dist = r[order], j[order], L[order], dist[order]; first = np.unique(r, return_index=True)[1]
            r, j, L, dist = r[first], j[first], L[first], dist[first]; on = dist < far[r]; r, j, L, dist = r[on], j[on], L[on], dist[on]; far[r] = dist; tri[r] = j; loc[r] = L
        if q['name'] in HAIR:
            for sign in (1, -1): nearest(pos[m] + nor[m] * (sign * .0006), nor[m] * -sign, .004, False)
        else:                                                    # cloth is sewn double: take the outer sheet, seen from outside
            out = .003 if q['name'] in ('skin', 'eyes') else .010; nearest(pos[m] + nor[m] * out, -nor[m], out + (.008 if q['name'] in ('skin', 'eyes') else .016), True)
        lost = tri < 0
        if lost.any():
            c = q['v'][q['f']].mean(1); j = cKDTree(c).query(pos[m[lost]])[1]; tri[lost] = j; loc[lost] = c[j]
        g = q['f'][tri]; a, b, c = q['v'][g[:, 0]], q['v'][g[:, 1]], q['v'][g[:, 2]]; e0, e1, e2 = b - a, c - a, loc - a; d00, d01, d11, d20, d21 = (e0 * e0).sum(1), (e0 * e1).sum(1), (e1 * e1).sum(1), (e2 * e0).sum(1), (e2 * e1).sum(1); den = d00 * d11 - d01 * d01 + 1e-18
        w1 = np.clip((d11 * d20 - d01 * d21) / den, 0, 1)[:, None]; w2 = np.clip((d00 * d21 - d01 * d20) / den, 0, 1)[:, None]; w0 = 1 - w1 - w2
        n = q['n'][g[:, 0]] * w0 + q['n'][g[:, 1]] * w1 + q['n'][g[:, 2]] * w2; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; real[m] = nor[m] if q['name'] in PLAINHAIR else n; where[m] = loc
        tuv = q['uv'][tri]; u = tuv[:, 0] * w0 + tuv[:, 1] * w1 + tuv[:, 2] * w2; e = sample(q['tex'], u[:, 0], u[:, 1]); rgb[m] = e[:, :3]; wash[m] = 1 if q['mask'] else -1 if q['name'] in TROUSERS else 0
        if q['name'] in HAIR:
            alpha[m] = e[:, 3]
            if q['name'] in PLAINHAIR:                           # painted in one tone: strands that run from the crown
                w = loc - (eye + [-.105, .13, 0]); a = np.arctan2(w[:, 2], w[:, 0]); d = np.linalg.norm(w, axis=1); k = np.stack([np.cos(a) * 26, np.sin(a) * 26, d * 9], 1); rgb[m] *= (.98 + .24 * noise(k * .8, 21) + .12 * noise(k * [1.9, 1.9, 1.2], 22))[:, None].clip(.55, 1.5)
        if q['name'] == 'skin':
            up = pos[m][:, 1] > head_y
            brow_ = np.linalg.norm(pos[m] - (eye + [.02, .045, 0]), axis=1) < .022      # a bald crown has the tone of the forehead, not that of a wig cap
            if brow_.any(): crown = np.clip((pos[m][:, 1] - eye[1] - .045) / .025, 0, 1)[:, None] * .75; rgb[m] = rgb[m] * (1 - crown) + rgb[m][brow_].mean(0) * (.55 + .45 * rgb[m].mean(1, keepdims=True) / rgb[m][brow_].mean()) * crown
            for brow in (z for z in hi if z['alpha']):       # drawn on the skin beneath them
                near = m[(np.linalg.norm(pos[m] - eye, axis=1) < .11) & up]; rb = tracer(brow['v'], brow['f']); o = pos[near] + nor[near] * .012; L, r, j = rb.intersects_location(o, -nor[near], multiple_hits=False); good = np.linalg.norm(L - o[r], axis=1) < .017; r, j, L = r[good], j[good], L[good]
                g = brow['f'][j]; a, b, c = (brow['v'][g[:, z]] for z in range(3)); e0, e1, e2 = b - a, c - a, L - a; d00, d01, d11, d20, d21 = (e0 * e0).sum(1), (e0 * e1).sum(1), (e1 * e1).sum(1), (e2 * e0).sum(1), (e2 * e1).sum(1); den = d00 * d11 - d01 * d01 + 1e-18
                w1 = ((d11 * d20 - d01 * d21) / den)[:, None]; w2 = ((d00 * d21 - d01 * d20) / den)[:, None]; tuv = brow['uv'][j]; u = tuv[:, 0] * (1 - w1 - w2) + tuv[:, 1] * w1 + tuv[:, 2] * w2; e = sample(brow['tex'], u[:, 0], u[:, 1]); a = np.clip(e[:, 3:4] * 1.15, 0, .92)
                rgb[near[r]] = rgb[near[r]] * (1 - a) + (e[:, :3] * .8 + rgb[near[r]] * .12) * a
            if hair is not None:                               # skin under the hair takes its colour
                sk = m[up]; rh = tracer(hair['v'], hair['f']); L, r, j = rh.intersects_location(pos[sk] + nor[sk] * .0005, nor[sk], multiple_hits=False); d = np.full(len(sk), 1.)
                g = hair['f'][j]; a, b, c = (hair['v'][g[:, z]] for z in range(3)); e0, e1, e2 = b - a, c - a, L - a; d00, d01, d11, d20, d21 = (e0 * e0).sum(1), (e0 * e1).sum(1), (e1 * e1).sum(1), (e2 * e0).sum(1), (e2 * e1).sum(1); den = d00 * d11 - d01 * d01 + 1e-18; w1 = ((d11 * d20 - d01 * d21) / den)[:, None]; w2 = ((d00 * d21 - d01 * d20) / den)[:, None]
                tuv = hair['uv'][j]; thick = sample(hair['tex'], *(tuv[:, 0] * (1 - w1 - w2) + tuv[:, 1] * w1 + tuv[:, 2] * w2).T)[:, 3] > .35; r, L = r[thick], L[thick]      # where the picture of the wig is empty the skin stays bare
                d[r] = np.linalg.norm(L - pos[sk][r], axis=1); k_ = np.clip((.030 - d) / .012, 0, 1)[:, None] * .93
                k_ *= 1 - window(pos[sk], eye)[:, None]          # but not the face behind a long fringe: the game parts it there
                rgb[sk] = rgb[sk] * (1 - k_) + (hue * .55 + rgb[sk] * .06) * k_
    # Sky light in folds, under a collar or a chin. What arms and laps take away is worked out in the game.
    ao, tot, r = np.zeros(len(t)), 0, np.random.default_rng(6); half = np.arange(len(t)); K = 14
    for i in range(K):
        d = cosine(real, r, i, K); L, j, _ = everything.intersects_location(where + real * .0025, d, multiple_hits=False); q = np.full(len(t), 9.); q[j] = np.linalg.norm(L - where[j], axis=1); w = .6 + .4 * d[:, 1]; ao += w * np.clip(q / .11, 0, 1) ** .6; tot = tot + w
    ao /= tot; clothed = np.isin(pt, [k for k, q in enumerate(hi) if q['mask'] or q['name'] in STAND or q['name'] in TROUSERS]); ao = np.maximum(ao, np.where(clothed, .40, .12))      # the dark inside of a sleeve would lie on it as a black rag when the arm goes up
    ao = np.where(np.isin(pt, [k for k, q in enumerate(hi) if q['name'] in HAIR]), .5 + .5 * ao, .22 + .78 * ao); inside = window(pos, eye) * (pt == next(k for k, q in enumerate(hi) if q['name'] == 'skin')) * .75; ao = ao * (1 - inside) + (.45 + .55 * ao) * inside; shape = (H * ss, SIZE * ss); full = np.zeros((*shape, 8), 'f4'); cover = np.zeros(shape, 'f4'); A = np.zeros(shape, 'f4'); A[y, x] = ao; cover[y, x] = 1
    import cv2
    A = cv2.GaussianBlur(A, (0, 0), 1.6) / np.maximum(cv2.GaussianBlur(cover, (0, 0), 1.6), 1e-4)
    full[y, x, :3] = rgb * A[y, x][:, None]; full[y, x, 3] = np.clip((alpha - .10) / .55, 0, 1); full[y, x, 4:7] = real; full[y, x, 7] = wash
    q = full.reshape(H, ss, SIZE, ss, 8).sum((1, 3)); c = cover.reshape(H, ss, SIZE, ss).sum((1, 3)); q /= np.maximum(c, 1)[..., None]; empty = c == 0
    from scipy.ndimage import distance_transform_edt as edt
    # Colour spreads into the gaps between the pieces, and under the edge of the hair.
    idx = edt(empty | (q[..., 3] < .3), return_distances=False, return_indices=True); col = q[idx[0], idx[1], :3]; idx = edt(empty, return_distances=False, return_indices=True); rest = q[idx[0], idx[1]]
    n = rest[..., 4:7]; n = n / (np.linalg.norm(n, axis=2, keepdims=True) + 1e-9)
    return np.dstack([srgb(col), rest[..., 3]]), np.dstack([n * .5 + .5, np.where(rest[..., 7] < -.4, .3, .5 + .5 * (rest[..., 7] > .4))])      # what takes the colour of the shirt, what that of the trousers, and what neither


def extras(p, s, A, colour, slope, top, eye):
    """Phone, cup, programme, glasses, and the dark of a mouth with teeth in it."""
    B = {b: i for i, b in enumerate(BONES)}
    def spot(x, y, w, h, c, a=1.):
        c = np.asarray(c, float); colour[y:y + h, x:x + w, :3] = srgb(c); colour[y:y + h, x:x + w, 3] = a; slope[y:y + h, x:x + w, :3] = .5; slope[y:y + h, x:x + w, 3] = .5
    def add(P, F, uv, bone, kind, thing=0, N=None):
        P = np.asarray(P, float); F = np.asarray(F); W = np.zeros((len(P), len(BONES))); W[:, B[bone]] = 1
        A['P'].append(P); A['F'].append(F); A['uv'].append(np.asarray(uv, float)); A['W'].append(W); A['kind'].append(np.full(len(P), kind)); A['thing'].append(np.full(len(P), thing)); z = np.zeros((len(P), 3)); A['M0'].append(z); A['M1'].append(z); A['M2'].append(z); A['N'].append(normals(P, F) if N is None else np.broadcast_to(np.asarray(N, float), P.shape))
    def back(P, bone, M): return (np.asarray(P, float) - M[:3, 3]) @ M[:3, :3]
    y0 = top + 1; yy, xx = np.mgrid[0:STRIP - 2, 0:SIZE]
    # A mouth: teeth above, dark below. It stands behind the lips.
    spot(0, y0, 40, 38, hexa(0x2a0d0c)); spot(0, y0, 40, 13, hexa(0x8f877a)); spot(0, y0 + 12, 40, 3, hexa(0x4a1c1a)); spot(6, y0 + 28, 28, 10, hexa(0x6a2a28))
    q, f, uv, *m = teeth(p, s['faces'], y0); add(q, f, uv, 'head', EYE, N=[1, 0, 0]); A['M0'][-1], A['M1'][-1], A['M2'][-1] = m
    # Glasses: two lenses with the frame drawn on them, and thin sides.
    g = s.get('glasses')
    if g:
        X, Y = 44, y0; w, hh = 60, 38; u, q = (xx[:, :w] - w / 2 + .5) / (w / 2 - 1.5), (yy[:, :w] - hh / 2 + .5) / (hh / 2 - 1.5); r = (abs(u) ** 2.6 + abs(q * 1.02) ** 2.3) ** (1 / 2.5); edge = np.clip((1 - r) * 16 + .5, 0, 1); rim = np.clip((r - .90) * 22, 0, 1)
        dark = g == 'sun'; tint = [.010, .010, .013] if s.get('paper') != 0x35557a else [.030, .020, .012]; c = np.where(rim[..., None] > .5, [.012, .010, .010], tint if dark else [.4, .4, .4]); colour[Y:Y + hh, X:X + w, :3] = srgb(c); colour[Y:Y + hh, X:X + w, 3] = edge if dark else edge * np.clip((r - .84) * 14, 0, 1); slope[Y:Y + hh, X:X + w, :3] = [1., .5, .5]; slope[Y:Y + hh, X:X + w, 3] = .5
        spot(106, y0, 8, 38, [.012, .010, .010]); J = p.h.joint; le, re = J('joint-l-eye'), J('joint-r-eye'); P, uv, F = [], [], []
        for c, k in ((le, -1), (re, 1)):
            o = len(P); cx, cy, cz = c[0] + .029, c[1] - .003, c[2] + k * .003
            for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1)): P.append([cx - (.011 if sx * k > 0 else 0), cy + sy * .021, cz + sx * .027]); uv.append([X + w / 2 + sx * (w / 2 - .5), Y + hh / 2 - sy * (hh / 2 - .5)])
            F += [[o, o + 1, o + 2], [o, o + 2, o + 3]]; o = len(P)
            for a in ([cx - .010, cy + .009, cz + k * .026], [cx - .010, cy + .004, cz + k * .026], [cx - .105, cy + .010, cz + k * .044], [cx - .105, cy + .005, cz + k * .044]): P.append(a); uv.append([110, y0 + 10 + (len(P) % 2) * 8])
            F += [[o, o + 1, o + 3], [o, o + 3, o + 2]]
        o = len(P); cx, cy, cz = (le + re) / 2 + [.031, .004, 0]      # and the bridge between them
        for y, z in ((.0016, -.0125), (-.0016, -.0125), (.0016, .0125), (-.0016, .0125)): P.append([cx, cy + y, cz + z]); uv.append([110, y0 + 10 + (len(P) % 2) * 8])
        F += [[o, o + 1, o + 3], [o, o + 3, o + 2]]
        add(P, F, uv, 'head', THING, N=[1, 0, 0])
    if s['act'] == 'tele':                                  # the camera with its long lens and the pole beneath
        one_ = p.tube; p.tube = lambda a, b, r_, c, n=8, r2=None: one_(a, b, r_, c, 8 if r_ > .02 else 5, r2); p.pose(arms='tele', legs='stand', nod=-.05, lean=-.05, rng=np.random.default_rng(1)); M = p.M['head']; ink = {}
        for q in p.props('tele'):
            c = q['tex'][0, 0, :3]; key = tuple(np.round(c, 3))
            if key not in ink: ink[key] = 350 + 14 * len(ink); spot(ink[key], y0, 12, 38, np.clip(c, .010, 1))
            v_ = back(q['v'], 'head', M); add(v_, q['f'], np.tile([ink[key] + 6, y0 + 19], (len(v_), 1)), 'head', THING, N=q['n'] @ M[:3, :3])
        del p.tube
    if s.get('job') == 0:                                   # the groom's towel, laid over the left shoulder, and the hoof pick in the back pocket
        V = np.vstack([q['v'] for q in p.parts if q['mask'] or len(q['v']) > 500]); sh = p.h.joint('joint-l-shoulder'); z0 = sh[2] * .62; top_ = lambda x, z: V[(abs(V[:, 0] - x) < .025) & (abs(V[:, 2] - z) < .025) & (abs(V[:, 1] - sh[1]) < .13), 1].max(initial=sh[1] - .01); face = lambda y, z, k: k * (k * V[(abs(V[:, 1] - y) < .022) & (abs(V[:, 2] - z) < .03), 0]).max(initial=.05)
        spot(400, y0, 22, 38, hexa(0xc8c4b6)); spot(400, y0 + 3, 22, 3, hexa(0x35557a)); spot(400, y0 + 32, 22, 3, hexa(0x35557a)); path = []
        for y in np.linspace(sh[1] - .30, sh[1] - .06, 5): path.append(lambda z, y=y: [face(y, z, 1) + .017, y, z])
        for x in (.055, .015, -.025, -.06): path.append(lambda z, x=x: [x, top_(x, z) + .021, z])
        for y in np.linspace(sh[1] - .07, sh[1] - .26, 4): path.append(lambda z, y=y: [face(y, z, -1) - .018, y, z])
        P, uv, F = [], [], []; W_ = 4
        for a, f_ in enumerate(path):
            for b in range(W_ + 1): z = z0 + (b / W_ - .5) * .135; q = np.array(f_(z)); q[1] += .006 * np.sin(b * 2.4 + a); P.append(q); uv.append([401 + 20 * b / W_, y0 + 1 + 36 * a / (len(path) - 1)])
        P = np.array(P); g = P.reshape(len(path), W_ + 1, 3); g[1:-1] = .25 * g[:-2] + .5 * g[1:-1] + .25 * g[2:]; g[1:-1, :, 0] += np.sign(g[1:-1, :, 0]) * .004; P = g.reshape(-1, 3)
        for a in range(len(path) - 1):
            for b in range(W_): k = a * (W_ + 1) + b; F += [[k, k + 1, k + W_ + 2], [k, k + W_ + 2, k + W_ + 1]]
        n_ = normals(P, np.array(F)); n_ = n_ if n_[:, 1].mean() > 0 else -n_; add(P, F, uv, 'spine_03', CLOTH, N=n_); A['F'][-1] = np.array(F)
        spot(426, y0, 8, 20, hexa(0xb23a22)); spot(426, y0 + 20, 8, 18, hexa(0x9aa0a4)); y = .02; x = face(y, .085, -1) - .010
        for a, b, r_, v in ((-.03, .055, .0085, 8), (.05, .10, .0035, 30)): q = p.tube(np.array([x, y + a, .085]), np.array([x - .004, y + b, .090]), r_, 0xb23a22, 6); add(q['v'], q['f'], np.tile([429, y0 + v], (len(q['v']), 1)), 'pelvis', THING, N=q['n'])
    # In the right hand or both: placed in the pose that uses them, brought back to rest.
    def box(c, size, R): v_ = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * np.array(size) / 2; return v_ @ R.T + c
    faces = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    def solidbox(c, size, R, M, bone, thing, uvs):
        v_ = box(c, size, R); P, uv, F = [], [], []
        for f, (x, y, w, hh) in zip(faces, uvs):
            o = len(P); P += [v_[k] for k in f]; uv += [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]]; F += [[o, o + 1, o + 2], [o, o + 2, o + 3]]
        P = np.array(P); n = normals(P, np.array(F)); add(back(P, bone, M), F, uv, bone, THING, thing, N=n @ M[:3, :3])
    kw = dict(rng=np.random.default_rng(1)); p.pose(arms='phone', **kw); mid = (p.hands['l'] + p.hands['r']) / 2
    spot(116, y0, 20, 38, hexa(0x121317)); spot(138, y0, 20, 38, hexa(0x3d5a66)); spot(138, y0 + 22, 20, 16, hexa(0x5d7a3c)); spot(144, y0 + 14, 5, 9, hexa(0x4a3020)); spot(118, y0 + 2, 6, 6, hexa(0x2c2e34)); phone = [139, y0 + 1, 18, 36], [117, y0 + 1, 18, 36]
    if films(s) == 'glass':
        p.pose(arms='glass', **kw); M = p.M['hand_r']; G = p.gaze; spot(138, y0, 20, 38, hexa(0x23262a)); e_ = p.eye
        # Coated glass: green at the rim, dark within, and the lamps of the hall in it.
        q, u = (yy[:20, :20] - 9.5) / 10, (xx[:, :20][:20] - 9.5) / 10; r = np.hypot(q, u)[..., None]; c = hexa(0x101c22) * np.clip(1.25 - r, 0, 1) + hexa(0x3f7a72) * np.clip((r - .35) * 1.3, 0, 1) + .75 * np.exp(-(((q + .35) / .14) ** 2 + ((u - .22) / .30) ** 2))[..., None]; colour[y0:y0 + 20, 138:158, :3] = srgb(np.where(r > .93, .012, c))
        for z in (-.033, .033):
            for a, b, r_, r2 in ((.022, .085, .015, .019), (.085, .150, .023, .027)): q = p.tube(e_ + G @ [a, -.004, z], e_ + G @ [b, -.004, z], r_, 0x1a1c1f, 8, r2=r2); add(back(q['v'], 'hand_r', M), q['f'], np.tile([148 if a > .05 else 126, y0 + 26], (len(q['v']), 1)), 'hand_r', THING, 1, N=q['n'] @ M[:3, :3])
            t = np.linspace(0, 2 * np.pi, 11)[:-1]; ring = np.stack([0 * t + .1505, .026 * np.cos(t) - .004, z + .026 * np.sin(t)], 1); P = e_ + np.vstack([[.1505, -.004, z], ring]) @ G.T
            add(back(P, 'hand_r', M), [[0, 1 + k, 1 + (k + 1) % 10] for k in range(10)], np.vstack([[148, y0 + 10], np.stack([148 + 9.4 * np.sin(t), y0 + 10 - 9.4 * np.cos(t)], 1)]), 'hand_r', THING, 1, N=(G @ [1., 0, 0]) @ M[:3, :3])
        q = p.box(e_ + G @ [.075, .004, 0], (.05, .012, .05), G, 0x1a1c1f); add(back(q['v'], 'hand_r', M), q['f'], np.tile([126, y0 + 26], (len(q['v']), 1)), 'hand_r', THING, 1, N=q['n'] @ M[:3, :3])
    q = [118, y0 + 20, 4, 4]; films(s) == 'phone' and solidbox(mid + [.035, .10, 0], (.009, .15 if False else .074, .15), axis([0, 0, 1], .06), p.M['hand_r'], 'hand_r', 1, [[139, y0 + 1, 18, 36], [117, y0 + 1, 18, 36], q, q, q, q])
    p.pose(arms=('lap', 'drink'), nod=.05, **kw); M = p.M['hand_r']; c = p.hands['r'] + M[:3, :3] @ (rest_dir(p) * .085) + [.0, .0, -.0]; n = 8; tan = np.linspace(0, 2 * np.pi, n + 1); spot(160, y0, 60, 38, hexa(s.get('cup') or [0xe9e4d8, 0xf0ece2, 0x7a5238, 0x2f5a46][int(p.floor * -1000) % 4])); spot(160, y0, 60, 6, hexa(0xf2efe8)); spot(160, y0 + 18, 60, 9, hexa(0x6b4a34))
    tilt = axis([0, 0, 1], .55); P, uv, F = [], [], []
    for a in range(n + 1):
        for y, r in ((-.05, .028), (.055, .036)): P.append(c + tilt @ np.array([r * np.cos(tan[a]), y, r * np.sin(tan[a])])); uv.append([161 + 57 * a / n, y0 + (36 if y < 0 else 1)])
    for a in range(n): F += [[2 * a, 2 * a + 1, 2 * a + 3], [2 * a, 2 * a + 3, 2 * a + 2]]
    o = len(P); P.append(c + tilt @ np.array([0, .053, 0])); uv.append([190, y0 + 2]); F += [[2 * a + 1, o, 2 * a + 3] for a in range(n)]
    P = np.array(P); nn = normals(P, np.array(F)); add(back(P, 'hand_r', M), F, uv, 'hand_r', THING, 2, N=nn @ M[:3, :3])
    if s.get('job') == 8:                                   # a round tray of silver with five glasses, and a black bow at the collar
        p.pose(arms=('hang', 'salver'), legs='stand', **kw); M = p.M['hand_r']; mid = p.hands['r'] + [.035, .040, 0]
        for x_, c_ in ((222, 0xb9bdbf), (242, 0xe6e9e6), (262, 0xd9b866), (282, 0x15161a)): spot(x_, y0, 18, 38, hexa(c_))
        def put(q, x_, y_=20): add(back(q['v'], 'hand_r', M), q['f'], np.tile([x_ + 9, y0 + y_], (len(q['v']), 1)), 'hand_r', THING, 3, N=q['n'] @ M[:3, :3])
        put(p.tube(mid, mid + [0, .008, 0], .150, 0xffffff, 16, r2=.172), 222); put(p.tube(mid + [0, .008, 0], mid + [0, .018, 0], .172, 0xffffff, 16, r2=.178), 222)
        for a in range(5):
            x_, z_ = .105 * np.cos(a * 1.257 + .4), .105 * np.sin(a * 1.257 + .4); c_ = mid + [x_, .018, z_]
            put(p.tube(c_, c_ + [0, .004, 0], .028, 0xffffff, 7), 242); put(p.tube(c_, c_ + [0, .085, 0], .004, 0xffffff, 4), 242); put(p.tube(c_ + [0, .085, 0], c_ + [0, .165, 0], .014, 0xffffff, 7, r2=.027), 262); put(p.tube(c_ + [0, .165, 0], c_ + [0, .205, 0], .027, 0xffffff, 7, r2=.024), 242)
        return
    if s['act'] == 'tray':
        p.pose(arms='tray', legs='stand', **kw); M = p.M['hand_r']; mid = (p.hands['l'] + p.hands['r']) / 2 + [.135, .012, 0]; I = np.eye(3)
        for x_, c_ in ((222, 0x6f4a2c), (242, 0xf1ede2), (262, 0xd9b45c), (282, 0xa8322a)): spot(x_, y0, 18, 38, hexa(c_))
        q = [224, y0 + 4, 12, 28]; solidbox(mid, (.29, .014, .40), I, M, 'hand_r', 3, [q] * 6)
        for d_ in ((-.13, 0), (.13, 0)): solidbox(mid + [d_[0], .012, 0], (.012, .030, .40), I, M, 'hand_r', 3, [q] * 6)
        for x_, z_, r_ in ((-.05, -.12, .034), (.04, -.05, .034), (-.04, .05, .034)):
            g = p.tube(mid + [x_, .008, z_], mid + [x_, .115, z_], .027, 0xffffff, 8, r2=r_); add(back(g['v'], 'hand_r', M), g['f'], np.where((g['v'][:, 1:2] > mid[1] + .06), [[250, y0 + 8]], [[250, y0 + 20]]), 'hand_r', THING, 3, N=g['n'] @ M[:3, :3])
        for x_, z_ in ((.05, .13), (-.05, .14)):
            q = [285, y0 + 4, 12, 28]; solidbox(mid + [x_, .035, z_], (.075, .055, .085), I, M, 'hand_r', 3, [q] * 6); q = [265, y0 + 4, 12, 28]; solidbox(mid + [x_, .072, z_], (.055, .035, .065), I, M, 'hand_r', 3, [q] * 6)
        return
    p.pose(arms='read', nod=-.38, **kw); mid = (p.hands['l'] + p.hands['r']) / 2; q = axis([0, 0, 1], .75); paper = hexa(s.get('paper', 0xe9e6dc)); x0 = 222; spot(x0, y0, 60, 38, paper); spot(x0 + 62, y0, 60, 38, hexa(0xe6e2d6))
    for k in range(6): spot(x0 + 66, y0 + 5 + 5 * k, 24 - (k % 3) * 4, 2, hexa(0xa5a29a)); spot(x0 + 95, y0 + 20 + 3 * k, 22 - (k % 2) * 6, 1, hexa(0xa5a29a))
    spot(x0 + 95, y0 + 4, 23, 13, hexa(0x5d8052)); spot(x0 + 4, y0 + 4, 22, 24, hexa(0x31506b)); spot(x0 + 34, y0 + 6, 22, 5, hexa(0x8a2f2c)); spot(x0 + 34, y0 + 15, 16, 2, hexa(0x4a4a4a))
    P, uv, F = [], [], []
    for side, off in ((0, .0), (1, .0035)):
        o = len(P)
        for z, x in ((-1, .020), (0, 0.), (1, .020)):
            for y in (-1, 1): P.append(mid + [.105, .060, 0] + q @ np.array([-x + (off if side else 0), y * .105, z * .148])); uv.append([x0 + 62 * (1 - side) + 30 + z * 29, y0 + 19 - y * 18])
        F += [[o, o + 1, o + 3], [o, o + 3, o + 2], [o + 2, o + 3, o + 5], [o + 2, o + 5, o + 4]]
    P = np.array(P); M = p.M['hand_r']; nn = np.tile(q @ [-1., 0, 0], (len(P), 1)); nn[6:] *= -1; add(back(P, 'hand_r', M), F, uv, 'hand_r', THING, 3, N=nn @ M[:3, :3])


def wisps(q, A, colour, eye, seed, hat):
    """Locks that leave the outline. A wig is as smooth as a helmet. Each is one
    triangle that stands on the hair like a fin, so it shows where the hair turns
    away from the eye and is a line everywhere else."""
    name = q['name']
    if name == 'short01': return
    r = np.random.default_rng(900 + seed); long, tied = name in ('long01', 'bob01', 'bob02', 'elvs_short_daisy_hair', 'elvs_daisy_hair', 'elvs_hazel_hair', 'toigo_curled_under_bob'), name in ('ponytail01', 'braid01'); c = eye + [-.085, .02, 0]; v = q['v']; d = v - c; far = np.linalg.norm(d, axis=1); ray = tracer(v, q['f'])
    out = d / far[:, None]; open_ = np.nonzero(~ray.intersects_any(v + out * .003, out))[0]; face = (v[:, 0] > eye[0] - .035) & (abs(v[:, 2]) < .058) & (v[:, 1] < eye[1] + .075); open_ = open_[~face[open_] & (v[open_, 1] > c[1] - (.24 if long else .10))]
    if hat: open_ = open_[v[open_, 1] < c[1] + .015]
    if long or tied: open_ = open_[v[open_, 1] < c[1] + .045]      # across a parting they lie like sticks
    if len(open_) < 20: return
    at = r.choice(open_, 60 if long else 26 if tied else 52); p = v[at]; n = out[at]; crown = c + [-.02, .12, 0]; flow = (p - crown) * [1, .4, 1] / .10 + [0, -.9, 0] + r.normal(0, .45, p.shape); flow -= n * (flow * n).sum(1, keepdims=True); flow /= np.linalg.norm(flow, axis=1, keepdims=True) + 1e-9
    size = r.random((len(at), 1)) ** 1.6; reach = (.030 + .034 * r.random((len(at), 1))) if long else (.016 + .018 * r.random((len(at), 1))); lift = (.006 + .012 * size) if long else (.003 + .005 * size) if tied else (.003 + .006 * size)
    low = 1 - (.68 if long or tied else .30) * np.clip((p[:, 1:2] - c[1] - .01) / .06, 0, 1)      # the crown lies flat
    reach, lift = reach * (.4 + .6 * low), lift * low; P = np.stack([p - n * .006, p - n * .004 + flow * reach * .62, p + flow * reach + n * lift], 1).reshape(-1, 3); F = np.arange(len(P)).reshape(-1, 3)
    own = A['P'][0]; k = np.nonzero(A['kind'][0] == HAIRY)[0]; uv = A['uv'][0][k]; full = colour[np.clip(uv[:, 1].astype(int), 0, SIZE - 1), np.clip(uv[:, 0].astype(int), 0, SIZE - 1), 3] > .9; k = k[full]
    if len(k): l = colour[np.clip(A['uv'][0][k][:, 1].astype(int), 0, SIZE - 1), np.clip(A['uv'][0][k][:, 0].astype(int), 0, SIZE - 1), :3].mean(1); k = k[abs(l - np.median(l)) < .10 * max(np.median(l), .15) + .01]      # no black thorns on grey hair
    if not len(k): return
    j = k[cKDTree(own[k]).query(p)[1]]; j3 = np.repeat(j, 3); z = np.zeros((len(P), 3))
    for a, b in (('P', P), ('N', np.repeat(n, 3, 0)), ('W', A['W'][0][j3]), ('uv', A['uv'][0][j3]), ('kind', np.full(len(P), HAIRY)), ('M0', z), ('M1', z), ('M2', z), ('F', F), ('thing', np.zeros(len(P), int))): A[a].append(b)


def rest_dir(p):
    """From the wrist to where a hand closes round something, at rest."""
    f = lambda i, q: p.J(f'r-finger-{i}-{q}'); a = f(3, 1) - p.rest['hand_r']; b = np.cross(a, f(2, 1) - f(5, 1)); b = b if b @ np.array([0, -1, .8]) > 0 else -b; return unit(unit(a) + .55 * unit(b))


# Looking at them ---------------------------------------------------------------
def skin_low(z, pose, add=None):
    """Bend the low figure as the game does, in double quaternions of 26 bones."""
    from scipy.spatial.transform import Rotation as Ro
    from human import about, skin
    k = list(z['poses']).index(pose); local = Ro.from_quat(z['turns'][k]).as_matrix(); J = z['joints']; G, M = {}, []
    for b, name in enumerate(BONES):
        u = UP[name]; R = local[b] if u is None else G[u][:3, :3] @ local[b]; at = J[b] if u is None else (G[u] @ np.append(J[b], 1))[:3]; G[name] = about(R, J[b], at); M.append(G[name])
    face = {'cheer': (1, 0, 0), 'dismay': (0, 1, 0), 'shout': (.8, 0, 1)}.get(add, (0, 0, 0)); return skin(z['P'] + sum(z[f'M{k}'] * w for k, w in enumerate(face)), z['W'], M), M


def proof(work, out, people, opts):
    az = [float(a) for a in opts.get('az', '.45').split(',')]; want = opts.get('pose', 'watch').split(','); lod = opts.get('lod') == '1'; face = 'face' in opts; tiles = []
    for kind, i in people:
        z = np.load(f'{work}/{kind}-{i:02d}.npz'); T = z['colour'].astype('f4') / 255; T[..., :3] = linear(T[..., :3]); S = z['slope'].astype('f4') / 255; F = z['lite' if lod else 'full']; row = []
        for name in want:
            name, *mood = name.split('+')
            if name not in z['poses']: continue
            v, M = skin_low(z, name, mood[0] if mood else None); thing = {'phone': 1, 'sphone': 1, 'drink': 2, 'sdrink': 2, 'cup': 2, 'read': 3, 'text': 1, 'tray': 3}.get(name, 0); f = F[np.isin(z['thing'][F[:, 0]], [0, thing])]
            for a in az:
                D = np.array([np.cos(a), .10, np.sin(a)]); D = unit(D); X = unit(np.cross([0, 1., 0], D)); Y = np.cross(D, X); B = np.stack([X, Y, D], 1); q = v @ B; ss = 2
                if face: head = M[BONES.index('head')]; c = (head @ np.append(z['joints'][5] + [.03, .075, 0], 1))[:3] @ B; w, h, sc = 300, 330, 1000.
                else: stand = name in ('up', 'stand', 'sclapA', 'sclapB', 'raise_', 'pump', 'shead', 'smouth', 'sphone', 'hug', 'wave', 'sfold', 'stalk', 'spoint', 'sdrink', 'lead', 'led', 'tray') or kind not in ('seated', 'loge'); c = np.array([0, .02 if stand else .12, 0]); big = float(opts.get('big', 1)); w, h, sc = int(260 * big), int((420 if stand else 330) * big), (210. if stand else 230.) * big
                Pp = np.stack([((q[:, 0] - c[0]) * sc + w / 2) * ss, (h / 2 - (q[:, 1] - c[1]) * sc) * ss, q[:, 2]], 1); zb = np.full((h * ss, w * ss), -1e9); g = np.zeros((h * ss, w * ss, 8), 'f4'); uvf = (z['uv'] / SIZE)[f]; uvf = np.dstack([uvf[..., 0], 1 - uvf[..., 1]])
                # Colour in one go, slopes in a second with the turn of the main bone.
                C.draw(Pp, np.tile([0, 0, 1.], (len(v), 1)), np.ones(len(v)), f.astype('i8'), uvf.astype('f8'), T, 0., False, False, zb, g); zb2 = np.full_like(zb, -1e9); g2 = np.zeros_like(g); lead = z['W'].argmax(1); C.draw(Pp, np.tile([0, 0, 1.], (len(v), 1)), np.ones(len(v)), f.astype('i8'), uvf.astype('f8'), np.dstack([S[..., :3], T[..., 3]]), 0., False, False, zb2, g2)
                g3 = np.zeros_like(g); C.draw(Pp, np.tile([0, 0, 1.], (len(v), 1)), np.ones(len(v)), f.astype('i8'), uvf.astype('f8'), np.dstack([S[..., 3:], S[..., 3:], S[..., 3:], T[..., 3]]), 0., False, False, np.full_like(zb, -1e9), g3)
                L = np.stack([m[:3, :3] for m in M]); tri = np.zeros((h * ss, w * ss, 8), 'f4'); code = lead[f[:, 0]]; zb4 = np.full_like(zb, -1e9)
                for b in np.unique(code): C.draw(Pp, np.tile([0, 0, 1.], (len(v), 1)), np.full(len(v), float(b)), f[code == b].astype('i8'), uvf[code == b].astype('f8'), np.dstack([np.ones((SIZE, SIZE, 3), 'f4'), T[..., 3]]), 0., False, False, zb4, tri)
                n = np.einsum('hwij,hwj->hwi', L[np.clip(np.round(tri[..., 0]).astype(int), 0, 25)], g2[..., :3] * 2 - 1); n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-6; n = np.where((n @ D)[..., None] < 0, -n, n); sun = unit(D * .55 + [0, .8, 0] + X * .55); wash = np.where(g3[..., :1] > .75, np.array(hexa(0x4b6684)), .88) if i % 2 else 1.
                im = np.where(g[..., 3:4] > 0, g[..., :3] * wash * (.42 + .30 * n[..., 1:2] + 1.25 * np.clip(n @ sun, 0, 1)[..., None]) * 1.5, .16); row.append(srgb(im.reshape(h, ss, w, ss, 3).mean((1, 3))))
        tiles += row
    per = int(opts.get('cols', max(1, min(len(tiles), 1800 // tiles[0].shape[1])))); h = max(t.shape[0] for t in tiles); w = tiles[0].shape[1]; S = np.full((h * -(-len(tiles) // per), w * per, 3), .43)
    for k, t in enumerate(tiles): S[k // per * h:k // per * h + t.shape[0], k % per * w:k % per * w + w] = t
    Image.fromarray((S * 255).astype('u1')).save(out)


def couple(i, shop, work):
    """Two people on one card: the bearing of each, on the figures they already have."""
    from scipy.spatial.transform import Rotation as Ro
    a_, b_, *k, when = C.PAIRS[i]; out = []
    for n, act, yaw in ((a_, k[0], k[2]), (b_, k[1], k[3])):
        p = Person(*shop, dressed(n + 200, RAIL[n])); reach = 'rail' in act
        p.pose(arms=act, legs='stand', yaw=0 if act in ('tele', 'phone', 'read') else yaw, twist=0 if reach else yaw * .25, nod=-.38 if act == 'read' else -.05, lean=-.34 if act == 'rail' else 0, rng=np.random.default_rng(700 + i + len(RAIL) + n))
        R = {b: p.R[SOURCE[b]] for b in BONES}; out.append(Ro.from_matrix(np.stack([(R[b] if UP[b] is None else R[UP[b]].T @ R[b]) for b in BONES])).as_quat())
    j = len(RAIL) + i; quiet = [0xd3cfc4, 0x2c3850, 0x8298ae, 0x6d2f36, 0x3b4438, 0xc9c5ba, 0x4a5260, 0x9aa5ad][j % 8]
    np.savez_compressed(f'{work}/pair-{j:02d}.npz', who=[a_, b_], turns=np.array(out), quiet=quiet, acts=np.array([str(k[0][-1]) if isinstance(k[0], tuple) else k[0], str(k[1][-1]) if isinstance(k[1], tuple) else k[1]])); print('pair', j, flush=True)


def turns_of(p, kind, i, s, but=()):
    from scipy.spatial.transform import Rotation as Ro
    poses, turns = [], []
    for name, kw, seed in poses_of(kind, i, s):
        if name in but: continue
        p.pose(rng=np.random.default_rng(seed), **kw); R = {b: p.R[SOURCE[b]] for b in BONES}; q = np.stack([(R[b] if UP[b] is None else R[UP[b]].T @ R[b]) for b in BONES]); turns.append(Ro.from_matrix(q).as_quat()); poses.append(name)
    return poses, turns


def learn(a):
    """New poses for somebody who is already built. The clothes stay as they are: two seconds a person."""
    data, work, kind, i = a; global SHOP
    try: SHOP
    except NameError: SHOP = (Library(data + '/mpfb/data', data + '/sys'), Closet(data))
    if len(SHOP[1].cache) > 24: SHOP[1].cache.clear()
    f = f'{work}/{kind}-{i:02d}.npz'; z = dict(np.load(f)); s = slighter(row_of(kind, i)); p = Person(*SHOP, s); p.elbows = .27; p.parts = []; have = [str(n) for n in z['poses']]
    poses, turns = turns_of(p, kind, i, s, () if os.environ.get('ANEW') else have)
    if os.environ.get('ANEW'): z['poses'], z['turns'] = np.array(poses), np.array(turns)
    elif poses: z['poses'], z['turns'] = np.array(have + poses), np.concatenate([z['turns'], turns])
    if os.environ.get('MOODS'):                                 # other movements of the face, on the same skin
        p, s, *_ = dressed_up(kind, i, SHOP); s['faces'] = faces_of(kind, i); P, N = z['P'].copy(), z['N']; P[:len(z['loose'])] = z['loose']; own = (z['kind'] == SKIN) & (np.arange(len(P)) < len(z['loose'])); wool = (z['kind'] == HAIRY) & (np.arange(len(P)) < len(z['loose'])); M = np.zeros((3, len(P), 3)); M[:, own] = moods(p, P[own], s['faces'])
        if wool.any(): M[:, wool] = carried(P[wool], (P[own], N[own]), M[:, own])
        q, _, _, *m = teeth(p, s['faces'], 0); near, k = cKDTree(P).query(q); assert near.max() < 1e-6; M[:, k] = m; z.update({f'M{k}': m for k, m in enumerate(M)})
    np.savez_compressed(f, **z); print('learned', kind, i, len(z['poses']), flush=True)


def one(a):
    data, work, kind, i = a; global SHOP
    try: SHOP
    except NameError: SHOP = (Library(data + '/mpfb/data', data + '/sys'), Closet(data))
    if len(SHOP[1].cache) > 24: SHOP[1].cache.clear()          # two of these run beside a browser in 15 GB
    try: couple(i, SHOP, work) if kind == 'pair' else build(data, kind, i, SHOP, work)
    except Exception as e:
        import traceback; traceback.print_exc(); print('FAILED', kind, i, e, flush=True)


def main():
    data, work, what, *rest = sys.argv[1:]; ask = [a for a in rest if ':' in a]; opts = dict((a.split('=') + [''])[:2] for a in rest if ':' not in a); people = [(a.split(':')[0], int(q)) for a in ask for q in a.split(':')[1].split(',')] or everyone()
    if what == 'learn':
        from multiprocessing import Pool
        with Pool(int(os.environ.get('JOBS', 2)), maxtasksperchild=12) as pool:
            for _ in pool.imap_unordered(learn, [(data, work, k, i) for k, i in people if k != 'pair' and os.path.exists(f'{work}/{k}-{i:02d}.npz')]): pass
    elif what == 'build':
        from multiprocessing import Pool
        os.makedirs(work, exist_ok=True)
        if len(people) == 1: return one((data, work, *people[0]))
        with Pool(int(os.environ.get('JOBS', 2)), maxtasksperchild=4) as pool:      # they grow, and memory is short here
            for _ in pool.imap_unordered(one, [(data, work, k, i) for k, i in people]): pass
    elif what == 'proof': proof(work, rest[0], people, opts)
    elif what == 'splice':
        from crowd_pack import splice
        splice(work, rest[0], people)
    elif what == 'pack':
        from crowd_pack import pack
        pack(work, rest[0], people)


if __name__ == '__main__': main()

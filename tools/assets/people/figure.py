"""The three riders: body shape, riding pose and the frames the game drives.

Every bone is placed by an absolute frame at run time, so the pose modelled
here only has to sit in the middle of the range that the ride uses.
"""
import json, os
import numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
from human import Human, about, axis, skin, triangles
from scan import Scan, Worn

SIDES = (('l', -1), ('r', 1))
HEADS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heads.json')))


def both(**w):
    """The same feature on both sides, or a pair (left, right) where a face is uneven."""
    return [(f"{k.split('__')[0]}/{s}-{k.split('__')[1].replace('_', '-')}", x[i] if isinstance(x, tuple) else x) for k, x in w.items() for i, s in enumerate('lr')]


# What is unusual about a body below the neck. The cloth is simulated on it: a change here costs eight minutes.
BODIES = dict(
    halvard=both(arms__upperarm_scale_vert_incr=.22, arms__lowerarm_scale_vert_incr=.30, hands__hand_scale_incr=.30) + [('torso/torso-scale-horiz-decr', .10)],
    luana=both(arms__upperarm_muscle_incr=.15) + [],
    valentin=[('torso/torso-vshape-incr', .15)])

# What makes each face known again. Skull and crown stay, because the helmet
# is built on them. Every face keeps the vertices of the base figure.
FACES = dict(
    # A long straight nose with a little bone in it, high cheeks, a narrow jaw.
    elena=both(cheek__cheek_bones_incr=(.25, .20), cheek__cheek_volume_incr=(.10, .05), cheek__cheek_trans_up=.18,
               eyes__eye_scale_incr=.55, eyes__eye_height2_incr=(.46, .38), eyes__eye_corner1_up=(.55, .40), eyes__eye_push1_out=.35, eyes__eye_bag_decr=.4)
    + [('nose/nose-greek-incr', .45), ('nose/nose-hump-incr', .30), ('nose/nose-curve-convex', .22), ('nose/nose-width1-decr', .55), ('nose/nose-width2-decr', .55), ('nose/nose-width3-decr', .42), ('nose/nose-point-width-decr', .5),
       ('nose/nose-flaring-decr', .35), ('nose/nose-point-up', .25), ('nose/nose-scale-depth-incr', .14),
       ('chin/chin-bones-decr', .75), ('chin/chin-width-decr', .75), ('chin/chin-triangle', .10), ('chin/chin-height-decr', .22), ('mouth/mouth-trans-up', .22), ('chin/chin-prominent-incr', .10), ('chin/chin-jaw-drop-decr', .8), ('head/head-fat-decr', .55), ('head/head-invertedtriangular', .35),
       ('mouth/mouth-upperlip-volume-incr', .55), ('mouth/mouth-lowerlip-volume-incr', .40), ('mouth/mouth-cupidsbow-incr', .55), ('mouth/mouth-upperlip-height-incr', .55), ('mouth/mouth-scale-horiz-decr', .12), ('mouth/mouth-angles-up', .10),
       ('faceunits/eyeBlinkLeft', .13), ('faceunits/eyeBlinkRight', .15), ('faceunits/eyeSquintLeft', .40), ('faceunits/eyeSquintRight', .34), ('eyebrows/eyebrows-trans-up', .40), ('eyebrows/eyebrows-trans-backward', .45), ('eyebrows/eyebrows-angle-up', .20), ('neck/neck-scale-horiz-decr', .60), ('neck/neck-scale-depth-decr', .45), ('neck/neck-double-decr', .5),
       ('asym/asym-nose-1-l', .32), ('asym/asym-jaw-3-r', .12), ('asym/asym-mouth-1-l', .40), ('asym/asym-brown-1-l', .22)],
    # Broad cheekbones and a strong brow, a flat bridge, a full mouth, ears that stand out a little.
    marcus=both(cheek__cheek_bones_incr=(.34, .42), cheek__cheek_volume_decr=(.38, .28), cheek__cheek_inner_decr=.1,
                eyes__eye_height2_incr=(.35, .48), eyes__eye_corner1_up=.35, eyes__eye_bag_incr=.12, eyes__eye_scale_incr=.2, ears__ear_wing_incr=(.10, .18), ears__ear_scale_decr=.3)
    + [('nose/nose-width3-decr', .30), ('nose/nose-flaring-decr', .35), ('nose/nose-point-width-incr', .5), ('nose/nose-scale-vert-decr', .22), ('nose/nose-hump-decr', .4), ('nose/nose-base-up', .25),
       ('chin/chin-width-incr', .16), ('chin/chin-prominent-incr', .22), ('chin/chin-bones-incr', .12), ('chin/chin-cleft-incr', .35), ('head/head-fat-decr', .6), ('head/head-diamond', .06),
       ('mouth/mouth-upperlip-height-incr', .45), ('mouth/mouth-cupidsbow-incr', .45), ('mouth/mouth-lowerlip-volume-decr', .35), ('mouth/mouth-scale-horiz-incr', .10),
       ('faceunits/eyeBlinkLeft', .04), ('faceunits/eyeBlinkRight', .02), ('faceunits/eyeSquintLeft', .75), ('faceunits/eyeSquintRight', .82), ('faceunits/browInnerUp', .12), ('eyebrows/eyebrows-trans-forward', .10), ('neck/neck-scale-horiz-decr', .25), ('neck/neck-double-decr', .6),
       ('asym/asym-nose-1-r', .38), ('asym/asym-jaw-3-l', .14), ('asym/asym-mouth-1-r', .45), ('asym/asym-brown-1-r', .18)],
    # Longer face, a round tip to a slightly turned-up nose, a wide thin mouth, laughter in the cheeks.
    marta=both(cheek__cheek_bones_incr=(.12, .18), cheek__cheek_volume_incr=(.12, .18), cheek__cheek_inner_incr=(.16, .22),
               eyes__eye_scale_incr=.35, eyes__eye_height2_incr=(.35, .48), eyes__eye_eyefold_down=(.35, .25), eyes__eye_corner1_down=.25, eyes__eye_bag_incr=.16, eyes__eye_trans_out=.18)
    + [('nose/nose-curve-concave', .40), ('nose/nose-point-up', .70), ('nose/nose-point-width-incr', .7), ('nose/nose-width2-incr', .2), ('nose/nose-width3-decr', .12), ('nose/nose-scale-depth-decr', .10),
       ('chin/chin-height-incr', .06), ('chin/chin-width-decr', .20), ('chin/chin-prominent-incr', .12), ('chin/chin-bones-decr', .75), ('chin/chin-jaw-drop-decr', .6), ('head/head-fat-decr', .20), ('head/head-oval', .12), ('head/head-age-incr', .25),
       ('mouth/mouth-scale-horiz-incr', .26), ('mouth/mouth-lowerlip-volume-incr', .25), ('mouth/mouth-upperlip-height-incr', .15), ('mouth/mouth-cupidsbow-width-incr', .4), ('mouth/mouth-laugh-lines-in', .32), ('mouth/mouth-angles-up', .16), ('mouth/mouth-philtrum-volume-incr', .4),
       ('faceunits/eyeBlinkLeft', .20), ('faceunits/eyeBlinkRight', .18), ('faceunits/eyeSquintLeft', .42), ('faceunits/eyeSquintRight', .48), ('eyebrows/eyebrows-trans-up', .42), ('eyebrows/eyebrows-trans-backward', .5), ('neck/neck-scale-horiz-decr', .50), ('neck/neck-scale-depth-decr', .35),
       ('asym/asym-nose-1-r', .25), ('asym/asym-jaw-3-l', .16), ('asym/asym-mouth-2-l', .25), ('asym/asym-cheek-2-l', .14)],
    # Halvard: a long narrow head on a long neck that he carries forwards, deep eyes under a straight brow, a long nose with a
    # bridge that was knocked to the right once, long hollow cheeks, big ears.
    halvard=both(cheek__cheek_volume_decr=(.36, .26), cheek__cheek_bones_incr=(.22, .30), cheek__cheek_inner_decr=.12, cheek__cheek_trans_down=.15,
                 eyes__eye_push1_in=(.30, .26), eyes__eye_push2_in=.15, eyes__eye_eyefold_down=(.10, .24), eyes__eye_height2_incr=(.62, .54), eyes__eye_corner1_down=(.35, .5), eyes__eye_bag_incr=(.42, .34), eyes__eye_scale_incr=.22, eyes__eye_trans_in=.12,
                 ears__ear_scale_incr=.58, ears__ear_wing_incr=(.48, .34), ears__ear_lobe_incr=.5)
    + [('nose/nose-scale-vert-incr', .20), ('nose/nose-hump-incr', .30), ('nose/nose-width1-incr', .12), ('nose/nose-width2-decr', .25), ('nose/nose-point-down', .06), ('nose/nose-point-width-incr', .30), ('nose/nose-scale-depth-decr', .12),
       ('head/head-scale-horiz-decr', .34), ('head/head-rectangular', .30), ('head/head-age-incr', .42), ('head/head-fat-decr', .45), ('forehead/forehead-scale-vert-incr', .15), ('forehead/forehead-temple-decr', .25),
       ('chin/chin-height-incr', .28), ('chin/chin-width-decr', .38), ('chin/chin-prominent-incr', .15), ('chin/chin-bones-decr', .25), ('chin/chin-jaw-drop-decr', .5),
       ('mouth/mouth-scale-horiz-incr', .12), ('mouth/mouth-upperlip-volume-decr', .10), ('mouth/mouth-upperlip-height-incr', .30), ('mouth/mouth-lowerlip-volume-incr', .10), ('mouth/mouth-laugh-lines-in', .55), ('mouth/mouth-trans-up', .25), ('mouth/mouth-angles-up', .28),
       ('faceunits/eyeBlinkRight', .03), ('faceunits/eyeSquintLeft', .24), ('faceunits/eyeSquintRight', .30), ('faceunits/browInnerUp', .30), ('eyebrows/eyebrows-trans-forward', .15), ('eyebrows/eyebrows-trans-up', .25),
       ('neck/neck-scale-vert-incr', .30), ('neck/neck-scale-horiz-decr', .35), ('neck/neck-double-decr', .3),
       ('asym/asym-nose-2-r', .45), ('asym/asym-jaw-1-l', .25), ('asym/asym-mouth-2-r', .40), ('asym/asym-brown-2-l', .30), ('asym/asym-eye-3-r', .20)]
    + BODIES['halvard'],
    # Luana: a short round face with a wide lower half, wide-set round eyes, a small broad nose with a turned-up tip, a full
    # lower lip and a pointed chin with a dimple.
    luana=both(cheek__cheek_volume_incr=(.22, .15), cheek__cheek_bones_incr=(.40, .48), cheek__cheek_trans_up=.10, cheek__cheek_inner_incr=.15,
               eyes__eye_scale_incr=.42, eyes__eye_trans_out=.35, eyes__eye_height1_incr=.30, eyes__eye_height2_incr=(.50, .40), eyes__eye_corner2_up=(.45, .35), eyes__eye_bag_decr=.4, ears__ear_scale_decr=.35, ears__ear_wing_incr=(.12, .25))
    + [('nose/nose-scale-vert-decr', .20), ('nose/nose-width3-decr', .28), ('nose/nose-width2-decr', .10), ('nose/nose-point-up', .45), ('nose/nose-curve-concave', .25), ('nose/nose-point-width-incr', .18), ('nose/nose-flaring-decr', .25), ('nose/nose-scale-depth-decr', .15),
       ('head/head-diamond', .12), ('head/head-scale-vert-decr', .12), ('head/head-fat-decr', .45), ('forehead/forehead-nubian-incr', .20),
       ('chin/chin-height-decr', .12), ('chin/chin-triangle', .30), ('chin/chin-width-decr', .40), ('chin/chin-prominent-incr', .36), ('chin/chin-bones-decr', .35), ('chin/chin-cleft-incr', .30), ('chin/chin-jaw-drop-decr', .5),
       ('mouth/mouth-scale-horiz-incr', .20), ('mouth/mouth-lowerlip-volume-incr', .38), ('mouth/mouth-upperlip-volume-incr', .12), ('mouth/mouth-upperlip-height-incr', .25), ('mouth/mouth-cupidsbow-width-incr', .3), ('mouth/mouth-angles-up', .15), ('mouth/mouth-trans-up', .10),
       ('faceunits/eyeBlinkLeft', .08), ('faceunits/eyeBlinkRight', .12), ('faceunits/eyeSquintLeft', .16), ('faceunits/eyeSquintRight', .10), ('eyebrows/eyebrows-trans-up', .20), ('eyebrows/eyebrows-angle-up', .05), ('eyebrows/eyebrows-trans-backward', .25),
       ('neck/neck-scale-horiz-decr', .60), ('neck/neck-scale-depth-decr', .45), ('neck/neck-double-decr', .5),
       ('asym/asym-nose-3-l', .25), ('asym/asym-jaw-2-r', .20), ('asym/asym-mouth-1-r', .45), ('asym/asym-brown-1-r', .42), ('asym/asym-eye-5-l', .15)]
    + BODIES['luana'],
    # Valentin: a man of twenty-eight. A long lower face, hollow under high flat cheekbones, a thin straight nose that starts high
    # between the eyes, a brow that shades them, a wide mouth with thin lips, a square jaw and an apple in the throat.
    valentin=both(cheek__cheek_volume_decr=(.54, .47), cheek__cheek_bones_incr=(.20, .26), cheek__cheek_inner_decr=(.26, .22), cheek__cheek_trans_up=.10,
                  eyes__eye_bag_incr=(.52, .46), eyes__eye_push1_in=(.34, .30), eyes__eye_push2_in=(.22, .20), eyes__eye_height2_incr=(.42, .34), eyes__eye_eyefold_down=(.42, .52), eyes__eye_corner2_down=(.24, .30), eyes__eye_trans_in=.10, eyes__eye_scale_decr=.02, ears__ear_wing_decr=(.20, .05), ears__ear_scale_incr=.22, ears__ear_scale_vert_incr=.25)
    + [('nose/nose-width1-decr', .42), ('nose/nose-width2-decr', .62), ('nose/nose-width3-decr', .48), ('nose/nose-point-width-decr', .40), ('nose/nose-greek-incr', .54), ('nose/nose-scale-vert-incr', .26), ('nose/nose-scale-depth-incr', .10), ('nose/nose-flaring-decr', .35), ('nose/nose-point-down', .08), ('nose/nose-hump-incr', .10), ('nose/nose-septumangle-decr', .15),
       ('head/head-rectangular', .30), ('head/head-fat-decr', .72), ('head/head-scale-depth-incr', .10), ('head/head-scale-horiz-decr', .22), ('head/head-age-incr', .04), ('forehead/forehead-scale-vert-incr', .12), ('forehead/forehead-temple-decr', .22),
       ('chin/chin-width-incr', .02), ('chin/chin-bones-incr', .42), ('chin/chin-prominent-incr', .26), ('chin/chin-height-incr', .40), ('chin/chin-jaw-drop-decr', .35), ('chin/chin-cleft-incr', .18),
       ('mouth/mouth-scale-horiz-incr', .02), ('mouth/mouth-upperlip-height-decr', .26), ('mouth/mouth-upperlip-volume-decr', .46), ('mouth/mouth-lowerlip-volume-decr', .40), ('mouth/mouth-lowerlip-height-decr', .22), ('mouth/mouth-trans-up', .16), ('mouth/mouth-laugh-lines-in', .0),
       ('faceunits/eyeBlinkLeft', .02), ('faceunits/eyeBlinkRight', .00), ('faceunits/eyeSquintLeft', .05), ('faceunits/eyeSquintRight', .10), ('eyebrows/eyebrows-trans-down', .14), ('faceunits/browInnerUp', .30), ('eyebrows/eyebrows-trans-forward', .20),
       ('neck/neck-scale-vert-incr', .22), ('neck/neck-scale-horiz-decr', .25), ('neck/neck-double-decr', .8),
       ('asym/asym-nose-1-l', .34), ('asym/asym-jaw-2-l', .22), ('asym/asym-mouth-2-l', .34), ('asym/asym-brown-2-r', .30), ('asym/asym-ear-1-r', .25)]
    + BODIES['valentin'])

RIDERS = [
    dict(name='elena', skin='sys/skins/young_caucasian_female/young_lightskinned_female_diffuse.png',
         body=dict(gender=0, age=.53, muscle=.66, weight=.41, height=.585, proportions=.88, race=(.92, 0, .08), cup=.36, firmness=.8), face=FACES['elena']),
    dict(name='marcus', skin='sys/skins/young_african_male/young_darkskinned_male_diffuse.png',
         body=dict(gender=1, age=.57, muscle=.60, weight=.42, height=.47, proportions=.88, race=(.22, .78, 0)), face=FACES['marcus']),
    dict(name='marta', skin='skins/skins/toigo_light_skin_female_ginger/young_lightskinned_female_diffuse_ginger.png',
         body=dict(gender=0, age=.58, muscle=.62, weight=.44, height=.57, proportions=.85, race=(1, 0, 0), cup=.42, firmness=.75), face=FACES['marta']),
    dict(name='halvard', skin='sys/skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png',
         body=dict(gender=1, age=.68, muscle=.56, weight=.40, height=.616, proportions=.86, race=(1, 0, 0)), face=FACES['halvard']),
    dict(name='luana', skin='sys/skins/young_african_female/young_darkskinned_female_diffuse.png',
         body=dict(gender=0, age=.485, muscle=.70, weight=.36, height=.522, proportions=.88, race=(.42, .46, .12), cup=.32, firmness=.85), face=FACES['luana'], apart=.00125),
    dict(name='valentin', skin='sys/skins/young_caucasian_male/young_lightskinned_male_diffuse.png',
         body=dict(gender=1, age=.545, muscle=.50, weight=.35, height=.535, proportions=.96, race=(.97, 0, .03)), face=FACES['valentin'], apple=.0062),
]
FOLD = -.42                                            # trunk, radians about +z
HEAD = -.03


def frame(d, n):
    y = d / np.linalg.norm(d)
    z = n - y * (n @ y); z /= np.linalg.norm(z)
    return np.stack([np.cross(y, z), y, z], 1)


def bend(a, b, la, lb, pole):
    d = b - a; L = np.linalg.norm(d); d /= L
    x = (la * la - lb * lb + L * L) / (2 * L)
    h = np.sqrt(max(la * la - x * x, 1e-6))
    p = pole - a; p -= d * (p @ d); p /= np.linalg.norm(p)
    return a + d * x + p * h


def scanned(h, E, mix=None):
    """The mouth that belongs to a scanned head: its teeth, then gums and tongue. Moved as mix says."""
    p, mouth = h.worn.inside(mix); p = p - E; out = []
    if not hasattr(h, 'bite'):
        h.bite = []; T = triangles(mouth['M_Teeth']); q = p[T].mean(1); up = q[:, 1] > np.median(p[np.unique(T), 1])
        for name in ('M_Teeth', 'M_GumsTongue'):
            f = triangles(mouth[name]); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; k, i = np.unique(f, return_inverse=True); h.bite.append((k, i.reshape(f.shape)))
        # A gap between the two front teeth, for which the next ones make room.
        k, f = h.bite[0]; q = p[k]; h.push = np.zeros(len(k))
        if getattr(h, 'apart', 0):
            from scipy.sparse import coo_matrix
            from scipy.sparse.csgraph import connected_components
            e = np.vstack([f[:, :2], f[:, 1:]]); _, of = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(k),) * 2), directed=False); n = np.bincount(of); mz, my = np.bincount(of, q[:, 2]) / n, np.bincount(of, q[:, 1]) / n
            h.push = np.where((my[of] > np.median(q[:, 1])) & (q[:, 0] > q[:, 0].max() - .022), np.sign(mz[of]) * h.apart * np.interp(abs(mz[of]), [.0045, .012, .020], [1, .55, 0]), 0)
    v = [p[k] for k, _ in h.bite]; v[0] = v[0] + h.push[:, None] * [0, 0, 1]
    return np.vstack(v), len(v[0]), *(dict(f=np.c_[f, f[:, 2]], ft=np.c_[f, f[:, 2]], white=np.full(len(k), 1. - j)) for j, (k, f) in enumerate(h.bite))


def teeth(h, data, E, mix=None):
    """Teeth and gums, then the tongue, as they lie in the mouth: measured from the middle of the
    eyes, a hair's breadth behind the lips, or they would come through a smile. The lower
    row closes behind the upper one."""
    if getattr(h, 'worn', None):
        return scanned(h, E, mix)
    a, b = h.fit(data + '/sys/teeth/teeth_base'), h.fit(data + '/sys/tongue/tongue01'); n = len(a['v'])
    if not hasattr(h, 'bite'):                             # settled once, with the mouth shut
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components
        f = triangles(a['f']); e = np.vstack([f[:, :2], f[:, 1:]]); _, of = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
        p = a['v']; mean = np.bincount(of, p[:, 1]) / np.bincount(of); tooth = np.bincount(of)[of] < n / 8; edge = p[tooth, 1].mean(); up = np.where(tooth, mean[of], p[:, 1]) > edge; front = tooth & (abs(p[:, 2]) < .007) & (p[:, 0] > p[:, 0].max() - .012)
        # The lower row closes behind the upper one and reaches two millimetres over its edge.
        gap = p[up & front, 1].min() - p[~up & front, 1].max(); h.bite = up, gap; h.push = np.zeros(n)
        if getattr(h, 'apart', 0):                         # a gap between the two front teeth, for which the next ones make room
            mz = np.bincount(of, p[:, 2]) / np.bincount(of); h.push = np.where(tooth & up & (p[:, 0] > p[:, 0].max() - .022), np.sign(mz[of]) * h.apart * np.interp(abs(mz[of]), [.0045, .012, .020], [1, .55, 0]), 0)
        print('   teeth apart by', round(gap * 1e3, 1), 'mm, pieces', of.max() + 1, 'teeth', int(tooth.sum()), 'of', n)
    up, gap = h.bite; v = np.vstack([a['v'], b['v']]) - E; v = v * [1, 1, .97] - [.0030, 0, 0]
    v[:n, 2] += h.push; v[:n, 1] += np.where(up, -.0004, -.0004 + gap + .0020); v[:n, 0] -= np.where(up, 0, .0016); v[n:] -= [.004, .0015, 0]
    return v, n, a, b


def throat(h, much):
    """The shield of the larynx: a small keel in the middle of the throat, a hand's breadth below the chin's point."""
    if not much:
        return 0.
    E = (h.joint('joint-l-eye') + h.joint('joint-r-eye')) / 2; q = h.v - E; mid = abs(q[:, 2]) < .012; chin = q[mid & (q[:, 0] > .015) & (q[:, 1] > -.15), 1].min(); y = q[:, 1] - chin + .036
    w = np.exp(-(q[:, 2] / .0095) ** 2) * np.exp(-(y / np.where(y > 0, .011, .020)) ** 2) * (q[:, 0] > -.04) * (q[:, 1] < chin + .004); d = np.zeros_like(h.v); d[:, 0] = much * w; d[:, 1] = .10 * much * w
    return d


def wear(h, name):
    """The head of this person from heads.json, on the figure h. None for people who have none there."""
    who = HEADS.get(name)
    return who and Worn(Scan.of(h.lib), h, who['c'], **who.get('sit', {}))


class Figure:
    def __init__(self, lib, which):
        self.lib, self.spec = lib, RIDERS[which]
        h = self.h = Human(lib, **self.spec['body'], more=self.spec.get('face', ()))
        J = lambda n: h.joint('joint-' + n)
        self.root = (J('l-upper-leg') + J('r-upper-leg')) / 2
        h.v = h.v - self.root; h.root = self.root; h.apart = self.spec.get('apart', 0.)
        self.worn = h.worn = wear(h, self.spec['name'])
        h.v = h.v + throat(h, self.spec.get('apple', 0.))
        self.parent = {b: (h.lib.rig[b]['parent'] or None) for b in lib.bones}
        self.rest = {b: h.ends(b)[0] for b in lib.bones}
        self.R = {b: np.eye(3) for b in lib.bones}
        self.W = lib.W.copy()
        self.solve()

    def solve(self):
        h, R, rest = self.h, self.R, self.rest
        J = lambda n: h.joint('joint-' + n)
        z = np.array([0, 0, 1.])
        trunk = Ro.from_rotvec([0, 0, FOLD]).as_matrix()
        for b in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r'):
            R[b] = trunk
        R['neck_01'] = axis(z, FOLD * .52); R['head'] = axis(z, HEAD)
        fit = self.fit = {}
        fit['hip'] = float(abs(rest['thigh_r'][2]))
        thigh, shin = np.linalg.norm(rest['calf_r'] - rest['thigh_r']), np.linalg.norm(rest['foot_r'] - rest['calf_r'])
        fit['thigh'], fit['shin'] = float(thigh), float(shin)
        self.twist = {}
        for s, k in SIDES:
            hip = rest['thigh_' + s] * [1, 0, 1]
            L = (thigh + shin) * .80
            ax, az = .085, .355 * k
            ank = np.array([ax, -np.sqrt(L * L - (ax - hip[0]) ** 2 - (az - hip[2]) ** 2), az])
            pole = np.array([.26, -.36, .40 * k])
            knee = bend(hip, ank, thigh, shin, pole)
            n = np.cross(knee - hip, ank - hip); n *= np.sign(n[2])
            n0 = z
            r = lambda a, b, t: frame(t, n) @ frame(b - a, n0).T
            R['thigh_' + s] = r(rest['thigh_' + s], rest['calf_' + s], knee - hip)
            R['calf_' + s] = r(rest['calf_' + s], rest['foot_' + s], ank - knee)
            foot = Ro.from_euler('XYZ', [0, -k * .16, .12]).as_matrix()
            toe = rest['ball_' + s] - rest['foot_' + s]
            yaw = np.arctan2(toe[2], toe[0])
            R['foot_' + s] = foot @ axis([0, 1, 0], yaw); R['ball_' + s] = R['foot_' + s]
            # The arm: elbow just behind the line from shoulder to hand.
            a, b, c = rest['upperarm_' + s], rest['lowerarm_' + s], rest['hand_' + s]
            la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b)
            sh = trunk @ a
            hand = np.array([.40, sh[1] - .30, .20 * k]); wrist = hand - np.array([.075, .008, 0])
            d = wrist - sh; reach = np.linalg.norm(d)
            if reach > .955 * (la + lb):
                wrist = sh + d / reach * .955 * (la + lb)
            el = bend(sh, wrist, la, lb, np.array([-.1, sh[1] - .35, (abs(sh[2]) + .05) * k]))
            n = np.cross(el - sh, wrist - sh); n /= np.linalg.norm(n)
            m = np.cross(b - a, c - b); m /= np.linalg.norm(m)
            if n[2] * m[2] < 0 and abs(m[2]) > .2:
                m = -m
            R['upperarm_' + s] = frame(el - sh, n) @ frame(b - a, m).T
            R['lowerarm_' + s] = frame(wrist - el, n) @ frame(c - b, m).T
            # Knuckles upright and turned in a little, thumb uppermost.
            f = lambda i, j: J(f'{s}-finger-{i}-{j}')
            along, over = f(3, 1) - c, f(2, 1) - f(5, 1)
            d = wrist - el; d = d / np.linalg.norm(d)
            fwd = d * [1, .8, .4]; fwd = fwd / np.linalg.norm(fwd)
            up = np.array([0, 1., -.42 * k])
            H = frame(fwd, up) @ frame(along, over).T
            R['hand_' + s] = H
            # Fingers close round the rein.
            across = over / np.linalg.norm(over)
            for name, i, curl in (('index', 2, (62, 88, 42)), ('middle', 3, (70, 92, 48)), ('ring', 4, (74, 92, 50)), ('pinky', 5, (76, 88, 48))):
                turn = 0
                own = f(i, 4) - f(i, 1); palm = np.cross(across, own)
                ax_ = across - own * (across @ own) / (own @ own)
                for q in range(3):
                    turn += np.radians(curl[q])
                    A, B = axis(ax_, turn), axis(ax_, -turn)
                    # Curl towards the palm side whichever way the axis points.
                    pick = A if self.palmward(A @ own, s, along, over) > self.palmward(B @ own, s, along, over) else B
                    if q == 0:
                        sign = 1 if pick is A else -1
                    R[f'{name}_0{q+1}_{s}'] = H @ axis(ax_, sign * turn)
            # The thumb lies on top and holds the leather down on the index finger: out from
            # the palm, forward along the finger and with its pad back on the rein.
            high = (H @ (f(2, 1) - f(1, 1)) + R['index_01_' + s] @ (f(2, 2) - f(2, 1)))[1] + .026      # so high above its root lies its last joint
            steep = np.clip((high + .02 * np.linalg.norm(f(1, 3) - f(1, 2))) / np.linalg.norm(f(1, 2) - f(1, 1)), -.2, .5)
            for q, (d, twist) in enumerate((((.60, steep, -.74 * k), .5), ((.93, -.02, -.32 * k), .7), ((.80, -.40, .46 * k), .8))):
                own = H @ (f(1, q + 2) - f(1, q + 1)); d = np.array(d) / np.linalg.norm(d); own /= np.linalg.norm(own)
                over_ = np.cross(own, d); sine = np.linalg.norm(over_)
                R[f'thumb_0{q+1}_{s}'] = axis(d, twist * k) @ axis(over_ / sine, np.arctan2(sine, own @ d)) @ H
        self.trunk = trunk

    def normal(self, s, along, over):
        n = np.cross(along, over); n /= np.linalg.norm(n)
        # The palm faces the thigh in the standing pose.
        return n if n @ np.array([0, -1, (1 if s == 'l' else -1) * .8]) > 0 else -n

    def palmward(self, d, s, along, over):
        return d @ self.normal(s, along, over)

    def matrices(self, t=1.):
        """Absolute bone matrices part way from standing (0) to riding (1)."""
        out, P = {}, {}
        for b in self.order():
            M = Slerp([0, 1], Ro.from_matrix([np.eye(3), self.R[b]]))(t).as_matrix()
            p, q = self.parent[b], self.rest[b]
            pos = q * [1, 1, 1] if p in (None, 'Root') else (out[p] @ np.append(q, 1))[:3]
            if b in ('thigh_l', 'thigh_r'):
                pos = q
            out[b] = about(M, q, pos)
        return [out[b] for b in self.lib.bones]

    def order(self):
        done, left = [], list(self.lib.bones)
        while left:
            for b in list(left):
                if self.parent[b] in (None, 'Root') or self.parent[b] in done:
                    done.append(b); left.remove(b)
        return done

    def posed(self, v, W, t=1.):
        return skin(v, W, self.matrices(t))


def body_faces(lib):
    return lib.faces[lib.group == 'body']

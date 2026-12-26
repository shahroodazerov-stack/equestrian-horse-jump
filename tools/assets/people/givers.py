"""The people who hand over the prizes: a lady of the committee, the president of the show and
the young steward with the tray. Built like the cast (crowd_cast.py, all steps and options as there):

    givers.py DATA WORK clay OUT.png madame [pose=watch] [az=.5,1.6] [face]
    givers.py DATA WORK build madame president steward
    givers.py DATA WORK proof OUT.png madame [face] [az=.2,.8] [pose=watch+joy]
    givers.py DATA WORK pack public/crowd/givers.bin madame president steward groom

Tailored cloth: a jacket is a solid with one button shut, a lapel that rolls to it and a front that
is cut away below. Where a belly pushes it out it hangs straight down from there. The fourth is a groom of another
team, who stands in the lane when the pair comes in (web/people/cast-passers.ts). All of them are invented.
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import crowd_cast as S, crowd_near as N, cast_cloth as K, cast_hair
from cast_cloth import nets, worn, smin, smax
from crowd_cast import BONES, CLOTH, EYE, HAIRY, LEATHER, THING, both, dirt, hexa, lies, lum, near, noise, pipe, ramp, ridge, toward, unit_
from human import normals

SUIT, SHOE = 'elvs_male_trouser', 'mindfront_shoes_oxford_male'
S.WHO.clear(); S.WHO.update(
    madame=dict(tall=1.66, body=dict(gender=0., age=.765, muscle=.48, weight=.50, height=.4, proportions=.62, race=(1., 0., 0.), cup=.45, firmness=.45, more=[
        ('head/head-oval', .35), ('head/head-age-incr', .20), ('neck/neck-double-incr', .15), ('head/head-scale-horiz-decr', .15), *both('cheek/L-cheek-bones-incr', .55), *both('cheek/L-cheek-volume-decr', .15), ('nose/nose-scale-vert-incr', .35), ('nose/nose-hump-incr', .25), ('nose/nose-point-width-decr', .25), ('nose/nose-scale-depth-incr', .25), ('chin/chin-width-decr', .15), ('chin/chin-prominent-incr', .15),
        ('asym/asym-nose-1-r', .45), ('asym/asym-brown-1-l', .40), ('asym/asym-mouth-1-l', .30), ('asym/asym-eye-3-r', .25), ('mouth/mouth-scale-horiz-incr', .20), ('mouth/mouth-upperlip-volume-decr', .20), ('eyebrows/eyebrows-trans-up', .40), ('faceunits/browInnerUp', .18), ('faceunits/mouthSmileLeft', .12), ('faceunits/mouthSmileRight', .16), ('faceunits/eyeSquintLeft', .10), ('faceunits/eyeSquintRight', .14),
        *both('eyes/L-eye-bag-incr', .30), *both('eyes/L-eye-eyefold-down', .30), *both('eyes/L-eye-height2-incr', .25), ('neck/measure-neck-circ-decr', .20), ('torso/measure-waist-circ-decr', .15)]),
        skin='middleage_caucasian_female', tan=(.80, .735, .690), eyes='green', hair=0x8d7452, brow='eyebrow002', wear=[dict(name='elvs_flatshoe_pointy1', colour=0x1a1518, keep=0., push=.002, fold=0.)]),
    president=dict(tall=1.75, belly=.05, body=dict(gender=1., age=.88, muscle=.42, weight=.80, height=.4, proportions=.42, race=(1., 0., 0.), more=[
        ('stomach/stomach-pregnant-incr', .42), ('head/head-fat-incr', .20), ('head/head-square', .30), ('neck/neck-double-incr', .55), *both('cheek/L-cheek-volume-incr', .25), ('nose/nose-volume-incr', .45), ('nose/nose-point-width-incr', .45), ('nose/nose-point-down', .25), ('nose/nose-scale-vert-incr', .20), ('chin/chin-width-incr', .20), ('chin/chin-prominent-decr', .15), ('forehead/forehead-scale-vert-incr', .35),
        *both('ears/L-ear-scale-incr', .55), *both('ears/L-ear-lobe-incr', .60), ('asym/asym-nose-1-l', .50), ('asym/asym-brown-1-r', .55), ('asym/asym-jaw-1-l', .35), ('asym/asym-mouth-1-r', .35), ('asym/asym-eye-3-l', .35), ('mouth/mouth-upperlip-volume-decr', .45), ('mouth/mouth-lowerlip-volume-decr', .20), *both('eyes/L-eye-bag-incr', .70), *both('eyes/L-eye-eyefold-down', .45), ('faceunits/browInnerUp', .20), ('faceunits/mouthSmileLeft', .14), ('faceunits/mouthSmileRight', .08), ('faceunits/eyeSquintLeft', .16), ('faceunits/eyeSquintRight', .12),
        ('torso/measure-shoulder-dist-decr', .35), ('torso/torso-vshape-decr', .30), *both('arms/L-upperarm-muscle-decr', .5)]),
        skin='old_caucasian_male', tan=(.77, .765, .785), eyes='blue', hair=0xd9d7d0, brow='eyebrow006', wear=[dict(name=SUIT, colour=0x24262c, keep=0., push=.004, fold=.0025), dict(name=SHOE, colour=0x120f0f, keep=0., push=.002, fold=0.)]),
    steward=dict(tall=1.81, body=dict(gender=1., age=.485, muscle=.46, weight=.36, height=.4, proportions=.55, race=(.55, .33, .12), more=[
        ('head/head-oval', .25), ('head/head-scale-horiz-decr', .15), ('nose/nose-hump-incr', .30), ('nose/nose-width2-incr', .20), ('nose/nose-scale-vert-incr', .15), ('chin/chin-height-incr', .20), ('chin/chin-width-decr', .15), *both('ears/L-ear-wing-incr', .55), ('neck/measure-neck-circ-decr', .30), ('neck/neck-scale-vert-incr', .25), ('asym/asym-nose-1-r', .40), ('asym/asym-brown-1-r', .35), ('asym/asym-mouth-1-r', .30), ('asym/asym-eye-3-l', .25), ('mouth/mouth-upperlip-volume-incr', .15), ('faceunits/browInnerUp', .30), ('faceunits/mouthPressLeft', .18), ('faceunits/mouthPressRight', .12),
        ('torso/measure-shoulder-dist-decr', .20), ('torso/torso-vshape-decr', .15), *both('arms/L-upperarm-muscle-decr', .5), *both('arms/L-upperarm-shoulder-muscle-decr', .4)]),
        skin='young_caucasian_male', tan=(.60, .565, .545), eyes='brown', hair=0x2b1f17, brow='eyebrow006', wear=[dict(name=SUIT, colour=0x9a8c74, keep=0., push=.002, fold=.0025), dict(name=SHOE, colour=0x3b2113, keep=0., push=.002, fold=0.)]),
    groom=dict(tall=1.70, body=dict(gender=0., age=.52, muscle=.58, weight=.42, height=.4, proportions=.62, race=(.9, .1, 0.), cup=.30, firmness=.6, more=[
        ('head/head-oval', .45), *both('cheek/L-cheek-bones-incr', .40), ('nose/nose-point-up', .20), ('nose/nose-scale-vert-incr', .15), ('nose/nose-width2-incr', .15), ('chin/chin-width-decr', .25), ('chin/chin-prominent-incr', .15), ('asym/asym-nose-1-r', .35), ('asym/asym-brown-1-l', .30), ('asym/asym-mouth-1-l', .25), ('mouth/mouth-scale-horiz-incr', .20), *both('eyes/L-eye-height2-incr', .20), ('faceunits/browInnerUp', .15), ('faceunits/mouthSmileLeft', .12), ('faceunits/eyeSquintRight', .12), ('torso/measure-shoulder-dist-incr', .15), ('torso/measure-waist-circ-decr', .20)]),
        skin='young_caucasian_female', tan=(.74, .680, .640), eyes='green', hair=0x5b3a22, brow='eyebrow002', wear=[dict(name='mindfront_male_trousers_1', push=.002, fold=.002), dict(name='toigo_ankle_boots_male', push=.004, fold=0.)]))
M_ = S.M_
S.FACES.clear(); S.FACES.update(
    madame=dict(joy=[('jawOpen', .12), *M_(mouthSmile=.95, cheekSquint=.80, eyeSquint=.42, mouthDimple=.35, mouthUpperUp=.50, browOuterUp=.30)], worry=[('browInnerUp', .85), *M_(browDown=.22, mouthPress=.40, mouthStretch=.25, eyeWide=.25)], warm=[*M_(mouthSmile=.55, cheekSquint=.50, eyeSquint=.24, mouthDimple=.30, browOuterUp=.15)], cold=[*M_(mouthPress=.7, browDown=.3), ('mouthShrugLower', .2)], hurt=[('browInnerUp', .7), *M_(mouthFrown=.45)], blink=M_(eyeBlink=1.)),
    president=dict(joy=[('jawOpen', .16), *M_(mouthSmile=.85, cheekSquint=.95, eyeSquint=.60, mouthUpperUp=.45, browOuterUp=.20)], worry=[('browInnerUp', .8), *M_(browDown=.3, mouthPress=.4)], warm=[*M_(mouthSmile=.50, cheekSquint=.65, eyeSquint=.35, mouthDimple=.20)], cold=[*M_(mouthPress=.6, browDown=.4), ('mouthShrugLower', .3)], hurt=[('browInnerUp', .7), ('jawOpen', .08), *M_(mouthFrown=.4)], blink=M_(eyeBlink=1.)),
    steward=dict(joy=[('jawOpen', .15), *M_(mouthSmile=.90, cheekSquint=.65, eyeSquint=.30, mouthUpperUp=.45, browOuterUp=.30)], worry=[('browInnerUp', .9), *M_(mouthPress=.65, browDown=.15, eyeWide=.20)], warm=[*M_(mouthSmile=.45, cheekSquint=.35, eyeSquint=.15, mouthDimple=.25, mouthPress=.20)], cold=[*M_(mouthPress=.8)], hurt=[('browInnerUp', .8), *M_(mouthFrown=.4)], blink=M_(eyeBlink=1.)),
    groom=dict(joy=[('jawOpen', .16), *M_(mouthSmile=.95, cheekSquint=.75, eyeSquint=.35, mouthUpperUp=.50, browOuterUp=.30)], worry=[('browInnerUp', .85), *M_(mouthPress=.45, browDown=.2)], warm=[*M_(mouthSmile=.55, cheekSquint=.45, eyeSquint=.20, mouthDimple=.25)], cold=[*M_(mouthPress=.7, browDown=.3)], hurt=[('browInnerUp', .8), *M_(mouthFrown=.4)], blink=M_(eyeBlink=1.)))
hands = dict(clapA=dict(arms='clapA', legs='firm', lean=-.02), clapB=dict(arms='clapB', legs='firm', lean=-.02), pinch=dict(arms='chin', legs='firm'), grip=dict(arms='cheer', legs='firm'), flat=dict(arms='wave', legs='firm'))
S.POSES.clear(); S.POSES.update(madame=dict(watch=dict(arms='aside', legs='firm', lean=.01), **hands), president=dict(watch=dict(arms='aside', legs='firm', lean=.03), **hands), steward=dict(watch=dict(arms='hang', legs='firm', lean=.0), tray=dict(arms='tray', legs='firm', lean=.0), **hands), groom=dict(watch=dict(arms='hang', legs='easeL', side=.03, lean=.0), **hands))


# Cloth ------------------------------------------------------------------------
def waist_of(p, room):
    """Where the trunk is narrowest from side to side."""
    v = p.h.v[room.own]; a = room.arm[room.own] < .3; ys = np.linspace(.06, .24, 19); return ys[int(np.argmin([np.percentile(abs(v[a & (abs(v[:, 1] - y) < .008)][:, 2]), 97) for y in ys]))]


def whole(v, f, least=.04):
    """Without the crumbs: what does not hang together with the garment is no garment."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n, l = connected_components(coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (len(v),) * 2), False); c = np.bincount(l); keep = c[l] > least * c.max(); new = np.cumsum(keep) - 1; return v[keep], new[f[keep[f].all(1)]]


def shirt(p, room, shut):
    """A closed collar with a leaf on each side of the knot, and the tie."""
    n1 = p.rest['neck_01']; B = lambda q: room.of(room.all, q); out = []; x0 = n1[0]
    def body(q):
        s = abs(q[:, 2]); neck = q[:, 1] - (n1[1] + .038 - .62 * (q[:, 0] - x0)); f = smax(B(q) - .0060 - .0016 * ridge(noise(q * [26, 12, 26], 61)), neck, .003); r = B(q); c = q[:, 1] - (n1[1] + .045 - .62 * (q[:, 0] - x0)); away = np.hypot(q[:, 0] - x0, q[:, 2])
        leaf = smax(smax(np.abs(r - .0096 - (.05 + .20 * ramp(q[:, 0], x0 + .035, x0 + .075)) * np.maximum(0, -c - .007)) - .0022, c, .003), away - .080 - .026 * ramp(q[:, 0], .03, .09), .003); leaf = smax(leaf, np.where(q[:, 0] > x0 + .02, .004 + .50 * np.maximum(0, -c - .007) - s, -1.), .002); return smax(smin(f, leaf, .003), shut - .05 - q[:, 1], .003)
    v, f = nets(room, body, [-.15, shut - .06, -.17], [.30, n1[1] + .11, .17], .0026); out.append(worn(p, room, 'white shirt', v, f))
    top = n1[1] + .001
    def silk(q):
        s = abs(q[:, 2] + .002); y = q[:, 1]; r = B(q); w = np.where(y > top - .036, .0150 + .10 * (y - top + .036), .0125 + .024 * ramp(y, top - .036, top - .26)); knot = ramp(y, top - .044, top - .032); r_ = r - .0078; thick = .0050 + .0060 * knot * (1 - (s / .021) ** 2).clip(0, 1) + .0015 * ridge(noise(q * [60, 14, 60], 65))
        return smax(smax(smax(np.abs(r_ - thick / 2) - thick / 2, s - w, .003), y - top, .004), np.maximum(shut - .04 - y, x0 + .015 - q[:, 0]), .003)
    v, f = nets(room, silk, [x0, shut - .05, -.06], [.32, top + .01, .06], .003); out.append(worn(p, room, 'silk tie', v, f))
    V, F = [], []
    for side in 'lr':                                        # and a finger's breadth of cuff at each wrist
        w = p.rest['hand_' + side]
        def cuff(q): t1, t2, r, a = room.along(q); return smax(smax(np.abs(B(q) - .0075) - .0022, (t2 - 1.00) * .25, .003), np.maximum((.84 - t2) * .25, r - .058), .003)
        v, f = nets(room, cuff, w - .075, w + .075, .004); t1, t2, r, a = room.along(v); f = f[((t2 > .80) & (t2 < 1.04) & (r < .066))[f].all(1)]; F.append(f + sum(len(x) for x in V)); V.append(v)
    out.append(worn(p, room, 'cuffs', np.vstack(V), np.vstack(F))); return out


def crown(q, t1, r, much=.0042):
    """Where the sleeve is set in there is wadding: the shoulder of a coat ends in an edge and does not run down the arm."""
    return much * np.exp(-((t1 - .035) / .060) ** 2) * (abs(q[:, 2]) > .10) * ramp(r, .128, .108) * ramp(q[:, 1], .36, .43)


def jacket(p, room, name, hem, shut, loose=.0175, seed=21, left=1, wide=.082):
    """`shut` is the height of the button. `left` 1 for a man's coat, whose left side lies on top."""
    n1 = p.rest['neck_01']; B = lambda q: room.of(room.all, q); T = lambda q: room.of(room.trunk, q); x0 = n1[0]
    gap = lambda y: .058 * ramp(y, shut + .005, n1[1] - .02) + .052 * ramp(y, shut - .075, hem) ** 1.4
    lap = lambda y: .014 + wide * ramp(y, shut - .01, n1[1] - .13); edge = lambda y: -left * .0 + .017 * left
    def coat(q):
        t1, t2, r, a = room.along(q); y = q[:, 1]; arm = (r < .115) & (t1 > .5) & (y > -.16); s = abs(q[:, 2]); front = q[:, 0] > .02
        base = B(q); low = T(q); reach = np.maximum(0, .13 - y)
        for k in (.25, .5, .75, 1.): low = np.minimum(low, T(q + np.outer(reach * k, [0, 1., 0])) + .10 * reach * k)
        base = np.where(y < .19, smin(base, low + .06 * ramp(y, .10, .19), .012), base)
        off = loose + .006 * ramp(y, .16, -.06) + .0045 * arm * ramp(t2, -.4, .7) - .0070 * ramp(r, .12, .09) * ramp(t1, -.15, .25) * ramp(t2, .1, -.3); fold = crown(q, t1, r) + 1.35 * room.folds(q, .0032, .0062, seed, .02) * np.where(y < .0, .5, 1.) + .0030 * front * np.exp(-((y - shut) / .035) ** 2) * ridge(noise(np.stack([q[:, 0] * 8, (y + .9 * s) * 34, s * 8], 1), seed + 5))
        over = .0034 * front * ramp(q[:, 2] * left, .0185, .0160) * (y < shut + .02) + .0062 * ~front * ramp(q[:, 2], -.0015, .0015) * ramp(y, hem + .215, hem + .19); flat = base - off - fold - over; f = flat
        lapel = np.where(front, smax(smax(s - lap(y) - .030 * ramp(y, n1[1] - .135, n1[1] - .118) * ramp(y, n1[1] - .095, n1[1] - .108), shut + .004 - y, .006), y - n1[1] + .030, .008), .1); f = np.where(lapel < .02, smin(f, smax(flat - .0068, lapel, .0035), .002), f)
        for sg in (-1, 1): w, v = q[:, 2] - sg * .118, y + .012 + .06 * (s - .118); d = np.maximum(np.maximum(abs(w) - .066, abs(v) - .025), -q[:, 0] + .01); f = np.where(d < .02, smin(f, smax(flat - .0048, d, .003), .002), f)
        w, v = q[:, 2] + .098, y - (n1[1] - .205) + .10 * (q[:, 2] + .098); d = np.maximum(np.maximum(abs(w) - .046, abs(v) - .0105), -q[:, 0] + .01); f = np.where(d < .02, smin(f, smax(flat - .0036, d, .003), .002), f)
        f = smax(f, -(base - off + .0110 - .5 * fold), .003); f = smax(f, np.where(arm, (t2 - .945 + .015 * np.cos(a)) * .25, -1.), .006); f = smax(f, hem + .012 * np.cos(np.arctan2(q[:, 2], q[:, 0])) - y, .006); f = smax(f, np.where(front, gap(y) - s, -1.), .006); f = smax(f, y - (n1[1] + .024 - .52 * (q[:, 0] - x0)), .005)
        c = y - (n1[1] + .034 - .62 * (q[:, 0] - x0)); b_ = B(q); stand = .0095 + .28 * np.maximum(0, -c) * ramp(-c, 0., .05); away = np.hypot(q[:, 0] - x0, q[:, 2]); leaf = smax(smax(smax(b_ - stand - .0120, .0118 - b_, .003), c, .005), away - .094 - .018 * ramp(q[:, 0], .0, .08), .005); leaf = smax(leaf, np.where(q[:, 0] > x0, .036 + .34 * np.maximum(0, -c) - s, -1.), .005); return smin(f, leaf, .003)
    v, f = nets(room, coat, [-.26, hem - .02, -.56], [.36, n1[1] + .11, .56], .005); v, f = whole(v, f); W = room.weights(v); y = v[:, 1]; bones = list(p.lib.bones)
    # Below the belt it hangs from the hips. A thigh lifts it a little and takes nothing along.
    sleeve = (room.along(v)[2] < .115) & (abs(v[:, 2]) > .20); k = np.where(sleeve, 0, ramp(y, .06, -.10)); H = np.zeros_like(W); H[:, bones.index('pelvis')] = .72
    for s, w in (('l', ramp(v[:, 2], .06, -.06)), ('r', ramp(v[:, 2], -.06, .06))): H[:, bones.index('thigh_' + s)] = .28 * w
    q = worn(p, room, name, v, f, W * (1 - k[:, None]) + H * k[:, None]); q.update(gap=gap, hem=hem, lap=lap, shut=shut, left=left); return q


def coatdress(p, room):
    """Wool crepe: close at the waist, a seam and a belt there, a skirt that opens towards a hem below the knee."""
    n1 = p.rest['neck_01']; B = lambda q: room.of(room.all, q); x0 = n1[0]; yw = waist_of(p, room); hem = p.rest['calf_l'][1] - .075; shut = n1[1] - .185; hip = p.h.v[room.own]; hip = hip[abs(hip[:, 1] + .02) < .03]; hip = hip[abs(hip[:, 2]) < .25]; cx, a0, b0 = (hip[:, 0].max() + hip[:, 0].min()) / 2, np.ptp(hip[:, 0]) / 2, np.ptp(hip[:, 2]) / 2
    gap = lambda y: .050 * ramp(y, shut + .003, n1[1] - .01); lap = lambda y: .012 + .070 * ramp(y, shut - .005, n1[1] - .085); print('waist', round(yw, 3), 'hem', round(hem, 3))
    def coat(q):
        t1, t2, r, a = room.along(q); y = q[:, 1]; arm = (r < .115) & (t1 > .5) & (y > -.12); s = abs(q[:, 2]); front = q[:, 0] > .0; down = np.maximum(0, .0 - y); an = np.arctan2(q[:, 2] / (b0 + .03), (q[:, 0] - cx) / (a0 + .03)); wave = .0110 * ramp(down, .10, .46) * np.cos(an * 6 + .7 * np.sin(an * 3) + .5); A_, B_ = a0 + .020 + .095 * down, b0 + .012 + .085 * down
        skirt = (np.hypot((q[:, 0] - cx) / A_, q[:, 2] / B_) - 1) * np.minimum(A_, B_) - wave; low_ = ramp(y, .05, -.08); base = B(q) * (1 - low_) + skirt * low_; off = .0100 + .0035 * ramp(y, yw + .05, n1[1] - .15) + .0035 * ramp(y, yw, yw - .08) + .0055 * arm * ramp(t2, -.5, .6) - .0035 * ramp(r, .12, .09) * ramp(t1, -.15, .25) * ramp(t2, .1, -.3); fold = crown(q, t1, r, .0045) + room.folds(q, .0030, .0056, 33, yw) * np.where(y < -.02, .3, 1.)
        over = .0058 * front * ramp(q[:, 2], -.0560, -.0535) * (y < shut + .02) + .0062 * ~front * ramp(q[:, 2], -.0015, .0015) * ramp(y, hem + .27, hem + .24) * (y < 0); flat = base - off - fold - over; f = flat; belt = ramp(abs(y - yw), .0165, .0140); f = f - .0050 * belt + .0014 * ramp(abs(y - yw), .021, .017) * (1 - belt)
        lapel = np.where(front, smax(smax(s - lap(y) - .022 * ramp(y, n1[1] - .092, n1[1] - .078) * ramp(y, n1[1] - .055, n1[1] - .068), shut + .002 - y, .006), y - n1[1] + .012, .008), .1); f = np.where(lapel < .02, smin(f, smax(flat - .0060, lapel, .0035), .002), f)
        for sg in (-1, 1): w, v = q[:, 2] - sg * .088, y + .010 + .14 * (s - .088); d = np.maximum(np.maximum(abs(w) - .056, abs(v) - .0165), -q[:, 0] + .01); f = np.where(d < .02, smin(f, smax(flat - .0040, d, .003), .002), f)
        f = smax(f, -(base - off + .0110 - .5 * fold), .003); f = smax(f, np.where(arm, (t2 - .93 + .015 * np.cos(a)) * .25, -1.), .006); f = smax(f, hem - y, .006); f = smax(f, np.where(front, gap(y) - s, -1.), .006); f = smax(f, y - (n1[1] + .020 - .50 * (q[:, 0] - x0)), .005)
        c = y - (n1[1] + .040 - .60 * (q[:, 0] - x0)); b_ = B(q); stand = .0105 + .36 * np.maximum(0, -c) * ramp(-c, 0., .05); away = np.hypot(q[:, 0] - x0, q[:, 2]); leaf = smax(smax(smax(b_ - stand - .0105, .0090 - b_, .003), c, .005), away - .090 - .014 * ramp(q[:, 0], .0, .08), .005); leaf = smax(leaf, np.where(q[:, 0] > x0, .030 + .30 * np.maximum(0, -c) - s, -1.), .005); return smin(f, leaf, .003)
    v, f = nets(room, coat, [-.28, hem - .02, -.54], [.32, n1[1] + .11, .54], .0055); v, f = whole(v, f); W = room.weights(v); bones = list(p.lib.bones); y = v[:, 1]
    k = ramp(y, .02, -.14); right = ramp(v[:, 2], -.10, .10); hipshare = 1 - .62 * ramp(y, .0, -.36); knee = .35 * ramp(y, p.rest['calf_l'][1] + .05, p.rest['calf_l'][1] - .07); H = np.zeros_like(W); H[:, bones.index('pelvis')] = hipshare
    for s, w in (('l', 1 - right), ('r', right)): H[:, bones.index('thigh_' + s)] = (1 - hipshare) * w * (1 - knee); H[:, bones.index('calf_' + s)] = (1 - hipshare) * w * knee
    sleeve = (room.along(v)[2] < .115) & (y > -.12) & (abs(v[:, 2]) > b0 + .04); k = np.where(sleeve, 0, k); q = worn(p, room, 'coat dress', v, f, W * (1 - k[:, None]) + H * k[:, None]); q.update(gap=gap, hem=hem, lap=lap, shut=shut, waist=yw); return [q]


def president(p, room): shut = .115; return [*shirt(p, room, shut), jacket(p, room, 'dark suit', -.165, shut, .0170, 21)]
def steward(p, room): shut = .150; return [*shirt(p, room, shut), jacket(p, room, 'show blazer', -.150, shut, .0150, 27, wide=.074)]
K.SEWN.update(madame=coatdress, president=president, steward=steward, groom=K.tomek); S.SEWN |= {'white shirt', 'silk tie', 'cuffs', 'dark suit', 'show blazer', 'coat dress'}
S.OLD.add('president'); S.LINES.update(madame=.45, steward=.0); S.BROWS.update(madame=[.105, .070, .042], steward=[.030, .021, .015], groom=[.070, .045, .030])
# What nobody sees goes, or a knee comes through the cloth in a long step.
S.HIDE.update(madame=lambda p, c: (c[:, 1] < -.02) & (c[:, 1] > p.rest['calf_l'][1] - .025) & (abs(c[:, 2]) < .30))
def below(hi):
    return next(q['src'] for q in hi if q['name'] in ('coat dress', 'dark suit', 'show blazer'))


def covered(p, c, hi, in_=.014):
    """Skin or shirt further than a hand's breadth inside of a jacket: under the sleeve, behind the front edge, below the collar."""
    q = below(hi); n1 = p.rest['neck_01']; t1, t2, r, a = p.room.along(c); arm = (r < .10) & (t1 > .10); front = c[:, 0] > 0; open_ = front & (abs(c[:, 2]) < q['gap'](c[:, 1]) + in_) & (c[:, 1] > q['shut'] - in_)
    trunk = ~arm & (t2 < .5) & (abs(c[:, 2]) < .30)      # the finger tips are further from the bone than a sleeve is wide, and stay
    return arm & (t2 < .86) | trunk & ~open_ & (c[:, 1] > q['hem'] + .015) & ((c[:, 1] < n1[1] - .055) | (abs(c[:, 2]) > .062) & (c[:, 1] < n1[1] + .035))


def lined(x, p, hi, lower, colour, want=600):
    """Under a jacket there is no skin but once more the cloth of the jacket, a finger's breadth further in and without a hole
    in it. Where a fold opens in some pose one looks into the ground of the fold."""
    lib = p.lib; f = lib.faces[lib.group == 'body']; f = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); v = p.h.v; n = normals(v, f); q = below(hi); n1 = p.rest['neck_01']; c = v[f].mean(1); keep = covered(p, c, hi, .012) | covered(p, c, hi, .035); t1, t2, r, a = p.room.along(c); keep |= (r < .10) & (t1 > .1) & (t2 < .90); f = f[keep]; u, inv = np.unique(f, return_inverse=True); f = inv.reshape(f.shape); V = v[u] - n[u] * .0045
    g = N.shorten([(V, f, np.zeros((len(V), 1)), [.001], want, 0)])[0]; k, inv = np.unique(g, return_inverse=True); x.add(V[k], inv.reshape(g.shape), x.ink(np.array(hexa(colour)) * .62, .96), (lib.W[u] @ lower.T)[k], CLOTH, n=n[u][k], thing=0); print('  lined with', len(g), 'triangles')


S.UNDER.update({(w, 'skin'): covered for w in ('madame', 'president', 'steward')}); S.UNDER.update({(w, 'white shirt'): covered for w in ('president', 'steward')})
def slivers(z):
    """What the shortening has left of the skin inside a sleeve: single long triangles across the edge where it was cut."""
    f = z['full']; c = z['P'][f].mean(1); out = np.zeros(len(f), bool); J = z['joints']
    for l, h in ((10, 12), (11, 13)): d = J[h] - J[l]; t = (c - J[l]) @ d / (d @ d); out |= (t > -.1) & (t < .74) & (np.linalg.norm(c - J[l] - np.outer(t, d), axis=1) < .09)
    return out & (z['kind'][f][:, 0] == 1)


S.TRIM.update({w: slivers for w in ('madame', 'president', 'steward')})
# How old, how many times finer than the rest of the picture, and whose they are.
S.HALF |= {'groom'}
S.HANDS.update(madame=(.55, 2.9, 'hers'), president=(1., 2.8, 'his'), steward=(.10, 2.0, 'his'))
S.OUTER |= {'dark suit', 'show blazer', 'coat dress'}; S.WANT.update({'dark suit': 8800, 'show blazer': 7100, 'coat dress': 8200, 'white shirt': 1300, 'silk tie': 420, 'cuffs': 300, SUIT: 900, SHOE: 700, 'elvs_flatshoe_pointy1': 500})


# Paint ------------------------------------------------------------------------
def wool(z, m, at, colour, light, seed, grain=.05):
    """Worsted: threads that cross, a bloom where it is brushed, never one flat tone."""
    t = noise(at * [1500, 1500, 1500], seed); z.rgb[m] = np.array(hexa(colour)) * (1 + grain * t + .06 * noise(at * [300, 120, 300], seed + 1) + .06 * noise(at * 12, seed + 2))[:, None]; toward(z, m, hexa(light), .10 * ramp(noise(at * 9, seed + 3), .1, .8)); z.h[m] += .00006 * t; z.rough[m] = .94


def suited(z, p, hi, names, name, colour, light, trousers, trim=None):
    fl = p.floor; at_ = z.at; n1 = p.rest['neck_01']; k = names.index(name); q = hi[k]['src']; m = np.nonzero(z.part == k)[0]; at = at_[m]; wool(z, m, at, colour, light, 131)
    t1, t2, r, a = p.room.along(at); arm = (r < .115) & (t1 > .5); s = abs(at[:, 2]); front = at[:, 0] > .02; edge = np.where(front, s - q['gap'](at[:, 1]), 1.); lapel = np.where(front & (at[:, 1] > q['shut']), abs(s - q['lap'](at[:, 1])), 1.); shoulder = np.exp(-((t1 + .02) / .05) ** 2) * (r < .13)
    st = ramp(abs(edge - .006), .0011, .0003) + ramp(abs(lapel - .005), .0011, .0003); z.h[m] -= .0005 * np.clip(st, 0, 1) + .0008 * ramp(abs(t1 - .02), .010, .002) * (r < .12); z.rgb[m] *= (1 - .30 * ramp(lapel, .0030, .0005) - .22 * ramp(abs(t1 - .02), .012, .003) * (r < .12))[:, None]
    seam = np.exp(-((s - .125 - .10 * ramp(at[:, 1], .10, .30)) / .0016) ** 2) * (at[:, 1] < n1[1] - .16) * ~arm; z.h[m] -= .0007 * seam; z.rgb[m] *= (1 - .18 * seam)[:, None]
    # The seam down the middle of the back, and below it the vent: one side lies over the other.
    back = (at[:, 0] < -.02) & ~arm; mid = ramp(abs(at[:, 2]), .0016, .0004) * back * (at[:, 1] > q['hem'] + .20) * (at[:, 1] < n1[1] + .01); z.h[m] -= .0009 * mid; z.rgb[m] *= (1 - .30 * mid - .10 * back * ramp(abs(at[:, 2]), .006, .001))[:, None]; slit = back * (abs(at[:, 2] + .0010) < .0017) * (at[:, 1] < q['hem'] + .205); z.rgb[m] *= np.where(slit > 0, .42, 1.)[:, None]
    if trim is not None:
        band = np.maximum(ramp(edge, .0055, .0040), ramp(lapel, .0042, .0028) * (at[:, 1] > q['shut'] + .01)); band = np.maximum(band, arm * ramp(abs(t2 - .905), .012, .009)); toward(z, m, hexa(trim), .92 * band); z.h[m] += .0004 * band
    k = names.index('white shirt'); m = np.nonzero(z.part == k)[0]; at = at_[m]; z.rgb[m] = hexa(0xd6d6d4 if trim is None else 0xb9c8da) * (1 + .03 * noise(at * 1500, 112))[:, None]; z.rough[m] = .85; z.h[m] -= .0006 * ramp(abs(at[:, 2] - .012), .0010, .0002) * (at[:, 0] > n1[0] + .03)
    m = np.nonzero(z.part == names.index('cuffs'))[0]; z.rgb[m] = hexa(0xd6d6d4 if trim is None else 0xb9c8da); z.rough[m] = .85
    k = names.index(SUIT); m = np.nonzero(z.part == k)[0]; at = at_[m]; wool(z, m, at, *trousers, 141); hipz = p.rest['thigh_r'][2]; crease = np.exp(-((abs(at[:, 2]) - np.interp(at[:, 1], [fl, -.1], [abs(p.rest['foot_r'][2]), hipz])) / .0035) ** 2) * ramp(at[:, 1], -.08, -.20); z.h[m] += .0016 * crease; z.rgb[m] *= (1 + .22 * crease * (at[:, 0] > 0))[:, None]
    k = names.index(SHOE); m = np.nonzero(z.part == k)[0]; at = at_[m]; y = lum(z.raw[m]); y = np.clip(y / np.percentile(y, 60), .5, 1.6); z.rgb[m] = hexa(0x100d0d if trim is None else 0x3d2214) * (y ** .5)[:, None]; z.rough[m] = np.where(at[:, 1] < fl + .014, .9, .24); dirt(z, m, .55 * ramp(at[:, 1], fl + .028, fl + .004), 0x8a7a60, 143)


def tied(z, p, names, colour, second, slant=1.):
    m = np.nonzero(z.part == names.index('silk tie'))[0]; at = z.at[m]; u = (at[:, 1] + slant * at[:, 2]) / .021 * 2 * np.pi; z.rgb[m] = np.array(hexa(colour)) * (1 + .05 * noise(at * [900, 900, 900], 151))[:, None]; toward(z, m, hexa(second), .85 * ramp(np.cos(u), .72, .84)); z.h[m] += .0001 * np.sin((at[:, 1] - at[:, 2]) * 5200); z.rough[m] = .46


def worn_president(z, p, hi, names):
    suited(z, p, hi, names, 'dark suit', 0x23262e, 0x3a3f4a, (0x23262e, 0x3a3f4a)); tied(z, p, names, 0x561622, 0x9a7a48); m = np.nonzero(z.part == names.index('dark suit'))[0]; at = z.at[m]; z.rgb[m] *= (1 + .34 * ramp(np.cos(np.where(abs(at[:, 2]) > .24, at[:, 0], np.arctan2(at[:, 2], at[:, 0]) * .16) / .017 * 2 * np.pi), .965, .995))[:, None]      # a stripe one sees at two metres


def worn_steward(z, p, hi, names):
    suited(z, p, hi, names, 'show blazer', 0x14412f, 0x2b5f49, (0x8d806a, 0xa79a83), 0xcfc7b2); tied(z, p, names, 0x1b3a63, 0xcfc7b2, -1.)
    # The crest of the show on the breast pocket: a shield, a horse shoe in it.
    m = np.nonzero(z.part == names.index('show blazer'))[0]; at = z.at[m]; n1 = p.rest['neck_01']; u, v = (at[:, 2] + .098) / .024, (at[:, 1] - (n1[1] - .238)) / .030; on = (at[:, 0] > .02); shield = np.maximum(abs(u) - np.sqrt(np.clip(1 - np.clip(-v - .1, 0, 1) ** 2 * 1.2, 0, 1)), abs(v) - 1); toward(z, m, hexa(0xc9a24a), on * ramp(shield, .0, -.06)); toward(z, m, hexa(0x7c1a22), on * ramp(shield, -.16, -.22)); rr = np.hypot(u, v * .9 - .05); shoe = (abs(rr - .42) < .13) & ~((v < -.15) & (abs(u) < .28)); toward(z, m, hexa(0xe6d6a0), on * shoe * .95); z.h[m] += .0006 * on * ramp(shield, .02, -.04)


def worn_madame(z, p, hi, names):
    fl = p.floor; at_ = z.at; n1 = p.rest['neck_01']; k = names.index('coat dress'); q = hi[k]['src']; m = np.nonzero(z.part == k)[0]; at = at_[m]; wool(z, m, at, 0x7d2530, 0xa1454e, 161, .07); z.h[m] += .00005 * noise(at * [800, 800, 800], 164); s = abs(at[:, 2]); front = at[:, 0] > .0; edge = np.where(front, s - q['gap'](at[:, 1]), 1.); lapel = np.where(front & (at[:, 1] > q['shut']), abs(s - q['lap'](at[:, 1])), 1.); t1, t2, r, a = p.room.along(at)
    st = ramp(abs(edge - .007), .0011, .0003) + ramp(abs(lapel - .006), .0011, .0003) + ramp(abs(at[:, 1] - q['hem'] - .035), .0012, .0003); z.h[m] -= .0005 * np.clip(st, 0, 1); z.rgb[m] *= (1 - .25 * ramp(lapel, .0030, .0005) - .20 * ramp(abs(t1 - .02), .010, .003) * (r < .12))[:, None]
    line = np.exp(-((s - np.interp(at[:, 1], [q['waist'] - .3, q['waist'], n1[1] - .1], [.115, .082, .105])) / .0014) ** 2) * (at[:, 1] < n1[1] - .10); z.h[m] -= .0006 * line; z.rgb[m] *= (1 - .16 * line)[:, None]; over = front & (abs(at[:, 2] + .0572) < .0024) & (at[:, 1] < q['shut']) | ~front & (abs(at[:, 2] + .0018) < .0026) & (at[:, 1] < q['hem'] + .26); z.rgb[m] *= np.where(over, .50, 1.)[:, None]; top = front & (abs(at[:, 2] + .0490) < .0009) & (at[:, 1] < q['shut']); z.h[m] -= .0005 * top; z.rgb[m] *= np.where(top, .80, 1.)[:, None]
    belt = ramp(abs(at[:, 1] - q['waist']), .0150, .0140) * (abs(at[:, 2]) < .25) * ~((r < .115) & (t1 > .5) & (abs(at[:, 2]) > .17)); toward(z, m, hexa(0x1b1215), belt); z.rough[m] = np.where(belt > .5, .30, z.rough[m])
    # Thin stockings: the leg a shade darker, darkest where it turns away.
    m = np.nonzero(z.name == 'skin')[0]; at = z.at[m]; leg = ramp(at[:, 1], q['hem'] + .20, q['hem'] + .12) * (at[:, 1] < 0); base = np.array(hexa(0x7a5a48)); toward(z, m, base * (1 + .03 * noise(at * 1200, 171))[:, None], .88 * leg); z.rough[m] = np.where(leg > .5, .46, z.rough[m]); z.h[m] = np.where(leg > .5, 0, z.h[m])
    k = names.index('elvs_flatshoe_pointy1'); m = np.nonzero(z.part == k)[0]; at = at_[m]; z.rgb[m] = hexa(0x171113) * (1 + .10 * noise(at * 90, 139))[:, None]; z.rough[m] = np.where(at[:, 1] < fl + .008, .9, .22); z.h[m] *= .3; dirt(z, m, .45 * ramp(at[:, 1], fl + .020, fl + .002), 0x8a7a60, 143)


def worn_groom(z, p, hi, names):
    """The clothes of Tomek's trade in the colours of somebody else's yard."""
    S.worn_tomek(z, p, hi, names)
    for name, colour in (('hoodie', 0x2f4a63), ('padded vest', 0x23262b), ('tshirt', 0xb9b2a2), ('mindfront_male_trousers_1', 0x6f6452)):
        m = np.nonzero(z.part == names.index(name))[0]; y = lum(z.rgb[m]); y = np.clip(y / np.percentile(y, 55), .35, 1.9); z.rgb[m] = np.array(hexa(colour)) * (y ** .75)[:, None]


for n_ in ('madame', 'president', 'steward', 'groom'): setattr(S, 'worn_' + n_, globals()['worn_' + n_])


# What they wear on top ----------------------------------------------------------
def on_front(everything, y, zz):
    L = everything.intersects_location(np.array([[1., y, zz]]), np.array([[-1., 0, 0]]), multiple_hits=False)[0]; return L[0][0] if len(L) else .1


def disc(z, c, n, r, ink, W, dome=.0015, k=14, pleat=0., thing=9):
    """A button, or one row of a rosette."""
    n = n / np.linalg.norm(n); x = np.cross([0, 1., 0], n); x /= np.linalg.norm(x); y = np.cross(n, x); a = np.arange(k) / k * 2 * np.pi; V = np.vstack([c + n * dome, c + n * dome * .7 + r * .6 * (np.cos(a)[:, None] * x + np.sin(a)[:, None] * y), c - n * (.0012 - pleat * (np.arange(k) % 2)[:, None]) + r * (np.cos(a)[:, None] * x + np.sin(a)[:, None] * y)])
    F = [[0, 1 + i, 1 + (i + 1) % k] for i in range(k)] + [t for i in range(k) for t in ([1 + i, 1 + k + i, 1 + k + (i + 1) % k], [1 + i, 1 + k + (i + 1) % k, 1 + (i + 1) % k])]; z.add(V, np.array(F), ink, W, THING, thing=thing)


def like(q, lower):
    from scipy.spatial import cKDTree
    t = cKDTree(q['v']); return lambda P: q['W'][t.query(np.atleast_2d(P), k=3)[1]].mean(1) @ lower.T
def bone_at(q, lower, P): return BONES[int(like(q, lower)(P)[0].argmax())]


def buttons(z, p, everything, q, lower, places, ink, r):
    for y, zz in places: c = np.array([on_front(everything, y, zz) + .001, y, zz]); disc(z, c, np.array([1., .05, zz * 2.]), r, ink, bone_at(q, lower, c), .003, 10)


def cuffbuttons(z, p, q, lower, ink, r=.0062, n=3):
    from scipy.spatial import cKDTree
    t = cKDTree(q['v'])
    for s, k in (('l', -1), ('r', 1)):
        e, w = p.rest['lowerarm_' + s], p.rest['hand_' + s]; d = unit_((w - e)[None])[0]; back = np.array([-1., 0, k * .35]); back = unit_((back - d * (back @ d))[None])[0]
        for i in range(n): c = w - d * (.030 + .017 * i); o = q['v'][t.query(c + back * .045)[1]]; disc(z, o + back * .001, back, r, ink, 'lowerarm_' + s, .0025, 8)


def presidents_things(x, p, everything, hi, lower):
    lined(x, p, hi, lower, 0x23262e)
    q = next(o for o in hi if o['name'] == 'dark suit'); src = q['src']; n1 = p.rest['neck_01']; horn = x.ink(0x17151a, .35); buttons(x, p, everything, q, lower, [(src['shut'], -.004), (src['shut'] - .095, .012)], horn, .0100); cuffbuttons(x, p, q, lower, horn, n=4)
    # The small rosette at the lapel, in the colours of the show, and a white edge of linen in the breast pocket.
    y, zz = n1[1] - .150, -.074; c = np.array([on_front(everything, y, zz) + .003, y, zz]); n = np.array([1., .12, -.30]); W = bone_at(q, lower, c); green, white, gold = x.ink(0x14412f, .5), x.ink(0xd8d2c2, .5), x.ink(0xc79a3a, .3); disc(x, c, n, .0190, green, W, .002, 24, .0030); disc(x, c + n * .0030, n, .0125, white, W, .002, 20, .0022); disc(x, c + n * .0055, n, .0058, gold, W, .002, 12)
    for zz_, L0 in ((-.079, .042), (-.068, .036)): V = np.array([[c[0] + .001 + .002 * t, y - .012 - L0 * t, zz_ + d * (.004 + .003 * t)] for t in (0, .5, 1.) for d in (-1, 1)]); x.add(V, np.array([[0, 2, 3], [0, 3, 1], [2, 4, 5], [2, 5, 3]]), green if zz_ < -.07 else white, W, CLOTH, n=[1., 0, 0], thing=9)
    y = n1[1] - .190; V = [];
    for i, t in enumerate(np.linspace(-1, 1, 9)): zz = -.098 + .038 * t; h = .010 + .008 * np.sin(i * 2.1) ** 2; e = on_front(everything, y, zz) + .0025; V += [[e, y - .012, zz], [e + .003, y + h, zz + .002]]
    F = [f for i in range(8) for f in ([2 * i, 2 * i + 1, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 2])]; x.add(np.array(V), np.array(F), white, W, CLOTH, n=[1., .1, 0], thing=9)
    # Glasses that have slid down his nose for forty years.
    wire = x.ink(0x3a2a20, .28); le, re = p.J('l-eye'), p.J('r-eye'); mid = (le + re) / 2; body = p.h.v; nose = body[(abs(body[:, 2] - mid[2]) < .006) & (abs(body[:, 1] - mid[1] + .012) < .006)][:, 0].max(); a = np.arange(22) / 22 * 2 * np.pi; X = nose + .002
    for c, k in ((le, -1), (re, 1)):
        ring = np.stack([X - .10 * abs(k * .006 + np.cos(a) * .024) ** 1.35, c[1] - .008 + .0185 * np.sign(np.sin(a)) * abs(np.sin(a)) ** .85, c[2] + k * .003 + .0245 * np.sign(np.cos(a)) * abs(np.cos(a)) ** .85], 1); V, F = pipe(ring, .0014, 5, True); x.add(V, F, wire, 'head', THING, thing=9)
        V, F = pipe([[X - .0045, c[1] + .000, c[2] + k * .0275], [X - .022, c[1] + .001, c[2] + k * .0385], [mid[0] - .062, c[1] - .000, k * (abs(p.J('l-eye')[2]) + .044)], [mid[0] - .098, c[1] - .012, k * (abs(p.J('l-eye')[2]) + .046)]], .0014, 5); x.add(V, F, wire, 'head', THING, thing=9)
    V, F = pipe([[X - .001, mid[1] - .003, -.0105], [X + .0015, mid[1] + .000, 0], [X - .001, mid[1] - .003, .0105]], .0014, 5); x.add(V, F, wire, 'head', THING, thing=9)


def stewards_things(x, p, everything, hi, lower):
    lined(x, p, hi, lower, 0x14412f)
    q = next(o for o in hi if o['name'] == 'show blazer'); src = q['src']; brass = x.ink(0xc39a44, .28); buttons(x, p, everything, q, lower, [(src['shut'], -.004), (src['shut'] - .095, .012)], brass, .0095); cuffbuttons(x, p, q, lower, brass)


def madames_things(x, p, everything, hi, lower):
    lined(x, p, hi, lower, 0x7d2530)
    q = next(o for o in hi if o['name'] == 'coat dress'); src = q['src']; black, gold, pearl = x.ink(0x1b1215, .28), x.ink(0xc39a44, .25), x.ink(0xd8d0c0, .25); yw = src['waist']; ys = [src['shut'] - .012, (src['shut'] + yw) / 2 - .004, yw - .085, yw - .175, yw - .265]; buttons(x, p, everything, q, lower, [(y, zz) for y in ys for zz in ((-.036, .048) if y > yw else (-.036, .046))], black, .0095); cuffbuttons(x, p, q, lower, black, n=2)
    e = on_front(everything, yw, 0.) + .0035; V, F = pipe([[e, yw - .017, -.023], [e, yw + .017, -.023], [e, yw + .017, .023], [e, yw - .017, .023]], .0024, 6, True); x.add(V, F, gold, bone_at(q, lower, [e, yw, 0]), THING, thing=9)
    n1 = p.rest['neck_01']; y, zz = n1[1] - .108, -.062; c = np.array([on_front(everything, y, zz) + .003, y, zz]); W = bone_at(q, lower, c); disc(x, c, np.array([1., .1, -.3]), .0125, gold, W, .003, 12); disc(x, c + [.003, 0, -.001], np.array([1., .1, -.3]), .0062, pearl, W, .004, 12)
    v = p.h.v[np.unique(p.lib.faces[p.lib.group == 'body'])]; eye = (p.J('l-eye') + p.J('r-eye')) / 2; o = v[(v[:, 1] > eye[1] - .075) & (v[:, 1] < eye[1] + .03) & (v[:, 0] < eye[0] - .05)]
    for s in (-1, 1): ear = o[o[:, 2] * s > (o[:, 2] * s).max() - .016]; low = ear[ear[:, 1] < ear[:, 1].min() + .010].mean(0); disc(x, low + [.004, .002, s * .0035], np.array([.35, 0, s]), .0052, pearl, 'head', .0045, 12)
    # The heels: as high as the foot stands steeper in the game (HEEL in web/people/givers.ts).
    for s in 'lr':
        a, b = p.rest['foot_' + s], p.rest['ball_' + s]; d = unit_(((b - a) * [1, 0, 1])[None])[0]; side = np.array([-d[2], 0, d[0]]); L = np.linalg.norm((b - a) * [1, 0, 1]); P = []
        for t, w0, w1, wide in ((0., -.060, -.012, .0225), (.55, -.052, -.022, .0165), (1., -.050, -.024, .0150)):
            for u in (w0, (w0 + w1) / 2, w1):
                for v_ in (-1, 1): foot = p.floor - (L - u) * np.tan(HEEL); P.append(a * [1, 0, 1] + d * u + side * v_ * wide * (.72 if u == w0 else 1) + [0, (p.floor + .016) * (1 - t) + foot * t, 0])
        F = []; ringi = [0, 2, 4, 5, 3, 1]
        for j in range(2):
            for i in range(6): p0, p1 = ringi[i], ringi[(i + 1) % 6]; F += [[j * 6 + p0, j * 6 + 6 + p0, j * 6 + 6 + p1], [j * 6 + p0, j * 6 + 6 + p1, j * 6 + p1]]
        F += [[12, 14, 15], [12, 15, 13], [14, 16, 17], [14, 17, 15]]; V = np.array(P); F = np.array(F); n = normals(V, F); F = F if ((V - V.mean(0)) * n).sum(1).mean() > 0 else F[:, ::-1]; x.add(V, F, black, 'foot_' + s, LEATHER)
HEEL = .185


def grooms_things(x, p, everything, hi, lower):
    """A head collar over the left shoulder, its rope wound once and hanging down in front."""
    S.strings(x, p, hi, lower); q = next(o for o in hi if o['name'] == 'padded vest'); n1 = p.rest['neck_01']; strap, brass, rope = x.ink(0x4a2415, .45), x.ink(0xb08a3e, .30), x.ink(0x2c5f4a, .85)
    def hit(o, d): L = everything.intersects_location(np.array([o]), np.array([d]), multiple_hits=False)[0]; return L[0] if len(L) else None
    def round_(zz, low, back, out):
        """Down the front, over the shoulder and down the back, on whatever he wears."""
        P = []
        for y in np.linspace(n1[1] - low, n1[1] - .05, 9): c = hit([1., y, zz], [-1., 0, 0]); P += [c + [out, 0, 0]] if c is not None else []
        for xx in np.linspace(n1[0] + .045, n1[0] - .055, 6): c = hit([xx, 1., zz], [0, -1., 0]); P += [c + [0, out, 0]] if c is not None else []
        for y in np.linspace(n1[1] - .07, n1[1] - back, 7): c = hit([-1., y, zz], [1., 0, 0]); P += [c - [out, 0, 0]] if c is not None else []
        return np.array(P)
    weights = like(q, lower)
    def lay(P, r, ink, n=6): P = np.array(P); P[1:-1] = .25 * P[:-2] + .5 * P[1:-1] + .25 * P[2:]; V, F = pipe(P, r, n); x.add(V, F, ink, weights(V), LEATHER, thing=9)
    a, b = round_(-.118, .30, .24, .009), round_(-.140, .27, .27, .010); lay(a, .0078, strap); lay(b, .0078, strap)
    for end, other in ((a[0], b[0]), (a[-1], b[-1])):          # the nose band joins the two, with a ring on each side
        lay([end, (end + other) / 2 + [0, -.030, 0], other], .0078, strap); t = np.arange(14) / 14 * 2 * np.pi; V, F = pipe(np.stack([np.full(14, end[0] + .004 * np.sign(end[0])), end[1] - .018 + .015 * np.sin(t), end[2] + .015 * np.cos(t)], 1), .0028, 5, True); x.add(V, F, brass, weights(V), THING, thing=9)
    f = a[0]; path = []
    for t in np.linspace(0, 1, 16): y = f[1] - .030 - .30 * t; c = hit([1., y, f[2] + .010 * np.sin(t * 7)], [-1., 0, 0]); path.append((c if c is not None else np.array([f[0], y, f[2]])) + [.009, 0, 0])
    lay(path, .0066, rope)


S.EXTRAS.update(madame=madames_things, president=presidents_things, steward=stewards_things, groom=grooms_things)


# Hair -------------------------------------------------------------------------
cast_hair.LINE.update(madame=[(0, .058), (18, .059), (30, .057), (40, .047), (50, .031), (60, .012), (70, -.006), (78, -.018), (85, -.012), (91, .014), (104, .010), (112, -.018), (128, -.046), (150, -.062), (180, -.066)],
                      president=[(0, .086), (14, .088), (26, .098), (36, .094), (46, .072), (56, .043), (66, .014), (76, -.014), (84, -.010), (90, .014), (104, .010), (112, -.018), (128, -.044), (150, -.058), (180, -.062)],
                      groom=[(0, .060), (18, .061), (30, .058), (40, .048), (50, .031), (60, .013), (70, -.004), (78, -.016), (85, -.012), (91, .014), (104, .010), (112, -.018), (128, -.046), (150, -.062), (180, -.066)],
                      steward=[(0, .053), (10, .054), (18, .060), (28, .070), (36, .069), (46, .050), (56, .026), (66, .004), (76, -.012), (84, -.008), (90, .014), (104, .010), (112, -.014), (128, -.040), (150, -.054), (180, -.058)])


def ribbons(x, P, S_, Nn, wide, x0, tiles, w, r, W, thing=9, a0=.02, a1=.98, curl=.40, taper=.30):
    """Locks along paths: P is (locks, places, 3), S_ which way each is broad, Nn which way it looks."""
    n, k = P.shape[:2]; t = np.linspace(0, 1, k); wd = (np.asarray(wide)[:, None] * (1 - taper * t[None] ** 2) / 2)[..., None]; V = np.stack([P - S_ * wd, P + S_ * wd], 2).reshape(-1, 3); No = np.stack([unit_((Nn - S_ * curl).reshape(-1, 3)).reshape(Nn.shape), unit_((Nn + S_ * curl).reshape(-1, 3)).reshape(Nn.shape)], 2).reshape(-1, 3); y0, h = x.y0, x.c.shape[0] - x.y0 - 3; pic = r.integers(0, tiles, n); flip = r.random(n) < .5
    uv = np.stack([np.stack([np.repeat((x0 + pic * (w + 2) + np.where(flip ^ bool(s_), w - 1, 1))[:, None], k, 1), np.repeat((y0 + 1 + (h - 2) * (a0 + (a1 - a0) * t))[None], n, 0)], 2) for s_ in (0, 1)], 2).reshape(-1, 2); F = np.array([[[2 * i, 2 * i + 1, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 2]] for i in range(k - 1)]).reshape(-1, 3); F = (np.arange(n)[:, None, None] * 2 * k + F).reshape(-1, 3); x.add(V, F, uv, W if isinstance(W, str) else np.repeat(W, 2 * k, 0), HAIRY, n=No, thing=thing); print('  locks', n, 'triangles', len(F))


def knotted(x, c, tone, R=.0335, deep=.027, many=240):
    """A knot at the nape: one thick lock, turned and laid round itself, every strand of it a lock of its own that follows the turn."""
    r = np.random.default_rng(61); ax = unit_(np.array([[-1., -.16, 0.]]))[0]; e1 = unit_(np.cross(ax, [0, 0, 1.])[None])[0]; e2 = np.cross(ax, e1); turns = 2.1
    # How high it stands over its middle: a dome, with the round back of the lock on it and a furrow where it lies on itself.
    def high(rad, th): u = np.clip(rad / R, 0, 1.12); coil = (u * turns - th / (2 * np.pi)) % 1.; return deep * np.sqrt(np.clip(1.06 - u ** 2.4, .0, 2)) + .0062 * np.sqrt(np.clip(1 - (2 * coil - 1) ** 2, 0, 1)) * ramp(u, .02, .25) * ramp(u, 1.14, .92) - .003
    place = lambda rad, th, up: c + np.multiply.outer(rad * np.cos(th), e1) + np.multiply.outer(rad * np.sin(th) * 1.06, e2) + np.multiply.outer(high(rad, th) + up, ax)
    k = 5; coil0 = r.random(many); lane = (r.integers(0, 3, many) + .10 + .80 * r.random(many)); th0 = r.random(many) * 2 * np.pi; long = .034 + .030 * r.random(many); t = np.linspace(0, 1, k)[None]; rad0 = np.clip((r.random(many) ** .62) * R * 1.04, .004, None); th = th0[:, None] + t * (long / np.maximum(rad0, .010))[:, None]; rad = np.clip(rad0[:, None] + R / turns * (th - th0[:, None]) / (2 * np.pi) + .0012 * np.sin(t * 5 + coil0[:, None] * 9), .003, R * 1.05); up = (.0004 + .0021 * r.random(many))[:, None] * np.sin(np.pi * np.clip(t, .06, .97)) ** .6
    P = place(rad, th, up); e = .0012; du = place(rad + e, th, up) - place(rad - e, th, up); dv = place(rad, th + .05, up) - place(rad, th - .05, up); Nn = unit_(np.cross(du, dv).reshape(-1, 3)).reshape(P.shape); Nn = np.where((Nn @ ax)[..., None] < 0, -Nn, Nn); d = np.gradient(P, axis=1); S_ = unit_(np.cross(Nn, d).reshape(-1, 3)).reshape(P.shape); ribbons(x, P, S_, Nn, .0052 + .0026 * r.random(many), 1130, 8, 56, r, 'head', thing=9, a0=.12, a1=.94, curl=.42)
    # What it is wound on, dark, so that one never looks through it. This is all of it from afar.
    A, B = np.meshgrid(np.linspace(.02, 1.06, 7) * R, np.arange(16) / 16 * 2 * np.pi, indexing='ij'); V = place(A.ravel(), B.ravel(), np.full(A.size, -.0008)); V = np.vstack([V, V[-16:] - ax * .020 - (V[-16:] - c - np.outer((V[-16:] - c) @ ax, ax)) * .25]); F = np.array([[[a * 16 + b, a * 16 + (b + 1) % 16, (a + 1) * 16 + (b + 1) % 16], [a * 16 + b, (a + 1) * 16 + (b + 1) % 16, (a + 1) * 16 + b]] for a in range(7) for b in range(16)]).reshape(-1, 3); n = normals(V, F); F = F if (n[:96] @ ax).mean() > 0 else F[:, ::-1]; x.add(V, F, x.ink(tone * .62, .6), 'head', HAIRY)


def loose(x, z, knot, tone, lower, seed, nape=96, temple=40, crown_=110, brow=150, ear=True):
    """What no comb holds: down at the nape, a lock before each ear, single hairs that stand off the crown against the light, and the first short ones at the brow, so that the hair begins softly."""
    r = np.random.default_rng(seed); cast_hair.bundles(x, 1964, 2, tone, seed, strands=5, thin=.95, tip=1.35, w=40, fan=(.95, .5), end=(.70, .30)); q, n, W = z.v[~z.ear], z.n[~z.ear], z.weight[~z.ear]; line = z.line(q); a = np.degrees(np.arctan2(abs(q[:, 2]), q[:, 0] - z.c[0])); k = 4; t = np.linspace(0, 1, k); lob = __import__('scipy.spatial', fromlist=['cKDTree']).cKDTree(z.v[z.ear])
    def grow(where, many, way, long, off, sway, wide):
        idx = np.nonzero(where)[0]
        if not len(idx): return
        i = r.choice(idx, many); o = q[i] + r.normal(0, .004, (many, 3)); o, no = z.onto(o); d = unit_(way(o, no) + r.normal(0, .16, (many, 3))); d = unit_(d - no * (d * no).sum(1, keepdims=True) * .9); L = long * (.55 + .8 * r.random(many)); s_ = unit_(np.cross(no, d)); ph = r.random(many) * 6.28; o_ = off * (.35 + r.random(many) ** 1.6 * 1.5); w_ = sway * (r.random(many) * 2 - 1); T_ = t[None, :, None]
        P = o[:, None] + d[:, None] * L[:, None, None] * T_ + no[:, None] * (.0006 + o_[:, None, None] * T_ ** 1.5) + s_[:, None] * (w_[:, None, None] * T_ ** 2 + (.0010 * np.sin(T_[..., 0] * 5 + ph[:, None]))[..., None]); on_, nn = z.onto(P.reshape(-1, 3)); h_ = ((P.reshape(-1, 3) - on_) * nn).sum(1); P = (P.reshape(-1, 3) + nn * np.maximum(0, .0012 - h_)[:, None]).reshape(P.shape)
        ok = lob.query(P.reshape(-1, 3))[0].reshape(many, k).min(1) > .0035; P, d, no, o, i = P[ok], d[ok], no[ok], o[ok], i[ok]; g = unit_(np.gradient(P, axis=1).reshape(-1, 3)).reshape(P.shape); Nn = np.repeat(no[:, None], k, 1); S_ = unit_(np.cross(Nn, g).reshape(-1, 3)).reshape(P.shape); ribbons(x, P, S_, Nn, np.full(len(P), wide) * (.7 + .6 * r.random(len(P))), 1964, 2, 40, r, W[i] @ lower.T, curl=.15, taper=.5)
    grow((a > 118) & (abs(line) < .010), nape, lambda o, no: np.array([-.10, -1., 0]) + no * .3, .030, .0050, .008, .0060); grow((a > 60) & (a < 84) & (abs(line) < .008), temple, lambda o, no: np.array([-.35, -1., 0]) + 0 * no, .034, .0040, .009, .0050)
    grow(line > .030, crown_, lambda o, no: unit_(knot - o) + [0, .15, 0], .050, .0036, .010, .0022); grow((a < 62) & (line > -.004) & (line < .009), brow, lambda o, no: unit_(knot - o) + [0, .35, 0], .020, .0012, .003, .0020)


def madames(x, p, eye, hue, lower, tone=(.250, .178, .104), many=1240, fine=True):
    """Ash blond that lets the grey come, drawn back from a parting on her left and pinned low at the nape."""
    z = p.scalp; cast_hair.bundles(x, 1130, 8, np.array(tone), 31, strands=17, thin=1.05, tip=1.30, vary=(.60, .74), root=.55, wisps=3); knot = z.c + [-.074, -.022, 0]
    def look(q, n, r):
        d = q - z.eye; top = ramp(d[:, 1], .050, .090); part_ = d[:, 2] + .022; side = np.where(part_ > 0, 1., -1.); front = ramp(d[:, 0], -.075, -.01); way = unit_(knot - q) + np.stack([0 * top, -.35 * (1 - top) * front, side * (1.15 * front * top)], 1) + (ramp(d[:, 0], -.060, -.025) * ramp(d[:, 1], .095, .070))[:, None] * np.stack([-.5 + 0 * top, .45 - .9 * ramp(abs(part_), .010, .045), .95 * side], 1) + r.normal(0, .055, q.shape); near_ = np.linalg.norm(q - knot, axis=1); layer = r.random(len(q)); lift = np.exp(-(part_ / .005) ** 2) * top * front
        long = np.minimum(.062 * (.75 + .4 * r.random(len(q))), near_ + .008); high = (.0030 + .0085 * top * (1 - .45 * front) + .0030 * (1 - top) * front) * (.45 + .65 * layer) * (1 - .6 * lift); return way, long, .0092 if fine else .0078, high, high * (.55 + .30 * layer) + .0010
    cast_hair.comb(x, z, many, look, lower, HAIRY, 1130, 8, 32, steps=3, curl=.40, wisps=3, edge=.008)
    # The parting is a line two millimetres wide: on both sides of it the hair stands close. And down at the brow and the temples lies what the comb does not catch.
    beside = lambda q: (lambda d: np.exp(-((abs(d[:, 2] + .022) - .0022) / .0016) ** 2) * ramp(d[:, 1], .050, .064) * ramp(d[:, 0], -.095, -.075))(q - z.eye); cast_hair.comb(x, z, 150, look, lower, HAIRY, 1130, 8, 33, steps=3, curl=.40, wisps=3, edge=.004, where=beside, far=False)
    def down(q, n, r): way, long, wide, mid, tip = look(q, n, r); k = len(q); return way + r.normal(0, .10, q.shape), .014 + .016 * r.random(k), .0044, .0010 + .0014 * r.random(k), .0010 + .0020 * r.random(k) ** 2
    cast_hair.comb(x, z, 220, down, lower, HAIRY, 1130, 8, 34, steps=2, curl=.40, wisps=8, edge=.002, where=lambda q: np.exp(-((z.line(q) - .0015) / .0035) ** 2), far=False)
    if fine: knotted(x, knot + np.array([-.010, .000, 0]), np.array(tone)); loose(x, z, knot, np.array(tone) * 1.12, lower, 71, nape=70, temple=24, crown_=44, brow=40)
    else:
        for turn, (r0, lift, thick, off) in enumerate(((.026, .010, .0150, 0.), (.014, .023, .0125, 1.9))):
            a = np.linspace(0, 2 * np.pi * (1.0 - .04 * turn), 18) + off; c = knot + [-.010 - lift, .002, 0]; path = np.stack([c[0] - .004 * np.sin(a * 2), c[1] + r0 * np.sin(a) * 1.0, c[2] + r0 * 1.12 * np.cos(a)], 1); V, F = pipe(path, thick, 12); A = np.arange(len(V)); ring, along_ = A % 12, A // 12; h = x.c.shape[0] - x.y0 - 6; uv = np.stack([1130 + 58 * (turn * 2 + 1) + 19 + 16 * np.abs(ring / 6 - 1), x.y0 + 2 + h * (.52 + .34 * np.abs((along_ / 17 * 3) % 2 - 1))], 1); x.add(V, F, uv, 'head', HAIRY)


def grooms(x, p, eye, hue, lower): madames(x, p, eye, hue, lower, (.110, .062, .034), 1600, False)


def presidents(x, p, eye, hue, lower):
    """White, fine and not much of it, combed straight back with water in the morning."""
    z = p.scalp; cast_hair.bundles(x, 1130, 8, np.array([.56, .555, .54]), 41, strands=13, thin=.95, tip=1.25, wisps=3)
    def look(q, n, r):
        d = q - z.eye; top = ramp(d[:, 1], .050, .095); way = np.stack([-1. + 0 * top, -.55 * (1 - top) - .1, .22 * np.sign(d[:, 2]) * (1 - top) + .25 * top], 1) + r.normal(0, .11, q.shape); long = (.026 + .022 * top) * (.65 + .6 * r.random(len(q))); layer = r.random(len(q)); high = (.0020 + .0045 * top + .0018 * ramp(d[:, 1], .03, .0)) * (.35 + .8 * layer); return way, long, .0068, high, high * .8 + .0012
    cast_hair.comb(x, z, 1700, look, lower, HAIRY, 1130, 8, 42, steps=2, edge=.030, wisps=3); loose(x, z, z.c + np.array([-.09, .01, 0]), np.array([.50, .495, .48]), lower, 72, nape=60, temple=0, crown_=40, brow=0)


def stewards(x, p, eye, hue, lower):
    """Nearly black, cut yesterday because of today, the top pushed over to the right with wet fingers. At the brow it stands up and goes back."""
    z = p.scalp; cast_hair.bundles(x, 1130, 8, np.array([.026, .019, .014]), 51, strands=15, thin=.95, tip=1.7, vary=(.55, .95), root=.6, wisps=3)
    def look(q, n, r):
        d = q - z.eye; top = ramp(d[:, 1], .045, .085); front = ramp(d[:, 0], -.050, -.006) * ramp(d[:, 1], .035, .055); way = np.stack([-.35 - .25 * top - .50 * front, -1.0 * (1 - top) * (1 - front) + 1.1 * front, .75 * np.maximum(top, .8 * front) + .10 * np.sign(d[:, 2]) * (1 - top)], 1) + .18 * np.stack([noise(q * 55, 24), 0 * d[:, 0], noise(q * 55, 25)], 1) + r.normal(0, .12, q.shape); long = (.011 + .026 * np.maximum(top, .7 * front)) * (.65 + .6 * r.random(len(q))); layer = r.random(len(q)); high = (.0012 + .0105 * top + .0040 * front) * (.35 + .8 * layer); return way, long, .0066 + .001 * top, high, high * .92 + .0010 + .003 * front * layer
    cast_hair.comb(x, z, 2330, look, lower, HAIRY, 1130, 8, 52, steps=2, edge=.012, curl=.25, wisps=3)
    def rim(q, n, r): way, long, wide, mid, tip = look(q, n, r); k = len(q); return way + r.normal(0, .12, q.shape), .010 + .010 * r.random(k), .0044, .0008 + .0022 * r.random(k), .0012 + .0040 * r.random(k)
    cast_hair.comb(x, z, 310, rim, lower, HAIRY, 1130, 8, 53, steps=2, edge=.002, curl=.25, wisps=8, where=lambda q: np.exp(-((z.line(q) - .002) / .0035) ** 2), far=False)


S.HAIRDO.update(madame=madames, president=presidents, steward=stewards, groom=grooms)
S.QUALITY = 88, 86                                         # four people in less than six megabytes
if __name__ == '__main__': S.main()

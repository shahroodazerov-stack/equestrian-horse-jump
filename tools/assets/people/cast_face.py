"""Faces of the people of the career, by the hand that made the riders'.

The skin comes from the painter of the riders (skin.py): brown and red pigment apart, blood in its net,
pores, fine lines along the folds, what sun and years have left. He paints on the layout of the riders,
seven texels to a millimetre; from there it goes over to the one picture that a person of the career
wears from head to foot. Brows and lashes stand where dress.py lets those of the riders grow. Nobody of
the career has a shader that turns single hairs to the lens, so every hair of a brow is drawn into the
skin, and the upper lashes are one band along the lid. The lower ones are finer than what one can see.
"""
import os
from types import SimpleNamespace as Bag
import numpy as np
from scipy.ndimage import gaussian_filter as blur, map_coordinates
from scipy.spatial import cKDTree
import skin as painter
from crowd import noise, srgb

ramp = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
unit_ = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9)
M_, F_ = '_lightskinned_male_diffuse', '_lightskinned_female_diffuse'

# tone: the skin without its pigment, one of the seven of the riders or between two. deep: how brown it is.
# hair: of the brows. marks: how much of the furrows that a photograph of that age shows, and of those that crowd_cast.py draws, stays. brow, browlen, thin, hairs, lash: as in dress.py. The rest: as in skin.py.
FACE = dict(
    # Good skin that has been looked after, with powder on it, and the lips made up.
    madame=dict(tone=(.545, .330, .250), deep=0., marks=.60, hair=(.060, .038, .023), brow=1, browlen=.0066, thin=.0034, hairs=700, lash=.0078,
                life=dict(threads=12, sore=0, lines=2.0, brows=.95, pores=1.15, freckle=.30, spot=1.2, blood=1.30, lips=1.95, moles=((24, -58, .75), (-41, -6, .6)), scars=(), patch=.95, beard=0., photo='middleage_caucasian_female/middleage' + F_, old='old_caucasian_female/old' + F_, seed=31)),
    # Seventy: fair, thin, red in the cheeks and at the nose, spotted by the sun of many show grounds.
    president=dict(tone=(.580, .358, .285), deep=0., marks=.85, hair=(.330, .310, .280), brow=9, browlen=.0092, thin=.0042, hairs=640, lash=.0042,
                   life=dict(threads=60, sore=1, lines=2.7, brows=.62, pores=1.75, freckle=.75, spot=2.1, dark=1.1, blood=1.45, lips=.42, moles=((-31, -40, 1.), (38, 12, 1.1), (14, 44, .8)), scars=(), patch=1.25, beard=.22, photo='old_caucasian_male/old' + M_, old='old_caucasian_male/old' + M_, seed=37)),
    # Olive, young, a little oily because it is hot in there, and he shaves twice a day.
    steward=dict(tone=(.480, .300, .226), deep=.16, hair=(.020, .014, .010), brow=12, browlen=.0070, thin=.0040, hairs=760, lash=.0056,
                 life=dict(threads=2, sore=4, lines=.45, brows=1.05, pores=1.35, freckle=.05, blood=.85, moles=((-22, -52, .9), (35, -30, .65), (28, 30, .5)), scars=((-34, 37, -28, 34, .5),), patch=.75, beard=.95, photo='young_caucasian_male/young' + M_, old='middleage_caucasian_male/middleage' + M_, seed=41)),
    # Out of doors every day.
    groom=dict(tone=(.580, .360, .285), deep=0., hair=(.072, .042, .024), brow=3, browlen=.0066, thin=.0033, hairs=620, lash=.0062,
               life=dict(threads=6, sore=3, lines=.55, brows=.95, pores=1.25, freckle=1.05, blood=1.35, moles=((-19, -61, .7), (40, -14, .6)), scars=((22, -84, 27, -81, .5),), patch=.85, beard=0., photo='young_caucasian_female/young' + F_, old='middleage_caucasian_female/middleage' + F_, seed=43)),
    # The trainer. Sixty summers beside an arena: brown spots, deep folds from the sun, thin pale lips.
    hanneke=dict(tone=(.545, .322, .232), deep=0., marks=.85, hair=(.135, .115, .090), brow=2, browlen=.0070, thin=.0036, hairs=760, lash=.0050,
                 life=dict(threads=30, sore=0, lines=2.3, brows=.95, pores=1.35, freckle=.60, spot=1.4, dark=1.15, blood=1.05, lips=.50, moles=((27, -36, 1.), (-38, 8, .9), (-15, -84, .7)), scars=((-44, 22, -36, 27, .6),), patch=1.25, beard=0., photo='old_caucasian_female/old' + F_, old='old_caucasian_female/old' + F_, seed=53)),
    # The groom of the yard: fair, up at five in every weather, and three days without a razor.
    tomek=dict(tone=(.500, .278, .186), deep=0., marks=.80, hair=(.078, .050, .028), brow=9, browlen=.0084, thin=.0050, hairs=1050, lash=.0050, stubble=(.150, .105, .066),
               life=dict(threads=26, sore=3, lines=2.0, brows=1.0, pores=1.7, freckle=.75, spot=1.3, blood=1.08, lips=1.05, moles=((-28, -44, .8), (33, 18, .7)), scars=((12, 40, 24, 43, .7), (-30, -70, -26, -78, .5)), patch=1., beard=0., photo='middleage_caucasian_male/middleage' + M_, old='old_caucasian_male/old' + M_, seed=59)),
    # The owner: deep brown skin, even and cared for, darker round the eyes and the mouth.
    philippa=dict(tone=(.079, .0325, .0190), deep=.90, hair=(.022, .018, .016), brow=1, browlen=.0068, thin=.0050, hairs=1050, lash=.0064,
                  life=dict(threads=0, sore=1, lines=1.1, brows=.95, pores=1.2, freckle=.25, spot=1.8, dark=1.3, blood=.80, lips=1.05, moles=((-24, -8, 1.), (-30, -14, .8), (31, -10, .9), (36, -19, .7)), scars=(), patch=1.05, beard=0., photo='middleage_african_female/middleage_darkskinned_female_diffuse', old='old_african_female/old_darkskinned_female_diffuse', seed=61)))


def head_of(p, eye):
    """Head and neck of the figure as skin.py wants them: every corner of the picture a point of its own."""
    h, lib = p.h, p.lib; body = lib.group == 'body'; q, t = lib.faces[body], lib.ft[body]; f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); ft = np.concatenate([t[:, [0, 1, 2]], t[:, [0, 2, 3]]]); r = h.v - eye
    y = r[:, 1] + .55 * np.clip(r[:, 0] + .160, 0, 1); ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0]) & (y[f] > -.135).all(1) & (abs(h.v[f, 2]) < .13).all(1); f, ft = f[ok], ft[ok]
    _, a, i = np.unique(np.c_[f.ravel(), ft.ravel()], axis=0, return_index=True, return_inverse=True); own = f.ravel()[a]; G = i.reshape(-1, 3); red = lips(lib)
    return dict(uv=lib.vt[ft.ravel()[a]], f=G, r=r[own], p=h.v[own], lip=red[own], own=own)


def lips(lib):
    import dress
    return dress.Outfit.lips(Bag(lib=lib), np.arange(len(lib.base)))


def grown(p, who, eye):
    """Lashes and brows as single hairs, by dress.py. [(points, is it a lash, upper or lower)]"""
    import dress
    from tailor import Surface
    look, lib = FACE[who], p.lib; body = lib.group == 'body'; q = lib.faces[body]; f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); r = p.h.v - eye; ok = (np.linalg.norm(r[f] - [0, .01, 0], axis=2) < .14).all(1) & (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0]); k, i = np.unique(f[ok], return_inverse=True)
    dress.LOOKS[who] = {n: look[n] for n in ('lash', 'brow', 'hairs', 'browlen', 'thin')}; out = []; me = Bag(head_rest=Surface(p.h.v[k], i.reshape(-1, 3)), follow=np.ones((len(k), 2)), data=os.path.dirname(lib.assets.rstrip('/')), E=(p.J('l-eye'), p.J('r-eye')), F=Bag(h=p.h, spec=dict(name=who)), hairs=lambda P, wide, kind, bone, tone, share=None: out.append((P, kind > .5, share is not None)))
    dress.Outfit.rims(me); me.globe = {S: (q['c'], q['r']) for S, q in me.rim.items()}; dress.Outfit.strands(me); return out, me


def paint(p, who, eye, data, work=None):
    """All that skin.py knows of this face, on its own layout. Takes half a minute, so it is kept."""
    look = FACE[who]; painter.LIFE[who] = look['life']; part = head_of(p, eye); hairs, me = grown(p, who, eye); part.update(ask=True, rim=np.vstack([np.vstack([q['top'], q['low']]) for q in me.rim.values()]) - eye)
    out = painter.maps(part, {}, who, None, data, work or '.', np.vstack(me.browat)); return out, hairs, me


def tint(brown, blood, red, pit, look):
    """The colour that skin-shader.ts makes of the pigments."""
    deep = look['deep']; b, r, l, h = (a[..., None] for a in (brown, blood, red, pit)); B = np.array([.36, .58, .86]) * (.62 + .38 * deep); R = np.array([.055, .34, .27]) * (1 - .45 * deep); lip = np.array([.27, 1.02, .76]) * (1 - deep) + np.array([.05, .30, .19]) * deep
    return np.array(look['tone']) * np.exp(-B * np.minimum(b, 1.4) - R * r - .78 * lip * l * (1 + .35 * np.minimum(b, 1.4))) * np.exp(-h * np.array([.10, .22, .25]))


def skin(z, p, hi, who, eye, data, work=None):
    """Lay the painted face over the skin of the sheet, and give the rest of the body the same tone."""
    look = FACE[who]; m = np.nonzero(z.name == 'skin')[0]; at = z.at[m]; r = (at - eye) * 1000; out, hairs, me = paint(p, who, eye, data, work); on, near = out['on'], out['near']
    q = next(o for o in hi if o['name'] == 'skin'); tuv = q['uv'][z.tri[m]]; u = sum(tuv[:, i] * z.w[m][:, i:i + 1] for i in range(3)); X = 8 + np.interp((u[:, 1] - painter.MID) * painter.MM, *painter.ACROSS[:2]); Y = 4 + np.interp((u[:, 0] - painter.EYE) * painter.MM, *painter.DOWN[:2])
    # A texel belongs to the painted face if the layout has the same place of the head there.
    i, j = np.clip(Y, 0, on.shape[0] - 1).astype(int), np.clip(X, 0, on.shape[1] - 1).astype(int); mine = on[i, j] & (np.linalg.norm(out['at'][i, j] - r, axis=1) < 6.); print('  painted', mine.sum(), 'of', (r[:, 1] > -120).sum(), 'texels of the head')
    # From seven texels to a millimetre down to two and a half: first soften, or pores turn into noise.
    take = lambda a, s=1.25: map_coordinates(blur(a[near[0], near[1]], s), [Y - .5, X - .5], order=1, mode='nearest'); brown, blood, red, pit, h, oil, lid = (take(out[k]) for k in ('brown', 'blood', 'red', 'pit', 'h', 'oil', 'lids'))
    # The photograph has hair of its own above the forehead. What grows there here is put on later, so only skin may stay.
    top = ramp(r[:, 1], 56, 67); calm = np.median(brown[(r[:, 1] > 42) & (r[:, 1] < 56) & (r[:, 0] > -30)]) if (r[:, 1] > 42).any() else .1; brown = brown * (1 - top) + np.minimum(brown, 1.15 * calm) * top; h = h * (1 - .8 * top); there = (r[:, 1] > 42) & (r[:, 1] < 56) & (r[:, 0] > -30); warm = np.median(blood[there]) if there.any() else blood.min(); blood = blood * (1 - top) + np.minimum(blood, 1.10 * warm) * top; pit = pit * (1 - .8 * top)
    side = abs(r[:, 2]); up = ramp(r[:, 1], 4, 12) * ramp(r[:, 1], 60, 50) * (side < 80); hair_ = np.maximum(brown - .47, 0) * up; brown = np.where(up > 0, np.minimum(brown, .47), brown); c = tint(brown, blood, red, pit, look)
    # Shaved this morning: the stubs under the skin are plain dark, and through skin that looks blue.
    if look['life']['beard']: b = look['life']['beard'] * ramp(r[:, 1], -40, -56) * ramp(side, 66, 50) * ramp(r[:, 0], -20, 20) * (1 - red); e = np.maximum(brown - .05, 0); c *= np.exp(b[:, None] * (np.array([.36, .58, .86]) * np.minimum(e, 1.4)[:, None] * .85 - np.array([.60, .56, .50]) * np.minimum(e, 1.6)[:, None]))
    # Three days: short hairs that lie downwards, thick on chin and lip, thin on the cheek, and the skin between them a little greyer.
    if look.get('stubble'):
        P = head_of(p, eye); q_ = P['r'][P['lip'] > .6] * 1000; f_ = P['r'] * 1000; low = f_[(abs(f_[:, 2]) < 14) & (f_[:, 0] > q_[:, 0].max() - 25)][:, 1].min(); b = painter.whiskers(r, q_, low) * (1 - red); s_ = noise(at * [1500, 520, 1500], 48) + .7 * noise(at * [2600, 900, 2600], 49)
        e = (b * (.26 + .52 * ramp(s_, .0, .7)))[:, None]; c = c * (1 - e) + np.array(look['stubble']) * e; h = h + .10 * b * ramp(s_, .1, .7); oil = oil * (1 - .6 * b)
    # Lids are thin and pale brown.
    l = ramp(side, 9, 14) * ramp(side, 56, 48) * ramp(r[:, 1], -20, -12) * ramp(r[:, 1], 26, 16) * (r[:, 0] > -40) * .46 * (1 - look['deep']); g = c @ [.35, .50, .15]; c = c * (1 - l[:, None]) + g[:, None] * np.array([1.21, .955, .86]) * l[:, None]
    # Between the hairs of the brow their ground, soft, in the colour of the hair.
    a = .93 * (1 - np.exp(-look.get('full', 7.) * hair_))[:, None]; c = c * (1 - a) + np.array(look['hair']) * (.80 + .30 * noise(at * 900, 57))[:, None] * a; h = h + .16 * a[:, 0]
    # Where the upper lashes grow the rim is dark, and below the eye there is a breath of it.
    a = (ramp(brown, .75, 1.4) * ramp(lid, 3., 1.5) * .88)[:, None]; c = c * (1 - a) + np.array(look['hair']) * .28 * a
    # In the folds of an ear one place lies close to another: what has no place of its own on the layout looks like its neighbour.
    lost = ~mine & (r[:, 1] > -100) & (r[:, 0] > -130)
    if lost.any(): t = cKDTree(r[mine]).query(r[lost], k=6)[1]; c[lost], h[lost], oil[lost], red[lost] = c[mine][t].mean(1), 0., oil[mine][t].mean(1), 0.; mine = mine | lost; print('  beside the layout', lost.sum())
    # A furrow is shade as well as slope, and from three metres one sees only the shade.
    deep_ = lambda a: blur(a[near[0], near[1]], 13) - blur(a[near[0], near[1]], 3.); c = c * np.exp(-2.2 * np.clip(map_coordinates(deep_(out['h']), [Y - .5, X - .5], order=1, mode='nearest'), 0, .30)[:, None] * (mine * (1 - top))[:, None] * [.80, 1., 1.08])
    keep = look.get('marks', .15) * ramp(lid, 2., 6.) * (1 - ramp(r[:, 1], 2, 8) * ramp(r[:, 1], 40, 32) * ramp(side, 74, 64)) * (1 - red) * (r[:, 0] > -70) * ramp(r[:, 1], 70, 58); L_ = np.zeros(len(z.a)); L_[m] = np.maximum(z.rgb[m], .002) @ [.35, .50, .15]; line = z.soft(L_, 1.)[m] / np.maximum(z.soft(L_, 6.)[m], 1e-3); c = c * np.clip(1 + keep * (np.clip(line, .55, 1.12) - 1), .5, 1.12)[:, None] ** np.array([.85, 1., 1.1]); folds = z.h[m] * keep
    # Below the jaw the painted skin runs out into that of the body, which takes its tone.
    w = mine * ramp(r[:, 1], -150, -112); part = (r[:, 1] > -140) & (r[:, 1] < -70) & mine; old = np.maximum(z.rgb[m], .002); have = np.median(old[(r[:, 1] > -190) & (r[:, 1] < -90) & (r[:, 0] > -60)], 0); want = np.median(c[part], 0); body = want * (old / have) ** .80
    bright = body @ [.35, .50, .15]; body = want / (want @ [.35, .50, .15]) * bright[:, None] * .55 + body * .45; w = w[:, None]; z.rgb[m] = body * (1 - w) + c * w; z.h[m] = z.h[m] * (1 - w[:, 0]) * .8 + w[:, 0] * (h * .0010 * (1 + .5 * look.get('marks', 0.)) + folds); z.rough[m] = z.rough[m] * (1 - w[:, 0]) + w[:, 0] * (.70 - .355 * oil) * (1 - .22 * red); print('  tone of the head', want.round(3), 'of the body', np.median(body, 0).round(3))
    return hairs, me


def roots(scalp, at, bright, hue):
    """How far the shade of the hair covers the scalp: fine short strokes along the head, single ones at the edge. Under white hair there is little of it."""
    r = at - scalp.eye; a = np.arctan2(r[:, 2], r[:, 0] + .085); st = noise(np.stack([a * 170, r[:, 1] * 55, r[:, 0] * 60], 1), 21) + .7 * noise(at * 1500, 22); d = scalp.line(at) + .0045 * noise(at * 170, 91) + .003 * noise(at * 520, 93)
    return np.clip(ramp(d, -.002, .010) * (.74 + .26 * st), 0, .93) * (1 - .55 * ramp(hue @ [.3, .55, .15], .30, .60))


def lashes(x, hairs, moves, tree, kind, who, x0=204, w=224):
    """The upper lashes as one band along the lid, two and three hairs to a point."""
    look = FACE[who]; r = np.random.default_rng(12); y0, H = x.y0, x.c.shape[0] - x.y0 - 6; ink = np.array(look['hair']) * .30 + .004; x.spot(x0, y0, w, H, ink, .5); a = np.zeros((H, w)); yy, xx = np.mgrid[0:H, 0:w]
    for i in range(92):
        c = (i + .5 + .7 * (r.random() - .5)) / 92; own = (np.floor(c * 92 / 2.6) + .5) * 2.6 / 92; tip = c + (own - c) * .75 + (c - .42) * .05; t = yy / (r.uniform(.62, 1.) * H); mid = (c + (tip - c) * np.clip(t, 0, 1) ** 1.3) * (w - 6) + 3; wide = 1.9 * np.clip(1.02 - t, 0, 1) ** .65; a = np.maximum(a, np.clip(wide - abs(xx - mid) + .35, 0, 1))
    a[:7] = np.maximum(a[:7], .9 * np.linspace(1, .5, 7)[:, None]); x.c[y0:y0 + H, x0:x0 + w, 3] = a; tris = 0
    for path, lash, up in hairs:
        if not (lash and up): continue
        S, R = 17, 4; t = np.linspace(0, 1, len(path)); long = np.linalg.norm(np.diff(path, axis=1), axis=2).sum(1); P, U, N = [], [], []
        for i in range(S):
            g = np.exp(-((t - i / (S - 1)) / .045) ** 2); g /= g.sum(); q = (path * g[:, None, None]).sum(0); q = q[0] + (q - q[0]) * 1.16
            for j in range(R): s = j / (R - 1); P.append([np.interp(s, np.linspace(0, 1, len(q)), q[:, k]) for k in range(3)]); U.append([x0 + 2 + (w - 4) * i / (S - 1), y0 + 1 + (H - 2) * s]); N.append([1., .55, 0.])
        P = np.array(P); F = np.array([[i * R + j, (i + 1) * R + j, (i + 1) * R + j + 1, i * R + j + 1] for i in range(S - 1) for j in range(R - 1)]); F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); root = np.repeat(P[::R], R, 0); j = tree.query(root)[1]; x.add(P, F, np.array(U), 'head', kind, n=unit_(np.array(N)), thing=9, M=moves[:, j].transpose(1, 0, 2)); tris += len(F)
    print('  lashes', tris, 'triangles')

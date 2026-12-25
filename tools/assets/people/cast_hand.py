"""Hands that are looked at from a metre and a half: what is under the skin and what is on it.

The body of the wardrobe has four fingers that lie side by side like those of a mitten, and a skin
without a line in it. Here a hand gets its bones, its cords and its veins, the folds over each joint, nails,
and two movements (`ways`): the fingers one after another as they are in a hand at rest, and spread.
Everything is in metres in the frame of the resting body. All of it is drawn, nothing is from a picture.
"""
import numpy as np
from scipy.spatial import cKDTree
from crowd import noise, unit

ramp = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
bell = lambda x, w: np.exp(-(np.asarray(x, float) / w) ** 2)
FINGERS = ('thumb', 'index', 'middle', 'ring', 'pinky')


class Hand:
    """The joints of one hand and which way its back looks."""
    def __init__(z, p, s):
        J = lambda n: np.asarray(p.J(n)); z.s = s; z.wrist = np.asarray(p.rest['hand_' + s]); z.arm = np.asarray(p.rest['lowerarm_' + s]); z.j = [[J(f'{s}-finger-{i}-{k}') for k in (1, 2, 3, 4)] for i in range(1, 6)]
        a, b = z.j[1][0] - z.wrist, z.j[4][0] - z.wrist; n = unit(np.cross(a, b)); z.back = n if n[1] > 0 else -n; z.along = unit(z.j[2][0] - z.wrist); z.across = unit(np.cross(z.back, z.along)); z.across = z.across if z.across @ (z.j[1][0] - z.j[4][0]) > 0 else -z.across      # towards the thumb

    def on(z, at): return (((at - z.wrist) @ z.along) > -.035) & (np.linalg.norm(at - z.wrist, axis=1) < .24) & ((at[:, 2] < 0) == (z.s == 'l'))

    def phalanx(z, at):
        """For each place the nearest finger, the bone of it, how far along that bone, and which way out from it."""
        best = np.full(len(at), 9.); out = [np.zeros(len(at), int), np.zeros(len(at), int), np.zeros(len(at)), np.zeros((len(at), 3))]
        for i, q in enumerate(z.j):
            for k in range(3):
                a, b = q[k], q[k + 1]; d = b - a; t = np.clip((at - a) @ d / (d @ d), -.25 if k == 0 else 0, 1.1); v = at - a - np.outer(t, d); r = np.linalg.norm(v, axis=1); m = r < best; best[m] = r[m]
                for o, w in zip(out, (np.full(len(at), i), np.full(len(at), k), t, v)): o[m] = w[m]
        return *out, best

    def dorsal(z, i):
        """The back of a finger. The thumb is turned by a good quarter."""
        d = unit(z.j[i][2] - z.j[i][1]); n = z.back if i else unit(z.back * .45 + z.across * .9); return unit(n - d * (n @ d))


def bent(z, v, W, bones, angles):
    """The skin with each finger turned about its own joints: `angles` for a bone are closing and to the side, in degrees."""
    from scipy.spatial.transform import Rotation as Ro
    out = np.zeros_like(v); left = np.ones(len(v))
    for i, f in enumerate(FINGERS):
        M, C = np.eye(3), np.zeros(3)
        for k in (1, 2, 3):
            close, side = angles.get((f, k), (0, 0)); J = z.j[i][k - 1]; turn = np.cross(z.dorsal(i), unit(z.j[i][k] - J)); R = Ro.from_rotvec(unit(turn) * np.radians(close)).as_matrix() @ Ro.from_rotvec(unit(np.cross(z.along, z.across)) * np.radians(side)).as_matrix()
            at = M @ J + C; M = M @ R; C = at - M @ J; w = W[:, bones.index(f'{f}_0{k}_{z.s}')]; out += w[:, None] * (v @ M.T + C); left = left - w
    return out + left[:, None] * v


def ways(p, v, W, bones):
    """Two movements for the skin of both hands: at rest each finger is closed more than the one before it; and spread."""
    rest, wide = np.zeros_like(v), np.zeros_like(v)
    for s in 'lr':
        z = Hand(p, s); on = z.on(v)
        a = {('index', 1): (-5, 0), ('middle', 1): (2, 0), ('ring', 1): (9, 0), ('pinky', 1): (15, 0), ('index', 2): (5, 0), ('middle', 2): (10, 0), ('ring', 2): (14, 0), ('pinky', 2): (17, 0), ('index', 3): (4, 0), ('middle', 3): (7, 0), ('ring', 3): (9, 0), ('pinky', 3): (9, 0)}
        rest[on] = (bent(z, v[on], W[on], bones, a) - v[on]); wide[on] = (bent(z, v[on], W[on], bones, {('index', 1): (-2, 6), ('middle', 1): (0, 1.5), ('ring', 1): (0, -4), ('pinky', 1): (2, -10)}) - v[on])
    return rest, wide


def paint(z, p, m, at, nor, old, tone):
    """`m` the texels of the skin, `at` where they lie. `old` 0 to 1: how thin the skin is and how the veins stand out."""
    for s in 'lr':
        h = Hand(p, s); o = h.on(at); k = m[o]; q = at[o]; n = nor[o]
        if not len(k): continue
        i, b, t, v, r = h.phalanx(q); D = np.array([h.dorsal(a) for a in range(5)])[i]; up = (n * D).sum(1); back = ramp(up, -.05, .45); palm = ramp(up, .0, -.45); u = (q - h.wrist) @ h.along; w = (q - h.wrist) @ h.across; hand_ = (b == 0) & (t < .1) & (i > 0) | (i == 0) & (b == 0) & (t < .35); L = [[np.linalg.norm(a[j + 1] - a[j]) for j in range(3)] for a in h.j]; long = np.array(L)[i, b]; along_ = t * long
        dh, dark, red, blue, pale, gloss = (np.zeros(len(k)) for _ in range(6)); wob = noise(q * 210, 301); fine = noise(q * 620, 302); finger = ~hand_
        # Over each joint the skin is too large, so that it can bend: folds across, three or four, and between them it is bare and red.
        for f in range(5):
            for j in ((1, 2, 3) if f else (1, 2)):
                a = h.j[f][j if j < 3 else 2] if f or j else h.wrist; c = h.j[f][1] if j == 1 else h.j[f][2] if j == 2 else None
                if c is None: continue
                d = unit(h.j[f][j + 1] - h.j[f][j]); x = (q - c) @ d; mine = (i == f) * finger * (abs(x) < .012); near_ = bell(x, .0062) * mine
                big = 1. if j == 1 else .65
                lines = sum(bell(x - x0 * big - .0005 * wob - .10 * ((q - c) @ unit(np.cross(d, D[0]))) ** 2 / .008 * np.sign(x0), .00034) * g for x0, g in ((-.0046, .6), (-.0026, .9), (-.0007, 1.), (.0014, .9), (.0034, .6)))
                dh -= .00034 * big * lines * near_ * back; dark += .30 * lines * near_ * back; red += .62 * near_ * back * big; dh += .00042 * near_ * back * big; gloss += .05 * near_ * back
                x2 = x - (.001 if j == 1 else 0); pl = bell(x2 - .0004 * wob, .00042) + .6 * bell(x2 - .0021 - .0004 * wob, .00036) * (j == 1); dh -= .00045 * pl * mine * palm; dark += .34 * pl * mine * palm
        # The knuckles, and the cords that run to them from the wrist. Between them it is hollow.
        for f in range(1, 5):
            c = h.j[f][0]; e = c - h.wrist; l = np.linalg.norm(e); d = e / l; x = (q - h.wrist) @ d; y = np.linalg.norm((q - h.wrist) - np.outer(x, d) - np.outer((q - h.wrist) @ h.back, h.back), axis=1); g = back * (i > 0)
            dh += g * bell(y, .0021) * ramp(x, .012, l * .5) * ramp(x, l + .004, l - .004) * (.00045 + .0006 * old); kn = bell(np.linalg.norm((q - c) * 1., axis=1) - .006, .0085) * bell(x - l, .0085) * bell(y, .0075) * g; dh += .0013 * kn; red += .45 * kn; pale += .16 * bell(x - l, .004) * bell(y, .004) * g; dh -= .00025 * g * sum(bell(x - l - x0 - .0006 * wob, .00045) for x0 in (-.0025, .0005, .0032)) * bell(y, .0065); dark += .16 * g * sum(bell(x - l - x0 - .0006 * wob, .0005) for x0 in (-.0025, .0005, .0032)) * bell(y, .0065)
        hollow = back * hand_ * ramp(u, .045, .075) * ramp(noise(np.stack([w * 60, u * 5, 0 * u], 1), 303), -.1, -.5); dh -= .0006 * old * hollow; dark += .10 * old * hollow
        # Veins over the back: from the hollows between the knuckles together towards the wrist.
        k0 = [(.5 * (h.j[f][0] + h.j[f + 1][0]) - h.wrist) for f in (1, 2, 3)]; pts = [np.array([a @ h.along, a @ h.across]) for a in k0]; lines = [[pts[0], [.052, .0095], [.030, .011], [.004, .012], [-.03, .010]], [pts[1], [.060, -.001], [.043, .0035], [.030, .011]], [pts[2], [.058, -.014], [.034, -.0125], [.010, -.012], [-.03, -.010]], [pts[1], [.066, -.009], [.058, -.014]], [[.034, -.0125], [.024, -.002], [.010, .0115]]]
        P2 = np.stack([u + .0016 * noise(q * 75, 304), w + .0016 * noise(q * 75, 305)], 1); dist = np.full(len(k), 9.)
        for l in lines:
            l = [np.asarray(a, float) for a in l]
            for a, c in zip(l[:-1], l[1:]): d = c - a; t_ = np.clip((P2 - a) @ d / (d @ d), 0, 1); dist = np.minimum(dist, np.linalg.norm(P2 - a - np.outer(t_, d), axis=1))
        vein = bell(dist, .0015) * back * (i > 0) * ramp(u, .092, .078) * (.65 + .5 * noise(q * 40, 306)); dh += (.00025 + .0010 * old) * vein; blue += (.30 + .35 * old) * vein
        # The palm: warm at the ball of the thumb and under the fingers, three lines.
        warm = palm * hand_; red += warm * (.25 + .35 * bell(u - .078, .012) + .35 * bell(w - .022, .012) * ramp(u, .06, .02))
        for l, g in (([[.030, .010], [.050, .013], [.066, .022], [.074, .034]], 1.), ([[.050, -.026], [.062, -.004], [.072, .014], [.074, .032]], .8), ([[.074, -.032], [.079, -.010], [.086, .012]], .8)):
            dd = np.full(len(k), 9.)
            for a, c in zip(l[:-1], l[1:]): a, c = np.array(a), np.array(c); d = c - a; t_ = np.clip((P2 - a) @ d / (d @ d), 0, 1); dd = np.minimum(dd, np.linalg.norm(P2 - a - np.outer(t_, d), axis=1))
            dh -= .0006 * g * bell(dd, .0006) * warm; dark += .34 * g * bell(dd, .0007) * warm
        # Fine lines that cross each other everywhere, and what is between the fingers is darker and redder.
        net = np.abs(noise(q * [330, 330, 330] + .8 * noise(q * 90, 307)[:, None], 308)); net2 = np.abs(noise(q[:, [1, 2, 0]] * 420, 309)); cell = ramp(.13 - np.minimum(net, net2), 0, .13); dh -= .00006 * (1 + 1.2 * old) * cell * back; dark += .055 * (1 + old) * cell * back
        web = finger * (i > 0) * (b == 0) * bell(t - .15, .30) * ramp(abs((n * h.across).sum(1)), .45, .9); red += .55 * web; dark += .20 * web
        # Tips: a little redder. A nail on each: flat and smooth, set into the skin, a pale moon and a pale edge.
        tip = (b == 2) * ramp(t, .35, .9); red += .32 * tip * (1 - .5 * back)
        nail = np.zeros(len(k)); moon, edge_, fold = nail.copy(), nail.copy(), nail.copy()
        for f in range(5):
            e = h.j[f][3]; d = unit(e - h.j[f][2]); dn = h.dorsal(f); sd = np.cross(d, dn); mine = (i == f) & (b == 2); wide = (.0061, .0050, .0053, .0049, .0040)[f]; tall = (.0072, .0062, .0066, .0062, .0050)[f]; sc = 1. if tone == 'his' else .88; x = (q - e) @ d + .0068 * sc; y = (q - e) @ sd; wide, tall = wide * sc, tall * sc; rr = (np.abs(x / tall) ** 2.6 + np.abs(y / wide) ** 2.6) ** (1 / 2.6); on = mine * ramp((n * dn).sum(1), .05, .35)
            nail = np.maximum(nail, on * ramp(rr, 1.02, .93)); fold = np.maximum(fold, on * bell(rr - 1.05, .10)); moon = np.maximum(moon, on * ramp(rr, .98, .9) * ramp(x / tall, -.55, -.75)); edge_ = np.maximum(edge_, on * ramp(rr, 1.02, .93) * ramp(x / tall, .62, .74))
        dh = dh * (1 - nail) - .00042 * fold + .00030 * nail; dark = dark * (1 - nail) + .30 * fold; red = red * (1 - nail) + .22 * fold
        c = z.rgb[k]; lum_ = (c @ [.2126, .7152, .0722])[:, None]; mul = lambda c, a, col: c * (1 + (np.asarray(col) - 1) * np.clip(a, 0, 1)[:, None])
        c = mul(c, red * (1 - .35 * old), (1.05, .72, .66)); c = mul(c, blue, (.74, .82, .90)); c = c * (1 - np.clip(dark, 0, .55))[:, None]; c = c * (1 + pale)[:, None]; bed = lum_ * np.array([1.30, .92, .82]) * (1.12 if tone == 'hers' else 1.); c = c * (1 - .85 * nail[:, None]) + bed * .85 * nail[:, None]; c = c * (1 - .55 * moon[:, None]) + lum_ * [1.35, 1.12, 1.02] * .55 * moon[:, None]; c = c * (1 - .70 * edge_[:, None]) + lum_ * [1.55, 1.38, 1.20] * .70 * edge_[:, None]
        z.rgb[k] = c; z.h[k] += dh + .00003 * fine * (1 - nail); z.rough[k] = np.clip(np.where(nail > .5, .24, z.rough[k] - .04 * palm + .03 * old), .1, .9)

"""Finish a rider: everything that is sewn, buckled or worn over the simulated cloth.

    python3 -I dress.py DATA WHICH WORK OUT

Writes OUT/<name>.glb. One primitive per material, each with the joint
weights of the runtime rig in web/rider.ts. Then lite.mjs, then part.mjs, which
puts the clothes into <name>-suit.glb.
"""
import json, os, pickle, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from mend import mend
from human import Library, axis, normals, read_obj, triangles
from figure import FOLD, HEAD, SIDES, teeth
from tailor import Surface, Wardrobe, compact, cut, ease, edges, laplacian, largest, ramp, remesh, shell, unit

BONES = ['Pelvis', 'Lumbar', 'Thorax', 'Neck', 'Head', 'EyeL', 'EyeR', 'LidL', 'LidR'] + \
        [b + s for s in 'LR' for b in ('Clav', 'Arm', 'Elbow', 'Fore', 'Twist', 'Hand', 'Hip', 'Thigh', 'Knee', 'Shin', 'Foot', 'Tail')]
K = {b: i for i, b in enumerate(BONES)}
LUMBAR, THORAX = .14, .31


# Length of the lashes, drawing of the brow, number and length of its hairs.
LOOKS = dict(elena=dict(lash=.0071, brow=1, hairs=620, browlen=.0070, thin=.0029), marcus=dict(lash=.0047, brow=12, hairs=700, browlen=.0068, thin=.0040), marta=dict(lash=.0068, brow=10, hairs=560, browlen=.0070, thin=.0031),
             # The three of the career. beard: hairs of a full beard kept short. curls: locks that the plait has let go.
             halvard=dict(lash=.0044, brow=9, hairs=760, browlen=.0086, thin=.0044, beard=8200), luana=dict(lash=.0077, brow=3, hairs=700, browlen=.0066, thin=.0036, plait=1, curls=46), valentin=dict(lash=.0050, brow=4, hairs=640, browlen=.0064, thin=.0030))
# What the coat does at the shoulder: how far the seam comes in, how much of the sleeve goes. Below nought it was bought too wide.
SHOULDERS = dict(elena=(.007, .07), marcus=(.027, .17), marta=(.008, .08), halvard=(.020, .10), luana=(-.013, -.07), valentin=(.030, .18))
# How firmly the left and the right hand hold the rein.
FISTS = dict(elena=(1., -.6), marcus=(-.5, .9), marta=(.5, 1.2), halvard=(-.9, -.4), luana=(1.1, .6), valentin=(.1, .1))


# Three hats. strip: half the width of the centre strip over the bearing from the brow (0) over the crown to
# the nape (180). windows: what is cut out of it, from bearing to bearing and from the middle outwards, with
# the round of the corner and the taper. line: radius, height and distance of the metal line beside the strip.
# peak: how far it stands out and how far round it goes, full: 1 runs out thin along the temples.
HATS = dict(
    elena=dict(round=2.16, strip=([-20, 10, 35, 65, 95, 125, 150, 172, 200], [.046, .044, .039, .031, .0265, .024, .022, .019, .017]), ends=(-60, 176), lift=.0019, line=(.00085, -.0008, .0012), framed=1,
               windows=[(24, 58, -.030, .030, .007, .16), (140, 153, .0045, .0135, .0036), (156, 167, .0040, .0115, .0032)], badges=[(70, .0085), (187, .0060)], peak=(.044, 1.40), full=.92, dip=.016),
    marcus=dict(round=2.24, strip=([-20, 10, 40, 80, 120, 150, 200], [.034, .036, .039, .040, .039, .036, .032]), ends=(-60, 240), lift=.0022, line=(.00065, -.0009, .0009), framed=1,
                windows=[(22, 44, -.022, .022, .005, .05), (52, 78, .0165, .0265, .0045), (83, 111, .0165, .0270, .0045), (116, 142, .0165, .0265, .0045)], badges=[(48, .0050), (166, .0090)], peak=(.040, 1.32), full=.86, dip=.014),
    marta=dict(round=2.12, strip=([-20, 8, 30, 60, 90, 120, 150, 180, 200], [.066, .060, .049, .036, .029, .027, .031, .042, .047]), ends=(-60, 240), lift=.0017, line=(.0011, -.0004, .0010), framed=2,
               windows=[(20, 40, -.036, .036, .0085, .30), (150, 168, -.016, .016, .0050, -.12)], badges=[(52, .0095)], peak=(.053, 1.46), full=1.0, dip=.021),
    # The oldest helmet on the ground: a plain round cap under velvet, a narrow band over it, one small slot, a long peak.
    halvard=dict(round=2.02, strip=([-20, 10, 60, 120, 200], [.0105, .0100, .0088, .0088, .0100]), ends=(-60, 240), lift=.0011, line=(.00045, -.0010, .0004), framed=1,
                 windows=[(150, 160, -.0052, .0052, .0035)], badges=[(27, .0064)], peak=(.050, 1.28), full=1.25, dip=.012),
    # Bought second-hand, made to let the air through: rows of slots beside a broad band, a short peak.
    luana=dict(round=2.34, strip=([-20, 10, 35, 60, 90, 120, 150, 175, 200], [.050, .052, .054, .055, .053, .048, .041, .033, .028]), ends=(-60, 170), lift=.0024, line=(.00060, -.0010, .0010), framed=1,
               windows=[(26, 40, -.012, .012, .005, .10), (32, 56, .0205, .0290, .0042, .06), (62, 90, .0185, .0270, .0042), (96, 122, .0165, .0245, .0042), (60, 84, .0350, .0420, .0034), (90, 112, .0330, .0400, .0034), (128, 146, .0085, .0165, .0040)], badges=[(148, .0085)], peak=(.037, 1.36), full=.80, dip=.018),
    # This season's: lacquer, a strip that runs from a point at the brow into a broad back, one long slim intake.
    valentin=dict(round=2.18, strip=([-20, 14, 24, 45, 75, 110, 145, 175, 200], [.004, .006, .013, .020, .025, .030, .036, .041, .043]), ends=(6, 240), lift=.0020, line=(.00095, -.0006, .0011), framed=2,
                  windows=[(34, 66, -.0085, .0085, .0060, .10), (140, 160, -.0200, .0200, .0060, -.10)], badges=[(80, .0078), (182, .0060)], peak=(.047, 1.38), full=.95, dip=.017))


def rings(f):
    """The closed lines round a cut piece, in order."""
    go = {}
    e, n = edges(f); rim = {tuple(sorted(x)) for x in e[n == 1]}
    for t in f:
        for i in range(3):
            a, b = int(t[i]), int(t[(i + 1) % 3])
            if (min(a, b), max(a, b)) in rim:
                go[a] = b
    out = []
    while go:
        a, b = go.popitem(); line = [a]
        while b != line[0] and b in go:
            line.append(b); b = go.pop(b)
        if len(line) > 5:
            out.append(np.array(line))
    return out


def spline(p, n, closed=False):
    from scipy.interpolate import CubicSpline
    p = np.asarray(p, float)
    if closed:
        p = np.vstack([p, p[:1]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    return CubicSpline(s, p, bc_type='periodic' if closed else 'natural')(np.linspace(0, s[-1], n, endpoint=not closed))


def grid(nu, nv, cu=False, cv=False):
    a = np.arange(nu * nv).reshape(nu, nv)
    i, j = np.arange(nu if cu else nu - 1), np.arange(nv if cv else nv - 1)
    i, j = (x.ravel() for x in np.meshgrid(i, j, indexing='ij'))
    i2, j2 = (i + 1) % nu, (j + 1) % nv
    return np.vstack([np.c_[a[i, j], a[i2, j], a[i2, j2]], np.c_[a[i, j], a[i2, j2], a[i, j2]]])


def along(p):
    return np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]


class Outfit(Wardrobe):
    def __init__(self, data, which, work):
        super().__init__(data, which, work)
        self.data = data
        z = np.load(f'{work}/cloth{which}.npz'); self.z = z
        self.mats = dict(zip(self.lib.bones, self.F.matrices()))
        self.posed = lambda v, W: self.F.posed(v, W)
        self.now = Surface(z['body'], z['body_f'], z['body_W'])       # riding
        self.parts = {}
        self.E = [self.J('l-eye'), self.J('r-eye')]
        self.trunk = np.linalg.inv(self.mats['pelvis'])

    # Weights -----------------------------------------------------------
    def rig(self, W, bind, rest=None):
        """From the 52 anatomical weights to the bones that the game drives."""
        b = self.bone; o = np.zeros((len(W), len(BONES)))
        t = (np.c_[bind, np.ones(len(bind))] @ self.trunk.T)[:, 1]
        torso = sum(W[:, b[k]] for k in ('pelvis', 'spine_01', 'spine_02', 'spine_03'))
        u, v = ramp(t, LUMBAR - .06, LUMBAR + .06), ramp(t, THORAX - .06, THORAX + .06)
        o[:, 0], o[:, 1], o[:, 2] = torso * (1 - u), torso * u * (1 - v), torso * v
        o[:, 3], o[:, 4] = W[:, b['neck_01']], W[:, b['head']]
        for s, k in SIDES:
            S = s.upper(); g = lambda n: W[:, b[f'{n}_{s}']]
            o[:, K['Clav' + S]] = g('clavicle')
            up, lo, th, ca = g('upperarm'), g('lowerarm'), g('thigh'), g('calf')
            h = 1.6 * np.minimum(up, lo); o[:, K['Elbow' + S]] = h
            up, lo = up - h / 2, lo - h / 2
            a, c = (self.mats[f'{n}_{s}'] @ np.append(self.F.rest[f'{n}_{s}'], 1) for n in ('lowerarm', 'hand'))
            q, _, _ = self.limb(bind, a[:3], c[:3]); L = np.linalg.norm(c - a)
            tw = ramp(q / L, .15, 1.)
            o[:, K['Arm' + S]], o[:, K['Fore' + S]], o[:, K['Twist' + S]] = up, lo * (1 - tw), lo * tw
            o[:, K['Hand' + S]] = sum(W[:, i] for n, i in b.items() if n.endswith('_' + s) and n.split('_')[0] in ('hand', 'thumb', 'index', 'middle', 'ring', 'pinky'))
            h = 1.5 * np.minimum(o[:, 0], th); o[:, K['Hip' + S]] = h
            o[:, 0] -= h / 2; th = th - h / 2
            h = 1.6 * np.minimum(th, ca); o[:, K['Knee' + S]] = h
            o[:, K['Thigh' + S]], o[:, K['Shin' + S]] = th - h / 2, ca - h / 2
            o[:, K['Foot' + S]] = g('foot') + g('ball')
        return np.clip(o, 0, None) / np.maximum(np.clip(o, 0, None).sum(1, keepdims=True), 1e-9)

    def only(self, n, **w):
        o = np.zeros((n, len(BONES)))
        for b, x in w.items():
            o[:, K[b]] = x
        return o / o.sum(1, keepdims=True)

    def add(self, mat, p, f, w, uv=None, rest=None, col=None, n=None, group=0):
        N = len(p)
        self.parts.setdefault(mat, []).append(dict(
            p=np.asarray(p, float), f=np.asarray(f), w=w, n=normals(p, f) if n is None else n,
            uv=np.zeros((N, 2)) if uv is None else np.asarray(uv, float), r=np.zeros((N, 3)) if rest is None else np.asarray(rest, float),
            c=np.ones((N, 4)) if col is None else np.asarray(col, float), g=group))

    def head(self, p):
        """Rest pose to riding pose for things fixed to the skull."""
        M = self.mats['head']; return np.asarray(p) @ M[:3, :3].T + M[:3, 3]

    def now_at(self, n):
        return (self.mats[n] @ np.append(self.F.rest[n], 1))[:3]

    # Coat --------------------------------------------------------------
    def coat(self):
        z = self.z; v, f, R = z['jacket'], z['jacket_f'], z['jacket_rest']
        # Breeches stay under the coat wherever it lies on them.
        e, n = edges(f); e = e[n == 1]; from scipy.sparse import coo_matrix, diags
        A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v), len(v))).tocsr(); deg = np.asarray(A.sum(1)).ravel(); on = deg == 2
        D = diags(1 / np.maximum(deg, 1)) @ A; v, R = v.copy(), R.copy()
        from scipy.spatial import cKDTree
        near = np.clip(1 - cKDTree(R[on]).query(R)[0] / .028, 0, 1)[:, None] * .5; near[on] = 0; L = laplacian(len(v), f)
        for _ in range(14):
            v[on] += .5 * ((D @ v)[on] - v[on]); R[on] += .5 * ((D @ R)[on] - R[on])
            v += near * (L @ v - v); R += near * (L @ R - R)
        # A sleeve folded for good inside the elbow would open like a pocket when
        # the arm straightens. Ease it out and let the bend make its own folds.
        crook = np.zeros(len(v))
        for s, k in SIDES:
            a, c, h = (self.now_at(n + '_' + s) for n in ('upperarm', 'lowerarm', 'hand'))
            inner = unit((a + h) / 2 - c); q = c + inner * .042
            crook = np.maximum(crook, 1 - ramp(np.linalg.norm(v - q, axis=1), .030, .085))
        crook *= z['jacket_arm'] > .05; self.crook = crook
        for i in range(90):
            v += (.62 if i % 2 == 0 else -.60) * crook[:, None] * (L @ v - v) if i > 40 else .5 * crook[:, None] * (L @ v - v)
        # Cloth that the simulation crushed under the arm folds over itself and
        # looks torn. Ease only those places until the surface lies open.
        for _ in range(14):
            n = normals(v, f); m = n.copy()
            for i in range(30):
                m = .5 * m + .5 * (L @ m)
            bad = (n * unit(m)).sum(1) < np.where((R[:, 0] < -.02) & (R[:, 1] > .10), .80, .45)      # a pressed coat lies smooth across the back
            if not bad.any():
                break
            near = (1 - ramp(cKDTree(v[bad]).query(v)[0], .004, .030))[:, None] * .5
            for i in range(10):
                v += near * (L @ v - v)
        print('crushed', int(bad.sum()))
        # The back of a tailored coat is pressed. Between the shoulders and the
        # waist only the broad shapes of the body show, and no folds.
        back = (ramp(-R[:, 0], .0, .05) * ramp(R[:, 1], .07, .15) * (1 - ramp(R[:, 1], .40, .47)) * (1 - ramp(z['jacket_arm'], .02, .12)))[:, None]
        for i in range(500):
            v += (.62 if i % 2 == 0 else -.64) * back * (L @ v - v)
        v = self.loosen(v, R, z['jacket_arm']); v = self.shoulders(v, z['jacket_arm'], L)
        arm = z['jacket_arm']; self.C = z['cut_C']; self.top, self.low, self.waist = (float(z['cut_' + k]) for k in ('top', 'low', 'waist'))
        v, R = self.fasten(v, f, R, arm)
        self.coat_rest, self.coat_now = Surface(R, f), Surface(v, f)
        W = self.rig(z['jacket_W'], v)
        # The skirts behind the leg swing from the waist.
        for S, k in (('L', -1), ('R', 1)):
            q = ramp(-R[:, 1], -.06, .10) * ramp(-R[:, 0], -.02, .04) * ramp(k * R[:, 2], -.02, .02)
            W *= (1 - q)[:, None]; W[:, K['Tail' + S]] += q
        W /= W.sum(1, keepdims=True)
        e, n = edges(f); rim = np.unique(e[n == 1])
        from scipy.spatial import cKDTree
        edge = np.minimum(cKDTree(R[rim]).query(R)[0], .1)
        a = np.arctan2(R[:, 2], R[:, 0] - .0); rad = np.hypot(R[:, 0], R[:, 2])
        uv = np.stack([a * .14, R[:, 1]], 1)
        for s, k in SIDES:
            m = (arm > .0) & (np.sign(R[:, 2]) == k)
            A, B, H = self.J(s + '-shoulder'), self.J(s + '-elbow'), self.J(s + '-hand')
            d = unit(H - A); r = R[m] - A; x = unit(np.cross(d, [0, 0, 1.])); y = np.cross(d, x)
            uv[m] = np.stack([np.arctan2(r @ y, r @ x) * .05 + 3, r @ d], 1)
        col = np.stack([np.clip(edge / .1, 0, 1), np.clip(arm / .8 + .2, 0, 1), np.ones(len(v)), np.zeros(len(v))], 1)
        # The cloth turns under at every edge.
        self.add('wool', v, f, W, uv, R, col)
        self.coat_W, self.coat_R = W, R

    def shoulders(self, v, arm, L):
        """A sleeve set in by hand: the coat runs straight out to the seam and falls from there. The
        simulation had blown it up over the muscle like a ball."""
        narrow, slim = SHOULDERS[self.F.spec['name']]; was = v; v = v.copy()
        for s, k in SIDES:
            a, b = self.now_at('upperarm_' + s), self.now_at('lowerarm_' + s); d = unit(b - a); t = (v - a) @ d; own = (np.sign(v[:, 2]) == k) & (arm > -.13)
            at = a + np.outer(np.clip(t, -.02, 1), d); r = v - at; r -= np.outer(r @ d, d); w = ramp(arm, -.05, .03) * (1 - ramp(arm, .10, .24)) * own
            v = v - r * (slim * w)[:, None]                          # the sleeve is no wider than the arm in it needs
            w = ramp(arm, -.12, .02) * (1 - .55 * ramp(arm, .06, .26)) * (1 - ramp(arm, .26, .40)) * own
            v[:, 2] -= k * narrow * w; v[:, 1] -= .35 * narrow * ramp(arm, -.04, .02) * (1 - ramp(arm, .04, .14)) * own
        go = v - was
        for _ in range(40):                                              # evenly, or the armhole would tear
            go = .4 * go + .6 * (L @ go)
        return was + go

    def loosen(self, v, R, arm, much=.55, sectors=40, low=-.03, high=.43):
        """A show coat is cut to the waist but it is no second skin. Cloth spans the hollow of the
        loin and the place under the breast, from shoulder blade to seat and from chest to belly."""
        from scipy.ndimage import gaussian_filter, maximum_filter
        q = (np.c_[v, np.ones(len(v))] @ self.trunk.T)[:, :3]; h = q[:, 1]; m = (arm < .06) & (h > low - .02) & (h < high + .02)
        x0 = .5 * (np.quantile(q[m, 0], .02) + np.quantile(q[m, 0], .98)); a = np.arctan2(q[:, 2], q[:, 0] - x0); r = np.hypot(q[:, 0] - x0, q[:, 2])
        rows = int(round((high - low) / .012)); u = (a / (2 * np.pi) % 1) * sectors; t = (h - low) / (high - low) * rows
        big = np.zeros((rows + 1, sectors)); i, j = np.clip(np.round(t[m]).astype(int), 0, rows), np.floor(u[m]).astype(int) % sectors
        num = np.zeros_like(big); np.add.at(big, (i, j), r[m]); np.add.at(num, (i, j), 1)
        fill = gaussian_filter(num, (1.2, .8), mode=('nearest', 'wrap')); big = gaussian_filter(big, (1.2, .8), mode=('nearest', 'wrap')) / np.maximum(fill, 1e-6)
        hull = big.copy(); y = np.arange(rows + 1)
        for s in range(sectors):
            keep = []
            for k in y:
                while len(keep) > 1 and (big[keep[-1], s] - big[keep[-2], s]) * (k - keep[-1]) <= (big[k, s] - big[keep[-1], s]) * (keep[-1] - keep[-2]):
                    keep.pop()
                keep.append(k)
            hull[:, s] = np.interp(y, keep, big[keep, s])
        gap = gaussian_filter(np.maximum(hull - big, 0), (1.5, 1.2), mode=('nearest', 'wrap')); print('coat stands off by', (much * gap.max() * 1000).round(1), 'mm at most')
        i0 = np.clip(np.floor(t).astype(int), 0, rows - 1); s_ = np.clip(t - i0, 0, 1); j0 = np.floor(u - .5).astype(int); w = u - .5 - j0; j0 %= sectors; j1 = (j0 + 1) % sectors
        d = (gap[i0, j0] * (1 - w) + gap[i0, j1] * w) * (1 - s_) + (gap[i0 + 1, j0] * (1 - w) + gap[i0 + 1, j1] * w) * s_
        d *= much * (1 - .5 * np.sin(a) ** 2) * (1 - .25 * ramp(np.cos(a), -.2, .5)) * (1 - ramp(arm, .02, .10)) * ramp(h, low, low + .05) * (1 - ramp(h, high - .06, high))
        out = np.stack([(q[:, 0] - x0) / np.maximum(r, 1e-6), np.zeros(len(v)), q[:, 2] / np.maximum(r, 1e-6)], 1) * d[:, None]
        return v + out @ np.linalg.inv(self.trunk)[:3, :3].T

    # The coat was cut with an opening down to the waist, and the ride pulled it wide. A show
    # jacket is buttoned to the breastbone and its collar lies against that of the shirt.
    CLOSED = .118                                          # from the pit of the neck down to the top button

    def fasten(self, v, f, R, arm):
        from scipy.sparse import coo_matrix, diags
        from scipy.sparse.linalg import spsolve
        C, old = self.C, self.top; top = self.top = float(C[1]) - self.CLOSED
        e, n = edges(f); rim = np.unique(e[n == 1]); to = self.trunk; back = np.linalg.inv(to)
        A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v), len(v))).tocsr(); L = diags(np.asarray(A.sum(1)).ravel()) - A
        rim = rim[(arm[rim] < .08) & (R[rim, 1] > old - .004) & (np.hypot(R[rim, 0] - C[0], R[rim, 2]) < .17)]
        body = Surface((np.c_[self.now.v, np.ones(len(self.now.v))] @ to.T)[:, :3], self.now.f)
        def drawn(P, S, gap, wide):
            q = P[rim].copy(); k = np.where(abs(q[:, 2]) < .0015, np.where(np.arange(len(q)) % 2, 1, -1), np.sign(q[:, 2])); y = q[:, 1]; front = q[:, 0] > C[0] + .045
            # The upper part of the front spreads a little, the rest meets. Left lies over right.
            y2 = y + .004 * ramp(y, old, old + .08); open_ = (y2 > top) * (.0025 + wide * np.clip((y2 - top) / (C[1] - .055 - top), 0, 1.25) ** .80)
            meet = ramp(y, old, old + .03) * (y2 <= top); shut = np.where(k > 0, -.0145, -.0055) * meet; z = k * open_ + shut
            x = q[:, 0] + .10 * np.clip(abs(q[:, 2]) - abs(z), 0, 1) - np.where(k < 0, .0026, 0) * meet
            t = np.stack([x, y2, z], 1)
            # Round the neck it lies a finger off the skin and climbs to where the neck begins.
            r = q - C; r[:, 1] = 0; way = r / np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-9); far = np.linalg.norm(r, axis=1); near = np.minimum(far, .072 + .006 * np.clip(way[:, 0], 0, 1))
            u = C + way * near[:, None]; u[:, 1] = q[:, 1] + .62 * (far - near); u[:, 1] = np.minimum(u[:, 1], C[1] + .012)
            m = (1 - ramp(y, C[1] - .085, C[1] - .045))[:, None]; u = np.where(front[:, None], u * (1 - m) + t * m, u)
            c, nn, d, *_ = S.near(u); u = np.where((d < gap)[:, None], c + nn * gap, u)
            # Its neighbours along the edge agree.
            D = A[rim][:, rim]; D = diags(1 / np.maximum(np.asarray(D.sum(1)).ravel(), 1)) @ D; move = u - q; free = ramp(y, top + .02, top + .06)[:, None] * .5
            for _ in range(6):
                move += free * (D @ move - move)
            # The cloth between the edge and the seam of the sleeve gives way evenly.
            hold = (arm > .035) | (P[:, 1] < old - .05) | (P[:, 0] < C[0] - .115) | (abs(P[:, 2]) > .150); hold[rim] = True; go = np.zeros((len(P), 3)); go[rim] = move
            i, j = np.flatnonzero(~hold), np.flatnonzero(hold); LL = L.tocsc(); go[i] = np.stack([spsolve(LL[i][:, i], -(LL[i][:, j] @ go[j])[:, a]) for a in range(3)], 1)
            out = P + go; moved = np.linalg.norm(go, axis=1) > 1e-4
            for _ in range(3):
                c, nn, d, *_ = S.near(out); low = np.maximum(gap - d, 0) * moved * (np.linalg.norm(out - c, axis=1) < .05); out = out + nn * low[:, None]
            # A triangle that turned over at the edge would stand out like a thorn.
            B = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
            for _ in range(24):
                fn = unit(np.cross(out[f[:, 1]] - out[f[:, 0]], out[f[:, 2]] - out[f[:, 0]])); m = normals(out, f)
                for i in range(5):
                    m = .5 * m + .5 * (B @ m)
                bad = np.unique(f[((fn * unit(m)[f].sum(1) / 3).sum(1) < .35) & (moved[f].any(1)) & (P[f][:, :, 1] > top + .02).all(1)])
                if not len(bad):
                    break
                out[bad] += .6 * (B @ out - out)[bad]
            print('thorns', len(bad), 'front drawn together by up to', np.linalg.norm(go, axis=1).max().round(3)); return out
        q = drawn((np.c_[v, np.ones(len(v))] @ to.T)[:, :3], body, .0072, .040)
        return (np.c_[q, np.ones(len(q))] @ back.T)[:, :3], drawn(R, self.body, .0062, .040)

    def vee(self, y):
        return .040 * np.clip((y - self.top) / (self.C[1] - .055 - self.top), 0, 1.25) ** .80

    def lining(self, v, f, W, R):
        """A turned edge gives the coat its thickness where it hangs open."""
        n = normals(v, f); e, c = edges(f); e = e[c == 1]
        used = {}
        for t in f:
            for i in range(3):
                used[(t[i], t[(i + 1) % 3])] = 1
        rim, inv = np.unique(e, return_inverse=True); inv = inv.reshape(e.shape); N = len(rim)
        T = .0022
        L = laplacian(len(v), f); into = unit((L @ v - v)[rim])
        p = np.vstack([v[rim], v[rim] - n[rim] * T, v[rim] - n[rim] * T + into * .016])
        g = []
        for (a, b), (i, j) in zip(e, inv):
            if (a, b) not in used:
                i, j = j, i
            g += [[j, i, i + N], [j, i + N, j + N], [j + N, i + N, i + 2 * N], [j + N, i + 2 * N, j + 2 * N]]
        g = np.array(g)
        col = np.ones((3 * N, 4)); col[:, 0] = 0; col[:, 3] = 1; col[:, 1] = 0
        self.add('wool', p, g, np.tile(W[rim], (3, 1)), np.zeros((3 * N, 2)), np.tile(R[rim], (3, 1)), col)

    def carry(self, p):
        """Points placed on the flat pattern, moved with the cloth beneath them."""
        c, n, d, i, b = self.coat_rest.near(p)
        A, B = self.coat_rest, self.coat_now
        q = B.mix(B.v, i, b) + unit(B.mix(B.n, i, b)) * d[:, None]
        r = p - c - n * d[:, None]
        # Keep whatever hangs past an edge, turned with its triangle.
        fr = lambda S: (lambda t, m: np.stack([t, np.cross(m, t), m], -1))(unit(S.v[S.f[i, 1]] - S.v[S.f[i, 0]]), unit(np.cross(S.v[S.f[i, 1]] - S.v[S.f[i, 0]], S.v[S.f[i, 2]] - S.v[S.f[i, 0]])))
        q = q + np.einsum('nij,nj->ni', np.einsum('nij,nkj->nik', fr(B), fr(A)), r)
        return q, A.mix(self.coat_W, i, b)

    def patch(self, mat, P, edge=.0022, uv=None, group=0, colour=None):
        """A sewn-on piece: a grid of pattern points with a border that turns down to the cloth."""
        nu, nv = P.shape[:2]
        c, n, d, *_ = self.coat_rest.near(P.reshape(-1, 3)); N = n.reshape(P.shape)
        def ring(k):
            Q = np.pad(P, ((k, k), (k, k), (0, 0)), 'edge'); M = np.pad(N, ((k, k), (k, k), (0, 0)), 'edge')
            Q[0] -= M[0] * edge; Q[-1] -= M[-1] * edge; Q[1:-1, 0] -= M[1:-1, 0] * edge; Q[1:-1, -1] -= M[1:-1, -1] * edge
            return Q
        Q = ring(1); mu, mv = Q.shape[:2]
        q, w = self.carry(Q.reshape(-1, 3)); g = grid(mu, mv)
        m = np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]).sum(0)
        if m @ self.coat_now.near(q)[1].sum(0) < 0:
            g = g[:, ::-1]
        u = np.pad(np.linspace(0, 1, nu), 1, 'edge'); v = np.pad(np.linspace(0, 1, nv), 1, 'edge')
        U, V = np.meshgrid(u, v, indexing='ij')
        su = np.linalg.norm(np.diff(P, axis=0), axis=-1).sum(0).mean(); sv = np.linalg.norm(np.diff(P, axis=1), axis=-1).sum(1).mean()
        col = np.stack([np.clip(np.minimum.reduce([U * su, (1 - U) * su, V * sv, (1 - V) * sv]) / .1, 0, 1), np.zeros_like(U), np.ones_like(U), np.full_like(U, .5)], -1).reshape(-1, 4)
        self.add(mat, q, g, w, np.stack([U * su, V * sv], -1).reshape(-1, 2) if uv is None else np.stack([U, V], -1).reshape(-1, 2), Q.reshape(-1, 3) if mat == 'wool' else None, col, group=group)

    def on(self, y, z, lift, front=1):
        """Pattern points by height and side, on the front or the back of the coat."""
        y, z = np.broadcast_arrays(np.asarray(y, float), np.asarray(z, float))
        o = np.stack([np.full(y.size, .5 * front), y.ravel(), z.ravel()], 1)
        import trimesh
        if not hasattr(self, 'ray'):
            self.ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(self.coat_rest.v, self.coat_rest.f, process=False))
        loc, i, _ = self.ray.intersects_location(o, np.tile([-1. * front, 0, 0], (len(o), 1)), multiple_hits=False)
        p = o.copy(); p[:, 0] = np.nan; ok = loc[:, 0] * front > self.C[0] * front - .01 * front; p[i[ok]] = loc[ok]
        bad = np.isnan(p[:, 0]); q = o[bad]; q[:, 0] = np.nanmean(p[:, 0]); p[bad] = self.coat_rest.near(q)[0]
        n = self.coat_rest.near(p)[1]
        return (p + n * np.broadcast_to(lift, y.shape).ravel()[:, None]).reshape(y.shape + (3,))

    def tailoring(self):
        top, C = self.top, self.C
        gorge = C[1] - .050; e, n = edges(self.coat_rest.f); rim = np.unique(e[n == 1])
        for k in (-1, 1):
            # Lapel: rolls out of the opening and broadens to a corner. Its upper edge runs on where the
            # collar meets it, and between the two stays the notch. It is cut from the cloth of the coat.
            s = np.linspace(0, 1, 40)[:, None]; u = np.linspace(0, 1, 16)[None]; W_ = .056 if self.female else .064
            y0 = top - .004 + (gorge + .013 - top) * s
            width = .003 + W_ * np.clip(s, 0, 1) ** .78 * (1 - .10 * np.sin(np.pi * s))
            zin = self.vee(y0) - .0022 * np.clip(s * 6, 0, 1)
            # It starts on the cloth itself. Beside the edge there is nothing to lie on, and it would fold over.
            q = self.coat_rest.v[rim]; q = q[(q[:, 0] > C[0] + .045) & (q[:, 1] > top) & (q[:, 1] < C[1] - .02) & (q[:, 2] * k > 0)]; o = np.argsort(q[:, 1])
            zin = np.where(y0 > top + .010, np.maximum(zin, np.interp(y0, q[o, 1], abs(q[o, 2])) + .0008), zin)
            z = k * (zin + width * u)
            y = y0 - .016 * u * s ** 2 - .009 * u * (1 - s)
            lift = .0040 + .0050 * np.exp(-(u / .10) ** 2) * np.clip(s * 4, .3, 1) + .0010 * u
            self.lapel = self.patch('wool', self.on(y, z, lift), .0036)
            # Pocket flap, sloping back; welt breast pocket on the near side.
            a = np.linspace(0, 1, 16)[:, None]; b = np.linspace(0, 1, 6)[None]
            th = np.radians(38 + 62 * a) * k
            Y = .052 - .020 * a - .046 * b * (1 - .10 * (2 * a - 1) ** 4)
            d = np.stack([np.cos(th) * np.ones_like(b), 0 * Y, np.sin(th) * np.ones_like(b)], -1)
            P = d * .16; P[..., 1] = Y
            c, n, *_ = self.coat_rest.near(P.reshape(-1, 3)); P = (c + n * (.0030 + .0012 * np.repeat(b, 16, 0).ravel())[:, None]).reshape(P.shape)
            P[..., 1] = Y
            self.patch('wool', P, .0024)
        a = np.linspace(0, 1, 12)[:, None]; b = np.linspace(0, 1, 4)[None]
        self.patch('wool', self.on(.372 + .008 * a + .017 * b, -(.062 + .082 * a), .0022), .002)
        a = np.linspace(0, 1, 8)[:, None]; b = np.linspace(0, 1, 6)[None]
        self.patch('badge', self.on(.405 + .026 * b, (.088 + .039 * a), .0018), .0016, uv=1)
        self.neckband()
        # Front buttons, then three on each cuff.
        for i in range(4):
            y = self.top - .017 - (self.top - self.low - .019) * i / 3
            self.button(self.on([[y]], [[-.0065]], .0004)[0, 0], .0092)
        for s, k in SIDES:
            H, B = self.J(s + '-hand'), self.J(s + '-elbow'); d = unit(H - B); back = unit(np.cross(d, [0, 0, k]) * -1)
            for i in range(3):
                p = H - d * (.020 + .015 * i) - np.array([.045, 0, 0]) * 1 + np.array([0, 0, .012 * k])
                c, n, *_ = self.coat_rest.near(p[None]); self.button(c[0] + n[0] * .0004, .0062)

    def tails(self):
        """The two tails of a dressage coat: sewn on at the waist, down the back and on over the cantle.

        Seven joints carry each, 8 cm from one to the next. Here the cloth hangs straight from the
        first. web/people/ride-tails.ts lays the joints over the saddle and the horse. No joint of the
        rider's own is touched: theirs come behind the two of the irons."""
        S0, STEP, N, FIRST = .088, .084, 7, len(BONES) + 2; nu, nv = 15, 46; found = []
        for j, k in enumerate((-1, 1)):
            u = np.linspace(0, 1, nu); s_ = np.linspace(0, S0, 9)
            inner, outer = lambda s: -.004 + 0 * s if k < 0 else .001 + 0 * s, lambda s: .116 - .008 * ramp(s, 0, .10) + .012 * ramp(s, .10, .45)
            y = .099 - s_; Z = np.stack([k * (inner(s) + (outer(s) - inner(s)) * u) for s in s_]); P = self.on(np.repeat(y[:, None], nu, 1), Z, .0052 if k < 0 else .0038, -1)
            q, w = self.carry(P.reshape(-1, 3)); q, w = q.reshape(9, nu, 3), w.reshape(9, nu, -1); w[:] = w.mean(1, keepdims=True) * .7 + w * .3
            for _ in range(3):
                q[1:-1] = .5 * q[1:-1] + .25 * (q[2:] + q[:-2]); q[:, 1:-1] = .5 * q[:, 1:-1] + .25 * (q[:, 2:] + q[:, :-2])
            A = q[-1].mean(0); d = (q[-1] - q[-3]).mean(0); d[2] = 0; d = unit(d); side = np.array([0, 0, 1.]); off = q[-1] - A; off = off - np.outer(off @ d, d); n = np.cross(d, side)
            n = n * np.sign(-n[0]); line = np.stack([np.zeros(nu), off @ side], 1); lump = off @ n; W0 = w[-1].mean(0); w[-1] = W0; w[-2] = .5 * (w[-2] + W0)
            t = np.linspace(0, STEP * N, nv - 9 + 1)[1:]; low = np.stack([A + d * x + np.outer(k * (inner(S0 + x) + (outer(S0 + x) - inner(S0 + x)) * u) - A[2], side) + np.outer(lump * np.exp(-x / .05), n) for x in t])
            p = np.concatenate([q, low]); s = np.r_[s_, S0 + t]; M = np.zeros((nv, nu, FIRST + 2 * N)); M[:9, :, :len(BONES)] = w; c = t / STEP; i = np.minimum(np.floor(c).astype(int), N - 1); f = c - i
            for r in range(len(t)):
                M[9 + r, :, FIRST + j * N + i[r]] += 1 - f[r]; M[9 + r, :, FIRST + j * N + min(i[r] + 1, N - 1)] += f[r]
            # A square end with the corners taken off.
            wide = np.abs(np.gradient(p[..., 2], axis=1)).sum(1); U = np.repeat(u[None], nv, 0); V = np.repeat(s[:, None], nu, 1); L_ = s[-1]
            edge = np.minimum.reduce([U * wide[:, None], (1 - U) * wide[:, None], L_ - V, np.full_like(U, .1)]); g = grid(nv, nu)
            if (np.cross(p.reshape(-1, 3)[g[:, 1]] - p.reshape(-1, 3)[g[:, 0]], p.reshape(-1, 3)[g[:, 2]] - p.reshape(-1, 3)[g[:, 0]])[:, 0]).sum() > 0:
                g = g[:, ::-1]
            rest = np.stack([U * wide[:, None], V, k * U], -1); self.add('tails', p.reshape(-1, 3), g, M.reshape(nu * nv, -1), np.stack([U * wide[:, None] + .3 * j, V], -1).reshape(-1, 2), rest.reshape(-1, 3), np.stack([edge / .1, V / L_, np.ones_like(U), np.zeros_like(U)], -1).reshape(-1, 4))
            top = np.argsort(-W0)[:4]; found.append(dict(at=A.round(4).tolist(), way=d.round(4).tolist(), pull=[[int(b), round(float(W0[b] / W0[top].sum()), 4)] for b in top if W0[b] > .001]))
        self.tailed = dict(step=STEP, joints=N, sides=found); print('tails', found)

    def settle(self):
        coat = self.parts['wool'][0]; v = coat['p']
        for m, a in self.parts.items():
            for b in a:
                if b is coat or m == 'button' or m not in ('collar', 'wool', 'badge'):
                    continue
                S = Surface(b['p'], b['f']); c, n, d, *_ = S.near(v); k = (np.linalg.norm(v - c, axis=1) < .0075) & (d > -.0030)
                v = np.where(k[:, None], c - n * .0030, v)
        v0 = coat['p']; L = laplacian(len(v), coat['f']); h = ((v - v0) * coat['n']).sum(1)
        for _ in range(2):
            h = np.minimum(h, L @ h)
        coat['p'] = v0 + coat['n'] * h[:, None]; coat['n'] = normals(coat['p'], coat['f'])
        # At the edge of the opening a last triangle may look inwards and stand out like a thorn. It goes.
        t = coat['p'][coat['f']]; look = unit(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])) @ self.trunk[0, :3]; R = self.coat_R[coat['f']]
        thorn = (look < -.1) & (R[:, :, 1] > self.top).all(1) & (R[:, :, 0] > self.C[0] + .05).all(1) & (abs(R[:, :, 2]) < .09).all(1); coat['f'] = coat['f'][~thorn]; print('thorns cut', int(thorn.sum()))
        self.coat_now = Surface(coat['p'], coat['f']); self.lining(coat['p'], coat['f'], coat['w'], self.coat_R)

    def vest(self):
        """The body protector for cross-country: foam panels closed by a zip."""
        b, C = self.body, self.C; arm = self.arms(b.v); waist = float(self.waist)
        k = (b.v[:, 1] < C[1] + .12) & (b.v[:, 1] > -.17) & (arm < .20)
        v, f = compact(b.v, b.f[k[b.f].all(1)]); v, f = largest(v, f); v, f = remesh(v, f, .0095)
        v = shell(b, v, f, .010, 40); v = self.bridge(v, waist); v = shell(b, v, f, .016, 14); v = self.bridge(v, waist); v = shell(b, v, f, .0165, 6)
        v, f = remesh(v, f, .0085, 3); L = laplacian(len(v), f)
        i, w, _ = b.at(v); W = b.mix(b.W, i, w)
        for _ in range(14):
            W = .5 * W + .5 * (L @ W)
        for s, _ in SIDES:                                    # the foam does not follow the legs
            for n in ('thigh', 'calf'):
                W[:, self.bone['pelvis']] += W[:, self.bone[f'{n}_{s}']]; W[:, self.bone[f'{n}_{s}']] = 0
        sleeve = sum(W[:, self.bone[f'{n}_{s}']] for n in ('upperarm', 'lowerarm', 'hand') for s, _ in SIDES)
        def fields(v, f, W, field):
            """Cut and carry the weights along."""
            old = Surface(v, f, W); v, f = cut(v, f, field); v, f = largest(v, f); i, w, _ = old.at(v); return v, f, old.mix(W, i, w)
        s0 = Surface(v, f, sleeve[:, None])
        def hole(p):
            i, w, _ = s0.at(p); return .40 - s0.mix(sleeve[:, None], i, w)[:, 0]
        v, f, W = fields(v, f, W, hole)
        v, f, W = fields(v, f, W, lambda p: C[1] - .006 - .42 * np.clip(p[:, 0] - C[0] + .045, 0, 1) + .06 * abs(p[:, 2]) - p[:, 1])
        v, f, W = fields(v, f, W, lambda p: p[:, 1] - .062 + .075 * ramp(-p[:, 0], -.08, .05))
        # Even out the cut edges.
        e, n = edges(f); e = e[n == 1]; from scipy.sparse import coo_matrix, diags; from scipy.spatial import cKDTree
        A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v), len(v))).tocsr(); deg = np.asarray(A.sum(1)).ravel(); on = deg == 2; D = diags(1 / np.maximum(deg, 1)) @ A
        L = laplacian(len(v), f); near = np.clip(1 - cKDTree(v[on]).query(v)[0] / .03, 0, 1)[:, None] * .5; near[on] = 0
        for _ in range(24):
            v[on] += .5 * ((D @ v)[on] - v[on]); v += near * (L @ v - v)
        q = self.posed(v, W); z = self.z; cf = z['jacket_f']; R = self.coat_R; body = (z['jacket_arm'] < -.0) & (R[:, 1] > .02)
        coat = Surface(self.coat_now.v, cf[body[cf].all(1)]); rim_ = np.zeros(len(self.coat_now.v), bool); en, nn = edges(coat.f); rim_[en[nn == 1]] = True
        trunk = Surface(self.now.v, self.now.f[(self.arms(self.body.v) < 0)[self.now.f].all(1)]); lip = np.zeros(len(self.now.v), bool); en, nn = edges(trunk.f); lip[en[nn == 1]] = True
        for i in range(60):
            # Stiff foam: smooth first, then clear of the shirt and the body.
            m = .5 * (L @ q - q); m[on] = .35 * ((D @ q)[on] - q[on]); q = q + m * (.96 if i % 2 else .4)
            c, n, d, t, _ = coat.near(q); need = np.where(rim_[coat.f[t]].any(1) | (d < -.022) | (np.linalg.norm(q - c, axis=1) > abs(d) + .002), 0, np.clip(.0085 - d, 0, .03))
            c, n2, d, t, _ = trunk.near(q); need = np.maximum(need, np.where(lip[trunk.f[t]].any(1) | (d < -.022) | (np.linalg.norm(q - c, axis=1) > abs(d) + .002), 0, np.clip(.0165 - d, 0, .03)))
            q = q + normals(q, f) * need[:, None]
        near = np.clip(1 - cKDTree(v[on]).query(v)[0] / .05, 0, 1)[:, None] * .6; near[on] = 0
        for _ in range(45):
            q[on] += .5 * ((D @ q)[on] - q[on]); q += near * (L @ q - q)
        rim = np.unique(e); edge = np.minimum(cKDTree(v[rim]).query(v)[0], .1)
        w = self.rig(W, q); col = np.stack([edge / .1, np.zeros(len(v)), np.ones(len(v)), np.zeros(len(v))], 1); uv = np.stack([np.arctan2(v[:, 2], v[:, 0]) * .14, v[:, 1]], 1)
        self.add('vest', q, f, w, uv, v, col)
        # Foam edge, turned in to the body.
        used = {(t[i], t[(i + 1) % 3]) for t in f for i in range(3)}
        ids, inv = np.unique(e, return_inverse=True); inv = inv.reshape(e.shape); N = len(ids); no = normals(q, f)[ids]; out = unit(-(L @ q - q)[ids]); T = .012
        rows = [q[ids], q[ids] + out * .0022 - no * .0022, q[ids] + out * .0022 - no * (T - .002), q[ids] - no * T, q[ids] - no * T - out * .02]
        g = []
        for (a, c), (i, j) in zip(e, inv):
            if (a, c) not in used:
                i, j = j, i
            for r in range(4):
                g += [[j + r * N, i + r * N, i + (r + 1) * N], [j + r * N, i + (r + 1) * N, j + (r + 1) * N]]
        col = np.ones((5 * N, 4)); col[:, 0] = 0; col[:, 3] = 1
        self.add('vest', np.vstack(rows), np.array(g), np.tile(w[ids], (5, 1)), np.tile(uv[ids], (5, 1)), np.tile(v[ids], (5, 1)), col)

    def button(self, p, r, mat='button'):
        q, w = self.carry(np.stack([p, p + self.coat_rest.near(p[None])[1][0] * .004])); n = unit(q[1] - q[0]); q = q[0]
        x = unit(np.cross(n, [0, 1, .2])); y = np.cross(n, x); th = np.linspace(0, 2 * np.pi, 20, endpoint=False)
        prof = [(1., .0), (1.02, .0012), (.96, .0025), (.80, .0027), (.72, .0021), (.0, .0020)]
        P = np.stack([q + r * a * (x * np.cos(th)[:, None] + y * np.sin(th)[:, None]) + n * h for a, h in prof]); g = grid(len(prof), 20, cv=True)
        if (np.cross(P[1, 0] - P[0, 0], P[0, 1] - P[0, 0]) @ (P[0, 0] - q)) < 0:
            g = g[:, ::-1]
        self.add(mat, P.reshape(-1, 3), g, np.repeat(w[:1], 120, 0), np.stack([(P - q) @ x, (P - q) @ y], -1).reshape(-1, 2) / r)

    def neckline(self, t):
        """Seam where collar meets coat, t from -1 at the near gorge round the back to 1."""
        if not hasattr(self, 'seam'):
            v, f = self.coat_rest.v, self.coat_rest.f; e, n = edges(f); rim = np.unique(e[n == 1]); p = v[rim]
            C = self.C; p = p[(p[:, 1] > C[1] - .062) & (abs(p[:, 2]) < .12) & (np.hypot(p[:, 0] - C[0], p[:, 2]) < .13)]
            a = np.arctan2(p[:, 2], -(p[:, 0] - C[0] - .012)); o = np.argsort(a); a, p = a[o], p[o]
            self.seam = (a, p)
        a, p = self.seam; q = np.asarray(t) * min(-a[0], a[-1]) * .985
        from scipy.ndimage import gaussian_filter1d
        P = np.stack([np.interp(np.linspace(-1, 1, 200) * min(-a[0], a[-1]) * .985, a, p[:, i]) for i in range(3)], 1)
        P = gaussian_filter1d(P, 5, axis=0, mode='nearest')
        return np.stack([np.interp(t, np.linspace(-1, 1, 200), P[:, i]) for i in range(3)], -1)

    def neckband(self):
        C = self.C; t = np.linspace(-1, 1, 72); b = self.neckline(t)
        A = unit(self.J('head') - self.J('neck')); tan = unit(np.gradient(b, axis=0))
        out = unit(b - (C + A * 0)[None] - ((b - C) @ A)[:, None] * A)
        rise = .027 * (1 - .62 * abs(t) ** 3); fall = .040 - .010 * abs(t) ** 3
        rows = []
        for q, (h, o) in enumerate(((0, .001), (.35, .0004), (.7, .0004), (.93, .0012), (1.03, .0035), (1.0, .0062))):
            rows.append(b + A * (rise * h)[:, None] + out * o)
        last = rows[-1]
        down = unit(out * .9 - A * .85)
        for q in (.18, .4, .62, .82, 1.):
            p = b + out * .0062 + A * (rise * (1 - q))[:, None] + down * (fall * q)[:, None]
            c, n, d, *_ = self.coat_rest.near(p); need = .0046 + .001 * q
            p = np.where((d < need)[:, None] | (q > .55), c + n * need, p)
            rows.append(p)
        rows.append(rows[-1] - self.coat_rest.near(rows[-1])[1] * .0028)
        P = np.stack(rows); from scipy.ndimage import gaussian_filter1d
        P[1:-1] = gaussian_filter1d(P, .7, axis=0, mode='nearest')[1:-1]
        q, w = self.carry(P.reshape(-1, 3)); g = grid(len(rows), len(t))
        m = P.reshape(-1, 3); mid = np.cross(m[g[:, 1]] - m[g[:, 0]], m[g[:, 2]] - m[g[:, 0]]); cen = m[g].mean(1)
        if (mid * (cen - C)).sum() < 0:
            g = g[:, ::-1]
        U = np.repeat((t * .2)[None], len(rows), 0); V = np.repeat(np.linspace(0, .07, len(rows))[:, None], len(t), 1)
        ed = np.minimum(np.repeat(((1 - abs(t)) * .2)[None], len(rows), 0), .07 - V)
        self.add('collar', q, g, w, np.stack([U, V], -1).reshape(-1, 2), None, np.stack([np.clip(ed / .1, 0, 1), 0 * U, np.ones_like(U), np.full_like(U, .5)], -1).reshape(-1, 4))

    # Shirt -------------------------------------------------------------
    def shirt(self):
        b = self.body; C = self.C; v, f = b.v, b.f
        k = (v[:, 1] > self.top - .05) & (v[:, 1] < C[1] + .09) & (abs(v[:, 2]) < .13)
        p, g = compact(v, f[k[f].all(1)]); p, g = largest(p, g)
        import trimesh
        for _ in range(2):
            p, g = trimesh.remesh.subdivide(p, g)
        p = shell(b, p, g, .0024, 12)
        import trimesh
        # Stand collar, closed at the front. The shirt runs up
        # inside it and is drawn in there, so the collar never opens onto skin.
        A = unit(self.J('head') - self.J('neck')); th = np.linspace(-np.pi, np.pi, 96, endpoint=False)
        X = unit(np.array([1, 0, 0]) - A * A[0]); Z = np.cross(X, A); o = C + A * -.004
        fall = lambda t: -(.015 if self.female else .021) * ramp(np.cos(t), -.6, 1.) - .006 * ramp(-np.cos(t), .2, 1.)
        def above(q):
            r = q - o; return r @ A - fall(np.arctan2(r @ Z, r @ X))
        line = lambda q: np.minimum((C[1] + .050 - .55 * np.clip(q[:, 0] - C[0] + .045, 0, 1) + .10 * abs(q[:, 2])) - q[:, 1], np.clip(.016 - above(q) + 3 * np.clip(np.linalg.norm(np.cross(q - o, A), axis=1) - .085, 0, 1), -1, 1))
        p, g = cut(p, g, line); p, g = largest(p, g)
        # A fold smaller than a finger nail lets one look into the shirt: pull it flat.
        L = laplacian(len(p), g)
        for _ in range(30):
            fn = np.cross(p[g[:, 1]] - p[g[:, 0]], p[g[:, 2]] - p[g[:, 0]]); m = normals(p, g)
            for i in range(6):
                m = .5 * m + .5 * (L @ m)
            bad = np.unique(g[(unit(fn) * unit(m)[g].sum(1) / 3).sum(1) < .5])
            if not len(bad):
                break
            p[bad] += .7 * (L @ p - p)[bad]
        print('shirt folds left', len(bad))
        p = p - normals(p, g) * (.0013 * ramp(above(p), -.008, .002) * ramp(.12 - np.linalg.norm(np.cross(p - o, A), axis=1), 0, .03))[:, None]
        from scipy.ndimage import gaussian_filter1d
        cloth = Surface(p, g); rows = []; d = X * np.cos(th)[:, None] + Z * np.sin(th)[:, None]
        for h, off in ((-.012, .0004), (-.007, .0012), (.0, .0018), (.012, .0020), (.026, .0020), (.0370, .0022), (.0389, .0016), (.0389, .0002), (.0375, -.0010), (.030, -.0012)):
            c0 = o + A * h + A * fall(th)[:, None]; c, n, *_ = b.near(c0 + d * .062)
            r = gaussian_filter1d(np.clip(((c - c0) * d).sum(1), .037, .09), 3.6, mode='wrap'); q = c0 + d * (r + off + .0014 + (0 if self.female else .0038) * ramp(np.cos(th), .5, 1.))[:, None]
            if h < .02:
                for _ in range(8):                                       # lie on the shirt, at least this far off it
                    c, n, l, *_ = cloth.near(q); q = np.where((l < off)[:, None], c + n * off, q)
                    q[:] = q + (0 if _ == 7 else .5) * ((np.roll(q, 1, 0) + np.roll(q, -1, 0)) / 2 - q)
                if h == -.012:
                    c, n, l, *_ = cloth.near(q); q = c + n * off
            rows.append(q)
        i, w, _ = b.at(p); W = b.mix(b.W, i, w); q = self.posed(p, W)
        self.add('linen', q, g, self.rig(W, q), np.stack([p[:, 2], p[:, 1]], 1), p, np.tile([1, 0, 1, 0], (len(p), 1)))
        shirt_f = g
        n = len(th); P = np.stack(rows); g = grid(len(rows), n, cv=True); m = P.reshape(-1, 3)
        if (np.cross(m[g[:n, 1]] - m[g[:n, 0]], m[g[:n, 2]] - m[g[:n, 0]]) * (m[g[:n, 0]] - C)).sum() < 0:
            g = g[:, ::-1]
        i, w, _ = b.at(m); W = b.mix(b.W, i, w); W = W.reshape(len(rows), n, -1)
        for _ in range(12):                                              # the sewn edge moves exactly as the shirt does
            W[2:] = (.5 * W + .25 * (np.roll(W, 1, 1) + np.roll(W, -1, 1)))[2:]
        W = W.reshape(len(rows) * n, -1); q = self.posed(m, W)
        self.add('linen', q, g, self.rig(W, q), np.stack([np.repeat((th * .06)[None], len(rows), 0), np.repeat(np.linspace(0, .045, len(rows))[:, None], n, 1)], -1).reshape(-1, 2), m, np.tile([.05, 0, 1, 0], (len(m), 1)))
        # Nothing of the neck may show through the cloth that covers it.
        outer = grid(6, n, cv=True); outer = outer[:, ::-1] if (g[0] != grid(len(rows), n, cv=True)[0]).any() else outer
        sewn = self.parts['linen'][-2]; both = np.vstack([sewn['p'], q[:6 * n]]); cover = Surface(both, np.vstack([sewn['f'], outer + len(sewn['p'])]))
        from scipy.spatial import cKDTree
        for part in self.parts['skin']:
            c, m_, l, *_ = cover.near(part['p']); reach, at = cKDTree(both).query(part['p'])
            under = (l > -.0030) & (reach < .014) & (at < len(sewn['p']) + 5 * n)
            part['p'] = np.where(under[:, None], c - m_ * .0030, part['p']); part['c'][:, 0] = above(part['r'] + (self.E[0] + self.E[1]) / 2) < .026

    def tube(self, mat, P, r, w, closed=False, sides=10):
        P = np.asarray(P, float); n = len(P)
        t = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else unit(np.gradient(P, axis=0))
        a = np.zeros_like(P); v = unit(np.cross(t[0], [.2, .9, .3]))
        for i in range(n):
            v = unit(v - t[i] * (v @ t[i])); a[i] = v
        if closed:                                                # the frame comes home as it left, or the last piece is wrung
            e = unit(v - t[0] * (v @ t[0])); g = np.arctan2(np.cross(a[0], e) @ t[0], a[0] @ e) * np.arange(n)[:, None] / n; a = a * np.cos(g) - np.cross(t, a) * np.sin(g)
        b = np.cross(t, a); th = np.linspace(0, 2 * np.pi, sides, endpoint=False)
        r = np.broadcast_to(np.asarray(r, float), (n,))
        N = a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]
        Q = P[:, None] + N * r[:, None, None]; g = grid(n, sides, closed, True)
        q = Q.reshape(-1, 3)
        if np.cross(q[g[0, 1]] - q[g[0, 0]], q[g[0, 2]] - q[g[0, 0]]) @ N.reshape(-1, 3)[g[0, 0]] < 0:
            g = g[:, ::-1]
        w = np.repeat(w[None] if w.ndim == 1 else w, sides, 0) if w.ndim == 2 else np.repeat(w[None], n * sides, 0)
        self.add(mat, q, g, w, np.stack([np.repeat(along(P)[:, None], sides, 1), np.repeat((th * r.mean())[None], n, 0)], -1).reshape(-1, 2), n=N.reshape(-1, 3))

    # Breeches ----------------------------------------------------------
    def trousers(self):
        z = self.z; v, f, R = z['breeches'], z['breeches_f'], z['breeches_rest']
        # Stretch cloth follows the leg; the solver only decides where it creases.
        L = laplacian(len(v), f); knee = self.J('l-knee')[1]
        q = self.posed(R, z['breeches_W'])
        for _ in range(4):
            q = q + .5 * (L @ q - q)
        n = normals(q, f); h = ((v - q) * n).sum(1)
        for _ in range(2):
            h = .5 * h + .5 * (L @ h)
        h = h - np.median(h)
        h = .0042 * np.tanh(h / .0042) * ramp(R[:, 1], knee - .03, knee + .03)
        v = q + n * h[:, None]
        c, n, d, *_ = self.now.near(v); v = v + n * np.clip(.0012 - d, 0, None)[:, None]
        tuck = 1 - ramp(R[:, 1], knee - .062, knee - .036)
        v = v - n * (.004 * tuck)[:, None]
        c, n, d, *_ = self.coat_now.near(v)
        cover = (d > -.0034) & (np.linalg.norm(v - c, axis=1) < .02) & (R[:, 1] > -.13)
        v = np.where(cover[:, None], c - n * .0034, v)
        W = self.rig(z['breeches_W'], v)
        # Inside the boot, and just above its top, the cloth goes with the shin.
        # Otherwise a deeply bent knee pushes it out over the front of the leather.
        for s, k in SIDES:
            ank, kn = self.now_at('foot_' + s), self.now_at('calf_' + s); up = unit(kn - ank); h = (v - ank) @ up - np.linalg.norm(kn - ank)
            q = (1 - ramp(h, -.046, .004)) * (np.sign(R[:, 2]) == k); W = W * (1 - q)[:, None]; W[:, K['Shin' + s.upper()]] += q
        uv = np.stack([np.arctan2(R[:, 2] - np.sign(R[:, 2]) * .10, R[:, 0]) * .08, R[:, 1]], 1)
        self.add('twill', v, f, W, uv, R)

    # Boots -------------------------------------------------------------
    def boots(self):
        big = 1.0 if self.female else 1.10
        for s, k in SIDES:
            S = s.upper()
            M = self.mats['foot_' + s]; ank = (M @ np.append(self.F.rest['foot_' + s], 1))[:3]
            kn = (self.mats['calf_' + s] @ np.append(self.F.rest['calf_' + s], 1))[:3]
            from scipy.spatial.transform import Rotation as Ro
            Fm = Ro.from_euler('XYZ', [0, -k * .16, .12]).as_matrix(); fx, fy, fz = Fm.T
            foot = lambda x, y, zz=0.: ank + fx * x * big + fy * y * big + fz * zz * big
            up = unit(kn - ank); L = np.linalg.norm(kn - ank)
            front = unit(fx - up * (fx @ up)); side = np.cross(front, up)
            th = np.linspace(0, 2 * np.pi, 48, endpoint=False); cs, sn = np.cos(th), np.sin(th)
            # Shaft: follow the calf, cut high on the outside.
            tops = L - .058
            rows, tag = [], []
            hs = np.linspace(tops, .115, 26)
            import trimesh
            ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(self.now.v, self.now.f, process=False))
            rise = lambda h: ramp(h, tops - .13, tops) * (.030 * ramp(sn * k, -.4, 1) + .012 * ramp(cs, -.2, 1))
            prof = []
            for h in hs:
                c = ank + up * (h + rise(h))[:, None]
                d = front * cs[:, None] + side * sn[:, None]
                loc, i, _ = ray.intersects_location(c + d * .13, -d, multiple_hits=False)
                r = np.full(48, .05); r[i] = np.clip(((loc - c[i]) * d[i]).sum(1), .02, .09)
                prof.append(r)
            from scipy.ndimage import gaussian_filter
            prof = gaussian_filter(np.array(prof), (1.6, 1.8), mode=('nearest', 'wrap'))
            for h, r in zip(hs, prof):
                d = front * cs[:, None] + side * sn[:, None]
                rows.append(ank + up * (h + rise(h))[:, None] + d * (r + .0052 + .0012 * ramp(h, tops - .02, tops))[:, None])
                tag.append(L - h)
            # The breeches end inside the shaft.
            from scipy.ndimage import map_coordinates
            b = self.parts['twill'][0]; q = b['p'] - ank; h = q @ up; x, y = q @ front, q @ side; j = (np.arctan2(y, x) / (2 * np.pi) * 48) % 48
            lip = np.interp(j, np.arange(49), np.r_[hs[0] + rise(hs[0]), hs[0] + rise(hs[0])[:1]]); room = map_coordinates(np.pad(prof, ((0, 0), (0, 1)), mode='wrap'), [np.clip((hs[0] - (h - (lip - hs[0]) * ramp(h, tops - .13, tops))) / (hs[0] - hs[-1]) * 25, 0, 25), j], order=1) + .0022
            r = np.hypot(x, y); on = (np.sign(b['r'][:, 2]) == k) & (h > .10) & (h < lip + .012); want = np.minimum(r, room + .010 * ramp(h, lip, lip + .012)); t = np.where(on, want / np.maximum(r, 1e-6), 1.) - 1
            print('held', int((t < -.001).sum())); b['p'] = b['p'] + (front * x[:, None] + side * y[:, None]) * t[:, None]; b['n'] = normals(b['p'], b['f'])
            last = rows[-1]; F0 = ((last[0] - ank) @ fx / big, (last[0] - ank) @ fy / big); B0 = ((last[24] - ank) @ fx / big, (last[24] - ank) @ fy / big)
            w0 = np.linalg.norm(last[12] - last[36]) / 2 / big
            # Ankle and foot: each ring spans from the heel or sole to the instep.
            T = np.array([[*F0, *B0, w0, 2.0], [.051, .068, -.047, .066, .038, 2.0], [.062, .034, -.047, .034, .0365, 2.05], [.088, .006, -.051, .004, .0355, 2.1],
                          [.108, -.011, -.056, -.026, .0345, 2.2], [.126, -.021, -.056, -.056, .0335, 2.4], [.139, -.026, -.036, -.0735, .0335, 2.6], [.149, -.030, .004, -.0745, .0345, 2.6],
                          [.159, -.0345, .054, -.0735, .0395, 2.5], [.171, -.039, .100, -.0735, .0450, 2.45], [.187, -.0445, .142, -.0735, .0455, 2.4], [.203, -.0500, .176, -.0730, .0395, 2.3],
                          [.215, -.0560, .200, -.0720, .0285, 2.2], [.2215, -.0620, .2145, -.0700, .0140, 2.0], [.2230, -.0660, .2215, -.0680, .003, 2.0]])
            from scipy.interpolate import PchipInterpolator
            q = PchipInterpolator(np.arange(len(T)), T)(np.linspace(0, len(T) - 1, 62))[1:]
            skew = lambda x: .010 * ramp(x, .06, .16) * (1 - ramp(x, .19, .223))        # the big toe side runs straighter
            for a, b_, c, e, w, ex in q:
                m = np.array([(a + c) / 2, (b_ + e) / 2]); h = np.array([(a - c) / 2, (b_ - e) / 2])
                se = lambda u: np.sign(u) * abs(u) ** (2 / ex)
                x, y = m[0] + h[0] * se(cs), m[1] + h[1] * se(cs)
                zz = w * se(sn) - k * skew(x)
                rows.append(ank + np.outer(x * big, fx) + np.outer(y * big, fy) + np.outer(zz * big, fz))
            P = np.array(rows)
            from scipy.ndimage import gaussian_filter1d
            soft = gaussian_filter1d(P, 2.4, axis=0, mode='nearest'); kq = np.exp(-((np.arange(len(P)) - 28) / 5.) ** 2)[:, None, None]; P = P * (1 - kq) + soft * kq
            nr = len(P)
            # Soft creases where the leather bends over the ankle.
            n = normals(P.reshape(-1, 3), grid(nr, 48, cv=True)).reshape(P.shape); cen = P.mean(1, keepdims=True)
            n *= np.sign((n * (P - cen)).sum(-1, keepdims=True))
            hgt = np.array([((r.mean(0) - ank) @ up) for r in P])[:, None]
            rng = np.random.default_rng(11 + (k > 0)); phase = rng.random(6) * 6.3
            g1 = np.exp(-((hgt - .052) / .040) ** 2) * (.45 + .55 * abs(cs)) ; g2 = np.exp(-((hgt - .20) / .10) ** 2) * .35
            wave = np.sin(hgt * 260 + 1.5 * np.sin(2 * th + phase[0]) + phase[1]) * .6 + np.sin(hgt * 171 - 2.2 * np.cos(th + phase[2]) + phase[3]) * .7
            P = P + n * ((g1 * .0021 + g2 * .0016) * wave)[..., None]
            # A turned rim at the top.
            top = P[:1] + up * .0016; inn = P[:1] - n[:1] * .0034 + up * .0012; deep = P[:1] - n[:1] * .0045 - up * .02
            P = np.concatenate([deep, inn, top, P]); nr = len(P); g = grid(nr, 48, cv=True); m = P.reshape(-1, 3)
            N0 = np.cross(m[g[:, 1]] - m[g[:, 0]], m[g[:, 2]] - m[g[:, 0]]); cc = np.repeat(P.mean(1), 48, 0)
            if (N0 * (m[g[:, 0]] - cc[g[:, 0]])).sum() < 0:
                g = g[:, ::-1]
            h = ((m - ank) @ up); wt = ramp(h, .015, .095); wt = np.where((m - foot(.06, 0)) @ fx > 0, np.minimum(wt, ramp(h, .05, .10)), wt)
            w = self.only(len(m), **{'Shin' + S: 1.}); w[:, K['Shin' + S]] = wt; w[:, K['Foot' + S]] = 1 - wt
            length = along(P[:, 0] * .5 + P[:, 24] * .5)
            uv = np.stack([np.repeat((th / (2 * np.pi))[None], nr, 0), np.repeat(length[:, None], 48, 1)], -1).reshape(-1, 2)
            # The seam column is repeated so the coordinate does not run backwards.
            P2 = np.concatenate([P, P[:, :1]], 1); w2 = np.concatenate([w.reshape(nr, 48, -1), w.reshape(nr, 48, -1)[:, :1]], 1); uv2 = np.concatenate([uv.reshape(nr, 48, 2), uv.reshape(nr, 48, 2)[:, :1] + [1, 0]], 1)
            g2_ = grid(nr, 49); flip = (g[0] != grid(nr, 48, cv=True)[0]).any(); nn = normals(m, g).reshape(nr, 48, 3); nn = np.concatenate([nn, nn[:, :1]], 1)
            self.add('boot', P2.reshape(-1, 3), g2_[:, ::-1] if flip else g2_, w2.reshape(-1, len(BONES)), uv2.reshape(-1, 2), np.stack([h.reshape(nr, 48)[:, [*range(48), 0]].ravel(), 0 * P2[..., 0].ravel(), P2[..., 0].ravel() * 0 + k], 1), n=nn.reshape(-1, 3))
            Wf = self.only(1, **{'Foot' + S: 1.})[0]
            # Sole and heel.
            X = np.array([-.058, -.050, -.03, .0, .03, .06, .10, .14, .17, .195, .212, .2235]); H = np.array([.004, .021, .030, .0305, .029, .030, .040, .047, .0455, .037, .025, .003])
            xs = np.linspace(-.058, .2235, 44); hw = PchipInterpolator(X, H)(xs) + .0015
            def slab(xa, y1, y0, mat):
                hwi = np.interp(xa, xs, hw); sk = -k * skew(xa)
                o = np.concatenate([np.stack([xa, hwi + sk], 1), np.stack([xa[::-1], -hwi[::-1] + sk[::-1]], 1)]); N = len(o)
                ring = lambda y, j=0: np.array([foot(a * (1 - j) + j * xa.mean(), y(a) if callable(y) else y, b * (1 - j)) for a, b in o])
                R_ = np.stack([ring(y1, .14), ring(y1), ring(y0), ring(y0, .97)]); gg = grid(4, N, cv=True); mm = R_.reshape(-1, 3); ce = mm.mean(0)
                if (np.cross(mm[gg[:, 1]] - mm[gg[:, 0]], mm[gg[:, 2]] - mm[gg[:, 0]]) * (mm[gg[:, 0]] - ce)).sum() < 0:
                    gg = gg[:, ::-1]
                self.add(mat, mm, gg, np.tile(Wf, (len(mm), 1)), np.stack([(mm - ank) @ fx, (mm - ank) @ fy], 1))
            line = lambda a: -.0712 + .010 * ramp(a, .18, .2235)
            slab(xs, line, lambda a: line(a) - .0062, 'sole')
            heel = np.linspace(-.056, .012, 16); slab(heel, -.078, -.0995, 'sole')
            # Spur: a steel yoke with a short neck, held by a strap over the instep.
            a = np.linspace(-1, 1, 25) * 1.75; yoke = np.array([foot(-.020 - .042 * np.cos(x), -.012 + .010 * (1 - np.cos(x)) * .3, .044 * np.sin(x)) for x in a])
            leather = Surface(m, g)
            def rest(p, lift):
                for _ in range(6):
                    c_, n_, d_, *_ = leather.near(p); p = c_ + n_ * lift; p[1:-1] += .3 * ((p[2:] + p[:-2]) / 2 - p[1:-1])
                c_, n_, d_, *_ = leather.near(p); return np.where((d_ < lift)[:, None], c_ + n_ * lift, p)
            yoke = rest(yoke, .0030)
            self.tube('steel', yoke, .0028, Wf)
            neck = np.array([foot(-.060 - .030 * q, -.012 - .006 * q, 0) for q in np.linspace(0, 1, 6)]); self.tube('steel', neck, np.array([.0036, .0032, .003, .003, .0036, .0024]), Wf)
            th2 = np.linspace(-2.15, 2.15, 34); ins = np.array([foot(.046 + .055 * np.cos(x), -.014 + .026 * np.cos(x), .0395 * np.sin(x)) for x in th2 * .72])
            self.band('strap', rest(ins, .0008), .013, .0028, Wf, foot(.02, -.03))
            # Iron: a wide tread under the ball, branches rising to the eye.
            q = np.linspace(-1, 1, 41); ang = q * 1.98
            iron = np.array([foot(.128, -.030 + .070 * np.cos(x) + .020 * max(0., np.cos(x)) ** 6, .061 * np.sign(np.sin(x)) * abs(np.sin(x)) ** .72) for x in ang])
            iron[:, :] = iron
            self.tube('iron', iron, .0046 + .0012 * abs(q) ** 3, Wf, sides=12)
            tw = np.linspace(-1, 1, 12); tread = np.stack([[foot(.128 + dx, -.0818 + dy, .058 * t) for t in tw] for dx, dy in ((-.024, -.004), (-.024, .0035), (-.02, .0045), (.02, .0045), (.024, .0035), (.024, -.004), (-.024, -.004))])
            gg = grid(7, 12); mm = tread.reshape(-1, 3); ce = mm.mean(0)
            if (np.cross(mm[gg[:, 1]] - mm[gg[:, 0]], mm[gg[:, 2]] - mm[gg[:, 0]]) * (mm[gg[:, 0]] - ce)).sum() < 0:
                gg = gg[:, ::-1]
            self.add('sole', mm, gg, np.tile(Wf, (len(mm), 1)), np.stack([(mm - ank) @ fz, (mm - ank) @ fx], 1))
            self.F.fit['eye' + S] = ((foot(.128, .058) - ank) @ np.stack([fx, fy, fz], 1)).round(4).tolist()

    def band(self, mat, P, width, thick, w, centre, taper=None, group=0, closed=False):
        """A strap standing on its edge line, facing away from centre."""
        P = np.asarray(P, float); n = len(P); t = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else unit(np.gradient(P, axis=0))
        N = P - centre; N = unit(N - t * (N * t).sum(1)[:, None]); b = np.cross(t, N)
        wd = np.broadcast_to(np.asarray(width, float), (n,)) * (1 if taper is None else taper)
        V = np.array([-1, -1, -.86, -.4, 0, .4, .86, 1, 1]); H = np.array([-.0006, thick * .6, thick, thick * 1.04, thick * 1.05, thick * 1.04, thick, thick * .6, -.0006])
        Q = P[:, None] + b[:, None] * (V[None] * wd[:, None] / 2)[..., None] + N[:, None] * H[None, :, None]
        g = grid(n, 9, closed); m = Q.reshape(-1, 3)
        if (np.cross(m[g[:, 1]] - m[g[:, 0]], m[g[:, 2]] - m[g[:, 0]]) * np.repeat(N, 9, 0)[g[:, 0]]).sum() < 0:
            g = g[:, ::-1]
        w = np.repeat(w[None], n * 9, 0) if w.ndim == 1 else np.repeat(w, 9, 0)
        col = np.stack([np.repeat(np.clip((1 - abs(V)) / 2 * np.mean(wd) / .1, 0, 1)[None], n, 0), np.ones((n, 9)), np.ones((n, 9)), np.full((n, 9), .5)], -1).reshape(-1, 4)
        self.add(mat, m, g, w, np.stack([np.repeat(along(P)[:, None], 9, 1), np.repeat((V * np.mean(wd) / 2)[None], n, 0)], -1).reshape(-1, 2), None, col, group=group)

    # Gloves ------------------------------------------------------------
    def gloves(self):
        """Made in gloves.py, in five states. The soft fist is the one that lies in the model."""
        import gloves as G
        self.hands = G.pair(self.F, FISTS[self.F.spec['name']])[1]; at = 0; fit = self.F.fit
        for (s, k), t in zip(SIDES, self.hands):
            N = len(t['arm']); W = np.zeros((N, len(self.bone))); W[:, self.bone['lowerarm_' + s]], W[:, self.bone['hand_' + s]] = t['arm'], 1 - t['arm']; q = t['p'][3]
            self.add('glove', q, t['f'], self.rig(W, q), t['uv'], np.c_[(at + np.arange(N)) / 16383., np.zeros((N, 2))], np.c_[t['edge'], np.ones((N, 2)), .35 * t['rein']], t['n'][3]); at += N
            for n in ('gap', 'under', 'over'):
                fit[n + s.upper()] = t[n].round(4).tolist()
        fit = self.F.fit
        for s, k in SIDES:
            c = self.F.lib.cubes
            p = np.mean([self.mats['hand_' + s] @ np.append(self.J(f'{s}-finger-{i}-1'), 1) for i in (3, 4)], 0)[:3]
            q = np.mean([self.mats[f'{n}_02_{s}'] @ np.append(self.F.rest[f'{n}_02_{s}'], 1) for n in ('middle', 'ring')], 0)[:3]
            r = np.mean([self.mats[f'{n}_03_{s}'] @ np.append(self.F.rest[f'{n}_03_{s}'], 1) for n in ('middle', 'ring')], 0)[:3]
            fit['grip' + s.upper()] = ((p + q + r) / 3).round(4).tolist()

    def cuffs(self):
        """The shirt shows a finger's breadth between sleeve and glove."""
        import trimesh
        cast = lambda p, f: trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(p, f, process=False)); coat = cast(self.coat_now.v, self.coat_now.f)
        for q, (s, k) in enumerate(SIDES):
            glove = self.parts['glove'][q]; hand = cast(glove['p'], glove['f']); E, H = self.now_at('lowerarm_' + s), self.now_at('hand_' + s); d = unit(H - E); x = unit(np.cross(d, [0, 0, 1.])); y = np.cross(d, x)
            th = np.linspace(0, 2 * np.pi, 64, endpoint=False); D = np.cos(th)[:, None] * x + np.sin(th)[:, None] * y; from scipy.ndimage import gaussian_filter1d
            # The mouth of the sleeve stands a little open.
            for b in self.parts['wool']:
                r = b['p'] - H; h_ = r @ d; r = r - np.outer(h_, d); l = np.linalg.norm(r, axis=1); m_ = (l < .07) & (abs(h_ + .035) < .05); b['p'] = b['p'] + (r / np.maximum(l, 1e-6)[:, None]) * (.0030 * ramp(h_, -.075, -.036) * m_)[:, None]
            coat = cast(np.vstack([b['p'] for b in self.parts['wool'][:1]]), self.parts['wool'][0]['f'])
            def out(ray, at, far):
                o = H + d * at + D * .0; loc, i, _ = ray.intersects_location(o + D * far, -D, multiple_hits=False); r = np.full(len(th), np.nan); r[i] = ((loc - H - d * at) * D[i]).sum(1); return r
            rows = []; last = None
            for h, more in ((-.044, 0), (-.034, 0), (-.026, .0002), (-.018, .0006), (-.0105, .0010), (-.0088, .0006), (-.0088, -.0008), (-.013, -.0010), (-.026, -.0010)):
                g, c = out(hand, max(h, -.036), .08), out(coat, min(h, -.030), .12); g = np.where(np.isfinite(g) & (g > .015), g, np.nanmedian(g)); c = np.where(np.isfinite(c) & (c > .02), c, np.nanmedian(c))
                r = np.minimum(np.maximum(g + .0024, c - .0040), np.maximum(c - .0026, g + .0012)); r = gaussian_filter1d(r, 2., mode='wrap') + more; rows.append(H + d * h + D * r[:, None])
            P = np.stack(rows); g = grid(len(rows), 64, cv=True); m = P.reshape(-1, 3)
            if (np.cross(m[g[:64, 1]] - m[g[:64, 0]], m[g[:64, 2]] - m[g[:64, 0]]) * (m[g[:64, 0]] - H - np.outer((m[g[:64, 0]] - H) @ d, d))).sum() < 0:
                g = g[:, ::-1]
            i, w, _ = self.now.at(H + d * np.repeat([r[0] for r in ((-.044,), (-.034,), (-.026,), (-.018,), (-.012,), (-.012,), (-.012,), (-.012,), (-.026,))], 64)[:, None] + np.tile(D, (len(rows), 1)) * .03)
            W = self.now.mix(self.now.W, i, w); edge = np.repeat([.4, .27, .17, .07, .015, 0, 0, .05, .17], 64)
            self.add('linen', m, g, self.rig(W, m), np.stack([np.tile(th * .032, len(rows)), np.repeat(np.linspace(0, .05, len(rows)), 64)], 1), np.zeros_like(m), np.c_[edge, np.zeros(len(m)), np.ones((len(m), 2))])

    # Head --------------------------------------------------------------
    def rounded(self, n, V=None, F=None, red=None):
        """The border of the lips, the corners of the mouth and the groove under the nose are ledges of a
        millimetre, and flesh is round there. Taken as they are, every lamp from above draws them as a hard
        pale line. V, F, red: the head and how red its lips are, told once."""
        if not self.F.worn:
            return n
        if V is not None:
            from scipy.sparse import coo_matrix
            from scipy.spatial import cKDTree
            e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.unique(np.vstack([e, e[:, ::-1]]), axis=0); by = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(V),) * 2).tocsr()
            by = by.multiply(1 / np.maximum(np.asarray(by.sum(1)), 1)).tocsr(); lip = V[red > .5]; d, near = cKDTree(lip).query(V); wide = np.where(V[:, 1] > lip[near][:, 1], .012, .010)
            self.flesh = by, np.where(red > .5, .30, .90 * np.exp(-(d / wide) ** 2))[:, None]
        by, much = self.flesh; s = n
        for _ in range(16):
            s = .35 * s + .65 * (by @ s)
        return unit(n + (s - n) * much)

    def face(self):
        import trimesh
        lib, h, C = self.lib, self.F.h, self.C
        q, t = lib.faces[lib.group == 'body'], lib.ft[lib.group == 'body']
        f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); ft = np.concatenate([t[:, [0, 1, 2]], t[:, [0, 2, 3]]])
        ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])
        w = h.lib.W[:, [self.bone['head'], self.bone['neck_01']]].sum(1)
        y = h.v[:, 1] - C[1] + .55 * np.clip(h.v[:, 0] - C[0] + .045, 0, 1)
        ok &= ((y[f] > -.028).all(1) & (abs(h.v[f, 2]) < .13).all(1) & (h.v[f, 1] > C[1] - .10).all(1))
        # Nothing of the mouth's inside is ever seen.
        f, ft = f[ok], ft[ok]
        k, i = np.unique(f, return_inverse=True); F0 = i.reshape(f.shape); P = h.v[k]; W = lib.W[k]
        UV = lib.vt[ft]
        lids = self.lids(k)
        X = np.hstack([W, self.lips(k)[:, None], lids])
        V1, F1 = trimesh.remesh.subdivide_loop(P, F0, 1); V1 = self.vault(V1)
        a, b, c = UV[:, 0], UV[:, 1], UV[:, 2]; ab, bc, ca = (a + b) / 2, (b + c) / 2, (c + a) / 2
        i, j, l = F0.T
        # Same order of children as the subdivision, checked below.
        corner = {'a': a, 'b': b, 'c': c}
        n = len(F0); want = [(a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)]
        mid = lambda x, y_: (P[x] + P[y_]) / 2
        pos = [(P[i], mid(i, j), mid(l, i)), (mid(i, j), P[j], mid(j, l)), (mid(l, i), mid(j, l), P[l]), (mid(i, j), mid(j, l), mid(l, i))]
        T = V1[F1]; cen = T.mean(1)
        from scipy.spatial import cKDTree
        lin = np.concatenate([np.stack(p, 1) for p in pos]); uvs = np.concatenate([np.stack(p, 1) for p in want])
        # Match every child triangle to its parent by index order.
        order = np.concatenate([np.arange(n) + n * s for s in range(4)])
        err = np.linalg.norm(cen - lin[order].mean(1), axis=1).max()
        if err > .006:
            d, order = cKDTree(lin.mean(1)).query(cen)
            print('subdivision order', err, d.max())
        U1 = np.empty((len(F1), 3, 2))
        best = np.full(len(F1), 9.)
        for r in range(3):
            L_ = np.roll(lin[order], r, 1); e = np.linalg.norm(L_ - T, axis=2).sum(1); m = e < best
            U1[m] = np.roll(uvs[order], r, 1)[m]; best[m] = e[m]
        W1 = np.zeros((len(V1), X.shape[1])); cnt = np.zeros(len(V1)); XL = np.concatenate([np.stack([X[q_] if isinstance(q_, np.ndarray) else q_ for q_ in p], 1) for p in
              [(i, None, None)]]) if False else None
        X1 = [(X[i], (X[i] + X[j]) / 2, (X[l] + X[i]) / 2), ((X[i] + X[j]) / 2, X[j], (X[j] + X[l]) / 2), ((X[l] + X[i]) / 2, (X[j] + X[l]) / 2, X[l]), ((X[i] + X[j]) / 2, (X[j] + X[l]) / 2, (X[l] + X[i]) / 2)]
        X1 = np.concatenate([np.stack(p, 1) for p in X1])[order]
        # corners in the same roll as the uv
        best = np.full(len(F1), 9.); XX = np.empty_like(X1)
        for r in range(3):
            L_ = np.roll(lin[order], r, 1); e = np.linalg.norm(L_ - T, axis=2).sum(1); m = e < best; XX[m] = np.roll(X1, r, 1)[m]; best[m] = e[m]
        for r in range(3):
            np.add.at(W1, F1[:, r], XX[:, r]); np.add.at(cnt, F1[:, r], 1)
        W1 /= cnt[:, None]
        N1 = normals(V1, F1)
        key = np.concatenate([F1.reshape(-1, 1), np.round(U1.reshape(-1, 2) * 8192)], 1)
        _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
        vi = F1.ravel()[first]; G = inv.reshape(-1, 3); uv = U1.reshape(-1, 2)[first]
        Wb, Wl = W1[:, :-3], W1[:, -2:]
        q = self.posed(V1, Wb); R = self.rig(Wb, q)
        for a_, name in ((0, 'LidL'), (1, 'LidR')):
            R *= 1 - Wl[:, a_:a_ + 1]; R[:, K[name]] += Wl[:, a_]
        n1 = normals(q, F1)
        n1 = self.rounded(n1, V1, F1, W1[:, -3])
        E = (self.E[0] + self.E[1]) / 2
        self.head_rest = Surface(V1, F1); self.head_W = Wb; self.follow = Wl
        self.add('skin', q[vi], G, R[vi], uv, V1[vi] - E, np.ones((len(vi), 4)), n=n1[vi])
        self.parts['skin'][0].update(lip=W1[vi, -3], own=vi, whole=F1)
        self.F.fit['face'] = self.head(E).round(4).tolist()
        self.rims(); self.parts['skin'][0]['rim'] = np.vstack([np.vstack([q['top'], q['low']]) for q in self.rim.values()]) - E

    def mouth(self):
        """Teeth, gums and tongue. They wear the skin's material, in a shade of their own: alpha .3
        says so, red how much of it is enamel, green how much light comes in between the lips."""
        from PIL import Image
        E = (self.E[0] + self.E[1]) / 2; V, n_, *both = teeth(self.F.h, self.data, E)
        for folder, back, tongue in (('/sys/teeth/teeth_base', -.055, False), ('/sys/tongue/tongue01', -.030, True)):
            a = both[tongue]; v, q = (V[n_:] if tongue else V[:n_]), a['f']; f = triangles(q); ft = triangles(a['ft'])
            keep = (v[f, 0] > back).all(1) & (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f, ft = f[keep], ft[keep]
            white = np.zeros(len(v))
            if 'white' in a:
                white = a['white']
            elif not tongue:
                img = np.asarray(Image.open(self.data + folder + '/teeth.png').convert('RGB')).astype(float); t = a['vt'][ft]; H, W_ = img.shape[:2]
                c = img[np.clip(((1 - t[..., 1]) * H).astype(int), 0, H - 1), np.clip((t[..., 0] * W_).astype(int), 0, W_ - 1)]; white[f] = np.clip((c[..., 1] / np.maximum(c[..., 0], 1) - .62) / .2, 0, 1)
            k, i = np.unique(f, return_inverse=True); p = v[k]; f = i.reshape(f.shape); n = normals(p, f); w = white[k]
            # Dark towards the back and the sides. The arch of the teeth, seen from its middle.
            deep_ = np.maximum(V[:n_, 0].max() - p[:, 0] + 9. * p[:, 2] ** 2, 0); open_ = (.06 + .94 * np.exp(-(deep_ / .0125) ** 1.5) if self.F.worn else .10 + .90 * ramp(p[:, 0] - 9. * p[:, 2] ** 2, -.020, .017)) * (.55 + .45 * np.clip(n[:, 0], 0, 1)); open_ *= .40 if tongue else .60 + .40 * w if not self.F.worn else .85 + .15 * w; open_ = open_ ** (1. if tongue else .7)
            M = self.mats['head'][:3, :3]; R = np.zeros((len(p), len(BONES))); R[:, K['Head']] = 1
            self.add('skin', self.head(p + E), f, R, np.full((len(p), 2), .002), p, np.stack([w, open_, open_, np.full(len(p), .3)], 1), n=n @ M.T); self.parts['skin'][-1]['bent'] = n @ M.T
            print('mouth', folder.split('/')[-1], len(p), len(f), 'enamel', w.mean().round(2))

    def lips(self, k):
        """One on the red of the lips, a half along its edge, from the figure's own list of faces."""
        import gzip
        d = json.load(gzip.open(self.lib.data + '/uv_layers/lips_solid.json.gz')); m = np.zeros(len(self.lib.faces), bool); m[[int(i) for i in d]] = True
        on, all_ = np.zeros(len(self.lib.base)), np.zeros(len(self.lib.base))
        for c in range(4):
            np.add.at(on, self.lib.faces[:, c], m); np.add.at(all_, self.lib.faces[:, c], self.lib.group == 'body')
        return (on / np.maximum(all_, 1))[k]

    def vault(self, V):
        """The lids ride over the bulge of the cornea, with a little room for a glance to the side."""
        v = self.F.h.fit(self.data + '/sys/eyes/high-poly')['v']; V = V.copy()
        for k in (-1, 1):
            p = v[np.sign(v[:, 2]) == k]; r = (p[:, 1].max() - p[:, 1].min()) / 2; c = np.array([p[:, 0].max() - r * 1.03, *((p.max(0) + p.min(0)) / 2)[1:]])
            d = V - c; l = np.linalg.norm(d, axis=1); th = np.arccos(np.clip(d[:, 0] / np.maximum(l, 1e-6), -1, 1)) * .80; rc = .0086; x0 = r * np.cos(.375) - np.sqrt(rc ** 2 - (r * np.sin(.375)) ** 2)
            up = np.maximum(x0 * np.cos(th) + np.sqrt(np.maximum(rc ** 2 - (x0 * np.sin(th)) ** 2, 0)) - r, 0) * (th < 1) + .0002; V += d / l[:, None] * (up * np.clip(1 - (l - r) / .009, 0, 1) * (l > r * .8) * (l < r + .009))[:, None]
        return V

    def rims(self):
        """The opening between the lids, as a ray from the middle of the eye finds it: bearings from
        the nose outwards, the heights of both edges, and where on the lid each edge lies."""
        import trimesh
        ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(self.head_rest.v, self.head_rest.f, process=False)); self.rim = {}
        a = self.F.h.fit(self.data + '/sys/eyes/high-poly'); v = a['v']
        for S, k in (('L', -1), ('R', 1)):
            p = v[np.sign(v[:, 2]) == k]; c = (p.max(0) + p.min(0)) / 2; r = (p[:, 1].max() - p[:, 1].min()) / 2; c = np.array([p[:, 0].max() - r * 1.03, c[1], c[2]])
            az, el = np.linspace(-1.25, 1.5, 111), np.linspace(-.9, .9, 361); A, B = np.meshgrid(az, el, indexing='ij'); d = np.stack([np.cos(B) * np.cos(A), np.sin(B), np.cos(B) * np.sin(A) * k], -1)
            o = c + d * r * .90; loc, i, _ = ray.intersects_location(o.reshape(-1, 3), d.reshape(-1, 3), multiple_hits=False); far = np.full(A.size, 9.); far[i] = np.linalg.norm(loc - o.reshape(-1, 3)[i], axis=1); shut = (far < .012).reshape(A.shape); far = far.reshape(A.shape)
            up, lo = np.full(len(az), np.nan), np.full(len(az), np.nan); mid = int(np.argmin(abs(az))); start = int(np.argmin(abs(el + .03)))
            for way in (range(mid, len(az)), range(mid, -1, -1)):
                y = start
                for j in way:
                    if shut[j].all() or shut[j, y]:
                        break
                    h = y + np.argmax(shut[j, y:]) if shut[j, y:].any() else len(el) - 1; l = y - np.argmax(shut[j, y::-1]) if shut[j, y::-1].any() else 0
                    up[j], lo[j] = h, l; y = int((h + l) / 2)
            ok = np.isfinite(up); j = np.nonzero(ok)[0]; up, lo = up[ok].astype(int), lo[ok].astype(int); at = lambda n: o[j, n] + d[j, n] * far[j, n][:, None]
            from scipy.ndimage import gaussian_filter1d as even
            self.rim[S] = dict(c=c, r=r, az=az[ok], up=even(el[up], 1.5, mode='nearest'), lo=even(el[lo], 1.5, mode='nearest'), top=even(at(up), 1.5, axis=0, mode='nearest'), low=even(at(lo), 1.5, axis=0, mode='nearest'))
            print('lids', S, np.degrees(az[ok][[0, -1]]).round(), 'open', np.degrees(self.rim[S]['up'] - self.rim[S]['lo']).max().round(1))

    def lids(self, k):
        """How far each vertex follows its upper lid. The game turns the lid by .92 rad about the eye;
        the expression that closes the eye says how much of that turn each vertex needs."""
        out = []; v = self.F.h.v; ball = self.F.h.fit(self.data + '/sys/eyes/high-poly')['v']; t = -.92; R = np.array([[np.cos(t), -np.sin(t), 0], [np.sin(t), np.cos(t), 0], [0, 0, 1]])
        for side, s in (('Left', -1), ('Right', 1)):                     # the figure's left: z < 0 here
            worn = self.F.worn; d = worn.way({f'eyeBlink{side}': 1}) if worn else self.lib.target(f'faceunits/eyeBlink{side}'); d = d if worn else d * (.011 / np.linalg.norm(d, axis=1).max()); q = ball[np.sign(ball[:, 2]) == s]; r = np.ptp(q[:, 1]) / 2; c = np.array([q[:, 0].max() - r * 1.03, *((q.max(0) + q.min(0)) / 2)[1:]])
            turn = (v - c) @ R.T - (v - c); w = (d * turn).sum(1) / np.maximum((turn ** 2).sum(1), 1e-10) * (np.linalg.norm(v - c, axis=1) < .035)
            out.append(np.clip(w * 1.04, 0, 1)[k])
        print('lids follow', [round(float(o.max()), 2) for o in out]); return np.stack(out, 1)

    def eyes(self):
        folder = self.data + '/sys/eyes/high-poly'; a = self.F.h.fit(folder); v, f = a['v'], a['f']
        fit = self.F.fit
        for i, (S, k) in enumerate((('L', -1), ('R', 1))):
            m = np.sign(v[:, 2]) == k; p = v[m]
            c = (p.max(0) + p.min(0)) / 2; r = (p[:, 1].max() - p[:, 1].min()) / 2
            c = np.array([p[:, 0].max() - r * 1.03, c[1], c[2]])
            # The cornea is a smaller sphere that stands out of the larger one.
            nu, nv = 56, 40; th = np.r_[0, np.linspace(.02, .62, 35), np.linspace(.68, 1.9, 20)]; ph = np.linspace(0, 2 * np.pi, nv + 1)
            lim, rc = .375, .0086; x0 = r * np.cos(lim) - np.sqrt(rc ** 2 - (r * np.sin(lim)) ** 2)
            dome = x0 * np.cos(th) + np.sqrt(np.maximum(rc ** 2 - (x0 * np.sin(th)) ** 2, 0)); q = np.clip(.5 + (dome - r) / .0005, 0, 1)
            rad = np.where(th < .8, r + (dome - r) * q + .0005 * .5 * q * (1 - q), r)
            T, H = np.meshgrid(th, ph, indexing='ij'); d = np.stack([np.cos(T), np.sin(T) * np.cos(H), np.sin(T) * np.sin(H)], -1)
            P = c + d * rad[:, None, None]; g = grid(nu, nv + 1); mm = P.reshape(-1, 3)
            if (np.cross(mm[g[:, 1]] - mm[g[:, 0]], mm[g[:, 2]] - mm[g[:, 0]]) * (mm[g[:, 0]] - c)).sum() < 0:
                g = g[:, ::-1]
            nn = normals(mm, g); nn[:nv + 1] = [1, 0, 0]; nn = nn.reshape(nu, nv + 1, 3); nn[:, 0] = nn[:, -1] = unit(nn[:, 0] + nn[:, -1])
            M = self.mats['head'][:3, :3]
            self.add('eye', self.head(mm), g, self.only(len(mm), **{'Eye' + S: 1.}), None, d.reshape(-1, 3), np.tile([float(k > 0), 1, 1, 1], (len(mm), 1)), n=nn.reshape(-1, 3) @ M.T)
            fit['eye_' + S] = self.head(c[None])[0].round(4).tolist(); fit['globe'] = round(float(r), 4)
            # The opening of the lids as the eye sees it: height over the bearing from the nose outwards.
            q = self.rim[S]; az, up, lo = q['az'], q['up'], q['lo']; e0, e1 = (up[0] + lo[0]) / 2, (up[-1] + lo[-1]) / 2; mid = (az[0] + az[-1]) / 2; hw = (az[-1] - az[0]) / 2 + .012
            t = (az - mid) / hw; line = e0 + (e1 - e0) * (t + 1) / 2; w = np.sqrt(np.clip(1 - t * t, 0, 1)); g = lambda e: np.linalg.lstsq(np.stack([w, w * t, w * t ** 2], 1), e - line, rcond=None)[0].round(4).tolist()
            fit['lids' + S] = [round(float(mid), 4), round(float(hw), 4), round(float(e0), 4), round(float(e1), 4)] + g(up) + g(lo)
            self.globe = getattr(self, 'globe', {}); self.globe[S] = (c, r)
        self.strands()

    def hairs(self, P, wide, kind, bone, tone, share=None):
        """P: strands, points, xyz in the pose of the head at rest."""
        n, k = P.shape[:2]; q = self.head(P.reshape(-1, 3)).reshape(P.shape); go = unit(np.gradient(q, axis=1).reshape(-1, 3)); go = np.repeat(go, 2, 0)
        t = np.tile(np.repeat(np.linspace(0, 1, k), 2), n); side = np.tile([0., 1.], n * k)
        f = (grid(k, 2)[None] + np.arange(n)[:, None, None] * 2 * k).reshape(-1, 3)
        w = np.concatenate([np.tile(self.only(1, **{b: 1.}), (2 * k * m, 1)) for b, m in bone]) if share is None else self.only(2 * n * k, **{bone[0][0]: np.repeat(share, 2 * k), 'Head': 1 - np.repeat(share, 2 * k)})
        aside = unit(np.cross(go, [.3, .5, .8])) * (side - .5)[:, None] * 4e-5          # enough to count as a surface
        self.add('strand', np.repeat(q.reshape(-1, 3), 2, 0) + aside, f, w, np.stack([side, t], 1), None, np.stack([np.full(len(t), kind), np.repeat(wide, 2 * k) / .0004, np.ones(len(t)), np.repeat(tone, 2 * k)], 1), n=go)

    def strands(self):
        """Lashes, brows and a few loose hairs, each a tapered ribbon that the shader turns to the lens."""
        rng = np.random.default_rng(5 + ord(self.F.spec['name'][3])); look = LOOKS[self.F.spec['name']]; E = (self.E[0] + self.E[1]) / 2
        for S, k in (('L', -1), ('R', 1)):
            c, r = self.globe[S]; q = self.rim[S]
            for up in (True, False):
                a, p = q['az'], q['top' if up else 'low']; n = 144 if up else 56
                t = np.sort(np.clip((np.arange(n) + rng.uniform(-.45, .45, n)) / n * .84 + (.13 if up else .20), .02, .99)); aa = a[0] + (a[-1] - a[0]) * t
                root = np.stack([np.interp(aa, a, p[:, i]) for i in range(3)], 1); out = unit(root - c)
                tan = unit(np.stack([np.interp(aa + .02, a, p[:, i]) - np.interp(aa - .02, a, p[:, i]) for i in range(3)], 1))
                if up:                                               # lashes move with the edge they grow from
                    from scipy.spatial import cKDTree
                    V = self.head_rest.v; w = self.follow[:, 0 if S == 'L' else 1]; near = (w > .02) & (np.linalg.norm(V - c, axis=1) < r + .0035); dd, ii = cKDTree(V[near]).query(root, k=4); dd = 1 / np.maximum(dd, 1e-5) ** 2; lift_ = (w[near][ii] * dd).sum(1) / dd.sum(1)
                lift = np.array([0, 1. if up else -1., 0]); long = (look['lash'] * (.52 + .48 * np.sin(np.pi * np.clip(t * .82 + .08, 0, 1)) ** .8 + .10 * t) if up else .46 * look['lash'] * (.5 + .5 * t)) * rng.uniform(.62, 1.10, n)
                own = (np.floor(t * (36 if up else 20) + .3) + .2) / (36 if up else 20)
                # Lashes stick together in twos and threes.
                fan = tan * ((t - .42) * 1.4 + np.clip((own - t) * 14, -.4, .4))[:, None] + tan * rng.normal(0, .12, n)[:, None]
                d0 = unit(out * (1. if up else .9) + lift * (-.18 if up else .25) + fan * .5); d1 = unit(out * (.45 if up else .55) + lift * (.92 if up else .85) + fan * .75)
                K = 5; s = np.linspace(0, 1, K); x = root + out * rng.uniform(.0000, .0007, n)[:, None] + lift * rng.uniform(0, .0005, n)[:, None]; path = [x]
                for i in range(1, K):
                    h = (s[i] + s[i - 1]) / 2; x = x + unit(d0 * (1 - h ** 1.1) + d1 * h ** 1.1) * (long / (K - 1))[:, None]; path.append(x)
                path = np.stack(path, 1)
                for i in range(1, K):                                    # never into the skin around the eye
                    g, m_, l, *_ = self.head_rest.near(path[:, i]); need = .0002 + .0011 * s[i]; path[:, i] += m_ * np.clip(need - l, 0, .004)[:, None]
                keep = (np.linalg.norm(root - c, axis=1) < r + .0042) & (up | (np.linalg.norm(path[:, -1] - root, axis=1) < 1.2 * long)); path = path[keep]; long, n = long[keep], int(keep.sum()); lift_ = lift_[keep] if up else None
                self.hairs(path, np.full(n, .000078 if up else .000045) * rng.uniform(.75, 1.2, n), 1., [(('Lid' + S) if up else 'Head', n)], rng.random(n), lift_ if up else None)
            # Brow: roots where the drawing of the asset is dark, combed up at the nose, then out and down.
            from PIL import Image
            folder = f"{self.data}/sys/eyebrows/eyebrow{look['brow']:03d}"; b = self.F.h.fit(folder); v, f, ft, vt = b['v'], triangles(b['f']), triangles(b['ft']), b['vt']
            f, ft = f[(v[f, 2] * k > 0).all(1)], ft[(v[f, 2] * k > 0).all(1)]; A = np.asarray(Image.open(f"{folder}/eyebrow{look['brow']:03d}.png").convert('RGBA'))[..., 3] / 255.
            area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1); i = rng.choice(len(f), 60000, p=area / area.sum()); u = rng.random((len(i), 2)); u[u.sum(1) > 1] = 1 - u[u.sum(1) > 1]; w = np.c_[1 - u.sum(1), u]
            p, uv = (v[f[i]] * w[..., None]).sum(1), (vt[ft[i]] * w[..., None]).sum(1)
            a = A[np.clip(((1 - uv[:, 1]) * A.shape[0]).astype(int), 0, A.shape[0] - 1), np.clip((uv[:, 0] * A.shape[1]).astype(int), 0, A.shape[1] - 1)]
            p = p[rng.random(len(p)) < a ** 1.6]; z = abs(p[:, 2]); t = (z - np.quantile(z, .01)) / (np.quantile(z, .99) - np.quantile(z, .01)); line = np.polyval(np.polyfit(t, p[:, 1], 4), t)
            p = p[(abs(p[:, 1] - line) < look['thin'] * (1.12 - .68 * np.clip(t, 0, 1) ** 1.8)) & (rng.random(len(p)) < (.30 + .70 * ramp(t, -.02, .30)) * (1 - .45 * ramp(t, .7, 1.)))]; n = min(look['hairs'], len(p)); p = p[:n]
            z = abs(p[:, 2]); t = (z - np.quantile(z, .01)) / (np.quantile(z, .99) - np.quantile(z, .01)); o = np.argsort(t); mid = np.interp(t, np.linspace(0, 1, 12), [np.median(p[abs(t - q) < .09, 1]) if (abs(t - q) < .09).any() else np.median(p[:, 1]) for q in np.linspace(0, 1, 12)])
            over = np.clip((p[:, 1] - mid) / .003, -1, 1); ang = np.radians(78 - 95 * np.clip(t, 0, 1) ** .55 - 24 * over * ramp(t, .1, .4)) + rng.normal(0, .13, n); long = look['browlen'] * (.62 + .55 * np.sin(np.pi * np.clip(t, 0, 1) ** .8)) * rng.uniform(.75, 1.15, n)
            _, nn, *_ = self.head_rest.near(p); K = 4; x = self.head_rest.near(p)[0]; path = [x + nn * .0001]
            for i in range(1, K):
                g = ang - np.radians(22) * i / K; d = np.stack([0 * g, np.sin(g), np.cos(g) * k], 1); d -= nn * (d * nn).sum(1, keepdims=True); x = x + unit(d) * (long / (K - 1))[:, None]
                x, nn, *_ = self.head_rest.near(x); path.append(x + nn * (.0002 + .0009 * np.sin(np.pi * i / (K - 1) * .75))[..., None])
            self.hairs(np.stack(path, 1), np.full(n, .000044) * rng.uniform(.6, 1.35, n), 0., [('Head', n)], rng.random(n)); self.browat = getattr(self, 'browat', []) + [np.c_[path[1] - E, path[-1] - E]]

    def helmet(self):
        """A show helmet: a satin dome, a raised centre strip, an intake with a grille in it, slots, a slim
        peak, stitched leather and a dial over the hair. Each rider owns another one."""
        E = (self.E[0] + self.E[1]) / 2; S = self.head_rest; make = HATS.get(self.F.spec['name'], HATS['elena'])
        k = S.v[:, 1] > E[1] + .035; top = S.v[k]
        lo, hi = top.min(0), top.max(0); c = np.array([(lo[0] + hi[0]) / 2, E[1] + .030, 0])
        ax, az, ay = (hi[0] - lo[0]) / 2 + .0205, (hi[2] - lo[2]) / 2 + .0185, hi[1] - c[1] + .0225
        nphi, nt = 104, 34; ph = np.linspace(0, 2 * np.pi, nphi + 1); co = np.cos(ph)
        # Lower edge: across the brow, over the ears, down behind the head.
        rim = .010 + .004 * ramp(co, .2, 1) - .034 * ramp(-co, .05, .95) - .005 * ramp(-co, .80, 1.) + .011 * np.exp(-((co + .05) / .30) ** 2)
        rows = []
        for t in np.linspace(0, 1, nt):
            th = t * np.pi / 2; ex = make['round']
            cs, sn = np.cos(th) ** (2 / ex), np.sin(th) ** (2 / ex); h = rim * (1 - sn) + ay * sn
            f_ = np.sign(co) * abs(co) ** .93; g_ = np.sign(np.sin(ph)) * abs(np.sin(ph)) ** .97
            # Tucked in below, fuller at the back of the skull, and the crown leans back a little.
            tuck = 1 - .045 * np.clip((.03 - h) / .05, 0, 1) ** 2; full = 1 + .030 * np.clip(-co, 0, 1) * np.exp(-((h - .020) / .040) ** 2)
            rows.append(np.stack([c[0] + ax * f_ * cs * tuck * full - .004 * sn ** 2, c[1] + h, az * g_ * cs * tuck], 1))
        P = np.array(rows); G = grid(nt, nphi + 1); N = normals(P.reshape(-1, 3), G).reshape(P.shape); N *= np.sign((N * (P - c)).sum(-1, keepdims=True)); N[:, 0] = N[:, -1] = unit(N[:, 0] + N[:, -1]); N[-1] = [0, 1., 0]
        m = P.reshape(-1, 3); flat = N.reshape(-1, 3)
        if (np.cross(m[G[:, 1]] - m[G[:, 0]], m[G[:, 2]] - m[G[:, 0]]) * flat[G[:, 0]]).sum() < 0:
            G = G[:, ::-1]
        # One skin without a seam at the brow or a hole at the crown.
        _, i, j = np.unique(np.round(m, 6), axis=0, return_index=True, return_inverse=True); m, flat, G = m[i], flat[i], j.ravel()[G]; G = G[(G[:, 0] != G[:, 1]) & (G[:, 1] != G[:, 2]) & (G[:, 0] != G[:, 2])]
        dome = Surface(m, G); dome.n = flat; import trimesh; fine_, Gf = (np.asarray(x) for x in trimesh.remesh.subdivide(m, G)); print('helmet clears the skull by', round(float((-dome.near(S.v[S.v[:, 1] > c[1] + .02])[2]).min()) * 1000, 1), 'mm')
        W = self.only(1, Head=1.)[0]; M = self.mats['head'][:3, :3]
        # What a point of the shell is made of travels in its green: 0 shell, .2 strip, .4 the floor of an intake, .6 metal, .8 badge.
        def shell_(p, f, n, kind, uv=None):
            u = np.stack([p[:, 0] - c[0], p[:, 1] - c[1]], -1) if uv is None else uv
            self.add('shell', self.head(p), f, np.tile(W, (len(p), 1)), u, p - E, np.stack([0 * u[:, 0], 0 * u[:, 0] + kind, 0 * u[:, 0] + 1, 0 * u[:, 0]], -1), n=unit(n) @ M.T)
        def put(mat, P, g=None, uv=None, rest=None, col=None, cent=c):
            nu, nv = P.shape[:2]; g = grid(nu, nv) if g is None else g; m = P.reshape(-1, 3)
            if (np.cross(m[g[:, 1]] - m[g[:, 0]], m[g[:, 2]] - m[g[:, 0]]) * (m[g[:, 0]] - cent)).sum() < 0:
                g = g[:, ::-1]
            self.add(mat, self.head(m), g, np.tile(W, (len(m), 1)), uv, m - E if rest is None else rest, col)
        shell_(m, G, flat, 0.)
        # Where a point lies on the shell: degrees from the brow over the crown to the nape, and metres from the middle.
        bear = lambda p: np.degrees(np.arctan2(p[:, 1] - c[1], p[:, 0] - c[0])) % 360
        wide = lambda a: np.interp(a, *make['strip'])
        def bar(p, a0, a1, z0, z1, r=.004, taper=0.):
            """How deep a point lies in a round-cornered window between two bearings and two distances from the middle."""
            a = bear(p); s, z = (a - (a0 + a1) / 2) * np.pi / 180 * .112, abs(p[:, 2]) - (z0 + z1) / 2
            q = np.stack([abs(s) - (a1 - a0) * np.pi / 360 * .112 + r, abs(z) - ((z1 - z0) / 2 + taper * s) + r], 1); return r - np.linalg.norm(np.maximum(q, 0), axis=1) - np.minimum(q.max(1), 0)
        ends = make['ends']; tip = lambda a: np.minimum((a - ends[0]) * .00195, (ends[1] - a) * .00195)
        def strip(p):
            a = bear(p); a = np.where(a > 270, a - 360, a); d, t = wide(a) - abs(p[:, 2]), tip(a); r = .010
            return np.minimum(np.minimum(d, t), r - np.hypot(np.minimum(d - r, 0), np.minimum(t - r, 0)))
        holes = lambda p: np.maximum.reduce([bar(p, *w) for w in make['windows']])
        def even(p, step=.0013):
            """The same line with its points at equal distances."""
            q = np.vstack([p, p[:1]]); l = along(q); k = max(12, int(l[-1] / step)); u = np.linspace(0, l[-1], k, endpoint=False); p = np.stack([np.interp(u, l, q[:, i]) for i in range(3)], 1)
            for _ in range(5):
                p = p + .5 * ((np.roll(p, 1, 0) + np.roll(p, -1, 0)) / 2 - p)
            c_, n_, *_ = dome.near(p); return c_, n_
        def piece(field, lift, kind, trim=None):
            """A shaped panel that stands on the shell, with a rounded edge that goes down to it."""
            v, f = cut(fine_.copy(), Gf, field); v, f = compact(v, f)
            _, n, *_ = dome.near(v); shell_(v + n * lift, f, n, kind)
            for loop in rings(f):
                p, n_ = even(v[loop]); w = unit(np.roll(p, -1, 0) - np.roll(p, 1, 0)); loop = p
                e = unit(np.cross(w, n_)); inside = v[f].mean(1)[np.argmin(np.linalg.norm(v[f].mean(1) - p[0], axis=1))]
                if e[0] @ (inside - p[0]) > 0:
                    e = -e
                r = .0007; R = np.stack([p + n_ * (lift + .00002) - e * .0004, p + n_ * (lift - r * .3) + e * r * .7, p + n_ * (lift - r) + e * r, p + e * r * 1.1 - n_ * .0006]); Q = np.stack([n_, unit(n_ + e), e, e])
                q = R.reshape(-1, 3); g = grid(4, len(loop), False, True)
                if (np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]) * Q.reshape(-1, 3)[g[:, 0]]).sum() < 0:
                    g = g[:, ::-1]
                shell_(q, g, Q.reshape(-1, 3), kind)
                if trim and len(loop) > 12:
                    self.tube('shell', self.head(p + n_ * (lift + trim[1]) + e * trim[2]), trim[0], W, True, 6); b = self.parts['shell'][-1]; b['c'][:] = [0, .6, 1, 0]; b['r'] = np.repeat(p - E, 6, 0)
            return v, f
        piece(lambda p: np.minimum(strip(p), -holes(p) - .0004), make['lift'], .2, make['line'])
        # The floor of the windows lies on the shell, and a fine frame runs round each. The shader hangs the grille in them.
        v, f = cut(fine_.copy(), Gf, lambda p: holes(p) + .0014); v, f = compact(v, f); _, n, *_ = dome.near(v); shell_(v + n * .0003, f, n, .4)
        for w in make['windows'][:make['framed']]:
            v, f = cut(fine_.copy(), Gf, lambda p: bar(p, *w)); v, f = compact(v, f); _, n, *_ = dome.near(v)
            for loop in rings(f):
                p, n_ = even(v[loop]); self.tube('shell', self.head(p + n_ * (make['lift'] + .0002)), .0009, W, True, 6); b = self.parts['shell'][-1]; b['c'][:] = [0, .6, 1, 0]; b['r'] = np.repeat(p - E, 6, 0)
        # Our own mark, a hoofprint in a small oval, on the strip above the intake and at the nape.
        for a, size in make['badges']:
            t = np.radians(a); o = np.array([[np.cos(t) * .11 + c[0], np.sin(t) * .11 + c[1], 0.]])
            for _ in range(4):
                o = dome.near(o)[0]; r = np.linalg.norm((o - c)[0, :2]); o = np.array([[np.cos(t) * r + c[0], np.sin(t) * r + c[1], 0.]])
            _, n, *_ = dome.near(o); n = n[0]; y = unit(np.cross([0, 0, 1.], n)); y = y * np.sign(y[1] + 1e-6); x = np.cross(y, n); th = np.linspace(0, 2 * np.pi, 28, endpoint=False); disc = np.stack([np.cos(th) * .82, np.sin(th)], 1) * size
            R = np.concatenate([[[0, 0]], disc * .5, disc * .92, disc, disc * 1.02]); H = np.r_[.0012, np.full(28, .0012), np.full(28, .0011), np.full(28, .0008), np.full(28, -.0006)] + make['lift']
            q = o + R[:, :1] * x + R[:, 1:] * y; q = dome.near(q)[0] + n * H[:, None]; g = [[0, 1 + i, 1 + (i + 1) % 28] for i in range(28)] + [t_ for j in range(3) for i in range(28) for t_ in ([1 + j * 28 + i, 1 + (j + 1) * 28 + i, 1 + (j + 1) * 28 + (i + 1) % 28], [1 + j * 28 + i, 1 + (j + 1) * 28 + (i + 1) % 28, 1 + j * 28 + (i + 1) % 28])]; g = np.array(g)
            if np.cross(q[g[0, 1]] - q[g[0, 0]], q[g[0, 2]] - q[g[0, 0]]) @ n < 0:
                g = g[:, ::-1]
            shell_(q, g, np.r_[np.tile(n, (57, 1)), unit(n + (disc @ np.stack([x, y])) / size), disc @ np.stack([x, y])], .8, R / size)
        # Rolled edge, then the lining seen from below.
        r0 = P[0]; out = unit((r0 - c) * [1, 0, 1])
        put('trim', np.stack([r0 + out * .0006 + [0, .0006, 0], r0 + out * .0020 - [0, .0012, 0], r0 + out * .0019 - [0, .0030, 0], r0 + out * .0006 - [0, .0044, 0], r0 - out * .0028 - [0, .0044, 0], r0 - out * .0055 - [0, .001, 0]]))
        put('lining', np.stack([r0 - out * .0045 - [0, .003, 0], r0 - out * .016 + [0, .004, 0], r0 * [1, 1, .55] + [0, .03, 0] - out * .02, np.repeat(c[None] + [0, .06, 0], nphi + 1, 0)]), cent=c + [0, .3, 0])
        # Peak: slim, runs out along the temples and dips there.
        reach, span = make['peak']
        s = np.linspace(-1, 1, 73); an = s * span; base = np.stack([np.interp(an % (2 * np.pi), ph, r0[:, i]) for i in range(3)], 1)
        ext = .0012 + reach * np.cos(np.clip(s, -1, 1) * np.pi / 2) ** make['full']
        d = unit(np.stack([np.cos(an * .70), 0 * an, np.sin(an * .70)], 1))
        q = np.linspace(0, 1, 12)[:, None, None]
        slope = -.003 * q - .013 * q ** 1.7
        T = base[None] + d[None] * ext[None, :, None] * q + np.array([0, 1., 0]) * (slope * (ext / reach)[None, :, None] - make['dip'] * (abs(s) ** 2.2 * np.clip(ext / reach * 2.2, 0, 1))[None, :, None] * q)
        T = T + [0, .0009, 0]; thick = (.0011 + .0017 * (1 - q)) * np.clip(ext / reach * 3, .35, 1)[None, :, None]
        edge = np.concatenate([T, T[-1:] + d * .0011 - [0, .0007, 0], T[-1:] + d * .0010 - [0, .0019, 0], T[-1:] - [0, .0027, 0], (T - [0, 1., 0] * (thick + .0012))[::-1]]); nq = len(edge)
        far = q[:, 0, 0]; side = np.r_[np.zeros(14), np.ones(nq - 14)]
        put('shell', edge, uv=np.stack([edge[..., 2], edge[..., 0]], -1).reshape(-1, 2), col=np.concatenate([np.clip(np.r_[1 - far, 0, 0, 0, 1 - far[::-1]][:, None] * ext[None] / .1, 0, 1)[..., None], side[:, None, None] * np.ones((1, 73, 1)), np.ones((nq, 73, 2))], -1).reshape(-1, 4), cent=T.mean((0, 1)) - [0, .002, 0])
        self.hat_rim = (ph, r0); self.harness(c, r0, ph, W)

    def harness(self, c, rim, ph, W):
        S = self.head_rest; E = (self.E[0] + self.E[1]) / 2
        J = self.J; jaw = J('jaw') if 'joint-jaw' in self.lib.cubes else E - [.02, .08, 0]
        chin = S.v[(abs(S.v[:, 2]) < .004) & (S.v[:, 0] > E[0] - .02) & (S.v[:, 1] > E[1] - .150)]; low = chin[np.argmin(chin[:, 1] - .75 * chin[:, 0])]
        # Under the jaw, a third of the way from throat to chin.
        ear = S.v[np.argmax(S.v[:, 2] * (abs(S.v[:, 1] - E[1]) < .05))]
        def lay(pts, n=40, lift=.0006, soft=1.2):
            p = spline(pts, n)
            for _ in range(30):
                c_, n_, d, *_ = S.near(p); p = np.where((d < lift)[:, None], c_ + n_ * lift, p)
                p[1:-1] += .5 * ((p[2:] + p[:-2]) / 2 - p[1:-1])
            from scipy.ndimage import gaussian_filter1d
            c_, n_, d, *_ = S.near(p); p = gaussian_filter1d(np.where((d < lift)[:, None], c_ + n_ * lift, p), soft, axis=0, mode='nearest'); return p, S.near(p)[1]
        at = lambda a: np.array([np.interp(a % (2 * np.pi), ph, rim[:, i]) for i in range(3)])
        import trimesh
        up_ = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(S.v, S.f, process=False)); chins = []
        def under(x, z):
            loc, *_ = up_.intersects_location(np.array([[x, E[1] - .3, z]]), np.array([[0, 1., 0]]), multiple_hits=True); return loc[np.argmin(abs(loc[:, 1] - low[1] - .002))] - [0, .0008, 0]
        for k in (-1, 1):
            # In front of the ear, behind it, and together just below the lobe.
            def skin(x, y):
                c_, n_, *_ = S.near(np.array([[ear[0] + x, E[1] + y, k * (abs(ear[2]) - .018)]])); return (c_ + n_ * .0006)[0]
            join, fore, aft, low_ = skin(.027, -.060), skin(.0415, -.012), skin(-.0150, -.021), skin(.003, -.050)
            tucked = lambda a: at(a) + unit((c - at(a)) * [1, 0, 1]) * .0075 + [0, .001, 0]; f0, b0 = tucked(k * .98), tucked(k * 2.15)
            chinp = under(low[0] - .017, k * .016)
            for pts, wd in (([f0, fore, join], .0125), ([b0, aft, low_, join], .0125), ([join, (join + chinp) / 2 + [0, -.004, k * .006], chinp, under(low[0] - .017, 0.)], .0150)):
                p, n_ = lay(pts, soft=2.4 if pts[1] is aft else 1.2); chins.append(p); self.band('strap', self.head(p), wd, .0017, W, self.head(np.array([[E[0] - .07, E[1] - .03, 0]]))[0])
            # Slider where the three meet.
            p, n_ = lay([join + [0, .008, 0], join, join - [0, .008, 0]], 5, .0034); t = np.linspace(0, 2 * np.pi, 20, endpoint=False)
            x, y = unit(np.cross(n_[2], [0, 1., 0])), None; y = np.cross(n_[2], x); ri = p[2] + .0095 * np.sign(np.cos(t))[:, None] * abs(np.cos(t))[:, None] ** .5 * x + .0085 * np.sign(np.sin(t))[:, None] * abs(np.sin(t))[:, None] ** .5 * y
            self.tube('plastic', self.head(ri + n_[2] * .001), .0021, W, True, 8)
        # The cradle that holds the skull from behind, and the dial over the hair that draws it tight.
        back = S.v[(abs(S.v[:, 2]) < .006) & (abs(S.v[:, 1] - E[1] + .012) < .004)]; b0 = np.array([back[:, 0].min(), E[1] - .0125, 0]); b0 = S.near(b0[None])[0][0]
        side = [np.array([at(k * 2.52)[0] + .008, at(k * 2.52)[1] + .004, at(k * 2.52)[2] * .92]) for k in (-1, 1)]; mid = [S.near(np.array([[b0[0] * .70 + s_[0] * .30, E[1] - .010, s_[2] * .60]]))[0][0] for s_ in side]
        p, n_ = lay([side[0], mid[0], b0, mid[1], side[1]], 60, .0062); self.band('strap', self.head(p), .0118, .0018, W, self.head(np.array([[E[0] - .07, E[1] - .01, 0]]))[0])
        i = int(np.argmin(p[:, 0])); o, w = p[i] * [1, 1, 0], unit(n_[i] * [1, 1, 0]); y = unit(np.cross([0, 0, 1.], w)); x = np.cross(y, w); t = np.linspace(0, 2 * np.pi, 56, endpoint=False); knurl = 1 + .035 * np.sign(np.sin(t * 14 + .4))
        rings_ = [(.0118, .0012, 0), (.0118, .0030, 0), (.0104, .0032, 0), (.0104, .0062, 1), (.0098, .0070, 1), (.0066, .0070, 0), (.0060, .0063, 0), (.0002, .0063, 0)]
        Q = np.stack([o + w * h + (np.cos(t) * r * (knurl if u else 1))[:, None] * x + (np.sin(t) * r * (knurl if u else 1))[:, None] * y for r, h, u in rings_]); q = Q.reshape(-1, 3); g = grid(len(rings_), 56, False, True)
        if (np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]) * (q[g[:, 0]] - o + w * .004)).sum() < 0:
            g = g[:, ::-1]
        # Every flank gets corners of its own, or the knob looks like soap.
        f = g.ravel(); fn = np.repeat(unit(np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]])), 3, 0); self.dial = o
        self.add('plastic', self.head(q[f]), np.arange(len(f)).reshape(-1, 3), np.tile(W, (len(f), 1)), n=fn @ self.mats['head'][:3, :3].T)
        # A padded sleeve around the strap where it carries the chin.
        P = np.vstack([chins[2], chins[5][-2::-1]]); P = P[abs(P[:, 2]) < .034]; z = P[:, 2] / .034
        self.band('strap', self.head(P), .0225, .0030, W, self.head(np.array([[E[0] - .07, E[1] - .03, 0]]))[0], np.clip(1 - z ** 6, .30, 1) ** .5)

    def hair(self):
        """Hair drawn back under the helmet, and a netted bun for those who wear one."""
        import trimesh
        S = self.head_rest; E = (self.E[0] + self.E[1]) / 2; v, f = S.v, S.f; r = v - E
        ear = v[np.argmax(v[:, 2] * (abs(r[:, 1]) < .05))] - E
        W = self.only(1, Head=1.)[0]
        long = self.female
        # The hairline from the side, in metres from the back of the ear and
        # from eye level: temple, sideburn, over the ear, behind it, nape.
        line = [(.13, .082), (.100, .072), (.080, .056), (.064, .037), (.052, .022), (.043, .009), (.0365, -.005), (.0325, -.019), (.0290, -.018), (.0280, -.005), (.0245, .0040), (.015, .0052),
                (.005, .0040), (-.002, -.0030), (-.0058, -.012), (-.0076, -.022), (-.0092, -.034), (-.013, -.046), (-.023, -.055), (-.038, -.062), (-.058, -.067), (-.12, -.069)]
        if long:
            line = [(x, y + .010 * np.exp(-((x - .031) / .005) ** 2)) for x, y in line]
        else:
            line = [(x, y - .012 * np.exp(-((x - .031) / .006) ** 2)) for x, y in line]
        H = spline(np.c_[np.array(line), np.zeros(len(line))], 400)[:, :2]
        def off(p):
            """Distance to the hairline, positive under the hair."""
            q = np.c_[p[:, 0] - E[0] - ear[0], p[:, 1] - E[1]]; a, b = H[:-1], H[1:]; d = b - a; best = np.full(len(q), 9.); side = np.zeros(len(q))
            for i in range(len(a)):
                t = np.clip(((q - a[i]) @ d[i]) / (d[i] @ d[i]), 0, 1); g = q - a[i] - t[:, None] * d[i]; l = np.hypot(*g.T); k = l < best
                side[k] = np.sign(d[i][0] * g[k, 1] - d[i][1] * g[k, 0]); best[k] = l[k]
            # The ear itself carries none: it begins where the skin leaves the side of the skull.
            z = abs(p[:, 2]); at = (q[:, 0] > -.007) & (q[:, 0] < .034) & (q[:, 1] < .012) & (q[:, 1] > -.07) & (z > .05)
            return np.where(at, np.minimum(-side * best, .0024 + flank(q[:, 0]) - z), -side * best)
        a_ = (r[:, 1] > .013) & (r[:, 1] < .021) & (r[:, 2] > .05); flank = np.poly1d(np.polyfit((v[:, 0] - E[0] - ear[0])[a_ & (abs(v[:, 0] - E[0] - ear[0]) < .04)], r[a_ & (abs(v[:, 0] - E[0] - ear[0]) < .04), 2], 2))
        near = (r[:, 1] < .078) & (r[:, 1] > -.09)                       # the shell hides the crown
        part, = self.parts['skin']; part['line'] = off(part['r'] + E)
        p, g = compact(v, f[near[f].all(1)]); p, g = trimesh.remesh.subdivide(p, g)
        p, g = cut(np.asarray(p), np.asarray(g), off); d = np.clip(off(p), 0, 1); c0, n, *_ = S.near(p)
        # The ears stand off the skull and stay clear of the hair.
        thick = (.0050 * ramp(d, 0, .014) if long else .0030 * ramp(d, .002, .034)) + .0004
        a_ = np.arctan2(p[:, 2], p[:, 1] - E[1] + .07); lock = .5 + .28 * np.sin(a_ * 31 + 3 * np.sin(a_ * 9)) + .22 * np.sin(a_ * 67 + 1.3)
        # The strap presses the hair flat.
        from scipy.spatial import cKDTree
        bands = cKDTree(np.vstack([(b['p'] - self.mats['head'][:3, 3]) @ self.mats['head'][:3, :3] for b in self.parts['strap']])); swell = thick * (.93 + .14 * lock); gap = bands.query(p + n * swell[:, None])[0]
        swell = np.maximum(swell - .0036 * (1 - ramp(gap, .0050, .0120)), .0010); p = p + n * swell[:, None]; q = p - E
        tail = np.array([ear[0] - .070, -.061, 0]) if long else np.array([ear[0] - .066, -.075, 0])
        # Combed towards the bun: u across the strands, v along them.
        t = q - tail; L = np.linalg.norm(t, axis=1); a = np.arctan2(t[:, 2], t[:, 1] + .02)
        self.add('hair', self.head(p), g, np.tile(W, (len(p), 1)), np.stack([a * 24 / (2 * np.pi), .05 + L * .8], 1), q, np.stack([lock, ramp(d, .0015, .0075) if long else ramp(d, -.002, .019) ** (.45 if LOOKS[self.F.spec['name']].get('beard') else .8), np.ones(len(p)), np.zeros(len(p))], 1))
        self.locks(Surface(p, g), S, bands, off, E, ear, tail, W, long); self.wisps(Surface(p, g), S, bands, off, H, E, ear, tail, long)
        if LOOKS[self.F.spec['name']].get('beard'):
            self.beard(E, bands)
        if not long:
            return
        if LOOKS[self.F.spec['name']].get('plait'):
            self.plait(E, tail); self.curls(Surface(p, g), S, bands, off, H, E, ear, tail)
        else:
            self.knot(E, tail, W)

    def beard(self, E, bands):
        """A full beard kept short: single hairs that lie down over the cheek, away from the mouth, and
        forward under the chin. skin.py colours the ground between them."""
        from skin import whiskers
        rng = np.random.default_rng(71); S = self.head_rest; v, f = S.v, S.f; r = v - E; part, = self.parts['skin']; lips = part['r'][(part['lip'] > .6)] * 1000
        k = ((r[f][:, :, 1] < .0) & (r[f][:, :, 1] > -.15) & (r[f][:, :, 0] > -.09)).all(1); f = f[k]; n = LOOKS[self.F.spec['name']]['beard']
        area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1); i = rng.choice(len(f), 90000, p=area / area.sum()); u = rng.random((len(i), 2)); u[u.sum(1) > 1] = 1 - u[u.sum(1) > 1]
        p = v[f[i, 0]] + (v[f[i, 1]] - v[f[i, 0]]) * u[:, :1] + (v[f[i, 2]] - v[f[i, 0]]) * u[:, 1:]; q = (p - E) * 1000; w_ = part['r'] * 1000; low = w_[(abs(w_[:, 2]) < 14) & (w_[:, 0] > lips[:, 0].max() - 25)][:, 1].min(); much = whiskers(q, lips, low)
        k = (rng.random(len(p)) < .06 * (much > .02) + .94 * much ** 1.15) & (bands.query(p)[0] > .0045); p, q, much = p[k][:n], q[k][:n], much[k][:n]; n = len(p); mouth = lips.mean(0); side = np.sign(q[:, 2]); a = abs(q[:, 2])
        upper = (q[:, 1] > mouth[1]) & (a < np.ptp(lips[:, 2]) / 2 + 4); under = q[:, 1] < lips[:, 1].min() - 24
        go = np.stack([np.where(under, .55, .10), np.full(n, -1.), side * np.where(upper, .75, np.where(a < 14, .10, -.05))], 1) + rng.normal(0, .20, (n, 3)); long = np.where(upper, .0058, np.where(q[:, 1] < mouth[1] - 12, .0085, .0062)) * rng.uniform(.55, 1.2, n) * (.42 + .58 * much)
        K = 4; x, nn, *_ = S.near(p); path = [x]; rise = rng.uniform(.26, .62, n)[:, None]
        for i in range(1, K):
            d = go - nn * (go * nn).sum(1, keepdims=True); d = unit(unit(d) + nn * rise * (1 - .45 * i / K)); x = path[-1] + d * (long / (K - 1))[:, None]; c_, nn, l, *_ = S.near(x); x = x + nn * np.clip(.0004 - l, 0, .003)[:, None]; path.append(x)
        print('beard', n); self.hairs(np.stack(path, 1), np.full(n, .000062) * rng.uniform(.7, 1.4, n), .3, [('Head', n)], rng.random(n))

    def plait(self, E, tail):
        """One short plait of three strands, tied off with a yellow band. It hangs from the head and lies on the back."""
        v = self.head_rest.v; v = v[(abs(v[:, 2]) < .012) & (abs(v[:, 1] - E[1] - tail[1] - .004) < .006)]
        p = self.head(np.array([[v[:, 0].min() + .002, E[1] + tail[1] + .004, 0.]]))[0]; rows, fat, L, n = [p], .0168, .150, 96; d = np.array([-.80, -.55, 0.])
        for i in range(1, n):
            # It leaves the head backwards, then its weight takes it down on to the collar and the coat.
            t = i / (n - 1); d = unit(d * .86 + .14 * np.array([-.10, -1., .16 * t])); q = rows[-1] + d * L / (n - 1); r = fat * (1 - .35 * t)
            for S_ in (self.now, self.coat_now):
                c, m, l, *_ = S_.near(q[None]); q = q + m[0] * max(0., r * (.90 if t > .10 else .2) + .001 - l[0]) if np.linalg.norm(q - c[0]) < .06 else q
            rows.append(q)
        way = np.array(rows)
        for _ in range(12):
            way[1:-1] += .5 * ((way[2:] + way[:-2]) / 2 - way[1:-1])
        g = unit(np.gradient(way, axis=0)); out = unit(np.array([[-1., .25, 0]]) - g * (g @ np.array([-1., .25, 0]))[:, None]); side = np.cross(g, out); s = along(way); t = s / s[-1]
        # Head at the top, the back at the end: the rope bends when he turns his head.
        hang = ramp(t, .15, .95)[:, None]; W = self.only(1, Head=1.) * (1 - hang) + self.only(1, Thorax=1.) * hang
        size = fat * (.80 + .20 * ramp(t, 0, .16)) * (1 - .42 * ramp(t, .35, .90)); m = 14; T = np.linspace(0, 2 * np.pi, m + 1); end = .84; turns = 2 * np.pi * 3.4
        for j in range(3):
            # Three strands weave: across once while they go in and out twice. Each is thickest where it lies on top.
            a = t * turns / 1. + j * 2 * np.pi / 3; keep = t <= end + .02; x = np.sin(a) * size * .56; z = np.sin(2 * a) * size * .30
            c = way + side * x[:, None] + out * z[:, None]; h = unit(np.gradient(c, axis=0)); o_ = unit(out - h * (out * h).sum(1)[:, None]); s_ = np.cross(h, o_); rad = size * .50 * (1 - .10 * np.cos(2 * a)) * np.where(keep, 1, 0)
            fine = 1 + .05 * np.sin(T[None] * 7 + s[:, None] * 260 + j) + .035 * np.sin(T[None] * 11 - s[:, None] * 170)
            P = c[:, None] + s_[:, None] * (np.cos(T)[None] * rad[:, None] * 1.12 * fine)[..., None] + o_[:, None] * (np.sin(T)[None] * rad[:, None] * .86 * fine)[..., None]; i = np.flatnonzero(keep); P = P[i]; q = P.reshape(-1, 3); f = grid(len(i), m + 1); mid = np.repeat(c[i], m + 1, 0)
            if (np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]) * (q[f[:, 0]] - mid[f[:, 0]])).sum() < 0:
                f = f[:, ::-1]
            tone = .30 + .44 * ramp(np.sin(T)[None] + .5 * np.sin(2 * a[i])[:, None], -.8, 1.3); u = T[None] / (2 * np.pi)
            self.add('hair', q, f, np.repeat(W[i], m + 1, 0), np.stack([(u * 4 + s[i][:, None] * 26).ravel(), np.repeat(.10 + s[i][:, None] * 1.1, m + 1, 1).ravel()], -1), (q - self.mats['head'][:3, 3]) @ self.mats['head'][:3, :3] - E, np.stack([tone.ravel(), np.ones(len(q)), np.ones(len(q)), np.zeros(len(q))], 1))
        # The band, wound three times, and the tuft that it holds together.
        i = int(np.argmin(abs(t - end))); o, h = way[i], g[i]
        for j in range(3):
            a = np.linspace(0, 2 * np.pi, 22, endpoint=False); r = size[i] * .66; q = o + h * (j - 1) * .0046 + np.cos(a)[:, None] * side[i] * r * 1.08 + np.sin(a)[:, None] * out[i] * r + h * (.0012 * np.sin(a + j))[:, None]; self.tube('tie', q, .0034, W[i], True, 8)
        rng = np.random.default_rng(19); n = 130; root = o + h * .002; a = rng.random(n) * 2 * np.pi; r = np.sqrt(rng.random(n)) * size[i] * .62; x = root + side[i] * (np.cos(a) * r)[:, None] + out[i] * (np.sin(a) * r)[:, None]; K = 9; path = [x]; c0, c1 = rng.random(n) * 6.28, rng.uniform(5., 9., n); long = rng.uniform(.020, .040, n)
        for k in range(1, K):
            t_ = k / (K - 1); d = h + side[i] * (np.cos(a) * .35 + .9 * np.cos(c0 + t_ * c1))[:, None] * .75 + out[i] * (np.sin(a) * .30 + .9 * np.sin(c0 + t_ * c1))[:, None] * .75 + np.array([0, -.3, 0]); x = path[-1] + unit(d) * (long / (K - 1))[:, None]
            c, nn, l, *_ = self.coat_now.near(x); x = x + nn * np.clip(.0010 - l, 0, .02)[:, None] * (np.linalg.norm(x - c, axis=1) < .02)[:, None]; path.append(x)
        P = np.stack(path, 1); back = lambda q: (q - self.mats['head'][:3, 3]) @ self.mats['head'][:3, :3]; self.hairs(back(P.reshape(-1, 3)).reshape(P.shape), np.full(n, .00011) * rng.uniform(.7, 1.3, n), .5, [('Thorax', n)], rng.random(n)); print('plait ends at', way[-1].round(3))

    def curls(self, shell_, skull, bands, off, H, E, ear, tail):
        """What the plait never holds: corkscrews before and behind the ear and at the nape, and a halo of frizz."""
        rng = np.random.default_rng(47); many = LOOKS[self.F.spec['name']]['curls']; K = 17; rows, wide, tone = [], [], []
        for j in range(many):
            k = 1 if j % 2 else -1; at = ((.040, .012), (.047, .024), (.058, .040), (.036, .002), (-.014, -.040), (-.034, -.054), (-.050, -.060), (-.020, -.030))[(j // 2) % 8]
            z = k * (abs(ear[2]) - .018) * (rng.uniform(0, .9) if at[0] < -.02 else 1.); x = np.array([[at[0] + ear[0] + E[0] + rng.normal(0, .0035), at[1] + E[1] + rng.normal(0, .004), z]]); x, nn, *_ = skull.near(x)
            long = rng.uniform(.036, .066) if at[0] > 0 else rng.uniform(.026, .050); r = rng.uniform(.0030, .0050); wound = rng.uniform(1.8, 2.9) * 2 * np.pi * (1 if rng.random() < .5 else -1); c0 = rng.random() * 6.28; c = [x[0] + nn[0] * .001]; d = unit(nn[0] * .9 + np.array([-.35, -.4, 0]))
            for i in range(1, K):
                d = unit(d * .66 + .34 * np.array([-.12, -1.1, 0])); q = c[-1] + d * long / (K - 1)
                for S_ in (skull, shell_):
                    b, m, l, *_ = S_.near(q[None]); q = q + m[0] * max(0., r * .9 + .0006 - l[0]) if np.linalg.norm(q - b[0]) < .02 else q
                c.append(q)
            c = np.array(c); g = unit(np.gradient(c, axis=0)); o = unit(nn[0] - g * (g @ nn[0])[:, None]); s = np.cross(g, o); t = np.linspace(0, 1, K); h = int(rng.integers(20, 30)); a = c0 + wound * t
            for q in range(h):
                # Four thick strands give the curl its body, the others its loose edge.
                body = q < 4; e = rng.normal(0, .16 if body else .34); R = r * np.clip(t * 5, 0, 1) * (1 + (.08 if body else .24) * rng.normal()) * (1 - .25 * t); lay = g * (rng.normal(0, .0004 if body else .0009) * np.clip(t * 4, 0, 1))[:, None]
                rows.append(c + lay + o * (np.cos(a + e) * R)[:, None] + s * (np.sin(a + e) * R)[:, None] + rng.normal(0, .0002, 3)); wide.append((.00042 if body else .00012) * rng.uniform(.75, 1.25)); tone.append(rng.random() * (.45 if body else 1.))
        path = np.array(rows); keep = bands.query(path.reshape(-1, 3))[0].reshape(len(path), K).min(1) > .0022; path = path[keep]; print('curls', len(path)); self.hairs(path, np.array(wide)[keep], .6, [('Head', len(path))], np.array(tone)[keep])
        # The halo: short crinkled hairs along the whole hairline.
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(H, axis=0), axis=1))]; n = 620; at = np.stack([np.interp(rng.uniform(.10, .235, n), s, H[:, i]) for i in (0, 1)], 1) + rng.normal(0, .0025, (n, 2)); k = np.where(rng.random(n) < .5, -1, 1); z = k * (abs(ear[2]) - .018); nape = at[:, 0] < -.030; z = np.where(nape, z * rng.random(n), z)
        x, nn, *_ = skull.near(np.c_[at[:, 0] + ear[0] + E[0], at[:, 1] + E[1], z]); on = off(x) > .0005; b, *_ = shell_.near(x); x = np.where(on[:, None], b, x); path = [x + nn * .0002]; d = unit(nn * .8 + np.array([-.45, -.35, 0]) + rng.normal(0, .35, (n, 3))); K = 7; long = rng.uniform(.007, .019, n)
        for i in range(1, K):
            d = unit(d + rng.normal(0, .55, (n, 3)) + np.array([0, -.12, 0])); x = path[-1] + d * (long / (K - 1))[:, None]
            for S_ in (skull, shell_):
                c_, m, l, *_ = S_.near(x); x = np.where((np.linalg.norm(x - c_, axis=1) < .02)[:, None], x + m * np.clip(.0004 + .0002 * i - l, 0, .02)[:, None], x)
            path.append(x)
        path = np.stack(path, 1); keep = bands.query(path.reshape(-1, 3))[0].reshape(n, K).min(1) > .0040; path = path[keep]; self.hairs(path, np.full(len(path), .000052) * rng.uniform(.7, 1.3, len(path)), .62, [('Head', len(path))], rng.random(len(path)))

    def knot(self, E, tail, W):
        """A low knot: two strands twisted into a rope, laid round once and a half and tucked in, with a net over it."""
        v = self.head_rest.v; v = v[(abs(v[:, 2]) < .012) & (abs(v[:, 1] - E[1] - tail[1] - .004) < .006)]
        c = np.array([v[:, 0].min() - E[0] - .0125, tail[1], 0]); n, m = 110, 20; t = np.linspace(0, 1, n); a = np.radians(215) - t * 2 * np.pi * 1.36
        r = .0185 * (1 - ramp(t, .55, 1.) * .80); out = .003 + .0050 * ramp(t, .50, .95)            # it climbs over its own beginning
        way = np.stack([-out - .0020 * np.sin(np.pi * t), np.sin(a) * r * .90, np.cos(a) * r * 1.12], 1); g = unit(np.gradient(way, axis=0)); up = unit(np.array([-1., 0, 0]) - g * -g[:, :1]); side = np.cross(g, up)
        thick = .0152 * (.62 + .38 * ramp(t, 0, .10)) * (1 - .46 * ramp(t, .66, 1.)); T = np.linspace(0, 2 * np.pi, m + 1); turn = t * 15.; s = along(way)
        # Two strands: the outline of the rope is a figure of eight that turns, softened by the net.
        lobe = np.maximum(np.abs(np.cos(T[None] - turn[:, None])), .0) ** .8; fine = .020 * np.sin(T[None] * 9 + 5 * np.sin(s[:, None] * 90)) + .016 * np.sin(T[None] * 17 - s[:, None] * 260)
        rad = thick[:, None] * (.86 + .15 * lobe + .7 * fine); x, y = np.cos(T[None]) * rad * .86, np.sin(T[None]) * rad
        P = c + way[:, None] + up[:, None] * x[..., None] + side[:, None] * y[..., None]; q = P.reshape(-1, 3); f = grid(n, m + 1); mid = np.repeat(c + way, m + 1, 0)
        if (np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]) * (q[f[:, 0]] - mid[f[:, 0]])).sum() < 0:
            f = f[:, ::-1]
        # The hairs run round the rope at a slant. Where the strands meet it is dark.
        u = (T[None] - turn[:, None]) / (2 * np.pi); tone = .34 + .34 * lobe + .10 * np.sin(T[None] * 5 + s[:, None] * 40)
        self.add('hair', self.head(q + E), f, np.tile(W, (len(q), 1)), np.stack([(u * 7 + s[:, None] * 34).ravel(), (.10 + .5 * np.repeat(t[:, None], m + 1, 1)).ravel()], -1), q, np.stack([tone.ravel(), np.ones(len(q)), np.ones(len(q)), np.ones(len(q))], 1))
        # Under the rope lies a cushion of hair, or one looks through the ring.
        A, B = np.meshgrid(np.linspace(0, np.pi, 14), np.linspace(0, 2 * np.pi, 33), indexing='ij'); d = np.stack([-np.cos(A), np.sin(A) * np.sin(B), np.sin(A) * np.cos(B)], -1); p = (c + d * [.0150, .0250, .0305]).reshape(-1, 3); f = grid(14, 33)
        if (np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]) * (p[f[:, 0]] - c)).sum() < 0:
            f = f[:, ::-1]
        self.add('hair', self.head(p + E), f, np.tile(W, (len(p), 1)), np.stack([B.ravel() * 3, .2 + .1 * A.ravel()], -1), p, np.stack([np.full(len(p), .3), np.ones(len(p)), np.ones(len(p)), np.ones(len(p))], 1))

    def locks(self, shell_, skull, bands, off, E, ear, tail, W, long):
        """Fine locks that leave the skin at the hairline and lie back over the shell."""
        from scipy.ndimage import map_coordinates
        from scipy.spatial import cKDTree
        rng = np.random.default_rng(11); lo, cell = np.array([-.19, -.10]), .0005
        gx, gy = np.meshgrid(np.arange(.34 / cell) * cell + lo[0], np.arange(.20 / cell) * cell + lo[1], indexing='ij')
        field = off(np.stack([gx.ravel() + E[0], gy.ravel() + E[1], 0 * gx.ravel()], 1)).reshape(gx.shape); sx, sy = np.gradient(field, cell)
        look = lambda a, p: map_coordinates(a, ((p[:, :2] - E[:2] - lo) / cell).T, order=1, mode='nearest')
        strap = bands
        middle, radii = np.array([ear[0] + .010, -.026]), np.array([.0205, .0345])
        def oval(p):
            q = (p[:, :2] - E[:2] - middle) / radii; l = np.linalg.norm(q, axis=1); n = q / radii; return l - 1, n / np.linalg.norm(n, axis=1, keepdims=True)
        # Roots, spread evenly over the skin row by row from the hairline in.
        v, f = skull.v, skull.f; r = v - E; f = f[((r[:, 1] < .080) & (r[:, 1] > -.090))[f].all(1)]
        area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1); pick = rng.choice(len(f), 260000, p=area / area.sum()); u = rng.random((len(pick), 2)); u[u.sum(1) > 1] = 1 - u[u.sum(1) > 1]
        pool = v[f[pick, 0]] + (v[f[pick, 1]] - v[f[pick, 0]]) * u[:, :1] + (v[f[pick, 2]] - v[f[pick, 0]]) * u[:, 1:]; d = look(field, pool); o_, _ = oval(pool); clear = o_ > .0
        rows = [(-.0024, 2.1, 1.), (.0004, 2.1, 1.), (.0040, 3., .85), (.0090, 4., .8), (.0160, 5.2, .8), (.0260, 6.5, .8), (.0380, 8., .8)] if long else [(-.0060, 2.0, .8), (-.0030, 1.5, .9), (.0002, 1.3, 1.), (.0035, 1.8, 1.), (.0080, 2.5, 1.), (.0140, 3.4, 1.), (.0220, 4., 1.)]
        roots, row = [], []
        for i, (start, gap, _) in enumerate(rows):
            q = pool[(abs(d - start) < .0013) & clear]; taken = np.zeros(len(q), bool); keep = []; t = cKDTree(q)
            for j in range(len(q)):
                if not taken[j]:
                    keep.append(j); taken[t.query_ball_point(q[j], gap * .001)] = True
            roots.append(q[keep]); row += [i] * len(keep)
        x = np.vstack(roots); row = np.array(row); N = len(x); start = np.array([r[0] for r in rows])[row]
        reach = rng.uniform(.036, .064, N) * np.array([r[2] for r in rows])[row] if long else rng.uniform(.009, .017, N) * np.where(start < .003, .55, 1)
        stray = rng.normal(0, .10 if long else .22, N); loose = rng.random(N) < np.where(start < .003, .07, .02); rise = np.where(loose, rng.uniform(.0010, .0026, N), rng.uniform(.0002, .0009, N))
        K = 9 if long else 5; sub = 3; path, nor = [], []
        for i in range((K - 1) * sub + 1):
            d = look(field, x); c1, n1, *_ = shell_.near(x); c2, n2, *_ = skull.near(x); on = (d > .0005)[:, None]; under, m = np.where(on, c1, c2), np.where(on, n1, n2); t = i / ((K - 1) * sub)
            if i % sub == 0:
                far = ramp(strap.query(under)[0], .0070, .0125)
                path.append(under + m * ((rise * np.sin(np.pi * np.minimum(1, .12 + t * np.where(loose, .72, .9))) + .0002) * far - .0016 * (1 - far))[:, None]); nor.append(m)
            g = np.stack([look(sx, x), look(sy, x)], 1); g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-6)
            if long:
                to = E + tail - x; to /= np.linalg.norm(to, axis=1, keepdims=True); to[:, 1] += .30 * np.clip((x[:, 0] - E[0] - ear[0] + .01) / .06, 0, 1); push = .9 * np.exp(-np.maximum(d, 0) / .0045)
            else:
                to = np.tile([-.75, -.62, 0.], (N, 1)); push = .25 * np.exp(-np.maximum(d, 0) / .003)
            to[:, :2] += g * push[:, None]
            # Hair parts around the ear and passes over its top.
            o_, e = oval(x); into = (to[:, :2] * e).sum(1); w = np.where((into < 0) | (o_ < .08), 1 - ramp(o_, .08, .55), 0)[:, None]
            to[:, :2] = to[:, :2] * (1 - w) + w * (np.c_[-e[:, 1], e[:, 0]] + e * np.clip(.16 - o_, 0, 1)[:, None] * 5)
            to -= m * (to * m).sum(1, keepdims=True); to = unit(to); to = unit(to + np.cross(m, to) * (stray * (1 - .5 * t))[:, None]); x = under + to * (reach / ((K - 1) * sub))[:, None]
        path, nor = np.stack(path, 1), np.stack(nor, 1); go = unit(np.gradient(path, axis=1).reshape(-1, 3)).reshape(path.shape); across = unit(np.cross(nor, go).reshape(-1, 3)).reshape(path.shape); t = np.linspace(0, 1, K)
        wide = (rng.uniform(.0022, .0040, N) * np.where(loose, .5, 1))[:, None] * (.62 + .38 * np.sin(np.pi * np.clip(.15 + .8 * t, 0, 1))) * (1. if long else np.where(start < .003, .30, .62)[:, None])
        P = np.stack([path - across * wide[..., None], path + across * wide[..., None]], 2).reshape(-1, 3); F = (grid(K, 2)[None] + np.arange(N)[:, None, None] * 2 * K).reshape(-1, 3)
        flat = np.repeat(nor, 2, 1).reshape(-1, 3); turn = (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) * flat[F[:, 0]]).sum(1) < 0; F[turn] = F[turn][:, ::-1]
        # One period of the strand picture spans 11 mm. Its pointed ends face
        # the hairline, so every hair starts by itself.
        u0 = rng.random(N)[:, None]; half = wide / .011; v = np.broadcast_to(1.0 - (.95 if long else .8) * t, half.shape); uv = np.stack([np.stack([u0 - half, v], -1), np.stack([u0 + half, v], -1)], 2).reshape(-1, 2)
        lean = flat + np.stack([-across, across], 2).reshape(-1, 3) * .25; tone = np.repeat(np.clip(.5 + rng.normal(0, .2, N), 0, 1), 2 * K); first = np.where(start < .003, .30, .86)[:, None]; on = np.repeat(first + (1 - first) * t[None], 2, 1).ravel(); print('locks', N)
        self.add('locks', self.head(P), F, np.tile(W, (len(P), 1)), uv, P - E, np.stack([tone, on, np.ones(len(P)), np.zeros(len(P))], 1), n=unit(lean) @ self.mats['head'][:3, :3].T)

    def wisps(self, shell_, skull, bands, off, H, E, ear, tail, long):
        """Single fine hairs along the hairline, and what has come loose: no hairline is ever clean."""
        rng = np.random.default_rng(31 + ord(self.F.spec['name'][3])); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(H, axis=0), axis=1))]
        for k in (-1, 1):
            n = 560 if long else 760; at = np.stack([np.interp(rng.uniform(.113, .262, n), s, H[:, i]) for i in (0, 1)], 1)
            # Cut short, the hair thins out over a finger's breadth. There is no line.
            at += rng.normal(0, .0016, (n, 2)); over = (at[:, 0] > -.004) & (at[:, 0] < .034); at[over, 1] -= rng.uniform(0, .0062 if long else .0040, int(over.sum()))
            back = at[:, 0] < -.006; at[back, 1] -= (rng.random(int(back.sum())) ** 2.2) * (.0035 if long else .0085); x = np.c_[at[:, 0] + ear[0] + E[0], at[:, 1] + E[1], np.full(n, k * (abs(ear[2]) - .018))]
            # The nape is broad: spread them round it to the middle of the neck.
            round_ = back & (at[:, 0] < -.030); x[round_, 2] = k * rng.uniform(0, abs(ear[2]) - .018, int(round_.sum()))
            x = skull.near(x)[0]; to = unit(E + tail - x) if long else np.tile(unit(np.array([[-.45, -.86, 0.]])), (n, 1)); down = back & (rng.random(n) < (.20 if long else .9)); to = np.where(down[:, None], unit(np.stack([np.where(back, -.25, -.30), np.full(n, -1.), 0 * at[:, 0]], 1)), to)
            to = unit(to + rng.normal(0, .22 if long else .15, (n, 3))); bend = rng.normal(0, .55, n); long_ = rng.uniform(.006, .016, n) * (1.2 if long else .42); lift = rng.uniform(.0002, .0011, n)
            K = 5; path = []
            for i in range(K):
                t = i / (K - 1); d = off(x); c1, n1, *_ = shell_.near(x); c2, n2, *_ = skull.near(x); on = (d > .0005)[:, None]; base, nn = np.where(on, c1, c2), np.where(on, n1, n2)
                path.append(base + nn * (.0002 + lift * np.sin(np.pi * min(1., .08 + t * .8)))[:, None]); to = to - nn * (to * nn).sum(1, keepdims=True); to = unit(to + np.cross(nn, to) * (bend / K)[:, None]); x = base + to * (long_ / (K - 1))[:, None]
            path = np.stack(path, 1); keep = bands.query(path.reshape(-1, 3))[0].reshape(n, K).min(1) > .0055; path = path[keep]; q = len(path)
            self.hairs(path, np.full(q, .000032) * rng.uniform(.7, 1.3, q), .5, [('Head', q)], rng.random(q))
            if not long:
                continue
            # Tendrils of three to nine hairs that the net has lost: in front of the ear, behind it and at the nape. They hang, and the shader lets them swing.
            roots, size = [], []
            # Curly hair has none of these: curls() gives it its own.
            for place, many in () if LOOKS[self.F.spec['name']].get('curls') else (((.034, .012), 4), ((.040, .020), 3), ((-.012, -.040), 3), ((-.030, -.052), 4), ((-.052, -.060), 5)):
                for _ in range(many):
                    w = rng.normal(0, .0035, 2); z = k * (abs(ear[2]) - .018) * (rng.uniform(.0, .85) if place[0] < -.02 else 1.); h = int(rng.integers(2, 8)); L_ = rng.uniform(.030, .062) * (1 if place[0] > 0 else .85); b = rng.normal(0, 1.); g_ = rng.normal(0, .16, 3)
                    roots.append(np.c_[place[0] + w[0] + ear[0] + E[0] + rng.normal(0, .0011, h), place[1] + w[1] + E[1] + rng.normal(0, .0011, h), np.full(h, z) + rng.normal(0, .0011, h)]); size.append(np.c_[np.full(h, L_) * rng.uniform(.62, 1.1, h), np.full(h, b) + rng.normal(0, .28, h), np.tile(g_, (h, 1)) + rng.normal(0, .045, (h, 3))])
            if not roots:
                continue
            x, u = np.vstack(roots), np.vstack(size); x, nn, *_ = skull.near(x); n = len(x); on = off(x) > .0005; a_, b_, *_ = shell_.near(x); x = np.where(on[:, None], a_, x); K = 9; path = [x + nn * .0003]; to = unit(nn * .75 + np.array([[-.35, -.6, 0]]) + u[:, 2:5])
            for i in range(1, K):
                # It leaves the head, bows and falls. Where it meets neck or hair it lies on them.
                t = i / (K - 1); curl = np.stack([np.cos(t * 5 + u[:, 1] * 3), 0 * t * u[:, 1], np.sin(t * 5 + u[:, 1] * 3)], 1) * .22 * u[:, 1:2]
                to = unit(to * (1 - .34) + .34 * (np.array([[0, -1.25, 0]]) + curl)); x = path[-1] + to * (u[:, 0] / (K - 1))[:, None]
                for S_ in (skull, shell_):
                    c_, n_, d, *_ = S_.near(x); x = np.where((np.linalg.norm(x - c_, axis=1) < .02)[:, None], x + n_ * np.clip(.0007 + .0006 * i - d, 0, .02)[:, None], x)
                path.append(x)
            path = np.stack(path, 1); keep = bands.query(path.reshape(-1, 3))[0].reshape(n, K).min(1) > .0030; path = path[keep]; q = len(path); print('loose hairs', q)
            self.hairs(path, np.full(q, .000050) * rng.uniform(.7, 1.3, q), .6, [('Head', q)], rng.random(q))

    def brim(self):
        """How high the eye sees under the peak: a height over the bearing from the nose outwards."""
        import trimesh
        a = [b for m in ('shell', 'trim', 'lining') for b in self.parts[m]]; o = np.cumsum([0] + [len(b['p']) for b in a]); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(np.vstack([b['p'] for b in a]), np.vstack([b['f'] + i for b, i in zip(a, o)]), process=False))
        az, el = np.linspace(-.9, .9, 13), np.linspace(-.6, 1.4, 400); M = self.mats['head'][:3, :3]; got = []
        for S, k in (('L', -1), ('R', 1)):
            A, B = np.meshgrid(az, el, indexing='ij'); d = np.stack([np.cos(B) * np.cos(A), np.sin(B), np.cos(B) * np.sin(A) * k], -1).reshape(-1, 3); c, r = self.globe[S]
            hit = ray.intersects_any(self.head(c + d * r * 1.2), d @ M.T).reshape(A.shape); got.append(np.array([el[np.argmax(h)] if h.any() else 1.4 for h in hit]))
        self.F.fit['brim'] = [round(float(x), 4) for x in np.polyfit(np.tile(az, 2), np.concatenate(got), 2)[::-1]]; print('brim', self.F.fit['brim'], np.degrees(got[1]).round())

    def press(self):
        """Skin gives way under the straps and rises a little beside them."""
        from scipy.spatial import cKDTree
        part, = self.parts['skin']; d = cKDTree(np.vstack([b['p'] for b in self.parts['strap']])).query(part['p'])[0]
        h = .0006 * np.exp(-((d - .0070) / .0028) ** 2) - .0010 * np.exp(-(d / .0032) ** 2) * (part['p'][:, 1] > -9); part['p'] = part['p'] + unit(part['n']) * h[:, None]
        q = np.zeros((part['own'].max() + 1, 3)); q[part['own']] = part['p']; part['n'] = self.rounded(normals(q, part['whole']))[part['own']]

    # Output ------------------------------------------------------------
    def shade(self):
        import trimesh
        allp, allf, o = [self.now.v], [self.now.f], len(self.now.v)
        for m, a in self.parts.items():
            for b in a:
                if m not in ('strand', 'eye', 'locks', 'tails'):
                    allp.append(b['p']); allf.append(b['f'] + o); o += len(b['p'])
        # The bare figure only blocks light where nothing covers it.
        ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(np.vstack(allp[1:]), np.vstack([f - len(self.now.v) for f in allf[1:]]), process=False)); rng = np.random.default_rng(3)
        for m, a in self.parts.items():
            for b in a:
                p, n = b['p'], unit(b['n']); t = unit(np.cross(n, np.where(abs(n[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]))); s = np.cross(n, t); acc = np.zeros(len(p)); fine = m in ('skin', 'eye'); k = 144 if fine else 48; bent = np.zeros((len(p), 3))
                for i in range(k):
                    u = (i + rng.random(len(p))) / k; q = rng.random(len(p)) * 2 * np.pi; r = np.sqrt(u)
                    d = t * (r * np.cos(q))[:, None] + s * (r * np.sin(q))[:, None] + n * np.sqrt(1 - u)[:, None]
                    org = p + n * .0016; loc, ri, _ = ray.intersects_location(org, d, multiple_hits=False)
                    x = np.full(len(p), 9.); x[ri] = np.linalg.norm(loc - org[ri], axis=1); acc += np.clip(x / .16, 0, 1) ** .7; bent += d * (np.clip(x / .16, 0, 1) ** .7)[:, None] if fine else 0
                b['c'][:, 2] = acc / k
                if fine:
                    b['bent'] = unit(bent + n * .02 * k)            # where the open sky and ground lie, as seen from this point
                if m == 'wool' and len(p) == len(self.crook):
                    b['c'][:, 2] = np.maximum(b['c'][:, 2], .72 * self.crook)
                # The coat lifts and shifts over a jump and uncovers these.
                floor = dict(wool=.42, twill=.80).get(m)
                if floor:
                    b['c'][:, 2] = floor + (1 - floor) * b['c'][:, 2]

    def tuck(self):
        """Breeches lie a little deeper under the coat, so that no movement brings them through it."""
        from scipy.spatial import cKDTree
        S = self.coat_now; e, n = edges(S.f); rim = cKDTree(S.v[np.unique(e[n == 1])])
        for b in self.parts['twill']:
            c, m, d, *_ = S.near(b['p']); under = (np.linalg.norm(b['p'] - c, axis=1) < .035) & (d < .001)
            deep = under * ramp(rim.query(c)[0], .004, .030); L = laplacian(len(b['p']), b['f'])
            for _ in range(8):
                deep = .5 * deep + .5 * (L @ deep)                               # no steps, which would crease the cloth
            b['p'] = b['p'] - unit(b['n']) * (.010 * deep)[:, None]
            # Where the cloth was laid along the hem a few facets turned over.
            for _ in range(20):
                n = normals(b['p'], b['f']); fn = np.cross(b['p'][b['f'][:, 1]] - b['p'][b['f'][:, 0]], b['p'][b['f'][:, 2]] - b['p'][b['f'][:, 0]]); m = n
                for i in range(12):
                    m = .5 * m + .5 * (L @ m)
                bad = np.unique(b['f'][(unit(fn) * unit(m)[b['f']].sum(1) / 3).sum(1) < .55])
                if not len(bad):
                    break
                at = (1 - ramp(cKDTree(b['p'][bad]).query(b['p'])[0], .003, .016))[:, None] * .5
                for i in range(6):
                    b['p'] = b['p'] + at * (L @ b['p'] - b['p'])
            print('turned', len(bad)); b['n'] = normals(b['p'], b['f'])

    HARD = ['steel', 'iron', 'gilt', 'button', 'sole', 'trim', 'lining', 'mesh', 'plastic', 'tie']

    def write(self, out):
        import struct
        for a, b in [(m, 'hard') for m in self.HARD] + [('strap', 'hide'), ('glove', 'hide')]:
            for q in self.parts.pop(a, []):
                if b == 'hard':
                    q['c'][:, 3] = (self.HARD.index(a) + .5) / 16
                elif a == 'strap':
                    q['c'][:, 3] = 1.
                self.parts.setdefault(b, []).append(q)
        os.makedirs(out, exist_ok=True); blob = bytearray(); views, acc, prims = [], [], []
        def push(a, target, kind, comp, norm=False, lim=False):
            while len(blob) % 4:
                blob.append(0)
            views.append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes, target=target)); blob.extend(a.tobytes())
            d = dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=kind)
            if norm:
                d['normalized'] = True
            if lim:
                d['min'], d['max'] = a.min(0).tolist(), a.max(0).tolist()
            acc.append(d); return len(acc) - 1
        tot = 0
        for m, a in self.parts.items():
            a = sorted(a, key=lambda b: b['g']); off = np.cumsum([0] + [len(b['p']) for b in a])
            J = {k: np.vstack([b[k] for b in a]) for k in 'p n uv r c w'.split()}; F = np.vstack([b['f'] + o for b, o in zip(a, off)])
            base = 3 * sum(len(b['f']) for b in a if b['g'] == 0)
            i = np.argsort(-J['w'], 1)[:, :4]; w = np.take_along_axis(J['w'], i, 1); w /= w.sum(1, keepdims=True); q = np.round(w * 255).astype(int); q[:, 0] += 255 - q.sum(1)
            n = np.c_[np.round(unit(J['n']) * 127), np.zeros(len(F) * 0 + len(J['p']))].astype('i1')
            N = len(J['p']); tot += N
            attr = dict(POSITION=push(J['p'].astype('<f4'), 34962, 'VEC3', 5126, lim=True), NORMAL=push(n, 34962, 'VEC3', 5120, True), TEXCOORD_0=push(J['uv'].astype('<f4'), 34962, 'VEC2', 5126),
                        _REST=0 if m == 'strand' else push(np.c_[np.round(np.clip(J['r'], -2, 2) * 16383), np.zeros(N)].astype('<i2'), 34962, 'VEC3', 5122, True), COLOR_0=push(np.round(np.clip(J['c'], 0, 1) * 255).astype('u1'), 34962, 'VEC4', 5121, True),
                        JOINTS_0=push(i.astype('u1'), 34962, 'VEC4', 5121), WEIGHTS_0=push(q.astype('u1'), 34962, 'VEC4', 5121, True))
            if 'bent' in a[0]:
                attr['_BENT'] = push(np.c_[np.round(np.vstack([b['bent'] for b in a]) * 127), np.zeros(N)].astype('i1'), 34962, 'VEC3', 5120, True); views[acc[attr['_BENT']]['bufferView']]['byteStride'] = 4
            if m == 'strand':                                             # single hairs carry no pattern
                del attr['_REST']
            for k in attr.keys() & {'NORMAL', '_REST'}:
                views[acc[attr[k]]['bufferView']]['byteStride'] = 4 if k == 'NORMAL' else 8
            F = F.astype('<u2') if N < 65536 else F.astype('<u4'); g = push(F.ravel(), 34963, 'SCALAR', 5123 if N < 65536 else 5125)
            prims.append(dict(attributes=attr, indices=g, extras=dict(part=m, base=base))); print(f'{m:8s} {N:6d} vertices {len(F):6d} triangles')
        F_ = {k: (round(v, 4) if isinstance(v, float) else v) for k, v in self.F.fit.items()}
        j = dict(extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], asset=dict(version='2.0', generator='people/dress.py'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0)], meshes=[dict(primitives=prims)], accessors=acc, bufferViews=views, buffers=[dict(byteLength=len(blob))], extras=dict(fit=F_, bones=BONES, **(dict(tails=self.tailed) if hasattr(self, 'tailed') else {})))
        b = json.dumps(j, separators=(',', ':')).encode(); b += b' ' * (-len(b) % 4)
        while len(blob) % 4:
            blob.append(0)
        path = f"{out}/{self.F.spec['name']}.glb"
        with open(path, 'wb') as o:
            o.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(b) + 8 + len(blob)) + struct.pack('<I4s', len(b), b'JSON') + b + struct.pack('<I4s', len(blob), b'BIN\0') + bytes(blob))
        mend(path); print(path, os.path.getsize(path) // 1024, 'KB', tot, 'vertices'); print(json.dumps(F_))


def finish(o, data, out):
    from skin import maps
    maps(o.parts['skin'][0], o.parts, o.F.spec['name'], o.F.fit, data, out, np.vstack(o.browat)); o.mouth(); o.write(out)


def main():
    data, which, work, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
    o = Outfit(data, which, work)
    o.frames()
    for step in ('coat', 'face', 'tailoring', 'settle', 'tails', 'shirt', 'trousers', 'boots', 'gloves', 'cuffs', 'eyes', 'helmet', 'hair', 'press', 'brim', 'shade'):
        getattr(o, step)()
    o.tuck(); o.vest()                                                # worn only across country, so it must not shade the coat
    os.makedirs(out, exist_ok=True)
    import gloves
    gloves.store(f"{out}/{o.F.spec['name']}-hands.bin", o.hands)
    with open(f'{work}/parts{which}.pkl', 'wb') as f:                 # skin.py finishes from here, as often as it takes
        pickle.dump(dict(parts=o.parts, fit=o.F.fit, spec=o.F.spec, E=o.E, head=o.mats['head'], brow=np.vstack(o.browat)), f)
    finish(o, data, out); col = {m: a for m, a in o.parts.items()}
    if len(sys.argv) > 5:
        o.parts = col
        TONE = dict(tails=(.05, .08, .19), skin=(.62, .42, .33), wool=(.05, .08, .19), collar=(.45, .05, .06), linen=(.85, .85, .83), twill=(.78, .77, .73), boot=(.03, .03, .03), sole=(.05, .05, .05), glove=(.03, .03, .035), eye=(.7, .7, .7), strand=(.1, .07, .05), locks=(.1, .07, .05), shell=(.04, .05, .09), trim=(.02, .02, .02), lining=(.02, .02, .02), mesh=(.2, .2, .2), strap=(.05, .04, .035), hair=(.12, .06, .035), steel=(.6, .6, .6), iron=(.5, .5, .52), plastic=(.03, .03, .03), tie=(.9, .6, .05), button=(.55, .42, .2), gilt=(.6, .45, .2), badge=(.1, .3, .7), vest=(.35, .12, .1))
        P, F, C, n = [], [], [], 0
        for m, a in o.parts.items():
            for b in a:
                P.append(b['p']); F.append(b['f'] + n); n += len(b['p']); C.append(np.tile(np.array(TONE[m]), (len(b['p']), 1)) * (.25 + .75 * b['c'][:, 2:3]))
        np.savez(sys.argv[5], p=np.vstack(P), f=np.vstack(F), c=np.vstack(C))


def frames(self):
    """Joint positions and axes of the pose, which the game matches bone for bone."""
    fit = self.F.fit; at = lambda n: (self.mats[n] @ np.append(self.F.rest[n], 1))[:3]
    fit.update(fold=FOLD, nod=HEAD, front=[round(float(self.z['cut_low']), 4), round(float(self.z['cut_C'][1]) - self.CLOSED, 4)])
    for s, k in SIDES:
        d = at('hand_' + s) - at('lowerarm_' + s); fit['pitch'] = round(float(np.arctan2(d[1] * .8, d[0])), 4)
    for s, k in SIDES:
        S = s.upper()
        for a, b in (('shoulder', 'upperarm'), ('elbow', 'lowerarm'), ('wrist', 'hand'), ('hip_', 'thigh'), ('knee', 'calf'), ('ankle', 'foot')):
            fit[a + S] = at(f'{b}_{s}').round(4).tolist()
    # Where the open hand of the figure lies: across, along and out of the palm, then the wrist.
    # The gloves keep their shape with the fingers straight, so the game can open the fist.
    for s, k in SIDES:
        H = self.J(s + '-hand'); f = lambda i, j: self.J(f'{s}-finger-{i}-{j}'); y = unit(f(3, 1) - H); x = unit(np.cross(y, np.cross(f(2, 1) - f(5, 1), y))); M = self.mats['hand_' + s]
        fit['palm' + s.upper()] = np.r_[M[:3, :3] @ x, M[:3, :3] @ y, M[:3, :3] @ np.cross(x, y), (M @ np.append(H, 1))[:3]].round(5).tolist()
    fit['neck'] = at('neck_01').round(4).tolist(); fit['skull'] = at('head').round(4).tolist()
    fit['upper'] = round(float(np.linalg.norm(at('lowerarm_r') - at('upperarm_r'))), 4); fit['fore'] = round(float(np.linalg.norm(at('hand_r') - at('lowerarm_r'))), 4)


Outfit.frames = frames
if __name__ == '__main__':
    main()

"""The hair that shows below the helmet, hair by hair: public/rider/NAME-hair.bin.

    python3 tools/assets/people/groom.py DIR [elena marcus ...]

DIR holds the whole riders as dress.py leaves them, before part.mjs takes them apart: the locks that
show the way are not in the game any more.

    python3 tools/assets/people/groom.py public/rider wisps [elena marta ...]

lays only the wisps anew, and the parted riders are enough for that: hairs that have slipped out from under
the helmet in front of the ear, behind it and in the nape, short ones past the hairline, and a thin fringe on the temple before the strap. No rider comes
out of a round without them. The locks stand first in the file, and as many as `first` says are always drawn.
The short ones go among the others.

dress.py lays a smooth shell over the skull where hair grows, and combs a few hundred locks over it.
From close up that is one smooth piece. Here thousands of single hairs follow the comb of those locks,
in strands that lie over one another, and round the knot or the plait. The shell stays below them as
the hair that one does not see one by one. web/people/groom.ts draws them.

File: a line of JSON (hairs, points of each, middle and scale), then for each hair its points as four
int16 (x, y, z in the pose of the model, and how much of the sky it sees), then for each hair four
bytes: its shade, its thickness in micrometres, whether it is hair, thread of a net or has come loose,
and how far its first and its last point go with the back instead of the head (four bits each).
The hairs come in no order: whoever stands further off draws the first half only.
"""
import json, os, struct, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from face import model
from kin import dense
from tailor import Surface

unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
HAIR, NET, SHORTS, LOOSE = 0, 128, 250, 255
# How many hairs on the head and on knot or plait, points of each, length from and to in metres, how
# high they lie over the shell, how wide a strand is and how much its hairs draw together.
LONG = dict(n=5600, rope=2300, K=8, long=(.040, .088), high=(.0001, .0009), strand=.0040, pull=.30, wide=(90, 170))
SHORT = dict(n=7600, rope=0, K=5, long=(.009, .019), high=(.0003, .0019), strand=.0034, pull=.55, wide=(110, 185))
WHO = dict(elena=LONG, marta=LONG, luana={**LONG, 'long': (.030, .064), 'high': (.0002, .0016), 'pull': .55}, marcus=SHORT, valentin=SHORT, halvard={**SHORT, 'long': (.010, .022)})


def ramp(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Skin:
    """A piece of the shell with what its corners carry, and the way the hair runs on it."""
    def __init__(self, P, f, C, at, way):
        k, i = np.unique(f, return_inverse=True); self.S = Surface(P[k], i.reshape(f.shape)); self.C = C[k]; self.tree, self.way = cKDTree(at), way
        e = np.sort(np.vstack([self.S.f[:, [0, 1]], self.S.f[:, [1, 2]], self.S.f[:, [2, 0]]]), 1); u, n = np.unique(e, axis=0, return_counts=True); edge = self.S.v[u[n == 1]]
        self.edge = cKDTree(np.vstack([edge[:, 0] * (1 - t) + edge[:, 1] * t for t in np.linspace(0, 1, 5)])) if len(edge) else None

    def comb(self, x, n, wide=.0080):
        # One lock bends this way, the next one that. Followed singly they drew rings like the grain of wood.
        d, i = self.tree.query(x, k=48); w = np.exp(-(d / np.maximum(wide, d[:, :1])) ** 2)[..., None]; a = (self.way[i] * w).sum(1); return unit(a - n * (a * n).sum(1, keepdims=True))

    def walk(self, x, long, sign, turn, steps):
        """Points along the comb, and how many of them are still on the shell."""
        c, n, *_ = self.S.near(x); out, nor, last, good = [c], [n], None, np.ones(len(x), bool); many = np.ones(len(x), int); h = (long / steps)[:, None]
        for _ in range(steps):
            g = self.comb(c, n) * sign; g = unit(g + np.cross(n, g) * turn[:, None]); g = g if last is None else unit(g + .6 * last); q = c + g * h; c1, n1, *_ = self.S.near(q)
            good &= (np.linalg.norm(c1 - c, axis=1) > .55 * h[:, 0]) & (np.linalg.norm(q - c1, axis=1) < .0022)
            if last is not None: good &= (g * last).sum(1) > .25
            c = np.where(good[:, None], c1, c); n = np.where(good[:, None], n1, n); last = g; many += good; out.append(c); nor.append(n)
        return np.stack(out, 1), np.stack(nor, 1), many


def lines(P, N, a, b, K):
    """K points between the places a and b (counted in points) of each line."""
    t = a[:, None] + (b - a)[:, None] * np.linspace(0, 1, K)[None]; i = np.clip(t.astype(int), 0, P.shape[1] - 2); w = (t - i)[..., None]; r = np.arange(len(P))[:, None]
    return P[r, i] * (1 - w) + P[r, i + 1] * w, unit(N[r, i] * (1 - w) + N[r, i + 1] * w)


def sample(rng, S, n, share):
    """Places on a surface, more of them where share, a number for each corner, is high."""
    a, b, c = (S.v[S.f[:, k]] for k in range(3)); w = np.linalg.norm(np.cross(b - a, c - a), axis=1) * share[S.f].mean(1); i = rng.choice(len(S.f), n, p=w / w.sum()); m = rng.dirichlet([1, 1, 1], n); return (S.v[S.f[i]] * m[..., None]).sum(1)


def comb(rng, skin, n, look, worn, tail=None):
    """n hairs on a piece of shell. Each goes both ways from a place on it, so that they cover it evenly."""
    S, seen = skin.S, skin.C[:, 2]; bare = ramp(worn.query(S.v)[0], .0045, .0120)
    # Beside the ear little sky is seen, but the lens sees all of it: without hairs the shell stood there as a black plate.
    x = sample(rng, S, n, np.maximum(ramp(seen, .0, .16), .8 * bare) + .02); K, M = look['K'], 12; long = rng.uniform(*look['long'], n) * rng.choice([1, .7], n, p=[.8, .2])
    turn = rng.normal(0, .05 if K > 5 else .16, n); back, nb, kb = skin.walk(x, long / 2, -1, -turn, M); on, no, ko = skin.walk(x, long / 2, 1, turn, M)
    P, N = np.concatenate([back[:, :0:-1], on], 1), np.concatenate([nb[:, :0:-1], no], 1); first, last = M - (kb - 1.), M + (ko - 1.); keep = last - first > 5; P, N = lines(P[keep], N[keep], first[keep], last[keep], K); long = (long * (last - first) / (2 * M))[keep]; born = kb[keep] <= M; n = len(P)
    # The hairs of a strand lie round in it: high in its middle, low where it meets the next.
    mid = K // 2; lead = np.sort(rng.permutation(n)[:max(8, int(S.area / look['strand'] ** 2 * .55))]); d, own = cKDTree(P[lead, mid]).query(P[:, mid]); own = lead[own]; pull = look['pull'] * rng.uniform(.4, 1.15, n)[:, None, None] * np.linspace(.35, 1, K)[None, :, None]; to = P[own] - P[own][:, mid:mid + 1] + P[:, mid:mid + 1] * .62 + P[own][:, mid:mid + 1] * .38
    fits = ((P[own][:, -1] - P[own][:, 0]) * (P[:, -1] - P[:, 0])).sum(1) > .8 * np.linalg.norm(P[own][:, -1] - P[own][:, 0], axis=1) * np.linalg.norm(P[:, -1] - P[:, 0], axis=1); P = P + (to - P) * pull * fits[:, None, None]
    c, nn, *_ = S.near(P.reshape(-1, 3)); P, N = c.reshape(P.shape), nn.reshape(P.shape); round_ = np.sqrt(np.clip(1 - (d / look['strand']) ** 2, 0, 1)); strand = rng.random(n)[own]; layer = rng.random(n); t = np.linspace(0, 1, K)[None]
    lo, hi = look['high']; body = (lo + (hi - lo) * (.50 * round_ * (.4 + .6 * strand) + .50 * layer))[:, None]
    # Both ends dive into the shell, but a hair that begins at the hairline begins on the skin.
    if K > 5: up = np.minimum(ramp(t, 0, .22), 1) * (1 - ramp(t, .74, 1.)); h = body * up - .0005 * (1 - up) * np.where(born[:, None] & (t < .5), .2, 1)
    else: up = t ** .8; h = -.0003 * (1 - up) + body * up
    fly = rng.random(n) < (.022 if K > 5 else .03); h = h + (fly * rng.uniform(.0006, .0030 if K > 5 else .0014, n))[:, None] * np.sin(np.pi * np.clip(t * .9, 0, 1))
    # Under a strap hair is pressed flat, and none comes through the helmet.
    far = ramp(worn.query(P.reshape(-1, 3))[0].reshape(n, K), .0030, .0085); h = np.where(h > 0, h * far, h) - .0006 * (1 - far); P = P + N * h[..., None]
    i, b, _ = S.at(P.reshape(-1, 3)); sky = S.mix(np.maximum(skin.C[:, 2], .34 * bare), i, b).reshape(n, K); deep = .34 + .66 * ramp((h - lo * .3) / hi, -.15, .85); tone = np.clip(.5 + .22 * (strand - .5) + rng.normal(0, .24, n), 0, 1)
    return dict(P=P, open=np.clip(sky * deep, 0, 1), tone=tone, wide=np.where(fly, 62, rng.uniform(*look['wide'], n)), kind=np.where(fly, LOOSE, HAIR), body=np.zeros((n, 2)))


def net(skin, K):
    """A hairnet: thin thread in open meshes, tight over the knot."""
    S = skin.S; c = (S.v.min(0) + S.v.max(0)) / 2; half = (S.v.max(0) - S.v.min(0)) / 2; got = []
    # Threads run from the root of the knot to its back in two sets that cross.
    for turn in (-1, 1):
        for j in range(17):
            a = np.linspace(.42, np.pi - .10, 41); b = 2 * np.pi * j / 17 + turn * a * .62; q = np.stack([np.cos(a), np.sin(a) * np.sin(b), np.sin(a) * np.cos(b)], 1); q = c + q * half * 1.25
            p, n, *_ = S.near(q); p = p + n * .00045
            for _ in range(3): p[1:-1] = (p[:-2] + p[2:]) / 4 + p[1:-1] / 2
            p1, n1, d, *_ = S.near(p); p = p + n1 * np.maximum(.00035 - d, 0)[:, None]; got += [(p[i:i + K], n1[i:i + K]) for i in range(0, len(p) - K + 1, K - 1)]
    P = np.array([g[0] for g in got]); i, b, _ = S.at(P.reshape(-1, 3)); n = len(P); return dict(P=P, open=S.mix(skin.C[:, 2], i, b).reshape(n, K), tone=np.full(n, .5), wide=np.full(n, 95.), kind=np.full(n, NET), body=np.zeros((n, 2)))


# What has slipped out from under the helmet: how many locks before the ear, behind it and in the nape on each side, how long they are,
# how many hairs in one, how much of a wave they keep, how much the wind of the ride has laid them back, and how many short hairs
# grow on the skin past the hairline. A man's hair is cut there, and stands out in ruffled ends.
FREE = dict(elena=dict(locks=(3, 4, 5), long=(.034, .072), many=(28, 60), wave=.26, back=.34, down=1500, fringe=420, hangs=72), marta=dict(locks=(4, 4, 6), long=(.030, .064), many=(26, 56), wave=.38, back=.20, down=1560, fringe=460, hangs=88),
            luana=dict(locks=(3, 3, 3), long=(.026, .056), many=(24, 50), wave=.75, back=.16, down=1500, fringe=420, hangs=72), marcus=dict(locks=(5, 5, 6), long=(.011, .022), many=(18, 34), wave=.10, back=.42, down=1650, fringe=520, hangs=0),
            valentin=dict(locks=(6, 6, 7), long=(.013, .028), many=(18, 36), wave=.24, back=.40, down=1650, fringe=520, hangs=0), halvard=dict(locks=(6, 6, 6), long=(.012, .025), many=(18, 34), wave=.14, back=.40, down=1650, fringe=520, hangs=0))


def wisps(folder, name):
    """Locks that have come loose, and the short hairs past the hairline that no net holds and no comb takes."""
    path = f'{folder}/{name}-hair.bin'; b = open(path, 'rb').read(); size = struct.unpack('<I', b[:4])[0]; head = json.loads(b[4:4 + size]); K, had = head['points'], head['hairs']; skip = head.get('first', 0); mid, scale = np.array(head['mid']), head['scale']
    pts = np.frombuffer(b, '<i2', 4 * K * had, 4 + size).reshape(had, K, 4); of = np.frombuffer(b, 'u1', 4 * had, 4 + size + 8 * K * had).reshape(had, 4); stay = (np.arange(had) >= skip) & (np.arange(had) < had - head.get('wisps', 0)) & (of[:, 2] != SHORTS); pts, of = pts[stay], of[stay]
    look = FREE[name]; rng = np.random.default_rng(211 + ord(name[2])); g = model(f'{folder}/{name}.glb'); suit = g if 'shell' in g else model(f'{folder}/{name}-suit.glb'); face = np.array(fit_of(f'{folder}/{name}.glb')['face']); h, sk = g['hair'], g['skin']
    worn = cKDTree(np.vstack([dense(suit[p]) for p in ('hard', 'shell', 'hide', 'linen', 'wool', 'collar') if p in suit])); ours = sk['COLOR_0'][:, 3] > .5; f = sk['index'].reshape(-1, 3); f = f[ours[f].all(1)]; k, i = np.unique(f, return_inverse=True); skin = Surface(sk['POSITION'][k], i.reshape(f.shape))
    # Where hair begins: the rim of the shell that lies on the skin and that no helmet covers.
    _, one, own = np.unique(np.round(h['POSITION'] * 2e5), axis=0, return_index=True, return_inverse=True); own = own.ravel(); P = h['POSITION'][one]; t = own[h['index'].reshape(-1, 3)]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])]
    e = np.vstack([t[:, :2], t[:, 1:], t[:, [2, 0]]]); in_ = P[np.concatenate([t[:, 2], t[:, 0], t[:, 1]])]; u, one, n = np.unique(np.sort(e, 1), axis=0, return_index=True, return_counts=True); u, in_ = u[n == 1], in_[one[n == 1]]; m = np.linspace(.1, .9, 5)[:, None, None]
    rim = (P[u[:, 0]] * (1 - m) + P[u[:, 1]] * m).reshape(-1, 3); past = rim - np.tile(in_, (5, 1)); c, no, off, *_ = skin.near(rim); ok = (abs(off) < .004) & (worn.query(rim)[0] > .0045); rim, no, past = c[ok], no[ok], past[ok]; q = rim - face
    # Past the hairline: away from the hair, along the skin.
    past = unit(past - no * (past * no).sum(1, keepdims=True))
    temple, behind, nape = (q[:, 0] > -.080) & (q[:, 1] > -.045) & (abs(q[:, 2]) > .045), (q[:, 0] <= -.080) & (abs(q[:, 2]) > .040), (abs(q[:, 2]) <= .040) & (q[:, 0] < -.09)
    # Before the ear, not over it.
    if temple.any(): temple &= q[:, 0] > np.quantile(q[temple, 0], .45)
    lines_, wide = [], []

    def over(x, lift):
        """Out of the skin, and over a strap that lies in the way instead of through it."""
        c, n, off, *_ = skin.near(x); x = x + n * np.maximum(lift - off, 0)[:, None]
        for _ in range(4): x = x + n * np.where(worn.query(x)[0] < .0017, .0012, 0)[:, None]
        return x

    def lock(where, share):
        """One lock: hairs round a way that falls, waves and draws together to a point, as sweat leaves it."""
        at = np.flatnonzero(where)
        if not len(at): return
        i = rng.choice(at); many = rng.integers(*look['many']); L = rng.uniform(*look['long']) * share; near = at[np.linalg.norm(rim[at] - rim[i], axis=1) < .0065]; root = rim[rng.choice(near, many)]; out = np.sign(rim[i, 2]) or 1
        d = unit(no[i] * .35 + np.array([-look['back'] + rng.normal(0, .16), -.75, out * .04])); x = rim[i].copy(); way, a, turn = [x], rng.uniform(0, 6.3, 2), rng.uniform(.7, 1.4) * (1 + 1.2 * look['wave'])
        for k in range(1, K):
            t = k / (K - 1); w = np.array([np.sin(5.5 * t * turn + a[0]), .25 * np.cos(4 * t * turn + a[1]), np.cos(5.0 * t * turn + a[1])]); d = unit(d * .80 + np.array([-.05 * look['back'], -.20, 0]) + w * look['wave']); x = over((x + d * L / (K - 1))[None], .0008 + .0030 * t)[0]; way.append(x)
        way = np.array(way); t = np.linspace(0, 1, K)[None, :, None]; round_ = root - rim[i]; lone = rng.random(many) < .16; long = np.where(lone, rng.uniform(.7, 1.25, many), rng.uniform(.62, 1.04, many))[:, None, None]
        # A shorter hair ends further up on the same way, a lone one leaves it.
        s = np.clip(t * long, 0, 1)[..., 0] * (K - 1); i0 = np.clip(s.astype(int), 0, K - 2); w = (s - i0)[..., None]; run = way[i0] * (1 - w) + way[i0 + 1] * w
        off = round_[:, None] * (1 - .86 * t ** .8) + rng.normal(0, .00055, (many, 1, 3)) * np.sin(np.pi * t) + np.where(lone, 1, 0)[:, None, None] * unit(rng.normal(0, 1, (many, 1, 3))) * t ** 1.6 * L * .16
        lines_.append(run + off); wide.append(rng.uniform(84, 132, many))
    for o in (-1, 1):
        s_ = np.sign(q[:, 2]) == o
        for where, n, share in zip((temple, behind, nape), look['locks'], (1., .9, .85)):
            for _ in range(n): lock(where & s_, share)
    locks = sum(len(l) for l in lines_)
    # Short ones on the skin past the hairline, fewer the further out: no hair ends as if cut from paper.
    n = look['down']; j = rng.choice(np.flatnonzero(temple | behind | nape), n); x = rim[j] + past[j] * (rng.exponential(.0034, n) - .002)[:, None]; long = rng.uniform(.0035, .0105, n); d = unit(past[j] * .7 + np.array([-.30, -.55, 0]) + rng.normal(0, .28, (n, 3))); run = []
    for k in range(K):
        x = over(x, .0001 + .0007 * k / (K - 1)); run.append(x); d = unit(d + rng.normal(0, .10, (n, 3))); x = x + d * (long / (K - 1))[:, None]
    lines_.append(np.stack(run, 1)); wide.append(rng.uniform(44, 74, n))
    # Before the strap the helmet hides the hairline, and the temple came out of it as bare as a doll's. A thin fringe of fine hairs
    # comes out from under its edge there and lies back towards the ear, and on a woman a few long ones hang from it.
    # The front edge of the strap, from below the temple up to the helmet.
    v = skin.v - face; ahead = v[:, 0] + .0288 - .78 * v[:, 1]; at = np.flatnonzero((v[:, 1] > .022) & (v[:, 1] < .047) & (abs(v[:, 2]) > .046) & (ahead > .0015) & (ahead < .015)); near = np.exp(-ahead[at] / .0065); near /= near.sum()
    for many, lengths, thick in ((look['fringe'], (.006, .017), (66, 104)), (look['hangs'], (.022, .046), (84, 126))):
        if not many or not len(at): continue
        pick = rng.choice(at, many, p=near) if lengths[1] < .02 else np.concatenate([np.repeat(rng.choice(at[(np.sign(v[at, 2]) == o) & (v[at, 1] > .034) & (ahead[at] < .008)], 2), many // 4) for o in (-1, 1)]); n = len(pick)
        x = skin.v[pick] + rng.normal(0, .0019, (n, 3)); L_ = rng.uniform(*lengths, n); d = unit(np.stack([np.full(n, -.30), np.full(n, -.85), np.zeros(n)], 1) + rng.normal(0, .20, (n, 3))); run = []; sway = rng.normal(0, .10, (n, 3)) if lengths[1] < .02 else np.repeat(rng.normal(0, .12, (4, 3)), n // 4, 0) + rng.normal(0, .03, (n, 3))
        for k in range(K):
            x = over(x, .0002 + (.0006 if lengths[1] < .02 else .0016) * k / (K - 1)); run.append(x); d = unit(d + rng.normal(0, .05, (n, 3)) + .5 * sway + np.array([-.02, -.10, 0])); x = x + d * (L_ / (K - 1))[:, None]
        lines_.append(np.stack(run, 1)); wide.append(rng.uniform(*thick, n))
    L, wide = np.concatenate(lines_), np.concatenate(wide); n = len(L); L = over(L.reshape(-1, 3), .0003).reshape(n, K, 3); L[:, 1:-1] = .5 * L[:, 1:-1] + .25 * (L[:, :-2] + L[:, 2:]); free = (worn.query(L[:, 1:].reshape(-1, 3))[0].reshape(n, -1) > .0010).all(1); locks = int(free[:locks].sum()); L, wide = L[free], wide[free]; n = len(L)
    # They may hang further down than the middle and the scale of the file reach.
    all_ = np.concatenate([L.reshape(-1, 3), pts[..., :3].reshape(-1, 3) * scale + mid]); lo, hi = all_.min(0), all_.max(0); mid1 = np.round((lo + hi) / 2, 5); scale1 = float(abs(all_ - mid1).max() / 32700); was = pts.copy(); was[..., :3] = np.round((pts[..., :3] * scale + mid - mid1) / scale1)
    seen = np.linspace(.62, .98, K)[None].repeat(n, 0) * 32767; new = np.concatenate([np.round((L - mid1) / scale1), np.round(seen)[..., None]], 2).astype('<i2'); more = np.stack([rng.uniform(40, 130, n), wide, np.where(np.arange(n) < locks, LOOSE, SHORTS), np.zeros(n)], 1).astype('u1')
    # The locks stand first in the file: at the outline they are what one sees of the hair, also from further off. The short ones go among the others.
    pts, of = np.concatenate([new[locks:], was.astype('<i2')]), np.concatenate([more[locks:], of]); i = rng.permutation(len(pts)); pts, of = np.concatenate([new[:locks], pts[i]]), np.concatenate([more[:locks], of[i]])
    text = json.dumps(dict(hairs=len(pts), points=K, mid=[round(float(a), 5) for a in mid1], scale=scale1, first=locks), separators=(',', ':')).encode(); text += b' ' * (-(len(text) + 4) % 4)
    open(path, 'wb').write(struct.pack('<I', len(text)) + text + pts.tobytes() + of.tobytes()); print(name, len(was), 'hairs,', locks, 'in locks and', n - locks, 'short ones, rim', int(temple.sum()), int(behind.sum()), int(nape.sum()), 'scale', round(scale1 / scale, 3))


def fit_of(path):
    b = open(path, 'rb').read(); return json.loads(b[20:20 + struct.unpack('<I', b[12:16])[0]])['extras']['fit']


def groom(folder, name):
    rng = np.random.default_rng(97 + ord(name[2])); look = WHO[name]; g = model(f'{folder}/{name}.glb'); suit = g if 'shell' in g else model(f'{folder}/{name}-suit.glb'); h, l = g['hair'], g['locks']; worn = cKDTree(np.vstack([dense(suit[p]) for p in ('hard', 'shell', 'hide') if p in suit]))
    P0, uv, C0, W = h['POSITION'], h['TEXCOORD_0'], h['COLOR_0'], (h['WEIGHTS_0'] * (h['JOINTS_0'] != 4)).sum(1)
    _, one, own = np.unique(np.round(P0 * 2e5), axis=0, return_index=True, return_inverse=True); own = own.ravel(); P, C, back = P0[one], C0[one], W[one]; f0 = h['index'].reshape(-1, 3); f = own[f0]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0]); f, f0 = f[ok], f0[ok]
    e = np.vstack([f[:, :2], f[:, 1:]]); _, of = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(P),) * 2), directed=False); piece = of[f[:, 0]]

    def along(P, uv, f, sign):
        """Where on each triangle the hair runs: u stays, v goes on."""
        a, b, c = (P[f[:, k]] for k in range(3)); s, t = uv[f[:, 1]] - uv[f[:, 0]], uv[f[:, 2]] - uv[f[:, 0]]; det = s[:, 0] * t[:, 1] - s[:, 1] * t[:, 0]; w = ((b - a) * -t[:, :1] + (c - a) * s[:, :1]) * np.sign(det)[:, None] * sign; good = abs(det) > 1e-12; return ((a + b + c) / 3)[good], unit(w[good])
    guides = along(l['POSITION'], l['TEXCOORD_0'], l['index'].reshape(-1, 3), -1); parts = [(np.linalg.norm(np.cross(P[f[k][:, 1]] - P[f[k][:, 0]], P[f[k][:, 2]] - P[f[k][:, 0]]), axis=1).sum() / 2, k) for k in (piece == i for i in np.unique(piece))]; parts.sort(key=lambda a: -a[0])
    near = [np.median(cKDTree(P[f[k]].mean(1)).query(guides[0])[0]) for _, k in parts]; scalp = int(np.argmin(near)); print(name, 'pieces', [(round(a * 1e4), int(k.sum()), round(float(C[f[k]][:, :, 3].mean()), 2)) for a, k in parts], 'scalp', scalp)
    out = []; area, k = parts[scalp]; skin = Skin(P, f[k], C, *guides); skin.S.area = area; out.append(comb(rng, skin, look['n'], look, worn))
    # Knot or plait: every piece whose shade changes. The cushion below a knot has one shade and is not seen.
    ropes = [(a, k) for i, (a, k) in enumerate(parts) if i != scalp and a > 5e-4 and np.ptp(C[f[k]][:, :, 0]) > .05]; whole = sum(a for a, _ in ropes)
    for area, k in ropes:
        at, way = along(P0, uv, f0[k], 1); skin = Skin(P, f[k], C, at, way); skin.S.area = area; one_ = comb(rng, skin, int(look['rope'] * area / whole), {**look, 'long': (.018, .040), 'strand': .0030, 'high': (.0000, .0006), 'pull': .35}, worn); tree = cKDTree(P[np.unique(f[k])]); share = back[np.unique(f[k])]
        one_['body'] = np.stack([share[tree.query(one_['P'][:, i])[1]] for i in (0, -1)], 1); out.append(one_)
        if C[f[k]][:, :, 3].mean() > .5: out.append(net(skin, look['K']))
    q = {n: np.concatenate([o[n] for o in out]) for n in out[0]}; i = rng.permutation(len(q['P'])); q = {n: a[i] for n, a in q.items()}; P = q['P']; mid = (P.reshape(-1, 3).min(0) + P.reshape(-1, 3).max(0)) / 2; scale = abs(P - mid).max() / 32767
    pts = np.concatenate([np.round((P - mid) / scale), np.round(q['open'] * 32767)[..., None]], 2).astype('<i2'); b = np.round(np.clip(q['body'], 0, 1) * 15).astype(int); of = np.stack([np.round(q['tone'] * 255), np.clip(q['wide'], 0, 255), q['kind'], b[:, 0] * 16 + b[:, 1]], 1).astype('u1')
    head = json.dumps(dict(hairs=len(P), points=P.shape[1], mid=[round(float(a), 5) for a in mid], scale=scale), separators=(',', ':')).encode(); head += b' ' * (-(len(head) + 4) % 4); raw = struct.pack('<I', len(head)) + head + pts.tobytes() + of.tobytes()
    open(f'{folder}/{name}-hair.bin', 'wb').write(raw); print(name, P.shape, 'loose', int((q['kind'] == LOOSE).sum()), 'net', int((q['kind'] == NET).sum()), len(raw) // 1024, 'KB', (P.shape[1] - 1) * 2 * len(P), 'triangles', flush=True)


if __name__ == '__main__':
    if sys.argv[2:3] == ['wisps']:
        for name in sys.argv[3:] or FREE: wisps(sys.argv[1], name)
        sys.exit()
    for name in sys.argv[2:] or [w for w in WHO if os.path.exists(f'{sys.argv[1]}/{w}.glb')]:
        groom(sys.argv[1], name)
        wisps(sys.argv[1], name)

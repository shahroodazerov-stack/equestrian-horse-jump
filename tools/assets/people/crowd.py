"""The public: people dressed from free wardrobes, posed and pictured from
several sides, so that a full stand costs two triangles a head.

    crowd.py DATA OUT [seated standing rail]    the three sheets
    crowd.py DATA OUT upright                   those who stand, clapping and with their arms up, half as large
    crowd.py DATA OUT seated:22,24 rail:22      a few people again in sheets already made
    crowd.py DATA OUT.png --proof seated        everyone once, to look at
    crowd.py DATA web/people/crowd-necks.ts --necks   where heads part from shoulders

DATA holds the MakeHuman packs: sys and packs (CC0), ccby (CC BY, credited in
docs/assets.md). Read the licence line of every garment: some that come with
those packs are under the AGPL and stay out.
"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numba as nb
from PIL import Image
from scipy.spatial import cKDTree
from human import Human, Library, about, axis, normals, skin
from figure import SIDES, bend, frame

LUM = np.array([.2126, .7152, .0722])
def linear(a): return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def srgb(a): a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)
def hexa(c): return linear(np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255]) / 255.)
unit = lambda a: a / np.linalg.norm(a)


class Closet:
    def __init__(self, data):
        self.data = data; self.cache = {}

    def folder(self, name):
        for d in ('sys/clothes', 'packs/clothes', 'sys/hair', 'packs/hair', 'ccby/clothes', 'ccby/hair', 'sys/eyebrows', 'sys/eyelashes', 'sys/eyes'):
            p = f'{self.data}/{d}/{name}'
            if os.path.isdir(p):
                return p
        raise FileNotFoundError(name)

    def image(self, path, size=1024):
        k = (path, size)
        if k not in self.cache:
            im = Image.open(path); im = im.convert('RGBA')
            if max(im.size) > size:
                s = size / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
            a = np.asarray(im).astype('f4') / 255; a = np.dstack([linear(a[..., :3]), a[..., 3]]).astype('f4'); self.cache[k] = a
        return self.cache[k]

    def complexion(self, name):
        for d in ('sys/skins', 'skins/skins'):
            p = f'{self.data}/{d}/{name}'
            if os.path.isdir(p):
                return self.image(p + '/' + next(f for f in sorted(os.listdir(p)) if f.endswith('.png') and 'diffuse' in f), 2048)
        raise FileNotFoundError(name)

    def texture(self, name):
        d = self.folder(name); m = next(f for f in os.listdir(d) if f.endswith('.mhmat')); t = ''
        for line in open(f'{d}/{m}', encoding='utf-8', errors='replace'):
            p = line.split()
            if len(p) > 1 and p[0] == 'diffuseTexture':
                t = p[1]
        return self.image(f'{d}/{os.path.basename(t)}') if t else np.ones((4, 4, 4), 'f4')


def noise(p, seed=0):
    """Smooth value noise of 3-D points, about -1..1."""
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); o = 0
    for c in range(8):
        d = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); q = (i + d).astype('i8'); h = (q[:, 0] * 73856093 ^ q[:, 1] * 19349663 ^ (q[:, 2] + seed) * 83492791) & 0xffffff
        h = (h * 1103515245 + 12345) & 0x7fffffff; o = o + np.prod(np.where(d, f, 1 - f), 1) * ((h >> 8) % 4096 / 2047.5 - 1)
    return o


def split(f, uv, v, W):
    """Quarter every triangle."""
    n = len(v); e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, i = np.unique(e[:, 0].astype('i8') * n + e[:, 1], return_inverse=True); a, b = u // n, u % n
    m = i.reshape(3, -1).T + n; x, y, z = f.T; f2 = np.concatenate([np.stack(t, 1) for t in ((x, m[:, 0], m[:, 2]), (m[:, 0], y, m[:, 1]), (m[:, 2], m[:, 1], z), (m[:, 0], m[:, 1], m[:, 2]))])
    A, B, C = uv[:, 0], uv[:, 1], uv[:, 2]; ab, bc, ca = (A + B) / 2, (B + C) / 2, (C + A) / 2; uv2 = np.concatenate([np.stack(t, 1) for t in ((A, ab, ca), (ab, B, bc), (ca, bc, C), (ab, bc, ca))])
    return f2, uv2, np.vstack([v, (v[a] + v[b]) / 2]), np.vstack([W, (W[a] + W[b]) / 2])


def dye(tex, colour, keep=.0, white=None, soft=1.):
    """Recolour cloth but keep its shading; a print survives as a tone."""
    a = tex.copy(); y = a[..., :3] @ LUM; ref = np.percentile(y[a[..., 3] > .5], 60) if white is None else white
    k = np.clip(y / max(ref, 1e-3), 0, 1.6)[..., None] ** soft
    a[..., :3] = (1 - keep) * k * colour + keep * a[..., :3]
    return a.astype('f4')


def stripes(tex, a, b, n, axis_=0):
    t = tex.copy(); y = t[..., :3] @ LUM; k = (y / np.percentile(y, 60))[..., None]
    s = (np.floor(np.arange(t.shape[axis_]) / t.shape[axis_] * n) % 2)
    s = s[:, None, None] if axis_ == 0 else s[None, :, None]
    t[..., :3] = np.clip(k, 0, 1.5) * (a * s + b * (1 - s)); return t.astype('f4')


def plaid(tex, a, b, n):
    t = tex.copy(); y = t[..., :3] @ LUM; k = (y / np.percentile(y, 60))[..., None]
    f = lambda m: ((np.arange(m) / m * n) % 1 < .45).astype('f4')
    s = (f(t.shape[0])[:, None] + f(t.shape[1])[None]) / 2
    t[..., :3] = np.clip(k, 0, 1.5) * (a * s[..., None] + b * (1 - s[..., None])); return t.astype('f4')


# How the feet stand. Left and right: forwards, above the ground, outwards, toes out, heel up, knee out.
FEET = dict(
    easeL=((-.015, 0., .050, .20, 0., .10), (.085, .012, .175, .52, .10, .34)), easeR=((.085, .012, .175, .52, .10, .34), (-.015, 0., .050, .20, 0., .10)),
    firm=((.0, 0., .085, .22, 0., .08), (.02, 0., .090, .26, 0., .08)), bow=((.0, 0., .110, .30, 0., .40), (.03, 0., .115, .34, 0., .40)),
    low=((.02, 0., .150, .32, .06, .42), (.05, 0., .155, .34, .06, .42)), toes=((.0, .050, .105, .26, .42, .30), (.02, .050, .110, .28, .42, .30)),
    mount=((.27, .46, .130, .20, .05, .30), (.02, .30, .115, .25, .50, .15)), over=((.33, .98, .30, .55, .35, .70), (.02, .47, .100, .20, .55, .10)))


class Person:
    def __init__(self, lib, closet, spec):
        self.lib, self.closet, self.spec = lib, closet, spec
        h = self.h = Human(lib, **spec['body'])
        J = self.J = lambda n: h.joint('joint-' + n)
        self.stoop, self.belly = spec.get('stoop', 0.), spec.get('belly', 0.)
        self.root = (J('l-upper-leg') + J('r-upper-leg')) / 2; h.v -= self.root; h.root = self.root
        self.floor = -self.root[1]
        self.parent = {b: (lib.rig[b]['parent'] or None) for b in lib.bones}
        self.rest = {b: h.ends(b)[0] for b in lib.bones}; self.bone = {b: i for i, b in enumerate(lib.bones)}
        self.parts, self.hide = [], set()
        for w in spec['wear']:
            w = w if isinstance(w, dict) else dict(name=w)
            if w['name'] == 'scarf': self.scarf(**{k: q for k, q in w.items() if k != 'name'})
            elif w['name'] in ('robe', 'vest'): self.sewn(shape=w['name'], **{k: q for k, q in w.items() if k != 'name'})
            else: self.wear(**w)
        q = lib.group == 'body'; f, ft = lib.faces[q], lib.ft[q]
        gone = np.zeros(len(h.v), bool); gone[list(self.hide)] = True
        k = ~gone[f].any(1); tone = closet.complexion(spec['skin']); s = np.array(spec.get('tan', (1, 1, 1)))
        tone = np.dstack([tone[..., :3] * s, tone[..., 3]]).astype('f4')
        self.piece(h.v, f[k], lib.vt, ft[k], lib.W, tone, solid=True)
        for n, c in ((spec.get('brow', 'eyebrow001'), spec['hair']), ('eyelashes01', 0x090706)):
            self.wear(n, colour=c, alpha=True)
        e = h.fit(closet.folder('low-poly')); t = closet.image(f"{closet.data}/sys/eyes/materials/{spec.get('eyes', 'brown')}_eye.png")
        self.piece(e['v'], e['f'], e['vt'], e['ft'], e['W'], np.dstack([t[..., :3] * .72, t[..., 3]]).astype('f4'))

    def piece(self, v, f, vt, ft, W, tex, mask=0., solid=False, alpha=False, fold=0., quilt=0.):
        tri = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); tt = np.concatenate([ft[:, [0, 1, 2]], ft[:, [0, 2, 3]]])
        k = (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 2] != tri[:, 0]); tri, tt = tri[k], tt[k]
        u, i = np.unique(tri, return_inverse=True)
        f, uv, v, W = i.reshape(tri.shape), vt[tt], v[u], W[u]
        while fold and len(v) < 9000:
            f, uv, v, W = split(f, uv, v, W)
        self.parts.append(dict(v=v, f=f, uv=uv, W=W, tex=tex, mask=mask, solid=solid, alpha=alpha, fold=fold, quilt=quilt))

    def wear(self, name, colour=None, keep=0., region=None, push=0., mask=0., alpha=False, art=None, tex=None, fold=None, quilt=0., style=None):
        a = self.h.fit(self.closet.folder(name)); f, ft, v = a['f'], a['ft'], a['v']; hidden = a['hidden']
        if style: a['v'], f, ft = self.barber(style, a, f, ft); v = a['v']
        if region:
            from scipy.sparse import coo_matrix
            from scipy.sparse.csgraph import connected_components
            n = len(v); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]]]); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)))
            mid = np.array([v[lab == i, 1].mean() if (lab == i).any() else 0 for i in range(lab.max() + 1)]); low = mid < .0
            k = low[lab[f[:, 0]]] == (region == 'low')
            if k.all() or not k.any():
                k = (v[f, 1].mean(1) < .085) == (region == 'low')          # one welded piece
            f, ft = f[k], ft[k]; y = self.h.v[hidden, 1]; top = v[np.unique(f), 1]
            hidden = hidden[(y < top.max() - .015) if region == 'low' else (y > top.min() + .02)]
        self.hide.update(hidden.tolist())
        if push:
            n = np.zeros_like(v); t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); n = normals(v, t); v = v + n * push
        t = self.closet.texture(name) if tex is None else tex
        if colour is not None:
            t = dye(t, hexa(colour), keep, soft=.6 if mask else 1.) if not alpha else np.dstack([np.broadcast_to(hexa(colour), t.shape[:2] + (3,)), t[..., 3]]).astype('f4')
        if art:
            t = art(t)
        if fold is None:
            y = v[np.unique(f), 1]; fold = 0. if alpha or y.max() - y.min() < .25 or 'shoes' in name or 'hair' in self.closet.folder(name) else .006
        self.piece(v, f, a['vt'], ft, a['W'], t, mask, alpha=alpha, fold=fold, quilt=quilt)

    def barber(self, style, wig, f, ft):
        """Another cut from the same wig: `up` takes the fringe off the forehead, `thin` moves the
        hairline back at the temples, `bald` leaves a wreath, `bun` winds up a pony tail."""
        eye = (self.J('l-eye') + self.J('r-eye')) / 2; c = eye + [-.085, .02, 0]; ramp = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); v = wig['v'].copy()
        body = self.h.v[np.unique(self.lib.faces[self.lib.group == 'body'])]; head = body[(body[:, 1] > eye[1] - .10) & (np.linalg.norm(body - c, axis=1) < .17)]
        if style == 'bun':
            d = cKDTree(head).query(v)[0]; tail = (d > .026) & (v[:, 0] < c[0] - .05); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]]]); 
            y = v[tail, 1]; top, low = y.max(), y.min(); t = np.clip((top - v[:, 1]) / (top - low), 0, 1); tie = v[tail & (t < .12)].mean(0); bins = np.linspace(0, 1, 13); mid = np.array([v[tail & (abs(t - b) < .07)].mean(0) if (tail & (abs(t - b) < .07)).any() else tie for b in bins])
            m = np.stack([np.interp(t, bins, mid[:, k]) for k in range(3)], 1); q = v - m; phi = np.arctan2(q[:, 2], q[:, 0]); th = .35 + (np.pi - .5) * t ** .8; out = unit(tie - c) * [1, .35, 1]; out = unit(out); side = np.array([0, 0, 1.]); up = np.cross(side, out); B = tie * [1, 1, 0] + [0, 0, c[2]] + out * -.012 - [0, .010, 0]
            R = .030 + .0035 * np.sin(phi * 3 + t * 9); ball = B + (R * np.cos(th))[:, None] * out * -.75 + (R * np.sin(th) * np.cos(phi))[:, None] * up * 1.12 + (R * np.sin(th) * np.sin(phi))[:, None] * side * 1.22; v[tail] = ball[tail]; return v, f, ft
        tree = cKDTree(head); near = lambda p: head[tree.query(p, k=3)[1]].mean(1); rough = .006 * noise(v * 55, 11) + .004 * noise(v * 160, 12)
        if style == 'up':
            face = head[head[:, 0] > c[0]]; ft_ = cKDTree(face[:, 1:]); skin_x = lambda y, z: face[ft_.query(np.stack([y, z], 1), k=5)[1], 0].max(1)
            line = eye[1] + .066 - .16 * np.maximum(0, abs(v[:, 2] - c[2]) - .030) ** 1.0 + rough; y = v[:, 1]; w = ramp((.070 - abs(v[:, 2] - c[2])) / .018) * ramp((v[:, 0] - c[0] - .040) / .025); low = np.maximum(0, line - y); y2 = y + w * low * .90
            off = np.clip(v[:, 0] - skin_x(y, v[:, 2]), .003, .022); k = w * ramp(low / .012); v[:, 0] = v[:, 0] * (1 - k) + (skin_x(y2, v[:, 2]) + off * .55) * k; v[:, 1] = y2; return v, f, ft
        for _ in range(2):                                       # finer, or the edge is a row of shingles
            def halve(g, *of):
                e = np.sort(np.concatenate([g[:, [k, (k + 1) % 4]] for k in range(4)]), 1); u, i = np.unique(e, axis=0, return_inverse=True); i = i.reshape(4, -1).T; n_, m_ = len(of[0]), len(of[0]) + len(u); mid = np.arange(len(g)) + m_
                q = np.concatenate([np.stack([g[:, k], i[:, k] + n_, mid, i[:, k - 1] + n_], 1) for k in range(4)]); return (q, *[np.vstack([x, x[u].mean(1), x[g].mean(1)]) for x in of])
            f, v, wig['W'] = halve(f, v, wig['W']); ft, wig['vt'] = halve(ft, wig['vt'])
        rough = .006 * noise(v * 55, 11) + .005 * noise(v * 190, 12); a = np.arctan2(abs(v[:, 2] - c[2]), v[:, 0] - c[0])     # 0 at the nose, pi at the nape
        if style == 'bald': edge = eye[1] + .034 + .022 * ramp((a - 1.2) / 1.2) + rough - v[:, 1]
        else:                                                    # the peak stays, the corners go
            back = .004 + .029 * np.exp(-((abs(v[:, 2] - c[2]) - .046) / .017) ** 2); edge = np.where((v[:, 0] > c[0] + .01) & (v[:, 1] > eye[1] + .035), (c[0] + .094 - back + rough - .55 * np.maximum(0, v[:, 1] - eye[1] - .062)) - v[:, 0], .05)
        keep = (edge[f] > 0).any(1); p = near(v); flat = .22 + .78 * ramp(edge / (.040 if style == 'bald' else .022)); v = p + (v - p) * (flat if style == 'bald' else np.where(edge < .05, flat, 1.) * .82)[:, None]; return v, f[keep], ft[keep]

    def scarf(self, colour, art=None):
        """Wound twice round the neck, the upper turn tighter than the lower."""
        n = self.rest['neck_01']; hd = self.rest['head']; body = self.h.v[np.unique(self.lib.faces[self.lib.group == 'body'])]; ring = body[(body[:, 1] > n[1] - .01) & (body[:, 1] < n[1] + .06) & (np.linalg.norm((body - n)[:, [0, 2]], axis=1) < .12)]; o = np.array([ring[:, 0].mean(), 0, 0]); an = np.arctan2(ring[:, 2] - o[2], ring[:, 0] - o[0]); rd = np.hypot(ring[:, 2] - o[2], ring[:, 0] - o[0])
        A, T = 28, 9; V, F, uv, FT = [], [], [], []; bones = {b: i for i, b in enumerate(self.lib.bones)}
        for turn, (lift, wide, fat) in enumerate(((.012, .026, .024), (.044, .013, .020))):
            o0 = len(V)
            for i in range(A):
                p = i / A * 2 * np.pi; d = abs((an - p + np.pi) % (2 * np.pi) - np.pi) < .30; r = np.percentile(rd[d], 70) if d.any() else .06; r = np.clip(r, .045, .085) + wide; slope = -.026 * np.cos(p) * (1.2 if turn == 0 else .8) + .006 * np.sin(p * 2 + turn * 2)
                for j in range(T):
                    q = j / T * 2 * np.pi; f_ = fat * (1 + .16 * np.sin(3 * p + 2 * q + turn) + .10 * np.sin(7 * p - q)); R = r + f_ * .82 * np.cos(q); V.append([o[0] + R * np.cos(p), n[1] + lift + slope + f_ * 1.12 * np.sin(q), o[2] + R * np.sin(p)]); uv.append([i / A * 6, j / T])
            for i in range(A):
                for j in range(T): a, b, c, d = i * T + j, (i + 1) % A * T + j, (i + 1) % A * T + (j + 1) % T, i * T + (j + 1) % T; F.append([o0 + a, o0 + d, o0 + c, o0 + b])
        V = np.array(V); W = np.zeros((len(V), len(self.lib.bones))); k = np.clip((V[:, 1] - n[1]) / .09, .1, .8); W[:, bones['neck_01']] = k; W[:, bones['spine_03']] = 1 - k
        t = np.ones((64, 64, 4), 'f4'); g = np.arange(64); t[..., :3] = hexa(colour) * (.86 + .14 * np.sin(g / 64 * 2 * np.pi * 8))[:, None, None]
        if art: t[:, (g % 32) < 7, :3] = hexa(art); t[(g % 32) < 9, :, :3] = .5 * t[(g % 32) < 9, :, :3] + .5 * hexa(art)
        self.piece(V, np.array(F), np.array(uv), np.array(F), W, t.astype('f4'), fold=.0)

    def sewn(self, shape, colour, mask=0., loose=.03, fold=.006, quilt=0., cut=.30, neck=0.):
        """A long robe with sleeves, or a padded vest, cut from the suit and skirt that come with the base figure."""
        lib = self.lib; W = lib.W; v = self.h.v.copy(); own = W.argmax(1); names = np.array(lib.bones); part = names[own]
        pick = lambda g: lib.faces[lib.group == g]
        arm = np.char.startswith(part, 'upperarm') | np.char.startswith(part, 'lowerarm'); hand = np.isin(part, [n for n in names if n.startswith(('hand', 'thumb', 'index', 'middle', 'ring', 'pinky'))])
        head = np.isin(part, ('neck_01', 'head')); suit = pick('helper-tights'); y = v[:, 1]
        suit = suit[(y[suit].min(1) > -.03) & ~hand[suit].all(1) & ~(head[suit].all(1) & (y[suit].min(1) > self.rest['neck_01'][1] + .045))]
        if shape == 'vest':                                # to the hip, off at the shoulder seam, with a collar
            x = np.array([b.startswith(('upperarm', 'lowerarm')) for b in lib.bones]); sleeve = W[:, x].sum(1); suit = suit[(sleeve[suit].mean(1) < cut) & (y[suit].min(1) > -.045)]
            if neck:                                       # a waistcoat: no collar, and in front open down to the third button
                top_ = self.rest['neck_01'][1] - .012; at = v[suit].mean(1); front = at[:, 0] > self.rest['neck_01'][0]; suit = suit[(at[:, 1] < top_) & ~(front & (abs(at[:, 2]) < .012 + .25 * (at[:, 1] - top_ + neck)))]
        f = suit if shape == 'vest' else np.concatenate([suit, pick('helper-skirt')]); tri = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); n = normals(v, tri)
        # Sleeves widen to the wrist. The cloth hangs over chest and back and does not follow them.
        out = np.full(len(v), loose); a = arm & (W.max(1) > .3)
        for s, _ in SIDES:
            e, w = self.rest['lowerarm_' + s], self.rest['hand_' + s]; t = np.clip(((v - e) @ (w - e)) / ((w - e) @ (w - e)), 0, 1.1); k = a & np.char.endswith(part, '_' + s); out[k] = loose * (.8 + .9 * t[k])
        skirt = np.unique(pick('helper-skirt')); out[skirt] += .007; v = v + n * out[:, None]; tall = v[skirt, 1].copy(); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.maximum(np.bincount(e[:, 0], minlength=len(v)), 1)[:, None]
        for _ in range(9 if shape == 'robe' else 4):
            m = np.stack([np.bincount(e[:, 0], v[e[:, 1], c], len(v)) for c in range(3)], 1) / deg; m[np.bincount(e[:, 0], minlength=len(v)) == 0] = 0; k = np.bincount(e[:, 0], minlength=len(v)) > 0; v[k] = .5 * v[k] + .5 * m[k]
        if shape == 'vest': return self.piece(v, f, np.zeros((1, 2)), np.zeros_like(f), W, np.dstack([np.broadcast_to(hexa(colour), (4, 4, 3)), np.ones((4, 4))]).astype('f4'), mask, fold=fold, quilt=quilt)
        v[skirt, 1] = tall; low = tall.min(); hem = self.floor + .07; k = v[:, 1] < 0; v[k, 1] *= hem / low
        body = np.unique(lib.faces[lib.group == 'body']); under = ~hand & ~head & ~np.char.startswith(part, 'foot') & ~np.char.startswith(part, 'ball') & (y > self.floor + .10)
        self.hide.update(body[under[body]].tolist()); t = PLAIN.copy(); t[..., :3] = hexa(colour)
        self.piece(v, f, np.zeros((1, 2)), np.zeros_like(f), W, t, mask, fold=fold)

    # Pose ---------------------------------------------------------------
    def order(self):
        done, left = [], list(self.lib.bones)
        while left:
            for b in list(left):
                if self.parent[b] in (None, 'Root') or self.parent[b] in done:
                    done.append(b); left.remove(b)
        return done

    def matrices(self, R):
        out = {}
        for b in self.order():
            p, q = self.parent[b], self.rest[b]
            out[b] = about(R[b], q, q if p in (None, 'Root') else (out[p] @ np.append(q, 1))[:3])
        return out

    def pose(self, seat=.44, lean=0., twist=0., yaw=0., nod=0., arms='lap', legs='sit', rng=None, feet=.37, side=0., rise=0., apart=1., cross=''):
        r = rng or np.random.default_rng(1); j = lambda s: (r.random() - .5) * 2 * s
        z, y = np.array([0, 0, 1.]), np.array([0, 1., 0]); rest = self.rest; R = {b: np.eye(3) for b in self.lib.bones}
        tilt = .10 if legs == 'sit' else 0
        for b, t, u in (('pelvis', tilt + lean * .35, 0), ('spine_01', tilt * .6 + lean * .65, .3), ('spine_02', lean * .9, .65), ('spine_03', lean, 1)):
            R[b] = axis(y, twist * u) @ axis(z, t)
        if side:                                              # the hip gives way to one side and the shoulders to the other
            for b, u in (('pelvis', 1.), ('spine_01', .45), ('spine_02', -.10), ('spine_03', -.45)): R[b] = axis(np.array([1., 0, 0]), side * u) @ R[b]
        bent = getattr(self, 'stoop', 0.)                     # a back that no longer gets straight
        if bent:
            for b, u in (('spine_01', .25), ('spine_02', .7), ('spine_03', 1.15)): R[b] = R[b] @ axis(z, -bent * u)
        for s in 'lr':
            R['clavicle_' + s] = R['spine_03']
        R['neck_01'] = axis(y, (twist + yaw) * .5) @ axis(z, lean * .55 + nod * .4 - bent * .8); R['head'] = axis(y, twist + yaw) @ axis(z, nod)
        M = self.matrices(R); at = lambda b, p: (M[b] @ np.append(p, 1))[:3]
        eye = at('head', (self.J('l-eye') + self.J('r-eye')) / 2); T = R['spine_03']; self.eye = eye; self.gaze = R['head']
        # Where the head may be parted from the shoulders, unless a hand or a veil is in the way.
        high = {'phone', 'glass', 'raise', 'tele', 'lens', 'head', 'mouth', 'clapup', 'shade', 'over', 'chin'} & set((arms,) if isinstance(arms, str) else arms) or any(w['name'] == 'elvs_charity_veil1' for w in self.spec['wear'])
        global NECK; NECK = None if high else (1.3 * at('neck_01', rest['neck_01']) - .3 * at('head', rest['head']), twist + yaw)
        for s, k in SIDES:
            a, b, c = (rest[n + '_' + s] for n in ('thigh', 'calf', 'foot'))
            if legs == 'sit':
                ank = np.array([feet + j(.07), -seat - .09 + .095, k * (.13 + abs(j(.05))) * apart]); la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b)
                pole = np.array([.75, .75, k * (.19 + j(.05)) * apart ** 1.3]); over_ = bool(cross) and (cross[-1] == 'l') == (k < 0); dip = 0.
                # One leg over the other: at the knee (x), at the ankle (o), or the ankle on the knee (4).
                if cross[:1] == 'x': ank, pole, dip = (np.array([feet + .16, -seat + .16, -k * .13]), np.array([.55, .95, k * .02]), -.45) if over_ else (np.array([feet - .03, -seat + .005, k * .03]), np.array([.75, .75, k * .05]), 0.)
                elif cross[:1] == 'o': ank, pole, dip = (np.array([feet + .03, -seat + .075, -k * .05]), np.array([.75, .75, k * .16]), .35) if over_ else (np.array([feet, -seat + .015, k * .01]), np.array([.75, .75, k * .16]), .25)
                elif cross[:1] == '4' and over_: ank, pole = np.array([.40, .105, -k * .12]), np.array([.34, .16, k * .95])
                hip = a; knee = bend(hip, ank, la, lb, pole)
                n = np.cross(knee - hip, ank - hip); n *= np.sign(n[2])
                R['thigh_' + s] = frame(knee - hip, n) @ frame(b - a, z).T; R['calf_' + s] = frame(ank - knee, n) @ frame(c - b, z).T
                toe = rest['ball_' + s] - c; F = axis(y, np.arctan2(toe[2], toe[0]) - k * .22); F = axis(z, dip) @ F if dip else F; F = axis(np.array([1., 0, 0]), -k * 1.0) @ axis(y, k * .55) @ F if cross[:1] == '4' and over_ else F; R['foot_' + s] = R['ball_' + s] = F
            elif legs == 'kneel':                             # the right knee on the ground, toes tucked, the left foot ahead
                la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b); hip = a; low = hip[1] - la - .055
                if k > 0: knee = hip + unit(np.array([-.03, -1, .05])) * la; ank = knee + unit(np.array([-1, .30, -.04])) * lb
                else: ank = np.array([.40, low + .095, -.15]); knee = bend(hip, ank, la, lb, np.array([.75, .75, -.24]))
                n = np.cross(knee - hip, ank - hip); n *= np.sign(n[2])
                R['thigh_' + s] = frame(knee - hip, n) @ frame(b - a, z).T; R['calf_' + s] = frame(ank - knee, n) @ frame(c - b, z).T
                toe = rest['ball_' + s] - c; F = axis(y, np.arctan2(toe[2], toe[0]) - k * .12); R['foot_' + s] = R['ball_' + s] = (axis(z, -1.12) if k > 0 else np.eye(3)) @ F
            elif legs == 'stand':
                q = axis(np.array([1., 0, 0]), k * (.075 + j(.03))) @ axis(z, j(.05)); R['thigh_' + s] = q; R['calf_' + s] = axis(np.array([1., 0, 0]), k * .05); toe = rest['ball_' + s] - c; R['foot_' + s] = R['ball_' + s] = axis(y, np.arctan2(toe[2], toe[0]) - k * (.20 + j(.12)))
            elif legs in FEET:                                # where each foot stands: forwards, above the ground, outwards; toes out, heel up, knee out
                fx, fy, fz, out_, heel, knee_ = FEET[legs][0 if k < 0 else 1]; la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b); hip = at('pelvis', a); ank = np.array([fx, c[1] + fy - rise, k * fz]); knee = bend(hip, ank, la, lb, (hip + ank) / 2 + np.array([.6, 0, k * knee_]))
                n = np.cross(knee - hip, ank - hip); q_ = np.linalg.norm(n); n = n / q_ * np.sign(n[2]) if q_ > 1e-6 else z
                R['thigh_' + s] = frame(knee - hip, n) @ frame(b - a, z).T; R['calf_' + s] = frame(ank - knee, n) @ frame(c - b, z).T
                toe = rest['ball_' + s] - c; R['foot_' + s] = R['ball_' + s] = axis(y, -k * out_) @ axis(z, -heel) @ axis(y, np.arctan2(toe[2], toe[0]))
            sh = at('clavicle_' + s, rest['upperarm_' + s]); a, b, c = rest['upperarm_' + s], rest['lowerarm_' + s], rest['hand_' + s]
            la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b); S = sh[1]; pole = np.array([-.25, S - .45, k * getattr(self, 'elbows', .42)]); curl = 25; K = k
            kind = arms[0 if k < 0 else 1] if isinstance(arms, (tuple, list)) else arms
            if kind == 'lap':
                w = np.array([.29 + j(.05), .125, k * (.13 + j(.03))]); F, O = np.array([1, -.18, -k * .35]), np.array([0, .15, -k])
            elif kind == 'fold':
                w = np.array([.235 + .03 * (k > 0), S - .26 + .02 * k, -k * .035]) + T @ [0, 0, 0]; F, O = np.array([.12, .10 * k, -k]), np.array([.15, 1, 0]); pole = np.array([.02, S - .5, k * .5])
            elif kind in ('clapA', 'clapB'):
                g = .085 if kind == 'clapA' else .030
                w = np.array([.29, S - .20, k * g]); F, O = np.array([.75, .75, -k * .12 + k * (g - .03) * 3]), np.array([-.6, .7, 0]); curl = 10
            elif kind == 'phone':
                w = np.array([eye[0] + .235, eye[1] - .075, k * .072]); F, O = np.array([.25, 1, -k * .15]), np.array([-1, .2, 0]); curl = 40
            elif kind == 'glass':                             # field glasses, thumbs at the cheeks
                w = eye + np.array([.105, -.075, k * .078]); F, O = np.array([.30, .85, -k * .42]), np.array([-.75, .45, k * .3]); pole = np.array([.30, S - .60, k * .40]); curl = 48
            elif kind == 'lens':
                w = np.array([eye[0] + (.16 if k < 0 else .10), eye[1] - (.055 if k < 0 else .03), k * .055]); F, O = np.array([.7, .5, -k * .35]), np.array([-.4, 1, 0]); curl = 55
            elif kind == 'tele':
                w = np.array([eye[0] + (.24 if k < 0 else .045), eye[1] - (.085 if k < 0 else .055), k * (.03 if k < 0 else .075)]); F, O = np.array([.6, .5, -k * .3]), np.array([-.4, 1, 0]); curl = 55
            elif kind == 'read':
                w = np.array([.29, S - .34, k * .155]); F, O = np.array([.8, .35, -k * .20]), np.array([-.2, .3, k * .8]); curl = 35
            elif kind == 'shade':
                w = eye + np.array([.035, .035, k * .165]); F, O = np.array([.35, .10, -k]), np.array([1, -.1, 0]); pole = np.array([.1, S - .2, k * .7]); curl = 6
            elif kind == 'knees':
                w = np.array([.50, .155, k * .035]); F, O = np.array([.9, -.25, -k * .35]), np.array([0, 1, -k * .3]); pole = np.array([.2, 0, k * .5]); curl = 50
            elif kind == 'raise':
                w = sh + np.array([.10 + j(.06), (.44 if legs == 'stand' else .33) + j(.02), k * (.15 + j(.07))]); F, O = np.array([.05, 1, k * .1]), np.array([.3, 0, -k]); pole = sh + np.array([.1, .1, k * .6]); curl = 60 if r.random() < .5 else 8
            elif kind == 'cheer':                             # both fists up
                w = sh + np.array([.08, .41, k * .12]); F, O = np.array([.05, 1, k * .04]), np.array([.35, 0, -k]); pole = sh + np.array([.18, .05, k * .6]); curl = 80
            elif kind == 'head':
                w = eye + np.array([.015, .105, k * .115]); F, O = np.array([-.35, .55, -k * .75]), np.array([-.3, .7, k * .5]); pole = np.array([.18, S + .05, k * .75]); curl = 14
            elif kind == 'mouth':
                w = eye + np.array([.085, -.165, k * .035]); F, O = np.array([-.25, 1, -k * .35]), np.array([1, .2, k * .3]); pole = np.array([.25, S - .6, k * .35]); curl = 22
            elif kind == 'applaud':                           # hands together before the chest, everybody at a height of their own
                w = np.array([.30, S - .25 + .13 * getattr(self, 'high', .5), k * .034]); F, O = np.array([.62, .82, -k * .10]), np.array([-.7, .6, 0]); pole = np.array([.02, S - .90, k * .30]); curl = 10
            elif kind == 'clapup':
                w = np.array([.27, S + .035, k * .045]); F, O = np.array([.45, .9, -k * .05]), np.array([-.8, .5, 0]); curl = 10
            elif kind == 'cup':
                w = np.array([.30, S - .29, k * .10]); F, O = np.array([.75, .15, -k * .75]), np.array([-.1, 1, 0]); curl = 48
            elif kind == 'talk':
                w = np.array([.30, S - .30, k * .27]); F, O = np.array([.7, .45, k * .25]), np.array([-.3, .6, k * .8]); curl = 16
            elif kind == 'elbows':                            # forearms on the thighs, hands hanging between the knees
                w = np.array([.49, .055, k * .035]); F, O = np.array([.72, -.62, -k * .30]), np.array([.2, .8, -k * .4]); pole = np.array([.22, -.05, k * .62]); curl = 42
            elif kind == 'text':                              # the telephone low over the lap
                w = np.array([.315, S - .335, k * .072]); F, O = np.array([.80, .62, -k * .15]), np.array([-.62, .80, 0]); curl = 40
            elif kind == 'backrest':                          # over the back of the next seat
                w = sh + np.array([-.20, -.13, k * .345]); F, O = np.array([.25, -.85, k * .20]), np.array([.9, .1, -k * .4]); pole = sh + np.array([-.35, .15, k * .25]); curl = 24
            elif kind == 'belly':                             # folded over the belly
                w = np.array([.265, .165, k * .062]); F, O = np.array([.15, -.05, -k]), np.array([.25, 1, 0]); pole = np.array([-.05, S - .5, k * .55]); curl = 30
            elif kind == 'shin':                              # holds the ankle that lies on the knee
                w = np.array([.33, .20, k * .12]); F, O = np.array([.65, -.45, -k * .5]), np.array([.1, 1, 0]); curl = 46
            elif kind == 'tray':
                w = np.array([.335, S - .335, k * .175]); F, O = np.array([1, .06, -k * .12]), np.array([.0, .75, k * .65]); pole = sh + np.array([-.25, -.5, k * .25]); curl = 38
            elif kind == 'salver':                            # a tray on one flat hand, before the shoulder
                w = sh + np.array([.27, -.17, k * .06]); F, O = np.array([.92, .02, k * .38]), np.array([-.05, 1, 0]); pole = sh + np.array([-.05, -.7, k * .22]); curl = 6
            elif kind == 'lead':                              # a small hand in the own
                w = sh + np.array([.05, -.475, k * .17]); F, O = np.array([.05, -1, k * .20]), np.array([1, 0, 0]); pole = sh + np.array([-.3, -.3, k * .25]); curl = 46
            elif kind == 'led':
                w = sh + np.array([.06, -.22, k * .24]); F, O = np.array([.10, -.15, k]), np.array([.9, .2, 0]); pole = sh + np.array([-.2, -.4, k * .30]); curl = 44
            elif kind == 'rail':
                w = np.array([.40, self.floor + 1.12 - rise, k * .10]); F, O = np.array([.55, -.12, -k * .8]), np.array([0, 1, 0]); pole = np.array([.10, S - .5, k * .55]); curl = 30
            elif kind == 'over':
                w = sh + np.array([-.02, -.03, k * .40]); F, O = np.array([.35, -.25, k]), np.array([.2, 1, 0]); pole = sh + np.array([-.35, -.2, k * .3]); curl = 26
            elif kind == 'child':
                w = sh + np.array([.07, -.36, k * .25]); F, O = np.array([.5, -.45, k * .7]), np.array([.2, 1, 0]); pole = sh + np.array([-.35, -.25, k * .25]); curl = 24
            elif kind == 'hang':
                w = sh + np.array([.03, -.50, k * .075]); F, O = np.array([.08, -1, 0]), np.array([1, 0, 0]); pole = sh + np.array([-.3, -.3, k * .15]); curl = 28
            elif kind == 'aside':                             # down beside a wide coat
                w = sh + np.array([.045, -.485, k * .118]); F, O = np.array([.10, -1, k * .05]), np.array([1, 0, 0]); pole = sh + np.array([-.3, -.3, k * .28]); curl = 32
            elif kind == 'pocket':
                w = np.array([.055, .045, k * .205]); F, O = np.array([.25, -1, -k * .2]), np.array([1, .1, 0]); pole = sh + np.array([-.4, -.25, k * .3])
            elif kind == 'behind':
                w = np.array([-.17, .04, k * .02]); F, O = np.array([-.1, -.6, -k]), np.array([-.2, 1, 0]); pole = sh + np.array([-.35, -.3, k * .35])
            elif kind == 'back':                              # behind the back, one hand in the other
                w = np.array([-.158 - .012 * k, .052 - .020 * k, k * .040]); F, O = np.array([-.10, -.42, -k]), np.array([-.35, .9, 0]); pole = sh + np.array([-.35, -.3, k * .30]); curl = 46
            elif kind == 'hip':
                w = np.array([.02, .12, k * .22]); F, O = np.array([.7, -.45, -k * .55]), np.array([.2, .8, 0]); pole = sh + np.array([-.25, -.25, k * .6]); curl = 30
            elif kind == 'sheet':                             # a folded page held over the lap
                w = np.array([.300, S - .335, k * .075]); F, O = np.array([.62, .45, -k * .45]), np.array([.55, -.85, 0]); pole = np.array([.02, S - .55, k * .50]); curl = 34
            elif kind == 'grip':                              # holds the end of the towel before the breast
                w = np.array([.214, S - .205, k * .172]); F, O = np.array([.10, .34, -k * .95]), np.array([.12, 1, 0]); pole = np.array([.02, S - .6, k * .42]); curl = 80
            elif kind == 'rub':                               # the other hand works at the same end
                w = np.array([.200, S - .245, -k * .020]); F, O = np.array([-.05, .30, -k]), np.array([.75, .7, 0]); pole = np.array([.05, S - .6, k * .46]); curl = 50
            elif kind == 'knee':                              # bent a little, hands on the thighs
                w = np.array([.235, -.055, k * .185]); F, O = np.array([.80, -.62, -k * .22]), np.array([.35, .5, -k * .5]); pole = sh + np.array([-.25, -.35, k * .45]); curl = 24
            elif kind == 'hold':                              # hands on a rail, wide apart, arms nearly straight
                w = np.array([.37, self.floor + 1.16 - rise, k * .235]); F, O = np.array([.75, .10, -k * .25]), np.array([0, 1, 0]); pole = np.array([.0, S - .55, k * .60]); curl = 52
            elif kind == 'rake':
                w = np.array([.26 + .05 * k, .10 + .20 * k, .10]); F, O = np.array([.4, -.2, -k]), np.array([.2, 1, 0]); curl = 70
            elif kind == 'board':
                w = np.array([.27, S - .27, -.02]) if k < 0 else np.array([.25, S - .20, .10]); F, O = (np.array([.4, 0, 1.]), np.array([.4, .8, 0])) if k < 0 else (np.array([.7, -.1, -.7]), np.array([0, 1, 0])); curl = 45
            elif kind == 'clasp_':                            # one hand on the other in the lap
                w = np.array([.30, .135, k * .045]); F, O = np.array([.55, -.12, -k * .85]), np.array([.05, 1, 0]); curl = 30
            elif kind == 'thigh':
                w = np.array([.31 + j(.04), .115, k * (.17 + j(.02))]); F, O = np.array([1, -.22, -k * .12]), np.array([0, .2, -k]); curl = 22
            elif kind == 'chin':
                w = eye + np.array([.075, -.185, k * .045]); F, O = np.array([-.35, 1, -k * .30]), np.array([.8, .4, k * .5]); pole = np.array([.42, S - .55, k * .16]); curl = 58
            elif kind == 'brace':                             # the other arm across the waist, under the elbow
                w = np.array([.235, S - .33, -k * .03]); F, O = np.array([.12, .05, -k]), np.array([.15, 1, 0]); pole = np.array([.02, S - .5, k * .5])
            elif kind == 'fist':
                w = sh + np.array([.24, .02, -k * .01]); F, O = np.array([-.12, 1, -k * .10]), np.array([.35, 0, -k]); pole = sh + np.array([.12, -.6, k * .28]); curl = 78
            elif kind == 'pump':
                w = sh + np.array([.12, .40, k * .08]); F, O = np.array([.05, 1, 0]), np.array([.3, 0, -k]); pole = sh + np.array([.35, -.1, k * .5]); curl = 78
            elif kind == 'point':
                w = sh + np.array([.50, -.06, -k * .06]); F, O = np.array([1, -.06, -k * .10]), np.array([0, 1, -k * .3]); pole = sh + np.array([.2, -.6, k * .4]); curl = 34
            elif kind == 'drink':
                w = eye + np.array([.125, -.130, k * .055]); F, O = np.array([.25, .30, -k * .95]), np.array([-.55, .85, 0]); pole = np.array([.35, S - .55, k * .40]); curl = 48
            elif kind in ('highA', 'highB'):                  # clapping above the head
                g = .100 if kind == 'highA' else .030
                w = np.array([.17, S + .37, k * g]); F, O = np.array([.10, 1, -k * .10 + k * (g - .03) * 3]), np.array([-1, .10, -k * .12]); pole = sh + np.array([.18, .05, k * .6]); curl = 9
            elif kind == 'shout':                             # both hands round the mouth, for a call across the ring
                w = eye + np.array([.005, -.128, k * .098]); F, O = np.array([.80, .42, -k * .30]), np.array([-.42, .80, 0]); pole = np.array([.20, S - .42, k * .62]); curl = 20
            elif kind == 'wave':
                w = sh + np.array([.12, .36, k * .20]); F, O = np.array([.10, 1, k * .18]), np.array([.1, 0, -k]); pole = sh + np.array([.1, -.35, k * .6]); curl = 6
            elif kind == 'clasp':                             # both hands folded before the mouth
                w = eye + np.array([.120, -.180, k * .032]); F, O = np.array([-.15, 1, -k * .45]), np.array([.9, .1, -k * .4]); pole = np.array([.36, S - .55, k * .22]); curl = 52
            elif kind == 'nape':                              # hands behind the head, elbows wide
                w = eye + np.array([-.120, .030, k * .085]); F, O = np.array([-.35, .10, -k]), np.array([-.2, 1, 0]); pole = np.array([.05, S + .12, k * .85]); curl = 20
            elif kind == 'temple':                            # one hand to the side of the head
                w = eye + np.array([.045, -.050, k * .110]); F, O = np.array([-.50, .85, -k * .10]), np.array([.7, .4, 0]); pole = np.array([.34, S - .50, k * .34]); curl = 24
            if getattr(self, 'belly', 0) and kind in ('fold', 'brace', 'belly', 'cup', 'read', 'clapA', 'clapB', 'text', 'lap', 'shin'): w = w + [self.belly, 0, 0]      # hands go round what is in the way
            d = w - sh; L = np.linalg.norm(d); w = sh + d * min(1, .985 * (la + lb) / L); el = bend(sh, w, la, lb, pole)
            n = np.cross(el - sh, w - sh); n /= np.linalg.norm(n); m = np.cross(b - a, c - b); m /= np.linalg.norm(m)
            if n[2] * m[2] < 0 and abs(m[2]) > .2:
                m = -m
            R['upperarm_' + s] = frame(el - sh, n) @ frame(b - a, m).T; R['lowerarm_' + s] = frame(w - el, n) @ frame(c - b, m).T
            f = lambda i, q: self.J(f'{s}-finger-{i}-{q}'); along, over = f(3, 1) - c, f(2, 1) - f(5, 1); H = frame(F, O) @ frame(along, over).T; R['hand_' + s] = H
            pn = np.cross(along, over); pn /= np.linalg.norm(pn); pn = pn if pn @ np.array([0, -1, (1 if s == 'l' else -1) * .8]) > 0 else -pn
            for name, i in (('index', 2), ('middle', 3), ('ring', 4), ('pinky', 5)):
                own = f(i, 4) - f(i, 1); ax = over - own * (over @ own) / (own @ own); sg = 1 if axis(ax, .5) @ own @ pn > axis(ax, -.5) @ own @ pn else -1
                for q, g in enumerate((.7, 1.75, 2.4)):
                    R[f'{name}_0{q+1}_{s}'] = H @ axis(ax, sg * np.radians(curl * g))
            own = f(1, 4) - f(1, 2)
            for q, g in enumerate((.2, .4, .7)):
                R[f'thumb_0{q+1}_{s}'] = H @ axis(np.cross(own, along - over * .5), g * curl / 45)
        self.R = R; self.M = self.matrices(R); mats = [self.M[b] for b in self.lib.bones]; self.hands = {s: at_(self.M['hand_' + s], rest['hand_' + s]) for s in 'lr'}
        out = []
        for p in self.parts:
            v = skin(p['v'], p['W'], mats); n = normals(v, p['f'])
            if p['fold']:
                # Creases gather where the cloth is squeezed: waist, elbow, lap and knee.
                r0 = p['v']; w = np.sort(p['W'], 1); joint = np.clip(1.4 * (1 - w[:, -1]), 0, 1); warp = np.stack([noise(r0 * 9, 5), noise(r0 * 9, 6), noise(r0 * 9, 7)], 1) * .035; q = (r0 + warp) * [17, 46, 17]
                g = 1 - 2.2 * abs(noise(q, 1)); g2 = 1 - 2.2 * abs(noise((r0 + warp * 1.6) * [34, 60, 34], 2)); slack = .42 + .9 * joint + .35 * np.exp(-((r0[:, 1] - .10) / .10) ** 2)
                v = v + n * (p['fold'] * slack * (.75 * g + .4 * g2 + .5 * noise(r0 * 13, 3)))[:, None]; n = normals(v, p['f'])
                if p['quilt']:
                    # Down stitched into bands that run round the body.
                    v = v + n * (p['quilt'] * np.sqrt(abs(np.sin(np.pi * r0[:, 1] / .062))) - .5 * p['quilt'])[:, None]; n = normals(v, p['f'])
            out.append(dict(v=v, f=p['f'], n=n, uv=p['uv'], tex=p['tex'], mask=p['mask'], solid=p['solid'], alpha=p['alpha']))
        return out + self.props(arms)

    def prop(self, v, f, colour):
        v, f = np.asarray(v, float), np.asarray(f); t = np.ones((2, 2, 4), 'f4'); t[..., :3] = hexa(colour) if isinstance(colour, int) else colour
        # Flat faces keep their own corners.
        v = v[f].reshape(-1, 3); f = np.arange(len(v)).reshape(-1, 3); return dict(v=v, f=f, n=normals(v, f), uv=np.zeros((len(f), 3, 2)), tex=t, mask=0., solid=False, alpha=False)

    def box(self, c, size, R, colour):
        s = np.array(size) / 2; v = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * s @ R.T + c
        f = [[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]]; return self.prop(v, f, colour)

    def tube(self, a, b, r, colour, n=14, r2=None):
        d = unit(b - a); x = unit(np.cross(d, [0, 1, .1])); y = np.cross(d, x); t = np.linspace(0, 2 * np.pi, n, endpoint=False); c = np.cos(t)[:, None] * x + np.sin(t)[:, None] * y
        v = np.vstack([a + c * r, b + c * (r2 or r), [a], [b]]); f = []
        for i in range(n):
            k = (i + 1) % n; f += [[i, k, k + n], [i, k + n, i + n], [k, i, 2 * n], [i + n, k + n, 2 * n + 1]]
        return self.prop(v, f, colour)

    def props(self, arms):
        out = []; e = self.eye; G = self.gaze; L, Rr = self.hands['l'], self.hands['r']; mid = (L + Rr) / 2
        if arms == 'phone':
            out.append(self.box(mid + [.035, .10, 0], (.009, .074, .15), axis([0, 0, 1], .06), 0x101114))
        if arms == 'text': out.append(self.box(mid + [.105, .030, 0], (.009, .074, .15), axis([0, 0, 1], -.72), 0x101114))
        for s, k in SIDES:
            if (arms[0 if k < 0 else 1] if isinstance(arms, (tuple, list)) else None) == 'cup':
                c = self.hands[s] + [.075, .02, -k * .055]; out.append(self.tube(c - [0, .045, 0], c + [0, .055, 0], .029, self.spec.get('cup', 0xe9e4d8), 10, r2=.036))
        if arms == 'lens':
            c = e + G @ [.085, .0, 0]; out += [self.box(c, (.06, .09, .135), G, 0x121214), self.tube(c + G @ [.02, 0, 0], c + G @ [.15, 0, 0], .037, 0x161618, r2=.043), self.box(c + G @ [.0, .055, 0], (.05, .03, .05), G, 0x121214)]
        if arms == 'tele':
            c = e + G @ [.075, -.01, 0]; X = lambda a: c + G @ [a, 0, 0]
            out += [self.box(c, (.07, .11, .15), G, 0x121214), self.box(c + G @ [0, .065, 0], (.05, .03, .05), G, 0x121214)]
            for a, b, r, q, col in ((.03, .10, .036, .046, 0x17171a), (.10, .20, .050, .052, 0xe6e3da), (.20, .25, .054, .054, 0x1b1b1e), (.25, .36, .056, .066, 0xe6e3da), (.36, .375, .067, .067, 0xa32a20), (.375, .40, .068, .069, 0xe6e3da), (.40, .52, .076, .081, 0x17171a)):
                out.append(self.tube(X(a), X(b), r, col, 18, r2=q))
            m = X(.22); f = np.array([m[0] - .02, self.floor + .02, m[2]]); out.append(self.tube(m - [0, .05, 0], f, .016, 0x222226, 8))
        if arms == 'read':
            q = axis([0, 0, 1], .75); s = self.spec.get('paper', 0xe9e6dc)
            for k in (-1, 1):
                out.append(self.box(mid + [.105, .060, k * .075], (.004, .21, .148), axis([0, 1, 0], k * .16) @ q, s))
            out.append(self.box(mid + [.112, .050, -.075], (.004, .09, .11), axis([0, 1, 0], -.16) @ q, 0x2f6fb0))
        g = self.spec.get('glasses')
        if g:
            dark = g == 'sun'; le, re = self.J('l-eye'), self.J('r-eye'); M = self.M['head']; to = lambda p: (M[:3, :3] @ np.asarray(p).T).T + M[:3, 3]
            for c, k in ((le, -1), (re, 1)):
                t = np.linspace(0, 2 * np.pi, 20, endpoint=False); u, w = np.cos(t), np.sin(t); sx, sy = .0245, .0195
                ring = np.stack([c[0] + .0275 - .10 * abs(k * .004 + u * sx) ** 1.3, c[1] - .002 + np.sign(w) * abs(w) ** .8 * sy, c[2] + k * .003 + np.sign(u) * abs(u) ** .85 * sx], 1)
                cen = np.array([c[0] + .030, c[1] - .002, c[2] + k * .003]); v = np.vstack([ring, [cen]]); i = np.arange(20); f = np.stack([i, (i + 1) % 20, np.full(20, 20)], 1)
                if dark:
                    p = self.prop(to(v), f, 0x0b0b0d); n = unit(G @ [1, 0, k * .12]); p['n'] = np.tile(n, (len(p['v']), 1)); out.append(p)
                for i in range(20):
                    out.append(self.tube(to(ring[i]), to(ring[(i + 1) % 20]), .0013, 0x151212, 5))
                out.append(self.tube(to(c + [.025, .004, k * .029]), to(c + [-.075, .006, k * .046]), .0016, 0x151212, 5))
            out.append(self.tube(to(le + [.0275, .003, .021]), to(re + [.0275, .003, -.021]), .0014, 0x151212, 5))
        return out


def at_(M, p):
    return (M @ np.append(p, 1))[:3]


def shade(parts, k=40, reach=.35):
    """Sky light reaching every vertex, with the lap and the folds in their own shadow."""
    import trimesh
    V, F, o = [], [], 0
    for p in parts:
        if not p['alpha']:
            V.append(p['v']); F.append(p['f'] + o); o += len(p['v'])
    ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(np.vstack(V), np.vstack(F), process=False)); r = np.random.default_rng(2)
    for p in parts:
        n = p['n']; N = len(n); t = np.cross(n, np.where(abs(n[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]])); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; s = np.cross(n, t); acc, tot = np.zeros(N), np.zeros(N)
        for i in range(k):
            u = (i + r.random(N)) / k; q = r.random(N) * 2 * np.pi; m = np.sqrt(u); d = t * (m * np.cos(q))[:, None] + s * (m * np.sin(q))[:, None] + n * np.sqrt(1 - u)[:, None]
            a = p['v'] + n * .004; w = .55 + .45 * d[:, 1]; loc, ri, _ = ray.intersects_location(a, d, multiple_hits=False); x = np.full(N, 9.); x[ri] = np.linalg.norm(loc - a[ri], axis=1)
            acc += w * np.clip(x / reach, 0, 1) ** .6; tot += w
        p['ao'] = acc / tot


@nb.njit(cache=True, fastmath=True)
def draw(P, N, A, F, UV, tex, mask, alpha, cull, zb, out):
    H, W = zb.shape; th, tw = tex.shape[0], tex.shape[1]
    for t in range(len(F)):
        a, b, c = F[t]; x0, y0, x1, y1, x2, y2 = P[a, 0], P[a, 1], P[b, 0], P[b, 1], P[c, 0], P[c, 1]
        area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(area) < 1e-9 or (cull and area > 0):
            continue
        for y in range(max(0, int(np.ceil(min(y0, y1, y2) - .5))), min(H - 1, int(np.floor(max(y0, y1, y2) - .5))) + 1):
            for x in range(max(0, int(np.ceil(min(x0, x1, x2) - .5))), min(W - 1, int(np.floor(max(x0, x1, x2) - .5))) + 1):
                px, py = x + .5, y + .5
                w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area; w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area; w2 = 1 - w0 - w1
                if w0 < 0 or w1 < 0 or w2 < 0:
                    continue
                z = w0 * P[a, 2] + w1 * P[b, 2] + w2 * P[c, 2]
                if z <= zb[y, x]:
                    continue
                u = (w0 * UV[t, 0, 0] + w1 * UV[t, 1, 0] + w2 * UV[t, 2, 0]) * tw; v = (1 - (w0 * UV[t, 0, 1] + w1 * UV[t, 1, 1] + w2 * UV[t, 2, 1])) * th
                i, j = int(np.floor(v)) % th, int(np.floor(u)) % tw; e = tex[i, j]
                if alpha:
                    h = np.sin(x * 12.9898 + y * 78.233) * 43758.5453; h -= np.floor(h)
                    if e[3] < .12 + .7 * h:
                        continue
                elif e[3] < .4:
                    continue
                zb[y, x] = z; s = w0 * A[a] + w1 * A[b] + w2 * A[c]
                nx = w0 * N[a, 0] + w1 * N[b, 0] + w2 * N[c, 0]; ny = w0 * N[a, 1] + w1 * N[b, 1] + w2 * N[c, 1]; nz = w0 * N[a, 2] + w1 * N[b, 2] + w2 * N[c, 2]
                if nz < 0:
                    nx, ny, nz = -nx, -ny, -nz
                o = out[y, x]; o[0] = e[0] * s; o[1] = e[1] * s; o[2] = e[2] * s; o[3] = 1; o[4] = nx; o[5] = ny; o[6] = nz; o[7] = mask


def picture(parts, az, el, w, h, scale, base, ss=4):
    """scale: pixels per metre. The hips stand at the middle, base metres above the lower edge."""
    D = np.array([np.cos(el) * np.cos(az), np.sin(el), np.cos(el) * np.sin(az)]); X = unit(np.cross([0, 1., 0], D)); Y = np.cross(D, X)
    zb = np.full((h * ss, w * ss), -1e9); out = np.zeros((h * ss, w * ss, 8), 'f4'); B = np.stack([X, Y, D], 1)
    for p in sorted(parts, key=lambda p: p['alpha']):
        q = p['v'] @ B; P = np.stack([(q[:, 0] * scale + w / 2) * ss, (h - (q[:, 1] + base) * scale) * ss, q[:, 2]], 1)
        draw(P, p['n'] @ B, p['ao'], p['f'].astype('i8'), p['uv'].astype('f8'), p['tex'], float(p['mask']), p['alpha'], p['solid'], zb, out)
    o = out.reshape(h, ss, w, ss, 8).mean((1, 3)); a = np.maximum(o[..., 3:4], 1e-6)
    return np.dstack([o[..., :3] / a, o[..., 3:4], o[..., 4:] / a])




# Wardrobe -------------------------------------------------------------------
# Cloth that takes its colour in the game is made in white and marked by a mask,
# so one person can play many and a whole stand can be dressed for a country, a
# season and the weather. Trousers, shirts under a jacket, hats and hair keep
# the quiet colours they are made with.
WHITE = 0xe6e6e6
PLAIN = np.ones((4, 4, 4), 'f4')
NAVY, INK, GREY, KHAKI, STONE, OLIVE, DENIM, ECRU = 0x232c40, 0x1c1e23, 0x565a60, 0x8f8068, 0xb3a78f, 0x4b4e3b, 0x36455c, 0xd9d2c2


def cloth(name, **k): return dict(name=name, colour=k.pop('colour', WHITE), mask=k.pop('mask', 1.), **k)
def lined(a, b, n): return lambda t: stripes(t, np.full(3, a), np.full(3, b), n)
def checked(a, b, n): return lambda t: plaid(t, np.full(3, a), np.full(3, b), n)


def starched(t):
    """A white shirt, and a black tie where the picture of the shirt has its own."""
    t = t.copy(); h, w = t.shape[:2]; t[..., :3] = hexa(0xefece4); t[:int(.27 * h), int(.5 * w):, :3] = hexa(0x15161a); return t


def sewn(t):
    """The black buttons of a polo shirt are three squares of the figure's picture and become a stain. The game draws them."""
    t = t.copy(); dark = t[..., :3].max(2) < .02; t[dark, :3] = np.median(t[~dark][:, :3], 0); return t


def top(kind, male, under=0xe9e7e0):
    """What is worn above the waist, inner layer first."""
    if kind == 'tee': return [cloth('elvs_crude_t-shirt_male' if male else 'joepal_crude_t-shirt_female', push=.005)]
    if kind == 'tuck': return [cloth('toigo_basic_tucked_t-shirt', push=.005)]
    if kind == 'stripe': return [cloth('elvs_crude_t-shirt_male' if male else 'joepal_crude_t-shirt_female', push=.005, art=lined(.85, .30, 50))]
    if kind == 'polo': return [cloth('namuhekam_male_polo_shirt', push=.010, fold=.004, art=sewn)]
    if kind == 'shirt': return [cloth('elvs_male_shirt_untucked_bd1', push=.004)] if male else [cloth('female_elegantsuit01', region='high', push=.004, tex=PLAIN)]
    if kind == 'check': return [cloth('male_casualsuit03', region='high', push=.004, art=checked(.85, .36, 54))]
    if kind == 'peasant': return [cloth('elvs_ruffle_sleeve_peasant_blouse_1', push=.004, tex=PLAIN)]
    if kind == 'knit': return [cloth('mindfront_knitted_sweater_02' if male else 'mindfront_knitted_sweater_01', push=.005)]
    if kind == 'jumper': return [cloth('toigo_fisherman_sweater' if male else 'janexx_old_female_sweater', push=.005)]
    if kind == 'hoodie': return [cloth('elvs_hooded_sweat_jacket1', push=.008, fold=.008)]
    if kind == 'field': return [cloth('male_casualsuit05', region='high', push=.006)]
    if kind == 'parka': return [cloth('elvs_emt_uniform_jacket_male' if male else 'elvs_emt_uniform_jacket_female', push=.006, tex=PLAIN, fold=.009)]
    if kind == 'coat': return [cloth('janexx_old_female_sweater', colour=under, mask=0., push=.003), cloth('mindfront_cardigan_long_open_front', push=.026, tex=PLAIN, fold=.007)]
    if kind == 'gilet':
        inner = dict(name='elvs_male_shirt_untucked_bd1', colour=under, push=.003) if male else dict(name='janexx_old_female_sweater', colour=under, push=.002)
        return [inner, cloth('vest', loose=.030, fold=.004, quilt=.012)]
    if kind == 'crew':                                     # one uniform for the ring crew: a padded vest over a dark red shirt
        return [dict(name='elvs_male_shirt_untucked_bd1', colour=0x5e1a22, push=.003) if male else dict(name='janexx_old_female_sweater', colour=0x5e1a22, push=.002), cloth('vest', loose=.030, fold=.004, quilt=.012)]
    if kind == 'suit': return [dict(name='mindfront_m_suit_01', push=.002)] if male else [dict(name='toigo_female_suit_2', colour=under, keep=0.)]
    # For the boxes at the ring and those who wait there.
    if kind == 'navysuit': return [dict(name='toigo_male_suit_3', push=.002)]
    if kind == 'darksuit': return [dict(name='toigo_male_suit_tie_and_jacket', push=.002)]
    if kind == 'costume': return [dict(name='toigo_female_suit', region='high', push=.002)]
    if kind == 'trousersuit': return [cloth('toigo_female_suit_2', keep=0.)]
    if kind == 'waiter': return [dict(name='elvs_male_shirt_tie_tucked1', art=starched, push=.003), dict(name='vest', colour=0x17181b, loose=.016, fold=.002, neck=.25)]
    if kind == 'tweed': return [dict(name='male_elegantsuit01', colour=0x6a5f4c, keep=.25)]
    if kind == 'thobe': return [cloth('robe')]
    if kind == 'abaya': return [dict(name='robe', colour=0x15151a, loose=.042, fold=.007)]
    if kind == 'dress': return [cloth('toigo_camisole_dress_with_full_skirt', push=.004)]
    raise ValueError(kind)


def legs(kind, male):
    if kind == 'none': return []
    if kind == 'breeches': return [dict(name='punkduck_female_tight_jeans', colour=0xcfc7b4, push=.003, fold=.003), dict(name='punkduck_riding_boots', colour=0x1a1816, push=.013)]
    if kind == 'navybreeches': return [dict(name='punkduck_female_tight_jeans', colour=0x262d3d, push=.003, fold=.003), dict(name='punkduck_riding_boots', colour=0x2c1d14, push=.013)]
    c = dict(beige=STONE, khaki=KHAKI, navy=NAVY, black=INK, grey=GREY, white=ECRU, dark=DENIM, blue=None)[kind]
    if male: return [dict(name='male_casualsuit04', region='low', push=.003) if c is None else dict(name='elvs_male_trouser', colour=c, push=.003) if kind != 'dark' else dict(name='punkduck_male_classic_jeans', push=.003)]
    return [dict(name='female_casualsuit01', region='low', push=.003) if c is None else dict(name='punkduck_female_tight_jeans', colour=c, push=.003, fold=.003)]


def hat(kind):
    if kind == 'cap': return [dict(name='toigo_maga_hat', tex=PLAIN, colour=NAVY, fold=0, push=.005)]
    if kind == 'capw': return [dict(name='toigo_maga_hat', tex=PLAIN, colour=ECRU, fold=0, push=.005)]
    if kind == 'capg': return [dict(name='toigo_maga_hat', tex=PLAIN, colour=0x2d3b30, fold=0, push=.005)]
    if kind == 'panama': return [dict(name='fedora_cocked', colour=0xe0d8c4, fold=0, push=.004)]
    if kind == 'flat': return [dict(name='elvs_male_flat_cap1', colour=0x5d5546, fold=0, push=.003)]
    if kind == 'knit': return [dict(name='mindfront_knitted_hat_01', colour=0x3a3f4a, fold=0, push=.003)]
    if kind == 'knitw': return [dict(name='mindfront_knitted_hat_01', colour=0xc9c2b4, fold=0, push=.003)]
    if kind == 'wide': return [dict(name='culturalibre_cl_don_quixote_hat', tex=PLAIN, colour=0xcbb78c, fold=0, push=.003)]
    if kind == 'ghutra': return [dict(name='elvs_charity_veil1', tex=PLAIN, colour=0xe9e6df, fold=.004, push=.004)]
    if kind == 'shayla': return [dict(name='elvs_charity_veil1', tex=PLAIN, colour=0x17171c, fold=.004, push=.004)]
    if kind == 'bowler': return [dict(name='culturalibre_cl_bowler_hat', colour=0x1b1c20, fold=0, push=.003)]
    return []


DARK, BROWN, FAIR, SAND, GINGER, SILVER, STEEL = 0x17120f, 0x33241c, 0x5c4c3e, 0x82756a, 0x4c3026, 0x96928b, 0x5a5753
CHESTNUT, MOUSE = 0x3f2a20, 0x4b4038
# sex, years, descent, build, hair, its colour, top, legs, hat, glasses, at rest, turn of the head, and in what weather
SEATED = [
    ('m', 45, 'c', .5, 'short01', BROWN, 'polo', 'beige', 'cap', 'sun', 'lap', .1, 'S'),
    ('f', 38, 'c', .4, 'long01', FAIR, 'tuck', 'blue', '', 'sun', 'lap', -.5, 'S'),
    ('m', 64, 'c', .7, 'short04', SILVER, 'shirt', 'khaki', 'panama', 'sun', 'fold', .1, 'S'),
    ('f', 57, 'c', .5, 'toigo_curled_under_bob', SAND, 'peasant', 'white', 'wide', 'sun', 'read', .0, 'S'),
    ('m', 28, 'a', .4, 'short02/up', DARK, 'tee', 'dark', '', None, 'knees', .2, 'S'),
    ('f', 24, 'c', .3, 'ponytail01', CHESTNUT, 'tee', 'dark', '', None, 'knees', .35, 'S'),
    ('m', 36, 'b', .5, 'short01', DARK, 'polo', 'navy', '', 'sun', 'lap', -.1, 'S'),
    ('f', 47, 'a', .4, 'toigo_curled_under_bob', DARK, 'shirt', 'black', '', 'sun', 'lap', .1, 'SM'),
    ('f', 11, 'c', .4, 'braid01/up', BROWN, 'tee', 'blue', '', None, 'knees', .0, 'SK'),
    ('m', 9, 'c', .4, 'short01', SAND, 'stripe', 'navy', 'cap', None, 'lap', .2, 'SK'),
    ('f', 68, 'c', .6, 'short03/up', SILVER, 'knit', 'beige', '', 'clear', 'lap', .0, 'SM'),
    ('m', 52, 'c', .6, 'short04/thin', STEEL, 'check', 'beige', '', None, ('lap', 'cup'), .15, 'SM'),
    ('f', 34, 'c', .4, 'elvs_daisy_hair', BROWN, 'gilet', 'dark', '', None, 'fold', .1, 'M'),
    ('m', 41, 'c', .5, 'culturalibre_hair_05', MOUSE, 'gilet', 'khaki', '', None, 'lap', -.15, 'M'),
    ('m', 58, 'c', .6, 'short04/bald', STEEL, 'suit', 'none', '', 'clear', 'lap', .1, 'SMF'),
    ('f', 43, 'c', .4, 'elvs_short_daisy_hair', CHESTNUT, 'suit', 'none', '', None, 'read', .0, 'SMF'),
    ('f', 29, 'b', .4, 'ponytail01/bun', DARK, 'hoodie', 'black', '', None, ('cup', 'lap'), .45, 'M'),
    ('m', 23, 'c', .4, 'short02/up', BROWN, 'jumper', 'dark', '', None, 'knees', .0, 'M'),
    ('m', 67, 'c', .6, 'short04', SILVER, 'field', 'grey', 'flat', None, 'fold', .1, 'M'),
    ('f', 61, 'c', .6, 'bob02/up', SILVER, 'field+wine', 'navy', '', 'clear', 'lap', -.45, 'M'),
    ('m', 46, 'c', .5, 'short01/thin', BROWN, 'field+grey', 'dark', '', None, 'lap', .1, 'MW'),
    ('f', 33, 'a', .4, 'long01', DARK, 'parka', 'black', 'knitw', None, 'fold', .2, 'W'),
    ('m', 42, 'c', .6, 'short01', DARK, 'thobe', 'none', 'ghutra', 'sun', 'lap', .1, 'G'),
    ('f', 51, 'c', .5, 'elvs_short_daisy_hair', FAIR, 'coat+oat', 'black', '', None, 'lap', .3, 'W'),
    ('f', 34, 'c', .5, 'short01', DARK, 'abaya', 'none', 'shayla', None, 'fold', -.2, 'G'),
    ('f', 27, 'c', .4, 'elvs_hazel_hair', SAND, 'parka+check', 'dark', '', None, 'phone', .0, 'MW'),
    ('f', 12, 'c', .4, 'long01', BROWN, 'parka', 'dark', 'knit', None, 'lap', .1, 'WK'),
    ('m', 39, 'a', .5, 'short01/up', DARK, 'shirt', 'black', '', 'clear', 'fold', -.4, 'SM'),
]
# How people sit once they have settled. Three for each: forwards (1), back (2), and away from the ring (3).
def sits(i, s):
    left = 'l' if i % 2 else 'r'; pair = lambda a, b: (a, b) if i % 2 else (b, a)
    return dict(
        elbows=dict(arms='elbows', lean=-.62, nod=.36, apart=1.45), prop=dict(arms=pair('chin', 'thigh'), lean=-.46, nod=.20), wide=dict(arms='thigh', lean=-.20, nod=.08, apart=1.65),
        slump=dict(arms='belly' if i % 3 == 0 else 'fold', lean=.25, nod=-.14, feet=.60, cross='o' + left), cross=dict(arms='lap', lean=.08, nod=.0, cross='x' + left), four=dict(arms=pair('shin', 'lap'), lean=.13, nod=-.03, cross='4' + left),
        backrest=dict(arms=pair('backrest', 'lap'), lean=.13, twist=.10 if i % 2 else -.10, nod=-.02, cross='x' + left if s['body']['gender'] < .5 else '', apart=1.5), turn=dict(arms=pair('talk' if i % 4 < 2 else 'lap', 'thigh'), lean=-.06, twist=.44, yaw=.62, nod=.02), text=dict(arms='text', lean=-.12, nod=-.52))
def rests(i):
    """The three of somebody who sits in the stand."""
    row = seat_row(i); male, robe, child = row[0] == 'm', row[6] in ('thobe', 'abaya'), row[1] < 13
    if robe: return ['prop', 'slump', 'turn']
    if child: return ['elbows', 'slump', 'turn']
    return [(['elbows', 'wide', 'prop'] if male else ['prop', 'elbows', 'elbows'])[i % 3], (['slump', 'four', 'backrest', 'cross'] if male else ['cross', 'backrest', 'slump', 'cross'])[i // 2 % 4], 'text' if i % 3 == 1 else 'turn']
# Bodies that the first lines do not have: a belly over the belt, a back that has bent, shoulders like a door, all legs.
MORE = [
    ('m', 54, 'c', .5, 'short04/thin', STEEL, 'shirt', 'khaki', '', 'sun', 'wide', .1, 'SM', dict(weight=1., muscle=.30, height=.46, belly=.095, more=[('stomach/stomach-pregnant-incr', .85), ('stomach/stomach-tone-decr', .9), ('neck/neck-double-incr', .6)], sit=['wide', 'slump'])),
    ('f', 59, 'c', .5, 'elvs_short_daisy_hair', SAND, 'peasant', 'white', '', 'sun', 'belly', -.1, 'SM', dict(weight=1., muscle=.28, height=.40, belly=.07, more=[('stomach/stomach-pregnant-incr', .42), ('stomach/stomach-tone-decr', .7), ('hip/hip-scale-horiz-incr', .5)], sit=[dict(arms='belly', lean=.03, nod=-.02, apart=1.25), 'turn'])),
    ('f', 82, 'c', .5, 'short03/up', SILVER, 'knit', 'beige', '', 'clear', 'lap', .0, 'SMW', dict(weight=.42, muscle=.2, height=.22, stoop=.34, sit=[dict(arms='clasp_', lean=-.10, nod=.14), 'turn'])),
    ('m', 79, 'c', .5, 'short04/bald', SILVER, 'field', 'grey', 'panama', 'clear', 'knees', .0, 'SMW', dict(weight=.40, muscle=.2, height=.36, stoop=.27, sit=[dict(arms='elbows', lean=-.40, nod=.26, apart=1.2), 'cross'])),
    ('m', 16, 'c', .5, 'culturalibre_hair_05', MOUSE, 'hoodie', 'dark', '', None, 'text', .0, 'SM', dict(weight=.22, muscle=.30, height=.74, proportions=.85, sit=[dict(arms='text', lean=.10, nod=-.62, feet=.56, apart=1.5), 'elbows'])),
    ('f', 15, 'c', .5, 'long01', SAND, 'tee', 'blue', '', None, 'lap', .3, 'SM', dict(weight=.24, muscle=.32, height=.60, proportions=.85, sit=[dict(arms='elbows', lean=-.52, yaw=.55, twist=.18, nod=.24, cross='xl'), 'turn'])),
    ('m', 33, 'b', .5, 'short01', DARK, 'tee', 'beige', '', None, 'elbows', .1, 'S', dict(weight=.66, muscle=1., height=.62, more=[('torso/measure-shoulder-dist-incr', .6)], sit=['elbows', 'backrest'])),
    ('m', 47, 'c', .5, 'short01', BROWN, 'polo', 'navy', 'cap', 'sun', 'backrest', .1, 'S', dict(weight=.94, muscle=.42, height=.55, belly=.07, more=[('stomach/stomach-pregnant-incr', .62), ('stomach/stomach-tone-decr', .7)], sit=[dict(arms=('lap', 'backrest'), lean=.16, twist=-.10, nod=-.03, apart=1.6), dict(arms=('thigh', 'cup'), lean=-.05, apart=1.6)])),
    ('f', 36, 'c', .5, 'bob02/up', CHESTNUT, 'shirt', 'black', '', 'clear', 'read', .0, 'SM', dict(weight=.92, muscle=.34, height=.48, belly=.045, more=[('stomach/stomach-tone-decr', .6), ('hip/hip-scale-horiz-incr', .5)], sit=[dict(arms='read', lean=-.08, nod=-.40, cross='xr'), 'backrest'])),
    ('m', 8, 'c', .5, 'short02', FAIR, 'stripe', 'navy', '', None, 'lap', .2, 'SMK', dict(weight=.45, muscle=.4, height=.80, sit=[dict(arms='thigh', lean=-.24, nod=.16, feet=.36, seat=.36, apart=1.3), dict(arms=('lap', 'point'), lean=-.20, nod=.10, feet=.36, seat=.36)])),
]
def seat_row(i):
    if i < len(SEATED): return SEATED[i]
    if i >= len(SEATED) + len(FANS): return MORE[i - len(SEATED) - len(FANS)]
    who, head, up = FANS[i - len(SEATED)]; row = list(SEATED[who]); row[6], row[8] = up, head; return tuple(row)
def settled(i, s, k=0):
    """The words for `pose`: the k-th way in which one of MORE sits."""
    a = s['sit'][k]; return sits(i, s)[a] if isinstance(a, str) else a
# Where each picture of somebody who sits lies on the sheet.
def cells(i):
    n = len(SEATED); m = n + len(FANS)
    if i < n: return list(range(i * 25, i * 25 + 25)) + list(range(736 + i * 15, 751 + i * 15))
    return list(range(n * 25 + (i - n) * 5, n * 25 + (i - n) * 5 + 5)) if i < m else list(range(736 + n * 15 + (i - m) * 30, 766 + n * 15 + (i - m) * 30))
FANS = [(0, 'capw', 'polo'), (5, '', 'stripe'), (17, 'cap', 'hoodie')]
YOUNG = dict(m=['young_caucasian_male', 'young_caucasian_male2', 'toigo_light_skin_male_bronze', 'toigo_light_skin_male_freckles'], f=['young_caucasian_female', 'young_caucasian_female2', 'toigo_light_skin_female_bronze', 'toigo_light_skin_female_freckles'])


STANDING = [
    ('m', 47, 'c', .5, 'short01', BROWN, 'polo', 'beige', 'cap', 'sun', 'fold', .1, 'S'),
    ('f', 35, 'c', .4, 'ponytail01', FAIR, 'tee', 'blue', '', 'sun', ('hip', 'hang'), -.3, 'S'),
    ('m', 56, 'c', .6, 'short04/thin', STEEL, 'suit', 'none', '', 'clear', 'behind', .1, 'SMF'),
    ('f', 44, 'c', .4, 'toigo_curled_under_bob', BROWN, 'shirt', 'white', '', 'sun', ('hang', 'cup'), .4, 'SM'),
    ('m', 38, 'c', .5, 'short01', DARK, 'gilet', 'khaki', 'capg', None, 'pocket', -.1, 'M'),
    ('m', 26, 'c', .4, 'culturalibre_hair_05', MOUSE, 'tee', 'dark', '', None, 'phone', .0, 'S'),
    ('f', 52, 'c', .5, 'short03/up', FAIR, 'gilet+navy', 'dark', '', None, 'fold', .2, 'M'),
    ('f', 22, 'c', .3, 'ponytail01/bun', CHESTNUT, 'tuck', 'breeches', '', None, ('hang', 'hip'), .1, 'S'),
    ('m', 63, 'c', .6, 'short04', SILVER, 'field', 'grey', 'flat', None, 'behind', .0, 'M'),
    ('f', 30, 'b', .4, 'braid01/up', DARK, 'hoodie', 'black', '', None, ('pocket', 'hang'), -.2, 'SM'),
    ('f', 58, 'c', .5, 'bob02/up', SAND, 'peasant', 'white', 'wide', 'sun', 'read', .0, 'S'),
    ('f', 32, 'a', .4, 'long01', DARK, 'parka+grey', 'black', '', None, ('pocket', 'cup'), .3, 'MW'),
    ('m', 44, 'c', .6, 'short02/up', BROWN, 'check', 'beige', '', None, ('pocket', 'talk'), .7, 'SM'),
    ('f', 26, 'c', .4, 'ponytail01', SAND, 'jumper', 'navybreeches', '', None, 'fold', .0, 'M'),
    ('m', 40, 'c', .6, 'short01', DARK, 'thobe', 'none', 'ghutra', None, 'behind', .1, 'G'),
    ('f', 36, 'c', .5, 'short01', DARK, 'abaya', 'none', 'shayla', None, 'fold', -.1, 'G'),
    # People who take part: two who wave, three who cheer, the press, stewards, the ring crew, officials.
    ('m', 29, 'c', .4, 'short01/up', BROWN, 'polo', 'dark', '', None, ('hang', 'raise'), .1, 'M'),
    ('f', 27, 'c', .4, 'elvs_short_daisy_hair', CHESTNUT, 'tee', 'blue', '', None, ('hang', 'raise'), .0, 'M'),
    ('m', 33, 'c', .5, 'short01', DARK, 'tee', 'beige', 'cap', None, 'raise', .0, 'M'),
    ('f', 25, 'c', .4, 'ponytail01', FAIR, 'tuck', 'dark', '', None, 'raise', .1, 'M'),
    ('m', 41, 'b', .5, 'short04/bald', DARK, 'shirt', 'black', '', None, 'raise', .0, 'M'),
    ('f', 37, 'c', .4, 'ponytail01', DARK, ('polo', 0x2a2d33, 0x33475c), 'black', 'cap', None, 'tele', 0, 'J'),
    ('m', 45, 'c', .6, 'short04', STEEL, ('polo', 0xbdb7a9, 0x33475c), 'khaki', 'capw', None, 'tele', 0, 'J'),
    ('m', 34, 'b', .5, 'short01', DARK, ('polo', 0x34383f, 0x6f6a5c), 'black', 'cap', None, 'tele', 0, 'J'),
    ('m', 50, 'c', .5, 'short04', STEEL, ('polo', 0x22304a, 0), 'beige', 'cap', None, 'behind', 0, 'J'),
    ('f', 31, 'c', .4, 'ponytail01', BROWN, ('polo', 0x22304a, 0), 'beige', 'cap', 'sun', ('hang', 'hip'), 0, 'J'),
    ('m', 24, 'c', .4, 'short01', SAND, ('polo', 0x22304a, 0), 'beige', 'cap', None, 'fold', 0, 'J'),
    ('f', 20, 'c', .4, 'ponytail01', FAIR, ('polo', 0x7e332a, 0), 'navy', '', None, 'hang', 0, 'J'),
    ('m', 22, 'c', .5, 'short01', BROWN, ('polo', 0x7e332a, 0), 'navy', '', None, ('pocket', 'hang'), 0, 'J'),
    ('f', 54, 'c', .5, 'bob02/up', SAND, 'suit', 'none', 'panama', None, 'read', 0, 'J'),
    ('m', 61, 'c', .6, 'short04', SILVER, 'suit', 'none', 'panama', None, 'behind', 0, 'J'),
    ('m', 57, 'c', .5, 'short04', STEEL, 'suit', 'none', 'bowler', None, 'fold', 0, 'J'),
]
# People of the sport at the rail: boots, breeches, padded vests, a coffee. The
# last eight pictures show two people each, for the price of one.
RAIL = [
    ('f', 24, 'c', .4, 'ponytail01/bun', BROWN, 'gilet', 'breeches', '', None, 'rail', .1, 'M'),
    ('m', 48, 'c', .5, 'short01', BROWN, 'field', 'dark', 'cap', None, 'rail', -.2, 'M'),
    ('f', 45, 'c', .5, 'toigo_curled_under_bob', FAIR, 'gilet', 'dark', '', 'sun', 'rail', .5, 'M'),
    ('m', 60, 'c', .6, 'short04', SILVER, 'jumper', 'khaki', 'flat', None, 'rail', .1, 'M'),
    ('f', 28, 'c', .4, 'ponytail01', SAND, 'tuck', 'breeches', 'cap', None, 'rail', -.3, 'SM'),
    ('m', 33, 'c', .5, 'culturalibre_hair_05', BROWN, 'polo', 'beige', '', 'sun', 'rail', .2, 'S'),
    ('f', 39, 'c', .4, 'elvs_short_daisy_hair', CHESTNUT, 'shirt', 'blue', '', 'sun', ('hang', 'talk'), .9, 'SM'),
    ('m', 52, 'c', .6, 'short04/bald', STEEL, 'check', 'khaki', '', None, ('pocket', 'cup'), -.8, 'M'),
    ('f', 19, 'c', .3, 'braid01/up', MOUSE, 'hoodie', 'breeches', '', None, 'pocket', .2, 'MW'),
    ('f', 31, 'c', .4, 'long01', DARK, 'tee', 'navybreeches', '', 'sun', ('hip', 'cup'), -.2, 'S'),
    ('m', 43, 'c', .5, 'short03/up', DARK, 'shirt', 'dark', '', 'sun', 'fold', .1, 'SM'),
    ('f', 29, 'a', .4, 'long01', DARK, 'parka', 'black', 'knitw', None, 'pocket', .1, 'MW'),
    ('m', 35, 'c', .5, 'short01', FAIR, 'gilet', 'dark', 'cap', None, ('pocket', 'talk'), .7, 'M'),
    ('m', 27, 'b', .5, 'short01', DARK, 'polo', 'navy', '', None, 'phone', 0, 'SM'),
    ('f', 62, 'c', .6, 'short03/up', SILVER, 'knit', 'beige', '', 'clear', 'read', 0, 'SM'),
    ('f', 50, 'c', .5, 'culturalibre_hair_05', SAND, 'field+check', 'beige', '', None, 'behind', .1, 'M'),
    ('f', 47, 'c', .5, 'bob02/up', BROWN, 'coat+wine', 'black', '', None, 'fold', -.1, 'W'),
    ('m', 22, 'c', .4, 'short01', BROWN, 'hoodie', 'grey', 'cap', None, 'pocket', 0, 'M'),
    ('f', 21, 'c', .3, 'long01', SAND, 'stripe', 'blue', '', None, ('hang', 'pocket'), .4, 'S'),
    ('f', 10, 'c', .4, 'braid01/up', BROWN, 'tee', 'navybreeches', '', None, 'behind', .1, 'SK'),
    ('m', 66, 'c', .6, 'short04', SILVER, 'tweed', 'none', 'flat', None, 'behind', 0, 'M'),
    ('f', 41, 'c', .4, 'ponytail01/bun', BROWN, 'suit', 'none', '', 'sun', ('hang', 'cup'), .3, 'SMF'),
    ('m', 37, 'c', .5, 'short01', DARK, 'thobe', 'none', 'ghutra', 'sun', 'fold', .2, 'G'),
    ('m', 55, 'c', .6, 'short01', STEEL, 'thobe', 'none', 'ghutra', None, 'behind', 0, 'G'),
]
# Two rows of the list above, how each holds the arms, the turn of both heads, and when.
PAIRS = [(1, 2, ('pocket', 'over'), ('hang', 'pocket'), .3, -.3, 'M'), (5, 18, ('pocket', 'over'), 'fold', .2, -.2, 'S'), (10, 9, 'fold', ('cup', 'hang'), .8, -.7, 'S'), (7, 19, ('pocket', 'child'), 'hang', .0, .2, 'SM'),
         (0, 8, 'rail', 'rail', .7, -.6, 'M'), (12, 11, 'rail', ('talk', 'cup'), .2, -.8, 'MW'), (3, 14, 'behind', 'read', .3, .0, 'M'), (4, 6, 'rail', 'fold', .1, -.7, 'SM')]


# The second of two in one picture wears a colour of their own.
QUIET = [0xd3cfc4, 0x2c3850, 0x8298ae, 0x6d2f36, 0x3b4438, 0xc9c5ba, 0x4a5260, 0x9aa5ad]


def people_in(kind): return {'upright': len(RAIL) + len(PAIRS) + UPRIGHT, 'seated': len(SEATED) + len(FANS) + len(MORE), 'standing': len(STANDING), 'rail': len(RAIL) + len(PAIRS)}[kind]


SCARF = dict(grey=dict(colour=0x6b6f76), wine=dict(colour=0x5a2830), check=dict(colour=0x8a7a5e, art=0x2e3440), navy=dict(colour=0x26304a), oat=dict(colour=0x9a8f7c), moss=dict(colour=0x50563e, art=0x8f7f55))


def dressed(i, row, over=None):
    """A person from one line of the tables."""
    rng = np.random.default_rng(7100 + i); sex, years, race, build, hair, tint, up, low, head, glass, act, yaw, when, *own = row; male = sex == 'm'; own = own[0] if own else {}
    # The slider runs from birth at 0 over ten or so at .19 and twenty-five at .5 to ninety at 1.
    age = float(np.interp(years, [0, 11, 25, 90], [0, .1875, .5, 1])); era = 'young' if years < 44 else 'middleage' if years < 60 else 'old'; long = {'c': 'caucasian', 'a': 'asian', 'b': 'african'}[race]
    s = dict(body=dict(gender=float(male), age=age, muscle=.42 + .16 * rng.random(), weight=.34 + .46 * build, height=.42 + .16 * rng.random(), proportions=.6 + .2 * rng.random(), race=tuple(float(k == race) for k in 'cba'), cup=.3 + .3 * rng.random()),
             skin=f'{era}_{long}_' + ('male' if male else 'female'), eyes=['brown', 'blue', 'green', 'brownlight'][i % 4] if race == 'c' else 'brown', hair=tint, brow=['eyebrow001', 'eyebrow002', 'eyebrow006', 'eyebrow009'][i % 4])
    if era == 'young' and race == 'c': s['skin'] = YOUNG[sex][2 if when == 'G' else i % 4]
    k = .10 * rng.random(); s['tan'] = (.95 - .4 * k, .96 - .8 * k, 1 - k)
    if isinstance(up, str): up = up.split('+')[0]
    under = [0xb8b0a0, 0x7f91a4, 0x2b3344, 0x8f8878][i % 4] if up in ('gilet', 'coat') else [0x3d3a3a, 0x5a5f68, 0x232c40, 0x2a3f46][i % 4]
    if isinstance(up, tuple):                              # a shirt for the job, and a bib over it for the press
        w = [dict(name='namuhekam_male_polo_shirt', colour=up[1], push=.010, fold=.004, art=sewn)] + ([dict(name='toigo_keyhole_tank_top', tex=PLAIN, colour=up[2], push=.026, fold=.007)] if up[2] else [])
    else: w = top(up, male, under)
    w += legs(low, male); boots = 'breeches' in low
    if not boots: w.append(dict(name='shoes04', colour=INK) if up in ('suit', 'navysuit', 'darksuit', 'costume', 'trousersuit', 'waiter') else dict(name=['shoes05', 'shoes06', 'shoes01'][i % 3], colour=[0xc9c4ba, 0x2a2724, 0x4a3526, 0x2c3240][i % 4]))
    if '+' in str(row[6]): w.append(dict(name='scarf', **SCARF[row[6].split('+')[1]]))
    hair, _, style = hair.partition('/'); h = hat(head); w.append(dict(name=hair, colour=tint, keep=0., **(dict(push=-.009) if h else {}), **(dict(style=style) if style else {}))); s['wear'] = w + h
    s['glasses'] = glass; s['paper'] = [0xe9e5da, 0x35557a, 0xe9e5da][i % 3]; s['act'] = act; s['yaw'] = yaw; s['when'] = when
    for k_ in ('weight', 'muscle', 'height', 'proportions', 'more'):
        if k_ in own: s['body'][k_] = own[k_]
    for k_ in ('stoop', 'belly', 'sit'):
        if k_ in own: s[k_] = own[k_]
    return s


# Pictures -------------------------------------------------------------------
AZ = np.radians([-58, -29, 0, 29, 58])
SIT = dict(w=128, h=176, scale=118., base=.53)         # hips at the origin
UP = dict(w=128, h=176, scale=81.)                     # the same cell for a person on their feet


def finish(sheet, out, name):
    """Colour spreads past the outline so that no dark rim appears at a distance."""
    from scipy.ndimage import distance_transform_edt as edt
    a = sheet[..., 3]; idx = edt(a < .35, return_distances=False, return_indices=True); full = sheet[idx[0], idx[1]]
    rgb = np.dstack([srgb(full[..., :3]), a]); Image.fromarray((rgb * 255 + .5).astype('u1'), 'RGBA').save(f'{out}/{name}.webp', quality=84, method=6, exact=True)
    n = full[..., 4:8].copy(); H, W = a.shape; wash = n[..., 3].reshape(H // 2, 2, W // 2, 2).max((1, 3)); n = n.reshape(H // 2, 2, W // 2, 2, 4).mean((1, 3)); n[..., :3] /= np.linalg.norm(n[..., :3], axis=2, keepdims=True) + 1e-6
    # The mask of the cloth travels in the alpha channel, which stays exact: a blurred
    # one lets the white of the cloth through. For the same reason a cell of four counts
    # as cloth when any of them is. It keeps to the upper half, so that no
    # decoder can lose the slopes beneath it.
    Image.fromarray((np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, np.full(n.shape[:2], .5), .5 + .5 * wash]) * 255 + .5).astype('u1'), 'RGBA').save(f'{out}/{name}-relief.webp', quality=88, method=6, exact=True)
    print(name, [os.path.getsize(f'{out}/{name}{e}.webp') // 1024 for e in ('', '-relief')], 'KB')


# RESTS=1 draws only what the first 28 do besides, for a sheet that has all the rest.
RESTS = os.environ.get('RESTS') == '1'


def seated(p, i, s, rays=40, az=AZ):
    """Five things a seated person does: watch, clap twice, take it badly, and get up."""
    rng = np.random.default_rng(300 + i); act = s['act']; yaw = s['yaw']; lap = act == 'knees'; out = []
    watch = dict(arms=act, lean=(-.42 - .12 * rng.random()) if lap else .10 * rng.random() - .10, twist=yaw * .3, yaw=yaw * (act not in ('phone', 'read')), nod=-.40 if act == 'read' else .22 if lap else -.04)
    clap = dict(lean=-.10, yaw=yaw * .3, nod=.02)
    if 'sit' in s: watch = settled(i, s)
    bad = dict(arms='head' if i % 3 else 'mouth', lean=-.16 if i % 3 else -.26, yaw=0, nod=-.20 if i % 2 else -.05)
    for k in () if RESTS and 'sit' not in s else (watch, dict(arms='clapA', **clap), dict(arms='clapB', **clap), bad):
        q = p.pose(rng=np.random.default_rng(i), **k); shade(q, rays); out += [picture(q, a, .06, SIT['w'], SIT['h'], SIT['scale'], SIT['base']) for a in az]
    if not RESTS or 'sit' in s:
        p.high = i * .618 % 1 * (.1 if i in (35, 37) else 1)  # broad shoulders rise with the elbows
        q = p.pose(arms='applaud' if i % 2 else 'raise', legs='stand', lean=-.03, nod=.05, rng=np.random.default_rng(i)); shade(q, rays)
        out += [picture(q, a, .06, UP['w'], UP['h'], UP['scale'], -p.floor + .02) for a in az]
    for k in [settled(i, s, 1)] if 'sit' in s else [sits(i, s)[n] for n in rests(i)]:
        q = p.pose(rng=np.random.default_rng(i), **k); shade(q, rays); out += [picture(q, a, .06, SIT['w'], SIT['h'], SIT['scale'], SIT['base']) for a in az]
    return out


# Who stands claps too. From the ring one sees them from the front, and from far away.
UPRIGHT = 16                                           # so many of the standing are guests


def applause(i, rays=24):
    """The people at the rail and then the standing: hands apart, hands together, arms up."""
    rail = i < people_in('rail'); two = rail and i >= len(RAIL); out = []
    who = [PAIRS[i - len(RAIL)][k] for k in (0, 1)] if two else [i if rail else i - people_in('rail')]
    folk = [Person(*SHOP, dressed(n + (200 if rail else 100), (RAIL if rail else STANDING)[n])) for n in who]; quiet = hexa(QUIET[i % 8])
    for k in range(3):
        parts = []
        for m, p in enumerate(folk):
            arms = ('clapA', 'clapB', 'clapup' if (i + m) % 2 else 'raise')[k if not m or k == 2 else 1 - k]
            q = p.pose(arms=arms, legs='stand', lean=-.10 if rail and k < 2 else -.03, yaw=0., nod=.03, rng=np.random.default_rng(i + 50 * m))
            for part in q if two else []:
                part['v'] = part['v'] + [0, folk[0].floor - p.floor, (m - .5) * .45]
                if m and part['mask']: part['tex'] = np.dstack([part['tex'][..., :3] * quiet, part['tex'][..., 3]]).astype('f4'); part['mask'] = 0.
            parts += q
        shade(parts, rays); out += [picture(parts, a, .06, UP['w'] // 2, UP['h'] // 2, UP['scale'] / 2, -folk[0].floor + .02) for a in AZ]
    return out


def job(a):
    data, kind, i, *rest = a; proof = bool(rest)
    global SHOP
    try: SHOP
    except NameError: SHOP = (Library(data + '/mpfb/data', data + '/sys'), Closet(data))
    az = np.radians([25]) if proof else AZ; rays = 14 if proof else 40; hand = None
    if kind == 'seated' and not len(SEATED) <= i < len(SEATED) + len(FANS):
        s = dressed(i, seat_row(i)); p = Person(*SHOP, s); out = seated(p, i, s, rays, az)
    elif kind == 'seated':
        s = dressed(i, seat_row(i)); p = Person(*SHOP, s)
        q = p.pose(arms=('lap', 'raise'), yaw=.1, lean=-.05, nod=.03, rng=np.random.default_rng(i)); shade(q, rays); out = [picture(q, a, .06, SIT['w'], SIT['h'], SIT['scale'], SIT['base']) for a in az]; hand = p.hands['r'] + [.01, .07, 0]
    elif kind == 'upright': return i, [o.astype('f4') for o in applause(i, rays)], 'M', None
    else:
        az = np.radians([25]) if proof else np.arange(8) * np.pi / 4; table = STANDING if kind == 'standing' else RAIL
        def stand(n, act, yaw):
            s = dressed(n + (100 if kind == 'standing' else 200), table[n]); p = Person(*SHOP, s); r = np.random.default_rng(700 + i + n); reach = 'rail' in act
            return s, p, p.pose(arms=act, legs='stand', yaw=0 if act in ('tele', 'phone', 'read') else yaw, twist=0 if reach else yaw * .25, nod=-.38 if act == 'read' else -.05, lean=-.05 if act == 'tele' else -.34 if act == 'rail' else 0, rng=r)
        if kind == 'rail' and i >= len(RAIL):
            a_, b_, *k, when = PAIRS[i - len(RAIL)]; s, p, q = stand(a_, k[0], k[2]); _, p2, q2 = stand(b_, k[1], k[3]); s['when'] = when
            for part, dz in [(o, -.225) for o in q] + [(o, .225) for o in q2]:
                part['v'] = part['v'] + [0, 0 if dz < 0 else p2.floor - p.floor, dz] if dz < 0 else part['v'] + [0, p.floor - p2.floor, dz]
            # Only the first takes the colour of the game, or they would dress alike.
            quiet = hexa(QUIET[i % 8])
            for part in q2:
                if part['mask']: part['tex'] = np.dstack([part['tex'][..., :3] * quiet, part['tex'][..., 3]]).astype('f4'); part['mask'] = 0.
            q = q + q2; scale = 112.
        else:
            act = table[i][10]; s, p, q = stand(i, act, table[i][11]); hand = p.hands['r'] - [0, p.floor, 0] + [.01, .07, 0]; scale = 112. if 'raise' in act else 131.
        shade(q, rays); out = [picture(q, a, .05, 128, 256, scale, -p.floor + .02) for a in az]
    return i, [o.astype('f4') for o in out], s['when'], None if hand is None else np.round(hand, 3).tolist()


def proof(data, out, kind, n):
    """Everyone once from the front quarter, twice as large, on grey."""
    from multiprocessing import Pool
    with Pool(2) as pool: rows = [im for _, im, *_ in pool.imap(job, [(data, kind, i, 1) for i in range(n)])]
    k = max(len(r) for r in rows); h, w = rows[0][0].shape[:2]; per = max(1, 14 * 128 // (w * k)); S = np.full((h * ((n + per - 1) // per), w * k * per, 3), .10)
    for i, r in enumerate(rows):
        for j, o in enumerate(r):
            y, x = i // per * h, (i % per * k + j) * w; m = o[..., 7:8]; c = o[..., :3] * (1 - m + m * np.array([.10, .13, .20])[None, None]) if i % 2 else o[..., :3]
            light = .35 + .9 * np.clip(o[..., 4:7] @ unit(np.array([.4, .6, .7])), 0, 1)[..., None]; S[y:y + h, x:x + w] = S[y:y + h, x:x + w] * (1 - o[..., 3:4]) + c * light * 1.6 * o[..., 3:4]
    Image.fromarray((srgb(S) * 255).astype('u1')).save(out)


def necks(data, out):
    """The neck in every picture, across and up in parts of the cell, and which way the face is turned."""
    import base64
    global picture, shade
    def shade(*a): pass
    def picture(parts, az, el, w, h, scale, base):
        if NECK is None: return np.array([.5, 2, 0])
        D = np.array([np.cos(el) * np.cos(az), np.sin(el), np.cos(el) * np.sin(az)]); X = unit(np.cross([0, 1., 0], D)); Y = np.cross(D, X); q, turn = NECK
        return np.array([.5 + q @ X * scale / w, (q @ Y + base) * scale / h, turn])
    rows, start = [], {}
    for kind in ('seated', 'standing', 'rail'):
        start[kind] = len(rows)
        for i in range(people_in(kind)):
            o = job((data, kind, i))[1]
            if kind == 'rail' and i >= len(RAIL): o = [np.array([.5, 2, 0])] * 8
            if kind == 'seated':
                rows += [np.zeros(3)] * (max(cells(i)) + 1 - len(rows))
                for c, q in zip(cells(i), o): rows[c] = q
            else: rows += o
    text = base64.b64encode((np.array(rows) * 8192).round().astype('<i2').tobytes()).decode()
    open(out, 'w').write(f'// The neck in every picture of the public: across, up, and the turn of the\n// face, in 1/8192. Written by tools/assets/people/crowd.py --necks.\nexport const neckAt={json.dumps(start).replace(chr(34), "").replace(" ", "")}\nexport const necks=\'{text}\'\n'); print(len(rows), start, len(text))


def longer(a, size):
    b = np.zeros((*size, a.shape[2]), a.dtype); b[:len(a)] = a; return b


def main():
    from multiprocessing import Pool
    data, out = sys.argv[1:3]
    if len(sys.argv) > 4 and sys.argv[3] == '--proof': return proof(data, out, sys.argv[4], people_in(sys.argv[4]))
    if '--necks' in sys.argv: return necks(data, out)
    os.makedirs(out, exist_ok=True)
    for kind, n, cw, ch, cols, size in (('seated', people_in('seated'), 128, 176, 32, (8192, 4096)), ('standing', people_in('standing'), 128, 256, 16, (4096, 2048)), ('rail', people_in('rail'), 128, 256, 16, (4096, 2048)), ('upright', people_in('upright'), 64, 88, 32, (2048, 2048))):
        ask = {a.split(':')[0]: a.split(':')[1:] for a in sys.argv[3:]}
        if kind not in ask if ask else kind == 'upright': continue
        some = [int(q) for q in ask[kind][0].split(',')] if ask.get(kind) else None
        sheet = longer(np.load(f'{out}/{kind}.npy').astype('f4'), size) if some else np.zeros((*size, 8), 'f4'); when, hands = [], []
        with Pool(int(os.environ.get('JOBS', 2))) as pool:
            for i, im, f, h in pool.imap(job, [(data, kind, i) for i in some or range(n)]):
                at = cells(i) if kind == 'seated' else range(i * 15, i * 15 + 15) if kind == 'upright' else range(i * 8, i * 8 + 8); at = at[-len(im):]
                for j, o in enumerate(im):
                    k = at[j]; y, x = k // cols * ch, k % cols * cw; sheet[y:y + ch, x:x + cw] = o
                when.append(f); hands.append(h); print(kind, i, flush=True)
        np.save(f'{out}/{kind}.npy', sheet.astype('f2')); finish(sheet, out, kind); print(kind, json.dumps(when), {i: h for i, h in enumerate(hands) if h})


if __name__ == '__main__':
    main()

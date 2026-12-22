"""The public: people dressed from CC0 wardrobes, posed and pictured from
several sides, so that a full stand costs two triangles a head.

    crowd.py DATA OUT [first last]      stands and paddock pictures
    crowd.py DATA OUT --staff           officials as solid figures
"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numba as nb
from PIL import Image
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
        for d in ('sys/clothes', 'packs/clothes', 'sys/hair', 'sys/eyebrows', 'sys/eyelashes', 'sys/eyes'):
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


def dye(tex, colour, keep=.0, white=None):
    """Recolour cloth but keep its shading; a print survives as a tone."""
    a = tex.copy(); y = a[..., :3] @ LUM; ref = np.percentile(y[a[..., 3] > .5], 60) if white is None else white
    k = np.clip(y / max(ref, 1e-3), 0, 1.6)[..., None]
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


class Person:
    def __init__(self, lib, closet, spec):
        self.lib, self.closet, self.spec = lib, closet, spec
        h = self.h = Human(lib, **spec['body'])
        J = self.J = lambda n: h.joint('joint-' + n)
        self.root = (J('l-upper-leg') + J('r-upper-leg')) / 2; h.v -= self.root; h.root = self.root
        self.floor = -self.root[1]
        self.parent = {b: (lib.rig[b]['parent'] or None) for b in lib.bones}
        self.rest = {b: h.ends(b)[0] for b in lib.bones}; self.bone = {b: i for i, b in enumerate(lib.bones)}
        self.parts, self.hide = [], set()
        for w in spec['wear']:
            self.wear(**(w if isinstance(w, dict) else dict(name=w)))
        q = lib.group == 'body'; f, ft = lib.faces[q], lib.ft[q]
        gone = np.zeros(len(h.v), bool); gone[list(self.hide)] = True
        k = ~gone[f].any(1); tone = closet.complexion(spec['skin']); s = np.array(spec.get('tan', (1, 1, 1)))
        tone = np.dstack([tone[..., :3] * s, tone[..., 3]]).astype('f4')
        self.piece(h.v, f[k], lib.vt, ft[k], lib.W, tone, solid=True)
        for n, c in ((spec.get('brow', 'eyebrow001'), spec['hair']), ('eyelashes01', 0x090706)):
            self.wear(n, colour=c, alpha=True)
        e = h.fit(closet.folder('low-poly')); t = closet.image(f"{closet.data}/sys/eyes/materials/{spec.get('eyes', 'brown')}_eye.png")
        self.piece(e['v'], e['f'], e['vt'], e['ft'], e['W'], np.dstack([t[..., :3] * .72, t[..., 3]]).astype('f4'))

    def piece(self, v, f, vt, ft, W, tex, mask=0., solid=False, alpha=False, fold=0.):
        tri = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); tt = np.concatenate([ft[:, [0, 1, 2]], ft[:, [0, 2, 3]]])
        k = (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 2] != tri[:, 0]); tri, tt = tri[k], tt[k]
        u, i = np.unique(tri, return_inverse=True)
        f, uv, v, W = i.reshape(tri.shape), vt[tt], v[u], W[u]
        while fold and len(v) < 9000:
            f, uv, v, W = split(f, uv, v, W)
        self.parts.append(dict(v=v, f=f, uv=uv, W=W, tex=tex, mask=mask, solid=solid, alpha=alpha, fold=fold))

    def wear(self, name, colour=None, keep=0., region=None, push=0., mask=0., alpha=False, art=None, tex=None, fold=None):
        a = self.h.fit(self.closet.folder(name)); f, ft, v = a['f'], a['ft'], a['v']; hidden = a['hidden']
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
            t = dye(t, hexa(colour), keep) if not alpha else np.dstack([np.broadcast_to(hexa(colour), t.shape[:2] + (3,)), t[..., 3]]).astype('f4')
        if art:
            t = art(t)
        if fold is None:
            y = v[np.unique(f), 1]; fold = 0. if alpha or y.max() - y.min() < .25 or 'shoes' in name or 'hair' in self.closet.folder(name) else .006
        self.piece(v, f, a['vt'], ft, a['W'], t, mask, alpha=alpha, fold=fold)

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

    def pose(self, seat=.44, lean=0., twist=0., yaw=0., nod=0., arms='lap', legs='sit', rng=None):
        r = rng or np.random.default_rng(1); j = lambda s: (r.random() - .5) * 2 * s
        z, y = np.array([0, 0, 1.]), np.array([0, 1., 0]); rest = self.rest; R = {b: np.eye(3) for b in self.lib.bones}
        tilt = .10 if legs == 'sit' else 0
        for b, t, u in (('pelvis', tilt + lean * .35, 0), ('spine_01', tilt * .6 + lean * .65, .3), ('spine_02', lean * .9, .65), ('spine_03', lean, 1)):
            R[b] = axis(y, twist * u) @ axis(z, t)
        for s in 'lr':
            R['clavicle_' + s] = R['spine_03']
        R['neck_01'] = axis(y, (twist + yaw) * .5) @ axis(z, lean * .55 + nod * .4); R['head'] = axis(y, twist + yaw) @ axis(z, nod)
        M = self.matrices(R); at = lambda b, p: (M[b] @ np.append(p, 1))[:3]
        eye = at('head', (self.J('l-eye') + self.J('r-eye')) / 2); T = R['spine_03']; self.eye = eye; self.gaze = R['head']
        for s, k in SIDES:
            a, b, c = (rest[n + '_' + s] for n in ('thigh', 'calf', 'foot'))
            if legs == 'sit':
                ank = np.array([.37 + j(.07), -seat - .09 + .095, k * (.13 + abs(j(.05)))]); la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b)
                hip = a; knee = bend(hip, ank, la, lb, np.array([.75, .75, k * (.19 + j(.05))]))
                n = np.cross(knee - hip, ank - hip); n *= np.sign(n[2])
                R['thigh_' + s] = frame(knee - hip, n) @ frame(b - a, z).T; R['calf_' + s] = frame(ank - knee, n) @ frame(c - b, z).T
                toe = rest['ball_' + s] - c; F = axis(y, np.arctan2(toe[2], toe[0]) - k * .22); R['foot_' + s] = R['ball_' + s] = F
            elif legs == 'stand':
                q = axis(np.array([1., 0, 0]), k * (.075 + j(.03))) @ axis(z, j(.05)); R['thigh_' + s] = q; R['calf_' + s] = axis(np.array([1., 0, 0]), k * .05); toe = rest['ball_' + s] - c; R['foot_' + s] = R['ball_' + s] = axis(y, np.arctan2(toe[2], toe[0]) - k * (.20 + j(.12)))
            sh = at('clavicle_' + s, rest['upperarm_' + s]); a, b, c = rest['upperarm_' + s], rest['lowerarm_' + s], rest['hand_' + s]
            la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b); S = sh[1]; pole = np.array([-.25, S - .45, k * .42]); curl = 25; K = k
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
            elif kind == 'hang':
                w = sh + np.array([.03, -.50, k * .075]); F, O = np.array([.08, -1, 0]), np.array([1, 0, 0]); pole = sh + np.array([-.3, -.3, k * .15]); curl = 28
            elif kind == 'pocket':
                w = np.array([.055, .045, k * .205]); F, O = np.array([.25, -1, -k * .2]), np.array([1, .1, 0]); pole = sh + np.array([-.4, -.25, k * .3])
            elif kind == 'behind':
                w = np.array([-.17, .04, k * .02]); F, O = np.array([-.1, -.6, -k]), np.array([-.2, 1, 0]); pole = sh + np.array([-.35, -.3, k * .35])
            elif kind == 'hip':
                w = np.array([.02, .12, k * .22]); F, O = np.array([.7, -.45, -k * .55]), np.array([.2, .8, 0]); pole = sh + np.array([-.25, -.25, k * .6]); curl = 30
            elif kind == 'rake':
                w = np.array([.26 + .05 * k, .10 + .20 * k, .10]); F, O = np.array([.4, -.2, -k]), np.array([.2, 1, 0]); curl = 70
            elif kind == 'board':
                w = np.array([.27, S - .27, -.02]) if k < 0 else np.array([.25, S - .20, .10]); F, O = (np.array([.4, 0, 1.]), np.array([.4, .8, 0])) if k < 0 else (np.array([.7, -.1, -.7]), np.array([0, 1, 0])); curl = 45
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
        self.M = self.matrices(R); mats = [self.M[b] for b in self.lib.bones]; self.hands = {s: at_(self.M['hand_' + s], rest['hand_' + s]) for s in 'lr'}
        out = []
        for p in self.parts:
            v = skin(p['v'], p['W'], mats); n = normals(v, p['f'])
            if p['fold']:
                # Creases gather where the cloth is squeezed: waist, elbow, lap and knee.
                r0 = p['v']; w = np.sort(p['W'], 1); joint = np.clip(1.4 * (1 - w[:, -1]), 0, 1); warp = np.stack([noise(r0 * 9, 5), noise(r0 * 9, 6), noise(r0 * 9, 7)], 1) * .035; q = (r0 + warp) * [17, 46, 17]
                g = 1 - 2.2 * abs(noise(q, 1)); g2 = 1 - 2.2 * abs(noise((r0 + warp * 1.6) * [34, 60, 34], 2)); slack = .42 + .9 * joint + .35 * np.exp(-((r0[:, 1] - .10) / .10) ** 2)
                v = v + n * (p['fold'] * slack * (.75 * g + .4 * g2 + .5 * noise(r0 * 13, 3)))[:, None]; n = normals(v, p['f'])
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


# Cast ----------------------------------------------------------------------
CLOTH = [0x24406e, 0xe9e5da, 0x9c2b25, 0x27594f, 0x59626b, 0xdcc69a, 0xb4552f, 0x3b4060, 0x86a7c4, 0xf1efe9, 0x1d1f24, 0x7d3346, 0x6f8c5a, 0xe0a63a, 0xc9d4dc, 0x4f7fb0]
JEANS = [None, None, 0x2b3440, 0x9aa3ab, 0xb9a887, 0xe4e0d6, 0x1d1f23, 0x5f5a4c]
HAIR = [0x1b120d, 0x2c1b11, 0x4a2f1c, 0x0e0b0a, 0x7a5a35, 0xa98452, 0x5c2f19, 0x3a2a20]


def member(i, rng, standing=False, formal=.18):
    c = lambda a, p=None: a[rng.choice(len(a), p=p)]
    male = i % 2 == 0; sex = 'male' if male else 'female'; race = c(['caucasian', 'asian', 'african'], [.70, .14, .16]); age = c([.50, .55, .60, .67, .73, .80, .86], [.17, .19, .16, .16, .13, .11, .08])
    era = 'young' if age < .63 else 'middleage' if age < .77 else 'old'; mix = dict(caucasian=(1, 0, 0), african=(0, 1, 0), asian=(0, 0, 1))[race]
    s = dict(body=dict(gender=float(male), age=age, muscle=.42 + .2 * rng.random(), weight=.40 + .32 * rng.random() ** 1.4, height=.42 + .16 * rng.random(), proportions=.6 + .2 * rng.random(), race=mix, cup=.3 + .3 * rng.random()), skin=f'{era}_{race}_{sex}')
    if era == 'young' and race == 'caucasian':
        s['skin'] = c(['young_caucasian_male', 'young_caucasian_male2', 'toigo_light_skin_male_bronze', 'toigo_light_skin_male_freckles', 'toigo_light_skin_male_ginger'] if male else ['young_caucasian_female', 'young_caucasian_female2', 'toigo_light_skin_female_bronze', 'toigo_light_skin_female_freckles', 'toigo_light_skin_female_ginger_2'])
    if race == 'caucasian' and rng.random() < .55:
        k = rng.random() * .22; s['tan'] = (1 - .5 * k, 1 - k, 1 - 1.35 * k)
    s['eyes'] = c(['brown', 'blue', 'green', 'brownlight', 'brown']); s['hair'] = c(HAIR[:4]) if race != 'caucasian' else c(HAIR)
    if era == 'old' or era == 'middleage' and rng.random() < .3:
        s['hair'] = c([0x8d8a85, 0xb9b5ae, 0x5e5a56])
    s['brow'] = c(['eyebrow001', 'eyebrow002', 'eyebrow006', 'eyebrow009'])
    jeans = c(JEANS); w = []; tone = c(CLOTH); second = c(CLOTH); dressy = rng.random() < formal
    low = lambda n: w.append(dict(name=n, region='low', push=.003, **({} if jeans is None else dict(colour=jeans))))
    if male:
        if dressy:
            w.append(c(['male_elegantsuit01', 'toigo_male_suit_3', 'toigo_male_suit_tie_and_jacket', 'toigo_male_double-breasted_suit'])); s['formal'] = True
        else:
            k = c(['tee', 'polo', 'shirt', 'denim', 'jacket', 'sweater'], [.24, .30, .22, .09, .09, .06])
            if k != 'polo' and k != 'sweater' or rng.random() < .5:
                low('male_casualsuit04')
            else:
                w.append(dict(name=c(['toigo_wool_pants', 'cortu_cargo_pants']), colour=c([0x2a2c31, 0x8d8068, 0xb7a98a, 0x39414f])))
            if k == 'tee': w.append(dict(name=c(['elvs_crude_t-shirt_male', 'toigo_basic_tucked_t-shirt']), colour=tone, push=.005, mask=1, art=(lambda t, a=hexa(tone), b=hexa(second): stripes(t, a, b, 46)) if rng.random() < .25 else None))
            if k == 'polo': w.append(dict(name='namuhekam_male_polo_shirt', colour=tone, push=.010, mask=1, fold=.004))
            if k == 'shirt': w.append(dict(name='male_casualsuit03', region='high', push=.004, mask=1, colour=c([0xdfe6ee, 0xf0eee8, 0x9fb8d2, 0xd7b9b4]), art=(lambda t, a=hexa(0xf0eee8), b=hexa(second): plaid(t, a, b, 60)) if rng.random() < .45 else None))
            if k == 'denim': w.append(dict(name='male_casualsuit01', region='high', push=.004))
            if k == 'jacket': w.append(dict(name='male_casualsuit05', region='high', push=.004, colour=c([0x3c4437, 0x2b3142, 0x6b5a45, 0x8f8a7d])))
            if k == 'sweater': w.append(dict(name='toigo_fisherman_sweater', colour=tone, push=.005, mask=1))
    else:
        if dressy:
            w.append(dict(name=c(['toigo_female_suit_2', 'toigo_female_double-breasted_suit']), colour=c([0x26304a, 0x8d2f3c, 0xd9d2c3, 0x2e6e72, 0x9a8fb0]), keep=.12)); s['formal'] = True
        else:
            k = c(['tee', 'tuck', 'tank', 'cami', 'blouse', 'sweater'], [.30, .20, .12, .12, .18, .08])
            low(c(['female_casualsuit01', 'female_casualsuit01', 'female_casualsuit02']))
            if k in ('tee', 'tuck'): w.append(dict(name='joepal_crude_t-shirt_female' if k == 'tee' else 'toigo_basic_tucked_t-shirt', colour=tone, push=.005, mask=1, art=(lambda t, a=hexa(0xefece4), b=hexa(second): stripes(t, a, b, 54)) if rng.random() < .3 else None))
            if k == 'tank': w.append(dict(name='toigo_keyhole_tank_top', push=.004, mask=1, colour=tone, tex=np.ones((4, 4, 4), 'f4')))
            if k == 'cami': w.append(dict(name='toigo_camisole_top', push=.004, mask=1, colour=tone, keep=.0))
            if k == 'blouse': w.append(dict(name='female_elegantsuit01', region='high', push=.004, mask=1, colour=c([0xf0ede6, 0xc7d7e6, 0xe5c4c0, 0x3a4a6a]), tex=np.ones((4, 4, 4), 'f4')))
            if k == 'sweater': w.append(dict(name='toigo_fisherman_sweater', colour=tone, push=.005, mask=1))
    w.append(dict(name=c(['shoes05', 'shoes06', 'shoes01', 'shoes04', 'shoes05']) if not s.get('formal') else 'shoes04'))
    hat = rng.random() < (.42 if not s.get('formal') else .3)
    if male: h = c(['short01', 'short02', 'short03', 'short04']) if race != 'african' else 'afro01' if rng.random() < .4 else 'short01'
    else: h = c(['long01', 'ponytail01', 'bob01', 'braid01', 'short03'], [.30, .28, .20, .13, .09]) if race != 'african' else c(['afro01', 'braid01', 'ponytail01'])
    if hat and h == 'afro01': hat = False
    w.append(dict(name=h, colour=s['hair'], keep=0.))
    if hat:
        w[-1]['push'] = -.009                               # hair flattened under the brim
        k = c(['cap', 'straw', 'newsboy'] if male else ['straw', 'cap', 'cloche'], [.55, .33, .12] if male else [.52, .36, .12])
        plain = np.ones((4, 4, 4), 'f4')
        w.append(dict(name='toigo_maga_hat', tex=plain, colour=c([0x1f3a66, 0xe8e4da, 0x9f2a24, 0x20242b, 0xd8c49a]), fold=0, push=.005) if k == 'cap' else dict(name=c(['fedora01', 'fedora_cocked']), colour=c([0xe2d3ab, 0xefe7d3, 0xcdb789]), fold=0, push=.004) if k == 'straw' else dict(name='jujube_newsboy_cap' if k == 'newsboy' else 'aethelraed_unraed_cloche_hat', tex=plain, colour=c([0x6b6154, 0xe6ddc8, 0x3a4456]), fold=0))
    g = rng.random(); s['glasses'] = 'sun' if g < .38 else 'clear' if g < .54 else None; s['paper'] = c([0xf0ede4, 0x2466a8, 0xd9a43b]); s['wear'] = w
    return s


AZ = np.radians([-58, -29, 0, 29, 58])


def finish(sheet, out, name):
    """Colour spreads past the outline so that no dark rim appears at a distance."""
    from scipy.ndimage import distance_transform_edt as edt
    a = sheet[..., 3]; idx = edt(a < .35, return_distances=False, return_indices=True); full = sheet[idx[0], idx[1]]
    rgb = np.dstack([srgb(full[..., :3]), a]); Image.fromarray((rgb * 255 + .5).astype('u1'), 'RGBA').save(f'{out}/{name}.webp', quality=84, method=6, exact=True)
    n = full[..., 4:8].copy(); H, W = a.shape; n = n.reshape(H // 2, 2, W // 2, 2, 4).mean((1, 3)); n[..., :3] /= np.linalg.norm(n[..., :3], axis=2, keepdims=True) + 1e-6
    Image.fromarray((np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, n[..., 3]]) * 255 + .5).astype('u1')).save(f'{out}/{name}-relief.webp', quality=88, method=6)
    print(name, [os.path.getsize(f'{out}/{name}{e}.webp') // 1024 for e in ('', '-relief')], 'KB')


def staff(i, rng):
    """People with a job at the ringside, in the clothes that go with it."""
    male = i % 2 == 0; plain = np.ones((4, 4, 4), 'f4'); s = member(i, rng, True, 0); keep = [w for w in s['wear'] if 'hair' in SHOP[1].folder(w['name'])]; s['glasses'] = None if rng.random() < .5 else 'sun'
    def trousers(c): return dict(name='toigo_wool_pants', colour=c) if male else dict(name='female_casualsuit01', region='low', colour=c, push=.003)
    def top(c): return dict(name='namuhekam_male_polo_shirt', colour=c, push=.010, fold=.004) if male else dict(name='joepal_crude_t-shirt_female', colour=c, push=.007)
    cap = lambda c: dict(name='toigo_maga_hat', tex=plain, colour=c, fold=0, push=.005)
    for w in keep: w['push'] = -.009
    if i < 24: s['wear'] = [trousers(0x23262c), top([0x22282f, 0xd8d3c6, 0x3c4c60][i % 3]), dict(name='toigo_keyhole_tank_top', tex=plain, colour=[0x2468a6, 0xb58a3c, 0x2468a6][i % 3], push=.024, fold=.007), 'shoes04', *keep, cap([0x20242b, 0xe8e4da, 0x2a3f63][i % 3])]; s['job'] = 'tele'
    elif i < 27: s['wear'] = [trousers(0xb7a98a), top(0x1d4f8c), 'shoes05', *keep, cap(0x1d4f8c)]; s['job'] = ['behind', ('hang', 'hip'), 'fold'][i % 3]
    elif i < 29: s['wear'] = [trousers(0x2b3142), top(0xc9402c), 'shoes05', *keep]; s['job'] = ('hang', 'pocket') if i % 2 else 'hang'
    else: s['wear'] = [dict(name='toigo_male_suit_3') if male else dict(name='toigo_female_double-breasted_suit', colour=0x26304a, keep=.1), 'shoes04', *keep, dict(name='fedora01', colour=0xe9dfc6, fold=0, push=.004)]; s['job'] = ['read', 'behind', 'fold'][i % 3]
    return s


def job(a):
    data, kind, i = a
    global SHOP
    try: SHOP
    except NameError: SHOP = (Library(data + '/mpfb/data', data + '/sys'), Closet(data))
    rng = np.random.default_rng(900 + i + (500 if kind == 'standing' else 0)); fan = kind == 'seated' and i >= 36
    s = staff(i, rng) if kind == 'standing' and i >= 21 else member(i, rng, kind == 'standing', 0 if fan else .14 if kind == 'seated' else .24); p = Person(*SHOP, s); out = []; hand = None
    if fan:
        q = p.pose(arms=('lap', 'raise'), yaw=(rng.random() - .5) * .4, lean=-.05, nod=.03, rng=np.random.default_rng(i)); shade(q); out = [picture(q, az, .06, 146, 204, 134., .555) for az in AZ]; hand = p.hands['r'] + [.01, .07, 0]
    elif kind == 'seated':
        rest = ['lap', 'lap', 'fold', 'knees', 'lap', 'phone', ('lap', 'shade'), 'lap', 'read', 'fold', 'lap', 'lens'][i % 12]; yaw = (rng.random() - .5) * .7
        kw = dict(lean=-.5 - .1 * rng.random() if rest == 'knees' else .10 * rng.random() - .12, twist=(rng.random() - .5) * .25, yaw=yaw * (rest not in ('phone', 'lens')), nod=-.42 if rest == 'read' else -.06)
        for arms, k in ((rest, kw), ('clapA', dict(lean=-.10, yaw=yaw * .5, nod=.02)), ('clapB', dict(lean=-.10, yaw=yaw * .5, nod=.02))):
            q = p.pose(arms=arms, rng=np.random.default_rng(i), **k); shade(q); out += [picture(q, az, .06, 146, 204, 134., .555) for az in AZ]
    else:
        rest = s.get('job') or (('hang', 'raise') if i in (16, 17) else 'raise' if i in (18, 19, 20) else ['fold', ('hang', 'pocket'), 'phone', ('hip', 'hang'), 'behind', 'pocket', 'clapB', ('pocket', 'shade')][i // 2 % 8])
        q = p.pose(arms=rest, legs='stand', yaw=0 if rest == 'tele' else (rng.random() - .5) * .5, nod=-.05, lean=-.05 if rest == 'tele' else 0, rng=np.random.default_rng(i)); shade(q); out = [picture(q, az, .05, 128, 256, 112. if rest in ('raise', ('hang', 'raise')) else 131., -p.floor + .02) for az in np.arange(8) * np.pi / 4]
        hand = p.hands['r'] - [0, p.floor, 0] + [.01, .07, 0]
    return i, [o.astype('f4') for o in out], bool(s.get('formal')), None if hand is None else np.round(hand, 3).tolist()


def main():
    from multiprocessing import Pool
    data, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); info = {}
    for kind, n, cw, ch, cols, size in (('seated', 40, 146, 204, 28, (4096, 4096)), ('standing', 32, 128, 256, 16, (4096, 2048))):
        if len(sys.argv) > 3 and kind not in sys.argv[3:]: continue
        sheet = np.zeros((*size, 8), 'f4'); formal, hands = [], []
        with Pool(4) as pool:
            for i, im, f, h in pool.imap(job, [(data, kind, i) for i in range(n)]):
                first = i * 8 if kind == 'standing' else i * 15 if i < 36 else 540 + (i - 36) * 5
                for j, o in enumerate(im):
                    k = first + j; y, x = k // cols * ch, k % cols * cw; sheet[y:y + ch, x:x + cw] = o
                formal.append(int(f)); hands.append(h); print(kind, i, flush=True)
        finish(sheet, out, kind); print(kind, 'formal', [i for i, f in enumerate(formal) if f], 'hands', {i: h for i, h in enumerate(hands) if h and (kind == 'seated' or i in range(16, 21))})


if __name__ == '__main__':
    main()

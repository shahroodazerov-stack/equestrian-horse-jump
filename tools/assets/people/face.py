"""How the faces of the riders move. From the movements of the scanned heads (scan.py) to a small
file beside each model: public/rider/NAME-face.bin.

  python3 tools/assets/people/face.py /opt/mh/data public/rider [0 1 2]

The skin of the model is the base figure cut finer once. The same cut is made of every
movement here, so each vertex of the model gets its own way, and the light its own turn.
Brows and lashes go with the skin they grow from.

File: a line of JSON (count, rows of each shape, scales), then for each vertex of skin and
of strand the row it reads, then row by row for each shape where it moves and turns.
"""
import json, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figure import Figure, teeth
from human import Library

# Name, and what it is made of. The game mixes them in web/people/ride-face.ts.
SHAPES = [
    ('browDownL', dict(browDownLeft=1)), ('browDownR', dict(browDownRight=1)),
    ('browIn', dict(browInnerUp=1)), ('browOut', dict(browOuterUpLeft=1, browOuterUpRight=1)),
    # The cheek that comes up and the lower lid that tightens: without them a smile stops at the mouth.
    ('cheekL', dict(cheekSquintLeft=.80, eyeSquintLeft=.95)), ('cheekR', dict(cheekSquintRight=.80, eyeSquintRight=.95)),
    ('wide', dict(eyeWideLeft=1, eyeWideRight=1)),
    ('smileL', dict(mouthSmileLeft=1.3, mouthDimpleLeft=.25)), ('smileR', dict(mouthSmileRight=1.3, mouthDimpleRight=.25)),
    ('jaw', dict(jawOpen=1)), ('press', dict(mouthPressLeft=.6, mouthPressRight=.6, mouthRollLower=.5, mouthRollUpper=.35)),
    ('down', dict(mouthFrownLeft=1, mouthFrownRight=1)),
    ('noseL', dict(noseSneerLeft=.7, mouthUpperUpLeft=.8)), ('noseR', dict(noseSneerRight=.7, mouthUpperUpRight=.8)),
    ('blow', dict(mouthFunnel=.5, mouthPucker=.35)),
    # What a smile that one cannot help adds: the upper teeth come free and the lips draw wide.
    ('grin', dict(mouthUpperUpLeft=.42, mouthUpperUpRight=.42, mouthStretchLeft=.12, mouthStretchRight=.12, mouthLowerDownLeft=.34, mouthLowerDownRight=.34))]
KIND = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
TOP = {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}


def model(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); blob = b[28 + n:]
    def read(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(KIND[a['componentType']]); w = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)[a['type']]
        step = v.get('byteStride', w * t.itemsize); at = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        o = np.ndarray((a['count'], w), t, blob, at, (step, t.itemsize)).astype(float)
        return o / TOP[a['componentType']] if a.get('normalized') else o
    return {p['extras']['part']: dict(index=read(p['indices']).astype(int).ravel(), **{k: read(i) for k, i in p['attributes'].items()}) for p in j['meshes'][0]['primitives']}


def normals(v, f):
    n = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(n, f[:, k], c)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-15)


def round_the_eye(h, data):
    """Lids slide over the ball and its cornea and never through them. Half way along a straight
    line they would dip in again, so the end of the way lies a little further out."""
    ball = h.fit(data + '/sys/eyes/high-poly')['v']; eyes = []
    for k in (-1, 1):
        p = ball[np.sign(ball[:, 2]) == k]; r = np.ptp(p[:, 1]) / 2; eyes.append((np.array([p[:, 0].max() - r * 1.03, *((p.max(0) + p.min(0)) / 2)[1:]]), r))
    def out(v0, v):
        v = v.copy()
        for c, r in eyes:
            a, b = v0 - c, v - c; la, lb = np.linalg.norm(a, axis=1), np.linalg.norm(b, axis=1); way = np.linalg.norm(v - v0, axis=1); near = (la < r + .004) & (way > 1e-5)
            th = np.arccos(np.clip(b[:, 0] / np.maximum(lb, 1e-9), -1, 1)); rc = .0086; x0 = r * np.cos(.375) - np.sqrt(rc ** 2 - (r * np.sin(.375)) ** 2)
            bulge = np.where(th < .42, x0 * np.cos(th) + np.sqrt(np.maximum(rc ** 2 - (x0 * np.sin(th)) ** 2, 0)), r); need = np.maximum(r, bulge) + .0004 + way ** 2 / (7 * r)
            # What lies behind the lids, nearer than the ball is thick, stays as deep as it was. Pushed out by three movements at once it came through the skin beside the eye as a dark crack.
            need = need - np.maximum(0, r + .0004 - la)
            v = np.where((near & (lb < need))[:, None], c + b * (np.maximum(lb, need) / np.maximum(lb, 1e-9))[:, None], v)
        return v
    return out


def bake(lib, which, out, data):
    import trimesh
    from scipy.spatial import cKDTree
    F = Figure(lib, which); h = F.h; name = F.spec['name']; g = model(f'{out}/{name}.glb'); skin, hair = g['skin'], g['strand']
    q = lib.faces[lib.group == 'body']; f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
    E = (h.joint('joint-l-eye') + h.joint('joint-r-eye')) / 2; f = f[(np.linalg.norm(h.v[f] - E, axis=2) < .26).all(1)]
    k, i = np.unique(f, return_inverse=True); F0 = i.reshape(f.shape); cut = lambda P: trimesh.remesh.subdivide_loop(P, F0, 1)
    V1, F1 = cut(h.v[k]); at = skin['_REST'] * 2 + E
    gap, own = cKDTree(V1).query(at); print(name, 'skin to cut figure: median', round(np.median(gap) * 1e3, 3), 'mm, 99 of 100', round(np.percentile(gap, 99) * 1e3, 2), 'mm')
    n0 = normals(V1, F1); M = F.matrices()[lib.bones.index('head')][:3, :3]
    # Every single hair moves as one, with the four places nearest its root.
    parent = np.arange(len(hair['POSITION'])); tri = hair['index'].reshape(-1, 3)
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    e = np.vstack([tri[:, :2], tri[:, 1:]]); nh, of = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(parent),) * 2), directed=False)
    order = np.lexsort((hair['TEXCOORD_0'][:, 1], of)); first = np.r_[True, of[order][1:] != of[order][:-1]]; root = np.empty(nh, int); root[of[order][first]] = order[first]
    dist, near = cKDTree(skin['POSITION']).query(hair['POSITION'][root], k=4); w = 1 / np.maximum(dist, 2e-4) ** 2; w /= w.sum(1, keepdims=True)
    # Teeth and tongue hang on the bones and not on the skin: the figure's own say where they go.
    inside = np.flatnonzero((skin['COLOR_0'][:, 3] > .15) & (skin['COLOR_0'][:, 3] < .5)); raw = h.raw
    still, rows_, *_ = teeth(h, data, E); miss, tooth = cKDTree(still).query(at[inside] - E); print('   teeth and tongue', len(inside), 'off by', round(miss.max() * 1e3, 2) if len(inside) else '-', 'mm')
    # The row of teeth as seen from above. Lips that draw back slide round it and not through it.
    row_ = still[:rows_]; side_ = np.linspace(0, .030, 31); front_ = np.array([row_[abs(abs(row_[:, 2]) - z) < .0012, 0].max() if (abs(abs(row_[:, 2]) - z) < .0012).any() else -.05 for z in side_]); low_, high_ = row_[:, 1].min(), row_[:, 1].max()
    def arch(v0, v):
        a, b = v0 - E, v - E; fr = lambda z: np.interp(abs(z), side_, front_, right=-.05); way = np.linalg.norm(b - a, axis=1); m = (a[:, 0] > fr(a[:, 2]) + .0002) & (a[:, 1] > low_ - .004) & (a[:, 1] < high_ + .002) & (abs(a[:, 2]) < .030) & (way > 1e-5)
        need = fr(b[:, 2]) + np.minimum(.0014, a[:, 0] - fr(a[:, 2])); v = v.copy(); v[:, 0] = np.where(m, np.maximum(v[:, 0], E[0] + need), v[:, 0]); return v
    # A fold that a smile draws is a soft hollow. Turned point by point its far wall caught the
    # sun like a wet streak, so the turn is spread over the neighbours, except close to the lids.
    from scipy.sparse import coo_matrix as pairs_; e_ = np.vstack([F1[:, [0, 1]], F1[:, [1, 2]], F1[:, [2, 0]]]); e_ = np.unique(np.sort(np.vstack([e_]), 1), axis=0); near_ = pairs_((np.ones(2 * len(e_)), (np.r_[e_[:, 0], e_[:, 1]], np.r_[e_[:, 1], e_[:, 0]])), shape=(len(V1),) * 2).tocsr(); many_ = np.asarray(near_.sum(1)).ravel()
    J_ = [h.joint('joint-l-eye'), h.joint('joint-r-eye')]; far_ = np.clip((np.min([np.linalg.norm(V1 - c, axis=1) for c in J_], 0) - .021) / .010, 0, 1)[:, None]
    def soft_(d):
        s = d
        for _ in range(14): s = .35 * s + .65 * (near_ @ s) / many_[:, None]
        return d + (s - d) * far_
    P, N = [], []; clear = round_the_eye(h, data)
    # Smile and squint were scanned one at a time. Added up they blew the cheek into a ball, so it rises as far and swells half as much.
    ramp = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); R1 = V1 - E; apple = ramp(abs(R1[:, 2]), .022, .036) * ramp(R1[:, 1], -.064, -.046) * ramp(-R1[:, 1], .004, .018) * ramp(R1[:, 0], -.07, -.05)
    # Where a laugh lays its fold: out and up, from beside the wing of the nose to beside the corner of the mouth.
    spots = [R1[np.searchsorted(k, a)] for a in (203, 712)]; mirror = [R1[:len(k)][cKDTree(R1[:len(k)]).query(p * [1, 1, -1])[1]] for p in spots]
    fold = [round(float(x), 5) for (z, y), m, (dz, dy) in zip([(p[2], p[1]) for p in spots], mirror, [(0, 0), (.0085, -.001)]) for x in ((z - m[2]) / 2 + dz, (y + m[1]) / 2 + dy)]; print('   fold', fold)
    # The strap stays where it is when the cheek swells. Beside it the skin may slide and sink but not come out, or it swallows the strap.
    # part.mjs has put it into the file of the clothes.
    suit = f'{out}/{name}-suit.glb'; hide = g.get('hide') or (model(suit)['hide'] if os.path.exists(suit) else None); tight = np.zeros(len(at)); outward = skin['NORMAL'] / np.maximum(np.linalg.norm(skin['NORMAL'], axis=1, keepdims=True), 1e-9)
    if hide:
        tight = np.clip((.030 - cKDTree(hide['POSITION']).query(skin['POSITION'])[0]) / .022, 0, 1); tight = tight * tight * (3 - 2 * tight); tight[inside] = 0
    for title, mix in SHAPES:
        if h.worn: d = h.worn.way(mix)
        else: d = sum(lib.target('faceunits/' + t) * a for t, a in mix.items()); d = h.metres(d) - h.metres(np.zeros_like(d))
        V2, _ = cut((h.v + d)[k]); V2 = clear(V1, V2); V2 = arch(V1, V2) if title[:3] in ('smi', 'gri', 'nos', 'pre', 'dow') else V2
        if title[:3] in ('smi', 'che'): V2 = V2 - n0 * (np.maximum(((V2 - V1) * n0).sum(1), 0) * .5 * apple)[:, None]
        p = (V2 - V1)[own] @ M.T; n = (soft_(normals(V2, F1) - n0) * (.8 if title[:3] in ('smi', 'che', 'nos') else 1.))[own] @ M.T
        h.raw = raw + (0 if h.worn else sum(lib.target('faceunits/' + t) * a for t, a in mix.items())); p[inside] = (teeth(h, data, E, mix)[0] - still)[tooth] @ M.T; n[inside] = 0; h.raw = raw
        if title not in ('jaw', 'press', 'blow'): p = p - outward * (np.maximum((p * outward).sum(1), 0) * tight)[:, None]
        # The skin follows only as far as it hangs on the head.
        P.append(np.vstack([p, (p[near] * w[..., None]).sum(1)])); N.append(np.vstack([n, np.zeros((nh, 3))]))
        if title == 'jaw':
            e = at - E; m = abs(e[:, 2]) < .004
            for y in (-.07, -.09, -.10, -.11, -.12, -.13):
                i = np.flatnonzero(m & (abs(e[:, 1] - y) < .003) & (e[:, 0] > -.05)); print('   middle', y, e[i].mean(0).round(3), (p[i].mean(0) * 1e3).round(1)) if len(i) else None
        print(f'  {title:10s} up to {np.linalg.norm(p, axis=1).max() * 1e3:5.1f} mm, {int((np.linalg.norm(p, axis=1) > 5e-5).sum())} vertices')
    P, N = np.array(P), np.array(N); moves = np.linalg.norm(P, axis=2).max(0) > 1e-4; row = np.zeros(moves.sum() * 0 + len(moves), int); row[moves] = np.arange(moves.sum()) + 1      # row 0 stands still
    P, N = P[:, moves], N[:, moves]; ns = len(at); rows = np.concatenate([row[:ns], row[ns:][of]]).astype('<u2'); body, shapes = [], []
    for (title, _), p, n in zip(SHAPES, P, N):
        on = np.flatnonzero((np.linalg.norm(p, axis=1) > 1.6e-4) | (np.linalg.norm(n, axis=1) > .05)); s = abs(p).max() / 32767
        shapes.append(dict(name=title, count=len(on), scale=s)); body += [(on + 1).astype('<u2'), np.round(p[on] / s).astype('<i2').ravel(), np.round(np.clip(n[on], -1, 1) * 127).astype('i1').ravel()]
    head = json.dumps(dict(rows=int(moves.sum()) + 1, skin=ns, strand=len(parent), fold=fold, shapes=shapes), separators=(',', ':')).encode(); head += b' ' * (-(len(head) + 4) % 4)
    data = struct.pack('<I', len(head)) + head + rows.tobytes() + b''.join(b.tobytes() + b'\0' * (len(b.tobytes()) % 2) for b in body)
    path = f'{out}/{name}-face.bin'; open(path, 'wb').write(data); print(path, len(data) // 1024, 'KB', int(moves.sum()), 'rows')


if __name__ == '__main__':
    data, out = sys.argv[1:3]; lib = Library(data + '/mpfb/data', data + '/sys')
    for w in [int(a) for a in sys.argv[3:]] or range(3): bake(lib, w, out, data)

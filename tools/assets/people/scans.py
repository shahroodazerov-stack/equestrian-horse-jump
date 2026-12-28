"""Real people, scanned: the crew, the officials and the guests who stand close to the lens in a real arena.

    scans.py SRC WORK [name ...]       SRC/name holds the unpacked glTF of each scan (docs/assets.md names source and licence)
    node tools/assets/people/scans.mjs WORK public/crowd/scans.bin        fewer triangles, three levels, one file

Everybody keeps the shape and the picture of the scan. What changes is only what the game needs: one skeleton
of 56 bones with the same names for all, metres, y up, the face towards +z, the picture in 2048, and a second small
picture that says where the shirt is, where the trousers and where the shoes, so that the game can dress them again.
"""
import json, os, sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None

SIZE, MASK = 2048, 1024
FINGERS = ('thumb', 'index', 'middle', 'ring', 'pinky')
BONES = ['hip', 'spine1', 'spine2', 'spine3', 'neck', 'head'] + [b + s for s in ('_l', '_r') for b in ['shoulder', 'upperarm', 'lowerarm', 'twist', 'hand'] + [f'{f}{k}' for f in FINGERS for k in (1, 2, 3)] + ['upperleg', 'lowerleg', 'foot', 'ball']]
UP = dict(hip=None, spine1='hip', spine2='spine1', spine3='spine2', neck='spine3', head='neck')
for s in ('_l', '_r'):
    UP |= {'shoulder' + s: 'spine3', 'upperarm' + s: 'shoulder' + s, 'lowerarm' + s: 'upperarm' + s, 'twist' + s: 'lowerarm' + s, 'hand' + s: 'lowerarm' + s, 'upperleg' + s: 'hip', 'lowerleg' + s: 'upperleg' + s, 'foot' + s: 'lowerleg' + s, 'ball' + s: 'foot' + s}
    for f in FINGERS: UP |= {f + '1' + s: 'hand' + s, f + '2' + s: f + '1' + s, f + '3' + s: f + '2' + s}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; WIDE = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)


def ours(name):
    """What a joint of one of the three kinds of rig is called here, or nothing."""
    n = name.lower().replace('mixamorig:', '')
    if 'mixamorig' in name:
        side = '_l' if n.startswith('left') else '_r' if n.startswith('right') else ''; n = n.replace('left', '').replace('right', '').rsplit('_', 1)[0]
        for f in FINGERS:
            if n.startswith('hand' + f): return f + n[-1] + side if n[-1] in '123' else None
        return {'hips': 'hip', 'spine': 'spine1', 'spine1': 'spine2', 'spine2': 'spine3', 'neck': 'neck', 'head': 'head', 'shoulder': 'shoulder' + side, 'arm': 'upperarm' + side, 'forearm': 'lowerarm' + side, 'hand': 'hand' + side, 'upleg': 'upperleg' + side, 'leg': 'lowerleg' + side, 'foot': 'foot' + side, 'toebase': 'ball' + side}.get(n)
    if n.startswith(('left_', 'right_', 'pelvis', 'spine')) and 'spine_0' not in n:
        side = '_l' if n.startswith('left') else '_r' if n.startswith('right') else ''; n = n.replace('left_', '').replace('right_', '').rsplit('_', 1)[0]
        return {'pelvis': 'hip', 'spine1': 'spine1', 'spine2': 'spine2', 'spine3': 'spine3', 'collar': 'shoulder' + side, 'shoulder': 'upperarm' + side, 'elbow': 'lowerarm' + side, 'wrist': 'hand' + side, 'hip': 'upperleg' + side, 'knee': 'lowerleg' + side, 'ankle': 'foot' + side}.get(n)
    if n in ('neck_011', 'head_012'): return n[:4]
    import re
    n = re.sub(r'^rp_[a-z]+_[a-z]+_\d+_[a-z]+_', '', n); n = re.sub(r'_0?\d+$', '', n)                     # Renderpeople
    if n in ('hip', 'neck', 'head'): return n
    m = re.fullmatch(r'spine_0([123])', n)
    if m: return 'spine' + m[1]
    m = re.fullmatch(r'(shoulder|upperarm|lowerarm|hand|upperleg|lowerleg|foot|ball)_([lr])', n)
    if m: return m[1] + '_' + m[2]
    m = re.fullmatch(r'(thumb|index|middle|ring|pinky)_0([123])_([lr])', n)
    if m: return m[1] + m[2] + '_' + m[3]
    if n in ('lowerarm_twist_l', 'lowerarm_twist_r'): return 'twist' + n[-2:]
    return None


def read(folder):
    p = next(os.path.join(folder, f) for f in os.listdir(folder) if f.endswith('.gltf')); j = json.load(open(p)); data = open(os.path.join(folder, j['buffers'][0]['uri']), 'rb').read()
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); c = WIDE[a['type']]
        r = np.ndarray((a['count'], c), t, data, v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride', t.itemsize * c), t.itemsize)).copy()
        return r / np.iinfo(t).max if a.get('normalized') else r
    return j, acc


def matrix(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    m = np.eye(4); x, y, z, w = n.get('rotation', (0, 0, 0, 1)); m[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]) * np.array(n.get('scale', (1, 1, 1))); m[:3, 3] = n.get('translation', (0, 0, 0)); return m


def person(folder):
    j, acc = read(folder); nodes = j['nodes']; up = {c: i for i, n in enumerate(nodes) for c in n.get('children', [])}
    holder = next(i for i, n in enumerate(nodes) if 'mesh' in n and 'skin' in n); skin = j['skins'][nodes[holder]['skin']]; joints = skin['joints']; inv = acc(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
    V, N, U, F, J, W, at = [], [], [], [], [], [], 0
    for p in j['meshes'][nodes[holder]['mesh']]['primitives']:
        a = p['attributes']; v = acc(a['POSITION']); V.append(v); N.append(acc(a['NORMAL'])); U.append(acc(a['TEXCOORD_0'])); J.append(acc(a['JOINTS_0']).astype(int)); W.append(acc(a['WEIGHTS_0']).astype(float)); F.append(acc(p['indices']).reshape(-1, 3).astype(int) + at); at += len(v)
    V, N, U, J, W, F = map(np.concatenate, (V, N, U, J, W, F)); V = V.astype(float)
    # Every joint of theirs belongs to the nearest one above it that has a name here.
    order = {n: k for k, n in enumerate(BONES)}; owner = []
    for k in joints:
        q = k
        while q is not None and ours(nodes[q].get('name', '')) is None: q = up.get(q)
        owner.append(order[ours(nodes[q]['name'])] if q is not None else 0)
    bind = np.linalg.inv(inv)[:, :3, 3]; pos = np.full((len(BONES), 3), np.nan)
    for k, i in enumerate(joints):
        n = ours(nodes[i].get('name', ''))
        if n: pos[order[n]] = bind[k]
    # Up is the longest side, and the toes say where the front is.
    size = np.ptp(V, 0); tall = int(np.argmax(size[1:])) + 1 if size[0] < size[1:].max() else int(np.argmax(size))
    head, hip = pos[order['head']], pos[order['hip']]; y = np.zeros(3); y[np.argmax(np.abs(head - hip))] = np.sign((head - hip)[np.argmax(np.abs(head - hip))]); x = pos[order['upperarm_l']] - pos[order['upperarm_r']]; x -= y * (x @ y); x /= np.linalg.norm(x); R = np.stack([x, y, np.cross(x, y)]); k = 1.0
    V = V @ R.T; N = N @ R.T; pos = pos @ R.T
    h = np.ptp(V[:, 1]); k = .01 if h > 20 else 1.; V *= k; pos *= k
    o = np.array([pos[order['hip'], 0], V[:, 1].min(), pos[order['hip'], 2]]); V -= o; pos -= o
    # What the rig of a phone has not: hands without fingers, no twist in the forearm.
    for n in BONES:
        i = order[n]
        if np.isnan(pos[i]).any(): pos[i] = pos[order[UP[n]]] if not n.startswith('twist') else .5 * (pos[order['lowerarm' + n[-2:]]] + pos[order['hand' + n[-2:]]])
    # At most four bones for a point, added up where several of theirs are one of ours.
    w = np.zeros((len(V), len(BONES))); own = np.array(owner)
    for c in range(J.shape[1]): np.add.at(w, (np.arange(len(V)), own[J[:, c]]), W[:, c])
    top = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, top, 1); ww /= ww.sum(1, keepdims=True)
    # Corners on a seam of the picture lie on each other. The levels are made from those that have the same place on it.
    m = j['materials'][0]; tex = j['images'][j['textures'][(m.get('pbrMetallicRoughness', {}).get('baseColorTexture') or m['extensions']['KHR_materials_pbrSpecularGlossiness']['diffuseTexture'])['index']]['source']]
    return dict(V=V, N=N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9), U=U, F=F, B=top, W=ww, pos=pos), os.path.join(folder, tex['uri'])


def lie(d, size):
    """For each pixel of the picture: its place on the resting body, and the bone it follows most."""
    U = d['U'] % 1.0000001 * size - .5; at = np.full((size, size, 3), np.nan, 'f4'); bone = np.full((size, size), -1, 'i2'); main = d['B'][np.arange(len(d['B'])), np.argmax(d['W'], 1)]
    for a, b, c in d['F']:
        p, q, r = U[a], U[b], U[c]; lo = np.maximum(np.floor(np.minimum(np.minimum(p, q), r)).astype(int), 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(p, q), r)).astype(int), size - 1)
        if (hi - lo > size // 2).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
        if abs(area) < 1e-9: continue
        w1 = ((X - p[0]) * (r[1] - p[1]) - (Y - p[1]) * (r[0] - p[0])) / area; w2 = ((q[0] - p[0]) * (Y - p[1]) - (q[1] - p[1]) * (X - p[0])) / area; i = (w1 > -.02) & (w2 > -.02) & (w1 + w2 < 1.02)
        if not i.any(): continue
        a_, b_ = w1[i][:, None], w2[i][:, None]; at[Y[i], X[i]] = d['V'][a] * (1 - a_ - b_) + d['V'][b] * a_ + d['V'][c] * b_; k = np.where(w1[i] > .5, main[b], np.where(w2[i] > .5, main[c], main[a])); bone[Y[i], X[i]] = k
    return at, bone


def lab(c):
    c = np.asarray(c, float) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); x = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089]); f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


# Where a colour decides nothing: the height of the belt, and what lies under a waistcoat.
BELT = dict(eric=1.045); UNDER = dict(eric=60)                            # everything on the trunk of Eric lighter than this is his shirt, but for the satin back of the waistcoat
SLEEVES = {'eric', 'claudia', 'kana', 'carla'}                            # no skin between collar and wrist, whatever the colour says
FLASHED = dict(kana=(.90, .775, .69))                                      # taken with so much light that her skin came out white
LONG = {'sophia', 'claudia', 'kana'}                                       # hair that falls on the shoulders
def cloths(d, name, im):
    """Red is what is worn above, green below, blue the hair: how much of each a pixel is."""
    at, bone = lie(d, MASK); c = lab(np.asarray(im.resize((MASK, MASK), Image.BOX))); order = {n: k for k, n in enumerate(BONES)}; of = lambda *n: np.isin(bone, [order[q] for q in n]); both = lambda *n: of(*[q + s for q in n for s in ('_l', '_r')])
    mid = lambda m: np.median(c[m], 0); head, hands = of('head'), both('hand', 'index1', 'middle1', 'ring1'); trunk = of('spine1', 'spine2', 'spine3') | both('shoulder', 'upperarm', 'lowerarm', 'twist') | of('hip'); legs = of('hip') | both('upperleg', 'lowerleg')
    # A shirt that hangs out lies on the thighs, and a cuff on the hand.
    trunk |= both('upperleg') & (at[..., 1] > d['pos'][order['hip'], 1] - .17)
    if name in SLEEVES: trunk |= both('hand')
    face = head & (at[..., 2] > np.nanpercentile(at[head][:, 2], 75)); scalp = head & (at[..., 2] < np.nanpercentile(at[head][:, 2], 45))
    chest = of('spine2', 'spine3') & (at[..., 1] < d['pos'][order['spine3'], 1] + .12); thigh = both('upperleg') & (at[..., 1] > d['pos'][order['lowerleg_l'], 1] + .12)
    refs = np.stack([mid(chest), mid(thigh), mid(face), mid(hands), mid(scalp)]); far = np.linalg.norm((c[..., None, :] - refs) * [.55, 1, 1], axis=-1); far[..., 1][~legs] = 1e3; far[..., 0][~trunk] = 1e3
    if name in BELT: far[..., 0][at[..., 1] < BELT[name]] = 1e3; far[..., 1][at[..., 1] > BELT[name]] = 1e3
    if name in SLEEVES: far[..., 2:4][of('spine1', 'spine2') | both('upperarm', 'lowerarm')] = 1e3
    near = np.argmin(far, -1); out = np.zeros((MASK, MASK, 3)); out[..., 0] = (near == 0) & trunk & (at[..., 1] > .62); out[..., 1] = (near == 1) & legs
    if name in UNDER: white = trunk & (at[..., 1] > BELT[name]) & (c[..., 0] > UNDER[name]) & (np.abs(c[..., 1]) < 9) & (both('upperarm', 'lowerarm', 'twist', 'hand') | (at[..., 2] > .02) | (at[..., 1] > d['pos'][order['neck'], 1] - .03)); out[trunk & (at[..., 1] > BELT[name]) & (near > 1) & (at[..., 2] < .02)] = (1, 0, 0); out[white] = 0
    # The hair, where it is no brow and no beard.
    far[..., 4] *= .55 if name in LONG else 1; out[(of('head', 'neck', 'spine3', 'spine2') if name in LONG else head) & (np.argmin(far[..., 2:], -1) == 2) & ~((near < 2) & ~head) & ~(head & (at[..., 2] > np.nanpercentile(at[head][:, 2], 55)) & (at[..., 1] < np.nanpercentile(at[head][:, 1], 80)))] = (0, 0, 1)
    # A single pixel of another cloth is a crease, and beyond the edge of a piece its colour goes on.
    from scipy.ndimage import distance_transform_edt, gaussian_filter, median_filter
    out = np.stack([median_filter(out[..., k], 7) for k in range(3)], -1); i = distance_transform_edt(bone < 0, return_distances=False, return_indices=True); out = out[i[0], i[1]]; return Image.fromarray((np.stack([np.clip(gaussian_filter(out[..., k], 2.2) * 2.2 - .6, 0, 1) for k in range(3)], -1) * 255).astype('u1')), refs


if __name__ == '__main__':
    src, work = sys.argv[1:3]; os.makedirs(work, exist_ok=True)
    for name in sys.argv[3:] or sorted(os.listdir(src)):
        d, tex = person(f'{src}/{name}'); im = Image.open(tex).convert('RGB'); im = im.resize((SIZE, SIZE), Image.LANCZOS)
        worn, refs = cloths(d, name, im); worn.save(f'{work}/{name}-worn.png'); d['refs'] = refs
        if name in FLASHED: a = np.asarray(im).astype('f4'); bare = 1 - np.asarray(worn.resize((SIZE, SIZE))).max(-1, keepdims=True) / 255.; k = bare * np.clip((a.min(-1, keepdims=True) - 90) / 60, 0, 1); im = Image.fromarray((a * (1 - k + k * np.array(FLASHED[name], 'f4'))).astype('u1'))
        im.save(f'{work}/{name}.png', compress_level=1)
        raw = [(k, np.asarray(a, t)) for k, a, t in (('V', d['V'], '<f4'), ('N', d['N'], '<f4'), ('U', d['U'], '<f4'), ('B', d['B'], 'u1'), ('W', d['W'], '<f4'), ('F', d['F'], '<u4'))]
        open(f'{work}/{name}.raw', 'wb').write(b''.join(a.tobytes() for _, a in raw)); json.dump(dict(name=name, corners=len(d['V']), triangles=len(d['F']), bones=BONES, up=[-1 if UP[b] is None else BONES.index(UP[b]) for b in BONES], at=np.round(d['pos'], 5).tolist(), light=np.round(refs[[0, 1, 4], 0]).tolist()), open(f'{work}/{name}.json', 'w'))
        print(name, len(d['V']), 'corners', len(d['F']), 'triangles', 'tall %.3f' % np.ptp(d['V'][:, 1]), 'light above and below %.0f %.0f' % (refs[0, 0], refs[1, 0]))

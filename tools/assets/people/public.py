"""The public of a stand: forty-odd people of the Microsoft Rocketbox avatar library (MIT), made ready for the game.

    python3 -I tools/assets/people/public.py ROCKETBOX WORK [name ...]        ROCKETBOX is a checkout of microsoft/Microsoft-Rocketbox
    node tools/assets/people/scans.mjs WORK public/crowd/public.bin --book=public name ...

Their clothes are photographs of clothes, and so are their faces. They get the skeleton of the scans (scans.py), one picture of
1024 for body, head and hair together, and the small picture that says where the shirt is, where the trousers and where the hair.
The relief of the cloth is not carried along: its folds are laid into the colour once, as the light of an open sky falls on them.
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, median_filter
from scans import BONES, UP, lab

SIZE, MASK, SRC = 1024, 512, 2048
# Where the three pictures of an avatar lie on ours: left, top, width, height.
PLACE = dict(body=(0, 0, 640, 1024), head=(640, 0, 384, 576), opacity=(640, 576, 384, 448)); PAD = 3
# Name here, folder there.
CAST = {f'f{i:02d}': f'Adults/Female_Adult_{i:02d}' for i in (1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 17)} | dict(p01='Adults/Female_Party_01', p02='Adults/Female_Party_02') \
    | {f'm{i:02d}': f'Adults/Male_Adult_{i:02d}' for i in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 20)} \
    | {f'w{i:02d}': f'Professions/Business_Female_{i:02d}' for i in (1, 2, 3, 4)} | {f'b{i:02d}': f'Professions/Business_Male_{i:02d}' for i in (1, 2, 4, 5, 6, 7)} \
    | dict(g01='Children/Female_Child_01', k01='Children/Male_Child_01', k02='Children/Male_Child_02', s02='Professions/Sports_Female_02')
SMALL = {'g01', 'k01', 'k02'}
# Whose shirt has no sleeves of its own colour: there the chest says what colour it is.
VEST = {'g01'}
# Prints, badges and one tattoo that belong to somebody: left, top, right, bottom on the picture of the body. The bare cloth goes on there.
PRINTS = dict(f08=[(.39, .47, .61, .63)], m09=[(.42, .52, .60, .69), (.53, .78, .62, .84), (.08, .72, .15, .84)], m16=[(.41, .52, .60, .745)], k01=[(.42, .53, .58, .70)], k02=[(.385, .555, .61, .725)], m17=[(.515, .485, .585, .535)], g01=[(.555, .695, .63, .75)])
BIPED = dict(Pelvis='hip', Spine='spine1', Spine1='spine2', Spine2='spine3', Neck='neck', Head='head')
SIDED = dict(Clavicle='shoulder', UpperArm='upperarm', Forearm='lowerarm', Hand='hand', Thigh='upperleg', Calf='lowerleg', Foot='foot', Toe0='ball') | {f'Finger{k}{s}': f + str(j + 1) for k, f in enumerate(('thumb', 'index', 'middle', 'ring', 'pinky')) for j, s in enumerate(('', '1', '2'))}


def ours(bone):
    n = bone.split('_', 1)[-1]
    if n in BIPED: return BIPED[n]
    if n[:2] in ('L_', 'R_'): return SIDED.get(n[2:], 'hand') + '_' + n[0].lower()
    return 'head' if '_' in bone else 'hip'                                                                 # brows, lids, lips and the jaw


def read(dump):
    j = json.load(open(dump + '.json')); b = open(dump + '.raw', 'rb').read(); n = j['n']; at = 0; out = []
    for t, c in ((np.float32, 3), (np.float32, 3), (np.float32, 2), (np.uint16, 4), (np.float32, 4), (np.uint8, 1)):
        k = n * c * np.dtype(t).itemsize; out.append(np.frombuffer(b[at:at + k], t).reshape(n, c)); at += k
    V, N, U, J, W, M = out; V = V.astype(float); order = {b: i for i, b in enumerate(BONES)}; pos = np.full((len(BONES), 3), np.nan); own = np.array([order[ours(b)] for b in j['bones']]); eyes = {}
    for b, p in zip(j['bones'], j['at']):
        k = b.split('_', 1)[-1]
        if k in ('LEye', 'REye'): eyes[k[0]] = np.array(p)
        if k in BIPED or k[:2] in ('L_', 'R_') and k[2:] in SIDED: pos[order[ours(b)]] = p
    # A child is measured as tall as a grown-up. The game makes it small again.
    k = max(.01, 1.72 / np.ptp(V[:, 1])) if np.ptp(V[:, 1]) < 160 else .01; V *= k; pos *= k; o = np.array([pos[0, 0], V[:, 1].min(), pos[0, 2]]); V -= o; pos -= o; eyes = {e: p * k - o for e, p in eyes.items()}
    assert pos[order['upperarm_l'], 0] > 0 and pos[order['head'], 1] > 1, 'he does not look towards +z'
    for n_ in BONES:
        i = order[n_]
        if np.isnan(pos[i]).any(): pos[i] = pos[order[UP[n_]]] if not n_.startswith('twist') else .5 * (pos[order['lowerarm' + n_[-2:]]] + pos[order['hand' + n_[-2:]]])
    w = np.zeros((n, len(BONES)))
    for c in range(4): np.add.at(w, (np.arange(n), own[J[:, c]]), W[:, c])
    # What follows the wrist by half lies in the middle of the forearm.
    top = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, top, 1); ww /= ww.sum(1, keepdims=True)
    # Spectacles have a picture of their own. The game has some too, and gives them to whom it likes.
    kinds = [k for k in j['kinds'] if k in PLACE]; keep = np.isin(M[:, 0], [j['kinds'].index(k) for k in kinds]); M = np.array([kinds.index(k) if k in kinds else 0 for k in j['kinds']])[M[:, 0]]
    return dict(V=V[keep], N=N[keep].astype(float), U=U[keep].astype(float), B=top[keep], W=ww[keep], M=M[keep], pos=pos, kinds=kinds, eyes=eyes)


def rows(d, kind, size):
    """For each pixel of one of the three pictures: the triangle on it, and how near each corner is."""
    F = np.arange(len(d['V'])).reshape(-1, 3); F = F[d['M'][F[:, 0]] == d['kinds'].index(kind)]; U = d['U'] * size - .5; of = np.full((size, size), -1, 'i4'); near = np.zeros((size, size, 2), 'f4')
    for k, (a, b, c) in enumerate(F):
        p, q, r = U[a], U[b], U[c]; lo = np.maximum(np.floor(np.minimum(np.minimum(p, q), r)).astype(int), 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(p, q), r)).astype(int), size - 1)
        area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
        if abs(area) < 1e-9 or (hi < lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); w1 = ((X - p[0]) * (r[1] - p[1]) - (Y - p[1]) * (r[0] - p[0])) / area; w2 = ((q[0] - p[0]) * (Y - p[1]) - (q[1] - p[1]) * (X - p[0])) / area
        i = (w1 > -.02) & (w2 > -.02) & (w1 + w2 < 1.02); of[Y[i], X[i]] = k; near[Y[i], X[i]] = np.stack([w1[i], w2[i]], -1)
    return F, of, near


def folds(d, kind, colour, relief):
    """The relief of a cloth as light and shade: lighter where it looks up, darker in a crease."""
    size = SRC // 2; F, of, near = rows(d, kind, size); n = np.asarray(relief.resize((size, size), Image.BOX)).astype('f4') / 127.5 - 1; g = np.asarray(colour.convert('L').resize((size, size), Image.BOX)).astype('f4')
    V, U, N = d['V'], d['U'], d['N']; a, b, c = F.T; e1, e2 = V[b] - V[a], V[c] - V[a]; u1, u2 = U[b] - U[a], U[c] - U[a]; det = u1[:, 0] * u2[:, 1] - u1[:, 1] * u2[:, 0]; det[np.abs(det) < 1e-12] = 1e-12
    T = (e1 * u2[:, 1:] - e2 * u1[:, 1:]) / det[:, None]; B = -(e2 * u1[:, :1] - e1 * u2[:, :1]) / det[:, None]; T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; B /= np.linalg.norm(B, axis=1, keepdims=True) + 1e-9
    k = np.maximum(of, 0); w1, w2 = near[..., :1], near[..., 1:]; flat = N[a][k] * (1 - w1 - w2) + N[b][k] * w1 + N[c][k] * w2; flat /= np.linalg.norm(flat, axis=-1, keepdims=True) + 1e-9
    best = None; blur = lambda x, s: gaussian_filter(x, s); body = of >= 0; tone = np.where(body, g, 0); soft = blur(tone, 10) / (blur(body.astype('f4'), 10) + 1e-3); fine = np.where(body, g - soft, 0)
    fx, fy = np.meshgrid(np.fft.rfftfreq(size) * 2j * np.pi, np.fft.fftfreq(size) * 2j * np.pi); lap = (fx * fx + fy * fy); lap[0, 0] = 1
    for s in (1, -1):                                                                                        # green may point up or down
        p, q = -n[..., 0] / np.maximum(n[..., 2], .2) * body, s * n[..., 1] / np.maximum(n[..., 2], .2) * body
        h = np.fft.irfft2((fx * np.fft.rfft2(p) + fy * np.fft.rfft2(q)) / lap, s=(size, size)); deep = np.where(body, h - blur(h, 9), 0); like = (deep * fine)[body].mean() / (deep[body].std() * fine[body].std() + 1e-6)
        if best is None or like > best[0]: best = (like, s, deep)
    like, s, deep = best; out = T[k] * n[..., :1] + s * B[k] * n[..., 1:2] + flat * n[..., 2:]; out /= np.linalg.norm(out, axis=-1, keepdims=True) + 1e-9
    lit = (.60 + .40 * out[..., 1]) / (.60 + .40 * flat[..., 1]); shade = np.clip(lit, .55, 1.4) ** .8 * np.clip(1 + .10 * deep, .62, 1.14); shade = np.where(body, shade, 1); i = distance_transform_edt(~body, return_distances=False, return_indices=True)
    return shade[i[0], i[1]], (F, of, near), like


def bare(im, boxes):
    a = np.asarray(im).astype('f4').copy()
    for l, t, r, b in boxes:
        x0, y0, x1, y1 = [int(v * SRC) for v in (l, t, r, b)]; w, h = x1 - x0, y1 - y0; m = 90; big = a[y0 - m:y1 + m, x0 - m:x1 + m].copy(); out = np.ones(big.shape[:2], 'f4'); out[m:-m, m:-m] = 0; ring = np.concatenate([big[m - 24:m, m:-m].reshape(-1, 3), big[-m:24 - m, m:-m].reshape(-1, 3), big[m:-m, m - 24:m].reshape(-1, 3), big[m:-m, -m:24 - m].reshape(-1, 3)]); total = np.zeros_like(big) + np.median(ring, 0)
        for s in (90, 45, 22, 11):                                                                           # from far to near, so that the edge fits
            k = gaussian_filter(out, s); v = np.stack([gaussian_filter(big[..., c] * out, s) for c in range(3)], -1) / np.maximum(k, 1e-4)[..., None]; q = np.clip(k * 3 - .1, 0, 1)[..., None]; total = total * (1 - q) + v * q
        grain = np.pad(a[y1 + 8:min(SRC, y1 + 8 + h // 3), x0:x1], ((0, h), (0, 0), (0, 0)), 'reflect')[:h]; grain = grain - np.stack([gaussian_filter(grain[..., c], 5) for c in range(3)], -1); edge = gaussian_filter(1 - out, 8)[..., None]; edge[m:-m, m:-m] = np.maximum(edge[m:-m, m:-m], .98)
        total[m:-m, m:-m] += np.clip(grain, -9, 9); a[y0 - m:y1 + m, x0 - m:x1 + m] = big * (1 - edge) + total * edge
    return Image.fromarray(np.clip(a, 0, 255).astype('u1'))


def spread(a, covered):
    i = distance_transform_edt(~covered, return_distances=False, return_indices=True); return a[i[0], i[1]]


def cloths(d, tiles, seen, name):
    """Red is what is worn above, green below, blue the hair: how much of each a pixel is."""
    order = {n: k for k, n in enumerate(BONES)}; main = d['B'][np.arange(len(d['B'])), np.argmax(d['W'], 1)]; out = {}; size = SRC // 2
    def lie(kind):
        F, of, near = seen[kind]; k = np.maximum(of, 0); w1, w2 = near[..., :1], near[..., 1:]; a, b, c = F.T; at = d['V'][a][k] * (1 - w1 - w2) + d['V'][b][k] * w1 + d['V'][c][k] * w2; bone = np.where(near[..., 0] > .5, main[b][k], np.where(near[..., 1] > .5, main[c][k], main[a][k])); bone = np.where(of < 0, -1, bone); return at, bone
    shades = {k: lab(np.asarray(t.convert('RGB').resize((size, size), Image.BOX))) for k, t in tiles.items()}; is_ = lambda bone, *n: np.isin(bone, [order[q] for b in n for q in ([b] if b in order else [b + '_l', b + '_r'])])
    at, bone = lie('body'); c = shades['body']; y = at[..., 1]; P = lambda n: d['pos'][order[n]]; hand = is_(bone, 'hand', 'index1', 'middle1', 'ring1', 'index2'); mid = lambda m, c=c: np.median(c[m], 0)
    face_at, face_bone = lie('head'); fc = shades['head']; eyes = np.mean(list(d['eyes'].values()), 0); cheek = (face_bone == order['head']) & (np.abs(face_at[..., 1] - eyes[1] + .035) < .025) & (face_at[..., 2] > eyes[2] - .02); skin = mid(cheek, fc); skin2 = mid(hand)
    chest = is_(bone, 'spine2', 'spine3') & (at[..., 2] > 0) | is_(bone, 'spine2', 'spine3'); arm = is_(bone, 'upperarm'); thigh = is_(bone, 'upperleg') & (y > P('lowerleg_l')[1] + .15) & (y < P('hip')[1] - .10)
    far = lambda c, r, l=.45: np.linalg.norm((c - r) * [l, 1, 1], axis=-1); bare = np.minimum(far(c, skin2), far(c, skin, .3)); sleeve = mid(arm); top = sleeve if name not in VEST and min(far(sleeve, skin2), far(sleeve, skin, .3)) > 14 else mid(chest & (bare > 14)); low = mid(thigh)
    trunk = is_(bone, 'spine1', 'spine2', 'spine3', 'shoulder', 'upperarm', 'lowerarm', 'twist', 'neck', 'hip') | is_(bone, 'upperleg') & (y > P('hip')[1] - .22) | is_(bone, 'hand'); legs = is_(bone, 'hip', 'upperleg', 'lowerleg') | is_(bone, 'spine1') & (y < P('spine1')[1] + .02)
    dt, dl = np.where(trunk, far(c, top), 1e3), np.where(legs, far(c, low), 1e3); wide = 34; own = lambda a, *b: (a < wide) & np.all([a < q for q in b], 0)
    # Of cloth of nearly the same colour above and below, the height of the belt decides.
    same = far(top, low) < 12; belt = P('hip')[1] + .06; red = own(dt, bare) & ((dt < dl) if not same else y > belt); green = own(dl, bare * (1.6 if far(low, skin2) < 22 else 1)) & ((dl <= dt) if not same else y <= belt)
    if far(low, skin2) < 9: green[:] = False                                                                 # bare legs: there is nothing to dye
    out['body'] = np.stack([red, green, np.zeros_like(red)], -1).astype('f4')
    hc = lab(np.asarray(tiles['opacity'].convert('RGB'))) if 'opacity' in tiles else None; al = np.asarray(tiles['opacity'])[..., 3] > 160 if hc is not None else None
    scalp = (face_bone == order['head']) & (face_at[..., 1] > eyes[1] + .02) & (face_at[..., 2] < eyes[2] - .07); mane = np.median(hc[al], 0) if hc is not None and al.sum() > 4e3 else mid(scalp, fc)
    hair = is_(face_bone, 'head', 'neck', 'spine3', 'spine2') & (far(fc, mane) * .8 < far(fc, skin)) & (far(fc, mane) < 42) & ~((face_at[..., 2] > eyes[2] - .045) & (face_at[..., 1] < eyes[1] + .045) & (np.abs(face_at[..., 0]) < .062)); high = face_at[..., 1] > eyes[1] - .02
    if hc is None or al.sum() < 4e3: hair &= high
    # A collar or a scarf may lie on the picture of the head.
    neck = is_(face_bone, 'neck', 'spine3', 'spine2', 'shoulder', 'upperarm') & (far(fc, top) < np.minimum(far(fc, skin), 24)) & ~hair; out['head'] = np.stack([neck, np.zeros_like(hair), hair], -1).astype('f4')
    if hc is not None: out['opacity'] = np.stack([np.zeros((SRC, SRC)), np.zeros((SRC, SRC)), np.ones((SRC, SRC))], -1).astype('f4')
    done = Image.new('RGB', (MASK, MASK))
    for kind, a in out.items():
        x, y_, w, h = [v * MASK // SIZE for v in PLACE[kind]]
        if kind != 'opacity': a = np.stack([median_filter(a[..., k], 7) for k in range(3)], -1); a = spread(a, seen[kind][1] >= 0); a = np.stack([np.clip(gaussian_filter(a[..., k], 1.6) * 1.8 - .4, 0, 1) for k in range(3)], -1)
        done.paste(Image.fromarray((a * 255).astype('u1')).resize((w, h), Image.BOX), (x, y_))
    mean = lambda part, m, c: np.asarray(tiles[part].convert('RGB').resize((size, size), Image.BOX)).astype(float)[m].mean(0) if m.sum() > 500 else np.array([128., 128, 128])
    return done, np.array([top[0], low[0], mane[0]]), mean('body', red, c), mean('body', green, c), (red.mean(), green.mean(), hair.mean())


def fill(im, covered):
    a = np.asarray(im.convert('RGB')); return Image.fromarray(spread(a, covered))


if __name__ == '__main__':
    box, work = sys.argv[1:3]; os.makedirs(work, exist_ok=True); here = os.path.dirname(os.path.abspath(__file__))
    for name in sys.argv[3:] or CAST:
        folder = f'{box}/Assets/Avatars/{CAST[name]}'; subprocess.run(['node', here + '/public.mjs', f'{folder}/Export/{os.path.basename(CAST[name])}.fbx', f'{work}/{name}-dump'], check=True); d = read(f'{work}/{name}-dump')
        files = {f.split('_', 1)[1][:-4]: f'{folder}/Textures/{f}' for f in sorted(os.listdir(folder + '/Textures')) if f.endswith('.tga')}; load = lambda k, m: Image.open(files[k]).convert(m).resize((SRC, SRC)) if k in files else None
        tiles = {k: load(k + '_color', 'RGBA' if k == 'opacity' else 'RGB') for k in d['kinds']}; tiles['body'] = bare(tiles['body'], PRINTS.get(name, [])); seen, sheet, note = {}, Image.new('RGBA', (SIZE, SIZE)), []
        for kind in ('body', 'head'):
            relief = load(kind + '_normal', 'RGB'); shade, seen[kind], like = folds(d, kind, tiles[kind], relief) if relief else (np.ones((SRC // 2,) * 2), rows(d, kind, SRC // 2), 0); note.append('%.2f' % like)
            if kind == 'head': shade = 1 + .5 * (shade - 1)
            big = np.asarray(Image.fromarray(shade.astype('f4')).resize((SRC, SRC), Image.BILINEAR))[..., None]; a = np.asarray(tiles[kind]).astype('f4') * big; covered = np.asarray(Image.fromarray(seen[kind][1] >= 0).resize((SRC, SRC), Image.NEAREST)); a = spread(np.clip(a, 0, 255).astype('u1'), covered)
            x, y, w, h = PLACE[kind]; part = Image.new('RGBA', (w, h)); small = Image.fromarray(a).resize((w - 2 * PAD, h - 2 * PAD), Image.LANCZOS); q = np.pad(np.asarray(small), ((PAD, PAD), (PAD, PAD), (0, 0)), 'edge'); sheet.paste(Image.fromarray(q).convert('RGBA'), (x, y))
        if 'opacity' in tiles:
            x, y, w, h = PLACE['opacity']; a = np.asarray(tiles['opacity']); al = a[..., 3]; rgb = spread(a[..., :3], al > 120); small = Image.fromarray(np.dstack([rgb, al])).resize((w - 2 * PAD, h - 2 * PAD), Image.BOX); sheet.paste(small, (x + PAD, y + PAD))
        worn, light, top, low, much = cloths(d, tiles, seen, name); worn.save(f'{work}/{name}-worn.png'); sheet.save(f'{work}/{name}.png', compress_level=1)
        U = d['U'].copy()
        for i, kind in enumerate(d['kinds']): m = d['M'] == i; x, y, w, h = PLACE[kind]; U[m] = (np.clip(U[m], 0, 1) * [w - 2 * PAD, h - 2 * PAD] + [x + PAD, y + PAD]) / SIZE
        # One corner for all triangles that agree on it.
        key = np.concatenate([np.round(d['V'] * 2e4), np.round(d['N'] * 60), np.round(U * 8192), d['B'], np.round(d['W'] * 200)], 1).astype('i4'); _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); F = back.reshape(-1, 3); V, N, U, B, W = d['V'][first], d['N'][first], U[first], d['B'][first], d['W'][first]
        raw = ((V, '<f4'), (N, '<f4'), (U, '<f4'), (B, 'u1'), (W, '<f4'), (F, '<u4')); open(f'{work}/{name}.raw', 'wb').write(b''.join(np.asarray(a, t).tobytes() for a, t in raw))
        e = [d['eyes'][k] for k in 'LR']; hexed = lambda c: int(c[0]) << 16 | int(c[1]) << 8 | int(c[2]); eyes = [(e[0][2] + e[1][2]) / 2 - d['pos'][0, 2] + .012, (e[0][1] + e[1][1]) / 2 - d['pos'][0, 1], d['pos'][0, 0] - (e[0][0] + e[1][0]) / 2, abs(e[0][0] - e[1][0]) / 2]
        json.dump(dict(name=name, corners=len(V), triangles=len(F), bones=BONES, up=[-1 if UP[b] is None else BONES.index(UP[b]) for b in BONES], at=np.round(d['pos'], 5).tolist(), light=np.round(light).tolist(), eyes=eyes, top=hexed(top), legs=hexed(low)), open(f'{work}/{name}.json', 'w'))
        print(name, len(V), 'corners', len(F), 'triangles', 'tall %.2f' % V[:, 1].max(), 'light', np.round(light), 'top %06x legs %06x' % (hexed(top), hexed(low)), 'cloth %.2f %.2f hair %.2f' % much, 'relief', *note, flush=True)

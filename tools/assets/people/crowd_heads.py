"""A picture of its own for every head of the near public. On the sheet of
crowd_near.py a face is cut into islands of sixty texels, which is enough from
ten metres and a mask from two. Here each head is one round picture without a cut:
the direction from a point between the ears, the nose in the middle and the back of
the head at the rim, with the middle drawn larger.

    crowd_heads.py DATA WORK build [seated:0,3 rail:2 ...]     one file per person in WORK
    crowd_heads.py DATA WORK proof OUT.png [seated:0,3 ...]    the pictures side by side
    crowd_heads.py DATA WORK pack public/crowd                 heads.webp and heads-slope.webp, in the order of near.bin, which learns where
                                                               the eyes are and what colour eyes and hair have

heads        colour with what the sky reaches, no hair but brows and beard, and in the alpha how the skin shines, 1 for an eye
heads-slope  the slope in the frame of the resting body, and in the alpha how deep under hair, .5 at its edge.
             Below .36 it is skin, and how far a laugh turns that up or down from .18
"""
import json, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crowd_near import CENTRE, HAIR, SWELL, Closet, Library, cosine, dressed_up, everyone, faces_of, hexa, lipline, moods, noise, normals, sample, srgb, tracer
from PIL import Image

SIZE = 256


def directions(n):
    """For each texel the way it looks at, x to the front, y up, z to the right."""
    q = (np.arange(n) + .5) / n * 2 - 1; x, y = np.meshgrid(q, -q); r = np.minimum(np.hypot(x, y), .9999); k = SWELL
    # The middle is drawn larger: R = (1 + k) r / (1 + k r r), here solved for r. Then r is the sine of half the angle.
    s = np.where(r > 1e-6, ((1 + k) - np.sqrt(np.maximum((1 + k) ** 2 - 4 * k * r * r, 0))) / (2 * k * np.maximum(r, 1e-6)), 0); half = np.arcsin(np.clip(s, 0, 1)); a = np.sin(2 * half); m = np.maximum(np.hypot(x, y), 1e-6)
    return np.stack([np.cos(2 * half), a * y / m, a * x / m], -1)


def places(q):
    """The other way round: where a point of the head, counted from CENTRE, lies on the picture, 0 to 1."""
    d = q / np.linalg.norm(q, axis=-1, keepdims=True); f = d[..., [2, 1]] / np.sqrt(np.maximum(2 * (1 + d[..., :1]), 1e-6)); r2 = (f * f).sum(-1, keepdims=True); f = f * (1 + SWELL) / (1 + SWELL * r2); return np.concatenate([.5 + .5 * f[..., :1], .5 - .5 * f[..., 1:]], -1)


def share(q, tri, loc):
    """How much each corner of a triangle has in a place on it."""
    g = q['f'][tri]; a, b, c = q['v'][g[:, 0]], q['v'][g[:, 1]], q['v'][g[:, 2]]; e0, e1, e2 = b - a, c - a, loc - a; d00, d01, d11, d20, d21 = ((s * t).sum(1) for s, t in ((e0, e0), (e0, e1), (e1, e1), (e2, e0), (e2, e1))); den = d00 * d11 - d01 * d01 + 1e-18
    w1 = np.clip((d11 * d20 - d01 * d21) / den, 0, 1)[:, None]; w2 = np.clip((d00 * d21 - d01 * d20) / den, 0, 1)[:, None]; return g, 1 - w1 - w2, w1, w2


def bary(q, tri, loc):
    """Uv and slope of a place on each triangle."""
    g, w0, w1, w2 = share(q, tri, loc); n = q['n'][g[:, 0]] * w0 + q['n'][g[:, 1]] * w1 + q['n'][g[:, 2]] * w2
    t = q['uv'][tri]; return t[:, 0] * w0 + t[:, 1] * w1 + t[:, 2] * w2, n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)


def made_up(rgb, p, s, at, up, skin, kind, i):
    """What tells two faces apart from three metres: stubble or a beard, lips, colour in the cheeks."""
    r = np.random.default_rng([9300 + i, len(kind)]); body = s['body']; upper, lower = lipline(p); mouth = (upper.mean(0) + lower.mean(0)) / 2 - (at - up)[0]; z = abs(up[:, 2]); ramp = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    from scipy.spatial import cKDTree
    lips = ramp((.0085 - cKDTree(np.vstack([upper, lower])).query(at)[0]) / .004) * ramp((.0105 - abs(up[:, 1] - mouth[1] - .001)) / .003) * skin; cheek = np.exp(-(((z - .038) / .017) ** 2 + ((up[:, 1] - mouth[1] * .52) / .018) ** 2)) * skin; nose = np.exp(-(((z) / .012) ** 2 + ((up[:, 1] - mouth[1] * .56) / .012) ** 2)) * skin; rough = noise(at * 90, 51) * .5 + noise(at * 240, 52) * .5
    pale = float(rgb[skin].mean()) > .16; flush = r.random() * (.30 if pale else .14); rgb = rgb * (1 - (cheek + .8 * nose)[:, None] * flush * np.array([.05, .55, .50]))
    if body['age'] < .3: return rgb
    if body['gender'] < .5:                                  # lips from bare to red
        k = r.random(); tint = np.array([[.36, .10, .09], [.40, .13, .12], [.30, .055, .06]][r.integers(3)]); return rgb + lips[:, None] * (tint * (.6 + .4 * rgb.mean(1, keepdims=True) / max(rgb[skin].mean(), .02)) - rgb) * (0 if k < .35 else .55 * (k - .25))
    k = r.random(); much, long = (.06 * r.random(), 0) if k < .30 else (.20 + .22 * r.random(), 0) if k < .72 else (.80 + .15 * r.random(), 1)
    # The line of a beard climbs along the jaw and goes on into the hair before the ear. Where it stops short of it, it is a patch.
    burn = ramp((-.036 - up[:, 0]) / .014) * ramp((up[:, 0] + .076) / .008) * ramp((z - .046) / .010); line = np.minimum(mouth[1] + (.011 if long else .003) + np.maximum(z - (.021 if long else .026), 0) * 1.15, -.022) + burn * .062; area = ramp((up[:, 0] + .094) / .016) * ramp((line - up[:, 1] + .007 * rough) / .024) * ramp((up[:, 1] - mouth[1] + .066) / .020); lash = ramp((.034 - z) / .010) * ramp((up[:, 1] - mouth[1] - .001) / .004) * ramp((mouth[1] + .024 - .22 * z + .003 * rough - up[:, 1]) / .008)
    area = np.maximum(area, lash) * (1 - lips) * skin; hairs = noise(np.stack([at[:, 0] * 900, at[:, 1] * 260 + at[:, 0] * 200, at[:, 2] * 900], 1), 53); dots = np.clip((.95 if long else .84) + (.45 if long else .40) * hairs + .22 * rough, .3, 1.2)
    # Few hairs reach the edge, and each of them is as dark there as anywhere.
    a = np.clip(np.clip(area * 1.5 - .5 + 1.1 * (hairs + .25) * np.minimum(area * 2.5, 1) * (1 - area), 0, 1) * much * dots, 0, .95)[:, None]; return rgb * (1 - a) + (hexa(s['hair']) * [.60, .62, .64] + rgb * (.07 if long else .20) * [.88, 1, 1.08]) * a


def brows(v, at, up, s, kind, i):
    """Where the hairs of the brows stand, along the line that the brow of the figure follows: broad and upright
    beside the nose, thin and lying down towards the temple. No two pairs are alike."""
    r = np.random.default_rng([7700 + i, len(kind)]); male = s['body']['gender'] > .5; child = s['body']['age'] < .3; out = np.zeros(len(at)); z = np.linspace(.010, .058, 25)
    tall, much = (.0058, .92) if male else (.0040, .80); tall, much = tall * (.75 + .6 * r.random()) * (.8 if child else 1), much * (.75 + .25 * r.random()) * (.7 if child else 1)
    for sign in (-1, 1):
        w = v[v[:, 2] * sign > .004]; a = w[:, 2] * sign
        if len(w) < 12: continue
        first, last = np.percentile(a, 3) + .001, np.percentile(a, 97) - .001; mid = np.array([np.median(w[np.argsort(abs(a - q))[:12], 1]) for q in z]); mid = np.convolve(np.pad(mid, 3, 'edge'), np.ones(7) / 7, 'valid')
        q = up[:, 2] * sign; t = (q - first) / max(last - first, .01); y = up[:, 1] - np.interp(q, z, mid); half = tall * np.interp(t, [0, .12, .45, .8, 1], [.62, .95, 1., .55, .22]); lean = np.interp(t, [0, .25, .7, 1], [.35, 1.0, 2.2, 3.4])
        hair = noise(np.stack([(q - y * lean) * 1500, y * 260, np.full(len(q), 7. + sign)], 1), 71); body = np.clip(1.15 - abs(y / np.maximum(half, 1e-4)) ** 2.2, 0, 1) * np.clip(t / .10 + .2, 0, 1) * np.clip((1.04 - t) / .10, 0, 1)
        out = np.maximum(out, np.clip(body * (.62 + .75 * hair), 0, 1) * much)
    return out


def strands(inside, at):
    """How far in from its edge the hair begins, in metres: each strand ends at a place
    of its own. They run the way in, at the brow as at the temple. One noise is drawn
    out along that way."""
    import cv2
    n = len(inside); soft = cv2.GaussianBlur(inside.astype('f4'), (0, 0), 7); gy, gx = np.gradient(soft); m = np.hypot(gx, gy) + 1e-9; way = np.dstack([gx / m, gy / m]).astype('f4'); step = 1 / np.maximum(np.linalg.norm(np.gradient(at.astype('f4'), axis=1), axis=2), 5e-5) * .0008; step = np.clip(step, 0, 6).astype('f4')
    grain = noise(at.reshape(-1, 3) * 640, 61).reshape(n, n).astype('f4'); y, x = np.mgrid[0:n, 0:n].astype('f4'); total, look = np.zeros((n, n), 'f4'), lambda a, px, py: cv2.remap(a, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    for sign in (1, -1):
        px, py = x.copy(), y.copy()
        for _ in range(10): total += look(grain, px, py); w = look(way, px, py); s = look(step, px, py); px, py = px + sign * w[..., 0] * s, py + sign * w[..., 1] * s
    mask = inside > 0
    if mask.sum() < 50: return np.zeros((n, n)) + .004
    order = np.sort(total[mask][::7]); u = np.searchsorted(order, total) / len(order); return .0035 + .0085 * u ** 1.4 + .003 * noise(at.reshape(-1, 3) * 70, 62).reshape(n, n)


def rounded(cover, close, at):
    """The outline of a wig on the skin has the teeth of its mesh, half a centimetre wide."""
    import cv2
    step = np.linalg.norm(np.gradient(at.astype('f4'), axis=1), axis=2); want = np.clip(.0045 / np.maximum(step, 1e-5), 2, 16); sizes = [2., 4., 8., 16.]; pick = np.abs(np.log(want)[..., None] - np.log(sizes)).argmin(-1); soft = np.zeros(cover.shape, 'f4'); flat = np.zeros_like(soft)
    for q, size in enumerate(sizes): soft[pick == q] = cv2.GaussianBlur(cover.astype('f4'), (0, 0), size)[pick == q]; flat[pick == q] = cv2.GaussianBlur((cover & close).astype('f4'), (0, 0), size)[pick == q]
    return np.where(flat > .6 * soft, soft > .5, cover)


def head(kind, i, shop, ss=3):
    p, s, names, hi, cover = dressed_up(kind, i, shop); h = p.h; c = p.rest['head'] + CENTRE; ends = sorted((h.joint('joint-l-eye'), h.joint('joint-r-eye')), key=lambda e: e[2]); eye = (ends[0] + ends[1]) / 2; iris = np.array([.08, .04, .02]); n = SIZE * ss; D = directions(n).reshape(-1, 3); O = np.broadcast_to(c, D.shape)
    by = {name: q for name, q in zip(names, hi)}; far = np.zeros(len(D)); rgb = np.zeros((len(D), 3)); nor = D.copy(); is_eye = np.zeros(len(D), bool)
    # What one meets last on the way out of the head: skin, or an eye between its lids.
    for name in ('skin', 'eyes'):
        q = by[name]; near = np.linalg.norm(q['v'] - c, axis=1) < .21; f = q['f'][near[q['f']].all(1)]; q = dict(q, f=f, uv=q['uv'][near[q['f']].all(1)]); ray = tracer(q['v'], f); L, r, j = ray.intersects_location(O, D, multiple_hits=True); d = np.linalg.norm(L - c, axis=1)
        good = (d < np.where(D[r, 1] < -.5, .126, .17)) & (d > np.where(D[r, 1] < -.5, .055, .018)) & ((ray.mesh.triangles_cross[j] * D[r]).sum(1) > 0); L, r, j, d = L[good], r[good], j[good], d[good]; r0, d0 = r, d; order = np.lexsort((-d, r)); r, first = np.unique(r[order], return_index=True); L, j, d = (a[order][first] for a in (L, j, d))
        on = d > far[r] + (.0002 if name == 'eyes' else 0); L, r, j, d = L[on], r[on], j[on], d[on]; uv, m = bary(q, j, L); far[r] = d; ink = sample(q['tex'], uv[:, 0], uv[:, 1])[:, :3]
        if name == 'eyes':
            # From close the game draws the eye itself, where somebody looks. It asks for the colour of the iris.
            q_ = L - np.where(L[:, 2:] < 0, ends[0], ends[1]); ahead = np.arctan2(np.hypot(q_[:, 1], q_[:, 2]), q_[:, 0]); ring = ink[(ahead > .22) & (ahead < .36)]
            if len(ring): iris = np.median(ring, 0)
        rgb[r] = ink; nor[r] = m; is_eye[r] = name == 'eyes'
        if name == 'skin': skull = np.full(len(D), 9.); deep_ = d0 > .055; np.minimum.at(skull, r0[deep_], d0[deep_])      # an ear comes after it
        if name == 'skin':                                       # a laugh lays folds beside the mouth and lifts the cheeks: how much further up or down each place looks then
            v, f = by['skin']['v'], by['skin']['f']; laugh = (normals(v + moods(p, v, faces_of(kind, i))[0], f) - normals(v, f))[:, 1:2]; g, *w = share(q, j, L); glad = np.zeros(len(D)); glad[r] = sum(laugh[g[:, z]] * w[z] for z in range(3))[:, 0]
    lost = far == 0; at = c + D * np.where(lost, .1, far)[:, None]; up = at - eye; skin = ~is_eye & ~lost
    # Some skins wear the cap of a wig from the brows up. A forehead has the tone of the bridge of the nose.
    ref = skin & (np.linalg.norm(up - [.02, .012, 0], axis=1) < .014); high = skin & (up[:, 1] > .035) & (up[:, 1] < .06) & (abs(up[:, 2]) < .03)
    if ref.any() and high.any():
        tone = np.median(rgb[ref], 0); dark = 1 - np.percentile(rgb[high].mean(1), 35) / tone.mean(); os.environ.get('DEBUG') and print(kind, i, 'dark', round(dark, 3)); k = np.clip((up[:, 1] - .018) / .016, 0, 1) * .85 if dark > .06 else np.clip((up[:, 1] - .045) / .025, 0, 1) * .75
        k = (k * skin)[:, None]; own = rgb.mean(1, keepdims=True); rgb = rgb * (1 - k) + tone * (1.02 if dark > .06 else .55 + .45 * own / tone.mean()) * k
        k = (np.clip((.93 - own[:, 0] / tone.mean()) / .10, 0, 1) * np.clip((up[:, 1] - .040) / .012, 0, 1) * skin)[:, None]; rgb = rgb * (1 - k) + tone * (.97 + .03 * own / tone.mean()) * k      # under white hair the brown of the cap stood on the forehead like a stain
    rgb = rgb * np.where(skin, 1 + .055 * noise(at * 70, 33) + .035 * noise(at * 240, 34), 1)[:, None]      # no skin is one colour
    rgb = made_up(rgb, p, s, at, up, skin, kind, i)
    red = rgb[:, 0] / (rgb[:, 1:].mean(1) + 1e-4); red = np.clip((red / np.median(red[skin]) - 1.35) / .5, 0, 1) * (abs(up[:, 1] + .043) < .013) * (abs(up[:, 2]) < .020) * skin; rgb = rgb * (1 - red[:, None] * [.72, .42, .42])      # the inside of a nostril is dark, and in these pictures as red as a lamp
    # Where the lips meet or a nostril folds in, the slope looks away and would catch the light as a white line.
    out_ = (nor * D).sum(1); nor = nor + D * (np.clip(.45 - out_, 0, 1.5) * skin)[:, None]; nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9
    # Brows and lashes, drawn on the skin beneath them. Half of the brows of the figures are a pencil line, so hairs are added.
    for name in ('brow', 'lash'):
        q = by[name]; ray = tracer(q['v'], q['f']); near = np.nonzero(np.linalg.norm(up, axis=1) < .11)[0]; L, r, j = ray.intersects_location(O[near], D[near], multiple_hits=True)
        if not len(r): continue
        uv, _ = bary(q, j, L); e = sample(q['tex'], uv[:, 0], uv[:, 1]); d = np.linalg.norm(L - c, axis=1) - far[near[r]]; a = np.clip(e[:, 3] ** (.75 if name == 'brow' else 1) * (1.25 if name == 'brow' else .9), 0, .92) * (d > -.004) * (d < .017)
        clear = np.ones(len(near)); np.multiply.at(clear, r, 1 - a); k = (1 - clear)[:, None]; ink = np.zeros(3) + e[:, :3].mean(0) * .8
        if name == 'brow': k = np.maximum(k, brows(q['v'] - eye, at[near], up[near], s, kind, i)[:, None] * skin[near][:, None]); ink = np.minimum(ink, hexa(s['hair']) * .55 + .004) if s['body']['age'] < .8 else ink * .8
        rgb[near] = rgb[near] * (1 - k) + (ink + rgb[near] * .12) * k
    # How deep under the hair, from its edge: 1 a thumb's width inside. Thin hair lets the skin through.
    deep = np.zeros(len(D)); wig = next((q for q in hi if q['name'] in HAIR), None)
    if wig is not None:
        ray = tracer(wig['v'], wig['f']); L, r, j = ray.intersects_location(O, D, multiple_hits=True); uv, _ = bary(wig, j, L); thick = (sample(wig['tex'], uv[:, 0], uv[:, 1])[:, 3] > .35) ; q = np.linalg.norm(L - c, axis=1); thick &= q > np.minimum(skull, far)[r] - .0004; high_ = np.zeros(len(D)); np.maximum.at(high_, r[thick], q[thick]); cover_ = high_ > 0
        cover_ = rounded(cover_.reshape(n, n), (high_ < np.minimum(skull, far) + .012).reshape(n, n), at.reshape(n, n, 3)).ravel()
        # Between a loose lock and the hair behind it stood an island of bare skin at the temple.
        import cv2
        shut = cv2.morphologyEx(cover_.reshape(n, n).astype('u1'), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (57, 57))).astype(bool).ravel(); cover_ = cover_ | (shut & (up[:, 1] > .004) & (abs(up[:, 2]) > .036))
        # Measured on the head and not on the picture, which is drawn larger in the middle.
        from scipy.spatial import cKDTree
        rim = cover_.reshape(n, n); edge = np.zeros_like(rim); edge[1:-1, 1:-1] = ~rim[1:-1, 1:-1] & (rim[:-2, 1:-1] | rim[2:, 1:-1] | rim[1:-1, :-2] | rim[1:-1, 2:]); edge = edge.ravel()
        inside = np.zeros(len(D)); inside[cover_] = np.minimum(cKDTree(D[edge]).query(D[cover_], distance_upper_bound=.3)[0], .3) * .10 if edge.any() else .03
        starts = strands(inside.reshape(n, n), at.reshape(n, n, 3)).ravel(); worn = next((w.get('style') for w in s['wear'] if isinstance(w, dict) and w['name'] == wig['name']), None); fade, lag = {'bald': (.085, .010), 'thin': (.055, .006)}.get(worn, (.032, 0.))
        # Where hair has gone it gets thinner over two fingers, and nowhere along a line: a wreath with an edge was a cap.
        deep = np.clip(.5 + (inside - starts - lag * (1 + noise(at * 55, 37))) / fade, 0, 1) * cover_
        # The game draws the hair on the skin itself, in the colour each guest has. So what lies beneath it here is clean skin:
        # the caps that some skins wear stood out at the temple and in the neck as brown stains.
        tone = np.median(rgb[ref], 0) if ref.any() else rgb[skin].mean(0); j = at - p.rest['head']
        # A fringe is cut at the brows by the game, and what it covered are brows.
        fringe = np.clip((j[:, 0] - .030) / .010, 0, 1) * np.clip((.066 - abs(j[:, 2])) / .010, 0, 1) * np.clip((.074 - j[:, 1]) / .010, 0, 1); k = (np.clip(inside / .004, 0, 1) * .95 * (1 - fringe) * (skin & (far < skull + .004)))[:, None]; rgb = rgb * (1 - k) + tone * (.93 + .05 * noise(at * 70, 33))[:, None] * k
    # Where there is no hair the same number tells what a laugh does, .18 nothing at all.
    deep = np.where(deep > .36, deep, .18 + .18 * np.clip(glad / .8, -1, 1) * (~lost & (at[:, 1] > c[1] - .11)))
    # Sky light in folds, under brow, nose and chin. Hair is not in the way here: the game parts it before the face.
    solid = [q for q in hi if not q['alpha'] and q['name'] not in HAIR]; V, F, o = [], [], 0
    for q in solid: V.append(q['v']); F.append(q['f'] + o); o += len(q['v'])
    all_ = tracer(np.vstack(V), np.vstack(F)); grid = np.zeros((n, n), bool); grid[1::3, 1::3] = True; pick = np.nonzero(grid.ravel() & ~lost)[0]; ao, tot, rng, K = np.zeros(len(pick)), 0, np.random.default_rng(6), 40
    for k in range(K):
        d = cosine(nor[pick], rng, k, K); L, j, _ = all_.intersects_location(at[pick] + nor[pick] * .0012, d, multiple_hits=False); q = np.full(len(pick), 9.); q[j] = np.linalg.norm(L - at[pick][j], axis=1); w = .6 + .4 * d[:, 1]; ao += w * np.clip(q / .09, 0, 1) ** .6; tot = tot + w
    import cv2
    A = np.zeros((SIZE, SIZE), 'f4'); W = np.zeros_like(A); y, x = np.divmod(pick, n); A[y // 3, x // 3] = ao / tot; W[y // 3, x // 3] = 1; A = cv2.GaussianBlur(A, (0, 0), .8) / np.maximum(cv2.GaussianBlur(W, (0, 0), .8), 1e-4)
    # Shine: forehead, nose and lips more than cheeks, an eye like glass.
    g = .34 + .20 * np.exp(-((up[:, 2] / .022) ** 2)) * (up[:, 1] > -.05) + .16 * np.exp(-(((up[:, 1] - .05) / .03) ** 2)); lips = np.exp(-(((up[:, 1] + .078) / .010) ** 2)) * np.exp(-((up[:, 2] / .022) ** 2)); g = np.where(is_eye, 1., np.clip(g + .25 * lips + .10 * noise(at * 260, 31), .1, .9))
    full = np.concatenate([rgb, g[:, None], nor, deep[:, None]], 1).astype('f4').reshape(n, n, 8); w = (~lost).astype('f4').reshape(n, n); down = lambda a: a.reshape(SIZE, ss, SIZE, ss, -1).sum((1, 3)); tot = down(w); out = down(full * w[..., None]) / np.maximum(tot, 1)
    from scipy.ndimage import distance_transform_edt as edt
    at_ = edt(tot[..., 0] == 0, return_distances=False, return_indices=True); out = out[at_[0], at_[1]]; A = A[at_[0], at_[1]]; out[..., :3] *= (.22 + .78 * A)[..., None]; m = out[..., 4:7]; m /= np.linalg.norm(m, axis=2, keepdims=True) + 1e-9
    byte = lambda a: (np.clip(a, 0, 1) * 255 + .5).astype('u1'); return byte(np.dstack([srgb(out[..., :3]), out[..., 3]])), byte(np.dstack([m * .5 + .5, out[..., 7]])), np.concatenate([ends[1] - p.rest['head'], iris, hexa(s['hair'])])


def one(a):
    data, work, kind, i = a; global SHOP
    try: SHOP
    except NameError: SHOP = (Library(data + '/mpfb/data', data + '/sys'), Closet(data))
    if len(SHOP[1].cache) > 24: SHOP[1].cache.clear()
    colour, slope, eye = head(kind, i, SHOP); np.savez_compressed(f'{work}/head-{kind}-{i:02d}.npz', colour=colour, slope=slope, eye=eye); print(kind, i, flush=True)


def main():
    data, work, what, *rest = sys.argv[1:]; ask = [a for a in rest if ':' in a]; people = [(a.split(':')[0], int(q)) for a in ask for q in a.split(':')[1].split(',')] or [q for q in everyone() if q[0] != 'pair']; load = lambda k, i: np.load(f'{work}/head-{k}-{i:02d}.npz')
    if what == 'build':
        from multiprocessing import Pool
        os.makedirs(work, exist_ok=True)
        with Pool(int(os.environ.get('JOBS', 3)), maxtasksperchild=8) as pool:
            for _ in pool.imap_unordered(one, [(data, work, k, i) for k, i in people]): pass
    elif what == 'proof':
        rows = [np.vstack([z['colour'][..., :3], np.repeat(z['colour'][..., 3:], 3, 2), z['slope'][..., :3], np.repeat(z['slope'][..., 3:], 3, 2)]) for z in (load(k, i) for k, i in people)]; Image.fromarray(np.hstack(rows)).save(rest[0])
    elif what == 'pack':
        # Where the eyes are and their colour go into the table of near.bin, the pictures beside it.
        raw = open(rest[0] + '/near.bin', 'rb').read(); end = 4 + struct.unpack('<I', raw[:4])[0]; whole = json.loads(raw[4:end]); table = whole['people']
        for r in table: r['eye'] = [round(float(x), 4) for x in load(r['kind'], r['who'])['eye']]
        lines = json.dumps(whole, separators=(',', ':')).encode(); open(rest[0] + '/near.bin', 'wb').write(struct.pack('<I', len(lines)) + lines + raw[end:])
        for key, name in (('colour', 'heads'), ('slope', 'heads-slope')):
            whole = np.zeros((-(-len(table) // 4) * SIZE, 4 * SIZE, 4), 'u1')
            for i, r in enumerate(table): whole[i // 4 * SIZE:(i // 4 + 1) * SIZE, i % 4 * SIZE:(i % 4 + 1) * SIZE] = load(r['kind'], r['who'])[key]
            Image.fromarray(whole, 'RGBA').save(f'{rest[0]}/{name}.webp', method=6, exact=True, **(dict(lossless=True, quality=90) if key == 'slope' else dict(quality=92, alpha_quality=90)))      # a slope is no colour, see crowd_pack.py
        print(len(table), 'heads')


if __name__ == '__main__': main()

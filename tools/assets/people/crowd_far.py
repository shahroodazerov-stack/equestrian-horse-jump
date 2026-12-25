"""The third level of a near figure, for those under ninety pixels: about 400 triangles,
one layer of clothes, a mitten for a hand and one small picture of its own. Made from
the finished figure, so that it is the same person in the same clothes.

    crowd_far.py WORK OUT.png [seated:0,3] [az=.4] [pose=watch,up] [px=75]     both levels side by side, as large as on the screen
"""
import os, sys
import fast_simplification
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import ConvexHull, cKDTree
from crowd import linear, srgb
from crowd_near import BONES, CLOTH, EYE, HAIRY, LEATHER, SIZE, SKIN, STRIP, THING, UP, paint, seen, tracer

TILE = 128
HAND = {s: [BONES.index(b + s) for b in ('hand', 'fingers', 'tips', 'thumb')] for s in ('_l', '_r')}


def pieces(f, n):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)))[1]


def oct16(n):
    """A direction in sixteen bits, for the fourth number of a place."""
    n = n / (abs(n).sum(1, keepdims=True) + 1e-9); x, y = n[:, 0], n[:, 2]; s = lambda a: np.where(a >= 0, 1., -1.); low = n[:, 1] < 0; x, y = np.where(low, (1 - abs(y)) * s(x), x), np.where(low, (1 - abs(n[:, 0])) * s(y), y)
    q = lambda a: np.round((a * .5 + .5) * 255).clip(0, 255).astype(int); return ((q(x) << 8 | q(y)) - 32768).astype('i2')


def covered(z, P, kind, f, lead):
    """What lies under another layer. Seen from the bone, there is cloth further out."""
    J = z['joints']; up = [BONES.index(UP[b]) if UP[b] else -1 for b in BONES]; end = np.array([np.mean([J[c] for c in range(26) if up[c] == b], 0) if b in up else J[b] + (J[b] - J[up[b]]) * .5 for b in range(26)]); b = lead[f[:, 0]]; c = P[f].mean(1); k = end[b] - J[b]; t = ((c - J[b]) * k).sum(1) / ((k * k).sum(1) + 1e-9); o = c - J[b] - k * t.clip(0, 1)[:, None]; o /= np.linalg.norm(o, axis=1, keepdims=True) + 1e-9
    g = f[(kind[f] == CLOTH).all(1)]; hit = np.zeros(len(f), bool)
    if len(g):
        n = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; n = np.where((n * o).sum(1, keepdims=True) < 0, -n, n); n = n + .6 * o; n /= np.linalg.norm(n, axis=1, keepdims=True); loc, i, _ = tracer(P, g).intersects_location(c + n * .0012, n, multiple_hits=False); hit[i[np.linalg.norm(loc - c[i], axis=1) < .045]] = True
    return hit & np.isin(kind[f[:, 0]], (CLOTH, SKIN)) & (c[:, 1] < J[5, 1])


def far(z):
    P, N, W, uv, kind, thing, full = (z[k] for k in ('P', 'N', 'W', 'uv', 'kind', 'thing', 'full')); strip = uv[:, 1] > SIZE - STRIP; colour, slope = z['colour'].astype('f4') / 255, z['slope'].astype('f4') / 255
    f = full[(thing[full] == 0).all(1)]; dark = colour[475:505, 62:86, :3].mean() < .25; k = kind[f[:, 0]]; glass = f[(k == THING) & strip[f].all(1) & (uv[f, 0].max(1) < 116)] if dark else f[:0]; f = f[~strip[f].all(1)]
    # One point for each place and matter. A seam of the picture is no edge of the body.
    key = np.hstack([np.round(P * 12000).astype(int), kind[:, None]]); _, first, own = np.unique(key, axis=0, return_index=True, return_inverse=True); own = own.ravel(); f = first[own[f]]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
    lab = pieces(f, len(P)); size = np.bincount(lab[f[:, 0]], minlength=lab.max() + 1); f = f[size[lab[f[:, 0]]] > 6]                       # loose locks and threads
    light = seen(tracer(P, f), P, f, 48); f = f[light > .03]; lead = W.argmax(1); f = f[~covered(z, P, kind, f, lead)]; k = kind[f[:, 0]]; hands = {s: (k == SKIN) & np.isin(lead[f], HAND[s]).all(1) for s in HAND}
    any_hand = hands['_l'] | hands['_r']; parts = []; area = lambda q: np.linalg.norm(np.cross(P[q[:, 1]] - P[q[:, 0]], P[q[:, 2]] - P[q[:, 0]]), axis=1).sum() / 2
    def job(sel, n):
        if sel.sum() < 4: return
        u, g = np.unique(f[sel], return_inverse=True); g = g.reshape(-1, 3); v = P[u]; m = np.full(len(v), kind[u[0]])
        if len(g) > n: v, g = (np.asarray(q) for q in fast_simplification.simplify(v.astype('f4'), g.astype('i4'), target_count=int(n), agg=5))
        parts.append((v.astype(float), g.astype(int), np.full(len(v), m[0])))
    skin = (k == SKIN) & ~any_hand; head = P[f, 1].mean(1) > z['joints'][4, 1] + .02; job(skin & head, 72)
    for s in HAND: a = skin & ~head & np.isin(lead[f], [BONES.index(b + s) for b in ('clavicle', 'upperarm', 'lowerarm', 'hand', 'fingers', 'tips', 'thumb')]).all(1); job(a, 8 + 180 * area(f[a])); skin = skin & ~a
    job(skin & ~head, 8 + 120 * area(f[skin & ~head])); hair = k == HAIRY; job(hair, 58); left = P[f, 2].mean(1) < 0
    for s in (left, ~left): job((k == LEATHER) & s, 14)
    cloth = k == CLOTH; hat = cloth & head; job(hat, 34); body = cloth & ~hat; lab = pieces(f[body], len(P)); g = lab[f[:, 0]]; ids = [i for i in np.unique(g[body]) if (body & (g == i)).sum() > 8]; whole = sum(area(f[body & (g == i)]) for i in ids)
    most = min(215, 440 - sum(len(t) for _, t, _ in parts) - len(glass))             # large bodies have large arms as well
    share = [max(14, most * area(f[body & (g == i)]) / whole) for i in ids]
    if share: share[int(np.argmax(share))] -= max(0, sum(share) - most)              # small pieces get their fourteen from the largest
    for i, n in zip(ids, share): job(body & (g == i), n)
    # A mitten round the hand, a little way up the wrist.
    for s in HAND:
        v = np.unique(f[hands[s]])
        if len(v) < 8: continue
        wrist = np.nonzero((W[:, BONES.index('lowerarm' + s)] > .5) & (kind == SKIN))[0]; m = P[v[lead[v] == HAND[s][0]]].mean(0) if (lead[v] == HAND[s][0]).any() else P[v].mean(0); v = np.concatenate([v, wrist[np.linalg.norm(P[wrist] - m, axis=1) < .050]])
        h = ConvexHull(P[v]); g = h.simplices; n = np.cross(P[v][g[:, 1]] - P[v][g[:, 0]], P[v][g[:, 2]] - P[v][g[:, 0]]); turn = (n * (P[v][g].mean(1) - P[v].mean(0))).sum(1) < 0; g[turn] = g[turn][:, ::-1]; u, g = np.unique(g, return_inverse=True); g = g.reshape(-1, 3); q, g = (np.asarray(x) for x in fast_simplification.simplify(P[v][u].astype('f4'), g.astype('i4'), target_count=12, agg=5)); parts.append((q.astype(float), g.astype(int), np.full(len(q), SKIN)))
    if len(glass): u, g = np.unique(glass, return_inverse=True); parts.append((P[u] + [.004, 0, 0], g.reshape(-1, 3), np.full(len(u), THING)))
    n0 = np.cumsum([0] + [len(v) for v, *_ in parts]); p = np.vstack([v for v, *_ in parts]); F = np.vstack([g + o for (_, g, _), o in zip(parts, n0)]); kd = np.concatenate([m for *_, m in parts])
    soft = W.copy()
    for s in HAND: soft[:, HAND[s][0]] += soft[:, HAND[s][1:]].sum(1); soft[:, HAND[s][1:]] = 0
    # New points take their bones and their slope from the nearest old ones of the same matter.
    n, w = np.zeros_like(p), np.zeros((len(p), W.shape[1])); live = np.unique(f)
    for m in np.unique(kd):
        c = live[kind[live] == m] if m != THING else np.nonzero(kind == THING)[0]; a = np.nonzero(kd == m)[0]; d, j = cKDTree(P[c]).query(p[a], k=min(4, len(c))); e = 1 / (d + .004); e /= e.sum(1, keepdims=True); n[a] = (N[c[j]] * e[..., None]).sum(1); w[a] = (soft[c[j]] * e[..., None]).sum(1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    # The slope of the few triangles that are left, mixed with that of the figure.
    c = np.cross(p[F[:, 1]] - p[F[:, 0]], p[F[:, 2]] - p[F[:, 0]]); m = np.zeros_like(p)
    for a in range(3): np.add.at(m, F[:, a], c)
    m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-12; m = np.where((m * n).sum(1, keepdims=True) < 0, n, m); n = .5 * n + .5 * m; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    import xatlas
    eye = z['joints'][5] + [.07, .05, 0]; grow = np.ones(len(p)); grow[(kd == SKIN) | (kd == EYE)] = 1.25; grow[(np.linalg.norm(p - eye, axis=1) < .13) & np.isin(kd, (SKIN, EYE))] = 1.75
    atlas = xatlas.Atlas(); atlas.add_mesh(((p - eye) * grow[:, None]).astype('f4'), F.astype('u4')); co = xatlas.ChartOptions(); co.max_cost = 9; co.normal_deviation_weight = .8; co.max_iterations = 3; po = xatlas.PackOptions(); po.padding = 1; po.bruteForce = True; po.create_image = False; lo, hi, best = 40., 160., None
    for _ in range(9):
        t = (lo + hi) / 2; po.texels_per_unit = t; po.resolution = 0; atlas.generate(co, po)
        if atlas.atlas_count == 1 and max(atlas.width, atlas.height) <= TILE: lo = t; vm, ix, q = atlas[0]; best = (vm.astype(int), ix.astype(int), q * [atlas.width, atlas.height])
        else: hi = t
    vm, F, q = best; p, n, w, kd = p[vm], n[vm], w[vm], kd[vm]
    # The picture: from the nearest place of the figure that looks the same way.
    T, B = paint(q, F, TILE, TILE); y, x = np.nonzero(T >= 0); t = T[y, x]; b1, b2 = B[y, x].T.astype(float); b = np.stack([1 - b1 - b2, b1, b2], 1).clip(0, 1); b /= b.sum(1, keepdims=True); mix = lambda a: (a[F[t]] * b[..., None]).sum(1)
    at, no, ma = mix(p), mix(n), kd[F[t, 0]]; no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-9
    g = full[(thing[full] == 0).all(1)]; g = g[~strip[g].all(1) | ((kind[g[:, 0]] == THING) & dark)]; g = g[seen(tracer(P, g), P, g, 24) > .02]; ar = np.linalg.norm(np.cross(P[g[:, 1]] - P[g[:, 0]], P[g[:, 2]] - P[g[:, 0]]), axis=1); r = np.random.default_rng(3); near = 1 + 5 * (np.linalg.norm(P[g].mean(1) - eye, axis=1) < .13); pick = r.choice(len(g), 90000, p=ar * near / (ar * near).sum()); a = r.random((len(pick), 2)); s = np.sqrt(a[:, :1]); bb = np.hstack([1 - s, s * (1 - a[:, 1:]), s * a[:, 1:]]); at2 = lambda v: (v[g[pick]] * bb[..., None]).sum(1)
    sp, sn, su, sk = at2(P), at2(N), at2(uv), kind[g[pick, 0]]; i, j = su[:, 1].astype(int).clip(0, SIZE - 1), su[:, 0].astype(int).clip(0, SIZE - 1); ok = colour[i, j, 3] > .5; sp, sn, sk, i, j = sp[ok], sn[ok], sk[ok], i[ok], j[ok]; sn /= np.linalg.norm(sn, axis=1, keepdims=True) + 1e-9; sc = linear(colour[i, j, :3]); sm = np.where(slope[i, j, 3] > .74, 1, np.where(slope[i, j, 3] < .4, .2, 0)); sd = slope[i, j, :3] * 2 - 1; sd /= np.linalg.norm(sd, axis=1, keepdims=True) + 1e-9
    out = np.zeros((len(y), 4)); 
    for m_ in np.unique(ma):
        a = np.nonzero(ma == m_)[0]; c = np.nonzero(sk == m_)[0] if (sk == m_).sum() > 20 else np.arange(len(sk)); tree = cKDTree(np.hstack([sp[c], sn[c] * .03])); _, e = tree.query(np.hstack([at[a], no[a] * .03]), k=5); e = c[e]
        # Folds stay as light and shade: the picture is too small for a slope of its own.
        fold = np.clip(1.06 - 1.25 * (1 - (sd[e] * no[a][:, None]).sum(2)), .55, 1.06) if m_ in (CLOTH, HAIRY) else np.ones(e.shape); out[a, :3] = (sc[e] * fold[..., None]).mean(1); out[a, 3] = sm[e].mean(1)
    tile = np.zeros((TILE, TILE, 4), 'f4'); tile[y, x] = out; tile[..., :3] = srgb(np.clip(tile[..., :3], 0, 1))
    return dict(P=p, N=n, W=w, uv=q, kind=kd, F=F, tile=(tile * 255 + .5).clip(0, 255).astype('u1'), used=T >= 0)


def look(work, out, people, opts):
    """The figure and its light level at the size of the screen, enlarged three times."""
    from PIL import Image
    from scipy.spatial.transform import Rotation as Ro
    import crowd as C
    from human import about, skin
    from crowd_near import UP
    px = int(opts.get('px', 75)); az = [float(a) for a in opts.get('az', '.5').split(',')]; tiles = []
    for kind, i in people:
        z = np.load(f'{work}/{kind}-{i:02d}.npz'); q = far(z); print(kind, i, len(q['P']), 'vertices', len(q['F']), 'triangles', {k: int((q['kind'][q['F'][:, 0]] == k).sum()) for k in np.unique(q['kind'])}, flush=True)
        for pose in opts.get('pose', 'watch').split(','):
            if pose not in z['poses']: continue
            k = list(z['poses']).index(pose); local = Ro.from_quat(z['turns'][k]).as_matrix(); J = z['joints']; G, M = {}, []
            for b, name in enumerate(BONES): u = UP[name]; R = local[b] if u is None else G[u][:3, :3] @ local[b]; at = J[b] if u is None else (G[u] @ np.append(J[b], 1))[:3]; G[name] = about(R, J[b], at); M.append(G[name])
            for a in az:
                D = np.array([np.cos(a), .15, np.sin(a)]); D /= np.linalg.norm(D); X = np.cross([0, 1., 0], D); X /= np.linalg.norm(X); Y = np.cross(D, X); Bm = np.stack([X, Y, D], 1); sun = D * .3 + X * .8 + Y * .55; sun /= np.linalg.norm(sun); pair = []
                for P_, W_, F_, uv_, T_, mask, N_ in ((z['P'], z['W'], z['full'][(z['thing'][z['full']] == 0).all(1)], z['uv'] / SIZE, z['colour'], z['slope'][..., 3], z['N']), (q['P'], q['W'], q['F'], q['uv'] / TILE, q['tile'], q['tile'][..., 3], q['N'])):
                    v = skin(P_, W_, M); lead = np.stack(M)[W_.argmax(1), :3, :3]; nn = np.einsum('nij,nj->ni', lead, N_); s = v @ Bm; sc = px / 1.3 * 4; w, h = int(px * 1.1) * 4, int(px * 1.5) * 4; Pp = np.stack([s[:, 0] * sc + w / 2, h / 2 - (s[:, 1] - .05) * sc, s[:, 2]], 1); g = np.zeros((h, w, 8), 'f4'); zb = np.full((h, w), -1e9); T2 = T_.astype('f4') / 255; T2[..., :3] = linear(T2[..., :3]); m = (mask.astype('f4') / 255 > .74)[..., None]; T2[..., :3] *= np.where(m, np.array(linear(np.array([.42, .20, .22]))), .88)
                    if T_ is q['tile']: T2[..., 3] = 1
                    nn = np.where((nn @ D)[:, None] < 0, -nn, nn); lit = .30 + .16 * nn[:, 1] + 1.1 * np.clip(nn @ sun, 0, 1); f_ = uv_[F_]; f_ = np.dstack([f_[..., 0], 1 - f_[..., 1]]); C.draw(Pp, np.tile([0, 0, 1.], (len(v), 1)), lit, F_.astype('i8'), f_.astype('f8'), T2, 0., False, False, zb, g); im = np.where(g[..., 3:4] > 0, g[..., :3] * np.where(g[..., 4:5] != 0, 1, 1), .10); im = im.reshape(h // 4, 4, w // 4, 4, 3).mean((1, 3)); pair.append(srgb(im.clip(0, 1)))
                tiles.append(np.hstack(pair))
    per = max(1, 1900 // (tiles[0].shape[1] * 3)); h = max(t.shape[0] for t in tiles); w = tiles[0].shape[1]; S = np.zeros((h * -(-len(tiles) // per), w * per, 3))
    for k, t in enumerate(tiles): S[k // per * h:k // per * h + t.shape[0], k % per * w:k % per * w + w] = t
    im = Image.fromarray((S * 255).astype('u1')); im.resize((im.width * 3, im.height * 3), Image.NEAREST).save(out)


if __name__ == '__main__':
    work, out, *rest = sys.argv[1:]; opts = dict((a.split('=') + [''])[:2] for a in rest if ':' not in a); look(work, out, [(a.split(':')[0], int(q)) for a in rest if ':' in a for q in a.split(':')[1].split(',')], opts)

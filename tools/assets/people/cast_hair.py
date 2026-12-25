"""Hair for the people of the career, grown from the scalp.

A hairline is a height for every bearing around the head. Where hair grows, a few
thousand small flat bundles of strands start at the skin, follow the way it is combed and
keep their distance from the skull, so the edge at the brow is thin, the crown is thick and
light comes through the tips. Close-cropped hair is a nap: four skins over the scalp, each
with less left of it than the one below.
"""
import numpy as np
from scipy.spatial import cKDTree
from crowd import noise, unit, srgb
from human import normals

ramp = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
unit_ = lambda a: a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-9)
# Bearing in degrees from the nose, height of the hairline over the eyes in metres.
LINE = dict(tomek=[(0, .059), (14, .060), (28, .066), (38, .062), (46, .049), (56, .031), (66, .008), (76, -.016), (84, -.012), (90, .014), (104, .010), (112, -.018), (128, -.044), (150, -.058), (180, -.062)],
            hanneke=[(0, .066), (20, .066), (34, .062), (44, .046), (54, .026), (66, .000), (76, -.022), (84, -.016), (90, .012), (104, .008), (112, -.022), (128, -.050), (150, -.066), (180, -.070)],
            philippa=[(0, .058), (18, .058), (32, .060), (42, .053), (50, .040), (60, .024), (70, .006), (78, -.012), (85, -.006), (91, .016), (104, .010), (112, -.016), (128, -.042), (150, -.056), (180, -.060)])


class Scalp:
    def __init__(z, p, who, eye):
        lib = p.lib; z.who, z.eye = who, eye; f = lib.faces[lib.group == 'body']; f = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); v = p.h.v; c = v[f].mean(1) - eye; f = f[(c[:, 1] > -.10) & (np.linalg.norm(c - [-.085, .02, 0], axis=1) < .17)]; z.c = eye + [-.085, .02, 0]
        u, i = np.unique(f, return_inverse=True); z.v, z.f = v[u], i.reshape(f.shape); z.n = normals(z.v, z.f); z.weight = lib.W[u]
        # The ear is no scalp: what stands out sideways there is left out.
        r = z.v - eye; ear = (abs(r[:, 2]) > .062) & (r[:, 0] < -.055) & (r[:, 0] > -.125) & (r[:, 1] < .030) & (r[:, 1] > -.070); d = z.v - z.c; rad = np.linalg.norm(d * [1, .9, 1.12], axis=1); side = ~ear & (abs(r[:, 2]) > .045) & (r[:, 0] < .0) & (r[:, 0] > -.17) & (abs(r[:, 1]) < .075); g = lambda a: np.stack([np.ones(len(a)), a[:, 0], a[:, 1], a[:, 0] ** 2, a[:, 1] ** 2, a[:, 0] * a[:, 1]], 1); w = np.linalg.lstsq(g(r[side]), abs(r[side, 2]), rcond=None)[0]; z.ear = ear & (abs(r[:, 2]) > g(r) @ w + .0045)
        k = ~z.ear; z.tree = cKDTree(z.v[k]); z.P, z.N = z.v[k], z.n[k]

    def line(z, q):
        r = q - z.eye; a = np.degrees(np.arctan2(abs(q[:, 2]), q[:, 0] - z.c[0])); # Nobody's hairline is the same on the left and on the right.
        return r[:, 1] - np.interp(a, *zip(*LINE[z.who])) - (.0045 * np.sin(q[:, 2] * 52 + 1.1) + .0022 * np.sin(q[:, 2] * 171)) * ramp(a, 62, 30) * (z.who in ('tomek', 'philippa'))

    def thick(z, q, wide=.012): return ramp(z.line(q) + .0035 * noise(q * 150, 91) + .003 * noise(q * 60, 92), -.002, wide)

    def onto(z, q):
        d, j = z.tree.query(q, k=6); w = 1 / (d + .003) ** 2; w /= w.sum(1, keepdims=True); n = unit_((z.N[j] * w[..., None]).sum(1)); o = (((q[:, None] - z.P[j]) * z.N[j]).sum(2) * w).sum(1); return q - n * o[:, None], n


def bundles(x, x0, tiles, hue, seed, strands=15, thin=1.5, tip=1.25, w=56, fan=(.55, .35), end=(.72, .28), vary=(.66, .62), root=.50, wisps=0):
    """Pictures of a few strands side by side: the root dark, the tips light and thin. The last `wisps` of them have few
    strands that begin one here and one there: those stand along the hairline, where no hair ever grew in a row."""
    y0, h = x.y0, x.c.shape[0] - x.y0 - 3; r = np.random.default_rng(seed); yy, xx = np.mgrid[0:h, 0:w]; t = yy / h
    for k in range(tiles):
        a, tone = np.zeros((h, w)), np.ones((h, w)); tint = 1 + .16 * (r.random() - .5); fan_ = fan[0] + fan[1] * r.random(); few = k >= tiles - wisps
        for i in range(strands * 2 // 5 if few else strands):
            c = 4 + (w - 8) * r.random(); goal = w / 2 + (c - w / 2) * fan_ + 7 * (r.random() - .5); goal = np.clip(goal, 2, w - 2); end_ = end[0] + end[1] * r.random(); mid = c + (goal - c) * t ** 1.5 + 1.0 * np.sin(t * 6 + i); wd = thin * (.7 + .6 * r.random()) * np.clip((end_ - t) / .30, 0, 1) ** .6; from_ = (.42 if few else .10) * r.random(); wd = wd * (np.clip((t - from_) / .10, 0, 1) ** .5 if wisps else 1); on = np.clip(wd - abs(xx - mid) + .5, 0, 1); b = vary[0] + vary[1] * r.random(); tone = np.where(on > a * .8, b, tone); a = np.maximum(a, on)
        col = hue[None, None] * (tone * tint * (root + (tip - root) * np.clip(t * 1.25, 0, 1) ** .8))[..., None]; s = x0 + k * (w + 2); x.spot(s, y0, w, h, hue, .52); x.c[y0:y0 + h, s:s + w, :3] = srgb(np.clip(col, 0, 1)); x.c[y0:y0 + h, s:s + w, 3] = a


def comb(x, z, n, look, lower, kind, x0, tiles, seed=1, steps=3, w=56, far=True, curl=.45, edge=.012, plain=0, wisps=0, where=None):
    """`look(root, normal)` says for each root: which way, how long, how wide, how high it lies in the middle and at the tip.
    where: how readily hair grows at each root, for a thin row of it in one place. wisps: how many of the pictures are for the hairline."""
    r = np.random.default_rng(seed); a, b, c = (z.v[z.f[:, i]] for i in range(3)); area = np.linalg.norm(np.cross(b - a, c - a), axis=1); tri = r.choice(len(z.f), n * (6 if where is None else 160), p=area / area.sum()); m = r.dirichlet([1, 1, 1], len(tri)); g = z.f[tri]; q = (z.v[g] * m[..., None]).sum(1); nn = unit_((z.n[g] * m[..., None]).sum(1)); ok = ~z.ear[g].any(1) & (cKDTree(z.v[z.ear]).query(q)[0] > .005) & (r.random(len(q)) < z.thick(q, edge) * (1 if where is None else where(q))); idx = np.nonzero(ok)[0][:n]; q, nn, g, m = q[idx], nn[idx], g[idx], m[idx]; W0 = (z.weight[g] * m[..., None]).sum(1)
    way, long, wide, mid, tip = look(q, nn, r); long, wide, mid, tip = (np.broadcast_to(np.asarray(e, float), len(q)) for e in (long, wide, mid, tip)); at, no, rows, ns = q.copy(), nn, [], []; d = unit_(way - nn * (way * nn).sum(1, keepdims=True)); y0, h = x.y0, x.c.shape[0] - x.y0 - 3
    if z.ear.any():                                                                                 # nobody's hair grows through an ear: those bundles are cut shorter
        lobe = cKDTree(z.v[z.ear]); a_, n_ = q.copy(), nn; d_ = d; free = np.ones(len(q))
        for k in range(1, steps + 1): a_, n_ = z.onto(a_ + d_ * (long / steps)[:, None]); d_ = unit_(d_ - n_ * (d_ * n_).sum(1, keepdims=True)); hit = (lobe.query(a_ + n_ * mid[:, None])[0] < .0045 + wide / 2) & (free == 1); free[hit] = (k - .7) / steps
        long = long * np.maximum(free, .22); mid = mid * (.4 + .6 * free); tip = tip * (.4 + .6 * free)
    for k in range(steps + 1):
        t = k / steps; high = np.where(t < .5, mid * (t * 2) ** .7, mid + (tip - mid) * (t * 2 - 1)) - (.0006 if k == 0 else 0); side = unit_(np.cross(no, d)); c = at + no * high[:, None]; wd = wide * (.9 + .25 * np.sin(np.pi * t) - .25 * t); rows += [c - side * wd[:, None] / 2, c + side * wd[:, None] / 2]; rise = (.16 + .34 * t); ns += [unit_(no - side * curl + d * rise), unit_(no + side * curl + d * rise)]
        if k < steps: at, no = z.onto(at + d * (long / steps)[:, None]); d = unit_(d - no * (d * no).sum(1, keepdims=True) + r.normal(0, .035, d.shape))
    P = np.stack(rows, 1).reshape(-1, 3); N = np.stack(ns, 1).reshape(-1, 3); K = 2 * (steps + 1); pic = r.integers(0, tiles, len(q)) if not wisps else np.where(z.line(q) < .005 * (.5 + r.random(len(q))), r.integers(tiles - wisps, tiles, len(q)), r.integers(0, max(1, tiles - wisps), len(q))); flip = r.random(len(q)) < .5; uv = np.stack([np.stack([x0 + pic * (w + 2) + np.where(flip ^ bool(s_), w - 1, 1), np.full(len(q), y0 + 1 + (h - 2) * k / steps)], 1) for k in range(steps + 1) for s_ in (0, 1)], 1).reshape(-1, 2)
    F = np.array([[[2 * k, 2 * k + 1, 2 * k + 3], [2 * k, 2 * k + 3, 2 * k + 2]] for k in range(steps)]).reshape(-1, 3); F = (np.arange(len(q))[:, None, None] * K + F).reshape(-1, 3); W = np.repeat(W0 @ lower.T, K, 0); few = int(len(q) * .29 / steps / 2) if far and not plain else 0; cutoff = few * len(F) // len(q)
    if plain:                                                                                       # from afar a few broad ones do
        q8 = P[:plain * K].reshape(-1, 2, 3); c8 = q8.mean(1, keepdims=True); x.add((c8 + (q8 - c8) * 2.6).reshape(-1, 3), F[:plain * len(F) // len(q)], uv[:plain * K], W[:plain * K], kind, n=N[:plain * K], thing=8)
    x.add(P[:few * K], F[:cutoff], uv[:few * K], W[:few * K], kind, n=N[:few * K], thing=0); x.add(P[few * K:], F[cutoff:] - few * K, uv[few * K:], W[few * K:], kind, n=N[few * K:], thing=9); print('  hair', len(q), 'bundles', len(F), 'triangles')


def nap(x, z, hue, lower, kind, x0, high=.0046, layers=4, seed=5, w=96):
    """Hair of half a centimetre as four skins with holes, thinner and thinner towards its edge, so one sees the scalp there."""
    y0, h = x.y0, x.c.shape[0] - x.y0 - 3; r = np.random.default_rng(seed); yy, xx = np.mgrid[0:h, 0:w]; q = np.stack([xx.ravel(), yy.ravel(), 0 * xx.ravel()], 1).astype(float); curl = (.5 + .5 * noise(q / 3.1, seed) + .30 * noise(q / 1.6, seed + 1) + .18 * noise(q / 9., seed + 2)).reshape(h, w); curl = (np.argsort(np.argsort(curl.ravel())) / curl.size).reshape(h, w); tint = ((1 + .30 * noise(q / 5., seed + 3) + .25 * noise(q / 1.7, seed + 4)) * (1 - .50 * ramp(noise(q / 2.3, seed + 5), .10, .45))).reshape(h, w)
    least = [.24 + .60 * k / (layers - 1) for k in range(layers)] + [.93, .80, .58, .60]                  # the skins, then thin ones for the edge, darker the thinner they are
    for k, l in enumerate(least): s = x0 + k * (w + 2); tone = .34 + .80 * (min(k, layers - 1) / (layers - 1)) ** .8 if k < layers else (.20, .27, .36, .60)[k - layers]; x.spot(s, y0, w, h, hue, .86); x.c[y0:y0 + h, s:s + w, :3] = srgb(np.clip(hue[None, None] * (tint * tone)[..., None], 0, 1)); x.c[y0:y0 + h, s:s + w, 3] = np.clip(.5 + (curl - l) * 5, 0, 1)
    def cut(f, v, n, W, off):
        t = z.thick(v, .046); f = f[(t[f].mean(1) > .02) & (off[f].sum(1) < 2)]; tri = len(f); c = v[f].mean(1); e1 = unit_(v[f[:, 1]] - v[f[:, 0]]); fn = unit_(np.cross(e1, v[f[:, 2]] - v[f[:, 0]])); e2 = np.cross(fn, e1); loc = v[f] - c[:, None]; ang = r.random(tri) * 6.28; U = np.stack([(loc * e1[:, None]).sum(2), (loc * e2[:, None]).sum(2)], 2) * 5200; R = np.stack([np.stack([np.cos(ang), -np.sin(ang)], 1), np.stack([np.sin(ang), np.cos(ang)], 1)], 1); U = np.einsum('ijk,ikl->ijl', U, R); reach = abs(U).max(1); room = np.array([w, h]) / 2 - 2; U *= np.minimum(1, (room / np.maximum(reach, 1e-6)).min(1))[:, None, None]; U += (np.array([w, h]) / 2 + (r.random((tri, 2)) * 2 - 1) * np.maximum(0, room - abs(U).max(1)))[:, None]
        return f, t[f], U
    def lay(f, v, n, W, t, U, k, tile, thing): P = v[f] + n[f] * (high * (k + .35) / layers * (.35 + .65 * t))[..., None]; x.add(P.reshape(-1, 3), np.arange(3 * len(f)).reshape(-1, 3), (U + np.stack([x0 + tile * (w + 2), np.full(len(f), y0)], 1)[:, None]).reshape(-1, 2), W[f].reshape(-1, W.shape[1]) @ lower.T, kind, n=n[f].reshape(-1, 3), thing=thing)
    ear = lambda v: cKDTree(z.v[z.ear]).query(v)[0] < .004 if z.ear.any() else np.zeros(len(v), bool)
    f, t, U = cut(z.f, z.v, z.n, z.weight, ear(z.v)); g = t.mean(1) > .3; lay(f[g], z.v, z.n, z.weight, t[g], U[g], 2, np.full(g.sum(), 1), 8)          # one skin does it from afar
    f, _, v, both = __import__('crowd').split(z.f, np.zeros((len(z.f), 3, 2)), z.v, np.hstack([z.weight, z.n])); W, n = both[:, :-3], unit_(both[:, -3:]); f, t, U = cut(f, v, n, W, ear(v)); m = t.mean(1); n0 = 0
    for k in range(layers):
        g = m > (0., .42, .62, .80)[k]; tile = np.full(g.sum(), k)
        if k == 0: tile = np.where(m[g] < .26, 4, np.where(m[g] < .50, 5, np.where(m[g] < .74, 6, 0)))
        if k == 1: tile = np.where(m[g] < .68, 6, 1)
        if k == 2: tile = np.where(m[g] < .84, 7, 2)
        lay(f[g], v, n, W, t[g], U[g], k, tile, 9); n0 += g.sum()
    print('  nap', n0, 'triangles')

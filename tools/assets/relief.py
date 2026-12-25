"""Finishes the carved logs of the country courses the way a carver does.

    npx tsx tools/assets/relief.ts CUT
    python3 -I tools/assets/relief.py CUT WOOD OUT [name...]

CUT holds what relief.ts has written: every point of the front of a log at a millimetre and a half, its stain, and how
the fur runs over it. WOOD holds oak_veneer_01_diff_2k.jpg of Poly Haven (CC0, Jenelle van Heerden) for the fibre.

What is added: the dishes of the gouge, fur cut stroke by stroke along the limb, a deep cut round everything that lies
on top, the rings of the trunk where the blade has gone through them, cracks from drying, edges scorched with the torch,
stain worn off the ridges, and weather. OUT gets carved-NAME.webp (colour) and carved-NAME-o.webp (the direction of the
surface as the log lies, not against the mesh, and in the fourth channel how dull it is).
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

cut, wood, out, *only = sys.argv[1:]
G = nd.gaussian_filter
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def noise(rng, shape, sy, sx, wrap=False):
    """Soft noise between 0 and 1 with features of about sy by sx points."""
    h, w = shape
    a = rng.random((max(2, int(h / sy) + 3), max(2, int(w / sx) + 3)), np.float32)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return np.clip(nd.map_coordinates(a, [y / sy + .5, x / sx + .5], order=3, mode='nearest'), 0, 1)


def along(field, dx, dy, half, step=1.):
    """Smears a field along a direction, so that it becomes strands."""
    h, w = field.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    total = field.copy(); n = 1
    for s in (1, -1):
        px, py = x.copy(), y.copy()
        for _ in range(half):
            ix, iy = np.clip(px, 0, w - 1).astype(np.int32), np.clip(py, 0, h - 1).astype(np.int32)
            px += s * step * dx[iy, ix]; py += s * step * dy[iy, ix]
            total += nd.map_coordinates(field, [py, px], order=1, mode='nearest'); n += 1
    return total / n


def norm(a):
    return (a - a.mean()) / (a.std() + 1e-9)


def dishes(rng, X, S_, wide, long, tilt):
    """Hollows of a gouge side by side: 0 in the middle of one, 1 on the ridge between two."""
    c, s = np.cos(tilt), np.sin(tilt)
    u, v = (X * c + S_ * s) / wide, (-X * s + S_ * c) / long
    iu, iv = np.floor(u).astype(int), np.floor(v).astype(int)
    best = np.full(X.shape, 9., np.float32); second = best.copy()
    jit = rng.random((256, 256, 2)).astype(np.float32)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            j = jit[(iu + a) % 256, (iv + b) % 256]
            d = (iu + a + .02 + .96 * j[..., 0] - u) ** 2 + (iv + b + .02 + .96 * j[..., 1] - v) ** 2
            second = np.minimum(second, np.maximum(best, d)); best = np.minimum(best, d)
    return np.clip(best / .55, 0, 1), np.sqrt(second) - np.sqrt(best)


def srgb(a):
    a = np.clip(a, 0, 1)
    return np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)


def finish(name):
    m = json.load(open(f'{cut}/{name}/cut.json')); nx, ny = m['nx'], m['ny']
    A = {f[:-4]: np.fromfile(f'{cut}/{name}/{f}', np.float32).reshape(ny, nx) for f in os.listdir(f'{cut}/{name}') if f.endswith('.f32')}
    rng = np.random.default_rng(sum(map(ord, name)))
    X, Y, Z, off, edge, limb, q, t, side, rise = (A[k] for k in ('X', 'Y', 'Z', 'off', 'edge', 'limb', 'q', 't', 'side', 'rise'))
    step = 2 * m['W'] / nx                       # metres to a point
    on = limb > 0; body = G(on.astype(np.float32), 1.2)
    # Smooth away the facets of the drawing, keep the steps between what lies on top of one another.
    Z0 = G(Z, 1.6); Y0 = G(Y, 1.0)
    arc = (np.arange(ny, dtype=np.float32) * (m['R'] * 1.83 * np.pi / 2 / ny))[:, None] + 0 * X
    crown = S(m['h'] - .012, m['h'] - .005, Y0)

    # The outline of every limb: the carver sets the blade there first.
    line = np.zeros_like(on)
    line[:, 1:] |= limb[:, 1:] != limb[:, :-1]; line[1:] |= limb[1:] != limb[:-1]
    jump = nd.maximum_filter(Z0, 5) - nd.minimum_filter(Z0, 5)
    hard = line & (jump > .0065)
    far = nd.distance_transform_edt(~hard).astype(np.float32) * step
    press = .45 + .9 * noise(rng, Z.shape, 22, 34)     # no blade goes round with the same weight
    groove = np.exp(-(far / (.0032 * press)) ** 2) * np.clip(press, .5, 1)

    # Fur runs from the head to the tail and lies down to both sides.
    wx, wy = A['wx'], A['wy']; lean = np.clip(q, 0, 1) ** 1.5 * .75 * side
    dx, dy = wx - wy * lean, wy + wx * lean
    dx, dy = G(np.where(on, dx, 1), 5), G(np.where(on, dy, 0), 5); s = np.hypot(dx, dy) + 1e-6; dx, dy = dx / s, dy / s
    swirl = (noise(rng, Z.shape, 38, 60) - .5) * 1.1
    dx, dy = dx * np.cos(swirl) - dy * np.sin(swirl), dx * np.sin(swirl) + dy * np.cos(swirl)
    white = rng.standard_normal(Z.shape).astype(np.float32)
    lock = norm(along(G(white, 3.1), dx, dy, 26)); strand = norm(along(G(rng.standard_normal(Z.shape).astype(np.float32), 1.05), dx, dy, 15))
    furred = {'fox': 1., 'hound': .8, 'seal': .16, 'koi': 0., 'salmon': 0., 'trout': 0., 'caiman': 0.}[name]
    fin = G(A['fin'], 1.2)
    # A stroke of the V tool: a sharp cut, a rounded ridge.
    cuts = -np.abs(np.clip(lock, -2, 2)) ** .8 * .0011 - np.maximum(0, -strand) * .00042
    face = S(.05, .30, G((A['r'] + A['g'] + A['b'] < .16).astype(np.float32), 9))
    fur = np.maximum(body * furred * (1 - .7 * face) * (1 - fin), fin * 1.15)

    # The gouge, broad on the ground of the carving, small and flat on the figure.
    hollow, ridge = dishes(rng, X + .05 * noise(rng, Z.shape, 90, 90), arc + .06 * noise(rng, Z.shape, 70, 120), .046, .074, .6); fine, fridge = dishes(rng, X + .3, arc, .018, .030, -.5)
    near = .10 + .90 * S(.20, .015, off + .10 * (noise(rng, Z.shape, 40, 70) - .5))      # further away the trunk was only peeled
    tool = (1 - body) * (1 - hollow) * .0042 * near + body * (1 - fine) * (.0012 if furred else .0017) * (1 - .5 * face)
    # The rings of the trunk, wherever the blade has gone through them. The pith wanders, and a bough once stood here and there.
    wander = lambda a, b: (noise(rng, Z.shape, a, b) - .5)
    ry, rz = Y0 - (m['h'] - m['R']) - .02 + .035 * wander(900, 520), Z0 + m['l'] / 2 + .05 + .035 * wander(900, 460)
    r = np.hypot(ry, rz) + .004 * wander(60, 240) + .0016 * wander(14, 90)
    for _ in range(max(2, nx // 520)):
        cx, cy = rng.uniform(.04, .96) * nx, rng.uniform(.15, .9) * ny; d2 = ((np.arange(nx)[None] - cx) / 34) ** 2 + ((np.arange(ny)[:, None] - cy) / 20) ** 2
        r = r + .016 * np.exp(-d2)
    pace = np.interp(r, np.linspace(0, .7, 90), np.cumsum(np.r_[0, rng.uniform(.65, 1.45, 89)]) / 89 * .7)
    ring = (pace / .0088) % 1; late = S(.20, .88, ring) * (1 - S(.92, 1., ring)); late = G(late, .7)
    # The fibre of a photographed board.
    oak = np.asarray(Image.open(f'{wood}/oak_veneer_01_diff_2k.jpg').convert('L').resize((2048, 2048)), np.float32) / 255
    if G(np.abs(np.diff(oak, axis=0, prepend=oak[:1])), 9).mean() < G(np.abs(np.diff(oak, axis=1, prepend=oak[:, :1])), 9).mean(): oak = oak.T
    oak = oak / G(oak, 60); yy = (arc / step * 1.15 + 6 * wander(160, 300)) % 2048; xx = (X / step * .8 + 700) % 2048
    fibre = nd.map_coordinates(oak, [yy, xx], order=1, mode='wrap') - 1

    # Cracks open while a trunk dries. They run along it, taper at both ends and step aside from the figure where they can.
    crack = np.zeros_like(Z); ii = np.arange(nx)
    for k in range(max(3, nx // 420)):
        for _ in range(30):
            x0, y0, n = rng.uniform(.02, .9) * nx, rng.uniform(.10, .95) * ny, rng.uniform(.10, .34) * nx
            p = np.clip(int(y0), 0, ny - 1); a, b = int(x0), int(min(nx - 1, x0 + n))
            if on[p, a:b].mean() < (.30 if k % 3 else .6): break
        u = (ii - x0) / n; path = y0 + np.cumsum(np.convolve(rng.standard_normal(nx), np.ones(31) / 31, 'same')) * .35
        path += y0 - path[min(nx - 1, int(x0))]; w = np.where((u > 0) & (u < 1), np.sin(np.pi * np.clip(u, 0, 1)) ** .6, 0) * rng.uniform(.9, 2.3) * (1 + .4 * np.sin(ii * .05 + k))
        d = np.abs(np.arange(ny)[:, None] - path[None]); crack = np.maximum(crack, np.clip(1.25 - d / np.maximum(w[None], .001), 0, 1) * (w[None] > .12))
    crack *= 1 - .85 * body * (face > .2)

    # Round the rim the bark was cut away with the saw: a ragged step through bark and bast.
    rim = S(.02, .20, edge) * (1 - S(.30, .62, edge)); rough = .5 * noise(rng, Z.shape, 7, 7) + .3 * noise(rng, Z.shape, 3, 4) + .2 * noise(rng, Z.shape, 24, 12)
    lift = cuts * fur - tool - groove * .0045 * (1 - .4 * face) - late * .00035 - crack * .008 + fibre * .0011 + (rough - .5) * .010 * rim

    # The scales of a fish and the plates of a caiman lie like tiles.
    scale = np.zeros_like(Z)
    if name in ('koi', 'salmon', 'trout', 'caiman'):
        big = {'koi': .030, 'salmon': .0135, 'trout': .0125, 'caiman': .046}[name]
        lx, ly = A['lx'] + .10 * big * (noise(rng, Z.shape, 40, 40) - .5), A['ly'] * (1.15 if name != 'caiman' else .9)
        # Each lies over the one behind it: columns from the head to the tail, every second one half a scale lower.
        col_ = np.floor(lx / big * 2 + 400); best = np.zeros_like(Z)
        for dc in (1, 0):
            cx = (col_ - dc - 400) * big / 2; cy = (ly / big + .5 * ((col_ - dc) % 2)) % 1 - .5
            dd = np.hypot((lx - cx) / big, cy); inside = dd < .60 + .03 * noise(rng, Z.shape, 9, 9); best = np.where((best == 0) & inside, .22 + 1.3 * np.clip((lx - cx) / big, 0, .6), best)
        main = np.isin(limb, [i for i in np.unique(limb[on]) if (limb == i).sum() > .035 * on.sum() and A['fin'][limb == i].mean() < .5])
        scale = best * G(main.astype(np.float32), 3) * (1 - face); lift += scale * (.0030 if name in ('koi', 'caiman') else .0016)

    # Direction of the surface: the fine height stands on the smooth form.
    def turn(Y, Z):
        du = np.stack([np.gradient(X, axis=1), np.gradient(Y, axis=1), np.gradient(Z, axis=1)], -1); dv = np.stack([np.gradient(X, axis=0), np.gradient(Y, axis=0), np.gradient(Z, axis=0)], -1)
        n = np.cross(du, dv); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)
    N0 = np.stack([G(c, 3) for c in np.moveaxis(turn(Y0, Z0), -1, 0)], -1); N0 /= np.linalg.norm(N0, axis=-1, keepdims=True) + 1e-9
    P = np.stack([X, Y0, Z0], -1) + N0 * lift[..., None]
    du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-12
    N = N * (1 - crown[..., None]) + np.array([0, 1, .12], np.float32) * crown[..., None]; N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-12

    # How deep a point lies among its neighbours, from a hair to a hand's breadth.
    H = G(rise, 1.6) * 1.4 + lift; deep = lambda s, k: np.clip((G(H, s) - H) / k, 0, 1)
    shade = (1 - .45 * deep(2.2, .0022)) * (1 - .55 * deep(8, .012)) * (1 - .62 * deep(26, .045))
    proud = np.clip((H - G(H, 3)) / .0011, 0, 1)

    # Colour. Oil stain on the figure, bared wood behind it; both let the wood through.
    stain = np.stack([G(A[c], 1.1) / np.maximum(G(on.astype(np.float32), 1.1), .15) for c in 'rgb'], -1); bare = np.array(m['ground'], np.float32)
    grain = (1 - .30 * late) * (1 + 1.1 * fibre) * (.86 + .28 * noise(rng, Z.shape, 60, 420))
    ground = bare * grain[..., None] * (.92 + .16 * noise(rng, Z.shape, 20, 60))[..., None]
    worn = np.clip(proud * .55 + S(.62, .80, noise(rng, Z.shape, 26, 90)) * .25, 0, 1) * (1 - face)
    old = np.array([.42, .30, .17], np.float32)
    tint = stain * (1 + .55 * (grain - 1))[..., None] * (1 + (.16 * np.clip(lock, -1.6, 1.6) + .10 * np.clip(strand, -1.5, 1.5)) * fur)[..., None]
    tint = tint * (1 - .30 * worn)[..., None] + old * grain[..., None] * (.30 * worn)[..., None] * np.clip(stain.sum(-1, keepdims=True) * 1.6, .1, 1)
    if scale.any(): tint = tint * (.72 + .42 * np.where(scale > 0, scale, .66))[..., None]
    col = ground * (1 - body[..., None]) + tint * body[..., None]
    # The torch: black in the cuts, brown beside them.
    torch = np.clip(np.exp(-(np.maximum(0, off) / .016)) * (1 - body) * (.35 + .8 * noise(rng, Z.shape, 18, 26)), 0, 1); deepcut = np.clip(groove * .74 + .5 * deep(8, .010) + .35 * deep(2.2, .003), 0, 1)
    char = np.clip(np.maximum(torch * .92, deepcut), 0, 1)
    col = col * (1 - char[..., None] * np.array([.86, .91, .94], np.float32))
    col = col * (1 - .90 * crack)[..., None]
    # Bark and bast at the rim.
    bast = np.array([.105, .050, .028], np.float32) * (.6 + .8 * rough)[..., None]; col = col * (1 - rim[..., None] * .92) + bast * rim[..., None] * .92
    # Weather: silver on what looks up, dark threads where rain runs, damp at the foot.
    up = S(.15, .95, N0[..., 1]) * (.45 + .55 * noise(rng, Z.shape, 24, 130)) * (1 - .55 * body) * (1 - rim); grey = col @ np.array([.3, .5, .2], np.float32)
    col = col * (1 - .55 * up[..., None]) + (grey[..., None] * np.array([1.06, 1.0, .92], np.float32) * 1.05) * .55 * up[..., None]
    thread = S(.58, .84, .65 * noise(rng, Z.shape, 260, 30) + .35 * noise(rng, Z.shape, 160, 11)) * S(.5, -.3, N0[..., 1]) * (1 - .6 * body); col = col * (1 - .22 * thread)[..., None]
    foot = S(.30, .0, (Y0 - Y0.min())); green = foot * S(.45, .75, noise(rng, Z.shape, 16, 40)); col = col * (1 - .28 * foot)[..., None]; col = col * (1 - .35 * green[..., None]) + np.array([.055, .062, .022], np.float32) * .35 * green[..., None]
    col = col * (.25 + .75 * shade)[..., None]
    dark = (stain.sum(-1) < .075) * body; dull = np.clip(.80 + .14 * char - .10 * body * (1 - worn) - .42 * G(dark.astype(np.float32), 1) + .06 * (1 - body), .2, 1)

    os.makedirs(out, exist_ok=True); flip = lambda a: a[::-1]
    c8 = (srgb(flip(col)) * 255 + .5).astype(np.uint8); n8 = (np.clip(flip(N) * .5 + .5, 0, 1) * 255 + .5).astype(np.uint8); d8 = (flip(dull) * 255 + .5).astype(np.uint8)
    Image.fromarray(c8).save(f'{out}/carved-{name}.webp', quality=92, method=4)
    Image.fromarray(np.dstack([n8, d8])).save(f'{out}/carved-{name}-o.webp', lossless=True, exact=True, method=2)
    # A look at it under the sun from the left, for whoever works on this file.
    L = np.array([-.55, .62, .56]); L /= np.linalg.norm(L); lit = col * (np.clip(N @ L, 0, 1)[..., None] * 2.9 * np.array([1.05, 1., .92]) + (.42 + .25 * N[..., 1:2]) * np.array([.85, .95, 1.15]) * shade[..., None])
    Image.fromarray((srgb(flip(lit)) * 255).astype(np.uint8)).save(f'{out}/look-{name}.jpg', quality=90); print(name, c8.shape, 'mean', col.mean((0, 1)).round(3))


for n in sorted(os.listdir(cut)):
    if not only or n in only: finish(n)

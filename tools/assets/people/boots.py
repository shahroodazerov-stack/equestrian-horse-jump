"""The riding boot, the spur and the stirrup iron of one rider.

Called by dress.py while a rider is made, and by refit.py, which makes them again on a rider that is
finished. The shaft follows the calf of the figure. The foot is a last: rings that turn from the ankle
into the toe, round over the instep and flat on the sole. What is sewn on it, the toe cap, the counter
at the heel and the zip, is drawn by polished() in web/costume/fabrics.ts, which finds its place by
the height over the ankle (_rest.x) and the distance along the foot (_rest.y).
"""
import numpy as np
from human import normals
from figure import SIDES
from tailor import Surface, ramp, unit

NU = 48
LINE = -.0712                                   # where the upper meets the welt, below the ankle


def folds(a, h, k):
    """The leather gives where the ankle bends. a: round the leg from the front, h: height over the
    ankle. The same lines are drawn finer in fabrics.ts, so change both."""
    from numpy import cos, sin
    p = h * 232 + .8 * sin(a + 1.1 * k) + .5 * sin(2 * a + 2.) + .35 * sin(3 * a - k)
    q = h * 151 - 1.1 * sin(a - .7 * k) + .6 * cos(2 * a + k)
    at = np.exp(-((h - .058) / .042) ** 2) * (.42 + .58 * abs(cos(a))) + .16 * np.exp(-((h - .17) / .07) ** 2)
    return at * (.62 * abs(sin(p)) ** .7 + .38 * abs(sin(q)) ** .8 - .62)


def boots(self, shaft_only=False):
    from dress import K, along, grid, spline, BONES
    from scipy.interpolate import PchipInterpolator
    from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
    from scipy.spatial.transform import Rotation as Ro
    import trimesh
    big = 1.0 if self.female else 1.10
    ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(self.now.v, self.now.f, process=False))
    for s, k in SIDES:
        S = s.upper()
        M = self.mats['foot_' + s]; ank = (M @ np.append(self.F.rest['foot_' + s], 1))[:3]
        kn = (self.mats['calf_' + s] @ np.append(self.F.rest['calf_' + s], 1))[:3]
        fx, fy, fz = Ro.from_euler('XYZ', [0, -k * .16, .12]).as_matrix().T
        foot = lambda x, y, zz=0.: ank + fx * x * big + fy * y * big + fz * zz * big
        flat = lambda p: np.stack([(p - ank) @ fx, (p - ank) @ fy, (p - ank) @ fz], -1) / big
        up = unit(kn - ank); L = np.linalg.norm(kn - ank)
        front = unit(fx - up * (fx @ up)); side = np.cross(front, up)
        th = np.linspace(0, 2 * np.pi, NU, endpoint=False); cs, sn = np.cos(th), np.sin(th)
        # Shaft: follow the calf, cut high on the outside.
        tops = L - .058; rows = []; hs = np.linspace(tops, .115, 26)
        rise = lambda h: ramp(h, tops - .13, tops) * (.030 * ramp(sn * k, -.4, 1) + .012 * ramp(cs, -.2, 1))
        prof = []; d = front * cs[:, None] + side * sn[:, None]
        for h in hs:
            c = ank + up * (h + rise(h))[:, None]
            loc, i, _ = ray.intersects_location(c + d * .13, -d, multiple_hits=False)
            r = np.full(NU, .05); r[i] = np.clip(((loc - c[i]) * d[i]).sum(1), .02, .09); prof.append(r)
        prof = gaussian_filter(np.array(prof), (1.6, 1.8), mode=('nearest', 'wrap'))
        for h, r in zip(hs, prof):
            rows.append(ank + up * (h + rise(h))[:, None] + d * (r + .0052 + .0012 * ramp(h, tops - .02, tops))[:, None])
        # The breeches end inside the shaft.
        b = self.parts['twill'][0]; q = b['p'] - ank; h = q @ up; x, y = q @ front, q @ side; j = (np.arctan2(y, x) / (2 * np.pi) * NU) % NU
        lip = np.interp(j, np.arange(NU + 1), np.r_[hs[0] + rise(hs[0]), hs[0] + rise(hs[0])[:1]])
        room = map_coordinates(np.pad(prof, ((0, 0), (0, 1)), mode='wrap'), [np.clip((hs[0] - (h - (lip - hs[0]) * ramp(h, tops - .13, tops))) / (hs[0] - hs[-1]) * 25, 0, 25), j], order=1) + .0022
        r = np.hypot(x, y); on = (np.sign(b['r'][:, 2]) == k) & (h > .10) & (h < lip + .012); want = np.minimum(r, room + .010 * ramp(h, lip, lip + .012)); t = np.where(on, want / np.maximum(r, 1e-6), 1.) - 1
        if (t < -.001).any():
            b['p'] = b['p'] + (front * x[:, None] + side * y[:, None]) * t[:, None]; b['n'] = normals(b['p'], b['f'])
        # The last. Each ring has a point on the instep and one at the heel or on the sole (along the foot
        # and up), half its width, how round it is above and below, and how low its widest place lies.
        last = flat(rows[-1]); w0 = np.linalg.norm(last[NU // 4] - last[3 * NU // 4]) / 2
        T = np.array([[*last[0, :2], *last[NU // 2, :2], w0, 2., 2., 0], [.0500, .078, -.0455, .076, .0365, 2., 2., 0], [.0560, .052, -.0452, .048, .0338, 2., 2.1, 0],
                      [.0665, .029, -.0475, .020, .0338, 2., 2.2, 0], [.0815, .009, -.0515, -.010, .0345, 1.95, 2.4, .02], [.0975, -.0055, -.0550, -.036, .0342, 1.9, 2.7, .05],
                      [.1120, -.0155, -.0545, -.057, .0338, 1.9, 3.1, .08], [.1240, -.0220, -.0490, -.0705, .0335, 1.9, 3.6, .12], [.1345, -.0265, -.0180, -.0722, .0345, 1.85, 4., .18],
                      [.1455, -.0305, .0250, -.0722, .0365, 1.85, 4.5, .24], [.1570, -.0343, .0700, -.0722, .0412, 1.9, 5., .28], [.1695, -.0372, .1120, -.0722, .0448, 2.05, 5., .28],
                      [.1830, -.0402, .1480, -.0720, .0452, 2.15, 5., .26], [.1965, -.0430, .1770, -.0715, .0416, 2.25, 4.6, .22], [.2085, -.0465, .1975, -.0708, .0350, 2.3, 4., .16],
                      [.2175, -.0515, .2110, -.0700, .0255, 2.3, 3.2, .1], [.2225, -.0572, .2192, -.0692, .0145, 2.1, 2.6, 0], [.2240, -.0635, .2235, -.0680, .0035, 2., 2., 0]])
        at = np.r_[np.linspace(0, 6, 27)[1:], np.linspace(6, 13, 18)[1:], np.linspace(13, 17, 12)[1:]]; q = PchipInterpolator(np.arange(len(T)), T)(at)
        skew = lambda x: .0105 * ramp(x, .05, .17) * (1 - .8 * ramp(x, .185, .223))      # the big toe side runs straighter
        for a, b_, c, e, w, e1, e2, low in q:
            m = np.array([(a + c) / 2, (b_ + e) / 2]); half = np.array([(a - c) / 2, (b_ - e) / 2]); ex = e1 + (e2 - e1) * ramp(-cs, -.7, .7)
            u = np.sign(cs) * abs(cs) ** (2 / ex); v = np.sign(sn) * abs(sn) ** (2 / ex); u = u - low * (1 - u * u)
            x, y = m[0] + half[0] * u, m[1] + half[1] * u; toe = ramp(a, .10, .19)
            zz = w * v - k * skew(x) - k * .0050 * toe * u * (1 - v * v) * min(1, w / .04) ** 2
            rows.append(ank + np.outer(x * big, fx) + np.outer(y * big, fy) + np.outer(zz * big, fz))
        P = np.array(rows); soft = gaussian_filter1d(P, 2., axis=0, mode='nearest'); kq = np.exp(-((np.arange(len(P)) - 27) / 4.) ** 2)[:, None, None]; P = P * (1 - kq) + soft * kq
        soft = gaussian_filter1d(P, 1.3, axis=0, mode='nearest'); kq = ramp(np.arange(len(P)), len(P) - 22, len(P) - 14)[:, None, None] * (1 - ramp(np.arange(len(P)), len(P) - 4, len(P) - 1)[:, None, None]); P = P * (1 - kq) + soft * kq
        nr = len(P); n = normals(P.reshape(-1, 3), grid(nr, NU, cv=True)).reshape(P.shape); n *= np.sign((n * (P - P.mean(1, keepdims=True))).sum(-1, keepdims=True))
        # Two bones stand out at the ankle, and the leather lies in beside the tendon behind them.
        f = flat(P); bone = lambda x, y, r: np.exp(-(((f[..., 0] - x) ** 2 + (f[..., 1] - y) ** 2) / r ** 2))
        P = P + n * (.0030 * bone(-.002, .004, .019) - .0034 * bone(-.030, .028, .020) * ramp(abs(f[..., 2]), .010, .020))[..., None]
        hgt = (P - ank) @ up; P = P + n * (.0080 * folds(th[None], hgt, k) * ramp(np.arange(nr), 6, 14)[:, None])[..., None]
        # A turned rim at the top.
        top = P[:1] + up * .0016; inn = P[:1] - n[:1] * .0034 + up * .0012; j = int(np.abs(((P - P[:1]) @ up).mean(1) + .02).argmin()); deep = P[j:j + 1] - n[j:j + 1] * .0045
        P = np.concatenate([deep, inn, top, P]); nr = len(P); g = grid(nr, NU, cv=True); m = P.reshape(-1, 3)
        N0 = np.cross(m[g[:, 1]] - m[g[:, 0]], m[g[:, 2]] - m[g[:, 0]]); cc = np.repeat(P.mean(1), NU, 0)
        if (N0 * (m[g[:, 0]] - cc[g[:, 0]])).sum() < 0:
            g = g[:, ::-1]
        h = (m - ank) @ up; wt = ramp(h, .015, .095); wt = np.where((m - foot(.06, 0)) @ fx > 0, np.minimum(wt, ramp(h, .05, .10)), wt)
        w = self.only(len(m), **{'Shin' + S: 1.}); w[:, K['Shin' + S]] = wt; w[:, K['Foot' + S]] = 1 - wt
        length = along(P[:, 0] * .5 + P[:, NU // 2] * .5)
        uv = np.stack([np.repeat((th / (2 * np.pi))[None], nr, 0), np.repeat(length[:, None], NU, 1)], -1)
        # The seam column is repeated so the coordinate does not run backwards.
        shut = lambda a: np.concatenate([a, a[:, :1]], 1)
        uv2 = np.concatenate([uv, uv[:, :1] + [1, 0]], 1); g2 = grid(nr, NU + 1); flip = (g[0] != grid(nr, NU, cv=True)[0]).any()
        rest = np.stack([h, (m - ank) @ fx / big, np.full(len(m), float(k))], 1).reshape(nr, NU, 3)
        self.add('boot', shut(P).reshape(-1, 3), g2[:, ::-1] if flip else g2, shut(w.reshape(nr, NU, -1)).reshape(-1, len(BONES)), uv2.reshape(-1, 2), shut(rest).reshape(-1, 3), n=shut(normals(m, g).reshape(nr, NU, 3)).reshape(-1, 3))
        Wf = self.only(1, **{'Foot' + S: 1.})[0]; leather = Surface(m, g)
        rubber(self, k, foot, flat, m, g, Wf); spur(self, k, foot, leather, Wf); iron(self, foot, flat, Wf)
        self.F.fit['eye' + S] = ((foot(.128, .058) - ank) @ np.stack([fx, fy, fz], 1)).round(4).tolist()


def outline(poly, n):
    """A closed line of n points round a shape, evenly spread, and which way is out."""
    from scipy.ndimage import gaussian_filter1d
    e = poly.exterior; o = np.array([e.interpolate(t, normalized=True).coords[0] for t in np.linspace(0, 1, n, endpoint=False)])
    o = gaussian_filter1d(o, .7, axis=0, mode='wrap'); t = np.roll(o, -1, 0) - np.roll(o, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None]; out = np.stack([t[:, 1], -t[:, 0]], 1)
    return o, out * np.sign((out * (o - o.mean(0))).sum())


def block(self, mat, foot, flat, o, out, levels, Wf, middle=0.):
    """A slab with the outline o: levels are how far out and how high each of its rings lies, from the top."""
    from dress import grid
    ring = lambda q, y: np.array([foot(a, y(a) if callable(y) else y, b) for a, b in q]); R = [ring(o + out * d, y) for d, y in levels]
    c = o.copy(); c[:, 1] = o[:, 1].mean() + (o[:, 1] - o[:, 1].mean()) * middle; R.append(ring(c, levels[-1][1])); R = np.stack(R)
    g = grid(len(R), len(o), cv=True); m = R.reshape(-1, 3); ce = m.mean(0)
    if (np.cross(m[g[:, 1]] - m[g[:, 0]], m[g[:, 2]] - m[g[:, 0]]) * (m[g[:, 0]] - ce)).sum() < 0:
        g = g[:, ::-1]
    self.add(mat, *facets(m, g, np.tile(Wf, (len(m), 1)), flat(m)[:, [0, 2]]))


def facets(p, f, w, uv, turn=38):
    """Edges sharper than this many degrees are edges, not something round."""
    n = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); a = np.linalg.norm(n, axis=1); ok = a > 1e-12; f, n = f[ok], n[ok]; e = n / a[ok][:, None]
    around = [[] for _ in p]
    for i, t in enumerate(f):
        for j in t:
            around[j].append(i)
    P, N, W, U, G, seen = [], [], [], [], f.copy(), {}
    for i, t in enumerate(f):
        for c, j in enumerate(t):
            near = [q for q in around[j] if e[q] @ e[i] > np.cos(np.radians(turn))]; v = n[near].sum(0); key = (int(j), tuple(np.round(v / np.linalg.norm(v), 2)))
            if key not in seen:
                seen[key] = len(P); P.append(p[j]); N.append(v / np.linalg.norm(v)); W.append(w[j]); U.append(uv[j])
            G[i, c] = seen[key]
    return np.array(P), G, np.array(W), np.array(U), None, None, np.array(N)


def rubber(self, k, foot, flat, m, g, Wf):
    """Welt, sole and heel, cut after the foot that stands on them."""
    from shapely.geometry import Polygon, box
    from shapely.ops import unary_union
    f = flat(m); low = (f[g][:, :, 1] < LINE + .016).all(1); tri = [Polygon(t) for t in f[g[low]][:, :, [0, 2]]]
    shape = unary_union([t.buffer(.0001) for t in tri if t.area > 1e-9]).buffer(.004).buffer(-.004)
    shape = shape if shape.geom_type == 'Polygon' else max(shape.geoms, key=lambda q: q.area); shape = Polygon(shape.exterior)
    line = lambda a: LINE - .0004 + .0045 * ramp(np.asarray(a), .165, .2235) ** 2
    o, out = outline(shape, 72)
    block(self, 'sole', foot, flat, o, out, [(-.0045, lambda a: line(a) + .0022), (.0014, lambda a: line(a) + .0014), (.0027, lambda a: line(a) + .0004), (.0030, lambda a: line(a) - .0010), (.0026, lambda a: line(a) - .0048), (.0008, lambda a: line(a) - .0060)], Wf)
    o, out = outline(shape.buffer(.0018).intersection(box(-.2, -.2, .0135, .2)).buffer(-.003).buffer(.003), 40)
    block(self, 'sole', foot, flat, o, out, [(.0004, LINE - .0056), (.0002, -.0820), (-.0010, -.0935), (-.0012, -.0945), (-.0014, -.0985), (-.0026, -.0995)], Wf)


def spur(self, k, foot, leather, Wf):
    """A flat yoke with a short blunt neck on the ledge of the heel, held by a strap with a buckle on the outside."""
    from dress import spline
    def rest(p, lift, soft=6):
        for _ in range(soft):
            c, n, d, *_ = leather.near(p); p = c + n * lift; p[1:-1] += .3 * ((p[2:] + p[:-2]) / 2 - p[1:-1])
        c, n, d, *_ = leather.near(p); return np.where((d < lift)[:, None], c + n * lift, p)
    a = np.linspace(-1, 1, 25); yoke = np.array([foot(-.056 + .076 * abs(x) ** 2.2, -.0165 - .0065 * abs(x), .040 * np.sin(x * np.pi / 2)) for x in a]); yoke = rest(yoke, .0006)
    self.band('steel', yoke, .0078 - .0022 * ramp(abs(a), .4, 1.), .0024, Wf, foot(-.005, -.018))
    back = yoke[12]; d = unit(foot(-1., -.16) - foot(0, 0)); q = np.array([0, .004, .010, .017, .0215, .0235, .0242]); self.tube('steel', back + d * q[:, None], np.array([.0046, .0038, .0033, .0034, .0036, .0026, .0006]), Wf, sides=8)
    ends = yoke[[0, -1]]; t = np.linspace(-1, 1, 33)
    over = np.array([foot(.022 + .054 * np.cos(x * np.pi / 2), -.022 + .030 * np.cos(x * np.pi / 2), .042 * np.sin(x * np.pi / 2)) for x in t]); over[0], over[-1] = ends if (over[0] - ends[0]) @ (over[0] - ends[0]) < (over[0] - ends[1]) @ (over[0] - ends[1]) else ends[::-1]
    over = rest(over, .0007); self.band('strap', over, .0115, .0022, Wf, foot(.02, -.03))
    for e in (over[1], over[-2]):                                    # a stud holds the strap on each arm
        c, n, *_ = leather.near(e[None]); n = n[0]; self.tube('steel', e + n * np.array([.0012, .0034, .0042, .0043])[:, None], np.array([.0040, .0040, .0028, .0003]), Wf, sides=10)
    # Buckle, its tongue, the loose end and the loop that keeps it, on the outer side.
    way = over if (over[-1] - over[0]) @ (foot(0, 0, k) - foot(0, 0)) > 0 else over[::-1]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(way, axis=0), axis=1))]; put = lambda x: np.array([np.interp(x, s, way[:, i]) for i in range(3)]).T
    at = s[-1] * .70; c = put(at); n = leather.near(c[None])[1][0]; tan = unit(put(at + .004) - put(at - .004)); n = unit(n - tan * (n @ tan)); b = np.cross(tan, n)
    corner = [(-1, -1), (0, -1.06), (1, -1), (1.06, 0), (1, 1), (0, 1.06), (-1, 1), (-1.06, 0)]
    self.tube('steel', spline(np.array([c + n * .0032 + tan * x * .0068 + b * y * .0082 for x, y in corner]), 20, closed=True), .0011, Wf, closed=True, sides=6)
    self.tube('steel', np.array([c + n * .0036 - tan * .0066, c + n * .0043, c + n * .0038 + tan * .0072]), .0008, Wf, sides=5)
    tail = put(np.linspace(at - .030, at + .001, 9)); nn = leather.near(tail)[1]; self.band('strap', tail + nn * np.linspace(.0026, .0034, 9)[:, None], .0108, .0018, Wf, foot(.02, -.03), taper=np.r_[.35, .8, np.ones(7)])
    ring = put(np.linspace(at - .0205, at - .0160, 3)); nn = leather.near(ring)[1]; self.band('strap', ring + nn * .0048, .0140, .0012, Wf, foot(.02, -.03))


def iron(self, foot, flat, Wf):
    """The stirrup: flat branches that grow wider to the tread, a slot for the leather, a broad tread with a ribbed pad."""
    from dress import grid, spline, along
    from shapely.geometry import box
    half = np.array([(.0590, -.0835), (.0622, -.0745), (.0630, -.0580), (.0612, -.0380), (.0562, -.0170), (.0470, .0030), (.0345, .0205), (.0225, .0325), (.0105, .0395), (0., .0415)])
    way = np.r_[half * [-1, 1], half[::-1][1:]]; path = spline(way, 49); path = np.c_[path, np.zeros(49)]
    def sweep(p, wide, thick, closed=False, sides=10):
        """p: across the foot, up and along it. The section is a rounded bar that stands wide along the foot."""
        n = len(p); t = unit(np.roll(p, -1, 0) - np.roll(p, 1, 0)) if closed else unit(np.gradient(p, axis=0)); N = np.stack([t[:, 1], -t[:, 0], 0 * t[:, 0]], 1); a = np.linspace(0, 2 * np.pi, sides, endpoint=False) + .001
        u, v = (np.sign(np.cos(a)) * abs(np.cos(a)) ** .55, np.sign(np.sin(a)) * abs(np.sin(a)) ** .8); wide, thick = (np.broadcast_to(x, (n,)) for x in (wide, thick))
        Q = p[:, None] + N[:, None] * (v[None] * thick[:, None] / 2)[..., None] + np.array([0, 0, 1.]) * (u[None] * wide[:, None] / 2)[..., None]; q = Q.reshape(-1, 3)
        q = np.array([foot(.128 + z, y, x) for x, y, z in q]); g = grid(n, sides, closed, True); mid = np.repeat(np.array([foot(.128 + z, y, x) for x, y, z in p]), sides, 0)
        if (np.cross(q[g[:, 1]] - q[g[:, 0]], q[g[:, 2]] - q[g[:, 0]]) * (q[g[:, 0]] - mid[g[:, 0]])).sum() < 0:
            g = g[:, ::-1]
        self.add('iron', q, g, np.tile(Wf, (len(q), 1)), np.stack([np.repeat(along(p)[:, None], sides, 1), np.repeat((a * .004)[None], n, 0)], -1).reshape(-1, 2))
    s = abs(np.linspace(-1, 1, 49)); sweep(path, .0100 + .0130 * ramp(s, .55, 1.) + .002 * ramp(-s, -.25, 0), .0044 + .0012 * ramp(s, .7, 1.))
    slot = outline(box(-.0180, .0415, .0180, .0605).buffer(-.0045).buffer(.0045), 32)[0]; sweep(np.c_[slot, np.zeros(32)], .0100, .0040, closed=True, sides=8)
    # The tread: a frame of metal, a pad of rubber in it and ribs across for the sole to hold on.
    o, out = outline(box(.100, -.0610, .156, .0610).buffer(-.012).buffer(.012), 44); block(self, 'iron', foot, flat, o, out, [(-.0030, -.0790), (-.0006, -.0790), (0, -.0797), (0, -.0880), (-.0010, -.0890)], Wf)
    block(self, 'sole', foot, flat, o, out, [(-.0030, -.0795), (-.0034, -.0782), (-.0042, -.0780)], Wf)
    for z in np.linspace(-.050, .050, 11):
        o = np.array([(a, z + b) for a, b in [(-.0225 + .128, -.0022), (.0225 + .128, -.0022), (.0225 + .128, .0022), (-.0225 + .128, .0022)]]); out = np.array([(-.7, -.7), (.7, -.7), (.7, .7), (-.7, .7)]); block(self, 'sole', foot, flat, o, out, [(.0008, -.0785), (0, -.0768)], Wf)

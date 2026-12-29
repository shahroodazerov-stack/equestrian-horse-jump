"""The town beyond the survey of a ring: every house that a camera twenty metres up sees between the edge of the survey and five
kilometres, as a box with its true place, size, turn and height.

    python3 -I town.py NAME TILES FILE.osm [FILE.osm...]

FILE.osm are OpenStreetMap extracts with the houses round the place: all of them near by, farther out those of
five floors and more. TILES holds the elevation tiles of ../terrain. They go into public/places/NAME.json as `town`, seven whole numbers each: x and z (0.2 m), length and depth (0.1 m), turn (1/10000 rad), foot over the ring and height (0.1 m).
Map data (c) OpenStreetMap contributors, ODbL 1.0. What is written here is a derived database under the same licence.
"""
import json, math, sys
import numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from sites import SITES
from survey import HALF, land, load, number

name, tiles, files = sys.argv[1], sys.argv[2], sys.argv[3:]
lat, lon, bearing = SITES[name]['at']; EYE, LEAST, FAR = 26., .0002, 5200.
up = land(tiles, lat, lon, bearing, 16, reach=FAR * 1.4); foot = float(up(np.array([0.]), np.array([20.]))[0])
out = __file__.rsplit('/tools/', 1)[0] + f'/public/places/{name}.json'; place = json.load(open(out))
# Towers that the survey has already.
taken = np.array([np.array(b['p']).reshape(-1, 2).mean(0) for b in place['far']] or [(0, 0)]); seen = set(); rows = []
for path in files:
    for g, t in load(path, lat, lon, bearing)[2]:
        if not t.get('building') or not (g.geom_type == 'Polygon' and g.is_valid and g.area > 28): continue
        x, z = g.centroid.coords[0]; d = math.hypot(x, z); key = (round(x), round(z))
        if key in seen or max(abs(x), abs(z)) < HALF - 2 or d > FAR or np.hypot(*(taken - (x, z)).T).min() < 14: continue
        seen.add(key)
        h = number(t.get('height')) or (number(t.get('building:levels')) or 0) * 3.05 + (.9 if t.get('building:levels') else 0); r = (x * 7.31 + z * 3.17) % 1
        # Of a house without a word on its height the ground plan says whether it is a small one, flats or a hall.
        if not h: h = 6.1 + 2.6 * r if g.area < 150 else 8 + 6 * r if g.area < 420 else 9 + 9 * r
        b = np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]; u, v = b[1] - b[0], b[2] - b[1]; l, k = np.hypot(*u), np.hypot(*v)
        if l < k: u, l, k = v, k, l
        k *= max(.55, min(1., g.area / max(1., l * k))); mid = b.mean(0)
        rows.append((d, mid[0], mid[1], l, k, math.atan2(u[1], u[0]) % math.pi, float(up(np.array([x]), np.array([z]))[0]) - foot, h))
# Beyond the extract the town goes on. Low roofs three to six kilometres off are a thin ragged line: rows of them, no house by name.
g = np.random.default_rng(7)
for d in (2900, 3400, 4000, 4700, 5600, 6400):
    for q in np.arange(0, 2 * math.pi, 62 / d * 1.25):
        q += g.normal(0, .3) * 62 / d; r = d * (1 + g.uniform(-.07, .07)); x, z = r * math.sin(q), -r * math.cos(q); l = g.uniform(26, 84); h = 7 + 7 * g.random() ** 2 + (g.random() < .06) * g.uniform(6, 20)
        rows.append((r, x, z, l, min(l, g.uniform(9, 22)), (q + g.normal(0, .35)) % math.pi, float(up(np.array([x]), np.array([z]))[0]) - foot, h))
rows.sort()
# What stands inside the survey hides a part of it already.
bins = 3600; top = np.full(bins, -1.)
def span(x, z, l, d): w = max(l, 6.) * .5 / d * bins / (2 * math.pi); m = math.atan2(x, -z) / (2 * math.pi) * bins; return np.arange(round(m - w), round(m + w) + 1) % bins
for b in place['buildings']:
    p = np.array(b['p']).reshape(-1, 2); x, z = p.mean(0); d = math.hypot(x, z)
    if d > 260: i = span(x, z, np.ptp(p, 0).max() * .8, d); top[i] = np.maximum(top[i], (b['y'] + b['h'] - EYE) / d)
keep = []
for r in rows:
    d, x, z, l, k, t, y, h = r; i = span(x, z, l * .7, d); e = (y + h - EYE) / d
    if (e > top[i] + LEAST).mean() > .15: keep.append(r); top[i] = np.maximum(top[i], e)
K = np.array(keep); print(name, len(rows), 'houses, kept', len(K), 'farthest', K[-1][0].round(), 'heights', np.percentile(K[:, 7], [10, 50, 90, 100]).round(1), 'feet', np.percentile(K[:, 6], [0, 50, 100]).round(1))
n = np.stack([K[:, 1] * 5, K[:, 2] * 5, K[:, 3] * 10, K[:, 4] * 10, K[:, 5] * 1e4, K[:, 6] * 10, K[:, 7] * 10], 1); place['town'] = n.round().astype(int).ravel().tolist()
json.dump(place, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))

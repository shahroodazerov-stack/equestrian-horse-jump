"""A real skyline for web/skyline/real.ts: every building of OpenStreetMap that is seen from the ring over the water.

    python3 -I skyline.py newyork OUT.json lower.osm brooklyn.osm jersey.osm
    (the towers over the river were taken alone, those above forty-five metres, and written behind the others)

Reads footprints, heights, colours and materials, turns them into the axes of the ring (sites.py), leaves out
whatever stands hidden behind something else from five places in the ring, and simplifies what is left. A row is
[what the wall is, colour, roof, foot, top, distance, group, x, z, x, z ...] in half metres. The heights and outlines are data
of OpenStreetMap (ODbL), as is the ground of every place; no photograph is read.
"""
import json, math, os, sys
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from sites import SITES

WALL = dict(stone=0, piers=1, bands=2, glass=3, bare=4)
NAMED = dict(gray=0x8a8b8a, grey=0x8a8b8a, black=0x25272a, white=0xe6e5df, lightgrey=0xbfc0bc, lightgray=0xbfc0bc, darkgray=0x5c5e60, darkgrey=0x5c5e60, brown=0x7a5a44, red=0x8a4a3a, yellow=0xcdb98a, tan=0xc9b48f, beige=0xd3c7a8, silver=0xb3b7b8, blue=0x5f7f98)
# What the map does not say about the houses that one knows, seen from the island: wall, colour, roof.
KNOWN = {
    '70 Pine': ('piers', 0xc3a988, None), '40 Wall': ('piers', 0xd2c6a6, 0x8fae9b), 'One New York Plaza': ('stone', 0x9b9890, None),
    'One Liberty Plaza': ('bands', 0x26282a, None), 'Marine Midland Building': ('bands', 0x222426, None), '28 Liberty': ('piers', 0xb1b5b5, None),
    'Four Seasons': ('stone', 0xcfc3ab, None), 'One State Street Plaza': ('bands', 0x4b5053, None), 'One Battery Park Plaza': ('piers', 0x33363a, None),
    '161 Maiden Lane': ('glass', 0x7d8f98, None), 'One Manhattan Square': ('glass', 0x8fa9ba, None), '125 Broad Street': ('bands', 0x8c8c82, None),
    '7 World Trade Center': ('glass', 0x86a0b0, None), 'Link Apartments': ('glass', 0x6f7f88, None), 'International Telephone': ('stone', 0xa98a6c, None),
    'Broad Financial': ('glass', 0x35505f, None), '200 Vesey': ('stone', 0xb99c7c, 0x77877f), '225 Liberty': ('stone', 0xb99c7c, 0x77877f), '200 Liberty': ('stone', 0xb99c7c, 0x77877f), '250 Vesey': ('stone', 0xb99c7c, 0x77877f),
    '30 Hudson': ('glass', 0x7f97a5, None), '101 Hudson': ('piers', 0xb9a893, 0x9a8f82), 'Exchange Place Center': ('bands', 0xb4aea4, None), '70 Greene': ('piers', 0xb7a58f, None), '77 Hudson': ('piers', 0xb7a58f, None),
    'Jersey City Urby': ('bands', 0x6f7376, None), 'Urby Jersey City': ('bands', 0x6f7376, None), 'Liberty View': ('stone', 0xa98f78, None), 'Monaco': ('bands', 0xb3aca0, None), '90 Columbus': ('bands', 0x9a9c9b, None),
}
AREA = [('70 Pine', 'w2860327'), ('40 Wall', 'w28605'), ('40 Wall', 'w27755517')]
# Not yet, or not any more, when the horses were there.
SKIP = ('2 World Trade Center', '55 Hudson Street')
# From where to where the city of a place is taken, and the least height. `left` leaves out what the sea or the trees have in front of them.
REACH = dict(newyork=dict(near=1100, far=3900, least=9), miami=dict(near=100, far=1420, least=8, storey=3.15, east=-58), mexico=dict(near=330, far=1500, least=24, storey=3.6))
# Houses of Miami Beach whose height nobody has written into the map, by where they stand from the middle of the ring: x, z,
# height, wall, colour. Storeys were counted, and the heights follow from the horizon and the known width of the ring.
COUNTED = dict(miami=[
    (-206, 135, 0, '', 0), (-180, 89, 28.5, 'bands', 0xe9e7df), (-170, 145, 30, 'bands', 0xeceae3), (-268, 94, 29, 'stone', 0xe2ddcf), (-206, 145, 0, '', 0), (-284, 170, 19, 'stone', 0xefece2), (-249, 226, 26, 'stone', 0xece9df),
    (-250, 262, 27, 'stone', 0xf0ede4), (-242, 295, 48, 'bands', 0xe8e5da), (-248, 348, 27, 'stone', 0xece4d2), (-337, 372, 14, 'stone', 0xe3dccb), (-239, 372, 31, 'stone', 0xe9e3d3), (-238, 389, 27, 'bands', 0xe8e4d8), (-336, 404, 20, 'stone', 0xdcd3c1),
    (-246, 407, 34, 'stone', 0xefe9da), (-337, 433, 16, 'stone', 0xf1eee6), (-235, 436, 15, 'stone', 0xe6e2d6), (-222, 467, 37, 'stone', 0xf0ede6), (-333, 469, 14, 'stone', 0xe2d6bf), (-137, 494, 8.5, 'stone', 0xe5e0d3), (-329, 501, 12, 'stone', 0xeee6d4),
    (-247, 533, 9, 'stone', 0xf2f0ea), (-244, 532, 47, 'stone', 0xf4f2ec), (-336, 550, 24, 'stone', 0xd9cfbc), (-214, 551, 42, 'stone', 0xefe9d9), (-334, 574, 12, 'stone', 0xe9dfca), (-203, 583, 22, 'bands', 0xf0eee7), (-311, 586, 12, 'stone', 0xe3d8c2),
    (-189, 634, 43, 'stone', 0xe9e1cf), (-187, 709, 19, 'stone', 0xe0d9ca), (-189, 713, 24, 'stone', 0xe4ddcd), (-155, 806, 57, 'bands', 0xe6dcc6), (-169, 825, 18, 'stone', 0xe6dcc6), (-199, 844, 30, 'stone', 0xe4d5ba), (-164, 893, 34, 'stone', 0xeadfc8),
    (-177, 935, 50, 'bands', 0xeeebe2), (-304, 950, 13, 'stone', 0xe9e2d1), (-194, -102, 70.4, 'bands', 0xe7e6e0), (-287, -125, 27.9, 'stone', 0xd8cdb8), (-244, -144, 17, 'stone', 0xe5dfd1), (-185, -267, 58, 'bands', 0xe9e6dc), (-308, -259, 20, 'stone', 0xd9d0bd), (-51, -1007, 48, 'bands', 0xefeade)],
    # The seven towers of Campos Elíseos are built by hand (web/skyline/polanco.ts), and so is the concert hall.
    mexico=[(182, -269, 0, '', 0), (226, -289, 0, '', 0), (366, -320, 0, '', 0), (363, -305, 0, '', 0), (361, -326, 0, '', 0), (448, -335, 0, '', 0), (449, -358, 0, '', 0), (277, -277, 0, '', 0), (272, 3, 0, '', 0), (279, -40, 0, '', 0), (-326, -368, 86, 'bands', 0xb9b6ac), (497, -405, 92, 'glass', 0x7d9097)])


def polygons(files, frame, storey=3.7, told=()):
    out = {}
    for f in files:
        r = ET.parse(f).getroot()
        n = {x.get('id'): frame(float(x.get('lat')), float(x.get('lon'))) for x in r.iter('node')}
        w = {x.get('id'): [n[i.get('ref')] for i in x.iter('nd') if i.get('ref') in n] for x in r.iter('way')}
        for kind in ('way', 'relation'):
            for x in r.iter(kind):
                t = {k.get('k'): k.get('v') for k in x.iter('tag')}
                if not (t.get('building') or t.get('building:part')): continue
                h = number(t.get('height')) or storey * (number(t.get('building:levels')) or 0)
                rings = [w.get(x.get('id'))] if kind == 'way' else [w.get(m.get('ref')) for m in x.iter('member') if m.get('role') == 'outer']
                for i, p in enumerate(rings):
                    if not p or len(p) < 4: continue
                    p = np.array(p[:-1] if p[0] == p[-1] else p); H = h
                    for x_, z_, h_, wall_, colour_ in told:
                        if abs(p[:, 0].mean() - x_) < 3 and abs(p[:, 1].mean() - z_) < 3 and (h_ or 1e9) > 0: H = h_; t = {**t, 'told': (wall_, colour_)}
                    if not H: continue
                    out[kind[0] + x.get('id') + str(i)] = dict(id=kind[0] + x.get('id'), p=p, c=p.mean(0), h=H, b=number(t.get('min_height')) or 0., t=t, part=bool(t.get('building:part')) and not t.get('building'))
    return list(out.values())


def number(s):
    try: return float(str(s).replace('m', '').replace("'", '').strip())
    except ValueError: return None


def area(p): return float((p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1]).sum() / 2)


def inside(q, pt):
    r = False
    for i in range(len(q)):
        a, b = q[i - 1], q[i]
        if (a[1] > pt[1]) != (b[1] > pt[1]) and pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]: r = not r
    return r


def corners(p, t):
    """The corners that matter from more than a kilometre away."""
    def f(a, b):
        if b <= a + 1: return []
        q = p[a + 1:b]; d = p[b % len(p)] - p[a]; l = np.hypot(*d) or 1; h = abs((q[:, 0] - p[a, 0]) * d[1] - (q[:, 1] - p[a, 1]) * d[0]) / l; i = int(h.argmax())
        return f(a, a + 1 + i) + [a + 1 + i] + f(a + 1 + i, b) if h[i] > t else []
    far = int(np.hypot(*(p - p[0]).T).argmax())
    return p[[0] + f(0, far) + [far] + f(far, len(p))]


def owned(L):
    """Where a house is given in parts, the parts stand for the whole, and take its name."""
    parts = [l for l in L if l['part']]; C = np.array([l['c'] for l in parts])
    for l in L:
        if l['part']: continue
        m, M = l['p'].min(0) - 2, l['p'].max(0) + 2; near = [parts[i] for i in np.where(((C > m) & (C < M)).all(1))[0]]; mine = [q for q in near if inside(l['p'], q['c'])]
        l['drop'] = sum(abs(area(q['p'])) for q in mine if q['b'] < 5) > .55 * abs(area(l['p']))
        for q in mine if not l['drop'] else near: q.setdefault('of', l['t'].get('name'))
    return [l for l in L if not l.get('drop')]


def seen(L, eyes=((0, 0), (-18, 40), (18, 40), (-18, -20), (18, -20)), res=.1):
    keep = {}
    for e in eyes:
        H = np.zeros(int(360 / res)); q = []
        for l in L:
            p = l['p'] - e; d = np.hypot(*p.T).min(); m = p.mean(0); m = math.degrees(math.atan2(m[0], -m[1])); a = (np.degrees(np.arctan2(p[:, 0], -p[:, 1])) - m + 180) % 360 - 180
            q.append((d, m + a.min(), m + a.max(), math.degrees(math.atan2(l['h'] - 4, d)), l))
        for d, a0, a1, up, l in sorted(q, key=lambda v: v[0]):
            i = np.arange(math.floor(a0 / res), math.ceil(a1 / res) + 1) % len(H)
            if (up - H[i] > .05).any(): keep[id(l)] = l; l['d'] = d
            H[i] = np.maximum(H[i], up)
    return list(keep.values())


def wall(l):
    t = l['t']; name = l.get('of') or t.get('name') or ''; name = next((n for n, i in AREA if l['id'].startswith(i)), name); k = next((v for n, v in KNOWN.items() if name.startswith(n)), None)
    c = (t.get('building:colour') or t.get('building:facade:colour') or '').lower().replace(' ', ''); c = int(c[1:], 16) if c.startswith('#') and len(c) == 7 else NAMED.get(c); m = t.get('building:material', ''); q = int(l['id'][1:]) % 97 / 97
    top = t.get('roof:colour', ''); top = int(top[1:], 16) if top.startswith('#') and len(top) == 7 else 0
    if t.get('told'): return t['told'][0], t['told'][1], top
    if m == 'copper': return 'bare', c or 0x8fae9b, c or 0x8fae9b
    if k: return k[0], k[1], k[2] or top
    if m == 'glass': return 'glass', c or [0x7e95a1, 0x6b828f, 0x93a5ad][int(q * 3)], top
    if c is None: c = ([0x7f929b, 0xb9ac93, 0x9c8a74, 0xa9a69c, 0x8f6f5a, 0xc2b8a2][int(q * 6)]); return ('glass' if c == 0x7f929b else 'stone'), c, top
    r, b = c >> 16, c & 255
    return ('glass' if b > r + 12 else 'piers' if l['h'] > 110 and r > b + 8 else 'bands' if abs(r - b) < 9 and q < .4 else 'stone'), c, top


def main():
    name, out, files = sys.argv[1], sys.argv[2], sys.argv[3:]; la, lo, turn = SITES[name]['at']; s, c = math.sin(math.radians(turn)), math.cos(math.radians(turn)); k = 111320 * math.cos(math.radians(la))
    def frame(a, o): e, n = (o - lo) * k, (a - la) * 111132; return e * c - n * s, -(e * s + n * c)
    R = REACH[name]; L = [l for l in owned(polygons(files, frame, R.get('storey', 3.7), COUNTED.get(name, ()))) if (l.get('of') or l['t'].get('name')) not in SKIP and l['h'] > R['least'] and l['c'][0] < R.get('east', 1e9)]
    L = [l for l in seen(L) if R['far'] >= l['d'] > R['near'] and (l['h'] > 30 or l['d'] > 1500 or R['near'] < 1000)]; L.sort(key=lambda l: -l['d']); groups = {}; rows = []
    for l in L:
        if 'One World Trade' in (l.get('of') or l['t'].get('name') or ''): continue
        p = corners(l['p'], 1.6 if l['d'] < 2600 else 2.5)
        if len(p) < 3: continue
        if area(p) > 0: p = p[::-1]
        w, colour, top = wall(l); shape = {'pyramidal': 1, 'dome': 2, 'onion': 2, 'cone': 1}.get(l['t'].get('roof:shape'), 0); own = l.get('of') or l['id']
        rows.append([WALL[w] + 10 * shape, colour, top, round(2 * l['b']), round(2 * l['h']), round(l['d']), groups.setdefault(own, len(groups))] + [int(round(2 * v)) for v in p.ravel()])
    json.dump(rows, open(out, 'w'), separators=(',', ':')); print(len(rows), 'walls of', len(groups), 'buildings,', os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__': main()

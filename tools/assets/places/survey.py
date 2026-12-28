"""Turn the survey of a real show ground into the ground around its arena.

    python3 -I survey.py OSM_DIR TILES OUT [--plan DIR] [name...]

OSM_DIR holds one OpenStreetMap extract for each name (fetch.py), TILES the
elevation tiles used by ../terrain. Distances stay in metres, true to the
place. The whole site is turned so the long side of the ring lies along the
z axis, and buildings too close to the larger game arena move straight out.
Map data (c) OpenStreetMap contributors, ODbL 1.0. The files written here are
a derived database under the same licence.
"""
import glob, json, math, os, sys
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, polygonize, split, unary_union
from shapely.prepared import prep
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from sites import SITES

HALF, PIX, GRID = 700., 2048, 97            # reach of the map, picture size, height grid
W, L = 45., 60.                             # the ring
ROAD = dict(motorway=14, trunk=12, primary=10, secondary=8, tertiary=7, unclassified=5.5, residential=6, living_street=5.5, service=4, pedestrian=5, track=3, footway=2, path=1.6, cycleway=2.4, bridleway=2.5, steps=2.4, motorway_link=6, trunk_link=6, primary_link=6, secondary_link=5, platform=3)
SOFT = {'track', 'path', 'bridleway'}
STOREY = 3.15


def load(path, lat0, lon0, bearing):
    root = ET.parse(path).getroot(); k = 111320.
    for extra in sorted(glob.glob(path[:-4].replace('/osm/', '/osmx/') + '-r*.osm')):
        have = {e.get('id') for e in root if e.tag in ('way', 'node')}; more = ET.parse(extra).getroot()
        for e in more:
            if e.tag == 'relation': [root.remove(q) for q in root.findall('relation') if q.get('id') == e.get('id')]; root.append(e)
            elif e.tag in ('way', 'node') and e.get('id') not in have: root.append(e)
    cx = k * math.cos(math.radians(lat0)); a = math.radians(bearing); s, c = math.sin(a), math.cos(a)
    nodes = {}; tagged = []
    for n in root.iter('node'):
        e = (float(n.get('lon')) - lon0) * cx; m = (float(n.get('lat')) - lat0) * k
        # The bearing points up the ring, towards negative z. x lies to its right.
        p = (e * c - m * s, -(e * s + m * c)); nodes[n.get('id')] = p
        t = {q.get('k'): q.get('v') for q in n.iter('tag')}
        if t: tagged.append((p, t))
    ways = {}
    for w in root.iter('way'): ways[w.get('id')] = ([nodes[q.get('ref')] for q in w.iter('nd') if q.get('ref') in nodes], {q.get('k'): q.get('v') for q in w.iter('tag')})
    areas = []; used = set()
    for r in root.iter('relation'):
        t = {q.get('k'): q.get('v') for q in r.iter('tag')}
        if t.get('type') != 'multipolygon' and not (t.get('type') == 'building'): continue
        rings = {'outer': [], 'inner': []}
        for m in r.iter('member'):
            if m.get('type') == 'way' and m.get('ref') in ways and m.get('role') in ('outer', 'inner', ''):
                q = ways[m.get('ref')][0]
                if len(q) > 1: rings[m.get('role') or 'outer'].append(LineString(q)); used.add(m.get('ref')) if m.get('role') != 'inner' else None
        def polys(ls):
            if not ls: return None
            u = unary_union(ls); return unary_union([p.buffer(0) for p in polygonize(u)]) if u.length else None
        o, i = polys(rings['outer']), polys(rings['inner'])
        if o is not None and not o.is_empty: areas.append((o.difference(i) if i is not None else o, t))
    lines = []
    for i, (q, t) in ways.items():
        if not t or len(q) < 2: continue
        if len(q) > 3 and q[0] == q[-1] and not (t.get('highway') and t.get('area') != 'yes') and not t.get('barrier') and t.get('natural') != 'coastline':
            p = Polygon(q).buffer(0)
            if not p.is_empty: areas.append((p, t))
        else: lines.append((LineString(q), t))
    return tagged, lines, areas


def sea(lines, extent):
    """The coastline runs with the water on its right hand."""
    coast = [l for l, t in lines if t.get('natural') == 'coastline']
    if not coast: return Polygon()
    m = linemerge(unary_union(coast)) if len(coast) > 1 else coast[0]; m = [m] if m.geom_type == 'LineString' else list(m.geoms); pieces = [extent]
    for l in m:
        if l.is_ring: continue
        new = []
        for p in pieces:
            try: new += list(split(p, l).geoms)
            except Exception: new.append(p)
        pieces = new
    out = []
    for p in pieces:
        votes = 0
        for l in coast:
            g = l.intersection(extent)
            for q in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])):
                if q.geom_type != 'LineString' or q.length < 1: continue
                xy = np.array(q.coords)
                for a, b in zip(xy[:-1], xy[1:]):
                    d = b - a; n = np.hypot(*d)
                    if n < .5: continue
                    mid = (a + b) / 2; right = mid + np.array([-d[1], d[0]]) / n * .7   # x right, z down: a right turn is (-dz, dx)
                    if p.contains(Point(right)): votes += n
                    left = mid - np.array([-d[1], d[0]]) / n * .7
                    if p.contains(Point(left)): votes -= n
        if votes > 0: out.append(p)
    islands = [Polygon(l.coords) for l in m if l.is_ring and len(l.coords) > 3]
    w = unary_union(out) if out else extent if islands else Polygon()
    return w.difference(unary_union(islands)) if islands else w


def number(v):
    try: return float(str(v).split(';')[0].replace('m', '').replace(',', '.').strip())
    except (TypeError, ValueError): return None


KINDS = ('house', 'block', 'office', 'hall', 'barn', 'church', 'tent', 'stand', 'hut', 'palace')
def kind_of(t, area, known={}):
    # What a town calls a church, a palace or a hotel need not look like one: a site can say what it is built like.
    if t.get('name') in known: return known[t['name']]
    b = t.get('building', t.get('building:part', 'yes')); u = t.get('amenity', '') + t.get('leisure', '') + t.get('tourism', '')
    if b in ('church', 'cathedral', 'chapel', 'mosque', 'synagogue', 'temple') or 'worship' in u: return 'church'
    if b in ('barn', 'stable', 'farm_auxiliary', 'cowshed', 'riding_hall', 'greenhouse'): return 'barn'
    if b in ('grandstand', 'stadium', 'bleachers') or t.get('leisure') == 'bleachers': return 'stand'
    if b in ('tent', 'roof', 'pavilion', 'marquee'): return 'tent'
    if b in ('industrial', 'warehouse', 'retail', 'supermarket', 'hangar', 'sports_hall', 'sports_centre', 'service', 'transportation', 'train_station'): return 'hall'
    if b in ('garage', 'garages', 'shed', 'hut', 'kiosk', 'cabin', 'container', 'carport', 'toilets'): return 'hut'
    if b in ('palace', 'castle', 'museum', 'government', 'civic', 'public') or t.get('historic') in ('castle', 'manor', 'palace', 'monument'): return 'palace'
    if b in ('office', 'commercial', 'hospital', 'university', 'tower', 'skyscraper'): return 'office'
    if b in ('apartments', 'hotel', 'dormitory', 'terrace', 'mixed_use', 'residential') or t.get('tourism') == 'hotel': return 'block' if b != 'residential' or area > 220 else 'house'
    if b in ('house', 'detached', 'semidetached_house', 'bungalow', 'farm', 'villa', 'summer_house', 'static_caravan'): return 'house'
    return 'hut' if area < 40 else 'house' if area < 330 else 'block' if area < 1500 else 'hall'


def land(tiles, lat, lon, bearing, smooth, own=None, sink=0., reach=HALF * 1.8):
    """Height above the sea at points of the frame of the ring."""
    z = 13; n = 2 ** z; size = 40075016.7 * math.cos(math.radians(lat)) / n; X = (lon + 180) / 360 * n; Y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n; r = reach / size
    x0, x1, y0, y1 = int(X - r), int(X + r), int(Y - r), int(Y + r); D = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            p = f'{tiles}/dem-13-{x}-{y}.png'
            if os.path.exists(p): b = np.asarray(Image.open(p).convert('RGB'), 'f8'); D[(y - y0) * 256:(y - y0) * 256 + 256, (x - x0) * 256:(x - x0) * 256 + 256] = b[..., 0] * 256 + b[..., 1] + b[..., 2] / 256 - 32768
    g = size / 256; D = gaussian_filter(np.maximum(D, 0), smooth / g); a = math.radians(bearing); c, s = math.cos(a), math.sin(a)
    return lambda x, zz: map_coordinates(D, [(Y - y0) * 256 - .5 - (-(x * s) - zz * c) / g, (X - x0) * 256 - .5 + (x * c - zz * s) / g], order=1)


def heights(tiles, lat, lon, bearing, smooth, own=None, sink=0., rail=None, graded=(34, 150)):
    """Lie of the land on a square grid, level under the ring."""
    q = np.linspace(-HALF, HALF, GRID); x, zz = np.meshgrid(q, q); H = land(tiles, lat, lon, bearing, smooth)(x, zz); near = np.hypot(x, zz) < 95 if rail is None else np.array([[rail.buffer(12).contains(Point(u, v)) for u in q] for v in q]); H -= np.median(H[near]) + sink      # a ring on a platform stands higher than the land
    if own: near = (x > own[0]) & (x < own[2]) & (zz > own[1]) & (zz < own[3]); return np.where(near, np.minimum(H, 0) - .6, H)      # the place builds its own ground on top
    # Show grounds are graded. Ease from level turf to the open country.
    d = np.maximum(np.abs(x) - W, np.abs(zz) - L) if rail is None else np.array([[rail.distance(Point(u, v)) for u in q] for v in q])
    t = np.clip((d - graded[0]) / graded[1], 0, 1); return H * t * t * (3 - 2 * t)


def skyline(src, name, lat, lon, bearing, tiles):
    """Tall buildings kilometres away, drawn in until they fit the view. beyond: how far a town on
    a slope is taken house by house, and the least height of a house in it."""
    out = []; seen = set(); far_, least = SITES[name].get('beyond', (0, 0)); up = None
    if far_: up = land(tiles, lat, lon, bearing, 16, far_ * 1.5); foot = float(up(np.array([0.]), np.array([20.]))[0])
    for path in sorted(glob.glob(f'{src}x/{name}-far*.osm')):
        for p, t in load(path, lat, lon, bearing)[2]:
            if not (t.get('building') or t.get('building:part')): continue
            for q in ([p] if p.geom_type == 'Polygon' else list(getattr(p, 'geoms', []))):
                if q.geom_type != 'Polygon' or q.area < 90: continue
                h = number(t.get('height')) or (number(t.get('building:levels')) or 0) * 3.7; c = q.centroid; d = math.hypot(c.x, c.y); town = max(abs(c.x), abs(c.y)) > HALF - 15 and d < far_
                # Of a house without a word on its height the ground plan says whether it is a villa or a block.
                if town and h == 0: h = (5.5 + 3 * ((c.x * 7.31 + c.y * 3.17) % 1)) if q.area < 420 else 9 + 9 * ((c.x * 7.31 + c.y * 3.17) % 1)
                key = (round(c.x), round(c.y), round(h))
                if key in seen or not (town and h >= least or h >= 28 and d >= HALF and max(abs(c.x), abs(c.y)) > HALF - 15): continue
                y = float(up(np.array([c.x]), np.array([c.y]))[0]) - foot if town else 0
                if y > SITES[name].get('crest', 1e4): continue      # up there it would stand above the ridge in the painted horizon
                seen.add(key); low = number(t.get('min_height')) or 0; ring = list(q.simplify(2.4 if town else 1.6).exterior.coords)[:-1]
                if len(ring) < 3: continue
                if Polygon(ring).exterior.is_ccw: ring = ring[::-1]
                out.append(dict(k=1 if town and h < 60 else 2, h=round(h + (6 if town else 0), 1), b=round(low, 1), y=round(y - 6, 1) if town else 0, r=3 if t.get('roof:shape') in ('pyramidal', 'spire') else 0, c=t.get('building:colour', ''), rc='', m=t.get('building:material', ''), n=t.get('name', '')[:40], p=[round(v, 1) for q_ in ring for v in q_]))  # '-': a chapel without a tower
    # A landmark on the axis of the ring: latitude, longitude, width, depth, height and what it stands on.
    for la, lo, w, d, h, up, turn, label in SITES[name].get('vista', []):
        z = (la - lat) * 111320; e = (lo - lon) * 111320 * math.cos(math.radians(lat)); b = math.radians(bearing); X, Z = e * math.cos(b) - z * math.sin(b), -(e * math.sin(b) + z * math.cos(b)); t = math.radians(turn)
        ring = [(X + sx * w / 2 * math.cos(t) - sz * d / 2 * math.sin(t), Z + sx * w / 2 * math.sin(t) + sz * d / 2 * math.cos(t)) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        if Polygon(ring).exterior.is_ccw: ring = ring[::-1]
        out.append(dict(k=9, h=h + up, b=up, y=0, r=0, c='', rc='', m='', n=label, p=[round(v, 1) for q in ring for v in q]))
    # Only what rises above the nearer roofs can be seen.
    out.sort(key=lambda b: math.hypot(b['p'][0], b['p'][1])); top = np.zeros(1440); keep = []
    for b in out:
        p = np.array(b['p']).reshape(-1, 2); a = np.degrees(np.unwrap(np.arctan2(p[:, 0], -p[:, 1]))) * 4; i = np.arange(int(a.min()), int(a.max()) + 1) % 1440; e = math.atan2(b['h'] + b['y'], np.hypot(*p.mean(0)))
        if (e > top[i] + .0006).any(): keep.append(b); top[i] = np.maximum(top[i], e * .98 if b['b'] < 2 else 0)
    return keep


def survey(src, tiles, out, name, plan):
    s = SITES[name]; lat, lon, bearing = s['at']; r = np.random.default_rng(int(abs(lat) * 1000)); extent = box(-HALF, -HALF, HALF, HALF); tagged, lines, areas = load(f'{src}/{name}.osm', lat, lon, bearing)
    ring = box(-W, -L, W, L); keep = s.get('clear', [22, 22, 30, 22]); clear = box(-W - keep[1], -L - keep[0], W + keep[3], L + keep[2])      # sides 0 north, 1 left, 2 south, 3 right
    # A ring built as it really is: its rail, and the ground its own stands and tents take up. Nothing around it moves.
    rail = Polygon(s['rail']) if 'rail' in s else None
    if rail is not None: ring = rail; clear = unary_union([rail.buffer(1.5)] + [Polygon(q) for q in s.get('taken', [])]); keep = [0, 0, 0, 0]
    real = unary_union([Polygon(q) for q in s['real']]) if s.get('real') else None      # a place that is built by hand to its true plan: what the map has inside these outlines is left out, nothing is moved
    if real is not None: clear = real; ring = real
    own = s.get('own'); H = heights(tiles, lat, lon, bearing, s.get('smooth', 28), own, s.get('sink', 0.), rail, s.get('graded', (34, 150))); k = (GRID - 1) / (2 * HALF)
    if s.get('flat'): H *= 0
    crags = np.load(f'{os.path.dirname(os.path.abspath(__file__))}/crags/{name}.npz') if s.get('crags') else None      # cliffs that are models of their own: the sand between them, and how high they stand
    if crags is not None: H = crags['ground'] / 10.
    for la, lo, R_ in s.get('lakes', []):      # water the radar could not read
        z_ = (la - lat) * 111320; e_ = (lo - lon) * 111320 * math.cos(math.radians(lat)); t_ = math.radians(bearing); X_, Z_ = e_ * math.cos(t_) - z_ * math.sin(t_), -(e_ * math.sin(t_) + z_ * math.cos(t_))
        yy_, xx_ = np.mgrid[0:GRID, 0:GRID]; w_ = np.clip((R_ + 40 - np.hypot(xx_ / k - HALF - X_, yy_ / k - HALF - Z_)) / 80, 0, 1); H = H * (1 - w_) + np.minimum(H, 0) * w_
    for outline_, top_, edge_, *foot_ in s.get('plateau', []):       # cliffs too steep for the radar: outline of the plateau, its height, width of the drop, and a box in which the ground falls to a level foot
        yy_, xx_ = np.mgrid[0:GRID, 0:GRID]; q_ = Polygon(outline_); d_ = np.array([[q_.exterior.distance(Point(x_ / k - HALF, y_ / k - HALF)) * (1 if q_.contains(Point(x_ / k - HALF, y_ / k - HALF)) else -1) for x_ in range(GRID)] for y_ in range(GRID)])
        w_ = np.clip(d_ / edge_ + .5, 0, 1); w_ = w_ * w_ * (3 - 2 * w_); H = np.where(H < top_, H + (top_ - H) * w_, H)
        for a0_, b0_, a1_, b1_, low_ in foot_: X_, Z_ = xx_ / k - HALF, yy_ / k - HALF; in_ = np.clip(np.minimum.reduce([X_ - a0_, a1_ - X_, Z_ - b0_, b1_ - Z_]) / 40, 0, 1) * (d_ < 0); cap_ = low_ + (top_ - low_) * w_; H = np.where((H > cap_) & (in_ > 0), H + (cap_ - H) * in_, H)
    for outline_, deep_, edge_, *less_ in s.get('bowl', []):       # a ring dug into the ground: outline of the hollow, how far the land round it lies above the ring, width of the slope, and where it lies lower: from x, to x, by how much
        yy_, xx_ = np.mgrid[0:GRID, 0:GRID]; X_, Z_ = xx_ / k - HALF, yy_ / k - HALF; q_ = Polygon(outline_); d_ = np.array([[q_.exterior.distance(Point(x_ / k - HALF, y_ / k - HALF)) * (1 if q_.contains(Point(x_ / k - HALF, y_ / k - HALF)) else -1) for x_ in range(GRID)] for y_ in range(GRID)])
        w_ = np.clip(d_ / edge_ + .5, 0, 1); w_ = w_ * w_ * (3 - 2 * w_); high_ = deep_ - sum(l_ * np.clip((X_ - x0_) / (x1_ - x0_), 0, 1) for x0_, x1_, l_ in less_); H = H + high_ * (1 - w_)
    for outline_, top_, edge_ in s.get('levels', []):       # quays and terraces the radar cannot tell apart: outline, height above the ring, width of the slope around it
        q_ = Polygon(outline_); at_ = np.linspace(-HALF, HALF, GRID); w_ = np.array([[np.clip(1 - q_.distance(Point(x_, z_)) / edge_, 0, 1) for x_ in at_] for z_ in at_]); w_ = w_ * w_ * (3 - 2 * w_); H = H + (top_ - H) * w_
    # Where a hill stands as a picture (tools/assets/vistas) from so many metres on, between two directions from the ring, the
    # ground of the map goes under it, and the picture has the wood and the houses in it.
    reach_, turn0_, turn1_ = s.get('vista_from', (1e9, 0, 0)); behind = lambda x, z: math.hypot(x, z) > reach_ and turn0_ < math.degrees(math.atan2(x, -z)) < turn1_
    ground = lambda x, z: float(map_coordinates(H, [[(z + HALF) * k], [(x + HALF) * k]], order=1, mode='nearest')[0])
    water = [sea(lines, extent)]
    for p, t in areas:
        if t.get('natural') == 'water' or t.get('waterway') in ('riverbank', 'dock') or t.get('landuse') in ('reservoir', 'basin') or (t.get('leisure') == 'swimming_pool' and p.area > 40): water.append(p.intersection(extent))
    for l, t in lines:
        if t.get('waterway') in ('river', 'stream', 'canal', 'ditch', 'drain') and not t.get('tunnel'): water.append(l.buffer(dict(river=9, canal=7, stream=1.1).get(t['waterway'], .8), cap_style=2).intersection(extent))
    water = unary_union([w.buffer(0) for w in water if not w.is_empty]) if any(not w.is_empty for w in water) else Polygon()
    water = water.difference(box(-W - 24, -L - 24, W + 24, L + 24) if rail is None and real is None else real if rail is None else rail.buffer(2)) if not water.is_empty else water
    if s.get('dry'): water = Polygon()      # ponds and pools nobody sees from the ring: without them no sheet of water runs on to the horizon
    if not water.is_empty: water = water.simplify(.6)
    # Ground cover, painted from the widest use to the narrowest.
    im = Image.new('RGB', (PIX, PIX), tuple(s.get('base', (0, 255, 0)))); d = ImageDraw.Draw(im); px = PIX / (2 * HALF)
    def paint(g, col):
        for q in ([g] if g.geom_type == 'Polygon' else getattr(g, 'geoms', [])):
            if q.geom_type != 'Polygon' or q.is_empty: continue
            at = lambda ring: [((x + HALF) * px, (y + HALF) * px) for x, y in ring.coords]
            if not q.interiors: d.polygon(at(q.exterior), fill=col); continue
            hole = Image.new('L', im.size, 0); e = ImageDraw.Draw(hole); e.polygon(at(q.exterior), fill=255)      # a racecourse is only its track
            for h in q.interiors: e.polygon(at(h), fill=0)
            im.paste(col, (0, 0), hole)
    for x0_, z0_, x1_, z1_ in s.get('floor', []): paint(box(x0_, z0_, x1_, z1_), (255, 0, 0))        # quays and squares
    order = sorted(areas, key=lambda a: -a[0].area); woods, gardens = [], []
    PAVE, LAWN, EARTH, FIELD, WOOD, SAND = (255, 0, 0), (0, 255, 0), (0, 0, 255), (0, 150, 105), (0, 190, 65), (0, 0, 255)
    hedges = []
    if s.get('fields'):         # the map leaves out most field boundaries of open country, so lay them out
        from scipy.spatial import Voronoi
        st = s['fields']; n_ = int(HALF * 2 / st) + 4; c = np.array([[(i - 1.5) * st - HALF + (j % 2) * st * .5, (j - 1.5) * st * .8 - HALF] for i in range(n_) for j in range(int(n_ / .8))]); c += r.uniform(-.33, .33, c.shape) * st; vo = Voronoi(c); busy = unary_union([box(-W - 85, -L - 95, W + 85, L + 90)] + [p.buffer(25) for p, t in areas if t.get('building')] + [p for p, t in areas if t.get('natural') == 'wood' or t.get('landuse') in ('forest', 'residential')])
        for reg in vo.regions:
            if reg and -1 not in reg:
                p = Polygon(vo.vertices[reg]).intersection(extent)
                if not p.is_empty: g_ = int(r.choice([255, 240, 215, 180, 120], p=[.3, .3, .2, .12, .08])); paint(p, (0, g_, 255 - g_ if g_ < 200 else 0))
        for a_, b_ in vo.ridge_vertices:
            if a_ >= 0 and b_ >= 0 and r.random() < .86:
                l = LineString([vo.vertices[a_], vo.vertices[b_]]).intersection(extent).difference(busy)
                for q in ([l] if l.geom_type == 'LineString' else getattr(l, 'geoms', [])):
                    if not q.is_empty and q.length > 12: hedges.append(q)
    for p, t in order:
        u = t.get('landuse', ''); n = t.get('natural', ''); v = t.get('leisure', ''); f = t.get('surface', ''); q = p.intersection(extent)
        if q.is_empty or t.get('building'): continue
        if n in ('wood', 'scrub', 'tree_group') or u == 'forest': woods.append((q, n)); paint(q, WOOD)
        elif u in ('residential', 'commercial', 'retail', 'industrial', 'education', 'military'): paint(q, s.get('town', (120, 135, 0))); gardens.append(q)
        elif u in ('farmland', 'farmyard', 'orchard', 'vineyard', 'allotments', 'brownfield', 'construction', 'greenfield'): paint(q, FIELD)
        elif 'soil' in s and n not in ('beach', 'sand', 'dune') and f in ('sand', 'earth', 'dirt', 'ground'): paint(q, tuple(s['soil']))       # bare earth under trees, no sand
        elif n in ('beach', 'sand', 'dune', 'bare_rock', 'shingle') or f in ('sand', 'earth', 'dirt', 'ground') or v == 'horse_riding' and f != 'grass' and p.area < 9000: paint(q, SAND)
        elif s.get('unpaved') and (t.get('amenity') == 'parking' or t.get('highway')): continue
        elif t.get('amenity') == 'parking' or f in ('asphalt', 'concrete', 'paved', 'paving_stones') or t.get('highway') or t.get('area:highway'): paint(q, PAVE)
        elif f in ('gravel', 'fine_gravel', 'compacted'): paint(q, (90, 0, 165))
        elif u in ('grass', 'meadow', 'village_green', 'recreation_ground', 'cemetery', 'flowerbed') or v in ('park', 'garden', 'pitch', 'golf_course', 'common', 'playground', 'track') or n in ('grassland', 'heath'): paint(q, LAWN)
    for l, t in sorted(lines, key=lambda a: a[1].get('highway') not in SOFT):
        h = t.get('highway')
        if h in ROAD and not t.get('tunnel') and l.intersects(extent): paint(l.buffer(ROAD[h] / 2, cap_style=2), (90, 0, 165) if h in SOFT or s.get('unpaved') or t.get('surface') in ('gravel', 'fine_gravel', 'compacted', 'unpaved', 'dirt', 'ground', 'sand') else PAVE)
    for w_, p_ in s.get('tracks', []): paint(LineString(p_).buffer(w_ / 2), (100, 0, 155))      # tracks in the sand that the map lacks: width, places along it
    if real is None and not own: paint(box(-W - 30, -L - 30, W + 30, L + 40) if rail is None else clear.buffer(4), tuple(s.get('apron', (0, 255, 0))))
    GROUND = dict(pave=PAVE, lawn=LAWN, earth=EARTH, field=FIELD, wood=WOOD, sand=SAND, gravel=(90, 0, 165))
    for kind_, line_ in s.get('ground', []): paint(Polygon(line_), GROUND[kind_])      # what the map lacks, traced: paths, rings, lawns
    if not water.is_empty: paint(water, (0, 0, 0))
    a = np.asarray(im, 'f4'); a = np.dstack([gaussian_filter(a[..., i], .8) for i in range(3)])
    # Buildings.
    parts = [t for p, t in areas if t.get('building:part')]; book = []; moved = dropped = 0; free = []
    items = [(p, t) for p, t in areas if (t.get('building') and t.get('building') != 'no') or t.get('building:part') or t.get('leisure') == 'bleachers']
    hold = unary_union([p for p, t in areas if t.get('building:part')]) if parts else None
    for p, t in items:
        if t.get('building') and not t.get('building:part') and hold is not None and hold.intersection(p).area > .5 * p.area: continue       # described by its parts
        for q in ([p] if p.geom_type == 'Polygon' else list(getattr(p, 'geoms', []))):
            if q.geom_type != 'Polygon' or q.area < 12: continue
            c = q.centroid
            if own and own[0] < c.x < own[2] and own[1] < c.y < own[3]: dropped += 1; continue
            if any(math.hypot(c.x - x_, c.y - z_) < r_ for x_, z_, r_ in s.get('drop', [])): dropped += 1; continue      # stands and towers built by hand
            if real is not None and real.contains(c): dropped += 1; continue
            if abs(c.x) > HALF - 15 or abs(c.y) > HALF - 15: continue
            kind = kind_of(t, q.area, s.get('kinds', {}))
            if kind == 'stand' and q.distance(ring) < 45 or q.distance(ring) < 3 and q.area < 2500: dropped += 1; continue     # the game builds these itself
            if rail is not None and q.intersects(clear): dropped += 1; continue
            if real is None and q.intersects(clear):
                x0, y0, x1, y1 = q.bounds; go = [(0, clear.bounds[1] - y1), (clear.bounds[0] - x1, 0), (0, clear.bounds[3] - y0), (clear.bounds[2] - x0, 0)]; dx, dy = min(go, key=lambda g: abs(g[0]) + abs(g[1]))
                if abs(dx) + abs(dy) > 45: dropped += 1; continue
                q = affinity.translate(q, dx, dy); moved += 1
            q = q.simplify(.35 if q.distance(ring) < 250 else .9)
            if q.geom_type != 'Polygon' or q.area < 10: continue
            h = number(t.get('height')); lv = number(t.get('building:levels')); low = number(t.get('min_height')) or (number(t.get('building:min_level')) or 0) * STOREY
            roof = t.get('roof:shape', ''); rl = number(t.get('roof:levels')) or 0
            if h is None and lv is not None: h = lv * (3.6 if kind == 'office' else STOREY) + .8 + rl * 2.4
            guess = dict(house=6.8, block=s.get('storeys', 4) * STOREY + 1, office=24, hall=8, barn=7.5, church=15, tent=5, stand=9, hut=2.9, palace=17)[kind]
            if h is None: h = guess * (.86 + .3 * r.random())
            if h - low < 1.5: continue
            if s.get('thin') and h < s['thin'][1] and math.hypot(c.x, c.y) > s['thin'][0]: dropped += 1; continue      # far off nobody sees a low house over the ones before it
            if not roof: roof = 'flat' if kind in ('office', 'hall', 'stand') or s.get('flatroofs') and kind in ('house', 'block', 'hut') or h > 19 else 'hipped' if kind in ('block', 'palace') else 'gabled'
            shape = dict(flat=0, gabled=1, hipped=2, pyramidal=3, mansard=4, dome=5, round=6, skillion=0, onion=5, gambrel=1).get(roof.replace('half-', '').replace('side_', ''), 2 if roof != 'flat' else 0)
            m = q.minimum_rotated_rectangle
            for x_, z_, r_, kind_, h_, shape_ in s.get('known', []):        # what the map leaves out about a building
                if math.hypot(c.x - x_, c.y - z_) < r_ and q.area > 60: kind, h, shape = kind_, h_, shape_
            for x0_, z0_, x1_, z1_, h_ in s.get('clubs', []):        # beach clubs: one storey of boards under a flat roof
                if x0_ < c.x < x1_ and z0_ < c.y < z1_: kind, h, shape = 'hut', h_ * (.92 + .2 * r.random()), 0
            if shape in (1, 6) and (m.area > 1.35 * q.area or len(q.exterior.coords) > 9): shape = 2
            ring_ = list(q.exterior.coords)[:-1]
            if Polygon(ring_).exterior.is_ccw: ring_ = ring_[::-1]
            y = min(ground(x, z) for x, z in ring_[::max(1, len(ring_) // 6)]) if len(ring_) else 0
            for o_, t_, *_ in s.get('plateau', []):
                if Polygon(o_).buffer(6).contains(c): y = max(y, t_ - 1.2)
            if behind(c.x, c.y) and y > 12 and h < 14: dropped += 1; continue
            book.append(dict(k=KINDS.index(kind), h=round(h, 1), b=round(low, 1), y=round(y, 1), r=shape, c=t.get('building:colour', ''), rc=t.get('roof:colour', ''), m=t.get('building:material', ''), n='-' if kind == 'church' and s.get('chapels') else t.get('name', '')[:40], p=[round(v, 1) for q_ in ring_ for v in q_])); free.append(q)
    for x, z, w_, d_, h_, k_, r_, y_, nm in s.get('extra', []):       # blocks the map lacks: centre, width, depth, height, kind, roof shape, level, name
        p_ = [(x - w_ / 2, z - d_ / 2), (x - w_ / 2, z + d_ / 2), (x + w_ / 2, z + d_ / 2), (x + w_ / 2, z - d_ / 2)]
        if Polygon(p_).exterior.is_ccw: p_ = p_[::-1]
        book.append(dict(k=k_, h=h_, b=0, y=y_, r=r_, c='', rc='', m='', n=nm, p=[round(v, 1) for q_ in p_ for v in q_])); free.append(Polygon(p_))
    solid = prep(unary_union(free)) if free else None
    # Trees: every one on the map, rows, then woods with their edges first.
    trees = []; lake = prep(water) if not water.is_empty else None; taken = {}
    def tree(x, z, h, k, gap=2.6):
        if abs(x) > HALF - 5 or abs(z) > HALF - 5 or clear.contains(Point(x, z)) or own and own[0] < x < own[2] and own[1] < z < own[3]: return False
        c = (int(x // gap), int(z // gap), gap)
        if c in taken: return False
        q = Point(x, z)
        if solid and solid.intersects(q.buffer(1.2)) or lake and lake.contains(q): return False
        near, small = s.get('young', (0, 1))                           # what was planted lately stands nearer than this, and is so much smaller
        taken[c] = 1; trees.append((x, ground(x, z), z, h * small if math.hypot(x, z) < near and h > 3 else h, k)); return True
    leaf = lambda t: 1 if t.get('leaf_type') == 'needleleaved' else 2 if t.get('leaf_type') == 'palm' or 'palm' in (t.get('species', '') + t.get('genus', '')).lower() or 'arecaceae' in str(t).lower() else 0
    # Crowns counted on the aerial picture (crowns.py), where the map only says that there is a wood.
    if 'crowns' in s:
        for x_, z_, h_, k_ in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crowns', name + '.json'))) + [list(q) for q in s.get('single', [])]:
            if math.hypot(x_, z_) < s['crowns']: tree(x_, z_, h_, k_)
    for p, t in tagged:
        if t.get('natural') == 'tree': tree(*p, number(t.get('height')) or s.get('tree', 11) * (.7 + .6 * r.random()), leaf(t))
    for l, t in lines:
        if t.get('natural') == 'tree_row':
            for q in np.arange(3, l.length, 7.5): c = l.interpolate(q); tree(c.x, c.y, s.get('tree', 11) * (.95 + .25 * r.random()), leaf(t))
        if t.get('barrier') == 'hedge':
            for q in np.arange(1, l.length, 1.7):
                c = l.interpolate(q)
                if math.hypot(c.x, c.y) < 330: tree(c.x, c.y, 1.7 + .5 * r.random(), 3, 1.1)
    for l in hedges:
        gate = r.uniform(.2, .8) * l.length
        for q in np.arange(0, l.length, 1.9 if l.distance(ring) < 260 else 2.8):
            if abs(q - gate) < 3: continue
            c = l.interpolate(q); tree(c.x + r.uniform(-.3, .3), c.y + r.uniform(-.3, .3), 1.7 + 1.1 * r.random(), 3, 1.3)
        for q in np.arange(r.uniform(5, 30), l.length, 26):
            if r.random() < .7: c = l.interpolate(q + r.uniform(-8, 8)); tree(c.x, c.y, s.get('tree', 11) * (.55 + .5 * r.random()), 0, 2.2)
    for x0_, z0_, x1_, z1_, k_, step_, tall_ in s.get('rows', []):     # planted lines the map leaves out: from, to, kind (5 is a cypress), spacing, height
        n_ = max(1, int(math.hypot(x1_ - x0_, z1_ - z0_) / step_))
        for i in range(n_ + 1): tree(x0_ + (x1_ - x0_) * i / n_ + r.normal(0, step_ * (.3 if k_ == 1 else .08)), z0_ + (z1_ - z0_) * i / n_ + r.normal(0, step_ * (.6 if k_ == 1 else .08)), tall_ * (.82 + .36 * r.random()), k_, 1.2)
    for x_, z_, h_, k_, y_ in s.get('planted', []): trees.append((x_, y_, z_, h_, k_)); taken[(int(x_ // 2.6), int(z_ // 2.6), 2.6)] = 1        # trees of the arena itself, on banks and terraces the land does not know: where, how tall, what kind, on what level
    road = unary_union([l.buffer(ROAD.get(t.get('highway'), 0) / 2 + 1.5) for l, t in lines if t.get('highway') in ROAD]) if lines else Polygon(); road = prep(road)
    limit = s.get('trees', 4200); wanted = []
    for q, n in woods:
        x0, y0, x1, y1 = q.bounds; pq = prep(q); edge = q.boundary; step = 4.6
        for x in np.arange(x0, x1, step):
            for y in np.arange(y0, y1, step):
                a_, b_ = x + r.random() * step, y + r.random() * step; e = Point(a_, b_); dist = math.hypot(a_, b_)
                if dist > HALF or not pq.contains(e) or road.contains(e): continue
                depth = edge.distance(e); p = (1 if depth < 9 else .42 if depth < 26 else .10) * min(1, 240 / max(dist, 1)) ** 1.1
                if r.random() < p: wanted.append((dist * (1 + depth * .02), a_, b_, 3 if n == 'scrub' and r.random() < s.get('low', .7) else 1 if r.random() < s.get('fir', .1) else 0, n == 'scrub'))
    for q in gardens:         # gardens between the houses
        x0, y0, x1, y1 = q.bounds; pq = prep(q)
        for _ in range(int(min(s.get('most', 2600), q.area / s.get('garden', 420)))):
            a_, b_ = r.uniform(x0, x1), r.uniform(y0, y1)
            if pq.contains(Point(a_, b_)) and not road.contains(Point(a_, b_)): tall_ = r.random() < s.get('pines', 0); wanted.append((math.hypot(a_, b_) * 1.15, a_, b_, int(tall_), not tall_))      # a town in a wood keeps its old pines
    if s.get('street'):        # rows along the streets
        gap_, k_ = s['street']
        for l, t in lines:
            if t.get('highway') in ('residential', 'tertiary', 'secondary', 'primary', 'unclassified', 'living_street', 'pedestrian') and not t.get('tunnel'):
                for side in (-1, 1):
                    o = l.parallel_offset(ROAD[t['highway']] / 2 + 2.4, 'left' if side > 0 else 'right')
                    for g_ in ([o] if o.geom_type == 'LineString' else getattr(o, 'geoms', [])):
                        for q in np.arange(gap_ * r.random(), g_.length, gap_):
                            c = g_.interpolate(q)
                            if r.random() < .8 and not road.contains(c): wanted.append((math.hypot(c.x, c.y) * 1.05, c.x, c.y, k_, False))
    for n_, k_, clump, far_, *steep_ in s.get('scatter', []):      # single trees and groups on open ground: number, kind, group size, reach
        for _ in range(int(n_ / clump)):
            q, t = 88 + (far_ - 88) * r.random() ** .75, r.uniform(0, 2 * math.pi); cx_, cy_ = q * math.cos(t), q * math.sin(t)
            for _ in range(clump):
                a_, b_ = cx_ + r.normal(0, 2.4 + 1.7 * math.sqrt(clump)), cy_ + r.normal(0, 2.4 + 1.7 * math.sqrt(clump)); pic_ = a[min(PIX - 1, max(0, int((b_ + HALF) * px))), min(PIX - 1, max(0, int((a_ + HALF) * px)))]
                if steep_ and math.hypot(ground(a_ + 6, b_) - ground(a_ - 6, b_), ground(a_, b_ + 6) - ground(a_, b_ - 6)) < 12 * steep_[0]: continue
                if (steep_ or pic_[0] < 90) and (real is None or pic_[1] > pic_[2]) and not road.contains(Point(a_, b_)): wanted.append((q, a_, b_, k_, False))
    for p, t in areas:         # rows of vines
        if t.get('landuse') == 'vineyard' or t.get('landuse') == 'orchard' and s.get('vines'):
            q = p.intersection(extent); m_ = q.minimum_rotated_rectangle
            if q.is_empty or q.area < 300: continue
            c = np.array(m_.exterior.coords); e = c[1] - c[0] if np.hypot(*(c[1] - c[0])) > np.hypot(*(c[2] - c[1])) else c[2] - c[1]; e /= np.hypot(*e); o = np.array([-e[1], e[0]]); cc = np.array(q.centroid.coords[0]); R_ = math.hypot(q.bounds[2] - q.bounds[0], q.bounds[3] - q.bounds[1]) / 2; pq = prep(q)
            for v_ in np.arange(-R_, R_, 3.4):
                for u_ in np.arange(-R_, R_, 2.1):
                    a_, b_ = cc + e * u_ + o * v_
                    if math.hypot(a_, b_) < 430 and pq.contains(Point(a_, b_)): wanted.append((math.hypot(a_, b_) * .8, a_, b_, 4, False))
    for w in sorted(wanted):
        if len(trees) >= limit: break
        tree(w[1], w[2], (1.25 + .3 * r.random() if w[3] == 4 else 1.2 + 2.2 * r.random() if w[3] == 3 else s.get('tree', 11) * ((.45 if w[4] else .8) + .5 * r.random())), min(3, w[3]), 1.7 if w[3] == 4 else 3.1)
    # What stands on the ground, how it shades its neighbours, and the way to the shore.
    M = 1024; q = M / (2 * HALF); tall = Image.new('F', (M, M), 0.); d = ImageDraw.Draw(tall)
    for b in sorted(book, key=lambda b: b['h']): d.polygon([((b['p'][i] + HALF) * q, (b['p'][i + 1] + HALF) * q) for i in range(0, len(b['p']), 2)], fill=float(b['h'] * (.82 if b['r'] else 1)))
    walls = np.asarray(tall).copy()
    if crags is not None: walls = np.maximum(walls, crags['rock'] / 2.)
    crowns = Image.new('F', (M, M), 0.); d = ImageDraw.Draw(crowns)
    for x, _, z, h, k_ in sorted(trees, key=lambda t: t[3]):
        if k_ != 3: c = h * (.20 if k_ in (1, 2) else .46 if k_ == 6 else .34); d.ellipse([(x - c + HALF) * q, (z - c + HALF) * q, (x + c + HALF) * q, (z + c + HALF) * q], fill=float(h * .82))
    crowns = np.asarray(crowns).copy(); az, el = s.get('sun', (225, 42)); t = math.radians(az - bearing); sx, sz, slope = math.sin(t), -math.cos(t), math.tan(math.radians(el)); yy, xx = np.mgrid[0:M, 0:M].astype('f4'); lit = np.ones((M, M), 'f4'); g = map_coordinates(H, [yy / (M - 1) * (GRID - 1), xx / (M - 1) * (GRID - 1)], order=1).astype('f4'); top = np.maximum(walls, crowns)
    for r_ in np.arange(1.5, 400 if crags is not None else 210 if el < 25 else 130, 1.1):
        u, v = xx + sx * r_ * q, yy + sz * r_ * q; rise = r_ * slope; o = (v.astype(int).clip(0, M - 1), u.astype(int).clip(0, M - 1)); hard = walls[o] + g[o] - g > rise; soft = (crowns[o] + g[o] - g > rise) & (crowns[o] * .25 + g[o] - g < rise); lit = np.minimum(lit, np.where(hard, 0, np.where(soft, .16, 1)))
    if s.get('overcast'): lit = .5 + .5 * lit
    from scipy.ndimage import distance_transform_edt as edt
    wet = Image.new('L', (M * 2, M * 2), 0); d = ImageDraw.Draw(wet)
    for w_ in ([water] if water.geom_type == 'Polygon' else getattr(water, 'geoms', [])):
        if w_.geom_type == 'Polygon' and not w_.is_empty:
            d.polygon([((x + HALF) * q * 2, (y + HALF) * q * 2) for x, y in w_.exterior.coords], fill=255); [d.polygon([((x + HALF) * q * 2, (y + HALF) * q * 2) for x, y in i.coords], fill=0) for i in w_.interiors]
    wet = np.asarray(wet) > 127; far = np.where(wet, np.minimum(edt(wet), 400), -np.minimum(edt(~wet), 400)) / (2 * q); far = far.reshape(M, 2, M, 2).mean((1, 3)) if wet.any() else np.full((M, M), -99.)
    shore = np.where(far > 0, .5 + .5 * np.sqrt(np.clip(far / 100, 0, 1)), .5 - .5 * np.sqrt(np.clip(-far / 100, 0, 1)))
    pic = np.dstack([gaussian_filter(lit, .7), np.sqrt(np.clip(top / 90, 0, 1)), shore]); Image.fromarray((pic * 255 + .5).clip(0, 255).astype('u1')).save(f'{out}/{name}-shade.webp', quality=88, method=6)
    # Up to what height does something else keep the sun off each wall?
    def screen(x, z, y0):
        best = 0.
        for r_ in np.arange(2.5, 150, 1.6):
            i, j = int((z + sz * r_ + HALF) * q), int((x + sx * r_ + HALF) * q)
            if not (0 <= i < M and 0 <= j < M): break
            best = max(best, top[i, j] + g[i, j] - r_ * slope)
        return max(0., best - y0)
    for b in book:
        p = np.array(b['p']).reshape(-1, 2); c = []; n = len(p); near = np.hypot(*p.mean(0)) < 420
        for i in range(n):
            a_, b_ = p[i], p[(i + 1) % n]; l = np.hypot(*(b_ - a_)); m = max(1, int(l / 11)) if near else 1
            for j in range(m): c.append(a_ + (b_ - a_) * j / m)
        c = np.array(c); e = np.roll(c, -1, 0) - np.roll(c, 1, 0); o = np.stack([-e[:, 1], e[:, 0]], 1) / np.maximum(np.hypot(e[:, 0], e[:, 1]), 1e-3)[:, None]
        area = np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1]); o *= -1 if area > 0 else 1
        b['p'] = [round(float(v), 1) for v in c.ravel()]; b['s'] = [int(min(999, screen(*(c[i] + o[i] * 1.4), b['y']) * 10)) for i in range(len(c))]
    import mapbox_earcut as earcut
    def mesh(g):
        v, i = [], []
        for q in ([g] if g.geom_type == 'Polygon' else getattr(g, 'geoms', [])):
            if q.geom_type != 'Polygon' or q.area < 6: continue
            rings = [np.array(q.exterior.coords)[:-1]] + [np.array(h.coords)[:-1] for h in q.interiors]; e = np.cumsum([len(x) for x in rings]).astype('u4'); xy = np.concatenate(rings).astype('f8'); t = earcut.triangulate_float64(xy, e); i += [int(k_) + len(v) // 2 for k_ in t]; v += [round(float(x), 1) for x in xy.ravel()]
        return dict(v=v, i=i)
    level = s.get('sea')
    if level is None: level = -1.1
    if reach_ < 1e8: xx_, yy_ = np.meshgrid(np.linspace(-HALF, HALF, GRID), np.linspace(-HALF, HALF, GRID)); t_ = np.degrees(np.arctan2(xx_, -yy_)); w_ = np.clip((np.hypot(xx_, yy_) - reach_) / 60, 0, 1) * np.clip(np.minimum(t_ - turn0_, turn1_ - t_) / 4, 0, 1); H = H - 26 * w_
    data = dict(name=name, half=HALF, grid=GRID, sun=[round(sx * math.cos(math.radians(el)), 4), round(math.sin(math.radians(el)), 4), round(sz * math.cos(math.radians(el)), 4)], relief=[int(round(v * 10)) for v in H.ravel()], level=level, water=mesh(water), buildings=book, trees=[v for t in trees for v in (round(t[0], 1), round(t[1], 1), round(t[2], 1), round(t[3], 1), t[4])])
    data['far'] = [b for b in skyline(src, name, lat, lon, bearing, tiles) if not any(np.hypot(*(np.array(b['p']).reshape(-1, 2).mean(0) - c_[:2])) < c_[2] for c_ in s.get('cut', []))]      # cut: a landmark stands there instead
    def local(la, lo): e, n_ = (lo - lon) * 111320. * math.cos(math.radians(lat)), (la - lat) * 111320.; b_ = math.radians(bearing); return e * math.cos(b_) - n_ * math.sin(b_), -(e * math.sin(b_) + n_ * math.cos(b_))
    marks = []
    for m in s.get('marks', []):        # kind, latitude, longitude, height above the ring, compass bearing it faces, size
        if isinstance(m, dict): marks.append(dict(k=m['k'], x=m['x'], y=m.get('up', 0), z=m['z'], yaw=round(math.radians(m.get('turn', 0)), 3), s=m.get('s', 1))); continue      # placed by eye beside the ring
        x, z = local(m[1], m[2]); marks.append(dict(k=m[0], x=round(x, 1), y=m[3], z=round(z, 1), yaw=round(math.pi - math.radians(m[4] - bearing), 3) if len(m) > 4 else 0, s=m[5] if len(m) > 5 else 1))
    for x, z, R_, H_ in s.get('rocks', []): marks.append(dict(k='butte', x=x, y=round(ground(x, z) - 1, 1), z=z, s=R_, yaw=H_))
    data['marks'] = marks; data['clear'] = keep
    os.makedirs(out, exist_ok=True); json.dump(data, open(f'{out}/{name}.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    if s.get('drive'):      # near the ring the walks of a park are as wide as a carriage, whatever the map calls them: metres on each side more, and how far out
        from widen import widen
        a = widen(a, HALF, *s['drive'])
    Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'{out}/{name}.webp', quality=82, method=6)
    p = f'{os.path.dirname(os.path.abspath(__file__))}/../../../content/grounds.json'; g_ = json.load(open(p)) if os.path.exists(p) else {}; g_[name] = dict(lat=lat, lon=lon, bearing=bearing, sun=data['sun']); open(p, 'w').write('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v)}' for k, v in sorted(g_.items())) + '\n}\n')
    print(name, len(book), 'buildings', moved, 'moved', dropped, 'left out', len(trees), 'trees', 'water %.1f ha' % (water.area / 1e4), 'relief %.0f to %.0f m' % (H.min(), H.max()), os.path.getsize(f'{out}/{name}.json') // 1024, 'KB', os.path.getsize(f'{out}/{name}.webp') // 1024, 'KB', flush=True)
    if plan:
        os.makedirs(plan, exist_ok=True); im = Image.fromarray(np.clip(60 + a * .55, 0, 255).astype('u1')); d = ImageDraw.Draw(im); q = lambda x, z: ((x + HALF) * px, (z + HALF) * px)
        if not water.is_empty: 
            for g in ([water] if water.geom_type == 'Polygon' else water.geoms):
                if g.geom_type == 'Polygon': d.polygon([q(*c) for c in g.exterior.coords], fill=(60, 120, 200))
        for x, _, z, h, k_ in trees: u, v = q(x, z); d.ellipse([u - 2, v - 2, u + 2, v + 2], fill=(20, 90, 30))
        for b in book: c = [q(b['p'][i], b['p'][i + 1]) for i in range(0, len(b['p']), 2)]; d.polygon(c, fill=(230, 220, 200) if b['h'] < 15 else (250, 170, 90), outline=(40, 40, 40))
        d.rectangle([*q(-W, -L), *q(W, L)], outline=(255, 0, 255), width=3); d.rectangle([*q(clear.bounds[0], clear.bounds[1]), *q(clear.bounds[2], clear.bounds[3])], outline=(255, 255, 0), width=2)
        for p, t in areas:
            if t.get('sport') == 'equestrian' or t.get('leisure') == 'horse_riding':
                for g in ([p] if p.geom_type == 'Polygon' else p.geoms): d.line([q(*c) for c in g.exterior.coords], fill=(255, 0, 0), width=2)
            if kind_of(t, 100) == 'stand' and (t.get('building') or t.get('leisure') == 'bleachers'):
                for g in ([p] if p.geom_type == 'Polygon' else p.geoms): d.line([q(*c) for c in g.exterior.coords], fill=(0, 0, 255), width=3)
        im.crop([PIX // 4, PIX // 4, PIX * 3 // 4, PIX * 3 // 4]).save(f'{plan}/{name}.png'); im.resize((1024, 1024), 3).save(f'{plan}/{name}-all.png')


if __name__ == '__main__':
    args = sys.argv[1:]; plan = None
    if '--plan' in args: i = args.index('--plan'); plan = args[i + 1]; del args[i:i + 2]
    src, tiles, out, *names = args
    for n in names or SITES: survey(src, tiles, out, n, plan)

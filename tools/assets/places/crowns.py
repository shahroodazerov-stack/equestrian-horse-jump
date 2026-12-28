#!/usr/bin/env python3
"""Where the crowns of a wood stand that the map only knows as a name: crowns.py PLACE

Reads the aerial picture of the country (IGN France BD ORTHO, Licence Ouverte 2.0; Direção-Geral do Território
Ortos2018, no conditions; IGN España PNOA, CC BY 4.0) in the frame of the ring and writes
crowns/PLACE.json: x, z, height in metres and kind, nearest first. survey.py plants them. Nothing of the picture
itself is kept."""
import concurrent.futures as cf, io, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sites import SITES
HALF = 1010.; STEP = .8
# Darker than so much (of 255) and not blue is a crown of pines. Reeds, vines and lawns are lighter, the deep sea is bluer.
WOOD = dict(ramatuelle=dict(dark=62., blue=9., tall=(9.5, 13.), kind=6, keep=lambda x, z: z > -.24 * x - 262 and not (-30 < x < 37 and -142 < z < 112)),
    # The park round the ring of Cascais: stone pines, Monterey cypress and broad trees among them.
    cascais=dict(source='dgt', dark=66., blue=6., grain=9., tall=(8., 15.), gap=1.05, kind={0: .42, 1: .30, 6: .18, 5: .10}, keep=lambda x, z: not (-62 < x < 56 and -42 < z < 50) and not (-36 < x < 36 and -59 < z < 62)))

WMS = dict(dgt='https://cartografia.dgterritorio.gov.pt/wms/ortos2018?LAYERS=Ortos2018-RGB', pnoa='https://www.ign.es/wms-inspire/pnoa-ma?LAYERS=OI.OrthoimageCoverage')

def turned(a, lat, lon, bearing, at):
    q = np.arange(-HALF, HALF, STEP); X, Z = np.meshgrid(q, q); b = math.radians(bearing); e = X * math.cos(b) - Z * math.sin(b); no = -X * math.sin(b) - Z * math.cos(b)
    return q, np.dstack([map_coordinates(a[..., i], at(e, no), order=1, mode='nearest') for i in range(3)])

def sheet(base, lat, lon, bearing):
    """A picture service that cuts what one asks for, in four quarters."""
    R = HALF * 1.42; dy = R / 111320; dx = dy / math.cos(math.radians(lat)); px = int(R / STEP); im = Image.new('RGB', (2 * px, 2 * px))
    for i in (0, 1):
        for j in (0, 1):
            u = f'{base}&SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&STYLES=&SRS=EPSG:4326&BBOX={lon + (i - 1) * dx},{lat - j * dy},{lon + i * dx},{lat + (1 - j) * dy}&WIDTH={px}&HEIGHT={px}&FORMAT=image/jpeg'
            im.paste(Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=60).read())).convert('RGB'), (i * px, j * px))
    return turned(np.asarray(im).astype('f4'), lat, lon, bearing, lambda e, no: [px - no * px / R, px + e * px / R])

def picture(lat, lon, bearing, z=17):
    n = 2 ** z; res = 40075016.7 * math.cos(math.radians(lat)) / n / 256; fx = (lon + 180) / 360 * n * 256; fy = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n * 256
    reach = HALF * 1.42 / res; x0, x1, y0, y1 = (int((f + s * reach) // 256) for f in (fx, fy) for s in (-1, 1)); im = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256))
    def one(q):
        u = f'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={q[1]}&TILECOL={q[0]}&FORMAT=image/jpeg'
        try: return q, Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=40).read())).convert('RGB')
        except Exception as e: print(q, e); return q, None
    with cf.ThreadPoolExecutor(4) as pool:
        for (x, y), t in pool.map(one, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
            if t: im.paste(t, ((x - x0) * 256, (y - y0) * 256))
    return turned(np.asarray(im).astype('f4'), lat, lon, bearing, lambda e, no: [fy - y0 * 256 - no / res, fx - x0 * 256 + e / res])

def main(name):
    s = WOOD[name]; q, a = sheet(WMS[s['source']], *SITES[name]['at']) if 'source' in s else picture(*SITES[name]['at']); Y = a @ np.array([.3, .6, .1]); soft = gaussian_filter(Y, 2.4 / STEP); blue = gaussian_filter(a[..., 2] - a[..., 1], 2.4 / STEP)
    grain = np.sqrt(np.maximum(gaussian_filter(Y ** 2, 2.8 / STEP) - gaussian_filter(Y, 2.8 / STEP) ** 2, 0))      # a lawn is smooth, a crown is not
    wood = (soft < s['dark']) & (blue < s['blue']) & (grain > s.get('grain', 0)); crown = gaussian_filter(Y, 1.5 / STEP); top = (crown == maximum_filter(crown, int(6.4 / STEP) | 1)) & wood; r = np.random.default_rng(28); out = []
    taken = {}
    def put(x, z, gap):
        k = (int(x // 4), int(z // 4))
        gap *= s.get('gap', 1.)
        if any(math.hypot(x - u, z - v) < gap for i in (-2, -1, 0, 1, 2) for j in (-2, -1, 0, 1, 2) for u, v in taken.get((k[0] + i, k[1] + j), ())): return
        if not s['keep'](x, z): return
        taken.setdefault(k, []).append((x, z)); lo, hi = s['tall']; out.append([round(x, 1), round(z, 1), round(lo + (hi - lo) * r.random(), 1), int(s['kind']) if np.isscalar(s['kind']) else int(r.choice(list(s['kind']), p=list(s['kind'].values())))])
    for j, i in zip(*np.nonzero(top)): put(q[i], q[j], 5.2)
    n = len(out)
    # Where the wood is one dark mass no single top shows: fill it evenly.
    for z in np.arange(-HALF, HALF, 7.5):
        for x in np.arange(-HALF, HALF, 7.5):
            u, v = x + r.uniform(0, 5), z + r.uniform(0, 5); i, j = int((u + HALF) / STEP), int((v + HALF) / STEP)
            if i < len(q) and j < len(q) and wood[j, i]: put(u, v, 6.6)
    out.sort(key=lambda t: math.hypot(t[0], t[1])); p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crowns', name + '.json')
    open(p, 'w').write('[' + ',\n'.join(json.dumps(t, separators=(',', ':')) for t in out) + ']\n'); print(name, len(out), 'crowns,', n, 'seen one by one', os.path.getsize(p) // 1024, 'KB')
    if len(sys.argv) > 2:
        im = Image.fromarray(a.astype('u1')); from PIL import ImageDraw; d = ImageDraw.Draw(im)
        for x, z, h, k in out: u, v = (x + HALF) / STEP, (z + HALF) / STEP; d.ellipse([u - 2, v - 2, u + 2, v + 2], fill=(255, 60, 60))
        im.save(sys.argv[2], quality=88)

main(sys.argv[1])

"""Give a surveyed show ground another hour of the day.

The survey writes down where the sun stands, which walls it reaches and how
the shade lies on the ground. This works all three out again from the finished
files, without the map data. python3 -I resun.py ROOT NAME AZIMUTH HEIGHT ..."""
import json, math, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

M = 1024
def resun(root, name, az, el):
    path = f'{root}/public/places/{name}'; d_ = json.load(open(path + '.json')); half, grid = d_['half'], d_['grid']; q = M / (2 * half)
    book = json.load(open(f'{root}/content/grounds.json')); bearing = book[name]['bearing']; t = math.radians(az - bearing); sx, sz, slope = math.sin(t), -math.cos(t), math.tan(math.radians(el))
    H = np.array(d_['relief'], 'f4').reshape(grid, grid) / 10
    tall = Image.new('F', (M, M), 0.); d = ImageDraw.Draw(tall)
    for b in sorted(d_['buildings'], key=lambda b: b['h']): d.polygon([((b['p'][i] + half) * q, (b['p'][i + 1] + half) * q) for i in range(0, len(b['p']), 2)], fill=float(b['h'] * (.82 if b['r'] else 1)))
    crowns = Image.new('F', (M, M), 0.); d = ImageDraw.Draw(crowns); v = d_['trees']
    for x, _, z, h, k in sorted((v[i:i + 5] for i in range(0, len(v), 5)), key=lambda t: t[3]):
        if k != 3: c = h * (.20 if k in (1, 2) else .34); d.ellipse([(x - c + half) * q, (z - c + half) * q, (x + c + half) * q, (z + c + half) * q], fill=float(h * .82))
    walls, crowns = np.asarray(tall).copy(), np.asarray(crowns).copy(); top = np.maximum(walls, crowns)
    yy, xx = np.mgrid[0:M, 0:M].astype('f4'); g = map_coordinates(H, [yy / (M - 1) * (grid - 1), xx / (M - 1) * (grid - 1)], order=1).astype('f4'); lit = np.ones((M, M), 'f4')
    for r in np.arange(1.5, 210 if el < 25 else 150, 1.1):
        i, j = (yy + sz * r * q).astype(int).clip(0, M - 1), (xx + sx * r * q).astype(int).clip(0, M - 1); rise = r * slope; there = g[i, j] - g; crown = crowns[i, j]
        lit = np.minimum(lit, np.where(walls[i, j] + there > rise, 0, np.where((crown + there > rise) & (crown * .25 + there < rise), .16, 1)))
    old = np.asarray(Image.open(path + '-shade.webp').convert('RGB')).copy(); old[..., 0] = (gaussian_filter(lit, .7) * 255 + .5).clip(0, 255)
    Image.fromarray(old).save(path + '-shade.webp', quality=88, method=6)
    def screen(x, z, y0):
        r = np.arange(2.5, 150, 1.6); i, j = ((z + sz * r + half) * q).astype(int), ((x + sx * r + half) * q).astype(int); k = (i >= 0) & (i < M) & (j >= 0) & (j < M); i, j, r = i[k], j[k], r[k]
        return max(0., float((top[i, j] + g[i, j] - r * slope).max(initial=0.)) - y0)
    for b in d_['buildings']:
        if 's' not in b: continue
        c = np.array(b['p']).reshape(-1, 2); e = np.roll(c, -1, 0) - np.roll(c, 1, 0); o = np.stack([-e[:, 1], e[:, 0]], 1) / np.maximum(np.hypot(e[:, 0], e[:, 1]), 1e-3)[:, None]
        area = np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1]); o *= -1 if area > 0 else 1
        b['s'] = [int(min(999, screen(*(c[i] + o[i] * 1.4), b['y']) * 10)) for i in range(len(c))]
    e = math.radians(el); d_['sun'] = book[name]['sun'] = [round(sx * math.cos(e), 4), round(math.sin(e), 4), round(sz * math.cos(e), 4)]
    json.dump(d_, open(path + '.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    open(f'{root}/content/grounds.json', 'w').write('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v)}' for k, v in sorted(book.items())) + '\n}\n')
    p = f'{root}/tools/assets/places/sites.py'; s = open(p).read(); s, n = re.subn(rf'(\n    {name}=dict\(.*?sun=)\(\d+, \d+\)', rf'\g<1>({az}, {el})', s, count=1, flags=re.S); assert n == 1, name; open(p, 'w').write(s)
    print(name, d_['sun'], 'lit %.2f' % lit[448:576, 448:576].mean(), flush=True)

if __name__ == '__main__':
    a = sys.argv[2:]
    for i in range(0, len(a), 3): resun(sys.argv[1], a[i], int(a[i + 1]), int(a[i + 2]))

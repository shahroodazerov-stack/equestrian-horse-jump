"""Slide the survey of a show ground under its ring.

    python3 -I slide.py PUBLIC/places NAME DX DZ [NAME DX DZ ...]

A ring in its real size does not lie round the middle of the map: its gate side stays on z = 60, so a
long ring reaches further up. This moves the whole survey by DX, DZ metres, in the frame of the game
(x to the right, z towards the gate): heights, houses, trees, water, marks and both pictures of the
ground. What comes in at the edge repeats the last metre. The place itself (content/grounds.json) moves
with it, so that a later survey starts from there. Run once for a place and commit the result.
"""
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, shift

root = sys.argv[1]; jobs = sys.argv[2:]
for name, dx, dz in zip(jobs[::3], map(float, jobs[1::3]), map(float, jobs[2::3])):
    path = f'{root}/{name}.json'; d = json.load(open(path)); half = d['half']; n = d['grid']
    pairs = lambda p: [round(v + (dz if i % 2 else dx), 1) for i, v in enumerate(p)]
    step = 2 * half / (n - 1); g = np.array(d['relief'], float).reshape(n, n); j, i = np.mgrid[:n, :n].astype(float)
    d['relief'] = [int(v) for v in np.rint(map_coordinates(g, [j - dz / step, i - dx / step], order=1, mode='nearest')).ravel()]
    for b in d['buildings'] + d['far']: b['p'] = pairs(b['p'])
    d['water']['v'] = pairs(d['water']['v'])
    t = d['trees']; d['trees'] = [round(v + (dx if i % 5 == 0 else dz if i % 5 == 2 else 0), 1) if i % 5 in (0, 2) else v for i, v in enumerate(t)]
    for m in d.get('marks') or []: m['x'] = round(m['x'] + dx, 1); m['z'] = round(m['z'] + dz, 1)
    json.dump(d, open(path, 'w'), separators=(',', ':'), ensure_ascii=False)
    for part, q in (('', 90), ('-shade', 94)):
        file = f'{root}/{name}{part}.webp'; a = np.asarray(Image.open(file).convert('RGB')).astype(float); k = a.shape[0] / (2 * half)
        Image.fromarray(np.dstack([shift(a[..., c], (dz * k, dx * k), order=1, mode='nearest') for c in range(3)]).round().clip(0, 255).astype('u1')).save(file, quality=q, method=6)
    p = f'{root}/../../content/grounds.json'; book = json.load(open(p)); w = book[name]; a = math.radians(w['bearing'])
    # Up the ring is -z along the bearing, x lies to its right. The old middle is now at dx, dz: the new one lies the other way.
    e, m = -(dx * math.cos(a) + -dz * math.sin(a)), -(-dz * math.cos(a) - dx * math.sin(a))
    w['lat'] = round(w['lat'] + m / 111320, 6); w['lon'] = round(w['lon'] + e / (111320 * math.cos(math.radians(w['lat']))), 6)
    open(p, 'w').write('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v)}' for k, v in sorted(book.items())) + '\n}\n')
    print(name, 'slid by', dx, dz, 'm, middle now', w['lat'], w['lon'], {f: os.path.getsize(f'{root}/{name}{f}') for f in ('.json', '.webp', '-shade.webp')})

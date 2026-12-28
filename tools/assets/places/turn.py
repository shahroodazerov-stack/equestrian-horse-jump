"""Turn the survey of a show ground half round under its ring.

    python3 -I turn.py PUBLIC NAME [NAME ...]

In the game the riders always come in at the near end, z = 60. Where the real entrance is at the other
end of the survey, the place has to face the other way: this turns heights, houses, trees, water, the
two pictures of the ground, the hills of the horizon and the bearing by a hundred and eighty degrees.
Run once for a place, before slide.py, and commit the result.
"""
import json, sys
import numpy as np
from PIL import Image

root = sys.argv[1]
for name in sys.argv[2:]:
    path = f'{root}/places/{name}.json'; d = json.load(open(path)); n = d['grid']
    away = lambda p: [-v or 0 for v in p]
    d['relief'] = [int(v) for v in np.array(d['relief']).reshape(n, n)[::-1, ::-1].ravel()]
    for b in d['buildings'] + d['far']: b['p'] = away(b['p'])
    d['water']['v'] = away(d['water']['v']); d['sun'] = [-d['sun'][0], d['sun'][1], -d['sun'][2]]
    d['trees'] = [-v or 0 if i % 5 in (0, 2) else v for i, v in enumerate(d['trees'])]
    for m in d.get('marks') or []:
        m['x'] = -m['x']; m['z'] = -m['z']
    if d.get('clear'): d['clear'] = [d['clear'][k] for k in (2, 3, 0, 1)]
    json.dump(d, open(path, 'w'), separators=(',', ':'), ensure_ascii=False)
    for part, q in (('', 90), ('-shade', 94)):
        file = f'{root}/places/{name}{part}.webp'; Image.open(file).convert('RGB').rotate(180).save(file, quality=q, method=6)
    # The horizon is a full turn cut in two and stacked: half round is one half in the place of the other.
    # In its second picture red and green are the slope towards x and z.
    for part in ('', '-form'):
        file = f'{root}/land/{name}{part}.webp'; a = np.asarray(Image.open(file)).copy(); h = a.shape[0] // 2; a = np.concatenate([a[h:], a[:h]])
        if part: a[..., :2] = 255 - a[..., :2]
        Image.fromarray(a).save(file, quality=84 if part else 80, method=6)
    p = f'{root}/../content/grounds.json'; book = json.load(open(p)); w = book[name]; w['bearing'] = (w['bearing'] + 180) % 360; w['sun'] = d['sun']
    open(p, 'w').write('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v)}' for k, v in sorted(book.items())) + '\n}\n')
    print(name, 'turned, up the ring is now', w['bearing'], 'degrees')

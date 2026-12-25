"""Make some pieces of a finished rider again, and leave the rest as it is.

    python3 -I refit.py DATA WHICH WORK OUT PIECES

PIECES: boots (with sole, spur and iron). WORK holds what cloth.py and dress.py wrote: the cloth and
partsN.pkl, which this script brings up to date. A whole rider takes twenty minutes, a pair of boots
five seconds. After it: thin.mjs as docs/assets.md has it, lite.mjs, part.mjs with SUIT=1.
"""
import json, os, pickle, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dress
from dress import K, Outfit

on = lambda b, *bones: b['w'][:, [K[n] for n in bones]].sum() > .5 * len(b['w'])


def boots(o):
    foot = lambda b: on(b, 'FootL', 'FootR')
    for m in ('steel', 'iron', 'sole', 'strap'):
        o.parts[m] = [b for b in o.parts[m] if not foot(b)]
    o.parts['boot'] = []; had = {id(b) for a in o.parts.values() for b in a}; o.boots()
    return [b for a in o.parts.values() for b in a if id(b) not in had]


if __name__ == '__main__':
    data, which, work, out, pieces = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5:]
    o = Outfit(data, which, work); o.frames(); path = f'{work}/parts{which}.pkl'
    with open(path, 'rb') as f:
        kept = pickle.load(f)
    o.parts = kept['parts']; o.F.fit = kept['fit']; new = []
    for p in pieces:
        new += dict(boots=boots)[p](o)
    o.shade(new); kept['fit'] = o.F.fit
    with open(path, 'wb') as f:
        pickle.dump(kept, f)
    # How the tails hang was measured when the coat was made, and stands in the file of the clothes.
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/rider', o.F.spec['name'] + '-suit.glb'), 'rb') as f:
        f.read(12); tails = json.loads(f.read(struct.unpack('<I4s', f.read(8))[0]))['extras'].get('tails')
    if tails:
        o.tailed = tails
    o.write(out)

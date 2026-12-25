"""Bend the hands of finished riders anew: after a change in gloves.py, in five seconds a rider and nothing else.

    python3 tools/assets/people/fists.py DATA public/rider elena marcus ...

Writes NAME-hands.bin with its fingers (fingers.py) and lays the soft fist into the gloves of NAME-suit.glb. The
number of points and their pattern have to be as before. Whole riders come from dress.py.
"""
import json, struct, sys
import numpy as np
import dress, figure, fingers, gloves

figure.wear = lambda h, name: None                             # the scan of the head has no part in a hand


def hands_of(lib, name):
    F = figure.Figure(lib, [r['name'] for r in figure.RIDERS].index(name)); return gloves.pair(F, dress.FISTS[name])[1]


def lay(path, hands):
    """The soft fist, for everything that draws the gloves without their states."""
    P, N = np.concatenate([h['p'][3] for h in hands]), np.concatenate([h['n'][3] for h in hands]); f = bytearray(open(path, 'rb').read()); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n])
    A = next(p for m in j['meshes'] for p in m['primitives'] if p['extras']['part'] == 'hide')['attributes']
    def at(name, kind, k):
        a = j['accessors'][A[name]]; v = j['bufferViews'][a['bufferView']]; step = v.get('byteStride') or np.dtype(kind).itemsize * k
        return np.ndarray((a['count'], k), kind, f, 28 + n + v.get('byteOffset', 0) + a.get('byteOffset', 0), (step, np.dtype(kind).itemsize)), a
    (p, box), (q, _), (own, _), (tint, _) = at('POSITION', '<f4', 3), at('NORMAL', 'i1', 3), at('_REST', '<i2', 3), at('COLOR_0', 'u1', 4)
    # An index of a glove is written in its place at rest, and its last colour is below a half (web/people/hands.ts).
    glove = tint[:, 3] < 128; i = own[glove, 0].astype(int); far = np.linalg.norm(P[i] - p[glove], axis=1); print('   moved by', (far.max() * 1000).round(1), 'mm, half of the points less than', (np.median(far) * 1000).round(2)); assert np.median(far) < .0005, 'these are other points'
    p[glove] = P[i]; q[glove] = np.round(N[i] * 127); lo, hi = p.min(0), p.max(0); assert (lo >= np.array(box['min']) - 1e-3).all() and (hi <= np.array(box['max']) + 1e-3).all(), 'the box of the gloves has changed'
    open(path, 'wb').write(f)


if __name__ == '__main__':
    from human import Library
    data, where, names = sys.argv[1], sys.argv[2], sys.argv[3:]; lib = Library(data + '/mpfb/data', data + '/sys')
    for name in names:
        hands = hands_of(lib, name); path = f'{where}/{name}-hands.bin'; gloves.store(path, hands); lay(f'{where}/{name}-suit.glb', hands); fingers.write(where, name)

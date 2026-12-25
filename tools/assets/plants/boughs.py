"""Which boughs a built tree keeps for a lens that stands further away than its crown is wide.

The thickest come first, whole: a bough that is cut off in the middle ends like a sawn log. One that no longer fits gives
way to the next that does. grow.py asks `first` when it builds a tree.

    python3 -I tools/assets/plants/boughs.py public/trees/near      puts the boughs of finished files in that order
"""
import json, sys
import numpy as np

# Trees with a full crown of sprays have less room for wood: see the sum in tests/near-trees.ts.
room = lambda sprays: 5076 if sprays > 4500 else 6300


def first(F, most):
    """The triangles in their new order, and how many of them are the thick boughs."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    F = F.astype(int); n = F.max() + 1; m = len(F)
    _, of = connected_components(coo_matrix((np.ones(2 * m), (np.r_[F[:, 0], F[:, 0]], np.r_[F[:, 1], F[:, 2]])), (n, n)), False); of = of[F[:, 0]]
    cut = np.r_[0, np.nonzero(np.diff(of))[0] + 1, m]; near, far, used = [], [], 0
    for a, b in zip(cut[:-1], cut[1:]):
        if used + b - a <= most: used += b - a; near.append(np.arange(a, b))
        else: far.append(np.arange(a, b))
    return np.concatenate(near + far), int(used)


if __name__ == '__main__':
    root = sys.argv[1]; book = json.load(open(root + '/near.json')); done = {}
    for name, i in book.items():
        if not i.get('base'): continue
        file = i['file']
        if file not in done:
            p = f'{root}/{file}.bin'; raw = bytearray(open(p, 'rb').read()); kind = '<u4' if i['wide'] else '<u2'; at = i['at'][5]
            F = np.frombuffer(bytes(raw), kind, 3 * i['faces'], at).reshape(-1, 3); order, base = first(F, room(i['sprays'])); G = F[order].astype(kind).tobytes(); raw[at:at + len(G)] = G; open(p, 'wb').write(raw); done[file] = base; print(file, i['base'], '->', base)
        i['base'] = done[file]
    json.dump(book, open(root + '/near.json', 'w'), separators=(',', ':'))

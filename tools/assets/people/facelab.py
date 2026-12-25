"""Look at the three faces in clay before anything is built.

    python3 -I facelab.py DATA OUT.png [--plain]

Front, three-quarter and profile of each rider, lit by one window. --plain
leaves out the features in figure.py, for a comparison.
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from human import Human, Library, normals, triangles
from figure import RIDERS, throat


def clay(v, f, tone, eye, at, up=(0, 1, 0), size=420, wide=.27, key=(.55, .45, .7)):
    """An orthographic picture with one soft lamp, sky light and its shadows."""
    import trimesh
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    n = normals(v, f); ray = RayMeshIntersector(trimesh.Trimesh(v, f, process=False)); unit = lambda a: a / np.linalg.norm(a, axis=-1, keepdims=True)
    d = unit(np.subtract(at, eye)); x = unit(np.cross(d, up)); y = np.cross(x, d); s = (np.arange(size) + .5) / size - .5
    X, Y = np.meshgrid(s * wide, -s * wide); o = np.asarray(eye) + X[..., None] * x + Y[..., None] * y; o = o.reshape(-1, 3)
    loc, i, t = ray.intersects_location(o, np.tile(d, (len(o), 1)), multiple_hits=False)
    img = np.full((size * size, 3), .16)
    a, b, c = (v[f[t, k]] for k in range(3)); A = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    w = np.stack([np.linalg.norm(np.cross(b - loc, c - loc), axis=1), np.linalg.norm(np.cross(c - loc, a - loc), axis=1), np.linalg.norm(np.cross(a - loc, b - loc), axis=1)], 1) / A[:, None]
    N = unit((n[f[t]] * w[..., None]).sum(1)); C = (tone[f[t]] * w[..., None]).sum(1); lit = np.zeros(len(loc)); sky = np.zeros(len(loc)); rng = np.random.default_rng(1)
    k = unit(np.asarray(key) @ np.stack([x, y, -d]))
    for q in range(5):
        L = unit(k + rng.normal(0, .10, 3)); hit = ray.intersects_any(loc + N * .0006, np.tile(L, (len(loc), 1))); lit += np.maximum(N @ L, 0) * ~hit / 5
    for q in range(14):
        L = unit(N + unit(rng.normal(size=(len(loc), 3)))); hit = ray.intersects_any(loc + N * .0006, L); sky += (.6 + .4 * L[:, 1]) * ~hit / 14
    H = unit(k - d); gloss = np.maximum(N @ H, 0) ** 40 * .10 * (lit > .01)
    img[i] = C * (1.15 * lit[:, None] + .42 * sky[:, None]) + gloss[:, None]
    return (np.clip(img, 0, 1) ** (1 / 2.2) * 255).astype('u1').reshape(size, size, 3)


def head(lib, spec, data, plain=False):
    import trimesh
    h = Human(lib, **spec['body'], more=() if plain else spec.get('face', ())); h.v = h.v + throat(h, spec.get('apple', 0.))
    f = triangles(lib.faces[lib.group == 'body']); E = (h.joint('joint-l-eye') + h.joint('joint-r-eye')) / 2
    f = f[(h.v[f, 1] > E[1] - .26).all(1)]; k, i = np.unique(f, return_inverse=True); v, f = h.v[k] - E, i.reshape(f.shape)
    v, f = trimesh.remesh.subdivide_loop(v, f, 1)
    tone = np.tile([.50, .36, .29], (len(v), 1))
    a = h.fit(data + '/sys/eyes/high-poly'); e = a['v'] - E; g = triangles(a['f'])
    white = np.tile([.62, .60, .58], (len(e), 1))
    for s in (-1, 1):
        m = np.sign(e[:, 2]) == s; c = (e[m].max(0) + e[m].min(0)) / 2; r = np.hypot(e[:, 1] - c[1], e[:, 2] - c[2]); white[m & (r < .0062) & (e[:, 0] > c[0])] = [.12, .08, .05]
    return np.vstack([v, e]), np.vstack([f, g + len(v)]), np.vstack([tone, white]), h, E


if __name__ == '__main__':
    from PIL import Image
    data, out = sys.argv[1:3]; plain = '--plain' in sys.argv; which = [int(a) for a in sys.argv[3:] if a.isdigit()] or [0, 1, 2]
    lib = Library(data + '/mpfb/data', data); rows = []
    for w in which:
        v, f, t, *_ = head(lib, RIDERS[w], data, plain); at = np.array([0, -.045, 0])
        rows.append(np.hstack([clay(v, f, t, at + np.array(d) * .6, at) for d in ((1, .02, 0), (.72, .02, .69), (.72, .02, -.69), (0, .02, 1))]))
    Image.fromarray(np.vstack(rows)).save(out)

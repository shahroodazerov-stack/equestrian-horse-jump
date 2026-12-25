"""Make some pieces of a finished rider again, and leave the rest as it is.

    python3 -I refit.py DATA WHICH WORK OUT PIECES

PIECES: boots (with sole, spur and iron), coat (its hems round the cuffs of the shirt, and the
small crumples of the cloth pressed out), front (closed below the top button, new lapels, see front.py),
shirt (what the coat covers goes, and the rest goes with the coat), stand (the collar of the jacket
for home), vest (the body protector, over the finished coat), jersey (the sleeves for the country, see jersey.py), tails (the back of the dressage coat, see tailcoat.py).
Coat, front, shirt, stand, vest, jersey and tails once each and in this order. WORK holds what cloth.py and dress.py wrote: the cloth and
partsN.pkl, which this script brings up to date. A whole rider takes twenty minutes, a pair of boots
five seconds. After it: thin.mjs as docs/assets.md has it, lite.mjs, part.mjs with SUIT=1.
"""
import json, os, pickle, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dress
from dress import K, Outfit
from front import front, stand
from jersey import jersey
from tailcoat import tails

on = lambda b, *bones: b['w'][:, [K[n] for n in bones]].sum() > .5 * len(b['w'])


def boots(o):
    foot = lambda b: on(b, 'FootL', 'FootR')
    for m in ('steel', 'iron', 'sole', 'strap'):
        o.parts[m] = [b for b in o.parts[m] if not foot(b)]
    o.parts['boot'] = []; had = {id(b) for a in o.parts.values() for b in a}; o.boots()
    return [b for a in o.parts.values() for b in a if id(b) not in had]


def coat(o):
    """The simulation leaves small crumples that no iron would leave, and a hem that sinks into the cuff."""
    import scipy.sparse as sp
    from human import normals
    fit, wool, linen = o.F.fit, o.parts['wool'], o.parts['linen']
    for b in wool:
        p, f = b['p'].copy(), b['f']; n = len(p); same, inv = np.unique(np.round(p, 6), axis=0, return_inverse=True); inv = inv.ravel(); g = inv[f]; m = len(same)
        e = np.sort(np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True)
        if n > 5000:                                           # the coat itself: smoothed without shrinking, its edges stay
            A = sp.coo_matrix((np.ones(2 * len(u)), (np.r_[u[:, 0], u[:, 1]], np.r_[u[:, 1], u[:, 0]])), shape=(m, m)).tocsr(); A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
            free = np.ones(m); free[np.unique(u[c == 1])] = 0
            for _ in range(2):
                free = np.minimum(free, A @ free)
            q = same.copy()
            for i in range(28):
                q += (.55, -.57)[i % 2] * free[:, None] * (A @ q - q)
            down = np.zeros(m); down[inv] = (b['c'][:, 1] - .2) * .8 - fit['upper']; crook = free * np.exp(-(down / .050) ** 2)
            for i in range(160):
                q += (.60, -.603)[i % 2] * crook[:, None] * (A @ q - q)
            p += np.maximum(.8, crook[inv])[:, None] * (q - same)[inv]
            # How far down the sleeve a point is was read from the folded cloth, layer by layer. Now it runs evenly.
            way = np.zeros(m); way[inv] = b['c'][:, 1]; way0 = way.copy()
            for i in range(80):
                way += np.minimum(1, 1.6 * crook) * (A @ way - way)
            b['c'][:, 1] += (way - way0)[inv]
        if n > 5000:                                           # in the crook the cloth is folded, and two layers there belonged to two bones
            down = (b['c'][:, 1] - .2) * .8 - fit['upper']; step = lambda u, v: (lambda t: t * t * (3 - 2 * t))(np.clip((down - u) / (v - u), 0, 1))
            for S in 'LR':
                j = [K[x + S] for x in ('Arm', 'Elbow', 'Fore')]; mine = b['w'][:, j].sum(1); at = (mine > .5) & (down > -.085) & (down < .08)
                up, fore = 1 - step(-.075, .005), step(-.010, .070); b['w'][at[:, None] & np.isin(np.arange(b['w'].shape[1]), j)] = (np.stack([up, 1 - up - fore, fore], 1) * mine[:, None])[at].ravel()
        for S in 'LR':
            w, el = np.array(fit['wrist' + S]), np.array(fit['elbow' + S]); d = (el - w) / np.linalg.norm(el - w); x = np.cross(d, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(d, x)
            def round_(v):
                r = v - w; return r @ d, np.arctan2(r @ y, r @ x), np.hypot(r @ x, r @ y)
            cuff = [round_(q['p']) for q in linen if len(q['p']) == 576 and abs(round_(q['p'])[0]).max() < .08 and round_(q['p'])[2].max() < .06]
            if not cuff:
                continue
            _, ca, cr = cuff[0]; bins = np.array([cr[np.abs(np.angle(np.exp(1j * (ca - t)))) < .22].max() for t in np.linspace(-np.pi, np.pi, 33)])
            h, a, r = round_(p); near = (h > -.02) & (h < .075) & (r < .07); want = np.interp(a, np.linspace(-np.pi, np.pi, 33), bins) + (.0030 if n > 5000 else .0016)
            t = np.clip((h - .050) / .025, 0, 1); k = np.where(near, 1 - t * t * (3 - 2 * t), 0); r2 = .5 * (r + want + np.sqrt((r - want) ** 2 + 1.5e-6)); add = k * (r2 - r)
            p += add[:, None] * (np.cos(a)[:, None] * x + np.sin(a)[:, None] * y)
        if np.abs(p - b['p']).max() > 1e-6:
            q = np.zeros((m, 3)); q[inv] = p; k = normals(q, g)[inv]; k *= np.where((k * b['n']).sum(1) < 0, -1, 1)[:, None]; b['p'], b['n'] = p, k
    return []                                                  # the shade it was given when it was made still holds


def shirt(o):
    """Of the shirt only what a V of the coat shows stays. The hem of that goes with the coat, not with the neck."""
    from scipy.spatial import cKDTree
    from tailor import Surface
    coat = o.parts['wool'][0]; over = Surface(coat['p'], coat['f'])
    linen = sorted(o.parts['linen'], key=lambda b: -len(b['p'])); body, band = linen[:2]; axis = np.subtract(o.F.fit['skull'], o.F.fit['neck']); axis = axis / np.linalg.norm(axis)
    foot = np.array(o.F.fit['neck']); rise = (band['p'] - foot) @ axis; ring = np.arange(len(rise)) % 96; rise = np.array([rise[ring == k].max() for k in range(96)])[ring] - rise
    for b in [body]:
        p, f = b['p'], b['f']; c, n, d, i, u = over.near(p); side = np.linalg.norm(p - c - d[:, None] * n, axis=1)
        hid = (side < .004) & (d < .012) & (np.abs(d) < .05)
        # Between the edge of the coat and the fold of its collar only the collar covers the shirt.
        fold = o.parts['collar'][0]['p'].reshape(-1, 72, 3)[4]; r_ = p - fold[cKDTree(fold).query(p)[1]]
        flap = ~hid & (r_ @ np.array(axis) < -.004) & (np.linalg.norm(r_, axis=1) < .045)
        hid |= flap; d = np.where(flap, -.0015, d); n = np.where(flap[:, None], b['n'], n)
        deep = cKDTree(p[~hid]).query(p)[0] * hid; t = np.clip(deep / .014, 0, 1)
        t = t * t * (3 - 2 * t)
        b['w'] = b['w'] * (1 - t)[:, None] + over.mix(coat['w'], i, u) * t[:, None]
        far = -(.0015 + .0045 * t); b['p'] = p + n * (np.minimum(d, far) - d)[:, None] * t[:, None]
        # Its upper end stands inside the stand collar, and there it may never touch the outside.
        c, n, h, *_ = Surface(band['p'], band['f']).near(b['p']); at = np.abs(h) < .0025; b['p'] = np.where(at[:, None], b['p'] - n * .0012, b['p'])
        keep = ~((deep > .030) & (cKDTree(band['p']).query(p)[0] > .015))[f].all(1); left = np.unique(f[keep]); new = np.full(len(p), -1); new[left] = np.arange(len(left))
        for k, v in b.items():
            if getattr(v, 'shape', (0,))[0:1] == (len(p),):
                b[k] = v[left]
        b['f'] = new[f[keep]]; print('shirt', len(p), 'to', len(left), 'points')
    # The stand collar is sewn to the shirt: below it goes with it, and only its rim goes with the neck.
    sewn = Surface(body['p'], body['f']); i, u, _ = sewn.at(band['p']); h = np.clip((.038 - rise) / .032, 0, 1)
    h = (h * h * (3 - 2 * h))[:, None]; band['w'] = band['w'] * h + sewn.mix(body['w'], i, u) * (1 - h)
    w = band['w'].reshape(-1, 96, band['w'].shape[1])
    for _ in range(6):
        w = .5 * w + .25 * (np.roll(w, 1, 1) + np.roll(w, -1, 1))
    band['w'] = w.reshape(len(band['w']), -1)
    # The collar of the coat stands off it on all sides, also where the neck leans against it.
    b = o.parts['collar'][0]; q = b['p'].reshape(-1, 72, 3); c, n, d, *_ = Surface(band['p'], band['f']).near(b['p'])
    side = np.linalg.norm(b['p'] - c - d[:, None] * n, axis=1); need = np.where((side < .004) & (np.abs(d) < .02), np.clip(.0050 - d, 0, .012), 0).reshape(-1, 72)
    need = np.maximum.accumulate(need[::-1])[::-1]; need = np.maximum(need, need.max(0) * np.linspace(1, .0, len(need))[:, None])   # a whole strip of it moves, so it keeps its shape
    for _ in range(6):
        need = np.maximum(need, .5 * need + .25 * (np.pad(need, ((0, 0), (1, 0)))[:, :-1] + np.pad(need, ((0, 0), (0, 1)))[:, 1:]))
    out = q - foot; out = out - (out @ axis)[..., None] * axis; out /= np.linalg.norm(out, axis=-1, keepdims=True)
    b['p'] = (q + out * need[..., None]).reshape(-1, 3); print('collar out by', (need.max() * 1000).round(1), 'mm')
    # Its tips lie on the lapels and not half in them.
    q = b['p'].reshape(-1, 72, 3); flaps = np.vstack([k['p'] for k in o.parts['wool'] if len(k['p']) > 300 and .25 < k['c'][:, 3].mean() < .75 and k['r'][:, 1].min() > .4]); up = over.near(b['p'])[1]
    tree = cKDTree(flaps); need = np.zeros(len(b['p']))
    for k, near in enumerate(tree.query_ball_point(b['p'], .016)):
        v = flaps[near] - b['p'][k]; h = v @ up[k]; h = h[np.linalg.norm(v - h[:, None] * up[k], axis=1) < .0045]; need[k] = np.clip(h.max() + .0014, 0, .009) if len(h) else 0
    need = need.reshape(-1, 72) * np.clip((np.arange(len(q)) - 4) / 3, 0, 1)[:, None]
    for _ in range(8):
        s_ = np.pad(need, 1, mode='edge'); need = np.maximum(need, .25 * (s_[2:, 1:-1] + s_[:-2, 1:-1] + s_[1:-1, 2:] + s_[1:-1, :-2]))
    b['p'] = (q + up.reshape(q.shape) * need[..., None]).reshape(-1, 3); print('tips up by', (need.max() * 1000).round(1), 'mm')
    return []


def vest(o):
    from tailor import Surface
    b, z = o.parts['wool'][0], o.z; o.C = z['cut_C']; o.top, o.low, o.waist = (float(z['cut_' + k]) for k in ('top', 'low', 'waist'))
    o.coat_now, o.coat_R = Surface(b['p'], b['f']), b['r']; o.z = {**{k: z[k] for k in z}, 'jacket_f': b['f'], 'jacket_arm': (b['c'][:, 1] - .2) * .8}; o.parts['vest'] = []; o.vest(); o.z = z
    return []


if __name__ == '__main__':
    data, which, work, out, pieces = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5:]
    o = Outfit(data, which, work); o.frames(); path = f'{work}/parts{which}.pkl'
    with open(path, 'rb') as f:
        kept = pickle.load(f)
    o.parts = kept['parts']; o.F.fit = kept['fit']; new = []
    for p in pieces:
        new += dict(boots=boots, coat=coat, front=front, shirt=shirt, stand=stand, tails=tails, vest=vest, jersey=jersey)[p](o)
    o.shade(new); kept['fit'] = o.F.fit
    with open(path, 'wb') as f:
        pickle.dump(kept, f)
    # How the tails hang was measured when the coat was made, and stands in the file of the clothes.
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/rider', o.F.spec['name'] + '-suit.glb'), 'rb') as f:
        f.read(12); hang = json.loads(f.read(struct.unpack('<I4s', f.read(8))[0]))['extras'].get('tails')
    if hang and 'tails' not in pieces:
        o.tailed = hang
    o.write(out)

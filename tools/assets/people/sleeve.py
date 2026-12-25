"""The sleeve one looks down on from the saddle: from the hem to above the elbow, laid straight.

    python3 -I sleeve.py OUT.bin

A tube of cloth is longer than the arm in it. On the inside of a bent elbow that is a hand's
breadth, and the rest hangs where it can. Here the cloth finds its folds itself: threads that
do not stretch, a little stiffness, weight, and an arm that it lies on. Two states over the same
points, the elbow bent as at the halt and the arm reaching forward. The game moves between them
(web/costume/sleeve.ts). x runs from the wrist to the shoulder, y is up when the hand is upright.
"""
import sys
import numpy as np

GRIP, QUICK = .97, .20                               # how the cloth clings to the arm, and how soon it has its length
ROUND, ALONG, LONG, FORE = 72, 112, .44, .25           # points round the arm and along it, metres in all, and to the elbow
ease = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
ramp = lambda x, a, b: ease((x - a) / (b - a))
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)


def arm(x):
    """Half axes of what the cloth lies on, up and sideways: the cuff of the shirt, then flesh."""
    return np.interp(x, [-.02, .045, .055, .13, .20, .25, .31, .44], [.0305, .0300, .0275, .0365, .0425, .0440, .0465, .0540]), np.interp(x, [-.02, .045, .055, .13, .20, .25, .31, .44], [.0290, .0285, .0240, .0350, .0415, .0400, .0440, .0520])


def cut(x):
    """How the sleeve is cut: its radius."""
    return np.interp(x, [0, .04, .12, .22, .30, .44], [.0350, .0350, .0398, .0468, .0505, .0585])


def rest(state):
    """Length of the threads along the arm between two rows, in parts of the way they have."""
    h = (np.arange(ALONG - 1) + .5) / (ALONG - 1) * LONG; a = np.arange(ROUND) / ROUND * 2 * np.pi; H, A = np.meshgrid(h, a, indexing='ij')
    inner = (.5 + .5 * np.cos(A - .35)) ** 1.6                 # the crook of the elbow lies on top, a little to the body
    if state == 'bent':
        return 1 + .026 + .40 * inner * np.exp(-((H - FORE) / .050) ** 2) + .055 * np.exp(-((H - .040) / .030) ** 2) + .03 * np.exp(-((H - .13) / .05) ** 2)
    return 1 + .012 + .13 * inner * np.exp(-((H - FORE) / .055) ** 2) + .03 * np.exp(-((H - .04) / .03) ** 2)


def weave():
    """Pairs of points in groups in which no point comes twice, each with its stiffness."""
    i, j = np.meshgrid(np.arange(ALONG), np.arange(ROUND), indexing='ij'); at = lambda i, j: i * ROUND + j % ROUND; out = []
    def group(di, dj, soft, colour, n):
        for c in range(n):
            ok = (i + di < ALONG) & (colour(i, j) == c); out.append((at(i[ok], j[ok]), at(i[ok] + di, j[ok] + dj), soft, (di, dj), i[ok], j[ok]))
    group(1, 0, 0., lambda i, j: i % 2, 2); group(0, 1, 0., lambda i, j: j % 2, 2)
    group(1, 1, 2.5e-5, lambda i, j: i % 2, 2); group(1, -1, 2.5e-5, lambda i, j: i % 2, 2)
    for n, soft in ((2, 1.2e-4), (4, 1.5e-4)):
        group(n, 0, soft, lambda i, j: i // n % 2, 2); group(0, n, soft, lambda i, j: j // n % 2, 2)
    return out


def hang(P, state, was, steps, seed, turn, back):
    """Let it fall. turn: how far the upper end is turned against the hem, back: how far the hem is drawn up the arm."""
    rng = np.random.default_rng(seed); G = weave(); N = len(P); V = np.zeros_like(P); dt = 1 / 900; mass = .24 * (LONG / ALONG) * (.28 / ROUND); w = np.full(N, 1 / mass)
    now, then = rest(was), rest(state); step = LONG / (ALONG - 1); h0 = np.arange(ALONG) * step; r0 = cut(h0); top = np.arange((ALONG - 2) * ROUND, N); w[top] = 0
    chord = lambda n, r: 2 * r * np.sin(np.pi * n / ROUND); start = P[top].copy(); bump = rng.normal(size=(ALONG, ROUND, 3))
    for _ in range(14): bump = .25 * (np.roll(bump, 1, 1) + np.roll(bump, -1, 1) + np.vstack([bump[:1], bump[:-1]]) + np.vstack([bump[1:], bump[-1:]]))
    P = P + bump.reshape(-1, 3) / bump.std() * .0004
    sew = []
    for a, b, soft, (di, dj), i, j in G:
        sew.append((a, b, soft, di, dj, i, j))
    for s in range(steps):
        go = ease(s / (steps * QUICK)); L = now * (1 - go) + then * go; along = np.vstack([np.zeros((1, ROUND)), np.cumsum(L * step, 0)])
        g = np.array([0, -9.81, 0]) + (1 - ease(s / (steps * .75))) * 7 * np.array([2.5 * np.sin(s * .021), np.sin(s * .013), np.sin(s * .017)])
        a_ = turn * go; q = start.copy(); q[:, 1], q[:, 2] = start[:, 1] * np.cos(a_) - start[:, 2] * np.sin(a_), start[:, 1] * np.sin(a_) + start[:, 2] * np.cos(a_); P[top] = q
        free = w > 0; V[free] += g * dt; Q = P + V * dt * free[:, None]
        for a, b, soft, di, dj, i, j in sew:
            if dj == 0: d0 = along[i + di, j] - along[i, j]
            elif di == 0: d0 = chord(dj, r0[i])
            else: d0 = np.hypot(.5 * (along[i + 1, j] - along[i, j] + along[i + 1, (j + dj) % ROUND] - along[i, (j + dj) % ROUND]), chord(1, .5 * (r0[i] + r0[i + 1])))
            d = Q[b] - Q[a]; l = np.linalg.norm(d, axis=1); k = (l - d0) / np.maximum(l * (w[a] + w[b] + soft / dt ** 2 * (1 if soft else 0)), 1e-12); d *= k[:, None]; Q[a] += d * w[a][:, None]; Q[b] -= d * w[b][:, None]
        # The arm in it, and cloth on cloth does not slide by itself.
        ry, rz = arm(Q[:, 0]); e = np.sqrt((Q[:, 1] / ry) ** 2 + (Q[:, 2] / rz) ** 2); inn = (e < 1) & free
        if inn.any():
            s_ = 1 / np.maximum(e[inn], 1e-3); Q[inn, 1] *= s_; Q[inn, 2] *= s_; Q[inn] -= GRIP * (Q[inn] - P[inn]) * [1, .8, .8]
        # The hem is held by the cuff of the shirt.
        hem = slice(0, 3 * ROUND); Q[hem, 0] += .02 * (np.repeat(h0[:3] + back * go, ROUND) - Q[hem, 0])
        V = (Q - P) / dt * .994; sp = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 1.2 / np.maximum(sp, 1e-9)); P = Q
    return P


def pressed(P, back):
    """The last hand's breadth has a stiff lining and is pressed: it keeps its round."""
    h = np.repeat(np.arange(ALONG) / (ALONG - 1) * LONG, ROUND); a = np.tile(np.arange(ROUND) / ROUND * 2 * np.pi, ALONG); r = cut(h) + .0012; k = (.94 * (1 - ramp(h, .012, .060)))[:, None]
    return P * (1 - k) + np.stack([h + back, r * np.cos(a) * 1.03, r * np.sin(a) * .97], 1) * k


def faces():
    i, j = (a.ravel() for a in np.meshgrid(np.arange(ALONG - 1), np.arange(ROUND), indexing='ij')); k = (j + 1) % ROUND; a, b, c, d = i * ROUND + j, i * ROUND + k, (i + 1) * ROUND + j, (i + 1) * ROUND + k
    return np.vstack([np.c_[a, b, c], np.c_[b, d, c]])


def towards(P):
    f = faces(); n = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); o = np.zeros_like(P)
    for k in range(3): np.add.at(o, f[:, k], n)
    o = unit(o); return o if (o[:, 1:] * P[:, 1:]).sum() > 0 else -o


def light(P, n):
    """How much of the sky a point sees."""
    import trimesh
    m = trimesh.Trimesh(P, faces(), process=False); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(m); rng = np.random.default_rng(2); s = 0; k = 96
    for _ in range(k):
        d = unit(rng.normal(size=P.shape)); d = unit(d + n * 1.0001); s = s + 1 - ray.intersects_any(P + n * 6e-4, d) * 1.
    return s / k


def store(path, states):
    """Counts and the size of the box, then for each state places, directions and light."""
    size = np.abs(np.stack(states)).max() * 1.001
    with open(path, 'wb') as f:
        f.write(np.array([ROUND, ALONG, len(states), 0], '<u4').tobytes() + np.array([size, LONG, FORE, 0], '<f4').tobytes())
        for P in states:
            n = towards(P); f.write(np.round(P / size * 32767).astype('<i2').tobytes()); f.write(np.round(np.c_[n, light(P, n) * 2 - 1] * 127).astype('i1').tobytes())


if __name__ == '__main__':
    import time
    t = time.time(); steps = int(sys.argv[2]) if len(sys.argv) > 2 else 2600; h = np.arange(ALONG) / (ALONG - 1) * LONG; a = np.arange(ROUND) / ROUND * 2 * np.pi; r = cut(h)[:, None]
    P = np.stack([np.repeat(h[:, None], ROUND, 1), r * np.cos(a), r * np.sin(a)], -1).reshape(-1, 3)
    bent = hang(P, 'bent', 'reach', steps, 3, .10, 0.); print(round(time.time() - t), 's'); reach = hang(bent.copy(), 'reach', 'bent', steps * 2 // 3, 4, -.06, .012); print(round(time.time() - t), 's')
    bent, reach = pressed(bent, 0.), pressed(reach, .012); store(sys.argv[1], [bent, reach]); print('lies within', np.abs(bent).max(0).round(3), np.abs(reach).max(0).round(3))

"""The sky over Wellington: cumulus down to the horizon all the way round, as it stands over Florida in the season.

    python3 tools/assets/places/rosendal.py rosendal_plains_1_8k.hdr rosendal_plains_2_8k.hdr public/sky

In the first picture a hill stood before a quarter of the horizon, up to twenty degrees. The second was taken at the same place
within the hour, with its horizon free on that side once it is turned over like a page (what is left and right of the sun changes places, so the
light on the clouds stays right). The cut goes where the two skies are most alike, which is through the blue between the clouds.
"""
import cv2, numpy as np, subprocess, sys, os, tempfile
one, two, out = sys.argv[1:]; here = os.path.dirname(os.path.abspath(__file__)); tmp = tempfile.mkdtemp(); sky = []
for k, (src, how) in enumerate(((one, []), (two, ['mirror']))):
    subprocess.run([sys.executable, here + '/open_skies.py', '72', 'x', src, tmp, 'clouds=.93', 'low=3.6', f'raw={tmp}/{k}.npz', *how], check=True); z = np.load(f'{tmp}/{k}.npz'); sky.append((z['a'], z['rim']))
(a, rim), (b, _) = sky; h, W, _ = a.shape; Y = np.array([.2126, .7152, .0722], np.float32); C, R = W // 4, round(40 / 90 * h) // 4
# Both a quarter as large, from the horizon up.
small = lambda v: cv2.GaussianBlur(cv2.resize(v[-R * 4:], (C, R), interpolation=cv2.INTER_AREA), (0, 0), 1.2)[::-1]; p, q = small(a), small(b)
clouded = lambda v: np.clip(v[..., 0] / np.maximum(v[..., 2], 1e-6) - .42, 0, 1)
# The second takes the blue of the first, from all places where both are blue and nothing of the hill is near.
lie = cv2.dilate(rim[None].astype(np.float32), np.ones((1, 161)))[0][::4] + 1.2; both = ((clouded(p) < .08) & (clouded(q) < .08) & (np.arange(R)[:, None] * 40 / R > lie[None] + .8)).astype(np.float32)
wide = lambda v: cv2.GaussianBlur(np.concatenate([v[:, -700:], v, v[:, :700]], 1), (0, 0), sigmaX=150, sigmaY=70, borderType=cv2.BORDER_REPLICATE)[:, 700:-700]; k = np.exp(wide(both[..., None] * np.log((p + 1e-4) / (q + 1e-4))) / (wide(both) + 1e-3)[..., None]); q *= k
b[-R * 4:] *= cv2.resize(k[::-1], (W, R * 4), interpolation=cv2.INTER_LINEAR)
cost = np.abs(np.log(p @ Y + 1e-3) - np.log(q @ Y + 1e-3)) + 1.5 * np.maximum(clouded(p), clouded(q)) + .02; deg = 40 / R
m = int(rim.argmax()) // 4; free = rim[::4] < 6.5; c0, c1 = m - int(free[m::-1].argmax()) - 150, m + int(free[m:].argmax()) + 150; print('from', round(c0 / C * 360), 'to', round(c1 / C * 360), 'degrees after the sun')
# The cheapest way over the hill, from the ground on this side to the ground on that.
n = 7; best = np.full((c1 - c0 + 1, R), 1e9, np.float32); back = np.zeros((c1 - c0 + 1, R), np.int16); best[0, 0] = 0; rows = np.arange(R)
for c in range(1, c1 - c0 + 1):
    way = np.stack([np.concatenate([np.full(max(0, d), 1e9), best[c - 1][max(0, -d):R - max(0, d)], np.full(max(0, -d), 1e9)]) + cost[:, c0 + c] * (1 + .8 * abs(d)) for d in range(-n, n + 1)]); k = way.argmin(0); best[c] = way[k, rows]; back[c] = k - n
    ramp = min(c, c1 - c0 - c) / 150; best[c][rows * deg < lie[c0 + c] * min(1, ramp)] = 1e9
line = np.zeros(C); r = 0
for c in range(c1 - c0, 0, -1): line[c0 + c] = r; r = int(np.clip(r - back[c, r], 0, R - 1))
line = np.interp(np.arange(W) / 4, np.arange(C), line) * 4; up = (h - 1 - np.arange(h))[:, None]
inside = ((up < line[None]) & (line[None] > 0)).astype(np.float32); soft = cv2.GaussianBlur(inside, (0, 0), 22)[..., None]; sky = a * (1 - soft) + b * soft; del a, b
def put(v, path, q):
    x = (v / (v + 1)) ** (1 / 2.2) * 255 + np.random.default_rng(72).random((*v.shape[:2], 1)) - .5; cv2.imwrite(path, np.clip(np.round(x), 0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, q]); print(path, os.path.getsize(path) // 1024, 'KB')
put(cv2.resize(sky, (4096, 1024), interpolation=cv2.INTER_AREA), f'{out}/72.webp', 96); put(cv2.resize(sky[-round(h * 33.75 / 90):], (8192, 768), interpolation=cv2.INTER_AREA), f'{out}/fine/rosendal_plains_1.webp', 95)

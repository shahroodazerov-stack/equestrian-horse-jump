"""High thin cloud over a clear sky.

    python3 high_cloud.py CLEAR_8k.hdr CLOUD_8k.hdr TURN PLATE.webp FINE.webp [amount]

Takes the feathers of ice cloud out of the panorama CLOUD, turns them by TURN of a circle and lays them over the panorama
CLEAR, so that a ring in the desert gets the clear blue of its photographs and the thin cloud in them. CLOUD was made at
sunset over a band of brown haze: only the share that is cloud is taken, nothing of its colour. Writes the plate
(4096 x 1024, the whole hemisphere) and the sharp lowest third for the dome (8192 x 768), coded like those of skies.py and fine.py.

Source: Poly Haven "pure sky" panoramas, CC0.
52: python3 high_cloud.py autumn_field_puresky_8k.hdr rocky_ridge_puresky_8k.hdr .19 public/sky/52.webp public/sky/fine/autumn_field_high_cloud.webp
"""
import cv2, numpy as np, sys, os
clear, cloud, turn, plate, fine = sys.argv[1:6]; amount = float(sys.argv[6]) if len(sys.argv) > 6 else 1.
Y = np.array([.2126, .7152, .0722], np.float32)
def sky(src):
    a = cv2.imread(src, cv2.IMREAD_UNCHANGED)[:, :, ::-1].astype(np.float32); h, w, _ = a.shape; L = a @ Y
    k = np.unravel_index(np.argmax(cv2.GaussianBlur(L, (0, 0), 3)), L.shape); a = np.roll(a, -k[1], 1)[:h // 2]; L = np.roll(L, -k[1], 1)[:h // 2]
    el = (np.pi / 2 - (np.arange(h // 2) + .5) / h * np.pi).astype(np.float32); sun = el[k[0]]; az = ((np.arange(w) + .5) / w * 2 * np.pi).astype(np.float32)
    d = np.degrees(np.arccos(np.clip(np.sin(el)[:, None] * np.sin(sun) + np.cos(el)[:, None] * np.cos(sun) * np.cos(az), -1, 1)))
    ring = np.median(L[(d > 6) & (d < 9)]); limit = ring * (1 + 2.2 * np.exp(-(d / 4.5) ** 2)); s = np.minimum(1, limit / np.maximum(L, 1e-6)); s = 1 + (s - 1) * np.clip((14 - d) / 6, 0, 1)
    a *= s[..., None]; L = a @ Y; a /= float((L * (np.sin(el) * np.cos(el))[:, None]).sum() * (np.pi / h) * (2 * np.pi / w))
    return a, d, np.degrees(el), float(np.degrees(sun))
def wrap(v, s):  # wide blurs at an eighth of the size
    q = cv2.resize(v, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA); n = min(q.shape[1], int(3 * s / 8) + 8)
    return cv2.resize(cv2.GaussianBlur(np.concatenate([q[:, -n:], q, q[:, :n]], 1), (0, 0), s / 8)[:, n:-n], v.shape[::-1])
b, _, el, _ = sky(cloud); H, W, _ = b.shape
# White has as much red as blue. How far the red has come up from that of the clear air at this height says how thick the cloud is.
red = b[..., 0] / (b[..., 2] + 1e-6); L = b @ Y; low = cv2.GaussianBlur(np.percentile(red[:, ::4], 10, axis=1)[:, None].astype(np.float32), (0, 0), 60)
thin = np.clip((red - low) / (1.02 - low), 0, 1)
# The glow of the low sun is wide and smooth and no cloud.
thin = np.clip(thin - .55 * wrap(thin, 340), 0, 1); feather = np.clip((L / (wrap(L, 110) + 1e-6) - 1) * 2., -.7, 1.)
k = np.clip(thin * 2.2 * (1 + feather), 0, 1) * np.clip((el[:, None] - 3) / 9, 0, 1) ** .7 * amount; k = np.clip((k - .16) / .66, 0, 1) ** 1.25; k = np.roll(k, int(float(turn) * W), 1)[..., None]
del b, red, L, thin, feather
a, d, el, sun = sky(clear)
light = np.array([.95, .985, 1.03], np.float32) * np.maximum(.80 * (1 + .9 * np.exp(-(d / 30) ** 2)), 1.25 * (a @ Y))[..., None]
a = a * (1 - k) + light * k; print('sun at', round(sun, 1), 'cover', round(float(k.mean()), 3))
def save(v, w, h, out, q):
    v = cv2.resize(v, (w, h), interpolation=cv2.INTER_AREA); x = (v / (v + 1)) ** (1 / 2.2) * 255 + np.random.default_rng(1).random((h, w, 1)) - .5
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True); cv2.imwrite(out, np.clip(np.round(x), 0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, q]); print(out, os.path.getsize(out) // 1024, 'KB')
save(a, 4096, 1024, plate, 88); save(a[-round(H * 33.75 / 90):], 8192, 768, fine, 88)

"""Closes the holes in the wood under Corcovado.

    python3 tools/assets/vistas/closed.py

Where the survey is steep and small the wood stood open, and on ground as smooth as a table lay two smears of rock no photograph
shows. After `make.py rio` this lays crowns from the slope beside them over those places, in the colour and in the form alike.
A place without form (no leaf, no edge) is a hole.
"""
import cv2, numpy as np, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/land/vista-rio'); q = dict(method=6)
load = lambda n: np.asarray(Image.open(R + n + '.webp'))
big, form = load(''), load('-form'); H, W = big.shape[:2]; F = form.astype(np.float32); out, of, M = big.astype(np.float32), F.copy(), np.zeros((H, W), np.float32)
soft = lambda v: cv2.GaussianBlur(v, (0, 0), 2); busy = sum(np.sqrt(np.maximum(0, soft(F[..., i] ** 2) - soft(F[..., i]) ** 2)) for i in range(3)); disc = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
# Each place with where its new crowns come from, in pixels of the large picture.
for (x0, y0, x1, y1), dx, dy in [((1640, 600, 2160, 860), -470, 10), ((2360, 680, 2620, 900), 350, 20)]:
    m = np.zeros((H, W), np.uint8); m[y0:y1, x0:x1] = busy[y0:y1, x0:x1] < 32; m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, disc(9))
    f = cv2.GaussianBlur(cv2.dilate(m, disc(13)).astype(np.float32), (0, 0), 2.2)[..., None]; M = np.maximum(M, f[..., 0])
    out[..., :3] = out[..., :3] * (1 - f) + np.roll(big, (-dy, -dx), (0, 1))[..., :3] * f; of = of * (1 - f) + np.roll(form, (-dy, -dx), (0, 1)) * f
if M.max() < .5: raise SystemExit('no hole left')
c, fo = (Image.fromarray(v.round().astype(np.uint8)) for v in (out, of)); c.save(R + '.webp', quality=88, alpha_quality=80, **q); fo.save(R + '-form.webp', quality=86, **q)
for n, b in (('-small', c), ('-small-form', fo)):
    a = load(n).astype(np.float32); f = cv2.resize(M, (W // 2, H // 2), interpolation=cv2.INTER_AREA)[..., None]; a[..., :3] = a[..., :3] * (1 - f) + np.asarray(b.resize((W // 2, H // 2), Image.BOX)).astype(np.float32)[..., :3] * f
    Image.fromarray(a.round().astype(np.uint8)).save(R + n + '.webp', quality=86, **({'alpha_quality': 80} if n == '-small' else {}), **q)

"""Pack baked trees into web textures: python3 -I pack.py BAKED OUT

Six sides sit in three columns and two rows with the view from above below
them. The light sheet is half as fine. Its left half holds light from the
right, left and top. Its right half holds front, back and open sky.
"""
import glob, json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, label

srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def trim(side, noise=np.random.default_rng(4)):
    """A bough may reach past the edge of its picture. Take off loose ones and fray the rest."""
    a = side[..., 3]; h, w = a.shape; parts, n = label(binary_dilation(a > .08, iterations=3)); size = np.bincount(parts.ravel()); size[0] = 0; main = size.argmax()
    for k in set(np.unique(np.concatenate([parts[:, :2], parts[:, -2:]], 1))) - {0, main}: a[parts == k] = 0
    if max((a[:, 1] > .3).sum(), (a[:, -2] > .3).sum(), (a[1] > .3).sum()) > 0:
        x = np.arange(w); d = np.minimum(np.minimum(x, w - 1 - x)[None], np.arange(h)[:, None]).astype('f4'); f = gaussian_filter(noise.normal(size=(h, w)), 2.2); f /= f.std(); a *= np.clip((d - 9 - 6 * f) / 5, 0, 1)
    side[..., 3] = a; return side


src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); book = {}
for p in sorted(glob.glob(src + '/*.npz')):
    name = os.path.basename(p)[:-4]; d = np.load(p); info = json.loads(str(d['info'])); w, h, r = info['w'], info['h'], info['roof']; r2 = (r + 7) // 8 * 8
    W, H = max(3 * w, r2), 2 * h + r2; sheet = np.zeros((H, W, 10), 'f4')
    for i in range(6): sheet[i // 3 * h:i // 3 * h + h, i % 3 * w:i % 3 * w + w] = trim(d[f'arr_{i}'].copy())
    sheet[2 * h:2 * h + r, :r] = d['arr_6']; a = sheet[..., 3]; near = distance_transform_edt(a < .3, return_distances=False, return_indices=True); sheet = sheet[near[0], near[1]]; sheet[..., 3] = a
    rgba = np.dstack([srgb(np.clip(sheet[..., :3], 0, 1)), a]); Image.fromarray((rgba * 255 + .5).clip(0, 255).astype('u1')).save(f'{out}/{name}.webp', quality=84, method=6, exact=True, alpha_quality=88)
    L = sheet[..., 4:].reshape(H // 2, 2, W // 2, 2, 6).mean((1, 3)); L = np.sqrt(np.clip(L, 0, 1)); Image.fromarray((np.hstack([L[..., :3], L[..., 3:]]) * 255 + .5).clip(0, 255).astype('u1')).save(f'{out}/{name}-light.webp', quality=82, method=6)
    book[name] = dict(size=[W, H], cell=[w, h], roof=r, metres=info['metres'], base=info['base'], span=info['span'], top=info['top'], mean=[round(float(v), 4) for v in sheet[a > .5][:, :3].mean(0)])
    print(name, W, H, os.path.getsize(f'{out}/{name}.webp') // 1000, os.path.getsize(f'{out}/{name}-light.webp') // 1000, book[name]['mean'], flush=True)
json.dump(book, open(out + '/trees.json', 'w'))

"""Bark, stone and timber for the jumps in open country.

    python3 -I country.py WALLS STUMP OUT

WALLS holds Poly Haven textures as NAME_Diffuse.jpg, NAME_nor_gl.jpg and
NAME_Displacement.* (CC0). STUMP is the game's own drawing of sawn ends. OUT
receives a colour sheet and a relief sheet per material: the slope in red and
green, the height in blue.
"""
import glob, sys
import numpy as np
from PIL import Image, ImageFilter

walls, stump, out = sys.argv[1:4]
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055)
SIZE = 1024
# name, source, mean reflectance, saturation kept
KINDS = [('bark', 'pine_bark', .135, .62), ('stone', 'rustic_stone_wall_02', .30, .72), ('timber', 'rough_wood', .20, 1.), ('slab', 'sandstone_cracks', .36, .34)]


def picture(path): return np.asarray(Image.open(path).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS), 'f4') / 255
def save(a, path, q): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(path, quality=q, method=6)


for name, source, mean, keep in KINDS:
    c = lin(picture(f'{walls}/{source}_Diffuse.jpg')); y = c @ [.2126, .7152, .0722]
    c = y[..., None] + (c - y[..., None]) * keep; save(srgb(c * mean / y.mean()), f'{out}/{name}.webp', 86)
    n = picture(f'{walls}/{source}_nor_gl.jpg'); h = np.asarray(Image.open(glob.glob(f'{walls}/{source}_Displacement.*')[0]).resize((SIZE, SIZE), Image.LANCZOS), 'f4')
    h = h if h.ndim == 2 else h[..., 0]; lo, hi = np.percentile(h, [1, 99]); save(np.dstack([n[..., 0], n[..., 1], np.clip((h - lo) / (hi - lo), 0, 1)]), f'{out}/{name}-n.webp', 88)
# Four sawn ends lie along the foot of the old sheet.
a = Image.open(stump).convert('L'); W, H = a.size; e = np.zeros((512, 512), 'f4')
for i in range(4):
    u, v = (.5 + i) / 8 * W, .875 * H; r = (.058 * W, .116 * H); t = np.asarray(a.crop((int(u - r[0]), int(v - r[1]), int(u + r[0]), int(v + r[1]))).resize((256, 256), Image.LANCZOS), 'f4') / 255
    y, x = np.mgrid[-1:1:256j, -1:1:256j]; q = np.hypot(x, y); t = t / t.mean() * (1 - .28 * np.clip((q - .8) / .2, 0, 1)) * (.86 + .2 * np.cos(q * 7 + i))
    e[i // 2 * 256:i // 2 * 256 + 256, i % 2 * 256:i % 2 * 256 + 256] = t
save(srgb(e[..., None] * np.array([.40, .285, .165])), f'{out}/ends.webp', 86)

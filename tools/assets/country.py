"""Bark, stone and timber for the jumps in open country.

    python3 -I country.py WALLS OUT

WALLS holds Poly Haven textures as NAME_Diffuse.jpg, NAME_nor_gl.jpg and
NAME_Displacement.* (CC0). OUT receives a colour sheet and a relief sheet per
material: the slope in red and green, the height in blue. The sawn ends of the
logs come from ends.py, the birch bark from birch.py.
"""
import glob, sys
import numpy as np
from PIL import Image

walls, out = sys.argv[1:3]
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055)
SIZE = 1024
# name, source, mean reflectance, saturation kept
KINDS = [('bark', 'pine_bark', .135, .62), ('stone', 'rustic_stone_wall_02', .30, .72), ('timber', 'rough_wood', .20, 1.)]


def picture(path): return np.asarray(Image.open(path).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS), 'f4') / 255
def save(a, path, q): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(path, quality=q, method=6)


for name, source, mean, keep in KINDS:
    c = lin(picture(f'{walls}/{source}_Diffuse.jpg')); y = c @ [.2126, .7152, .0722]
    c = y[..., None] + (c - y[..., None]) * keep; save(srgb(c * mean / y.mean()), f'{out}/{name}.webp', 86)
    n = picture(f'{walls}/{source}_nor_gl.jpg'); h = np.asarray(Image.open(glob.glob(f'{walls}/{source}_Displacement.*')[0]).resize((SIZE, SIZE), Image.LANCZOS), 'f4')
    h = h if h.ndim == 2 else h[..., 0]; lo, hi = np.percentile(h, [1, 99]); save(np.dstack([n[..., 0], n[..., 1], np.clip((h - lo) / (hi - lo), 0, 1)]), f'{out}/{name}-n.webp', 88)

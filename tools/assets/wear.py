"""Marks of use for painted timber and metal.

    python3 -I wear.py WOOD CHIPS SCRATCHES GRIME OUT

All from photographs (Poly Haven plywood, ambientCG SurfaceImperfections013,
Scratches005 and SurfaceImperfections008, CC0). OUT becomes a tiling sheet:
red holds the grain, along U, green chips and scratches, blue grime.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

N = 1024
load = lambda f: np.asarray(Image.open(f).convert('L').resize((N, N), Image.LANCZOS), 'f4') / 255
wood, chips, lines, grime = [load(f) for f in sys.argv[1:5]]
flat = lambda a, s: a - gaussian_filter(a, s, mode='wrap')
g = flat(wood, (24, 60)); g = np.clip(.5 + .16 * g / g.std(), 0, 1)
c = np.clip(chips - .16, 0, 1) / .5; l = np.clip(lines * 2.4 - .12, 0, 1)
c = np.clip(np.maximum(c, .75 * l), 0, 1)
d = flat(grime, 220); d = np.clip(.42 + .2 * d / d.std(), 0, 1)
Image.fromarray((np.dstack([g, c, d]) * 255 + .5).astype('u1')).save(sys.argv[5], quality=86, method=6)

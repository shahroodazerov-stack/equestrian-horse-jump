"""Walks of a park, made as wide as they are: footways in the map of a place get `more` metres on each side within `reach` of the ring.

python3 tools/assets/places/widen.py NAME MORE REACH does it to the picture of a place that is made already."""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, gaussian_filter


def widen(a, half, more, reach):
    n = a.shape[0]; k = n / (2 * half); a = np.asarray(a, 'f4').copy(); q = (np.arange(n) + .5) / k - half; near = np.hypot(*np.meshgrid(q, q)) < reach
    walk = (a[..., 2] > 110) & near; r = max(1, round(more * k)); y, x = np.mgrid[-r:r + 1, -r:r + 1]
    w = gaussian_filter(binary_dilation(walk, x * x + y * y <= r * r + .5).astype('f4'), .7)[..., None]
    return a * (1 - w) + np.array([60., 0., 195.], 'f4') * w


if __name__ == '__main__':
    import json
    name, more, reach = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); p = f'public/places/{name}'
    a = widen(np.asarray(Image.open(p + '.webp').convert('RGB')), json.load(open(p + '.json'))['half'], more, reach)
    Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(p + '.webp', quality=82, method=6)

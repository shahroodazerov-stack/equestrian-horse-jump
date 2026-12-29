"""The wood at the foot of Cantagalo: python3 -I mend_rio.py public/land

Under one gully of the mountain rio.py had drawn no trees, and the pixels beside it were pulled down to the ground. From the ring they
hung there like waterfalls. The wood of the same slope, further left at the same height, goes over it, with crowns for an edge.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D = sys.argv[1]; HIGH, TOP, TALL = 1480, 1040, 440                 # rows of the whole picture, of the third strip in it
X0, X1, BACK, Y0 = .491, .600, .212, .575                          # the gully, from where the wood comes, and where it begins, in shares of the strip
for name in ('', '-small'):
    col = Image.open(f'{D}/vista-rio{name}.webp'); form = Image.open(f'{D}/vista-rio{name}-form.webp')
    for im, tail in ((col, ''), (form, '-form')):
        a = np.asarray(im).astype('f4'); H, W = a.shape[:2]; t, b = round(TOP / HIGH * H), round((TOP + TALL) / HIGH * H)
        y, x = np.mgrid[t:b, 0:W].astype('f4'); y = (y - t) / (b - t); x = x / W
        n = np.random.default_rng(23).random((55, 512)).astype('f4'); n = np.asarray(Image.fromarray(gaussian_filter(n, .8)).resize((W, b - t), Image.BICUBIC)); n = (n - n.mean()) / n.std() * .0028
        m = np.clip((np.minimum(np.minimum(x - X0, X1 - x), (y - Y0) * .10) + n.clip(-.007, .007)) / .0016, 0, 1)[..., None]
        s = round(BACK * W); src = np.roll(a[t:b], s, 1); k = min(3, a.shape[2])
        a[t:b, :, :k] = (a[t:b] * (1 - m) + src * m)[..., :k]        # the outline stays
        Image.fromarray(np.clip(a + .5, 0, 255).astype('u1'), im.mode).save(f'{D}/vista-rio{name}{tail}.webp', quality=88 if tail else 82, alpha_quality=100, method=6, exact=True)

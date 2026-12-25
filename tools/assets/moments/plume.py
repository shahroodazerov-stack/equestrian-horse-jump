"""Steam and smoke of an engine as balls of vapour, each lit from six sides.

    python3 -I tools/assets/moments/plume.py public/moments/plume.webp

A flat picture of a cloud has its light painted in and looks wrong as soon as the sun stands elsewhere. Here sixteen
balls of vapour are worked out in space. For every pixel it is told how much light reaches the eye when it comes from
the right, from above, from behind (left half: red, green, blue), from the left, from below and from the front (right
half). The shader (web/nature/moments/steam.ts) mixes them for the sun and the sky of the hour. Alpha is what the
cloud hides. Rows from top to bottom: young and tight, opening, torn, last rags.
"""
import sys
import numpy as np
from PIL import Image

N, OUT = 112, 128
rng = np.random.default_rng(1911)


def field(beta, seed):
    """Noise that repeats, in space, with the big forms stronger than the small ones."""
    r = np.random.default_rng(seed)
    f = np.fft.rfftn(r.standard_normal((N, N, N)))
    k = np.sqrt(sum(a * a for a in np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N, np.fft.rfftfreq(N) * N, indexing='ij')))
    k[0, 0, 0] = 1
    f *= np.where(k < 2, 0, k ** -beta)
    a = np.fft.irfftn(f, s=(N, N, N), axes=(0, 1, 2))
    return a / a.std()


z, y, x = np.meshgrid(*[np.linspace(-1, 1, N)] * 3, indexing='ij')
rad = np.sqrt(x * x + y * y + z * z)
big, small = field(3.1, 3), field(2.3, 8)
sheet = np.zeros((4 * OUT, 8 * OUT, 4), np.float32)
for i in range(16):
    row, col = divmod(i, 4)
    a, b = (np.roll(f, rng.integers(0, N, 3), (0, 1, 2)) for f in (big, small))
    # Vapour that is pressed out boils: round heads with sharp folds between them. Later the wind tears it.
    boil = .80 * np.abs(a) - .45 + .34 * (np.abs(b) - .6)
    torn = .62 * a + .38 * b
    u = row / 3
    form = (1 - u) * boil * .34 + u * torn * .30
    squash = np.sqrt(x * x + (y * (1 + .25 * u)) ** 2 + z * z)
    d = np.clip((.60 - .06 * u - squash + form) / (.17 + .30 * u), 0, 1) * np.clip((.97 - rad) / .12, 0, 1)
    d *= (17, 9.5, 5.2, 3.0)[row] / N * 2
    seen = np.exp(-(np.cumsum(d[::-1], 0)[::-1] - d))          # towards the eye, which stands at z = +1
    part = seen * (1 - np.exp(-d))
    alpha = part.sum(0)
    lit = []
    for axis, sign in ((2, 1), (1, 1), (0, -1), (2, -1), (1, -1), (0, 1)):
        w = d if sign > 0 else np.flip(d, axis)
        way = np.flip(np.cumsum(np.flip(w, axis), axis), axis) - w
        way = way if sign > 0 else np.flip(way, axis)
        # Light in a cloud is thrown on many times: it goes far deeper than one straight ray would.
        t = .62 * np.exp(-way * .55) + .38 * np.exp(-way * .13)
        lit.append((part * t).sum(0) / np.maximum(alpha, 1e-3))
    for half in (0, 1):
        im = np.stack([*lit[3 * half:3 * half + 3], alpha], -1)[::-1]
        for c in range(4):
            e = np.asarray(Image.fromarray(im[..., c].astype(np.float32)).resize((OUT, OUT), Image.LANCZOS))
            sheet[row * OUT:(row + 1) * OUT, (col + 4 * half) * OUT:(col + 4 * half + 1) * OUT, c] = e
# Where nothing is, the light of the neighbours goes on, or a dark rim would show.
out = np.clip(sheet, 0, 1)
Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA').save(sys.argv[1], quality=92, exact=True, method=6)
Image.fromarray((np.concatenate([out[..., :3] * out[..., 3:]], -1) * 255).astype(np.uint8)).save('/tmp/plume-look.png')

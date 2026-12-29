"""A sky alone out of a panorama that has land under it.

    python3 open_sky.py NAME_8k.hdr NAME_puresky.hdr

Most panoramas of Poly Haven (CC0) with a bank of fair weather cumulus come with hills and trees along the horizon and
have no "pure sky" beside them. The outline of the land is found from the ground up, evened over sixty degrees of the
compass, and the sky above it is let down to the horizon: by all of it at the foot, by nothing from fifty degrees up.
Clouds over a horizon stand on one another anyway, and nothing of them is painted. skies.py and fine.py take it from here.
"""
import sys
import cv2, numpy as np
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
a = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED).astype(np.float32); h, w, _ = a.shape
s = cv2.resize(a, (1024, 512), interpolation=cv2.INTER_AREA); b, g, r = s[..., 0], s[..., 1], s[..., 2]; L = .0722 * b + .7152 * g + .2126 * r
el = 90 - (np.arange(512) + .5) * 180 / 512; land = np.zeros(1024)
for i in range(1024):
    # Land lasts as long as it is dark or brown. Leaves have holes: only six clear pixels on end are sky.
    ref = np.percentile(L[int(512 * 62 / 180):int(512 * 82 / 180), i], 35); j = last = int(512 * 92 / 180); clear = 0
    while j > int(512 * 74 / 180) and clear < 6:
        sky = L[j, i] > .55 * ref and b[j, i] > .88 * r[j, i]; clear = clear + 1 if sky else 0
        if not sky: last = j
        j -= 1
    land[i] = max(0, el[last] + .35)
land = gaussian_filter1d(maximum_filter1d(np.concatenate([land] * 3), 121), 42)[1024:2048] + .25
H = np.interp((np.arange(w) + .5) * 1024 / w - .5, np.arange(1024), land, period=1024).astype(np.float32)
top = 50.; E = 90 - (np.arange(h) + .5) * 180 / h; j = np.where((E < top) & (E > 0))[0]; e = E[j][:, None].astype(np.float32)
y = ((90 - (H[None] * (1 - e / top) ** 2 + e)) * h / 180 - .5).astype(np.float32); x = np.broadcast_to(np.arange(w, dtype=np.float32), y.shape).copy()
a[j] = cv2.remap(a, x, y, cv2.INTER_LINEAR); a[E <= 0] = a[j[-1]]
cv2.imwrite(sys.argv[2], a); print(sys.argv[2], 'land up to', round(float(land.max()), 1), 'degrees')

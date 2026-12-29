"""Takes a bird, the top of a mast and the outlines of two trees out of the sky of hay_bales (49), over Miami Beach and Calgary.

    python3 tools/assets/places/hay_bales.py

open_skies.py draws the air down over the land, and where a tree stood its edge was left as a pale line two degrees over the
horizon. A bird with its wings out hung there too, and the lamp of a mast without its mast stood over the sea of Miami as a short dark
stroke. The air on both sides goes over them. Run it once, after open_skies.py.
"""
import cv2, numpy as np, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/sky/')
def mend(path, s, top, q):
    # Places in columns and rows of the sharp third, `s` is how large this picture is beside it.
    a = cv2.imread(path); H, W = a.shape[:2]; Y = lambda y: round(top + y * s); X = lambda x: max(0, int(x * s)); m = np.zeros((H, W), np.float32); wrap = lambda v: np.concatenate([v[:, -600:], v, v[:, :600]], 1)
    for x0, x1, y0, y1 in [(0, 215, 676, 768), (4156, 4526, 655, 768), (4540, 4640, 726, 750), (6630, 6930, 716, 768)]: m[Y(y0):Y(y1), X(x0):X(x1)] = 1
    bird = np.zeros((H, W), np.uint8); bird[Y(728):Y(748), X(4550):X(4630)] = 1; bird[Y(719):Y(744), X(6756):X(6776)] = 1; a = cv2.inpaint(a, bird, 5, cv2.INPAINT_TELEA).astype(np.float32)
    soft = lambda v, x, y: cv2.GaussianBlur(wrap(v), (0, 0), sigmaX=x * s, sigmaY=y * s)[:, 600:-600]; m = soft(m, 16, 6)[..., None]
    a = a * (1 - m) + soft(a, 46, 11) * m + (np.random.default_rng(49).random((H, W, 1)) - .5) * m
    cv2.imwrite(path, np.clip(a.round(), 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
mend(R + 'fine/hay_bales.webp', 1, 0, 99); mend(R + '49.webp', .5, 1024 - 384, 98)

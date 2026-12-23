# The night over Attica: moonlit blue overhead and the glow of towns along the
# horizon, laid over the photographed stars. python3 night.py SOURCE.webp OUT.webp
import sys, numpy as np, cv2
a = cv2.imread(sys.argv[1])[:, :, ::-1].astype(np.float64) / 255; x = np.minimum(a ** 2.2, .9975); x = x / (1 - x)
h, w, _ = x.shape; L = x @ [.2126, .7152, .0722]; el = 90 * (1 - (np.arange(h) + .5) / h)[:, None]; az = np.arange(w) / w * 2 * np.pi
soft = cv2.GaussianBlur(L.astype(np.float32), (0, 0), 6); star = np.clip(L - soft * 1.10, 0, 1.2); base = np.mean(soft) * (.55 + .45 * soft / np.mean(soft)); t = np.exp(-(el / 26) ** 1.2)[..., None]
sky = base[..., None] * (np.array([.30, .58, 1.75]) * (1 - t) + np.array([.56, .78, 1.30]) * t * 1.45)
glow = np.exp(-(el / 6.5) ** 1.25) * (.5 + .5 * (.5 + .5 * np.cos(az - 2.2)) ** 2)[None] + .3 * np.exp(-(el / 18) ** 1.5) * (.5 + .5 * np.cos(az - 2.2))[None] ** 3
sky += glow[..., None] * np.array([1.55, .86, .42]) * .6 + star[..., None] * np.array([.95, 1., 1.12]) * 1.5
v = (sky / (1 + sky)) ** (1 / 2.2) * 255 + np.random.default_rng(11).random((h, w, 1)) - .5
cv2.imwrite(sys.argv[2], np.clip(np.round(v), 0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, 88])

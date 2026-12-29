"""Skies for the surveyed venues, encoded like ../skies.py.

    python3 skies.py SRC_DIR public/sky content/skies.json [id ...]

Source: Poly Haven "pure sky" panoramas and two that open_sky.py has cut out of their land, CC0. The light a sky gives (strength
and colour of the sun, light of the open sky, exposure) is set beside it.
"""
import json, os, sys
import cv2, numpy as np
src, out, book, *only = sys.argv[1:]; W, H = 4096, 1024
sun = lambda s, t, k, e, disc=True: dict(sun=s, tint=t, sky=k, exposure=e, haze=.002, disc=disc)
clear, warm, gold, late, soft = [1.06, 1, .89], [1.10, 1, .80], [1.20, 1, .66], [1.32, 1, .50], [1.03, 1, .96]
# A plate may be mirrored: the same clouds then meet the sun from the other side.
SKIES = {13: ('kloppenheim_03', sun(4.6, clear, 1.4, 1.53)), 14: ('-kloofendal_48d_partly_cloudy', sun(5.4, clear, 1.12, 1.35)), 15: ('autumn_field', sun(5.0, warm, 1.05, 1.55)), 16: ('drakensberg_solitary_mountain', sun(5.1, clear, 1.05, 1.50)),
 17: ('aristea_wreck', sun(4.4, clear, 1.45, 1.53)), 18: ('-sunflowers', sun(4.9, clear, 1.2, 1.50)), 19: ('-kloofendal_38d_partly_cloudy', sun(4.9, clear, 1.2, 1.48)), 20: ('-pizzo_pernice', sun(5.3, clear, 1.08, 1.41)), 21: ('kloppenheim_07', sun(3.9, soft, 1.6, 1.60)),
 22: ('farm_field', sun(4.7, clear, 1.3, 1.53)), 23: ('scythian_tombs', sun(4.6, gold, 1.0, 1.71)), 24: ('citrus_orchard', sun(4.4, gold, 1.15, 1.71)), 25: ('qwantani', sun(5.1, warm, .98, 1.53)), 26: ('-rustig_koppie', sun(5.0, warm, 1.0, 1.62)),
 # Golden hour, for the evening classes.
 27: ('qwantani_sunset', sun(5.4, late, .66, 1.86)), 28: ('drackenstein_quarry', sun(5.2, late, .70, 1.86)), 29: ('wasteland_clouds', sun(5.4, late, .68, 1.86)),
 # Bad weather: rain clouds, a closed grey sky, and an evening that clears. web/light/skies.ts says when.
 30: ('overcast_soil', sun(.10, [.98, 1, 1.03], 2.0, 1.75, False)), 31: ('mud_road', sun(.42, [1, 1, .98], 2.7, 1.62, False)), 32: ('industrial_sunset', sun(3.6, gold, 1.0, 1.75)),
 # One place each: web/light/places.ts says whose, and how the light differs from the row here.
 33: ('syferfontein_0d_clear', sun(0, clear, .2, 1.41, False)), 34: ('kloofendal_28d_misty', sun(3.4, warm, 1.7, 1.45)), 35: ('rocky_ridge', sun(5.0, clear, 1.2, 1.45)),
 36: ('snow_field_2', sun(.9, soft, 2.6, 1.55, False)), 37: ('qwantani_dawn', sun(4.2, gold, .95, 1.70)), 38: ('industrial_sunset_02', sun(4.4, gold, .95, 1.70)),
 39: ('table_mountain_2', sun(5.4, clear, 1.1, 1.40)), 40: ('kloofendal_misty_morning', sun(1.5, soft, 2.5, 1.45, False)),
 # Small cumulus low over the sea.
 44: ('kloppenheim_05', sun(5.4, clear, 1.15, 1.40)),
 # Banks of fair weather cumulus, out of panoramas with land under them: open_sky.py. For Aachen and for Hickstead.
 45: ('rosendal_plains_2', sun(5.6, [1.04, 1, .93], 1.20, 1.40)), 46: ('clarens_midday', sun(5.7, [1.05, 1, .93], 1.30, 1.27))}
# Cloud from edge to edge has soft tones only, and at 90 they fell into blocks as wide
# as a chimney. These come from the panoramas of 8192 pixels.
FINE = {13: 95, 46: 93, 17: 95, 21: 96, 22: 95, 30: 97, 31: 98, 36: 98, 40: 98}
# Photographed at dawn or dusk with the first stars out.
STARRY = {'kloppenheim_07'}
# A camera set for the sun leaves the rest of an evening sky grey. Give back
# the depth of its blue, the gold about the sun and the rose band opposite.
def evening(a, name):
    h, w, _ = a.shape; Y = np.array([.2126, .7152, .0722]); el = 90 * (1 - (np.arange(h) + .5) / h)[:, None]; toward = .5 + .5 * np.cos(np.arange(w) / w * 2 * np.pi)[None]
    L = (a @ Y)[..., None]; a = np.maximum(L + (a - L) * (1.18 if name == 'wasteland_clouds' else 1.42), L * .06) * (np.array([1.06, .94, 1.06]) if name == 'wasteland_clouds' else 1)
    gold, rose = np.array([1.44, .97, .52]), np.array([1.30, .93, .98]); tint = rose + (gold - rose) * (toward ** 1.5)[..., None]
    band = np.exp(-(el / 11) ** 1.4) * (.55 + .45 * toward) + .28 * toward ** 3 * np.exp(-(el / 38) ** 2)
    cloud = np.clip(L[..., 0] / cv2.GaussianBlur(L[..., 0].astype(np.float32), (0, 0), h / 9) - 1.02, 0, .5) * 1.5 * np.exp(-(el / 50) ** 2)
    a = a * (1 + (tint - 1) * np.clip(band + cloud, 0, 1.1)[..., None]); return a * L / np.maximum((a @ Y)[..., None], 1e-6)
# Twenty minutes after sunset. Blue all the way up, and one last pale band
# where the sun went: straw at the ground, then a green that nobody names.
def blue_hour(a):
    h, w, _ = a.shape; Y = np.array([.2126, .7152, .0722]); el = 90 * (1 - (np.arange(h) + .5) / h)[:, None]; toward = .5 + .5 * np.cos(np.arange(w) / w * 2 * np.pi)[None]
    L = (a @ Y)[..., None]; L = L / np.median(L); L = L.clip(0, 14) ** .80 * (.55 + .45 * np.exp(-el / 30))[..., None]
    deep, mid, rose, straw = (np.array(v) / (np.array(v) @ Y) for v in ([.10, .27, 1.05], [.24, .52, 1.12], [.92, .66, .98], [1.42, .94, .50]))
    low = np.exp(-(el / 24) ** 1.2)[..., None]; tint = deep + (mid - deep) * low
    band = np.exp(-(el / 5.5) ** 1.3) * toward ** 1.6; away = .55 * np.exp(-((el - 6) / 6) ** 2) * (1 - toward) ** 2
    tint = tint + (rose - tint) * away[..., None]; tint = tint + (straw - tint) * np.clip(band * 1.1, 0, 1)[..., None]
    return np.maximum(L, 1e-4) * tint
info = json.load(open(book)) if os.path.exists(book) else {}
for i, (name, rig) in SKIES.items():
    if str(i) in info: info[str(i)]['rig'] = rig
    if only and str(i) not in only: continue
    a = cv2.imread(f'{src}/{name.lstrip("-")}_puresky.hdr', cv2.IMREAD_UNCHANGED)[:, :, ::-1].astype(np.float64); a = a[:, ::-1] if name[0] == '-' else a; h, w, _ = a.shape; Y = np.array([.2126, .7152, .0722]); L = a @ Y; el = np.pi / 2 - (np.arange(h) + .5) / h * np.pi
    k = np.unravel_index(np.argmax(cv2.GaussianBlur(L, (0, 0), 3)), L.shape); a = np.roll(a, -k[1], 1)[:h // 2]; L = np.roll(L, -k[1], 1)[:h // 2]; el = el[:h // 2]; up = el[k[0]] if k[0] < h // 2 else .3; az = (np.arange(w) + .5) / w * 2 * np.pi
    d = np.degrees(np.arccos(np.clip(np.sin(el)[:, None] * np.sin(up) + np.cos(el)[:, None] * np.cos(up) * np.cos(az), -1, 1))); limit = np.median(L[(d > 6) & (d < 9)]) * (1 + 2.2 * np.exp(-(d / 4.5) ** 2)); s = 1 + (np.minimum(1, limit / np.maximum(L, 1e-6)) - 1) * np.clip((14 - d) / 6, 0, 1); a *= s[..., None]
    dw = (np.pi / h) * (2 * np.pi / w) * np.cos(el); a /= ((a @ Y) * (np.sin(el) * dw)[:, None]).sum(); a = cv2.resize(a.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
    if i in (27, 28, 29, 37): a = evening(a, name)
    if i == 34: a *= 1 + (np.array([1.16, 1.0, .74]) - 1) * (.35 + .65 * (.5 + .5 * np.cos((np.arange(W) + .5) / W * 2 * np.pi)))[None, :, None] # the sun comes through the haze pale gold
    if i == 33: a = blue_hour(a); lie = np.sin(np.pi / 2 - (np.arange(H) + .5) / H * np.pi / 2); a /= ((a @ Y) * (lie * np.sqrt(1 - lie ** 2))[:, None]).sum() * (np.pi / 2 / H) * (2 * np.pi / W)
    x = (a / (a + 1)) ** (1 / 2.2) * 255 + np.random.default_rng(i).random((H, W, 1)) - .5
    if name in STARRY: x = np.clip(np.round(x), 0, 255).astype(np.uint8); m = cv2.medianBlur(x, 9); hot = cv2.dilate(((x.astype(int) - m).max(2) > 7).astype(np.uint8), np.ones((3, 3))) > 0; x[hot] = m[hot]
    cv2.imwrite(f'{out}/{i}.webp', np.clip(np.round(x), 0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, FINE.get(i, 90)])
    info[str(i)] = dict(name=name, elevation=round(float(np.degrees(up)), 1), rig=rig); print(i, name, info[str(i)]['elevation'], os.path.getsize(f'{out}/{i}.webp') // 1024, 'KB', flush=True)
json.dump(dict(sorted(info.items(), key=lambda q: int(q[0]))), open(book, 'w'), indent=1)

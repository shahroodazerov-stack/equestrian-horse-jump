"""Walls and roofs of the villages along the cross-country tracks.

    python3 -I homesheet.py SCANS OUT

SCANS holds one folder per Poly Haven texture (CC0). homes.webp stores
colour and height, homes-n.webp the slope and how open each point is.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

src, out = sys.argv[1:3]; N = 640
LAYERS = ['dark_planks', 'weathered_planks', 'japanese_wooden_wall', 'painted_plaster_wall', 'stone_wall_04', 'white_stucco_02', 'rustic_stone_wall_02', 'thatch_roof_angled',
          'clay_roof_tiles_02', 'roof_slates_02', 'roof_planks', 'weathered_plank_siding']
read = lambda p, m='RGB': np.asarray(Image.open(p).convert(m).resize((N, N), Image.LANCZOS), 'f4')
colour = np.zeros((3 * N, 4 * N, 4), 'f4'); slope = np.zeros((3 * N, 4 * N, 3), 'f4')
for i, name in enumerate(LAYERS):
    y, x = i // 4 * N, i % 4 * N; d = f'{src}/{name}/'; c = read(d + 'diff.jpg'); n = read(d + 'nor.jpg'); a = read(d + 'ao.jpg', 'L'); h = read(d + 'disp.jpg', 'L')
    low = np.dstack([gaussian_filter(c[..., k], N / 5, mode='wrap') for k in range(3)]); c = c * (c.mean((0, 1)) / low) ** .6; h = (h - h.mean()) / max(1., h.std()) * 42 + 128
    colour[y:y + N, x:x + N, :3] = c; colour[y:y + N, x:x + N, 3] = np.clip(h, 8, 255); slope[y:y + N, x:x + N] = np.dstack([n[..., :2], a])
    m = c.mean((0, 1)) / 255; print(i, name, np.round(np.where(m < .04, m / 12.92, ((m + .055) / 1.055) ** 2.4), 3).tolist())
Image.fromarray(np.clip(colour + .5, 0, 255).astype('u1')).save(out + '/homes.webp', quality=82, alpha_quality=60, method=6, exact=True)
Image.fromarray(np.clip(slope + .5, 0, 255).astype('u1')).save(out + '/homes-n.webp', quality=86, method=6)

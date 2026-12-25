"""The ground of the cross-country landscapes, twelve scans on one sheet.

    python3 -I wildground.py SCANS FOOTING OUT

SCANS holds one folder per Poly Haven texture (CC0), FOOTING is
public/footing. ground.webp stores colour and height, ground-n.webp the
slope and how open each point is to the sky.
Run mud.py on OUT afterwards: the ninth layer, the soil of the paths, is its own.
"""
import sys
import numpy as np
from PIL import Image

src, foot, out = sys.argv[1:4]; N = 1024
LAYERS = ['turf', 'meadow', 'dry', '@leaves_forest_ground', '@forest_leaves_03', '@mossy_rock', '@ganges_river_pebbles', '@coast_sand_01', 'trail', '@forrest_ground_01', '@marble_cliff_04', '@river_small_rocks']
read = lambda p, m='RGB': np.asarray(Image.open(p).convert(m).resize((N, N), Image.LANCZOS), 'f4')
colour = np.zeros((3 * N, 4 * N, 4), 'f4'); slope = np.zeros((3 * N, 4 * N, 3), 'f4')
for i, name in enumerate(LAYERS):
    y, x = i // 4 * N, i % 4 * N
    if name[0] == '@':
        d = f'{src}/{name[1:]}/'; c = read(d + 'diff.jpg'); n = read(d + 'nor.jpg'); a = read(d + 'ao.jpg', 'L'); h = read(d + 'disp.jpg', 'L'); n = np.dstack([n[..., :2], a])
        # Even out broad patches that would show the tile from afar.
        from scipy.ndimage import gaussian_filter
        low = np.dstack([gaussian_filter(c[..., k], N / 7, mode='wrap') for k in range(3)]); c = c * (c.mean((0, 1)) / low) ** .75
    else: c = read(f'{foot}/{name}.webp'); n = read(f'{foot}/{name}-n.webp'); h = c @ [.3, .6, .1]
    h = (h - h.mean()) / max(1., h.std()) * 42 + 128
    colour[y:y + N, x:x + N, :3] = c; colour[y:y + N, x:x + N, 3] = np.clip(h, 8, 255); slope[y:y + N, x:x + N] = n
    m = c.mean((0, 1)) / 255; print(i, name, np.round(np.where(m < .04, m / 12.92, ((m + .055) / 1.055) ** 2.4), 3))
Image.fromarray(np.clip(colour + .5, 0, 255).astype('u1')).save(out + '/ground.webp', quality=82, alpha_quality=70, method=6, exact=True)
Image.fromarray(np.clip(slope + .5, 0, 255).astype('u1')).save(out + '/ground-n.webp', quality=86, method=6)

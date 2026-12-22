"""Pack photographs of walls, roofs and paving into two sheets of sixteen.

    python3 -I walls.py SRC_DIR public/places

Source: Poly Haven, CC0. walls.webp holds each colour divided by its own mean
(one half stands for one, square root coded), so a building brings its own
tint. walls-n.webp holds the slope in red and green and the crevices in blue.
"""
import sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]; N = 512
NAMES = 'red_brick_03 yellow_bricks painted_plaster_wall large_sandstone_blocks_01 concrete_wall_008 weathered_brown_planks corrugated_iron_02 clay_roof_tiles_02 roof_slates_02 gravel_floor_02 white_sandstone_bricks asphalt_02 sandy_gravel coast_sand_01 concrete_panels rock_face_03'.split()
A = np.zeros((4 * N, 4 * N, 3), 'u1'); B = A.copy()
for i, n in enumerate(NAMES):
    a = np.asarray(Image.open(f'{src}/{n}-d.jpg').convert('RGB').resize((N, N), Image.LANCZOS), 'f4') / 255; a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); mean = a.mean((0, 1)); a = a / mean
    if n in ('yellow_bricks', 'large_sandstone_blocks_01', 'red_brick_03'): g = a.mean(2, keepdims=True); a = g + (a - g) * .7
    b = np.asarray(Image.open(f'{src}/{n}-n.jpg').convert('RGB').resize((N, N), Image.LANCZOS), 'f4'); y = a.mean(2)
    b[..., 2] = np.clip(y / np.percentile(y, 80), 0, 1) * 255; j, k = divmod(i, 4)
    A[j * N:j * N + N, k * N:k * N + N] = np.clip(np.sqrt(a * .5) * 255 / np.sqrt(1.25) + .5, 0, 255); B[j * N:j * N + N, k * N:k * N + N] = np.clip(b + .5, 0, 255); print(i, n, mean.round(3))
Image.fromarray(A).save(out + '/walls.webp', quality=84, method=6); Image.fromarray(B).save(out + '/walls-n.webp', quality=80, method=6)

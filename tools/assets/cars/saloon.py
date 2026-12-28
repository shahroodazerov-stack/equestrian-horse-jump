"""One more car for the same file, for the place where a car stands on show: a saloon of today, and no make.

    python3 -I build.py PACK OUT   then   python3 -I saloon.py SEDAN OUT   then   node pack.mjs OUT ../../../public/cars/cars.bin

SEDAN is the unpacked glTF of "Generic Sedan Car" by mmcworks (Sketchfab 58c33766470d46e7b2aed542650494e5, CC Attribution).
It needs no place on the sheet: what a part is made of goes with it as a number (web/arena/real/vehicles.ts knows them).
Seats, engine and brakes stay behind, nobody looks through its dark windows.
"""
import json, sys
import numpy as np
src, out = sys.argv[1:3]; g = json.load(open(src + '/scene.gltf')); blob = open(src + '/scene.bin', 'rb').read()
KIND = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; WIDE = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
PART = dict([('Car_Paint_-_All_Colors', 3), ('Glass_ext-tinted', 1), ('Glass_ext', 1), ('Glass_-_Clear_-_Bumps', 2), ('Glass_-_Red_-_Rough', 6), ('Glass_-_Red', 6), ('Rubber_-_Black', 4), ('tire-low', 4), ('Plastic_ext_matt', 4), ('Plastic_ext_gloss', 7),
    ('honeycomb-grill-pattern', 4), ('honeycomb-grill-pattern-small', 4), ('car-bottom', 4), ('Metal-dark', 7), ('Metal_-_Black_-_Rough_0.2', 7), ('Headlight_Metal', 7), ('Metal_-_Chrome_-_Rough', 5), ('MetalStainlessSteelBrushedElongated005_2K', 5), ('MetalStainlessSteelBrushedElongated005_2K.001', 5)])
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = np.dtype(KIND[a['componentType']]); w = WIDE[a['type']]; at = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride') or t.itemsize * w
    return np.ndarray((a['count'], w), t, blob, at, (s, t.itemsize)).copy()
def local(n):
    if 'matrix' in n: return np.array(n['matrix'], 'f8').reshape(4, 4).T
    m = np.eye(4); s = n.get('scale', (1, 1, 1)); x, y, z, w = n.get('rotation', (0, 0, 0, 1))
    r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    m[:3, :3] = r * s; m[:3, 3] = n.get('translation', (0, 0, 0)); return m
q = []
def walk(i, m):
    n = g['nodes'][i]; m = m @ local(n)
    for p in g['meshes'][n['mesh']]['primitives'] if 'mesh' in n else ():
        part = PART.get(g['materials'][p['material']]['name'])
        if part is None: continue
        P = read(p['attributes']['POSITION']) @ m[:3, :3].T + m[:3, 3]; N = read(p['attributes']['NORMAL']) @ np.linalg.inv(m[:3, :3]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; F = read(p['indices'])[:, 0].astype('i8')
        if np.linalg.det(m[:3, :3]) < 0: F = F.reshape(-1, 3)[:, ::-1].ravel()
        q.append((P, N, np.full(len(P), part), F))
    for c in n.get('children', []): walk(c, m)
for i in g['scenes'][0]['nodes']: walk(i, np.eye(4))
P, N, K = (np.concatenate([a[k] for a in q]) for k in range(3)); o = np.cumsum([0] + [len(a[0]) for a in q]); F = np.concatenate([a[3] + s for a, s in zip(q, o)])
print('size as it came', (P.max(0) - P.min(0)).round(3), 'triangles', len(F) // 3)
# Nose towards +z, wheels on the ground, 4.86 m long.
if np.ptp(P[:, 0]) > np.ptp(P[:, 2]): P = np.stack([-P[:, 2], P[:, 1], P[:, 0]], 1); N = np.stack([-N[:, 2], N[:, 1], N[:, 0]], 1)
lamp = P[K == 6][:, 2].mean() - P[:, 2].mean()
if lamp > 0: P[:, [0, 2]] *= -1; N[:, [0, 2]] *= -1
P *= 4.86 / np.ptp(P[:, 2]); P -= [(P[:, 0].max() + P[:, 0].min()) / 2, P[:, 1].min(), (P[:, 2].max() + P[:, 2].min()) / 2]; print('Saloon', (P.max(0) - P.min(0)).round(2))
book = [b for b in json.load(open(out + '/cars.json')) if b['name'] != 'Saloon'] + [dict(name='Saloon', n=len(P), t=len(F) // 3, most=26000)]
open(out + '/cars.raw', 'ab').write(b''.join([P.astype('<f4').tobytes(), N.astype('<f4').tobytes(), np.zeros((len(P), 2), '<f4').tobytes(), K.astype('<f4').tobytes(), F.astype('<u4').tobytes()])); json.dump(book, open(out + '/cars.json', 'w'))

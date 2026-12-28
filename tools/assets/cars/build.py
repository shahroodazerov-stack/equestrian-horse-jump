"""Cars that belong to nobody, for car parks and lanes beside a ring.

    python3 -I build.py PACK OUT      then      node pack.mjs OUT ../../../public/cars/cars.bin

PACK is the unpacked glTF of "Generic passenger car pack" by Comrade1280 (Sketchfab 20f9af9b8a404d5cb022ac6fe87f21f5, CC Attribution).
Its cars copy no real make. Each becomes one mesh on one sheet: the bodies at 512 dots, wheels and lamps at 256. Alpha of the sheet
says where the paint of the owner goes; there the colour is grey and holds only the shade in the seams.
"""
import json, sys
import numpy as np
from PIL import Image

src, out = sys.argv[1:3]; g = json.load(open(src + '/scene.gltf')); blob = open(src + '/scene.bin', 'rb').read()
KIND = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; WIDE = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = np.dtype(KIND[a['componentType']]); w = WIDE[a['type']]; at = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride') or t.itemsize * w
    return np.ndarray((a['count'], w), t, blob, at, (s, t.itemsize)).copy()
def local(n):
    if 'matrix' in n: return np.array(n['matrix'], 'f8').reshape(4, 4).T
    m = np.eye(4); s = n.get('scale', (1, 1, 1)); x, y, z, w = n.get('rotation', (0, 0, 0, 1))
    r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    m[:3, :3] = r * s; m[:3, 3] = n.get('translation', (0, 0, 0)); return m
placed = []
def walk(i, m):
    n = g['nodes'][i]; m = m @ local(n)
    if 'mesh' in n: placed.append((g['meshes'][n['mesh']], m))
    for c in n.get('children', []): walk(c, m)
for i in g['scenes'][0]['nodes']: walk(i, np.eye(4))
# Which body stands where on the sheet. The last field holds four small pictures.
BODY = dict(SUV='Body_7', Offroad='Body_3', Pickup='Body_4', Wagon='Body_8', Sedan='Body_5', minivan='Body_2', Hatchback='Body_1'); SMALL = ['Wheel_3', 'Wheel_4', 'Wheel_2', 'Optics']
sheet = np.zeros((1024, 2048, 4), 'u1'); box = {}
def picture(m, size): return np.asarray(Image.open(f"{src}/{g['images'][g['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['uri']}").convert('RGB').resize((size, size), Image.BOX), 'f4') / 255
mats = {m['name']: m for m in g['materials']}
for k, (name, mat) in enumerate(BODY.items()):
    x, y = k % 4 * 512, k // 4 * 512; a = picture(mats[mat], 512); hi, lo = a.max(2), a.min(2); sat = (hi - lo) / np.maximum(hi, .02); own = np.clip((sat - .35) / .2, 0, 1) * (hi > .03) if name != 'SUV' else np.clip((hi - .075) / .04, 0, 1) * np.clip((.24 - hi) / .05, 0, 1)   # this one is black all over
    # The paint without its colour: as bright as the brightest channel, one where the light reaches it.
    full = np.percentile(hi[own > .5], 88) if (own > .5).any() else 1; grey = np.clip(hi / full, 0, 1.1)[..., None] * .9; sheet[y:y + 512, x:x + 512] = np.dstack([np.clip(a * (1 - own[..., None]) + grey * own[..., None], 0, 1), own]) * 255 + .5; box[mat] = (x, y, 512)
for k, mat in enumerate(SMALL):
    x, y = 1536 + k % 2 * 256, 512 + k // 2 * 256; sheet[y:y + 256, x:x + 256, :3] = picture(mats[mat], 256) * 255 + .5; box[mat] = (x, y, 256)
box['Body_7b'] = box['Body_7']; Image.fromarray(sheet).save(out + '/cars.png')
WHEEL = dict(Wheel_6='Wheel_3', Wheel_3='Wheel_3', Wheel_2='Wheel_2', Wheel_7='Wheel_4', Wheel_4='Wheel_4', Wheel_1='Wheel_4', Wheek='Wheel_2')
# Parts belong to the car whose body is nearest.
bodies = [(m['name'].split()[0], M) for m, M in placed if ' Body_Body' in m['name'] or ' body_Body' in m['name']]; mid = np.array([(M @ [0, 0, 0, 1])[:3] for _, M in bodies]); cars = {}
for mesh, M in placed:
    if mesh['name'].startswith('Cylinder'): continue
    who = bodies[int(np.argmin(np.linalg.norm(mid - (M @ [0, 0, 0, 1])[:3], axis=1)))]; M = np.linalg.inv(who[1]) @ M   # in the frame of its own body: millimetres, z up, nose towards -y
    if who[0] not in BODY: continue
    for p in mesh['primitives']:
        name = g['materials'][p['material']]['name']; P = read(p['attributes']['POSITION']) @ M[:3, :3].T + M[:3, 3]; N = read(p['attributes']['NORMAL']) @ np.linalg.inv(M[:3, :3]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
        glass = name.startswith('Glass'); key = 'Optics' if name.startswith('Optics') else WHEEL.get(name, name); uv = np.zeros((len(P), 2))
        if not glass: x, y, s = box[key]; t = read(p['attributes']['TEXCOORD_0']); t = t - np.floor(t) if name.startswith('Optics') and t.max() > 1.01 else t; uv = (np.clip(t, .002, .998) * s + [x, y]) / [2048, 1024]
        cars.setdefault(who[0], []).append((P, N, uv, np.full(len(P), 1 if glass else 2 if key == 'Optics' else 0), read(p['indices'])[:, 0]))
raw = []; book = []
for name in BODY:
    q = cars[name]; P = np.concatenate([a[0] for a in q]); N = np.concatenate([a[1] for a in q]); U = np.concatenate([a[2] for a in q]); K = np.concatenate([a[3] for a in q]); o = np.cumsum([0] + [len(a[0]) for a in q]); F = np.concatenate([a[4] + s for a, s in zip(q, o)])
    # y up, nose towards +z, wheels on the ground, metres.
    P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1) * .001; N = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1); P -= [(P[:, 0].max() + P[:, 0].min()) / 2, P[:, 1].min(), (P[:, 2].max() + P[:, 2].min()) / 2]; print(name, len(F) // 3, (P.max(0) - P.min(0)).round(2), flush=True)
    book.append(dict(name=name, n=len(P), t=len(F) // 3)); raw += [P.astype('<f4').tobytes(), N.astype('<f4').tobytes(), U.astype('<f4').tobytes(), K.astype('<f4').tobytes(), F.astype('<u4').tobytes()]
open(out + '/cars.raw', 'wb').write(b''.join(raw)); json.dump(book, open(out + '/cars.json', 'w'))

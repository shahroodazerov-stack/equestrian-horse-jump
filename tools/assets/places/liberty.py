"""The statue in the harbour behind the gate of New York (web/arena/newyork-liberty.ts).

    python3 tools/assets/places/liberty.py FOLDER

FOLDER is empty but for liberty.glb: "Statue Of Liberty" by gravityjack, CC BY 4.0,
https://sketchfab.com/3d-models/84094e8d5e724b5c882cf576ca12e44e, downloaded with an account there.
From 1.9 kilometres she is a hundred dots high, so her picture becomes a colour in each corner and
her corners are thinned to two sizes. She is 46.05 m from the foot to the torch.

public/places/liberty.bin: corners and indices of the large and the small figure (4 x uint16), then for each
of the two place (int16 x 4, 600 to the metre), way up (int8 x 4), colour (uint8 x 4, linear), indices (uint16),
filled up to eight bytes."""
import json, struct, subprocess, sys
from pathlib import Path
import numpy as np, trimesh

root, folder = Path(__file__).resolve().parents[3], Path(sys.argv[1]).resolve()
levels = (7000, 1600)
scene = trimesh.load(folder / 'liberty.glb')
places, faces, colours, start = [], [], [], 0
for node in scene.graph.nodes_geometry:
    move, name = scene.graph[node]
    part, skin = scene.geometry[name], scene.geometry[name].visual.material
    uv = np.asarray(part.visual.uv); uv = uv - np.floor(uv)
    def dots(picture):
        a = np.asarray(picture.convert('RGB').resize((1024, 1024))) / 255
        return a[np.clip(((1 - uv[:, 1]) * 1023).astype(int), 0, 1023), np.clip((uv[:, 0] * 1023).astype(int), 0, 1023)]
    colour = dots(skin.baseColorTexture) ** 2.2 if skin.baseColorTexture is not None else np.full((len(uv), 3), .5)
    shade = dots(skin.occlusionTexture)[:, :1] if skin.occlusionTexture is not None else np.ones((len(uv), 1))
    places.append(trimesh.transform_points(part.vertices, move)); faces.append(part.faces + start); start += len(uv)
    colours.append(np.hstack([colour, shade]))
places, faces, colours = map(np.vstack, (places, faces, colours))

# What lies in one place becomes one corner, or the seams of the picture would tear open.
_, first, back = np.unique(np.round(places, 3), axis=0, return_index=True, return_inverse=True)
back = back.ravel(); corner = np.round(places[first], 3); n = len(corner)
colour, count = np.zeros((n, 4)), np.zeros(n)
np.add.at(colour, back, colours); np.add.at(count, back, 1); colour /= count[:, None]
tri = back[faces]; tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
up = np.zeros((n, 3)); side = np.cross(corner[tri[:, 1]] - corner[tri[:, 0]], corner[tri[:, 2]] - corner[tri[:, 0]])
for i in range(3): np.add.at(up, tri[:, i], side)
up /= np.linalg.norm(up, axis=1)[:, None] + 1e-9

thin = '''import {MeshoptSimplifier as S} from 'meshoptimizer'
import {readFileSync} from 'node:fs'
await S.ready
const d=JSON.parse(readFileSync(0,'utf8')),p=new Float32Array(d.v),i=new Uint32Array(d.f)
process.stdout.write(JSON.stringify(d.n.map(n=>[...S.simplify(i,p,3,n*3,.05,[])[0]])))'''
thinned = json.loads(subprocess.run(['node', '--input-type=module', '-e', thin], cwd=root, check=True, capture_output=True, text=True,
    input=json.dumps({'v': corner.ravel().tolist(), 'f': tri.ravel().tolist(), 'n': levels})).stdout)

foot, high = corner[:, 1].min(), np.ptp(corner[:, 1])
base = corner[corner[:, 1] < foot + .8]; middle = (base.min(0) + base.max(0)) / 2; middle[1] = foot
sizes, body = [], b''
for list_ in thinned:
    f = np.array(list_).reshape(-1, 3); used = np.unique(f); at = np.zeros(n, int); at[used] = np.arange(len(used))
    tint = np.clip(colour[used, :3] * (.35 + .65 * colour[used, 3:]), 0, 1); z = np.zeros((len(used), 1))
    data = np.hstack([np.round((corner[used] - middle) * 46.05 / high * 600), z]).astype('<i2').tobytes()
    data += np.hstack([np.round(up[used] * 127), z]).astype('i1').tobytes()
    data += np.hstack([np.round(tint * 255), z + 255]).astype('u1').tobytes() + at[f].astype('<u2').tobytes()
    sizes += [len(used), len(f)]; body += data + b'\0' * (-len(data) % 8)
(root / 'public/places/liberty.bin').write_bytes(struct.pack('<4H', *sizes) + body)
print(sizes, 8 + len(body), 'bytes')

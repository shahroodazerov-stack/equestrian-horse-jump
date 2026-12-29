# Scans of sculptures made light enough for the front of a building: fewer faces, the slopes of the full scan, and in the colour of
# every corner how deep it lies and how dark the weather has made it there.
#   python3 -I tools/assets/statues/bake.py MODELS OUT      MODELS/<uid>/m.glb as Sketchfab gives it, OUT/statues.raw and .json
#   node tools/assets/statues/pack.mjs OUT public/arena/statues.bin
import json, os, sys
import numpy as np, pymeshlab, trimesh
from scipy.spatial import cKDTree
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh

here = os.path.dirname(os.path.abspath(__file__)); models, out = sys.argv[1:3]; only = sys.argv[3:]
rng = np.random.default_rng(4); head = []; blob = b''

def scan(path):
    s = trimesh.load(path, process=False); parts = s.dump() if hasattr(s, 'dump') else [s]; V, F, C, n = [], [], [], 0
    for m in parts:
        v = np.asarray(m.vertices, float); c = np.full((len(v), 3), .6); mat = getattr(m.visual, 'material', None); pic = getattr(mat, 'baseColorTexture', None)
        if pic is not None and getattr(m.visual, 'uv', None) is not None:
            a = np.asarray(pic.convert('RGB'), float) / 255; a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); uv = np.asarray(m.visual.uv) % 1
            c = a[np.clip(((1 - uv[:, 1]) * a.shape[0]).astype(int), 0, a.shape[0] - 1), np.clip((uv[:, 0] * a.shape[1]).astype(int), 0, a.shape[1] - 1)]
        V.append(v); F.append(np.asarray(m.faces) + n); C.append(c); n += len(v)
    return np.vstack(V), np.vstack(F), np.vstack(C)

for e in json.load(open(here + '/list.json')):
    V, F, C = scan(f"{models}/{e['uid']}/m.glb")
    # Front to +z, up stays up.
    z = np.array(e['front'], float); x = np.cross([0, 1, 0], z); V = V @ np.stack([x, [0, 1, 0], z]).T
    if 'above' in e: F = F[(V[F][:, :, 1] > e['above']).all(1)]
    # Corners that lie on one another are one, and what hangs free of the figure goes.
    key = np.round(V / np.ptp(V, 0).max() * 60000).astype(np.int64); _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); back = back.reshape(-1); F = back[F]; V, C = V[first], C[first]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    m = trimesh.Trimesh(V, F, process=False); g = trimesh.graph.connected_component_labels(m.face_adjacency, node_count=len(F)); big = np.bincount(g); F = F[np.isin(g, np.where(big > max(60, .004 * len(F)))[0])]
    used = np.unique(F); to = np.full(len(V), -1); to[used] = np.arange(len(used)); V, C, F = V[used], C[used], to[F]
    low, high = V.min(0), V.max(0); V = (V - [(low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2]) / (high[1] - low[1])
    full = trimesh.Trimesh(V, F, process=False); N = np.asarray(full.vertex_normals); tree = cKDTree(V)
    lum = C @ [.2126, .7152, .0722]; lum = lum[tree.query(V, 12)[1]].mean(1); lum = np.clip(lum / np.median(lum), .35, 1.5)
    scene = rtcs.EmbreeScene(); TriangleMesh(scene, V[F].astype(np.float32))
    for far, most in enumerate((e['near'], e['far'])):
        s = pymeshlab.MeshSet(); s.add_mesh(pymeshlab.Mesh(V, F)); s.meshing_decimation_quadric_edge_collapse(targetfacenum=most, preserveboundary=True, boundaryweight=.3, preservenormal=True, optimalplacement=True, planarquadric=True, qualitythr=.4)
        v, f = np.asarray(s.current_mesh().vertex_matrix()), np.asarray(s.current_mesh().face_matrix()); d, near = tree.query(v, 6); n = N[near].mean(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        # The share of the sky over each corner, at the size of a head and of the whole figure.
        k = 160; q = rng.normal(size=(len(v), k, 3)); q /= np.linalg.norm(q, axis=2, keepdims=True); q += n[:, None]; q /= np.linalg.norm(q, axis=2, keepdims=True); o = np.repeat(v + n * .006, k, 0).astype(np.float32); w = q.reshape(-1, 3).astype(np.float32)
        t = scene.run(o, w, query='DISTANCE').reshape(-1, k); open_ = (t > .55).mean(1) * .6 + (t > .12).mean(1) * .4; rain = np.clip(n[:, 1], -.2, 1)
        shade = np.clip((.22 + .86 * open_) * lum[near].mean(1) ** .75 * (1 - .10 * rain), .10, 1.3)
        head.append(dict(name=e['name'], far=far, n=len(v), t=len(f))); blob += v.astype('<f4').tobytes() + n.astype('<f4').tobytes() + shade.astype('<f4').tobytes() + f.astype('<u4').tobytes(); print(e['name'], far, len(v), len(f), 'shade', np.percentile(shade, [5, 50, 95]).round(2), 'box', v.min(0).round(2), v.max(0).round(2))
os.makedirs(out, exist_ok=True); open(out + '/statues.raw', 'wb').write(blob); json.dump(head, open(out + '/statues.json', 'w'))

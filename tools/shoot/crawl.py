# Edges that crawl. Reads the pictures that FRAMES=4 edges.mjs OUT '{"crawl":"paris",...}' draws:
# so many of a ride after each other, and each of them with 64 samples a pixel as the truth.
#   python3 tools/shoot/crawl.py OUT NAME[:TRUTH] ...
# crawl: how much the error of an edge changes from one picture to the next, looked up where the
# edge has gone. Something that is always a little wrong is not seen, what changes is.
# steps: how far a pixel leaves the line between its neighbours along the edge. halo: how much
# further than the truth a pixel beside an edge goes. Of 255, without horse and rider.
import sys
import numpy as np, cv2
from scipy import ndimage as N
out = sys.argv[1]
light = lambda f: cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2GRAY).astype(np.float32)
high = lambda a: a - cv2.GaussianBlur(a, (0, 0), 6)
for arg in sys.argv[2:]:
    name, _, by = arg.partition(':'); by = by or name; n = 0
    while cv2.imread(f'{out}/{name}-game{n}.png') is not None: n += 1
    g = [light(f'{out}/{name}-game{i}.png') for i in range(n)]
    t = [light(f'{out}/{by}-truth{i}.png') for i in range(n)]
    h, w = t[0].shape
    pair = cv2.resize(light(f'{out}/{name}-pair.png'), (w, h)) > 8
    pair = cv2.dilate(pair.astype(np.uint8), np.ones((25, 25))) > 0
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); heat = np.zeros((h, w), np.float32); seen = heat.copy()
    st, sg, halo = [], [], []
    for i in range(n):
        gx, gy = cv2.Sobel(t[i], cv2.CV_32F, 1, 0, scale=.25), cv2.Sobel(t[i], cv2.CV_32F, 0, 1, scale=.25); e = np.hypot(gx, gy) / 2
        edge = (e > 9) & ~pair
        y, x = np.nonzero(edge); d = np.hypot(gx, gy)[y, x]; tx, ty = -gy[y, x] / d, gx[y, x] / d
        def steps(a):
            at = lambda k: N.map_coordinates(a, [y + ty * k, x + tx * k], order=1, mode='nearest')
            return np.maximum(abs(2 * at(0) - at(1) - at(-1)), abs(2 * at(0) - at(2) - at(-2)) / 2)
        s = steps(t[i]); clean = s < np.percentile(s, 55); st.append(s[clean]); sg.append(steps(g[i])[clean])
        k = np.ones((3, 3)); halo.append(np.maximum(np.maximum(high(g[i]) - cv2.dilate(high(t[i]), k), cv2.erode(high(t[i]), k) - high(g[i])), 0)[cv2.dilate(edge.astype(np.uint8), k) > 0])
        if i:
            f = dis.calc(t[i].astype(np.uint8), t[i - 1].astype(np.uint8), None)
            was = lambda a: cv2.remap(a, xx + f[..., 0], yy + f[..., 1], cv2.INTER_CUBIC)
            same = abs(was(t[i - 1]) - t[i]) < 6
            c = abs(high(g[i]) - high(t[i]) - was(high(g[i - 1]) - high(t[i - 1]))); q = edge & same
            heat[q] += c[q]; seen[q] += 1
    m = heat[seen > 0] / seen[seen > 0]; up = np.zeros_like(heat, bool); up[:h // 2] = True
    part = lambda q: (heat[q & (seen > 0)] / seen[q & (seen > 0)]).mean() if (q & (seen > 0)).any() else 0
    a, b, c = map(np.concatenate, (st, sg, halo))
    print(f'{name:16} crawl {m.mean():5.2f} (95% {np.percentile(m, 95):5.1f}) above {part(up):5.2f} below {part(~up):5.2f} | steps truth {a.mean():5.2f} game {b.mean():5.2f} (95% {np.percentile(b, 95):5.1f}) | halo {c.mean():5.2f} (99% {np.percentile(c, 99):5.1f}) | {int((seen > 0).sum())} pixels')
    dense = cv2.GaussianBlur(heat / np.maximum(seen, 1), (0, 0), 14); y, x = np.unravel_index(dense.argmax(), dense.shape)
    x0, y0 = int(np.clip(x - 60, 0, w - 120)), int(np.clip(y - 40, 0, h - 80)); cut = lambda f: cv2.resize(cv2.imread(f)[y0:y0 + 80, x0:x0 + 120], None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST)
    cv2.imwrite(f'{out}/{name}-worst.png', np.vstack([np.hstack([cut(f'{out}/{name}-game{i}.png') for i in (0, 1)]), np.hstack([cut(f'{out}/{by}-truth{i}.png') for i in (0, 1)])]))
    cv2.imwrite(f'{out}/{name}-heat.png', np.clip(heat / np.maximum(seen, 1) * 8, 0, 255).astype(np.uint8)); print(' ' * 16, 'worst at', x, y)

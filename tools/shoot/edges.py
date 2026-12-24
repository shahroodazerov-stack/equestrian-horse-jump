# Reads the pictures of edges.mjs. Along every strong edge of horse and rider that
# is smooth in the truth: how far does a pixel leave the line between its two
# neighbours on the edge? Steps show as large numbers. Of 255, brightness as displayed.
#   python3 tools/shoot/edges.py OUT_DIR
import sys, glob
import numpy as np
from PIL import Image
from scipy import ndimage as N

def light(f):
    return np.asarray(Image.open(f).convert('RGB'), np.float32) @ np.array([.299, .587, .114], np.float32)

for f in sorted(glob.glob(sys.argv[1] + '/*-game.png')):
    stem = f[:-len('game.png')]
    game, truth = light(f), light(stem + 'truth.png')
    pair = np.asarray(Image.open(stem + 'settle-pair.png').convert('L'), np.float32) / 255
    gy, gx = np.gradient(N.gaussian_filter(truth, .7))
    e = np.hypot(gx, gy)
    y, x = np.nonzero((N.maximum_filter(pair, 3) > .03) & (e > 13))
    ty, tx = gx[y, x] / e[y, x], -gy[y, x] / e[y, x]

    def steps(a):
        at = lambda k: N.map_coordinates(a, [y + ty * k, x + tx * k], order=1, mode='nearest')
        return np.maximum(abs(2 * at(0) - at(1) - at(-1)), abs(2 * at(0) - at(2) - at(-2)) / 2)

    clean = steps(truth)
    clean = clean < np.percentile(clean, 55)
    out = N.minimum_filter(pair, 3)[y, x] < .98
    say = lambda a: ' '.join('%s %5.2f (95%% %5.1f)' % (n, steps(a)[clean & q].mean(), np.percentile(steps(a)[clean & q], 95)) for n, q in (('outline', out), ('inside', ~out)))
    print(stem.split('/')[-1][:-1], 'truth', say(truth), '| game', say(game))

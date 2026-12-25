# The orchestra plays the score: python3 -I render.py LIBRARY WORK OUT [piece ...]
# LIBRARY is the clone of VSCO 2 Community Edition, WORK keeps the list of its notes,
# OUT gets one wav for each piece and the parts by themselves, dry, for measure.py.
import os, re, sys, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
from scipy.ndimage import map_coordinates, spline_filter1d, uniform_filter1d
from scipy.signal import fftconvolve, sosfilt, butter, bilinear, stft, istft, resample_poly
import bank, score
from score import NOTE
R = bank.RATE; TAU = 2 * np.pi
db = lambda x: 10 ** (np.asarray(x) / 20)
# How loud a mark is, on the way from nothing to everything, and in decibels.
MARK = {'pp': .16, 'p': .32, 'mp': .47, 'mf': .62, 'f': .8, 'ff': .94}
level = lambda d: np.interp(d, [0, .16, .32, .47, .62, .8, .94, 1], [-22, -14, -10.7, -7.4, -4.1, 0, 2.6, 3.5])
# name: level in the mix, metres to the right, metres from the microphones, how much of
# its own width stays. As one sees them from the hall.
SEAT = {
 'violins': (1.8, -4.2, 5.2, .8), 'violins2': (-2.5, -2.0, 6.0, .7), 'violas': (-2.0, 2.0, 6.0, .7), 'cellos': (-.7, 4.0, 5.4, .7), 'bass': (-1.5, 5.2, 7.2, .4),
 'clarinet': (1.5, 1.2, 7.0, .35), 'oboe': (-1.5, -.8, 7.0, .35), 'horn': (1.8, -1.4, 9.0, .4), 'harp': (-1.6, -5.2, 7.0, .6),
 'pizz-violins': (-2.0, -3.6, 5.4, .8), 'pizz-violas': (-1.5, 2.0, 6.0, .8), 'pizz-bass': (2.0, 4.8, 7.0, .4), 'spic-violins': (-3, -3.8, 5.4, .8), 'spic-violas': (-4.5, 2.0, 6.0, .8), 'spic-cellos': (-3.5, 4.0, 5.4, .7),
 'timp-soft': (1, 1.8, 11, .5), 'timp-roll': (-2, 1.8, 11, .5), 'swell': (-13, 3.0, 11, .8), 'brush': (-13, 3.0, 11, .8), 'triangle': (-14, 3.4, 11, .5)}
STRINGS = {'violins', 'violins2', 'violas', 'cellos', 'bass'}
# How long before the note a bow or a breath is heard to begin, how long two slurred
# notes overlap, and how long the last one takes to go.
TOUCH = {'violins': (.11, .10, .22), 'violins2': (.12, .11, .24), 'violas': (.11, .10, .22), 'cellos': (.10, .10, .22), 'bass': (.10, .10, .22),
 'clarinet': (.045, .045, .11), 'oboe': (.04, .04, .10), 'horn': (.05, .055, .13)}

# ---------------------------------------------------------------- reading the score
def read(text):
    # Notes with beat, length, pitches, and what is done to them. And the marks.
    at, notes, marks, bars, was = 0., [], [], [0.], False
    for word in text.split():
        if word == '|': bars.append(at); continue
        if word[0] == '@': marks.append((at, MARK[word[1:]])); continue
        q = re.fullmatch(r'([A-G#\d+]+|r):(\d*\.?\d+?)(\.?)(,?)(>?)', word)
        if not q: raise SystemExit('cannot read ' + word)
        long = float(q[2])
        if q[1] != 'r':
            keys = [NOTE[p[:-1]] + 12 * (int(p[-1]) + 1) for p in q[1].split('+')]
            notes.append({'at': at, 'long': long, 'keys': keys, 'short': bool(q[3]), 'breath': bool(q[4]), 'lean': bool(q[5]), 'tied': was and not q[3]})
            was = not q[3] and not q[4]
        else: was = False
        at += long
    bars.append(at)
    for i, n in enumerate(notes): n['on'] = i + 1 < len(notes) and notes[i + 1]['tied']
    return notes, marks, bars
def dynamics(marks):
    if not marks: return lambda b: np.full(np.shape(b), .47)
    x, y = [], []
    for b, v in marks:
        # Two marks at one place are a step: the first belongs to what was before.
        if x and x[-1] >= b: b = x[-1] + 1e-4
        x.append(b); y.append(v)
    return lambda b: np.interp(b, x, y)
def clock(piece):
    # From beats to seconds.
    beats = piece['bars'] * 4
    if 'at' in piece:
        g = np.arange(len(piece['at'])) * 4.; return lambda b: np.interp(b, g, piece['at']) + piece.get('lead', 0), piece['at'][-1]
    x, y = zip(*piece['tempo']); g = np.linspace(0, beats, int(beats * 64) + 1); v = 60 / np.interp(g, x, y)
    t = np.concatenate([[0], np.cumsum((v[1:] + v[:-1]) / 2 * np.diff(g))]); lead = piece.get('lead', 0)
    # Before the first and after the last beat the clock goes on as it was.
    def when(b):
        b = np.asarray(b, float); return np.interp(b, g, t) + np.minimum(b, 0) * v[0] + np.maximum(b - beats, 0) * v[-1] + lead
    return when, float(t[-1])

# ---------------------------------------------------------------- the recorded notes
def kweight(x):
    # The ear of the loudness meter, BS.1770.
    def shelf(f0, g, q):
        k = np.tan(np.pi * f0 / R); vh = 10 ** (g / 20); vb = vh ** .4996667741545416; a = 1 + k / q + k * k
        return [(vh + vb * k / q + k * k) / a, 2 * (k * k - vh) / a, (vh - vb * k / q + k * k) / a, 1, 2 * (k * k - 1) / a, (1 - k / q + k * k) / a]
    def high(f0, q):
        k = np.tan(np.pi * f0 / R); a = 1 + k / q + k * k; return [1, -2, 1, 1, 2 * (k * k - 1) / a, (1 - k / q + k * k) / a]
    return sosfilt([shelf(1681.974450955533, 3.999843853973347, .7071752369554196), high(38.13547087602444, .5003270373238773)], x, axis=0)
class Bank:
    def __init__(self, root, keep):
        self.root = root; self.all = bank.survey(root, keep); self.hiss = {}
        # A short pluck fools the ear of bank.py by a whole octave now and then. The name knows better.
        for r in (r for rows in self.all.values() for r in rows): o = round((r['midi'] - r['note']) / 12); r['midi'] -= 12 * o; r['hz'] /= 2 ** o
    def rows(self, name): return self.all[{'violins2': 'violins'}.get(name, name)]
    def noise(self, name, layer):
        # What the room sounds like before anybody plays, from all the files of a layer.
        k = (name, layer)
        if k not in self.hiss:
            p = []
            for r in self.rows(name):
                if r['layer'] != layer or r['on'] < 5000: continue
                x = bank.read(os.path.join(self.root, r['file']))[:r['on'] - 1200].mean(1)
                if len(x) >= 3000: p.append((np.abs(stft(x, R, nperseg=2048, noverlap=1536, boundary=None, padded=False)[2]) ** 2).mean(1))
            self.hiss[k] = np.median(p, 0) if len(p) > 1 else None
        return self.hiss[k]
    @functools.lru_cache(maxsize=400)
    def note(self, name, i):
        r = self.rows(name)[i]; x = bank.read(os.path.join(self.root, r['file'])); struck = bank.SETS[{'violins2': 'violins'}.get(name, name)][2]
        x = x[:r['on'] + int((6.5 if not struck else 5) * R)]
        n = None if struck else self.noise(name, r['layer'])
        if n is not None:
            f, _, z = stft(x.T, R, nperseg=2048, noverlap=1536); p = uniform_filter1d((np.abs(z) ** 2).mean(0), 5, axis=1)
            g = np.sqrt(np.clip(1 - 1.6 * n[:, None] / (p + 1e-20), .04, 1)); g = uniform_filter1d(g, 3, axis=0); x = istft(z * g, R, nperseg=2048, noverlap=1536)[1].T[:len(x)]
        # Some recordings stop before the string does.
        g = min(int(.12 * R), len(x)); x[-g:] *= (np.cos(np.linspace(0, np.pi / 2, g)) ** 2)[:, None]
        # The rumble under the lowest string belongs to the street.
        x = sosfilt(butter(2, max(24, .55 * r['hz'] if r['hz'] > 45 else 28), 'high', fs=R, output='sos'), x, axis=0)
        k = kweight(x).mean(1); e = moving(k ** 2, 882); on = r['on']
        hold = np.sqrt(np.mean(k[on:on + int(.35 * R)] ** 2)) if struck else np.sqrt(np.mean(k[on + int(.35 * R):on + int(2.2 * R)] ** 2))
        rise = on if struck else on + int(np.argmax(e[on:on + R] > .6 * hold))
        if struck:
            # Where the finger lets go: the steepest place before the top.
            top = on + int(np.argmax(e[on:on + int(.12 * R)])); d = np.diff(moving(k ** 2, 220)[max(0, on - 900):top + 1]); rise = max(0, on - 900) + int(np.argmax(d)) if len(d) else on
        up = resample_poly(x, 2, 1, axis=0)
        return spline_filter1d(up, 3, axis=0).astype(np.float32), rise, float(hold), r
    def pick(self, name, key, layer, turn):
        # The nearest recorded note. A second one nearly as near takes turns with it.
        q = [(abs(r['midi'] - key), i) for i, r in enumerate(self.rows(name)) if r['layer'] == layer and r['sure'] > .8 and os.path.basename(r['file']) not in FAULTY]
        q.sort(); near = [i for d, i in q if d < q[0][0] + 1.25 and d < 3.2] or [q[0][1]]
        return near[turn % len(near)]
# A finger or a bow that clicks. The other takes of the note are clean.
FAULTY = {'BKCtbss_Pizz_E1_v3_rr1.wav', 'ViolaEns_pizz_E2_v2_rr2.wav'}
def play(up, start, ratio, n):
    p = start * 2 + np.arange(n) * ratio * 2
    keep = p < len(up) - 3; out = np.zeros((n, 2), np.float32); q = p[keep]
    for c in (0, 1): out[keep, c] = map_coordinates(up[:, c], [q], order=3, prefilter=False, mode='nearest')
    return out
def tilt(x, amount, at=2200):
    # Softer is also darker: what lies above is taken back.
    if amount < .3: return x
    low = sosfilt(butter(1, at, fs=R, output='sos'), x, axis=0); return low + (x - low) * db(-amount)
# The running mean can fall a hair below nothing.
moving = lambda p, n: np.sqrt(np.maximum(uniform_filter1d(p, n), 0) + 1e-18)
raised = lambda n: np.sin(np.linspace(0, np.pi / 2, max(n, 2)))

# ---------------------------------------------------------------- one part
def perform(b, name, text, when, total, loop, rng, jitter):
    notes, marks, _ = read(text); loud = dynamics(marks); pad = int(1.5 * R); out = np.zeros((int(total * R) + pad * 6, 2), np.float32); told = []
    base = name if name != 'violins2' else 'violins'; struck = bank.SETS[base][2]; layers = sorted({r['layer'] for r in b.rows(name)})
    # A player is a little early or late for a while, not at random from note to note.
    far = max([60] + [int(n['at']) // 7 + 5 for n in notes]); drift = np.interp(np.arange(0, far * 7 - 20), np.arange(0, far * 7, 7), rng.normal(0, .006 * jitter, far)); mean = np.mean([k for n in notes for k in n['keys']] or [60])
    # A phrase is what is played on one breath.
    phrases, now = [], []
    for n in notes:
        if not n['tied'] and now: phrases.append(now); now = []
        now.append(n)
    if now: phrases.append(now)
    for ph in phrases:
        a, z = ph[0]['at'], ph[-1]['at'] + ph[-1]['long']
        for n in ph: n['arc'] = (a, z)
    turn = 0
    for i, n in enumerate(notes):
        t0, t1 = float(when(n['at'])), float(when(n['at'] + n['long'])); off = float(drift[int(n['at'])]) + rng.normal(0, .004 * jitter); lean = 1.5 if n['lean'] else 0
        for j, key in enumerate(n['keys']):
            turn += 1; d = float(loud(n['at'] + 1e-3)); gain = SEAT[name][0] + rng.normal(0, .55 * jitter) + lean
            if struck:
                # Hands: the first beat of three is a little heavier than the others.
                L = layers[-1] if len(layers) == 1 or d > (.4 if name.startswith('pizz') else .55) else layers[-2]
                if name == 'harp': L = min(layers, key=lambda l: min(abs(r['midi'] - key) for r in b.rows(name) if r['layer'] == l) + (3 if l == 2 and key < 95 else 0))
                up, on, hold, r = b.note(name, b.pick(name, key, L, turn)); ratio = bank.hz(key) / r['hz']
                # A harp does not grow with the orchestra.
                if name == 'harp': gain -= max(0, d - .6) * 13
                roll = j * (.021 if name == 'harp' else .004) - (len(n['keys']) - 1) * (.008 if name == 'harp' else .002); start = t0 + off + roll
                pre = .012; ring = {'harp': 1.6, 'pizz-bass': .9}.get(name, .5) + (t1 - t0 if not n['short'] else 0); go = {'harp': .9, 'pizz-bass': .5}.get(name, .25)
                m = int((pre + ring + go) * R); x = play(up, on - pre * R * ratio, ratio, m); env = np.ones(m, np.float32); f = int(.006 * R); env[:f] = raised(f) ** 2; g = int(go * R); env[-g:] = raised(g)[::-1] ** 1.5
                x = tilt(x * env[:, None], max(0, (.7 - d) * 9)) * db(level(d) + gain) / hold * .1; first = start - pre
                told.append((start, key, d, t1 - t0))
            else:
                att, cross, rel = TOUCH[name]
                # Before a rest nobody stops at once: the bow leaves the string and it rings.
                gap = notes[i + 1]['at'] - n['at'] - n['long'] if i + 1 < len(notes) else 9
                rel *= rng.uniform(.8, 1.35) * (2.3 if gap >= .25 and name in STRINGS else 1.6 if gap >= .25 else 1)
                if n['tied']: att = cross / 2
                start = t0 + off * (.6 if n['tied'] else 1) + (.04 if name in STRINGS and not n['tied'] else 0); end = t1 + (cross / 2 if n['on'] else -(.05 if n['breath'] else 0) + rel * .55); fade = cross if n['on'] else rel
                n_ = int((end - start + att) * R); s = start - att + np.arange(n_) / R; beat = np.interp(s, [t0, t1], [n['at'], n['at'] + n['long']])
                a, z = n['arc']; u = np.clip((beat - a) / max(z - a, .5), 0, 1); dyn = loud(beat)
                # A phrase opens and closes, a long note breathes, and higher is a little more.
                curve = level(dyn) + 1.6 * np.sin(np.pi * u ** .85) - .9 + .11 * np.clip(key - mean, -9, 9)
                if n['long'] >= 2: curve += .9 * np.sin(np.pi * np.clip((s - t0) / (t1 - t0), 0, 1)) - .3
                if name in STRINGS: w = np.clip((dyn - .22) / .4, 0, 1); mix = [(layers[0], .62 * np.cos(w * np.pi / 2)), (layers[-1], np.sqrt(1 - (.62 * np.cos(w * np.pi / 2)) ** 2))]
                else: k = int(np.clip(round((float(np.mean(dyn)) - .3) / .5 * (len(layers) - 1)), 0, len(layers) - 1)); mix = [(layers[k], np.ones(n_))]
                x = np.zeros((n_, 2), np.float32)
                for L, part in mix:
                    if part.max() < .05: continue
                    pick = [r for r in b.rows(name) if r['layer'] == L]
                    if min(abs(r['midi'] - key) for r in pick) > 4.5: L = 0
                    up, on, hold, r = b.note(name, b.pick(name, key, L, turn)); ratio = bank.hz(key) / r['hz']
                    # Slurred notes come in after their own beginning, others with it.
                    lead = att * R * ratio; more = rng.uniform(.14, .34) * R if n['tied'] and name in STRINGS else (.03 * R if n['tied'] else 0)
                    y = play(up, max(0, on + more - lead), ratio, n_)
                    # Most of the swelling of the recorded player goes, for ours is written.
                    e = moving(kweight(y).mean(1) ** 2, int(.24 * R)) / hold; y *= (np.clip(e, .25, 4) ** (-.75 if name in STRINGS else -.55))[:, None].astype(np.float32); x += y * (part / hold)[:, None].astype(np.float32)
                env = np.ones(n_); f = min(int((cross if n['tied'] else att * .95) * R), n_ // 2); env[:f] = raised(f) if n['tied'] else raised(f) ** 1.5; f = min(int(fade * R), n_ // 2); env[-f:] *= raised(f)[::-1] if n['on'] else raised(f)[::-1] ** 1.6
                x = tilt(x, max(0, (.75 - float(np.mean(dyn))) * (10 if name in STRINGS else 6)), 2600) * (env * db(curve + gain) * .1)[:, None].astype(np.float32); first = start - att
                told.append((start, key, d, t1 - t0))
            q = int(round((first + 1.5) * R)); m = min(len(x), len(out) - q)
            if q < 0: x = x[-q:]; q = 0; m = min(len(x), len(out))
            out[q:q + m] += x[:m]
    return out, told
def drums(b, list_, when, total, rng):
    out = {}
    for hit in list_:
        name, key, beat, mark = hit[:4]; t = float(when(beat)); d = MARK[mark]; files = bank.STRUCK[name]; roll = name == 'timp-roll'
        if name.startswith('timp'):
            midi = NOTE[key[:-1]] + 12 * (int(key[-1]) + 1); best = min(DRUMS, key=lambda q: abs(q[1] - midi)); f = files[int(rng.integers(len(files)))].format(best[0]); ratio = 2 ** ((midi - best[1]) / 12)
        else: f = files[int(rng.integers(len(files)))] if name != 'swell' else files[0]; ratio = 1
        x = bank.read(os.path.join(b.root, f)); m = moving(x.mean(1) ** 2, 441); top = int(np.argmax(m)); on = int(np.argmax(m > .1 * m[top]))
        up = spline_filter1d(resample_poly(x, 2, 1, axis=0), 3, axis=0).astype(np.float32)
        k = np.sqrt(np.mean(kweight(x).mean(1)[top - (0 if not roll else 2000):top + 12000] ** 2)); before = (top / R if name == 'swell' else .01); start = 0 if name == 'swell' else max(0, on - .01 * R)
        n = int(((hit[4] if roll else 3.2) + before) * R) if not roll else int((float(when(beat + hit[4])) - t + .35) * R); y = play(up, start, ratio, n); env = np.ones(n); g = int(.9 * R) if not roll else int(.35 * R); g = min(g, n // 2); env[-g:] = raised(g)[::-1] ** 1.5; env[:200] *= np.linspace(0, 1, 200)
        # A roll grows towards the bar that it leads to. After its top a cymbal is damped by hand.
        if roll: env *= db(np.linspace(-13, 0, n))
        if name == 'swell': a = int((before + .5) * R); q = np.arange(max(0, n - a)); env[a:] *= np.exp(-q / R / .55); env[:a] *= db(np.interp(np.arange(a) / R, [0, max(.1, before - 1.6), before], [-60, -26, 0])) if before > 1.7 else 1
        y = y * (env * db(level(d) + SEAT[name][0]) / k * .1)[:, None].astype(np.float32)
        o = out.setdefault(name, [np.zeros((int(total * R) + int(9 * R), 2), np.float32), []]); q = int(round((t - before + 1.5) * R)); s = max(0, -q); m_ = min(len(y) - s, len(o[0]) - q - s); o[0][q + s:q + s + m_] += y[s:s + m_]; o[1].append((t, key or name, d, 1))
    return out
# The pitch of the five drums, from their spectra: a drum sounds at its first mode, with
# a second one a fifth above that is often the louder of the two.
DRUMS = [(1, 41.46), (2, 46.80), (3, 49.48), (4, 52.42), (5, 54.56)]

# ---------------------------------------------------------------- the room
SIZE = (21., 34., 12.5); MICS = ((9.6, 10., 3.2), (11.4, 10., 3.2))
def early(right, away):
    # A hall of wood and plaster: where the walls send the sound back, up to three times.
    out = np.zeros((int(.16 * R), 2)); src = (10.5 + right, 10. + away, 1.3); lengths = []
    for nx in range(-3, 4):
        for ny in range(-3, 4):
            for nz in range(-2, 3):
                order = abs(nx) + abs(ny) + abs(nz)
                if order > 3: continue
                p = [n * s + (c if n % 2 == 0 else s - c) for n, s, c in zip((nx, ny, nz), SIZE, src)]
                for c, m in enumerate(MICS):
                    v = np.subtract(p, m); r = float(np.sqrt(v @ v)); side = v[0] / r * (1 if c else -1)
                    # Each microphone looks outwards a little and hears its own side better.
                    g = (.68 + .32 * side) * .80 ** order / r * (.7 if abs(nz) and order else 1)
                    if not order: lengths.append(r)
                    t = r / 343 * R; i = int(t); f = t - i
                    if i + 1 < len(out): out[i, c] += g * (1 - f); out[i + 1, c] += g * f
    direct = min(lengths); a = out[max(0, int(direct / 343 * R) - 30):]
    # The direct sound keeps its colour, the walls take the edge off theirs.
    first = a[:90].copy(); rest = a.copy(); rest[:90] = 0; rest = sosfilt(butter(1, 5200, fs=R, output='sos'), rest, axis=0)
    # A small part is spread in time, for a wall is not a mirror.
    grain = np.random.default_rng(5).normal(0, 1, (160, 2)) * np.exp(-np.arange(160) / 45)[:, None]; grain /= np.sqrt((grain ** 2).sum(0)); rest = np.stack([.75 * rest[:, c] + .65 * fftconvolve(rest[:, c], grain[:, c])[:len(rest)] for c in (0, 1)], 1)
    return first * direct, rest * direct, direct
def tail(seconds=(2.15, 1.95, 1.75, 1.35, .85, .5), edges=(250, 700, 2000, 4500, 9000)):
    # What stays when the walls can no longer be told apart: noise that dies away, the
    # high part first, not the same for both ears.
    rng = np.random.default_rng(11); n = int(3.0 * R); t = np.arange(n) / R; out = np.zeros((n, 2))
    for i, s in enumerate(seconds):
        x = rng.normal(0, 1, (n, 2))
        if i: x = sosfilt(butter(2, edges[i - 1], 'high', fs=R, output='sos'), x, axis=0)
        if i < len(edges): x = sosfilt(butter(2, edges[i], fs=R, output='sos'), x, axis=0)
        out += x * (10 ** (-3 * t / s))[:, None] * (1, .95, .9, .75, .5, .25)[i]
    out[:, 1] = .25 * out[:, 0] + .97 * out[:, 1]; g = np.clip(t / .035, 0, 1) ** 1.5; out *= g[:, None]; out = sosfilt(butter(2, 110, 'high', fs=R, output='sos'), out, axis=0)
    return out / np.sqrt((out ** 2).sum(0).mean())
def place(x, name, right=None):
    _, seat, away, wide = SEAT[name]; right = seat if right is None else right; first, rest, r = early(right, away); mid = x.mean(1, keepdims=True); own = mid + (x - mid) * wide; g = np.abs(first).max(0); g = g / np.sqrt((g ** 2).mean())
    # The direct sound with the width of the desk, and what the walls make of its middle.
    near = own * g; m = mid[:, 0]; lag = int(np.argmax(np.abs(first[:, 1])) - np.argmax(np.abs(first[:, 0])))
    if lag > 0: near[lag:, 1] = near[:-lag, 1].copy()
    elif lag < 0: near[-lag:, 0] = near[:lag, 0].copy()
    walls = np.stack([fftconvolve(m, rest[:, c])[:len(m)] for c in (0, 1)], 1); far = (r / 6) ** .55
    return near + walls * .62 * far, m * far

# ---------------------------------------------------------------- the desk
def squeeze(x, over, ratio, loop):
    # Slow hands on the fader: the loudest bars come down a little.
    k = kweight(x); e = uniform_filter1d((k ** 2).mean(1), int(.4 * R), mode='wrap' if loop else 'constant'); l = 10 * np.log10(e + 1e-9); knee = 6; o = l - over
    red = np.where(o < -knee / 2, 0, np.where(o > knee / 2, o, (o + knee / 2) ** 2 / (2 * knee))) * (1 - 1 / ratio); red = uniform_filter1d(red, int(.25 * R), mode='wrap' if loop else 'nearest'); return x * db(-red)[:, None], float(red.max())
def lufs(x):
    k = kweight(x) ** 2; n, h = int(.4 * R), int(.1 * R); c = np.concatenate([[0], np.cumsum(k.sum(1))]); i = np.arange(0, max(1, len(x) - n), h); p = (c[np.minimum(i + n, len(x))] - c[i]) / n; l = -.691 + 10 * np.log10(p + 1e-12); q = p[l > -70]; g = -.691 + 10 * np.log10(q.mean()) - 10; q = p[l > g]; return -.691 + 10 * np.log10(q.mean())
def peak(x): return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-9)
def hold(x, top, loop):
    # No tip goes over the edge: the gain is down before it comes.
    from scipy.ndimage import minimum_filter1d
    u = np.abs(resample_poly(x, 4, 1, axis=0)).max(1); u = u[:len(x) * 4].reshape(-1, 4).max(1); g = np.minimum(1, db(top) / (u + 1e-9)); w = int(.012 * R); mode = 'wrap' if loop else 'nearest'; g = uniform_filter1d(minimum_filter1d(g, w * 2 + 1, mode=mode), w, mode=mode); return x * g[:, None], 20 * np.log10(g.min())
LOUD = {'menu': (-23, 2.0), 'opening': (-18, 2.0), 'opening-small': (-20, 2.0), 'prize': (-18, 2.0), 'hymn': (-19, 2.0), 'lap': (-18, 2.0), 'arrival': (-19, 2.0), 'freestyle': (-19, 2.0), 'sting': (-24, 1.5)}
WET = {'menu': .95, 'opening': .68, 'opening-small': .7, 'prize': .7, 'hymn': .9, 'lap': .7, 'arrival': .9, 'freestyle': .7, 'sting': .7}
# The library was recorded warm. A little air, in decibels above 2 kHz.
AIR = {'menu': 3.5, 'opening': 3, 'opening-small': 5, 'prize': 2.5, 'hymn': 2.5, 'lap': 2.5, 'arrival': 2.5, 'freestyle': 2.5, 'sting': 6}
def render(b, name, out):
    piece = score.PIECES[name]; loop = piece.get('loop', False); when, long = clock(piece); # A circle is a whole number of samples long at 44.1 and at 48 kHz, so that the join is exact.
    total = round(long * 300) / 300 if loop else piece.get('ends', long + piece.get('lead', 0) + 2.6); rng = np.random.default_rng(sum(map(ord, name))); jitter = piece.get('jitter', 1)
    stems, told = {}, {}
    for part, text in piece['parts'].items():
        x, t = perform(b, part, text, when, total, loop, rng, jitter); stems[part] = x; told[part] = t
    for part, (x, t) in drums(b, piece.get('struck', []), when, total, rng).items(): stems[part] = x; told[part] = t
    n = max(map(len, stems.values())) + int(3.2 * R); dry = np.zeros((n, 2)); send = np.zeros(n)
    for part, x in stems.items(): y, m = place(np.concatenate([x, np.zeros((n - len(x), 2), np.float32)]), part, piece.get('seats', {}).get(part)); dry += y; send += m
    room = tail(); wet = np.stack([fftconvolve(send, room[:, c])[:n] for c in (0, 1)], 1); mix = dry + wet * WET[name]
    pad = int(1.5 * R); L = int(round(total * R))
    if loop:
        # A circle: what is before the first bar is the end of the last, and what rings
        # after the last falls into the first.
        ring = np.zeros((L, 2)); i = (np.arange(n) - pad) % L
        for c in (0, 1): ring[:, c] = np.bincount(i, mix[:, c], L)
        mix = ring
    else:
        mix = mix[pad:][:L]; mix[:200] *= np.linspace(0, 1, 200)[:, None]; g = int(min(1.1, total * .3) * R); mix[-g:] *= (raised(g)[::-1] ** 1.5)[:, None]
    low = sosfilt(butter(1, 2000, fs=R, output='sos'), np.concatenate([mix[-R:], mix]) if loop else mix, axis=0)[-L:]; mix = mix + (mix - low) * (db(AIR[name]) - 1)
    if 'ride' in piece: x, y = zip(*piece['ride']); mix *= db(np.interp(np.arange(L) / R, when(np.array(x, float)), y))[:, None]
    target, ratio = LOUD[name]; mix *= db(target - lufs(mix)); mix, red = squeeze(mix, target + 2, ratio, loop); mix *= db(target - lufs(mix)); mix, tip = hold(mix, -1.6, loop); mix *= db(target - lufs(mix))
    os.makedirs(out, exist_ok=True); sf.write(os.path.join(out, name + '.wav'), mix, R, 'PCM_24'); np.savez_compressed(os.path.join(out, name + '-parts.npz'), told=np.array([(p, t, str(k), d, l) for p, q in told.items() for t, k, d, l in q], dtype=object), **{p: x.mean(1).astype(np.float32)[pad:] for p, x in stems.items()})
    print(f'{name}: {len(mix) / R:.3f} s, {lufs(mix):.1f} LUFS, true peak {peak(mix):.1f} dB, compressor {red:.1f} dB, limiter {tip:.1f} dB, left minus right {10 * np.log10((mix[:, 0] ** 2).mean() / (mix[:, 1] ** 2).mean()):.1f} dB', flush=True)
if __name__ == '__main__':
    root, work, out, *names = sys.argv[1:]; b = Bank(root, os.path.join(work, 'survey.json'))
    for name in names or score.PIECES: render(b, name, out)

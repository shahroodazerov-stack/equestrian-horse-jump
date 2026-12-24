# The notes of the orchestra: which file is which pitch, where it begins, how loud
# it is and how long it holds. Names in the library are an octave low, and players
# are never exactly on the note, so everything is measured and kept in a list.
import json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, resample_poly
RATE = 44100
PC = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
# name: folder, soft to loud, seconds to skip at most, plucked or struck
SETS = {
 'violins': ('Strings/Violin Section/susVib', ['v1', 'v2'], 0),
 'violas': ('Strings/Viola Section/susvib', ['v1', 'v2'], 0),
 'cellos': ('Strings/Cello Section/susvib', ['v1', 'v3'], 0),
 'bass': ('Strings/Solo Contrabass/SusVib', ['v1', 'v3'], 0),
 'violin': ('Strings/Solo Violin/Arco Vib', ['p', 'f'], 0),
 'horn': ('Brass/F Horn/sus', ['v1', 'v2', 'v3', 'v4'], 0),
 'clarinet': ('Woodwinds/Clarinet/susLong', ['v1', 'v2', 'v3'], 0),
 'oboe': ('Woodwinds/Oboe/Vib', ['v1', 'v3'], 0),
 'flute': ('Woodwinds/Flute/susvib', ['v1'], 0),
 'bassoon': ('Woodwinds/Bassoon/vib', ['v1', 'v2'], 0),
 'harp': ('Strings/Harp', ['mp', 'mf', 'f'], 1),
 'pizz-violins': ('Strings/Violin Section/Pizz', ['v1', 'v2'], 1),
 'pizz-violas': ('Strings/Viola Section/pizz', ['v1', 'v2'], 1),
 'pizz-cellos': ('Strings/Cello Section/pizzT', ['v1', 'v2'], 1),
 'pizz-bass': ('Strings/Solo Contrabass/Pizz', ['v1', 'v3'], 1),
 'spic-violins': ('Strings/Violin Section/Spic', ['v1', 'v2'], 1),
 'spic-violas': ('Strings/Viola Section/spic', ['v1', 'v2'], 1),
 'spic-cellos': ('Strings/Cello Section/spic', ['v1', 'v2'], 1),
 'glock': ('Percussion/Glock', ['medium'], 1),
}
# Drums and cymbals have a file each and no written pitch.
STRUCK = {
 'timp-soft': [f'Percussion/Timpani/Timpani{{}}_Hit_v1_rr{r}_Sum.wav' for r in (1, 2)],
 'timp-roll': ['Percussion/Timpani/Rolls/Timpani{}_Roll_v3_rr1_Sum.wav'],
 'swell': ['Percussion/susCymb1-cresc-Median_v1.wav', 'Percussion/susCymb1-cresc-Long_v1.wav', 'Percussion/susCymb1-cresc-Short_v1.wav'],
 'brush': ['Percussion/susCymb1-hit_pp_rr1.wav', 'Percussion/susCymb1-hit_pp_rr2.wav', 'Percussion/susCymb1-hit_mp_rr1.wav'],
 'triangle': ['Percussion/Triangle6-Hit_v1_rr1_Sum.wav', 'Percussion/Triangle6-Hit_v1_rr2_Sum.wav'],
}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def summit(a, j):
    # Where the top of a hill really lies, between three points.
    d = a[j - 1] - 2 * a[j] + a[j + 1]
    return j + (np.clip(.5 * (a[j - 1] - a[j + 1]) / d, -1, 1) if d < 0 else 0)
def read(path):
    x, rate = sf.read(path, dtype='float64', always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    if rate != RATE: x = resample_poly(x, RATE, rate, axis=0)
    return x[:, :2]
def pitch(x, near):
    # The lag at which the note repeats, near the pitch that its name gives.
    n = min(len(x), 32768); x = x[:n] * np.hanning(n)
    f = np.fft.rfft(x, 2 * n); a = np.fft.irfft(np.abs(f) ** 2)[:n]; a = a / a[0]
    best = (-9, 0)
    for k in (-1, 0, 1, 2):
        m = near + 12 * k; lo, hi = RATE / hz(m + .8), RATE / hz(m - .8)
        if hi > n / 3: continue
        i = np.arange(int(lo), int(hi) + 2); j = i[np.argmax(a[i])]
        lag = summit(a, j)
        # Many periods later the same lag is known a hundred times more exactly.
        for times in (4, 12, 30):
            c = lag * times
            if c + 3 > n / 2: break
            w = max(2, int(lag * .08)); r = np.arange(int(c) - w, int(c) + w + 1); lag = summit(a, r[np.argmax(a[r])]) / times
        # A period of two notes repeats as well. The shorter one wins.
        s = a[j] + .012 * k
        if s > best[0] + (.05 if k > 0 and best[0] < .5 else 0): best = (s, RATE / lag)
    return best[1], best[0]
def look(path, label, struck):
    x = read(path); m = x.mean(1); step = 441
    e = np.sqrt(np.convolve(m ** 2, np.ones(step) / step, 'same')[::step]) + 1e-9; top = e.max(); peak = int(np.argmax(e))
    on = int(np.argmax(e > top * (.06 if struck else .035))) * step
    after = np.nonzero(e > top * .03)[0][-1] * step
    a = on + (int(.03 * RATE) if struck else int(.35 * RATE)); f, sure = pitch(m[a:a + 40000], label)
    # Loud is what the held part gives. For a pluck the first third of a second.
    hold = m[on:on + int(.35 * RATE)] if struck else m[on + int(.3 * RATE):on + int(1.6 * RATE)]
    return {'on': on, 'end': int(min(after, len(m) - 1)), 'hz': round(float(f), 3), 'sure': round(float(sure), 3), 'rms': round(float(np.sqrt(np.mean(hold ** 2))), 6)}
def survey(root, keep):
    if os.path.exists(keep): return json.load(open(keep))
    out = {}
    for name, (folder, layers, struck) in SETS.items():
        rows = []
        for f in sorted(os.listdir(os.path.join(root, folder))):
            q = re.match(r'.*?_([A-G]#?)(\d)_(' + '|'.join(layers) + r')(?:_(?:rr|RR)?(\d))?', f)
            g = q or re.match(r'.*?_([A-G]#?)(\d)()()\.wav', f)
            if not g or not f.endswith('.wav'): continue
            label = 12 * (int(g[2]) + 1) + PC[g[1]]; r = look(os.path.join(root, folder, f), label, struck)
            midi = 69 + 12 * np.log2(r['hz'] / 440)
            rows.append({'file': folder + '/' + f, 'label': label, 'midi': round(float(midi), 3), 'layer': layers.index(g[3]) if g[3] in layers else 0, 'take': int(g[4] or 1), **r})
        # The library counts octaves its own way. One shift for a whole folder.
        shift = int(np.round(np.median([(r['midi'] - r['label']) / 12 for r in rows]))) * 12
        for r in rows:
            r['note'] = r['label'] + shift; off = r['midi'] - r['note']; off -= 12 * round(off / 12); r['cents'] = round(100 * off)
        out[name] = rows
    json.dump(out, open(keep, 'w'), indent=0); return out
if __name__ == '__main__':
    s = survey(sys.argv[1], sys.argv[2])
    for k, rows in s.items():
        print(k, 'shift', rows[0]['note'] - rows[0]['label'], len(rows), 'notes', sorted({r['note'] for r in rows}), 'cents', min(r['cents'] for r in rows), max(r['cents'] for r in rows))
        for l in sorted({r['layer'] for r in rows}):
            q = [r for r in rows if r['layer'] == l]; print('   layer', l, len(q), 'dB', *np.round(20 * np.log10([r['rms'] for r in q])).astype(int), ' hold s', round(min(r['end'] - r['on'] for r in q) / RATE, 1), '-', round(max(r['end'] - r['on'] for r in q) / RATE, 1))

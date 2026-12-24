# The rules of the craft, by machine: python3 harmony.py. Notes that an instrument does
# not have, fifths and octaves in parallel between two voices, and semitones that rub.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import score
from score import NOTE
from render import read
LOW_HIGH = {'violins': (55, 88), 'violins2': (55, 81), 'violas': (48, 76), 'cellos': (36, 69), 'bass': (28, 55), 'clarinet': (50, 84), 'oboe': (58, 84), 'horn': (41, 74), 'harp': (28, 98),
 'pizz-violins': (55, 84), 'pizz-violas': (48, 74), 'pizz-bass': (28, 50), 'spic-violas': (48, 72), 'spic-cellos': (36, 62), 'spic-violins': (55, 84)}
name = lambda m: [k for k, v in NOTE.items() if v == m % 12][0] + str(m // 12 - 1)
def held(notes): return [(n['at'], n['at'] + n['long'], k) for n in notes for k in n['keys']]
def double(l, m, t):
    # Four beats around: the same steps in both.
    f = lambda l: [(a, k % 12) for a, z, k in l if t - 3 <= a <= t + 3]
    return len(set(f(l)) & set(f(m))) >= .6 * max(len(f(l)), len(f(m)), 1)
bad = 0
for title, piece in score.PIECES.items():
    parts = {p: read(t) for p, t in piece['parts'].items()}; total = piece['bars'] * 4
    for p, (notes, _, bars) in parts.items():
        want = [min(4 * i, total) for i in range(len(bars))]
        if [round(b, 4) for b in bars] != [round(w, 4) for w in want]: bad += 1; print(title, p, 'bars do not add up', next((i + 1, b, w) for i, (b, w) in enumerate(zip(bars, want)) if abs(b - w) > 1e-3))
        lo, hi = LOW_HIGH[p]; out = [(n['at'] // 4 + 1, name(k)) for n in notes for k in n['keys'] if not lo <= k <= hi]
        if out: bad += 1; print(title, p, 'out of range', out)
    # Voices that hold: what two of them do together, from one moment to the next.
    lines = {p: held(n) for p, (n, *_) in parts.items() if not p.startswith(('harp', 'pizz', 'spic'))}; at = lambda l, t: next((k for a, z, k in l if a <= t < z), None)
    names = list(lines); times = sorted({a for l in lines.values() for a, *_ in l})
    for i, p in enumerate(names):
        for q in names[i + 1:]:
            for t, u in zip(times, times[1:]):
                a, b, c, d = at(lines[p], t), at(lines[q], t), at(lines[p], u), at(lines[q], u)
                if None in (a, b, c, d) or a == c or b == d or (a < c) != (b < d): continue
                x, y = abs(a - b) % 12, abs(c - d) % 12
                # Two parts on one melody, an octave apart, are a doubling and not a fault.
                if x == y == 7 or x == y == 0 and {p, q} != {'cellos', 'bass'} and not double(lines[p], lines[q], t): print(f'{title} bar {t // 4 + 1:.0f} beat {t % 4 + 1:g}: {p} {name(a)}-{name(c)}, {q} {name(b)}-{name(d)}: ' + ('fifths' if x == 7 else 'octaves'))
    everyone = {p: held(n) for p, (n, *_) in parts.items()}
    for i, p in enumerate(everyone):
        for q in list(everyone)[i + 1:]:
            for a, z, k in everyone[p]:
                for b, y, m in everyone[q]:
                    both = min(z, y) - max(a, b)
                    if both >= .5 and abs(k - m) % 12 in (1, 11) and abs(k - m) < 15: print(f'{title} bar {max(a, b) // 4 + 1:.0f} beat {max(a, b) % 4 + 1:g}: {p} {name(k)} against {q} {name(m)} for {both:g} beats' + (' CLOSE' if abs(k - m) in (1, 13) else ''))
print('bars and ranges: ' + ('see above' if bad else 'all in order'))

# The music of the freestyle: ten movements at 96 to the minute, and each begins on the bar at
# which web/score.ts says that the horse begins his. The same two thoughts as everywhere in the
# game, and every gait has its own hands under them: a trot has two beats, a canter three and a
# breath, a passage hangs between the beats, and a walk has a harp and all the time there is.
import re
from score import THEME, SECOND, NOTE, up, mark, join, feet, harp, trot, walk
NAMES = {v: k for k, v in NOTE.items()}
def shift(text, steps):
    def one(m): k = NOTE[m[1]] + int(m[2]) * 12 + steps; return NAMES[k % 12] + str(k // 12)
    return re.sub(r'([A-G]#?)(\d)(?=[+:, ]|$)', one, text)
def bring(bar, steps, low, high):
    # In another key, and in the octave that this instrument has.
    bar = shift(bar, steps); keys = lambda b: [NOTE[a] + 12 * (int(o) + 1) for a, o in re.findall(r'([A-G]#?)(\d)(?=[+:, ])', b)]
    while keys(bar) and min(keys(bar)) < low: bar = shift(bar, 12)
    while keys(bar) and max(keys(bar)) > high and min(keys(bar)) - 12 >= low: bar = shift(bar, -12)
    return bar
# The harmony, two for a bar: the bass, two inner voices, two upper ones.
FIRST = [('D2 D2', 'F#3+A3 F#3+A3', 'D4+F#4 F#4+A4'), ('G1 B1', 'B3+D4 F#3+D4', 'D4+G4 D4+F#4'), ('E2 G1', 'G3+B3 G3+B3', 'E4+G4 E4+B4'), ('A1 E2', 'G3+C#4 G3+C#4', 'E4+A4 E4+G4'),
         ('B1 A1', 'F#3+D4 F#3+D4', 'D4+F#4 F#4+A4'), ('F#1 A1', 'A3+C#4 F#3+D4', 'C#4+F#4 D4+F#4'), ('G1 G#1', 'G3+B3 B3+D4', 'D4+G4 E4+B4'), ('A1 D2', 'G3+C#4 F#3+D4', 'E4+G4 D4+F#4')]
LAST = [tuple(' '.join(n.replace('r:.5', '').split(':')[0] for n in re.findall(r'[A-G][^ ]*:\.5', v)) for v in w) for w in walk]
# A bow holds what a finger only touches, and so the ninth has to go.
LAST[6] = (LAST[6][0], LAST[6][1], 'G4+B4 D4+B4')
FIVE = [('A1 A1', 'G3+C#4 G3+C#4', 'E4+A4 E4+G4')]           # the way into another key
TONIC = [('D2 D2', 'F#3+A3 F#3+A3', 'D4+F#4 D4+F#4')]
two = lambda s: s.split()
# What the hands do with such a bar.
def feet_of(c, n=None): return [feet(two(b), two(m), two(h)) for b, m, h in c]
def even(chords): return trot(*chords)
def off(c): return ' '.join(f'r:.5 {x}:.5. r:.5 {x}:.5.' for x in two(c))
def lift(c): return ' '.join(f'r:1 {x}:.5. r:.5' for x in two(c))
def step(c): return ' '.join(f'{x}:.5. r:1.5' for x in two(c))
def held(c, k, tail=True):
    a, b = (x.split('+')[k] if '+' in x else x for x in two(c)); return f'{a}:4,' if a == b else f'{a}:2 {b}:2,'
def waves(b, m, h):
    # A harp in a walk: up, and down again, and then it waits.
    x, y = two(m)[0].split('+'); u, v = two(h)[1].split('+'); return f'{shift(two(b)[0], 12)}:1 {x}:.5 {y}:.5 {u}:.5 {v}:1.5'
def ripple(b, m, h):
    out = []
    for i in (0, 1): x, y = two(m)[i].split('+'); u, v = two(h)[i].split('+'); out += [x, y, u, v]
    return ' '.join(f'{x}:.5' for x in out)
RANGE = {'violins': (55, 88), 'violins2': (55, 80), 'violas': (48, 74), 'cellos': (36, 67), 'bass': (28, 50), 'clarinet': (52, 82), 'oboe': (60, 84), 'horn': (43, 70), 'harp': (28, 96),
 'pizz-violins': (55, 84), 'pizz-violas': (48, 74), 'pizz-bass': (28, 50), 'spic-violas': (48, 72), 'spic-cellos': (36, 60)}
PARTS = {p: [] for p in RANGE}
STRUCK, STARTS = [], []
def section(bars, key, chords, lines, loud, struck=()):
    # `lines` are parts with a list of bars, or with what is done to every chord.
    start = len(PARTS['violins']); STARTS.append(start); assert len(chords) == bars, (start, bars, len(chords))
    for p in RANGE:
        v = lines.get(p); own = 0
        if v is None: PARTS[p] += ['r:4'] * bars; continue
        if callable(v): v = [v(*c) for c in chords]
        v = list(v) + ['r:4'] * (bars - len(v)); low, high = RANGE[p]; m = loud.get(p, loud['all'])
        for i, b in enumerate(v):
            b = bring(b, key, low, high)
            # How loud the section goes: marks at some of its bars.
            if i in m: b = f'@{m[i]} ' + b
            PARTS[p].append(b)
    for n, k, b, *q in struck: STRUCK.append((n, k and shift(k + ':', key)[:-1], start * 4 + b, *q))
PAD = {'violas': lambda b, m, h: held(m, 0), 'violins2': lambda b, m, h: held(h, 0), 'cellos': lambda b, m, h: held(b, 0), 'bass': lambda b, m, h: held(b, 0)}
low = lambda *p: {k: PAD[k] for k in p}
R4 = lambda n: ['r:4'] * n
SPIC = {'spic-cellos': lambda b, m, h: even([b])[0], 'spic-violas': lambda b, m, h: even([m])[0]}
CANTER = {'pizz-bass': lambda b, m, h: feet(two(b), two(m), two(h))[0], 'pizz-violas': lambda b, m, h: feet(two(b), two(m), two(h))[1], 'pizz-violins': lambda b, m, h: feet(two(b), two(m), two(h))[2]}

# 0 Entry: a harp in the empty ring, and then a horn far away.
section(12, 0, TONIC + FIRST[1:2] + TONIC + FIVE + FIRST,
 {'harp': waves, 'horn': R4(4) + up(THEME, -1), 'clarinet': ['r:4', 'r:2 D4:1 E4:1', 'A4:4,', 'r:4'] + R4(4) + ['r:4', 'r:4', 'D5:2 B4:2,', 'A4:2 F#4:1 r:1'], **PAD},
 {'all': {0: 'pp', 4: 'p', 8: 'mp', 11: 'p'}, 'horn': {4: 'mp', 9: 'mf', 11: 'mp'}, 'harp': {0: 'mp', 11: 'mp'}, 'clarinet': {1: 'p', 10: 'p'}})
# 12 Across the diagonal: he trots, and covers ground. Two beats, and the violins on top.
section(15, 5, FIRST + LAST[:6] + [('G1 G1', 'F3+B3 F3+B3', 'D4+G4 D4+F4')],
 {**SPIC, 'pizz-bass': lambda b, m, h: step(b), 'pizz-violins': lambda b, m, h: off(h), 'violins': THEME[:8] + R4(4) + SECOND[4:6], 'horn': R4(4) + [held(c[2], 0) for c in FIRST[4:]],
  'clarinet': R4(8) + SECOND[:6], 'cellos': R4(8) + SECOND[:6] + ['G2:4,'], 'violas': R4(8) + [held(c[1], 0) for c in LAST[:6]] + ['B3:4,'], 'harp': R4(14) + ['G2:.5 D3:.5 G3:.5 B3:.5 D4:.5 F4:.5 G4:.5 B4:.5']},
 {'all': {0: 'mp', 4: 'mf', 7: 'mp', 12: 'mf', 14: 'f'}, 'violins': {0: 'mf', 5: 'f', 7: 'mf', 12: 'mp', 13: 'mf'}, 'cellos': {8: 'mf', 14: 'f'}, 'clarinet': {8: 'mp', 12: 'mf'}},
 [('timp-soft', 'D3', 0, 'mp'), ('timp-roll', 'G2', 56, 'mf', 4)])
# 27 Canter: three and a breath. The orchestra sits up.
section(16, 3, FIRST + LAST,
 {**CANTER, 'violins': up(THEME, 1) + [held(c[2], 1) for c in LAST], 'horn': up(THEME[:4], -1) + [held(c[2], 0) for c in FIRST[4:]] + SECOND[:4] + [held(c[2], 0) for c in LAST[4:]],
  'violins2': THEME + [held(c[2], 0) for c in LAST], 'cellos': [held(c[0], 0) for c in FIRST] + SECOND, 'bass': [held(c[0], 0) for c in FIRST] + R4(4) + [held(c[0], 0) for c in LAST[4:]],
  'violas': [held(c[1], 0) for c in FIRST + LAST], 'spic-violas': R4(4) + [even([c[1]])[0] for c in FIRST[4:]] + R4(4) + [even([c[1]])[0] for c in LAST[4:]], 'harp': ripple, 'oboe': R4(12) + up(SECOND[4:], 1)},
 {'all': {0: 'mf', 4: 'f', 7: 'mf', 8: 'mf', 12: 'mf', 14: 'f', 15: 'mp'}, 'violins': {0: 'f', 6: 'ff', 7: 'f', 8: 'mp', 13: 'mf', 15: 'mp'}, 'cellos': {0: 'mf', 8: 'f', 14: 'f', 15: 'mp'}, 'harp': {0: 'mp'}},
 [('swell', None, 0, 'f'), ('timp-soft', 'D3', 0, 'f'), ('timp-soft', 'G2', 4, 'mf'), ('timp-soft', 'A2', 12, 'mf'), ('timp-soft', 'B2', 16, 'f'), ('timp-soft', 'A2', 28, 'mf'), ('swell', None, 32, 'mp'), ('timp-soft', 'F#2', 36, 'mf'), ('timp-roll', 'A2', 56, 'mp', 4)])
# 43 Passage: every step hangs in the air. The bass puts a foot down, and the others wait.
section(14, 0, LAST + FIRST[:5] + [('E2 E2', 'G#3+D4 G#3+D4', 'E4+B4 D4+G#4')],
 {'pizz-bass': lambda b, m, h: step(b), 'pizz-violas': lambda b, m, h: lift(m), 'pizz-violins': lambda b, m, h: lift(h), 'oboe': up(SECOND, 1), 'clarinet': R4(8) + THEME[:5] + ['E4:2 G#4:2,'],
  'harp': waves, 'cellos': lambda b, m, h: held(b, 0), 'violins2': R4(4) + [held(c[2], 0) for c in LAST[4:] + FIRST[:5]] + ['E4:4,'], 'violas': R4(4) + [held(c[1], 0) for c in LAST[4:] + FIRST[:5]] + ['D4:4,'], 'horn': R4(12) + ['D3:2 F#3:2,', 'E3:4,']},
 {'all': {0: 'mp', 4: 'mp', 8: 'mp', 13: 'mf'}, 'oboe': {0: 'mf', 6: 'mf', 7: 'mp'}, 'clarinet': {8: 'mf'}, 'violins2': {4: 'pp', 9: 'p', 13: 'mf'}, 'violas': {4: 'pp', 9: 'p', 13: 'mf'}, 'cellos': {0: 'p', 13: 'mf'}},
 [('triangle', None, 0, 'p'), ('triangle', None, 32, 'pp'), ('timp-roll', 'E3', 52, 'mp', 4)])
# 57 Changes: another leg in every bar, and so another voice in every bar.
swap = lambda bars, k, oct=0: [(up([b], oct)[0] if i % 3 == k else 'r:4') for i, b in enumerate(bars)]
section(15, -5, FIRST + LAST[:6] + [('B1 B1', 'A3+D#4 A3+D#4', 'F#4+B4 F#4+A4')],
 {**CANTER, 'violins': swap(THEME + SECOND[:6], 0, 1) + ['F#4:.5. A4:.5. B4:.5. r:.5 D#5:.5. F#5:.5. A5:.5. r:.5'], 'clarinet': swap(THEME + SECOND[:6], 1) + ['r:4'], 'horn': swap(THEME + SECOND[:6], 2, -1) + ['B3:4,'],
  'spic-cellos': lambda b, m, h: even([b])[0], 'spic-violas': lambda b, m, h: even([m])[0], 'violins2': [held(c[2], 0) for c in FIRST + LAST[:6]] + ['F#4:4,'], 'bass': lambda b, m, h: held(b, 0), 'harp': ripple},
 {'all': {0: 'mf', 7: 'mf', 10: 'mp', 14: 'f'}, 'violins': {0: 'f', 14: 'f'}, 'clarinet': {1: 'f'}, 'horn': {2: 'f', 14: 'f'}, 'violins2': {0: 'p', 6: 'mp', 14: 'mf'}, 'harp': {0: 'mp'}},
 [('swell', None, 0, 'mf'), ('timp-soft', 'D3', 0, 'f'), ('timp-soft', 'A2', 12, 'mf'), ('timp-soft', 'B2', 16, 'mf'), ('timp-soft', 'A2', 28, 'mf'), ('timp-soft', 'F#2', 36, 'mf'), ('timp-roll', 'B2', 56, 'mf', 4)])
# 72 Walk: he stretches his neck, and nobody is in a hurry.
section(20, 5, TONIC + FIRST[1:2] + TONIC + FIVE + FIRST + LAST[:7] + [('E2 E2', 'G#3+D4 G#3+D4', 'E4+B4 E4+G#4')],
 {'harp': waves, 'clarinet': R4(4) + THEME, 'cellos': ['D2:4,', 'G2:2 F#2:2,', 'D2:4,', 'A2:4,'] + [held(c[0], 0) for c in FIRST] + SECOND[:7] + ['E3:4,'], 'violas': lambda b, m, h: held(m, 0), 'violins2': lambda b, m, h: held(h, 0),
  'violins': R4(8) + ['r:4', 'r:4', 'B4:2 D5:2,', 'C#5:2 D5:1 r:1'] + R4(8), 'bass': R4(12) + [held(c[0], 0) for c in LAST[:7]] + ['E2:4,'], 'oboe': ['r:4', 'r:4', 'D5:1 E5:1 A5:2,', 'r:4'] + R4(12) + up(SECOND[4:7], 1)},
 {'all': {0: 'pp', 4: 'pp', 9: 'p', 12: 'p', 18: 'mp', 19: 'p'}, 'harp': {0: 'mp', 12: 'p', 18: 'mp'}, 'clarinet': {4: 'mp', 9: 'mf', 11: 'mp'}, 'cellos': {0: 'pp', 4: 'p', 12: 'mf', 19: 'p'}, 'oboe': {2: 'p', 16: 'mp'}},
 [('triangle', None, 0, 'pp')])
# 92 Centre line: on the spot, and all of it wants to go. It grows for fourteen bars.
pedal = ('A1 A1', 'G3+C#4 G3+C#4', 'E4+G4 E4+A4')
section(14, 2, LAST + FIRST[:4] + [pedal, pedal],
 {**SPIC, 'pizz-bass': lambda b, m, h: step(b), 'pizz-violins': lambda b, m, h: lift(h), 'horn': R4(8) + up(THEME[:4], -1) + ['A3:4,', 'A3:2 C#4:1.5 r:.5'], 'oboe': R4(4) + up(SECOND[4:], 1), 'violins': R4(8) + THEME[:4] + ['E5:1 G5:1 E5:2,', 'G5:1 A5:1 C#6:1.5 r:.5'],
  'violins2': R4(8) + [held(c[2], 0) for c in FIRST[:4]] + ['E4:4,', 'G4:3.5 r:.5'], 'cellos': SECOND[:4] + R4(4) + [held(c[0], 0) for c in FIRST[:4]] + ['A2:4,', 'A2:3.5 r:.5']},
 {'all': {0: 'p', 4: 'mp', 8: 'mf', 12: 'f', 13: 'ff'}, 'cellos': {0: 'mp', 8: 'mf', 12: 'f', 13: 'ff'}},
 [('timp-roll', 'A2', 48, 'f', 8), ('timp-soft', 'D3', 32, 'mf')])
# 106 Return: the canter again, a step higher and with everybody.
section(16, 2, FIRST + LAST[:7] + [pedal],
 {**CANTER, **SPIC, 'violins': up(THEME, 1) + up(SECOND[:4], 1) + ['G5:4,', 'F#5:2 A5:2,', 'G5:2 B5:2,', 'C#6:4,'], 'violins2': up(THEME, 0) + [held(c[2], 0) for c in LAST[:7]] + ['G4:4,'], 'horn': up(THEME, -1) + SECOND[:7] + ['A3:4,'], 'oboe': R4(4) + up(THEME[4:], 0) + R4(4) + up(SECOND[4:7], 1) + ['E5:4,'],
  'violas': lambda b, m, h: held(m, 0), 'cellos': [held(c[0], 0) for c in FIRST] + SECOND[:7] + ['A2:4,'], 'bass': lambda b, m, h: held(b, 0), 'harp': ripple},
 {'all': {0: 'f', 7: 'f', 10: 'mf', 14: 'f', 15: 'ff'}, 'violins': {0: 'f', 4: 'ff', 7: 'f', 15: 'ff'}, 'harp': {0: 'mf'}},
 [('swell', None, 0, 'ff'), ('timp-soft', 'D3', 0, 'f'), ('timp-soft', 'G2', 4, 'f'), ('timp-soft', 'E3', 8, 'mf'), ('timp-soft', 'A2', 12, 'f'), ('timp-soft', 'B2', 16, 'f'), ('timp-soft', 'F#2', 20, 'mf'), ('timp-soft', 'A2', 28, 'f'), ('swell', None, 32, 'f'), ('timp-soft', 'B2', 32, 'f'),
  ('timp-soft', 'G2', 40, 'mf'), ('timp-soft', 'A2', 48, 'mf'), ('timp-roll', 'A2', 56, 'f', 8)])
# 122 Final diagonal: home, in the key of the entry, in a trot as long as he has.
section(10, 0, FIRST + [('G1 G#1', 'G3+B3 B3+D4', 'D4+G4 E4+B4'), pedal],
 {**SPIC, 'pizz-bass': lambda b, m, h: step(b), 'violins': up(THEME, 1) + ['G5:1 B5:1 E6:2', 'A5:1 C#6:1 E6:1.6 r:.4'], 'violins2': THEME + ['D4:2 E4:2', 'E4:2 G4:1.6 r:.4'], 'horn': up(THEME, -1) + ['B3:2 D4:2,', 'C#4:3.6 r:.4'], 'violas': lambda b, m, h: held(m, 0),
  'cellos': lambda b, m, h: held(b, 0), 'bass': lambda b, m, h: held(b, 0), 'harp': ripple, 'clarinet': [held(c[2], 1) for c in FIRST]},
 {'all': {0: 'mf', 4: 'f', 7: 'mf', 8: 'f', 9: 'ff'}, 'violins': {0: 'f', 6: 'ff', 7: 'f', 9: 'ff'}, 'harp': {0: 'mf'}},
 [('swell', None, 0, 'mf'), ('timp-soft', 'D3', 0, 'f'), ('timp-soft', 'A2', 12, 'mf'), ('timp-soft', 'A2', 28, 'mf'), ('timp-soft', 'G2', 32, 'f'), ('timp-roll', 'A2', 36, 'f', 4)])
# 132 Salute: he stands. The horns say it once more, and the last chord is the hat in his hand.
section(7, 0, TONIC * 7,
 {'horn': ['D3:1 E3:1 A3:2,', 'D3:1 E3:1 B3:2,', 'D3:1 E3:1 D4:2,', 'C#4:4,', 'D4:4', 'D4:3 r:1'], 'violins': ['F#5:4', 'G5:4,', 'A5:2 B5:2,', 'G5:2 E5:2,', 'D5:1 E5:1 A5:2', 'D6:3 r:1'], 'violins2': ['A4:4', 'B4:4,', 'D5:4,', 'E5:2 C#5:2,', 'A4:4', 'F#5:3 r:1'],
  'violas': ['D4:4', 'D4:4,', 'F#4:2 G4:2,', 'A4:2 G4:2,', 'F#4:4', 'A4:3 r:1'], 'cellos': ['D3:4', 'G2:4,', 'F#2:2 G2:2,', 'A2:4,', 'D3:4', 'D3:3 r:1'], 'bass': ['D2:4', 'G1:4,', 'F#1:2 G1:2,', 'A1:4,', 'D2:4', 'D2:3 r:1'],
  'harp': [waves(*TONIC[0]), waves(*FIRST[1]), waves(*TONIC[0]), waves(*FIVE[0]), 'D3:.5 A3:.5 D4:.5 F#4:.5 A4:.5 D5:1.5', 'D3:.25 A3:.25 D4:.25 F#4:.25 A4:.25 D5:2.75']},
 {'all': {0: 'mp', 2: 'mf', 3: 'mf', 4: 'mp', 5: 'mf'}, 'horn': {0: 'mf', 2: 'f', 3: 'mf', 4: 'mp', 5: 'mf'}, 'harp': {0: 'mp', 5: 'f'}},
 [('timp-soft', 'D3', 0, 'mf'), ('timp-roll', 'A2', 12, 'mf', 4), ('swell', None, 20, 'mf'), ('timp-soft', 'D3', 20, 'f')])
BARS = len(PARTS['violins'])
FREESTYLE = {'bars': BARS, 'tempo': [(0, 96), (BARS * 4, 96)], 'lead': 0,
 # The desk brings the quiet ones nearer, for hooves, a stand and two voices are heard as well.
 'ride': [(0, 3), (46, 3), (48, 3), (102, 3), (108, 0), (170, 0), (174, 3), (224, 2), (228, 0), (286, 0), (290, 3.5), (396, 3.5), (408, 1), (424, 0)], 'ends': BARS * 2.5 + 1.5, 'parts': {p: join(v) for p, v in PARTS.items()}, 'struck': STRUCK}

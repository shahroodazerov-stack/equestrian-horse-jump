# The music of Showjumper, note by note. Everything grows from one melody.
#
# A canter is three beats and a silence. So is the theme: three steps and a breath.
# And each time the leap of the third step is higher, as fences are: a fourth, a
# fifth, a seventh. The last bar is three steps and a silence again.
#
# How to read it: `D4:1.5` is a note and its length in beats, `r` a rest, `D4+A4` two
# notes at once, `|` a bar line that is checked. `@mp` says how loud it is from here,
# and between two marks it swells or fades evenly. Two marks side by side are a step.
# `.` after a length is short, `,` lets the bow or the breath go before the next note,
# `>` leans on it. Everything else is slurred until the next rest.
THEME = ['D4:1 E4:1 A4:1 r:1', 'G4:1.5 A4:.5 F#4:2,', 'D4:1 E4:1 B4:1 r:1', 'A4:1.5 G4:.5 E4:2,',
         'D4:1 E4:1 D5:1 r:1', 'C#5:1.5 B4:.5 A4:1 F#4:1,', 'G4:1 B4:1 E5:2', 'A4:1 C#5:1 D5:1 r:1']
# The second thought: the same step turned over, going down where the first went up.
SECOND = ['F#4:1 E4:1 B3:1 r:1', 'C#4:1.5 D4:.5 A3:2,', 'E4:1 D4:1 A3:1 r:1', 'B3:1.5 C4:.5 G3:2,',
          'D4:1 C4:1 G3:1 r:1', 'A3:1.5 B3:.5 F#3:2,', 'G3:1 B3:1 E4:1 r:1', 'D4:1 C#4:1 A3:2,']
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def up(bars, octaves):
    import re
    return [re.sub(r'([A-G]#?)(\d)', lambda m: m[1] + str(int(m[2]) + octaves), b) for b in bars]
def mark(bars, *marks):
    # Puts loudness marks in front of bars: mark(THEME, 'p', '', 'mp', ...)
    return [(f'@{m} ' if m else '') + b for b, m in zip(bars, list(marks) + [''] * len(bars))]
join = lambda *lists: ' | '.join(b for l in lists for b in (l if isinstance(l, list) else [l]))
# Three feet of a horse in three desks: bass, violas, violins, and the silence.
def feet(low, mid, high, second=None):
    a = [f'{low[0]}:.5. r:1.5', f'r:.5 {mid[0]}:.5. r:1', f'r:1 {high[0]}:.5. r:.5']
    b = [f'{low[1]}:.5. r:1.5', f'r:.5 {mid[1]}:.5. r:1', f'r:1 {high[1]}:.5. r:.5']
    return [x + ' ' + y for x, y in zip(a, b)]
def harp(*bars):
    # Six notes for a bar: three and a silence, twice.
    out = []
    for b in bars:
        n = b.split(); out.append(' '.join(f'{x}:.5' for x in n[:3]) + ' r:.5 ' + ' '.join(f'{x}:.5' for x in n[3:]) + ' r:.5')
    return out

# ---------------------------------------------------------------- the menu, 40 bars
# Entry 4, theme for the clarinet 8, theme for the horn 8, second thought for the
# cellos 8, theme for the violins 8 with new harmony, way back 4, and round again.
walk = [feet(('B1', 'F#1'), ('F#3+A3', 'F#3+A3'), ('D4+F#4', 'D4+A4')), feet(('F#1', 'F#1'), ('A3+C#4', 'A3+D4'), ('E4+A4', 'F#4+A4')),
        feet(('G1', 'D2'), ('B3+D4', 'B3+D4'), ('F#4+A4', 'D4+A4')), feet(('C2', 'G1'), ('G3+E4', 'G3+C4'), ('E4+B4', 'E4+G4')),
        feet(('A1', 'E2'), ('G3+C4', 'G3+C4'), ('E4+A4', 'C4+G4')), feet(('B1', 'F#1'), ('A3+E4', 'A3+D#4'), ('F#4+B4', 'F#4+B4')),
        feet(('E2', 'B1'), ('G3+D4', 'G3+D4'), ('F#4+B4', 'D4+B4')), feet(('A1', 'E2'), ('G3+D4', 'G3+C#4'), ('E4+A4', 'E4+B4'))]
rest = lambda n: ['r:4'] * n
MENU = {
 'bars': 40, 'loop': True,
 # The desk goes along a little, for this is heard beside a page and not in a hall.
 'ride': [(0, 3), (14, 3), (20, 1), (48, .5), (78, 1.5), (110, 1.5), (114, -1), (140, -1), (148, 2.5), (160, 3)],
 # beats and speed. Between two the speed changes evenly.
 'tempo': [(0, 72), (14, 72), (16, 69), (18, 73), (44, 74), (47, 68), (50, 74), (76, 74), (79, 67), (82, 77), (108, 76), (111, 67), (114, 73), (136, 74), (139, 67), (143, 63), (147, 69), (156, 68), (160, 72)],
 'parts': {
  'clarinet': join(rest(4), mark(THEME, 'mp', '', 'mp', '', 'mp', 'mf', 'mp', 'mf'), rest(8), rest(8), rest(8),
                   '@mp D4:1 E4:1 A4:1 r:1', rest(1), '@p D4:1 E4:1 D5:1.6 @pp r:.4', rest(1)),
  'horn': join(rest(12), mark(up(THEME, -1), 'mp', '', 'mp', '', 'mp', 'mf', 'mp', 'mf'),
               ['@pp D3:4', 'C#3:2 D3:2', 'D3:4', '@p G3:4', 'E3:4', 'E3:2 D#3:2', '@pp D3:4', 'D3:2 C#3:2,'],
               ['r:4', '@p D4:4,', 'r:3 B3:1', 'A3:2 G3:2,', '@mp D4:4', '@mf D4:2 A3:2', '@mp B3:4', 'G3:2 @p F#3:1 r:1'],
               'r:4', '@p D3:1 E3:1 B3:1 r:1', rest(2)),
  'oboe': join(rest(20), rest(4), mark(up(SECOND[4:], 1), 'p', '', 'mp', 'p'), rest(12)),
  'violins': join(rest(12),
                  ['@pp A4:4', '@p B4:2 D5:1 C#5:1', 'B4:4,', 'D5:2 C#5:2,', '@p A4:4,', '@mp A4:2 D5:2', 'D5:4', '@p E5:2 D5:1.5 @pp r:.5'], rest(8),
                  mark(THEME[:4], 'mf', 'mf', 'mf', 'mf'), mark(up(THEME[4:], 1), 'f', 'f', 'mf', 'f'),
                  ['@p B4:4', 'A4:4,', '@p B4:2 A#4:2', '@pp A4:3.5 r:.5']),
  'violins2': join(['r:4', '@pp D4:4,', 'E4:4', 'D4:2 C#4:2,'], rest(4), ['@pp F#4:4', '@p E4:2 F#4:2,', 'D4:4', 'E4:2 @pp D4:1.5 r:.5'],
                   ['@pp F#4:4', 'G4:2 F#4:2,', '@p G4:4', 'G4:4,', 'F#4:4', '@mp E4:2 D4:2,', 'D4:2 E4:2', '@p G4:2 F#4:1.5 @pp r:.5'], rest(8),
                   ['@p A3:4', 'B3:4,', 'B3:4', 'D4:2 C#4:2,'], mark(THEME[4:], 'mf', 'mf', 'mp', 'mf'),
                   ['@p F#4:4', 'E4:2 F#4:2,', 'G4:4', '@pp F#4:2 E4:1.5 r:.5']),
  'violas': join(['@pp A3:4', 'B3:4,', 'A3:4', 'B3:2 G3:2,'], ['@pp A3:4', 'B3:4,', 'B3:4', 'D4:2 C#4:2,', '@p D4:4', 'A3:4,', 'B3:4', 'G3:2 @pp F#3:1.5 r:.5'],
                 ['@pp D4:4', 'D4:4,', '@p D4:4', 'E4:2 G4:2,', 'D4:4', '@mp A3:2 D4:2,', 'B3:4', '@p E4:2 D4:1.5 @pp r:.5'], rest(8),
                 ['@p F#3:4', 'G3:2 F#3:2,', 'G3:4', 'G3:4,', '@mp A#3:1 D4:1 F4:2', '@mf F#4:2 D4:2,', '@mp D4:4', 'E4:2 @p D4:1.5 r:.5'],
                 ['@p D4:4', 'A3:4,', 'E4:4', '@pp D4:3.5 r:.5']),
  'cellos': join(['@pp D3:4', 'D3:4,', 'D3:4', 'A2:4,'], ['@pp D3:4', 'G2:2 B2:2,', 'E3:4', 'A2:4,', '@p B2:2 A2:2', 'F#2:2 A2:2,', 'G2:2 G#2:2', 'A2:2 @pp D3:1.5 r:.5'],
                 ['@pp D3:4', '@p G2:2 B2:2,', 'E2:4', 'A2:4,', 'B2:2 A2:2', '@mp F#2:2 A2:2,', 'G2:2 G#2:2', '@p A2:2 D3:1.5 r:.5'],
                 mark(SECOND, 'mp', '', 'mf', '', 'mp', 'mp', 'mf', 'mp'),
                 ['@p D3:4', 'G2:2 B2:2,', 'E3:2 G2:2', 'A2:4,', '@mp A#2:4', '@mf A2:4,', '@mp G2:2 G#2:2', 'A2:2 @p D3:1.5 r:.5'],
                 ['@p D3:4', 'D3:4,', 'D3:4', '@pp D3:3.5 r:.5']),
  'bass': join(rest(12), ['@pp D2:4', '@p G1:2 B1:2,', 'E2:4', 'A1:4,', 'B1:2 A1:2', '@mp F#1:2 A1:2,', 'G1:2 G#1:2', '@p A1:2 D2:1.5 r:.5'], rest(8),
               ['@p D2:4', 'G1:2 B1:2,', 'E2:4', 'A1:4,', '@mp A#1:4', '@mf A1:4,', '@mp G1:2 G#1:2', 'A1:2 @p D2:1.5 r:.5'], ['@pp D2:4', 'D2:4,', 'D2:4', 'D2:3.5 r:.5']),
  'pizz-bass': join(['@mp D2:1 r:3', 'r:4', 'D2:1 r:3', 'E2:1 r:1 A1:1 r:1'],
                    ['@mp D2:1 r:3', 'G1:1 r:1 B1:1 r:1', 'E2:1 r:3', 'A1:1 r:3', '@mf B1:1 r:1 A1:1 r:1', 'F#1:1 r:1 A1:1 r:1', 'G1:1 r:1 G#1:1 r:1', '@mp A1:1 r:1 D2:1 r:1'], rest(8),
                    mark([w[0] for w in walk], 'mf', '', '', '', '', '', '', 'mp'), rest(12)),
  'pizz-violas': join(rest(20), mark([w[1] for w in walk], 'mp', '', '', '', '', '', '', 'mp'), rest(12)),
  'pizz-violins': join(rest(20), mark([w[2] for w in walk], 'mp', '', '', '', '', '', '', 'mp'), rest(12)),
  'harp': join(mark(harp('D3 A3 E4 D3 A3 F#4', 'D3 B3 G4 D3 B3 F#4', 'D3 A3 E4 F#3 A3 D4', 'E3 B3 G4 A2 G3 C#4',
                    'D3 A3 E4 D3 A3 F#4', 'G2 D3 B3 B2 F#3 D4', 'E3 B3 D4 E3 G3 B3', 'A2 G3 D4 A2 G3 C#4', 'B2 F#3 D4 A2 F#3 D4', 'F#2 C#3 A3 A2 D3 A3', 'G2 D3 B3 G#2 D3 B3', 'A2 G3 C#4 D3 A3 F#4',
                    'D3 A3 D4 F#4 A4 D5', 'G2 D3 B3 B3 D4 F#4', 'E3 B3 D4 G4 B4 D5', 'A2 E3 G3 C#4 E4 G4', 'B2 F#3 D4 F#4 A4 D5', 'F#2 C#3 A3 D4 F#4 A4', 'G2 D3 B3 G#3 B3 E4', 'A2 E3 C#4 D4 F#4 A4'),
                    *['p', '', '', '', 'p', '', '', '', 'mp', '', '', 'p', 'p', '', '', '', 'mp', '', '', 'p']), rest(8),
               mark(harp('D3 A3 F#4 A3 D4 A4', 'G2 D3 B3 B3 D4 F#4', 'E3 B3 D4 G4 B4 D5', 'A2 E3 G3 C#4 E4 G4', 'A#2 F3 D4 F4 A4 D5', 'A2 F#3 D4 F#4 A4 C#5', 'G2 D3 B3 G#3 B3 E4', 'A2 G3 C#4 D4 F#4 A4',
                    'D3 G3 D4 F#4 B4 D5', 'D3 A3 E4 F#4 A4 E5', 'D3 B3 G4 D3 A#3 G4', 'D3 A3 F#4 E4 A3 D4'), 'p', '', '', '', 'mp', '', '', 'p', 'p', '', 'p', 'pp')),
 }}

# ------------------------------------------------------- the opening of a class, 7 s
# Three leaps, each higher, and the last one hangs over a chord that wants to go on.
# The hush before the bell is its answer.
T3 = [THEME[0], THEME[2], 'D4:1 E4:1 D5:1.7 @mp r:.3']
beat3 = [(0, 116), (4, 117), (8, 112), (11, 104), (13, 96)]
trot = lambda *chords: [' '.join(f'{c}:.5. {c}:.5. {c}:.5. r:.5' for c in q.split()) for q in chords]
OPEN = {
 'bars': 3.25, 'tempo': beat3, 'lead': .05, 'ends': 7.6,
 'parts': {
  'horn': join(mark(up(T3, -1), 'f', 'f', 'f'), 'r:1'),
  'violins': join(mark(up(T3, 1), 'mf', 'mf', 'f'), 'r:1'),
  'violins2': join(mark(T3, 'mf', 'mf', 'f'), 'r:1'),
  'spic-violas': join(mark(trot('D4+F#4 D4+A4', 'D4+G4 D4+G4', 'D4+G4 D4+G4'), 'mf', '', 'f'), '@mp r:1'),
  'violas': join('@mp A3:4', 'B3:4', '@mf G3:3.6 @p r:.4', 'r:1'),
  'cellos': join('@mf D3:4', 'G2:4', '@f A2:3.6 @p r:.4', 'r:1'),
  'bass': join('@mf D2:4', 'G1:4', '@f A1:3.6 @p r:.4', 'r:1'),
  'spic-cellos': join(mark(trot('D3 D3', 'G2 G2', 'A2 A2'), 'mf', '', 'f'), 'r:1'),
  'harp': join('@mf ' + harp('D3 A3 D4 F#4 A4 D5')[0], harp('G2 D3 B3 D4 G4 B4')[0], harp('A2 E3 G3 B3 D4 G4')[0], 'r:1'),
 },
 'struck': [('timp-soft', 'D3', 0, 'mf'), ('timp-soft', 'G2', 4, 'mf'), ('timp-soft', 'A2', 8, 'f'), ('swell', None, 8, 'mp'), ('timp-roll', 'A2', 8, 'mp', 2.6)]}
SMALL = {
 'bars': 3.25, 'tempo': beat3, 'lead': .05, 'ends': 7.6,
 'parts': {
  'clarinet': join(mark(T3, 'mf', 'mf', 'f'), 'r:1'),
  'cellos': join('@mp D3:4', 'G2:4', '@mf A2:3.6 @p r:.4', 'r:1'),
  'violas': join('@p A3:4', 'B3:4', '@mp G3:3.6 @p r:.4', 'r:1'),
  'pizz-bass': join('@mf D2:.5. r:1.5 D2:.5. r:1.5', 'G1:.5. r:1.5 D2:.5. r:1.5', 'A1:.5. r:1.5 E2:.5. r:1.5', 'r:1'),
  'pizz-violas': join('@mf r:.5 A3+D4:.5. r:1 r:.5 A3+D4:.5. r:1', 'r:.5 B3+D4:.5. r:1 r:.5 B3+D4:.5. r:1', 'r:.5 G3+D4:.5. r:1 r:2', 'r:1'),
  'pizz-violins': join('@mf r:1 F#4+A4:.5. r:.5 r:1 F#4+D5:.5. r:.5', 'r:1 G4+B4:.5. r:.5 r:1 D4+B4:.5. r:.5', 'r:1 D4+G4:.5. r:.5 r:2', 'r:1'),
  'harp': join('@mp D3:4', 'G3:4', harp('A2 E3 G3 B3 D4 G4')[0], 'r:1'),
 }, 'struck': [('triangle', None, 8, 'pp')]}

# ------------------------------------------------------------ the prize-giving, 28 s
# 0 the three in line, 4.4 your own face, 8.4 the salute, 13.0 the lap. The times of
# the bars are given, for the pictures change on them. See web/show/honour/cuts.ts.
lap = 13.9 / 8
PRIZE = {
 'bars': 15, 'lead': .0, 'ends': 29,
 # The desk brings the quiet part nearer, by so many decibels. The stand is clapping.
 'ride': [(0, 3.5), (18, 3.5), (24, 0)],
 'at': [0, 2.15, 4.4, 6.35, 8.4, 10.6] + [13.0 + lap * k for k in range(8)] + [13.0 + lap * 8 + .12, 13.0 + lap * 9 + .4],
 'parts': {
  'horn': join(mark(up(THEME[:2], -1), 'mf', 'mf'), 'r:4', '@pp A3:4,', '@p D3:1 E3:1 D4:2', '@mp C#4:2 @f C#4:2,', mark(up(THEME, -1), 'f', 'f', 'f', 'f', 'f', 'ff', 'f', 'ff'), 'r:4'),
  'clarinet': join(rest(2), '@mp ' + THEME[2], '@mf A4:1.5 @mp G4:.5 E4:2,', rest(2), rest(8), 'r:4'),
  'oboe': join(rest(6), rest(4), mark(THEME[4:], 'mf', 'mf', 'mf', 'f'), 'r:4'),
  'violins': join('@p A4:4', '@mp B4:2 A4:2,', rest(2), '@pp A4:4', '@p A4:2 @f G4:2,', mark(THEME[:4], 'f', 'f', 'f', 'f'), mark(up(THEME[4:], 1), 'f', 'ff', 'f', 'ff'), 'r:4'),
  'violins2': join('@p F#4:4', '@mp G4:2 F#4:2,', '@pp G4:4', '@p G4:4,', '@pp F#4:4', '@p E4:2 @f E4:2,', mark(THEME, 'mf', 'mf', 'mf', 'mf', 'f', 'f', 'f', 'f'), 'r:4'),
  'violas': join('@mp D4:4', 'D4:4,', '@p D4:4', 'D4:2 C#4:2,', '@pp A3:4', '@p A3:2 @f A3:2,', '@mf F#4:4', 'G4:2 F#4:2,', 'G4:4', 'D4:2 C#4:2,', '@f A#3:1 D4:1 F4:2', 'F#4:2 D4:2,', 'D4:4', 'E4:2 F#4:1.4 @p r:.6', 'r:4'),
  'cellos': join('@mp D3:4', 'G2:2 B2:2,', '@p E3:4', 'A2:4,', '@pp A2:4', '@p A2:2 @f A2:2,', '@mf D3:4', 'G2:2 B2:2,', 'E3:4', 'A2:4,', '@f A#2:4', 'A2:4,', 'G2:2 G#2:2', 'A2:2 D3:1.4 @p r:.6', 'r:4'),
  'bass': join('@mp D2:4', 'G1:2 B1:2,', '@p E2:4', 'A1:4,', '@pp A1:4', '@p A1:2 @f A1:2,', '@mf D2:4', 'G1:2 B1:2,', 'E2:4', 'A1:4,', '@f A#1:4', 'A1:4,', 'G1:2 G#1:2', 'A1:2 D2:1.4 @p r:.6', 'r:4'),
  'spic-violas': join(rest(6), mark(trot('A3+D4 A3+D4', 'B3+D4 B3+D4', 'B3+E4 B3+D4', 'G3+D4 G3+C#4', 'A#3+D4 A#3+F4', 'A3+F#4 A3+D4', 'B3+D4 B3+E4'), 'mf', '', '', '', 'f', '', ''), 'G3+C#4:.5. G3+C#4:.5. G3+C#4:.5. r:.5 @f F#3+A3:.5. r:1.5', 'r:4'),
  'spic-cellos': join(rest(6), mark(trot('D3 D3', 'G2 B2', 'E3 B2', 'A2 A2', 'A#2 A#2', 'A2 A2', 'G2 G#2'), 'mf', '', '', '', 'f', '', ''), 'A2:.5. A2:.5. A2:.5. r:.5 @f D3:.5. r:1.5', 'r:4'),
  'harp': join(mark(harp('D3 A3 D4 F#4 A4 D5', 'G2 D3 B3 B3 D4 F#4', 'E3 B3 D4 G4 B4 D5', 'A2 E3 G3 C#4 E4 G4'), 'mp', '', 'mp', ''), 'r:4', '@p A3:.5 B3:.5 C#4:.5 E4:.5 @mf G4:.5 A4:.5 B4:.5 C#5:.5',
               mark(harp('D3 A3 D4 F#4 A4 D5', 'G2 D3 B3 B3 D4 F#4', 'E3 B3 D4 G4 B4 D5', 'A2 E3 G3 C#4 E4 G4', 'A#2 F3 D4 F4 A4 D5', 'A2 F#3 A3 F#4 A4 C#5', 'G2 D3 B3 G#3 B3 E4'), 'mf', '', '', '', 'f', '', ''), 'A2:.5 G3:.5 C#4:.5 r:.5 D3+A3+D4+F#4+D5:2', 'r:4'),
 },
 'struck': [('timp-soft', 'D3', 0, 'mp'), ('timp-roll', 'A2', 20, 'mp', 4), ('swell', None, 24, 'mf'), ('timp-soft', 'D3', 24, 'f'), ('timp-soft', 'G2', 28, 'mf'), ('timp-soft', 'E3', 32, 'mf'), ('timp-soft', 'A2', 36, 'mf'),
            ('swell', None, 40, 'mp'), ('timp-soft', 'A#2', 40, 'f'), ('timp-soft', 'A2', 44, 'mf'), ('timp-soft', 'G2', 48, 'mf'), ('timp-soft', 'A2', 52, 'f'), ('timp-soft', 'D3', 54, 'f'), ('brush', None, 54, 'mp')]}

# ------------------------------------------------------------------ the hymn, 15.6 s
# For the winner, while the hall stands: the theme with the walk of a hymn. The horns
# begin it alone over low strings, and at the third leap everybody is there.
HYMN = {
 'bars': 5, 'lead': .12, 'ends': 15.6, 'tempo': [(0, 86), (10, 86), (14, 80), (16, 72), (20, 72)],
 'parts': {
  'horn': join('@mp D4:1.5 E4:.5 @mf A4:2,', '@mp D4:1.5 E4:.5 @mf B4:2,', '@f D4:1 E4:1 D5:2,', 'G4:1 B4:1 @ff A4:2', '@f A4:3 @p r:1'),
  'violins': join(rest(1), 'r:2 @p D5:2', '@f D5:1 E5:1 D6:2,', 'B5:2 @ff C#6:2,', '@f D6:3.2 @p r:.8'),
  'violins2': join('@p F#4:4', '@mp F#4:2 G4:2,', '@f A4:2 B4:2,', 'G4:2 @ff G4:2', '@f F#4:3.2 @p r:.8'),
  'violas': join('@p A3:4', '@mp B3:4', '@f D4:4,', 'E4:2 @ff E4:2', '@f D4:3.2 @p r:.8'),
  'cellos': join('@p D3:2 F#3:2,', '@mp B2:2 G2:2,', '@f F#2:2 G2:2,', 'E3:2 @ff A2:2,', '@f D3:3.4 @p r:.6'),
  'bass': join('@p D2:4', '@mp B1:2 G1:2,', '@f F#1:2 G1:2,', 'E2:2 @ff A1:2,', '@f D2:3.4 @p r:.6'),
  'harp': join(rest(2), mark(harp('F#2 D3 A3 G2 D3 B3', 'E3 B3 G4 A2 G3 C#4'), 'mf', 'f'), '@mf D3 A3 D4 F#4 A4 D5'.replace(' ', ':.25 ').replace('@mf:.25', '@mf') + ':2.75'),
 },
 'struck': [('timp-soft', 'D3', 0, 'p'), ('timp-roll', 'D3', 6, 'mp', 2), ('timp-soft', 'D3', 8, 'mf'), ('timp-soft', 'E3', 12, 'mf'), ('timp-roll', 'A2', 14, 'f', 2), ('swell', None, 16, 'f'), ('timp-soft', 'D3', 16, 'f')]}

# --------------------------------------------------- the lap that a winner rides, a circle
# The lap of the prize-giving, the second thought in the horn and the cellos over plucked
# strings, and the lap again. Then its first four bars once more: whoever is there goes
# back to the fifth bar, and what rang before the cut is the same on both sides. Behind
# them stands the closing bar, for the moment when they leave the ring.
bars_of = lambda text: [b.strip() for b in text.split(' | ')]
A = {p: bars_of(t)[6:14] for p, t in PRIZE['parts'].items()}
def go(b8):
    # In the middle the second thought, or nothing.
    return lambda a: join(a, b8, a, a[:4], a[7], 'r:4')
B = {
 'cellos': mark(SECOND, 'f', '', 'f', '', 'mf', 'f', 'f', 'f'),
 'horn': mark(SECOND[:4], 'mp', '', 'mp', '') + mark(SECOND[4:], 'f', 'f', 'f', 'f'),
 'oboe': rest(4) + mark(up(SECOND[4:], 1), 'mf', '', 'mf', 'f'),
 'violins': mark(up(SECOND[:4], 1), 'mf', '', 'mf', '') + ['@mp G5:4', 'A5:4,', '@mf E5:4', 'G5:2 @f E5:1.6 r:.4'],
 'violas': ['@mf F#3:4', 'A3:4,', 'B3:4', 'G3:4,', 'C4:4', 'A3:4,', 'G3:4', 'G3:4,'],
 'pizz-bass': mark([w[0] for w in walk], 'f'), 'pizz-violas': mark([w[1] for w in walk], 'f'), 'pizz-violins': mark([w[2] for w in walk], 'f'),
}
silent = ['r:4'] * 8
hits = [(n, k, b - 24, *m) for n, k, b, *m in PRIZE['struck'] if b >= 24]
LAP = {
 'bars': 30, 'lead': .12, 'ends': 53, 'at': [lap * k for k in range(29)] + [lap * 29 + .12, lap * 30 + .4],
 'parts': {p: go(B.get(p, silent))(A.get(p, silent)) for p in list(A) + ['pizz-bass', 'pizz-violas', 'pizz-violins']},
 'struck': hits + [('timp-soft', 'E3', 56, 'mf'), ('timp-roll', 'A2', 60, 'mf', 4)] + [(n, k, b + 64, *m) for n, k, b, *m in hits]
  + [(n, k, b + 96, *m) for n, k, b, *m in hits if b < 16] + [(n, k, b + 84, *m) for n, k, b, *m in hits if b >= 28]}

# ---------------------------------------------------- one arrives at a show, 12.2 s
# A fence close up, then what the town is known for, then the whole ring. The first two
# bars are a harp and one held note, in the third a horn far away takes the three steps, and
# at 6.8 s, when the picture rises, everybody has them. The page comes on the last chord.
# The times of the bars are the marks in web/show/arrival/play.ts.
ARRIVAL = {
 'bars': 8, 'lead': 0, 'ends': 16.4, 'at': [0, 1.8, 3.6, 5.2, 6.8, 8.6, 10.4, 12.2, 15.2],
 'ride': [(0, 5), (8, 4), (15, 1), (16, 0)],
 'parts': {
  'harp': join('@p A3:1 E4:1 A4:2', 'D4:1 F#4:1 @mp B4:2', mark(harp('D3 A3 E4 F#4 A4 D5', 'G2 D3 B3 D4 G4 B4', 'B2 F#3 D4 F#4 B4 D5', 'G2 D3 B3 D4 F#4 B4', 'A2 E3 G3 C#4 E4 G4'), 'mp', 'mf', 'f', 'f', 'f'),
               '@ff D3:.25 A3:.25 D4:.25 F#4:.25 A4:.25 D5:2.75'),
  'violins': join('@pp A5:4', 'A5:4,', '@p A5:4', '@mp B5:2 @f C#6:2,', '@f D5:1 E5:1 D6:2,', 'B5:1.5 A5:.5 F#5:2,', 'G5:1 B5:1 @ff E6:2', '@ff D6:3 @p r:1'),
  'violins2': join('r:4', '@pp D5:4,', '@p F#4:4', '@mp G4:2 @f G4:2,', '@f A4:4,', 'G4:2 D5:2,', 'E4:2 @ff A4:2', '@ff A4:3 @p r:1'),
  'horn': join('r:4', 'r:4', '@mp D3:1 E3:1 A3:2,', '@mf D3:1 E3:1 @f B3:2,', '@f D4:1 E4:1 D5:2,', 'B4:1.5 A4:.5 F#4:2,', 'G4:1 B4:1 @ff C#5:2', '@ff A4:3 @p r:1'),
  'oboe': join('r:4', 'r:2 @p E5:2,', 'r:4', 'r:4', '@f D5:1 E5:1 A5:2,', 'B5:1.5 A5:.5 F#5:2,', 'G5:1 B5:1 @ff G5:2', '@ff F#5:3 @p r:1'),
  'violas': join('r:4', '@pp A3:4,', '@p A3:4', '@mp B3:2 @f C#4:2,', '@f F#4:4', 'B3:4,', 'G3:2 @ff G4:2', '@ff F#4:3 @p r:1'),
  'cellos': join('r:4', 'r:4', '@p D3:2 F#3:2,', '@mp G2:2 @f A2:2,', '@f B2:4', 'G2:4', 'E3:2 @ff A2:2,', '@ff D3:3.2 @p r:.8'),
  'bass': join('r:4', 'r:4', '@p D2:2 F#1:2,', '@mp G1:2 @f A1:2,', '@f B1:4', 'G1:4', 'E2:2 @ff A1:2,', '@ff D2:3.2 @p r:.8'),
  'spic-violas': join('r:4', 'r:4', 'r:4', 'r:4', mark(trot('B3+D4 B3+F#4', 'B3+D4 B3+D4', 'B3+E4 A3+G4'), 'mf', 'mf', 'f'), 'r:4'),
  'spic-cellos': join('r:4', 'r:4', 'r:4', 'r:4', mark(trot('B2 B2', 'G2 G2', 'E3 A2'), 'mf', 'mf', 'f'), 'r:4'),
 },
 'struck': [('triangle', None, 4, 'pp'), ('timp-roll', 'A2', 14, 'mp', 2), ('swell', None, 16, 'f'), ('timp-soft', 'D3', 16, 'f'), ('timp-soft', 'G2', 20, 'mf'), ('timp-roll', 'A2', 26, 'f', 2), ('swell', None, 28, 'ff'), ('timp-soft', 'D3', 28, 'ff')]}

# --------------------------------------------------------------- the sting, 1.5 s
# Three steps of a harp. The third falls where the two bars of the wipe meet, .39 s.
STING = {
 'bars': 1, 'lead': 0, 'ends': 1.5, 'at': [.12, .66], 'jitter': 0, 'seats': {'harp': -.8, 'pizz-violins': 1.2},
 'parts': {
  'harp': '@mf D4:1 E4:1 A3+A4:2',
  'pizz-violins': '@p D4:1. E4:1. A4:2.',
  'horn': 'r:2 @p A3:1.4 @pp r:.6',
  'violas': 'r:2 @p D4:1.4 @pp r:.6',
 }, 'struck': [('brush', None, 2, 'pp')]}
PIECES = {'menu': MENU, 'opening': OPEN, 'opening-small': SMALL, 'prize': PRIZE, 'hymn': HYMN, 'lap': LAP, 'arrival': ARRIVAL, 'sting': STING}
# The longest one has a file of its own, and it is made of what stands above.
import sys
sys.modules.setdefault('score', sys.modules[__name__])
from freestyle import FREESTYLE
PIECES['freestyle'] = FREESTYLE

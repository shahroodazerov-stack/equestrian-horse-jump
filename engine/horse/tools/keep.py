#!/usr/bin/env python3
# Writes a row that tools/learn.cpp has found into habits.h, as the numbers a horse or a rider begins with.
#   python3 engine/horse/tools/keep.py Habits|Jumping|Sitting row.txt
import pathlib, re, sys

name, row = sys.argv[1], open(sys.argv[2]).read().split()
path = pathlib.Path(__file__).resolve().parents[1] / 'habits.h'
text = path.read_text()
start = text.index('struct %s {' % name)
end = text.index('\n};', start)
number = re.compile(r'(?<![\w.])(-?(?:\d[\d.]*|\.\d+)(?:e-?\d+)?)f\b')
lines, taken = [], 0
for line in text[start:end].split('\n'):
    code, mark, words = line.partition('//')

    def put(m):
        global taken
        value = float(row[taken])
        taken += 1
        return repr(float('%.6g' % value)) + 'f'

    lines.append(number.sub(put, code) + mark + words)
if taken != len(row):
    sys.exit('%s has %d numbers, the row has %d' % (name, taken, len(row)))
path.write_text(text[:start] + '\n'.join(lines) + text[end:])
print(taken, 'numbers of', name)

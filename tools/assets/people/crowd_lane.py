"""The three of the public whom web/people/cast-rail.ts lends the arms and eyes of the people of the story.

    git show 46d25148:public/crowd/near.bin > old.bin; python3 tools/assets/people/crowd_lane.py old.bin public/crowd/lane.bin

They carry their two pictures with them, body and head in one, because the people of the story are drawn
from one. In near.bin that ended when everybody got a picture of the head alone. For other bodies ask the
crowd_near.py of that commit. The table is that of near.bin, `at` names shape, colour, slope and far level.
"""
import json, struct, sys

WHO = ('rail4', 'rail3', 'rail19')                       # the mother, the grandfather and the child

if __name__ == '__main__':
    raw = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', raw[:4])[0]; table = json.loads(raw[4:4 + n]); rows, data, at = [], [], 0
    for r in table['people']:
        if f"{r['kind']}{r['who']}" not in WHO: continue
        parts = [raw[4 + n + a:4 + n + a + size] for a, size in r['at'][:4]]; r['at'] = []; rows.append(r)
        for b in parts: r['at'].append([at, len(b)]); data.append(b); at += len(b)
    assert len(rows) == len(WHO); head = json.dumps(dict(poses=table['poses'], people=rows), separators=(',', ':')).encode()
    open(sys.argv[2], 'wb').write(struct.pack('<I', len(head)) + head + b''.join(data)); print(len(rows), 'people,', 4 + len(head) + at, 'bytes')

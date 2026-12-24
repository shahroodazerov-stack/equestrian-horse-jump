# Called by menu.mjs: the sheet of the small tries, or WebP of the large pictures.
import os, sys
from PIL import Image, ImageDraw

out, kind, *names = sys.argv[1:]
if kind == 'sheet':
    w, h, across = 480, 203, 4
    board = Image.new('RGB', (w * across, h * -(-len(names) // across)))
    for i, n in enumerate(names):
        a = Image.open(f'{out}/{n}.png').convert('RGB').resize((w, h), Image.LANCZOS)
        ImageDraw.Draw(a).text((6, 4), n, fill='white', stroke_width=2, stroke_fill='black')
        board.paste(a, (i % across * w, i // across * h))
    board.save(f'{out}/sheet.jpg', quality=88)
else:
    for n in names:
        a = Image.open(f'{out}/{n}.png').convert('RGB')
        for q in (88, 84, 80, 75, 70, 64, 58, 50):
            a.save(f'{out}/{n}.webp', quality=q, method=6)
            if os.path.getsize(f'{out}/{n}.webp') < 350_000:
                break
        # The lists show the part with horse and rider.
        b = a.resize((960, 405), Image.LANCZOS).crop((480, 100, 960, 280))
        b.save(f'{out}/{n}-small.webp', quality=80, method=6)
        os.remove(f'{out}/{n}.png')
        print(n, os.path.getsize(f'{out}/{n}.webp') // 1000, 'kB, quality', q)

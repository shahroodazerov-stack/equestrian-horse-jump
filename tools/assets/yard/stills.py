# The still pictures of tools/shoot/yard-still.mjs, as small as they can be.
#   python3 tools/assets/yard/stills.py PNG-DIR public/stable
import sys,os
from PIL import Image
src,out=sys.argv[1:3]
for shape,most in (('wide',112_000),('tall',60_000)):
    for name in ('day','evening','lamp'):
        im=Image.open(f'{src}/{shape}-{name}.png').convert('RGB');path=f'{out}/still-{name}{"-tall" if shape=="tall" else ""}.webp'
        for q in range(88,30,-3):
            im.save(path,quality=q,method=6)
            if os.path.getsize(path)<=most:break
        print(path,im.size,'quality',q,os.path.getsize(path))

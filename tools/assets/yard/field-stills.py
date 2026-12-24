# The still pictures of the empty field, which stand there while it is fetched.
#   W=1120 H=480 FRAMES=2 node tools/shoot/yard-field.mjs wide.png 1 VIEWS and
#   W=448 H=480 FRAMES=2 node tools/shoot/yard-field.mjs tall.png 1 VIEWS, with VIEWS
#   hour=20:herd=none:t=.5  hour=6.4:…  hour=13:…  hour=13:wet=.8:…  hour=12:week=2:…
#   python3 tools/assets/yard/field-stills.py DIR public/stable
import sys,os
from PIL import Image
src,out=sys.argv[1:3]
for shape,most in (('wide',70_000),('tall',38_000)):
    for i,name in enumerate(('evening','dawn','day','grey','winter')):
        if not os.path.exists(f'{src}/{shape}-{i+1}.png'):continue
        im=Image.open(f'{src}/{shape}-{i+1}.png').convert('RGB');path=f'{out}/field-{name}{"-tall" if shape=="tall" else ""}.webp'
        for q in range(86,30,-3):
            im.save(path,quality=q,method=6)
            if os.path.getsize(path)<=most:break
        print(path,im.size,'quality',q,os.path.getsize(path))

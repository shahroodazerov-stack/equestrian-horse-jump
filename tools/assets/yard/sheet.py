# Lays the pictures of tools/shoot/yard-look.mjs on one sheet, a row for each horse.
#   python3 tools/assets/yard/sheet.py DIR OUT.png [width of a picture]
import sys,glob,os
from PIL import Image
src,out=sys.argv[1:3];w=int(sys.argv[3]) if len(sys.argv)>3 else 420
hours=['noon','evening','lamp','wet'];all={}
for f in glob.glob(f'{src}/[0-9]*-*.png'):
    a,b=os.path.basename(f)[:-4].split('-');all[int(a),b]=Image.open(f).convert('RGB')
looks=sorted({k[0] for k in all});hours=[h for h in hours if any(k[1]==h for k in all)]
one=next(iter(all.values()));h=round(w*one.height/one.width);gap=4
sheet=Image.new('RGB',(len(hours)*(w+gap)-gap,len(looks)*(h+gap)-gap),(255,255,255))
for (a,b),im in all.items():sheet.paste(im.resize((w,h),Image.LANCZOS),(hours.index(b)*(w+gap),looks.index(a)*(h+gap)))
sheet.save(out);print(out,sheet.size)

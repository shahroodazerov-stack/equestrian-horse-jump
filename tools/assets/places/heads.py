"""The heads of a wood as one sees them from a mile away: python3 -I heads.py

Eight trees that stand elsewhere in the game (public/trees, grown by tools/assets/plants/grow.py), cut off above the bole and drawn 128 dots wide.
Left half of the sheet: light from the right, the left and the top. Right half: from the front, the back and the open sky, the root of each as
in the light sheets of the trees. web/land.ts sets them on the hills of the survey.
"""
import json
import numpy as np
from PIL import Image
T='public/trees/';wild=json.load(open(T+'wild.json'));N=128
heads=[('oak0+',0),('maple1+',1),('oak1+',2),('beech0',0),('maple2+',3),('oak2+',1),('maple0+',2),('oak1+',5)]
out=np.zeros((2*N,8*N,4),'f4')
for i,(name,side) in enumerate(heads):
    e=wild[name];art=e.get('art',name.rstrip('+'));w,h=e['cell'];c=np.asarray(Image.open(f'{T}{art}.webp').convert('RGBA'),'f4')/255
    cols=e['size'][0]//w;x,y=side%cols*w,side//cols*h;a=c[y:y+h,x:x+w,3]
    L=np.asarray(Image.open(f'{T}{art}-light.webp').convert('RGB'),'f4')/255;H,W=L.shape[:2];s=W/2/e['size'][0];both=[L[int(y*s):int((y+h)*s),int(k*W/2+x*s):int(k*W/2+(x+w)*s)] for k in (0,1)]
    # From the top of the head down to where it is narrower than half of its widest part.
    wide=(a>.5).sum(1);top=np.argmax(wide>2);widest=int(np.argmax(wide));low=widest+int(np.argmax(np.r_[wide[widest:]<.5*wide[widest],True]));on=np.where((a[top:low]>.5).any(0))[0];l,r=on[0],on[-1]+1
    cut=lambda m,k=1:np.asarray(Image.fromarray((m[int(top*k):int(low*k),int(l*k):int(r*k)]*255).astype('u1')).resize((N-6,N-6),Image.LANCZOS),'f4')/255
    A=cut(a);oy,ox=i//4*N+3,i%4*N+3
    for k in (0,1):
        m=cut(both[k],s);out[oy:oy+N-6,ox+k*4*N:ox+k*4*N+N-6,:3]=m;out[oy:oy+N-6,ox+k*4*N:ox+k*4*N+N-6,3]=A
    print(name,side,(w,h),(top,low),(l,r),'mean light',np.round((m**2)[A>.5].mean(0),3))
# The colour runs on under the clear part, or the small pictures of it get a dark rim.
from scipy.ndimage import distance_transform_edt
at=distance_transform_edt(out[...,3]<.5,return_distances=False,return_indices=True);out[...,:3]=out[...,:3][tuple(at)]
im=Image.fromarray((out*255+.5).clip(0,255).astype('u1'));im.save('public/land/heads.webp',quality=88,exact=True);print(im.size)

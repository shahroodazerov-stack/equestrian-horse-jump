"""The wall of field stones at Falsterbo, from one scanned wall.

Source: Poly Haven stone_wall (Dario Barresi, Charlotte Baglioni), CC0, two metres square and it repeats.
python3 field-wall.py SRC_DIR public/arena web/arena/real/field-wall-form.ts

The wall in the ring is four metres long, so the scan would be seen twice. Each half of the front takes another height
of it, and the two are joined along the joints: the cut looks for the way with the least step and the most depth. The
second metre of the sheet is the top and the back. Colour and slope go to the card, the depth becomes the mesh.
"""
import cv2,numpy as np,sys,base64,os
src,out,form=sys.argv[1:4]
P=512                                   # dots a metre
read=lambda n,f=1:cv2.resize(cv2.imread(f'{src}/stone_wall_{n}_2k.jpg',f),(2*P,2*P),interpolation=cv2.INTER_AREA).astype(np.float32)
diff,nor,arm,disp=read('diff'),read('nor_gl'),read('arm'),read('disp',0)/255
stack=np.dstack([diff,nor,arm,disp])
def cut(cost):                          # the cheapest way from top to bottom, as a column for each row
    c=cost.copy()
    for y in range(1,len(c)):
        a=c[y-1];c[y]+=np.minimum(a,np.minimum(np.r_[1e9,a[:-1]],np.r_[a[1:],1e9]))
    x=int(c[-1].argmin());way=[x]
    for y in range(len(c)-2,-1,-1):
        lo=max(0,x-1);x=lo+int(c[y,lo:x+2].argmin());way.append(x)
    return np.array(way[::-1])
def join(a,b,w):                        # b to the right of a, w dots of overlap
    A,B=a[:,-w:],b[:,:w];cost=np.abs(A[...,:3]-B[...,:3]).sum(-1)/160+4*np.abs(A[...,-1]-B[...,-1])+2.2*np.maximum(A[...,-1],B[...,-1])
    k=cv2.GaussianBlur((np.arange(w)[None]>=cut(cost)[:,None]).astype(np.float32),(0,0),1.6)[...,None]
    return np.concatenate([a[:,:-w],A*(1-k)+B*k,b[:,w:]],1)
def strip(v0,u0,v1,u1):                 # four metres and a bit of one metre height out of two places of the scan
    take=lambda v,u:np.roll(np.roll(stack,-int(v*P),0),-int(u*P),1)[:P]
    w=int(.42*P);s=join(join(take(v0,u0),take(v1,u1),w),take(v0,u0+.9),w);return s[:,:4*P]
sheet=np.concatenate([strip(.02,.1,1.03,.85),strip(1.0,1.3,.35,.2)],0)
d,n,a,h=sheet[...,:3],sheet[...,3:6],sheet[...,6:9],sheet[...,9]
# What lies in the joints is soil, and rain has carried moss into the lowest courses (0161 of the gallery).
ao=a[...,2]/255
os.makedirs(out,exist_ok=True)
cv2.imwrite(f'{out}/fieldwall.webp',np.clip(d*(.42+.58*ao[...,None]),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
cv2.imwrite(f'{out}/fieldwall-n.webp',np.clip(n,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
# The depth as the mesh wants it: 160 by 80 points of a softly smoothed sheet, one byte each.
W,H=160,80
s=cv2.resize(cv2.GaussianBlur(h,(0,0),6),(W,H),interpolation=cv2.INTER_AREA);lo,hi=np.percentile(s,1.5),np.percentile(s,99.5)
q=np.clip((s-lo)/(hi-lo)*255,0,255).astype(np.uint8)
open(form,'w').write(f'''// Written by tools/assets/field-wall.py: how deep the scanned wall of field stones is, {W} by {H} points over four metres by two.
export const wide={W},high={H}
export const depth='{base64.b64encode(q.tobytes()).decode()}'
''')
print(sheet.shape,os.path.getsize(f'{out}/fieldwall.webp')//1024,os.path.getsize(f'{out}/fieldwall-n.webp')//1024,'KB')
cv2.imwrite('/tmp/w/wall/look.png',cv2.resize((d*(.42+.58*ao[...,None])).astype(np.uint8),(1536,768)))

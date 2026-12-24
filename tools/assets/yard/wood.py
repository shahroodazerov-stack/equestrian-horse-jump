"""python3 -I tools/assets/yard/wood.py lilienstein_8k.hdr public/stable/wood.webp
The land behind the field: wood, hill and single trees all the way round, cut
out of their sky, so that the field can have any sky of the game behind them.

Source: Poly Haven "Lilienstein" by Andreas Mischok, CC0, the panorama that
field.webp comes from. Kept is the band from 4 degrees below the horizon to 36
above it. Colour is stored as (c/(c+1))^(1/2.2) like the barn, alpha is 1 where
the land is."""
import cv2,numpy as np,sys,os
src,out=sys.argv[1:3]
a=cv2.imread(src,cv2.IMREAD_UNCHANGED).astype(np.float32);H,W=a.shape[:2]
top,bottom=round(H*(90-36)/180),round(H*(90+4)/180)
a=a[top:bottom]*2.2
l=a@np.array([.0722,.7152,.2126],np.float32)
# The sky changes slowly from side to side. How bright it is beside a crown is
# measured in the open sky above it, column by column.
el=36-np.arange(a.shape[0])*180/H
sky=cv2.GaussianBlur(cv2.dilate(cv2.resize(l,(W//8,a.shape[0]//8),interpolation=cv2.INTER_AREA),np.ones((25,41))),(0,0),14,borderType=cv2.BORDER_REPLICATE)
sky=cv2.resize(sky,(W,a.shape[0]))
sky=np.minimum(sky,1.25*np.median(sky[:200]))
r=l/np.maximum(sky,1e-4)
blue=a[...,0]/np.maximum(a[...,2],1e-4)
m=1-np.clip((r-.30)/.26,0,1)
# Bright birch bark, dry grass and sunlit leaves are warm, haze and sky are not.
m=np.maximum(m,np.clip((1.06-cv2.GaussianBlur(blue,(0,0),1.2))/.08,0,1)*np.clip((1.05-r)/.2,0,1))
# Below the horizon everything is land.
m=np.maximum(m,np.clip((.25-el)/.3,0,1)[:,None])
g=cv2.ximgproc.guidedFilter(l,m.astype(np.float32),3,1e-4) if hasattr(cv2,'ximgproc') else cv2.GaussianBlur(m,(0,0),.7)
m=np.clip((g-.12)/.76,0,1)
# Colour of the leaves without the sky that shines round them.
w=(m>.93).astype(np.float32);c=a*w[...,None];n=w
f=a.copy();have=w.copy()
for s in (1.2,2.5,5,10,24):
 cb=cv2.GaussianBlur(a*w[...,None],(0,0),s);wb=cv2.GaussianBlur(w,(0,0),s);k=(have<.5)&(wb>.02)
 f[k]=cb[k]/wb[k][:,None];have[k]=1
f[have<.5]=[.05,.08,.06]
x=(f/(f+1))**(1/2.2)*255
x+=np.random.default_rng(3).random((*x.shape[:2],1))-.5
img=np.dstack([np.clip(np.round(x),0,255),np.round(m*255)]).astype(np.uint8)
cv2.imwrite(out,img,[cv2.IMWRITE_WEBP_QUALITY,76])
print(img.shape,os.path.getsize(out)//1024,'KB')

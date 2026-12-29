"""Falsterbo's sky (public/sky/70.webp): where trees and poles of the photograph had been taken out, smears were left over the horizon, with a slanting
edge that one saw to the left of the wood. This finds the smears (no grain in them), lays the calm ground of the sky under them from what is
left, right and above, and puts the light and shade of clouds from other parts of the same sky on it. Nothing from another picture.
  python3 tools/assets/sky-falsterbo.py OLD.webp NEW.webp"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32);H,W,_=a.shape
M=('nearest','wrap');G=lambda f,s:nd.gaussian_filter(f,s,mode=M);eye=np.array([.2126,.7152,.0722],np.float32)
y=a@eye;e=G(np.abs(y-G(y,3)),9)
flat=(e<.42)&(np.arange(H)[:,None]>830)
flat=nd.binary_opening(flat,np.ones((9,21)));lab,n=nd.label(flat);size=nd.sum(flat,lab,range(1,n+1));flat=np.isin(lab,1+np.where(np.array(size)>6000)[0])
flat=nd.binary_dilation(flat,np.ones((3,3)),iterations=16)&(np.arange(H)[:,None]>815)
flat[:948,700:1560]=False # clear blue, and right
# only what hangs together with the foot of the picture
for x in range(W):
    c=flat[:,x];bad=np.where(~c)[0];flat[:bad.max()+1 if len(bad) else 0,x]=False
flat=nd.binary_closing(np.pad(flat,((0,0),(80,80)),mode='wrap'),np.ones((1,60)))[:,80:-80]
flat[862:925,3690:3775]=True
wide=nd.binary_dilation(np.pad(flat,((0,0),(60,60)),mode='wrap'),np.ones((5,5)),iterations=5)[:,60:-60]
ok=(~wide).astype(np.float32)
# the calm ground of the sky under the hole, from what stands left, right and above it
def fill(sx,sy):
    w=G(ok,(sy,sx));return np.stack([G(a[...,c]*ok,(sy,sx))/np.maximum(w,1e-4) for c in range(3)],-1),w
lo,w=fill(60,18);l2,w2=fill(170,34);l3,w3=fill(420,70)
t=np.clip(w/.10,0,1)[...,None];lo=lo*t+l2*(1-t);t2=np.clip((w+w2)/.06,0,1)[...,None];lo=lo*t2+l3*(1-t2)
# towards the horizon the haze that was there stays
hz=np.stack([G(a[...,c],(14,70)) for c in range(3)],-1);k=np.clip((np.arange(H)-955)/45,0,1)[:,None,None];lo=lo*(1-k)+hz*k
# clouds from other parts of the same sky, only their light and shade
own=np.stack([G(a[...,c],(16,60)) for c in range(3)],-1);det=a-own
D=np.zeros_like(a);have=np.zeros((H,W),np.float32)
for dx,flip in ((1500,0),(2480,1),(900,0),(3300,1),(2050,0),(600,1)):
    d=np.roll(det[:,::-1] if flip else det,dx,1);o=np.roll(ok[:,::-1] if flip else ok,dx,1);o=np.clip(G(o,(6,14))*2-1,0,1)
    take=np.clip(o*(1-have),0,1);D+=d*take[...,None];have+=take
low=np.clip((1000-np.arange(H))/60,0,1)[:,None]
bright=np.clip((y-190)/60,0,1);bright=G(bright,(20,40))
new=lo+D*(low*(1-.75*bright)*.95)[...,None]
m=np.clip(G(wide.astype(np.float32),(7,12)),0,1);m=np.clip((m-.15)/.7,0,1)[...,None]
out=(a*(1-m)+new*m).clip(0,255)
Image.fromarray(out.astype(np.uint8)).save(sys.argv[2],quality=95,method=6)

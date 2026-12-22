"""Draw cards of cut grass seen from the side. python3 blades.py OUT
Colour is relative to the lawn it stands in, so a card takes on the tint
of the ground at its root. Four different tufts share one image."""
import sys,os
import numpy as np,cv2
from PIL import Image
rng=np.random.default_rng(11)
W,H,K=512,256,4
def tuft(n,tall):
    rgb=np.zeros((H*K,W*K,3),np.float32);a=np.zeros((H*K,W*K),np.float32)
    order=np.argsort(rng.random(n))
    for i in range(n):
        depth=i/n                       # later blades stand in front
        x0=rng.uniform(.06,.94)*W*K
        h=H*K*tall*rng.uniform(.45,1)*(1-.35*abs(x0/(W*K)-.5)*1.2)
        lean=rng.normal(0,.34)*h;curl=rng.normal(0,.16)*h
        w=rng.uniform(4.2,8.4)*K
        t=np.linspace(0,1,18)
        cut=rng.random()<.55            # mown square, not grown to a point
        x=x0+lean*t**1.6+curl*np.sin(t*2.2)*t;y=H*K-1-h*t*(1-.06*t)
        taper=np.clip((1-t)*3.2,0,1)**.6 if not cut else np.clip((1.12-t)*4,0,1)**.5
        hw=.5*w*(.62+.38*np.sin(np.pi*np.clip(t*.9+.12,0,1)))*taper
        dx,dy=np.gradient(x),np.gradient(y);l=np.hypot(dx,dy);nx,ny=-dy/l,dx/l
        L=np.stack([x+nx*hw,y+ny*hw],1);R=np.stack([x-nx*hw,y-ny*hw],1)
        straw=rng.random()<.075
        base=np.array([1.55,1.12,1.25]) if straw else np.array([rng.uniform(.88,1.14),rng.uniform(.94,1.1),rng.uniform(.78,1.14)])
        lum=(.62+.5*depth)*rng.uniform(.85,1.18)
        for j in range(len(t)-1):
            shade=.66+.5*t[j]**.9
            tip=np.array([1.12,1.04,.98]) if t[j]>.8 else np.ones(3)
            for s,f in ((0,.90),(1,1.12)):       # two halves folded on the midrib
                edge=(L,R)[s];mid=np.stack([x,y],1)
                q=np.array([edge[j],edge[j+1],mid[j+1],mid[j]])
                c=base*lum*shade*f*tip
                cv2.fillConvexPoly(rgb,np.round(q*16).astype(np.int32),c.tolist(),cv2.LINE_AA,4)
                cv2.fillConvexPoly(a,np.round(q*16).astype(np.int32),1.,cv2.LINE_AA,4)
    rgb=cv2.resize(rgb,(W,H),interpolation=cv2.INTER_AREA);a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
    col=rgb/np.maximum(a,.02)[...,None]
    # Bleed colour outwards so filtering never picks up black.
    m=(a>.3).astype(np.float32);b=col*m[...,None]
    for s in (3,9,27,81):
        bb=cv2.GaussianBlur(b,(0,0),s);mm=cv2.GaussianBlur(m,(0,0),s)
        col=np.where((m>0)[...,None],col,bb/np.maximum(mm,1e-4)[...,None]);m=np.maximum(m,(mm>.02));b=col*m[...,None]
    return col,a
sheet=np.zeros((2*H,2*W,4),np.float32)
for i,(n,t) in enumerate(((96,.92),(112,.78),(84,.98),(124,.66))):
    c,a=tuft(n,t);y,x=(i//2)*H,(i%2)*W
    sheet[y:y+H,x:x+W,:3]=np.clip(c*.5,0,1);sheet[y:y+H,x:x+W,3]=a
im=Image.fromarray((sheet*255+.5).astype(np.uint8),'RGBA')
im.save(sys.argv[1],quality=86,method=6,exact=True);print(im.size,os.path.getsize(sys.argv[1])//1024,'KB')

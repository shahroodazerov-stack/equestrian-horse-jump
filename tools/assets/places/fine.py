"""The low part of a photographed sky, as sharp as a lens sees it.

A plate of skies.py holds the whole hemisphere in 4096 columns, eleven to a degree. A lens of 40 degrees asks for forty
of them, and a bank of cumulus over the trees became a smear. This picture holds the lowest third of the sky, and only
that, in 8192 columns: twice as fine, for the sky dome alone. Light and reflections still come from the plate.

    python3 fine.py NAME_puresky_8k.hdr public/sky/fine/NAME.webp public/sky/PLATE.webp [QUALITY]

The grey belly of a large cloud has soft tones only and falls into blocks at 88: give those 95. A sky that a long lens is
turned to (Miami Beach, New York, Wellington, Mexico City) has 98: at 88 its clouds were made of squares a hand wide.

Source: Poly Haven "pure sky" panoramas, CC0. The sun is turned to the first column, its disc is taken out and the
picture has the same scale and code as the plate, so the two run into one another.
"""
import cv2,numpy as np,sys,os
src,out,plate=sys.argv[1:4];quality=int(sys.argv[4]) if len(sys.argv)>4 else 88
W,H,top=8192,768,33.75
y3=np.array([.2126,.7152,.0722],np.float32)
a=cv2.imread(src,cv2.IMREAD_UNCHANGED)[:,:,::-1].astype(np.float32);h,w,_=a.shape
L=a@y3;k=np.unravel_index(np.argmax(cv2.GaussianBlur(L,(0,0),3)),L.shape)
a=np.roll(a,-k[1],1)[:h//2];L=np.roll(L,-k[1],1)[:h//2]
el=(np.pi/2-(np.arange(h//2)+.5)/h*np.pi).astype(np.float32);sun=el[k[0]]
az=((np.arange(w)+.5)/w*2*np.pi).astype(np.float32)
d=np.degrees(np.arccos(np.clip(np.sin(el)[:,None]*np.sin(sun)+np.cos(el)[:,None]*np.cos(sun)*np.cos(az),-1,1)))
ring=np.median(L[(d>6)&(d<9)]);limit=ring*(1+2.2*np.exp(-(d/4.5)**2))
s=np.minimum(1,limit/np.maximum(L,1e-6));s=1+(s-1)*np.clip((14-d)/6,0,1)
a*=s[...,None];L=a@y3
a/=float((L*(np.sin(el)*np.cos(el))[:,None]).sum()*(np.pi/h)*(2*np.pi/w))
a=a[-round(h*top/180):]
a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
if 'belfast_sunset' in src: # lilac, like the plate of it (skies.py, 62)
    g=(a@y3)[...,None];warm=np.clip((a[:,:,:1]/np.maximum(a[:,:,2:],1e-6)-1.05)/.5,0,1)
    a=np.maximum(g+(a-g)*(1.85-.55*warm),g*.25)*(np.array([1.03,.94,1.52],np.float32)*(1-warm)+np.array([1.0,.95,1.34],np.float32)*warm)
if plate.endswith('/42.webp'): # The yellow of the sensor round a low sun goes over peach into white, as in the plate of it (skies.py, 42)
    g=a[:,:,1];peach=(a@y3)[...,None]/.814*np.array([1,.78,.60],np.float32);k=np.clip((1.02*g-a[:,:,2])/np.maximum(g,1e-6)/.30-.25,0,1)
    a+=(peach-a)*cv2.GaussianBlur(k,(0,0),18)[...,None]
# The middle of a sun behind cloud is not the same pixel at every size: lay the picture over its plate.
p=cv2.imread(plate)[-round(1024*top/90):].astype(np.float32).mean(2);q=cv2.resize((a/(a+1))**(1/2.2)@y3*255,(4096,p.shape[0]),interpolation=cv2.INTER_AREA)
f=lambda v:np.fft.rfft(v-v.mean(1,keepdims=True),axis=1)
c=np.fft.irfft((f(p)*np.conj(f(q))).sum(0),4096);move=int(np.argmax(c));move-=4096*(move>2048);a=np.roll(a,2*move,1)
x=(a/(a+1))**(1/2.2)*255+np.random.default_rng(1).random((H,W,1))-.5
os.makedirs(os.path.dirname(out),exist_ok=True)
cv2.imwrite(out,np.clip(np.round(x),0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,quality])
print(out,'sun at',round(float(np.degrees(sun)),1),'moved',2*move,'fit',round(float(c.max()/np.sqrt((np.abs(f(p))**2).sum()*(np.abs(f(q))**2).sum())*2048),2),os.path.getsize(out)//1024,'KB')

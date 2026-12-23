# The three surfaces of the interface: bridle leather, brushed brass and paper.
# Leather is lit from public/cloth/hide.webp (ambientCG, CC0), the other two are drawn.
#   python3 tools/interface/materials.py     from the root of the repository
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d
R,OUT='public/cloth/','web/interface/material/'
a=np.asarray(Image.open(R+'hide.webp').convert('RGB')).astype(np.float32)/255
nx,ny,h=(a[...,0]-.5)*2,(a[...,1]-.5)*2,a[...,2]
d=1+ (-nx*.75+ny*.75)*3.2 + (h-.5)*.7
d-=gaussian_filter(d,40,mode='wrap')-1
base=np.array([38,25,18],np.float32)          # havana, nearly black
spec=np.clip((-nx*.6+ny*.8)*2.4,0,1)[...,None]*np.array([46,34,26])
img=np.clip(base*np.clip(d,.35,2)[...,None]+spec,0,255).astype(np.uint8)
Image.fromarray(img).save(OUT+'hide.webp',quality=80)
rng=np.random.default_rng(4)
# brushed brass, tiles sideways
n=rng.normal(size=(64,512)).astype(np.float32)
n=gaussian_filter1d(n,26,axis=1,mode='wrap');n/=n.std()
b=np.array([201,163,88],np.float32)*(1+n[...,None]*.055)
Image.fromarray(np.clip(b,0,255).astype(np.uint8)).save(OUT+'brass.webp',quality=82)
# paper
p=rng.normal(size=(512,512)).astype(np.float32)
f=gaussian_filter(p,1.1,mode='wrap');f/=f.std();g=gaussian_filter(p,60,mode='wrap');g/=g.std()
pp=np.array([241,234,216],np.float32)*(1+f[...,None]*.008+g[...,None]*.006)
Image.fromarray(np.clip(pp,0,255).astype(np.uint8)).save(OUT+'paper.webp',quality=80)
# The seam, the plate and its rivets are small height maps, lit from the upper
# left like everything else. Sizes are in pixels of a page of 1280 x 720, drawn
# three times as fine. The seam keeps only light and shade, so it lies on any leather.
FINE,OUTPUT=9,3
def unit(*v): v=np.array(v,np.float32);return v/np.linalg.norm(v)
def shade(h,light):
    gy,gx=np.gradient(h*FINE)
    n=np.stack([-gx,-gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    return n,np.clip(n@light,0,None)
def shrink(rgba):
    k=FINE//OUTPUT;y,x=rgba.shape[:2];p=rgba.copy();p[...,:3]*=p[...,3:]
    p=p.reshape(y//k,k,x//k,k,4).mean((1,3));p[...,:3]/=np.maximum(p[...,3:],1e-4)
    return Image.fromarray((np.clip(p,0,1)*255).round().astype(np.uint8),'RGBA')
smooth=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def seam(turned):
    # u runs from the inside to the cut edge, v along the seam. Turned, the edge is at the top.
    wide,pitch,count=22,9.5,14;tall=int(pitch*count);line=wide-13.5
    v,u=np.mgrid[0:round(tall*FINE),0:wide*FINE].astype(np.float32)/FINE
    rng=np.random.default_rng(11);jit=lambda s:rng.normal(0,s,count)
    h=-.95*np.exp(-((u-line)/2.3)**2)                       # the channel the thread lies in
    crease=wide-5.6
    h+=-.62*np.exp(-((u-crease)/.62)**2)+.16*np.exp(-((u-crease+1.7)/1.1)**2)+.16*np.exp(-((u-crease-1.7)/1.1)**2)
    h-=2.6*np.clip((u-(wide-3.4))/3.4,0,1)**2.2             # the edge, bevelled and rubbed round
    phase=2*np.pi*v/pitch
    h+=.2*np.exp(-((np.abs(u-line)-3.3)/1.5)**2)*(.5-.5*np.cos(phase))  # leather swells between the holes
    thread=np.zeros_like(h);top=np.full_like(h,-9);tone=np.ones_like(h)
    lean,rad,off,ton=1.5+jit(.17),1.42+jit(.09),jit(.16),1+jit(.055)
    for k in range(-1,count+1):
        i=k%count;y0=k*pitch
        # the slit of the pricking iron, across the line
        a=(u-line)*.72+(v-y0)*.69;b=-(u-line)*.69+(v-y0)*.72
        h-=1.5*np.exp(-(a/2.5)**4-(b/.62)**2)
        c0=np.array([line+lean[i]+off[i],y0+.35]);c1=np.array([line-lean[i]+off[i],y0+pitch-.35])
        d=c1-c0;L=np.hypot(*d);d/=L
        t=((u-c0[0])*d[0]+(v-c0[1])*d[1])/L;s=-(u-c0[0])*d[1]+(v-c0[1])*d[0]
        # A pulled thread bends a little like an S and dives into its holes.
        s=s-.42*np.sin(2*np.pi*np.clip(t,0,1));e=np.clip(1-np.abs(2*t-1)**5,0,1)
        r=rad[i]*(.62+.38*e)
        inside=(np.abs(s)<r)&(t>0)&(t<1)
        z=np.sqrt(np.clip(r*r-s*s,0,None))*.8-.75+.62*e-.55*(1-e)
        z+=.17*np.sin(2*np.pi*(t*L/1.75+s/3.1))+.05*np.sin(2*np.pi*(t*L/.52-s/1.3))  # two strands, waxed
        z=np.where(inside,z,-9);tone=np.where(z>top,ton[i],tone);top=np.maximum(top,z)
    thread=(top>h).astype(np.float32);H=np.maximum(h,np.where(thread>0,top,-9))
    light=unit(-.5,-.62,.72) if not turned else unit(.62,-.5,.72)   # turned: u points up on the page
    n,lam=shade(H,light);flat=light[2]
    deep=H-gaussian_filter(H,FINE*1.5,mode=('wrap','nearest'));shut=np.clip(1+deep*.62,.22,1.12)
    lit=lam/flat*shut
    half=unit(*(light+np.array([0,0,1])));gloss=np.clip(n@half,0,1)
    # what the bright picture beside it throws on the edge
    bounce=np.clip(n[...,0]-.18,0,1)*smooth(wide-5,wide,u)
    out=np.zeros(h.shape+(4,),np.float32)
    dark=np.clip(1-lit,0,1)*.92;bright=np.clip(lit-1,0,1)*.3+np.clip(gloss**26-.42,0,1)*.26*(H<.35)+bounce*(.34 if not turned else .16)
    a=np.clip(dark+bright,0,1);out[...,:3]=np.where((bright>dark)[...,None],np.array([1,.86,.68]),np.array([.02,.012,.006]));out[...,3]=np.maximum(dark,bright)
    out[...,3]*=smooth(.03,.09,out[...,3])*smooth(0,3,u)      # nothing where nothing is: a small file and no edge
    linen=np.array([.77,.70,.56],np.float32)*tone[...,None]
    col=linen*np.clip(.2+.82*lit,0,1.28)[...,None]+np.clip(gloss**18-.2,0,1)[...,None]*np.array([.2,.18,.14])
    out[thread>0,:3]=col[thread>0];out[thread>0,3]=1
    if turned: out=np.rot90(out,1).copy()
    return shrink(np.clip(out,0,1))
seam(False).save(OUT+'seam.webp',quality=88,alpha_quality=70,method=6)
seam(True).save(OUT+'seam-top.webp',quality=88,alpha_quality=70,method=6)
def plate():
    # A halter plate: satin brass with the corners cut in, as the engraver sells them.
    m,W,H=8,84,52;w,hh=W+2*m,H+2*m;cut=4.6
    y,x=np.mgrid[0:hh*FINE,0:w*FINE].astype(np.float32)/FINE
    X,Y=np.abs(x-w/2),np.abs(y-hh/2);d=np.minimum(W/2-X,H/2-Y)
    d=np.where((X>W/2)|(Y>H/2),-np.hypot(np.clip(X-W/2,0,None),np.clip(Y-H/2,0,None)),d)
    d=np.minimum(d,np.hypot(W/2-X,H/2-Y)-cut)
    z=1.5*smooth(-.1,1.9,d)
    rng=np.random.default_rng(5)
    hair=gaussian_filter(rng.normal(size=z.shape).astype(np.float32),(1.1,FINE*9),mode='wrap');hair/=hair.std()
    fine=gaussian_filter(rng.normal(size=z.shape).astype(np.float32),(2.6,FINE*26),mode='wrap');fine/=fine.std()
    n,lam=shade(gaussian_filter(z,2),unit(-.42,-.62,.66))
    # Brushed metal mirrors a broad window above and the dark room below.
    v=np.clip((y-m)/H,0,1);s=(x-m)/W
    body=.80-.23*smooth(.05,1,v)+.10*np.exp(-((v-.13)/.16)**2)+.085*np.exp(-(((s-.24)+(v-.5)*.22)/.15)**2)-.04*np.exp(-(((s-.72)+(v-.5)*.22)/.2)**2)
    tilt=(-n[...,0]*.42-n[...,1]*.9)
    body=body*(1+hair*.012+fine*.014)+np.clip(tilt,0,1)*.42-np.clip(-tilt,0,1)*.46
    stops=np.array([0,.3,.52,.72,.9,1.25]);tones=np.array([[34,20,6],[104,74,28],[160,122,58],[203,168,96],[238,214,152],[255,248,224]])/255
    rgb=np.stack([np.interp(body,stops,tones[:,c]) for c in range(3)],-1).astype(np.float32)
    solid=smooth(-.12,.12,d)
    low=gaussian_filter(np.roll(solid,(int(2.4*FINE),int(.8*FINE)),(0,1)),FINE*2.1)*.62;touch=gaussian_filter(np.roll(solid,int(.7*FINE),0),FINE*.5)*.6
    dim=np.maximum(low,touch)*(1-solid)
    out=np.concatenate([rgb*solid[...,None],(solid+dim)[...,None]],-1);out[...,:3]/=np.maximum(out[...,3:],1e-4)
    return shrink(np.clip(out,0,1))
plate().save(OUT+'plate.webp',quality=88,alpha_quality=80,method=6)
def rivet():
    y,x=(np.mgrid[0:12*FINE,0:12*FINE].astype(np.float32)/FINE)-6;r=np.hypot(x,y)
    z=np.sqrt(np.clip(4.1**2-r*r,0,None))*.62;n,lam=shade(z,unit(-.42,-.62,.66))
    spec=np.clip(n@unit(-.3,-.42,1),0,1)**38
    body=.2+.66*lam+.5*spec
    stops=np.array([0,.3,.52,.72,.9,1.25]);tones=np.array([[40,24,8],[104,74,28],[160,122,58],[203,168,96],[238,214,152],[255,250,232]])/255
    rgb=np.stack([np.interp(body,stops,tones[:,c]) for c in range(3)],-1).astype(np.float32);solid=smooth(4.15,3.95,r)
    ring=np.exp(-((np.hypot(x-.35,y-.5)-4.3)/.75)**2)*.62*(1-solid)
    out=np.concatenate([rgb*solid[...,None]+np.array([.16,.09,.02])*ring[...,None],(solid+ring)[...,None]],-1);out[...,:3]/=np.maximum(out[...,3:],1e-4)
    return shrink(np.clip(out,0,1))
rivet().save(OUT+'rivet.webp',quality=86,method=6)

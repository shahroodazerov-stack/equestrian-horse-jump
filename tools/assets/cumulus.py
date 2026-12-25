# The sky of Kentucky, plate 43: a clear blue one with a few great towers of cumulus far off. The blue is that of
# plate 26 (rustig_koppie), the towers are heads of cloud cut out of the photographs that plates 12 and 22 were made
# from (kloofendal_48d_partly_cloudy, farm_field), all three Poly Haven, CC0. Seen from afar a cloud is small and stands
# on a flat floor, so each head is set down lower and smaller than it was, one above the other, bright at the crown.
#   python3 tools/assets/cumulus.py public/sky
import sys
import numpy as np
from PIL import Image
root=sys.argv[1];W,H=4096,1024
def read(n):return np.asarray(Image.open(f'{root}/{n}.webp').convert('RGB'),np.float32)/255
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def cut(sky,x0,y0,x1,y1):
    # What is cloud: less blue than the sky around it. The edge of the piece itself fades out.
    p=np.take(sky[y0:y1],np.arange(x0,x1)%W,1);blue=(p[...,2]-p[...,0])/(p.max(2)+1e-3);h,w=blue.shape
    rim=np.r_[blue[0],blue[-1],blue[:,0],blue[:,-1]];clear=np.percentile(rim,70)
    a=smooth(clear*.86,clear*.34,blue)
    y,x=np.mgrid[0:h,0:w];n=Image.fromarray((np.random.default_rng(x0).random((9,13))*255).astype('uint8')).resize((w,h),Image.BICUBIC);n=np.asarray(n,np.float32)/255-.5
    # Where the knife went through a cloud the edge is torn, not ruled.
    d=np.minimum(np.minimum(x,w-1-x)/w,np.minimum(y,h-1-y)/h);a*=smooth(.03,.17,d+.16*n)
    return p,a
def main():
    day,part,farm=read(26),read(12),read(22)
    # Rows run evenly from the zenith to the horizon. The blue is a little deeper than in the photograph.
    out=day.copy();y=np.arange(H)[:,None,None]/H
    base=np.median(day[:,1200:2900],1,keepdims=True)
    base=np.stack([np.convolve(np.pad(base[:,0,c],70,'edge'),np.ones(141)/141,'valid') for c in range(3)],-1)[:,None]
    far=smooth(500,1100,np.minimum(np.arange(W),W-np.arange(W)))[None,:,None];out=out*(1-far)+base*far
    out=out*np.array([.80,.88,1.04])*(1-.0*y)
    heads=[cut(part,*b) for b in [(2350,200,2960,590),(1650,250,2200,560),(3080,570,3520,800),(2350,560,2820,790),(660,690,1240,890)]]
    heads.append(cut(farm,980,510,1520,800))
    rng=np.random.default_rng(29)
    def put(k,cx,foot,wide,tall,flip,lift=1.,shade=0.):
        nonlocal out
        p,a=heads[k];
        if flip:p,a=p[:,::-1],a[:,::-1]
        w,h=int(wide),int(tall);q=np.asarray(Image.fromarray((p*255).astype('uint8')).resize((w,h),Image.LANCZOS),np.float32)/255
        m=np.asarray(Image.fromarray((a*255).astype('uint8')).resize((w,h),Image.LANCZOS),np.float32)/255
        # Lit crown, blue-grey floor.
        L=(q@np.array([.3,.6,.1]));lo,hi=np.percentile(L[m>.6],[3,97]);L=np.clip((L-lo)/(hi-lo+1e-3),0,1.1);v=np.linspace(0,1,h)[:,None]
        L=np.clip(L*.62+.40*(1-v)**.8-.02,0,1)[...,None]
        c=np.array([.52,.58,.66])*(1-L)+np.array([.985,.98,.965])*L;c=c*lift*(1-shade)
        x0=int(cx-w/2);y0=int(foot-h);xs=np.arange(x0,x0+w)%W;ys=np.arange(y0,y0+h);ok=(ys>=0)&(ys<H)
        block=out[np.ix_(ys[ok],xs)];mm=m[ok][...,None]*.97
        # Air lies before what stands low.
        e=(H-ys[ok])/H*90;air=(.62*np.exp(-e/5.0))[:,None,None];tone=c[ok]*(1-air)+np.array([.74,.83,.92])*air
        out[np.ix_(ys[ok],xs)]=block*(1-mm)+tone*mm
    # Towers: where (share of the circle), how wide and high in degrees.
    deg=W/360
    for at,wide,high,seed in [(.17,30,15,1),(.36,19,9,2),(.55,36,19,3),(.73,17,8,4),(.86,24,11,5)]:
        r=np.random.default_rng(seed);cx=at*W;foot=H-2.6*deg
        n=9
        for i in range(n):
            u=i/(n-1);w=wide*(1-.62*u)*(.62+.25*r.random());h=high*(.42+.16*r.random());k=int(r.integers(0,6))
            x=cx+(r.random()-.5)*wide*(.78-.62*u)*deg;put(k,x,foot-(high*.60*u*(.8+.3*r.random()))*deg,w*deg,h*deg,r.random()<.5)
        for i in range(5):
            put(int(r.integers(0,6)),cx+(r.random()-.5)*wide*.85*deg,foot+.35*deg,wide*(.34+.14*r.random())*deg,high*.34*deg,r.random()<.5,1,.05)
    # A few low ones on the horizon between them.
    for i in range(16):
        w=5+8*rng.random();put(int(rng.integers(0,6)),rng.random()*W,H-(1.0+1.3*rng.random())*deg,w*deg,w*(.20+.10*rng.random())*deg,rng.random()<.5,1,.03)
    Image.fromarray((np.clip(out,0,1)*255+.5).astype('uint8')).save(f'{root}/43.webp',quality=90,method=5)
main()

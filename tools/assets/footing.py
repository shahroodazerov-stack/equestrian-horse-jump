"""Pack scanned footing and build the ridden sand relief.

python3 footing.py SCANS HAVEN OUT
SCANS holds unpacked ambientCG materials (CC0): Grass005, Grass004 and
Ground054, 2K JPG. HAVEN holds withered_grass and rocky_trail_02 from
Poly Haven (CC0), 2K JPG. The relief of arena sand is generated here because a
beach scan has no harrow lines and no hoofprints. Normal maps store the
slope in red and green and ambient occlusion in blue.
"""
import sys,os
import numpy as np
import cv2
src,haven,out=sys.argv[1:4]
os.makedirs(out,exist_ok=True)
def read(name,kind):
    im=cv2.imread(f'{src}/{name}/{name}_2K-JPG_{kind}.jpg',cv2.IMREAD_COLOR)
    return im[...,::-1].astype(np.float32)/255
def save(name,im,q):
    from PIL import Image
    a=Image.fromarray(np.clip(im*255+.5,0,255).astype(np.uint8))
    a.save(f'{out}/{name}.webp',quality=q,method=6)
    print(name,a.size,os.path.getsize(f'{out}/{name}.webp')//1024,'KB')
def fit(im,n):return cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA) if im.shape[0]!=n else im
def wrapblur(h,s):
    # Periodic Gaussian through the spectrum, so every tile repeats.
    n=h.shape[0];f=np.fft.fftfreq(n)[:,None];g=np.fft.rfftfreq(n)[None]
    return np.fft.irfft2(np.fft.rfft2(h)*np.exp(-2*np.pi**2*s*s*(f*f+g*g)),s=h.shape)
# Remove the broad stains of a scan so that repeats do not show.
def flatten(c,s=170,keep=.25):
    lin=c**2.2
    low=np.stack([wrapblur(lin[...,i],s) for i in range(3)],-1)
    return np.clip(lin*(lin.mean((0,1))/low)**(1-keep),0,1)**(1/2.2)

turf=flatten(read('Grass005','Color'))
save('turf',turf,80)
def packed(name,n):
    normal,ao=read(name,'NormalGL'),read(name,'AmbientOcclusion')
    v=normal[...,:2].copy();v-=v.mean((0,1))-.5
    return fit(np.dstack([v,ao[...,0]]),n)
save('turf-n',packed('Grass005',1024),92)
save('meadow',fit(flatten(read('Grass004','Color')),1536),78)
save('meadow-n',packed('Grass004',1024),88)
for name,scan in (('dry','withered_grass'),('trail','rocky_trail_02')):
    look=lambda k:cv2.imread(f'{haven}/{scan}_{k}.jpg')[...,::-1].astype(np.float32)/255
    save(name,fit(flatten(look('diff'),150,.2),1024),80)
    v=look('nor_gl')[...,:2];v=v-(v.mean((0,1))-.5)
    save(name+'-n',fit(np.dstack([v,look('ao')[...,0]]),1024),86)
save('sand',fit(flatten(read('Ground054','Color'),120,.1),1536),82)

# Arena sand, four metres to a tile and two millimetres to a sample.
N=2048;M=4.;rng=np.random.default_rng(7)
y,x=np.mgrid[0:N,0:N].astype(np.float32)*(M/N)
def noise(scale,seed):
    r=np.random.default_rng(seed).standard_normal((N,N)).astype(np.float32)
    h=wrapblur(r,scale*N/M);return (h/h.std()).astype(np.float32)
def pack(h,name,q=92):
    d=M/N
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*d);gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*d)
    k=1/np.sqrt(gx*gx+gy*gy+1)
    # The V axis of the texture points up the image.
    nx,ny=-gx*k,gy*k
    cavity=.62*sum(w*np.clip((wrapblur(h,s*N/M)-h)/(s*.42),-.5,1) for s,w in ((.008,.35),(.025,.75),(.07,.65)))
    ao=np.clip(.94-cavity,0.2,1)
    save(name,np.dstack([nx*.5+.5,ny*.5+.5,ao]),q)
grit=noise(.0022,1)*.00042+noise(.005,2)*.0007+noise(.016,3)*.0010
# Damp grains cling together in small clods.
lump=np.clip(noise(.0065,4)-1.35,0,2)*.0040+np.clip(noise(.012,5)-1.6,0,2)*.0052
bend=.018*np.sin(2*np.pi*y/M+.7)+.008*np.sin(4*np.pi*y/M)+.004*noise(.12,6)
teeth=80 # tines across the tile, five centimetres apart
phase=2*np.pi*teeth*(x+bend)/M
tine=np.cos(phase)+.32*np.cos(2*phase+.9)
broken=np.clip(.72+.34*noise(.08,8)+.22*noise(.03,9),.05,1.3)
groomed=grit+lump*.8+.0029*tine*broken+.0022*noise(.22,10)
pack(groomed,'sand-groomed')
h=(grit*.6+.0022*noise(.22,10)+.0014*tine*broken).astype(np.float32)
def hoof(h,cx,cy,a,fore,depth,scuff):
    r=int(.24*N/M);i0,j0=int(cx*N/M),int(cy*N/M)
    jj=(np.arange(j0-r,j0+r)%N);ii=(np.arange(i0-r,i0+r)%N)
    v,u=np.mgrid[-r:r,-r:r].astype(np.float32)*(M/N)
    c,s=np.cos(a),np.sin(a)
    f=u*s+v*c;g=u*c-v*s                        # forward and across
    w,l=(.064,.067) if fore else (.057,.068)
    wob=1+.05*np.sin(3*np.arctan2(g,f)+rng.random()*6)
    d=np.sqrt((g/w)**2*(1+.12*np.clip(f/l,-1,1))+(f/l)**2)*wob
    inside=1/(1+np.exp((d-1)*13))
    # The toe digs deeper and throws a crest of sand behind the shoe.
    floor=-depth*(.72+.33*np.clip(f/l,-1,1))
    shoe=-.0035*np.exp(-((d-.78)/.13)**2)*np.clip(f/l+.75,0,1)
    frog=.0045*np.exp(-(g/.013)**2)*np.exp(-((f+.02)/.035)**2)
    rim=depth*.46*np.exp(-((d-1.33)/.24)**2)*(1+.6*np.clip(-f/l,-1,1))
    spill=scuff*depth*.8*np.exp(-((f+.135)/.04)**2-(g/.062)**2)
    old=h[np.ix_(jj,ii)]
    base=old.mean()
    new=old*(1-.93*inside)+(base+floor+shoe+frog)*inside*.93
    new+=(rim+spill)*(1-inside)*(.65+.35*np.random.default_rng(int(cx*1e4)).random(new.shape))
    h[np.ix_(jj,ii)]=new
for k in range(430):
    a=rng.normal(0,.35)+(np.pi if rng.random()<.22 else 0)
    hoof(h,rng.random()*M,rng.random()*M,a,rng.random()<.5,rng.uniform(.008,.021),rng.random()**2)
    if k%43==42:h=(.55*h+.45*wrapblur(h,4.5)).astype(np.float32) # dries and slumps
# Nothing in worked sand keeps a clean circle. Displace the prints with
# two scales of noise before the loose top layer settles over them.
wx=noise(.05,11)*.010+noise(.018,12)*.0042;wy=noise(.05,13)*.010+noise(.018,14)*.0042
mx=((x+wx)*N/M)%N;my=((y+wy)*N/M)%N
h=cv2.remap(np.pad(h,((0,2),(0,2)),'wrap'),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR)
h=wrapblur(h,1.3)+grit*.9+lump*1.3
pack(h,'sand-ridden')

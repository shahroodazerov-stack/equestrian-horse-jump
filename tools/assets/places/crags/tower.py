# The face of the towers at AlUla, a hundred and sixty metres by eighty, joined at all four sides, drawn after photographs of them, nothing
# taken from them: thick beds with worn edges, dark lines between them that break off, water stains that hang down from the ledges, places
# where a slab came off and the stone is still light. Red and green lean, blue is how light it is (half is one).
#   python3 tools/assets/places/crags/tower.py public/crags
import sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
W,H,S,T=2048,1024,160.,80.;px=S/W;r=np.random.default_rng(23);clip=np.clip
up=(T-(np.arange(H)+.5)*px)[:,None]*np.ones((1,W));x=(np.arange(W)+.5)[None]*px*np.ones((H,1))
FX,FY=np.meshgrid(np.fft.fftfreq(W,px),np.fft.fftfreq(H,px))
def cloud(wx,wy=None):
    wy=wy or wx;q=np.fft.ifft2(np.fft.fft2(r.standard_normal((H,W)))*np.exp(-2.4*((FX*wx)**2+(FY*wy)**2))).real;return q/q.std()/2
kept={}
def any_(*w):
    # the same noise from another place: enough for a mask, and quick
    if w not in kept:kept[w]=cloud(*w)
    return np.roll(kept[w],(int(r.integers(H)),int(r.integers(W))),(0,1))
blur=lambda a,m:nd.gaussian_filter(a,m/px,mode='wrap')
ramp=lambda v,a,b:(lambda t:t*t*(3-2*t))(clip((v-a)/(b-a),0,1))
across=lambda v,c:(v-c+S/2)%S-S/2
along=lambda v,c:(v-c+T/2)%T-T/2
wx=.42*cloud(3.4)+.20*cloud(1.1)+.08*cloud(.35);wy=.30*cloud(4.5,3)+.16*cloud(1.2,.8)+.06*cloud(.35)
Y=up+2.2*cloud(46,60)+.9*cloud(14,40)+wy;X=x+wx;h=np.zeros((H,W));dark=np.zeros((H,W));fresh=np.zeros((H,W));stain=np.zeros((H,W))
# --- beds, some a man high, some three storeys, each broken into a few long blocks whose edges are worn round ---
beds=[];y=0.
while y<T-1.4:
    t=float(r.choice([1.3,2.2,3.6,5.8,8.5],p=[.20,.27,.25,.18,.10]))
    if T-y-t<1.4:t=T-y
    beds.append((y,t));y+=t
for y,t in beds:
    v=(Y-y)%T;m=ramp(v,-.02,.06)*ramp(v,t+.02,t-.06);e=[0.]
    while e[-1]<S-10:e.append(e[-1]+r.uniform(3.5,16)*(1 if t>2 else .7))
    e=np.array(e+[S]);n=len(e)-1;q=(X+r.uniform(-.22,.22)*v)%S;i=clip(np.searchsorted(e,q,side='right')-1,0,n-1);u=q-e[i];w=np.diff(e)[i];side=np.minimum(u,w-u);open_=(r.random(n)<.10)[i];gate=clip(any_(12,40)*2.1+r.uniform(-.55,.75),0,1)
    R=min(.95,t*.22);edge=np.minimum(np.where(open_,side,9.),np.minimum(v,t-v)*1.15);h+=m*((r.uniform(-1,1,n)*.20)[i]+r.uniform(-.22,.28)-R*.7*(.25+.75*gate)*np.exp(-clip(edge,0,9)/(R*.7)))
    c=np.exp(-(side/r.uniform(.05,.13))**2)*open_*m*ramp(any_(1.5,5),-.35,.4);h-=.26*c;dark=np.maximum(dark,.6*c)
    w_=r.uniform(.05,.20);o=np.exp(-(along(Y,y)/w_)**2)*gate*ramp(any_(2.6,20),-.55,.45);h-=.30*o;dark=np.maximum(dark,r.uniform(.35,.8)*o)
# Thin seams inside the thick ones: only a change of shade, here and there.
for _ in range(26):
    y=r.uniform(0,T);o=np.exp(-(along(Y,y)/r.uniform(.04,.09))**2)*clip(any_(7,40)*2-.45,0,1);h-=.07*o;dark=np.maximum(dark,.28*o)
# --- slabs that came off: a clean upper edge, light stone under it ---
for _ in range(26):
    cx,cy,a,b=r.uniform(0,S),r.uniform(0,T),r.uniform(1.2,5.5),r.uniform(1.4,7.5);t=r.uniform(-.35,.35);p=across(X,cx)+t*along(Y,cy);q=along(Y,cy);d=np.maximum(np.abs(p)/a,np.where(q>0,q/(b*.5),-q/b))+.34*any_(3.2)+.12*any_(.9)
    o=ramp(d,1.05,.96);h-=r.uniform(.16,.42)*o;fresh=np.maximum(fresh,o*r.uniform(.35,1.)*ramp(-q/b,1.1,.1))
# --- hairline joints that run through several beds ---
for _ in range(13):
    cx,cy,l=r.uniform(0,S),r.uniform(0,T),r.uniform(5,17);s=along(up,cy);d=across(x,cx)+.6*wx+r.uniform(-.10,.10)*s+.5*np.sin(s/r.uniform(2.5,6)+r.uniform(0,6));o=np.exp(-(d/r.uniform(.045,.10))**2)*ramp(np.abs(s)/l,1,.75);h-=.16*o;dark=np.maximum(dark,.55*o)
# --- water: it runs over a ledge and leaves tongues of dark crust under it, side by side, none as long as the next ---
for y,t in beds:
    for _ in range(int(r.integers(2,8))):
        cx,wide=r.uniform(0,S),r.uniform(3,19);q=-wide/2
        while q<wide/2:
            w=r.uniform(.12,.62);l=r.uniform(1.5,13.)*(1-.6*abs(q)/wide);k=r.uniform(.25,1.);c=(cx+q)%S;i=np.arange(int((c-2)/px),int((c+2)/px))%W;j=np.arange(int((T-y-1.2)/px),int((T-y+l+1.5)/px))%H;P=np.ix_(j,i)
            s=along(Y[P],y);d=across(x[P],c)+.5*wx[P]+.10*np.sin(s*r.uniform(.4,1.1)+r.uniform(0,6));f=clip(-s/l,0,1);stain[P]=np.maximum(stain[P],k*ramp(s,.3,-.1)*(1-f)**.7*np.exp(-np.abs(d/(w*(1-.5*f)))**2.2));q+=w*r.uniform(1.1,2.6)
# --- hollows of the wind, a few, in rows under a ledge ---
hollow=np.zeros((H,W))
for _ in range(16):
    y,t=beds[int(r.integers(len(beds)))];cx=r.uniform(0,S)
    for _ in range(int(r.integers(1,6))):
        a,b=r.uniform(.35,1.5),r.uniform(.25,.8);d=np.hypot((across(X,cx)+wx)/a,(along(Y,y+t*.6)+.4*any_(2,1.2))/b);hollow=np.maximum(hollow,ramp(d,1.1,.4));cx+=a*r.uniform(1.3,2.6)
h=blur(h,.06)-.7*blur(hollow,.06)-.05*stain
h+=1.5*cloud(9,14)+.85*cloud(4.2,4.4)+.34*cloud(2,1.7)+.11*cloud(.95,.6)+.065*cloud(.42,.32)+.035*cloud(.2)
def shade(wide):
    o=np.zeros((H,W))
    for w,k in wide:o+=k*np.minimum(h-blur(h,w),0)
    return np.exp(o)
cast=np.zeros((H,W))
for k in range(1,34):
    s=k*px;cast=np.maximum(cast,ramp((np.roll(np.roll(h,k,0),-int(k*.5),1)-h)/s,.8,1.4))
light=shade(((.12,2.),(.4,1.1),(1.4,.55)))*(1-.34*blur(cast,.05))*(1-.55*dark)*(1-.34*hollow)
crust=ramp(cloud(11,24)+.6*cloud(4,9)+.35*cloud(1.4,2.2),-.55,.65)                   # the brown varnish of the desert, in tall soft patches
light*=(1.24-.52*crust)*(1-.52*stain*ramp(any_(3,6),-1.1,.3))*(1+.42*fresh)*(1+.05*cloud(.8,5))*(1+.07*cloud(.5))*(1+.05*cloud(.2))
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px);gy=-(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px);lean=lambda g:.5+.5*clip(-g*.55,-1,1)
a=np.stack([lean(gx),lean(gy),light/light.mean()*.5],-1);Image.fromarray(np.uint8(np.round(clip(a,0,1)*255))).save(sys.argv[1]+'/tower.webp',quality=93,method=6)
print('tower',h.min().round(2),h.max().round(2),np.percentile(light/light.mean(),[2,25,50,75,98]).round(2))

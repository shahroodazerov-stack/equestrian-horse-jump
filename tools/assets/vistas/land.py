# Land in the distance, made once and kept as pictures. A field of heights is lifted and cut by
# running water, beds of hard and soft rock break into cliffs and ledges, snow and scree and trees
# go where they would. Then the field is seen from the middle of the ring, and what every dot shows
# is written down: its colour, its slope, the shadow on it and how far away it is.
# web/arena/vista.ts hangs that up again as a relief and lights it with the sun of the hour.
#
#   python3 tools/assets/vistas/make.py calgary            the files in public/land
#   python3 tools/assets/vistas/make.py calgary --look     only a quick view in /tmp/vistas
import math, os, struct, sys
import numpy as np
import numba as nb
from PIL import Image

fast=nb.njit(fastmath=True,cache=True)
wide=nb.njit(fastmath=True,cache=True,parallel=True)

# ---------------------------------------------------------------- noise
@fast
def h2(i,j,s):
 h=(i*374761393+j*668265263+s*1274126177)&0xffffffff
 h=((h^(h>>13))*1274126177)&0xffffffff
 return ((h^(h>>16))&0xffffff)/16777216.
@fast
def vn(x,y,s):
 i=math.floor(x);j=math.floor(y);u=x-i;v=y-j;i=int(i);j=int(j)
 a=u*u*u*(u*(u*6-15)+10);b=v*v*v*(v*(v*6-15)+10)
 p=h2(i,j,s);q=h2(i+1,j,s);r=h2(i,j+1,s);t=h2(i+1,j+1,s)
 return p+(q-p)*a+(r-p)*b+(p-q-r+t)*a*b
@fast
def fbm(x,y,n,s):
 t=0.;a=.5;w=0.
 for k in range(n):
  t+=a*vn(x,y,s+k);w+=a;c=x*.8-y*.6;y=(x*.6+y*.8)*2.03;x=c*2.03;a*=.5
 return t/w
@fast
def ridged(x,y,n,s):
 t=0.;a=.5;w=1.;q=0.
 for k in range(n):
  r=1-abs(2*vn(x,y,s+k)-1);r*=r*w;w=min(1.,r*1.8);t+=a*r;q+=a;c=x*.8-y*.6;y=(x*.6+y*.8)*2.07;x=c*2.07;a*=.52
 return t/q
@fast
def ease(a,b,x):
 t=(x-a)/(b-a);t=0. if t<0 else 1. if t>1 else t
 return t*t*(3-2*t)
@fast
def mix(a,b,t):return a+(b-a)*t

# ---------------------------------------------------------------- water and rock
D8=np.array([[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])
@fast
def layer(y,x,z,dip,dipz,fold):
 # Which bed comes to the surface here, in metres across the beds. They lie tilted, and folded.
 return y-dip*x-dipz*z+fold*(fbm(x*.0021+3.1,z*.0021,3,77)-.5)+5*(vn(x*.012,z*.012,78)-.5)
@fast
def bedded(t,thick,seed):
 # How hard it is: beds thick and thin.
 t/=thick;return .5*vn(t,.5,seed)+.3*vn(t*2.7,1.5,seed+1)+.2*vn(t*6.3,2.5,seed+2)
@fast
def carve(h,lift,cell,steps,k,m,soft,hard,foot,beds,x0,z0,seed):
 # Rivers cut down as deep as their water allows (implicit, from the mouth up), and no slope
 # stands steeper than its rock can bear.
 nz,nx=h.shape;N=nz*nx;H=h.ravel().copy();L=lift.ravel()
 rec=np.zeros(N,np.int64);dist=np.ones(N);area=np.ones(N)
 dip,dipz,thick,amount,fold=beds
 for s in range(steps):
  order=np.argsort(H)
  for q in range(N):
   j=q//nx;i=q-j*nx;best=0.;rec[q]=q;dist[q]=1.
   for e in range(8):
    a=i+D8[e,0];b=j+D8[e,1]
    if a<0 or b<0 or a>=nx or b>=nz:continue
    p=b*nx+a;d=cell*(1.41421 if e in (0,2,5,7) else 1.)*(1+.22*(h2(q,e,seed+s)-.5));g=(H[q]-H[p])/d
    if g>best:best=g;rec[q]=p;dist[q]=d
  for q in range(N):area[q]=cell*cell
  for t in range(N-1,-1,-1):
   q=order[t]
   if rec[q]!=q:area[rec[q]]+=area[q]
  for t in range(N):
   q=order[t];p=rec[q]
   if p==q:H[q]+=L[q];continue
   j=q//nx;i=q-j*nx;x=x0+i*cell;z=z0+j*cell
   f=bedded(layer(H[q],x,z,dip,dipz,fold),thick,97) if amount>0 else .5
   f=.5+(f-.5)*amount
   kk=k*(1.7-1.4*ease(.35,.65,f))*area[q]**m/dist[q]
   v=(H[q]+L[q]+kk*H[p])/(1+kk);lim=soft+(hard*(.75+.5*vn(x*.004,z*.004,99))-soft)*ease(.42,.60,f)*ease(foot[0],foot[1],H[q])
   if v>H[p]+lim*dist[q]:v=H[p]+lim*dist[q]
   H[q]=v
 return H.reshape(nz,nx),area.reshape(nz,nx)
def finer(a,k=2):
 # Between the old points without the marks of the grid.
 import cv2
 return cv2.resize(a,(a.shape[1]*k,a.shape[0]*k),interpolation=cv2.INTER_CUBIC)
@fast
def drops(h,n,cell,seed,load,take,give,life,mask):
 # Rain, drop by drop: rills in the faces, fans where the slope eases.
 nz,nx=h.shape;np.random.seed(seed);wet=np.zeros_like(h)
 for q in range(n):
  x=np.random.random()*(nx-3)+1;y=np.random.random()*(nz-3)+1
  if mask[int(y),int(x)]<=0:continue
  dx=dy=0.;v=1.;w=1.;sed=0.
  for t in range(life):
   i=int(x);j=int(y);u=x-i;r=y-j
   a=h[j,i];b=h[j,i+1];c=h[j+1,i];d=h[j+1,i+1]
   gx=(b-a)*(1-r)+(d-c)*r;gy=(c-a)*(1-u)+(d-b)*u;h0=a*(1-u)*(1-r)+b*u*(1-r)+c*(1-u)*r+d*u*r
   dx=dx*.35-gx*.65;dy=dy*.35-gy*.65;l=math.hypot(dx,dy)
   if l<1e-6:break
   dx/=l;dy/=l;x+=dx;y+=dy
   if x<1 or y<1 or x>=nx-2 or y>=nz-2:break
   I=int(x);J=int(y);U=x-I;R=y-J;h1=h[J,I]*(1-U)*(1-R)+h[J,I+1]*U*(1-R)+h[J+1,I]*(1-U)*R+h[J+1,I+1]*U*R
   dh=h1-h0;cap=max(-dh/cell,.02)*v*w*load
   if sed>cap or dh>0:
    g=min(dh,sed) if dh>0 else (sed-cap)*give
    sed-=g;s=g
   else:
    g=min((cap-sed)*take,-dh);sed+=g;s=-g
   h[j,i]+=s*(1-u)*(1-r);h[j,i+1]+=s*u*(1-r);h[j+1,i]+=s*(1-u)*r;h[j+1,i+1]+=s*u*r
   wet[j,i]+=w;v=math.sqrt(max(.01,v*v-dh*2));w*=.985
 return wet
@fast
def slump(h,cell,steps,lim):
 # Loose stones come to rest at one angle.
 nz,nx=h.shape
 for s in range(steps):
  for j in range(1,nz-1):
   for i in range(1,nx-1):
    b=0.;p=0
    for e in range(8):
     d=cell*(1.41421 if e in (0,2,5,7) else 1.);g=(h[j,i]-h[j+D8[e,1],i+D8[e,0]])/d-lim[j,i]
     if g>b:b=g;p=e
    if b>0:
     q=.25*b*cell;h[j,i]-=q;h[j+D8[p,1],i+D8[p,0]]+=q

def blur(a,r):
 import cv2
 return cv2.GaussianBlur(a,(0,0),r)
@wide
def slopes(h,cell):
 nz,nx=h.shape;g=np.zeros((nz,nx,2),np.float32)
 for j in nb.prange(1,nz-1):
  for i in range(1,nx-1):
   g[j,i,0]=((h[j-1,i+1]-h[j-1,i-1])+2*(h[j,i+1]-h[j,i-1])+(h[j+1,i+1]-h[j+1,i-1]))/(8*cell)
   g[j,i,1]=((h[j+1,i-1]-h[j-1,i-1])+2*(h[j+1,i]-h[j-1,i])+(h[j+1,i+1]-h[j-1,i+1]))/(8*cell)
 return g
@fast
def look(a,u,v):
 nz,nx=a.shape;u=min(max(u,0.),nx-1.001);v=min(max(v,0.),nz-1.001);i=int(u);j=int(v);f=u-i;g=v-j
 return (a[j,i]*(1-f)+a[j,i+1]*f)*(1-g)+(a[j+1,i]*(1-f)+a[j+1,i+1]*f)*g
def sunward(right,up):
 a=math.radians(right);b=math.radians(up)
 return np.array([math.sin(a)*math.cos(b),math.sin(b),-math.cos(a)*math.cos(b)])
@wide
def shaded(h,cell,sun,far,soft):
 # Light from nought to one, soft at the edge as the shadow of a ridge is.
 nz,nx=h.shape;o=np.ones((nz,nx),np.float32);l=math.hypot(sun[0],sun[2]);dx=sun[0]/l;dz=sun[2]/l;t=sun[1]/l
 for j in nb.prange(nz):
  for i in range(nx):
   y=h[j,i];d=1.6*cell;m=9.
   while d<far:
    u=i+dx*d/cell;v=j+dz*d/cell
    if u<0 or v<0 or u>nx-2 or v>nz-2:break
    g=(y+t*d-look(h,u,v))/d
    if g<m:
     m=g
     if m<-soft:break
    d+=cell*(.9+.012*d/cell)
   o[j,i]=ease(-soft,soft,m)
 return o
@wide
def open_sky(h,cell,far,dirs):
 nz,nx=h.shape;o=np.zeros((nz,nx),np.float32)
 for j in nb.prange(nz):
  for i in range(nx):
   s=0.
   for k in range(dirs):
    a=6.28319*(k+.37)/dirs;dx=math.cos(a);dz=math.sin(a);m=0.;d=cell*1.5
    while d<far:
     u=i+dx*d/cell;v=j+dz*d/cell
     if u<0 or v<0 or u>nx-2 or v>nz-2:break
     g=(h[int(v),int(u)]-h[j,i])/d
     if g>m:m=g
     d*=1.32
    s+=1-m/math.sqrt(1+m*m)
   o[j,i]=s/dirs
 return o

# ---------------------------------------------------------------- the view from the ring
EYE=2.4
class Field:
 # Heights over the plane, x to the right and z towards the rider, the first row farthest away.
 def __init__(s,h,x0,z0,cell):s.h=h.astype(np.float32);s.x0=x0;s.z0=z0;s.cell=cell;s.g=slopes(s.h,cell)
 def at(s,x,z):return float(look(s.h,(x-s.x0)/s.cell,(z-s.z0)/s.cell))
@wide
def seen(h,x0,z0,cell,a0,a1,e0,e1,W,H,d0,d1,step):
 # The first ground met on every line of sight. Nought is sky.
 o=np.zeros((H,W),np.float32)
 for c in nb.prange(W):
  a=a0+(a1-a0)*(c+.5)/W;sx=math.sin(a);sz=-math.cos(a);d=d0;row=0;pe=-9.;pd=d0
  while d<d1 and row<H:
   u=(sx*d-x0)/cell;v=(sz*d-z0)/cell
   if u>=0 and v>=0 and u<h.shape[1]-1 and v<h.shape[0]-1:
    e=(look(h,u,v)-EYE)/d
    while row<H:
     w=e0+(e1-e0)*(row+.5)/H
     if w>e:break
     f=(w-pe)/(e-pe) if e>pe and pe>-5 else 1.
     o[row,c]=pd+(d-pd)*min(1.,max(0.,f));row+=1
    if e>pe:pe=e;pd=d
    else:pd=d
   d+=step
 return o
@fast
def stand(A,F,S,D,trees,a0,a1,e0,e1,sun,sun2,lit,lit2,h,x0,z0,cell,kind):
 # Trees one by one, the farthest first. kind: 0 spruce, 1 round.
 H,W=D.shape;up=(e1-e0)/H;ac=(a1-a0)/W
 for q in range(len(trees)):
  x,z,t,r,g,b,k,fat=trees[q];d=math.hypot(x,z);a=math.atan2(x,-z);c=(a-a0)/ac
  if c<2 or c>W-3:continue
  y=look(h,(x-x0)/cell,(z-z0)/cell);base=((y-EYE)/d-e0)/up;tall=t/d/up;half=t*fat/d/ac
  if base+tall<0 or base>H:continue
  R=int(max(0,min(H-1,base)));near=D[R,int(c)]
  # Behind a ridge only the tip may show: the dots decide one by one.
  s=lit[int(min(h.shape[0]-1,max(0,(z-z0)/cell))),int(min(h.shape[1]-1,max(0,(x-x0)/cell)))]
  s2=lit2[int(min(h.shape[0]-1,max(0,(z-z0)/cell))),int(min(h.shape[1]-1,max(0,(x-x0)/cell)))]
  lean=(h2(q,3,5)-.5)*.10
  for j in range(max(0,int(base-1)),min(H,int(base+tall+1.5))):
   v=(j+.5-base)/tall
   if v>1.02:break
   vv=max(0.,v)
   if k<.5:
    w=(1-vv)**.85*(.80+.42*h2(j,q,7))+.03
   else:
    w=math.sqrt(max(0.,1-(2*vv-.86)**2/1.3))*(.82+.34*h2(j,q,9)) if vv>.12 else .22
   w*=half;m=c+lean*tall*vv
   lo=int(math.floor(m-w));hi=int(math.ceil(m+w))
   for i in range(max(0,lo),min(W-1,hi)+1):
    # The part of the dot that the crown covers.
    cov=min(i+1.,m+w)-max(float(i),m-w)
    if cov<=0:continue
    cov=min(1.,cov)
    if v<0:cov*=.5
    dd=D[j,i]
    if dd>0 and dd<d-3.:continue
    u=(i+.5-m)/max(w,.6);u=max(-1.,min(1.,u));n=h2(i,j,q&1023)
    nx=.86*u;ny=.34+(.42*(vv-.3) if k>.5 else 0.)+.34*(n-.5)
    # Boughs shade each other, deepest at the foot.
    tone=(.34+.78*vv)*(.66+.68*n)
    A[j,i,0]=mix(A[j,i,0],r*tone,cov);A[j,i,1]=mix(A[j,i,1],g*tone,cov);A[j,i,2]=mix(A[j,i,2],b*tone,cov);A[j,i,3]=max(A[j,i,3],cov)
    F[j,i,0]=mix(F[j,i,0],nx,cov);F[j,i,1]=mix(F[j,i,1],ny,cov);low=.45+.55*vv;S[j,i,0]=mix(S[j,i,0],s*low+(1-low)*s*.35,cov);S[j,i,1]=mix(S[j,i,1],s2*low,cov)
    if dd<=0 or cov>.5:D[j,i]=d
@fast
def crowns(A,F,S,D,trees,a0,a1,e0,e1,lit,lit2,h,x0,z0,cell):
 # Oak and beech near enough to see that a crown is a heap of boughs: every bough is a ball of its
 # own with leaves at the rim, light on its top and shade under it.
 H,W=D.shape;up=(e1-e0)/H;ac=(a1-a0)/W
 for q in range(len(trees)):
  x,z,t,r,g,b,k,fat=trees[q];d=math.hypot(x,z);c=(math.atan2(x,-z)-a0)/ac
  if c<2 or c>W-3:continue
  J=int(min(h.shape[0]-1,max(0,(z-z0)/cell)));I=int(min(h.shape[1]-1,max(0,(x-x0)/cell)));base=((look(h,(x-x0)/cell,(z-z0)/cell)-EYE)/d-e0)/up;px=1/d/up;tall=t*px;sx=up/ac;half=tall*fat
  if base+tall<0 or base>H:continue
  s=lit[J,I];s2=lit2[J,I];n=7+int(6*h2(q,1,41)) if tall>9 else 4;lean=(h2(q,3,5)-.5)*.16;low=.10+.12*h2(q,4,5) if fat<.8 else 0.
  # The stem shows under the crown now and then.
  for j in range(max(0,int(base-1)),min(H,int(base+tall*.3))):
   i=int(c)
   if low>.14 and (D[j,i]<=0 or D[j,i]>d-3):A[j,i,0]=.05;A[j,i,1]=.042;A[j,i,2]=.03;A[j,i,3]=1.;F[j,i,0]=.2;F[j,i,1]=.2;S[j,i,0]=s*.5;S[j,i,1]=s2*.5;D[j,i]=d
  for m in range(n):
   u=m/(n-1.);v=low+(1-low)*(.24+.62*u**.8);w=math.sqrt(max(.05,1-((v-.46)/.56)**2));o=(h2(q,m,43)-.5)*2*(1-.45*u);R=(.30-.10*u)*(.8+.5*h2(q,m,44))
   cx=c+(o*w*half*(1-R*.9)+lean*tall*v)*sx;cy=base+v*tall;rx=max(.6,R*(half*1.35+tall*.10)*sx);ry=max(.6,R*(half*1.0+tall*.26));hue=.82+.36*h2(q,m,45)
   for j in range(max(0,int(cy-ry-1)),min(H,int(cy+ry+2))):
    for i in range(max(0,int(cx-rx-1)),min(W-1,int(cx+rx+1))+1):
     f=(i+.5-cx)/rx;e=(j+.5-cy)/ry;l=vn(i*.55+q*7.,j*.55,46);l2=h2(i,j,47);rr=f*f+e*e+.55*(l-.5)+.25*(l2-.5)
     cov=min(1.,max(0.,(1.02-rr)*ry*.45))
     if cov<=.02:continue
     dd=D[j,i]
     if dd>0 and dd<d-3.:continue
     # How deep in the crown the leaf sits: low on its bough, low on the tree.
     vv=min(1.,max(0.,(j+.5-base)/tall));tone=hue*(.50+.34*vv+.30*e*.8)*(.62+.40*l+.36*l2);y=(cx-c)/max(.6,half*sx)
     A[j,i,0]=mix(A[j,i,0],r*tone,cov);A[j,i,1]=mix(A[j,i,1],g*tone,cov);A[j,i,2]=mix(A[j,i,2],b*tone,cov);A[j,i,3]=max(A[j,i,3],cov)
     F[j,i,0]=mix(F[j,i,0],max(-.92,min(.92,.55*f+.35*y+.35*(l-.5))),cov);F[j,i,1]=mix(F[j,i,1],max(-.35,min(.95,.30+.50*e+.22*(vv-.5)+.4*(l2-.5))),cov)
     sh=.38+.62*min(1.,max(0.,.30+.55*vv+.45*e));S[j,i,0]=mix(S[j,i,0],s*sh,cov);S[j,i,1]=mix(S[j,i,1],s2*sh,cov)
     if dd<=0 or cov>.5:D[j,i]=d

def grow(field,share,box,gap,make,seed):
 # One place in every cell of a loose grid, share says how likely a tree stands there.
 r=np.random.default_rng(seed);x0,x1,z0,z1=box;nx=int((x1-x0)/gap);nz=int((z1-z0)/gap)
 X,Z=np.meshgrid(np.arange(nx),np.arange(nz));x=(x0+(X+r.random(X.shape))*gap).ravel();z=(z0+(Z+r.random(Z.shape))*gap).ravel()
 u=((x-field.x0)/field.cell).astype(int).clip(0,field.h.shape[1]-1);v=((z-field.z0)/field.cell).astype(int).clip(0,field.h.shape[0]-1)
 keep=r.random(len(x))<share[v,u];x,z,u,v=x[keep],z[keep],u[keep],v[keep]
 t=make(x,z,u,v,r);o=np.argsort(-np.hypot(t[:,0],t[:,1]));return t[o].astype(np.float64)

class View:
 # One layer: its own strip of the picture, its own relief.
 def __init__(s,field,W,H,az,el,far,step=.6):
  s.f=field;s.W=W;s.H=H;s.a0,s.a1=[math.radians(v) for v in az];s.e0,s.e1=el
  s.D=seen(field.h,field.x0,field.z0,field.cell,s.a0,s.a1,s.e0,s.e1,W,H,far[0],far[1],step)
  a=s.a0+(s.a1-s.a0)*(np.arange(W)+.5)/W;e=s.e0+(s.e1-s.e0)*(np.arange(H)+.5)/H
  s.X=s.D*np.sin(a)[None];s.Z=-s.D*np.cos(a)[None];s.Y=EYE+s.D*e[:,None];s.a=a
  s.A=np.zeros((H,W,4),np.float32);s.F=np.zeros((H,W,2),np.float32);s.S=np.ones((H,W,2),np.float32)
 def pick(s,a):
  import cv2
  f=s.f;u=((s.X-f.x0)/f.cell).astype(np.float32);v=((s.Z-f.z0)/f.cell).astype(np.float32)
  return cv2.remap(a.astype(np.float32),u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
 def facing(s,nx,ny,nz):
  # The slope as the rider has it before him: to the right, up. What is left points at him.
  c=np.cos(s.a)[None];k=np.sin(s.a)[None];l=np.sqrt(nx*nx+ny*ny+nz*nz)
  l=np.where(l>0,l,1);s.F[...,0]=(nx*c+nz*k)/l;s.F[...,1]=ny/l
def light(v,sun,which=0):
 # The same sum as in the game, near enough to judge by.
 r=v.F[...,0];u=v.F[...,1];t=np.sqrt(np.maximum(0,1-r*r-u*u));c=np.cos(v.a)[None];k=np.sin(v.a)[None]
 nx=r*c-t*k;nz=r*k+t*c;return np.maximum(0,nx*sun[0]+u*sun[1]+nz*sun[2])*v.S[...,which],.55+.45*u
def preview(name,views,suns,haze=(.52,.62,.74),k=1.,which=0,power=(1.45,.42)):
 rows=[]
 for v in views:
  s,a=light(v,suns[which],which);c=v.A[...,:3]*(s[...,None]*np.array([1.08,1,.88])*power[0]+a[...,None]*np.array([.86,1,1.22])*power[1])
  y=np.maximum(EYE+v.D*(v.e0+(v.e1-v.e0)*(np.arange(v.H)+.5)/v.H)[:,None],0)[...,None];d=np.where(v.D>0,v.D,900)[...,None]*k*(1+2*np.exp(-y/50));T=np.exp(-d*np.array([1.55,2.15,3.6])*1e-5*1.5)
  c=c*T+np.array(haze)*.92*(1-T);sky=np.array([.30,.45,.70])*np.ones_like(c);al=v.A[...,3:4];c=c*al+sky*(1-al);c=c*1.5;c=c/(1+.35*c);c=np.nan_to_num(c);rows.append((np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8)[::-1])
 os.makedirs('/tmp/vistas',exist_ok=True);p=f'/tmp/vistas/{name}.png';Image.fromarray(np.concatenate(rows)).save(p);print(p)
def spread(v,n=24):
 # Colour goes on past the edge into the sky, so that no dark line comes in with the smaller pictures.
 import cv2
 al=v.A[...,3];c=v.A[...,:3]*al[...,None];w=al.copy();full=v.A[...,:3].copy();sum_=c.copy()
 for r in (2,6,20,60):
  b=cv2.GaussianBlur(c,(0,0),r);q=cv2.GaussianBlur(w,(0,0),r);m=(al<.004)&(q>1e-4)&(sum_.sum(-1)==0);full[m]=b[m]/q[m][:,None];sum_[m]=1
 return full
def save(name,views,suns,mesh,press=lambda d:d):
 # Strips one over the other, the first layer at the top. Heights and distances go to a small file.
 root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/land/');H=sum(v.H for v in views);W=views[0].W
 col=np.zeros((H,W,4),np.uint8);form=np.zeros((H,W,4),np.uint8);out=[struct.pack('<4s2H',b'VIEW',len(views),W)+struct.pack('<H',H)];y=0
 for v,(mx,my) in zip(views,mesh):
  rgb=np.clip(spread(v),0,1)**(1/2.2);A=np.concatenate([rgb,v.A[...,3:4]],-1);col[y:y+v.H]=(A*255+.5).astype(np.uint8)[::-1]
  G=np.stack([v.F[...,0]*.5+.5,v.F[...,1]*.5+.5,v.S[...,0],v.S[...,1]],-1)
  G[v.A[...,3]<=.01]=[.5,.7,1,1];form[y:y+v.H]=(np.clip(G,0,1)*255+.5).astype(np.uint8)[::-1]
  # How far each corner of the relief lies. Above the land it leans back with the last of it.
  D=v.D.copy();last=np.zeros(v.W,np.float32);g=np.zeros((my+1,mx+1),np.uint16);full=np.zeros((my,mx),np.uint8)
  for r in range(v.H):last=np.where(D[r]>0,D[r],last);D[r]=last
  D=press(np.where(D==0,D[D>0].min() if (D>0).any() else 500,D))
  import cv2
  S=cv2.blur(D,(max(1,v.W//mx//2*2+1),max(1,v.H//my//2*2+1)))
  for j in range(my+1):
   for i in range(mx+1):g[j,i]=int(S[min(v.H-1,round(j*v.H/my)),min(v.W-1,round(i*v.W/mx))]*16)
   if j<my:
    for i in range(mx):full[j,i]=v.A[j*v.H//my:(j+1)*v.H//my+1,max(0,i*v.W//mx-1):(i+1)*v.W//mx+1,3].max()>.004
  out.append(struct.pack('<4f4H',v.a0,v.a1,v.e0,v.e1,mx,my,y,v.H)+g.tobytes()+full.tobytes()+(b'\0' if full.size%2 else b''));y+=v.H
 form=form[...,:3];im=Image.fromarray(col);fo=Image.fromarray(form);q=dict(method=5,exact=True);name='vista-'+name
 im.save(root+name+'.webp',quality=84,alpha_quality=80,**q);fo.save(root+name+'-form.webp',quality=80,**q)
 # Half as wide for Performance. The colours are weighed by how much of the dot they cover.
 half=im.convert('RGBa').resize((W//2,H//2),Image.BOX).convert('RGBA');small=np.array(half);plain=np.array(Image.fromarray(col[...,:3]).resize((W//2,H//2),Image.BOX));small[...,:3]=np.where(small[...,3:]<40,plain,small[...,:3])
 Image.fromarray(small).save(root+name+'-small.webp',quality=82,alpha_quality=80,**q);fo.resize((W//2,H//2),Image.BOX).save(root+name+'-small-form.webp',quality=80,**q)
 open(root+name+'.bin','wb').write(b''.join(out))
 for q in (name+'.webp',name+'-form.webp',name+'-small.webp',name+'-small-form.webp',name+'.bin'):print(q,os.path.getsize(root+q)//1024,'KB')

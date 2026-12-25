# The white mountain west of the city: a cone of ash and lava that rain has cut from the rim down,
# snow that ends ragged, far down in the gullies and high up on the ribs, woods at the foot, and one
# row of blue hills before it.
from calgary import *

SUNS=[sunward(104,30),sunward(295,17)]
AIR=3.4
MESH=[(190,40),(150,8)]
CX=-30+1240*math.sin(math.radians(31));CZ=66-1240*math.cos(math.radians(31));H0=251.
def press(d):return d
RAV=np.array([(.02,.050,13.),(.33,.035,8.),(-.36,.060,15.),(.62,.055,11.),(-.71,.040,7.),(.93,.045,10.),(-1.05,.07,13.),(1.3,.05,9.),(-1.42,.05,8.)])
@wide
def cone(X,Z):
 o=np.zeros(X.shape,np.float64)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   dx=X[j,i]-CX;dz=Z[j,i]-CZ;a=math.atan2(dx,dz);n=fbm(X[j,i]/150,Z[j,i]/150,3,901)-.5;r=math.hypot(dx*(1.+.05*math.sin(a+.6)),dz*1.15)*(1+.10*n)
   y=H0*1.20*math.exp(-(r/262.)**.98)-H0*.115*ease(40,520,r)
   # The rim: broken on one side, a notch on the other. An old side crater on the right shoulder.
   rim=H0*(.972+.040*(vn(a*1.9+20,3.,903)-.5)+.030*(vn(a*5.3+20,3.,904)-.5));rim-=5.*math.exp(-((a-.35)/.30)**2);y=min(y,rim)-13*max(0.,1-r/21.)
   q=math.hypot((dx-150)/38,(dz-66)/44);y+=10*math.exp(-(q-1.05)**2*5)*(1 if q>.2 else 0)-17*math.exp(-q*q*1.6)
   # A handful of great ravines, no two alike, between flanks that are nearly whole.
   for q in range(9):
    b=RAV[q,0]+.10*(vn(r/60.,q*3.,905)-.5);w=RAV[q,1]*(1+90./(r+40.));y-=RAV[q,2]*math.exp(-((a-b)/w)**2)*ease(14,80,r)*ease(420,230,r)
   o[j,i]=max(y,0.)
 return o
def field():
 cell=4.;x0,x1,z0,z1=-60,1320,-1420,-560;X,Z=np.meshgrid(np.arange(x0,x1+1,cell),np.arange(z0,z1+1,cell));r=np.random.default_rng(4);E=cone(X,Z);h=E+1.1*r.random(E.shape)
 beds=(0.,0.,30.,.55,30.)
 h,_=carve(h,E*.0016,cell,13,.0050,.56,1.5,1.7,(0.,1.),beds,x0,z0,7);h,_=carve(finer(h),finer(E)*.0010,cell/2,5,.0062,.56,1.5,1.8,(0.,1.),beds,x0,z0,17);h=finer(h);h+=.35*(r.random(h.shape)-.5);h,_=carve(h,h*.0004,cell/4,2,.0062,.56,1.4,2.,(0.,1.),beds,x0,z0,27)
 wet=drops(h,260000,cell/4,5,1.6,.3,.3,90,(h>30).astype(np.float32));print('high',h.max());return Field(blur(h,.7),x0,z0,1.)
@wide
def paint4(D,X,Y,Z,g0,g1,c1,c2,c3,sky,A,N):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i];y=Y[j,i];z=Z[j,i];A[j,i,3]=1.;gx=g0[j,i];gz=g1[j,i];st=math.hypot(gx,gz);dx=x-CX;dz=z-CZ;a=math.atan2(dx,dz+1e-3)
   f1=fbm(x*.020,z*.022,4,5);f2=fbm(x*.10,z*.10,3,15);f3=vn(x*.5+y*.2,z*.5+y*.6,25);f4=vn(x*1.3,y*1.6+z*.4,26);rib=vn(a*52.,y*.018,27)*.6+vn(a*133.,y*.04,28)*.4
   # Lava and ash: black, brown and the red of old cinders, in flows that run down.
   v=.055+.05*(f2-.5)+.03*(f4-.5)+.045*rib;red=ease(.5,.75,fbm(a*3+9,y*.018,3,31));r=v*(1.12+.42*red);g=v*(.98+.04*red);b=v*(.95-.08*red)
   # Snow holds in the gullies and slides off the ribs. Wind has polished the crown and laid ash bare below it.
   hold=.45*c1[j,i]+.8*c2[j,i]+1.1*c3[j,i];line=y+17+42*hold+44*(f1-.5)+15*(rib-.5)+10*(f3-.5)-7*math.sin(a*2+1.)
   snow=ease(141,150,line);streak=ease(108,126,y+70*max(0.,hold)+10*(f1-.5))*ease(.06,.24,hold)*.9;thin=ease(.60,.78,rib*.6+f3*.4-1.1*hold)*ease(196,146,y)*.6;snow=max(snow*(1-thin),streak)
   s=.80+.05*f2-.04*f4;ice=ease(.62,.8,fbm(a*8,y*.05,2,33))*ease(170,220,y);sr=s*(.985-.05*ice);sg=s*(1-.015*ice);sb=s*1.03
   r=mix(r,sr,snow);g=mix(g,sg,snow);b=mix(b,sb,snow)
   # Larch and low scrub, thinner upwards, then woods.
   wood=ease(92,56,y+34*(f1-.5)+18*(f2-.5)-10*hold);t=.55+.9*f4;r=mix(r,.036*t,wood);g=mix(g,.050*t,wood);b=mix(b,.032*t,wood)
   gr=ease(118,84,y+24*(f1-.5))*(1-wood)*(1-snow)*.6;r=mix(r,.105,gr);g=mix(g,.092,gr);b=mix(b,.050,gr)
   ao=.45+.55*ease(.35,.92,sky[j,i]);A[j,i,0]=r*ao;A[j,i,1]=g*ao;A[j,i,2]=b*ao
   m=1-.65*snow;e=1.9;N[j,i,0]=-gx*e+m*.5*(f3-.5)+.25*(rib-.5);N[j,i,1]=1.;N[j,i,2]=-gz*e+m*.5*(f4-.5)
@wide
def blue(X,Z):
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   x=X[j,i];z=Z[j,i];d=math.hypot(x,z);o[j,i]=ease(960,1010,d)*ease(1200,1120,d)*(12+62*fbm(x/190+3,z/260,4,921)**1.3+22*(ridged(x/90,z/120,3,923)-.4))-2
 return o
@wide
def woods(D,X,Y,Z,g0,g1,A,N):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i];z=Z[j,i];f=vn(x*.9,z*.9,931);t=.6+.8*f;A[j,i,0]=.034*t;A[j,i,1]=.052*t;A[j,i,2]=.030*t;A[j,i,3]=1.;N[j,i,0]=-g0[j,i]*1.5;N[j,i,1]=1.;N[j,i,2]=-g1[j,i]*1.5
def main(name,shrink=1):
 f=field();h=f.h;c1=np.clip((blur(h,2.2)-h)/1.3,-.6,.9);c2=np.clip((blur(h,7)-h)/3.4,-.6,.9);c3=np.clip((blur(h,20)-h)/9,-.6,.9);sky=open_sky(h,1.,150.,12);sun=[shaded(h,1.,s,500.,.05) for s in SUNS]
 W=3072//shrink;H=640//shrink;v=View(f,W,H,(-4,62),(.004,.232),(560,1330),.5);N=np.zeros((H,W,3),np.float32);p=v.pick
 paint4(v.D,v.X,v.Y,v.Z,p(f.g[...,0]),p(f.g[...,1]),p(c1),p(c2),p(c3),p(sky),v.A,N);v.facing(N[...,0],N[...,1],N[...,2]);v.S[...,0]=p(sun[0]);v.S[...,1]=p(sun[1])
 X,Z=np.meshgrid(f.x0+np.arange(h.shape[1]),f.z0+np.arange(h.shape[0]));n1=noise_map(X,Z,.018,4,201)
 def make(x,z,u,w,r):
  n=len(x);g=.6+.7*r.random(n);k=r.random(n)<.35;c=np.stack([.030*g,.044*g,.029*g],1);return np.column_stack([x,z,1.3+1.3*r.random(n),c,k.astype(float),np.where(k,.42,.20)])
 share=np.clip((72+50*(n1-.5)-h)/30,0,1)*(h>4);t=grow(f,share,(f.x0+3,f.x0+h.shape[1]-3,f.z0+3,-565),2.,make,9);print(len(t),'trees');stand(v.A,v.F,v.S,v.D,t,v.a0,v.a1,v.e0,v.e1,SUNS[0],SUNS[1],sun[0],sun[1],h,f.x0,f.z0,1.,0)
 X,Z=np.meshgrid(np.arange(-160,1161,1.),np.arange(-1210,-400,1.));q=blue(X,Z);b=Field(q,-160,-1210,1.);s=[shaded(q,1.,u,90.,.06) for u in SUNS]
 w=View(b,W,136//shrink,(-4,62),(-.003,.064),(940,1230),.4);N=np.zeros((w.H,W,3),np.float32);p=w.pick;woods(w.D,w.X,w.Y,w.Z,p(b.g[...,0]),p(b.g[...,1]),w.A,N);w.facing(N[...,0],N[...,1],N[...,2]);w.S[...,0]=p(s[0]);w.S[...,1]=p(s[1])
 t=grow(b,(q>1)*.95,(-155,1155,-1205,-405),2.,make,19);t[:,2]*=1.5;print(len(t));stand(w.A,w.F,w.S,w.D,t,w.a0,w.a1,w.e0,w.e1,SUNS[0],SUNS[1],s[0],s[1],q,b.x0,b.z0,1.,0);return [v,w]

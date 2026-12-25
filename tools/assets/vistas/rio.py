# Rio from the lagoon: bare domes of granite with black tongues where water runs, rain forest that
# climbs in the folds and stops where nothing can hold on, blue behind blue at the head of the bay.
from calgary import *

SUNS=[sunward(-112,58),sunward(246,15)]
POWER=(1.05,.60)
HAZE=(.66,.70,.74)
AIR=3.2
MESH=[(150,14),(230,40)]
def press(d):return d
PEAK=(-6,-700);LOAF=(400,-706);URCA=(292,-712)
@fast
def dome(x,z,cx,cz,l,r,front,back,H,p):
 # Steeper on one side than on the other, round on top, with grooves that run down from it.
 q=math.atan2(z-cz,x-cx);g=1+.17*(fbm(q*2.3+9,cx*.1,3,711)-.5)+.07*(vn(q*13+9,cx*.1,712)-.5);l*=g;r*=g;front*=g;back*=g
 u=(x-cx)/(l if x<cx else r);v=(z-cz)/(front if z>cz else back);return H*math.exp(-(u*u+v*v)**(p/2))
@wide
def ground(X,Z):
 o=np.zeros(X.shape,np.float32);s=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   X0=X[j,i];Z0=Z[j,i];x=X0+34*(fbm(X0/90,Z0/90,3,701)-.5);z=Z0+34*(fbm(X0/90,Z0/90,3,741)-.5);a=fbm(x/70,z/70,4,703)
   # The long wooded back that climbs from the left, a saddle, the lower back on the right.
   crest=mix(96+26*math.sin(x*.0125+1)+18*math.sin(x*.029+.4),82*math.exp(-(max(0.,x-70)/170)**2),ease(-60,50,x))
   body=crest*ease(-520,-706+30*math.sin(x*.02),z)*ease(-960,-800,z)*ease(-900,-560,x)*(.70+.62*a)
   t=body**3
   for (cx,cz,l,r,f,b,H,p) in ((-128.,-634.,58.,44.,52.,70.,92.,2.0),(-250.,-650.,70.,52.,56.,80.,104.,2.1),(96.,-628.,44.,50.,44.,60.,74.,2.1),(-400.,-690.,90.,60.,70.,80.,120.,2.0),(170.,-690.,60.,60.,56.,70.,66.,2.)):
    t+=dome(x,z,cx,cz,l,r,f,b,H,p)**3
   o[j,i]=t**(1/3.)
 return o
def field():
 cell=4.;x0,x1,z0,z1=-900,900,-1000,-470;nx=int((x1-x0)/cell)+1;nz=int((z1-z0)/cell)+1
 X,Z=np.meshgrid(x0+cell*np.arange(nx),z0+cell*np.arange(nz));r=np.random.default_rng(8);E=ground(X,Z).astype(np.float64);h=E*.62+3*r.random(E.shape)
 h,_=carve(h,1.5*E/110,cell,42,.040,.46,1.0,1.6,(60.,140.),(.1,.1,60.,.6,60.),x0,z0,7);h,_=carve(finer(h),finer(1.5*E/110)*.5,cell/2,16,.040,.46,1.0,1.8,(60.,140.),(.1,.1,60.,.6,60.),x0,z0,17)
 h=finer(h);cell/=4;h*=.94*np.percentile(E,99.5)/np.percentile(h,99.5);print('high',h.max(),E.max())
 # The bare ones are not cut by brooks. They shed their skin in shells.
 X,Z=np.meshgrid(x0+np.arange(h.shape[1]),z0+np.arange(h.shape[0]));top=domes(X,Z)
 k=6.;m=np.maximum(h,top);d=np.abs(h-top);return Field(m+np.maximum(k-d,0)**2/(4*k)-1.5,x0,z0,cell),np.clip((top-h)/9+.5,0,1).astype(np.float32)
@wide
def domes(X,Z):
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   X0=X[j,i];Z0=Z[j,i];n=fbm(X0/44,Z0/44,4,721)-.5;x=X0+24*n;z=Z0+24*(fbm(X0/44,Z0/44,4,731)-.5);m=0.
   # The peak: a slab that leans to the left and falls away to the right and to the front.
   m=max(m,min(dome(x,z,-6.,-700.,88.,57.,58.,80.,276.,1.75),263.4+1.2*math.sin(x*.4)*math.sin(z*.3)));m=max(m,dome(x,z,-44.,-668.,42.,34.,30.,60.,150.,2.4))
   # The loaf: higher than wide, one shoulder on the left. Before it the low one.
   m=max(m,dome(x,z,400.,-706.,66.,58.,56.,70.,211.,2.9));m=max(m,dome(x,z,366.,-700.,44.,40.,40.,50.,128.,2.6));m=max(m,dome(x,z,292.,-712.,96.,66.,52.,70.,81.5,2.8));m=max(m,dome(x,z,-560.,-720.,90.,60.,70.,90.,176.,2.6));m=max(m,dome(x,z,560.,-760.,70.,60.,60.,70.,92.,2.6))
   o[j,i]=m+3.2*(fbm(X0/13,Z0/13,3,751)-.5)*ease(8,40,m)
 return o
@fast
def ledges(s,y):
 # Cracks run up to the right. Soil gathers in them.
 return .46*fbm(s*.060+y*.030,y*.150-s*.045,3,51)+.36*fbm(s*.26+y*.1,y*.42-s*.12,3,52)+.18*vn(s*.9,y*1.1,53)
@wide
def ledge_map(X,Z,h):
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):o[j,i]=ledges(X[j,i]*.92+.45*Z[j,i],h[j,i])
 return o
@wide
def paint3(D,X,Y,Z,g0,g1,conc,sky,skin,A,N,far):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i];y=Y[j,i];z=Z[j,i];A[j,i,3]=1.;gx=g0[j,i];gz=g1[j,i];st=math.hypot(gx,gz)
   s=x*.92+.45*z;f1=fbm(x*.03,y*.03+z*.01,4,5);f2=fbm(s*.14,y*.13,3,15);f3=vn(s*.8,y*.8,25);f4=vn(s*2.1,y*1.7,26)
   # Water comes over the edge in the same places for ten thousand years.
   u=s+5*(fbm(s*.05,y*.018,2,31)-.5);r1=vn(u*.11,y*.006,32);r2=vn(u*.31,y*.012,33);r3=vn(u*.95,y*.03,34);run=.45*r1+.33*r2+.22*r3
   black=ease(.50,.70,run+.22*(f1-.5)+.10*(sky[j,i]-.6));pale=ease(.42,.22,run)
   v=.215+.075*(f1-.5)+.07*(f2-.5)+.04*(f4-.5);r=v*1.07;g=v*.985;b=v*.86;r=mix(r,.31,.5*pale);g=mix(g,.285,.5*pale);b=mix(b,.245,.5*pale)
   r=mix(r,.055,.80*black);g=mix(g,.052,.80*black);b=mix(b,.050,.80*black)
   # Shells that broke away leave a step and a clean, yellower face.
   sh=.55*vn(s*.045+3,y*.016,41)+.45*vn(s*.02,y*.052,42);edge=ease(.022,.0,abs(sh-.55))*ease(.3,.6,f2);r*=1-.30*edge;g*=1-.30*edge;b*=1-.30*edge
   k=ease(.545,.575,sh);r*=1+.10*k;g*=1+.03*k;b*=1-.08*k
   # Bromeliads and grass on every ledge that holds a hand of soil.
   led=ease(.575,.625,ledges(s,y)+.16*(1-ease(.9,2.2,st))-.05*black)*.85;r=mix(r,.055+.04*f3,led);g=mix(g,.085+.05*f3,led);b=mix(b,.030,led)
   bare=ease(1.0,1.45,st+.5*(f2-.5))*skin[j,i]+ease(1.6,2.2,st)*(1-skin[j,i])
   k=1-bare;r=mix(r,.030+.02*f3,k);g=mix(g,.050+.025*f3,k);b=mix(b,.018,k)
   ao=.42+.58*ease(.25,.80,sky[j,i]);A[j,i,0]=r*ao;A[j,i,1]=g*ao;A[j,i,2]=b*ao
   N[j,i,0]=-gx+bare*(1.3*(f2-.5)+.7*(r3-.5));N[j,i,1]=1.+.5*(f3-.5);N[j,i,2]=-gz+bare*(.8*(f3-.5))-1.2*edge*bare
def layer_(f,skin,W,H,el,far,shrink,gap,tall,seed):
 size=[tall]
 h=f.h;c1=(blur(h,5)-h)/3.;sky=open_sky(h,f.cell,200.,12);sun=[shaded(h,f.cell,s,420.,.09) for s in SUNS]
 v=View(f,W,H,(-54,54),el,far,.6);N=np.zeros((H,W,3),np.float32);p=v.pick
 paint3(v.D,v.X,v.Y,v.Z,p(f.g[...,0]),p(f.g[...,1]),p(c1),p(sky),p(skin),v.A,N,0.);v.facing(N[...,0],N[...,1],N[...,2]);v.S[...,0]=p(sun[0]);v.S[...,1]=p(sun[1])
 X,Z=np.meshgrid(f.x0+f.cell*np.arange(h.shape[1]),f.z0+f.cell*np.arange(h.shape[0]));st=np.hypot(f.g[...,0],f.g[...,1]);n2=noise_map(X,Z,.06,3,202)
 lim=1.62-.55*skin+.5*(n2-.5)+.35*np.clip(c1,-.3,1.2);share=(np.clip((lim-st)/.22,0,1)*.97+.05*np.clip((lim+.6-st)/.3,0,1))*(h>1.)
 # No crowns on the bald top.
 share*=np.clip(1.3-skin*np.clip((h-205)/18,0,1)*2,0,1)
 def make(x,z,u,w,r):
  n=len(x);b=r.random(n);t=size[0]*(.62+.75*r.random(n)**1.6)*np.clip(1.25-.5*st[w,u],.45,1);g=.55+.75*r.random(n);c=np.stack([(.030+.030*b)*g,(.066+.022*b)*g,(.020+.006*b)*g],1);q=r.random(n)<.012;c[q]=[.20,.12,.16];q=r.random(n)<.02;c[q]=[.17,.15,.05]
  return np.column_stack([x,z,t,c,np.ones(n),.46+.24*r.random(n)])
 box=(f.x0+4,f.x0+f.cell*h.shape[1]-4,f.z0+4,f.z0+f.cell*h.shape[0]-4);t=grow(f,share,box,gap,make,seed)
 # Bushes and small palms on the ledges, where the wall lets them.
 size[0]=tall*.34;bush=np.clip((ledge_map(X,Z,h)+.10*(1-np.clip((st-.9)/1.3,0,1))-.585)/.02,0,1)*(1-np.clip(share*2,0,1))*(h>8)*np.clip((3.4-st)/.8,0,1);q=grow(f,bush,box,gap*.42,make,seed+1);t=np.concatenate([t,q]);t=t[np.argsort(-np.hypot(t[:,0],t[:,1]))];print(len(q),'bushes');print(len(t),'crowns');stand(v.A,v.F,v.S,v.D,t,v.a0,v.a1,v.e0,v.e1,SUNS[0],SUNS[1],sun[0],sun[1],h,f.x0,f.z0,f.cell,1);return v
@wide
def behind(X,Z):
 o=np.zeros(X.shape,np.float32);s=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   X0=X[j,i];Z0=Z[j,i];x=X0+50*(fbm(X0/120,Z0/120,3,801)-.5);z=Z0+50*(fbm(X0/120,Z0/120,3,841)-.5)
   b=(60+70*fbm(x/230,1.5,3,803))*ease(-1010,-1170,z)*ease(-1500,-1300,z)*(.7+.6*fbm(x/80,z/80,4,805));m=0.
   # A table with one end broken off, two that lean on each other, a finger, sugar loaves far off.
   m=max(m,min(dome(x,z,-640.,-1190.,100.,120.,60.,80.,300.,2.2),238.+.10*(x+640)));m=max(m,dome(x,z,-330.,-1200.,70.,64.,60.,70.,232.,2.3));m=max(m,dome(x,z,-236.,-1170.,56.,52.,50.,60.,186.,2.4));m=max(m,dome(x,z,170.,-1210.,90.,60.,60.,70.,206.,2.2));m=max(m,dome(x,z,262.,-1240.,36.,30.,40.,50.,238.,2.6));m=max(m,dome(x,z,700.,-1190.,90.,100.,60.,70.,190.,2.2));m=max(m,dome(x,z,900.,-1180.,60.,60.,60.,70.,170.,2.6));m=max(m,dome(x,z,-960.,-1180.,120.,80.,60.,70.,210.,2.4))
   o[j,i]=max(b,m)+4*(fbm(X0/20,Z0/20,3,851)-.5);s[j,i]=ease(-6,6,m-b)
 return o,s
def main(name,shrink=1):
 f,skin=field();print('statue',f.at(*PEAK),'loaf',f.at(*LOAF),'low',f.at(*URCA))
 X,Z=np.meshgrid(np.arange(-1420,1421,2.),np.arange(-1500,-980,2.));h,s=behind(X,Z);b=Field(h,-1420,-1500,2.)
 W=4096//shrink;return [layer_(b,s,W,208//shrink,(.010,.235),(1000,1960),shrink,5.4,8.5,29),layer_(f,skin,W,736//shrink,(-.004,.3805),(480,1240),shrink,3.0,7.6,9)]

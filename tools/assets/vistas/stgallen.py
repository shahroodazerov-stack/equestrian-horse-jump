# The Alpstein from the north: walls of pale limestone that fell in folds, bands of grass on every
# ledge, the last snow of June in the couloirs, cones of scree. Before it green alps with dark woods.
from calgary import *

SUNS=[sunward(112,54),sunward(265,15)]
POWER=(1.5,.42)
# Degrees to the right, metres away, metres high: a long chain with a head on the right, a green one in front.
HORNS=[(16.6,1260,318),(1.5,1230,262),(28,1240,276),(38,1220,238),(-12.5,1200,236),(47,1240,240),(8.5,1330,268),(22,1360,300),(-22,1210,200),(-31,1230,205),(-41,1200,170),(-50,1200,160),(55,1250,190),(33,1330,250),(-5,1300,246),
 (-3,900,112),(11,880,104),(24,900,118),(-15,890,102),(34,880,102),(-26,880,96),(-37,900,92),(44,900,100),(53,880,80),(-48,880,78),(4.5,960,126),(18,980,134)]
FOOT=(85.,170.)
BEDS=(-.20,.42,30.,1.,120.)
MESH=[(210,34),(150,12)]
def press(d):return np.where(d<640,d*.92,588+(np.minimum(d,1700)-640)*.5)

@fast
def env2(X,Z,horns):
 o=np.zeros_like(X)
 for j in range(X.shape[0]):
  for i in range(X.shape[1]):
   x=X[j,i]+80*(fbm(X[j,i]/230,Z[j,i]/230,3,511)-.5);z=Z[j,i]+80*(fbm(X[j,i]/230,Z[j,i]/230,3,541)-.5);d=math.hypot(x,z);a=math.atan2(x,-z);t=0.
   for q in range(len(horns)):
    b=math.radians(horns[q,0]);e=math.hypot(x-horns[q,1]*math.sin(b),z+horns[q,1]*math.cos(b));H=horns[q,2];t+=(H*math.exp(-(e/(H*.86))**1.35))**4
   c=165*math.exp(-(abs(d-1255-40*math.sin(a*9+2))/120)**1.9)*(.72+.56*fbm(a*8.,3.,3,571));t+=c**4
   s=150*ridged(a*5.6+.35*fbm(d/260,1.,2,593)+.7,d/1500,2,591)**1.3*ease(600,1100,d)*ease(1500,1300,d);t+=s**4
   o[j,i]=t**.25*ease(560,760,d+80*(fbm(a*9.,1.,3,531)-.5)*2)*ease(1640,1520,d)
 return o
def field():
 cell=6.;x0,x1,z0,z1=-1400,1400,-1600,-280;nx=int((x1-x0)/cell)+1;nz=int((z1-z0)/cell)+1
 X,Z=np.meshgrid(x0+cell*np.arange(nx),z0+cell*np.arange(nz));r=np.random.default_rng(15)
 E=env2(X,Z,np.array(HORNS));h=.5*E+5*r.random(E.shape);lift=21*E/E.max()
 h,_=carve(h,lift,cell,110,.105,.47,.72,2.3,FOOT,BEDS,x0,z0,7)
 h,_=carve(finer(h),finer(lift)*.5,cell/2,28,.105,.47,.66,2.9,FOOT,BEDS,x0,z0,17)
 h=finer(h);h+=1.*(np.random.default_rng(3).random(h.shape)-.5);cell/=4
 h,a=carve(h,finer(finer(lift))*.22,cell,8,.105,.47,.62,3.4,FOOT,BEDS,x0,z0,27);print('high',h.max(),E.max())
 return Field(blur(h,.6).astype(np.float32),x0,z0,cell)
@wide
def paint2(D,X,Y,Z,g0,g1,conc,conc2,sky,A,N):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i]*.72;y=Y[j,i]*.72;z=Z[j,i]*.72;A[j,i,3]=1.
   gx=g0[j,i];gz=g1[j,i];st=math.hypot(gx,gz)
   s=x+.55*z;f1=fbm(x*.021,y*.03+z*.011,4,5);f2=fbm(x*.11,y*.14+z*.05,3,15);f3=vn(s*.62,y*.9,25);f4=vn(s*1.7,y*2.1,26)
   raw=layer(Y[j,i],X[j,i],Z[j,i],-.20,.42,120.);hard=ease(.40,.62,bedded(raw,30.,97));t=raw*.72+2.5*(f2-.5)
   b1=vn(t/11.,.5,60);b2=vn(t/3.4,1.5,61);b3=vn(t/1.2+.4*f3,2.5,62);bed=.38*b1+.36*b2+.26*b3
   run=vn(s*.33+2*f2,y*.030,63)*.6+vn(s*.9+2*f2,y*.06,64)*.4
   # Pale where it is dry, blue-black where water runs, rusty under the overhangs.
   v=.150+.19*bed+.05*hard+.08*(f2-.5)+.05*(f4-.5);wet=ease(.60,.78,run+.25*(f1-.5))*hard;v*=(.84+.26*run)*(1-.45*wet);warm=.8*ease(.55,.8,b1)+.35*(f1-.5)
   r=v*(1.03+.12*warm);g=v*(1.+.03*warm);b=v*(.985-.16*warm+.05*wet)
   nudge=(b3-.5)*.9+(b2-.5)*.9;px=(f3-.5)*.8+(run-.5)*1.1
   rocky=ease(.60,.90,st+.35*(f2-.5)+.18*(hard-.5))
   # Grass wherever soil can stay: ledges, gullies between the walls, the whole foot.
   turf=ease(1.18,.74,st+.45*(f3-.5)+.25*(f2-.5)-.32*(1-hard))*ease(235,150,y+40*(f1-.5));cone=ease(.10,.55,conc2[j,i]+.3*(f2-.5))*ease(.52,.72,st)*ease(70,95,y)*ease(170,120,y)
   k=1-rocky;sc=(.30+.05*f4)*(.88+.2*f1);r=mix(r,sc,k);g=mix(g,sc*.985,k);b=mix(b,sc*.93,k)
   green=turf*(1-.8*cone);damp=ease(.4,.7,f1);tr=mix(.115,.070,damp)+.03*(f3-.5);tg=mix(.158,.118,damp)+.03*(f3-.5);tb=mix(.042,.036,damp);hi=ease(110,190,y);tr=mix(tr,.135,hi);tg=mix(tg,.140,hi);tb=mix(tb,.062,hi)
   r=mix(r,tr,green);g=mix(g,tg,green);b=mix(b,tb,green)
   hold=conc[j,i]*.70+conc2[j,i]*.30;snow=ease(.66,.92,hold+.55*(f2-.5)+.25*(f1-.5))*ease(98,140,y+16*f1)*ease(2.6,1.7,st)
   snow=max(snow,ease(172,200,y+36*(f1-.5)+12*(f2-.5))*ease(.95,.60,st+.4*(f3-.5)-.3*(1-hard)))
   sn=.76-.10*f4+.03*f2;r=mix(r,sn*.99,snow);g=mix(g,sn,snow);b=mix(b,sn*1.03,snow)
   ao=.40+.60*ease(.25,.80,sky[j,i]);ao=mix(ao,.5+.5*ao,snow);r*=ao;g*=ao;b*=ao
   A[j,i,0]=r;A[j,i,1]=g;A[j,i,2]=b;m=(1-snow)*(1-.75*green)*(.35+.65*rocky)
   N[j,i,0]=-gx+m*px*.8+.25*green*(f3-.5);N[j,i,1]=1.+m*nudge*.5;N[j,i,2]=-gz+m*nudge*1.25+.2*green*(f4-.5)

def main(name,shrink=1):
 f=field();h=f.h;c1=(blur(h,2.6)-h)/2.6;c2=(blur(h,10)-h)/8.;sky=open_sky(h,f.cell,260.,12);sun=[shaded(h,f.cell,s,700.,.05) for s in SUNS]
 W,H=4096//shrink,560//shrink;v=View(f,W,H,(-58,58),(.030,.268),(540,1640),.7);N=np.zeros((H,W,3),np.float32);p=v.pick
 paint2(v.D,v.X,v.Y,v.Z,p(f.g[...,0]),p(f.g[...,1]),p(c1),p(c2),p(sky),v.A,N);v.facing(N[...,0],N[...,1],N[...,2]);v.S[...,0]=p(sun[0]);v.S[...,1]=p(sun[1])
 X,Z=np.meshgrid(f.x0+f.cell*np.arange(h.shape[1]),f.z0+f.cell*np.arange(h.shape[0]));st=np.hypot(f.g[...,0],f.g[...,1])
 n1=noise_map(X,Z,.009,4,201);n2=noise_map(X,Z,.030,3,202);line=138+110*(n1-.5)-30*np.clip(c2,-1,1.4)
 # Woods with clearings that were cut for the cattle, thinning out into single firs.
 share=(np.clip((n2+.5*(n1-.5)-.44)/.05,0,1)*np.clip((line-h)/45,0,1)+.02*np.clip((line+25-h)/20,0,1))*np.clip((1.35-st)/.4,0,1)*(h>1.5)
 def make(x,z,u,w,r):
  t=(2.8+2.2*r.random(len(x)))*(1-.4*np.clip((h[w,u]-80)/110,0,1));g=.75+.5*r.random(len(x));return np.column_stack([x,z,t,.026*g,.046*g,.026*g,0*x,.17+.05*r.random(len(x))])
 t=grow(f,share,(-1380,1380,-1560,-420),1.75,make,9);print(len(t),'trees');stand(v.A,v.F,v.S,v.D,t,v.a0,v.a1,v.e0,v.e1,SUNS[0],SUNS[1],sun[0],sun[1],h,f.x0,f.z0,f.cell,0)
 return [v] if '--one' in sys.argv else [v,alps(W,shrink)]

# ---------------------------------------------------------------- the green alps
@wide
def knolls(X,Z):
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   x=X[j,i];z=Z[j,i];a=fbm(x/170+4,z/110+1,4,601);b=fbm(x/46,z/36,3,602);far=ease(-430,-540,z);near=ease(-344,-420,z)
   o[j,i]=near*(16+44*ease(.30,.74,a)+7*(b-.5))+far*(14+52*ease(.32,.72,fbm(x/210+9,z/170,4,603)))-1.
 return o
@wide
def pasture(D,X,Y,Z,g0,g1,wood,A,N):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i];y=Y[j,i];z=Z[j,i];A[j,i,3]=1.;f1=fbm(x*.022,z*.03,4,610);f2=fbm(x*.16,z*.2,3,611);f3=vn(x*1.1,z*1.6,612);st=math.hypot(g0[j,i],g1[j,i])
   r=mix(.070,.112,f1)+.03*(f2-.5);g=mix(.122,.166,f1)+.03*(f2-.5);b=.034+.014*f2
   # Fields between the woods: this one was mown last week, that one stands high.
   cx=x+22*(fbm(z*.02,x*.02,2,615)-.5);cz=z+16*(fbm(x*.02,z*.02,2,616)-.5);ci=math.floor(cx/46);cj=math.floor((cz+13*(ci%2))/34);q=h2(int(ci),int(cj),617)
   if q>.66:r*=1.42;g*=1.16;b*=1.2;stripe=math.sin((x*(q-.8)*6+z)/1.5);r*=1+.06*stripe;g*=1+.06*stripe
   elif q<.2:r*=.84;g*=.86
   # Cattle walk along the slope, always at the same height.
   path=ease(.86,.97,abs(math.sin((y+1.1*f2)*2.6)))*ease(.22,.42,st)*ease(.4,.6,f1);r=mix(r,.150,.45*path);g=mix(g,.125,.45*path);b=mix(b,.070,.45*path)
   k=(.80+.36*f3)*(1-.60*wood[j,i]);A[j,i,0]=r*k;A[j,i,1]=g*k;A[j,i,2]=b*k
   N[j,i,0]=-g0[j,i]+.2*(f3-.5);N[j,i,1]=1.;N[j,i,2]=-g1[j,i]+.2*(f2-.5)
def alps(W,shrink):
 cell=1.;x0,x1,z0,z1=-1060,1060,-640,-330;X,Z=np.meshgrid(np.arange(x0,x1+1.),np.arange(z0,z1+1.));h=knolls(X,Z);f=Field(h,x0,z0,cell);H=304//shrink
 n1=noise_map(X,Z,.013,3,630);n2=noise_map(X,Z,.045,3,631);st=np.hypot(f.g[...,0],f.g[...,1])
 share=(np.clip((n1*.6+n2*.4+.22*(st-.35)-.52)/.03,0,1)*.95+.012)*(h>.5);wood=np.clip(blur(share.astype(np.float32),2.),0,1);sun=[shaded(h,cell,s,120.,.06) for s in SUNS]
 v=View(f,W,H,(-58,58),(-.004,.190),(330,1200),.5);N=np.zeros((H,W,3),np.float32);p=v.pick
 pasture(v.D,v.X,v.Y,v.Z,p(f.g[...,0]),p(f.g[...,1]),p(wood),v.A,N);v.facing(N[...,0],N[...,1],N[...,2]);v.S[...,0]=p(sun[0]);v.S[...,1]=p(sun[1])
 def make(x,z,u,w,r):
  n=len(x);t=4.6+3.4*r.random(n);g=.7+.55*r.random(n);leaf=r.random(n)<np.where(share[w,u]<.1,.6,.10);t=np.where(leaf,t*.8,t);c=np.stack([.024*g,.044*g,.025*g],1);c[leaf]=np.stack([.050*g,.090*g,.026*g],1)[leaf];return np.column_stack([x,z,t,c,leaf.astype(float),np.where(leaf,.40,.17+.05*r.random(n))])
 t=grow(f,share,(x0+5,x1-5,z0+5,z1-5),2.3,make,19);print(len(t),'trees in front');stand(v.A,v.F,v.S,v.D,t,v.a0,v.a1,v.e0,v.e1,SUNS[0],SUNS[1],sun[0],sun[1],h,f.x0,f.z0,cell,0);return v

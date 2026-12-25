# The Rockies from the foothills: beds of limestone tilted by the push from the west, couloirs that
# keep the snow and ribs that lose it, forest that climbs the ribs and leaves the paths of the
# avalanches, and before them the ranch land with spruce, gold aspen and hay.
from land import *

SUNS=[sunward(112,38),sunward(307,15)]
# Degrees to the right, metres away, metres high. The far ones look out between the others.
HORNS=[(-11.3,1350,372),(-22,1290,285),(-1.5,1480,300),(8.6,1240,250),(-29.5,1420,250),(18.3,1380,276),(28,1290,190),(-38,1260,190),(36.3,1400,190),(-46,1250,150),(44.5,1300,160),(-54,1200,130),(53,1250,130),
 (-6,960,112),(14,1010,118),(-17.5,980,112),(24,960,92),(-33,980,96),(3,900,74),(38,1000,86),(-43,930,72),(47,960,70),
 (-34,1840,350),(24.5,1800,362),(33,1850,300),(3.6,1880,420),(-49,1800,280),(49,1800,280),(-15.5,1880,440)]
FOOT=(70.,190.)
BEDS=(.16,.24,46.,1.,150.)
def press(d):return np.where(d<700,d*.9,630+(np.minimum(d,2000)-700)*.46)

@fast
def env(X,Z,horns):
 o=np.zeros_like(X)
 for j in range(X.shape[0]):
  for i in range(X.shape[1]):
   x=X[j,i]+110*(fbm(X[j,i]/260,Z[j,i]/260,3,11)-.5);z=Z[j,i]+110*(fbm(X[j,i]/260,Z[j,i]/260,3,41)-.5);d=math.hypot(x,z);a=math.atan2(x,-z);t=0.
   for q in range(len(horns)):
    b=math.radians(horns[q,0]);e=math.hypot(x-horns[q,1]*math.sin(b),z+horns[q,1]*math.cos(b));H=horns[q,2];t+=(H*math.exp(-(e/(H*.98))**1.25))**4
   # The chain bends round the plain. Spurs come forward from it, valleys lie open between them.
   c=135*math.exp(-(abs(d-1390-50*math.sin(a*7))/170)**1.7)*(.7+.6*fbm(a*6.,3.,3,71));t+=c**4
   s=205*ridged(a*4.3+.35*fbm(d/300,1.,2,93)+.2,d/1500,2,91)**1.4*ease(640,1230,d)*ease(1720,1450,d);t+=s**4
   o[j,i]=t**.25*ease(560,740,d+90*(fbm(a*9.,1.,3,31)-.5)*2)*ease(2100,1950,d)
 return o
def range_():
 cell=8.;x0,x1,z0,z1=-1720,1720,-2000,-300;nx=int((x1-x0)/cell)+1;nz=int((z1-z0)/cell)+1
 X,Z=np.meshgrid(x0+cell*np.arange(nx),z0+cell*np.arange(nz));r=np.random.default_rng(5)
 E=env(X,Z,np.array(HORNS));h=.45*E+6*r.random(E.shape);lift=14*E/E.max()
 h,_=carve(h,lift,cell,120,.105,.47,.70,1.8,FOOT,BEDS,x0,z0,7)
 h,_=carve(finer(h),finer(lift)*.5,cell/2,30,.105,.47,.68,2.15,FOOT,BEDS,x0,z0,17)
 h=finer(h);h+=1.2*(np.random.default_rng(3).random(h.shape)-.5);cell/=4
 h,a=carve(h,finer(finer(lift))*.22,cell,9,.105,.47,.66,2.5,FOOT,BEDS,x0,z0,27);print('high',h.max())
 wet=drops(h,380000,cell,3,2.0,.30,.3,80,(h>8).astype(np.float32))
 return Field(blur(h,.6).astype(np.float32),x0,z0,cell),blur(np.log1p(wet).astype(np.float32),1.),np.log(a+1).astype(np.float32)

@wide
def paint(D,X,Y,Z,g0,g1,conc,conc2,sky,flow,A,N):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i]*.66;y=Y[j,i]*.66;z=Z[j,i]*.66;A[j,i,3]=1.
   gx=g0[j,i];gz=g1[j,i];st=math.hypot(gx,gz)
   s=x+.55*z;f1=fbm(x*.021,y*.03+z*.011,4,5);f2=fbm(x*.11,y*.14+z*.05,3,15);f3=vn(s*.62,y*.9,25);f4=vn(s*1.7,y*2.1,26)
   raw=layer(Y[j,i],X[j,i],Z[j,i],.16,.24,150.);hard=ease(.40,.62,bedded(raw,46.,97));t=raw*.66+3*(f2-.5)
   # Beds in three sizes: every one has its own grey, some are the colour of rust or straw.
   b1=vn(t/15.,.5,60);b2=vn(t/4.6,1.5,61);b3=vn(t/1.5+.4*f3,2.5,62);bed=.40*b1+.36*b2+.24*b3
   run=vn(s*.33+2*f2,y*.030,63)*.6+vn(s*.9+2*f2,y*.06,64)*.4
   v=.075+.20*bed+.06*hard+.07*(f2-.5)+.05*(f4-.5);v*=.80+.34*run;warm=ease(.55,.75,b1)*.7+.3*f1
   r=v*(1.02+.18*warm);g=v*(.985+.04*warm);b=v*(1.03-.18*warm)
   # Hollow between two beds: it takes the light away and tips the face.
   nudge=(b3-.5)*.9+(b2-.5)*.8;px=(f3-.5)*.8+(run-.5)*1.1
   rocky=ease(.62,.95,st+.35*(f2-.5)+.12*(hard-.5))
   # Scree below the walls, pale and even, darker where the water comes out.
   sc=(.215+.05*f4)*(.86+.2*f1);k=(1-rocky);r=mix(r,sc*1.03,k);g=mix(g,sc*.99,k);b=mix(b,sc*.93,k)
   # Alpine turf: straw and olive in September.
   line=98+46*(f1-.5)-7*conc[j,i];turf=ease(line+22,line-8,y+18*(f2-.5))*ease(1.10,.70,st+.3*(f3-.5))
   tr=.120+.05*f2;tg=.115+.035*f1;tb=.045
   low=ease(80,20,y);tr=mix(tr,.085,low);tg=mix(tg,.098,low);r=mix(r,tr,turf);g=mix(g,tg,turf);b=mix(b,tb,turf)
   # Snow: what fell last week lies high, what fell in spring lies in the couloirs.
   hold=conc[j,i]*.62+conc2[j,i]*.26;ledge=(1-hard)*.45;steep=ease(1.55,.85,st-hold*.6-ledge+.45*(f2-.5)+.25*(b2-.5))
   old=ease(.70,1.15,hold+.5*(f2-.5))*ease(66,100,y+14*f1)
   new=ease(84,136,y+50*(f1-.5)+14*(f2-.5)+hold*12)*steep;new=max(new,ease(150,215,y+40*(f1-.5)+20*(run-.5))*ease(2.5,1.5,st+.7*(f3-.5)+.5*(b2-.5))*.9)
   snow=max(old,new);dust=.40*ease(110,165,y+30*(f1-.5))*ease(2.6,1.2,st)*(1-snow)*f3
   sn=.80-.10*f4+.03*f2;snow=min(1.,snow+dust);r=mix(r,sn*.98,snow);g=mix(g,sn,snow);b=mix(b,sn*1.03,snow)
   ao=.42+.58*ease(.25,.80,sky[j,i]);ao=mix(ao,.5+.5*ao,snow);r*=ao;g*=ao;b*=ao
   A[j,i,0]=r;A[j,i,1]=g;A[j,i,2]=b
   m=(1-snow)*(.35+.65*rocky)
   N[j,i,0]=-gx+m*px*.8;N[j,i,1]=1.+m*nudge*.5;N[j,i,2]=-gz+m*nudge*1.25

def main(name,shrink=1):
 f,wet,area=range_();h=f.h;c1=(blur(h,2.6)-h)/3.3;c2=(blur(h,10)-h)/10.;sky=open_sky(h,f.cell,320.,12)
 sun=[shaded(h,f.cell,s,800.,.05) for s in SUNS]
 W,H=4096//shrink,720//shrink
 v=View(f,W,H,(-58,58),(-.004,.300),(540,2050),.8)
 N=np.zeros((H,W,3),np.float32);p=v.pick
 paint(v.D,v.X,v.Y,v.Z,p(f.g[...,0]),p(f.g[...,1]),p(c1),p(c2),p(sky),p(wet),v.A,N);v.facing(N[...,0],N[...,1],N[...,2]);v.S[...,0]=p(sun[0]);v.S[...,1]=p(sun[1])
 # Forest: thick on the flat and on the ribs, thin upwards, none where avalanches run.
 X,Z=np.meshgrid(f.x0+f.cell*np.arange(h.shape[1]),f.z0+f.cell*np.arange(h.shape[0]));st=np.hypot(f.g[...,0],f.g[...,1])
 n1=noise_map(X,Z,.008,4,201);n2=noise_map(X,Z,.033,3,202);line=122+110*(n1-.5)-34*np.clip(c2,-1,1.4)
 share=np.clip((line-h)/40+.35*(n2-.5),0,1)**1.3*np.clip((1.15-st)/.4,0,1)*np.clip(1.15-1.5*np.clip(c1+.35*c2-.12,0,1),0,1)*(h>1.5)
 def make(x,z,u,w,r):
  hh=h[w,u];t=(2.6+2.2*r.random(len(x)))*(1-.45*np.clip((hh-60)/130,0,1));g=.75+.5*r.random(len(x));gold=r.random(len(x))<.16*np.clip((60-hh)/45,0,1)*np.clip((n1[w,u]-.52)/.08,0,1)
  c=np.stack([.030*g,.052*g,.030*g],1);c[gold]=np.stack([.36*g,.24*g,.035*g],1)[gold]
  return np.column_stack([x,z,t,c,gold.astype(float),np.where(gold,.30,.165+.05*r.random(len(x)))])
 t=grow(f,share,(-1700,1700,-1980,-420),1.9,make,9);print(len(t),'trees')
 stand(v.A,v.F,v.S,v.D,t,v.a0,v.a1,v.e0,v.e1,SUNS[0],SUNS[1],sun[0],sun[1],h,f.x0,f.z0,f.cell,0)
 return [v] if '--one' in sys.argv else [v,near(W,shrink)]

@wide
def noise_map(X,Z,k,n,s):
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):o[j,i]=fbm(X[j,i]*k,Z[j,i]*k,n,s)
 return o

# ---------------------------------------------------------------- the ranch land in front
@wide
def rolling(X,Z):
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   x=X[j,i];z=Z[j,i];a=fbm(x/190+2,z/120,4,301);b=fbm(x/60,z/42,3,302)
   # Three rows of hills, each lower and nearer.
   e=ease(-350,-395,z);o[j,i]=e*(5+17*ease(.30,.75,a)*ease(-345,-440,z)+20*ease(.35,.8,fbm(x/240+7,z/200,3,303))*ease(-430,-520,z)+5*(b-.5))-1.2
 return o
@wide
def meadow(D,X,Y,Z,g0,g1,wood,A,N):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i];y=Y[j,i];z=Z[j,i];A[j,i,3]=1.;f1=fbm(x*.022,z*.03,4,310);f2=fbm(x*.16,z*.2,3,311);f3=vn(x*1.1,z*1.6,312)
   r=mix(.150,.205,f1)+.05*(f2-.5);g=mix(.128,.158,f1)+.035*(f2-.5);b=.055+.02*f2
   # Grass stays green where the ground is damp. Hay fields are cut in long strips.
   w=ease(.52,.68,fbm(x*.014+5,z*.024,3,315));r=mix(r,.085,w);g=mix(g,.115,w);b=mix(b,.040,w)
   q=fbm(x*.008+3,z*.013,2,320);cut=ease(.56,.58,q)
   if cut>0:
    a=.35*math.sin(math.floor(q*30.));u=(x*math.cos(a)+z*math.sin(a))/7.5;stripe=.5+.5*math.sin(u*6.283);r=mix(r,.235+.035*stripe,cut);g=mix(g,.195+.03*stripe,cut);b=mix(b,.080,cut)
   k=(.78+.4*f3)*(1-.55*wood[j,i]);A[j,i,0]=r*k;A[j,i,1]=g*k;A[j,i,2]=b*k
   N[j,i,0]=-g0[j,i]+.25*(f3-.5);N[j,i,1]=1.;N[j,i,2]=-g1[j,i]+.25*(f2-.5)
def near(W,shrink):
 cell=1.;x0,x1,z0,z1=-1100,1100,-640,-330;X,Z=np.meshgrid(np.arange(x0,x1+1.),np.arange(z0,z1+1.));h=rolling(X,Z);f=Field(h,x0,z0,cell);H=176//shrink
 n1=noise_map(X,Z,.016,3,330);n2=noise_map(X,Z,.055,3,331);share=(np.clip((n1-.50)/.07,0,1)*np.clip((n2-.30)/.1,0,1)*.9+.015)*(h>.5)
 wood=np.clip(blur(share.astype(np.float32),2.),0,1);sun=[shaded(h,cell,s,90.,.06) for s in SUNS]
 v=View(f,W,H,(-58,58),(-.004,.088),(330,1200),.5);N=np.zeros((H,W,3),np.float32);p=v.pick
 meadow(v.D,v.X,v.Y,v.Z,p(f.g[...,0]),p(f.g[...,1]),p(wood),v.A,N);v.facing(N[...,0],N[...,1],N[...,2]);v.S[...,0]=p(sun[0]);v.S[...,1]=p(sun[1])
 def make(x,z,u,w,r):
  n=len(x);t=6.+4.*r.random(n);g=.7+.55*r.random(n);a=noise_pick(n2,u,w);gold=(r.random(n)<.30)&(a>.5)|(r.random(n)<.05);t=np.where(gold,t*.72,t)
  c=np.stack([.026*g,.047*g,.026*g],1);k=r.random(n);c[gold]=np.stack([(.30+.14*k)*g,(.20+.06*k)*g,.030*g],1)[gold]
  return np.column_stack([x,z,t,c,gold.astype(float),np.where(gold,.30,.17+.05*r.random(n))])
 t=grow(f,share,(x0+5,x1-5,z0+5,z1-5),2.9,make,19);print(len(t),'trees in front')
 stand(v.A,v.F,v.S,v.D,t,v.a0,v.a1,v.e0,v.e1,SUNS[0],SUNS[1],sun[0],sun[1],h,f.x0,f.z0,cell,0);return v
def noise_pick(a,u,w):return a[w,u]
MESH=[(230,40),(150,10)]

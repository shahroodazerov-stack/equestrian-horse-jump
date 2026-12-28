# Rio de Janeiro as it stands round the riding club at the lagoon: the wall of Corcovado over the clubhouse, the wooded
# back of the Tijuca range beside it, the bald dome of Cantagalo behind the trees at the lagoon, and far off whatever
# still looks over them. The heights are the real ones, from the middle of the eastern ring, nothing is moved or made
# taller. Terrain Tiles on AWS (SRTM and others), fetched by rio_fetch below into the folder VISTA_TILES names.
# A radar sees a wall as a steep slope, so slopes that are nearly walls are drawn together until they stand.
#
#   VISTA_TILES=dir python3 tools/assets/vistas/make.py rio [--look]
from calgary import *
from wood import wood,DOME,UMBRELLA,BROKEN,CECROPIA,PALM
import os,subprocess

AT=(-22.962835,-43.213083,69.4);FOOT=4.  # the ring, the compass bearing of its far end, how high it lies over the sea
TILES=os.environ.get('VISTA_TILES','/tmp/vistas/tiles')
SUNS=[sunward(30,38),sunward(246,15)]
POWER=(1.05,.60)
HAZE=(.62,.70,.80)
AIR=1.
MESH=[(200,14),(220,48),(150,24)]
# The file holds no more than four kilometres. What is farther stands nearer, just as large.
def press(d):return np.where(d<2300,d,2300+(d-2300)*.1)
# From high over the ring the relief would tear where a near ridge stands before a far one. Farther off than a kilometre it
# keeps only its broad shape.
def calm(d):
 last=np.zeros(d.shape[1],np.float32);o=d.copy()
 for r in range(d.shape[0]):last=np.where(o[r]>0,o[r],last);o[r]=last
 o=np.where(o==0,d[d>0].min(),o);import cv2;w=d.shape[1]//40;small=cv2.resize(o,(d.shape[1]//4,d.shape[0]//4),interpolation=cv2.INTER_AREA);b=cv2.GaussianBlur(small,(0,0),w/8,sigmaY=max(2,d.shape[0]/24));b=cv2.resize(b,(d.shape[1],d.shape[0]));t=ease_(650,1150,b);return (o*(1-t)+b*t).astype(np.float32)
def tiles(z,reach):
 lat,lon,_=AT;n=2**z;size=40075016.7*math.cos(math.radians(lat))/n;X=(lon+180)/360*n;Y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n;r=reach/size
 return size/256,X,Y,range(int(X-r),int(X+r)+1),range(int(Y-r),int(Y+r)+1)
def fetch():
 os.makedirs(TILES,exist_ok=True);want=[(f'{TILES}/dem-{z}-{x}-{y}.png',f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png') for z,r in ((15,2900),(13,14000)) for xs,ys in [tiles(z,r)[3:]] for x in xs for y in ys];want=[(p,u) for p,u in want if not os.path.exists(p)]
 if want:subprocess.run(['curl','-s','-f','--parallel','--parallel-max','8','--retry','3','-m','60','-K','-'],input=''.join(f'url = "{u}"\noutput = "{p}"\n' for p,u in want).encode())
def heights(z,reach,X,Z,smooth):
 g,TX,TY,xs,ys=tiles(z,reach);D=np.zeros((len(ys)*256,len(xs)*256),np.float32)
 for i,x in enumerate(xs):
  for j,y in enumerate(ys):a=np.asarray(Image.open(f'{TILES}/dem-{z}-{x}-{y}.png').convert('RGB'),np.float32);D[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
 import cv2
 D=blur(np.clip(D,0,2400),smooth/g);a=math.radians(AT[2]);e=X*math.cos(a)-Z*math.sin(a);m=-(X*math.sin(a))-Z*math.cos(a)
 return cv2.remap(D,((TX-xs[0])*256-.5+e/g).astype(np.float32),((TY-ys[0])*256-.5-m/g).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)-FOOT
@wide
def rough(X,Z,h,st,k):
 # What the radar smoothed away: gullies in the wood, shells and ribs on the rock.
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   x=X[j,i];z=Z[j,i];r=ease(.85,1.3,st[j,i]);o[j,i]=(16*(fbm(x/75,z/75,4,601)-.5)*(1-r)+(9*(fbm(x/46,z/46,3,611)-.5)+3.4*(fbm(x/11,z/11,3,621)-.5))*r)*k*ease(4,40,h[j,i])
 return o
# The face of Corcovado is steeper and its top narrower than the radar can tell, so both are set from what one sees
# from the ring: for each z the crest (x, height), where the bare rock begins below it (how far before the crest, height)
# and how high the wood climbs to its foot. Heights over the ring, the point with the statue has the 710 m of the maps.
CREST=np.array([(-60.,-1090.,400.,40.,380.,372.),(-175.,-1137.,478.,62.,430.,376.),(-271.,-1158.,538.,84.,484.,380.),(-362.,-1148.,574.,82.,500.,378.),(-429.,-1112.,588.,56.,518.,372.),(-512.,-1084.,632.,34.,602.,350.),
 (-580.,-1062.,664.,24.,636.,334.),(-625.,-1050.,694.,20.,660.,326.),(-675.,-1040.,705.,24.,664.,320.),(-732.,-1030.,697.,20.,640.,312.)])[::-1]
def wall(X,Z,h):
 z=CREST[:,0];n=noise_map(Z.astype(np.float64),X.astype(np.float64)*.3,1/38.,3,641)-.5;m=noise_map(Z.astype(np.float64),X.astype(np.float64)*.2,1/9.,3,643)-.5
 cx,ch,ro,rh,fh=[np.interp(Z,z,CREST[:,q]) for q in range(1,6)];u=X-cx+22*n+5*m
 # Behind the crest it goes down into the wood, before it first over scrub, then over the edge.
 p=np.where(u<0,ch+u*.95,np.where(u<ro,ch+(rh-ch)*(u/ro)**1.4,rh-(u-ro)*(2.35+1.5*np.clip((rh-(u-ro)*2.4-fh)/220,0,1))))
 east=np.clip(-734.+20*n+7*m-Z,0,None);west=np.clip(Z+150.,0,None);p=p-east*3.3-west*.8
 low=fh+.72*np.clip(-935-X,-40,200);band=ease_(-930,-960,X)*ease_(-1200,-1150,X)*ease_(-752,-735,Z)*ease_(-90,-170,Z)
 return np.maximum(p,h+(np.minimum(h,low)-h)*band)
def ease_(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def field(z,reach,box,cell,smooth,sharp,k,tip=False):
 x0,x1,z0,z1=box;X,Z=np.meshgrid(np.arange(x0,x1+cell/2,cell),np.arange(z0,z1+cell/2,cell));h=heights(z,reach,X,Z,smooth)
 if sharp:
  # Steep ground is drawn together over forty metres, the rest is left as it was measured.
  st=np.hypot(*np.gradient(h,cell));w=blur(np.clip((st-.72)/.55,0,1).astype(np.float32),12/cell);b=blur(h,sharp/cell);h=h+w*np.clip((h-b)*1.35,-46,46)
 if tip:h=wall(X,Z,h+.8*np.clip(h-blur(h,60/cell),0,30)*(X>-900))
 g=np.gradient(blur(h,6/cell),cell);h=h+rough(X,Z,h,np.hypot(*g).astype(np.float32),k);return Field(h,x0,z0,cell)
@fast
def ledges(s,y):
 # Cracks run up to the right. Soil gathers in them.
 return .46*fbm(s*.060+y*.030,y*.150-s*.045,3,51)+.36*fbm(s*.26+y*.1,y*.42-s*.12,3,52)+.18*vn(s*.9,y*1.1,53)
@wide
def rock_map(X,Z,h,st,k,face):
 # How bare the ground is: by its steepness, by the cracks that hold soil, and by the side it turns to the sun.
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):
   s=(X[j,i]*.45+.92*Z[j,i])*k;y=h[j,i]*k;f=fbm(s*.05,y*.04+X[j,i]*k*.02,4,15);l=ledges(s,y);o[j,i]=ease(.98,1.28,st[j,i]+1.0*(f-.5)+face)*(1-.9*ease(.565,.62,l+.10*(1-ease(1.0,2.4,st[j,i]))))
 return o
@wide
def paint3(D,X,Y,Z,g0,g1,sky,bare,dry,A,N,k):
 H,W=D.shape
 for j in nb.prange(H):
  for i in range(W):
   if D[j,i]<=0:continue
   x=X[j,i]*k;y=Y[j,i]*k;z=Z[j,i]*k;A[j,i,3]=1.;gx=g0[j,i];gz=g1[j,i]
   s=x*.45+.92*z;f1=fbm(s*.03,y*.03+x*.01,4,5);f2=fbm(s*.14,y*.13,3,15);f3=vn(s*.8,y*.8,25);f4=vn(s*2.1,y*1.7,26)
   # Water comes over the edge in the same places for ten thousand years.
   u=s+5*(fbm(s*.05,y*.018,2,31)-.5);r1=vn(u*.11,y*.006,32);r2=vn(u*.31,y*.012,33);r3=vn(u*.95,y*.03,34);run=.45*r1+.33*r2+.22*r3
   black=ease(.50,.72,run+.24*(f1-.5)+.10*(sky[j,i]-.6));pale=ease(.42,.22,run)
   r4=vn(u*2.3,y*.05,35);v=(.30+.14*(f1-.5)+.13*(f2-.5)+.10*(f4-.5))*(.74+.52*r4);r=v*1.05;g=v*.96;b=v*.955;r=mix(r,.46,.55*pale);g=mix(g,.425,.55*pale);b=mix(b,.395,.55*pale)
   r=mix(r,.080,.78*black);g=mix(g,.074,.78*black);b=mix(b,.076,.78*black)
   # Shells that broke away leave a step and a clean, yellower face.
   sh=.55*vn(s*.045+3,y*.016,41)+.45*vn(s*.02,y*.052,42);edge=ease(.022,.0,abs(sh-.55))*ease(.3,.6,f2);r*=1-.30*edge;g*=1-.30*edge;b*=1-.30*edge
   q=ease(.545,.575,sh);r*=1+.10*q;g*=1+.03*q;b*=1-.08*q
   B=bare[j,i];w=1-B;t=dry[j,i]*ease(.30,.55,f2+.2*(f3-.5));r=mix(r,mix(.030+.020*f3,.24+.10*f4,t),w);g=mix(g,mix(.044+.022*f3,.18+.08*f4,t),w);b=mix(b,mix(.020,.075+.03*f4,t),w)
   ao=.40+.60*ease(.25,.80,sky[j,i]);A[j,i,0]=r*ao;A[j,i,1]=g*ao;A[j,i,2]=b*ao
   N[j,i,0]=-gx+B*(1.3*(f2-.5)+.7*(r3-.5)+.9*(r4-.5));N[j,i,1]=1.+.5*(f3-.5);N[j,i,2]=-gz+B*(1.1*(r3-.5)+.5*(f3-.5))-1.2*edge*B
def layer_(f,W,H,az,el,far,k,gap,tall,seed,face=0.,reach=900.):
 size=[tall];h=f.h;sky=open_sky(h,f.cell,reach*.5,12);sun=[shaded(h,f.cell,s,reach,.07) for s in SUNS]
 v=View(f,W,H,az,el,far,max(.6,f.cell*.5));N=np.zeros((H,W,3),np.float32);p=v.pick
 X,Z=np.meshgrid(f.x0+f.cell*np.arange(h.shape[1]),f.z0+f.cell*np.arange(h.shape[0]));st=np.hypot(blur(f.g[...,0],1.5),blur(f.g[...,1],1.5));high=ease_(-30,4,h-np.interp(Z,CREST[:,0],CREST[:,5]));wall_=(ease_(-900,-960,X)*ease_(-800,-740,Z)*ease_(-20,-90,Z)*high).astype(np.float32);bare=rock_map(X.astype(np.float64),Z.astype(np.float64),h,(st-.30*ease_(950,560,np.hypot(X,Z))-1.0*(1-wall_)).astype(np.float32),k,face)*(h>14)
 # Outside the wall a slab ends where the wood begins.
 bare=(bare*wall_+ease_(.70,.80,bare)*(1-wall_)).astype(np.float32)
 paint3(v.D,v.X,v.Y,v.Z,p(f.g[...,0]),p(f.g[...,1]),p(sky),p(bare),p((ease_(430,540,h)*ease_(-880,-960,X)).astype(np.float32)),v.A,N,k);v.facing(N[...,0],N[...,1],N[...,2]);v.S[...,0]=p(sun[0]);v.S[...,1]=p(sun[1])
 share=np.clip(1.04-bare*1.15,0,1)*(h>1.5)
 def make(x,z,u,w,r):
  n=len(x);b=r.random(n);t=size[0]*(.55+.95*r.random(n)**1.7)*np.clip(1.3-.30*st[w,u],.70,1);g=.62+.76*r.random(n)
  # What stands together is of one kind and one age: old dark wood in the folds, light young wood where there was a farm or a fire.
  X_=x/95.;Z_=z/95.;young=np.clip(1.7*noise_map(X_[None],Z_[None],1.,3,811)[0]-.45+.35*ease_(260,60,h[w,u]),0,1);q=r.random(n);kind=np.full(n,DOME,np.float64)
  kind[q<.20]=UMBRELLA;kind[(q>=.20)&(q<.44)]=BROKEN;kind[(q>=.44)&(q<.47+.05*young)]=CECROPIA;kind[(q>=.52)&(q<.545)]=PALM
  old=np.array([.052,.078,.036]);light=np.array([.120,.135,.058]);m=np.clip(young*.75+.5*(b-.5)+.12,0,1)[:,None];c=(old*(1-m)+light*m)*g[:,None]
  # No green like the next one: some to olive, some to blue, some nearly brown.
  c*=np.stack([.88+.25*r.random(n),.96+.09*r.random(n),.80+.38*r.random(n)],1)
  k=kind==CECROPIA;c[k]=np.array([.165,.195,.135])*(.7+.6*r.random(k.sum()))[:,None];k=kind==PALM;c[k]=np.array([.085,.115,.045])*(.7+.6*r.random(k.sum()))[:,None]
  q=r.random(n);k=(q<.010)&(kind<CECROPIA);c[k]=np.array([.125,.092,.060])*(.7+.6*r.random(k.sum()))[:,None];k=(q>.993)&(kind<CECROPIA);c[k]=np.array([.24,.265,.20])*(.7+.5*r.random(k.sum()))[:,None]
  # High on the rock it is scrub, low and scorched.
  dry=.62*ease_(470,580,h[w,u])*ease_(-880,-960,x);t=t*(1-.62*dry);c=c*(1-.7*dry[:,None])+np.array([.170,.142,.064])*(g*.7*dry)[:,None];kind[(dry>.3)&(kind!=BROKEN)]=DOME
  fat=np.where(kind==UMBRELLA,.42+.26*r.random(n),np.where(kind==CECROPIA,.24+.10*r.random(n),.30+.26*r.random(n)))+.25*dry
  return np.column_stack([x,z,t*np.where(kind==UMBRELLA,1.18,1.),c,kind,fat])
 box=(f.x0+4,f.x0+f.cell*h.shape[1]-4,f.z0+4,f.z0+f.cell*h.shape[0]-4);t=grow(f,share.astype(np.float32),box,gap,make,seed)
 size[0]=tall*.36;bush=np.clip(.55-np.abs(bare-.42)*1.7,0,.5)*(h>14);q=grow(f,bush.astype(np.float32),box,gap*.5,make,seed+1);# Young trees and shrubs close the ground between the stems.
 size[0]=tall*.52;u=grow(f,np.clip(1.25-bare*1.35,0,1)*(h>1.5).astype(np.float32),box,gap*.72,make,seed+2);u[:,6]=np.where(u[:,6]==PALM,PALM,DOME);u[:,7]=.62;u[:,3:6]*=.74;t=np.concatenate([t,q,u]);t=t[np.argsort(-np.hypot(t[:,0],t[:,1]))]
 d=np.hypot(t[:,0],t[:,1]);a=np.degrees(np.arctan2(t[:,0],-t[:,1]));t=t[(d>far[0])&(d<far[1])&(a>az[0])&(a<az[1])];print(len(q),'bushes',len(t),'crowns')
 wood(v.A,v.F,v.S,v.D,t,v.a0,v.a1,v.e0,v.e1,sun[0],sun[1],h,f.x0,f.z0,f.cell);v.D=calm(v.D);return v
def main(name,shrink=1):
 fetch();W=4096//shrink
 left=field(15,2850,(-2300,-20,-2150,1950),2.,7.,34.,1.,True);right=field(15,2850,(-260,2500,-2500,420),2.,7.,34.,1.);far=field(13,13500,(-12000,12000,-12000,12000),12.,16.,0,1.)
 i=np.unravel_index(left.h[:1250].argmax(),left.h[:1250].shape);print('top',left.x0+i[1]*left.cell,left.z0+i[0]*left.cell,left.h[i])
 return [layer_(far,W,160//shrink,(-180,180),(-.002,.165),(2300,11600),.30,34.,17.,29,-.05,3000.),layer_(left,W,880//shrink,(-180,0),(-.004,.624),(330,2300),.42,7.4,16.,9),layer_(right,W,440//shrink,(-6,100),(-.002,.236),(1080,2500),.42,7.4,15.,19,.06)]

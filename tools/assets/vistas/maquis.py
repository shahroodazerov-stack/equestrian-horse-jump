# Dry hills above a warm sea: pale ledges, holm oak and pine in the folds, terraces with olives and
# vines, a few white houses. For the south, from Lisbon to Athens.
from hills import *

SUNS=[sunward(128,40),sunward(268,16)]
AIR=2.8
POWER=(1.5,.42)
MESH=[(210,34)]
PINE=[(.5,(5,9),(.046,.066,.026),1,(.5,.72)),(.32,(3,6),(.060,.076,.036),1,(.55,.8)),(.12,(7,12),(.038,.058,.022),1,(.42,.55)),(.06,(7,12),(.022,.036,.018),0,(.09,.13))]
BUSH=[(.7,(1.1,2.6),(.064,.076,.036),1,(.6,.95)),(.3,(1.2,2.4),(.095,.090,.045),1,(.6,.95))]
OLIVE=[(1.,(3,4.8),(.115,.128,.086),1,(.55,.72))]
def press(d):return d
def field():
 cell=4.;x0,x1,z0,z1=-1100,1100,-1100,-260;X,Z=np.meshgrid(np.arange(x0,x1+1,cell),np.arange(z0,z1+1,cell));d=np.hypot(X,Z);s=np.arctan2(X,-Z)*800.;r=np.random.default_rng(6);l=noise_map(s,d*.5,.0040,4,240)
 E=fade(520,860,d)*(34+116*fade(.28,.74,l))+34*fade(520,600,d)*fade(.45,.8,noise_map(X,Z,.007,3,241));E=E*fade(1100,950,d)*fade(61,47,np.abs(np.degrees(np.arctan2(X,-Z))));E=E.astype(np.float64);h=.62*E+4*r.random(E.shape);lift=E*.022;beds=(.10,-.14,17.,.85,40.);foot=(10.,60.)
 h,_=carve(h,lift,cell,34,.050,.46,.40,.85,foot,beds,x0,z0,7);h,_=carve(finer(h),finer(lift)*.5,cell/2,9,.050,.46,.40,1.1,foot,beds,x0,z0,17);h=finer(h);h+=.6*(r.random(h.shape)-.5);h,_=carve(h,finer(finer(lift))*.15,cell/4,3,.050,.46,.42,1.5,foot,beds,x0,z0,27);h=blur(h,.6);return h.astype(np.float32),x0,z0,beds
@wide
def beds_(X,Y,Z):
 o=np.zeros(X.shape,np.float32)
 for j in nb.prange(X.shape[0]):
  for i in range(X.shape[1]):o[j,i]=bedded(layer(Y[j,i],X[j,i],Z[j,i],.10,-.14,40.),17.,97)
 return o
def ripple(x,y):
 # The small noise of web/arena/sward.ts, for hills that already carry a building.
 k=lambda a,b:(lambda v:v-np.floor(v))(np.sin(a*127.1+b*311.7)*43758.5453);a=np.floor(x);b=np.floor(y);f=x-a;g=y-b;u=f*f*(3-2*f);v=g*g*(3-2*g);return (k(a,b)*(1-u)+k(a+1,b)*u)*(1-v)+(k(a,b+1)*(1-u)+k(a+1,b+1)*u)*v
def cam(deg,d):return -30+d*math.sin(math.radians(deg)),66-d*math.cos(math.radians(deg))
def worn(heights,x0,x1,z0,z1,keep):
 # Rain on a hill of given shape. Under a building the ground stays as high as the game believes.
 cell=2.;X,Z=np.meshgrid(np.arange(x0,x1+1,cell),np.arange(z0,z1+1,cell));E=np.maximum(heights(X,Z),-1.).astype(np.float64);r=np.random.default_rng(8);h=E+1.5*r.random(E.shape);beds=(.10,-.14,17.,.85,40.)
 h,_=carve(h,E*.010,cell,10,.040,.46,.42,.95,(5.,40.),beds,x0,z0,7);h=finer(h);h+=.4*(r.random(h.shape)-.5);h,_=carve(h,h*.002,cell/2,3,.040,.46,.44,1.5,(5.,40.),beds,x0,z0,27);E=finer(E);X,Z=np.meshgrid(x0+np.arange(h.shape[1])*1.,z0+np.arange(h.shape[0])*1.);k=np.zeros(h.shape)
 for x,z,R in keep:k=np.maximum(k,fade(R*1.9,R,np.hypot(X-x,Z-z)));print('building',x,z,E[int(z-z0),int(x-x0)])
 h=h*(1-k)+E*k;return blur(h,.6).astype(np.float32),x0,z0,beds
def main(name,shrink=1,land=None,az=(-59,59),el=(-.004,.206),H=464,far=(530,1100),lush=0.,suns=None,first=60.):
 h,x0,z0,_=(land or field)();x1=x0+h.shape[1]-1;z1=z0+h.shape[0]-1;print('high',h.max());W=4096//shrink;X,Z=np.meshgrid(np.arange(h.shape[1])+float(x0),np.arange(h.shape[0])+float(z0));f=Field(h,x0,z0,1.);st=np.hypot(f.g[...,0],f.g[...,1]);n1=noise_map(X,Z,.0095,4,251);n2=noise_map(X,Z,.045,3,252);n3=noise_map(X,Z,.25,2,253);c2=np.clip((blur(h,8)-h)/3.5,-1,1);bed=fade(.40,.62,beds_(X,h.astype(np.float64),Z))
 C=np.zeros((*h.shape,3),np.float32);over(C,(.205+.07*(n2-.5)+.07*(n3-.5),.170+.05*(n2-.5)+.06*(n3-.5),.098+.03*(n3-.5)),1.);over(C,(.135,.130,.062),fade(.42,.62,n1+.2*c2))
 rock=fade(.62+lush*2,.95+lush*2,st+.34*(bed-.5)+.34*(n2-.5));v=.27+.10*bed+.12*(n3-.5);over(C,(v*1.04,v*.96,v*.80),rock);over(C,(.30,.20,.12),rock*fade(.62,.8,n1)*.5)
 low=fade(60,34,h+16*(n1-.5))*fade(.62,.42,st);i,e,u,w=fields(X,Z,62,40,12,261,18.);pick=np.modf(i*17.31)[0];vine=(pick<.30)*low;olive=((pick>=.30)&(pick<.62))*low
 row=np.abs(((u/3.1)%1)-.5)*2;over(C,(.23,.175,.115),(vine+olive)*.8);over(C,(.075,.115,.034),vine*fade(.42,.6,row)*.95);over(C,(.27,.235,.13),low*(pick>.86))
 # Walls of dry stone hold the terraces.
 terr=fade(.90,.99,np.abs(np.sin(h*.62+1.2*n1)))*fade(.16,.30,st)*fade(.75,.55,st)*fade(95,60,h+20*(n1-.5));over(C,(.30,.275,.22),terr*.55)
 pine=np.clip((n1*.55+n2*.25+.22*c2+.10*fade(110,30,h)+lush-.415)/.05,0,1)*(1-.7*rock)*(1-np.clip(vine+olive,0,1))*(h>1);bush=np.clip(.16+.7*(n2-.36)+.3*c2,0,.6)*(1-.55*rock)*(1-np.clip(vine+olive,0,1))*(1-pine)*(h>1);over(C,(.030,.040,.018),blur((pine*.9).astype(np.float32),1.6)*.75)
 ways=[[(-520,-560),(-450,-620),(-500,-690),(-410,-740),(-440,-820)],[(140,-545),(210,-610),(150,-660),(250,-720),(215,-790),(300,-860)]];tr=tracks(h,X,Z,ways,2,x0,z0);over(C,(.40,.35,.26),np.clip(tr,0,.85));box=(x0+5,x1-5,z0+first,z1-6);t0=(tr<.1);grove=olive*(np.abs(((u/6.5)%1)-.5)<.12)*(np.abs(((w/6.5)%1)-.5)<.12)
 T=[grow(f,(pine*.9*t0).astype(np.float32),box,3.7,tree(PINE,1),5),grow(f,(bush*t0).astype(np.float32),box,2.3,tree(BUSH,1),6),grow(f,(grove*.85*t0).astype(np.float32),box,1.6,tree(OLIVE,1),7),grow(f,(e*low*.10*t0).astype(np.float32),box,1.4,tree([(1.,(6,11),(.020,.034,.017),0,(.09,.12))],1),8)]
 A=(.62,.58,.50);B=(.50,.34,.22);R=(.36,.17,.09);r=np.random.default_rng(12);homes=[]
 for q in range(260):
  x=r.uniform(-900,900);z=r.uniform(-820,-330);y=f.at(x,z);d=math.hypot(x,z)
  if not(4<y<70 and d>400 and abs(x)<-1.5*z) or any(math.hypot(x-g[0],z-g[1])<17 for g in homes) or r.random()>.12+.85*(math.exp(-((x+250)/70)**2)+math.exp(-((x-480)/60)**2)):continue
  homes.append((x,z,r.uniform(-.5,.5)+(1.57 if r.random()<.3 else 0),r.uniform(9,17),r.uniform(7,9),3.4+2.7*(r.random()<.55),r.uniform(1.4,2.2),[A,B,(.56,.47,.36)][int(r.random()*2.4)],R,2))
 homes=[(*q[:9],1 if q[5]<4 else 2) for q in homes];print(len(homes),'houses')
 a=strip(f,C,T,W,H//shrink,az,el,far,suns or SUNS,.24,homes);return [a]

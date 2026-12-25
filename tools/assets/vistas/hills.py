# Hills that people farm: hedged fields, hanging woods, tracks, farmhouses. downs.py, weald.py and
# maquis.py say what stands where, here is how it is put on the ground.
from calgary import *
import cv2

def grid(x0,x1,z0,z1):return np.meshgrid(np.arange(x0,x1+1.,dtype=np.float64),np.arange(z0,z1+1.,dtype=np.float64))
def fade(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def hashed(a,b,s):v=np.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return v-np.floor(v)
def over(C,rgb,m):
 for i in range(3):C[...,i]+=(np.asarray(rgb[i],np.float32)-C[...,i])*m
def fields(X,Z,wide,deep,angle,seed,bend=26.):
 # No two of a size: rows of uneven depth, cut across where a farmer once fell out with his brother.
 a=math.radians(angle);x=X+bend*2*(noise_map(X,Z,.0062,3,seed)-.5);z=Z+bend*2*(noise_map(X,Z,.0071,3,seed+1)-.5);u=x*math.cos(a)+z*math.sin(a);v=-x*math.sin(a)+z*math.cos(a);v=v+.16*deep*np.sin(v/deep*2.1+seed)*2
 r=np.floor(v/deep);w=wide*(.65+.8*hashed(r,0,seed));c=np.floor((u+w*hashed(r,1,seed))/w);k=hashed(c,r,seed+3);two=(k>.62)&(((v/deep)%1)>.5);i=hashed(c+two*.37,r,seed+4)
 e=np.zeros(X.shape,np.float32);e[:,1:]+=i[:,1:]!=i[:,:-1];e[1:]+=i[1:]!=i[:-1];return i.astype(np.float32),np.clip(e,0,1),u,v
def crops(C,i,u,v,kinds,seed,share=1.):
 # kinds: share, colour, how strong the lines of the machine show, how far apart they are.
 t=0.;pick=np.modf(i*17.31)[0];turn=np.modf(i*91.7)[0];across=np.where(turn>.4,v+.10*u,u+.14*v)
 for p,rgb,line,gap in kinds:
  m=((pick>=t)&(pick<t+p)).astype(np.float32)*share;t+=p;s=np.abs(((across/gap)%1)-.5)*2;fine=fade(.80,.93,s)*line if line<0 else (s-.5)*line;over(C,[c*(1+fine)*(.90+.2*np.modf(i*37.7)[0]) for c in rgb],m)
def tracks(h,X,Z,ways,wide,x0,z0):
 m=np.zeros(h.shape,np.float32)
 for w in ways:
  p=np.array(w,np.float64);t=np.arange(len(p));q=np.linspace(0,len(p)-1,40*len(p));x=np.interp(q,t,p[:,0]);z=np.interp(q,t,p[:,1]);x=np.convolve(np.pad(x,20,'edge'),np.ones(41)/41,'valid');z=np.convolve(np.pad(z,20,'edge'),np.ones(41)/41,'valid')
  cv2.polylines(m,[np.stack([(x-x0)*16,(z-z0)*16],1).astype(np.int32)],False,1.,max(1,int(wide)),cv2.LINE_AA,4)
 return cv2.GaussianBlur(m,(0,0),.7)
def tree(kinds,seed):
 # kinds: share, height from and to, colour, 0 pointed or 1 round, fatness from and to.
 def make(x,z,u,w,r):
  n=len(x);k=r.choice(len(kinds),n,p=np.array([q[0] for q in kinds])/sum(q[0] for q in kinds));P=np.array([[*q[1],*q[2],q[3],*q[4]] for q in kinds],np.float64)[k];g=.68+.62*r.random(n);b=1+.28*(r.random(n)-.5)
  return np.column_stack([x,z,P[:,0]+(P[:,1]-P[:,0])*r.random(n),P[:,2]*g*b,P[:,3]*g,P[:,4]*g,P[:,5],P[:,6]+(P[:,7]-P[:,6])*r.random(n)])
 return make
def strip(f,C,trees,W,H,az,el,far,suns,bump=.22,homes=(),paint=None,step=.5):
 h=f.h;sun=[shaded(h,1.,s,260.,.06) for s in suns];sky=open_sky(h,1.,120.,10);v=View(f,W,H,az,el,far,step);p=v.pick;r=np.random.default_rng(3);on=v.D>0
 g0,g1=p(f.g[...,0]),p(f.g[...,1]);n=cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),.8)*2.2-.6;n2=cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),2.2)*4-1.5;ao=.5+.5*np.clip((p(sky)-.35)/.55,0,1);tone=ao*(.80+.24*n+.16*n2)
 for c in range(3):v.A[...,c]=np.where(on,np.clip(p(C[...,c]),0,1)*tone,0)
 v.A[...,3]=on;v.S[...,0]=np.where(on,p(sun[0]),1);v.S[...,1]=np.where(on,p(sun[1]),1);v.facing(-g0+bump*(n-.5),np.ones_like(g0),-g1+bump*(n2-.5))
 if paint:paint(v)
 for q in sorted(homes,key=lambda q:-math.hypot(q[0],q[1])):house(v,f,*q)
 t=np.concatenate(trees);t=t[np.argsort(-np.hypot(t[:,0],t[:,1]))];print(len(t),'trees');v.A=np.ascontiguousarray(v.A);crowns(v.A,v.F,v.S,v.D,t[t[:,6]>.5],v.a0,v.a1,v.e0,v.e1,sun[0],sun[1],h,f.x0,f.z0,1.);stand(v.A,v.F,v.S,v.D,t[t[:,6]<.5],v.a0,v.a1,v.e0,v.e1,suns[0],suns[1],sun[0],sun[1],h,f.x0,f.z0,1.,0);return v
def house(v,f,x,z,yaw,w,d,tall,rise,wall,roof,rows=1):
 # Two walls, a gable and a roof are all that one sees of a house from here, and the windows.
 y=min(f.at(x+a,z+b) for a in (-w/2,w/2) for b in (-d/2,d/2));c,s=math.cos(yaw),math.sin(yaw);D=math.hypot(x,z)
 P=lambda a,b,e:(x+a*c+b*s,y+e,z-a*s+b*c)
 def at(p):q=math.hypot(p[0],p[2]);return ((math.atan2(p[0],-p[2])-v.a0)/(v.a1-v.a0)*v.W,((p[1]-EYE)/q-v.e0)/(v.e1-v.e0)*v.H)
 m=at(P(0,0,tall))
 if not(6<m[0]<v.W-6 and 2<m[1]<v.H-4):return
 b=v.D[int(m[1]),int(m[0])]
 if 0<b<D-5:return
 def side(ps,n,rgb,lit=1.):
  mid=ps[0];
  if n[0]*mid[0]+n[1]*(mid[1]-EYE)+n[2]*mid[2]>=0:return
  q=np.array([[int(round(e*16)) for e in at(p)] for p in ps],np.int32)[None];a=math.atan2(x,-z);l=math.sqrt(sum(e*e for e in n))
  cv2.fillPoly(v.A,q,(*rgb,1.),cv2.LINE_AA,4);F=v.F.copy() if False else v.F;cv2.fillPoly(F,q,((n[0]*math.cos(a)+n[2]*math.sin(a))/l,n[1]/l),8,4);cv2.fillPoly(v.S,q,(lit,lit),8,4);cv2.fillPoly(v.D,q,D,8,4)
 n=lambda a,b,e:(a*c+b*s,e,-a*s+b*c);h=w/2;g=d/2
 for sg in (-1,1):
  side([P(-h,sg*g,-1.5),P(h,sg*g,-1.5),P(h,sg*g,tall),P(-h,sg*g,tall)],n(0,sg,0),wall)
  k=max(2,int(w/3.2))
  for j in range(rows):
   for i in range(k):
    if (i*7+j*3+int(x))%6==0:continue
    u=-h+(i+.5)*w/k;e=.9+j*2.8;side([P(u-.5,sg*(g+.03),e),P(u+.5,sg*(g+.03),e),P(u+.5,sg*(g+.03),e+1.4),P(u-.5,sg*(g+.03),e+1.4)],n(0,sg,0),(.035,.04,.045))
  side([P(sg*h,-g,-1.5),P(sg*h,g,-1.5),P(sg*h,g,tall),P(sg*h,0,tall+rise),P(sg*h,-g,tall)],n(sg,0,0),wall)
 o=.4
 for sg in (-1,1):side([P(-h-o,sg*(g+o),tall-.25),P(h+o,sg*(g+o),tall-.25),P(h+o,0,tall+rise),P(-h-o,0,tall+rise)],n(0,sg*rise,g),roof)
OAK=[(.55,(9,15),(.046,.074,.020),1,(.42,.56)),(.25,(8,13),(.066,.096,.025),1,(.40,.52)),(.14,(10,17),(.036,.058,.018),1,(.34,.46)),(.06,(9,15),(.022,.034,.017),0,(.18,.24))]
HEDGE=[(.8,(1.7,3.4),(.048,.074,.021),1,(.55,.95)),(.2,(2.6,5.5),(.060,.088,.026),1,(.45,.6))]

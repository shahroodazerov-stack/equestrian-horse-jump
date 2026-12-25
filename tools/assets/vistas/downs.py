# The South Downs from the Weald: a steep green wall with dry valleys in it, sheep walks, beech
# woods hanging at the foot, corn below, and a horse that the village cut into the chalk.
from hills import *

SUNS=[sunward(-104,50),sunward(277,13)]
AIR=3.2
POWER=(1.5,.45)
MESH=[(200,26),(130,7)]
AT=(26.76,790.,70.)
def press(d):return d
# A line that swells and thins: along, up, how wide.
HORSE=[[(-.40,.33,.15),(-.30,.35,.235),(-.16,.318,.215),(0,.30,.205),(.14,.315,.23),(.255,.348,.215),(.335,.415,.16),(.405,.495,.122),(.468,.567,.104),(.525,.588,.098),(.585,.552,.074),(.65,.503,.053),(.683,.479,.044)],
 [(.486,.61,.036),(.497,.668,.024),(.50,.702,.005)],[(.52,.61,.034),(.545,.66,.022),(.558,.688,.005)],[(-.43,.385,.05),(-.52,.44,.058),(-.63,.447,.062),(-.74,.402,.05),(-.85,.335,.010)],
 [(.25,.285,.12),(.355,.232,.070),(.445,.212,.047),(.53,.175,.035),(.598,.130,.031),(.634,.108,.041)],[(-.345,.30,.19),(-.405,.205,.108),(-.47,.135,.06),(-.553,.103,.044),(-.622,.034,.035),(-.678,-.028,.031),(-.712,-.044,.041)]]
FAR=[[(.16,.24,.10),(.255,.165,.064),(.335,.125,.046),(.345,.055,.034),(.300,-.005,.031),(.262,-.020,.040)],[(-.24,.235,.12),(-.225,.165,.092),(-.165,.105,.056),(-.150,.035,.040),(-.085,-.025,.033),(-.045,-.040,.041)]]
def stroke(img,s,k,ox,oy,fat=0.,col=1.):
 p=np.array(s);n=len(p);t=np.linspace(0,n-1,n*14);q=np.zeros((len(t),3))
 for i,u in enumerate(t):
  a=min(n-2,int(u));w=u-a;P=[p[max(0,min(n-1,a+e))] for e in (-1,0,1,2)];q[i]=.5*(2*P[1]+(P[2]-P[0])*w+(2*P[0]-5*P[1]+4*P[2]-P[3])*w*w+(3*P[1]-P[0]-3*P[2]+P[3])*w**3)
 for a in q:cv2.circle(img,(int((ox+a[0]*k)*16),int((oy+a[1]*k)*16)),max(1,int((a[2]/2+fat)*k*16)),col,-1,cv2.LINE_AA,4)
def cut(v):
 # Drawn as it is seen from the ring, as the people did who stood below with a flag and shouted.
 a,D,y=AT;k=5;az=v.a0;ac=(v.a1-v.a0)/v.W;up=(v.e1-v.e0)/v.H;cx=(math.radians(a)-v.a0)/ac;cy=((y-EYE)/D-v.e0)/up;px=112/D/ac;py=88/D/up;R=2048;m=np.zeros((900,R),np.float32);g=np.zeros_like(m)
 for s in FAR:stroke(m,s,1000,1024,170)
 for s in HORSE:stroke(g,s,1000,1024,170,.017)
 m*=1-g;b=np.zeros_like(m)
 for s in HORSE:stroke(b,s,1000,1024,170)
 m=np.maximum(m,b);cv2.circle(m,(int(1024+540),int(170+592)),11,0.,-1,cv2.LINE_AA)
 X,Y=np.meshgrid(np.arange(v.W),np.arange(v.H));n1=noise_map(X.astype(np.float64),Y.astype(np.float64),.11,3,71);n2=noise_map(X.astype(np.float64),Y.astype(np.float64),.45,2,72)
 # The turf creeps in from the edges and the rain takes chalk down the slope.
 u=((X-cx)/px*1000+1024+16*(n1-.5)+7*(n2-.5)).astype(np.float32);w=(((Y-cy)/py+.30)*1000+170+18*(n1-.5)+9*(n2-.5)).astype(np.float32)
 M=cv2.remap(m,u,w,cv2.INTER_AREA if False else cv2.INTER_LINEAR);M=cv2.GaussianBlur(M,(0,0),.7);on=v.D>0;wash=np.zeros_like(M)
 for i in range(1,26):wash=np.maximum(wash,np.roll(M,-i,0)*(1-i/26.))
 wash=wash*(1-M)*np.clip((n1-.42)*2.2,0,1)*.34;rim=np.clip(cv2.GaussianBlur(M,(0,0),2.4)*2,0,1)*(1-M);bare=np.clip((n2-.60)*4,0,1)*np.clip((n1-.45)*3,0,1)*.6
 for i,(c,e,t) in enumerate(zip((.60,.59,.53),(.30,.29,.22),(.060,.085,.028))):
  A=v.A[...,i];A+=(e-A)*wash*on;A+=(t-A)*rim*.55*on;A+=(c*(.84+.22*n2)-A)*M*(1-.55*bare)*on
 v.F[...,1]=v.F[...,1]*(1-.25*rim);return M
def ground(X,Z):
 d=np.hypot(X,Z);a=np.arctan2(X,-Z);s=a*760.;n=lambda k,o,q:noise_map(s,d,k,o,q)
 combe=np.maximum(0,noise_map(s,d*.35,.0052,2,41)-.50)*2.;combe*=1-np.exp(-((s-355)/190)**2);foot=590+30*(n(.004,2,42)-.5)*2+250*combe;top=86+40*(n(.0036,2,43)-.5)*2+42*np.exp(-((s-372)/200)**2)-34*np.exp(-((s+610)/150)**2)
 t=np.clip((d-foot)/(262-40*combe),0,1);h=top*(t*t*(3-2*t))**.92+3.2*(n(.022,3,44)-.5)+1.0*(n(.09,3,45)-.5);h-=np.maximum(0,d-foot-300)*.10;h=h*fade(63,52,np.abs(np.degrees(a)))+1;return np.where(d>540,h*fade(545,600,d),-2).astype(np.float32),s,d
def main(name,shrink=1):
 W=4096//shrink;x0,x1,z0,z1=-1020,1020,-1010,-250;X,Z=grid(x0,x1,z0,z1);h,s,d=ground(X,Z);f=Field(h,x0,z0,1.);st=np.hypot(f.g[...,0],f.g[...,1]);n1=noise_map(X,Z,.012,4,51);n2=noise_map(X,Z,.05,3,52);n3=noise_map(X,Z,.25,2,53)
 C=np.zeros((*h.shape,3),np.float32);over(C,(.098+.045*(n1-.5)+.03*(n3-.5),.132+.035*(n1-.5)+.03*(n3-.5),.040+.012*n2),1.)
 # Old turf is thin on the brow and full of flowers, green where water lingers.
 dry=fade(.45,.75,n1)*fade(40,85,h);over(C,(.158,.158,.070),.6*dry);over(C,(.070,.112,.034),.55*fade(.5,.3,n1))
 # Sheep and cattle always walk level: small steps in the turf, one over the other.
 step=fade(.55,.95,np.abs(np.sin((h+7*n1+2.4*n2)*(1.15+.5*n1))))*fade(.34,.55,st)*fade(.35,.6,n2+.3*(n1-.5));over(C,(.175,.165,.105),.26*step);over(C,(.060,.085,.028),.24*fade(.55,.95,np.abs(np.cos((h+7*n1+2.4*n2)*(1.15+.5*n1))))*fade(.34,.55,st)*fade(.35,.6,n2))
 i,e,u,v=fields(X,Z,120,74,14,61);low=fade(44,26,h+16*(n1-.5));crops(C,i,u,v,[(.26,(.088,.128,.036),-.35,21),(.16,(.205,.190,.085),-.30,24),(.14,(.200,.190,.088),.16,6),(.05,(.30,.285,.235),.05,5),(.05,(.30,.27,.035),-.3,24),(.34,(.080,.124,.034),0.,9)],61,low)
 ways=[[(150,-560),(230,-640),(210,-700),(120,-742),(20,-790),(-60,-850)],[(-420,-560),(-470,-640),(-560,-690),(-600,-760)],[(560,-520),(640,-580),(610,-650),(690,-700)]];tr=tracks(h,X,Z,ways,2,x0,z0);over(C,(.46,.445,.385),np.clip(tr*1.3,0,.85))
 pit=np.exp(-(((s+330)/26)**2+((d-690)/20)**2)**2);h=h-9*pit;f=Field(blur(h,.7),x0,z0,1.);over(C,(.52,.50,.43),np.clip(pit*1.4-.35*n2,0,1))
 gap=np.exp(-(((s-355)/125)**2+((h-70)/60)**2)**2)
 # Beech woods hang where it is too steep to plough. Thorn and gorse creep up from them.
 wood=np.clip((n1*.62+n2*.30+.30*np.exp(-((h-24)/20)**2)-.66)/.05,0,1)*(h>4)*(h<82)*(1-np.clip(gap*3,0,1));ring=np.exp(-(((s+215)/24)**2+((d-868)/22)**2)**3)
 share=np.clip(wood*.9+ring*.95,0,1);over(C,(.022,.034,.012),np.clip(blur(share.astype(np.float32),2.),0,1)*.8);thorn=np.clip((n2-.56)/.08,0,1)*fade(.55,.42,n1)*fade(78,40,h)*.30*(1-np.clip(gap*2.5,0,1))
 T=[grow(f,share.astype(np.float32),(x0+5,x1-5,z0+5,z1-5),5.2,tree(OAK,1),5),grow(f,thorn.astype(np.float32),(x0+5,x1-5,z0+5,z1-5),2.6,tree([(1.,(1.4,3.2),(.040,.055,.020),1,(.5,.8))],1),6),
  grow(f,(e*low*.93*(tr<.1)).astype(np.float32),(x0+5,x1-5,z0+5,z1-5),1.15,tree(HEDGE,1),7),grow(f,(e*low*.05).astype(np.float32),(x0+5,x1-5,z0+5,z1-5),1.3,tree(OAK,1),8)]
 B=(.36,.17,.11);R=(.26,.105,.06);F=(.40,.385,.34);homes=[(-205,-590,.3,16,8,5.6,4,F,R,2),(-188,-598,1.8,20,8,4,4.4,(.10,.085,.07),R),(420,-568,-.2,14,8,5.6,4,B,R,2),(440,-574,1.3,22,9,3.6,4.6,(.12,.10,.08),R),(-560,-560,.6,24,10,3.6,5,(.11,.09,.075),R)]
 a=strip(f,C,T,W,416//shrink,(-59,59),(-.004,.158),(545,1010),SUNS,.24,homes,cut);print('high',h.max(),'at the horse',f.at(356,-706))
 return [a,vale(W,shrink)]
def vale(W,shrink,seed=81,suns=None):
 # The low land in between: small fields, thick hedges, an oak wherever a hedge turns.
 x0,x1,z0,z1=-560,560,-575,-250;X,Z=grid(x0,x1,z0,z1);d=np.hypot(X,Z);n1=noise_map(X,Z,.011,4,seed);n2=noise_map(X,Z,.055,3,seed+1);h=(fade(300,345,d)*(2.5+13*fade(.3,.75,n1)*fade(330,470,d)+1.5*(n2-.5))-1.2).astype(np.float32);h[d>570]=-3;f=Field(h,x0,z0,1.)
 C=np.zeros((*h.shape,3),np.float32);over(C,(.088+.03*n1,.130+.02*n1,.036),1.);i,e,u,v=fields(X,Z,88,52,-9,seed+3);crops(C,i,u,v,[(.22,(.092,.135,.036),-.35,20),(.15,(.200,.185,.080),-.30,22),(.17,(.205,.195,.088),.18,5.5),(.46,(.078,.122,.032),0.,9)],seed)
 wood=(np.clip((n1-.66)/.03,0,1)*(h>0)).astype(np.float32);box=(x0+4,x1-4,z0+4,z1-4);b=(e*(h>0)).astype(np.float32);S=SUNS if suns is None else suns
 T=[grow(f,wood*.9,box,5.,tree(OAK,1),15),grow(f,b*.95,box,1.1,tree(HEDGE,1),17),grow(f,b*.075,box,1.4,tree(OAK,1),18)];over(C,(.022,.034,.012),blur(wood,2.)*.8);return strip(f,C,T,W,112//shrink,(-59,59),(-.006,.040),(300,575),S,.2,step=.35)

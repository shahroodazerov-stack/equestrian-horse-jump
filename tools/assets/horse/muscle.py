"""python3 muscle.py [OUT] [size]
The forms under the skin, painted from the finished body.
form.webp: the horse at rest. Slope along the hair, slope across it, hollow to ridge.
work.webp: the same horse with every muscle as hard as it gets, and in the third channel a second pattern of colour. The game goes from one to
the other, each muscle for itself (web/horse/muscles.ts, tense_ in web/hide.ts).

The sculpt has its muscles, but a real coat shows them more plainly than an
evenly lit surface does. First its own forms are carried further, then what
it leaves out is laid on top. Since slice 18 that comes from photographs of living
horses (photo.py), wherever one of them saw the skin: neck, shoulder, trunk, quarter
and leg from the side. The lines and bellies below, drawn after plates of the
superficial muscles, are left for what no photograph shows, the breast from ahead, the
thigh from behind and the inside of the legs, and for a muscle at work."""
import os,sys,numpy as np,igl,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound,flesh,photo,mean
from bound import unit
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
LIGHT=1.7     # how much of the light of the photograph goes into the third channel, from hollow to ridge
RANGE=.62     # steepest slope the picture can hold; web/hide.ts multiplies by it
# Line, height and width in millimetres at its start and end. Below zero is a
# groove. lip raises the left bank of the line, as where one belly lies over
# the next; a negative lip raises the right one.
LINES=[
 # the spine of the shoulder blade, and the point of the hip with the hollow behind it
 ([(.355,1.525),(.43,1.475),(.51,1.405),(.585,1.325),(.645,1.245)],1.6,16,.6,15,0),
 ([(-.418,1.560),(-.428,1.515),(-.436,1.462),(-.448,1.415)],3.4,30,1.6,26,0),
 # jugular groove
 ([(1.005,1.775),(.955,1.665),(.905,1.555),(.865,1.45),(.828,1.35)],-1.0,17,-1.6,18,.3),
 # stifle: the ends of the thigh muscles over the knee-cap and its ligaments
 ([(-.545,1.105),(-.515,1.055),(-.492,1.00)],-2.0,12,-2.2,10,0),
 ([(-.515,1.00),(-.525,.95),(-.545,.90)],2.0,9,1.4,8,0),
 ([(-.545,1.00),(-.560,.945),(-.580,.895)],-1.8,9,-1.4,8,0),
 # tendons behind the cannon bones
 ([(.612,.475),(.609,.39),(.606,.31),(.602,.235)],-2.2,6.5,-1.8,6,.3),
 ([(.590,.465),(.587,.38),(.584,.30),(.583,.235)],-1.5,5.5,-1.3,5,.3),
 ([(-.812,.485),(-.812,.39),(-.806,.30),(-.795,.235)],-2.2,7,-1.8,6,.3),
 ([(-.840,.475),(-.840,.38),(-.835,.30),(-.827,.235)],-1.5,5.5,-1.3,5,.3),
 # the edge of the ribs, the hollow of the flank and the fold to the stifle
 ([(.19,1.075),(.06,1.075),(-.08,1.105),(-.20,1.155),(-.295,1.225),(-.355,1.315)],1.0,26,2.4,20,0),
 ([(-.315,1.485),(-.375,1.43),(-.405,1.36),(-.418,1.285)],-2.6,34,-2.2,26,0),
 ([(-.405,1.215),(-.433,1.145),(-.452,1.08),(-.468,1.02)],1.3,18,1.6,14,0),
 ([(.35,1.13),(.37,1.075),(.40,1.035)],-1.8,12,-2.0,10,0),
]
# The last ribs run back and down. Fainter towards the front, where the latissimus covers them.
for i in range(9):
    a=-.262+.0575*i;g=(1-abs(i-2.6)/8.5);top=1.455-.006*i;foot=1.185-.013*i
    LINES.append(([(a+.030,top),(a+.008,top-.085),(a-.020,(top+foot)/2-.02),(a-.045,foot)],.5*g,15,1.75*g,13,0))
# Veins of a fit, warm horse, thickest first.
VEINS=[
 ([(.405,1.085),(.32,1.045),(.23,1.030),(.13,1.030),(.02,1.048),(-.08,1.082),(-.15,1.118)],2.6,5.2,1.1,3.6),
 ([(.23,1.030),(.205,1.085),(.15,1.125),(.105,1.180),(.075,1.245)],1.4,3.6,.5,2.8),
 ([(.02,1.048),(-.015,1.110),(-.07,1.150),(-.095,1.210)],1.3,3.4,.5,2.8),
 ([(.32,1.045),(.300,1.105),(.255,1.150),(.235,1.215)],1.2,3.3,.4,2.7),
 ([(.725,1.215),(.690,1.165),(.672,1.105),(.655,1.040),(.640,.965)],1.9,4.6,1.2,3.6),
 ([(.655,1.040),(.615,1.075),(.575,1.085),(.530,1.075)],1.1,3.3,.4,2.6),
 ([(.690,1.165),(.735,1.135),(.765,1.090)],1.0,3.2,.4,2.6),
 ([(.575,1.085),(.560,1.130),(.520,1.165),(.505,1.215)],.9,3.0,.35,2.5),
 ([(.800,1.330),(.765,1.275),(.735,1.245)],1.4,4.2,1.1,3.6),
 ([(-.430,1.170),(-.390,1.205),(-.335,1.215),(-.285,1.250),(-.270,1.305)],1.3,3.6,.45,2.7),
 ([(-.390,1.205),(-.375,1.250),(-.345,1.290)],.9,3.0,.35,2.5),
 ([(-.705,.990),(-.665,.930),(-.660,.870),(-.690,.800),(-.735,.735),(-.790,.660)],1.0,3.2,1.5,3.6),
 ([(-.660,.870),(-.625,.835),(-.605,.880)],.8,2.8,.35,2.4),
 ([(.560,.905),(.585,.840),(.592,.770),(.612,.700),(.622,.650)],1.0,3.0,.9,2.8),
 ([(.960,1.845),(.930,1.795),(.890,1.760),(.862,1.705)],.9,3.2,.35,2.6),
 ([(.848,1.660),(.810,1.640),(.785,1.590),(.742,1.565)],.8,3.0,.35,2.5),
 # the vein of the face: from the notch of the jaw up along the chewing muscle, over the
 # end of the crest to the corner of the eye, with branches to the nose and the lip
 ([(1.205,1.585),(1.228,1.640),(1.262,1.690),(1.290,1.735),(1.306,1.790)],2.2,4.4,1.2,3.0),
 ([(1.272,1.703),(1.312,1.672),(1.345,1.622),(1.372,1.580)],1.5,3.4,.6,2.6),
 ([(1.255,1.680),(1.282,1.628),(1.300,1.585),(1.325,1.552)],1.4,3.4,.5,2.6),
 ([(1.290,1.735),(1.322,1.728),(1.350,1.702)],1.0,2.9,.4,2.4)]
# The head is bone under thin skin: the bone over the eye and the arch behind it. The crest of the cheek and the
# edge of the chewing muscle are in flesh.py. There were eleven lines here, seven of them side by side between eye and
# nostril, and two strangers said that the horse melts.
HEAD=[
 ([(1.222,1.868),(1.236,1.890),(1.262,1.901),(1.287,1.888),(1.302,1.862)],.8,12,.6,11,0),
 ([(1.150,1.962),(1.185,1.937),(1.217,1.906)],1.5,14,1.2,11,0),
 ([(1.262,1.655),(1.285,1.600),(1.308,1.548)],-.7,15,-.5,12,.3),
]
# On a dry head every one of them shows, as a soft swelling and never as a cord.
LINES+=[(l,1.35*a,1.15*w,1.35*b,1.15*v,q) for l,a,w,b,v,q in HEAD]
# THE MUSCLES THEMSELVES, each as the line its belly follows with half a width at every point.
# Every place on the skin belongs to the muscle whose line is nearest, measured in widths, and
# between two of them lies a groove: bellies that fill the space and press against each other, as
# on a flayed horse, instead of strokes drawn on an egg. Points are ahead and up on the side of the
# standing horse; from "back" and "front" they are out from the middle and up.
# name, seen from, line, half widths, height in mm at rest and when it works, fibres 0 to 1
MUSCLES=[
 ('gluteus medius','side',[(-.36,1.535),(-.47,1.525),(-.60,1.485),(-.70,1.41),(-.745,1.335)],[.050,.095,.120,.085,.045],2.4,5.6,1),
 ('tensor fasciae latae','side',[(-.470,1.425),(-.500,1.32),(-.535,1.20),(-.560,1.09),(-.555,1.01)],[.036,.054,.058,.046,.026],2.4,6.0,.5),
 ('biceps femoris, before','side',[(-.775,1.485),(-.800,1.38),(-.785,1.26),(-.725,1.14),(-.650,1.045),(-.585,.975)],[.040,.062,.074,.070,.056,.034],3.0,7.5,1),
 ('biceps femoris, behind','side',[(-.850,1.40),(-.875,1.29),(-.862,1.17),(-.805,1.055),(-.735,.955),(-.680,.885)],[.030,.043,.048,.046,.038,.026],3.4,8.0,.9),
 ('semitendinosus','back',[(-.115,1.485),(-.158,1.385),(-.178,1.26),(-.178,1.13),(-.160,1.01),(-.150,.90),(-.146,.80)],[.034,.046,.050,.046,.038,.028,.018],4.2,9.0,1),
 ('semimembranosus','back',[(-.062,1.340),(-.082,1.24),(-.090,1.13),(-.092,1.03),(-.098,.94)],[.036,.044,.046,.042,.030],3.2,7.0,.6),
 # gaskin
 ('long extensor','side',[(-.585,.925),(-.640,.835),(-.705,.74),(-.765,.645)],[.026,.038,.030,.016],2.6,5.0,.4),
 ('lateral extensor','side',[(-.655,.900),(-.705,.815),(-.760,.72),(-.800,.64)],[.018,.024,.019,.011],2.0,4.0,0),
 ('deep flexor','side',[(-.715,.885),(-.765,.79),(-.808,.70),(-.835,.63)],[.018,.024,.019,.012],2.0,4.0,0),
 ('gastrocnemius','side',[(-.775,.905),(-.815,.82),(-.850,.73),(-.880,.63)],[.026,.025,.017,.010],2.2,5.0,0),
 # shoulder and arm
 ('supraspinatus','side',[(.475,1.605),(.575,1.505),(.670,1.40),(.745,1.31),(.785,1.25)],[.026,.036,.040,.038,.026],2.0,4.8,.6),
 ('infraspinatus','side',[(.405,1.545),(.500,1.455),(.590,1.355),(.665,1.265)],[.030,.046,.044,.028],2.0,4.6,.6),
 ('deltoid','side',[(.470,1.370),(.545,1.295),(.615,1.215),(.650,1.155)],[.022,.032,.030,.020],1.8,4.4,.5),
 ('triceps, long head','side',[(.375,1.400),(.405,1.300),(.430,1.200),(.450,1.110),(.450,1.055)],[.048,.072,.074,.056,.032],3.6,8.5,1),
 ('triceps, outer head','side',[(.655,1.190),(.590,1.170),(.520,1.125),(.465,1.065)],[.024,.040,.040,.024],1.8,3.6,.6),
 ('brachialis','side',[(.700,1.180),(.672,1.115),(.645,1.045)],[.018,.024,.020],.9,1.8,0),
 ('biceps and brachiocephalic end','side',[(.795,1.260),(.770,1.170),(.725,1.090),(.680,1.030)],[.030,.042,.038,.024],1.8,4.0,.3),
 ('latissimus','side',[(.10,1.36),(.22,1.27),(.31,1.18)],[.070,.075,.045],.8,2.0,.4),
 # neck
 ('brachiocephalic','side',[(1.030,1.880),(.965,1.745),(.900,1.590),(.845,1.440),(.805,1.310)],[.028,.042,.048,.046,.034],1.9,4.4,.4),
 ('sternocephalic','front',[(-.075,1.700),(-.075,1.580),(-.070,1.460),(-.060,1.340)],[.024,.030,.032,.026],1.3,3.0,.3),
 ('splenius','side',[(1.020,1.985),(.905,1.880),(.780,1.770),(.660,1.670),(.560,1.590)],[.038,.066,.078,.066,.038],1.7,4.6,.8),
 ('rhomboid','side',[(.930,2.000),(.800,1.905),(.660,1.800),(.520,1.695)],[.028,.036,.036,.026],1.2,2.6,.3),
 ('neck part of the serratus','side',[(.830,1.640),(.755,1.565),(.690,1.480)],[.034,.046,.034],1.4,3.4,.7),
 # breast, from ahead
 ('descending pectoral','front',[(-.050,1.300),(-.075,1.200),(-.100,1.090),(-.130,1.000)],[.040,.064,.062,.040],2.4,5.5,.4),
 # forearm
 ('radial extensor','side',[(.652,1.020),(.655,.900),(.650,.780),(.640,.660)],[.024,.029,.022,.012],2.4,4.4,.2),
 ('common extensor','side',[(.612,1.010),(.614,.890),(.618,.770),(.620,.660)],[.014,.017,.013,.008],1.8,3.0,0),
 ('outer ulnar','side',[(.568,.995),(.572,.880),(.582,.770),(.592,.660)],[.018,.021,.016,.009],1.8,3.2,0),
 ('ulnar flexor','side',[(.515,.975),(.530,.870),(.550,.760),(.568,.660)],[.022,.022,.016,.009],1.8,3.2,0)]
# These have firm edges of their own since flesh.py. What is left of the even grooves between them is a hint at rest and a little more at work.
TILED={'deltoid':.35,'triceps, long head':.40,'triceps, outer head':.30,'brachialis':.2,'biceps and brachiocephalic end':.35,'supraspinatus':.7,'infraspinatus':.6,'descending pectoral':.40,'radial extensor':.30,'common extensor':.25,'outer ulnar':.25,'ulnar flexor':.30,
 'biceps femoris, before':.45,'biceps femoris, behind':.40,'long extensor':.35,'lateral extensor':.30,'deep flexor':.25,'gastrocnemius':.30,'tensor fasciae latae':.55}
MUSCLES=[(n,e,l,w,r*TILED.get(n,1),h*(.35+.65*TILED.get(n,1)),f) for n,e,l,w,r,h,f in MUSCLES]
# Two bellies of one muscle under one sheet: the furrow between them is only guessed at. Deep, it was a black slot in the thigh.
TWINS=[i for i,m in enumerate(MUSCLES) if m[0].startswith('biceps femoris')]
# What rises or sinks as a whole: middle, half axes, turn, height in millimetres.
BELLIES=[((-.372,1.425),(.040,.085),-12,-5.0),((-.700,1.335),(.045,.045),0,2.0),((-.905,1.375),(.040,.060),10,2.4),
 ((.405,1.02),(.030,.035),0,1.6),((.785,1.265),(.030,.040),0,2.0),((.90,1.86),(.16,.045),44,.6),
 # the hollow over the eye, and the chewing muscle
 ((1.212,1.927),(.020,.033),-38,-7.0),((1.115,1.775),(.062,.105),-20,1.8)]
def crinkle(X,N,T,B):
    """Small folds and lumps of the skin a finger's width apart, as slopes along
    and across the hair. Only behind the elbow and in the fold of the flank: all over the horse they were
    clouds of light and shade a hand wide, as on suede."""
    x,y=X[:,0],X[:,1];at=lambda c,r:np.exp(-((x-c[0])/r[0])**2-((y-c[1])/r[1])**2)
    much=.45*at((.37,1.06),(.06,.08))+.22*at((-.42,1.10),(.05,.09))
    much*=ease(.50,.80,y)*(1-ease(1.0,1.10,x+.2*(y-1.8))*(y>1.4));much*=.62+.55*wander(X,51,13.);sx=np.zeros(len(X));sy=np.zeros(len(X));r=np.random.default_rng(23)
    # Folds run mostly across the hair, bent by slower waves, with sharp floors and round backs.
    for wave,h,stretch,n in ((.030,.50,.55,7),(.017,.30,.65,8),(.0095,.13,.9,8)):
        bend=.011*np.stack([wander(X,60+i+int(wave*1e4),2*np.pi/(wave*3.2)) for i in range(3)],1);H=0;dirs=[]
        def field(P):
            o=np.zeros(len(P));q=np.random.default_rng(int(wave*1e5))
            for _ in range(n):k=q.normal(size=3)*[1,stretch,1];k*=2*np.pi/wave*q.uniform(.7,1.35)/np.linalg.norm(k);o+=np.sin(P@k+q.random()*6.3)
            return -np.abs(o/np.sqrt(n/2))**.8
        e=.0009;sx+=h*1e-3*(field(X+bend+T*e)-field(X+bend-T*e))/(2*e);sy+=h*1e-3*(field(X+bend+B*e)-field(X+bend-B*e))/(2*e)
    return np.clip(sx*much,-.22,.22),np.clip(sy*much,-.22,.22)
def wander(x,seed,scale):
    r=np.random.default_rng(seed);o=0
    for _ in range(6):k=r.normal(size=x.shape[1]);k*=scale*r.uniform(.6,1.7)/np.linalg.norm(k);o=o+np.sin(x@k+r.random()*6.3)
    return o/2.45
def curve(pts,step=.0015):
    p=np.asarray(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(p)-2):
        a,b,c,d=p[i-1:i+3];t=np.linspace(0,1,40,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o=np.vstack(o+[p[-2:-1]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];u=np.linspace(0,s[-1],max(8,int(s[-1]/step)));return np.stack([np.interp(u,s,o[:,k]) for k in (0,1)],1),u/s[-1]
class Forms:
    def __init__(s,b):
        import trimesh
        s.b=b;h=b.half;p=b.p[:h];f=b.left;s.ray=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(p,f,process=False))
        # Smooth the body at three scales. What a smooth body loses is its muscles.
        L=-igl.cotmatrix(p,f);M=igl.massmatrix(p,f,igl.MASSMATRIX_TYPE_VORONOI);n=b.n[:h];s.dn=np.zeros_like(n);s.cavity=np.zeros(h)
        rim=abs(p[:,2])<1e-6
        for r,k,c in ((.014,.35,.35),(.030,.55,.5),(.060,.40,.4)):
            lu=splu((M+r*r/2*L).tocsc());m=lu.solve(M@n);m[rim,2]=0;m=unit(m);s.dn+=k*(n-m);q=lu.solve(M@p);s.cavity+=c*((p-q)*n).sum(1)/r
        x,y,z=p.T
        # The face, ears, joints and hooves were cut finely enough.
        s.much=(1-.75*ease(1.0,1.12,x+.25*(y-1.8))*(y>1.4))*(1-.7*ease(.66,.56,y))*(1-ease(.13,.10,y));s.dn*=s.much[:,None];s.cavity*=s.much
    def skin(s,l):
        """Depth of the outer skin on a line seen from the side."""
        o=np.c_[l,np.full(len(l),-2.)];loc,ray,_=s.ray.intersects_location(o,np.tile([0,0,1.],(len(l),1)),multiple_hits=False);z=np.full(len(l),np.nan);z[ray]=loc[:,2];k=np.isfinite(z);return np.interp(np.arange(len(l)),np.where(k)[0],z[k])
    def rows(s,X):
        """Everything that does not change while the height is felt out around X."""
        s.known=[]
        tree=cKDTree(X)
        for lines,vein in ((LINES,False),(VEINS,True)):
            for i,q in enumerate(lines):
                l,u=curve(q[0]);amp=.0016 if vein else .0035
                l=l+amp*np.stack([wander(np.c_[l,l[:,:1]],7+i,90. if vein else 38.),wander(np.c_[l,l[:,:1]],70+i,90. if vein else 38.)],1)
                P=np.c_[l,s.skin(l)];wide=max(q[2],q[4])*1e-3;near=np.unique(np.concatenate(tree.query_ball_point(P[::4],wide*3.4+.006))).astype(int)
                if len(near):s.known.append((vein,q,l,u,P,cKDTree(P),near,i))
    def height(s,X):
        o=np.zeros(len(X));v=np.zeros(len(X))
        for vein,q,l,u,P,tree,near,i in s.known:
            x=X[near];d,j=tree.query(x);a=P[np.maximum(j-1,0)];e=unit(P[np.minimum(j+1,len(P)-1)]-a);r=x-a;along=(r*e).sum(1);d=np.linalg.norm(r-e*along[:,None],axis=1)
            t=u[j];h=(q[1]+(q[3]-q[1])*t)*(.62e-3 if vein else 1e-3);w=(q[2]+(q[4]-q[2])*t)*1e-3
            # A side that the eye can tell apart: left of the line or right of it.
            sd=np.sign(e[:,0]*r[:,1]-e[:,1]*r[:,0]);past=np.maximum(0,np.maximum(-((x-P[0])@unit(P[3]-P[0])),(x-P[-1])@unit(P[-1]-P[-4])));d=np.hypot(d,past)
            z=d/w;fade=(ease(0,.16,t)*ease(1,.84,t) if not vein else ease(1.0,.80,t)*ease(0,.05,t))*(1+(.55 if vein else .4)*wander(np.c_[l[j],t],33+i,30. if vein else 14.))
            g=np.exp(-z*z*1.4)
            if vein:v[near]=np.maximum(v[near],h*fade*g)
            else:o[near]+=h*fade*(g-q[5]*.55*(sd*np.sign(q[5])>0)*np.exp(-((z-1.7)/.85)**2)*(1-np.exp(-z*z*3))*np.sign(q[5]))
        side=ease(.005,.05,-X[:,2])
        for (cx,cy),(rx,ry),turn,h in BELLIES:
            a=np.radians(turn);x,y=X[:,0]-cx,X[:,1]-cy;p_,q_=(np.cos(a)*x+np.sin(a)*y)/rx,(-np.sin(a)*x+np.cos(a)*y)/ry;r2=p_*p_+q_*q_;o+=h*1e-3*np.exp(-r2*.9)*side
        return o+v,v
    def bodies(s,X,N,work):
        """Height of the muscles over the skin and how it changes from place to place, at rest or at work."""
        best=np.full(len(X),-9.);next_=best.copy();g1=np.zeros_like(X);g2=g1.copy();H=np.zeros(len(X));side=np.zeros(len(X));reach=np.zeros_like(X);fibre=np.zeros(len(X));turn=np.zeros(len(X));whole=np.zeros(len(X));other=np.zeros(len(X));who=np.full(len(X),-1);whom=who.copy()
        soft=.30 if work else .36;steep=.86 if work else 1.05;deep_=.62 if work else .78  # a groove is a wide soft valley between two rounds: as narrow as it was the shoulder wore plates
        for i,(name,eye,line,wide,rest,hard,fan) in enumerate(MUSCLES):
            l,u=curve(line,.003);w=np.interp(u,np.r_[0,np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]/np.linalg.norm(np.diff(line,axis=0),axis=1).sum(),np.array(wide)*1.22)*np.minimum(1,.30+.70*np.minimum(ease(-.04,.20,u),ease(1.04,.82,u)))  # it ends in a sinew
            # The line lies on the skin that this eye sees. The bellies wander a little, as they do in life.
            l=l+.0025*np.stack([wander(l,200+i,25.),wander(l,260+i,25.)],1)
            if eye=='side':P=np.c_[l,s.skin(l)]
            else:
                way=1. if eye=='back' else -1.;o=np.c_[np.full(len(l),-3.*way),l[:,1],l[:,0]];loc,ray,_=s.ray.intersects_location(o,np.tile([way,0,0],(len(l),1)),multiple_hits=False);x=np.full(len(l),np.nan);x[ray]=loc[:,0];k=np.isfinite(x);x=np.interp(np.arange(len(l)),np.where(k)[0],x[k]);P=np.c_[x,l[:,1],l[:,0]]
            near=np.where((np.abs(X-P.mean(0))<np.ptp(P,0)/2+1.45*w.max()+.01).all(1))[0]
            if not len(near):continue
            d,j=cKDTree(P).query(X[near],workers=2);r=X[near]-P[j];w_=w[j];f=1-(d/w_)**2;grad=-2*r/(w_*w_)[:,None]
            # A muscle on the outside does not reach through to the inside of the limb.
            old=best[near];win=f>old;h=near[win];n_=near[~win]
            end=(ease(-.02,.26,u)*ease(1.02,.74,u))[j];next_[h]=old[win];other[h]=whole[h];whom[h]=who[h];who[h]=i;whole[h]=end[win];g2[h]=g1[h];best[h]=f[win];g1[h]=grad[win];H[h]=((rest+.66*(hard-rest) if work else rest)*1e-3*ease(-.05,.22,u[j])*ease(1.05,.80,u[j]))[win]
            t=unit(P[np.minimum(j+1,len(P)-1)]-P[np.maximum(j-1,0)]);across=unit(np.cross(N[near],t));side[h]=(r*across).sum(1)[win];reach[h]=across[win];fibre[h]=fan;turn[h]=(u[j]*7+i*3.1)[win]
            low=f[~win];up=low>next_[n_];next_[n_[up]]=low[up];whom[n_[up]]=i;g2[n_[up]]=grad[~win][up];other[n_[up]]=end[~win][up]
        next_=np.maximum(next_,-.25);on=best>0;g=best-next_;q=np.sqrt(g*g+soft*soft)-soft;dq=g/np.sqrt(g*g+soft*soft)
        # Where one of the two runs out into its sinew there is no groove any more: it ended there like a cut.
        mates=np.isin(who,TWINS)&np.isin(whom,TWINS);dip=deep_*np.minimum(whole,other)*np.where(mates,.42,1.);body=1-dip*np.exp(-q/steep);round_=np.sqrt(np.clip(best,1e-4,1)+.02);foot=ease(0,.80,best)
        dbody=dip*np.exp(-q/steep)/steep*dq;t=np.clip(best/.80,0,1);dfoot=6*t*(1-t)/.80
        open_=(next_>-.249)[:,None]
        h=H*body*round_*foot*on;dh=(H*on)[:,None]*((dbody*round_*foot)[:,None]*(g1-g2*open_)+(body*foot*.5/round_)[:,None]*g1+(body*round_*dfoot)[:,None]*g1)
        if work:
            # Bundles of fibres under thin skin, a finger's breadth apart and never even.
            a=2*np.pi/.021*side+2.1*wander(np.c_[turn,side*18],91,1.)+turn;b=2*np.pi/.034*side+1.9*wander(np.c_[turn,side*11],92,1.);deep=.00017*(1+.6*wander(np.c_[turn*.8,side*25],93,1.))*fibre*body*foot*on*ease(.05,.45,best)
            dh+=reach*(deep*(np.cos(a)*2*np.pi/.021*.45+np.cos(b)*2*np.pi/.034*.9))[:,None];h=h+deep*(.45*np.sin(a)+.9*np.sin(b))
        # Hollow or ridge, for the colour and the shade: deep only in the groove itself.
        hollow=on*foot*(1.30*body-.80)*np.clip(H/(.0065 if work else .0028),0,1.15)
        return h,dh,hollow
    def maps(s,at,X,N,T,B):
        """Slopes along and across the hair and the hollow or ridge at every point. at() carries a value of the vertices to X."""
        s.rows(X);outer=ease(.12,-.25,N[:,2]);d=at(s.dn);e=.0012;H=s.height(X)
        lift=lambda D:(s.height(X+D*e)[0]-s.height(X-D*e)[0])/(2*e)*outer
        c=crinkle(X,N,T,B);cav=at(s.cavity);out=[]
        # What flesh.py has to say here, less what the mesh between its points shows of it already.
        R=flesh.Relief(s.b);h=s.b.half;_,g0,_=R(s.b.p[:h],s.b.n[:h],True);_,g1,k1=R(X,N,False);less=at(g0)
        # What eleven horses share: their borders run over the photographs of the few that rule here, broad in the mesh and the edge of them here.
        M=mean.Mean(R);_,m0,_=M(s.b.p[:h],s.b.n[:h],True);_,m1,mk=M(X,N,False)
        # Our lights come from all sides and show half of a slope. What of it leans to the sky is laid in as light, the floor of a groove as shade.
        sky=np.tanh(2.4*-m1[:,1])-.85*mk;m1=m1-at(m0);v1,vk=M.vessels(X,N)
        # A photograph says light and dark of the skin itself, and no line of ours is laid over it.
        P=photo.Sheet(s.b);rest=None
        # Of the face four photographs speak, from ahead, from the side and between (photo-head.py).
        seen_=__import__('photo-head').Face(s.b)(X,N)
        for work in (False,True):
            live,_,light,k=photo.on_skin(P,X,N,photo.form(P,hard=work,shared=M.trust));live=live*(1-seen_[3])[:,None]+seen_[0]*seen_[3][:,None];light=light*(1-seen_[3])+seen_[1]*seen_[3];k=np.maximum(k,seen_[3])
            h,dh,hollow=s.bodies(X,N,work);carry=(.62 if work else .80);g=(1.12 if work else 1.)*g1-less+(1.25 if work else 1.)*m1+(1. if work else .42)*v1
            old=np.stack([carry*(d*D).sum(1)-lift(D)-c[i]-((dh+g)*D).sum(1) for i,D in enumerate((T,B))]);deep=.9*cav+.55*outer*H[0]/.0042+hollow-.55*k1+.7*sky
            if not work:rest=dh,hollow
            # Hard, the same skin shows more of the same, and a little of the belly that swells under it.
            more=.45*(dh-rest[0]);now=np.stack([.22*(d*D).sum(1)-(((1.20 if work else 1.)*live+more+(1.25 if work else 1.)*m1+(1. if work else .42)*v1)*D).sum(1) for D in (T,B)])
            # On the head our own bones stay, and the vessels and the light of the photograph come on top: a halter lay there, and its gaps would be seen.
            face=ease(1.00,1.08,X[:,0])*ease(1.36,1.46,X[:,1]+.5*(X[:,0]-1.2));own=k*(1-face);top=k*face;lit=(1.15 if work else 1.)*LIGHT*light
            out.append((*(old*(1-own)+now*own-top*np.stack([(live*D).sum(1) for D in (T,B)])),deep*(1-own)+own*(lit*(1-.38*M.trust(X[:,0],X[:,1]))+1.45*sky-.20*vk+.25*cav+.3*(hollow-rest[1]))+top*.8*lit))
        return out
if __name__=='__main__':
    from PIL import Image
    out=sys.argv[1] if len(sys.argv)>1 else os.path.join(bound.HERE,'../../../public/horse');S=int(sys.argv[2]) if len(sys.argv)>2 else 1536
    # The lines are drawn on the body before flesh.py: BASE=that one, or it is made once more out of git.
    base=os.environ.get('BASE')
    if not base:
        import subprocess,tempfile,head
        way=tempfile.mkdtemp();old,base=way+'/old.glb',way+'/body.glb';open(old,'wb').write(subprocess.run(['git','show','3c64dc9b2:public/horse/body.glb'],cwd=bound.HERE,capture_output=True,check=True).stdout);head.main(old,base)
    b=bound.load(base);q=bound.Texels(b,S);F=Forms(b);from scipy.ndimage import gaussian_filter
    for name,(sx,sy,cav) in zip(('form','work'),F.maps(lambda a:(a[q.v]*(q.w if a.ndim>1 else q.w[...,0])).sum(1),q.X,q.N,q.T,q.B)):
        # Light and dark are the same at work, so there the third channel is free: the colours of a second bay, which every other horse wears (hide.ts).
        if name=='work':P=photo.Sheet(b);c_,_,far,_=photo.tone(P,'bay-grazing');cav=np.arctanh(np.clip(photo.pick(P,c_*far,q.X)*photo.seen(P,q.X,q.N),-.95,.95))
        print(name,'slope',np.percentile(np.hypot(sx,sy),[50,90,99,99.9]).round(3),'form',np.percentile(cav,[1,10,50,90,99]).round(2))
        im=Image.fromarray((q.image(.5+.5*sx/RANGE,.5+.5*sy/RANGE,.5+.5*np.tanh(cav))*255+.5).astype('u1'));im.save(out+'/'+name+'.webp',quality=92,method=6);print(name,os.path.getsize(out+'/'+name+'.webp')//1024,'KB')

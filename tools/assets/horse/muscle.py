"""python3 muscle.py [OUT] [size]
The forms under the skin, painted from the finished body.
form.webp: slope along the hair, slope across it, hollow to ridge.

The sculpt has its muscles, but a real coat shows them more plainly than an
evenly lit surface does. First its own forms are carried further, then what
it leaves out is laid on top: the spine of the shoulder blade, the edges of
triceps, deltoid and hamstrings, the last ribs, tendons and veins. Lines are
drawn on the side of the standing horse in metres, after plates of the
superficial muscles. The game decides how strongly all of it shows."""
import os,sys,numpy as np,igl,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
RANGE=.45     # steepest slope the picture can hold; web/hide.ts multiplies by it
# Line, height and width in millimetres at its start and end. Below zero is a
# groove. lip raises the left bank of the line, as where one belly lies over
# the next; a negative lip raises the right one.
LINES=[
 # shoulder: groove in front of the blade, its spine, and the back of it
 ([(.44,1.625),(.52,1.545),(.61,1.46),(.70,1.375),(.775,1.29)],-3.2,20,-3.6,17,-.5),
 ([(.355,1.525),(.43,1.475),(.51,1.405),(.585,1.325),(.645,1.245)],3.8,19,1.2,17,0),
 ([(.415,1.555),(.50,1.495),(.585,1.42),(.66,1.335),(.715,1.255)],-.5,16,-1.7,15,0),
 ([(.435,1.40),(.51,1.335),(.575,1.265),(.62,1.205)],-.4,18,-2.0,16,0),
 # triceps: hind edge, long head from lateral head, and the deltoid over it
 ([(.330,1.44),(.335,1.33),(.352,1.22),(.385,1.115),(.425,1.045)],-1.6,26,-3.6,17,.7),
 ([(.655,1.215),(.60,1.165),(.545,1.135),(.49,1.10),(.445,1.05)],-2.4,18,-2.4,13,-.6),
 ([(.525,1.285),(.555,1.235),(.595,1.19),(.635,1.165)],-.8,14,-1.8,12,.4),
 ([(.70,1.235),(.665,1.17),(.635,1.105),(.625,1.045)],-2.2,17,-1.8,14,.5),
 ([(.785,1.235),(.75,1.17),(.705,1.11),(.665,1.05)],-1.0,16,-2.2,14,-.5),
 # neck: jugular groove, the brachiocephalic muscle, splenius and rhomboid
 ([(1.005,1.775),(.955,1.665),(.905,1.555),(.865,1.45),(.828,1.35)],-3.2,15,-4.0,16,.5),
 ([(1.01,1.945),(.955,1.825),(.90,1.70),(.845,1.58),(.80,1.47),(.765,1.37)],-2.0,20,-2.6,18,.4),
 ([(1.02,2.005),(.92,1.925),(.80,1.825),(.68,1.715),(.575,1.605)],-1.2,30,-1.8,26,.3),
 ([(.82,1.72),(.74,1.63),(.67,1.535),(.63,1.475)],-.5,26,-1.6,22,-.3),
 # croup and quarter
 ([(-.405,1.535),(-.45,1.49),(-.475,1.42)],1.2,24,.4,26,0),
 ([(-.455,1.455),(-.525,1.335),(-.575,1.215),(-.60,1.105),(-.595,1.02)],-2.4,26,-2.0,18,.4),
 ([(-.585,1.575),(-.655,1.485),(-.695,1.385)],-1.6,34,-.3,34,.4),
 ([(-.750,1.27),(-.730,1.17),(-.70,1.09)],-.3,26,-1.6,22,.4),
 ([(-.80,1.545),(-.862,1.435),(-.880,1.31),(-.858,1.185),(-.815,1.07),(-.772,.965),(-.755,.90)],-1.6,28,-2.6,21,.4),
 ([(-.945,1.24),(-.918,1.13),(-.862,1.01),(-.815,.92)],-.5,22,-.9,18,.3), # the form itself has it since quarters.py
 # stifle: the ends of the thigh muscles over the knee-cap and its ligaments
 ([(-.545,1.105),(-.515,1.055),(-.492,1.00)],-2.0,12,-2.2,10,0),
 ([(-.515,1.00),(-.525,.95),(-.545,.90)],2.0,9,1.4,8,0),
 ([(-.545,1.00),(-.560,.945),(-.580,.895)],-1.8,9,-1.4,8,0),
 # gaskin
 ([(-.605,.905),(-.665,.815),(-.725,.725),(-.775,.635)],-2.4,12,-2.2,9,.5),
 ([(-.685,.895),(-.745,.80),(-.790,.715),(-.822,.63)],-2.8,12,-2.4,9,.5),
 ([(-.775,.87),(-.822,.785),(-.853,.70),(-.872,.625)],-3.4,14,-3.0,10,.3),
 # forearm
 ([(.605,1.005),(.603,.89),(.610,.78),(.622,.665),(.630,.61)],-2.2,14,-1.8,9,.5),
 ([(.548,.99),(.556,.88),(.572,.77),(.592,.66),(.600,.60)],-2.0,12,-1.6,8,.4),
 ([(.488,.965),(.508,.865),(.535,.765),(.560,.665),(.570,.605)],-1.8,12,-1.4,8,.4),
 # tendons behind the cannon bones
 ([(.612,.475),(.609,.39),(.606,.31),(.602,.235)],-2.2,6.5,-1.8,6,.3),
 ([(.590,.465),(.587,.38),(.584,.30),(.583,.235)],-1.5,5.5,-1.3,5,.3),
 ([(-.812,.485),(-.812,.39),(-.806,.30),(-.795,.235)],-2.2,7,-1.8,6,.3),
 ([(-.840,.475),(-.840,.38),(-.835,.30),(-.827,.235)],-1.5,5.5,-1.3,5,.3),
 # the edge of the ribs, the hollow of the flank and the fold to the stifle
 ([(.19,1.075),(.06,1.075),(-.08,1.105),(-.20,1.155),(-.295,1.225),(-.355,1.315)],1.0,26,2.4,20,0),
 ([(-.315,1.485),(-.375,1.43),(-.405,1.36),(-.418,1.285)],-2.6,34,-2.2,26,0),
 ([(-.405,1.215),(-.433,1.145),(-.452,1.08),(-.468,1.02)],2.6,13,2.2,11,0),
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
# The head is bone under thin skin. The crest of the cheek starts as the arch behind
# the eye, passes under it and ends over the cheek teeth; the front edge of the
# chewing muscle hangs from it. The bone over the eye, the edge of the nasal bone and
# the lifter of the upper lip, a belly before the eye and a cord over the nostril.
HEAD=[
 ([(1.135,1.905),(1.180,1.862),(1.218,1.805),(1.250,1.745),(1.279,1.688)],2.2,12.5,2.0,9.5,0),
 ([(1.165,1.856),(1.204,1.794),(1.235,1.736),(1.264,1.680)],-1.1,12,-1.3,10,0),
 ([(1.222,1.868),(1.236,1.890),(1.262,1.901),(1.287,1.888),(1.302,1.862)],1.5,9,1.2,8,0),
 ([(1.150,1.962),(1.185,1.937),(1.217,1.906)],1.5,14,1.2,11,0),
 ([(1.318,1.800),(1.345,1.730),(1.374,1.660),(1.400,1.600)],-1.7,13,-2.0,12,.5),
 ([(1.292,1.775),(1.318,1.705),(1.350,1.635),(1.388,1.575),(1.425,1.553)],1.5,11,1.2,5.5,0),
 ([(1.272,1.765),(1.296,1.695),(1.325,1.630)],-1.4,12,-1.0,10,0),
 ([(1.272,1.682),(1.243,1.672),(1.218,1.655),(1.196,1.630)],-2.6,10,-2.0,9,.4),
 ([(1.262,1.655),(1.285,1.600),(1.308,1.548)],-1.3,13,-1.0,9,.3),
 ([(1.228,1.625),(1.258,1.575),(1.290,1.530)],-1.0,11,-.8,8,0),
 ([(1.397,1.572),(1.386,1.535),(1.389,1.495)],1.2,8,1.0,7,0),
]
LINES+=HEAD
# Whole bellies that rise as the horse works: middle, half axes, turn, height in millimetres.
BELLIES=[((.565,1.12),(.115,.062),24,2.6),((.545,1.335),(.13,.05),-43,2.2),((.665,1.375),(.13,.040),-46,2.2),((.405,1.22),(.045,.105),8,1.8),
 ((-.80,1.27),(.060,.17),-2,3.2),((-.665,1.17),(.062,.13),-12,2.2),((-.525,1.18),(.045,.12),-12,1.8),((-.56,1.52),(.12,.06),-14,2.0),((-.905,1.20),(.034,.15),6,2.4),
 ((-.70,.80),(.033,.085),32,2.2),((-.775,.775),(.024,.075),26,1.6),((.632,.87),(.022,.095),0,2.0),((.578,.86),(.018,.095),5,1.4),((.525,.87),(.02,.085),9,1.4),
 ((.80,1.185),(.05,.07),0,2.0),((.90,1.86),(.16,.045),44,1.2),
 # the hollow over the eye, and the chewing muscle
 ((1.212,1.927),(.019,.031),-38,-4.6),((1.115,1.775),(.062,.105),-20,1.8)]
def crinkle(X,N,T,B):
    """Small folds and lumps of the skin a finger's width apart, as slopes along
    and across the hair. Most on the neck, in front of the flank, at elbow and stifle."""
    x,y=X[:,0],X[:,1];at=lambda c,r:np.exp(-((x-c[0])/r[0])**2-((y-c[1])/r[1])**2)
    much=.34+.55*at((.86,1.60),(.17,.26))+.8*at((.66,1.10),(.16,.16))+.9*at((.36,1.08),(.10,.12))+1.0*at((-.42,1.16),(.10,.17))+.6*at((-.62,.98),(.14,.12))+.5*at((-.86,1.12),(.10,.2))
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
    def maps(s,at,X,N,T,B):
        """Slopes along and across the hair and the hollow or ridge at every point. at() carries a value of the vertices to X."""
        s.rows(X);outer=ease(.12,-.25,N[:,2]);d=at(s.dn);e=.0012;H=s.height(X)
        lift=lambda D:(s.height(X+D*e)[0]-s.height(X-D*e)[0])/(2*e)*outer
        own=1-.62*np.exp(-((X[:,0]+.70)/.12)**2-((X[:,1]-1.02)/.11)**2);c=crinkle(X,N,T,B);sx,sy=own*(d*T).sum(1)-lift(T)-c[0],own*(d*B).sum(1)-lift(B)-c[1];cav=at(s.cavity)*2.2+outer*H[0]/.0042
        return sx,sy,cav,H[1]*outer
if __name__=='__main__':
    from PIL import Image
    out=sys.argv[1] if len(sys.argv)>1 else os.path.join(bound.HERE,'../../../public/horse');S=int(sys.argv[2]) if len(sys.argv)>2 else 1536
    b=bound.load();q=bound.Texels(b,S);F=Forms(b);sx,sy,cav,vein=F.maps(lambda a:(a[q.v]*(q.w if a.ndim>1 else q.w[...,0])).sum(1),q.X,q.N,q.T,q.B)
    print('slope',np.percentile(np.hypot(sx,sy),[50,90,99,99.9]),'form',np.percentile(cav,[1,10,50,90,99]))
    im=Image.fromarray((q.image(.5+.5*sx/RANGE,.5+.5*sy/RANGE,.5+.5*np.tanh(cav))*255+.5).astype('u1'));im.save(out+'/form.webp',quality=90,method=6);print('form',os.path.getsize(out+'/form.webp')//1024,'KB')

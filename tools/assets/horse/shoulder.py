"""python3 shoulder.py POSES.json WORK.npz   (POSES from shoulder-poses.ts), then shoulder_in.py

Shoulder and upper arm as haunch.py has thigh and gaskin: filled with flesh, with the ribs, the
blade, the arm and the forearm where they are in the game. When the foreleg folds after a long
stride the elbow swings up by more than a hand. Joints alone pushed the skin over it into a
ledge as long as a hand. The big muscle between the back edge of the blade and the point of the
elbow does not hang there, it shortens and gets thick."""
import json,os,sys,numpy as np
from multiprocessing import Pool
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound,haunch
from haunch import H,near,Quarter
from muscle import ease
NAMES=['Chest','LFBlade','LFUpper','LFElbow','LFLower','LFCarpus','LFCannon','Spine','NeckRoot']
CHEST,BLADE,ARM,_,FORE,_,_,_,NECK=range(9)
TOP=np.array([.386,1.496,-.150]);POINT=np.array([.698,1.227,-.175]);ELBOW=np.array([.491,.949,-.165]);KNEE=np.array([.623,.543,-.160]);TIP=np.array([.425,1.020,-.185])
# The back edge of the blade, from its upper corner down to the shoulder.
BACK=np.array([.345,1.420]),np.array([.640,1.250])
def shares(b,poses):
    """What each point of the left half hangs on in the game, in the order of NAMES. Whatever else has a share there moves as the breast does."""
    J=np.array(poses['joints']).reshape(-1,4)[:b.half];W=np.array(poses['shares']).reshape(-1,4)[:b.half];w=np.zeros((b.half,len(NAMES)))
    for k,name in enumerate(NAMES):
        j=poses['bones'].index(name);w[:,k]=(W*(J==j)).sum(1)
        # On the middle line both legs hold alike.
        if name[:2]=='LF':w[:,k]+=(W*(J==poses['bones'].index('R'+name[1:]))).sum(1)
    for name in('LFPastern','LFFetlock','LFFoot'):w[:,6]+=(W*(J==poses['bones'].index(name))).sum(1)
    w[:,CHEST]+=1-w.sum(1);return w
class Shoulder(Quarter):
    def __init__(s,b,poses):
        q=b.p[:b.half];s.cubes(b,np.array([.18,.60,-.36]),np.array([.74,1.04,.36+H]),(q[:,0]>.20)&(q[:,0]<.90)&(q[:,1]>.62)&(q[:,1]<1.62))
        s.w=shares(b,poses);s.beside();s.hold();s.ready()
    def hold(s):
        X=s.x;x,y,z=X.T;m=len(X);stiff=np.zeros(m);own=np.zeros((m,len(NAMES)));deep=cKDTree(s.p).query(X)[0]
        def on(k,j):own[k]=0;own[k,j]=1;stiff[k]=1.
        # The ribs: a hand below the skin of the shoulder, two fingers at the girth. The elbow slides past them, so they lie deeper on its way.
        way=ease(1.30,1.16,y)*ease(.27,.36,x);on((deep>np.interp(x,[.26,.36,.46,.70],[.028,.045,.090,.095])+.055*way)&(y>1.0),CHEST)
        # The blade is a plate between the ribs and the muscles on it.
        e,_=near(X*[1,1,0],TOP*[1,1,0],POINT*[1,1,0]);l=((X-TOP)@(POINT-TOP))/((POINT-TOP)@(POINT-TOP));on((e<np.interp(l,[0,1],[.095,.030]))&(l>.02)&(l<.98)&(deep>.026)&(deep<.056)&(z<-.09),BLADE)
        d,t=near(X,POINT,ELBOW);on(d<.030,ARM);on(np.linalg.norm(X-POINT-[.02,0,-.02],axis=1)<.040,ARM)
        # The forearm with the point of the elbow behind it, and the muscles on its upper half.
        d,t=near(X,ELBOW,KNEE);on((d<np.interp(t,[0,.12,.35,.6,1],[.052,.060,.085,.130,.130]))&(t>.02),FORE);d,_=near(X,ELBOW,TIP);on(d<.024,FORE)
        # At the rim the skin stays where the joints take it, and so does the root of the neck.
        k=(y<.70)|(x<.27)|(y>1.555)|(s.nw[:,NECK]>.20)|(x>.80);own[k]=s.nw[k];stiff[k]=1.
        # Between the legs both sides meet: that skin belongs to the trunk.
        k=z>-.018;own[k]=0;own[k,CHEST]=1;stiff[k]=1.
        s.own=own;s.held=stiff
    def band(s):
        c=s.x[s.t].mean(1)[:,:2];a,b=BACK;o=TIP[:2]
        # Which fibre a place lies on: seen from the point of the elbow, where on the edge of the blade it ends.
        v=c-o;e=np.empty(len(c));D=b-a
        den=v[:,0]*D[1]-v[:,1]*D[0];w=a-o;den=np.where(abs(den)<1e-6,1e-6,den);far=(w[0]*D[1]-w[1]*D[0])/den;e=(w[0]*v[:,1]-w[1]*v[:,0])/den
        inside=ease(-.25,.05,e)*ease(1.15,.85,e)*(far>0)*ease(.95,1.12,far);e=np.clip(e,0,1);z=s.x[s.t].mean(1)[:,2]
        s.A0=np.c_[a+e[:,None]*D,z];s.B0=np.c_[np.tile(o,(len(c),1)),z];d=s.B0-s.A0;s.long=np.linalg.norm(d,axis=1);s.way=d/s.long[:,None];s.mus=inside
    def shorter(s,M):
        A=s.A0@M[BLADE,:,:3].T+M[BLADE,:,3];B=s.B0@M[FORE,:,:3].T+M[FORE,:,3];l=np.clip(np.linalg.norm(B-A,axis=1)/s.long,.45,1.3);l=1+(l-1)*s.mus
        D=np.einsum('na,nb->nab',s.way,s.way);k=l**-.20;return l[:,None,None]*D+k[:,None,None]*(np.eye(3)-D)
def run(a):
    k,M=a;x,m=Q.flesh(M);d=((x-Q.x)[Q.ci]*Q.cw[...,None]).sum(1);print(k,'last step %.2f mm'%(1e3*m),flush=True);return Q.p[Q.skin]+d
if __name__=='__main__':
    src,out=sys.argv[1:3];many=int(sys.argv[3]) if len(sys.argv)>3 else 40;d=json.load(open(src))
    Q=Shoulder(bound.load(os.environ.get('BODY',bound.BODY)),d);print(len(Q.x),'nodes',len(Q.t),'tets',len(Q.skin),'points of skin',[int((Q.held*(Q.own[:,j]==1)).sum()) for j in range(9)])
    P=np.array(d['poses']).reshape(-1,len(NAMES),3,4);turn=lambda M:np.degrees(np.arctan2(M[:,1,0],M[:,0,0]));X=np.c_[turn(P[:,ARM]),turn(P[:,FORE]),turn(P[:,BLADE])]
    # Moments far apart from each other, the common ones first.
    pick=[int(np.argmin((X**2).sum(1)))];far=np.linalg.norm(X-X[pick[0]],axis=1);dens=np.array([(np.linalg.norm(X-q,axis=1)<12).sum() for q in X])
    while len(pick)<many:
        k=int(np.argmax(np.where(dens>5,far,0)*(dens**.25)));pick.append(k);far=np.minimum(far,np.linalg.norm(X-X[k],axis=1))
    if os.environ.get('PICK'):pick=[int(np.argmin(((X-np.array(q.split(','),float))**2).sum(1))) for q in os.environ['PICK'].split(';')]
    print(X[pick].round().astype(int).tolist());os.environ['OMP_NUM_THREADS']='1'
    with Pool(4) as pool:Y=pool.map(run,[(k,P[k]) for k in pick],chunksize=1)
    np.savez(out,pick=pick,M=P[pick],turns=X[pick],skin=Q.skin,Y=np.array(Y),all=X,w=Q.w)

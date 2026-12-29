"""python3 haunch.py POSES.json WORK.npz   (POSES from haunch-poses.ts), then haunch_in.py

How thigh and gaskin really give when hip and stifle close. Joints alone draw the skin along
an average, and the back of the thigh stood round and closed over the gaskin like a bag. Here
the hind quarter is filled with flesh: small cubes from the skin to the bones, that keep their
form and their volume as well as they can. Pelvis, thigh bone and shin bone stand where they
stand in the game, everything between them finds its own way. What comes out is the skin of
one leg in forty moments of a ride; haunch_in.py makes of it what the game can draw."""
import json,sys,os,time,numpy as np,igl,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from muscle import ease
from quarters import REAR,at
H=.024
SEAT=np.array([-.925,1.275,-.095]);HIP=np.array([-.735,1.300,-.155]);KNEE=np.array([-.520,.965,-.170]);HOCK=np.array([-.800,.600,-.135])
def near(p,a,b):
    d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1),t
def tets(cell,n):
    """Each cube in six, all cut the same way, so that neighbours meet."""
    i,j,k=cell.T;X,Y,Z=n;id=lambda a,b,c:(i+a)*(Y*Z)+(j+b)*Z+k+c
    way=[((1,0,0),(1,1,0)),((1,0,0),(1,0,1)),((0,1,0),(1,1,0)),((0,1,0),(0,1,1)),((0,0,1),(1,0,1)),((0,0,1),(0,1,1))];o=[]
    for a,b in way:
        t=np.c_[id(0,0,0),id(*a),id(*b),id(1,1,1)];d=np.linalg.det(np.array([a,b,(1,1,1)],float));o.append(t if d>0 else t[:,[0,2,1,3]])
    return np.vstack(o)
class Quarter:
    def __init__(s,b):
        q=b.p[:b.half];s.cubes(b,np.array([-1.04,.60,-.36]),np.array([.68,.98,.36+H]),(q[:,0]<-.37)&(q[:,1]>.62)&(q[:,1]<1.55)&(q[:,0]>-1.03))
        # What the skin beside a node hangs on.
        five=['Pelvis','LHHip','LHUpper','LHStifle','LHLower','LHHock','LHCannon'];s.w=np.zeros((b.half,7))
        for a,name in enumerate(five):s.w[:,a]=b.w[:b.half,b.joints.index(name)]
        s.w[:,0]+=1-s.w.sum(1);s.beside()
        s.hold();s.ready()
    def cubes(s,b,lo,span,zone):
        """Fills the body with cubes from lo on, and finds every point of the skin in the zone in them."""
        s.b=b;h=b.half;s.p=b.p[:h];s.f=b.left;n=(np.ceil(span/H)+1).astype(int)
        g=lo+H*np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1).reshape(-1,3);mid=lo+H*(np.stack(np.meshgrid(*[np.arange(k-1) for k in n],indexing='ij'),-1).reshape(-1,3)+.5)
        cell=np.stack(np.meshgrid(*[np.arange(k-1) for k in n],indexing='ij'),-1).reshape(-1,3)
        w=igl.fast_winding_number(b.p,b.f.astype(np.int64),mid);d=cKDTree(b.p).query(mid)[0];keep=(w>.5)|(d<.75*H);keep&=mid[:,2]<H
        # The cubes that hold a point of the skin are needed in any case.
        s.skin=np.nonzero(zone)[0];q=s.p[s.skin];c=np.floor((q-lo)/H).astype(int);line=c[:,0]*(n[1]-1)*(n[2]-1)+c[:,1]*(n[2]-1)+c[:,2];keep[line]=True
        t=tets(cell[keep],n);used,t=np.unique(t,return_inverse=True);s.t=t.reshape(-1,4);s.x=g[used];back=np.full(len(g),-1);back[used]=np.arange(len(used))
        fr=(q-lo)/H-c;s.ci=[];s.cw=[]
        for a in(0,1):
            for e in(0,1):
                for k in(0,1):s.ci.append(back[(c[:,0]+a)*n[1]*n[2]+(c[:,1]+e)*n[2]+c[:,2]+k]);s.cw.append(np.where(a,fr[:,0],1-fr[:,0])*np.where(e,fr[:,1],1-fr[:,1])*np.where(k,fr[:,2],1-fr[:,2]))
        s.ci=np.array(s.ci).T;s.cw=np.array(s.cw).T
    def beside(s):
        dd,k=cKDTree(s.p).query(s.x,k=6);e=1/np.maximum(dd,1e-3)**2;e/=e.sum(1)[:,None];s.nw=(s.w[k]*e[...,None]).sum(1)
    def hold(s):
        X=s.x;x,y,z=X.T;m=len(X);stiff=np.zeros(m)
        df,tf=near(X,HIP,KNEE);ds,ts=near(X,KNEE,HOCK)
        own=np.zeros((m,7))
        def on(k,j,w):
            own[k]=0;own[k,j]=1;stiff[k]=w
        # The pelvis: from the point of the hip to the seat bone, and all the croup above it.
        dp,_=near(X,np.array([-.42,1.45,-.17]),SEAT);on((dp<.05)|(y>1.44),0,1.);on(np.linalg.norm(X-SEAT,axis=1)<.055,0,1.)
        on((df<.030)&(tf>.12),2,1.);on(np.linalg.norm(X-KNEE,axis=1)<.050,2,1.);on(np.linalg.norm(X-np.array([-.500,.985,-.180]),axis=1)<.042,2,1.)
        # The calf goes with the shin: below the stifle its whole thickness, higher up only the bone.
        on((ds<.026)&(ts>.05),4,1.);on(ds<np.interp(ts,[.10,.26,.42,.55,1],[.026,.066,.105,.130,.130]),4,1.)
        # Below and in front the skin stays where the joints take it.
        k=(y<.70);own[k]=s.nw[k];stiff[k]=1.;k=(x>-.425);own[k]=s.nw[k];stiff[k]=1.
        # Between the legs both sides meet: that skin belongs to the trunk.
        k=(z>-.018)&(y>1.05);own[k]=0;own[k,0]=1;stiff[k]=1.
        s.own=own;s.held=stiff
    def ready(s):
        X=s.x;m=len(X);stiff=s.held;D=X[s.t[:,1:]]-X[s.t[:,:1]];D=D.transpose(0,2,1);s.vol=abs(np.linalg.det(D))/6;s.B=np.linalg.inv(D)
        n_=len(s.t);G=np.zeros((n_,4,3));G[:,1:]=s.B;G[:,0]=-s.B.sum(1);s.G=G
        r=(3*np.arange(n_)[:,None,None]+np.arange(3)[None,None]).repeat(4,1);c_=s.t[:,:,None].repeat(3,2);s.A=sp.coo_matrix((G.ravel(),(r.ravel(),c_.ravel())),(3*n_,m)).tocsr()
        s.a=s.vol;s.v=.5*s.vol;s.band();w=np.repeat(s.a+s.v,3);s.S=s.A.T@sp.diags(w);K=s.S@s.A;s.pin=stiff*200*np.median(K.diagonal());s.K=splu((K+sp.diags(s.pin+1e-9*K.diagonal().max())).tocsc())
    def band(s):
        """The hamstrings: long bands from the seat bone to the back of the gaskin. When hip and stifle
        close they do not hang down, they shorten, and stay the straight line between their two ends."""
        c=s.x[s.t].mean(1);x,y=c[:,0],c[:,1];rear=lambda h:at(REAR,h);wide=np.interp(y,[.77,1.0,1.30],[.23,.40,.40]);e=(x-rear(y))/wide
        s.A0=np.c_[rear(1.30)+e*.40,np.full(len(c),1.30),c[:,2]];s.B0=np.c_[rear(.77)+e*.23,np.full(len(c),.77),c[:,2]*.75]
        s.mus=ease(.95,.55,e)*ease(.76,.84,y)*ease(1.36,1.24,y);d=s.B0-s.A0;s.long=np.linalg.norm(d,axis=1);d[:,2]=0;s.way=d/np.linalg.norm(d,axis=1)[:,None];s.low=ease(1.32,1.0,y)
    def shorter(s,M):
        # How long each band is now, and what the flesh should be: shorter along it, a little thicker across.
        B=s.B0@M[4,:,:3].T+M[4,:,3];A=s.A0@M[0,:,:3].T+M[0,:,3];l=np.clip(np.linalg.norm(B-A,axis=1)/s.long,.42,1.25);l=1+(l-1)*s.mus;D=np.einsum('na,nb->nab',s.way,s.way)
        # Across, the lower thigh draws in towards the gaskin, or its wide side would stand over it like an eave.
        side=1-np.clip(1.15*(1-l),0,.32)*s.low;k=l**-.10;Z=np.zeros((3,3));Z[2,2]=1;C=np.eye(3)-D-Z
        return l[:,None,None]*D+k[:,None,None]*C+side[:,None,None]*Z
    def lbs(s,x,w,M):
        T=np.einsum('vj,jab->vab',w,M);return np.einsum('vab,vb->va',T[:,:,:3],x)+T[:,:,3],T
    def flesh(s,M,times=60):
        x,_=s.lbs(s.x,s.nw,M);to,_=s.lbs(s.x,s.own,M);x=np.where(s.held[:,None]>0,to,x)
        W=s.shorter(M);vol=np.linalg.det(W)
        for k in range(times):
            F=(s.A@x).reshape(-1,3,3).transpose(0,2,1);U,S,V=np.linalg.svd(F);f=np.linalg.det(U)*np.linalg.det(V)<0;U[f,:,2]*=-1;S[f,2]*=-1
            C=S.copy();u,_,v=np.linalg.svd(F@W);f=np.linalg.det(u)*np.linalg.det(v)<0;u[f,:,2]*=-1;R=u@v@W
            # The nearest three lengths that give the volume it should have.
            for _ in range(4):
                C=np.clip(C,.15,5);g=np.stack([C[:,1]*C[:,2],C[:,0]*C[:,2],C[:,0]*C[:,1]],1);d=C-S;l=((g*d).sum(1)-(C.prod(1)-vol))/np.maximum((g*g).sum(1),1e-9);C=S+g*l[:,None]
            Q=(U*C[:,None])@V;P=(s.a[:,None,None]*R+s.v[:,None,None]*Q)/(s.a+s.v)[:,None,None]
            y=s.K.solve(s.S@P.transpose(0,2,1).reshape(-1,3)+s.pin[:,None]*to);move=np.abs(y-x).max();x=y+(.55*(y-x) if k<times-15 else 0)
            if move<2e-4:break
        return x,move
def calm(p,f,Y,r=.030):
    """Where flesh meets flesh the skin lies in one soft crease. How it is bent is evened out over
    three fingers, what belongs to the standing horse, groove and tendon, stays."""
    M=igl.massmatrix(p,f,igl.MASSMATRIX_TYPE_BARYCENTRIC);C=igl.cotmatrix(p,f);K=splu((M-r*r/2*C).tocsc());soft=lambda v:K.solve(M@v)
    def frame(q):
        a,b,c=(q[f[:,k]] for k in range(3));u=b-a;w=c-a;n=np.cross(u,w);n/=np.sqrt(np.maximum(np.linalg.norm(n,axis=1),1e-12))[:,None];return np.stack([u,w,n],2)
    F=frame(Y)@np.linalg.inv(frame(p)+1e-12*np.eye(3));A=np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1);G=np.zeros((len(p),3,3))
    for k in range(3):np.add.at(G,f[:,k],F*A[:,None,None])
    n=np.zeros(len(p))
    for k in range(3):np.add.at(n,f[:,k],A)
    G=soft((G/np.maximum(n,1e-12)[:,None,None]).reshape(len(p),9)).reshape(-1,3,3);U,_,V=np.linalg.svd(G);d=np.linalg.det(U@V)<0;U[d,:,2]*=-1
    return soft(Y)+np.einsum('vab,vb->va',U@V,p-soft(p))
def run(a):
    k,M=a;t=time.time();x,m=Q.flesh(M);p=Q.p[Q.skin];d=((x-Q.x)[Q.ci]*Q.cw[...,None]).sum(1);p=p+d;print(k,'last step %.2f mm, %.0f s'%(1e3*m,time.time()-t),flush=True);return p
if __name__=='__main__':
    src,out=sys.argv[1:3];many=int(sys.argv[3]) if len(sys.argv)>3 else 40
    Q=Quarter(bound.load(os.environ.get('BODY',bound.BODY)));print(len(Q.x),'nodes',len(Q.t),'tets',len(Q.skin),'points of skin')
    d=json.load(open(src));P=np.array(d['poses']).reshape(-1,7,3,4);turn=lambda M:np.unwrap(np.stack([np.zeros(len(M)),np.degrees(np.arctan2(M[:,1,0],M[:,0,0]))]),axis=0,period=360)[1]
    u,l=turn(P[:,2]),turn(P[:,4]);X=np.c_[u,l];ok=np.isfinite(X).all(1);X[~ok]=1e9
    # Moments far apart from each other, the common ones first.
    pick=[int(np.argmin((X**2).sum(1)))];far=np.linalg.norm(X-X[pick[0]],axis=1);r=np.random.default_rng(3);dens=np.array([(np.linalg.norm(X-q,axis=1)<9).sum() for q in X]);
    while len(pick)<many:
        k=int(np.argmax(np.where(ok&(dens>5),far,0)*(dens**.25)));pick.append(k);far=np.minimum(far,np.linalg.norm(X-X[k],axis=1))
    if os.environ.get('PICK'):pick=[int(np.argmin(((X-np.array(q.split(','),float))**2).sum(1))) for q in os.environ['PICK'].split(';')]
    print(np.c_[u[pick],l[pick]].round().astype(int).tolist())
    os.environ['OMP_NUM_THREADS']='1'
    with Pool(3) as pool:Y=pool.map(run,[(k,P[k]) for k in pick],chunksize=1)
    np.savez(out,pick=pick,M=P[pick],turns=X[pick],skin=Q.skin,Y=np.array(Y),all=X[ok])

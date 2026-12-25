"""Shared cutting table: surface queries on the fitted body, joint weights,
straps, tubes and the export of skinned parts.

WORK may be an empty folder. Without the body.npz of body.py in it, the
surface and its weights come from public/horse/body.glb (see bound.py)."""
import os,sys,json,numpy as np,igl,trimesh
from scipy.spatial import cKDTree,Delaunay
from scipy.ndimage import gaussian_filter1d,gaussian_filter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import body,export,bound
from head import narrow
from body import ease
unit=export.unit;J=export.J;JOINTS=export.JOINTS;M=np.array([1,1,-1.])
work,out=sys.argv[1:3];os.chdir(work)
if os.path.exists('body.npz'):
    d=np.load('body.npz');p,f,W,q=d['p'],d['f'],d['W'],d['q']
    R=export.local(p,export.split(W));R2=np.zeros_like(R)
    for k,i in J.items():R2[:,J['R'+k[1:]] if k[0]=='L' and 'R'+k[1:] in J else i]+=R[:,i]
    P=np.vstack([q,q*M]);F=np.vstack([f,f[:,::-1]+len(q)]);RR=export.join(P,np.vstack([R,R2]));RR/=RR.sum(1,keepdims=True)
    m=trimesh.Trimesh(P,F,process=False)
    N=np.vstack([export.normals(q,f)]*2);N[len(q):]*=M;k=abs(P[:,2])<1e-6;N[k,2]=0;N=unit(N)
else:
    d=bound.load();assert d.joints==JOINTS;P,F,N,RR=d.p,d.f,unit(d.n),d.w/d.w.sum(1,keepdims=True)
    # head.py has drawn the head in, and the game draws the bridle in by the same share (web/horse/head-form.ts).
    # So the bridle is cut on the head as it was before. Cut on the narrow one it would lie inside the cheeks.
    # Normals go along with the inverse of that map, so they stay whole where the texture has a seam.
    e=1e-4;x,y,z=P.T;s=narrow(x,y);z=z/s;P=np.stack([x,y,z],1);m=trimesh.Trimesh(P,F)
    N=unit(np.stack([N[:,0]+z*(narrow(x+e,y)-s)/e*N[:,2],N[:,1]+z*(narrow(x,y+e)-s)/e*N[:,2],s*N[:,2]],1))
LEFT_F=F[(P[F][...,2]<1e-6).all(1)]
P=np.asfortranarray(P);F=np.asfortranarray(F.astype(np.int64))
BOX=igl.AABB();BOX.init(P,F)
def near(x):
    d2,i,c=BOX.squared_distance(P,F,np.asfortranarray(np.atleast_2d(x).astype(float)));c=np.asarray(c)
    a,b,e=P[F[i,0]],P[F[i,1]],P[F[i,2]];v0,v1,v2=b-a,e-a,c-a;d00,d01,d11=(v0*v0).sum(1),(v0*v1).sum(1),(v1*v1).sum(1);d20,d21=(v2*v0).sum(1),(v2*v1).sum(1);D=np.maximum(d00*d11-d01*d01,1e-18)
    v=(d11*d20-d01*d21)/D;w=(d00*d21-d01*d20)/D;n=unit(N[F[i,0]]*(1-v-w)[:,None]+N[F[i,1]]*v[:,None]+N[F[i,2]]*w[:,None]);r=np.atleast_2d(x)-c;s=np.sign((r*n).sum(1));return c,n,np.sqrt(np.asarray(d2))*np.where(s==0,1,s)
tree=cKDTree(P)
def weights(x,only=None,near_=8):
    d,i=tree.query(x,k=near_);w=1/(d+.006)**2;w/=w.sum(1,keepdims=True);r=(RR[i]*w[...,None]).sum(1)
    if only:
        k=np.array([J[a] for a in only]);keep=np.zeros_like(r);keep[:,k]=r[:,k];rest=1-keep.sum(1);keep[:,k[0]]+=rest;r=keep
    return r
parts={};GROUP=[0];PIECE=['']
def piece(name,group=2):
    """What follows can be left off by itself. Group 2 is only worn by choice."""
    PIECE[0]=name;GROUP[0]=group
def add(mat,p,f,uv,col,w,smooth=True,n=None,run=None,web=0):
    """run is the way along the cut edge, by which stitches are counted. web is woven elastic."""
    run=np.asarray(uv,float)[:,0]if run is None else np.asarray(run,float);run=np.stack([run-run.min()+.001,np.full(len(run),float(web))],1)
    p=np.asarray(p,float);f=np.asarray(f);n=export.normals(p,f) if n is None else n
    parts.setdefault(mat,[]).append(dict(p=p,f=f,uv=np.asarray(uv,float),c=np.asarray(col,float),w=w,n=n,run=run,g=GROUP[0],s=PIECE[0]))
def both(fn):
    """Build the left piece and mirror it."""
    n0={k:len(v) for k,v in parts.items()};fn()
    for k,v in list(parts.items()):
        for a in v[n0.get(k,0):len(v)]:
            w=np.zeros_like(a['w'])
            for j,i in J.items():
                o=J['R'+j[1:]] if j[0]=='L' and 'R'+j[1:] in J else J['L'+j[1:]] if j[0]=='R' and j[1:] in LEFT else i;w[:,o]+=a['w'][:,i]
            parts[k].append(dict(p=a['p']*M,f=a['f'][:,::-1],uv=a['uv'],c=a['c'],w=w,n=a['n']*M,run=a['run'],g=a['g'],s=a['s']))
LEFT={k[1:] for k in J if k[0]=='L' and 'R'+k[1:] in J}
def spline(pts,n=None,step=.006,closed=False,once=False):
    """once: a closed line that ends where it began, and does not run on over its first stretch."""
    pts=np.asarray(pts,float)
    if closed:pts=np.vstack([pts[-2:],pts,pts[:3]])
    else:pts=np.vstack([2*pts[0]-pts[1],pts,2*pts[-1]-pts[-2]])
    o=[]
    for i in range(1,len(pts)-(4 if once else 3 if closed else 2)):
        a,b,c,e=pts[i-1:i+3];t=np.linspace(0,1,24,endpoint=False)[:,None];o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3))
    o=np.vstack(o+([] if closed else [pts[-2][None]]));s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([o,o[:1]]) if closed else o,axis=0),axis=1))];L=s[-1];n=n or max(4,int(round(L/step)));u=np.linspace(0,L,n,endpoint=not closed);oo=np.vstack([o,o[:1]]) if closed else o
    return np.stack([np.interp(u,s,oo[:,k]) for k in range(3)],1)
def settle(x,lift,closed=False,taut=160,slide=6,hangs=None):
    """Lay the line on the skin, then pull it straight across hollows. hangs: from how low to how high a strap hangs
    from a buckle and carries something. There it goes straight from one to the other, seen from the side."""
    x=x.copy();roll=lambda a,k:np.roll(a,k,0) if closed else np.vstack([a[:1],a[:-1]] if k>0 else [a[1:],a[-1:]])
    for _ in range(slide):
        c,n,s=near(x);x=c+n*lift;mid=(roll(x,1)+roll(x,-1))/2
        if closed:x+=.5*(mid-x)
        else:x[1:-1]+=.5*(mid-x)[1:-1]
    c,n,s=near(x);x=c+n*lift;runs=[]
    if hangs:
        y=x[:,1];runs=[np.where((y>=hangs[0])&(y<=hangs[1])&(x[:,2]*g>.02))[0] for g in (-1,1)]
        for k in runs:
            A,B=x[k[0]],x[k[-1]];u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x[k],axis=0),axis=1))];u=(u/u[-1])[:,None];x[k,:2]=(A+(B-A)*u)[:,:2]
            for _ in range(40):c_,n_,s_=near(x[k]);x[k,2]-=.7*(s_-lift)/n_[:,2]
        n=near(x)[1]
    n=smooth(n,3,closed);base=x.copy();h=np.zeros(len(x));way=n.copy()
    for k in runs:way[k]=np.sign(x[k[:1],2])*[0,0,1.]
    for _ in range(taut):
        y=base+way*h[:,None];mid=(roll(y,1)+roll(y,-1))/2;g=((mid-y)*way).sum(1)
        if not closed:g[[0,-1]]=0
        h=np.clip(h+.9*g,0,.05)
    return base+way*h[:,None],n
def smooth(a,s,closed=False):
    a=gaussian_filter1d(a,s,axis=0,mode='wrap' if closed else 'nearest');return unit(a)
def grid(nu,nv,closed=False):
    a=np.arange(nu*nv).reshape(nu,nv);i=np.arange(nu if closed else nu-1);j=(i+1)%nu;A,B,C,D=a[i][:,:-1],a[j][:,:-1],a[j][:,1:],a[i][:,1:]
    return np.vstack([np.c_[A.ravel(),B.ravel(),C.ravel()],np.c_[A.ravel(),C.ravel(),D.ravel()]])
def strap(pts,width,thick=.0035,lift=.0008,mat='leather',closed=False,pad=0.,stitch=1.,only=None,step=.006,taut=160,n=None,taper=None,settled=None,fold=True,shade=.5,u0=0.,held=None,sink=None,hangs=None):
    """A band with bevelled edges. pad raises the middle like a stuffed noseband.
    held gives the weights of a ring at one end and which end that is. sink: the sides are stuffed, too,
    and go down so far. pad may change along the way: a function of 0 to 1."""
    x,nn=settled if settled else settle(spline(pts,n,step,closed),lift,closed,taut,hangs=hangs);nu=len(x)
    t=unit(np.roll(x,-1,0)-np.roll(x,1,0)) if closed else unit(np.gradient(x,axis=0));nn=unit(nn-t*(nn*t).sum(1)[:,None]);b=np.cross(t,nn)
    if sink:nn=unit(gaussian_filter1d(nn,7,axis=0,mode='wrap' if closed else 'nearest'));nn=unit(nn-t*(nn*t).sum(1)[:,None]);b=np.cross(t,nn)
    w=np.broadcast_to(np.asarray(width,float),(nu,)).copy()
    if taper is not None:w=w*taper(np.linspace(0,1,nu))
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))]+u0
    # columns: under edge, side, top..., side, under edge
    top=np.linspace(-1,1,9 if fold else 5);bev=min(.0012,thick*.4);V=np.r_[-1,-1,top*(1-bev/(np.mean(w)/2)),1,1];up=(pad(np.linspace(0,1,nu)) if callable(pad) else np.full(nu,float(pad)));swell=np.r_[0,0,(1-top**2)**.7,0,0];H=np.r_[-.0006,thick-bev,np.full(len(top),thick),thick-bev,-.0006]
    pos=x[:,None]+b[:,None]*(V[None,:,None]*w[:,None,None]/2)
    if fold:
        c,cn,sd=near(pos.reshape(-1,3));sd=sd.reshape(nu,-1);need=np.clip(lift*.8-sd,0,.03);need=gaussian_filter(need,(9,2.5) if sink else (2,.8),mode=('wrap' if closed else 'nearest','nearest'));cn=cn.reshape(nu,-1,3)
        # let the edges follow the skin where it falls away a little
        fall=0*sd if sink else np.clip(sd-lift,0,.004)*np.abs(V)[None]**2*.8;pos=pos+nn[:,None]*(need-fall)[...,None]
    if sink:H[[0,-1]]=-sink;pos[:,[0,-1]]=x[:,None]+(pos[:,[0,-1]]-x[:,None])*(1-.0022/(np.mean(w)/2))
    # Behind the ears the skin is so uneven that the edges of a broad piece would come out in steps, and the seams of a narrow one in waves.
    if nu>12:pos=gaussian_filter1d(pos,2.6 if sink else 1.5,axis=0,mode='wrap' if closed else 'nearest')
    pos=pos+nn[:,None]*(H[None]+up[:,None]*swell[None])[...,None];nv=len(V);g=grid(nu,nv,closed)
    if ((np.cross(pos[1,3]-pos[0,3],pos[0,5]-pos[0,3]))*nn[0]).sum()<0:g=g[:,::-1]
    uv=np.stack([np.repeat(s[:,None],nv,1),V[None]*w[:,None]/2],-1).reshape(-1,2);col=np.stack([np.clip(w[:,None]/2*(1-abs(V))[None]/.1,0,1),np.full((nu,nv),stitch),np.ones((nu,nv)),np.full((nu,nv),shade)],-1).reshape(-1,4)
    ww=weights(x-nn*lift,only)
    if held is not None:
        far=(s[-1]-s if held[1] else s)-u0*(not held[1]);k=.7*(1-ease(0,.030,far))[:,None];ww=ww*(1-k)+held[0]*k
    q_=pos.reshape(-1,3);add(mat,q_,g,uv,col,np.repeat(ww,nv,0))
    if not closed:
        for e in (0,nu-1):
            k=np.arange(e*nv,(e+1)*nv);c=len(k);v=np.vstack([q_[k],q_[k].mean(0)]);tri=np.array([[i,(i+1)%c,c] for i in range(c)]);tri=tri if e==0 else tri[:,::-1];fn=-t[e] if e==0 else t[e]
            if (np.cross(v[tri[4,1]]-v[tri[4,0]],v[tri[4,2]]-v[tri[4,0]])@fn)<0:tri=tri[:,::-1]
            add(mat,v,tri,np.zeros((c+1,2)),np.tile([.1,0,1,shade],(c+1,1)),np.repeat(ww[e:e+1],c+1,0))
    return x,nn,t,b
def tube(pts,r,mat='metal',closed=False,sides=8,w=None,only=None,step=.004,smooth_=True,shade=.5,n=None):
    x=spline(pts,n,step,closed) if smooth_ else np.asarray(pts,float);nu=len(x);t=unit(np.roll(x,-1,0)-np.roll(x,1,0)) if closed else unit(np.gradient(x,axis=0));a=np.zeros_like(x);v=np.cross(t[0],[0,1.,.3]);v=unit(v)
    for i in range(nu):
        v=v-t[i]*(v@t[i]);v=v/np.linalg.norm(v);a[i]=v
    b=np.cross(t,a);th=np.linspace(0,2*np.pi,sides+1);rr=np.broadcast_to(np.asarray(r,float),(nu,));pos=x[:,None]+rr[:,None,None]*(a[:,None]*np.cos(th)[None,:,None]+b[:,None]*np.sin(th)[None,:,None]);g=grid(nu,sides+1,closed)
    nn=pos-x[:,None];nn=unit((unit(nn)-t[:,None]*np.gradient(rr,np.maximum(1e-9,np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))]+1e-9*np.arange(nu)))[:,None,None]).reshape(-1,3)) if np.ptp(rr)>1e-9 else unit(nn.reshape(-1,3));fn=np.cross(pos[1,0]-pos[0,0],pos[0,1]-pos[0,0])
    if fn@(pos[0,0]-x[0])<0:g=g[:,::-1]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];uv=np.stack([np.repeat(s[:,None],sides+1,1),np.repeat((th*rr.mean())[None],nu,0)],-1).reshape(-1,2)
    q_=pos.reshape(-1,3);add(mat,q_,g,uv,np.tile([.1,0,1,shade],(len(q_),1)),weights(np.repeat(x,sides+1,0),only) if w is None else np.repeat(w[None],len(q_),0),n=nn);return x
def ring(c,axis,r,t,mat='metal',only=None,flat=1.,w=None,n=36,up=(0,1,0)):
    axis=unit(np.asarray(axis,float));a=unit(np.cross(up,axis));b=np.cross(axis,a);th=np.linspace(0,2*np.pi,n,endpoint=False)[:,None];return tube(np.asarray(c)+r*(a*np.cos(th)*flat+b*np.sin(th)),t,mat,True,8,w,only,smooth_=False)
HEAD=['Poll']
fit=json.loads(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../web/fit.ts')).read().split('fit=')[1])
def occluder(away=()):
    allp=[P];allf=[F];o=len(P)
    for k in parts:
        for a in parts[k]:
            if k in away or a['s'] in away or a['s']=='wool':continue
            allp.append(a['p']);allf.append(a['f']+o);o+=len(a['p'])
    ray=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(np.vstack(allp),np.vstack(allf),process=False));rng=np.random.default_rng(5)
    def occlude(p,n,k=40,reach=.10):
        acc=np.zeros(len(p));t=unit(np.cross(n,np.where(abs(n[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]])));b=np.cross(n,t)
        for i in range(k):
            u=(i+rng.random(len(p)))/k;a=rng.random(len(p))*2*np.pi;r=np.sqrt(u);dr=t*(r*np.cos(a))[:,None]+b*(r*np.sin(a))[:,None]+n*np.sqrt(1-u)[:,None];org=p+n*.0012;loc,ri,_=ray.intersects_location(org,dr,multiple_hits=False);d=np.full(len(p),9.);d[ri]=np.linalg.norm(loc-org[ri],axis=1);acc+=np.clip(d/reach,0,1)**.6
        return acc/k
    return occlude
def calm(f,v,times=2):
    """Forty rays leave specks. Let every point agree with its neighbours."""
    e=np.vstack([f[:,:2],f[:,1:],f[:,::2]]);e=np.vstack([e,e[:,::-1]]);n=np.maximum(np.bincount(e[:,0],minlength=len(v)),1)
    for _ in range(times):v=.4*v+.6*np.bincount(e[:,0],v[e[:,1]],minlength=len(v))/n
    return v
def collect(order,shade=True,choices=()):
    """Join the pieces of every material, base pieces first, and shade them.

    choices lists what is never worn at once, stock first. Nothing is shaded
    by a piece that stands in for it, and shared pieces only by the stock."""
    known={};res={}
    def occlude(name,p,n):
        away=set()
        for slot in choices:
            own=next((o for o in slot if name in o),slot[0]);away|=set().union(*slot)-set(own)
        key=tuple(sorted(away))
        if key not in known:known[key]=occluder(away)
        return known[key](p,n)
    for k in order:
        names=list(dict.fromkeys(b['s'] for b in parts[k]));a=sorted(parts[k],key=lambda b:(b['g'],names.index(b['s'])));n=np.cumsum([0]+[len(b['p']) for b in a]);d={j:np.vstack([b[j] for b in a]) for j in 'p n uv c w run'.split()};d['f']=np.vstack([b['f']+o for b,o in zip(a,n)]);d['base']=3*sum(len(b['f']) for b in a if b['g']==0)
        # Where each piece lies in the list of triangles: name, start, count.
        runs=[];o=0
        for b in a:
            c=3*len(b['f'])
            if runs and runs[-1][0]==b['s']:runs[-1][2]+=c
            else:runs.append([b['s'],o,c])
            o+=c
        d['pieces']=runs
        if shade:
            for i,b in enumerate(a):
                at=slice(n[i],n[i+1]);d['c'][at,2]*=calm(b['f'],occlude(b['s'] or k,d['p'][at],d['n'][at]))
        res[k]=d;print(k,len(d['p']),'vertices',len(d['f']),'triangles')
    return res

"""The side of the horse laid flat: x along the trunk, a the length down from
the spine. Panels of leather and cloth are cut in this chart and laid at a
height above the skin."""
from fitting import *
G=['Spine','LRibs','RRibs']
XS=np.linspace(-.46,.60,107);TH=np.radians(np.linspace(0,150,241))
rm=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(P,F,process=False))
def chart():
    cy=np.interp(XS,[-.46,.1,.45,.6],[1.27,1.24,1.30,1.34]);o=np.stack(np.broadcast_arrays(XS[:,None],cy[:,None]+np.cos(TH)[None],-np.sin(TH)[None]),-1).reshape(-1,3).copy();dr=-np.stack(np.broadcast_arrays(np.zeros((len(XS),1)),np.cos(TH)[None],-np.sin(TH)[None]),-1).reshape(-1,3);o[:,2]-=1e-5
    loc,ray,_=rm.intersects_location(o,dr,multiple_hits=False);X=np.full((len(XS)*len(TH),3),np.nan);X[ray]=loc;X=X.reshape(len(XS),len(TH),3)
    for i in range(len(XS)):
        for k in (1,2):
            v=X[i,:,k];g=~np.isnan(v);X[i,:,k]=np.interp(TH,TH[g],v[g])
        X[i,:,0]=XS[i]
    X[...,1:]=gaussian_filter(X[...,1:],(2.0,2.5,0),mode='nearest');X[:,0,2]=0
    s=np.concatenate([np.zeros((len(XS),1)),np.cumsum(np.linalg.norm(np.diff(X,axis=1),axis=2),1)],1);A=np.linspace(0,.80,161);Y=np.stack([np.stack([np.interp(A,s[i],X[i,:,k]) for k in range(3)],1) for i in range(len(XS))])
    du=np.gradient(Y,XS,axis=0);dv=np.gradient(Y,A,axis=1);n=unit(np.cross(du,dv));n*=np.sign((n*(Y-np.array([0,1.2,0])*[0,1,0]-Y*[1,0,0])).sum(-1,keepdims=True));return A,Y,n
A,CY,CN=chart()
def on(x,a):
    g_=np.where(a<0,-1.,1.)[:,None];a=abs(a);i=np.clip((x-XS[0])/(XS[1]-XS[0]),0,len(XS)-1.001);j=np.clip(a/(A[1]-A[0]),0,len(A)-1.001);I,Jj=i.astype(int),j.astype(int);u,v=(i-I)[:,None],(j-Jj)[:,None];g=lambda T:(T[I,Jj]*(1-u)*(1-v)+T[I+1,Jj]*u*(1-v)+T[I,Jj+1]*(1-u)*v+T[I+1,Jj+1]*u*v);S_=np.where([True,True,False],1.,g_);return g(CY)*S_,unit(g(CN))*S_
def inside(e,c):
    r=np.zeros(len(c),bool)
    for a,b in zip(e,np.roll(e,1,0)):r^=((a[1]>c[:,1])!=(b[1]>c[:,1]))&(c[:,0]<(b[0]-a[0])*(c[:,1]-a[1])/(b[1]-a[1]+1e-15)+a[0])
    return r
def rimward(e,c):
    a,b=e[None],np.roll(e,-1,0)[None];ab=b-a;t=np.clip(((c[:,None]-a)*ab).sum(-1)/np.maximum((ab*ab).sum(-1),1e-15),0,1);return np.linalg.norm(c[:,None]-a-ab*t[...,None],axis=-1).min(1)
def sheet(outline,lift,thick,mat,step=.012,only=G,stitch=1.,bead=0.,beadmat=None,uvf=None,shade=.5,wall=None,round_=6):
    """A panel cut from the outline in chart coordinates and laid at lift(x,a,d) above the skin."""
    o=np.asarray(outline,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([o,o[:1]]),axis=0),axis=1))];n=int(L[-1]/step);u=np.linspace(0,L[-1],n,endpoint=False);oo=np.vstack([o,o[:1]]);e=np.stack([np.interp(u,L,oo[:,k]) for k in (0,1)],1)
    e=gaussian_filter1d(e,round_*.006/step,axis=0,mode='wrap');lo,hi=e.min(0),e.max(0);gx,gy=np.meshgrid(np.arange(lo[0],hi[0],step),np.arange(lo[1],hi[1],step*.87));gx[::2]+=step/2;c=np.stack([gx.ravel(),gy.ravel()],1)
    c=c[inside(e,c)];in_=rimward(e,c);c,in_=c[in_>step*.55],in_[in_>step*.55];q2=np.vstack([e,c]);D=np.r_[np.zeros(len(e)),in_];tri=Delaunay(q2).simplices;k=inside(e,q2[tri].mean(1));tri=tri[k]
    y,nn=on(q2[:,0],q2[:,1]);h=lift(q2[:,0],q2[:,1],D) if callable(lift) else np.full(len(q2),lift);top=y+nn*(h+thick)[:,None]
    fn=np.cross(top[tri[:,1]]-top[tri[:,0]],top[tri[:,2]]-top[tri[:,0]]);flip=(fn*nn[tri[:,0]]).sum(1)<0;tri[flip]=tri[flip][:,::-1]
    uv=q2 if uvf is None else uvf(q2,top,D);col=np.stack([np.clip(D/.1,0,1),np.full(len(D),stitch),np.ones(len(D)),np.full(len(D),shade)],1);w=weights(y,only);add(mat,top,tri,uv,col,w)
    ne=len(e);floor=np.full(ne,.0004) if wall is None else np.maximum(.0004,h[:ne]-wall);low=y[:ne]+nn[:ne]*floor[:,None];v=np.vstack([top[:ne],low]);i=np.arange(ne);j=(i+1)%ne;t2=np.vstack([np.c_[i,j,j+ne],np.c_[i,j+ne,i+ne]]);fn=np.cross(v[t2[:,1]]-v[t2[:,0]],v[t2[:,2]]-v[t2[:,0]])
    # outward is away from the interior of the panel
    ins=c[cKDTree(c).query(e)[1]] if len(c) else e.mean(0)[None].repeat(ne,0);iy,_n=on(ins[:,0],ins[:,1]);away=y[:ne]-iy
    if ((fn[:ne]*away).sum(1)).mean()<0:t2=t2[:,::-1]
    add(mat,v,t2,np.vstack([uv[:ne],uv[:ne]]),np.vstack([col[:ne]*[1,0,1,1],col[:ne]*[1,0,.55,1]]),np.vstack([w[:ne]]*2))
    if bead:
        pts=top[:ne]-nn[:ne]*thick*.35;tube(pts,bead,beadmat or mat,True,7,None,only,smooth_=False,shade=shade)
    return top,nn,q2

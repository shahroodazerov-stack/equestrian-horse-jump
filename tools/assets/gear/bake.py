"""A dense model with many pictures becomes a light one with a single picture: fewer faces, laid out flat again, and every dot of the new picture
asks the old surface what it looks like there. Needs numpy, scipy, xatlas and fast-simplification."""
import numpy as np
def scatter(parts,look,want,rng):
    """Points on the old surface, as many as it is large: place, slope of the face, corner slope, colour, roughness, metal."""
    A=[];
    for P,N,U,F,m in parts:T=P[F];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A.append(np.linalg.norm(n,axis=1)/2)
    total=sum(a.sum() for a in A);X=[];Q=[];C=[];R=[];V=[]
    for (P,N,U,F,m),a in zip(parts,A):
        k=a/total*want;k=np.floor(k+rng.random(len(k))).astype(int);i=np.repeat(np.arange(len(F)),k)
        if not len(i):continue
        r=rng.random((len(i),2));o=r.sum(1)>1;r[o]=1-r[o];w=np.stack([1-r.sum(1),r[:,0],r[:,1]],1)[...,None];f=F[i];x=(P[f]*w).sum(1);n=(N[f]*w).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        c,q,alpha=look(m,(U[f]*w).sum(1));ok=alpha>.4;X.append(x[ok]);Q.append(n[ok]);C.append(c[ok]);R.append(q[ok])
        T=P[f];g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);V.append((g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-12))[ok])
    return [np.concatenate(a) for a in(X,Q,C,R,V)]
def light(parts,most,gap=None):
    import fast_simplification as fs
    o=np.cumsum([0]+[len(p[0]) for p in parts]);P=np.concatenate([p[0] for p in parts]);F=np.concatenate([p[3]+e for p,e in zip(parts,o)]);size=np.ptp(P,0).max()
    q=np.round(P/size*(gap or 6000)).astype('i8');_,first,back=np.unique(q,axis=0,return_index=True,return_inverse=True);F=back.reshape(-1)[F];P=P[first];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];F=F[np.unique(np.sort(F,1),axis=0,return_index=True)[1]]
    if len(F)>most:P,F=fs.simplify(P.astype('f4'),F.astype('u4'),target_count=most,agg=5)
    # Hundreds of loose screws and grilles stop it early. Then what lies in one small cube becomes one corner, in cubes as small as will do.
    if len(F)>1.25*most:
        def lump(n):
            q=np.floor((P-P.min(0))/size*n).astype('i8');_,k=np.unique(q,axis=0,return_inverse=True);k=k.reshape(-1);m=np.bincount(k);R=np.stack([np.bincount(k,P[:,j])/m for j in range(3)],1);G=k[F];G=G[(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,0]!=G[:,2])]
            return R,G[np.unique(np.sort(G,1),axis=0,return_index=True)[1]] if len(G) else G
        lo,hi=5,600
        while hi-lo>max(1,lo*.05):
            mid=(lo+hi)/2;lo,hi=(mid,hi) if len(lump(mid)[1])<2.0*most else (lo,mid)
        P,F=lump(lo)
        if len(F)>most:P,F=fs.simplify(P.astype('f4'),F.astype('u4'),target_count=most,agg=6)
    return np.asarray(P,'f8'),np.asarray(F,'i8')
def smooth(P,F,sharp=.55):
    """Slopes at the corners of each face: faces that meet in less than about 57 degrees share them."""
    T=P[F];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);u=n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-15);order=np.argsort(F.reshape(-1),kind='stable');face=order//3;v=F.reshape(-1)[order];start=np.flatnonzero(np.r_[True,v[1:]!=v[:-1]]);out=np.zeros((len(F)*3,3))
    for a,b in zip(start,np.r_[start[1:],len(v)]):
        f=face[a:b];d=u[f]@u[f].T>sharp;s=d@n[f];out[order[a:b]]=s/(np.linalg.norm(s,axis=1,keepdims=True)+1e-15)
    return out
def rebake(parts,look,most,px,seed=1,want=2_500_000,gap=None):
    """parts: (P,N,U,F,material). look(material,uv) gives colour, (rough, metal) and cover. Returns P,N,U,F and the two pictures of px dots."""
    import xatlas
    from scipy.spatial import cKDTree
    from scipy.ndimage import distance_transform_edt
    rng=np.random.default_rng(seed);X,Q,C,R,V=scatter(parts,look,want,rng);P,F=light(parts,most,gap);K=smooth(P,F)
    # Each corner of its own first: a hard edge is a seam as well.
    c=np.concatenate([np.round(P[F].reshape(-1,3)*1e5),np.round(K*50)],1).astype('i8');_,first,back=np.unique(c,axis=0,return_index=True,return_inverse=True);p=P[F].reshape(-1,3)[first];k=K[first];f=back.reshape(-1).reshape(-1,3)
    at=xatlas.Atlas();at.add_mesh(p.astype('f4'),f.astype('u4'),k.astype('f4'));o=xatlas.PackOptions();o.resolution=px;o.padding=2;o.bilinear=True;co=xatlas.ChartOptions();co.max_cost=8;at.generate(co,o);m,g,uv=at[0];uv=np.asarray(uv,'f8');w=max(at.width,at.height);uv*=[at.width/w,at.height/w]
    p=p[m];k=k[m];g=np.asarray(g,'i8')
    # Which face covers each dot.
    who=np.full((px,px),-1);bar=np.zeros((px,px,2))
    for i,t in enumerate(g):
        a,b,c_=uv[t]*px-.5;x0,y0=np.floor(np.minimum(np.minimum(a,b),c_)).astype(int).clip(0,px-1);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c_)).astype(int).clip(0,px-1);x,y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(b[0]-a[0])*(c_[1]-a[1])-(b[1]-a[1])*(c_[0]-a[0])
        if abs(d)<1e-9:continue
        u=((x-a[0])*(c_[1]-a[1])-(y-a[1])*(c_[0]-a[0]))/d;v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/d;e=.6/np.sqrt(abs(d));ok=(u>=-e)&(v>=-e)&(u+v<=1+e);who[y[ok],x[ok]]=i;bar[y[ok],x[ok]]=np.stack([u[ok],v[ok]],1)
    y,x=np.nonzero(who>=0);t=g[who[y,x]];b=bar[y,x].clip(0,1);b=np.stack([1-b.sum(1),b[:,0],b[:,1]],1)[...,None];pos=(p[t]*b).sum(1);nor=(k[t]*b).sum(1);nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9
    # The nearest places of the old surface that look the same way.
    size=np.ptp(P,0).max();tree=cKDTree(np.concatenate([X,V*size*.02],1));_,j=tree.query(np.concatenate([pos,nor*size*.02],1),k=5,workers=-1);col=C[j].mean(1);rm=R[j].mean(1);q=Q[j].mean(1);q/=np.linalg.norm(q,axis=1,keepdims=True)+1e-9
    e1,e2=p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]];d1,d2=uv[t[:,1]]-uv[t[:,0]],uv[t[:,2]]-uv[t[:,0]];r=1/np.where(abs(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1])<1e-12,1e-12,d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1])
    # The picture runs down, the slope is meant upwards: as in glTF, green looks up.
    T=(e1*d2[:,1:]-e2*d1[:,1:])*r[:,None];B=-(e2*d1[:,:1]-e1*d2[:,:1])*r[:,None]
    un=lambda a:a/(np.linalg.norm(a,axis=1,keepdims=True)+1e-12)
    T=un(T-nor*(T*nor).sum(1,keepdims=True));B=un(B-nor*(B*nor).sum(1,keepdims=True));z=np.maximum((q*nor).sum(1),.25);s=np.stack([(q*T).sum(1),(q*B).sum(1)],1);l=np.sqrt((s*s).sum(1)+z*z)[:,None]
    colour=np.zeros((px,px,3),'f4');relief=np.zeros((px,px,4),'f4')+[.5,.5,.8,0];colour[y,x]=col;relief[y,x,:2]=.5+.5*s/l;relief[y,x,2:]=rm
    i=distance_transform_edt(who<0,return_distances=False,return_indices=True);return p,k,uv,g,colour[i[0],i[1]],relief[i[0],i[1]]
def painter(g,blank=()):
    """look() for the materials of a glTF."""
    seen={}
    def look(i,uv):
        if i not in seen:
            m=g.mat(i);p=m.get('pbrMetallicRoughness') or {};old=(m.get('extensions') or {}).get('KHR_materials_pbrSpecularGlossiness') or {};c=p.get('baseColorTexture') or old.get('diffuseTexture');f=p.get('baseColorFactor') or old.get('diffuseFactor') or [1,1,1,1]
            a=np.array(g.image(c,'RGBA'),'u1') if c else None
            for z in blank:
                if a is not None and z[0] in m.get('name',''):h,w=a.shape[:2];a[int(z[2]*h):int(z[4]*h),int(z[1]*w):int(z[3]*w),:3]=z[5:8]
            o=p.get('metallicRoughnessTexture');b=np.asarray(g.image(o,'RGB'),'u1') if o else None
            seen[i]=(a,np.array(f[:3],'f8'),b,p.get('roughnessFactor',1-old.get('glossinessFactor',.4) if old else 1),p.get('metallicFactor',0 if old else 1),m.get('alphaMode','OPAQUE'))
        a,f,b,r,m,mode=seen[i];n=len(uv);u=uv%1
        def at(q):h,w=q.shape[:2];return q[np.minimum((u[:,1]*h).astype(int),h-1),np.minimum((u[:,0]*w).astype(int),w-1)]/255
        c=at(a) if a is not None else np.ones((n,4));alpha=c[:,3] if mode!='OPAQUE' else np.ones(n);c=np.clip((c[:,:3]**2.2*f),0,1)**(1/2.2);o=at(b) if b is not None else np.ones((n,3));return c,np.stack([o[:,1]*r,o[:,2]*m],1),alpha
    return look

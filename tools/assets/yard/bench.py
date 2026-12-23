"""The workbench of the yard: planks, round bars, straps, light in the corners
and a small GLB writer. Shared by props.py. Metres, Y up.
Colour channels: r distance to the nearest edge / 0.1, g a tone of its own for
each piece, b how much of the sky is seen, a wear and grease."""
import json,struct,numpy as np,trimesh,bpy,bmesh
from scipy.ndimage import gaussian_filter1d
rng=np.random.default_rng(77)
def unit(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def normals(p,f):
    a,b,c=p[f[:,0]],p[f[:,1]],p[f[:,2]];fn=np.cross(b-a,c-a);n=np.zeros_like(p)
    for k in range(3):np.add.at(n,f[:,k],fn)
    return unit(n)
def hashed(p,s=0):
    q=np.floor(p).astype(np.int64);h=(q[:,0]*73856093)^(q[:,1]*19349663)^(q[:,2]*83492791)^(s*2654435761);h=(h^(h>>13))*1274126177&0x7fffffff;return (h%100003)/100003.
def noise(p,s=0):
    i=np.floor(p);f=p-i;f=f*f*(3-2*f);o=np.zeros(len(p))
    for x in (0,1):
        for y in (0,1):
            for z in (0,1):
                w=np.where(x,f[:,0],1-f[:,0])*np.where(y,f[:,1],1-f[:,1])*np.where(z,f[:,2],1-f[:,2]);o+=w*hashed(i+[x,y,z],s)
    return o
parts={}
def add(mat,p,f,uv,col,n=None,set_='',group=''):
    p=np.asarray(p,float);f=np.asarray(f,int);parts.setdefault((group,mat),[]).append(dict(p=p,f=f,uv=np.asarray(uv,float),c=np.asarray(col,float),n=normals(p,f) if n is None else n))
# Plank edges in the CC0 scan, in shares of its width of 1.5 metres.
CLEAR=[(220,585),(602,825),(838,1115),(1570,1868)]
def board(size,at=(0,0,0),turn=None,along=1,bevel=.004,cut=.05,wear=0.,chew=None,group='',mat='wood',dent=.0009):
    """A sawn board. `along` is the axis of the grain, `chew` moves the surface."""
    w=np.array(size,float);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);
    for v in bm.verts:v.co=[v.co[k]*w[k] for k in range(3)]
    # Cut across the grain so that edges can wander.
    for ax in range(3):
        n=int(w[ax]/cut)
        for k in range(1,n):
            c=[0,0,0];c[ax]=-w[ax]/2+w[ax]*k/n;no=[0,0,0];no[ax]=1;bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=c,plane_no=no)
    sharp=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle()>1.]
    bmesh.ops.bevel(bm,geom=sharp,offset=bevel,segments=3,profile=.5,affect='EDGES',clamp_overlap=True);bmesh.ops.triangulate(bm,faces=bm.faces[:]);bm.normal_update()
    bm.verts.ensure_lookup_table();p=np.array([v.co[:] for v in bm.verts]);f=np.array([[v.index for v in q.verts] for q in bm.faces]);bm.free()
    q=np.sort(w/2-np.abs(p),axis=1);edge=q[:,1]                       # second smallest is the way to the edge on a face
    n=normals(p,f);s=int(rng.integers(1e6));p=p-n*(dent*2*noise(p*38,s)+.0016*noise(p*[9,9,9],s+1)*np.exp(-edge/.006))[:,None]
    if chew is not None:p=chew(p,n)
    # One stretch of one plank of the scan for each board, its own.
    a=along;b,c=[k for k in range(3) if k!=a];A,B=CLEAR[int(rng.integers(len(CLEAR)))];A,B=A/2048*1.5,B/2048*1.5
    # Split vertices by the face they look at, so that each side has flat coordinates.
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);side=np.abs(fn/np.maximum(w[None],1e-3)**0);ax=side.argmax(1);P_=[];F_=[];U=[];N_=[];E=[];o=0;u0=rng.random()*1.5
    width=max(w[b],w[c]);span=min(1.,(B-A)/width);x0=A+rng.random()*max(0,(B-A)-width*span)
    for k in range(3):
        g=f[ax==k]
        if not len(g):continue
        ids,inv=np.unique(g,return_inverse=True);v=p[ids];across=v[:,c]+w[c]/2 if k==b else v[:,b]+w[b]/2
        if k==a:uv=np.stack([x0+(v[:,b]+w[b]/2)*span,u0+(v[:,c])*.35],1)
        else:uv=np.stack([x0+across*span,u0+v[:,a]],1)
        P_.append(v);F_.append(inv.reshape(-1,3)+o);U.append(uv/1.5);N_.append(n[ids]);E.append(edge[ids]);o+=len(ids)
    p=np.vstack(P_);f=np.vstack(F_);n=np.vstack(N_);e=np.concatenate(E);col=np.stack([np.clip(e/.1,0,1),np.full(len(p),rng.random()),np.ones(len(p)),np.full(len(p),wear)],1)
    if turn is not None:R=np.asarray(turn,float);p=p@R.T;n=n@R.T
    add(mat,p+np.asarray(at,float),f,np.vstack(U),col,n,group=group)
def rotz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def rotx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def roty(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def spline(pts,step=.006,closed=False):
    pts=np.asarray(pts,float);q=np.vstack([pts[-2:],pts,pts[:3]]) if closed else np.vstack([2*pts[0]-pts[1],pts,2*pts[-1]-pts[-2]]);o=[]
    for i in range(1 if not closed else 1,len(q)-2 if not closed else len(q)-3):
        a,b,c,e=q[i-1:i+3];t=np.linspace(0,1,24,endpoint=False)[:,None];o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3))
    o=np.vstack(o+([] if closed else [q[-2][None]]))
    if closed:o=o[24:]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([o,o[:1]]) if closed else o,axis=0),axis=1))];n=max(4,int(round(s[-1]/step)));u=np.linspace(0,s[-1],n,endpoint=not closed);oo=np.vstack([o,o[:1]]) if closed else o
    return np.stack([np.interp(u,s,oo[:,k]) for k in range(3)],1)
def grid(nu,nv,closed=False):
    a=np.arange(nu*nv).reshape(nu,nv);i=np.arange(nu if closed else nu-1);j=(i+1)%nu;A,B,C,D=a[i][:,:-1],a[j][:,:-1],a[j][:,1:],a[i][:,1:]
    return np.vstack([np.c_[A.ravel(),B.ravel(),C.ravel()],np.c_[A.ravel(),C.ravel(),D.ravel()]])
def tube(pts,r,mat,closed=False,sides=10,step=.004,smooth=True,group='',wear=.5,caps=True):
    x=spline(pts,step,closed) if smooth else np.asarray(pts,float);nu=len(x);t=unit(np.roll(x,-1,0)-np.roll(x,1,0)) if closed else unit(np.gradient(x,axis=0));v=unit(np.cross(t[0],[.2,1.,.31]));a=np.zeros_like(x)
    for i in range(nu):v=unit(v-t[i]*(v@t[i]));a[i]=v
    b=np.cross(t,a);th=np.linspace(0,2*np.pi,sides+1);rr=np.broadcast_to(np.asarray(r,float),(nu,));d=a[:,None]*np.cos(th)[None,:,None]+b[:,None]*np.sin(th)[None,:,None];pos=x[:,None]+rr[:,None,None]*d;g=grid(nu,sides+1,closed)
    if np.cross(pos[1,0]-pos[0,0],pos[0,1]-pos[0,0])@(pos[0,0]-x[0])<0:g=g[:,::-1]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];uv=np.stack([np.repeat(s[:,None],sides+1,1),np.repeat((th*rr.mean())[None],nu,0)],-1).reshape(-1,2);q=pos.reshape(-1,3);add(mat,q,g,uv,np.tile([.3,rng.random(),1,wear],(len(q),1)),unit(d.reshape(-1,3)),group=group)
    if caps and not closed:
        for e,s_ in ((0,-1),(nu-1,1)):
            k=pos[e,:-1];c=np.vstack([k,x[e]]);m=len(k);tri=np.array([[i,(i+1)%m,m] for i in range(m)])
            if np.cross(c[tri[0,1]]-c[tri[0,0]],c[m]-c[tri[0,0]])@(t[e]*s_)<0:tri=tri[:,::-1]
            add(mat,c,tri,c[:,:2],np.tile([.05,.5,1,wear],(m+1,1)),np.tile(t[e]*s_,(m+1,1)),group=group)
    return x
def lathe(profile,mat,n=40,at=(0,0,0),turn=None,group='',wear=.3):
    pr=np.asarray(profile,float);th=np.linspace(0,2*np.pi,n+1);p=np.stack([pr[:,0:1]*np.cos(th),np.repeat(pr[:,1:2],n+1,1),pr[:,0:1]*np.sin(th)],-1);g=grid(len(pr),n+1);q=p.reshape(-1,3);nn=normals(q,g).reshape(len(pr),n+1,3);nn[:,0]=nn[:,-1]=unit(nn[:,0]+nn[:,-1])
    if (nn[len(pr)//3]*p[len(pr)//3]*[1,0,1]).sum()<0:g=g[:,::-1];nn=-nn
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))];uv=np.stack([np.repeat((th*pr[:,0].max())[None],len(pr),0),np.repeat(s[:,None],n+1,1)],-1).reshape(-1,2);nn=nn.reshape(-1,3)
    if turn is not None:q=q@np.asarray(turn).T;nn=nn@np.asarray(turn).T
    add(mat,q+np.asarray(at),g,uv,np.tile([.3,rng.random(),1,wear],(len(q),1)),nn,group=group)
def shade(groups=None,reach=.5,rays=48,ground=True,extra=()):
    """How much of the sky each vertex of a group can see within reach."""
    for g in groups or sorted({k[0] for k in parts}):
        own=[a for k,v in parts.items() if k[0]==g for a in v];P=[a['p'] for a in own]+[e[0] for e in extra];F=[];o=0
        for a in own:F.append(a['f']+o);o+=len(a['p'])
        for e in extra:F.append(e[1]+o);o+=len(e[0])
        if ground:P.append(np.array([[-9,0,-9],[9,0,-9],[9,0,9],[-9,0,9.]]));F.append(np.array([[0,2,1],[0,3,2]])+o)
        ray=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(np.vstack(P),np.vstack(F),process=False));q=np.random.default_rng(5)
        for a in own:
            p,n=a['p'],a['n'];t=unit(np.cross(n,np.where(abs(n[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]])));b=np.cross(n,t);s=np.zeros(len(p))
            for i in range(rays):
                u=(i+q.random(len(p)))/rays;w=q.random(len(p))*2*np.pi;r=np.sqrt(u);d=t*(r*np.cos(w))[:,None]+b*(r*np.sin(w))[:,None]+n*np.sqrt(1-u)[:,None];org=p+n*.0015;loc,ri,_=ray.intersects_location(org,d,multiple_hits=False);h=np.full(len(p),1e3);h[ri]=np.linalg.norm(loc-org[ri],axis=1);s+=np.clip(h/reach,0,1)**.7
            a['c'][:,2]*=s/rays
def write(path):
    js=dict(asset=dict(version='2.0',generator='tools/assets/yard'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],buffers=[]);blob=bytearray()
    def acc(x,ty,ct,target,norm=False,mm=False,stride=0):
        while len(blob)%4:blob.append(0)
        b=x.tobytes();js['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b),target=target));blob.extend(b)
        if stride:js['bufferViews'][-1]['byteStride']=stride
        a=dict(bufferView=len(js['bufferViews'])-1,componentType=ct,count=len(x),type=ty)
        if norm:a['normalized']=True
        if mm:a['min']=x.min(0).tolist();a['max']=x.max(0).tolist()
        js['accessors'].append(a);return len(js['accessors'])-1
    for (g,m),v in sorted(parts.items()):
        o=np.cumsum([0]+[len(a['p']) for a in v]);p=np.vstack([a['p'] for a in v]).astype('f4');n=np.vstack([a['n'] for a in v]);uv=np.vstack([a['uv'] for a in v]).astype('f4');c=np.vstack([a['c'] for a in v]);f=np.vstack([a['f']+k for a,k in zip(v,o)])
        n8=np.zeros((len(n),4),'i1');n8[:,:3]=np.round(n*127);c8=np.round(np.clip(c,0,1)*255).astype('u1');it=('u2',5123) if len(p)<65535 else ('u4',5125)
        at=dict(POSITION=acc(p,'VEC3',5126,34962,mm=True),NORMAL=acc(n8,'VEC3',5120,34962,True,stride=4),TEXCOORD_0=acc(uv,'VEC2',5126,34962),COLOR_0=acc(c8,'VEC4',5121,34962,True));ix=acc(f.ravel().astype(it[0]),'SCALAR',it[1],34963)
        js['meshes'].append(dict(name=g+':'+m,primitives=[dict(attributes=at,indices=ix,extras=dict(group=g,part=m))]));js['nodes'].append(dict(name=g+':'+m,mesh=len(js['meshes'])-1));js['scenes'][0]['nodes'].append(len(js['nodes'])-1);print(g,m,len(p),'vertices',len(f),'triangles')
    while len(blob)%4:blob.append(0)
    js['buffers']=[dict(byteLength=len(blob))];t=json.dumps(js,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(path,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(t)+8+len(blob))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(blob),b'BIN\0')+bytes(blob));print(path,round((20+len(t)+8+len(blob))/1e6,2),'MB')
def read(path):
    CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NN=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16);b=open(path,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);d=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=np.dtype(CT[a['componentType']]);k=NN[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',t.itemsize*k);x=np.lib.stride_tricks.as_strided(np.frombuffer(d,'u1',(a['count']-1)*st+t.itemsize*k,o),(a['count'],t.itemsize*k),(st,1)).copy().view(t)
        return np.maximum(x/{'i1':127,'u1':255,'<i2':32767,'<u2':65535}[CT[a['componentType']]],-1) if a.get('normalized') else x
    return j,acc

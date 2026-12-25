"""python3 neck.py BODY.glb OUT.glb [LITE.glb LITE-OUT.glb]          after flesh.py, before hoof.py
python3 neck.py hair BODY.glb HAIR.glb OUT.glb                      once each, for hair.glb and plaits.glb
python3 neck.py tack BODY.glb TACK.glb OUT.glb                      once, for the bridle and all that lies on the neck
A neck as one sees it from the saddle.

The sculpt had a post there: 23 to 24 cm broad from the shoulder to the ears, flat on top, broadest behind the ears. In a living
warmblood (bay-back-from-ahead, back-from-ahead) the crest is an edge, the neck is narrowest a hand behind the ears, at 15 to 18 cm, and opens
from there to the rider, until it runs into the shoulder without a step.

BROAD says how far the skin stands from the middle at so many centimetres under the crest, as it was and as it is to be. The
way along the crest is counted from the withers. Only the breadth changes: crest, throat, the root where the breastplate
lies, the face from the eyes on, the order of the points and all weights stay."""
import json,os,struct,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
DEEP=[.010,.020,.030,.050,.070,.100,.140,.180,.220,.280,.340]
ROOT=.52 # where the crest leaves the withers, metres ahead
# Way along the crest: millimetres before, millimetres now.
BROAD={
 .00:([32,45,54,69,83,98,111,119,124,125,127],[30,43,53,69,83,98,111,119,124,125,127]),
 .07:([32,44,52,67,81,97,110,119,122,119,117],[25,37,46,63,79,97,111,120,123,119,117]),
 .14:([31,42,49,64,80,96,111,119,121,116,96],[20,31,40,56,71,89,106,116,119,115,96]),
 .21:([29,39,46,63,81,98,112,119,117,109,70],[16,26,34,49,63,81,98,109,111,106,70]),
 .28:([30,39,45,64,86,103,116,121,115,94,54],[14,23,31,45,58,75,92,102,102,89,54]),
 .35:([30,39,47,68,88,107,121,121,109,74,34],[13,21,29,43,55,71,87,95,93,71,34]),
 .42:([30,40,50,76,98,118,129,114,99,99,99],[14,22,30,44,57,74,89,93,94,97,98]),
 .49:([31,43,58,93,114,131,130,131,138,138,135],[16,26,36,55,72,92,107,119,129,134,135]),
 .56:([31,45,65,102,119,132,129,140,141,138,135],[21,33,49,80,100,117,122,135,139,138,135]),
 .63:([46,68,82,100,115,127,136,143,142,137,134],[42,64,79,98,113,126,136,143,142,137,134])}
class Neck:
    def __init__(s,b):
        import trimesh
        from scipy.interpolate import RegularGridInterpolator
        from scipy.ndimage import gaussian_filter1d
        h=b.half;ray=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(b.p[:h],b.left,process=False));x=np.linspace(.36,1.17,163);k=len(x)
        at,i,_=ray.intersects_location(np.c_[x,np.full(k,4.),np.full(k,-.0008)],np.tile((0,-1.,0),(k,1)),multiple_hits=False);y=np.interp(x,x[np.sort(i)],at[np.argsort(i)][:,1]);y=gaussian_filter1d(y,3,mode='nearest')
        s.c=np.c_[x,y];t=np.gradient(s.c,axis=0);s.t=t/np.linalg.norm(t,axis=1)[:,None];l=np.r_[0,np.cumsum(np.hypot(*np.diff(s.c,axis=0).T))];s.l=l-np.interp(ROOT,x,l)
        L=np.array(sorted(BROAD));old,new=(np.array([BROAD[q][j] for q in L],float)*1e-3 for j in (0,1))
        # Finer than the table, and round: a corner between two rows is a ridge in the light.
        from scipy.interpolate import RectBivariateSpline
        D=np.r_[0,DEEP,.40,.60];pad=lambda a:np.c_[a[:,:1],a,a[:,-1:],a[:,-1:]];r=pad(new/old);L_=np.r_[-.30,-.07,L,.70,.90];r=np.r_[np.ones((2,r.shape[1])),r,np.ones((2,r.shape[1]))]
        g,h_=np.linspace(-.3,.9,241),np.linspace(0,.6,121);fine=RegularGridInterpolator((L_,D),r)(np.stack(np.meshgrid(g,h_,indexing='ij'),-1))
        from scipy.ndimage import gaussian_filter
        fine=gaussian_filter(fine,(5,2.0),mode='nearest');s.share=RegularGridInterpolator((g,h_),fine,bounds_error=False,fill_value=1.)
        w=RegularGridInterpolator((L,np.array(DEEP)),old,bounds_error=False,fill_value=None);s.was=lambda q:np.maximum(w(np.c_[np.clip(q[:,0],L[0],L[-1]),np.clip(q[:,1],DEEP[0],DEEP[-1])]),.01)
    def where(s,p):
        """How far along the crest and how far under it, square to it."""
        from scipy.spatial import cKDTree
        j=cKDTree(s.c).query(p[:,:2])[1];d=p[:,:2]-s.c[j];t=s.t[j];return np.c_[s.l[j]+(d*t).sum(1),np.abs(d[:,0]*t[:,1]-d[:,1]*t[:,0])]
    def __call__(s,p,skin=True):
        q=p.copy();on=np.where((p[:,0]>.40)&(p[:,0]<1.06)&(p[:,1]>1.30))[0]
        if not len(on):return q
        k=s.where(p[on]);r=1+(s.share(k)-1)*ease(1.045,.965,p[on,0])*ease(1.36,1.46,p[on,1]);z=np.abs(p[on,2])
        if skin:q[on,2]=p[on,2]*r
        else:
            # Hair keeps its thickness: what lies outside of the skin goes in with it and is not squeezed.
            w=s.was(k);q[on,2]=np.sign(p[on,2])*np.where(z<w,z*r,w*r+z-w)
        return q
class Poll:
    """From the saddle he was broadest just behind the ears: 28 cm from the jaw to the wings of the atlas, as much as at the
    eyes. A living one is broadest at the eyes, and behind the headpiece the head runs into the neck without a shoulder."""
    def __init__(s,p,b):
        import trimesh
        g,h=np.meshgrid(np.arange(.90,1.20,.004),np.arange(1.45,2.24,.004),indexing='ij');o=np.c_[g.ravel(),h.ravel(),np.full(g.size,-.5)];w=np.zeros(g.size)
        m=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(p,b.left,process=False))
        at,i,_=m.intersects_location(o,np.tile((0,0,1.),(g.size,1)),multiple_hits=False);w[i]=-at[:,2]
        from scipy.interpolate import RegularGridInterpolator
        s.was=RegularGridInterpolator((g[:,0],h[0]),w.reshape(g.shape),bounds_error=False,fill_value=0.)
    def __call__(s,p,skin=True):
        q=p.copy();x,y,z=p.T;r=1-.18*ease(.955,1.01,x)*(1-ease(1.07,1.145,x))*ease(1.50,1.62,y)
        if skin:q[:,2]=z*r
        else:w=s.was(p[:,:2]);a=np.abs(z);q[:,2]=np.sign(z)*np.where(a<w,a*r,w*r+a-w)
        return q
class Both:
    def __init__(s,b):s.neck=Neck(b);s.poll=Poll(s.neck(b.p[:b.half]),b)
    def __call__(s,p,skin=True):return s.poll(s.neck(p,skin),skin)
def edit(src,out,go,mark):
    raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=bytearray(raw[28+size:])
    if doc.get('extras',{}).get(mark):raise SystemExit(os.path.basename(src)+' has been through this already ('+mark+'). Take the one before it.')
    def view(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];k,full=bound.KIND[a['componentType']];c=bound.WIDE[a['type']];step=v.get('byteStride') or c*np.dtype(k).itemsize
        return a,np.ndarray((a['count'],c),k,data,v.get('byteOffset',0)+a.get('byteOffset',0),(step,np.dtype(k).itemsize)),(full if a.get('normalized') else 1.)
    for m in doc['meshes']:
        for q in m['primitives']:
            at=q['attributes'];pa,P,_=view(at['POSITION']);assert P.dtype.kind=='f';_,N,full=view(at['NORMAL']);I=view(q['indices'])[1].reshape(-1,3).astype(np.int64);p=P.astype(float);n=unit(N/full);new,M=go(p,n,I);on=(np.abs(new-p).max(1)>1e-6)|(np.abs(M-n).max(1)>1e-3)
            if not on.any():continue
            P[on]=new[on];N[on]=np.round(M[on]*full) if N.dtype.kind=='i' else M[on];pa['min'],pa['max']=P.min(0).tolist(),P.max(0).tolist()
            if 'TANGENT' in at:_,T,g=view(at['TANGENT']);t=unit(T[:,:3]/g);t=unit(t-M*(t*M).sum(1)[:,None]);T[on,:3]=np.round(t[on]*g) if T.dtype.kind=='i' else t[on]
            print(os.path.basename(out),'points moved',int(on.sum()),'at most',round(1e3*np.linalg.norm(new-p,axis=1).max(),1),'mm')
    doc.setdefault('extras',{})[mark]=1;j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(data))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(data),0x4E4942)+bytes(data))
def faces(p,f,n):
    a,b,c=(p[f[:,k]] for k in range(3));w=np.cross(b-a,c-a);key,of=np.unique(np.round(p,6),axis=0,return_inverse=True);of=of.ravel();o=np.zeros((len(key),3))
    for k in range(3):np.add.at(o,of[f[:,k]],w)
    return unit(o)[of]
def skin(H):
    def go(p,n,f):q=H(p);d=faces(q,f,n)-faces(p,f,n);d[np.abs(q-p).max(1)<1e-7]*=.0;return q,unit(n+d)
    return go
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0] in('hair','tack'):H=Both(bound.load(a[1]));edit(a[2],a[3],(lambda p,n,f:(H(p,False),n)) if a[0]=='hair' else skin(lambda p:H(p,False)),'neck')
    else:
        H=Both(bound.load(a[0]));edit(a[0],a[1],skin(H),'neck')
        if len(a)>3:edit(a[2],a[3],skin(H),'neck')

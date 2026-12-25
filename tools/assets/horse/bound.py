"""The finished body, read back from public/horse/body.glb.

The sculpt that body.py, clean.py, unwrap.py and export.py start from is not
part of the repository. Everything later in the line needs only the surface,
its weights and its texture coordinates, and the model holds all of them.
Both halves are stored, the left one (z<0) first. They share one half of
texture coordinates, so maps are painted on the left half."""
import json,os,struct,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))
BODY=os.environ.get('BODY') or os.path.join(HERE,'../../../public/horse/body.glb')
KIND={5120:('i1',127.),5121:('u1',255.),5122:('<i2',32767.),5123:('<u2',65535.),5125:('<u4',1.),5126:('<f4',1.)}
WIDE=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4)
class Bound:
    """p, n, t, uv, w (dense, one column a joint), f; left is the painted half."""
def load(path=BODY):
    raw=open(path,'rb').read();size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=raw[28+size:]
    def take(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];kind,full=KIND[a['componentType']];c=WIDE[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);step=v.get('byteStride') or c*np.dtype(kind).itemsize
        x=np.ndarray((a['count'],c),kind,data,o,(step,np.dtype(kind).itemsize)).copy();return x/full if a.get('normalized') else x
    q=doc['meshes'][0]['primitives'][0];at=q['attributes'];b=Bound()
    names=[doc['nodes'][j]['name'] for j in doc['skins'][0]['joints']];b.joints=names
    b.p=take(at['POSITION']).astype(float);b.n=take(at['NORMAL']).astype(float);T=take(at['TANGENT']);b.t=T[:,:3].astype(float);b.hand=np.sign(T[:,3]);b.uv=take(at['TEXCOORD_0']).astype(float)
    j,w=take(at['JOINTS_0']).astype(int),take(at['WEIGHTS_0']);b.w=np.zeros((len(b.p),len(names)))
    for k in range(4):np.add.at(b.w,(np.arange(len(j)),j[:,k]),w[:,k])
    b.f=take(q['indices']).astype(np.int64).reshape(-1,3);b.half=len(b.p)//2
    b.left=b.f[(b.f<b.half).all(1)]
    return b
def raster(uv,tri,S,pad=5.):
    """For every texel the triangle that covers it, or lies within pad texels, and the weights of its corners."""
    import numba as nb
    @nb.njit(cache=True)
    def run(uv,tri,S,pad):
        ids=np.full((S,S),-1,np.int32);w=np.zeros((S,S,3),np.float32);best=np.full((S,S),1e9,np.float32)
        for k in range(len(tri)):
            a,b,c=uv[tri[k,0]],uv[tri[k,1]],uv[tri[k,2]];den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            if abs(den)<1e-14:continue
            x0=max(0,int(min(a[0],b[0],c[0])*S-pad));x1=min(S-1,int(max(a[0],b[0],c[0])*S+pad));y0=max(0,int(min(a[1],b[1],c[1])*S-pad));y1=min(S-1,int(max(a[1],b[1],c[1])*S+pad))
            for y in range(y0,y1+1):
                for x in range(x0,x1+1):
                    u,v=(x+.5)/S,(y+.5)/S;s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/den;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/den;r=1-s-t
                    o=max(-s,-t,-r,0.)
                    if o>0:
                        s,t=min(max(s,0.),1.),min(max(t,0.),1.);e=s+t
                        if e>1:s/=e;t/=e
                        o=np.hypot(a[0]+s*(b[0]-a[0])+t*(c[0]-a[0])-u,a[1]+s*(b[1]-a[1])+t*(c[1]-a[1])-v)*S;r=1-s-t
                        if o>pad:continue
                    if o<best[y,x]:best[y,x]=o;ids[y,x]=k;w[y,x,0]=r;w[y,x,1]=s;w[y,x,2]=t
        return ids,w
    return run(uv,tri,S,pad)
def unit(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
class Texels:
    """The skin of the painted half, texel by texel: on, X, N, T, B and at() for anything known at the vertices."""
    def __init__(s,b,S,pad=5.):
        s.S=S;ids,w=raster(b.uv,b.left,S,pad);s.on=ids>=0;s.v=b.left[ids[s.on]];s.w=w[s.on][...,None].astype(float)
        s.X=s.at(b.p);s.N=unit(s.at(b.n));T=s.at(b.t);s.T=unit(T-s.N*(T*s.N).sum(1)[:,None]);s.B=np.cross(s.N,s.T)
    def at(s,a):return (a[s.v]*(s.w if a.ndim>1 else s.w[...,0])).sum(1)
    def image(s,*channels):
        """Lay the values out as a picture and carry the edge of every chart outwards."""
        from scipy.ndimage import distance_transform_edt
        o=np.zeros((s.S,s.S,len(channels)));o[s.on]=np.stack(channels,1);k=distance_transform_edt(~s.on,return_distances=False,return_indices=True);return np.clip(o[k[0],k[1]][::-1],0,1)
if __name__=='__main__':
    b=load();print(len(b.p),'vertices',len(b.f),'triangles, left half',len(b.left));print('from',b.p.min(0),'to',b.p.max(0));print('mirror',abs(b.p[:b.half]*[1,1,-1]-b.p[b.half:]).max(),'z of the left half',b.p[:b.half,2].min(),b.p[:b.half,2].max());print(b.joints)

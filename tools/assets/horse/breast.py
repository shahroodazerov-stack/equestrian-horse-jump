"""python3 breast.py BODY.glb OUT.glb BODY-LITE.glb OUT-LITE.glb, before shoulder-poses.ts, shoulder.py and shoulder_in.py, which want these shares

Which joints carry the breast. The shoulder blades held half of the middle of it and pushed it up
in every stride, while the neck pushed down. And a point has room for four joints, where six pull:
from one point to the next another one was left out, and the skin cracked in a line across the
breast. The middle belongs to the trunk now, the shares are spread over the skin, and the joint
that finds no room has faded out before it goes. Only shares change; a horse that stands is not touched."""
import json,os,struct,sys,numpy as np,igl
from scipy.sparse.linalg import splu
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from muscle import ease
from haunch_in import Weld

SPREAD=.035
def zone(q):x,y,z=q.T;return ease(.52,.66,x)*ease(1.02,.92,x)*ease(.93,1.05,y)*ease(1.62,1.46,y)*ease(.27,.19,abs(z))
def four(w):
    """The four strongest, each less by what the fifth has: nothing jumps where two change places."""
    s=np.sort(w,1);w=np.maximum(w-s[:,-5:-4],0);return w/w.sum(1)[:,None]
def shares(b):
    sk=Weld(b.p,b.f);q,f=sk.key,sk.f;first=np.zeros(len(q),int);first[sk.of]=np.arange(len(b.p));w=b.w[first]/b.w[first].sum(1)[:,None];at=b.joints.index;k=zone(q)[:,None];y,z=q[:,1],q[:,2]
    # The breastbone does not go with the blades.
    free=k[:,0]*ease(.20,.02,abs(z));neck=ease(1.10,1.52,y);new=w.copy();given=0
    for n in('LFBlade','RFBlade','LFElbow','RFElbow'):given=given+free*w[:,at(n)];new[:,at(n)]*=1-free
    new[:,at('Neck')]+=given*neck;new[:,at('Spine')]+=given*(1-neck)
    M=igl.massmatrix(q,f,igl.MASSMATRIX_TYPE_BARYCENTRIC);C=igl.cotmatrix(q,f);S=splu((M-SPREAD**2/2*C).tocsc());soft=np.maximum(S.solve(M@new),0);new=new+k*(soft-new);new/=new.sum(1)[:,None]
    # Where nothing was changed, nothing is.
    out=np.where(k>0,four(new),w);out/=out.sum(1)[:,None];e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=e[(k[e]>.5).all((1,2))];step=lambda w:abs(w[e[:,0]]-w[e[:,1]]).sum(1).max()/2
    print(int((k>0).sum()),'points; the largest step from one to the next',round(step(w),2),'->',round(step(out),2));return out[sk.of],(k>0)[sk.of,0]
def like(b,full,w):
    """The light body asks the full one."""
    _,k,near=igl.point_mesh_squared_distance(b.p,full.p,full.f)[:3];t=full.f[k];c=igl.barycentric_coordinates(near,*(full.p[t[:,i]] for i in range(3)));k=zone(b.p);v=four((w[t]*c[...,None]).sum(1))
    return v,k>0
def put(src,out,full=None):
    b=bound.load(src);w,on=like(b,*full) if full else shares(b);raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);assert not doc['extras'].get('breast'),'done already';at=doc['meshes'][0]['primitives'][0]['attributes'];n=len(b.p)
    order=np.argsort(-w,1,kind='stable')[:,:4];val=np.take_along_axis(w,order,1)
    for name,v in(('JOINTS_0',order),('WEIGHTS_0',val)):
        a=doc['accessors'][at[name]];o=doc['bufferViews'][a['bufferView']];kind,full=bound.KIND[a['componentType']];s=np.dtype(kind).itemsize;T=np.ndarray((n,4),kind,raw,28+size+o.get('byteOffset',0)+a.get('byteOffset',0),(o.get('byteStride') or 4*s,s))
        if a.get('normalized'):
            v=np.floor(v*full);v[:,0]+=full-v.sum(1)
        T[on]=v[on]
    doc['extras']['breast']=1;head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4);rest=bytes(raw[20+size:]);open(out,'wb').write(b'glTF'+struct.pack('<II',2,20+len(head)+len(rest))+struct.pack('<I',len(head))+b'JSON'+head+rest);return b,w
if __name__=='__main__':
    full=put(*sys.argv[1:3]);put(*sys.argv[3:5],full)

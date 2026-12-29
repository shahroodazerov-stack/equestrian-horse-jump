"""python3 haunch_in.py WORK.npz BODY.glb OUT.glb [BODY-LITE.glb OUT], then node tools/assets/lite.mjs OUT

Puts what haunch.py found into the model. For every moment the skin of the leg is evened out,
taken back to the standing horse through the joints that will carry it there again, and all
moments together become three shapes: _HIND0 to _HIND3 hold how far each point goes in each of
them and how its normal leans, and extras.haunch of the mesh how much of each shape belongs to
the angles of thigh and shin (web/horse/haunch.ts). A horse that stands is not touched."""
import json,os,struct,sys,numpy as np,igl,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
from muscle import ease
from face import Skin
from quarters import REAR,at as at_
K=3;NAMES=['Pelvis','LHHip','LHUpper','LHStifle','LHLower','LHHock','LHCannon']
def calm(p,f,Y,r,press=None):
    """Where flesh meets flesh the skin lies in one soft crease. How it is bent is evened out over
    a hand's breadth, r is that for each point; what belongs to the standing horse, groove and tendon, stays.
    press: where the skin is pushed together its grooves get flatter and not deeper. How much of them is left at most, for each point."""
    M=igl.massmatrix(p,f,igl.MASSMATRIX_TYPE_BARYCENTRIC);C=igl.cotmatrix(p,f);R=sp.diags(r/np.sqrt(2));S=splu((M-R@C@R).tocsc());soft=lambda v:S.solve(M@v)
    one=soft(np.ones(len(p)));soft=lambda v:(S.solve(M@v).T/one).T
    def frame(q):
        a,b,c=(q[f[:,k]] for k in range(3));u=b-a;w=c-a;n=np.cross(u,w);n/=np.sqrt(np.maximum(np.linalg.norm(n,axis=1),1e-12))[:,None];return np.stack([u,w,n],2)
    F=frame(Y)@np.linalg.inv(frame(p)+1e-12*np.eye(3));A=np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1);G=np.zeros((len(p),3,3));n=np.zeros(len(p))
    for k in range(3):np.add.at(G,f[:,k],F*A[:,None,None]);np.add.at(n,f[:,k],A)
    G=soft((G/np.maximum(n,1e-12)[:,None,None]).reshape(len(p),9)).reshape(-1,3,3);U,sv,V=np.linalg.svd(G);d=np.linalg.det(U@V)<0;U[d,:,2]*=-1
    # The least of the three lengths is how far it is pushed together.
    k=1. if press is None else np.minimum(press,np.clip((sv[:,2]-.45)/.45,.1,1.))[:,None]
    return soft(Y)+k*np.einsum('vab,vb->va',U@V,p-soft(p))
class Weld(Skin):
    """The same, and points a tenth of a millimetre apart are one as well: along one seam above the
    gaskin a late step had moved the two edges by a hair, and the leg came open there."""
    def __init__(s,p,f):
        t=cKDTree(p).query_pairs(2e-4,output_type='ndarray');n,s.of=connected_components(sp.coo_matrix((np.ones(len(t)),(t[:,0],t[:,1])),(len(p),)*2),False)
        c=np.bincount(s.of);s.key=np.stack([np.bincount(s.of,p[:,k])/c for k in range(3)],1);s.f=s.of[f];s.f=s.f[(s.f[:,0]!=s.f[:,1])&(s.f[:,1]!=s.f[:,2])&(s.f[:,2]!=s.f[:,0])]
CENTRES=[(u,l) for u in(-65,-40,-15,10,35) for l in(-115,-80,-45,-15,15,40) if -72<l-u*.9<32];WIDE=30.
def taut(q,Y,M):
    """The leg under him pulls the hamstrings flat: behind, the skin comes back to the straight line
    from the seat bone to the gaskin, as far off it as it is when he stands. Where the two ends
    nearly meet, over a fence, there is no line any more and the flesh keeps its fold."""
    top,foot=1.31,.80;x,y=q[:,0],q[:,1];t=np.clip((top-y)/(top-foot),0,1);rear=lambda h:at_(REAR,h);wide=np.interp(y,[foot,1.0,top],[.23,.40,.40]);e=(x-rear(y))/wide
    A=np.c_[rear(top)+e*.40,np.full(len(q),top)];B=np.c_[rear(foot)+e*.23,np.full(len(q),foot)];d=B-A;n=np.linalg.norm(d,axis=1);r=q[:,:2]-(A+t[:,None]*d);u=d/n[:,None];off=u[:,0]*r[:,1]-u[:,1]*r[:,0]
    a=A@M[0,:2,:2].T+M[0,:2,3];b=B@M[4,:2,:2].T+M[4,:2,3];f=b-a;m=np.linalg.norm(f,axis=1);v=f/m[:,None];w=np.c_[-v[:,1],v[:,0]]
    over=((Y[:,:2]-a)*w).sum(1)-off;on=ease(.46,.66,m/n)*ease(.70,.12,e)*ease(1.31,1.20,y)*ease(.78,.88,y)*ease(-.36,-.14,q[:,2])
    # Only what stands out behind goes in; in the hollow of a stretched leg nothing is filled.
    Y=Y.copy();Y[:,:2]-=w*(on*.85*np.where(over*np.sign((w*[-1,0]).sum(1))>0,over,0))[:,None];return Y
def features(t):
    """How near the two angles are to each of the places on a grid, less what the standing horse has of it, and the angles themselves."""
    q=np.array(t,float);q=np.clip(q,[-72,-115],[42,42]);c=np.array(CENTRES,float);hill=lambda v:np.exp(-((v[:,None]-c[None])**2).sum(2)/(2*WIDE**2));return np.c_[hill(q)-hill(np.zeros((1,2))),q/50]
def normals(p,f):
    n=np.zeros_like(p);c=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    for k in range(3):np.add.at(n,f[:,k],c)
    return unit(n)
def shapes(work,src,say=True,r=None):
    d=np.load(work);b=bound.load(src);h=b.half;p=b.p[:h];sk=Weld(p,b.left);first=np.zeros(len(sk.key),int);first[sk.of]=np.arange(h);q=sk.key;f=sk.f
    at=np.full(h,-1);at[d['skin']]=np.arange(len(d['skin']));have=at[first]>=0
    w=np.zeros((h,7))
    for a,n in enumerate(NAMES):w[:,a]=b.w[:h,b.joints.index(n)]+(b.w[:h,b.joints.index('R'+n[1:])] if a else 0)  # on the middle line both legs hold alike
    for n in('LHFetlock','LHFoot'):w[:,6]+=b.w[:h,b.joints.index(n)]
    w[:,0]+=1-w.sum(1);w=w[first];x,y,z=q.T
    zone=(x<-.30)&(y>.50);g=f[zone[f].all(1)];used=np.unique(g);back=np.full(len(q),-1);back[used]=np.arange(len(used));g=back[g];P=q[used]
    # Wide where thigh meets gaskin behind and outside, narrow at the knee-cap, whose edge is sharp.
    wide=.030+.040*ease(-.60,-.70,x)*ease(1.22,1.08,y)*ease(.72,.80,y) if r is None else r(x,y,z)
    on=(ease(-.43,-.52,x)*ease(.655,.74,y)*ease(1.52,1.40,y)*np.maximum(ease(.004,.045,abs(z)),ease(1.30,1.19,y)*ease(-.58,-.66,x)))
    # Between the thighs the skin is no wall of its own: it goes where theirs goes. Zero across on the middle line.
    flat=abs(z)<1e-4;fork=(abs(z)<.050)&(y<1.24)&(x<-.60)&(y>.9);LL=-igl.cotmatrix(q,f);fk=np.nonzero(fork)[0];rest=np.nonzero(~fork)[0];fill=splu(LL[fk][:,fk].tocsc()+1e-9*sp.eye(len(fk)).tocsc());side_=LL[fk][:,rest]
    N=unit((b.n[:h])[first]);T=b.t[:h][first];T=unit(T-N*(T*N).sum(1)[:,None]);B=np.cross(N,T);lean=lambda n:np.clip(np.stack([(n*T).sum(1),(n*B).sum(1)],1)/np.maximum((n*N).sum(1),.35)[:,None],-1.6,1.6);still=lean(sk.normals(q))
    D=[];S=[]
    for k in range(len(d['pick'])):
        M=d['M'][k];L=np.einsum('vj,jab->vab',w,M);Y=np.einsum('vab,vb->va',L[:,:,:3],q)+L[:,:,3];Y[have]=d['Y'][k][at[first[have]]]
        # The edge of the patch goes over into what the joints do.
        a=ease(.60,.64,y)*ease(-.38,-.42,x)*ease(1.545,1.50,y)*ease(-1.03,-1.01,x);Y=Y*a[:,None]+(1-a)[:,None]*(np.einsum('vab,vb->va',L[:,:,:3],q)+L[:,:,3])
        Y=taut(q,Y,M);m_=Y-q;m_[fk]=fill.solve(-side_@m_[rest]);Y=q+m_;Y[flat&fork,2]=0;Y[used]=calm(P,g,Y[used],wide[used]);Y[flat&(x<-.60),2]=0;I=np.linalg.inv(L[:,:,:3]);e=(np.einsum('vab,vb->va',I,Y-L[:,:,3])-q)*on[:,None];e[:,2]*=ease(0,.030,abs(z));e[flat,2]=0
        Z=np.einsum('vab,vb->va',L[:,:,:3],q+e)+L[:,:,3];n=np.zeros_like(q);n[used]=normals(Z[used],g);n[flat,2]=0;n=unit(np.einsum('vab,vb->va',I,n))
        D.append(e);v=lean(n)-still;S.append(v*on[:,None])
    D=np.array(D);S=np.array(S);m=len(D);X=features(d['turns']);ridge=2e-2*np.eye(X.shape[1])
    # The commoner a moment of the ride, the more it counts.
    P=np.sqrt(np.array([(np.linalg.norm(d['all']-t,axis=1)<9).sum() for t in d['turns']],float));P/=P.mean();W=np.diag(P)
    C=np.linalg.solve(X.T@W@X+ridge,X.T@W);H=np.tensordot(X@C,D,1);U,s,V=np.linalg.svd(np.sqrt(P)[:,None]*H.reshape(m,-1),full_matrices=False);A=C@((U[:,:K]*s[:K])/np.sqrt(P)[:,None])  # features -> how much of each shape
    G=V[:K].reshape(K,-1,3);F=X@A;E=np.linalg.solve(F.T@W@F+1e-9*np.eye(K),F.T@W@S.reshape(m,-1)).reshape(K,-1,2)
    top=abs(G).max((1,2));G=G/top[:,None,None];A=A*top;E=E/top[:,None,None];F=X@A
    if say:
        off=np.linalg.norm(np.tensordot(F,G,1)-D,axis=2);big=np.linalg.norm(D,axis=2);print('shapes',np.round(1e3*s[:6]/np.sqrt(m)),'mm in all; the largest move',np.round(1e3*big.max(1)).astype(int).tolist(),'\nleft over, 95 of 100 and at most',np.round(1e3*np.percentile(off,99,axis=1)).astype(int).tolist(),np.round(1e3*off.max(1)).astype(int).tolist());np.savez('/tmp/h/D.npz',D=D,S=S,X=X,turns=d['turns'],all=d['all'],q=q);print('lean left over',np.round(np.abs(np.tensordot(F,E,1)-S).mean(),3),'of',np.round(np.abs(S).mean(),3))
    return b,sk,dict(G=G,E=E,A=A,D=D,S=S,q=q,f=f,w=w,d=d,F=F,turns=d['turns'])
def put(src,out,G,E,A):
    """G: K x half x 3 in metres for one whole of each shape. E: the leans."""
    raw=open(src,'rb').read();size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=bytearray(raw[28+size:][:doc['buffers'][0]['byteLength']]);q=doc['meshes'][0]['primitives'][0]
    e=doc.setdefault('extras',{}).pop('full',None)
    if e:
        doc['bufferViews']=doc['bufferViews'][:e['views']];doc['accessors']=doc['accessors'][:e['accessors']];data=data[:e['bytes']]
        for k in('lite','liteBase','litePieces'):q.get('extras',{}).pop(k,None)
    o=doc['extras'].pop('haunch',None)
    if o:
        doc['bufferViews']=doc['bufferViews'][:o['views']];doc['accessors']=doc['accessors'][:o['accessors']];data=data[:o['bytes']]
        for k in range(4):q['attributes'].pop('_HIND%d'%k,None)
    doc['extras']['haunch']=dict(views=len(doc['bufferViews']),accessors=len(doc['accessors']),bytes=len(data))
    far=float(abs(G).max());steep=float(abs(E).max());g=G/far;e=E/steep;h=g.shape[1]
    left=np.stack([np.c_[g[0],e[0][:,0]],np.c_[g[1],e[0][:,1]],np.c_[g[2],e[1][:,0]],np.c_[e[1][:,1],e[2],np.zeros(h)]],1)
    # On the other side across is the other way, and the second lean with it.
    turn=np.array([[1,1,-1,1],[1,1,-1,-1],[1,1,-1,1],[-1,1,-1,1.]]);v=np.vstack([left,left*turn]);v=np.round(v*32767).astype('<i2');k=np.nonzero(np.abs(v).max((1,2))>2)[0]
    def view(b):
        data.extend(b'\0'*(-len(data)%4));doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(b)));data.extend(b);return len(doc['bufferViews'])-1
    i=view(k.astype('<u4').tobytes())
    for a in range(4):
        j=view(v[k,a].tobytes());doc['accessors'].append(dict(componentType=5122,normalized=True,count=2*h,type='VEC4',sparse=dict(count=len(k),indices=dict(bufferView=i,componentType=5125),values=dict(bufferView=j))));q['attributes']['_HIND%d'%a]=len(doc['accessors'])-1
    q.setdefault('extras',{})['haunch']=dict(far=round(far,6),steep=round(steep,6),turn=np.round(A,6).tolist(),centres=CENTRES,wide=WIDE)
    doc['buffers'][0]['byteLength']=len(data);head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4);data=bytes(data)+b'\0'*(-len(data)%4)
    open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(head)+len(data))+struct.pack('<I',len(head))+b'JSON'+head+struct.pack('<I',len(data))+b'BIN\0'+data);print(out,len(k),'points move,',round((len(raw))/1024),'KB before')
if __name__=='__main__':
    work,src,out=sys.argv[1:4];b,sk,o=shapes(work,src);G,E=o['G'][:,sk.of],o['E'][:,sk.of];put(src,out,G,E,o['A'])
    if len(sys.argv)>5:
        l=bound.load(sys.argv[4]);h=l.half;p=l.p[:h];_,k,near=igl.point_mesh_squared_distance(p,b.p[:b.half],b.left)[:3];t=b.left[k];c=igl.barycentric_coordinates(near,*(b.p[t[:,i]] for i in range(3)));at=lambda v:(v[:,t]*c[None,...,None]).sum(2)
        # The light body lays its hair a little differently: the leans are turned to its own.
        g,e=at(G),at(E);g[:,abs(p[:,2])<1e-4,2]=0;T=unit((b.t[t]*c[...,None]).sum(1));N=unit(l.n[:h]);B=np.cross(N,T);t2=unit(l.t[:h]);b2=np.cross(N,t2);v=e[...,:1]*T+e[...,1:]*B;put(sys.argv[4],sys.argv[5],g,np.stack([(v*t2).sum(2),(v*b2).sum(2)],2),o['A'])

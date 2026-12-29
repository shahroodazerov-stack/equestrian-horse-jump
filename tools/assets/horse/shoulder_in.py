"""python3 shoulder_in.py POSES.json WORK.npz BODY.glb OUT.glb BODY-LITE.glb OUT-LITE.glb, then node tools/assets/lite.mjs OUT.glb

Puts what shoulder.py found into the model, after haunch_in.py. The points of the foreleg have
nothing in the three shapes of the hind leg, so theirs lie in the same numbers, _HIND0 to _HIND3,
measured with the same two sizes. extras.shoulder of the mesh says how much of each shape belongs
to the angles of arm, forearm and blade (web/horse/haunch.ts). A horse that stands is not touched."""
import json,os,struct,sys,numpy as np,igl
from scipy.sparse.linalg import splu
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
from muscle import ease
from haunch_in import Weld,calm,normals
from shoulder import shares

CENTRES=[(u,l) for u in(-35,-10,20,50) for l in(-30,0,30,65,105) if -45<l-u*.6<100];WIDE=26.
def features(t):
    q=np.clip(np.array(t,float),[-45,-45,-40],[60,125,40]);c=np.array(CENTRES,float);hill=lambda v:np.exp(-((v[:,None,:2]-c[None])**2).sum(2)/(2*WIDE**2));return np.c_[hill(q)-hill(np.zeros((1,3))),q/50]
def carry(w,M):
    L=np.einsum('vj,jab->vab',w,M);return L[:,:,:3],L[:,:,3]
def moves(b,w,skin,N0):
    """For one body: how far each point goes before the joints carry it, and how its normal leans, so that it comes to lie on the given skins."""
    h=b.half;p=b.p[:h];sk=Weld(p,b.left);first=np.zeros(len(sk.key),int);first[sk.of]=np.arange(h);q=sk.key;f=sk.f;w=w[first];x,y,z=q.T
    N=unit((b.n[:h])[first]);T=b.t[:h][first];T=unit(T-N*(T*N).sum(1)[:,None]);B=np.cross(N,T);lean=lambda n:np.clip(np.stack([(n*T).sum(1),(n*B).sum(1)],1)/np.maximum((n*N).sum(1),.35)[:,None],-1.6,1.6);still=lean(sk.normals(q))
    on=ease(.23,.31,x)*ease(.89,.82,x)*ease(.655,.74,y)*ease(1.60,1.52,y)*ease(.004,.045,abs(z));zone=(x>.08)&(y>.50);g=f[zone[f].all(1)];used=np.unique(g);back=np.full(len(q),-1);back[used]=np.arange(len(used));g=back[g]
    D=[];S=[]
    for k,M in enumerate(N0['M']):
        R,o=carry(w,M);Y=skin(k,q,np.einsum('vab,vb->va',R,q)+o,first);I=np.linalg.inv(R);e=(np.einsum('vab,vb->va',I,Y-o)-q)*on[:,None];e[:,2]*=ease(0,.030,abs(z))
        Z=np.einsum('vab,vb->va',R,q+e)+o;n=np.zeros_like(q);n[used]=normals(Z[used],g);n=unit(np.einsum('vab,vb->va',R.transpose(0,2,1),n));D.append(e);S.append((lean(n)-still)*on[:,None])
    return sk,q,f,np.array(D),np.array(S)
def put(src,out,G,E,A):
    """G: 3 x half x 3 in metres for one whole of each shape. E: the leans."""
    raw=open(src,'rb').read();size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=bytearray(raw[28+size:][:doc['buffers'][0]['byteLength']]);q=doc['meshes'][0]['primitives'][0];ex=doc['extras']
    e=ex.pop('full',None)
    if e:
        doc['bufferViews']=doc['bufferViews'][:e['views']];doc['accessors']=doc['accessors'][:e['accessors']];data=data[:e['bytes']]
        for k in('lite','liteBase','litePieces'):q.get('extras',{}).pop(k,None)
    two=2*G.shape[1];old=np.zeros((two,4,4),'<i2');at=[doc['accessors'][q['attributes']['_HIND%d'%a]] for a in range(4)]
    for a,c in enumerate(at):
        s=c['sparse'];v=doc['bufferViews'][s['indices']['bufferView']];i=np.frombuffer(data,'<u4',s['count'],v['byteOffset']);v=doc['bufferViews'][s['values']['bufferView']];old[i,a]=np.frombuffer(data,'<i2',4*s['count'],v['byteOffset']).reshape(-1,4)
    pos=bound.load(src).p;old[pos[:,0]>0]=0;t=q['extras']['haunch'];scale=np.array([max(abs(G[k]).max()/t['far'],abs(E[k]).max()/t['steep']) for k in range(3)]);print('of the size of the hind leg',scale.round(2))
    g=G/scale[:,None,None]/t['far'];e=E/scale[:,None,None]/t['steep'];h=G.shape[1];left=np.stack([np.c_[g[0],e[0][:,0]],np.c_[g[1],e[0][:,1]],np.c_[g[2],e[1][:,0]],np.c_[e[1][:,1],e[2],np.zeros(h)]],1)
    turn=np.array([[1,1,-1,1],[1,1,-1,-1],[1,1,-1,1],[-1,1,-1,1.]]);v=np.vstack([left,left*turn]);v=np.round(v*32767).astype('<i2');assert not ((abs(v).max((1,2))>0)&(pos[:,0]<=0)).any();v=v+old;k=np.nonzero(np.abs(v).max((1,2))>2)[0]
    o=ex['haunch'];doc['bufferViews']=doc['bufferViews'][:o['views']];doc['accessors']=doc['accessors'][:o['accessors']];data=data[:o['bytes']]
    def view(b):
        data.extend(b'\0'*(-len(data)%4));doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(b)));data.extend(b);return len(doc['bufferViews'])-1
    i=view(k.astype('<u4').tobytes())
    for a in range(4):
        j=view(v[k,a].tobytes());doc['accessors'].append(dict(componentType=5122,normalized=True,count=two,type='VEC4',sparse=dict(count=len(k),indices=dict(bufferView=i,componentType=5125),values=dict(bufferView=j))));q['attributes']['_HIND%d'%a]=len(doc['accessors'])-1
    q['extras']['shoulder']=dict(turn=np.round(A*scale,6).tolist(),centres=CENTRES,wide=WIDE)
    doc['buffers'][0]['byteLength']=len(data);head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4);data=bytes(data)+b'\0'*(-len(data)%4)
    open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(head)+len(data))+struct.pack('<I',len(head))+b'JSON'+head+struct.pack('<I',len(data))+b'BIN\0'+data);print(out,len(k),'points move,',round(len(raw)/1024),'KB before',round((28+len(head)+len(data))/1024),'after')
def beside(p,b):
    _,k,near=igl.point_mesh_squared_distance(p,b.p[:b.half],b.left)[:3];t=b.left[k];return t,igl.barycentric_coordinates(near,*(b.p[t[:,i]] for i in range(3))),near
def even(src,out,like=None):
    """The standing horse had a shelf over the elbow, a finger high between two grooves, that caught the light like a strap. The big muscle goes over into the forearm in one slope."""
    raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size])
    b=bound.load(like or src);h=b.half;p=b.p[:h];sk=Weld(p,b.left);q,f=sk.key,sk.f;x,y,z=q.T;k=ease(.36,.43,x)*ease(.70,.61,x)*ease(.965,1.01,y)*ease(1.17,1.10,y)*ease(-.15,-.20,z)
    M=igl.massmatrix(q,f,igl.MASSMATRIX_TYPE_BARYCENTRIC);C=igl.cotmatrix(q,f);S=splu((M-.045**2/2*C).tocsc());soft=lambda v:S.solve(M@v);a=soft(q);a=a+.6*(a-soft(a));Q=q+k[:,None]*(a-q);print('over the elbow the standing skin moves',round(1e3*np.linalg.norm(Q-q,axis=1).max(),1),'mm at most')
    # The normals of the file are finer than the triangles, so they are turned as the surface turns.
    old,new=normals(q,f),normals(Q,f);v=np.cross(old,new);c=(old*new).sum(1)[:,None];v,c,go,k=v[sk.of],c[sk.of],(Q-q)[sk.of],k[sk.of]
    if like:
        # The light body goes where the full one goes.
        t,e=beside(bound.load(src).p[:bound.load(src).half],b)[:2];v,c,go,k=((a[t]*e.reshape(e.shape+(1,)*(a.ndim-1))).sum(1) for a in(v,c,go,k));b=bound.load(src);h=b.half;p=b.p[:h]
    N=b.n[:h];n=unit(N*c+np.cross(v,N)+v*(v*N).sum(1)[:,None]/(1+c));P=p+go;at=doc['meshes'][0]['primitives'][0]['attributes']
    for name,v in(('POSITION',P),('NORMAL',n)):
        a=doc['accessors'][at[name]];w=doc['bufferViews'][a['bufferView']];assert a['componentType']==5126;step=w.get('byteStride') or 12;o=28+size+w.get('byteOffset',0)+a.get('byteOffset',0);T=np.ndarray((2*h,3),'<f4',raw,o,(step,4));on=k>0;T[:h][on]=v[on];T[h:][on]=(v*[1,1,-1])[on]
    doc['extras']['elbow']=1;head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4);rest=bytes(raw[20+size:]);open(out,'wb').write(b'glTF'+struct.pack('<II',2,20+len(head)+len(rest))+struct.pack('<I',len(head))+b'JSON'+head+rest)
def finished(b,d,old):
    """Every moment of the skin, evened out, and what it took."""
    # The flesh was worked out for the skin as it was before it was made even.
    done={};lay=lambda k,p,first:(lambda R,o:np.einsum('vab,vb->va',R,p[first])+o)(*carry(done['w'][first],d['M'][k]))
    def skin(k,q,Y,first):
        at=np.full(b.half,-1);at[d['skin']]=np.arange(len(d['skin']));have=at[first]>=0;x,y,z=q.T;flesh=Y.copy();flesh[have]=d['Y'][k][at[first[have]]]+Y[have]-lay(k,old,first)[have]
        # The edge of the patch goes over into what the joints do.
        a=ease(.21,.27,x)*ease(.89,.84,x)*ease(.63,.69,y)*ease(1.61,1.56,y);Y=flesh*a[:,None]+(1-a)[:,None]*Y
        zone=(x>.08)&(y>.50)
        if 'g' not in done:
            f=done['f'];g=f[zone[f].all(1)];u=np.unique(g);back=np.full(len(q),-1);back[u]=np.arange(len(u));done.update(g=back[g],u=u,wide=(.022+.043*ease(.26,.36,x)*ease(.76,.62,x)*ease(.86,.96,y)*ease(1.32,1.14,y)*ease(-.06,-.12,z))[u])
        # The standing horse has two grooves side by side over the elbow. With the elbow up they closed into one black line.
        less=1-.9*ease(.32,.42,x)*ease(.72,.62,x)*ease(.95,1.0,y)*ease(1.16,1.10,y)*ease(-.12,-.17,z)*ease(-3,-20,d['turns'][k][0]);u=done['u'];Y[u]=calm(q[u],done['g'],Y[u],done['wide'],less[u]);return Y
    return done,skin
def shapes(poses,work,src,old):
    d=np.load(work);b=bound.load(src);done,skin=finished(b,d,bound.load(old).p[:b.half]);done['w']=shares(b,poses);done['f']=Weld(b.p[:b.half],b.left).f;sk,q,f,D,S=moves(b,shares(b,poses),skin,d)
    m=len(D);X=features(d['turns']);P=np.sqrt(np.array([(np.linalg.norm(d['all']-t,axis=1)<12).sum() for t in d['turns']],float));P/=P.mean();W=np.diag(P)
    C=np.linalg.solve(X.T@W@X+2e-2*np.eye(X.shape[1]),X.T@W);H=np.tensordot(X@C,D,1);U,s,V=np.linalg.svd(np.sqrt(P)[:,None]*H.reshape(m,-1),full_matrices=False);A=C@((U[:,:3]*s[:3])/np.sqrt(P)[:,None]);F=X@A;fit=lambda D:np.linalg.solve(F.T@W@F+1e-9*np.eye(3),F.T@W@D.reshape(m,-1)).reshape(3,-1,D.shape[-1])
    G,E=fit(D),fit(S);top=abs(G).max((1,2));G/=top[:,None,None];E/=top[:,None,None];A=A*top;F=X@A;off=np.linalg.norm(np.tensordot(F,G,1)-D,axis=2);big=np.linalg.norm(D,axis=2)
    print('shapes',np.round(1e3*s[:7]/np.sqrt(m)),'mm in all; the largest move',np.round(1e3*big.max(1)).astype(int).tolist(),'\nleft over, 99 of 100',np.round(1e3*np.percentile(off,99,axis=1)).astype(int).tolist())
    return b,sk,dict(G=G,E=E,A=A,D=D,F=F,q=q,f=f,d=d)
if __name__=='__main__':
    poses=json.load(open(sys.argv[1]));work,src,out,small,small_=sys.argv[2:7];assert not json.loads(open(src,'rb').read()[20:20+struct.unpack('<I',open(src,'rb').read(16)[12:])[0]])['extras'].get('elbow'),'this body is even already: start from the one before'
    even(src,out);even(small,small_,src);b,sk,o=shapes(poses,work,out,src);put(out,out,o['G'][:,sk.of],o['E'][:,sk.of],o['A'])
    # The light body lies on the same skins. Its joints hold it a little differently, so it gets shapes of its own for the same numbers.
    l=bound.load(small_);p=l.p[:l.half];t,c,near=beside(p,b);wide=shares(b,poses)
    def skin(k,q,Y,first):
        R,o_=carry(wide,o['d']['M'][k]);g=np.tensordot(o['F'][k],o['G'][:,sk.of],1);Z=np.einsum('vab,vb->va',R,b.p[:b.half]+g)+o_;flat=np.einsum('vab,vb->va',R,b.p[:b.half])+o_;to=((Z-flat)[t]*c[...,None]).sum(1)[first];was=((flat[t])*c[...,None]).sum(1)[first];return was+to+(q-near[first])
    sl,q,f,D,S=moves(l,shares(l,poses['light']|dict(bones=poses['bones'])),skin,o['d']);F=o['F'];P=np.eye(3)*1e-9;fit=lambda D:np.linalg.solve(F.T@F+P,F.T@D.reshape(len(D),-1)).reshape(3,-1,D.shape[-1]);put(small_,small_,fit(D)[:,sl.of],fit(S)[:,sl.of],o['A'])

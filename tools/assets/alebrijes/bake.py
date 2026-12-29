"""THE PAINTED ANIMALS IN THE RING OF MEXICO CITY: scans of two alebrijes on one picture, side by side.

    python3 -I tools/assets/alebrijes/bake.py MODELS OUT     MODELS/<first six of the uid>/m.glb as Sketchfab gives it
    node tools/assets/gear/pack.mjs OUT public/arena/alebrijes.bin

The bird was scanned where it stands, in the corner of a room: `room` in list.json says what of the scan is floor and wall. Each of them ends
in metres, stands on y=0 with its middle over 0,0 and looks towards +z. Needs numpy, scipy, xatlas and fast-simplification."""
import sys,os,json,struct,io
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here+'/../gear')
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from bake import rebake
models,out=sys.argv[1:3];SIDE=1024;KIND={5123:'<u2',5125:'<u4',5126:'<f4'};WIDE=dict(SCALAR=1,VEC2=2,VEC3=3)
def scan(path):
    b=open(path,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:];P,U,F=[],[],[];o=0
    def read(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t=np.dtype(KIND[a['componentType']]);w=WIDE[a['type']];return np.ndarray((a['count'],w),t,B,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride') or t.itemsize*w,t.itemsize)).copy()
    def walk(i,M):
        nonlocal o
        m=g['nodes'][i];M=M@np.array(m['matrix'],'f8').reshape(4,4).T if 'matrix' in m else M
        for q in g['meshes'][m['mesh']]['primitives'] if 'mesh' in m else ():a=q['attributes'];v=read(a['POSITION'])@M[:3,:3].T+M[:3,3];P.append(v);U.append(read(a['TEXCOORD_0']).astype('f8'));F.append(read(q['indices'])[:,0].astype('i8').reshape(-1,3)+o);o+=len(v)
        for c in m.get('children',()):walk(c,M)
    for i in g['scenes'][g.get('scene',0)]['nodes']:walk(i,np.eye(4))
    im=g['images'][g['textures'][g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=g['bufferViews'][im['bufferView']];at=v.get('byteOffset',0)
    return np.concatenate(P),np.concatenate(U),np.concatenate(F),np.asarray(Image.open(io.BytesIO(B[at:at+v['byteLength']])).convert('RGB'))
sheet=np.zeros((SIDE,2*SIDE,3),'u1');raw=[];book=[]
for i,q in enumerate(json.load(open(here+'/list.json'))):
    P,U,F,im=scan(f"{models}/{q['uid'][:6]}/m.glb");_,first,back=np.unique(np.round(P*1e5).astype('i8'),axis=0,return_index=True,return_inverse=True);V=P[first];W=back.reshape(-1)[F];keep=np.ones(len(V),bool);r=q.get('room')
    if r:
        keep=(V@np.array(r['floor'][:3])>r['floor'][3]+r['over'])
        for k,a in(('x',0),('z',2)):keep&=(V[:,a]>r[k][0])&(V[:,a]<r[k][1])
        for x0,z0,x1,z1,off in r['walls']:
            t=np.array([x1-x0,z1-z0]);t/=np.linalg.norm(t);n=np.array([-t[1],t[0]]);n*=np.sign((np.array(r['at'])-[x0,z0])@n);keep&=(V[:,[0,2]]-[x0,z0])@n>off
    # Where the scan guessed it stretched long thin faces between the wings.
    T=V[W];edge=np.linalg.norm(T-np.roll(T,1,1),axis=2).max(1);ok=keep[W].all(1)&(edge<(.05 if r else 9));G=W[ok]
    _,l=connected_components(coo_matrix((np.ones(2*len(G)),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),(len(V),)*2),False);s=np.bincount(l[G[:,0]]);ok[ok]=s[l[G[:,0]]]>.004*len(G);used=np.unique(F[ok]);to=np.full(len(P),-1);to[used]=np.arange(len(used));P,U,F=P[used],U[used],to[F[ok]]
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);key=back.reshape(-1)[used];N=np.zeros((len(V),3));[np.add.at(N,key[F[:,k]],n) for k in range(3)];N=N[key];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
    lo,hi=P.min(0),P.max(0);P=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*(q['tall']/(hi[1]-lo[1]));h,w=im.shape[:2]
    def look(_,uv):u=uv%1;return im[np.minimum((u[:,1]*h).astype(int),h-1),np.minimum((u[:,0]*w).astype(int),w-1)]/255,np.tile([.5,0.],(len(uv),1)),np.ones(len(uv))
    for far,most in enumerate((q['near'],q['far'])):
        # The far form has a small picture of its own in what the near one leaves free under it.
        px=SIDE-160 if not far else 150;p,k,uv,f,colour,_=rebake([(P,N,U,F,0)],look,most,px,want=2_500_000 if not far else 300_000);x,y=i*SIDE+4,4 if not far else SIDE-154;sheet[y:y+px,x:x+px]=np.uint8(np.clip(colour,0,1)*255+.5)
        at=np.stack([(x+uv[:,0]*px)/(2*SIDE),(y+uv[:,1]*px)/SIDE],1);book.append(dict(name=q['name'],n=len(p),t=len(f),far=far,most=len(f)));raw+=[p.astype('<f4').tobytes(),k.astype('<f4').tobytes(),at.astype('<f4').tobytes(),np.zeros(len(p),'<f4').tobytes(),f.astype('<u4').tobytes()];print(q['name'],far,len(p),len(f),np.ptp(p,0).round(2),flush=True)
os.makedirs(out,exist_ok=True);Image.fromarray(sheet).save(out+'/alebrijes.webp',quality=92,method=4);open(out+'/gear.raw','wb').write(b''.join(raw));json.dump(book,open(out+'/gear.json','w'))

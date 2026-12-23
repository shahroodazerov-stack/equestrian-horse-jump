"""python3 face.py [BODY.glb] [OUT.glb], then node tools/assets/lite.mjs OUT.glb
The head at one metre: finer triangles on muzzle and lids, and real forms there.

The sculpt gave the muzzle triangles of 8 mm, so its lips, chin and nostril were
smooth swellings. Here they are cut to 2 mm and pushed in and out along the
normals: the lips part along the line where the lower jaw takes over, the chin
stands off, the rim of the nostril rolls outwards, folds lie over the eye, and the
bones of the face come through. Texture coordinates, joints and the lay of the hair
of the new points are those half way between their neighbours. Runs once: the
result carries a mark and is not taken as a start again."""
import json,os,struct,sys,numpy as np,igl
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
from muscle import ease,wander
EYE=np.array([1.2594,1.8473,-.1092]);NOSTRIL=np.array([1.4336,1.5135,-.0583])
def split(p,n,rest,f,size):
    """Halve every edge longer than size() wants there. rest is averaged, p follows the curve of the skin."""
    for _ in range(4):
        e=np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,back=np.unique(e,axis=0,return_inverse=True);back=back.ravel()
        a,b=p[u[:,0]],p[u[:,1]];long=np.linalg.norm(a-b,axis=1)>1.35*size((a+b)/2)
        if not long.any():break
        i,j=u[long].T;na,nb=n[i],n[j];m=(p[i]+p[j])/2;flat=(abs(p[i,2])<1e-7)&(abs(p[j,2])<1e-7)
        m=m-.30*(((m-p[i])*na).sum(1)[:,None]*na+((m-p[j])*nb).sum(1)[:,None]*nb);m[flat,2]=0
        new=np.full(len(u),-1);new[long]=len(p)+np.arange(long.sum())
        p=np.vstack([p,m]);n=np.vstack([n,unit(na+nb)]);rest=np.vstack([rest,(rest[i]+rest[j])/2])
        k=len(f);x,y,z=new[back[:k]],new[back[k:2*k]],new[back[2*k:]];o=[]
        for t,(q,r,s) in enumerate(zip(x,y,z)):
            a,b,c=f[t];case=(q>=0)+2*(r>=0)+4*(s>=0)
            if case==0:o.append((a,b,c))
            elif case==1:o+=[(a,q,c),(q,b,c)]
            elif case==2:o+=[(a,b,r),(a,r,c)]
            elif case==4:o+=[(a,b,s),(s,b,c)]
            elif case==3:o+=[(q,b,r),(a,q,r),(a,r,c)]
            elif case==6:o+=[(r,c,s),(a,b,r),(a,r,s)]
            elif case==5:o+=[(a,q,s),(q,b,c),(q,c,s)]
            else:o+=[(a,q,s),(q,b,r),(s,r,c),(q,r,s)]
        f=np.array(o)
    return p,n,rest,f
def size(x):
    d=np.linalg.norm(x-EYE,axis=1);muzzle=x[:,0]+.55*(1.5-x[:,1])
    o=np.where((x[:,0]>1.27)&(x[:,1]<1.79),.0048,1.);o=np.where((muzzle>1.30)&(x[:,1]<1.60)&(x[:,0]>1.24),.0030,o)
    o=np.where((np.linalg.norm(x-NOSTRIL,axis=1)<.030)|(x[:,0]>1.30)&(abs(x[:,1]-(1.504-.98*(x[:,0]-1.32)))<.009)&(x[:,1]<1.53),np.minimum(o,.0019),o)
    r=x-EYE;up=r@np.array([.412,.911,0]);a=r@np.array([-.911,.412,0]);return np.where((abs(a)<.044)&(x[:,2]<-.05)&(up>.009)&(up<.036),np.minimum(o,.00125),o)
class Skin:
    """The left half with its double points along the seams of the texture taken as one."""
    def __init__(s,p,f):
        s.key,s.of=np.unique(np.round(p,7),axis=0,return_inverse=True);s.of=s.of.ravel();s.f=s.of[f]
        s.f=s.f[(s.f[:,0]!=s.f[:,1])&(s.f[:,1]!=s.f[:,2])&(s.f[:,2]!=s.f[:,0])]
    def normals(s,q):
        a,b,c=(q[s.f[:,k]] for k in range(3));w=np.cross(b-a,c-a);o=np.zeros_like(q)
        for k in range(3):np.add.at(o,s.f[:,k],w)
        o[abs(s.key[:,2])<1e-7,2]=0;return unit(o)
    def even(s,a,r):
        L=-igl.cotmatrix(s.key,s.f);M=igl.massmatrix(s.key,s.f,igl.MASSMATRIX_TYPE_BARYCENTRIC);return splu((M+r*r/2*L).tocsc()).solve(M@a)
def curve(pts,step=.0015):
    p=np.asarray(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(p)-2):
        a,b,c,d=p[i-1:i+3];t=np.linspace(0,1,40,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o=np.vstack(o+[p[-2:-1]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];u=np.linspace(0,s[-1],max(8,int(s[-1]/step)));return np.stack([np.interp(u,s,o[:,k]) for k in range(o.shape[1])],1),u/s[-1]
def line(x,pts,h,w,fade=(.12,.12),lip=0.):
    """Height and width in millimetres along a line in space. Below zero is a groove."""
    l,u=curve(pts);tree=cKDTree(l);d,j=tree.query(x);h,w=np.broadcast_to(h,2),np.broadcast_to(w,2);t=u[j]
    z=d/((w[0]+(w[1]-w[0])*t)*1e-3);amp=(h[0]+(h[1]-h[0])*t)*1e-3*(ease(0,fade[0],t) if fade[0] else 1)*(ease(1,1-fade[1],t) if fade[1] else 1)
    return amp*(np.exp(-z*z*1.4)-lip*np.exp(-((z-1.9)/.8)**2))
def forms(s,q,n,jaw):
    x,y,z=q.T;o=np.zeros(len(q));at=lambda c,r:np.exp(-(((q-np.array(c))/np.array(r))**2).sum(1))
    # The lips meet where the weight of the lower jaw reaches one half. From the corner
    # the line runs forwards and round the front, with a soft roll on both sides of it.
    f=s.f;P=[]
    for a,c in ((0,1),(1,2),(2,0)):
        u,v=f[:,a],f[:,c];k=(jaw[u]-.5)*(jaw[v]-.5)<0;t=((.5-jaw[u[k]])/(jaw[v[k]]-jaw[u[k]]))[:,None];P.append(q[u[k]]+t*(q[v[k]]-q[u[k]]))
    P=np.vstack(P);P=P[(P[:,0]>1.306)&(P[:,1]>1.40)&(P[:,1]<1.53)]
    turn=np.arctan2(-P[:,2],P[:,0]-1.305);grid=np.linspace(0,turn.max(),160);P=np.stack([np.polyval(np.polyfit(np.r_[turn,-turn],np.r_[P[:,k],P[:,k]*(-1 if k==2 else 1)],[8,8,9][k]),grid) for k in range(3)],1)
    P+=np.c_[np.zeros(160),.0011*np.sin(grid*7.3+.6)*np.sin(grid*3.1),np.zeros(160)];d,near=cKDTree(P).query(q);d*=1e3;low=q[:,1]<P[near,1]-.35*(q[:,0]-P[near,0])
    past=ease(1.300,1.322,x)
    # The upper lip lies over the lower one, so its edge is full and the lower one drops back.
    o+=past*1e-3*(-4.4*np.exp(-(d/2.0)**2)-1.3*np.exp(-(d/5.)**2)+np.where(low,-1.0*np.exp(-((d-5)/4.)**2),2.1*np.exp(-((d-8.0)/5.5)**2)))*(1+.18*wander(q,9,70.))
    # Lower lip and chin: a round pad with a hollow behind it and a crease under the lip.
    o+=.0050*at((1.312,1.425,0),(.022,.020,.030))-.0042*at((1.272,1.452,0),(.016,.020,.040))-.0022*at((1.350,1.428,0),(.008,.012,.034))
    # The gutter down the middle of the upper lip and the two soft halves beside it.
    o+=-.0016*np.exp(-(z/.0075)**2)*ease(1.500,1.470,y)*ease(1.375,1.392,x)+.0020*at((1.425,1.462,-.026),(.022,.020,.016))
    # Upper lip: short folds that run up from its edge, deeper towards the corner.
    v=(q-np.array([1.385,1.445,0]))@np.array([-.62,.78,0]);k=np.sin(v*640+2.2*np.sin(v*170+z*60)+1.4*wander(q,5,120.))
    o+=-.00055*np.clip(k,0,1)**2*np.exp(-((d-9)/7.)**2)*past*ease(1.40,1.37,x)
    # Behind the corner two folds take up the skin when the bit draws back.
    o+=line(q,[(1.322,1.522,-.071),(1.313,1.510,-.071),(1.306,1.495,-.069)],-1.5,2.4)+line(q,[(1.310,1.535,-.076),(1.299,1.518,-.075),(1.293,1.500,-.071)],-1.1,2.6)
    # Bone and muscle of the face, on the side only.
    side=ease(-.02,-.05,z);H=np.c_[q[:,:2],np.zeros(len(q))];flat=lambda pts,*a,**k:line(H,[(*c,0) for c in pts],*a,**k)*side
    o+=flat([(1.196,1.838),(1.222,1.798),(1.250,1.745),(1.279,1.688)],(2.6,2.2),(9,7.5),lip=.35)
    o+=flat([(1.318,1.800),(1.345,1.730),(1.374,1.660),(1.400,1.600)],(-2.4,-2.6),(12,11))
    o+=flat([(1.300,1.775),(1.322,1.705),(1.352,1.640),(1.388,1.583),(1.418,1.560)],(1.2,1.5),(11,8.5),fade=(.3,.25))
    o+=flat([(1.272,1.682),(1.243,1.672),(1.218,1.655),(1.196,1.630)],(-1.8,-1.4),(9,8))
    o+=-.0034*at((1.208,1.925,-.085),(.018,.022,.030))
    # The eye. Folds over the upper lid, one under the lower, a brow and the inner corner.
    r=q-EYE;c=np.array([-.911,.412,0]);u=np.array([.412,.911,0]);a,b=r@c*1e3,r@u*1e3;near=ease(62,44,np.linalg.norm(r,axis=1)*1e3)*(z<-.05)*(1+.22*wander(q,31,95.))
    arc=lambda top,wide,h,w,skew=0:h*1e-3*np.exp(-((b-(top*np.sqrt(np.clip(1-((a-skew)/wide)**2,0,1))))/w)**2)*ease(1.,.72,abs(a-skew)/wide)*near
    upper=b>0
    o+=upper*(arc(21.5,40,-1.5,1.5,-2)+arc(24.5,42,.8,2.2,-2)+arc(28.5,41,-1.15,1.6,-3)+arc(35,42,-.65,1.9,-4)+arc(43,46,1.3,8,-2))
    o+=(~upper)*(arc(-20.5,38,-.9,1.7,0)+arc(-27,40,-.55,2.0,2))
    return o
def main(src,out):
    raw=open(src,'rb').read();size_=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size_])
    if doc.get('extras',{}).get('face'):raise SystemExit('This body has its face already. Take the one before it out of git.')
    b=bound.load(src);h=b.half;p,n=b.p[:h],b.n[:h];before=len(b.f)
    rest=np.hstack([b.t[:h],b.uv[:h],b.w[:h]]);p,n,rest,f=split(p,n,rest,b.left,size);w=rest[:,5:]
    s=Skin(p,f);q=s.key.copy();first=np.zeros(len(q),int);first[s.of]=np.arange(len(p));flat=abs(q[:,2])<1e-7
    n0=s.normals(q);jaw=w[first,b.joints.index('Jaw')]
    # What is there already, carried further: the roll of the nostril, the lips, the lids.
    x=q[:,0]+.12*(1.52-q[:,1]);muzzle=ease(1.33,1.40,x)*(q[:,1]>1.38)
    for r,k in ((.006,.75),(.013,.35)):
        m=s.even(q,r);m[flat,2]=0;d=np.clip(((s.key-m)*n0).sum(1),-.0035,.0035);q=q+n0*(k*d*muzzle)[:,None]
    d=forms(s,s.key,n0,jaw);d[~np.isfinite(d)]=0;d=s.even(d[:,None],.0011)[:,0];q=q+n0*d[:,None];q[flat,2]=0
    moved=np.linalg.norm(q-s.key,axis=1);n1=s.normals(q)
    N=unit(n+(n1-n0)[s.of]);P=q[s.of];T=rest[:,:3];T=unit(T-N*(T*N).sum(1)[:,None]);hand=np.sign(b.hand[:h][0])
    print('vertices',2*h,'to',2*len(P),'triangles',before,'to',2*len(f),'moved at most',round(1e3*moved.max(),1),'mm')
    mirror=np.array([1,1,-1.]);J=np.argsort(-w,1)[:,:4];W=np.take_along_axis(w,J,1);W/=W.sum(1)[:,None]
    names=b.joints;other=[names.index(('R' if k[0]=='L' else 'L')+k[1:]) if (('R' if k[0]=='L' else 'L')+k[1:]) in names and k[0] in 'LR' else i for i,k in enumerate(names)];other[names.index('Loin')]=names.index('Loin')
    V=len(P);full=lambda a,c:np.vstack([a,c]);chunks=[];views=[];acc=[]
    def push(a,kind,typ,**k):
        data=a.tobytes();at=sum(map(len,chunks));views.append(dict(buffer=0,byteOffset=at,byteLength=len(data),target=k.pop('target',34962)));chunks.append(data+b'\0'*(-len(data)%4));acc.append(dict(bufferView=len(views)-1,componentType=kind,count=len(a) if typ!='SCALAR' else a.size,type=typ,**k))
    pos=full(P,P*mirror).astype('<f4');push(pos,5126,'VEC3',min=pos.min(0).tolist(),max=pos.max(0).tolist());push(full(N,N*mirror).astype('<f4'),5126,'VEC3')
    old=b.hand[h];t=np.vstack([np.c_[T,np.full(V,hand)],np.c_[T*mirror,np.full(V,old)]]);push(np.round(t*32767).astype('<i2'),5122,'VEC4',normalized=True)
    push(np.round(full(rest[:,3:5],rest[:,3:5])*65535).astype('<u2'),5123,'VEC2',normalized=True);push(full(J,np.array(other)[J]).astype('u1'),5121,'VEC4')
    q16=np.round(W*65535).astype(int);q16[:,0]+=65535-q16.sum(1);push(full(q16,q16).astype('<u2'),5123,'VEC4',normalized=True)
    push(np.vstack([f,f[:,[0,2,1]]+V]).astype('<u4').ravel(),5125,'SCALAR',target=34963)
    bin_=b''.join(chunks);doc.update(bufferViews=views,accessors=acc,buffers=[dict(byteLength=len(bin_))]);doc['extras']=dict(face=1);doc['meshes'][0]['primitives'][0].pop('extras',None)
    j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(bin_))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bin_),0x4E4942)+bin_)
if __name__=='__main__':
    src=sys.argv[1] if len(sys.argv)>1 else bound.BODY;main(src,sys.argv[2] if len(sys.argv)>2 else src)

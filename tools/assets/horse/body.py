"""Cut the clean body in half, thin it for real time, solve skin weights and
fit it to the riding rig. Source frame in, bind frame out."""
import os,numpy as np,sys,pymeshlab,trimesh,scipy.sparse as sp
from scipy.sparse.linalg import splu,factorized
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v)-a)/(b-a),0,1))
# The left eye in the source frame: corners of the lids, outward axis and globe.
EYE=dict(front=np.array([2.5575,2.0190]),back=np.array([2.5050,2.0300]),at=np.array([2.531,2.026,-.1447]),out=np.array([.263,-.026,-.9645]),r=.030)
def lids(p):
    """Distance inside the opening (positive) and height across it."""
    a=EYE['back']-EYE['front'];L=np.linalg.norm(a);a=a/L;b=np.array([a[1],-a[0]]);b*=np.sign(b[1])
    d=p[:,:2]-EYE['front'];u=(d@a)/L;v=d@b;k=np.clip(u,0,1);arc=np.clip(4*k*(1-k),0,1)
    up=.0205*arc**.62*(1.06-.16*k);lo=.0165*arc**.7*(.92+.2*k);s=np.minimum(up-v,v+lo)
    out=np.where(u<0,-u*L,np.where(u>1,(u-1)*L,0));return np.where(out>0,-np.hypot(out,np.maximum(np.abs(v)-.001,0)),s),v,u
def refine(p,f,pick):
    """Split the picked faces in four and bisect their neighbours, so no edge is left open."""
    e=np.sort(np.stack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]],1),2);u,inv=np.unique(e.reshape(-1,2),axis=0,return_inverse=True);inv=inv.reshape(-1,3)
    cut=np.zeros(len(u),bool);cut[inv[pick].ravel()]=True
    while True:
        n=cut[inv].sum(1);more=inv[n==2]
        if not len(more):break
        cut[more.ravel()]=True
    mid=np.full(len(u),-1);mid[cut]=len(p)+np.arange(cut.sum());P=np.vstack([p,(p[u[cut,0]]+p[u[cut,1]])/2]);n=cut[inv].sum(1)
    a,b,c=f[n==3].T;x,y,z=mid[inv[n==3]].T;out=[f[n==0],np.c_[a,x,z],np.c_[x,b,y],np.c_[z,y,c],np.c_[x,y,z]]
    one=np.where(n==1)[0];k=cut[inv[one]].argmax(1);r=np.arange(len(one));a,b,c=f[one][r,k],f[one][r,(k+1)%3],f[one][r,(k+2)%3];x=mid[inv[one][r,k]];out+=[np.c_[a,x,c],np.c_[x,b,c]]
    return P,np.vstack(out)
def open_eye(m):
    near=lambda q,r:np.linalg.norm(q-EYE['at'],axis=1)<r
    p,f=m.vertices.copy(),m.faces
    for r in (.050,.042,.036):p,f=refine(p,f,near(p[f].mean(1),r))
    m=trimesh.Trimesh(p,f,process=False);k=near(p,.055);s,v,u=lids(p[k]);n=EYE['out']
    rim=np.exp(-((s+.0022)/.0026)**2);rim=np.where(s>-.0022,np.maximum(0,ease(.0012,-.0010,s)),rim)
    fold=-.0014*np.exp(-((s+.0088)/.0021)**2)*(v>0)
    p[k]+=n*((.0031*rim*np.where(v>0,1,.72)+fold-.0062*ease(-.0004,.0016,s))[:,None])
    r=np.linalg.norm(p-EYE['at'],axis=1);p=relax(p,f,.5*ease(.050,.040,r),9)
    return trimesh.Trimesh(p,f,process=False)
def relax(p,f,w,n):
    e=trimesh.Trimesh(p,f,process=False).edges_unique;A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(p),)*2).tocsr();A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A
    for _ in range(n):p=p+w[:,None]*(A@p-p)
    return p
def half(target):
    d=np.load('clean.npz');m=trimesh.Trimesh(d['p'].astype(float),d['f'],process=False)
    m=trimesh.intersections.slice_mesh_plane(m,[0,0,-1],[0,0,0]);m.merge_vertices()
    m=max(m.split(only_watertight=False),key=lambda a:len(a.faces));m=open_eye(m)
    p=m.vertices;x,y,z=p.T
    # Spend more triangles on the face, ears and the bony lower legs.
    q=1+2.6*ease(2.18,2.4,x)*ease(1.55,1.7,y)+2.4*ease(.8,.6,y)
    q+=26*np.exp(-(((x-2.531)**2+(y-2.026)**2)/.034**2)**2)*(z<-.05)+4*np.exp(-((x-2.76)**2+(y-1.726)**2)/.05**2)
    ms=pymeshlab.MeshSet();ms.add_mesh(pymeshlab.Mesh(vertex_matrix=p,face_matrix=m.faces,v_scalar_array=q))
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=target,qualitythr=.5,preserveboundary=True,boundaryweight=4,preservenormal=True,preservetopology=True,optimalplacement=True,planarquadric=True,planarweight=.002,qualityweight=True)
    c=ms.current_mesh();p=c.vertex_matrix().copy();f=c.face_matrix();r=np.linalg.norm(p-EYE['at'],axis=1);p=relax(p,f,.5*ease(.044,.034,r),4)
    e=np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,n=np.unique(e,axis=0,return_counts=True)
    rim=np.unique(u[n==1]);print('half',len(p),len(f),'rim',len(rim),'max |z|',abs(p[rim,2]).max())
    p[rim,2]=0
    return p,f,rim
# Joint centres in the sculpt (source frame) and in the riding rig.
SRC=dict(FH=(1.93,1.31,-.17),FA=(1.685,1.03,-.158),FB=(1.615,.600,-.136),FC=(1.530,.200,-.124),
         HH=(.420,1.40,-.17),HA=(.640,1.07,-.165),HB=(.425,.605,-.128),HC=(.503,.200,-.115),
         NB=(1.785,1.60,0),PO=(2.315,2.11,0))
RIG=dict(FH=(.690,1.225,-.167),FA=(.490,.950,-.167),FB=(.620,.544,-.167),FC=(.620,.178,-.167),
         HH=(-.735,1.300,-.167),HA=(-.510,.955,-.167),HB=(-.845,.560,-.167),HC=(-.784,.178,-.167),
         NB=(.575,1.460,0),PO=(1.080,1.969,0))
SRC={k:np.array(v) for k,v in SRC.items()};RIG={k:np.array(v) for k,v in RIG.items()}
NAMES=['Spine','Pelvis','Neck','Poll','Blade','FUpper','FLower','FCannon','FFoot','HUpper','HLower','HCannon','HFoot']
def laplacian(p,f):
    import igl
    L=-igl.cotmatrix(p,f);L=(L+L.T)/2
    # keep every edge attractive so weights stay within 0..1
    L=L.tocoo();k=L.row!=L.col;w=np.maximum(-L.data[k],1e-3)
    A=sp.csr_matrix((w,(L.row[k],L.col[k])),shape=L.shape);return sp.diags(np.asarray(A.sum(1)).ravel())-A,A
def seg(p,a,b):
    d=b-a;t=((p-a)@d)/(d@d);return t,np.linalg.norm(p-a-np.clip(t,0,1)[:,None]*d,axis=1)
def weights(p,f):
    x,y,z=p.T;n=len(p);a=np.full(n,-1)
    fore=(x>1.2);leg=(y<.97)&(z<-.02)
    I={k:i for i,k in enumerate(NAMES)}
    # limb tubes
    fl=fore&(y<.96)&(x>1.40)&(x<1.92)&(z<-.03);hl=~fore&(y<.95)&(x<.78)&(z<-.02)
    # trunk and pelvis
    a[(x>.92)&(x<1.50)]=I['Spine']
    a[(x>1.50)&(x<1.60)&(y>1.42)]=I['Spine']
    a[(x>=1.5)&(x<1.66)&(y>1.74)]=I['Spine']
    a[fore&(x<2.0)&(z>-.022)&(y<1.42)]=I['Spine']
    a[(x<.70)&(y>1.52)]=I['Pelvis'];a[(x<.60)&(z>-.03)&(y>1.05)]=I['Pelvis'];a[(x<.33)&(y>1.42)]=I['Pelvis']
    # neck and head, sorted along the line of the crest
    ax=SRC['PO']-SRC['NB'];L=np.linalg.norm(ax);ax/=L;s=(p-SRC['NB'])@ax
    up=np.array([-ax[1],ax[0],0]);h=(p-SRC['NB'])@up
    # planes fan out: the throat follows the head sooner than the crest
    a[fore&(s>.22+.0*h)&(s<.50+.55*h.clip(-.2,.1))&(y>1.6)]=I['Neck']
    a[(x>2.24)&(s>.70+.62*h.clip(-.22,.12))&(y>1.6)]=I['Poll']
    a[(x>2.42)&(y>1.6)]=I['Poll']
    # shoulder blade
    t,d=seg(p,np.array([1.70,1.60,-.2]),np.array([1.90,1.36,-.24]))
    a[(d<.085)&(z<-.12)&(a<0)]=I['Blade']
    t,d=seg(p,np.array([1.655,1.07,-.22]),np.array([1.70,1.12,-.25]));a[(d<.05)&(z<-.16)]=I['FUpper']
    a[fl&(y<.93)]=I['FLower']
    t,d=seg(p,np.array([.60,1.16,-.24]),np.array([.50,1.16,-.26]));a[(d<.07)&(z<-.19)]=I['HUpper']
    a[hl&(y<.90)]=I['HLower']
    L_,A=laplacian(p,f);free=np.where(a<0)[0];fix=np.where(a>=0)[0]
    B=np.zeros((len(fix),len(NAMES)));B[np.arange(len(fix)),a[fix]]=1
    lu=splu(L_[free][:,free].tocsc()+sp.eye(len(free))*1e-9);W=np.zeros((n,len(NAMES)));W[fix]=B
    R=-(L_[free][:,fix]@B);W[free]=np.column_stack([lu.solve(R[:,k]) for k in range(R.shape[1])])
    W=W.clip(0,1);W=W**1.35;W/=W.sum(1,keepdims=True)
    # round the seams of each plateau
    P=sp.diags(1/np.asarray(A.sum(1)).ravel())@A;move=ease(.70,.95,y)[:,None]
    ei=np.unique(np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]]]),1),axis=0);el=np.linalg.norm(p[ei[:,0]]-p[ei[:,1]],axis=1).mean()
    for _ in range(int(.0011/el**2)):W+=.6*move*(P@W-W)
    print('mean edge %.4f'%el)
    # the four hinges of each lower leg
    def chain(mask,low,cut):
        w=W[:,I[low[0]]].copy();b=[]
        prev=np.ones(n)
        for (c,r) in cut:
            k=ease(c+r,c-r,y)*mask;b.append(k)
        W[:,I[low[0]]]=w*(1-b[0]);W[:,I[low[1]]]=w*b[0]*(1-b[1]);W[:,I[low[2]]]=w*b[0]*b[1]
    chain(fl|(y<.7),['FLower','FCannon','FFoot'],[(.60,.085),(.195,.055)])
    chain(hl|(y<.7),['HLower','HCannon','HFoot'],[(.605,.095),(.195,.055)])
    return W/W.sum(1,keepdims=True)
def rot(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def bone(a,b,c,d,s=.93,sz=.93):
    """Map source segment a-b onto c-d, stretching only along its length."""
    u=(b-a)[:2];v=(d-c)[:2];A=np.arctan2(u[1],u[0]);B=np.arctan2(v[1],v[0]);k=np.linalg.norm(v)/np.linalg.norm(u)
    M=rot(B)@np.diag([k,s,sz])@rot(-A);return M,c-M@a+np.array([0,0,(d-c)[2]*0])
def transforms():
    X,R=SRC,RIG;T={}
    # The trunk is a smooth map rather than a matrix
    T['Blade']=None
    for k in 'FH':
        T[k+'Upper']=bone(X[k+'H'],X[k+'A'],R[k+'H'],R[k+'A'],.95,.98)
        T[k+'Lower']=bone(X[k+'A'],X[k+'B'],R[k+'A'],R[k+'B'],.95,.96)
        T[k+'Cannon']=bone(X[k+'B'],X[k+'C'],R[k+'B'],R[k+'C'],.93,.95)
    T['Neck']=bone(X['NB'],X['PO'],R['NB'],R['PO'],.94,.95)
    # The poll turns with the line to the corner of the mouth
    m0=np.array([2.665,1.690,0]);m1=np.array([1.336,1.500,0]);T['Poll']=bone(X['PO'],m0,R['PO'],m1,.93,.94)
    return T
def trunk(p):
    x,y,z=p.T;q=np.empty_like(p)
    k0,k1=.2,2.06
    lo=-.985+(x-k0)*.955;hi=.85-(k1-x)*.955;m=ease(.75,1.62,x);q[:,0]=lo*(1-m)+hi*m
    q[:,1]=(y-.02)*.925;q[:,2]=z*.965;return q
def place(p,W):
    T=transforms();q=np.zeros_like(p);t=trunk(p)
    for i,k in enumerate(NAMES):
        if k in('Spine','Pelvis','Blade'):r=t
        elif k in('FFoot','HFoot'):
            c=k[0];s=SRC[c+'C'];d=RIG[c+'C'];o=.0205 if c=='F' else .0175
            u=p-s;v=u*np.array([.95,(.178)/(s[1]-o),.95])
            want=.079 if c=='F' else .074;have=((1.597 if c=='F' else .607)-s[0])*.95
            v[:,0]+=(want-have)*np.clip(-v[:,1]/.178,0,1);r=v+d;r[:,1]=.0085+np.maximum(r[:,1]-.0085,0)
        else:M,b=T[k];r=p@M.T+b
        q+=W[:,i:i+1]*r
    return q
if __name__=='__main__':
    p,f,rim=half(int(sys.argv[1]));W=weights(p,f);q=place(p,W);q[rim,2]=0
    np.savez(sys.argv[2],p=p,f=f,rim=rim,W=W,q=q)
    M=np.array([1,1,-1.]);P=np.vstack([q,q*M]);F=np.vstack([f,f[:,::-1]+len(q)])
    pal=np.array([[.55,.55,.55],[.35,.45,.7],[.8,.7,.3],[.8,.45,.25],[.3,.65,.65],[.8,.3,.3],[.3,.7,.3],[.3,.3,.8],[.8,.8,.2],[.8,.35,.6],[.3,.8,.7],[.5,.3,.8],[.9,.6,.3]])
    np.savez('fit.npz',p=P.astype('f'),f=F.astype('i4'));np.savez('fitw.npz',p=P.astype('f'),f=F.astype('i4'),c=np.vstack([W@pal]*2).astype('f'))

# A real rock, scanned from a drone, as a solid that can stand anywhere: turned, mirrored and pulled to the height and width of the rock
# it stands for. Its breaks, ledges and heads are the ones the weather made.
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from where import WORK,SOURCES
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage as nd
def load(name):
    f=WORK+f'scan-{name}.npz'
    if not os.path.exists(f):
        import trimesh
        s=trimesh.load(SOURCES+f'sk/dl/{name}/scene.gltf',force='scene',process=False);P,F,k=[],[],0
        for node in s.graph.nodes_geometry:
            T,g=s.graph[node];g=s.geometry[g];v=trimesh.transform_points(g.vertices,T);P.append(np.stack([v[:,0],-v[:,2],v[:,1]],-1));F.append(g.faces+k);k+=len(v)
        P=np.concatenate(P);m=trimesh.Trimesh(P,np.concatenate(F),process=True,merge_norm=True,merge_tex=True);np.savez(f,P=np.asarray(m.vertices,'f4'),N=np.asarray(m.vertex_normals,'f4'))
    z=np.load(f);return z['P'].astype('f8'),z['N'].astype('f8')
def field(name,xs,ys,zs,at,yaw,size,span,foot,flip=1,keep=None,bend=None,shape=None,far=9.):
    """Distance to its surface over a grid, inside positive. at: x, y, height of its foot; yaw: which way its front looks; size: metres per
    unit along, across and up; span: low and high end in units; foot: corners of what belongs to the rock, seen from above in units."""
    P,N=load(name);lo=span[0];S=np.array(size,'f8');c,s=np.cos(yaw),np.sin(yaw);R=np.array([[c,-s,0],[s,c,0],[0,0,1]])
    k=(P[:,2]>lo-.12)
    if keep is not None:k&=keep(P)
    P,N=P[k],N[k]
    if shape is not None:P=shape(P.copy())
    mid=np.array([*np.mean(foot,0),lo]);q=(P-mid)*[flip,1,1]*S;n=N*[flip,1,1]/S
    if bend is not None:h=q[:,2]/((span[1]-lo)*S[2]);w=np.interp(h,bend[0],bend[1]);q[:,:2]*=w[:,None]
    q=q@R.T+np.array(at,'f8');n=n@R.T;n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    b=(q[:,0]>xs[0]-far)&(q[:,0]<xs[-1]+far)&(q[:,1]>ys[0]-far)&(q[:,1]<ys[-1]+far);q,n=q[b],n[b]
    st=xs[1]-xs[0];_,i=np.unique(np.int64(np.floor(q/(st*.55))+4096)@np.array([1,1<<14,1<<28]),return_index=True);q,n=q[i],n[i]
    out=np.full((len(xs),len(ys),len(zs)),-far,'f4');a0,a1=np.searchsorted(xs,[q[:,0].min()-2,q[:,0].max()+2]);b0,b1=np.searchsorted(ys,[q[:,1].min()-2,q[:,1].max()+2]);c1=np.searchsorted(zs,q[:,2].max()+3)
    X,Y,Z=np.meshgrid(xs[a0:a1],ys[b0:b1],zs[:c1],indexing='ij');G=np.stack([X.ravel(),Y.ravel(),Z.ravel()],-1);t=cKDTree(q);D,I=t.query(G,k=3,workers=-1);w=1/(D+.15*st);v=(((q[I]-G[:,None])*n[I]).sum(-1)*w).sum(-1)/w.sum(-1)
    v=np.where(D[:,0]>2.5*st,np.sign(v)*D[:,0],v).reshape(X.shape)
    # Rock is only where some of its skin lies above.
    top=np.full((a1-a0,b1-b0),-99.);np.maximum.at(top,(np.clip(((q[:,0]-xs[a0])/st+.5).astype(int),0,a1-a0-1),np.clip(((q[:,1]-ys[b0])/st+.5).astype(int),0,b1-b0-1)),q[:,2]);top=nd.grey_closing(nd.grey_dilation(top,size=3),size=5)
    v=np.minimum(v,(top[...,None]+st-Z)*.7);L,m=nd.label(v>0)
    if m>1:v=np.where((v>0)&(L!=1+np.argmax(np.bincount(L.ravel())[1:])),-st*.5,v)
    out[a0:a1,b0:b1,:c1]=np.clip(v,-far,far);return out

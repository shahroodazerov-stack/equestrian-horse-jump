import numpy as np,pymeshlab,trimesh
d=np.load('a.npz');p=d['p'].astype(float);f=d['f']
m=trimesh.Trimesh(p,f,process=False);n=m.vertex_normals.copy()
def inside(poly,u,v):
    poly=np.array(poly);r=np.zeros(len(u),bool);j=len(poly)-1
    for i in range(len(poly)):
        a,b=poly[i],poly[j]
        c=((a[1]>v)!=(b[1]>v))&(u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1]+1e-12)+a[0]);r^=c;j=i
    return r
x,y,z=p.T
hair=np.zeros(len(p),bool)
crest=np.interp(x,[1.42,1.55,1.7,1.85,2.0,2.15,2.3,2.4],[1.78,1.83,1.92,2.01,2.1,2.185,2.24,2.25])
hair|=(x>1.47)&(x<2.36)&(y>crest-.035)&(z>-.034)
hair|=inside([(2.27,.05),(2.27,-.04),(2.34,-.052),(2.40,-.066),(2.45,-.093),(2.52,-.103),(2.56,-.075),(2.6,.05)],x,z)&(y>2.06)
xb=np.interp(y,[.4,.8,.9,1.0,1.1,1.2,1.3,1.45,1.55,1.65,1.72,1.8],[.33,.34,.35,.335,.30,.27,.25,.25,.285,.34,.40,.44])
hair|=(z>-.125)&(x<xb)&(y>.4)&(y<1.8)
hair|=(x<.12)&(y>.38)
keep=~hair&(z<=-.0005)
print('kept',keep.sum(),'hair',(hair&(z<0)).sum())
# discard loose fragments of hair left behind
g=np.unique(np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]]]),1),axis=0);g=g[keep[g].all(1)]
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components as cc
_,l=cc(sp.coo_matrix((np.ones(len(g)),(g[:,0],g[:,1])),shape=(len(p),)*2))
big=np.bincount(l[keep]);print('pieces',np.sort(big)[-6:]);keep&=l==big.argmax()
P=p[keep];N=n[keep]
M=np.array([1,1,-1.])
P=np.vstack([P,P*M]);N=np.vstack([N,N*M])
# a gentle rounded dock to steer the fill under the tail
ms=pymeshlab.MeshSet();ms.add_mesh(pymeshlab.Mesh(vertex_matrix=P,v_normals_matrix=N))
ms.generate_surface_reconstruction_screened_poisson(depth=10,fulldepth=6,samplespernode=1.2,pointweight=6,preclean=False)
q=ms.current_mesh();P=q.vertex_matrix();F=q.face_matrix()
t=trimesh.Trimesh(P,F,process=True)
c=t.split(only_watertight=False);t=max(c,key=lambda a:len(a.faces));print('surface',len(t.vertices),len(t.faces),t.is_watertight,t.bounds)
# Remnants of the forelock under the ears. Replace them with a surface that
# bends smoothly from the skin around them.
P,F=np.array(t.vertices),np.array(t.faces);x,y,z=P.T
free=inside([(2.505,2.158),(2.412,2.150),(2.394,2.178),(2.402,2.215),(2.428,2.247),(2.452,2.243),(2.500,2.205)],x,y)&(np.abs(z)>.030)&(np.abs(z)<.135)
e=t.edges_unique;A=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(P),)*2).tocsr();L=sp.eye(len(P))-sp.diags(1/np.asarray(A.sum(1)).ravel())@A;B=(L.T@L).tocsr()
from scipy.sparse.linalg import spsolve
k=np.where(free)[0];o=np.where(~free)[0];P[k]=spsolve(B[k][:,k].tocsc(),-(B[k][:,o]@P[o]));t=trimesh.Trimesh(P,F,process=False);print('healed',len(k))
np.savez('clean.npz',p=t.vertices.astype('f'),f=t.faces.astype('i4'))

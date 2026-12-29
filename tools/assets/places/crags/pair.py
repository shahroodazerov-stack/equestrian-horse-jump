# The two round rocks on the sand beyond the far end of the ring at AlUla, traced from the photograph of the ring whose camera was solved.
# Left and right edge of each at every height, as that camera sees them; where they stand and how deep they are is taken from above.
# Hard and soft beds lie on one another, a hand to a yard thick; the soft ones have weathered back.
# pack.py joins them to the towers across the canyon.
import sys,json;sys.path.insert(0,h:=__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from where import WORK
import math,numpy as np,pymeshlab
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from light import sky,sun
from nets import nets
# Edges in pixels of the photograph (1024 wide), six times enlarged, from 780,30: across, down. Sand at 588.
LEFT=dict(at=(-115,163),mid=396,wide=.0434,high=.0470,deep=(12.5,11.5,8.5),seed=3,beds=(450,),lobes=[
 ([(60,640),(108,590),(108,515),(182,480),(193,420),(203,370),(214,330),(248,290),(315,260),(370,249)],[(560,640),(556,588),(560,520),(556,455),(540,420),(524,375),(514,330),(490,287),(440,262),(371,249)]),
 ([(556,640),(562,588),(568,520),(560,455),(548,420),(536,372),(554,332),(560,300),(590,279),(612,271)],[(690,640),(712,600),(742,570),(763,520),(756,482),(712,456),(716,420),(700,376),(657,334),(650,292),(622,271)])])
RIGHT=dict(at=(-90,183),mid=1172,wide=.0410,high=.0438,deep=(13,13,10),seed=8,beds=(250,470),lobes=[
 ([(900,640),(846,592),(830,545),(842,490),(902,468),(908,412),(948,352),(950,272),(1036,232),(1060,182),(1110,131),(1180,95),(1240,79)],[(1236,640),(1280,606),(1322,570),(1372,530),(1402,480),(1412,400),(1422,330),(1440,262),(1402,240),(1392,182),(1370,111),(1330,90),(1244,79)])])
d=.5
def noise(shape,w,seed):
    n=[int(s*d/a)+4 for s,a in zip(shape,w)];g=np.random.default_rng(seed).random(n)-.5;q=np.meshgrid(*[np.arange(s)*d/a+1 for s,a in zip(shape,w)],indexing='ij',sparse=True);return nd.map_coordinates(g,np.broadcast_arrays(*q),order=1,mode='nearest').astype('f4')
def rock(o):
    top=max((588-p[1])*o['high'] for l in o['lobes'] for s in l for p in s);us=np.arange(-20,20+d,d);vs=np.arange(-18,18+d,d);zs=np.arange(-3,top+2,d);S=(len(us),len(vs),len(zs));U,V,Z=np.meshgrid(us,vs,zs,indexing='ij');g=np.full(S,-9.,'f4');r=np.random.default_rng(o['seed'])
    # beds: each stands out or lies back by its own measure, with a sharp notch where a soft one lies
    b=[];z_=-4.
    while z_<40:b.append((z_,(r.random()-.5)*.62,r.random()));z_+=r.choice([.45,.7,1.,1.5,2.6],p=[.28,.27,.2,.15,.1])
    b=np.array(b);dip=Z+.6*noise((*S[:2],1),(17,17,9),o['seed']+1)+.012*U;i=np.clip(np.searchsorted(b[:,0],dip.ravel())-1,0,len(b)-1).reshape(S);bed=b[i,1]*np.clip(.55+1.8*noise(S,(9,9,4),o['seed']+2),.1,1.6);into=dip-b[i,0];notch=np.where(b[i,2]>.74,np.clip(1-into/.4,0,1)*.6,0)*np.clip(.6+2.4*noise(S,(7,7,5),o['seed']+7),0,1.4)
    for y in o['beds']:notch=notch+1.15*np.clip(1-np.abs(dip-(588-y)*o['high'])/.55,0,1)
    warp=1.3*noise(S,(8,8,6),o['seed']+3)+.7*noise(S,(3.4,3.4,2.4),o['seed']+4)+.35*noise(S,(1.6,1.6,1.2),o['seed']+5);scar=1.4*np.clip((noise(S,(6,6,3.4),o['seed']+6)-.12)*9,0,1)
    for k,(a,c) in enumerate(o['lobes']):
        e=lambda s:np.interp(zs,[(588-p[1])*o['high'] for p in s],[(p[0]-o['mid'])*o['wide'] for p in s]);lo,hi=e(a),e(c);t=np.clip(zs/top,0,1);p=np.interp(t,[0,.55,1],o['deep'])*(1 if len(o['lobes'])==1 else (.95,.72)[k]);end=(588-a[-1][1])*o['high']
        half=np.maximum((hi-lo)/2,.05);round_=np.sqrt(np.clip(1-np.clip((zs-end*.72)/(end*.28),0,1)**2.3,.02,1));mid=(lo+hi)/2;q=2.6;ho=((np.abs((U-mid)/half)**q+np.abs((V-(0,1.8)[k])/(p*round_))**q))**(1/q);s=(1-ho)*np.minimum(half,p*round_)
        g=np.maximum(g,np.minimum(s+bed+warp-notch-scar,end+.5*noise((*S[:2],1),(5,5,1),o['seed']+9)-Z))
    # what broke off lies close by
    for _ in range(34):
        a=r.random()*6.283;m=r.uniform(.98,1.5);s=.3+1.1*r.random()**5;x,y=math.cos(a)*m*o['deep'][0]*1.1,math.sin(a)*m*o['deep'][0];w=np.linalg.qr(r.normal(size=(3,3)))[0]*np.array([[1.],[1.25],[.8]]);q=[(U-x)*w[j,0]+(V-y)*w[j,1]+(Z-.2*s)*w[j,2] for j in range(3)];g=np.maximum(g,s-np.maximum(np.maximum(np.abs(q[0])+.35*np.abs(q[1]),np.abs(q[1])+.3*np.abs(q[2])),np.abs(q[2])+.3*np.abs(q[0])))
    g[[0,-1]]=g[:,[0,-1]]=-1;g[...,-1]=-1;P,Q=nets(np.ascontiguousarray(np.pad(g,((0,0),(0,0),(1,0)),constant_values=-1).astype('f4')));Q=np.array(Q,'i4');Q=Q[(Q>=0).all(1)];T=np.r_[Q[:,[0,1,2]],Q[:,[0,2,3]]];P=np.array(P,'f4')*d+[us[0],vs[0],zs[0]-d];G=np.stack(np.gradient(nd.gaussian_filter(g,.7),d),-1);N=-np.stack([nd.map_coordinates(G[...,k],((P-[us[0],vs[0],zs[0]])/d).T,order=1,mode='nearest') for k in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-6
    # In a crack and under a ledge it is dark, on an edge light: how much rock there is round a place.
    full=nd.gaussian_filter((g>0).astype('f4'),2.6);near=np.clip((.97-nd.map_coordinates(full,((P+N*.35-[us[0],vs[0],zs[0]])/d).T,order=1,mode='nearest'))/.47,.22,1.3)*np.interp(P[:,2],[0,1.5,5],[.55,.75,1])
    a=math.atan2(o['at'][0]-21.68,o['at'][1]+25.92);c,s=math.cos(a),math.sin(a);turn=lambda q:np.stack([q[:,0]*c+q[:,1]*s,-q[:,0]*s+q[:,1]*c,q[:,2]],-1);return turn(P)+[*o['at'],0],T,turn(N),float(top),near
if __name__=='__main__':
    R=[rock(o) for o in (LEFT,RIGHT)];X0,F0,s=-160.,110.,.5;W=np.zeros((240,240),'f4')
    for P,*_ in R:
        i,j=((P[:,0]-X0)/s).astype(int).clip(0,239),((P[:,1]-F0)/s).astype(int).clip(0,239);np.maximum.at(W,(i,j),P[:,2])
    W=nd.grey_erosion(nd.grey_closing(W,3),3).astype('f4');byte=lambda a:np.round(np.clip(a,0,1)*255).astype('u1')
    for lod,many in ((0,(9000,8000)),(1,(1700,1500))):
        v,f,n=[],[],0
        for (P,T,N,top,near),k in zip(R,many):
            ms=pymeshlab.MeshSet();ms.add_mesh(pymeshlab.Mesh(P.astype('f8'),T.astype('i4'),v_normals_matrix=N.astype('f8')));ms.meshing_decimation_quadric_edge_collapse(targetfacenum=k,preservenormal=True,optimalplacement=True,planarquadric=True);m=ms.current_mesh();V,Q=m.vertex_matrix(),m.face_matrix();M=m.vertex_normal_matrix();M=M/(np.linalg.norm(M,axis=1,keepdims=True)+1e-9)
            ao=sky(V,M,W,X0,F0,s,24,60.)*near[cKDTree(P).query(V)[1]];S=[sun(V,M,W,X0,F0,s,math.sin(math.radians(a)),math.cos(math.radians(a)),math.tan(math.radians(e))) for a,e in ((-61,33),(-38,14))]
            v.append(np.column_stack([V[:,0],V[:,2],-V[:,1],M[:,0],M[:,2],-M[:,1],V[:,2]/top,np.clip(.5-V[:,2],0,1)*0,ao,*S]));f.append(Q+n);n+=len(V);print(lod,len(V),len(Q),ao.mean().round(2),[x.mean().round(2) for x in S])
        np.savez(WORK+f'pair{lod}-new.npz',v=np.concatenate(v),f=np.concatenate(f))

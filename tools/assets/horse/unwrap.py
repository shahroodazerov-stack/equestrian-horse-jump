"""python3 unwrap.py WORK : seams follow the anatomy, then a low stretch solve in Blender."""
import bpy,bmesh,sys,os,math,numpy as np,scipy.sparse as sp
from scipy.sparse.csgraph import dijkstra
os.chdir(sys.argv[1]);d=np.load('body.npz');p,f,q,rim=d['p'],d['f'],d['q'],d['rim'];n=len(p)
def unit(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
c=p[f].mean(1);fn=unit(np.cross(q[f[:,1]]-q[f[:,0]],q[f[:,2]]-q[f[:,0]]));x,y,z=c.T
lab=np.zeros(len(f),int)
nb=np.array([1.785,1.6,0]);po=np.array([2.315,2.11,0]);ax=unit(po-nb);s=(c-nb)@ax;h=(c-nb)@np.array([-ax[1],ax[0],0])
lab[(x>2.05)&(s>.63+.62*h.clip(-.22,.12))&(y>1.6)]=1;lab[(x>2.42)&(y>1.6)]=1
lab[(x>1.40)&(x<1.92)&(z<-.03)&(y<.93)]=2;lab[(x<.78)&(z<-.02)&(y<.93)]=3
b=np.array([2.372,2.212,-.094]);a=unit(np.array([.075,.140,-.032]));e=(c-b)@a;r=np.linalg.norm(c-b-e[:,None]*a,axis=1);lab[(e>.022)&(r<.09)&(z<-.02)&(y>2.1)]=4
sole=(y<.05)&(fn[:,1]<-.75);lab[sole&(x>1)]=5;lab[sole&(x<1)]=6
# drop specks from each label
E=np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);fid=np.tile(np.arange(len(f)),3);o=np.lexsort((E[:,1],E[:,0]));E=E[o];fid=fid[o];same=(E[1:]==E[:-1]).all(1);A,B=fid[:-1][same],fid[1:][same];Ev=E[1:][same]
from scipy.sparse.csgraph import connected_components
for _ in range(4):
    k=lab[A]==lab[B];_,g=connected_components(sp.coo_matrix((np.ones(k.sum()),(A[k],B[k])),shape=(len(f),)*2));z_=np.bincount(g);small=z_[g]<250
    m=small[A]&~small[B];lab[A[m]]=lab[B[m]];m=small[B]&~small[A];lab[B[m]]=lab[A[m]]
print('faces per part',np.bincount(lab))
seam={tuple(e) for e in Ev[lab[A]!=lab[B]]}
border=np.unique(Ev[lab[A]!=lab[B]]);L=np.linalg.norm(q[Ev[:,0]]-q[Ev[:,1]],axis=1)
def slit(part,start,end,prefer):
    """Shortest path inside one part, drawn toward a preferred side."""
    k=(lab[A]==part)|(lab[B]==part);u,v=Ev[k].T;m=(q[u]+q[v])/2;w=L[k]*(1+6*np.clip(prefer(m),0,1))
    G=sp.csr_matrix((np.r_[w,w],(np.r_[u,v],np.r_[v,u])),shape=(n,n));dist,pr=dijkstra(G,indices=start,return_predecessors=True)
    t=end if np.isscalar(end) else end[np.argmin(dist[end])];path=[t]
    while path[-1]!=start:path.append(pr[path[-1]])
    seam.update(tuple(sorted(e)) for e in zip(path[:-1],path[1:]));return path
def loop(a,b):return np.intersect1d(f[lab==a].ravel(),f[lab==b].ravel())
mid=-.167
for part,so,x0 in ((2,5,.60),(3,6,-.80)):
    top=loop(part,0);bot=loop(part,so);st=bot[np.argmax(q[bot,2]-.6*abs(q[bot,0]-q[bot,0].mean()))]
    slit(part,st,top[np.argsort(-q[top,2])[:12]],lambda m:(mid+.045-m[:,2])/.06)
ring=loop(4,1);tip=np.argmax(np.where(np.isin(np.arange(n),f[lab==4].ravel()),q[:,1],-9));back=ring[np.argmin(q[ring,0])];slit(4,tip,back,lambda m:0*m[:,0])
# relax the trunk from the breast to the foreleg, and from the groin to the hind leg
rm=np.zeros(n,bool);rm[rim]=True
t=loop(2,0);slit(0,t[np.argmax(q[t,2])],np.where(rm&(q[:,1]<1.0)&(q[:,0]>.3)&(q[:,0]<.8))[0],lambda m:0*m[:,0])
t=loop(3,0);slit(0,t[np.argmax(q[t,2])],np.where(rm&(q[:,1]<1.15)&(q[:,0]<-.4)&(q[:,0]>-.95))[0],lambda m:0*m[:,0])
# open the head behind the ears, and from the lips along the jaw
slit(1,back,np.intersect1d(np.where(rm)[0],loop(1,0)),lambda m:0*m[:,0])
bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('m');me.from_pydata(np.stack([q[:,0],-q[:,2],q[:,1]],1).tolist(),[],f.tolist());ob=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
me.uv_layers.new(name='uv');me.update()
for e in me.edges:
    a,b=e.vertices
    if (min(a,b),max(a,b)) in seam:e.use_seam=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.unwrap(method='ANGLE_BASED',fill_holes=False,margin=.002)
bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.minimize_stretch(fill_holes=False,blend=.35,iterations=300)
bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2)
gain=np.array([1,1.75,1.15,1.15,1.5,.6,.6])[lab];
for k in range(7):
    m=lab==k;c=uv[m].mean((0,1));uv[m]=(uv[m]-c)*gain[m][0]+c
me.uv_layers[0].data.foreach_set('uv',uv.ravel());bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.004,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2);uv=uv.clip(0,1)
key=np.c_[f.ravel(),np.round(uv.reshape(-1,2)*65535).astype(int)];U,inv=np.unique(key,axis=0,return_inverse=True)
np.savez('atlas.npz',m=U[:,0],i=inv.reshape(-1,3).astype('i4'),uv=U[:,1:]/65535.,lab=lab)
A3=np.linalg.norm(np.cross(q[f[:,1]]-q[f[:,0]],q[f[:,2]]-q[f[:,0]]),axis=1)/2;e1,e2=uv[:,1]-uv[:,0],uv[:,2]-uv[:,0];A2=abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])/2
print('used %.3f'%A2.sum(),'verts',len(U),'mm per texel at 2048',[round(float(1000*np.sqrt(A3[lab==k].sum()/A2[lab==k].sum())/2048),2) for k in range(7)]);r=np.sqrt(A2/A3)/np.sqrt(A2.sum()/A3.sum())/gain;print('stretch spread',np.percentile(r,[1,10,50,90,99]).round(2))
from PIL import Image,ImageDraw
im=Image.new('RGB',(1400,1400),(20,20,24));dr=ImageDraw.Draw(im);pal=[(150,150,150),(220,150,90),(110,190,110),(100,170,220),(220,110,160),(220,220,90),(150,120,220)]
for t,k in zip(uv*1400,lab):dr.polygon([(a[0],1400-a[1]) for a in t],outline=pal[k])
im.save('uv.png')

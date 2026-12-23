# The cat of the yard. A body of round cones that melt into each other, cut out
# of a field of distances, with the bones it was made of. No scan and no other
# model went into it.
#   python3 tools/assets/yard/cat.py public/stable/cat.glb
import sys,json,struct
import numpy as np
from scipy import ndimage
L=.0055                                                    # size of a cell in metres
J={'pelvis':(-.165,.235,0),'loin':(-.088,.247,0),'chest':(.040,.243,0),'neck':(.112,.262,0),'head':(.166,.322,0),'nose':(.256,.306,0),
 't0':(-.205,.252,0),'t1':(-.250,.236,0),'t2':(-.298,.208,0),'t3':(-.345,.182,0),'t4':(-.392,.166,0),'t5':(-.438,.160,0),'t6':(-.480,.164,0)}
for s,n in ((-1,'L'),(1,'R')):
    J.update({n+'shoulder':(.085,.212,s*.036),n+'elbow':(.062,.142,s*.040),n+'wrist':(.072,.046,s*.036),n+'paw':(.099,.016,s*.036),
     n+'hip':(-.165,.212,s*.036),n+'knee':(-.112,.146,s*.046),n+'hock':(-.196,.076,s*.040),n+'ball':(-.186,.019,s*.040),n+'toe':(-.150,.014,s*.040)})
J={k:np.array(v,float) for k,v in J.items()}
bones=[('pelvis','loin'),('loin','chest'),('chest','neck'),('neck','head'),('head','nose')]+[(f't{i}',f't{i+1}') for i in range(6)]
for n in 'LR':bones+=[(n+'shoulder',n+'elbow'),(n+'elbow',n+'wrist'),(n+'wrist',n+'paw'),(n+'hip',n+'knee'),(n+'knee',n+'hock'),(n+'hock',n+'ball'),(n+'ball',n+'toe')]
lo=np.array([-.51,-.006,-.085]);hi=np.array([.285,.425,.085]);N=np.ceil((hi-lo)/L).astype(int)
g=np.stack(np.meshgrid(*[lo[i]+L*np.arange(N[i]) for i in range(3)],indexing='ij'),-1)
def cone(p,a,b,ra,rb):
    a,b=np.array(a,float),np.array(b,float);d=b-a;u=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-u[...,None]*d,axis=-1)-(ra+(rb-ra)*u)
def egg(p,c,r):
    r=np.array(r);q=(p-np.array(c))/r;k=np.linalg.norm(q,axis=-1);m=np.linalg.norm(q/r,axis=-1);return k*(k-1)/np.maximum(m,1e-6)
def melt(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def body(p):
    d=egg(p,(.052,.216,0),(.092,.074,.055));d=melt(d,cone(p,(.03,.212,0),(-.13,.214,0),.060,.058),.04)
    d=melt(d,egg(p,(-.158,.222,0),(.066,.066,.054)),.04);d=melt(d,egg(p,(.103,.232,0),(.046,.055,.040)),.035)
    d=melt(d,cone(p,(.095,.258,0),(.160,.312,0),.046,.036),.035)
    for s in (-1,1):
        n='LR'[s>0];q=lambda k:J[n+k]
        d=melt(d,cone(p,q('shoulder')+[0,.012,-s*.006],q('elbow'),.034,.020),.028);leg=melt(cone(p,q('elbow'),q('wrist'),.0175,.0120),cone(p,q('wrist'),q('paw'),.0125,.0150),.012);d=melt(d,leg,.014)
        d=melt(d,cone(p,q('hip')+[0,.004,-s*.004],q('knee')+[-.012,0,0],.052,.032),.028);leg=melt(cone(p,q('knee'),q('hock'),.0265,.0125),cone(p,q('hock'),q('ball'),.0120,.0135),.014);leg=melt(leg,cone(p,q('ball'),q('toe'),.0145,.0140),.012);d=melt(d,leg,.018)
    h=egg(p,(.186,.326,0),(.046,.041,.043))
    h=melt(h,egg(p,(.222,.309,0),(.028,.0175,.022)),.016)                 # muzzle
    h=melt(h,egg(p,(.226,.322,0),(.018,.013,.011)),.012)                  # bridge of the nose
    for s in (-1,1):
        h=melt(h,egg(p,(.194,.311,s*.024),(.026,.021,.020)),.014)         # cheeks
        ear=np.maximum(cone(p,(.172,.350,s*.026),(.166,.400,s*.037),.0215,.0030),-cone(p,(.186,.353,s*.0305),(.174,.394,s*.038),.0150,.0012))
        h=melt(h,ear,.008)
        h=np.maximum(h,-(np.linalg.norm(p-np.array([.2235,.3345,s*.0215]),axis=-1)-.0088)) # room for the eyes
    d=melt(d,h,.020)
    r=[.0165,.0145,.0135,.0130,.0125,.0120,.0095]
    for i in range(6):d=melt(d,cone(p,J[f't{i}'],J[f't{i+1}'],r[i],r[i+1]),.020 if i==0 else .006)
    return d
f=body(g)
# Fur is not a smooth skin: it lies in locks.
rng=np.random.default_rng(7);n=ndimage.zoom(rng.normal(size=tuple(np.maximum(4,N//4))),[N[i]/max(4,N[i]//4) for i in range(3)],order=1)[:N[0],:N[1],:N[2]]
f=f+.0011*n
# Surface nets: one corner in every cell that the skin runs through.
inside=f<0;corner=np.stack([inside[i:N[0]-1+i,j:N[1]-1+j,k:N[2]-1+k] for i in (0,1) for j in (0,1) for k in (0,1)]);cells=(corner.sum(0)>0)&(corner.sum(0)<8)
idx=-np.ones(cells.shape,int);ijk=np.argwhere(cells);idx[cells]=np.arange(len(ijk));pos=np.zeros((len(ijk),3));cnt=np.zeros(len(ijk))
C=[(i,j,k) for i in (0,1) for j in (0,1) for k in (0,1)]
for a in range(8):
    for b in range(a+1,8):
        if sum(abs(np.subtract(C[a],C[b])))!=1:continue
        fa=f[tuple((ijk+C[a]).T)];fb=f[tuple((ijk+C[b]).T)];m=(fa<0)!=(fb<0);t=(fa/(np.where(m,fa-fb,1)));pos[m]+=(np.array(C[a])+(np.subtract(C[b],C[a]))*t[:,None])[m];cnt[m]+=1
pos=lo+L*(ijk+pos/cnt[:,None]);tri=[]
for ax in range(3):
    u,v=[(1,2),(2,0),(0,1)][ax];s=[slice(None)]*3;s2=list(s);s[ax]=slice(0,-1);s2[ax]=slice(1,None)
    e=inside[tuple(s)]!=inside[tuple(s2)]
    for q in np.argwhere(e):
        if q[u]==0 or q[v]==0 or q[u]>=N[u]-1 or q[v]>=N[v]-1:continue
        c=[]
        for du,dv in ((0,0),(-1,0),(-1,-1),(0,-1)):
            w=q.copy();w[u]+=du;w[v]+=dv;c.append(idx[tuple(w)])
        if min(c)<0:continue
        if not inside[tuple(q)]:c=c[::-1]
        tri+=[[c[0],c[1],c[2]],[c[0],c[2],c[3]]]
tri=np.array(tri)
e=.003;nor=np.stack([body(pos+np.eye(3)[i]*e)-body(pos-np.eye(3)[i]*e) for i in range(3)],-1);nor/=np.linalg.norm(nor,axis=1)[:,None]
a,b,c=pos[tri[:,0]],pos[tri[:,1]],pos[tri[:,2]]
if np.mean(np.sum(np.cross(b-a,c-a)*nor[tri[:,0]],1)>0)<.5:tri=tri[:,::-1]
# Which bones carry what: the nearer, the more, and never those of the other side.
D=np.stack([cone(pos,J[a],J[b],0,0) for a,b in bones],1);thick=np.array([.055,.062,.05,.040,.040]+[.013]*6+[.030,.017,.014,.045,.024,.013,.014]*2);W=1/((D/thick)**2+.02)**2.6
for i,(a,_) in enumerate(bones):
    if a[0] in 'LR':W[:,i]*=np.clip(.5+pos[:,2]*(1 if a[0]=='R' else -1)/.02,0,1)
    if a[0]=='t':W[:,i]*=np.clip((-.195-pos[:,0])/.03,0,1)
    if a=='head':W[:,i]*=1+6*(pos[:,0]>.165)
order=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,order,1);w[w<.03*w[:,:1]]=0;w/=w.sum(1)[:,None];w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
nv=len(pos);print('corners',nv,'triangles',len(tri),'size',pos.min(0),pos.max(0))
def pad(b):return b+b'\0'*(-len(b)%4)
parts=[pos.astype('<f4').tobytes(),np.c_[np.round(nor*127).astype('i1'),np.zeros(nv,'i1')].astype('i1').tobytes(),order.astype('u1').tobytes(),w8.astype('u1').tobytes(),pad(tri.astype('<u2' if nv<65536 else '<u4').tobytes())]
views=[];at=0
for i,b in enumerate(parts):views.append({'buffer':0,'byteOffset':at,'byteLength':len(b),'target':34963 if i==4 else 34962,**({'byteStride':12 if i==0 else 4} if i<4 else {})});at+=len(b)
acc=[{'bufferView':0,'componentType':5126,'count':nv,'type':'VEC3','min':pos.min(0).astype('f4').tolist(),'max':pos.max(0).astype('f4').tolist()},{'bufferView':1,'componentType':5120,'normalized':True,'count':nv,'type':'VEC3'},{'bufferView':2,'componentType':5121,'count':nv,'type':'VEC4'},{'bufferView':3,'componentType':5121,'normalized':True,'count':nv,'type':'VEC4'},{'bufferView':4,'componentType':5123 if nv<65536 else 5125,'count':tri.size,'type':'SCALAR'}]
doc={'asset':{'version':'2.0','generator':'tools/assets/yard/cat.py'},'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':'cat'}],'meshes':[{'name':'cat','primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'JOINTS_0':2,'WEIGHTS_0':3},'indices':4}],'extras':{'joints':{k:[round(float(x),4) for x in v] for k,v in J.items()},'bones':[list(b) for b in bones]}}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':at}]}
j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4);blob=b''.join(parts)
open(sys.argv[1],'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(blob))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x004E4942)+blob)

"""python3 tools/assets/yard/hand-own.py BUNDLE.blend WORK public/stable [form|skin|all]

Your own bare hand and forearm, for every place in the stable where one looks
down at oneself. The form is the mean of the realistic man and woman of the
Human Base Meshes by the Blender community and Blender Studio (CC0):
https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip
Both have the same corners, so they can be mixed corner by corner.

Frame: a right hand, wrist at the origin, metres. +x the fingers, +y the back
of the hand, so the thumb is on the side of -z. The game mirrors it for the left.

hand-own.glb   corners, weights, the way each corner moves when a joint bends,
               and the skeleton (extras: name, parent, place, turn, bend at rest)
"""
import os,sys,json,struct
import numpy as np
from scipy.sparse import coo_matrix,diags
from scipy.spatial import cKDTree

BUNDLE,WORK,OUT=sys.argv[1:4];DO=sys.argv[4] if len(sys.argv)>4 else 'all'
MAN=.52                                                  # how much of the man is in it
LONG=.186                                                # from the wrist to the tip of the middle finger
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def ramp(x,a,b):
    t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
FINGERS=('thumb','index','middle','ring','little')
SETS=dict(thumb=(80,81,82,83),index=(76,77,78,79),middle=(72,73,74,75),ring=(68,69,70,71),little=(64,65,66,67))

def source():
    """The left arm of both people at three fine steps, once out of Blender."""
    path=WORK+'/source.npz'
    if os.path.exists(path):return np.load(path)
    import bpy
    bpy.ops.wm.open_mainfile(filepath=BUNDLE);out={};faces=None
    for who in ('male','female'):
        o=bpy.data.objects['GEO-body_%s_realistic'%who]
        if o.name not in bpy.context.scene.objects:bpy.context.scene.collection.objects.link(o)
        n=len(o.data.polygons);fs=np.empty(n,int);o.data.attributes['.sculpt_face_set'].data.foreach_get('value',fs);count=np.empty(n,int);o.data.polygons.foreach_get('loop_total',count)
        for level in (1,2,3):
            for m in o.modifiers:
                if m.type=='MULTIRES':m.levels=m.render_levels=level
            bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=e.to_mesh()
            v=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',v);v=v.reshape(-1,3);l=np.empty(len(m.loops),int);m.loops.foreach_get('vertex_index',l);q=l.reshape(-1,4)
            uv=np.empty(len(m.loops)*2);m.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,4,2);base=np.repeat(np.arange(n),count*4**(level-1))
            if faces is None:
                # Hand and forearm of the left side: all faces within reach of the finger tips.
                c=v[q].mean(1);tip=v[np.argmax(v[:,0])];hand=np.isin(fs,[9,*range(64,84)])
                cb=np.array([np.bincount(base,c[:,k],n)/np.bincount(base,minlength=n) for k in range(3)]).T
                wrist=cb[(fs==9)&(cb[:,0]>0)&(cb[:,2]<1.2)];w=wrist[np.argsort(wrist[:,2])[-20:]].mean(0)
                faces=(cb[:,0]>.2)&(cb[:,2]>.6)&(hand|((fs==12)&(np.linalg.norm(cb-w,axis=1)<.27)&(cb[:,2]>w[2]-.03)))
            keep=faces[base]
            if who=='male' or level not in (1,2,3):ids=np.unique(q[keep]);out['ids%d'%level]=ids
            ids=out['ids%d'%level];at=np.full(len(v),-1);at[ids]=np.arange(len(ids))
            out['%s%d'%(who,level)]=v[ids];out['q%d'%level]=at[q[keep]];out['uv%d'%level]=uv[keep];out['fs%d'%level]=fs[base[keep]]
    np.savez(path,**out);return np.load(path)

S=source()
def form(level):
    """Mean of the two people, laid upon each other first."""
    a,b=S['male%d'%level],S['female%d'%level];q=S['q%d'%level]
    A,B=S['male3'],S['female3'];ca,cb=A.mean(0),B.mean(0)
    s=np.sqrt(((A-ca)**2).sum()/((B-cb)**2).sum());u,_,vt=np.linalg.svd((B-cb).T@(A-ca));R=(u@np.diag([1,1,np.sign(np.linalg.det(u@vt))])@vt)
    return MAN*(a-ca)+(1-MAN)*s*((b-cb)@R),q
def rim(v,q,fs,one,two):
    """Middle of the line between two patches."""
    i=np.intersect1d(np.unique(q[np.isin(fs,one)]),np.unique(q[np.isin(fs,two)]));return v[i].mean(0)
def tri(q):return np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]])
def normals(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);o=np.zeros_like(v)
    for k in range(3):np.add.at(o,f[:,k],n)
    return unit(o)
def ringof(n,f):
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);A=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();A.data[:]=1
    return diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A

# Bones --------------------------------------------------------------------
v,q=form(3);fs=S['fs3'];f=tri(q);n=normals(v,f)
if (n*(v-v.mean(0))).sum(1).mean()<0:n=-n
marks={};nail={}
for k in FINGERS:
    a,b,c,d=SETS[k];hand=[9,12];i=np.unique(q[fs==d]);nail[k]=unit(n[i].mean(0));out=np.unique(q[np.isin(fs,[c,d])])
    one,two=rim(v,q,fs,[a],[b]),rim(v,q,fs,[b],[c]);way=unit(two-one)
    # The bone ends a little short of the skin, in the middle of the pad.
    end=v[out][np.argmax((v[out]-two)@unit(v[i].mean(0)-two))];mid=v[out][((v[out]-two)@unit(end-two))>.6*np.linalg.norm(end-two)].mean(0)
    marks[k]=[rim(v,q,fs,[a],hand),one,two,mid+unit(end-two)*.004]
wrist=v[np.intersect1d(np.unique(q[fs==9]),np.unique(q[fs==12]))].mean(0)
x=unit(marks['middle'][0]-wrist);side=marks['index'][0]-marks['little'][0];z=unit(side-x*(side@x));y=np.cross(z,x)
up=np.mean([nail[k] for k in FINGERS[1:]],0)
if y@up<0:y=-y
# A left hand becomes a right one by a mirror: z then runs from the thumb to the little finger.
M=np.stack([x,y,-z]);size=LONG/np.linalg.norm(marks['middle'][3]-wrist)
own=lambda p:(np.asarray(p)-wrist)@M.T*size
flip=np.linalg.det(M)<0
print('mirror',flip,'size',round(size,3))
marks={k:own(np.array(p)) for k,p in marks.items()};nail={k:unit(p@M.T) for k,p in nail.items()}
J={}
BEHIND=dict(index=.0175,middle=.0190,ring=.0150,little=.0120)  # how far the knuckle lies behind the web of the fingers
for k in FINGERS[1:]:
    web,pip,dip,tip=marks[k];way=unit(pip-web);L=np.linalg.norm(pip-web)+BEHIND[k];mcp=pip-way*L;mcp[1]=web[1]+.001;print(k,'web',(web*1e3).round(),'first bone',round(np.linalg.norm(pip-mcp)*1e3,1),'second',round(np.linalg.norm(dip-pip)*1e3,1))
    J[k]=[mcp,pip,dip,tip]
web,mcp,ip,tip=marks['thumb'];J['thumb']=[np.array([.024,-.012,-.026]),mcp,ip,tip]
for k in FINGERS:print(k,np.round(np.array(J[k])*1e3).tolist(),'nail',nail[k].round(2))
if __name__=='__main__' and DO=='marks':sys.exit()

def basis(d,up):
    d=unit(d);y=unit(up-d*(up@d));return np.stack([d,y,np.cross(d,y)],1)
Bones=[]                                                   # name, parent, head, axes
def bone(name,parent,head,axes,tail):Bones.append(dict(name=name,parent=parent,head=np.array(head,float),axes=np.array(axes),tail=np.array(tail,float)));return len(Bones)-1
vv=own(v);far=vv[:,0].min();elbow=np.array([far,0,0]);e=np.unique(q[fs==12]);ec=vv[e][vv[e][:,0]<far+.02].mean(0);elbow=ec
UP=np.array([0,1.,0]);arm=basis(-elbow,UP)
fore=bone('forearm',-1,elbow,arm,elbow*.66);t1=bone('twist1',fore,elbow*.62,arm,elbow*.32);t2=bone('twist2',t1,elbow*.28,arm,[0,0,0])
hand=bone('hand',t2,[0,0,0],np.eye(3),[.06,0,0]);root={}
for k in FINGERS[1:]:
    p=J[k];b=hand
    if k in('ring','little'):b=bone('palm-'+k,hand,[.022,p[0][1]*.4,p[0][2]*.55],basis(p[0]-np.array([.022,p[0][1]*.4,p[0][2]*.55]),UP),p[0])
    # All joints of a finger bend about one axis, square to its nail.
    root[k]=[];ax=None
    for j in range(3):
        up=nail[k]*(.35*j+.3)+UP*(.7-.35*j);b=bone(f'{k}{j+1}',b,p[j],basis(p[j+1]-p[j],up),p[j+1]);root[k].append(b)
p=J['thumb'];b=hand
for j in range(3):b=bone(f'thumb{j+1}',b,p[j],basis(p[j+1]-p[j],nail['thumb'] if j else unit(nail['thumb']+np.array([0,.35,-.1]))),p[j+1])
names=[b['name'] for b in Bones]

def smoothed(W,A,times,share=.5):
    for _ in range(times):W=(1-share)*W+share*(A@W)
    return W
def weights(p,q,fs,f):
    """Which bone holds a corner: by the patches of the sculpture first, then soft over each joint."""
    n=len(p);W=np.zeros((n,len(Bones)));I=names.index;A=ringof(n,f)
    own_=np.zeros((n,6))                                   # thumb to little finger, then the palm
    for a,k in enumerate(FINGERS):own_[np.unique(q[np.isin(fs,SETS[k])]),a]=1
    own_[:,5]=np.clip(1-own_[:,:5].sum(1),0,1);own_/=own_.sum(1,keepdims=True)
    # Flesh between two knuckles belongs to both, and each knuckle carries skin of the back of the hand.
    near=np.zeros((n,4))
    for a,k in enumerate(FINGERS[1:]):
        c=J[k];d=unit(c[1]-c[0]);t=(p-c[0])@d;r=p-c[0]-np.outer(t,d);near[:,a]=ramp(t,-.013,.013)*np.exp(-(r[:,2]/.0105)**2)
    own_=smoothed(own_,A,26 if n>30000 else 12);palm=own_[:,5].copy()
    own_[:,1:5]+=palm[:,None]*near/np.maximum(near.sum(1,keepdims=True),1);own_[:,5]=np.clip(1-own_[:,:5].sum(1),0,1)
    for a,k in enumerate(FINGERS):
        c=J[k];d=[unit(c[j+1]-c[j]) for j in range(3)]
        w2,w3=(ramp((p-c[j])@unit(d[j-1]+d[j]),-w,w) for j,w in ((1,.0085),(2,.0070)));w=own_[:,a]
        if k=='thumb':w1=np.ones(n)
        else:w1=ramp((p-c[0])@d[0],-.016,.013)
        W[:,I(k+'1')]=w*w1*(1-w2);W[:,I(k+'2')]=w*w1*w2*(1-w3);W[:,I(k+'3')]=w*w1*w2*w3;own_[:,5]+=w*(1-w1)
    # The ball of the thumb goes with the thumb.
    c=J['thumb'];d=unit(c[1]-c[0]);t=(p-c[0])@d;r=np.linalg.norm(p-c[0]-np.outer(t,d),axis=1);ball=ramp(t,-.012,.030)*(1-ramp(r,.013,.031))*own_[:,5];W[:,I('thumb1')]+=ball;own_[:,5]-=ball
    x=p[:,0];rest=own_[:,5]
    for k,l in (('ring',.9),('little',1.)):
        g=ramp(p[:,2],J['middle'][0][2]*.5+J['ring'][0][2]*.5-.004,J['little'][0][2]) if k=='little' else np.exp(-((p[:,2]-J['ring'][0][2])/.010)**2)*.8
        g=g*ramp(x,.012,.055)*l;W[:,I('palm-'+k)]=rest*g;rest=rest*(1-g)
    wr=ramp(x,-.016,.018);a=x/elbow[0]
    W[:,I('hand')]+=rest*wr;back=rest*(1-wr);w1,w2=1-ramp(a,.28,.62),1-ramp(a,.0,.40)
    W[:,I('twist2')]+=back*w2;W[:,I('twist1')]+=back*(1-w2)*w1;W[:,I('forearm')]+=back*(1-w2)*(1-w1)
    W=np.clip(smoothed(W,A,8 if n>30000 else 4),0,None);return W/W.sum(1,keepdims=True)

def mat(b):M_=np.eye(4);M_[:3,:3],M_[:3,3]=Bones[b]['axes'],Bones[b]['head'];return M_
Rest=[mat(i) for i in range(len(Bones))];Back=[np.linalg.inv(m) for m in Rest]
Local=[Rest[i] if Bones[i]['parent']<0 else Back[Bones[i]['parent']]@Rest[i] for i in range(len(Bones))]
def spin(ax,a):
    c,s=np.cos(a),np.sin(a);R=np.eye(4)
    if ax=='z':R[:2,:2]=[[c,-s],[s,c]]
    if ax=='x':R[1:3,1:3]=[[c,-s],[s,c]]
    if ax=='y':R[0,0],R[0,2],R[2,0],R[2,2]=c,s,-s,c
    return R
def pose(turns):
    """Matrices of all bones for turns about their own axes in degrees: {name:(x,y,z)}. A finger closes with -z."""
    out=[]
    for i,b in enumerate(Bones):
        t=np.radians(turns.get(b['name'],(0,0,0)));m=Local[i]@spin('y',t[1])@spin('z',t[2])@spin('x',t[0]);out.append(m if b['parent']<0 else out[b['parent']]@m)
    return [o@r for o,r in zip(out,Back)]
def blend(p,W,mats):
    T=np.einsum('vb,bij->vij',W,np.array(mats));return np.einsum('vij,vj->vi',T[:,:3,:3],p)+T[:,:3,3],T

def bends():
    """How far each joint is bent in the sculpture, so that zero in the game is a straight finger."""
    out={}
    for k in FINGERS:
        for j in range(3):
            i=names.index(f'{k}{j+1}');r=Local[i][:3,:3];out[f'{k}{j+1}']=float(-np.degrees(np.arctan2(r[1,0],r[0,0])))
    return out
Bent=bends()
# How far a finger stands towards the thumb in the sculpture.
Splay={k:float(np.degrees(np.arctan2(-(J[k][1]-J[k][0])[2],(J[k][1]-J[k][0])[0]))) for k in FINGERS[1:]};print({k:round(a) for k,a in Bent.items()},{k:round(a) for k,a in Splay.items()})
ROW=[f'{k}{j}' for k in FINGERS for j in ('1','2','3','Out','Roll')]+['cup','roll']
def turns(row):
    """From a row of the table in the game to turns of the bones, as web/people/hand-own.ts does it."""
    r=dict(zip(ROW,row));out={}
    for k in FINGERS:
        t=k=='thumb'
        out[k+'1']=(r[k+'Roll'],r[k+'Out']-(0 if t else Splay[k]),-(r[k+'1']-(0 if t else Bent[k+'1'])))
        for j in '23':out[k+j]=(0,0,-(r[k+j]-(0 if t else Bent[k+j])))
    out['palm-ring']=(0,0,-.45*r['cup']);out['palm-little']=(-.5*r['cup'],0,-r['cup']);return out

def glb(path,at,index,extras):
    """One mesh. at: name, array, componentType, normalized."""
    blob=b'';views=[];acc=[];att={}
    def put(a,target):
        nonlocal blob
        blob+=b'\0'*(-len(blob)%4);views.append(dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes,target=target));blob+=a.tobytes();return len(views)-1
    kinds={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'};comp={'int8':5120,'uint8':5121,'int16':5122,'uint16':5123,'float32':5126,'uint32':5125}
    for name,a,norm in at:
        a=np.ascontiguousarray(a);w=a.shape[1]
        size_=a.itemsize*w
        if size_%4:pad=(4-size_%4)//a.itemsize;b=np.zeros((len(a),w+pad),a.dtype);b[:,:w]=a;stride=b.itemsize*b.shape[1];i=put(b,34962);views[i]['byteStride']=stride
        else:i=put(a,34962)
        d=dict(bufferView=i,componentType=comp[str(a.dtype)],count=len(a),type=kinds[w])
        if norm:d['normalized']=True
        if name=='POSITION':d['min'],d['max']=a.min(0).tolist(),a.max(0).tolist()
        acc.append(d);att[name]=len(acc)-1
    acc.append(dict(bufferView=put(index.astype('<u2').reshape(-1),34963),componentType=5123,count=index.size,type='SCALAR'));blob+=b'\0'*(-len(blob)%4)
    j=dict(asset=dict(version='2.0',generator='tools/assets/yard/hand-own.py'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='own-hand')],extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],
     meshes=[dict(primitives=[dict(attributes=att,indices=len(acc)-1,extras=extras)])],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(blob))])
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    with open(path,'wb') as h:h.write(struct.pack('<III',0x46546C67,2,28+len(js)+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+blob)
    print(path,round((28+len(js)+len(blob))/1e3),'KB')

def quaternion(R):
    from scipy.spatial.transform import Rotation;return Rotation.from_matrix(R).as_quat().round(6).tolist()

def build():
    p,q=form(2);p=own(p);fs=S['fs2'];uv=S['uv2'];f=tri(q)
    if flip:f=f[:,::-1]
    n=normals(p,f);print(len(p),'corners',len(f),'triangles','outward',(n*(p-p.mean(0))).sum(1).mean()>0)
    W=weights(p,q,fs,f);top=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,top,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
    # Corners on a cut of the pattern stand twice.
    corner=np.vstack([np.c_[q[:,k],np.round(uv[:,k]*20000).astype(int)] for k in range(4)]);keys,inv=np.unique(corner,axis=0,return_inverse=True);inv=inv.ravel().reshape(4,-1).T;of=keys[:,0];UV=keys[:,1:]/20000-2
    F=np.vstack([inv[:,[0,1,2]],inv[:,[0,2,3]]]);F=F[:,::-1] if flip else F
    extras=dict(bones=[dict(name=b['name'],parent=b['parent'],place=Local[i][:3,3].round(6).tolist(),turn=quaternion(Local[i][:3,:3])) for i,b in enumerate(Bones)],bent={k:round(a,2) for k,a in Bent.items()},splay={k:round(a,2) for k,a in Splay.items()},elbow=elbow.round(4).tolist())
    glb(OUT+'/hand-own.glb',[('POSITION',p[of].astype('<f4'),False),('NORMAL',np.round(n[of]*127).astype('i1'),True),('TEXCOORD_0',UV.astype('<f4'),False),('JOINTS_0',top[of].astype('u1'),False),('WEIGHTS_0',w8[of].astype('u1'),True)],F,extras)
if DO in('form','all'):build()

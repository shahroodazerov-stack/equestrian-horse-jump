"""python3 tools/assets/yard/hand-own.py BUNDLE.blend WORK public/stable [form|skin|glove|all]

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
            # The two number their corners differently, but they were cut out by the same pattern: one corner, one place on it.
            if who=='male':ids=np.unique(q[keep]);at=np.full(len(v),-1);at[ids]=np.arange(len(ids));out['q%d'%level]=at[q[keep]];out['male%d'%level]=v[ids];out['uv%d'%level]=uv[keep];out['fs%d'%level]=fs[base[keep]]
            else:
                far,i=cKDTree(uv[keep].reshape(-1,2)).query(out['uv%d'%level].reshape(-1,2));w=np.zeros_like(out['male%d'%level]);n_=np.zeros(len(w));to=out['q%d'%level].ravel();np.add.at(w,to,v[q[keep]].reshape(-1,3)[i]);np.add.at(n_,to,1);out['female%d'%level]=w/n_[:,None];print('pattern apart by',far.max())
    np.savez(path,**out);return np.load(path)

S=source()
def form(level):
    """Mean of the two people, laid upon each other first."""
    a,b=S['male%d'%level],S['female%d'%level];q=S['q%d'%level]
    A,B=S['male3'],S['female3'];ca,cb=A.mean(0),B.mean(0)
    s=np.sqrt(((A-ca)**2).sum()/((B-cb)**2).sum());u,_,vt=np.linalg.svd((B-cb).T@(A-ca));R=(u@np.diag([1,1,np.sign(np.linalg.det(u@vt))])@vt)
    return MAN*(a-ca)+(1-MAN)*s*((b-cb)@R),q
def bones(p):
    """The heads of the two bones of the arm stand out at the wrist, the outer one like half a marble. In the frame of the hand."""
    p=np.array(p);o=p.copy();c=np.array([-.040,0,0]);out=unit((p-c)*[0,1,1])
    for at,size,high in (((-.020,.0165,.0150),(.0100,.0075,.0080),.0026),((-.009,.004,-.025),(.0095,.0090,.008),.0013),((-.004,.013,-.012),(.010,.006,.0055),.0007)):
        o+=out*(high*np.exp(-(((p-np.array(at))/np.array(size))**2).sum(1)))[:,None]
    # Behind them it is narrower.
    return o-out*(.0012*np.exp(-((p[:,0]+.036)/.012)**2)*ramp(np.abs(p[:,2]),.004,.022))[:,None]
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
# The eight small bones of the wrist go half the way between hand and arm, so that it bends in a curve and not in a corner.
bone('carpus',hand,[0,0,0],np.eye(3),[.02,0,0])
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

def webbed(p,wide):
    """How near a corner lies to the skin between two fingers, the thumb left out."""
    return np.max([np.exp(-(np.linalg.norm((p-(marks[a][0]+marks[b][0])/2)*[1,.75,1],axis=1)/wide)**4) for a,b in zip(FINGERS[1:],FINGERS[2:])],0)
def soften(p,f):
    """The edge of the web as one even bow."""
    A=ringof(len(p),f);g=webbed(p,.0080)[:,None]*.5
    for _ in range(64 if len(p)>30000 else 16):p=p+g*(A@p-p)
    return p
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
    # On the side of the little finger the bend is longer, because there the edge of the hand runs straight into the arm.
    ulna=ramp(p[:,2],.002,.022);on_=ramp(x,-.008-.004*ulna,.034+.010*ulna);off=ramp(x,-.034-.012*ulna,.014+.004*ulna);a=x/elbow[0]
    W[:,I('hand')]+=rest*on_;W[:,I('carpus')]+=rest*(1-on_)*off;back=rest*(1-on_)*(1-off);w1,w2=1-ramp(a,.28,.62),1-ramp(a,.0,.40)
    W[:,I('twist2')]+=back*w2;W[:,I('twist1')]+=back*(1-w2)*w1;W[:,I('forearm')]+=back*(1-w2)*(1-w1)
    W=smoothed(W,A,8 if n>30000 else 4);g=webbed(p,.0085)[:,None]*.6
    # The skin between two fingers belongs to both alike, or it folds up when they move.
    for _ in range(120 if n>30000 else 30):W=W+g*(A@W-W)
    W=np.clip(W,0,None);return W/W.sum(1,keepdims=True)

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

BEND=.008                                                  # metres of the longest correction, as in hand-own-skin.ts
def corrected(p,W,f):
    """What a mean of bones gets wrong when a joint bends by ninety degrees, laid back on the straight hand.
    The skin runs round the head of the bone instead of cutting the corner, the bone stands out square,
    flesh swells on both sides of the crease, and the crease itself goes in."""
    sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../people'));from human import skin as twist
    n=normals(p,f);A=ringof(len(p),f);D=np.zeros((15,len(p),3));Tn=np.zeros_like(D)
    for a,k in enumerate(FINGERS):
        for j in range(3):
            if k=='thumb' and j==0:continue
            b=names.index(f'{k}{j+1}');way=Bones[b]['axes'];c=Bones[b]['head'];r=p-c;before=unit(c-(J[k][j-1] if j else np.array([.02,c[1],c[2]*.6])));after=way[:,0];along=unit(before+after);u=way[:,1];u=unit(u-along*(u@along));s=np.cross(along,u)
            t,hi,sd=r@along,r@u,r@s;mats=pose({f'{k}{j+1}':(0,0,-90.)});q0,T=blend(p,W,mats);mine=ramp(W[:,[names.index(f'{k}{i}') for i in (1,2,3)]].sum(1),.05,.6) if j else ramp(W[:,b],.0,.12)+np.exp(-(np.linalg.norm(r*[1,1,1.0],axis=1)/.017)**4)*ramp(W[:,names.index('hand')]+W[:,[names.index('palm-ring'),names.index('palm-little')]].sum(1),.2,.8)
            mine=np.clip(mine,0,1);full=twist(p,W,mats);d=(full-q0)*(.95 if j else .55)
            # In the bent hand: outwards is the mean of the turned normals.
            m=unit(np.einsum('vij,vj->vi',T[:,:3,:3],n));w_=np.linalg.norm(p[(abs(t)<.003)&(mine>.5)]-c,axis=1).mean() if j else .010
            size={0:(.0021,.0075,.0068),1:(.0017,.0055,.0066),2:(.0010,.0042,.0055)}[j]
            top=np.exp(-(t/size[1])**2)*ramp(hi,-.001,.005);d+=m*(size[0]*top*np.exp(-(sd/size[2])**2))[:,None]
            # The two corners of the bone beside its middle, that make a bent knuckle square.
            if j:
                d+=m*(.0011*np.exp(-(t/.0045)**2)*np.exp(-((abs(sd)-w_*.62)/.0032)**2)*ramp(hi,-.004,.003))[:,None]
                low=ramp(-hi,-.001,.004);d+=m*(.0013*(np.exp(-((t-.0075)/.0042)**2)+np.exp(-((t+.0080)/.0046)**2))*low-.0012*np.exp(-(t/.0028)**2)*low)[:,None]
            else:
                # Between two knuckles the skin sinks in.
                d-=m*(.0011*np.exp(-(t/.0075)**2)*np.exp(-((abs(sd)-.0105)/.0038)**2)*ramp(hi,-.002,.004))[:,None]
            d*=mine[:,None]
            for _ in range(3):d=.5*d+.5*(A@d)
            q1=q0+d;inv=np.linalg.inv(T[:,:3,:3]);D[3*a+j]=np.einsum('vij,vj->vi',inv,d);nb=normals(q1,f);e=unit(np.einsum('vij,vj->vi',inv,nb))-n;Tn[3*a+j]=e*np.clip(np.linalg.norm(d,axis=1)/.0003,0,1)[:,None]
    big=np.linalg.norm(D,axis=2);one=np.argsort(-big,0)[:2];out=[]
    for i in one:
        v=np.arange(len(p));d,e,l=D[i,v],Tn[i,v],big[i,v];out+=[np.round(np.clip(np.c_[d/BEND,np.where(l>2e-5,i/127.,-1)],-1,1)*127).astype('i1'),np.round(np.clip(e/2,-1,1)*127).astype('i1')]
    print('longest correction',(big.max()*1e3).round(1),'mm, corners with a third joint',int((np.sort(big,0)[-3]>3e-4).sum()));return out

def glb(path,parts,extras):
    """Meshes. Each a name, its attributes (name, array, normalized) and its corners."""
    blob=b'';views=[];acc=[];meshes=[]
    def put(a,target):
        nonlocal blob
        blob+=b'\0'*(-len(blob)%4);views.append(dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes,target=target));blob+=a.tobytes();return len(views)-1
    kinds={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'};comp={'int8':5120,'uint8':5121,'int16':5122,'uint16':5123,'float32':5126,'uint32':5125}
    for part_,at,index in parts:
        att={}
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
        meshes.append(dict(name=part_,primitives=[dict(attributes=att,indices=len(acc)-1,extras=dict(extras,part=part_) if not meshes else dict(part=part_))]))
    j=dict(asset=dict(version='2.0',generator='tools/assets/yard/hand-own.py'),scene=0,scenes=[dict(nodes=list(range(len(meshes))))],nodes=[dict(mesh=i,name=m['name']) for i,m in enumerate(meshes)],extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],
     meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(blob))])
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    with open(path,'wb') as h:h.write(struct.pack('<III',0x46546C67,2,28+len(js)+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+blob)
    print(path,round((28+len(js)+len(blob))/1e3),'KB')

def quaternion(R):
    from scipy.spatial.transform import Rotation;return Rotation.from_matrix(R).as_quat().round(6).tolist()

def place(uv):
    """The pattern on one sheet: the hand as it was cut, the upper half of the forearm smaller into the free corner."""
    uv=np.asarray(uv,float)-2;up=uv[...,:1]>1;return np.where(up,np.array([.553,.688])+(uv-np.array([1.235,.030]))*.70,uv)

def hairs(p,f,W,rng=np.random.default_rng(3)):
    """Short fine hairs on the arm, a few on the back of the hand and on the first bone of the fingers. Flat ribbons, four corners and a tip."""
    n=normals(p,f);a=p[f];c=a.mean(1);nf=unit(n[f].mean(1));area=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1);x,z=c[:,0],c[:,2]
    first=sum(W[f[:,0],names.index(k+'1')] for k in FINGERS[1:]);d=ramp(nf[:,1]*.8+.35*np.sign(z)*nf[:,2],-.05,.5)*(.95*ramp(-x,-.004,.05)+.16*ramp(x,.010,.02)*ramp(z,-.012,.022)*(1-ramp(x,.066,.075))+.20*(first>.8)*(abs(x-.105)<.012)*ramp(nf[:,1],.5,.8))
    N=290;t=rng.choice(len(f),N,p=area*d/(area*d).sum());b=rng.dirichlet([1,1,1],N);P=(a[t]*b[...,None]).sum(1);nn=nf[t];w=(W[f[t]]*b[...,None]).sum(1);arm=ramp(-P[:,0],-.004,.03)
    way=np.stack([np.where(P[:,0]<.01,.75,.6)+0*P[:,0],-.1+0*P[:,0],np.where(P[:,0]<.01,.75,.8)+0*P[:,0]],1)+rng.normal(size=(N,3))*.16;way=unit(way-nn*(way*nn).sum(1)[:,None]);side=np.cross(nn,way);L=(.0032+.0062*arm)*rng.uniform(.5,1.25,N);thick=.00007*rng.uniform(.75,1.2,N);bend=rng.normal(size=N)*.22
    V=[];F=[];U=[];Wh=[]
    for k,(u,up,wide) in enumerate(((0,-.0002,1.),(.45,.26,.9),(.78,.36,.6),(1.,.38,.12))):
        q_=P+way*(L*u)[:,None]+side*(L*bend*u*u)[:,None]+nn*((L*up if k else np.full(N,up)))[:,None]
        for s_ in (-1,1):V.append(q_+side*(s_*thick*wide)[:,None]);U.append(np.c_[rng.uniform(0,1,N)*0+np.arange(N)/N,np.full(N,u)]);Wh.append(w)
    V,U,Wh=(np.stack(q_,1).reshape(8*N,-1) for q_ in (V,U,Wh));o=np.arange(N)[:,None]*8
    F=np.concatenate([o+np.array([[2*k,2*k+1,2*k+2],[2*k+1,2*k+3,2*k+2]])[j] for k in range(3) for j in range(2)]);return V,np.repeat(nn,8,0),U,F,Wh
def thrift(p,n,q,fs):
    """Fine where it bends and where one sees the outline, coarse on arm and palm. Four fine faces make a coarse one, and
    where a coarse one lies beside a fine one it takes its middle corners along, so that nothing gapes. Corners of faces, three to a row."""
    # Sixteen fine faces come from one of the body: four in the middle, then the twelve round them. Each corner makes one coarse face.
    block=np.array([0,5,4,15,1,6,7,8,3,9,10,11,2,12,13,14]);take=(np.arange(len(q)//16)[:,None]*16+block).ravel()
    m=len(q)//4;Q=q[take].reshape(m,4,4);c=p[Q].mean((1,2));nn=n[Q].mean((1,2));s=fs[take].reshape(m,4)[:,0];tips=np.isin(s,[k for v in SETS.values() for k in v[2:]])
    knuckle=(c[:,0]>.066)&(nn[:,1]>-.15);bone=(nn[:,1]>.1)&(abs(c[:,0]+.012)<.016)&(c[:,2]>.004);inner=np.isin(s,[k for v in SETS.values() for k in v[:2]])&(nn[:,1]<-.35)&(s!=80)&(s!=81)
    fine=tips|(webbed(c,.0075)>.4)|np.isin(s,[k for v in SETS.values() for k in v[:2]])&~inner|(s==9)&(knuckle|(c[:,2]<-.026)&(c[:,0]>.030))|bone
    from collections import defaultdict
    owner=defaultdict(set);rings=[]
    for i in range(m):
        cnt=defaultdict(int)
        for a in range(4):
            for b in range(4):cnt[Q[i,a,b]]+=1
        mid=max(cnt,key=cnt.get);ring=[]
        # Round the outside: from each fine face the two edges that do not touch the middle.
        nxt={}
        for a in range(4):
            r=list(Q[i,a]);k=r.index(mid);u,v,w=r[(k+1)%4],r[(k+2)%4],r[(k+3)%4];nxt[u]=(v,(take[4*i+a],(k+1)%4),0);nxt[v]=(w,(take[4*i+a],(k+2)%4),0)
        start=next(v for v in cnt if cnt[v]==1);v=start
        for _ in range(8):ring.append((v,nxt[v][1],cnt[v]>1));v=nxt[v][0]
        rings.append(ring)
        if fine[i]:
            for a in range(8):
                if ring[a][2]:owner[ring[a][0]].add(i)
    F=[]
    for i in range(m):
        if fine[i]:
            for a in range(4):o=take[4*i+a];F+=[(o*4,o*4+1,o*4+2),(o*4,o*4+2,o*4+3)]
        else:
            r=[c_ for v,c_,mid_ in rings[i] if not mid_ or v in owner];r=[a*4+b for a,b in r];full=[v for v,_,mid_ in rings[i] if not mid_ or v in owner]
            # A fan from the corner that sees the others best.
            k=next((j for j in range(len(r)) if rings and full[j] in {v for v,_,mid_ in rings[i] if mid_}),0);r=r[k:]+r[:k];F+=[(r[0],r[j],r[j+1]) for j in range(1,len(r)-1)]
    print('fine',int(fine.sum()),'of',m);return np.array(F)
def build():
    p,q=form(2);p=soften(bones(own(p)),tri(q));fs=S['fs2'];uv=place(S['uv2']);f=tri(q)
    if flip:f=f[:,::-1]
    n=normals(p,f);print(len(p),'corners',len(f),'triangles','outward',(n*(p-p.mean(0))).sum(1).mean()>0)
    W=weights(p,q,fs,f);top=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,top,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
    # Corners on a cut of the pattern stand twice.
    corner=np.vstack([np.c_[q[:,k],np.round(uv[:,k]*20000).astype(int)] for k in range(4)]);keys,inv=np.unique(corner,axis=0,return_inverse=True);inv=inv.ravel().reshape(4,-1).T;of=keys[:,0];UV=keys[:,1:]/20000
    F=inv.ravel()[thrift(p,n,q,fs)];F=F[:,::-1] if flip else F
    # Only corners that are still used, in the order in which they are drawn.
    _,first=np.unique(F.ravel(),return_index=True);order=F.ravel()[np.sort(first)];new=np.full(len(of),-1);new[order]=np.arange(len(order));F=new[F];of,UV=of[order],UV[order];print(len(of),'corners',len(F),'triangles drawn')
    extras=dict(bones=[dict(name=b['name'],parent=b['parent'],place=Local[i][:3,3].round(6).tolist(),turn=quaternion(Local[i][:3,:3])) for i,b in enumerate(Bones)],bent={k:round(a,2) for k,a in Bent.items()},splay={k:round(a,2) for k,a in Splay.items()},elbow=elbow.round(4).tolist())
    ba,ta,bb,tb=corrected(p,W,f)
    HV,HN,HU,HF,HW=hairs(p,f,W);ht=np.argsort(-HW,1)[:,:4];hw=np.take_along_axis(HW,ht,1);hw/=hw.sum(1,keepdims=True);h8=np.round(hw*255).astype(int);h8[:,0]+=255-h8.sum(1)
    glb(OUT+'/hand-own.glb',[('skin',[('POSITION',p[of].astype('<f4'),False),('NORMAL',np.round(n[of]*127).astype('i1'),True),('TEXCOORD_0',np.round(UV*65535).astype('<u2'),True),('JOINTS_0',top[of].astype('u1'),False),('WEIGHTS_0',w8[of].astype('u1'),True),('_BENDA',ba[of],True),('_TURNA',ta[of],True),('_BENDB',bb[of],True),('_TURNB',tb[of],True)],F),('hair',[('POSITION',HV.astype('<f4'),False),('NORMAL',np.round(HN*127).astype('i1'),True),('TEXCOORD_0',HU.astype('<f4'),False),('JOINTS_0',ht.astype('u1'),False),('WEIGHTS_0',h8.astype('u1'),True)],HF)],extras)
if DO in('form','all'):build()

# Skin ----------------------------------------------------------------------
SHEET=2048
def cast(level,N):
    """For each texel of the sheet the triangle of the hand that lies there."""
    import trimesh
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    p,q=form(level);p=soften(bones(own(p)),tri(q));uv=place(S['uv%d'%level]);n=normals(p,tri(q)[:,::-1] if flip else tri(q))
    Q=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];T=np.r_[uv[:,[0,1,2]],uv[:,[0,2,3]]];flat=np.c_[T.reshape(-1,2)*N,np.zeros(3*len(Q))]
    r=RayMeshIntersector(trimesh.Trimesh(flat,np.arange(len(flat)).reshape(-1,3),process=False),scale_to_box=False);X,Y=np.meshgrid(np.arange(N)+.5,np.arange(N)+.5);o=np.c_[X.ravel(),Y.ravel(),np.full(N*N,9.)]
    loc,i,t=r.intersects_location(o,np.tile([0,0,-1.],(len(o),1)),multiple_hits=False);a,b,c=(T[t,k]*N for k in range(3));w=loc[:,:2];cr=lambda u,v:u[:,0]*v[:,1]-u[:,1]*v[:,0];A=cr(b-a,c-a);B=np.stack([cr(b-w,c-w),cr(c-w,a-w),cr(a-w,b-w)],1)/A[:,None]
    return i,Q[t],B,p,n,q
def cells(p,seed):
    """Distance to the nearest and to the second of points strewn one to a unit: the net of fine lines in skin."""
    from numba import njit,prange
    @njit(parallel=False,fastmath=True)
    def go(p,seed):
        out=np.empty((len(p),2))
        for n in range(len(p)):
            x,y,z=p[n];i,j,k=int(np.floor(x)),int(np.floor(y)),int(np.floor(z));a=b=9.
            for u in range(-1,2):
                for v in range(-1,2):
                    for w in range(-1,2):
                        h=((i+u)*73856093)^((j+v)*19349663)^((k+w)*83492791)^(seed*2654435761);h&=0xffffffff;h=((h^(h>>15))*2246822519)&0xffffffff;h=((h^(h>>13))*3266489917)&0xffffffff;h^=h>>16
                        dx=i+u+(h&1023)/1023.-x;dy=j+v+((h>>10)&1023)/1023.-y;dz=k+w+((h>>20)&1023)/1023.-z;d=dx*dx+dy*dy+dz*dz
                        if d<a:b=a;a=d
                        elif d<b:b=d
            out[n,0]=np.sqrt(a);out[n,1]=np.sqrt(b)
        return out
    return go(p,seed)
def skin():
    sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../people'));from skin import value
    from scipy.ndimage import gaussian_filter as blur,distance_transform_edt
    from scipy.interpolate import CubicSpline
    from PIL import Image
    N=SHEET;i,Q,B,p,n,q=cast(3,N);W3=weights(p,q,S['fs3'],tri(q));take=lambda a:(a[Q]*B[...,None]).sum(1);P=take(p)*1e3;n3=unit(take(n));W=take(W3)
    i2,Q2,B2,p2,n2,_=cast(2,N);full=np.zeros((N*N,3));full[i2]=unit((n2[Q2]*B2[...,None]).sum(1));place2=np.zeros((N*N,3));place2[i2]=(p2[Q2]*B2[...,None]).sum(1)*1e3
    on=np.zeros(N*N,bool);on[i]=True;good=np.zeros(N*N,bool);good[i2]=True;near=distance_transform_edt(~good.reshape(N,N),return_distances=False,return_indices=True);fill=lambda a:a.reshape(N,N,-1)[near[0],near[1]].reshape(N*N,-1)
    full,place2=fill(full),fill(place2);D=np.gradient(place2.reshape(N,N,3),axis=(0,1));up,ac=D[0].reshape(-1,3)[i],D[1].reshape(-1,3)[i];nn=full[i]
    jx,jy=np.linalg.norm(ac,axis=1),np.linalg.norm(up,axis=1);mm=np.median(jx);print('a texel is',mm.round(3),'mm, used',round(len(i)/N/N,2))
    T=unit(ac-nn*(ac*nn).sum(1)[:,None]);U=unit(up-nn*(up*nn).sum(1)[:,None]);c=np.maximum((n3*nn).sum(1),.3);carve=np.clip(np.stack([-(n3*T).sum(1)/c,-(n3*U).sum(1)/c],1),-1.2,1.2)
    line=lambda d,w:np.exp(-(d/w)**2);noise=lambda size,seed:value(P/size,seed)
    x,y,z=P.T;back=ramp(n3[:,1],-.10,.45);palm=ramp(-n3[:,1],.05,.55);I=names.index;H_=np.zeros(len(P));brown=np.zeros(len(P));blood=np.zeros(len(P));dirt=np.zeros(len(P));nailed=np.zeros(len(P));edge=np.zeros(len(P));oil=np.full(len(P),.34);thin=np.zeros(len(P))
    n1,n2_,n3_,n4=noise(11.,1),noise(4.2,2),noise(1.7,3),noise(24.,4);arm=ramp(-x,8,30)
    fing=np.zeros(len(P));noise1=lambda t,seed:value(np.stack([t,np.full(len(t),.37),np.full(len(t),.61)],1),seed);chip=[(1.6,1.),(-2.3,.9),(9.,0.),(1.1,1.2),(-1.2,.7)]
    for a,k in enumerate(FINGERS):
        j=np.array(J[k])*1e3;own_=ramp(W[:,[I(k+'1'),I(k+'2'),I(k+'3')]].sum(1),.45,.9);
        if k!='thumb':fing=np.maximum(fing,own_)
        for b in (1,2):
            d1,d2=unit(j[b]-j[b-1]),unit(j[b+1]-j[b]);d=unit(d1+d2);u=Bones[I(k+str(b+1))]['axes'][:,1];u=unit(u-d*(u@d));s=np.cross(d,u);r=P-j[b];t=r@d+.42*n2_+.16*n3_;f=np.arctan2(r@s,r@u);near_=own_*(abs(t)<13)
            strong=(k=='thumb' and b==2) or (k!='thumb' and b==1);rng=np.random.default_rng(11*a+b)
            # The skin over a joint is a size too large. Its folds run across and draw together at the sides.
            offs=[-5.6,-4.3,-3.0,-1.8,-.6,.6,1.9,3.2,4.6] if strong else [-2.6,-1.5,-.4,.7,1.9];
            for o in offs:
                o=o+rng.normal()*.22;deep=(.58 if strong else .34)*rng.uniform(.65,1.25)*np.exp(-(o/(5. if strong else 3.))**2);mid_=o*(1-.42*ramp(abs(f),.35,1.35))+.35*np.sin(f*3+o);c_=line(t-mid_,.34 if strong else .30)*np.exp(-(f/(.95 if strong else .85))**4)*near_*(.62+.38*value(np.stack([f*2.2,np.full(len(f),o),np.zeros(len(f))],1),a*7+b))
                H_-=deep*c_;brown+=.30*deep/.3*c_;blood+=.12*c_
            pad_=line(f,.85)*np.exp(-(t/(6.5 if strong else 4.))**2)*near_;blood+=(.80 if strong else .58)*pad_;brown+=.30*pad_;oil+=.10*pad_
            # On the inside the creases are few, long and deep.
            g=np.abs(np.abs(f)-np.pi);inside=np.exp(-(g/1.25)**4)*near_
            for o,deep in (((-1.3,.27),(1.2,.33)) if strong else ((0.,.29),(1.6,.10))):
                c_=line(t-o-.35*np.sin(g*2),.42)*inside;H_-=deep*c_;blood+=.40*c_;brown+=.14*c_
        # The first crease of a finger lies at the web.
        if k!='thumb':
            w_=marks[k][0]*1e3;d=unit(j[1]-j[0]);t=(P-w_)@d+.4*n2_;c_=line(t+1.5,.5)*palm*own_;H_-=.36*c_;blood+=.35*c_
            # Over the knuckle the skin is thin and red.
            r=P-j[0]-np.array([2.,0,0]);kn=np.exp(-(r[:,0]/9.)**2-(r[:,2]/7.5)**2)*back;blood+=(.80+.30*n2_)*kn;oil+=.10*kn;brown+=.20*kn
            for o in (-4.2,-2.4,-.8,1.1,2.9,4.8):H_-=.13*line(r[:,0]-o-.9*n2_+.03*r[:,2]**2*np.sign(o),.34)*np.exp(-(r[:,2]/6.5)**2)*back
        # Tips.
        e=j[3];u=nail[k];d=unit(j[3]-j[2]);r=P-e;tip=np.exp(-(np.linalg.norm(r+d*2-0*u,axis=1)/11.)**4)*own_;pad_=tip*ramp(-(r@u),-2,4);blood+=(.86+.2*n2_)*tip+.32*pad_;thin=np.maximum(thin,.75*tip)
        # The nail, where the sculptor cut it.
        m=np.unique(q[S['fs3']==SETS[k][3]]);v_=p[m]*1e3;c0=v_.mean(0);nl=u;al=unit(d-nl*(d@nl));sd=np.cross(al,nl);la,lb=np.ptp(v_@al)/2,np.ptp(v_@sd)/2;aa,bb=la*1.10,lb*1.36;r=P-c0;A_,B_=(r@al)-.35,(r@sd);above=ramp(r@nl,-5.5,-3.)*own_
        # Straight at the sides, round at the root, and at the end it follows the tip.
        e_=(np.abs(B_/bb)**3.4+np.abs(A_/aa)**np.where(A_<0,2.6,3.0))**(1/3.);dist=(e_-1)*bb;rag=noise1(B_*.95,40+a)*.26+noise1(B_*2.7,50+a)*.12+.42*line(B_-chip[a][0],.42)*chip[a][1];A_=A_+rag*ramp(A_,0,aa*.7)
        e_=(np.abs(B_/bb)**3.4+np.abs(A_/aa)**np.where(A_<0,2.6,3.0))**(1/3.);dist=(e_-1)*bb;inside=(1-ramp(dist,-.18,.18))*above;nailed=np.maximum(nailed,inside);end=aa*(1-np.abs(np.clip(B_/bb,-1,1))**3.0)**(1/3.)-A_
        wide=1.02+.30*noise1(B_*.55,60+a)+.16*noise1(B_*1.9,65+a);free=inside*(1-ramp(end,wide-.22,wide+.22));edge=np.maximum(edge,free);moon=inside*(1-ramp(np.hypot(B_/(bb*.66),(A_+aa*1.12)/(aa*(.62 if k in('thumb','index','middle') else .40))),.62,1.08))*(1. if k!='little' else .3)
        out_=above*(1-inside);root=ramp(-A_,-aa*.55,aa*.35);H_-=.26*line(dist-.10,.30)*above*(.45+.55*root)*(1-free);H_+=.13*line(dist-1.0,.55)*above*root;H_+=(.085*noise1(B_*1.25+.05*A_,80+a)+.045*noise1(B_*2.4,85+a)+.060*noise1(A_*.45+.12*B_,90+a))*inside*(1-.5*free)
        blood+=out_*(.55*line(dist-1.2,1.3)+.2*line(dist-.3,.4));brown=np.where(inside>.01,brown*(1-inside)+inside*(-.42+.14*n2_-.20*moon),brown);blood=np.where(inside>.01,blood*(1-inside)+inside*(.80+.34*line(end-wide-.75,.60)+.16*n1+.12*noise1(B_*.8,95+a)-.70*moon),blood)
        # What the brush does not get out: a dark line under the rim and in the fold beside it.
        filth=np.clip(1.10+.62*noise1(B_*.62,30+a)+.25*n3_,.30,1.5);dirt+=above*(1.75*free*filth*ramp(end,-.12,.30)+1.25*line(dist-.24,.30)*(1-.30*root)*np.clip(.62+.55*n3_+.3*n2_,0,1.2)+.20*inside*np.clip(n2_+.2*n3_,0,1)+.75*(1-inside)*line(end+.35,.42)*(np.abs(B_)<bb*.9));oil=oil*(1-inside)+inside*(.60+.16*n2_+.12*n3_-.34*free-.18*ramp(-A_,aa*.4,aa));thin=np.maximum(thin,.5*inside)
    gap_=webbed(P/1e3,.007);blood+=.34*gap_;brown+=.10*gap_
    # Lines of the palm run where the sculptor bent it, sharpened here.
    def curve(Qs,wide,deep):
        nonlocal H_,brown,blood
        Qs=np.array(Qs,float);t=CubicSpline(np.arange(len(Qs)),Qs)(np.linspace(0,len(Qs)-1,240));dd,ii=cKDTree(t).query(np.stack([x+.9*n1+.35*n2_,z+.9*n4+.35*n3_],1),workers=2);g=line(dd,wide)*palm*np.sin(np.pi*np.clip(ii/239*.94+.03,0,1))**.5;g=g*(.62+.38*n2_);H_-=.72*deep*g;blood+=.34*deep/.5*g;brown+=.16*deep/.5*g
    curve([(66,37),(71,22),(76,6),(86,-8),(93,-13)],.85,.50);curve([(72,-24),(66,-8),(58,10),(46,28)],.85,.46);curve([(73,-24),(64,-12),(46,-3),(26,-3),(10,-6)],.95,.55);curve([(20,6),(40,5),(60,4)],.45,.18)
    rng=np.random.default_rng(4)
    for _ in range(26):
        a0=np.array([rng.uniform(18,82),rng.uniform(-24,34)]);w=rng.uniform(0,np.pi);L=rng.uniform(6,16);dd=np.array([np.cos(w),np.sin(w)]);curve([a0-dd*L/2,a0+rng.normal(size=2)*1.2,a0+dd*L/2],.30,rng.uniform(.06,.16))
    # Bracelets at the wrist.
    for o,deep in ((1.,.20),(-6.5,.13)):
        c_=line(x-o-.05*(z/3)**2-.8*n1,.8)*palm*np.exp(-(z/22)**4);H_-=deep*c_*(.6+.4*n2_);blood+=.12*c_
    # The net of fine lines: diamonds on the back, drawn out across the hand, and small on the arm.
    big=cells(np.stack([x*1.02+.25*n2_,y*.62,z*.62],1),7);small=cells(np.stack([x*1.75,y*1.45,z*1.45],1),9);net=1-ramp(big[:,1]-big[:,0],0,.16);fine=1-ramp(small[:,1]-small[:,0],0,.22);dors=np.clip(1-palm*1.15,0,1)*(1-nailed);tight=cells(np.stack([x*.95+.3*n2_,y*.42,z*.42],1),17);tight=(1-ramp(tight[:,1]-tight[:,0],0,.17))*ramp(fing,.2,.8);net=net*(1-.75*ramp(fing,.2,.8))+tight*.95;H_-=(.105*net+.042*fine)*dors*(.80+.38*n1);H_-=.018*fine*palm
    H_+=.040*n3_*dors+.05*n2_*dors*.5
    # Pores and the roots of small hairs.
    pores=cells(P*.62,21);pit=line(pores[:,0],.17)*(cells(P*.62+3.3,22)[:,0]>.35)*dors*(1-.8*ramp(fing,.2,.8));H_-=.095*pit;brown+=.42*pit
    # Colour that the sun, the cold and the work have left.
    pal=palm*(1-nailed);patch=ramp(noise(5.6,71)+.45*n2_,-.05,.75);pale=ramp(noise(7.7,72)+.35*n2_,.10,.8);blood+=dors*(.22*patch-.17*pale)*(1-.45*arm)+.12*n1+.12*n2_+.10*n3_+.42*pal+pal*(.34*n2_+.22*n3_+.20*n1);brown+=.13*n1+.10*n4+.07*n3_+.20*back*(1-nailed)-.62*pal+.17*net*dors+.08*patch*dors
    heel=np.exp(-((x-17)/15)**2)*np.clip(np.exp(-((z+15)/12)**2)+np.exp(-((z-22)/11)**2),0,1)*pal;blood+=.45*heel;blood-=.12*arm;pads=np.exp(-((x-84)/9)**2)*pal*(1-.7*ramp(fing,.4,.9));blood+=.38*pads
    s_=rng.integers(0,len(P),260);keep=(back[s_]>.7)&(nailed[s_]<.05);s_=s_[keep][:120];dd,ii=cKDTree(P[s_]).query(P,workers=2);size=rng.uniform(.35,1.05,len(s_))**1.2;brown+=(rng.uniform(.25,.85,len(s_))[ii]*(1-ramp(dd/size[ii]*(1+.25*n3_),.55,1.25)))*back
    # Down that is too fine to be drawn as hairs of its own lies on the arm and a little on the back of the hand.
    s_=rng.integers(0,len(P),4400);keep=(rng.random(len(s_))<(.85*arm+.16*ramp(x,2,12)*ramp(z,-12,20)*(1-fing))[s_]*ramp(n3[s_,1]+.4*np.sign(z[s_])*n3[s_,2],-.1,.5));s_=s_[keep][:1050];fl=[]
    for a in s_:
        way=unit(np.array([.62,-.08,.78 if arm[a]>.5 else .62])+rng.normal(size=3)*.16);way=unit(way-n3[a]*(way@n3[a]));sd=np.cross(n3[a],way);L=rng.uniform(3.,8.5)*(.6+.4*arm[a]);u=np.arange(0,1,.22/L)[:,None];fl.append(np.c_[P[a]+way*L*u+sd*L*rng.normal()*.16*u*u,1-.6*u,np.full(len(u),rng.uniform(.5,1.))])
    fl=np.vstack(fl);dd,ii=cKDTree(fl[:,:3]).query(P,distance_upper_bound=.5,workers=2);ok=np.isfinite(dd);fuzz=np.zeros(len(P));fuzz[ok]=line(dd[ok],.15)*fl[ii[ok],3]*fl[ii[ok],4];brown+=.85*fuzz*(1-nailed)
    # A little dust stays in the lines.
    low=np.clip(-H_*2.2,0,1);dirt+=.30*low*(1-nailed)*(.4+.6*ramp(n1,-.4,.6))+.16*net*dors*ramp(n4,-.2,.7);brown+=1.15*dirt;blood-=.30*dirt
    # Veins and tendons apart, because they stand out when the hand grips.
    v=np.zeros(len(P));tint=np.zeros(len(P));wob=np.stack([x+1.7*n1+.6*n2_,z+1.9*noise(13.,31)+.5*n2_],1)
    for Qs,wide,high in (([(90,27),(72,25),(53,20),(36,20),(18,24),(-6,25),(-42,21),(-95,10)],1.55,.62),([(92,9),(73,8),(56,12),(45,17),(36,20)],1.35,.52),([(92,-8),(76,-7),(59,-3),(45,2),(31,-7),(15,-16),(-6,-22),(-48,-24),(-110,-18)],1.6,.66),([(66,-30),(48,-27),(31,-21),(15,-16)],1.35,.50),([(59,-3),(56,4),(56,12)],1.1,.36),([(-20,-23),(-42,-9),(-70,2),(-110,6)],1.4,.40),([(-30,22),(-52,8),(-80,-4)],1.2,.32)):
        Qs=np.array(Qs,float);t=CubicSpline(np.arange(len(Qs)),Qs)(np.linspace(0,len(Qs)-1,400));dd,ii=cKDTree(t).query(wob,workers=2);u=np.clip(ii/399,0,1);ends=ramp(u,0,.14)*(1-ramp(u,.86,1.)*.9);w=wide*(1+.18*np.sin(u*17+high*30));g=np.exp(-(dd/w)**2)*ends*ramp(n3[:,1],.12,.55)*(1-nailed);v=np.maximum(v,high*g);tint=np.maximum(tint,np.exp(-(dd/(w*1.05))**2)*ends*ramp(n3[:,1],.1,.5)*(.7+.3*n1))
    cord=np.zeros(len(P))
    for k,zz in (('index',-6),('middle',-2),('ring',4),('little',9)):
        a0=np.array([-14.,zz*.7]);b0=np.array(J[k][0])[[0,2]]*1e3;dd=b0-a0;L=np.linalg.norm(dd);dd/=L;r=np.stack([x,z],1)-a0;t=r@dd;s=r@np.array([-dd[1],dd[0]]);cord=np.maximum(cord,.50*np.exp(-(s/(1.5+.012*t))**2)*ramp(t,8,34)*(1-ramp(t,L-12,L+2)))
    a0=np.array(J['thumb'][0])*1e3;b0=np.array(J['thumb'][1])*1e3;dd=unit(b0-a0);r=P-a0;t=r@dd;u=Bones[I('thumb1')]['axes'][:,1];u=unit(u-dd*(u@dd));s=r@np.cross(dd,u);cord=np.maximum(cord,.42*np.exp(-(s/1.7)**2)*ramp(t,-6,10)*(1-ramp(t,30,44))*ramp((r-np.outer(t,dd))@u,0,5))
    stand=v+cord*ramp(n3[:,1],.0,.45);pull=np.clip(cord*2,0,1)*ramp(n3[:,1],.0,.45);blood-=.13*pull;brown-=.05*pull;gap=np.clip(1-pull*1.6,0,1)*back*(1-fing)*ramp(x,22,40)*(1-ramp(x,74,84));blood+=.10*gap;brown+=.10*gap
    # Sheets --------------------------------------------------------------
    sheet=lambda a:(lambda s:(s.__setitem__(i,a),s.reshape(N,N)[near3[0],near3[1]])[1])(np.zeros(N*N));near3=distance_transform_edt(~on.reshape(N,N),return_distances=False,return_indices=True)
    JX,JY=np.clip(blur(sheet(jx),2),.08,.6),np.clip(blur(sheet(jy),2),.08,.6)
    def slope(h):gy,gx=np.gradient(h);return gx/JX,gy/JY
    hs=blur(sheet(H_),.45);gx,gy=slope(hs);sx,sy=sheet(carve[:,0]),sheet(carve[:,1]);code=lambda a,k=1.9:np.clip(a/k+.50196,0,1);R=np.stack([code(gx+blur(sx,.6)),code(gy+blur(sy,.6)),np.zeros((N,N))],-1)
    vs=blur(sheet(stand),2.2);vx,vy=slope(vs);Vv=np.stack([code(vx,.95),code(vy,.95),np.clip(blur(sheet(tint),2.),0,1)],-1)
    cav=blur(hs,.7)-blur(hs,6.);openly=np.clip(1+3.2*np.minimum(cav,0)+.12*np.maximum(cav,0),.18,1.);web=np.zeros(len(P))
    for a in range(1,4):
        w_=(marks[FINGERS[a]][0]+marks[FINGERS[a+1]][0])*500;web=np.maximum(web,np.exp(-(np.linalg.norm(P-w_,axis=1)/6.)**2))
    sides=ramp(np.abs(n3[:,2]),.55,.95)*fing;thin=np.maximum(thin,np.maximum(.38*sides,.6*web));crotch=(np.array(J['thumb'][1])+np.array(J['index'][0]))*500;thin=np.maximum(thin,.55*np.exp(-(np.linalg.norm(P-crotch,axis=1)/12.)**2))
    oil+=.10*n1+.14*n2_*dors+.17*n3_*dors-.20*net*dors+.06*pal;C=np.stack([openly*(1-.25*sheet(web)),np.clip(sheet(thin),0,1),np.clip(blur(sheet(oil),.7)-.35*np.clip(-cav*2.5,0,1),0,1)],-1)
    A=np.stack([sheet(brown)*.22+.5,sheet(blood)*.22+.5,np.clip(sheet(nailed)*.5+sheet(edge)*.5,0,1)],-1);A=np.stack([blur(A[...,k],.5) for k in range(3)],-1)
    def save(name,a,size=None):
        im=Image.fromarray((np.clip(a,0,1)[::-1]*255+.5).astype('u1'))
        if size:im=im.resize((size,size),Image.LANCZOS)
        im.save(f'{OUT}/{name}.webp',lossless=False,quality=94,method=6,exact=True);print(name,os.path.getsize(f'{OUT}/{name}.webp')//1000,'KB')
    save('hand-own',A);save('hand-own-relief',R);save('hand-own-veins',Vv,1024);save('hand-own-shade',C,1024)
if DO in('skin','all'):skin()

# Glove ----------------------------------------------------------------------
def glove():
    """What makes a skin a riding glove: seams along the fingers with their stitches, three raised lines on the back,
    a strap that closes it over the wrist, gathers inside, folds at the joints, a hem. Red and green are the slope, as in
    hand-own-relief, blue is thread above a half and worn or soiled hollows below it."""
    sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../people'));from skin import value
    from scipy.ndimage import gaussian_filter as blur,distance_transform_edt
    from PIL import Image
    N=SHEET;i,Q,B,p,n,q=cast(2,N);W2=weights(p,q,S['fs2'],tri(q));take=lambda a:(a[Q]*B[...,None]).sum(1);P=take(p)*1e3;nn=unit(take(n));W=take(W2)
    on=np.zeros(N*N,bool);on[i]=True;near=distance_transform_edt(~on.reshape(N,N),return_distances=False,return_indices=True);sheet=lambda a:(lambda s:(s.__setitem__(i,a),s.reshape(N,N)[near[0],near[1]])[1])(np.zeros(N*N))
    place=np.stack([sheet(P[:,k]) for k in range(3)],-1);D=np.gradient(place,axis=(0,1));JX,JY=(np.clip(blur(np.linalg.norm(D[k],axis=-1),2),.08,.6) for k in (1,0))
    line=lambda d,w:np.exp(-(d/w)**2);I=names.index;x,y,z=P.T;back=ramp(nn[:,1],-.05,.4);palm=ramp(-nn[:,1],.05,.5);H_=np.zeros(len(P));thread=np.zeros(len(P));low=np.zeros(len(P));noise=lambda size,seed:value(P/size,seed)
    n1,n2_,n3_=noise(13.,1),noise(5.,2),noise(2.2,3);fing=np.zeros(len(P))
    def seam(d,t,where,step=1.7,high=.34):
        """The edges of two pieces laid upon each other and sewn through: a ridge, a furrow beside it, and the thread in the furrow."""
        nonlocal H_,thread,low
        H_+=high*line(d,.50)*where;H_-=high*.55*line(abs(d)-1.15,.42)*where;st=line(d-1.15,.26)*ramp(np.sin(2*np.pi*t/step),-.35,.15)*where;thread=np.maximum(thread,st);H_+=.10*st;low+=.5*line(abs(d)-.8,.7)*where
        H_+=.05*np.sin(2*np.pi*t/step)*line(d,1.3)*where                # The thread draws the leather in between two stitches.
    for a,k in enumerate(FINGERS):
        j=np.array(J[k])*1e3;own_=ramp(W[:,[I(k+'1'),I(k+'2'),I(k+'3')]].sum(1),.5,.9)
        if k!='thumb':fing=np.maximum(fing,own_)
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(j,axis=0),axis=1))];best=np.full(len(P),1e9);t=np.zeros(len(P));f=np.zeros(len(P));rad=np.ones(len(P))
        for b in range(3):
            d=unit(j[b+1]-j[b]);u=Bones[I(k+str(b+1))]['axes'][:,1];u=unit(u-d*(u@d));s_=np.cross(d,u);r=P-j[b];s0=r@d;l=np.linalg.norm(j[b+1]-j[b]);out=np.linalg.norm(r-np.outer(np.clip(s0,0,l+30*(b==2)),d),axis=1);m=out<best;best=np.where(m,out,best);t=np.where(m,L[b]+s0,t);f=np.where(m,np.arctan2(r@s_,r@u),f);rad=np.where(m,np.hypot(r@s_,r@u),rad)
        # Between the fingers runs a strip of its own, sewn to back and palm.
        reach=own_*ramp(t,(16 if k!='thumb' else 26),(24 if k!='thumb' else 34));sides=(-1,1) if k in('thumb','middle','ring') else (1,) if k=='index' else (-1,)
        for sg in sides:seam((f*sg-1.12)*rad,t,reach*(f*sg>.2));seam((f*sg-2.05)*rad,t,reach*(f*sg>.2)*.7)
        # Over the tip the seams meet.
        seam(t-L[3]-1.0,f*rad,own_*(abs(f)<1.0)*ramp(t,L[2],L[2]+4)*.8)
        for b in (1,2):
            for o,deep in ((-3.6,.12),(-1.2,.24),(1.3,.22),(3.8,.10)):
                c_=line(t-L[b]-o-1.1*n2_-.5*np.sin(f*2+b),.85)*own_;H_-=deep*c_*(1.25*(abs(f)>1.6)+.45*(abs(f)<=1.6));low+=.35*deep*c_
    # Three lines on the back, over the tendons.
    for a0,b0 in (((36,-6),(75,-10)),((36,3),(76,9)),((36,12),(73,27))):
        a0,b0=np.array(a0,float),np.array(b0,float);d=unit(b0-a0);r=np.stack([x,z],1)-a0;t=r@d;s_=r@np.array([-d[1],d[0]]);w=back*ramp(t,-2,2)*(1-ramp(t,np.linalg.norm(b0-a0)-2,np.linalg.norm(b0-a0)+2));H_+=.42*line(s_,.75)*w;H_-=.16*line(abs(s_)-1.6,.6)*w;low+=.35*line(abs(s_)-1.5,.8)*w;H_+=.06*np.sin(2*np.pi*t/2.)*line(s_,.8)*w
    # The thumb is set in with a seam of its own.
    a0,b0=np.array(J['thumb'][0])*1e3,np.array(J['thumb'][1])*1e3;d=unit(b0-a0);r=P-a0;t=r@d;R_=np.linalg.norm(r-np.outer(t,d),axis=1);turn=np.arctan2((r-np.outer(t,d))@unit(np.cross(d,[0,1,0])),(r-np.outer(t,d))@unit(np.cross(np.cross(d,[0,1,0]),d)))
    seam(t-15-3*np.cos(turn),turn*R_,(R_<27)*(1-fing)*ramp(27-R_,0,4)*(x>8)*ramp(-z,2,8),high=.28)
    # Strap over the wrist, with a stitched edge and a hook of its own end that stands off a little.
    c=np.array([-17.,-1.]);h=np.array([9.5,17.]);dd=np.stack([x,z],1)-c;e=np.abs(dd)-h+3;sd=np.linalg.norm(np.maximum(e,0),axis=1)+np.minimum(e.max(1),0)-3;w=back;H_+=1.15*(1-ramp(sd,-.7,.25))*w;H_-=.30*line(sd-.7,.5)*w;low+=.8*line(sd-.4,.7)*w;run=np.where(e[:,0]>e[:,1],dd[:,1],dd[:,0]);st=line(sd+1.7,.24)*ramp(np.sin(2*np.pi*run/1.7),-.35,.15)*w;thread=np.maximum(thread,st);H_-=.14*line(sd+1.7,.5)*w-.10*st
    # Gathers inside the wrist, drawn in by a rubber band.
    H_+=.22*np.sin(2*np.pi*(x+.8*n2_)/2.6)*palm*ramp(x,-30,-24)*(1-ramp(x,-8,-3))
    # Hem.
    H_+=.55*(1-ramp(x,-35.2,-34.6));H_-=.22*line(x+34.4,.5);low+=.6*line(x+34.4,.7)
    for o in (-36.6,-38.4):st=line(x-o,.22)*ramp(np.sin(2*np.pi*z*1.0/1.7),-.35,.15);thread=np.maximum(thread,st);H_-=.10*line(x-o,.45)-.08*st
    # It is worn: soft folds everywhere, more in the palm and where the thumb pulls.
    fold=lambda size,seed:1-np.abs(value(np.stack([x*.55+.4*n2_*size,y,z+.3*n1*size],1)/size,seed));pull=np.exp(-(np.linalg.norm(P-(np.array(J['thumb'][1])+np.array(J['index'][0]))*500,axis=1)/20)**2)
    H_-=(.10+.26*palm*(1-fing)+.30*pull)*(np.clip(fold(9.,41)-.45,0,.55)/.55)**2*(1-.6*fing);H_+=.10*n1+.05*n2_;low+=.25*np.clip(-n1,0,1)*palm
    hs=blur(sheet(H_),.6);gy,gx=np.gradient(hs);code=lambda a:np.clip(a/2.4+.50196,0,1);low=np.clip(blur(sheet(low),.8)+np.clip(-(blur(hs,.8)-blur(hs,7))*1.6,0,1),0,1);th=np.clip(blur(sheet(thread),.35),0,1)
    im=Image.fromarray((np.clip(np.stack([code(gx/JX),code(gy/JY),np.where(th>.25,.5+.5*th,.46*low)],-1),0,1)[::-1]*255+.5).astype('u1'));im.save(OUT+'/hand-own-glove.webp',quality=93,method=6,exact=True);print('glove',os.path.getsize(OUT+'/hand-own-glove.webp')//1000,'KB')
if DO in('glove','all'):glove()

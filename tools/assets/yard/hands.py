"""python3 tools/assets/yard/hands.py MAKEHUMAN_DATA public/stable/hands.glb [preview.png]
Your own right hand in a deerskin work glove, in three poses, and a peppermint.
The shape is the base mesh of MakeHuman (CC0): data/3dobjs/base.obj,
data/rigs/default.mhskel and data/rigs/default_weights.mhw. Metres.
The frame of the hand: +X the fingers, +Y the thumb, +Z the back of the hand.
For the open palm: +X the fingers, +Y up out of the palm, +Z the thumb.
Where a point lay on the flat hand goes along as its texture coordinate, so
seams and creases stay where they were sewn, whatever the fingers do. Colour:
r away from the seam at the side of a finger, g creases at the joints, b sky,
a back (1) or palm (0)."""
import os,sys,json,numpy as np,bpy,bmesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bench import add,unit,normals,noise,shade,write,parts
DATA,OUT=sys.argv[1:3]
def load():
    v=[];f=[];body=False
    for l in open(DATA+'/3dobjs/base.obj'):
        p=l.split()
        if not p:continue
        if p[0]=='v':v.append([float(a) for a in p[1:4]])
        elif p[0]=='g':body=p[1]=='body'
        elif p[0]=='f' and body:f.append([int(a.split('/')[0])-1 for a in p[1:5]])
    return np.array(v)*.1,f
V,F=load();rig=json.load(open(DATA+'/rigs/default.mhskel'));wt=json.load(open(DATA+'/rigs/default_weights.mhw'))['weights']
J=lambda b,end='head':V[rig['joints'][rig['bones'][b][end]]].mean(0)
names=['lowerarm02.R','wrist.R']+['metacarpal%d.R'%i for i in range(1,5)]+['finger%d-%d.R'%(i,j) for i in range(1,6) for j in range(1,4)]
W=np.zeros((len(V),len(names)))
for i,b in enumerate(names):
    for k,x in wt[b]:W[int(k),i]=x
mine=W.sum(1)>.5;F=[q for q in F if all(mine[k] for k in q)];ids=np.unique(np.concatenate([np.array(q) for q in F]));at=-np.ones(len(V),int);at[ids]=np.arange(len(ids));F=[[at[k] for k in q] for q in F];W=W[ids];W/=W.sum(1,keepdims=True)
# Into the frame of the hand, the wrist at the origin.
o=J('wrist.R');kn={i:J('finger%d-1.R'%i) for i in range(1,6)};x=unit((kn[2]+kn[3]+kn[4]+kn[5])/4-o);y=kn[2]-kn[5];y=unit(y-x*(y@x));z=np.cross(x,y);A=np.stack([x,y,z])
T=lambda p:(np.asarray(p)-o)@A.T
R=T(V[ids]);joint={(i,j):T(J('finger%d-%d.R'%(i,j))) for i in range(1,6) for j in range(1,4)};tip={i:T(J('finger%d-3.R'%i,'tail')) for i in range(1,6)}
print('hand',R.min(0).round(3),R.max(0).round(3),'length',(tip[3][0]).round(3))
# Nails and small bones do not show through leather.
nb=[set() for _ in R]
for q in F:
    for a,b in zip(q,q[1:]+q[:1]):nb[a].add(b);nb[b].add(a)
far=R[:,0]>joint[3,1][0]*.5
for _ in range(3):
    m=np.array([R[list(n)].mean(0) for n in nb]);R=np.where(far[:,None],R*.55+m*.45,R)
def turn(axis,a):
    a=np.radians(a);k=unit(np.asarray(axis,float));K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def pose(curl,spread,thumb,cup=0):
    """curl[finger][joint] in degrees, spread sideways, thumb a list of turns
    (about x, y, z) for each of its joints."""
    M=np.tile(np.eye(4),(len(names),1,1));H=lambda r,c:np.vstack([np.c_[r,c-r@c],[0,0,0,1]])
    for i in range(2,6):
        G=np.eye(4)
        if cup:
            G=H(turn([1,0,0],cup*[0,0,.25,.6,1][i-1]),np.array([0,.0,0]));
        for j in range(1,4):
            c=joint[i,j];d=unit((joint[i,j+1] if j<3 else tip[i])-c);ax=unit(np.cross([0,0,1.],d));r=turn(ax,curl[i-2][j-1])
            if j==1:r=turn([0,0,1.],spread[i-2])@r
            G=G@H(r,c);M[names.index('finger%d-%d.R'%(i,j))]=G
        if cup:M[names.index('metacarpal%d.R'%(i-1))]=H(turn([1,0,0],cup*[0,0,.25,.6,1][i-1]*.6),np.array([0,.0,0]))
    G=np.eye(4)
    for j in range(1,4):
        a,b,c=thumb[j-1];G=G@H(turn([0,0,1],c)@turn([0,1,0],b)@turn([1,0,0],a),joint[1,j]);M[names.index('finger1-%d.R'%j)]=G
    P=np.einsum('vb,bij,vj->vi',W,M,np.c_[R,np.ones(len(R))])[:,:3];return P
def thumb(mid,end):
    """The turns that bring the last joint and the tip of the thumb to two places."""
    from scipy.optimize import least_squares
    def at(q):
        G=np.eye(4)
        for j in range(1,4):
            a,b,c=q[3*j-3:3*j];r=turn([0,0,1],c)@turn([0,1,0],b)@turn([1,0,0],a);c_=joint[1,j];G=G@np.vstack([np.c_[r,c_-r@c_],[0,0,0,1]])
            if j==2:m=(G@np.r_[joint[1,3],1])[:3]
        return m,(G@np.r_[tip[1],1])[:3]
    def miss(q):m,e=at(q);return np.r_[(m-mid)*1e3,(e-end)*1e3,q[[0,3,6]]*.3,q[1:3]*.02,q[4:6]*.08,q[7:9]*.08]
    q=least_squares(miss,np.zeros(9)+.1).x;print('thumb',q.round(),[(a*1e3).round() for a in at(q)]);return q.reshape(3,3)
def finer(P,n=1):
    me=bpy.data.meshes.new('h');me.from_pydata(P.tolist(),[],F);ob=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(ob);m=ob.modifiers.new('s','SUBSURF');m.levels=m.render_levels=n
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());q=bpy.data.meshes.new_from_object(e);q.calc_loop_triangles();p=np.array([v.co[:] for v in q.vertices]);f=np.array([t.vertices[:] for t in q.loop_triangles]);bpy.data.objects.remove(ob);return p,f
rest,f=finer(R);nr=normals(rest,f)
if (nr*(rest-rest.mean(0))).sum()<0:f=f[:,::-1];nr=-nr
crease=np.zeros(len(rest));side=np.clip(np.abs(nr[:,2])*1.5,0,1)
for (i,j),c in joint.items():
    d=rest-c;own=np.linalg.norm(d,axis=1)<.017;e=unit((joint[i,j+1] if j<3 else tip[i])-c);s=d@e;crease=np.maximum(crease,own*np.exp(-(s/.0065)**2)*(.55 if j==1 else 1))
# The heel of the thumb and the lines of the palm, where leather folds first.
back=nr[:,2]*.5+.5
def glove(group,P,to,shift,hem=-.046):
    p,_=finer(P);n=normals(p,f);keep=(rest[f][:,:,0]>hem).all(1);g=f[keep]
    use=np.unique(g);k=-np.ones(len(p),int);k[use]=np.arange(len(use));g=k[g]
    # Leather is thicker than skin and gathers at the wrist.
    r=rest[use];u=r[:,0];wave=-crease[use]*.0007+(noise(r*150,2)-.5)*.0009+(noise(r*60,3)-.5)*.0014
    wrist=np.exp(-((u+.012)/.014)**2);wave+=wrist*(.0016*np.sin(u*620+3*noise(r*40,4))-.0010);loose=np.interp(u,[hem,-.026,-.008,.02],[.0056,.0036,.0018,.0016])+.0011*np.clip((u-.075)/.02,0,1)
    q=p[use]+n[use]*(loose+wave)[:,None];q=q@np.asarray(to,float).T+np.asarray(shift,float);m=normals(q,g)
    add('glove',q,g,np.stack([r[:,0],r[:,1]],1),np.stack([side[use],crease[use],np.ones(len(use)),back[use]],1),m,group=group);return q
straight=[[1,0,0],[0,1,0],[0,0,1]];palmup=[[1,0,0],[0,0,-1],[0,1,0]]
# Around a handle, with the thumb over the fingers.
glove('hand',pose([[62,84,40],[66,86,42],[70,86,44],[74,84,46]],[0,0,0,0],thumb([.066,.047,-.038],[.094,.036,-.050]),5),straight,(-.076,0,.010))
# Over the back of a brush or round a leg.
glove('over',pose([[34,34,18],[36,34,18],[38,36,18],[42,38,20]],[3,0,-3,-7],[(6,34,10),(0,12,-6),(0,8,-10)],3),straight,(-.076,0,.010))
# Flat, for something sweet. The fingers bend back a little and lie close.
glove('palm',pose([[-7,3,-2],[-6,3,-2],[-6,3,-2],[-7,4,-2]],[-5,-1,3,8],[(-6,-30,-27),(0,-8,-10),(0,-4,-4)],-3),palmup,(-.076,-.004,0))
# A peppermint as they come from the tin: pressed, white, with a rim and a hole left for nobody to ask about.
n=64;prof=np.array([[0,.0036],[.0040,.0036],[.0062,.0037],[.0070,.0042],[.0088,.0042],[.0098,.0036],[.0103,.0024],[.0104,0],[.0103,-.0024],[.0098,-.0036],[.0088,-.0040],[0,-.0040]])
from bench import lathe
for c,a in (((0,.0045,-.013),(.10,.3)),((.018,.0050,.010),(-.06,1.1)),((-.016,.0048,.012),(.05,2.))):
    t=turn([1,0,0],np.degrees(a[0]))@turn([0,1,0],np.degrees(a[1]));lathe(prof,'mint',n,c,t,'peppermint',.2)
shade(['hand','over','palm'],.035,48,False);shade(['peppermint'],.02,32,False);write(OUT)
if len(sys.argv)>3:
    import trimesh;from PIL import Image
    S=460;sheet=Image.new('RGB',(S*3,S*2))
    for i,g in enumerate(('hand','over','palm')):
        a=parts[(g,'glove')][0];m=trimesh.Trimesh(a['p'],a['f'],process=False);it=trimesh.ray.ray_pyembree.RayMeshIntersector(m)
        for k,view in enumerate(([.25,-.5,.9],[-.5,.7,.35]) if g!='palm' else ([-.6,.7,.35],[-.2,.35,1.])):
            d=unit(np.array(view,float));up=np.array([0,0,1.]) if g!='palm' else np.array([0,1.,0]);r=unit(np.cross(up,d));w=np.cross(d,r);c=a['p'].mean(0);s=np.linspace(-.115,.115,S);X,Y=np.meshgrid(s,-s);org=c+d*.5+X.ravel()[:,None]*r+Y.ravel()[:,None]*w;loc,ri,ti=it.intersects_location(org,np.tile(-d,(S*S,1)),multiple_hits=False)
            nn=a['n'][a['f'][ti]].mean(1);l=unit(np.array(view)*.4+up*.8+r*.5);sh=np.clip(nn@l,0,1)*.8+.2;ao=a['c'][a['f'][ti]][:,:,2].mean(1);sd=a['c'][a['f'][ti]][:,:,0].mean(1);im=np.full((S*S,3),30.);im[ri]=(np.array([[214,170,120]])*(sh*(.3+.7*ao)*(.7+.3*sd))[:,None]);sheet.paste(Image.fromarray(im.reshape(S,S,3).astype('u1')),(i*S,k*S))
    sheet.save(sys.argv[3])

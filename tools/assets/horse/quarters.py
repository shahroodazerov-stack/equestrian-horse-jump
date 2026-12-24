"""python3 quarters.py BODY.glb OUT.glb [BODY-LITE.glb OUT], then deep.py OUT, node tools/assets/lite.mjs OUT and muscle.py
The hind quarters as they are seen from behind.

The sculpt closed the rump below like a bag: a wall of skin hung between the thighs down
to the stifle and belonged to the pelvis, and the gaskin, one breadth of a hand lower,
belonged to the shin. At every stride a round hem stood over two sticks. On a horse the
three muscles at the back of the thigh run from the seat bone in long bands down behind
the stifle and end flat, half way down the gaskin, the thighs touch as far as there and
part in a narrow gap, and between biceps and semitendinosus a groove shows from behind.

Three steps. The outline is moved: lines on the surface get a new place, everything
between them follows as a thin plate would (outline, solve, fair). Grooves and bellies are laid on
along the normal (relief). And the skin is handed out anew: from the seat bone to the
gaskin it goes over from the pelvis to the shin little by little, half way with some of the
thigh, so that each point stays on the line between the two ends of its muscle.
Runs once: the result carries a mark and is not taken as a start again."""
import json,os,struct,sys,numpy as np,igl,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import dijkstra
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
from muscle import ease,wander
from scipy.spatial import cKDTree
from face import Skin,curve
import face
def graph(q,f):
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=np.unique(np.sort(e,1),axis=0);d=np.linalg.norm(q[e[:,0]]-q[e[:,1]],axis=1)
    return sp.coo_matrix((np.r_[d,d],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(q),)*2).tocsr()
# Where the outline goes, from behind and from the side: height, then ahead or across.
REAR=[(.56,-.922),(.60,-.916),(.66,-.891),(.72,-.868),(.78,-.856),(.84,-.856),(.90,-.868),(.96,-.889),(1.02,-.914),(1.08,-.939),(1.14,-.960),(1.20,-.976),(1.26,-.986),(1.30,-.985)]
INNER=[(.62,-.082),(.66,-.084),(.70,-.082),(.74,-.076),(.78,-.067),(.82,-.055),(.86,-.041),(.90,-.027),(.94,-.016),(.98,-.010),(1.05,-.006)]
OUTER=[(.62,-.187),(.66,-.194),(.70,-.203),(.74,-.213),(.78,-.224),(.82,-.236),(.86,-.249),(.90,-.263),(.94,-.277),(.98,-.290),(1.02,-.301),(1.10,-.309)]
FRONT=[(.66,-.706),(.70,-.675),(.74,-.644),(.78,-.618),(.82,-.586),(.86,-.549),(.90,-.514),(.94,-.484)]
at=lambda t,y:np.interp(y,*np.array(t).T)
inside=lambda t,y:t[0][0]<=y<=t[-1][0]
def outline(q,n):
    """Points to hold and where they go."""
    i=[];to=[];x,y,z=q.T;leg=(x<-.38)&(z<-.02)
    def pick(k,score):
        k=np.nonzero(k)[0];return k[np.argmin(score[k])] if len(k) else None
    def put(j,v):
        if j is not None and j not in i:i.append(j);to.append(np.asarray(v,float))
    for h in np.arange(.58,1.29,.016):
        s=abs(y-h)<.009
        # The most rearward point of each thigh, a hand's breadth beside the middle.
        k=pick(s&leg&(z>-.19)&(z<(-.045 if h>.93 else -.09)),x)
        if k is not None:
            d=np.clip(at(REAR,h)-x[k],-.06,.06);put(k,q[k]+[d,0,0])
        if inside(INNER,h):
            # Above the edge of the wall only what lies in front of it is the thigh.
            k=pick(s&(x<-.45)&(x>(-.80 if h>.90 else -2))&(z<-.003)&(z>-.20),-z)
            if k is not None:put(k,[x[k],y[k],at(INNER,h)])
        if inside(OUTER,h):
            k=pick(s&(x<-.55)&(x>-.86),z)
            if k is not None:put(k,[x[k],y[k],at(OUTER,h)])
        if inside(FRONT,h):
            k=pick(s&(x<-.42)&(z<-.10),-x)
            if k is not None:put(k,[at(FRONT,h),y[k],z[k]])
    return i,to
def middle(q):
    """The wall between the thighs. Its lower edge goes up and in, to where the skin really is."""
    k=np.nonzero((abs(q[:,2])<3e-5)&(q[:,0]<-.70)&(q[:,1]<1.20)&(q[:,1]>.9))[0];x,y=q[k,0],q[k,1]
    # Along the old line from the seat down to the edge and on under it.
    rear=x<-.905;s=np.where(rear,(1.20-y),.20+(x+.925));s=np.clip(s,0,.42)
    path=np.array([(0,-.965,1.20),(.06,-.945,1.150),(.12,-.905,1.105),(.17,-.855,1.078),(.20,-.825,1.070),(.27,-.785,1.076),(.34,-.745,1.086),(.42,-.700,1.088)])
    return k,np.c_[np.interp(s,path[:,0],path[:,1]),np.interp(s,path[:,0],path[:,2]),np.zeros(len(k))]
def solve(s,q,free,hold,to,stiff=3e3):
    L=igl.cotmatrix(q,s.f);M=igl.massmatrix(q,s.f,igl.MASSMATRIX_TYPE_BARYCENTRIC);Mi=sp.diags(1/np.maximum(M.diagonal(),1e-9))
    A=L@Mi@L;w=np.zeros(len(q));w[hold]=stiff*np.median(A.diagonal());d=np.zeros_like(q);d[hold]=to-q[hold]
    A=(A+sp.diags(w)).tocsr();F=np.nonzero(free)[0];return F,splu(A[F][:,F].tocsc()).solve((w[:,None]*d)[F])
def fair(s,q,flat,times=7,r=.026):
    """The old hem is taken out: the skin between buttock and gaskin runs smooth, and after every
    pass the back of each thigh goes to its line again."""
    from scipy.ndimage import gaussian_filter1d;soft=lambda v:gaussian_filter1d(v,2.6,mode='nearest')
    for k in range(times):
        x,y,z=q.T;on=ease(-.52,-.68,x)*ease(.76,.84,y)*ease(1.20,1.08,y)*(1-ease(-.19,-.27,z)*ease(1.0,1.08,y));on=np.clip(on,0,1)
        M=igl.massmatrix(q,s.f,igl.MASSMATRIX_TYPE_BARYCENTRIC);v=splu((M-r*r/2*igl.cotmatrix(q,s.f)).tocsc()).solve(M@q);v[flat,2]=0;v[flat]=q[flat];q=q+(v-q)*on[:,None]
        x,y,z=q.T;h=np.arange(.60,1.281,.01);now=[]
        for g in h:c=(abs(y-g)<.010)&(z<-.03)&(z>-.22);now.append(x[c].min())
        off=np.interp(y,h,soft(at(REAR,h)-np.array(now)));back=np.interp(y,h,soft(np.array(now)))
        q[:,0]+=off*ease(.20,.02,x-back)*ease(-.004,-.05,z)*ease(.72,.84,y)*ease(1.26,1.10,y)
        # And the inside of the thighs to theirs.
        h=np.arange(.70,1.041,.01);now=[]
        for g in h:c=(abs(y-g)<.010)&(x<-.55)&(x>-.82)&(z<-.002);now.append(z[c].max())
        off=np.interp(y,h,soft(at(INNER,h)-np.array(now)));q[~flat,2]=(z+off*ease(-.17,-.06,z)*ease(-.45,-.60,x)*ease(.70,.80,y)*ease(1.075,1.03,y))[~flat]
        q[~flat,2]=np.minimum(q[~flat,2],-.0008)
    return q
def tidy(s,q,flat,times=40):
    """Where the wall was drawn in, triangles lie squeezed or folded over on the middle line. They get room again."""
    e=np.vstack([s.f[:,[0,1]],s.f[:,[1,2]],s.f[:,[2,0]]]);n=len(q);A=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();A.data[:]=1;A=sp.diags(1/np.maximum(A.sum(1).A1,1))@A
    x,y,z=q.T;on=(ease(-.040,-.012,z)*ease(-.68,-.76,x)*ease(1.24,1.17,y)*ease(.94,1.0,y))[:,None]
    for k in range(times):v=A@q;v[flat,2]=0;q=q+.5*(v-q)*on;q[~flat,2]=np.minimum(q[~flat,2],-.0006)
    return q
def relief(s,q,n):
    o=np.zeros(len(q));x,y,z=q.T;tree=cKDTree(q);from_=face.line
    def line(x_,pts,*a,**k):
        # The points below are near the skin. What counts is the line under them on it.
        from scipy.ndimage import gaussian_filter1d
        l,_=curve(pts,.004);l=gaussian_filter1d(q[tree.query(l,k=4)[1]].mean(1),4,axis=0,mode='nearest');return from_(x_,l[::6],*a,**k)
    # biceps against semitendinosus, seen from behind on every fit horse
    o+=line(q,[(-.905,1.405,-.125),(-.955,1.315,-.150),(-.966,1.215,-.172),(-.945,1.105,-.186),(-.905,1.005,-.196),(-.862,.915,-.194),(-.832,.835,-.180)],(-8.5,-5.0),(27,18),(.34,.30),lip=.2)
    # semitendinosus against semimembranosus, softer
    o+=line(q,[(-.975,1.245,-.060),(-.955,1.130,-.078),(-.915,1.030,-.085),(-.872,.945,-.082),(-.845,.870,-.085)],(-3.6,-2.6),(24,16),(.35,.35))
    # the bands themselves
    o+=line(q,[(-.985,1.270,-.105),(-.962,1.130,-.128),(-.915,1.010,-.140),(-.868,.910,-.142),(-.850,.820,-.135)],(4.5,3.5),(30,18),(.25,.35))
    o+=line(q,[(-.880,1.290,-.255),(-.880,1.160,-.262),(-.850,1.040,-.262),(-.805,.930,-.250),(-.775,.840,-.235)],(4.5,3.0),(38,22),(.25,.4))
    # the free tendon above the point of the hock: the skin sinks in before it on both sides
    o+=line(q,[(-.795,.820,-.215),(-.825,.740,-.195),(-.856,.670,-.175),(-.880,.615,-.168)],(-3.5,-6.0),(13,9),(.35,.2))
    o+=line(q,[(-.780,.790,-.070),(-.822,.730,-.082),(-.856,.665,-.095),(-.880,.612,-.105)],(-2.5,-5.5),(13,9),(.35,.2))
    # the knee-cap and the notch below it
    o+=.006*np.exp(-(((q-np.array((-.487,.965,-.185)))/np.array((.030,.036,.040)))**2).sum(1))
    return o*(1+.16*wander(q,17,16.))
# Turns of thigh and shin against the pelvis in degrees, ahead above nought, and how far the
# hip slides under the skin in millimetres: moments of walk, trot, canter and of a jump.
SWING=[(0,0,0,0),(-30,-18,-29,-8),(-44,-13,-33,-11),(-13,-16,-20,-1),(18,26,29,-8),(22,17,27,-5),(21,-18,8,6),(-26,-27,-30,-5),(28,29,32,-8),(30,15,28,-5),(-37,3,-32,-22),(21,39,32,-9),
 (12,-16,0,5),(36,22,31,-7),(4,-28,-13,3),(-23,-41,-31,-9),(-28,-70,-32,-3),(-42,-80,-33,-9),(-12,-80,-22,4)]
def bands(q):
    """Shares of pelvis, hip, thigh, stifle and shin that keep a point on its band: on the line from
    the seat bone to the gaskin, wherever the two ends go, and as far off it as it is at rest."""
    from scipy.optimize import nnls
    hip=np.array([-.735,1.300]);knee=np.array([-.510,.955]);turn=lambda a:np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])
    moves=[]
    for u,l,dx,dy in SWING:
        d=np.array([dx,dy])*1e-3;u,l=np.radians([u,l]);U=lambda x,R=turn(u),d=d:(x-hip)@R.T+hip+d;H=lambda x,R=turn(u/2),d=d:(x-hip)@R.T+hip+d/2;k=U(knee);L=lambda x,R=turn(l),k=k:(x-knee)@R.T+k;K=lambda x,R=turn((u+l)/2),k=k:(x-knee)@R.T+k
        moves.append((lambda x:x,H,U,K,L))
    top,foot=1.33,.77;x=q[:,:2];t=np.clip((top-x[:,1])/(top-foot),0,1);rear=lambda y:at(REAR,y);wide=np.interp(x[:,1],[foot,1.0,top],[.23,.40,.40]);c=(x[:,0]-rear(x[:,1]))/wide
    A=np.c_[rear(top)+c*.40,np.full(len(x),top)];B=np.c_[rear(foot)+c*.23,np.full(len(x),foot)];r=x-(A+t[:,None]*(B-A))
    rows=[];goal=[]
    for m in moves:
        a,b=m[0](A),m[4](B);e,g=B-A,b-a;cs=(e*g).sum(1);sn=e[:,0]*g[:,1]-e[:,1]*g[:,0];h=np.hypot(cs,sn);cs,sn=cs/h,sn/h;s=np.clip(np.linalg.norm(e,axis=1)/np.linalg.norm(g,axis=1),.92,1.12)[:,None]
        goal.append(a+t[:,None]*g+s*np.c_[cs*r[:,0]-sn*r[:,1],sn*r[:,0]+cs*r[:,1]]);rows.append(np.stack([f(x) for f in m],2))
    M=np.concatenate(rows,1);G=np.concatenate(goal,1);o=np.zeros((len(x),5));bad=np.zeros(len(x))
    calm=np.array([[.05,0,0,0,0],[0,.02,0,0,0],[0,0,.02,0,0],[0,0,0,.02,0],[0,0,0,0,.05]])
    for i in range(len(x)):
        c0=x[i];m=np.vstack([M[i]-np.repeat(c0[None],len(moves),0).ravel()[:,None],calm]);g=np.r_[G[i]-np.repeat(c0[None],len(moves),0).ravel(),np.zeros(5)]
        # Shares sum to one: written into the system with a heavy row.
        w,_=nnls(np.vstack([m,np.full(5,10.)]),np.r_[g,10.]);o[i]=w/w.sum();bad[i]=np.abs(M[i]@o[i]-G[i]).max()
    return o,bad
def level(w,J):
    """A point on the middle line is held alike from both sides, or the skin opens there."""
    return (w+w[:,[J.index(('R' if k[0]=='L' else 'L')+k[1:]) if k[0] in 'LR' and k!='Loin' else i for i,k in enumerate(J)]])/2
def weights(s,q,n,w,J):
    """New shares for what lies behind the thigh and between the legs."""
    x,y,z=q.T;five=[J.index(k) for k in ('Pelvis','LHHip','LHUpper','LHStifle','LHLower')];P=five[0];mid=np.nonzero(abs(z)<3e-5)[0]
    zone=np.nonzero((x<-.40)&(y>.68)&(y<1.45))[0];share,bad=bands(q[zone]);new=np.zeros_like(w);new[np.ix_(zone,five)]=share;print('off the band at most',np.round(1e3*np.percentile(bad,[50,90,99])),'mm')
    inner=ease(-.05,.45,n[:,2])*ease(1.20,1.06,y)*ease(-.47,-.60,x);behind=ease(-.68,-.86,x)*ease(1.44,1.34,y)
    on=(1-(1-behind)*(1-inner))*ease(.68,.76,y)
    # A point whose old shares hold the front of the thigh gives them up slowly, not at a line.
    M=igl.massmatrix(q,s.f,igl.MASSMATRIX_TYPE_BARYCENTRIC);C=igl.cotmatrix(q,s.f);soft=lambda r:splu((M-r*r/2*C).tocsc())
    on=np.clip(soft(.03).solve(M@on),0,1);w=w+(new-w)*on[:,None]
    # The middle belongs to both sides and so to the trunk alone. Skin goes over to the thigh within a hand.
    far=dijkstra(graph(q,s.f),indices=mid,min_only=True,limit=.16);far=np.where(np.isfinite(far),far,.16);near=(1-ease(.004,.105,far))*(x<-.55)*ease(1.52,1.44,y)
    rest=np.zeros(len(w.T));rest[P]=1;w=w+(rest-w)*near[:,None]
    v=np.clip(soft(.036).solve(M@w),0,None);w[mid]=level(w[mid],J);v[mid]=w[mid];f=ease(-.40,-.50,x)*ease(.68,.76,y)*ease(1.44,1.36,y);w=w+(v-w)*f[:,None]
    return w/w.sum(1)[:,None]
def store(src,out,P,N,T,W):
    """Write the left half and its mirror into the model. Points keep their order, so only their rows change."""
    raw=open(src,'rb').read();size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);b=bound.load(src);names=b.joints
    J=np.argsort(-W,1,kind='stable')[:,:4];W=np.take_along_axis(W,J,1);W/=W.sum(1)[:,None]
    swap=lambda k:('R' if k[0]=='L' else 'L')+k[1:];other=np.array([names.index(swap(k)) if k[0] in 'LR' and swap(k) in names else a for a,k in enumerate(names)])
    q=doc['meshes'][0]['primitives'][0];e=doc.setdefault('extras',{}).pop('full',None);data=bytearray(raw[28+size:][:doc['buffers'][0]['byteLength']])
    if e:
        doc['bufferViews']=doc['bufferViews'][:e['views']];doc['accessors']=doc['accessors'][:e['accessors']];data=data[:e['bytes']]
        for k in('lite','liteBase','litePieces'):q.get('extras',{}).pop(k,None)
    def put(name,a):
        c=doc['accessors'][q['attributes'][name]];v=doc['bufferViews'][c['bufferView']];kind,full=bound.KIND[c['componentType']];wide=bound.WIDE[c['type']];o=v.get('byteOffset',0)+c.get('byteOffset',0);step=v.get('byteStride') or wide*np.dtype(kind).itemsize
        a=np.round(a*full) if c.get('normalized') else a
        if name=='WEIGHTS_0' and c.get('normalized'):a=a.astype(int);a[:,0]+=int(full)-a.sum(1)
        np.ndarray((c['count'],wide),kind,data,o,(step,np.dtype(kind).itemsize))[:]=a
        if 'min' in c:c['min']=a.min(0).tolist();c['max']=a.max(0).tolist()
    m=np.array([1,1,-1.]);put('POSITION',np.vstack([P,P*m]).astype('<f4').astype(float));put('NORMAL',np.vstack([N,N*m]));put('TANGENT',np.c_[np.vstack([T,T*m]),b.hand])
    put('JOINTS_0',np.vstack([J,other[J]]));put('WEIGHTS_0',np.vstack([W,W]))
    doc['extras']['quarters']=1;doc['buffers'][0]['byteLength']=len(data);head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4);data=bytes(data)+b'\0'*(-len(data)%4)
    open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(head)+len(data))+struct.pack('<I',len(head))+b'JSON'+head+struct.pack('<I',len(data))+b'BIN\0'+data)
def begun(src):
    raw=open(src,'rb').read()
    if json.loads(raw[20:20+struct.unpack('<I',raw[12:16])[0]]).get('extras',{}).get('quarters'):raise SystemExit(src+' has its quarters already. Take the one before it out of git.')
def follow(old,new,src,out):
    """The light body for slow machines goes where the skin next to it went."""
    begun(src);a,c,b=bound.load(old),bound.load(new),bound.load(src);h=b.half;p=b.p[:h];_,k,near=igl.point_mesh_squared_distance(p,a.p[:a.half],a.left)[:3]
    t=a.left[k];A,B,C=(a.p[t[:,i]] for i in range(3));w=igl.barycentric_coordinates(near,A,B,C);at_=lambda v:(v[t]*w[...,None]).sum(1)
    P=p+at_(c.p-a.p);N=unit(b.n[:h]+at_(c.n-a.n));T=b.t[:h];T=unit(T-N*(T*N).sum(1)[:,None]);moved=np.abs(c.w-a.w).sum(1);on=ease(.01,.08,at_(moved[:,None])[:,0])[:,None];P[abs(p[:,2])<3e-5,2]=0
    W=b.w[:h]*(1-on)+at_(c.w)*on;m=(abs(p[:,2])<3e-5)&(on[:,0]>0);W[m]=level(W[m],b.joints);store(src,out,P,N,T,W);print('light body',h*2,'points')
def main(src,out):
    begun(src);b=bound.load(src);h=b.half;p=b.p[:h];s=Skin(p,b.left);first=np.zeros(len(s.key),int);first[s.of]=np.arange(h);q0=s.key.copy();n0=s.normals(q0);w=b.w[:h][first]
    q=q0.copy();x,y,z=q0.T;free=(x<-.36)&(y>.565)&(y<1.40);flat=abs(z)<3e-5
    i,to=outline(q0,n0);k,path=middle(q0);j=[a for a in range(len(i)) if i[a] not in set(k)]
    hold=np.r_[np.array(i)[j],k];to=np.vstack([np.array(to)[j],path])
    F,d=solve(s,q,free,hold,to);q[F]+=d;q[flat,2]=0;q[~flat,2]=np.minimum(q[~flat,2],-.0012*ease(0,.01,abs(z[~flat])))
    q=tidy(s,fair(s,q,flat),flat);n1=s.normals(q);r=relief(s,q,n1)*free;r=s.even(r[:,None],.004)[:,0];q=q+n1*r[:,None];q[flat,2]=0;q[~flat,2]=np.minimum(q[~flat,2],-.0002)
    n2=s.normals(q);w=weights(s,q,n2,w,b.joints);gone=np.linalg.norm(q-q0,axis=1);print('moved at most',round(1e3*gone.max()),'mm,',int((gone>.001).sum()),'points')
    N=unit(b.n[:h]+(n2-n0)[s.of]);T=b.t[:h];store(src,out,q[s.of],N,unit(T-N*(T*N).sum(1)[:,None]),w[s.of])
if __name__=='__main__':
    # quarters.py BODY OUT, and with two more names the light body after it.
    a=sys.argv[1:] or [bound.BODY];a=a if len(a)>1 else a*2;main(*a[:2])
    if len(a)>3:follow(*a[:4])

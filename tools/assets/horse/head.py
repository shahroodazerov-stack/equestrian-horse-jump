"""python3 head.py BODY.glb OUT.glb LITE.glb LITE-OUT.glb
The head seen from ahead. The sculpt is as broad at the lips as over the cheeks and its face
is a smooth egg. A sport horse is widest over the eyes, tapers under the facial crest to a
narrow bridge with two flat sides, and widens again a little at the nostrils.

narrow() is a scale across the horse that depends only on ahead and up, so it can be taken back:
the game paints by the place before it (web/horse/head-form.ts has the same numbers and
puts the bridle through it). On top come real bones: crest, edges of the nasal bone, the
flat between them, the hollow over the eye, a rounder and smaller chin. Only places,
normals and the lay of the hair change, weights and everything else stay, so it can run
after haunch_in.py. It runs once: the file carries a mark. The one before it is
`git show ea839c17:public/horse/body.glb`. No triangle more or less.

The third part, plain(), starts from `git show 3c64dc9b2:public/horse/body.glb` (extras.head 2): the cheek between eye
and muzzle fell in and held a handful of soft ridges side by side, so the face looked melted. There the sides now run
straight from the crest to the nostrils, the old ridges are taken out (flesh.py puts one sharp crest in), and the nostril is
as large as in life and lies on the side of a square muzzle. narrow() has new numbers since then, old_ are the ones before.
After it come flesh.py, deep.py, lite.mjs and muscle.py.

A body that has its head gets the second part, soft(): the lower lip, a round cushion that
runs on into the chin, and a nostril whose outer wing is thin. That one starts from
`git show c82205b1:public/horse/body.glb`."""
import json,os,struct,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bound import unit
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
def frame(x,y):
    """How far down the face, and how far from the jaw towards the front of the nose. As in web/horse/build.ts."""
    return (x-1.16)*.64-(y-1.93)*.768,(x-1.16)*.768+(y-1.93)*.64
def narrow(x,y):
    t,k=frame(x,y);on=ease(1.00,1.18,x+.35*(y-1.75))
    face=.115*ease(.26,.40,t)*(1-.62*ease(.41,.48,t))-.055*ease(.16,.25,t)*(1-ease(.255,.36,t));jaw=.075*ease(-.03,.09,t)*(1-ease(.20,.32,t))*ease(.05,.13,-k)
    return 1-on*(face+jaw)
def old_narrow(x,y):
    t,k=frame(x,y);on=ease(1.00,1.18,x+.35*(y-1.75))
    face=.135*ease(.15,.31,t)*(1-.55*ease(.385,.475,t));jaw=.075*ease(-.03,.09,t)*(1-ease(.20,.32,t))*ease(.05,.13,-k)
    return 1-on*(face+jaw)
def curve(pts,step=.0015):
    p=np.asarray(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(p)-2):
        a,b,c,d=p[i-1:i+3];t=np.linspace(0,1,40,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o=np.vstack(o+[p[-2:-1]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];u=np.linspace(0,s[-1],max(8,int(s[-1]/step)));return np.stack([np.interp(u,s,o[:,k]) for k in range(o.shape[1])],1),u/s[-1]
def line(q,pts,h,w,fade=(.2,.2)):
    """A soft ridge, or below zero a furrow, along a line on the side of the face. Millimetres."""
    from scipy.spatial import cKDTree
    l,u=curve(pts);d,j=cKDTree(l).query(q);t=u[j];h=h[0]+(h[1]-h[0])*t;w=w[0]+(w[1]-w[0])*t;z=d/(w*1e-3)
    return h*1e-3*np.exp(-1.4*z*z)*ease(0,fade[0],t)*ease(1,1-fade[1],t)
def bones(p):
    x,y,z=p.T;a=abs(z);t,k=frame(x,y);q=p[:,:2];side=ease(.022,.050,a);at=lambda c,r:np.exp(-(((np.c_[x,y,a]-np.array(c))/np.array(r))**2).sum(1))
    o=np.zeros(len(p))
    # The crest: from the arch behind the eye under it to a blunt end over the cheek teeth, and the drop below that end.
    o+=line(q,[(1.190,1.846),(1.220,1.801),(1.250,1.745),(1.281,1.685)],(1.6,3.8),(9,8.5),(.25,.14))*side
    o+=line(q,[(1.236,1.640),(1.268,1.652),(1.300,1.652),(1.330,1.628)],(-1.5,-1.2),(12,13),(.35,.35))*side
    # The flat between crest and nasal bone, and on to the nostril.
    o+=line(q,[(1.296,1.800),(1.322,1.735),(1.349,1.667),(1.374,1.612),(1.392,1.575)],(-2.4,-3.8),(14,15),(.25,.25))*side
    o+=line(q,[(1.262,1.780),(1.286,1.722),(1.312,1.668)],(-1.4,-1.6),(10,10))*side
    # The bridge has two edges and is flat between them.
    front=ease(-.02,.035,k)*ease(.13,.21,t)*(1-ease(.385,.45,t))
    o+=front*(1.9e-3*np.exp(-((a-.029)/.0085)**2)-1.0e-3*np.exp(-(a/.014)**2))
    # The hollow over the eye, and the arch below and behind it.
    o+=-.0050*at((1.206,1.922,.088),(.020,.024,.034))+line(q,[(1.140,1.900),(1.176,1.868),(1.202,1.832)],(1.4,1.8),(10,9))*side
    # In front of the chewing muscle the cheek falls in.
    o+=line(q,[(1.262,1.662),(1.243,1.630),(1.226,1.592)],(-2.2,-1.6),(9,9))*side
    # The outer wing of the nostril stands off, thin, with a dip above it. The chin is small and round.
    o+=.0016*at((1.417,1.528,.066),(.016,.016,.014))-.0026*at((1.398,1.560,.060),(.018,.018,.022))
    o+=-.0045*at((1.332,1.432,.036),(.028,.026,.016))-.0030*at((1.300,1.440,.030),(.022,.022,.022))
    # The shallow groove down the middle of the upper lip.
    o+=-.0013*np.exp(-(z/.0065)**2)*ease(1.505,1.470,y)*ease(1.440,1.455,y)*ease(1.375,1.395,x)
    return o*ease(1.05,1.14,x)*(y>1.38)
def padded(new,p,F,of,n):
    """The upper lip from ahead was a row of upright rolls like fingers. Evened out it is one soft pad on either side of the groove."""
    x,y,z=p.T;much=ease(1.374,1.392,x)*ease(1.446,1.456,y)*(1-ease(1.500,1.522,y+.25*np.maximum(0,abs(z)-.02)))*(1-ease(.034,.050,abs(z)))
    if much.max()<=0:return new
    import scipy.sparse as sp
    m=np.zeros(n);m[of]=much;q=np.zeros((n,3));q[of]=new;f=of[F];i=f[:,[0,1,2,1,2,0]].ravel();j=f[:,[1,2,0,0,1,2]].ravel()
    A=sp.csr_matrix((np.ones(len(i)),(i,j)),(n,n));A.data[:]=1;W=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    # Out and back again in turn, so that the lip keeps its size.
    for _ in range(26):
        for l in (.55,-.57):q=q+(l*m)[:,None]*(W@q-q)
    return q[of]
def soft(p,n,jaw):
    """The lower lip was a wedge that ran straight from its edge to the chin. In a photograph of a shut mouth it is a cushion as
    thick as a thumb, which ends one to three centimetres behind the edge of the upper lip. Its edge stays, for mouth.ts parts
    the skin there. s runs along the line of the lips, q down from it, as lipAt in web/horse/face-skin.ts."""
    from scipy.spatial import cKDTree
    x,y,z=p.T;a=abs(z);s=(x-1.300)*.727-(y-1.522)*.687;q=-(x-1.300)*.687-(y-1.522)*.727;o=np.zeros_like(p)
    bow,u=curve([(.1030,0),(.1010,.016),(.0930,.030),(.0790,.039),(.0600,.043)]);bow=np.vstack([bow*[1,-1],bow]);u=np.r_[u,u]
    d,j=cKDTree(bow).query(np.c_[s,z]);v=u[j];R=.0200-.0050*v;axis=np.c_[bow[j],.0150-.0015*v]
    e=np.c_[s,z,q]-axis;l=np.linalg.norm(e,axis=1);more=R-l;more=np.maximum(more,0)+.0012*np.exp(-abs(more)/.0012)
    on=ease(.45,.55,jaw)*ease(-.0004,.0060,q)*(1-ease(.55,1,v))*ease(-.004,.012,s-axis[:,0]+.55*np.maximum(0,a-abs(axis[:,1]))+.8*np.maximum(0,q-axis[:,2]));e*=(on*more/np.maximum(l,1e-4))[:,None]
    o+=np.c_[e[:,0]*.727-e[:,2]*.687,-e[:,0]*.687-e[:,2]*.727,e[:,1]]
    # Lip and chin are one soft mass with a shallow dip between them. The groove for the curb chain lies behind it.
    at=lambda c,r:jaw*np.exp(-(((np.c_[s,q,z]-np.array(c))/np.array(r))**2).sum(1));o+=n*(.0066*at((.0875,.0410,0),(.0105,.0130,.030))-.0060*at((.0560,.0670,0),(.0120,.0120,.030))-.0030*at((.0300,.0520,0),(.0120,.0120,.030)))[:,None]
    # The wing: behind its rim the skin falls in, and the wall of the hole goes back. What is left is a thin edge that rolls out.
    outside=ease(.15,.55,n[:,2]*np.sign(z))*ease(.046,.052,a);within=ease(.10,.55,n[:,0])*ease(.028,.040,a)*(1-ease(.0555,.0600,a))*ease(1.486,1.508,y)*(1-ease(1.522,1.540,y))*ease(1.384,1.390,x)*(1-ease(1.402,1.406,x))
    o+=n*(outside*line(p[:,:2],[(1.4030,1.5440),(1.3920,1.5290),(1.3885,1.5100),(1.3905,1.4950),(1.3990,1.4830)],(-2.4,-2.4),(6.0,6.0),(.25,.30)))[:,None]
    o[:,0]-=.0036*within
    return o
def even(q,F,r):
    """What is smaller than r is gone, what is larger keeps its size: a soft copy, and what it lost put back once, softly."""
    import igl,scipy.sparse as sp
    from scipy.sparse.linalg import splu
    L=-igl.cotmatrix(q,F);M=igl.massmatrix(q,F,igl.MASSMATRIX_TYPE_BARYCENTRIC);lu=splu((M+r*r/2*L+1e-12*sp.eye(len(q))).tocsc());one=lu.solve(M@q);return one+lu.solve(M@(q-one))
def plain(p,F,of,count,jaw):
    """Third part. On points that are one place each: q, and back to all at the end."""
    q=np.zeros((count,3));q[of]=p;f=of[F];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];head=(q[:,0]>1.0)&(q[:,1]>1.38);mid=abs(q[:,2])<1e-6
    x,y,z=q.T;a=abs(z);t,k=frame(x,y);J=np.zeros(count);J[of]=jaw
    # Only the head goes through the solver, and its hem stays as it is.
    keep=np.unique(f[head[f].all(1)]);back=np.full(count,-1);back[keep]=np.arange(len(keep));g=back[f[head[f].all(1)]]
    r_=np.hypot(((x-1.2594)*-.911+(y-1.8473)*.412)/.040,((x-1.2594)*.412+(y-1.8473)*.911)/.034);eye=1-ease(1.0,1.75,r_)*1.
    s=(x-1.300)*.727-(y-1.522)*.687;lips=-(x-1.300)*.687-(y-1.522)*.727;hole=np.sqrt((x-1.408)**2+(y-1.514)**2+(a-.050)**2)
    m=ease(.10,.17,t)*(1-ease(.375,.425,t))*ease(.016,.040,a)*(1-eye)*ease(.040,.060,hole)*ease(.012,.030,-lips+.02*(s<0))*(1-J)
    # The sides of the muzzle behind the corner of the mouth as well, and the hollow of the cheek under the crest.
    m=np.maximum(m,ease(.08,.14,t)*(1-ease(.33,.39,t))*ease(.02,.045,a)*(1-eye)*ease(-.20,-.15,k)*ease(.030,.050,np.hypot(x-1.306,y-1.500)))
    soft_=q[keep].copy();soft_=even(soft_,g,.026);n=q.copy();n[keep]+=m[keep,None]*(soft_-q[keep]);n[mid,2]=0
    # Straight from the crest to the nostrils.
    n[:,2]*=np.where(head,narrow(x,y)/old_narrow(x,y),1)
    N=np.zeros((count,3));A,B,C=(n[f[:,c]] for c in range(3));w=np.cross(B-A,C-A)
    for c in range(3):np.add.at(N,f[:,c],w)
    N=unit(N);side=ease(.022,.050,a);l=q[:,:2];at=lambda c,r:np.exp(-(((np.c_[x,y,a]-np.array(c))/np.array(r))**2).sum(1));o=np.zeros(count)
    # The crest itself is an edge of flesh.py: firm as only the painted form can be.
    # The front edge of the chewing muscle, and the soft hollow before the end of the crest.
    o+=line(l,[(1.268,1.668),(1.246,1.640),(1.230,1.602)],(-1.2,-1.0),(9,10))*side
    o+=-.0024*at((1.352,1.655,.055),(.030,.050,.040))-.0030*at((1.212,1.915,.090),(.022,.020,.034))
    # The bone of the nose has an edge that one feels more than sees.
    o+=line(l,[(1.318,1.800),(1.352,1.728),(1.386,1.655),(1.408,1.602)],(1.2,.8),(8,8))*side
    # The muzzle: square, with a pad behind each nostril, a full upper lip that comes to a slight point over the lower one.
    o+=.0030*at((1.384,1.545,.060),(.022,.026,.024))+.0034*at((1.402,1.478,.050),(.024,.018,.024))+.0026*at((1.436,1.470,0),(.018,.016,.022))*(1-J)
    # And deeper, on either side of the line between the lips, which stays: a small wedge at the end of a long head was the first thing one saw.
    deep_=.085*(k+.140)*ease(.345,.455,t)*head;n+=np.c_[.768*deep_,.64*deep_,np.zeros(count)]
    # The nostril as large as it is in life, a little farther back and out.
    n+=N*(o*(1-.7*J*(y<1.50)))[:,None];c=np.c_[np.full(count,1.409),np.full(count,1.515),np.copysign(.049,z)];d=n-c;by=(1-ease(.014,.062,np.linalg.norm(d,axis=1)))*(a>.010)*ease(.008,.022,a)*(1-J)
    n+=by[:,None]*(d*[.30,.30,.16]+np.c_[np.full(count,-.0035),np.full(count,.0020),np.copysign(.0040,z)])
    n[mid,2]=0;n[~head]=q[~head];return n[of]
def normals(q,f,of,n):
    a,b,c=(q[f[:,k]] for k in range(3));w=np.cross(b-a,c-a);o=np.zeros((n,3))
    for k in range(3):np.add.at(o,of[f[:,k]],w)
    return unit(o)[of]
def main(src,out):
    raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=bytearray(raw[28+size:])
    done=doc.get('extras',{}).get('head',0)
    if done>2:raise SystemExit('This body has its head already. Take the one before it out of git.')
    q=doc['meshes'][0]['primitives'][0];at=q['attributes']
    def view(i,kind,c):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];assert not v.get('byteStride') or v['byteStride']==c*np.dtype(kind).itemsize;return a,np.ndarray((a['count'],c),kind,data,v.get('byteOffset',0)+a.get('byteOffset',0))
    pa,P=view(at['POSITION'],'<f4',3);assert pa['componentType']==5126
    na,N=view(at['NORMAL'],{5126:'<f4',5122:'<i2'}[doc['accessors'][at['NORMAL']]['componentType']],3);ta,T=view(at['TANGENT'],{5126:'<f4',5122:'<i2'}[doc['accessors'][at['TANGENT']]['componentType']],4)
    ia=doc['accessors'][q['indices']];_,I=view(q['indices'],{5125:'<u4',5123:'<u2'}[ia['componentType']],1);F=I.astype(np.int64).reshape(-1,3)
    p=P.astype(float);key,of=np.unique(np.round(p*[1,1,1],6),axis=0,return_inverse=True);of=of.ravel()
    n0=normals(p,F,of,len(key));n=N.astype(float);n=unit(n);mid=abs(p[:,2])<1e-6
    if done:
        names=[doc['nodes'][i]['name'] for i in doc['skins'][0]['joints']];ja,j_=view(at['JOINTS_0'],'u1',4);wa,w_=view(at['WEIGHTS_0'],{5126:'<f4',5123:'<u2',5121:'u1'}[doc['accessors'][at['WEIGHTS_0']]['componentType']],4)
        w_=w_.astype(float);d=np.zeros(len(p));jaw=np.where(j_==names.index('Jaw'),w_,0).sum(1)/w_.sum(1)
        new=plain(p,F,of,len(key),jaw) if done==2 else p+soft(p,n0,jaw);new[mid,2]=0
    else:
        d=bones(p);new=p+n0*d[:,None];new[mid,2]=0;new[:,2]*=old_narrow(p[:,0],p[:,1]);new=padded(new,p,F,of,len(key))
    n1=normals(new,F,of,len(key));touched=np.linalg.norm(new-p,axis=1)>1e-7
    # The points beside those that moved lean as well.
    ring=touched.copy();ring[F[touched[F].any(1)].ravel()]=True
    M=unit(n+(n1-n0));tan=unit(T[:,:3].astype(float));tan=unit(tan-M*(tan*M).sum(1)[:,None])
    P[ring]=new[ring];N[ring]=np.round(M[ring]*32767) if N.dtype.kind=='i' else M[ring];T[ring,:3]=np.round(tan[ring]*32767) if T.dtype.kind=='i' else tan[ring]
    pa['min'],pa['max']=P.min(0).tolist(),P.max(0).tolist();doc.setdefault('extras',{})['head']=done+1
    print(os.path.basename(out),'points moved',int(touched.sum()),'at most',round(1e3*np.linalg.norm(new-p,axis=1).max(),1),'mm, bones',round(1e3*d.min(),1),'to',round(1e3*d.max(),1))
    j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(data))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(data),0x4E4942)+bytes(data))
if __name__=='__main__':
    a=sys.argv[1:];main(a[0],a[1])
    if len(a)>3:main(a[2],a[3])

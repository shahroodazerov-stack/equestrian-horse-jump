"""python3 flesh.py BODY.glb OUT.glb [LITE.glb LITE-OUT.glb]
Muscles that lie over one another like tiles, bones that stand under the skin, and a forearm that is no club.

The sculpt was a smooth shell and its muscles were painted on it as even, soft grooves. In life the edge of a
muscle is firm on one side, where it ends, and runs out softly on the other, and no two are alike. EDGES says where
such an edge runs on the standing horse, SWELLS where bone or flesh stands up or falls in. relief() gives height and
slope at any place, soft enough for a mesh with a point every twelve millimetres or as firm as the painted form can hold.
The mesh gets the first, and muscle.py paints what is missing to the second, so nothing is there twice.

What eleven horses have in common (mean.py) comes on top.
Only places, normals and the lay of the hair change. The order of the points, weights and everything else stay.
It runs once, after the third part of head.py (extras.flesh)."""
import json,os,struct,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound,mean
from bound import unit
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
# Name, seen from, the line on the standing horse (ahead and up on the side, out and up from ahead or behind), then in
# millimetres: how high the side stands that lies on top, how deep the groove at its foot, how wide the one runs out, how
# wide the groove is, how firm the edge. The last number: 1 if what lies ahead of a line that runs down is on top, -1 if what lies behind it is.
EDGES=[
 # the shoulder: deltoid over the long head of the triceps, the outer head over both, and its lower border
 ('deltoid','side',[(.462,1.400),(.520,1.322),(.572,1.252),(.622,1.190),(.655,1.140)],4.6,1.5,62,22,15,1),
 ('triceps, outer head','side',[(.640,1.205),(.585,1.186),(.532,1.150),(.490,1.100),(.462,1.052)],2.6,2.0,40,15,10,-9),
 ('elbow, under the triceps','side',[(.668,1.118),(.622,1.082),(.560,1.048),(.500,1.022)],3.6,4.8,36,14,8,9),
 ('triceps, back','side',[(.398,1.300),(.396,1.215),(.402,1.140),(.424,1.070)],3.4,5.0,50,18,10,1),
 ('blade','side',[(.560,1.500),(.640,1.400),(.708,1.318),(.752,1.258)],2.6,2.2,50,20,14,-1),
 # neck and breast: the muscle from the jaw to the arm, and what it covers
 ('neck to arm','side',[(.842,1.420),(.800,1.330),(.758,1.245),(.716,1.165),(.690,1.095)],4.4,2.6,46,19,12,-1),
 ('pectoral','front',[(-.118,1.225),(-.128,1.140),(-.142,1.062),(-.150,1.010)],3.6,3.8,44,14,8,1),
 # forearm: the long extensors lie in front, the flexors behind, and between two bellies runs a furrow down to the tendon
 ('radial extensor','side',[(.584,1.062),(.588,.975),(.598,.880),(.614,.780),(.628,.700)],6.4,2.7,40,15,9,1),
 ('common extensor','side',[(.562,.985),(.566,.930),(.576,.870)],1.7,.7,20,10,8,1),
 ('outer flexor','side',[(.484,1.010),(.488,.920),(.510,.820),(.538,.725),(.552,.675)],4.6,2.7,34,14,9,1),
 ('inner extensor','in',[(.606,.875),(.610,.800),(.616,.730),(.622,.670)],4.0,4.0,30,11,7,-1),
 ('inner flexor','in',[(.532,.870),(.544,.800),(.560,.730),(.574,.660)],3.0,3.2,26,11,7,1),
 # thigh: the biceps over the half-tendinous one from the point of the buttock down, its front edge, the edge of the thigh before the flank
 ('biceps femoris','side',[(-.852,1.415),(-.852,1.310),(-.842,1.210),(-.802,1.105),(-.742,1.005),(-.690,.920)],4.8,4.2,21,21,14,1),
 ('biceps femoris, two bellies','side',[(-.740,1.260),(-.715,1.165),(-.660,1.070),(-.602,.995)],2.4,1.4,54,22,16,1),
 ('front of the biceps','side',[(-.618,1.345),(-.600,1.235),(-.572,1.130),(-.548,1.050)],3.4,2.2,60,24,16,-1),
 ('front of the thigh','side',[(-.432,1.400),(-.442,1.315),(-.458,1.215),(-.476,1.120)],7.0,6.0,50,26,13,-1),
 # gaskin
 ('long extensor','side',[(-.640,.905),(-.690,.810),(-.742,.715),(-.784,.640)],3.0,4.4,26,9,5,1),
 # the face: ONE crest, that comes out under the eye, is firm below and ends blunt over the corner of the mouth, and the front of the chewing muscle
 ('crest of the face','side',[(1.176,1.872),(1.206,1.828),(1.236,1.772),(1.264,1.718),(1.288,1.672),(1.302,1.644)],6.0,1.3,18,11,7.5,1),
 ('chewing muscle','side',[(1.272,1.674),(1.251,1.642),(1.233,1.602),(1.224,1.572)],2.6,1.8,30,12,8,-1),
 ('calf','side',[(-.768,.900),(-.800,.810),(-.822,.735),(-.850,.665),(-.884,.612)],2.6,8.0,16,13,6,-1),
]
# Folds and cords: the skin from the stifle to the flank, the cord of the hock, the ligaments under the knee-cap. Height and half width.
RIDGES=[
 ('flank fold','side',[(-.486,1.040),(-.446,1.105),(-.402,1.165),(-.352,1.215)],7.0,4.0,19,14),
 ('hamstring','side',[(-.856,.790),(-.866,.710),(-.888,.650),(-.912,.600)],3.4,3.8,9,8),
 ('vein of the forearm','front',[(-.128,1.030),(-.131,.950),(-.136,.870),(-.133,.790),(-.142,.710)],2.4,.8,4.5,5),
 ('knee-cap, outer','side',[(-.520,1.000),(-.545,.940),(-.572,.885)],2.4,1.6,9,8),
]
# Middle ahead and up, seen from, half axes ahead, up and out, height in millimetres.
SWELLS=[
 # the point of the shoulder, and the hollow behind and under it
 ((.772,1.262),'side',(.036,.040,.060),6.5),((.712,1.262),'side',(.030,.042,.060),-3.0),((.735,1.160),'side',(.040,.040,.060),-3.5),
 # the long head of the triceps is a round belly that ends in the point of the elbow
 ((.455,1.200),'side',(.050,.085,.080),4.5),((.446,1.046),'side',(.024,.026,.050),8.5),((.500,1.052),'side',(.026,.024,.050),-3.5),
 # forearm: the belly of the extensor stands out below the elbow, and all of it draws in to sinews above the knee
 ((.634,.950),'side',(.030,.070,.060),4.5),((.655,.950),'side',(.030,.080,.060),3.0),((.430,.945),'side',(.040,.055,.070),3.0),
 ((.640,.700),'side',(.050,.065,.070),-5.0),((.505,.715),'side',(.040,.090,.070),-10.0),((.590,.690),'side',(.040,.060,.050),-4.5),((.590,.690),'in',(.045,.060,.040),-4.5),
 # the knee is flat and broad, with a bone on either side and one that stands off behind
 ((.602,.606),'side',(.026,.022,.030),3.6),((.602,.606),'in',(.028,.022,.025),3.4),((.540,.545),'side',(.022,.026,.030),5.5),((.612,.545),'side',(.026,.020,.022),-1.6),((.672,.570),'side',(.022,.040,.045),-2.6),
 # hollow of the flank before the point of the hip, the hip itself, the knee-cap, the hollow under it
 ((-.376,1.405),'side',(.050,.085,.080),-14.0),((-.436,1.492),'side',(.034,.034,.060),5.0),((-.392,1.300),'side',(.040,.070,.080),-6.0),
 ((-.500,1.045),'side',(.034,.036,.050),6.0),((-.528,.955),'side',(.026,.026,.040),-4.0),((-.885,1.392),'side',(.034,.036,.060),5.5),
 # the hollow before the cord of the hock, and its sharp point
 ((-.838,.668),'side',(.026,.052,.040),-8.0),((-.846,.665),'in',(.026,.052,.036),-7.0),((-.926,.572),'side',(.018,.022,.040),4.6),((-.905,.690),'side',(.020,.060,.050),-3.5),((-.800,.560),'side',(.030,.030,.040),2.5),
]
# Drawn by hand and seen as invented: shoulder, forearm and thigh have the forms of living horses now (photo.py), and only the
# bones and the few edges that change the outline stay in the mesh.
GONE={'deltoid','triceps, outer head','blade','neck to arm','radial extensor','common extensor','outer flexor','biceps femoris','biceps femoris, two bellies','front of the biceps','long extensor','vein of the forearm',
 # traced from the mean of eleven horses instead (mean.py)
 'elbow, under the triceps','triceps, back'}
EDGES=[q for q in EDGES if q[0] not in GONE];RIDGES=[q for q in RIDGES if q[0] not in GONE]
def curve(pts,step=.002):
    p=np.asarray(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(p)-2):
        a,b,c,d=p[i-1:i+3];t=np.linspace(0,1,40,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o=np.vstack(o+[p[-2:-1]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];u=np.linspace(0,s[-1],max(8,int(s[-1]/step)));return np.stack([np.interp(u,s,o[:,k]) for k in (0,1)],1),u/s[-1]
def wander(x,seed,scale):
    r=np.random.default_rng(seed);o=0
    for _ in range(5):k=r.normal(size=x.shape[1]);k*=scale*r.uniform(.6,1.7)/np.linalg.norm(k);o=o+np.sin(x@k+r.random()*6.3)
    return o/2.24
def free(X):
    """Nothing where saddle, pad and girth lie, and nothing under the boots."""
    x,y=X[:,0],X[:,1]
    return np.maximum(np.maximum(ease(.385,.430,x),ease(-.335,-.385,x)),ease(1.0,.95,y)*ease(.40,.44,x))*ease(.485,.530,y)
class Relief:
    def __init__(s,b):
        import trimesh
        h=b.half;s.p=b.p[:h];s.n=unit(b.n[:h]);s.f=b.left;s.ray=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(s.p,s.f,process=False))
    def lay(s,l,eye):
        """Where a line lies on the skin that this eye sees, and how the skin faces there."""
        k=len(l);one=np.ones(k)
        if eye=='side':o,d=np.c_[l,-2*one],(0,0,1.)
        elif eye=='in':o,d=np.c_[l,-.004*one],(0,0,-1.)  # only below the breast, or it starts inside of it
        elif eye=='front':o,d=np.c_[3*one,l[:,1],l[:,0]],(-1.,0,0)
        else:o,d=np.c_[-3*one,l[:,1],l[:,0]],(1.,0,0)
        at,ray,tri=s.ray.intersects_location(o,np.tile(d,(k,1)),multiple_hits=False);P=np.full((k,3),np.nan);P[ray]=at;N=np.full((k,3),np.nan)
        q=s.f[tri];N[ray]=unit(s.n[q].mean(1))
        # Past the outline: the point of the skin that comes nearest to it.
        if not len(ray):
            c=(0,1) if eye in ('side','in') else (2,1);j=np.argmin(((s.p[:,c]-l[0])**2).sum(1)+(0 if eye!='side' else 1e-3*(s.p[:,2]+.17)**2));return s.p[[j]],s.n[[j]]
        good=np.where(np.isfinite(P[:,0]))[0]
        for A in (P,N):
            for c in range(3):A[:,c]=np.interp(np.arange(k),good,A[good,c])
        return P,unit(N)
    def __call__(s,X,N,mesh,edges=None,much=None):
        """Height in metres, slope as a vector, and how hollow it is, at places of the left half. mesh: as soft as its points need it.
        edges: these alone instead of the lists above (mean.py), much: how strong each is along its line."""
        from scipy.spatial import cKDTree
        tree=cKDTree(X);H=np.zeros(len(X));G=np.zeros_like(X);K=np.zeros(len(X));out=ease(-.15,.30,-N[:,2])
        for i,q in enumerate(EDGES+RIDGES if edges is None else edges):
            name,eye,line=q[:3];l,u=curve(line);l=l+.0045*np.stack([wander(l,400+i,30.),wander(l,460+i,30.)],1);P,Q=s.lay(l,eye);e=unit(np.gradient(P,axis=0));way=unit(np.cross(e,Q))
            if len(q)==9:
                up,down,wide,groove,firm,side=[v*1e-3 for v in q[3:8]]+[q[8]]
                # A line that runs back and not down has its upper side on top at 9 and its lower one at -9.
                side=np.sign(side)
            else:up,down,wide,groove=[v*1e-3 for v in q[3:7]];firm=0;side=1
            reach=2.4*wide+.02;near=np.unique(np.concatenate(tree.query_ball_point(P[::4],reach))).astype(int)
            if not len(near):continue
            x=X[near];_,j=cKDTree(P).query(x);r=x-P[j];w=way[j]*side;a=(r*w).sum(1);t=u[j]
            # Not through the leg to its other side, and nothing past the ends.
            facing=ease(-.10,.45,(N[near]*Q[j]).sum(1));lift=np.abs((r*Q[j]).sum(1));past=np.sqrt(np.maximum(0,(r*r).sum(1)-a*a-lift*lift))
            fade=ease(0,.30,t)*ease(1,.68,t)*np.exp(-(past/.012)**2)*np.exp(-(lift/.035)**2)*facing*(much(name,l)[j] if much else np.clip(1+.55*wander(np.c_[l[j],t],510+i,16.),.25,1.6))
            if firm:
                coarse=np.where(x[:,0]>1.1,.0085,.019) if mesh else 0;n=np.hypot(firm,coarse);g=np.hypot(groove,coarse*1.1);d=down*groove/g
                m=np.maximum(a,0);th=np.tanh(1.6*a/n);step=.5*(1+th);bell=np.exp(-(m/wide)**2);dip=np.exp(-((a+.9*n)/g)**2)
                h=up*bell*step-d*dip;dh=up*(bell*.8/n*(1-th*th)-2*m/wide**2*bell*step)+2*d*(a+.9*n)/g**2*dip;hollow=dip*min(1,down/.0045)-.30*step*bell*min(1,up/.004)
            else:
                g=np.hypot(groove,.012) if mesh else groove;bell=np.exp(-(a/wide)**2);z=np.exp(-((np.abs(a)-1.7*wide)/g)**2)
                down=down*groove/g;h=up*bell-down*z;dh=-2*a/wide**2*up*bell+2*down*(np.abs(a)-1.7*wide)*np.sign(a)/g**2*z;hollow=.6*z-.35*bell
            H[near]+=h*fade;G[near]+=(dh*fade)[:,None]*w;K[near]+=hollow*fade
        for (cx,cy),eye,r,h in SWELLS if edges is None else ():
            P,Q=s.lay(np.array([[cx,cy]]),eye);r=np.array(r);d=(X-P[0])/r;g=h*1e-3*np.exp(-(d*d).sum(1))*ease(-.25,.35,(N*Q[0]).sum(1));H+=g;G+=-2*g[:,None]*d/r;K+=-g/.009*.6
        m=free(X);G-=N*(G*N).sum(1)[:,None];return H*m,G*m[:,None],np.clip(K*m,-1,1.2)
# Where the sculpt has rows of even pleats like cloth: the root of the neck before the withers and the front of the breast. Middle, half axes, how much is taken off.
PLEATS=[((.620,1.660),(.240,.190),1.),((.800,1.090),(.110,.150),.9),((.700,1.450),(.120,.120),.7),((.930,1.640),(.080,.230),.5)]
# The same with more patience: the shoulder of the sculpt was hung with folds two fingers wide.
DRAPED=[((.600,1.370),(.300,.300),1.)]
def smooth(p,f,n):
    """The pleats go and the round forms stay: what is smaller than three centimetres is evened out, and the size is kept."""
    import scipy.sparse as sp
    key,of=np.unique(np.round(p,6),axis=0,return_inverse=True);of=of.ravel();q=key.copy();F=of[f];i=F[:,[0,1,2,1,2,0]].ravel();j=F[:,[1,2,0,0,1,2]].ravel();A=sp.csr_matrix((np.ones(len(i)),(i,j)),(len(q),)*2);A.data[:]=1;W=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    some=np.asarray(A.sum(1)).ravel()[:,None]>0;mid=np.abs(q[:,2])<1e-6;at=free(q)*(np.abs(q[:,2])<.30);start=q.copy();wide=np.median(np.linalg.norm(q[i]-q[j],axis=1))
    for where,rounds in ((PLEATS,40),(DRAPED,120)):
        m=np.max([k*ease(1,.45,np.hypot((start[:,0]-c[0])/r[0],(start[:,1]-c[1])/r[1])) for c,r,k in where],0)*at
        for _ in range(int(rounds*min(1,(.0135/wide)**2))):  # the coarse body needs fewer: a step there reaches further
            for l in (.55,-.565):d=np.where(some,W@q-q,0);d[mid,2]=0;q=q+(l*m)[:,None]*d
    return q[of]
def normals(q,f,of,n):
    a,b,c=(q[f[:,k]] for k in range(3));w=np.cross(b-a,c-a);o=np.zeros((n,3))
    for k in range(3):np.add.at(o,of[f[:,k]],w)
    return unit(o)[of]
def shaped(b,R,p,n,f):
    """New places and normals for points of either half, on whatever mesh they lie."""
    key,of=np.unique(np.round(p,6),axis=0,return_inverse=True);of=of.ravel();q=smooth(p,f,n);n0=normals(p,f,of,len(key));lean=normals(q,f,of,len(key))-n0
    flip=np.where(p[:,2]>0,-1.,1.)[:,None]*[0,0,1]+[1,1,0];h,g,_=R(p*flip,n0*flip,True);h2,g2,_=mean.Mean(R)(p*flip,n0*flip,True);h,g=h+h2,g+g2;mid=np.abs(p[:,2])<1e-6
    q=q+n0*h[:,None];q[mid,2]=0
    # Between the buttocks left and right lie a millimetre apart and hang on two legs. Neither comes over to the other.
    keep=np.minimum(np.abs(p[:,2]),4e-4);q[:,2]=np.where(q[:,2]*np.sign(p[:,2])<keep,np.sign(p[:,2])*keep,q[:,2]);m=n+lean-g*flip;m[mid,2]*=0;return q,unit(m)
def sewn(p,n,f):
    """The hind legs and the trunk of the sculpt meet a hand above the gaskin in two rims that lie on each other but lean
    up to sixteen degrees apart: a torn line across both legs in every light. Round it the skin leans as its triangles do."""
    from scipy.spatial import cKDTree
    import scipy.sparse as sp
    from scipy.sparse.csgraph import connected_components
    key,of=np.unique(np.round(p,6),axis=0,return_inverse=True);of=of.ravel();E=np.sort(of[f][:,[0,1,1,2,2,0]].reshape(-1,2),1);e,k=np.unique(E,axis=0,return_counts=True);rim=np.unique(e[k==1]);rim=rim[(key[rim,0]<-.3)&(np.abs(key[rim,1]-.86)<.10)]
    if not len(rim):return n
    t=cKDTree(key[rim]);pr=rim[t.query_pairs(5e-4,output_type='ndarray')];_,one=connected_components(sp.csr_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),(len(key),)*2),False);g=normals(p,f,one[of],one.max()+1)
    far=t.query(p)[0];w=ease(.040,.004,far)[:,None];return unit(n*(1-w)+g*w)
def main(src,out,b,R):
    raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=bytearray(raw[28+size:])
    if doc.get('extras',{}).get('flesh'):raise SystemExit('This body has its muscles already. Take the one before it out of git.')
    q=doc['meshes'][0]['primitives'][0];at=q['attributes']
    def view(i,kind,c):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];assert not v.get('byteStride') or v['byteStride']==c*np.dtype(kind).itemsize;return a,np.ndarray((a['count'],c),kind,data,v.get('byteOffset',0)+a.get('byteOffset',0))
    of_=lambda k:{5126:'<f4',5122:'<i2'}[doc['accessors'][at[k]]['componentType']]
    pa,P=view(at['POSITION'],'<f4',3);_,N=view(at['NORMAL'],of_('NORMAL'),3);_,T=view(at['TANGENT'],of_('TANGENT'),4);_,I=view(q['indices'],{5125:'<u4',5123:'<u2'}[doc['accessors'][q['indices']]['componentType']],1)
    p=P.astype(float);n=unit(N.astype(float));new,M=shaped(b,R,p,n,I.astype(np.int64).reshape(-1,3));M=sewn(new,M,I.astype(np.int64).reshape(-1,3));on=(np.linalg.norm(new-p,axis=1)>1e-6)|(np.abs(M-n).max(1)>1e-3)
    t=unit(T[:,:3].astype(float));t=unit(t-M*(t*M).sum(1)[:,None]);P[on]=new[on];N[on]=np.round(M[on]*32767) if N.dtype.kind=='i' else M[on];T[on,:3]=np.round(t[on]*32767) if T.dtype.kind=='i' else t[on]
    pa['min'],pa['max']=P.min(0).tolist(),P.max(0).tolist();doc.setdefault('extras',{})['flesh']=1
    print(os.path.basename(out),'points moved',int(on.sum()),'at most',round(1e3*np.linalg.norm(new-p,axis=1).max(),1),'mm')
    j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(data))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(data),0x4E4942)+bytes(data))
if __name__=='__main__':
    a=sys.argv[1:];b=bound.load(a[0]);R=Relief(b);main(a[0],a[1],b,R)
    if len(a)>3:main(a[2],a[3],b,R)

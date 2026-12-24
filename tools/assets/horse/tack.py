"""python3 tack.py WORK OUT
Fit bridle, breastplate, girth, saddle, cloth, boots and shoes to the body in
its bind pose. Straps settle on the surface like leather under tension and take
their joint weights from the skin beneath. Metres, +X to the nose."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fitting import *
def buckle(x,n,t,b,width,only=None,w=None,scale=1.):
    """Square frame, tongue and keeper on a strap at x."""
    h=width/2+.0028;l=.0085*scale;o=x+n*.0056;c=[o+b*h+t*l,o-b*h+t*l,o-b*h-t*l,o+b*h-t*l];pts=[]
    for i in range(4):
        A,B=c[i],c[(i+1)%4];pts+=[A+(B-A)*k for k in (.12,.3,.5,.7,.88)]
    ww=weights(x[None],only)[0] if w is None else w;tube(pts,.00145,'metal',True,7,ww,step=.003);tube([o+t*l*.9,o+n*.0012,o-t*l*1.05],.0011,'metal',False,6,ww,step=.003)
    keep=[];h2=width/2+.0008
    for k in (-1,-.5,0,.5,1):keep.append(x+b*h2*k+n*.0052+t*(-l-.012))
    return keep
def loop_(x,n,t,b,width,off,only=None,mat='leather'):
    """Keeper: a short band across the strap."""
    a=x+t*off;h=width/2+.0006;pts=np.array([a-b*h+n*.0004,a-b*h+n*.0046,a-b*h*.9+n*.0058,a+n*.0060,a+b*h*.9+n*.0058,a+b*h+n*.0046,a+b*h+n*.0004]);pr=[];w=weights(x[None],only)[0]
    for i,k in enumerate(pts):
        out_=unit(k-(a+n*.002));pr.append([k-t*.0042,k-t*.0042+out_*.0012,k+t*.0042+out_*.0012,k+t*.0042])
    pr=np.array(pr);g=grid(len(pts),4);q_=pr.reshape(-1,3)
    if np.cross(pr[3,1]-pr[3,2],pr[4,1]-pr[3,1])@n>0:g=g[:,::-1]
    add(mat,q_,g,np.tile([0,0.],(len(q_),1)),np.tile([.04,0,1,.45],(len(q_),1)),np.repeat(w[None],len(q_),0))
    add(mat,q_,g[:,::-1],np.tile([0,0.],(len(q_),1)),np.tile([.04,0,.4,.45],(len(q_),1)),np.repeat(w[None],len(q_),0))
def at(res,s):
    x,n,t,b=res;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];i=int(np.searchsorted(L,s*L[-1]));i=min(i,len(x)-1);return x[i],n[i],t[i],b[i]
def mirror(pts):
    """Left points ending on the centre line, continued to the right."""
    a=np.array(pts,float);return np.vstack([a,a[-2::-1]*M])

# ---- bridle
MOUTH=np.array(fit['mouth']);RING=np.array([1.306,1.512,-.066]);RING,RN,_=(v[0] for v in near(RING[None]));RING=RING+RN*.0085
def bridle():
    # crownpiece and cheeks in one line, ring to ring over the poll
    side=[RING+[-.002,.036,.002],[1.292,1.60,-.075],[1.262,1.70,-.095],[1.226,1.80,-.125],[1.186,1.89,-.133],[1.142,1.965,-.125],[1.105,2.025,-.10],[1.082,2.068,-.06],[1.073,2.088,0]]
    c=strap(mirror(side),.0165,.0034,.0012,only=HEAD,taper=lambda t:1+.75*ease(.34,.42,np.minimum(t,1-t)))
    piece('halter',0)
    n=strap(mirror([[1.275,1.672,-.085],[1.238,1.76,-.115],[1.198,1.86,-.135],[1.157,1.94,-.13],[1.118,2.005,-.108],[1.092,2.055,-.065],[1.083,2.078,0]]),.0125,.003,.0044,only=HEAD,shade=.46)
    piece('',0)
    b=strap(mirror([[1.128,1.985,-.118],[1.160,1.998,-.122],[1.205,2.000,-.108],[1.243,1.990,-.065],[1.262,1.985,0]]),.021,.004,.0016,only=HEAD,pad=.0045,taper=lambda t:1+.12*np.sin(np.pi*t))
    strap(mirror([[1.112,1.985,-.121],[1.121,1.982,-.122],[1.132,1.984,-.121]])[:3],.03,.004,.005,only=HEAD,step=.004)
    t=strap(mirror([[1.112,2.008,-.112],[1.082,1.950,-.118],[1.045,1.875,-.112],[1.020,1.805,-.092],[1.012,1.755,-.055],[1.010,1.742,0]]),.0125,.003,.004,only=HEAD,stitch=.6)
    piece('cavesson',0)
    z=strap(mirror([[1.214,1.612,0],[1.222,1.618,-.04],[1.245,1.632,-.070],[1.290,1.655,-.074],[1.340,1.680,-.056],[1.366,1.694,-.028],[1.372,1.698,0]])[:-1],.031,.0045,.0014,only=HEAD,pad=.005,closed=True,stitch=1)
    piece('flash',0)
    fl=strap(mirror([[1.371,1.694,0],[1.362,1.668,-.034],[1.342,1.628,-.057],[1.318,1.580,-.062],[1.295,1.535,-.055],[1.279,1.508,-.032],[1.272,1.499,0]])[:-1],.0125,.003,.0052,only=HEAD,closed=True,stitch=.6)
    strap(mirror([[1.376,1.716,-.008],[1.3765,1.700,-.008],[1.368,1.680,-.008]])[:3],.016,.003,.0088,only=HEAD,step=.004,stitch=0)
    for res,s,w in ((c,.205,.0165),(c,.795,.0165),(n,.235,.0125),(n,.765,.0125),(t,.18,.0125)):
        piece('halter' if res is n else '',0)
        x,nn,tt,bb=at(res,s);tt=tt if x[2]<0 else -tt
        if res is n or res is t:x=x+nn*.0002
        buckle(x,nn,tt,bb,w,HEAD);loop_(x,nn,tt,bb,w,-.017,HEAD);loop_(x,nn,tt,bb,w,-.03,HEAD)
    piece('cavesson',0);x,nn,tt,bb=at(z,.04);buckle(x+nn*.004,nn,tt,bb,.022,HEAD)
    piece('flash',0);x,nn,tt,bb=at(fl,.70);buckle(x,nn,tt,bb,.0125,HEAD);loop_(x,nn,tt,bb,.0125,-.018,HEAD);piece('',0)
    return b
BROW=bridle()
def bit():
    w=weights(RING[None],HEAD)[0];ax=unit(RN*[.6,.2,1])
    ring(RING,ax,.0355,.0033,w=w,n=48)
    # the hollow mouthpiece passes the corner of the lips
    a=RING+ax*.001;e=np.array([1.332,1.512,0.]);tube([a+[-.001,0,-.004],a+[.001,0,.006],a+[.006,0,.022],e+[0,0,-.02],e],.0068,'metal',False,12,w,step=.004)
    tube([a+[-.001,0,-.0075],a+[0,0,.0075]],.0092,'metal',False,14,w,step=.003)
    # cheek and rein billets folded round the ring
both(bit)
# ---- breastplate, carried by the skin of the shoulder as it slides
piece('breast',1)
c0,n0,_=near(np.array([[.86,1.212,0]]));RING=weights(c0)[0]
def breast():
    s=strap([[.335,1.588,-.165],[.42,1.545,-.205],[.53,1.475,-.215],[.64,1.395,-.20],[.735,1.315,-.15],[.80,1.250,-.075],[.824,1.220,-.014]],.026,.0042,.0028,pad=.002,step=.008,held=(RING,1))
    x,n,t,b=at(s,.2);buckle(x,n,t,b,.026,scale=1.2);loop_(x,n,t,b,.026,-.021)
    x,n,t,b=at(s,0);ring(x+n*.004-t*.012,n,.013,.0024)
both(breast)
WB=None
ring(c0[0]+n0[0]*.0072,n0[0],.0195,.0031,w=RING)
s=strap([[.835,1.196,0],[.812,1.10,0],[.775,1.01,0],[.70,.93,0],[.60,.888,0],[.50,.872,0],[.41,.868,0]],.027,.0042,.0028,only=WB,step=.009,held=(RING,0));x,n,t,b=at(s,.12);buckle(x,n,t,b,.027,WB,scale=1.2);loop_(x,n,t,b,.027,.021,WB)
strap(mirror([[.400,1.545,-.205],[.418,1.62,-.13],[.428,1.67,-.06],[.430,1.688,0]]),.018,.0036,.0024,step=.008)
# ---- running martingale: a strap round the neck and one to the girth. The
# fork that carries the reins hangs from the ring and is drawn in the game,
# because its rings slide. The ring therefore belongs to the trunk alone.
piece('martingale')
c1,n1,_=near(np.array([[.850,1.262,0]]));RING=weights(c1,['Spine'])[0]
s=strap(mirror([[.452,1.712,0],[.462,1.690,-.052],[.505,1.605,-.128],[.585,1.500,-.170],[.690,1.395,-.168],[.785,1.310,-.115],[.838,1.268,-.045],[.850,1.258,0]])[:-1],.021,.0040,.0024,closed=True,step=.008)
x,n,t,b=at(s,.22);buckle(x,n,t,b,.021);loop_(x,n,t,b,.021,-.020)
ring(c1[0]+n1[0]*.0105,n1[0],.0165,.0028,w=RING)
s=strap([[.846,1.236,0],[.822,1.13,0],[.782,1.03,0],[.70,.935,0],[.60,.888,0],[.50,.872,0],[.41,.868,0]],.024,.0042,.0028,only=WB,step=.009,held=(RING,0));x,n,t,b=at(s,.14);buckle(x,n,t,b,.024,WB,scale=1.1);loop_(x,n,t,b,.024,.020,WB)
print('fork',np.round(c1[0]+n1[0]*.0105,4).tolist())
piece('',0)
# ---- girth with a stud guard
G=['Spine','LRibs','RRibs']
g=mirror([[.300,1.225,-.335],[.315,1.12,-.312],[.335,1.03,-.258],[.348,.955,-.185],[.354,.905,-.095],[.355,.888,0]])
strap(g,.088,.007,.001,only=G,pad=.006,step=.010,taut=60)
strap(mirror([[.36,.955,-.185],[.375,.905,-.095],[.378,.888,0]]),.19,.0055,.0165,only=G,step=.010,taut=60,taper=lambda t:.52+.48*np.sin(np.pi*t)**.6,shade=.48)
for s_ in (0,1):
    x,n,t,b=at(strap(mirror([[.300,1.29,-.345],[.303,1.225,-.335]])[:2] if s_==0 else [[.300,1.29,.345],[.303,1.225,.335]],.001,.001,only=G),1.)
    for o in (-.022,.022):
        w_=[[.300+o,1.40,-.345],[.300+o,1.31,-.346],[.302+o,1.215,-.334]];w_=np.array(w_)*(M if s_ else 1);r=strap(w_,.024,.004,.009,only=G,step=.012);y=at(r,.82);buckle(*y,.024,G,scale=1.25)
# ---- body chart: station x and length of the side below the spine
XS=np.linspace(-.46,.60,107);TH=np.radians(np.linspace(0,150,241))
rm=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(P,F,process=False))
def chart():
    cy=np.interp(XS,[-.46,.1,.45,.6],[1.27,1.24,1.30,1.34]);o=np.stack(np.broadcast_arrays(XS[:,None],cy[:,None]+np.cos(TH)[None],-np.sin(TH)[None]),-1).reshape(-1,3).copy();dr=-np.stack(np.broadcast_arrays(np.zeros((len(XS),1)),np.cos(TH)[None],-np.sin(TH)[None]),-1).reshape(-1,3);o[:,2]-=1e-5
    loc,ray,_=rm.intersects_location(o,dr,multiple_hits=False);X=np.full((len(XS)*len(TH),3),np.nan);X[ray]=loc;X=X.reshape(len(XS),len(TH),3)
    for i in range(len(XS)):
        for k in (1,2):
            v=X[i,:,k];g=~np.isnan(v);X[i,:,k]=np.interp(TH,TH[g],v[g])
        X[i,:,0]=XS[i]
    X[...,1:]=gaussian_filter(X[...,1:],(2.0,2.5,0),mode='nearest');X[:,0,2]=0
    s=np.concatenate([np.zeros((len(XS),1)),np.cumsum(np.linalg.norm(np.diff(X,axis=1),axis=2),1)],1);A=np.linspace(0,.80,161);Y=np.stack([np.stack([np.interp(A,s[i],X[i,:,k]) for k in range(3)],1) for i in range(len(XS))])
    du=np.gradient(Y,XS,axis=0);dv=np.gradient(Y,A,axis=1);n=unit(np.cross(du,dv));n*=np.sign((n*(Y-np.array([0,1.2,0])*[0,1,0]-Y*[1,0,0])).sum(-1,keepdims=True));return A,Y,n
A,CY,CN=chart()
def on(x,a):
    g_=np.where(a<0,-1.,1.)[:,None];a=abs(a);i=np.clip((x-XS[0])/(XS[1]-XS[0]),0,len(XS)-1.001);j=np.clip(a/(A[1]-A[0]),0,len(A)-1.001);I,Jj=i.astype(int),j.astype(int);u,v=(i-I)[:,None],(j-Jj)[:,None];g=lambda T:(T[I,Jj]*(1-u)*(1-v)+T[I+1,Jj]*u*(1-v)+T[I,Jj+1]*(1-u)*v+T[I+1,Jj+1]*u*v);S_=np.where([True,True,False],1.,g_);return g(CY)*S_,unit(g(CN))*S_
def inside(e,c):
    r=np.zeros(len(c),bool)
    for a,b in zip(e,np.roll(e,1,0)):r^=((a[1]>c[:,1])!=(b[1]>c[:,1]))&(c[:,0]<(b[0]-a[0])*(c[:,1]-a[1])/(b[1]-a[1]+1e-15)+a[0])
    return r
def rimward(e,c):
    a,b=e[None],np.roll(e,-1,0)[None];ab=b-a;t=np.clip(((c[:,None]-a)*ab).sum(-1)/np.maximum((ab*ab).sum(-1),1e-15),0,1);return np.linalg.norm(c[:,None]-a-ab*t[...,None],axis=-1).min(1)
def sheet(outline,lift,thick,mat,step=.012,only=G,stitch=1.,bead=0.,beadmat=None,uvf=None,shade=.5,wall=None,round_=6):
    """A panel cut from the outline in chart coordinates and laid at lift(x,a,d) above the skin."""
    o=np.asarray(outline,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([o,o[:1]]),axis=0),axis=1))];n=int(L[-1]/step);u=np.linspace(0,L[-1],n,endpoint=False);oo=np.vstack([o,o[:1]]);e=np.stack([np.interp(u,L,oo[:,k]) for k in (0,1)],1)
    e=gaussian_filter1d(e,round_*.006/step,axis=0,mode='wrap');lo,hi=e.min(0),e.max(0);gx,gy=np.meshgrid(np.arange(lo[0],hi[0],step),np.arange(lo[1],hi[1],step*.87));gx[::2]+=step/2;c=np.stack([gx.ravel(),gy.ravel()],1)
    c=c[inside(e,c)];in_=rimward(e,c);c,in_=c[in_>step*.55],in_[in_>step*.55];q2=np.vstack([e,c]);D=np.r_[np.zeros(len(e)),in_];tri=Delaunay(q2).simplices;k=inside(e,q2[tri].mean(1));tri=tri[k]
    y,nn=on(q2[:,0],q2[:,1]);h=lift(q2[:,0],q2[:,1],D) if callable(lift) else np.full(len(q2),lift);top=y+nn*(h+thick)[:,None]
    fn=np.cross(top[tri[:,1]]-top[tri[:,0]],top[tri[:,2]]-top[tri[:,0]]);flip=(fn*nn[tri[:,0]]).sum(1)<0;tri[flip]=tri[flip][:,::-1]
    uv=q2 if uvf is None else uvf(q2,top,D);col=np.stack([np.clip(D/.1,0,1),np.full(len(D),stitch),np.ones(len(D)),np.full(len(D),shade)],1);w=weights(y,only);add(mat,top,tri,uv,col,w)
    ne=len(e);floor=np.full(ne,.0004) if wall is None else np.maximum(.0004,h[:ne]-wall);low=y[:ne]+nn[:ne]*floor[:,None];v=np.vstack([top[:ne],low]);i=np.arange(ne);j=(i+1)%ne;t2=np.vstack([np.c_[i,j,j+ne],np.c_[i,j+ne,i+ne]]);fn=np.cross(v[t2[:,1]]-v[t2[:,0]],v[t2[:,2]]-v[t2[:,0]])
    # outward is away from the interior of the panel
    ins=c[cKDTree(c).query(e)[1]] if len(c) else e.mean(0)[None].repeat(ne,0);iy,_n=on(ins[:,0],ins[:,1]);away=y[:ne]-iy
    if ((fn[:ne]*away).sum(1)).mean()<0:t2=t2[:,::-1]
    add(mat,v,t2,np.vstack([uv[:ne],uv[:ne]]),np.vstack([col[:ne]*[1,0,1,1],col[:ne]*[1,0,.55,1]]),np.vstack([w[:ne]]*2))
    if bead:
        pts=top[:ne]-nn[:ne]*thick*.35;tube(pts,bead,beadmat or mat,True,7,None,only,smooth_=False,shade=shade)
    return top,nn,q2
# ---- saddle cloth
def lerp(x,a,b):return np.interp(x,a,b)
def full(o):
    o=np.asarray(o,float);r=o[::-1]*[1,-1];return np.vstack([o,r[1:-1] if o[0,1]==0 else r])
WITH=np.array([[.495,.0],[.500,.10],[.475,.22],[.452,.34],[.430,.45],[.385,.600],[.300,.632],[.10,.640],[-.10,.638],[-.255,.622],[-.318,.565],[-.338,.40],[-.346,.22],[-.340,.08],[-.336,0]])
def cloth():
    lift=lambda x,a,d:.0045+.004*ease(0,.02,d)+.006*np.exp(-((a)/.05)**2)
    sheet(full(WITH),lift,.004,'cloth',.0125,stitch=0,bead=.0028,beadmat='rope',round_=5)
cloth()
# ---- fleece half pad, showing as a roll round the saddle
def fleece():
    o=full([[.400,0],[.402,.12],[.392,.200],[.340,.262],[.24,.285],[.06,.285],[-.13,.268],[-.235,.225],[-.272,.12],[-.268,0]])
    sheet(o,lambda x,a,d:.009+.021*np.exp(-((d-.013)/.0125)**2)*np.maximum(ease(.10,.01,x),ease(.14,.08,abs(a))),.004,'fleece',.0095,stitch=0,round_=6)
fleece()
# ---- saddle
SX=np.linspace(-.246,.292,58)
def frame():
    x=SX;yc=np.interp(x,[-.246,-.225,-.19,-.14,-.08,-.02,.05,.12,.19,.24,.275,.292],[1.712,1.7185,1.7095,1.6875,1.6655,1.6545,1.6530,1.6620,1.6830,1.7010,1.7070,1.7030]);hw=np.interp(x,[-.246,-.225,-.18,-.12,-.05,.03,.10,.16,.22,.265,.292],[.096,.130,.158,.172,.164,.130,.098,.084,.084,.086,.068]);drop=np.interp(x,[-.246,-.2,-.1,0,.1,.2,.292],[.018,.024,.036,.054,.072,.078,.066]);return gaussian_filter1d(yc,1.6),gaussian_filter1d(hw,1.6),drop
YC,HW,DROP=frame()
# where the rim sits in the chart: length below the spine and height off the skin
def seat_rim():
    r=np.stack([SX,YC-DROP,-HW],1);a=np.linspace(.01,.3,146);o=[]
    for v in r:
        y,n=on(np.full(len(a),v[0]),a);w=v-y;h=(w*n).sum(1);e=np.linalg.norm(w-n*h[:,None],axis=1);k=e.argmin();o.append((a[k],h[k]))
    return gaussian_filter1d(np.array(o),2,axis=0)
RIM=seat_rim();rim_a=lambda x:np.interp(x,SX,RIM[:,0]);rim_h=lambda x:np.interp(x,SX,RIM[:,1])
print('rim',RIM[::8].round(3).tolist())
def hang(x,a,low,under,run=.13):
    """Leave the rim of the seat and come to rest against the panel."""
    t=np.clip((a-rim_a(x))/run,0,1);k=(1-t)**2*(1+.6*t);return low+(np.maximum(rim_h(x)-under,low)-low)*k
def flaps():
    # sweat flap below and the forward-cut upper flap with its knee roll
    f0=[[.285,.110],[.350,.150],[.408,.215],[.436,.300],[.428,.375],[.392,.455],[.335,.535],[.262,.588],[.180,.585],[.115,.525],[.078,.42],[.052,.30],[.020,.19],[.0,.120]]
    sheet(np.array(f0)-[.009,.004],lambda x,a,d:hang(x,a,.0160,.016),.0045,'leather',.012,stitch=0,shade=.42)
    def lift(x,a,d):
        roll=np.exp(-((d-.034)/.0155)**2)*ease(.24,.34,x)*ease(.47,.38,a)*ease(.17,.23,a);return hang(x,a,.0215,.010)+.0135*roll
    sheet(f0,lift,.0042,'leather',.0095,stitch=1,bead=.0021,shade=.5)
    # skirt over the stirrup bar, sewn to the seat
    top=[[x,rim_a(x)-.004] for x in np.linspace(-.115,.272,14)];sk=top+[[.312,.150],[.303,.205],[.250,.248],[.165,.262],[.070,.250],[-.020,.222],[-.090,.196]]
    sheet(sk,lambda x,a,d:hang(x,a,.0285,.003,.12),.004,'leather',.0095,stitch=1,bead=.0021,shade=.52,round_=3)
    # flocked panel under the tree and behind the flap
    pn=[[.27,.035],[.285,.12],[.20,.235],[.10,.255],[.0,.250],[-.10,.236],[-.18,.205],[-.232,.150],[-.246,.090],[-.236,.038]]
    sheet(pn,lambda x,a,d:.014+np.interp(x,[-.25,-.1,.1,.3],[.048,.034,.022,.022])*np.sqrt(np.clip(d/.05,0,1)),.003,'leather',.0095,stitch=0,shade=.45)
both(flaps)
def seat():
    x=SX;yc,hw,drop=YC,HW,DROP;v=np.linspace(-1,1,41);V,XX=np.meshgrid(v,x);aV=abs(V)
    # Towards the back the rows turn into the round outline of the cantle.
    x0,back,W=-.120,.158,np.interp(-.120,x,hw);s=np.clip((x0-XX)/(x0-x[0]),0,1);end=s*np.radians(46);psi=end+(np.pi/2-end)*(1-aV**1.25)
    Z=hw[:,None]*np.sin(np.clip(aV,0,1)*np.pi/2*.92)/np.sin(np.pi/2*.92);k=s**1.6;tail=XX<x0
    X=np.where(tail,(1-k)*(x0-back*np.sin(end))+k*(x0-back*np.sin(psi)),XX);Z=np.where(tail,(1-k)*Z/hw[:,None]*W*np.cos(end)+k*W*np.cos(psi),Z);across=np.where(tail,Z/W,aV)
    Y=np.interp(X,np.r_[-.285,x[4:]],np.r_[1.7215,yc[4:]])-np.interp(X,x,drop)*across**2.3+(.009*np.exp(-((aV-.72)/.2)**2)*ease(.06,-.10,XX)-.005*np.exp(-(V/.16)**2)*ease(.10,-.02,XX))*(1-s**1.5);Z=Z*np.sign(V)
    X=X+.014*(1-aV**2)*ease(.25,.292,XX);S=np.stack([X,Y,Z],-1);nu,nv=S.shape[:2];q_=S.reshape(-1,3);g=grid(nu,nv)
    if np.cross(S[21,20]-S[20,20],S[20,21]-S[20,20])[1]<0:g=g[:,::-1]
    edge=np.minimum(np.minimum((1-aV)*hw[:,None],XX+.246),.292-XX);col=np.stack([np.clip(edge/.1,0,1),np.ones_like(XX),np.ones_like(XX),np.full_like(XX,.56)],-1).reshape(-1,4);w=np.zeros((1,len(JOINTS)));w[0,J['Spine']]=1
    add('leather',q_,g,np.stack([XX,Z],-1).reshape(-1,2),col,np.repeat(w,len(q_),0))
    rim=np.vstack([S[0,:-1],S[:-1,-1],S[-1,:0:-1],S[:0:-1,0]]);rim=gaussian_filter1d(rim,.8,axis=0,mode='wrap');tube(rim,.0027,'leather',True,8,w[0],smooth_=False,shade=.44)
    # the back of the cantle and the head of the tree, down to the panel
    ne=len(rim);aa=np.clip(np.abs(rim[:,2])*1.02,.0,.2);xx=np.clip(rim[:,0],-.232,.272);base,bn=on(xx,np.where(rim[:,2]<0,aa*.94,-aa*.94));lo=base+bn*np.interp(xx,[-.25,-.1,.1,.3],[.050,.036,.026,.024])[:,None];out=(np.roll(rim,-1,0)-np.roll(rim,1,0))[:,[2,1,0]]*[-1,0,1.];out=unit(out*np.sign((out*(rim-[.0,0,0])).sum(1))[:,None])
    # full and round behind, drawn in where the skirts hang
    rear=ease(-.05,-.15,rim[:,0])[:,None];lo=lo*(1-rear)+(lo+(rim-lo)*[.35,0,.10])*rear;T=np.linspace(0,1,10);vv=[]
    for t in T:
        vv.append(rim+(lo-rim)*t+rear*(out*.013*np.sin(np.pi*min(1,t*1.12))**.8-[0,.002*np.sin(np.pi*t),0])+(1-rear)*(np.array([.0,0,0])-rim)*[.10,0,.08]*np.sin(np.pi*t))
    vv=np.vstack(vv);m=len(T);i=np.arange(ne);j=(i+1)%ne;t2=np.vstack([np.c_[i+k*ne,j+k*ne,j+ne+k*ne] for k in range(m-1)]+[np.c_[i+k*ne,j+ne+k*ne,i+ne+k*ne] for k in range(m-1)]);fn=np.cross(vv[t2[:,1]]-vv[t2[:,0]],vv[t2[:,2]]-vv[t2[:,0]])
    if (fn[:ne]*(rim-rim.mean(0))*[1,0,1]).sum()<0:t2=t2[:,::-1]
    run=np.r_[0,np.cumsum(np.linalg.norm(np.diff(rim,axis=0),axis=1))];sky=np.repeat(np.interp(T,[0,.5,1],[1,.85,.45]),ne)
    add('leather',vv,t2,np.stack([np.tile(run,m),np.repeat(T*.06,ne)],1),np.stack([np.repeat(np.minimum(T,1-T)*.6,ne),np.zeros(len(vv)),sky,np.full(len(vv),.46)],1),np.repeat(w,len(vv),0))
    for s in (-1,1):
        for xx in (.225,.198):
            i0=np.argmin(abs(x-xx));r=np.array([x[i0],yc[i0]-drop[i0]*.62,hw[i0]*.885*s]);ring(r,[0,.55,s],.0030,.0019,w=w[0],n=10)
seat()
# ---- boots
piece('open',1)
def leg(fore):
    """Chart of a lower leg: height and angle from the front."""
    c=np.array([.620,-.167]) if fore else np.array([-.80,-.167]);Yh=np.linspace(.10,.56,93);T=np.radians(np.linspace(-180,180,97));ax=np.interp(Yh,[.10,.178,.3,.56],[.632,.612,.606,.612]) if fore else np.interp(Yh,[.10,.178,.3,.56],[-.775,-.790,-.805,-.840])
    o=np.stack(np.broadcast_arrays(ax[:,None]+.16*np.cos(T)[None],Yh[:,None],-.167-.16*np.sin(T)[None]),-1).reshape(-1,3);dr=-np.stack(np.broadcast_arrays(np.cos(T)[None],np.zeros((len(Yh),1)),-np.sin(T)[None]),-1).reshape(-1,3)
    loc,ray,_=rm.intersects_location(o,dr,multiple_hits=False);X=np.full((len(o),3),np.nan);X[ray]=loc;X=X.reshape(len(Yh),len(T),3);bad=np.isnan(X[...,0]);r=np.hypot(X[...,0]-ax[:,None],X[...,2]+.167);r[bad]=.04;r=gaussian_filter(r,(2,2.2),mode=('nearest','wrap'));return Yh,T,ax,r
def shell(fore):
    Yh,T,ax,r=leg(fore);from scipy.interpolate import RegularGridInterpolator as I;rad=I((Yh,T),r,bounds_error=False,fill_value=None);axf=lambda y:np.interp(y,Yh,ax);only=['LFCannon','LFCarpus','LFFetlock'] if fore else ['LHCannon','LHHock','LHFetlock'];k='F' if fore else 'H'
    def pt(y,t,h):
        t=(t+np.pi)%(2*np.pi)-np.pi;R_=rad(np.stack([y,t],-1))+h;return np.stack([axf(y)+R_*np.cos(t),y,-.167-R_*np.sin(t)],-1)
    # cover from one edge at the front round the back to the other
    ns,nt=34,49;u=np.linspace(0,1,ns);v=np.linspace(-1,1,nt);U,V=np.meshgrid(u,v,indexing='ij')
    if fore:
        half=np.radians(np.interp(u,[0,.12,.5,.8,1],[112,130,133,126,104]));hi=.470-.018*np.cos(v*np.pi);lo=.180-.018*np.cos(v*np.pi)
    else:
        half=np.radians(np.interp(u,[0,.15,.6,1],[128,140,140,118]));hi=.335-.010*np.cos(v*np.pi);lo=.150-.012*np.cos(v*np.pi)
    ang=np.pi+V*half[:,None];y=hi[None]*(1-U)+lo[None]*U;edge=np.minimum(np.minimum(u,1-u)[:,None]*(.31 if fore else .19),(1-abs(v))[None]*half[:,None]*.045)
    guard=np.exp(-((abs(ang-np.pi))/.75)**2)*ease(0,.03,edge);h=.0015+.0070*ease(-.002,.008,edge)+.0045*guard+(.003*np.exp(-((y-.195)/.045)**2))
    X=pt(y,ang,h);q_=X.reshape(-1,3);g=grid(ns,nt);i0=X[ns//2,nt//2]
    if np.cross(X[ns//2+1,nt//2]-i0,X[ns//2,nt//2+1]-i0)@[-1,0,0]<0:g=g[:,::-1]
    col=np.stack([np.clip(edge/.1,0,1),np.ones_like(edge),np.ones_like(edge),np.where(edge>.012,.62,.4)],-1).reshape(-1,4);w=weights(pt(y,ang,0*h).reshape(-1,3),only);add('boot',q_,g,np.stack([(ang-np.pi)*.045,y],-1).reshape(-1,2),col,w)
    rim=np.vstack([X[0,:-1],X[:-1,-1],X[-1,:0:-1],X[:0:-1,0]]);tube(rim,.0030,'boot',True,7,None,only,smooth_=False,shade=.35)
    # elastic straps and their fastenings across the open front
    for yy in ((.415,.335,.255) if fore else (.300,.215)):
        a=np.linspace(-np.radians(66 if fore else 58),np.radians(66 if fore else 58),25);x=pt(np.full(25,yy),a,np.full(25,.0032)+.006*ease(.55,1,abs(np.linspace(-1,1,25))));nn=unit(np.stack([np.cos(a),0*a,-np.sin(a)],1));strap(None,.0245 if fore else .03,.0028,.001,'boot',only=only,settled=(x,nn),fold=False,stitch=.4,shade=.3)
        xe,ne=x[2],nn[2];t=unit(x[3]-x[1]);b_=np.cross(t,ne);ring(xe+ne*.005,ne,.0052,.0018,w=weights(xe[None],only)[0],n=12)
both(lambda:shell(True));both(lambda:shell(False))
piece('',0)
# ---- iron shoes with clinched nails
def shoe(fore):
    sec=m.section([0,1,0],[0,.024,0]);best=None;cx=.62 if fore else -.78
    for e in sec.discrete:
        # In front the cut runs through the hollow of the sole as well: the longer loop is the hoof.
        if e[:,2].mean()<0 and abs(e[:,0].mean()-cx)<.12 and (best is None or np.ptp(e[:,0])>np.ptp(best[:,0])):best=e
    e=best[:-1,[0,2]];c=e.mean(0);th=np.arctan2(e[:,1]-c[1],e[:,0]-c[0]);o=np.argsort(th);th,rr=th[o],np.hypot(*(e[o]-c).T);T=np.radians(np.linspace(-152,152,61));r=np.interp(T,np.r_[th-2*np.pi,th,th+2*np.pi],np.r_[rr,rr,rr]);r=gaussian_filter1d(r,2)
    w=np.zeros(len(JOINTS));w[J['LFFoot' if fore else 'LHFoot']]=1;web=np.interp(abs(T),[0,1.6,2.65],[.024,.022,.017]);pr=[]
    for rad_,y in (((r+.0010),.0092),((r+.0010),.0012),((r-.0002),0),((r-web*.45),0),((r-web*.5),.0030),((r-web*.62),.0030),((r-web*.68),0),((r-web),0),((r-web),.0092)):pr.append(np.stack([c[0]+rad_*np.cos(T),np.full(61,y),c[1]+rad_*np.sin(T)],1))
    X=np.stack(pr,1);n_=X.shape[1];g=grid(61,n_);q_=X.reshape(-1,3);tt=np.cross(X[31,0]-X[30,0],X[30,1]-X[30,0])
    if tt[0]<0:g=g[:,::-1]
    fl=q_[g].reshape(-1,3);g2=np.arange(len(fl)).reshape(-1,3);add('metal',fl,g2,fl[:,[0,2]],np.tile([.1,0,1,.3],(len(fl),1)),np.repeat(w[None],len(fl),0))
    # clinches a finger above the iron, three on each side
    for s in (-1,1):
        for a in (np.radians(38),np.radians(62),np.radians(86)):
            y=.031;o_=np.array([[c[0]+.12*np.cos(a),y,c[1]+.12*np.sin(a)*s]]);dr=np.array([[-np.cos(a),0,-np.sin(a)*s]]);l,_,ti=rm.intersects_location(o_,dr,multiple_hits=False)
            if len(l):
                k=-dr[0];t=np.array([-k[2],0,k[0]]);z=l[0]+k*.0003;v=np.array([z-t*.0022-[0,.0022,0],z+t*.0022-[0,.0022,0],z+t*.0022+[0,.0022,0],z-t*.0022+[0,.0022,0]])+k*.0006;t2=np.array([[0,1,2],[0,2,3]])
                if np.cross(v[1]-v[0],v[2]-v[0])@k<0:t2=t2[:,::-1]
                add('metal',v,t2,np.zeros((4,2)),np.tile([.1,0,1,.4],(4,1)),np.repeat(w[None],4,0))
both(lambda:shoe(True));both(lambda:shoe(False))
# ---- crocheted ear bonnet: the skin itself, a stitch higher
def bonnet():
    n=len(q);ear=R[:,J['LEar']];x,y,z=q.T
    # the lower edge crosses the forehead in a point and runs back below the ears
    line=np.interp(abs(z),[0,.045,.085,.12,.16],[1.905,1.955,1.978,1.972,1.955]);back=1.085-.25*(y-2.05)*0;sd=np.minimum(y-line,x-(1.055+.0*z));sd=np.where(ear>.3,.05,sd);keep=(sd>-.012)&(x>1.0)&(y>1.85);t=f[keep[f].all(1)];ids,inv=np.unique(t,return_inverse=True);g=inv.reshape(-1,3);v=q[ids]+export.normals(q,f)[ids]*(.0030+.001*(ear[ids]>.3))[:,None]
    d_=sd[ids];col=np.stack([np.clip(d_/.04+.5,0,1),np.zeros(len(ids)),np.ones(len(ids)),np.full(len(ids),.5)],1);uv=np.load('atlas.npz');at_=np.zeros((n,2));at_[uv['m']]=uv['uv'];a=np.stack([v[:,2]+.4*(v[:,0]),v[:,1]+.4*v[:,0]],1);add('knit',v,g,a,col,R[ids])
both(bonnet)
# ---- pieces worn by choice
def drop():
    # lower and lighter than a cavesson, fastened in the groove of the chin
    piece('drop')
    d_=strap(mirror([[1.392,1.652,0],[1.384,1.640,-.028],[1.358,1.610,-.052],[1.322,1.572,-.062],[1.297,1.532,-.055],[1.279,1.508,-.032],[1.272,1.499,0]])[:-1],.0185,.0038,.0016,only=HEAD,pad=.002,closed=True,stitch=1)
    for s_ in (1,-1):
        c=near(np.array([[1.346,1.600,-.056*s_]]));x,n=c[0][0],c[1][0];ring(x+n*.0062,n,.0125,.0022,w=weights(x[None],HEAD)[0])
        strap((np.array([[1.345,1.606,-.056],[1.316,1.632,-.068],[1.275,1.672,-.085]])*[1,1,s_]),.0125,.003,.0030,only=HEAD,shade=.46)
    x,nn,tt,bb=at(d_,.72);buckle(x,nn,tt,bb,.0185,HEAD);loop_(x,nn,tt,bb,.0185,-.020,HEAD)
def grackle():
    # two straps cross on a round of sheepskin and close behind and below
    piece('grackle')
    u=strap(mirror([[1.352,1.748,0],[1.334,1.744,-.040],[1.284,1.730,-.077],[1.226,1.708,-.090],[1.182,1.690,-.080],[1.158,1.678,-.045],[1.152,1.674,0]])[:-1],.0145,.0034,.0016,only=HEAD,closed=True,stitch=1)
    l=strap(mirror([[1.358,1.732,0],[1.350,1.704,-.036],[1.334,1.652,-.060],[1.314,1.585,-.063],[1.294,1.535,-.055],[1.279,1.508,-.032],[1.272,1.499,0]])[:-1],.0145,.0034,.0044,only=HEAD,closed=True,stitch=1)
    c=near(np.array([[1.362,1.744,0.]]));o,n=c[0][0],c[1][0];t=unit(np.cross([0,0,1.],n));b=np.array([0,0,1.]);a=np.linspace(0,2*np.pi,25)[:-1];P_=[o+n*.0110]+[near((o+(t*np.cos(k)+b*np.sin(k))*.0135)[None])[0][0]+n*.0100 for k in a]+[near((o+(t*np.cos(k)+b*np.sin(k))*.0168)[None])[0][0]+n*.0045 for k in a]
    f_=[[0,1+i,1+(i+1)%24] for i in range(24)]+[[1+i,25+i,25+(i+1)%24] for i in range(24)]+[[1+i,25+(i+1)%24,1+(i+1)%24] for i in range(24)];P_=np.array(P_);f_=np.array(f_)
    if np.cross(P_[f_[0,1]]-P_[0],P_[f_[0,2]]-P_[0])@n<0:f_=f_[:,::-1]
    add('leather',P_,f_,np.stack([(P_-o)@t,(P_-o)@b],1),np.tile([.06,0,1,.5],(len(P_),1)),np.repeat(weights(o[None],HEAD),len(P_),0))
    for res,s_ in ((u,.62),(l,.70)):
        x,nn,tt,bb=at(res,s_);buckle(x,nn,tt,bb,.0145,HEAD);loop_(x,nn,tt,bb,.0145,-.018,HEAD)
def brow():
    x,n,t,b=BROW;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];top=n*.0088
    # a braid of two colours along the padded band
    piece('braid');s=L/.0135*2*np.pi
    for k in range(3):
        a=s+2*np.pi*k/3;fade=np.clip(np.minimum(L,L[-1]-L)/.02,0,1);tube(x+top+b*(np.sin(a)*.0042*fade)[:,None]+n*(np.sin(2*a)*.0018)[:,None],np.interp(fade,[0,1],[.0014,.0031]),'braid',False,7,None,HEAD,smooth_=False);parts['braid'][-1]['c'][:,0]=k/2
    # cut stones in a single row, each in its own setting
    piece('crystal');n_=int((L[-1]-.05)/.0102);u=.025+(L[-1]-.05)*(np.arange(n_)+.5)/n_
    for v in u:
        o=np.array([np.interp(v,L,x[:,k]) for k in range(3)]);nn=unit(np.array([np.interp(v,L,n[:,k]) for k in range(3)]));tt=unit(np.array([np.interp(v,L,t[:,k]) for k in range(3)]));bb=np.cross(tt,nn);o=o+nn*.0086;w=weights(o[None],HEAD)[0];a=np.linspace(0,2*np.pi,9)[:-1]
        rim=o+(tt*np.cos(a)[:,None]+bb*np.sin(a)[:,None])*.0046;tab=o+nn*.0024+(tt*np.cos(a+np.pi/8)[:,None]+bb*np.sin(a+np.pi/8)[:,None])*.0026;q_=[];
        for i in range(8):j=(i+1)%8;q_+=[rim[i],rim[j],tab[i],tab[i],rim[j],tab[j]]
        for i in range(1,7):q_+=[tab[0],tab[i],tab[i+1]]
        q_=np.array(q_);f_=np.arange(len(q_)).reshape(-1,3)
        if np.cross(q_[1]-q_[0],q_[2]-q_[0])@(q_[0]-o)<0:f_=f_[:,::-1]
        fl=q_[f_].reshape(-1,3);add('gem',fl,np.arange(len(fl)).reshape(-1,3),fl[:,[0,2]],np.tile([.1,0,1,rng_.random()],(len(fl),1)),np.repeat(w[None],len(fl),0));ring(o-nn*.0004,nn,.0049,.0008,w=w,n=10)
rng_=np.random.default_rng(12)
def wrap(fore):
    """A bandage wound from the top of the cannon down and up again."""
    Yh,T,ax,r=leg(fore);from scipy.interpolate import RegularGridInterpolator as I;rad=I((Yh,T),gaussian_filter(r,(3,3),mode=('nearest','wrap')),bounds_error=False,fill_value=None);axf=lambda y:np.interp(y,Yh,ax);only=['LFCannon','LFCarpus','LFFetlock'] if fore else ['LHCannon','LHHock','LHFetlock']
    lo,hi=(.158,.462) if fore else (.158,.478);ny,nt=120,41;y=np.linspace(lo,hi,ny);a=np.linspace(-np.pi,np.pi,nt);Y,A_=np.meshgrid(y,a,indexing='ij');pitch=.050
    turn=((Y-lo)+pitch*(A_+np.pi)/(2*np.pi)*(1 if fore else 1))/pitch;f_=turn%1.;lap=np.exp(-((f_)/.05))+.35*f_;end=np.minimum(Y-lo,hi-Y);round_=np.sqrt(np.clip(end/.012,0,1))
    h=(.0048+.0024*lap+.0010*np.sin(A_*2+Y*90))*round_+.0004;R_=rad(np.stack([Y,(A_+np.pi)%(2*np.pi)-np.pi],-1))+h;X=np.stack([axf(Y)+R_*np.cos(A_),Y,-.167-R_*np.sin(A_)],-1);g=grid(ny,nt)
    if np.cross(X[61,20]-X[60,20],X[60,21]-X[60,20])@[1,0,0]<0:g=g[:,::-1]
    # colour: edge of a turn, distance down the turn, sky, tone
    dist=np.minimum(f_,1-f_)*pitch;col=np.stack([np.clip(dist/.02,0,1),f_,np.ones_like(f_)*np.interp(f_,[0,.06,.16,.9,1],[1,1,1,.92,.60]),np.full_like(f_,.5)],-1).reshape(-1,4)
    n_=export.normals(X.reshape(-1,3),g).reshape(ny,nt,3);n_[:,0]=n_[:,-1]=unit(n_[:,0]+n_[:,-1]);add('wrap',X.reshape(-1,3),g,np.stack([A_*.045,Y+pitch*(A_+np.pi)/(2*np.pi)],-1).reshape(-1,2),col,weights(np.stack([axf(Y)+(R_-h)*np.cos(A_),Y,-.167-(R_-h)*np.sin(A_)],-1).reshape(-1,3),only),n=n_.reshape(-1,3))
def brushing(fore):
    """A closed boot: neoprene all round, a strike pad inside, three straps closing backwards on the outside."""
    Yh,T,ax,r=leg(fore);from scipy.interpolate import RegularGridInterpolator as I;rad=I((Yh,T),r,bounds_error=False,fill_value=None);axf=lambda y:np.interp(y,Yh,ax);only=['LFCannon','LFCarpus','LFFetlock'] if fore else ['LHCannon','LHHock','LHFetlock']
    def pt(y,t,h):
        t=(t+np.pi)%(2*np.pi)-np.pi;R_=rad(np.stack([y,t],-1))+h;return np.stack([axf(y)+R_*np.cos(t),y,-.167-R_*np.sin(t)],-1)
    ns,nt=40,65;u=np.linspace(0,1,ns);v=np.linspace(-np.pi,np.pi,nt);U,V=np.meshgrid(u,v,indexing='ij');hi=(.452 if fore else .470)+.010*np.cos(v);lo=.172-.022*np.cos(v-np.pi)*np.where(np.cos(v)<0,1,.2)
    y=hi[None]*(1-U)+lo[None]*U;edge=np.minimum(u,1-u)[:,None]*.29*np.ones_like(V);inner=np.exp(-((abs(V+np.pi/2))/.75)**2)*ease(.02,.05,edge);h=.0022+.0058*ease(-.002,.010,edge)+.0040*inner+.0030*np.exp(-((y-.200)/.03)**2)
    X=pt(y,V,h);g=grid(ns,nt)
    if np.cross(X[21,32]-X[20,32],X[20,33]-X[20,32])@[1,0,0]<0:g=g[:,::-1]
    col=np.stack([np.clip(edge/.1,0,1),np.ones_like(edge),np.ones_like(edge),np.where(inner>.45,.74,.46)],-1).reshape(-1,4);w=weights(pt(y,V,0*h).reshape(-1,3),only);n_=export.normals(X.reshape(-1,3),g).reshape(ns,nt,3);n_[:,0]=n_[:,-1]=unit(n_[:,0]+n_[:,-1]);add('boot',X.reshape(-1,3),g,np.stack([V*.045,y],-1).reshape(-1,2),col,w,n=n_.reshape(-1,3))
    for k in (0,-1):tube(X[k,:-1],.0028,'boot',True,7,None,only,smooth_=False,shade=.32)
    for yy in ((.405,.335,.262) if fore else (.420,.345,.268)):
        a=np.linspace(np.radians(18),np.radians(158),31);x=pt(np.full(31,yy),a,np.full(31,.0086));nn=unit(np.stack([np.cos(a),0*a,-np.sin(a)],1));strap(None,.031,.0030,.001,'boot',only=only,settled=(x,nn),fold=False,stitch=1.,shade=.36)
drop();grackle();brow()
piece('bandage');both(lambda:wrap(True));both(lambda:wrap(False))
piece('closed');both(lambda:brushing(True));both(lambda:brushing(False))
order=['leather','metal','cloth','rope','fleece','boot','knit','braid','gem','wrap'];res=collect(order,choices=[[{'breast'},{'martingale'}],[{'cavesson','flash'},{'drop'},{'grackle'}],[{'open'},{'closed'},{'bandage'}],[set(),{'braid'},{'crystal'}]])
np.savez('tack.npz',p=np.vstack([P]+[res[k]['p'] for k in order]).astype('f'),f=np.vstack([F]+[res[k]['f']+len(P)+sum(len(res[j]['p']) for j in order[:i]) for i,k in enumerate(order) if k!='knit' or '--bonnet' in sys.argv]).astype('i4'),c=np.vstack([np.tile([.52,.40,.33],(len(P),1))]+[np.tile(c,(len(res[k]['p']),1)) for k,c in zip(order,[[.32,.2,.13],[.75,.75,.78],[.85,.86,.9],[.95,.95,.95],[.93,.9,.84],[.25,.25,.27],[.2,.3,.6],[.2,.3,.6],[.9,.9,1],[.9,.9,.9]])]).astype('f'))
export.pack(out+'/tack.glb',{k:res[k] for k in order})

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
    # Bit and noseband hang from the headpiece, so their cheekpieces are straight. On other heads the game lays them anew, web/costume/cheek.ts.
    # The one of the bit is folded round the ring, from the outside in, and held by a keeper above it.
    side[0]=RING+[-.0172,.0475,.002]
    piece('cheek',0);c=strap(mirror(side),.0165,.0034,.0012,only=HEAD,hangs=(1.550,1.962))
    piece('halter',0)
    # That of the noseband hangs beside it, a finger's breadth further back.
    n=strap(mirror([[1.2455,1.632,-.070],[1.238,1.654,-.078],[1.220,1.703,-.098],[1.185,1.80,-.128],[1.152,1.89,-.133],[1.1265,1.960,-.122],[1.109,2.008,-.107],[1.090,2.055,-.065],[1.083,2.078,0]]),.0125,.003,.0010,only=HEAD,shade=.46,hangs=(1.600,1.952))
    piece('',0)
    # The headpiece: one broad piece that is cut out behind the ears and stuffed, so that no edge
    # presses on the poll. The straps of bit, noseband and throat run into it from below.
    strap(mirror([[1.139,1.973,-.1235],[1.124,2.000,-.113],[1.106,2.030,-.094],[1.087,2.066,-.058],[1.080,2.084,-.022],[1.079,2.087,0]]),.046,.0050,.0072,only=HEAD,sink=.0066,step=.005,shade=.46,
        taper=lambda t:.66+.34*ease(.0,.24,np.minimum(t,1-t))-.10*np.exp(-((np.minimum(t,1-t)-.27)/.07)**2),pad=lambda t:.0052*ease(.02,.20,np.minimum(t,1-t)))
    b=strap(mirror([[1.128,1.985,-.118],[1.160,1.998,-.122],[1.205,2.000,-.108],[1.243,1.990,-.065],[1.262,1.985,0]]),.021,.004,.0016,only=HEAD,pad=.0045,taper=lambda t:1+.12*np.sin(np.pi*t))
    strap(mirror([[1.112,1.985,-.121],[1.121,1.982,-.122],[1.132,1.984,-.121]])[:3],.034,.0036,.0118,only=HEAD,step=.004,sink=.006)
    t=strap(mirror([[1.112,2.008,-.112],[1.082,1.950,-.118],[1.045,1.875,-.112],[1.020,1.805,-.092],[1.012,1.755,-.055],[1.010,1.742,0]]),.0125,.003,.004,only=HEAD,stitch=.6)
    piece('cavesson',0)
    z=strap(mirror([[1.214,1.612,0],[1.222,1.618,-.04],[1.245,1.632,-.070],[1.290,1.655,-.074],[1.340,1.680,-.056],[1.366,1.694,-.028],[1.372,1.698,0]])[:-1],.031,.0045,.0014,only=HEAD,pad=.005,closed=True,stitch=1)
    piece('flash',0)
    # It runs ahead of the bit, where the mouthpiece comes out, and lies in the groove behind the chin.
    fl=strap(mirror([[1.371,1.694,0],[1.369,1.662,-.036],[1.365,1.610,-.056],[1.361,1.560,-.058],[1.352,1.512,-.050],[1.330,1.476,-.040],[1.302,1.456,-.020],[1.291,1.451,0]])[:-1],.0125,.003,.0056,only=['Poll','Jaw'],closed=True,stitch=.6)
    strap(mirror([[1.376,1.716,-.008],[1.3765,1.700,-.008],[1.368,1.680,-.008]])[:3],.016,.003,.0088,only=HEAD,step=.004,stitch=0)
    for res,s,w in ((c,.215,.0165),(c,.785,.0165),(n,.20,.0125),(n,.80,.0125),(t,.18,.0125)):
        piece('halter' if res is n else 'cheek' if res is c else '',0)
        x,nn,tt,bb=at(res,s);tt=tt if x[2]<0 else -tt
        if res is n or res is t:x=x+nn*.0002
        buckle(x,nn,tt,bb,w,HEAD);loop_(x,nn,tt,bb,w,-.017,HEAD);loop_(x,nn,tt,bb,w,-.03,HEAD)
    piece('cavesson',0);x,nn,tt,bb=at(z,.04);buckle(x+nn*.004,nn,tt,bb,.022,HEAD)
    piece('flash',0);x,nn,tt,bb=at(fl,.84);buckle(x,nn,tt,bb,.0125,HEAD);loop_(x,nn,tt,bb,.0125,-.018,HEAD);piece('',0)
    return b,c
BROW,CHEEK=bridle()
def bit():
    w=weights(RING[None],HEAD)[0];R,wire=.0355,.0033;th=np.linspace(0,2*np.pi,48,endpoint=False)[:,None]
    # The ring hangs on cheek and lip: of all ways to lean it, the one that lies closest, is nowhere in the skin and
    # goes through the place where the game fastens the rein (web/people/ride-pose.ts: starts).
    rein=np.array(fit['bit'])+[-.024,-.026,0];rein[2]=-.083
    best=None
    for f in np.linspace(-.5,.5,21):
        for h in np.linspace(-.5,.5,21):
            ax=unit(RN+[f,h,0]);a=unit(np.cross([0,1,0],ax));b=np.cross(ax,a);x=RING+R*(a*np.cos(th)+b*np.sin(th));d=near(x)[2]
            out=max(0,wire+.0006-d.min());far=d.mean()+out+4*max(0,out-.004)+2*np.linalg.norm(x+ax*out-rein,axis=1).min()
            if best is None or far<best[0]:best=(far,ax,out)
    _,ax,out=best;c=RING+ax*out;print('bit ring leans',ax.round(3),'out',round(out,4),'cost',round(best[0],4));ring(c,ax,R,wire,w=w,n=48)
    # Loose ring: it runs through a hole in the end of the mouthpiece, and with the reins behind it the end comes
    # out between the lips where the ring is in front. The end is a barrel with a rounded cap, thinner in the mouth.
    front=np.array([.0300,-.0174,0]);front=c+R*unit(front-ax*(front@ax));e=np.array([1.332,1.512,0.])
    cap=np.linspace(0,np.pi/2,6);x=[front+ax*(.0034+.0024*np.cos(q)) for q in cap];r=[max(.0004,.0072*np.sin(q)**.6) for q in cap]
    for u,k in ((-.004,.0074),(-.0085,.0074),(-.013,.0069),(-.018,.0064)):x.append(front+ax*u);r.append(k)
    x=np.array(x);rest=spline([x[-1],x[-1]-ax*.012,e+[0,0,-.02],e],None,.005)[1:];tube(np.vstack([x,rest]),np.r_[r,np.full(len(rest),.0064)],'metal',False,16,w,smooth_=False)
    # The end of the cheekpiece goes round the ring from the outside in, and lies double as far as its keeper.
    x,nn,tt,bb=CHEEK;up=unit((x[5]-c)-ax*((x[5]-c)@ax));top=c+R*up;o=unit(nn[0]-up*(nn[0]@up));near_r=wire+.0004;d=np.linalg.norm(x-x[0],axis=1);k=int(np.searchsorted(d,.019))
    ph=np.linspace(0,np.pi,9)[:,None];bow=top+near_r*(np.cos(ph)*o-np.sin(ph)*up);way=np.cos(ph)*o-np.sin(ph)*up
    lies=np.array([x[i]+nn[i]*.0036 for i in range(k,0,-1)]);line=np.vstack([lies,bow,top-near_r*o+up*.006,top-near_r*o+up*.013]);out_=np.vstack([nn[k:0:-1],way,-o,-o])
    piece('cheek',0);strap(None,.0160,.0032,.001,only=HEAD,fold=False,settled=(line,out_),step=.003,shade=.46);i=int(np.searchsorted(d,.0125));loop_(x[i]+nn[i]*.0030,nn[i],tt[i],bb[i],.0165,0,HEAD);piece('',0)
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
# ---- saddle, half pad and cloth
from saddle import *
saddle()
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
    ear=RR[:,J['LEar']];x,y,z=P.T
    # the lower edge crosses the forehead in a point and runs back below the ears
    line=np.interp(abs(z),[0,.045,.085,.12,.16],[1.905,1.955,1.978,1.972,1.955]);sd=np.minimum(y-line,x-1.055);sd=np.where(ear>.3,.05,sd);keep=(sd>-.035)&(x>1.0)&(y>1.85);t=LEFT_F[keep[LEFT_F].all(1)];ids,inv=np.unique(t,return_inverse=True);g=inv.reshape(-1,3);near_=[min(k) for k in cKDTree(P[ids]).query_ball_point(P[ids],.0004)]
    # Where the skin has a seam in its picture, two points lie at one place and look a little apart. The yarn has one.
    for _ in range(3):near_=[near_[k] for k in near_]
    near_=np.array(near_);n_=np.zeros((len(ids),3));np.add.at(n_,near_,N[ids]);n_=unit(n_[near_]);v=(P[ids]+n_*(.0030+.001*(ear[ids]>.3))[:,None])[near_]
    # The way to the edge in steps of .4 mm, up to 5 cm: the border follows it through triangles of any size (EDGE in web/costume/bonnet.ts).
    d_=sd[ids];col=np.stack([np.clip(d_/.10+.5,0,1),np.zeros(len(ids)),np.ones(len(ids)),np.full(len(ids),.5)],1);a=np.stack([v[:,2]+.4*(v[:,0]),v[:,1]+.4*v[:,0]],1)
    # The cap is knitted flat, the ears are tubes of their own: their rows run round them from the base to the tip.
    tube_=(ear[ids]>.45)[g].all(1);add_=lambda f,uv,k:add('knit',v[k],f,uv,col[near_][k],RR[ids][near_][k],n=n_[k]);k,f=np.unique(g[~tube_],return_inverse=True);add_(f.reshape(-1,3),a[k],k)
    e=g[tube_];k=np.unique(e);foot=v[k[v[k,1]<np.quantile(v[k,1],.12)]].mean(0);ax=unit(v[k[v[k,1].argmax()]]-foot);side=unit(np.cross(ax,[1.,0,0]));front=np.cross(side,ax);q=v-foot;th=np.arctan2(q@side,-(q@front))
    over=np.ptp(th[e],axis=1)>np.pi;turn_=np.zeros(e.shape);turn_[over]=th[e][over]<0;corner=e*2+turn_.astype(int);c,f=np.unique(corner,return_inverse=True);k=c//2;add_(f.reshape(-1,3),np.stack([(th[k]+2*np.pi*(c%2))*.030,q[k]@ax],1),k)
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

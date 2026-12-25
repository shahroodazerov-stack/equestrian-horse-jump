"""The jumping saddle with its pads. A close contact saddle as it stands in every
stable of the sport: a seat that rises to a thin cantle, a separate back under it,
two stuffed panels with a gullet between them, small skirts over the bars, flaps
cut forward, a knee roll under each. Metres, near side first, mirrored by both()."""
from chart import *
import chart as _c
ez=lambda a,b,x:ease(a,b,np.asarray(x,float))
def keys(rows):
    """A smooth curve through the rows (x, value), for any x."""
    from scipy.interpolate import PchipInterpolator
    r=np.array(sorted(rows),float);p=PchipInterpolator(r[:,0],r[:,1]);return lambda x:p(np.clip(x,r[0,0],r[-1,0]))
def flow(o,round_=()):
    """A closed outline drawn through its corners as a hand would draw it."""
    o=np.asarray(o,float);return spline(np.c_[o,0*o[:,:1]],step=.003,closed=True,once=True)[:,:2]
def even(o,step=None,n=None,closed=True,soft=0.):
    """The outline with its points at equal distances."""
    o=np.asarray(o,float);q=np.vstack([o,o[:1]]) if closed else o;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=n or max(8,int(round(L[-1]/step)));u=np.linspace(0,L[-1],n,endpoint=not closed)
    e=np.stack([np.interp(u,L,q[:,k]) for k in range(o.shape[1])],1);s=soft/(L[-1]/n)
    return gaussian_filter1d(e,s,axis=0,mode='wrap' if closed else 'nearest') if soft else e
def outward(e):
    """Unit normal of a closed outline in the plane, away from its inside."""
    t=np.roll(e,-1,0)-np.roll(e,1,0);n=unit(np.stack([t[:,1],-t[:,0]],1));area=(e[:,0]*np.roll(e[:,1],-1)-np.roll(e[:,0],-1)*e[:,1]).sum();return n*np.sign(area)
def turn(P,F,way):
    """Let the triangles look along way."""
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);w=way[F].mean(1) if way.ndim==2 else way
    return F if (fn*w).sum()>0 else F[:,::-1]
RIGID=np.zeros((1,len(JOINTS)));RIGID[0,J['Spine']]=1
def put(mat,P,F,uv,edge,stitch=0.,shade=.5,dark=1.,w=None,only=G,run=None,web=0):
    n=len(P);c=np.stack([np.clip(np.broadcast_to(edge,(n,))/.1,0,1),np.broadcast_to(stitch,(n,)),np.broadcast_to(dark,(n,)),np.broadcast_to(shade,(n,))],1);add(mat,P,F,uv,c,np.repeat(RIGID,n,0) if isinstance(w,str) else weights(P,only) if w is None else w,run=run,web=web)
def leaf(o,lift,thick=.0040,mat='leather',step=.0095,stitch=1.,shade=.5,wall=None,soft=.010,bevel=.0011,only=G,welt=0.,cut=.30,uvat=None):
    """A piece of leather cut from the outline and laid at lift(x,a,d) above the skin: a bevel
    along the cut, the raw edge, and a strip of its flesh side where one can look under it."""
    e=even(o,step*.62,soft=soft);nrm=outward(e);inn=[bevel,step*.55];rings=[e]+[e-nrm*d for d in inn];lo,hi=e.min(0),e.max(0)
    gx,gy=np.meshgrid(np.arange(lo[0],hi[0],step),np.arange(lo[1],hi[1],step*.87));gx[::2]+=step/2;c=np.stack([gx.ravel(),gy.ravel()],1);c=c[inside(e,c)];d=rimward(e,c);c,d=c[d>step*1.15],d[d>step*1.15]
    q=np.vstack(rings+[c]);D=np.r_[np.zeros(len(e)),np.repeat(inn,len(e)),d];tri=Delaunay(q).simplices;tri=tri[inside(e,q[tri].mean(1))];y,nn=on(q[:,0],q[:,1]);h=lift(q[:,0],q[:,1],D) if callable(lift) else np.full(len(q),lift)
    top=y+nn*(h+thick-bevel*.8*(D==0))[:,None];tri=turn(top,tri,nn);w=weights(y,only);uv=q if uvat is None else uvat(q);way=np.r_[0,np.cumsum(np.linalg.norm(np.diff(top[:len(e)],axis=0),axis=1))];way=np.r_[np.tile(way,len(rings)),way[cKDTree(e).query(c)[1]] if len(c) else []]
    put(mat,top,tri,uv,D,stitch,shade,1.,w,run=way)
    m=len(e);low=np.full(m,.0004) if wall is None else np.maximum(.0004,h[:m]-wall);under=y[:m]+nn[:m]*(h[:m]-.0003)[:,None];floor=y[:m]+nn[:m]*np.minimum(low,h[:m]-.0004)[:,None];i=np.arange(m);j=(i+1)%m;band=lambda a,b:np.vstack([np.c_[i+a*m,j+a*m,j+b*m],np.c_[i+a*m,j+b*m,i+b*m]])
    eo,_=on(e[:,0]+nrm[:,0]*.004,e[:,1]+nrm[:,1]*.004);away=unit(eo-y[:m]);P=np.vstack([top[:m],under]);put(mat,P,turn(P,band(0,1),np.vstack([away,away])),np.vstack([uv[:m]]*2),.0002,0.,cut,1.,np.vstack([w[:m]]*2))
    # The flesh side, a hand's breadth inwards, and what fills the space below it.
    e2=e-nrm*.022;y2,n2=on(e2[:,0],e2[:,1]);h2=lift(e2[:,0],e2[:,1],np.full(m,.022)) if callable(lift) else h[:m];P=np.vstack([under,y2+n2*(h2-.0004)[:,None]]);put(mat,P,turn(P,band(0,1),-np.vstack([nn[:m],n2])),np.vstack([uv[:m],uv[:m]-nrm*.022]),.04,0.,.62,.8,np.vstack([w[:m]]*2))
    if welt:tube(top[:m]-nn[:m]*thick*.45+away*welt*.3,welt,mat,True,7,None,only,smooth_=False,shade=shade*.9)
    return dict(top=top[:m],n=nn[:m],away=away,e=e,D=D,q=q)
def pillow(o,low,high,rw,mat='leather',step=.0095,rows=12,shade=.5,soft=.010,only=G,gusset=None,flat=.55,w=None):
    """A stuffed body on the chart: round walls between low and high over the skin.
    gusset(e) says where a band is let into the wall, with a cord along both seams."""
    e=even(o,step*.62,soft=soft);m=len(e);nrm=outward(e);R=np.broadcast_to(rw(e) if callable(rw) else rw,(m,));f=np.linspace(-np.pi/2,np.pi/2,rows);sg=lambda v,p:np.sign(v)*abs(v)**p
    Q,H,K=[],[],[]
    for v in f:
        q=e-nrm*(R*(1-abs(np.cos(v))**flat))[:,None];l,h=low(q[:,0],q[:,1]),high(q[:,0],q[:,1]);Q.append(q);H.append(l+(h-l)*(.5+.5*sg(np.sin(v),.9)))
    q=np.vstack(Q);h=np.concatenate(H);y,nn=on(q[:,0],q[:,1]);P=y+nn*h[:,None];i=np.arange(m);j=(i+1)%m;F=np.vstack([np.vstack([np.c_[i+k*m,j+k*m,j+(k+1)*m],np.c_[i+k*m,j+(k+1)*m,i+(k+1)*m]]) for k in range(rows-1)])
    yo,no=on(e[:,0]+nrm[:,0]*.004,e[:,1]+nrm[:,1]*.004);away=unit(yo+no*H[rows//2][:,None]-(y[:m]+nn[:m]*H[rows//2][:,None]));F=turn(P,F,np.tile(away,(rows,1)))
    run=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[m*(rows//2):m*(rows//2+1)],axis=0),axis=1))];down=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P.reshape(rows,m,3),axis=0),axis=2).mean(1))]
    W=weights(y,only);put(mat,P,F,np.stack([np.tile(run,rows),np.repeat(down,m)],1),.05,0.,shade,1.,W if w is None else w)
    # the lid
    last=Q[-1];lo,hi=last.min(0),last.max(0);gx,gy=np.meshgrid(np.arange(lo[0],hi[0],step*1.4),np.arange(lo[1],hi[1],step*1.2));gx[::2]+=step*.7;c=np.stack([gx.ravel(),gy.ravel()],1);c=c[inside(last,c)];c=c[rimward(last,c)>step*.7];q=np.vstack([last,c]);tri=Delaunay(q).simplices;tri=tri[inside(last,q[tri].mean(1))];y,nn=on(q[:,0],q[:,1]);T_=y+nn*high(q[:,0],q[:,1])[:,None]
    put(mat,T_,turn(T_,tri,nn),q,.05,0.,shade,1.,weights(y,only) if w is None else w)
    if gusset is not None:
        for v in gusset:
            k=int(round((v+np.pi/2)/np.pi*(rows-1)));L=P[k*m:(k+1)*m]+away*.0006;tube(L,.0019,mat,True,6,None,only,smooth_=False,shade=shade*.88)
    return P.reshape(rows,m,3),e
# ---- the pads, from the skin upwards ----------------------------------------------
def full(o):
    o=np.asarray(o,float);r=o[::-1]*[1,-1];return np.vstack([o,r[1:-1] if o[0,1]==0 else r])
# In front it ends a hand ahead of the head of the saddle and sweeps forward to look out beside the flap.
WITH=np.array([[.412,.0],[.416,.030],[.428,.065],[.447,.110],[.465,.160],[.477,.215],[.479,.275],[.468,.345],[.434,.455],[.385,.600],[.300,.632],[.10,.640],[-.10,.638],[-.255,.622],[-.318,.565],[-.338,.40],[-.346,.22],[-.340,.08],[-.336,0]])
def gullet(x,a):
    """Grooms pull cloth and wool up into the hollow under the head, so that nothing presses on the withers: there both stand up in an arch."""
    return .0165*ez(.13,.27,x)*np.exp(-(abs(a)/.034)**2.4)
def cloth():
    lift=lambda x,a,d:.0045+.004*ease(0,.02,d)+.006*np.exp(-((a)/.05)**2)+gullet(x,a)
    sheet(full(WITH),lift,.004,'cloth',.0125,stitch=0,bead=.0028,beadmat='rope',round_=5)
def fleece():
    # In front it ends a hand behind the edge of the cloth: whoever sits in the saddle sees a finger's breadth of it before the head.
    o=np.array([[.316,0],[.317,.040],[.317,.075],[.311,.115],[.296,.170],[.24,.225],[.08,.240],[-.04,.250],[-.14,.240],[-.222,.202],[-.268,.140],[-.284,.070],[-.286,0]]);h=np.vstack([o,(o*[1,-1])[-2:0:-1]])
    # A roll as thick as a thumb looks out behind and in front. Under the leather the wool is pressed flat.
    shows=lambda x,a:np.maximum(ez(-.02,-.10,x)*1.,ez(.270,.300,x)*ez(.105,.075,abs(a)))
    def lift(x,a,d):
        out=shows(x,a);return .0100+.0055*np.exp(-(a/.05)**2)+gullet(x,a)+(.0170-.0050*ez(.1,.2,x))*np.sqrt(np.clip(1-((d-.019)/.020)**2,0,1))*out+.002*(1-out)*ez(0,.02,d)
    r=leaf(flow(h),lift,.0040,'fleece',.0120,stitch=0.,soft=.006,bevel=.004)
    # The pile: the skin that shows, again and again, a little higher each time. The shader
    # leaves only the locks standing. Whoever stands far off never sees these (web/tack.ts).
    layers=[a for a in parts['fleece'][-3:]]
    # In the channel between the panels hardly any light reaches it.
    for a in layers:x_,z_=a['p'][:,0],abs(a['p'][:,2]);a['c'][:,2]*=1-.80*ez(-.276,-.246,x_)*ez(.058,.034,z_)*ez(.26,.22,x_)
    piece('wool',1)
    for a in layers[:2]:
        P=a['p'];x_,y_=P[:,0],None;c,n,_=near(P);out=shows(P[:,0],np.where(P[:,0]>.2,np.abs(P[:,2])*1.05,0));t=a['f'][(out[a['f']]>.25).any(1)]
        if not len(t):continue
        ids,inv=np.unique(t,return_inverse=True);f=inv.reshape(-1,3);nn=a['n'][ids]
        for k in range(1,WOOL+1):
            u=k/WOOL;col=np.stack([a['c'][ids,0],np.ones(len(ids)),a['c'][ids,2],np.full(len(ids),u)],1);add('fleece',P[ids]+nn*(.0085*u*np.clip(out[ids]*1.6,0,1))[:,None]-[0,.0018*u*u,0],f,a['uv'][ids],col,a['w'][ids],n=nn)
    piece('',0)
WOOL=8
# ---- the seat ----------------------------------------------------------------------
# Along the middle: the height of the leather. Where the seat bones rest nothing may move,
# the riders sit on these numbers (web/people/ride-seat.ts).
MIDDLE=keys([(-.252,1.7225),(-.243,1.7195),(-.225,1.7085),(-.20,1.6970),(-.17,1.6865),(-.13,1.6760),(-.08,1.6650),(-.02,1.6548),(.05,1.6532),(.12,1.6620),(.19,1.6825),(.24,1.6990),(.275,1.7060),(.300,1.7035)])
# The edge of the seat: ahead, half width, height.
EDGE=np.array([(.300,0,1.7030),(.2985,.022,1.7005),(.293,.043,1.6900),(.280,.058,1.6765),(.255,.0665,1.6600),(.215,.0715,1.6400),(.165,.0755,1.6190),(.115,.0820,1.6050),(.065,.0945,1.6000),(.015,.1120,1.6050),(-.035,.1300,1.6170),(-.085,.1430,1.6335),(-.130,.1475,1.6530),(-.170,.1420,1.6735),(-.203,.1230,1.6920),(-.228,.0930,1.7070),(-.244,.0550,1.7170),(-.2505,.020,1.7215),(-.252,0,1.7225)])
def rim(n=184):
    """The edge all round, from the middle of the pommel over the near side to the cantle and back."""
    a=spline(EDGE*[1,-1,1],step=.002);a=np.vstack([a,(a*[1,-1,1])[-2:0:-1]]);e=even(a,n=n,soft=.004);return np.stack([e[:,0],e[:,2],e[:,1]],1)
def seat():
    E=rim();n=len(E);mid=np.stack([np.clip(E[:,0],-.120,.215),np.zeros(n)],1);r=np.r_[0,np.cumsum(np.interp(np.linspace(0,1,23),[0,.55,.9,1],[1.6,1.3,.6,.32]))];r/=r[-1];p=2.1+1.1*ez(-.02,-.16,E[:,0])
    plan=mid[None]+(E[None][:,:,[0,2]]-mid[None])*r[:,None,None];drop=E[:,1]-MIDDLE(E[:,0]);Y=MIDDLE(plan[...,0])+drop[None]*r[:,None]**p[None]
    # Stuffed under the seat bones and drawn down along the middle, where two layers of foam meet.
    aZ=abs(plan[...,1]);back=ez(.09,-.05,plan[...,0])*ez(-.235,-.17,plan[...,0]);Y+=back*(.0045*np.exp(-((aZ-.062)/.030)**2)-.0030*np.exp(-(aZ/.012)**2))
    # Behind, the leather goes round over a lip as thick as a finger before it meets the back. An edge without it is a blade.
    lip=.0140*ez(-.045,-.150,E[:,0]);away_=np.linalg.norm(E[:,[0,2]]-mid,axis=1)[None]*(1-r[:,None]);Y-=lip[None]*(1-np.sqrt(1-np.clip(1-away_/.0210,0,1)**2));E=E-lip[:,None]*[0,1.,0]
    S=np.stack([plan[...,0],Y,plan[...,1]],-1);R=len(r);P=S.reshape(-1,3);i=np.arange(n);j=(i+1)%n;F=np.vstack([np.vstack([np.c_[i+k*n,j+k*n,j+(k+1)*n],np.c_[i+k*n,j+(k+1)*n,i+(k+1)*n]]) for k in range(R-1)]);F=turn(P,F,np.array([0,1.,0]))
    d=(np.linalg.norm(E[:,[0,2]]-mid,axis=1)[None]*(1-r[:,None])).ravel();s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(E,axis=0),axis=1))];put('leather',P,F,P[:,[0,2]],d,np.tile(np.where(E[:,0]>.235,0.,1.),R),.55,1.,'rigid',run=np.tile(s,R))
    nrm=outward(E[:,[0,2]]);out=np.stack([nrm[:,0],0*nrm[:,0],nrm[:,1]],1);tube(E+out*.0008-[0,.0010,0],.0023,'leather',True,8,RIGID[0],smooth_=False,shade=.42)
    return E,out
def cantle(E,out):
    """The back under the thin edge: hollow, sewn to the panels below. From behind it is a crescent, highest
    in the middle and drawn in below on both sides, not a box."""
    k=np.where(E[:,0]<-.045)[0];E,out=E[k],out[k];arc=.5+.5*np.cos(np.pi*np.clip(abs(E[:,2])/.155,0,1));H=.020+.012*ez(-.050,-.160,E[:,0])+.026*arc*ez(-.10,-.20,E[:,0]);inn=.003+.010*ez(-.05,-.20,E[:,0])+.014*(1-arc)*ez(-.08,-.18,E[:,0]);t=np.linspace(0,1,13);V=[]
    for u in t:V.append(E-out*(inn*u**1.5+.0040*np.sin(np.pi*u)*ez(-.08,-.18,E[:,0]))[:,None]-np.array([0,1.,0])*(H*u)[:,None])
    V.append(V[-1]-out*.020-[0,.004,0]);V=np.array(V);m,n=V.shape[:2];P=V.reshape(-1,3);F=turn(P,grid(m,n),np.tile(out,(m,1)));s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(E,axis=0),axis=1))];d=np.minimum(t,1)[:,None]*H[None];d=np.vstack([np.minimum(d,H[None]-d),0*d[:1]]);uv=np.stack([np.tile(s,m),(np.r_[t,1.3][:,None]*H[None]).ravel()],1)
    put('leather',P,F,uv,d.ravel(),1.,.50,1.,'rigid');tube(V[-2]+out*.0004,.0020,'leather',False,6,RIGID[0],smooth_=False,shade=.42)
    # A plain plate of steel in the middle, as wide as a thumb is long, with a rivet at each end.
    c=s-s[len(E)//2];a_=np.linspace(-.019,.019,15);b_=np.linspace(-.0052,.0052,5);k_=np.interp(a_,c,np.arange(n));g=lambda q,k:q[int(k)]*(1-k%1)+q[min(n-1,int(k)+1)]*(k%1);mid=t*H[len(E)//2]
    at_=lambda a,h:np.stack([np.interp(h,mid,[g(V[j],a)[x] for j in range(len(t))]) for x in range(3)]);T_=np.array([[at_(k,.030+h*min(1,.55+(.0195-abs(a))/.004)) for k,a in zip(k_,a_)] for h in b_]);nn=np.array([[g(out,k) for k in k_]]*5)
    rim_=np.ones((5,15));rim_[[0,-1]]=0;rim_[:,[0,-1]]=0;Q=(T_+nn*(.0002+.0011*rim_)[...,None]).reshape(-1,3);put('metal',Q,turn(Q,grid(5,15),nn.reshape(-1,3)),np.stack([np.tile(a_,5),np.repeat(b_,15)],1),.03,0.,.5,1.,'rigid')
    for a in (-.0145,.0145):ring(at_(np.interp(a,c,np.arange(n)),.030)+out[len(E)//2]*.0014,out[len(E)//2],.0009,.0010,w=RIGID[0],n=10)
    return V[-2]
def pommel(E,out):
    """The head: the leather goes over the edge of the tree and in again below it."""
    k=np.where(E[:,0]>.200)[0];half=len(E)//2;k=np.r_[k[k>half],k[k<=half]];E,out=E[k],out[k];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(E,axis=0),axis=1))];go=ez(.200,.275,E[:,0])[:,None];V=[E]
    for fwd,dn in ((.0030,.004),(.0042,.010),(.0030,.017),(-.002,.0225),(-.012,.0245),(-.045,.026)):V.append(E+out*fwd*go-np.array([0,1.,0])*dn*(.35+.65*go))
    V=np.array(V);m,n=V.shape[:2];P=V.reshape(-1,3);way=np.vstack([out,out,out,out-[0,.5,0],out*.2-[0,1.,0],-np.array([[0,1.,0]]).repeat(n,0),-np.array([[0,1.,0]]).repeat(n,0)]);put('leather',P,turn(P,grid(m,n),way),np.stack([np.tile(s,m),np.repeat(np.arange(m)*.006,n)],1),.03,0.,.5,1.,'rigid')
    return V[-3]
# Where a line of points lies in the chart: ahead, length down from the spine, height off the skin.
def charted(L):
    a=np.linspace(.0,.32,161);o=[]
    for v in L*[1,1,-1]*np.sign(-L[:,2:]+1e-9) if False else np.stack([L[:,0],L[:,1],-abs(L[:,2])],1):
        y,n=on(np.full(len(a),v[0]),a);w=v-y;h=(w*n).sum(1);e=np.linalg.norm(w-n*h[:,None],axis=1);k=e.argmin();o.append((v[0],a[k],h[k]))
    return np.array(o)
# ---- the girth ---------------------------------------------------------------------
def ribbon(line,front,back,lift,high,cols=17,mat='leather',stitch=1.,shade=.5,edge=None,only=None,rigid=.35,ends=True,web=0):
    """A band on the skin along line (points and normals), front(u) and back(u) metres wide on either
    side of it, high(v,u) thick at v from -1 behind to 1 in front."""
    x,n=line;m=len(x);t=unit(np.gradient(x,axis=0));b=unit(np.cross(t,n));b*=np.sign(b[:,:1].mean());u=np.linspace(0,1,m);v=np.sin(np.linspace(-1,1,cols)*np.pi/2*.92)/np.sin(np.pi/2*.92)
    off=np.where(v>0,v[None]*front(u)[:,None],v[None]*back(u)[:,None]);pos=x[:,None]+b[:,None]*off[...,None];c,cn,_=near(pos.reshape(-1,3));c,cn=c.reshape(m,cols,3),cn.reshape(m,cols,3);cn=unit(gaussian_filter(cn,(2.5,1.5,0),mode='nearest'));c=gaussian_filter(c,(1.2,.8,0),mode='nearest')
    lift=lift(x)[:,None] if callable(lift) else np.full((m,1),lift);d=np.minimum(np.where(v>0,front(u)[:,None]-off,back(u)[:,None]+off),9.);T=high(v[None],u[:,None])*np.ones((m,cols));top=c+cn*(lift+T)[...,None];low=c+cn*np.maximum(.0002,lift-.0006)[...,None];V=np.concatenate([low[:,:1],c[:,:1]+cn[:,:1]*(lift+T[:,:1]*.55)[...,None]-b[:,None]*.0006,top,c[:,-1:]+cn[:,-1:]*(lift+T[:,-1:]*.55)[...,None]+b[:,None]*.0006,low[:,-1:]],1);k=V.shape[1];P=V.reshape(-1,3)
    D=np.concatenate([0*d[:,:1],0*d[:,:1]+.0002,np.maximum(d,.0003),0*d[:,:1]+.0002,0*d[:,:1]],1);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];across=np.concatenate([off[:,:1]-.004,off[:,:1]-.002,off,off[:,-1:]+.002,off[:,-1:]+.004],1);way=np.concatenate([-b[:,None],cn[:,:1]*.5-b[:,None],cn,cn[:,-1:]*.5+b[:,None],b[:,None]],1).reshape(-1,3)
    W=weights(np.concatenate([c[:,:1],c[:,:1],c,c[:,-1:],c[:,-1:]],1).reshape(-1,3),only,16);W=gaussian_filter(W.reshape(m,k,-1),(4,3,0),mode='nearest').reshape(m*k,-1);trunk=weights(P,G);W=W*(1-rigid)+trunk*rigid
    put(mat,P,turn(P,grid(m,k),way),np.stack([np.repeat(s,k),across.ravel()],1),D.ravel(),stitch,shade,1.,W,web=web)
    if ends:
        for e in (0,m-1):
            q=V[e];z=np.vstack([q,q.mean(0)]);tri=np.array([[a,(a+1)%k,k] for a in range(k)]);put(mat,z,turn(z,tri,(t[e] if e else -t[e])),np.zeros((k+1,2)),.0003,0.,.3,1.,np.repeat(W[e*k:e*k+1],k+1,0))
    return top,cn,b,W.reshape(m,k,-1)
def girth():
    """Two billets, two buckles just below the flap, a hand of elastic, the leather with its
    rolled edges, and the shield that keeps his own studs off his belly when he folds his forelegs."""
    left=[[.226,1.30,-.318],[.232,1.22,-.322],[.243,1.14,-.310],[.262,1.065,-.280],[.288,1.000,-.232],[.314,.950,-.170],[.334,.915,-.095],[.342,.900,0]]
    full_=spline(mirror_(left),step=.0075);x,n=settle(full_,.0010,taut=40,slide=4);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];L=s[-1]
    cut=lambda a,b:(lambda k:(x[k],n[k]))(np.where((s>=a)&(s<=b))[0]);one=lambda w:(lambda u:np.full(len(u),w));flat=lambda h:(lambda v,u:h*(1-.35*abs(v)**8)+0*u)
    y0=.142;over=lambda off:(lambda x:off+.0125*ez(1.088,1.122,x[:,1]))
    for a,b,sg in ((0,y0+.012,1),(L-y0-.012,L,-1)):
        for o in (-.0225,.0225):
            xx,nn=cut(a,b);t=unit(np.gradient(xx,axis=0));bb=unit(np.cross(t,nn));bb*=np.sign(bb[:,:1].mean());q,qn,_=near(xx+bb*o);ribbon((q,nn),one(.0120),one(.0120),over(.0030),flat(.0042),cols=7,stitch=1.,shade=.46,only=G,rigid=1.)
            k=int(np.argmin(abs(s[(s>=a)&(s<=b)]-(y0 if sg>0 else L-y0))));roller(q[k]+nn[k]*(.0042+over(.0005)(q[k][None])[0]),nn[k],t[k]*sg,bb[k],.024)
    # Elastic: three woven bands side by side between buckle and leather, ribbed by the shader.
    ribs=lambda v,u:.0030+.0010*np.cos(v*np.pi*3)**2+0*u
    for a,b in ((y0+.006,y0+.066),(L-y0-.066,L-y0-.006)):ribbon(cut(a,b),one(.0400),one(.0400),over(.0016),ribs,cols=19,stitch=0.,shade=.5,only=None,web=1)
    c0,c1=y0+.055,L-y0-.055;shape=lambda v,u:.0050+.0045*(1-abs(v)**4)-.0014*np.exp(-((abs(v)-.80)/.05)**2)+0*u;wide=lambda u:.0425-.004*np.exp(-((np.minimum(u,1-u))/.05)**2)
    ribbon(cut(c0,c1),wide,wide,over(.0012),shape,cols=21,stitch=1.,shade=.48)
    # The shield: narrow at the sides, a wide tongue under the breastbone, longer behind.
    h=.205;mid=L/2;w_=lambda u:np.clip(abs(u-.5)*2,0,1);bell=lambda u,p,q:(1-w_(u)**p)**q
    ribbon(cut(mid-h,mid+h),lambda u:.030+.052*bell(u,2.6,.9),lambda u:.030+.088*bell(u,2.2,.9),.0092,lambda v,u:.0042+.0022*(1-abs(v)**6)+0*u,cols=33,stitch=1.,shade=.56)
    k=int(np.argmin(abs(s-mid)));tt=unit(x[k+1]-x[k-1]);bb=unit(np.cross(tt,n[k]));bb*=np.sign(bb[0]);w=weights(x[k][None],G)[0]
    ring(x[k]+n[k]*.0190+bb*.012,n[k],.0140,.0023,w=w,n=28)
def roller(x,n,t,b,width):
    """A girth buckle: a strong frame with a roller on the bar that takes the pull, and its tongue."""
    h=width/2+.0040;l=.0135;w=weights(x[None],G)[0];c=[x+b*h+t*l,x-b*h+t*l,x-b*h-t*l,x+b*h-t*l];pts=[]
    for i in range(4):
        A,B=c[i],c[(i+1)%4];pts+=[A+(B-A)*k for k in (.10,.3,.5,.7,.90)]
    tube(np.array(pts)+n*.0040,.0021,'metal',True,8,w,step=.003);tube([x-t*l+b*h*.82+n*.0040,x-t*l-b*h*.82+n*.0040],.0032,'metal',False,10,w,step=.004);tube([x+t*l*.95+n*.0040,x+n*.0062,x-t*l*1.15+n*.0072],.0015,'metal',False,6,w,step=.003)
def mirror_(pts):
    a=np.array(pts,float);return np.vstack([a,a[-2::-1]*M])
def saddle():
    cloth();fleece();E,out=seat();foot=cantle(E,out);pommel(E,out)
    near_=E[(E[:,2]<=0)];c=charted(near_);o=c[:,0].argsort();x_,a_,h_=c[o].T;a_,h_=gaussian_filter1d(a_,2),gaussian_filter1d(h_,2);ra=lambda x:np.interp(x,x_,a_);rh=lambda x:np.interp(x,x_,h_)
    f=charted(foot[foot[:,2]<=-.004]);o=f[:,0].argsort();fx,fa,fh=f[o].T;under=lambda x:np.interp(x,np.r_[fx,.0,.08,.20,.30],np.r_[gaussian_filter1d(fh,2),.058,.040,.032,.036])
    def hang(x,a,low,off,run):
        t=np.clip((a-ra(x))/run,0,1);k=(1-t)**1.7*(1+.9*t);return low+(np.maximum(rh(x)-off,low)-low)*k
    def near_side():
        # The two panels. What shows is the end behind, with a gusset, and the round front below the head.
        pn=[[.268,.036],[.288,.070],[.286,.116],[.250,.165],[.18,.196],[.08,.206],[-.02,.204],[-.085,.196],[-.140,.181],[-.189,.158],[-.226,.126],[-.244,.094],[-.241,.063],[-.219,.044],[-.17,.036],[-.10,.034],[.10,.032]]
        def lid(x,a):
            # Under skirt and flap it runs out thin, there the leg wants to be near the horse.
            thin=ez(-.085,.02,x)*ez(.0,.05,a-ra(x)+.01);return np.maximum(under(x)+.004,.026)*(1-.10*np.exp(-((a-.034)/.02)**2))*(1-thin)+.0225*thin
        # Behind it is stuffed round and sweeps up off the wool, so that nothing pokes into the loins.
        pillow(flow(pn),lambda x,a:.0125+.014*ez(-.14,-.245,x),lid,lambda e:.010+.012*ez(.0,-.10,e[:,0])+.012*ez(-.14,-.22,e[:,0]),shade=.46,gusset=(-.62,.62),soft=.006,step=.0120,rows=11)
        f0=[[.262,.100],[.330,.126],[.392,.180],[.424,.255],[.420,.335],[.388,.415],[.338,.492],[.276,.552],[.200,.580],[.126,.566],[.074,.520],[.044,.445],[.022,.345],[.004,.250],[-.014,.175],[-.022,.120],[.02,.085],[.14,.085]]
        s0=np.array(f0);f0=flow(f0)
        # Sweat flap: a finger's breadth of it looks out in front.
        s0[1:8]+=[[.004,.0],[.010,.002],[.012,.004],[.012,.004],[.010,.004],[.006,.003],[.002,.0]];leaf(flow(s0),lambda x,a,d:hang(x,a,.0150,.016,.12),.0038,stitch=0.,shade=.40,wall=.012,step=.0165)
        def knee(x,a,d):
            """The roll in front of the knee, and a small block behind the calf."""
            roll=np.exp(-((d-.030)/.0150)**2)*ez(.270,.350,x)*ez(.455,.355,a)*ez(.150,.215,a);calf=np.exp(-((d-.030)/.014)**2)*ez(.13,.06,x)*ez(.36,.42,a)*ez(.54,.48,a);return hang(x,a,.0212,.010,.12)+.0095*roll+.0030*calf
        leaf(f0,knee,.0042,stitch=.9,shade=.5,wall=.008)
        # The skirt is sewn into the seam under the edge of the seat and bulges over bar and buckle.
        top=[[x,ra(x)-.003] for x in np.linspace(-.070,.262,24)];low=spline([[.262,ra(.262)-.003,0],[.294,.100,0],[.308,.142,0],[.301,.188,0],[.264,.222,0],[.208,.238,0],[.145,.235,0],[.090,.222,0],[.040,.211,0],[-.008,.200,0],[-.040,.186,0],[-.060,.163,0],[-.069,.145,0],[-.070,ra(-.07)-.003,0]],step=.004)[1:-1,:2]
        leaf(np.vstack([top,low]),lambda x,a,d:hang(x,a,.0272,.0035,.105)+.0085*np.exp(-((x-.115)/.085)**2-((a-.165)/.050)**2)*ez(0,.02,d),.0036,stitch=1.,shade=.52,soft=.004,wall=.010,step=.0120)
    both(near_side);girth()
    # Rings for the breastplate on both sides of the head, and the nails of the skirts.
    for s in (-1,1):
        r=np.array([.262,1.652,.079*s]);ring(r,[.35,.45,s],.0085,.0017,w=RIGID[0],n=18)
        for x,dy in ((.236,.004),(-.040,.006)):
            i=np.argmin(np.linalg.norm(E-[x,np.interp(x,EDGE[::-1,0],EDGE[::-1,2]),s*np.interp(x,EDGE[::-1,0],EDGE[::-1,1])],axis=1));q=E[i]+out[i]*.0052-[0,dy+.004,0];ring(q,out[i]+[0,.35,0],.0021,.0021,w=RIGID[0],n=10)

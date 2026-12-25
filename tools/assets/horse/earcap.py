"""The ear bonnet: a cap of crocheted yarn with a cord round its hem and round the two holes for the ears, and in each
hole a sleeve of fine jersey. A sleeve is drawn over the ear like a stocking: it goes straight from rim to rim across the
opening and sinks in a little there, and it is sewn together along the inner rim.

Colours: r is the way to the edge (EDGE in web/costume/bonnet.ts), g is 0 for the cap, .15 where it ends at an ear, and
for a sleeve .5 at the seam and 1 a centimetre beside it, b is how much sky it sees."""
from fitting import *
from scipy.interpolate import PchipInterpolator
from scipy.spatial import ConvexHull
EDGE=.10;ALONG=unit(np.array([.67159,.686069,-.27976]));OPENS=unit(np.array([.6419,-.7273,-.2428]));SIDE=np.cross(ALONG,OPENS)
EAR=RR[:,J['LEar']]
def rings(low=-.158,n=64,turns=96):
    """The ear cut across its length every few millimetres. Of every cut the hull as a support function of the angle."""
    t=LEFT_F[(EAR[LEFT_F]>.30).all(1)];u=P@ALONG;top=u[EAR>.9][P[EAR>.9][:,2]<0].max();a=np.linspace(0,2*np.pi,turns,endpoint=False);D=np.stack([np.cos(a),np.sin(a)],1)
    flat=lambda p:np.stack([p@OPENS,p@SIDE],-1);cuts=np.linspace(-.124,-.015,38);H=[]
    for c in cuts:
        s=u[t]-top-c;pts=[]
        for i,j in((0,1),(1,2),(2,0)):
            k=s[:,i]*s[:,j]<0;w=(s[k,i]/(s[k,i]-s[k,j]))[:,None];pts.append(P[t[k,i]]*(1-w)+P[t[k,j]]*w)
        q=flat(np.vstack(pts));H.append((q@D.T).max(0))
    # A support function is a middle and a shape around it.
    H=np.array(H);mid=np.stack([(H*D[:,k]).mean(1)*2 for k in(0,1)],1);soft=lambda x,s:gaussian_filter(np.pad(x,((12,12),(0,0)),mode='reflect',reflect_type='odd'),s,mode=('nearest','wrap'))[12:-12];own=soft(H-mid@D.T,(1.6,1.6));mid=soft(mid,(1.6,0))
    lv=np.r_[np.linspace(low,-.018,n-14),-.018+.0210*np.sin(np.linspace(0,np.pi/2,15)[1:])];m=np.stack([np.interp(lv,cuts,mid[:,k]) for k in(0,1)],1);o=np.stack([np.interp(lv,cuts,own[:,k]) for k in range(turns)],1)
    # Below the lowest cut it goes on down as it came, a little narrower, and ends under the cap.
    s0=(mid[6]-mid[0])/(cuts[6]-cuts[0]);d=np.minimum(lv-cuts[0],0);m+=d[:,None]*s0;s1=(mid[-1]-mid[-7])/(cuts[-1]-cuts[-7]);e=np.maximum(lv-cuts[-1],0);m+=e[:,None]*s1
    return top,lv,m,o,a,D,flat
TOP,LV,MID,OWN,ANGLE,DIR,FLAT=rings()
LIFT=.0022;ROOT=np.array([1.160,2.044,-.089])
ints=lambda f:np.asfortranarray(np.asarray(f).astype(np.int64))
# Every ring as points by the angle of its normal: 0 looks where the ear opens, 90 degrees along SIDE.
_h=(OWN+LIFT)*(np.clip(1-(np.maximum(LV+.018,0)/.0212)**1.7,0,1)**.62)[:,None];_d=(np.roll(_h,-1,1)-np.roll(_h,1,1))/(2*(ANGLE[1]-ANGLE[0]));SHELL=MID[:,None]+_h[...,None]*DIR+_d[...,None]*np.stack([-DIR[:,1],DIR[:,0]],1)
_a=np.degrees(ANGLE);_a=(_a-35+180)%360-180
# Where the cap ends round the ear, lower at the front, where the opening runs out over the cheek.
RING=-.1195-.0135*np.exp(-(_a/42)**2)
def at(lv,off=0.,curl=1.15,start=.004):
    """One point for every angle, each at a height of its own. Below the hem of the cap the sleeve is gathered in under it."""
    lv=np.broadcast_to(lv,ANGLE.shape);k=np.clip(np.interp(lv,LV,np.arange(len(LV))),0,len(LV)-1.001);i=k.astype(int);w=(k-i)[:,None];j=np.arange(len(ANGLE));q=SHELL[i,j]*(1-w)+SHELL[i+1,j]*w
    return q+(off-curl*np.maximum(RING-start-lv,0))[:,None]*DIR
def round_(lv):
    """The angle of every point of that ring as seen from its middle."""
    q=at(lv);c=np.stack([np.interp(lv if np.ndim(lv) else np.full(len(q),lv),LV,MID[:,k]) for k in(0,1)],1);return np.unwrap(np.arctan2(*(q-c).T[::-1]))
def solid(q,lv):return q@np.stack([OPENS,SIDE])+ALONG*(TOP+np.asarray(lv))[...,None]
def sleeve(around=72):
    # The seam lies on the inner rim. From there round the back and over the opening.
    q=at(-.07);first=int(np.argmax((q-q.mean(0))@unit(np.array([.55,-.84]))));rows=[]
    for k in np.linspace(0,1,len(LV)-14):rows.append((RING-.019)*(1-k)-.018*k)
    rows=np.array(rows+[np.full(len(ANGLE),v) for v in LV[-14:]]);X,T_,U=[],[],[]
    for lv in rows:
        q=np.c_[at(lv),lv];q=np.roll(q,-first,0);q=np.vstack([q,q[:1]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],around+1);X.append(np.stack([np.interp(t,s,q[:,i]) for i in range(3)],1));T_.append(t)
    q=np.array(X);t=np.array(T_);lv=q[...,2];nv=around+1;nu=len(rows);x=solid(q[...,:2],lv);c=x[:,:-1].mean(1)
    ringed=np.interp(np.linspace(0,1,nv),np.linspace(0,1,len(ANGLE)+1),np.r_[np.roll(RING,-first),RING[first]]);over=lv-ringed[None]
    g=grid(nu,nv);n=export.normals(x.reshape(-1,3),g).reshape(x.shape);n[:,0]=n[:,-1]=unit(n[:,0]+n[:,-1])
    if ((x-c[:,None])*n).sum()<0:g=g[:,::-1];n=-n
    # Where it goes across the opening it sinks in: a stocking is drawn into a hollow, never to its bottom.
    far=np.abs(near(x.reshape(-1,3))[2]).reshape(nu,nv)-LIFT;front=ease(.05,.6,n@OPENS);hollow=np.minimum(.45*np.clip(far-.001,0,None),.009)*front*ease(.002,.030,over)*ease(-.002,-.030,lv)
    hollow=gaussian_filter(np.pad(hollow[:,:-1],((8,8),(0,0)),mode='edge'),(1.8,1.4),mode=('nearest','wrap'))[8:-8];hollow=np.c_[hollow,hollow[:,:1]];deep=hollow/.009
    # Two or three soft folds from the root up the opening, and the furrow of the seam.
    side=np.minimum(t,t[:,-1:]-t);folds=.0010*np.sin(2*np.pi*(t/.0145+over*7))*np.clip(deep*1.5,0,1)*np.exp(-(np.maximum(over,0)/.040)**2);furrow=.0009*np.exp(-(side/.0011)**2)*ease(-.004,-.02,lv)
    x=x-n*(hollow+folds+furrow)[...,None];x[:,-1]=x[:,0];n=export.normals(x.reshape(-1,3),g).reshape(x.shape);n[:,0]=n[:,-1]=unit(n[:,0]+n[:,-1])
    if ((x-c[:,None])*n).sum()<0:n=-n
    n[-1]=unit(n[-1].mean(0));sky=(1-.42*deep)*(1-.45*np.exp(-np.clip(over,0,None)/.007));foot=lv-lv[:1]
    col=np.stack([np.clip(foot/EDGE+.5,0,1),.5+.5*np.clip(side/.01,0,1),sky,np.full(t.shape,.5)],-1).reshape(-1,4)
    y=x.reshape(-1,3);r=weights(y);on=ease(-.012,.006,over).reshape(-1,1);r=r*(1-on);r[:,J['LEar']]+=on[:,0]
    add('knit',y,g,np.stack([t-t[:,-1:]/2,lv],-1).reshape(-1,2),col,r,n=n.reshape(-1,3))
    # The tip.
    tip=np.r_[(nu-1)*nv+np.arange(nv-1)];m=len(y);add('knit',np.vstack([y[tip],y[tip].mean(0)+unit(n[-1,0])*.0002]),np.stack([np.arange(nv-1),(np.arange(nv-1)+1)%(nv-1),np.full(nv-1,nv-1)],1)[:,::1 if np.cross(y[tip[1]]-y[tip[0]],y[tip].mean(0)-y[tip[0]])@n[-1,0]>0 else -1],np.zeros((nv,2)),np.tile([1,1,1,.5],(nv,1)),np.repeat(r[tip[:1]],nv,0),n=np.repeat(n[-1,:1],nv,0))
def cord():
    """The cord that is sewn over the join, drawn by the same lines as the one along the hem."""
    n0=len(parts['knit']) if 'knit' in parts else 0;x=solid(at(RING,.0014),RING);x=np.stack([gaussian_filter1d(x[:,k],1.5,mode='wrap') for k in range(3)],1);tube(x,.0021,'knit',True,8,None,step=.004,smooth_=True)
    # Two turns of its strands fit once round.
    for a in parts['knit'][n0:]:a['c'][:]=[.52,0,1,.5];a['uv'][:,1]*=.018/(2*np.pi*.0021)
def hem(x,y,z):
    """Below nought is outside: over the forehead in a point, back below the ears, and up behind them."""
    line=PchipInterpolator([0,.022,.045,.085,.12,.16],[1.905,1.927,1.952,1.977,1.974,1.955])(np.minimum(abs(z),.16));a=y-line;b=x-1.055
    k=.022;h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def outline(v,f,s):
    """Points along the line where s goes through nought, two millimetres apart."""
    pts=[]
    a,b=[],[]
    for i,j,k in((0,1,2),(1,2,0),(2,0,1)):
        p,q,r=s[f[:,i]],s[f[:,j]],s[f[:,k]];o=(p*q<0)&(p*r<0);wa=(p[o]/(p[o]-q[o]))[:,None];wb=(p[o]/(p[o]-r[o]))[:,None];a.append(v[f[o,i]]*(1-wa)+v[f[o,j]]*wa);b.append(v[f[o,i]]*(1-wb)+v[f[o,k]]*wb)
    a=np.vstack(a);b=np.vstack(b);return np.vstack([a+(b-a)*w for w in np.linspace(0,1,9)])
def within(x):
    """How far points of the left side lie outside the ear in its sleeve, how high they lie along it, and the ring there."""
    lv=x@ALONG-TOP;out=np.full(len(x),.05);ring=np.full(len(x),RING.max());o=np.where((lv>LV[0])&(np.linalg.norm(x-ROOT-ALONG*.05,axis=1)<.16))[0]
    q=np.stack([at(l) for l in LV]);c=MID[:,None];r=np.linalg.norm(q-c,axis=2);a=np.arctan2((q-c)[...,1],(q-c)[...,0]);even=np.linspace(-np.pi,np.pi,181);far=np.stack([np.interp(even,*(lambda k:(a[i][k],r[i][k]))(np.argsort(a[i])),period=2*np.pi) for i in range(len(LV))])
    k=np.clip(np.interp(lv[o],LV,np.arange(len(LV))),0,len(LV)-1.001);i=k.astype(int);w=k-i;m=MID[i]*(1-w)[:,None]+MID[i+1]*w[:,None];d=FLAT(x[o])-m;t=(np.arctan2(d[:,1],d[:,0])+np.pi)/(2*np.pi)*180;j=np.clip(t.astype(int),0,179);u=t-j
    reach=(far[i,j]*(1-u)+far[i,j+1]*u)*(1-w)+(far[i+1,j]*(1-u)+far[i+1,j+1]*u)*w;out[o]=np.hypot(*d.T)-reach
    b=round_(RING)%(2*np.pi);k=np.argsort(b);ring[o]=np.interp(np.arctan2(d[:,1],d[:,0])%(2*np.pi),b[k],RING[k],period=2*np.pi);return out,lv,ring
WIDE=.012   # a hollow narrower than twice this the yarn goes straight across
def cap():
    # The head with its ears in their sleeves, as distances in a grid. It is blown up by WIDE and let down again, which fills every pit.
    h=.003;ax=[np.arange(l,u,h) for l,u in((.995,1.345),(1.845,2.150))]+[np.arange(-65,1)*h];X=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    d=near(X)[2];out,lv,ring=within(X);d=np.minimum(d,np.maximum(out,ring-.010-lv))
    def full(d):d=d.reshape(len(ax[0]),len(ax[1]),-1);return np.concatenate([d,d[:,:,-2::-1]],2)
    zz=np.arange(-65,66)*h;G=np.stack(np.meshgrid(ax[0],ax[1],zz,indexing='ij'),-1)
    def skin_(d,level):
        n=d.shape;v,f,_=igl.marching_cubes(np.asfortranarray(d.transpose(2,1,0).reshape(-1)),np.asfortranarray(G.transpose(2,1,0,3).reshape(-1,3)),*n,level);return v,f
    v,f=skin_(full(d),WIDE);box=igl.AABB();v,f=np.asfortranarray(v),ints(f);box.init(v,f);X_=np.asfortranarray(X);k=np.where(d<WIDE)[0];e=np.zeros(len(X))
    e[k]=np.sqrt(np.asarray(box.squared_distance(v,f,np.asfortranarray(X_[k]))[0]));e[d>=WIDE]=(WIDE-d[d>=WIDE]);e=gaussian_filter(full(e),.8);v,f=skin_(-e,-(WIDE-.0030))
    f=np.asarray(f);v=np.asarray(v);A=igl.adjacency_matrix(ints(f)).astype(float);A=A.multiply(1/np.maximum(A.sum(1),1)).tocsr()
    for _ in range(3):v=v+.5*(A@v-v);v=v-.52*(A@v-v)
    # At the ear it is drawn to the sleeve.
    side=np.where(v[:,2:]>0,M,1);w=v*side;out,lv,ring=within(w);by=np.exp(-(np.maximum(ring-lv,0)/.006)**2)*(1-ease(.003,.009,abs(out)))*(lv>ring-.02);c=FLAT(w)-np.stack([np.interp(lv,LV,MID[:,k]) for k in(0,1)],1);w=w-(unit(c)*(by*(out-.0010))[:,None])@np.stack([OPENS,SIDE]);v=w*side
    out=within(w)[0];ear_=np.where(out<.03,np.where((lv>ring+.02)&(out<.012),-1.,np.maximum(ring-lv,out-.0024)),1.);line_=hem(*v.T);s=np.minimum(line_,ear_);keep=(s>-.012)[f].all(1)&(v[f][...,0]<1.34).all(1);hole=ear_<line_;d=cKDTree(outline(v,f,s)).query(v)[0]*np.sign(s)
    lab=igl.facet_components(ints(f[keep]))[1];k,g=np.unique(f[keep][lab==np.bincount(lab).argmax()],return_inverse=True);f=g.reshape(-1,3);v,d,over,hole=v[k],d[k],ear_[k],hole[k];n=export.normals(v,f)
    if (n*near(v)[1]).sum()<0:f=f[:,::-1];n=-n
    uv=flat_(v,f);sky=1-.34*np.exp(-np.clip(over,0,None)/.010)
    add('knit',v,f,uv,np.stack([np.clip(d/EDGE+.5,0,1),.15*hole,sky,np.full(len(v),.5)],1),weights(v),n=n);print('cap',len(f),'triangles')
# Laid flat with as little stretch as it can be, so the loops are of one size all over.
def flat_(v,f,rounds=60):
    e=np.stack([v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]],1);X=unit(e[:,0]);Z=unit(np.cross(e[:,0],e[:,1]));Y=np.cross(Z,X);lx=np.stack([np.zeros((len(f),2)),np.stack([(e[:,0]*X).sum(1),(e[:,0]*Y).sum(1)],1),np.stack([(e[:,1]*X).sum(1),(e[:,1]*Y).sum(1)],1)],1)
    # Start: the way across the head and the way down the face. Then every triangle is turned, not stretched, and all are joined again.
    ax=unit(np.array([.42,-.9,0]));y=v@ax;a=np.arctan2(v[:,2],(v-[1.10,1.93,0])@np.array([.9,.42,0]));u=np.stack([a*.10,y],1)
    from scipy.sparse import coo_matrix,diags
    from scipy.sparse.linalg import splu
    cot=np.zeros((len(f),3))
    for k in range(3):p,q=lx[:,(k+1)%3]-lx[:,k],lx[:,(k+2)%3]-lx[:,k];cot[:,k]=np.clip((p*q).sum(1)/np.maximum(abs(p[:,0]*q[:,1]-p[:,1]*q[:,0]),1e-12),.05,20)
    I,J_,W=[],[],[]
    for k in range(3):a_,b_=f[:,(k+1)%3],f[:,(k+2)%3];I+=[a_,b_];J_+=[b_,a_];W+=[cot[:,k]]*2
    W_=coo_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J_))),shape=(len(v),)*2).tocsr();L=diags(np.asarray(W_.sum(1)).ravel())-W_+diags(np.eye(1,len(v),0)[0]);lu=splu(L.tocsc())
    for _ in range(rounds):
        S=np.zeros((len(f),2,2))
        for k in range(3):
            a_,b_=(k+1)%3,(k+2)%3;S+=cot[:,k,None,None]*np.einsum('ni,nj->nij',u[f[:,a_]]-u[f[:,b_]],lx[:,a_]-lx[:,b_])
        c,s=S[:,0,0]+S[:,1,1],S[:,1,0]-S[:,0,1];h=np.maximum(np.hypot(c,s),1e-12);R=np.stack([np.stack([c/h,-s/h],1),np.stack([s/h,c/h],1)],1);B=np.zeros((len(v),2))
        for k in range(3):
            a_,b_=(k+1)%3,(k+2)%3;q=cot[:,k,None]*np.einsum('nij,nj->ni',R,lx[:,a_]-lx[:,b_]);np.add.at(B,f[:,a_],q);np.add.at(B,f[:,b_],-q)
        u=lu.solve(B)
    p,q=u[f[:,1]]-u[f[:,0]],u[f[:,2]]-u[f[:,0]];ar=(p[:,0]*q[:,1]-p[:,1]*q[:,0])/np.linalg.norm(np.cross(e[:,0],e[:,1]),axis=1);print('laid flat: area',np.percentile(ar,[1,10,50,90,99]).round(2));return u

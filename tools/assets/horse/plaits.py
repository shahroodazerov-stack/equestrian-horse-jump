"""BODY=body-before-head.glb python3 plaits.py WORK OUT
Show plaits, their thread, the hairs that escape from them, and the feelers.

The mane is parted into fifteen bunches, from a hand before the saddle pad to the headpiece. The hair of
each is combed over the crest to the right and drawn together, tight and flat on the skin, in a small
triangle. Below the edge it is plaited, rolled up into a rosette and sewn flat against the side of the neck,
where the mane falls: most of it lies on the skin and its upper rim just breaks the outline. Standing on the
crest they were pegs, with sky between them and the neck, as soon as he arched it. The rosette is stiff and
hangs on one place of the skin, the hair drawn into it stretches with the skin it grows from, so the crest
stays one line of hair however the neck bends. Out of the parting stand the short hairs that no plait takes
in, and no two rosettes are alike. WORK may be empty: the body is read from BODY, which has to be one from
before head.py (git show 5bfd8f4e^:public/horse/body.glb), for the page draws feelers and forelock in itself."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fitting import *
rng=np.random.default_rng(1911)
CR=np.array(fit['crest'])[:,:2]
xs=np.linspace(CR[0,0],CR[-1,0]+.03,90);prof=near(np.c_[xs,np.interp(xs,CR[:,0],CR[:,1])+.02,0*xs])[0];S_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))]
def crest(s):return np.array([np.interp(s,S_,prof[:,k]) for k in range(3)])
def along(x):return float(np.interp(x,prof[:,0],S_))
NECK=['Spine','NeckRoot','Neck','Nape','Poll']
turn=lambda v,k,a:v*np.cos(a)+np.cross(k,v)*np.sin(a)+k*(k@v)*(1-np.cos(a))
def surface(mat,pos,g,uv,tone,w,sky=1.,root=.3):
    """A sheet of hair: tone, place between root and tip, light, freedom."""
    n=len(pos);col=np.stack([np.broadcast_to(tone,(n,)),np.broadcast_to(root,(n,)),np.broadcast_to(sky,(n,)),np.zeros(n)],1);add(mat,pos,g,uv,col,np.repeat(w[None],n,0))
def fan(loop,out,top,ring_,bulge,w,mat='plaits',nv=9):
    """Hair drawn from a loop of roots on the skin to the neck of the knot."""
    nu=len(loop);k=np.linspace(0,1,nv);pos=np.zeros((nu,nv,3));lump=np.convolve(np.tile(rng.normal(size=nu-1),3),[.25,.5,.25],'same')[nu-1:2*nu-2];lump=np.r_[lump,lump[0]]
    for i in range(nu):
        a,e=loop[i],ring_[i];m=(a+e)/2+out[i]*bulge*(1+.12*lump[i])+top*bulge*.75;pos[i]=((1-k)**2)[:,None]*a+(2*k*(1-k))[:,None]*m+(k*k)[:,None]*e
        # single strands stand a hair's breadth proud of their neighbours
        pos[i]+=out[i]*(.00055*lump[i]*np.sin(np.pi*k)**.6)[:,None]
    q=pos.reshape(-1,3);g=grid(nu,nv);c=q.mean(0)
    f=np.cross(q[g[:,1]]-q[g[:,0]],q[g[:,2]]-q[g[:,0]]);g=g if ((f*(q[g[:,0]]-c)).sum(1)).sum()>0 else g[:,::-1]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(loop,axis=0),axis=1))];uv=np.stack([np.repeat(s/.032,nv),np.tile(.10+.30*k,nu)],1);surface(mat,q,g,uv,np.repeat(.45+.13*lump,nv).clip(.1,.9),w,np.tile(np.interp(k,[0,.25,1],[.55,1,.85]),nu),np.tile(.12+.25*k,nu))
def braid(path,nrm,r,mat,w,tone,turns,sides=8):
    """Three strands woven flat along the path, each flattened where it dives under."""
    path=np.asarray(path);n=len(path);t=unit(np.gradient(path,axis=0));nn=unit(nrm-t*(nrm*t).sum(1)[:,None]);b=np.cross(t,nn);s=np.linspace(0,1,n);r=np.broadcast_to(r,(n,));th=np.linspace(0,2*np.pi,sides+1);first=2*np.pi*rng.random()
    for k in range(3):
        a=first+2*np.pi*(turns*s+k/3);x=path+b*(np.sin(a)*r*1.02)[:,None]+nn*(np.sin(2*a)*r*.46)[:,None];v=unit(np.gradient(x,axis=0));o=unit(nn-v*(nn*v).sum(1)[:,None]);q=np.cross(v,o)
        # A strand is a flat bundle, fullest where it lies on top.
        wide=r*.86*(1+.07*np.cos(2*a)+.05*rng.normal());high=r*(.66+.08*np.sin(2*a));pos=x[:,None]+q[:,None]*(wide[:,None]*np.cos(th))[...,None]+o[:,None]*(high[:,None]*np.sin(th))[...,None]
        m=unit(q[:,None]*(np.cos(th)/wide[:,None])[...,None]+o[:,None]*(np.sin(th)/high[:,None])[...,None]);f=grid(n,sides+1);p=pos.reshape(-1,3);fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);f=f if (fn*m.reshape(-1,3)[f[:,0]]).sum()>0 else f[:,::-1]
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];uv=np.stack([np.tile(th/(2*np.pi)*.60+.31*k+rng.random(),n),np.repeat(.15+L*4.5,sides+1)],1);N_=len(p)
        add(mat,p,f,uv,np.stack([np.full(N_,np.clip(tone+.10*(k-1)+.05*rng.normal(),.05,.95)),np.full(N_,.35),np.ones(N_),np.zeros(N_)],1),np.repeat(w[None],N_,0),n=m.reshape(-1,3))
def hair(root,d,L,r0,mat,w,droop=.25,bend=0.,rings=6):
    """One hair that tapers to nothing. Its last channel holds the true width in units of 0.6 mm."""
    d=unit(np.asarray(d,float));side=unit(np.cross(d,[.3,1.,.2]));k=np.linspace(0,1,rings);ln=root+d*(k*L)[:,None]+np.array([0,-1,0])*(k**2*L*droop)[:,None]+side*(np.sin(k*2.4)*bend*L)[:,None];rr=r0*np.interp(k,[0,.15,1],[.9,1,.10]);tube(ln,rr,mat,False,3,w,smooth_=False,shade=1.);q=parts[mat][-1];q['c'][:,0]=rng.random();q['c'][:,1]=np.repeat(k,4);q['c'][:,3]=np.repeat(rr/.0006,4)
class Down:
    """The way down the right side of the neck from one point of the crest: at(d,h,side) is a
    point d below the edge, h above the skin and side along the crest."""
    def __init__(s,c,tan,right,up,lean=0.,far=.06):
        s.tan=unit(tan);p=c.copy();way=unit(right*.8+up*.1);P_,N_=[],[]
        for _ in range(int(far/.004)+1):
            q,n_,_=near(p[None]);P_.append(q[0]);N_.append(n_[0]);m=unit(n_[0]-s.tan*(n_[0]@s.tan));way=unit(np.cross(s.tan,m)*np.sign(np.cross(s.tan,m)@way));p=q[0]+way*.004
        s.P=gaussian_filter1d(np.array(P_),1.2,axis=0,mode='nearest');s.N=unit(gaussian_filter1d(np.array(N_),1.6,axis=0,mode='nearest'));s.D=np.arange(len(P_))*.004;s.lean=lean
    def at(s,d,h,side=0.):
        d=np.atleast_1d(d);k=lambda A:np.stack([np.interp(d,s.D,A[:,j]) for j in range(3)],1);return k(s.P)+unit(k(s.N))*np.atleast_1d(h)[:,None]+s.tan*(np.atleast_1d(side)+s.lean*d)[:,None]
def button(way,line,size,w,tone,turns,ties,half=.0067):
    """The plait goes down flat, turns up on itself and is tucked in under its own root. line:
    where its middle runs, millimetres down and off the skin. ties: where thread holds it."""
    q=spline(np.c_[np.array(line,float)*.001*[1,size],np.zeros(len(line))],46);d,h=q[:,0],q[:,1];path=way.at(d,h);t=unit(np.gradient(path,axis=0));s=np.linspace(0,1,46)
    out=unit(np.cross(way.tan,t));out*=np.sign((out[0]@(way.at(d[:1],h[:1]+.01)-path[:1])[0]))
    r=half*size*np.interp(s,[0,.12,.42,.55,.80,.94,1],[.86,.93,.90,1.0,1.10,.86,.5])*(1+.05*np.sin(7*s+rng.random()*6))
    for x,_ in ties:r=r*(1-.17*np.exp(-((d-x*.001)/.0028)**2)*(h>.6*h.max()))
    braid(path,out,r,'plaits',w,tone,turns)
    top=h.max()+half*size*1.02
    for x,tilt in ties:
        th=np.linspace(0,2*np.pi,24,endpoint=False);hh=top*.50+top*.455*np.sin(th);x_=x*.001+tilt*np.cos(th)*.006;tube(way.at(x_,hh,np.cos(th)*np.abs(np.cos(th))**-.25*half*size*1.50),.00045,'thread',True,4,w,smooth_=False)
    return path,out,top
def bunch(i,s,width,size,rise):
    """rise: how far the rosette looks over the edge of the neck."""
    c=crest(s);tan=unit(crest(s+.008)-crest(s-.008));right=np.array([0,0,1.]);up=unit(np.cross(right,tan));up*=np.sign(up[1])
    way=Down(c,tan,right,up,rng.normal()*.10,.060);back=Down(c,tan,-right,up,0.,.024)
    # Down from the edge on the right, and over it to the left where d is below nought.
    def skin(d,h,side):
        d=np.atleast_1d(d);h=np.broadcast_to(h,d.shape);side=np.broadcast_to(side,d.shape);q=np.where((d>=0)[:,None],way.at(np.maximum(d,0),0*d),back.at(np.maximum(-d,0),0*d))+tan*side[:,None];q,n_,_=near(q);return q+n_*h[:,None],n_
    # The rosette: the plait runs round itself one and a half times, each turn a little higher on the last.
    turns=rng.uniform(1.42,1.66);k=np.linspace(0,1,44);g=rng.normal()*.30-2*np.pi*turns*k;rho=(.0112*(1-k)**.80+.0004)*size;oval=1+rng.normal()*.08;r=np.interp(k,[0,.10,.55,.86,1],[.0019,.0036,.0035,.0031,.0019])*size*(1+.05*np.sin(9*k+rng.random()*6))
    high=np.interp(k,[0,.45,.80,1],[.0030,.0046,.0082,.0078])*size;tilt=rng.normal(size=2)*.09
    def frame(d):
        p,n_=skin(d,0.,0.);n_=unit(n_[0]*.72+right*.42+tan*tilt[0]);u=unit(up-n_*(up@n_));return p[0],n_,u,np.cross(n_,u)
    def lay(d):
        p,n_,u,b=frame(d);e=u*np.cos(g)[:,None]*oval+b*np.sin(g)[:,None]/oval;return p+e*rho[:,None]+n_*high[:,None],e,n_,p,u,b
    lo,hi=.004,.045
    for _ in range(18):
        d=(lo+hi)/2;x=lay(d)[0];over=((x-c)@up+1.7*r*.8).max()
        if over>rise:lo=d
        else:hi=d
    d0=(lo+hi)/2;path,e,n_,p0,u,b=lay(d0);w=weights(p0[None],NECK)[0];tone=.40+.22*rng.random()
    v0=len(parts.get('plaits',[]));braid(path,unit(n_+e*(.55*rho/rho.max())[:,None]),r,'plaits',w,tone,rng.uniform(2.5,2.9),7);cloud=np.vstack([q['p'] for q in parts['plaits'][v0:]])-p0
    # The triangle: drawn over the edge from the parting on the left and gathered at the foot of the plait.
    nu,nv=19,10;U=np.linspace(-1,1,nu);K=np.linspace(0,1,nv);dl=-.0125;dn=max(.004,d0-.0085*size);lump=gaussian_filter1d(rng.normal(size=nu),.8);pos=np.zeros((nu,nv,3));ww=np.zeros((nu,nv,len(w)))
    for m in range(nu):
        side=U[m]*(width*.5*(1-K**.85)+.0062*size*K**.85);h=.0006+.0040*size*K**1.6*(1-.5*U[m]**2)+(.0010*lump[m]+.0006*(m%2))*np.sin(np.pi*np.clip(K*1.1,0,1))**.7;h[0]=-.0012
        pos[m]=skin(dl+.005*(rng.random()-.5)+.004*abs(U[m])**3+(dn-dl)*K,h*(1-.75*(abs(U[m])>.99)),side)[0];own=weights(pos[m],NECK);t=ease(.45,1.,K)[:,None];ww[m]=own*(1-t)+w*t
    q=pos.reshape(-1,3);f=grid(nu,nv);fn=np.cross(q[f[:,1]]-q[f[:,0]],q[f[:,2]]-q[f[:,0]]);f=f if (fn@(up+right)).sum()>0 else f[:,::-1];n=len(q)
    uv=np.stack([np.repeat(U*width*.5/.030+i*.37,nv),np.tile(.10+.32*K,nu)],1);col=np.stack([np.repeat((tone+.12*lump).clip(.1,.9),nv),np.tile(.14+.24*K,nu),np.tile(np.interp(K,[0,.3,1],[.75,1,.80]),nu),np.zeros(n)],1);add('plaits',q,f,uv,col,ww.reshape(n,-1))
    # Thread: two stitches over the rosette, drawn into the hair.
    for turn_ in (rng.normal()*.35+.45,rng.normal()*.35-.55):
        a=u*np.cos(turn_)+b*np.sin(turn_);z=np.cross(n_,a);t=np.linspace(-1,1,17)*.0140*size;off=rng.normal()*.0016;x,y,hgt=cloud@a,cloud@z,cloud@n_
        hh=np.array([hgt[(x-t_)**2+(y-off)**2<.0026**2].max(initial=.0015) for t_ in t]);hh=gaussian_filter1d(hh,1.6)-.0003;hh[[0,-1]]=.0005;tube(p0+a*t[:,None]+z*off+n_*hh[:,None],.00036,'thread',False,4,w,smooth_=False)
    def short(v,d,L,w_):hair(v,d,L*(.5+.9*rng.random()**2),.00012,'wisps',w_,.20,rng.normal()*.4,4)
    # A few ends have worked loose, most from the rim, where the plait turns.
    for _ in range(int(rng.integers(5,11))):
        m=int(rng.integers(0,30));short(path[m]+e[m]*r[m]*1.5+n_*r[m]*.4,e[m]+n_*rng.uniform(.1,.9)+b*rng.normal()*.6,.010,w)
    # Broken and new hair along the parting. It lies with the rest or stands up a little.
    for _ in range(int(rng.integers(16,26))):
        r_,rn=skin(np.array([rng.uniform(-.013,.010)]),0.,np.array([np.sign(rng.normal())*width*.5*(1-.25*rng.random())]));short(r_[0]-rn[0]*.0008,rn[0]*rng.uniform(.25,.9)+right*rng.uniform(.0,.9)+tan*(rng.normal()*.5-.15),.014,weights(r_,NECK)[0])
def neck(n=15):
    a,b=along(.507),along(1.030);at=a+(b-a)*np.linspace(0,1,n)**.97;at[1:-1]+=rng.normal(size=n-2)*.0013;cut=np.r_[a-(at[1]-at[0])/2,(at[1:]+at[:-1])/2,b+(at[-1]-at[-2])/2]
    for i in range(n):
        k=(i+.5)/n;bunch(i,at[i],cut[i+1]-cut[i],(1.0+.14*np.sin(np.pi*k**.8))*rng.uniform(.89,1.09),rng.uniform(.0060,.0115))
def forelock():
    """Drawn back from between the ears, plaited flat over the forehead and folded under above the browband."""
    w=weights(near(np.array([[1.17,2.09,0]]))[0],HEAD)[0];a=np.linspace(0,2*np.pi,41);sq=lambda v:np.sign(v)*np.abs(v)**.7;x0=1.137+.026*sq(np.cos(a));z0=.031*sq(np.sin(a))*np.interp(np.cos(a),[-1,1],[1.,.72]);root=near(np.c_[x0,np.interp(x0,[1.10,1.15,1.20],[2.10,2.095,2.08])+.01,z0]);loop=root[0]-root[1]*.0012;loop[-1]=loop[0]
    c=near(np.array([[1.166,2.10,0.]]))[0][0];side=np.array([0,0,1.]);way=Down(c,side,np.array([.75,-.65,0]),np.array([.65,.75,0]),.05,.09);nr=unit(way.N[0]*[1,1,0])
    mid=way.at(.002,.0085)[0];nk=mid+side*(np.sin(a)*.0098)[:,None]+nr*(np.cos(a)*-.0048)[:,None];out=unit(loop-loop.mean(0)+nr*.02);fan(loop,out,nr,nk,.0062,w)
    path,o,top=button(way,[(1,8.5),(12,8.2),(24,7.6),(40,7.0),(46,7.4),(49.5,9.6),(49,13.6),(44,16.0),(35,16.8),(27,15.4),(23.5,12.0),(27,9.6)],1.0,w,.5,2.6,[(27.5,.2),(29.5,-.3),(40,.3)],.0068)
    for _ in range(22):
        k=rng.uniform(.004,.050);x=rng.uniform(-1,1);v=way.at(k,(top if k>.026 else .0135)*(.72+.22*np.sqrt(1-x*x)),x*.0100)[0];hair(v,way.N[4]*.7+side*(x*.9+rng.normal()*.4)+np.array([.3,-.5,0])*rng.random(),rng.uniform(.006,.022),.00012,'wisps',w,.35,rng.normal()*.3)
    for _ in range(30):
        j=int(rng.integers(0,40));hair(loop[j],out[j]*.6+nr*.8+rng.normal(size=3)*.35,rng.uniform(.008,.028),.00012,'wisps',w,.35,rng.normal()*.3)
def feelers():
    """Long single hairs on the upper lip, under the chin and by the eye. Fine, few, and each its own length."""
    def sow(n,centre,spread,L,r0,lean,sd):
        got=0
        while got<n:
            c,nn,_=near((np.array(centre)*[1,1,sd]+rng.normal(size=3)*spread)[None]);c,nn=c[0],nn[0]
            if nn@np.array([lean[0],lean[1],lean[2]*sd])<-.2:continue
            hair(c-nn*.0008,nn+np.array(lean)*[1,1,sd]+rng.normal(size=3)*.28,L*rng.uniform(.4,1.3),r0*rng.uniform(1.0,1.6),'whiskers',weights(c[None])[0],.38,rng.normal()*.16,7);got+=1
    for sd in (-1,1):
        for q in ((16,(1.425,1.478,.045),(.018,.020,.018),.040,.00019,(.35,-.35,.5)),(6,(1.400,1.530,.060),(.016,.016,.010),.034,.00018,(.3,.0,.6)),(20,(1.335,1.438,.028),(.030,.010,.018),.046,.00020,(.1,-.9,.2)),(4,(1.330,1.495,.055),(.012,.008,.008),.022,.00013,(.2,-.5,.6)),(4,(1.272,1.800,.130),(.015,.008,.010),.044,.00019,(.3,-.4,.8)),(3,(1.262,1.884,.125),(.014,.006,.010),.036,.00019,(.3,.6,.7))):sow(*q,sd)
    # The beard of short soft hair under the chin.
    for _ in range(170):
        c,nn,_=near(np.array([[rng.normal(1.318,.030),1.43+rng.normal()*.006,rng.normal()*.020]]))
        if nn[0,1]>-.25:continue
        hair(c[0],nn[0]+rng.normal(size=3)*.25+[-.35,0,0],rng.uniform(.004,.011),.00011,'whiskers',weights(c)[0],.1,rng.normal()*.2,4)
neck();GROUP[0]=1;rng=np.random.default_rng(1913);forelock();GROUP[0]=0;rng=np.random.default_rng(1912);feelers()
# Join the many small pieces before they are shaded.
for k,v in parts.items():
    o=[]
    for g in sorted({b['g'] for b in v}):
        a=[b for b in v if b['g']==g];n=np.cumsum([0]+[len(b['p']) for b in a]);o.append(dict({j:np.vstack([b[j] for b in a]) for j in ('p','n','uv','c','w','run')},f=np.vstack([b['f']+i for b,i in zip(a,n)]),g=g,s=''))
    parts[k]=o
order=['plaits','thread','wisps','whiskers'];res=collect(order);export.pack(out+'/plaits.glb',res)
np.savez('plaits.npz',**{k+'_'+j:res[k][j] for k in order for j in ('p','f','n')})

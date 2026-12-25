"""python3 plaits.py WORK OUT
Show plaits, their thread, the hairs that escape from them, and the feelers.

The mane is parted into seventeen bunches, from a hand before the saddle pad
to the ears. Each is plaited, rolled up on itself and sewn to a button the size
of a walnut that sits on the crest, a little to the right, with its thread
across it. Hung flat against the neck they were lumps, and the last one lay on
the pad. Between two buttons lies hair drawn taut, and out of the parting stand
the short hairs that no plait takes in. The buttons stand evenly, as the groom
measures them with his comb, and still no two are alike. WORK may be empty: the
body is read from public/horse/body.glb."""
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
def bunch(i,s,width,size):
    """The plait stands up out of its square of hair, rolls over to the right, under itself and is sewn there."""
    c=crest(s);tan=unit(crest(s+.008)-crest(s-.008));right=np.array([0,0,1.]);up=unit(np.cross(right,tan));up*=np.sign(up[1]);w=weights(c[None],NECK)[0]
    a=np.linspace(0,2*np.pi,25);sq=lambda v:np.sign(v)*np.abs(v)**.55
    root=c+tan*(sq(np.cos(a))*(width*.5-.0008))[:,None]+right*(-.0020+.0165*sq(np.sin(a)))[:,None];q,n_,_=near(root+up*.012);root=q-n_*.0012;root[-1]=root[0]
    lean=rng.normal()*.16;axis=unit(tan+up*rng.normal()*.07+right*rng.normal()*.10);out=unit(right*np.cos(lean)-up*np.sin(lean)-axis*(axis@(right*np.cos(lean)-up*np.sin(lean))));top_=np.cross(axis,out);top_*=np.sign(top_@up)
    ctr=c+up*.0112*size+right*.0055
    # The roll: from the skin up on the left, over the top, down on the right and in under itself.
    g=np.linspace(-.62*np.pi,1.62*np.pi,34);k=np.linspace(0,1,34);R0=np.interp(k,[0,.12,.75,1],[.0098,.0090,.0082,.0042])*size
    path=ctr-out[None]*(np.cos(g)*R0)[:,None]+top_[None]*(np.sin(g)*R0*.94)[:,None]+axis*(np.linspace(-.0012,.0012,34)*rng.normal())[:,None]
    nr=unit(path-ctr);r=np.interp(k,[0,.10,.30,.80,1],[.0044,.0055,.0064,.0060,.0038])*size*(1+.04*np.sin(9*k+rng.random()*6));for_=.40+.22*rng.random()
    braid(path,nr,r,'plaits',w,for_,1.9*rng.uniform(.93,1.08),7)
    nk=ctr-top_*.0052*size+tan*(np.cos(a)*.0088*size)[:,None]+right*(np.sin(a)*.0066*size)[:,None];o=unit(tan*np.cos(a)[:,None]*.9+right*np.sin(a)[:,None]+up*.45);fan(root,o,-up,nk,.0021*size*rng.uniform(.85,1.18),w,nv=5)
    # Thread: once round the foot of the button, and twice over it.
    th=np.linspace(0,2*np.pi,18,endpoint=False)
    for x,t_ in ((.0010,.20),(-.0024,-.35)):
        e=.0090*size+r.max()*1.14;tube(ctr-out[None]*(np.cos(th)*e)[:,None]+top_[None]*(np.sin(th)*e*.95)[:,None]+axis*(x+.0022*t_*np.cos(th))[:,None],.00042,'thread',True,3,w,smooth_=False)
    def short(v,d,L):hair(v,d,L*(.55+.9*rng.random()**2),.00012,'wisps',w,.14,rng.normal()*.35,4)
    for _ in range(int(rng.integers(7,13))):
        g0=rng.uniform(-.2,1.15)*np.pi;n0=-out*np.cos(g0)+top_*np.sin(g0);x=rng.uniform(-1,1);short(ctr+n0*(R0[12]+r[12]*(1.0-.35*x*x))+axis*x*.0095*size,n0+axis*(x*.9+rng.normal()*.5),.011)
    # Broken and new hair along the parting, thickest where two bunches meet.
    for _ in range(int(rng.integers(20,30))):
        r_=near((c+tan*(np.sign(rng.normal())*width*.5+rng.normal()*.005)+up*.01+right*rng.uniform(-.012,.016))[None])[0][0];short(r_-up*.001,up+right*rng.normal(.30,.42)+tan*rng.normal()*.6-tan*.15,.019)
def neck(n=17):
    a,b=along(.475),along(1.092);cut=a+(b-a)*np.linspace(0,1,n+1)**.985;cut[1:-1]+=rng.normal(size=n-1)*.0011
    for i in range(n):
        k=(i+.5)/n;bunch(i,(cut[i]+cut[i+1])/2+rng.normal()*.0008,cut[i+1]-cut[i],(.98+.16*np.sin(np.pi*k**.8))*rng.uniform(.95,1.05))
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
neck();GROUP[0]=1;forelock();GROUP[0]=0;rng=np.random.default_rng(1912);feelers()
# Join the many small pieces before they are shaded.
for k,v in parts.items():
    o=[]
    for g in sorted({b['g'] for b in v}):
        a=[b for b in v if b['g']==g];n=np.cumsum([0]+[len(b['p']) for b in a]);o.append(dict({j:np.vstack([b[j] for b in a]) for j in ('p','n','uv','c','w')},f=np.vstack([b['f']+i for b,i in zip(a,n)]),g=g,s=''))
    parts[k]=o
order=['plaits','thread','wisps','whiskers'];res=collect(order);export.pack(out+'/plaits.glb',res)
np.savez('plaits.npz',**{k+'_'+j:res[k][j] for k in order for j in ('p','f','n')})

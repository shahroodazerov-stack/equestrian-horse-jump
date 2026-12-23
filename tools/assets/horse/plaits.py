"""python3 plaits.py WORK OUT
Show plaits, their thread, the hairs that escape from them, and the feelers.

The mane is parted into seventeen bunches. Each is drawn tight over the
crest to its right side, plaited, folded under itself and sewn, so that a
knot no wider than three fingers sits on the edge of the neck. Between two
knots lies a taut fan of hair, not a stalk. No two are alike. WORK may be
empty: the body is read from public/horse/body.glb."""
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
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(loop,axis=0),axis=1))];uv=np.stack([np.repeat(s/.070,nv),np.tile(.10+.30*k,nu)],1);surface(mat,q,g,uv,np.repeat(.45+.13*lump,nv).clip(.1,.9),w,np.tile(np.interp(k,[0,.25,1],[.55,1,.85]),nu),np.tile(.12+.25*k,nu))
def braid(path,nrm,r,mat,w,tone,turns,sides=8):
    """Three strands woven along the path, each flattened where it dives under."""
    path=np.asarray(path);n=len(path);t=unit(np.gradient(path,axis=0));nn=unit(nrm-t*(nrm*t).sum(1)[:,None]);b=np.cross(t,nn);s=np.linspace(0,1,n);r=np.broadcast_to(r,(n,))
    for k in range(3):
        a=2*np.pi*(turns*s+k/3);x=path+b*(np.sin(a)*r*.96)[:,None]+nn*(np.sin(2*a)*r*.55)[:,None];tube(x,r*.80,mat,False,sides,w,smooth_=False,shade=1.)
        q=parts[mat][-1];q['c'][:,0]=tone+.11*(k-1)+.05*rng.normal();q['c'][:,1]=.35;q['c'][:,3]=0;q['uv']=np.stack([np.tile(np.linspace(0,1,sides+1)*.42+.3*k,n),np.repeat(s*1.6,sides+1)],1)
def hair(root,d,L,r0,mat,w,droop=.25,bend=0.,rings=6):
    """One hair that tapers to nothing. Its last channel holds the true width in units of 0.6 mm."""
    d=unit(np.asarray(d,float));side=unit(np.cross(d,[.3,1.,.2]));k=np.linspace(0,1,rings);ln=root+d*(k*L)[:,None]+np.array([0,-1,0])*(k**2*L*droop)[:,None]+side*(np.sin(k*2.4)*bend*L)[:,None];rr=r0*np.interp(k,[0,.15,1],[.9,1,.10]);tube(ln,rr,mat,False,3,w,smooth_=False,shade=1.);q=parts[mat][-1];q['c'][:,0]=rng.random();q['c'][:,1]=np.repeat(k,4);q['c'][:,3]=np.repeat(rr/.0006,4)
def knot(neck,c,axis,down,right,size,w,mat='plaits',turns=1.45):
    """The plait folded under itself: a tight, slightly crooked coil round axis, sewn through the middle."""
    n=44;a=np.linspace(0,2*np.pi*turns,n);R0=np.interp(a,[0,1.6,a[-1]],[.0100,.0094,.0036])*size;e1=unit(right-axis*(right@axis));e2=np.cross(axis,e1);e2=e2*np.sign(e2@-down);ph=1.9-a
    wob=1+.10*np.sin(2*a+rng.random()*6.3);path=c+e1*(np.cos(ph)*R0*wob)[:,None]+e2*(np.sin(ph)*R0*1.12*wob)[:,None]+axis*(np.linspace(-.0042,.0042,n)*size*rng.choice([-1,1]))[:,None]
    k=np.linspace(0,1,7)[:,None];path=np.vstack([neck*(1-k[:-1])+path[0]*k[:-1],path]);nr=unit(path-c);m=len(path);r=np.interp(np.linspace(0,1,m),[0,.12,.5,.93,1],[.0050,.0058,.0060,.0046,.0008])*size;braid(path,nr,r,mat,w,.42+.25*rng.random(),3.6*turns*rng.uniform(.92,1.08))
    return e1,e2
def wrap(c,axis,r,w,t=.0006,flat=1.):
    """One turn of the thread. Four sides are enough for what is thinner than a match."""
    axis=unit(np.asarray(axis,float));a=unit(np.cross([0,1.,0],axis));b=np.cross(axis,a);th=np.linspace(0,2*np.pi,15,endpoint=False)[:,None];tube(np.asarray(c)+r*(a*np.cos(th)*flat+b*np.sin(th)),t,'thread',True,4,w,smooth_=False)
def bunch(i,s,width,size):
    c=crest(s);tan=unit(crest(s+.008)-crest(s-.008));right=np.array([0,0,1.]);up=unit(np.cross(right,tan));up*=np.sign(up[1]);w=weights(c[None],NECK)[0]
    lean=rng.normal()*.19;a=np.linspace(0,2*np.pi,33);sq=lambda v:np.sign(v)*np.abs(v)**.55
    root=c+tan*(sq(np.cos(a))*width*.50)[:,None]+right*(-.0015+.0125*sq(np.sin(a)))[:,None];q,n_,_=near(root+up*.012);root=q-n_*.0012;root[-1]=root[0]
    top=c+up*.0125*size+right*(.0125+.0015*rng.normal())+tan*rng.normal()*.0022;nk=top[None]+tan*(np.cos(a)*.0062*size)[:,None]+up*(np.sin(a)*-.0052*size)[:,None]+right*(.0012*np.sin(a))[:,None]
    out=unit(tan*np.cos(a)[:,None]*.9+right*np.sin(a)[:,None]+up*.35);fan(root,out,up,nk,.0098*size*rng.uniform(.90,1.12),w)
    wrap(top,unit(right*.75-up*.35+tan*lean),.0066*size,w)
    axis=unit(turn(tan,right,lean)+up*rng.normal()*.10+right*rng.normal()*.16);
    # Over the edge of the crest, resting on the neck.
    q_,n_,_=near((c+right*(.0265+.0015*rng.normal())*size**.5-up*.004)[None]);cc=q_[0]+n_[0]*(.0118+.0008*rng.normal())*size
    knot(top,cc,axis,-up,right,size,w)
    wrap(cc,axis,.0150*size,w,.0005,.97);wrap(cc+axis*.0012,unit(axis+right*.5),.0148*size,w,.0005,.97)
    # What will not stay in: hairs out of the knot and short new ones along the parting.
    for _ in range(int(rng.integers(5,10))):
        d=unit(rng.normal(size=3)*[1,.7,.7]+up*.55+right*.55);hair(cc+d*.0150*size,d+tan*rng.normal()*.5,rng.uniform(.007,.022),.00013,'wisps',w,.1,rng.normal()*.30)
    for _ in range(int(rng.integers(8,14))):
        r_=near((c+tan*(np.sign(rng.normal())*width*.5+rng.normal()*.004)+up*.01+right*rng.uniform(-.012,.010))[None])[0][0];hair(r_,up+right*rng.normal(.35,.35)+tan*rng.normal()*.5,rng.uniform(.006,.017),.00013,'wisps',w,.15,rng.normal()*.25)
def neck(n=17):
    a,b=along(.415),along(1.095);cut=np.linspace(0,1,n+1)**.97;cut[1:-1]+=rng.normal(size=n-1)*.0038;cut=a+(b-a)*cut
    for i in range(n):
        k=(i+.5)/n;bunch(i,(cut[i]+cut[i+1])/2,cut[i+1]-cut[i],(.94+.16*np.sin(np.pi*k**.8))*rng.uniform(.87,1.12))
def forelock():
    """Drawn back from between the ears, plaited over the forehead and folded under above the browband."""
    w=weights(near(np.array([[1.17,2.09,0]]))[0],HEAD)[0];a=np.linspace(0,2*np.pi,37);sq=lambda v:np.sign(v)*np.abs(v)**.7;x0=1.137+.026*sq(np.cos(a));z0=.031*sq(np.sin(a))*np.interp(np.cos(a),[-1,1],[1.,.72]);root=near(np.c_[x0,np.interp(x0,[1.10,1.15,1.20],[2.10,2.095,2.08])+.01,z0]);loop=root[0]-root[1]*.0012;loop[-1]=loop[0]
    xs_=np.linspace(1.168,1.214,34);mid=near(np.c_[xs_,np.interp(xs_,[1.10,1.15,1.20,1.25],[2.084,2.078,2.06,2.02])+.006,0*xs_]);nr=unit(mid[1]*[1,1,0]);path=mid[0]*[1,1,0]+nr*np.interp(np.linspace(0,1,34),[0,.2,1],[.0115,.0095,.0085])[:,None];t=unit(path[1]-path[0]);side=np.array([0,0,1.])
    nk=path[0]+side*(np.sin(a)*.0092)[:,None]+nr[0]*(np.cos(a)*-.0062)[:,None];out=unit(loop-loop.mean(0)+nr[0]*.02);fan(loop,out,nr[0],nk,.0070,w);braid(path,nr,np.linspace(.0068,.0056,34),'plaits',w,.5,1.9)
    c=path[-1]+t*.0105+nr[-1]*.0035;e=unit(path[-1]-path[-4]);p_,n_,d=near(c[None]);c=c+n_[0]*max(0,.0150-d[0]);knot(path[-1],c,unit(side+.10*t),e,nr[-1],1.0,w);wrap(c,side,.0150,w,.0005,.97);wrap(path[-2],e,.0098,w)
    for _ in range(14):
        d=unit(rng.normal(size=3)*[.6,.6,1]+nr[-1]*.7);hair(c+d*.0145,d,rng.uniform(.008,.026),.00013,'wisps',w,.35,rng.normal()*.3)
    for _ in range(26):
        j=int(rng.integers(0,36));hair(loop[j],out[j]*.6+nr[0]*.8+rng.normal(size=3)*.35,rng.uniform(.010,.030),.00013,'wisps',w,.35,rng.normal()*.3)
def feelers():
    """Long single hairs on the upper lip, under the chin and by the eye. Fine, few, and each its own length."""
    def sow(n,centre,spread,L,r0,lean,sd):
        got=0
        while got<n:
            c,nn,_=near((np.array(centre)*[1,1,sd]+rng.normal(size=3)*spread)[None]);c,nn=c[0],nn[0]
            if nn@np.array([lean[0],lean[1],lean[2]*sd])<-.2:continue
            hair(c-nn*.0008,nn+np.array(lean)*[1,1,sd]+rng.normal(size=3)*.28,L*rng.uniform(.4,1.3),r0*rng.uniform(1.0,1.6),'whiskers',weights(c[None])[0],.38,rng.normal()*.16,7);got+=1
    for sd in (-1,1):
        for q in ((13,(1.425,1.478,.045),(.018,.020,.018),.026,.00015,(.35,-.35,.5)),(5,(1.400,1.530,.060),(.016,.016,.010),.022,.00014,(.3,.0,.6)),(14,(1.340,1.440,.028),(.026,.010,.018),.027,.00016,(.1,-.9,.2)),(4,(1.330,1.495,.055),(.012,.008,.008),.022,.00013,(.2,-.5,.6)),(4,(1.272,1.800,.130),(.015,.008,.010),.030,.00015,(.3,-.4,.8)),(3,(1.262,1.884,.125),(.014,.006,.010),.026,.00015,(.3,.6,.7))):sow(*q,sd)
    # The beard of short soft hair under the chin.
    for _ in range(170):
        c,nn,_=near(np.array([[rng.normal(1.318,.030),1.43+rng.normal()*.006,rng.normal()*.020]]))
        if nn[0,1]>-.25:continue
        hair(c[0],nn[0]+rng.normal(size=3)*.25+[-.35,0,0],rng.uniform(.004,.011),.00011,'whiskers',weights(c)[0],.1,rng.normal()*.2,4)
neck();GROUP[0]=1;forelock();GROUP[0]=0;feelers()
# Join the many small pieces before they are shaded.
for k,v in parts.items():
    o=[]
    for g in sorted({b['g'] for b in v}):
        a=[b for b in v if b['g']==g];n=np.cumsum([0]+[len(b['p']) for b in a]);o.append(dict({j:np.vstack([b[j] for b in a]) for j in ('p','n','uv','c','w')},f=np.vstack([b['f']+i for b,i in zip(a,n)]),g=g,s=''))
    parts[k]=o
order=['plaits','thread','wisps','whiskers'];res=collect(order);export.pack(out+'/plaits.glb',res)
np.savez('plaits.npz',**{k+'_'+j:res[k][j] for k in order for j in ('p','f','n')})

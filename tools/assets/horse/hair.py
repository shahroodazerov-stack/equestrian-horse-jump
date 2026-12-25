"""python3 hair.py WORK OUT
Mane and forelock as cards on the fitted crest, with a strand texture.
plaits.py makes the plaits. Channels: tone, root to tip, sky, freedom to move."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fitting import *
from PIL import Image
rng=np.random.default_rng(77)
CR=np.array(fit['crest'])[:,:2]
xs=np.linspace(CR[0,0],CR[-1,0]+.03,80);prof=near(np.c_[xs,np.interp(xs,CR[:,0],CR[:,1])+.02,0*xs])[0];S_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))]
def crest(s):return np.array([np.interp(s,S_,prof[:,k]) for k in range(3)])
TOP=S_[-1];NECK=['Spine','NeckRoot','Neck','Nape','Poll']
def card(line,width,side,tone,lift0,u0,u1,mat='mane',twist=0.,free=1.):
    """A ribbon along line. side is the direction across it at the root."""
    line=np.asarray(line);n=len(line);t=unit(np.gradient(line,axis=0));c,nn,_=near(line);nn=unit(nn-t*(nn*t).sum(1)[:,None]);b=unit(np.cross(t,nn));k=np.linspace(0,1,n)
    if (b[0]@side)<0:b=-b
    a=twist*np.sin(k*3.);b2=b*np.cos(a)[:,None]+nn*np.sin(a)[:,None];loose=mat in('mane','forelock','long','lock');w=width*((1-.80*k**2.2)*np.interp(k,[0,.16],[.22,1]) if loose else 1-.35*k**3);L=line-b2*w[:,None]/2;R_=line+b2*w[:,None]/2;m=line+nn*(.12*w)[:,None];p_=np.stack([L,m,R_],1).reshape(-1,3);uv=np.stack([np.repeat([[u0,(u0+u1)/2,u1]],n,0),np.repeat(k[:,None],3,1)],-1).reshape(-1,2)
    nr=unit(np.stack([nn-b2*.6,nn,nn+b2*.6],1).reshape(-1,3));g=grid(n,3);f0=np.cross(p_[g[0,1]]-p_[g[0,0]],p_[g[0,2]]-p_[g[0,0]])
    if f0@nn[0]<0:g=g[:,::-1]
    col=np.stack([np.full(3*n,tone),np.repeat(k,3),np.ones(3*n),np.repeat(np.clip((k-.12)/.88,0,1)**1.5*free,3)],1);add(mat,p_,g,uv,col,weights(np.repeat(c,3,0),NECK if mat not in('forelock','lock') else HEAD),n=nr)
def drape(root,d0,length,lift,seg=11,grav=(-.10,-1,.0),stiff=.55,curl=0.):
    """March down from the root, falling over the skin at the given height."""
    h=length/(seg-1);p_=np.array(root,float);d=unit(np.asarray(d0,float));o=[p_.copy()];ph=rng.random()*6.3
    for i in range(1,seg):
        k=i/(seg-1);d=unit(d*stiff+(1-stiff)*unit(np.array(grav,float))+np.array([curl*np.sin(7*k+ph),0,0]));q_=p_+d*h;c,n,s=near(q_);want=lift*np.interp(k,[0,.2,1],[.25,1,1.15])
        if s[0]<want:q_=c[0]+n[0]*want
        elif s[0]>want*1.6+.002 and k>.35:q_=q_-n[0]*(s[0]-want*1.6-.002)*.5
        d=unit(q_-p_);p_=q_;o.append(p_.copy())
    return np.array(o)
# ---- a short pulled mane, lying to the right
def mane():
    count=400
    for i in range(count):
        s=TOP*.028+(TOP*.955)*(i+rng.random())/count;layer=rng.random();c=crest(s);e=np.sin(np.pi*np.clip(s/TOP,0,1))**.5;z=rng.uniform(-.016,.010);root=near(np.array([[c[0],c[1]+.004,z]]))[0][0]
        m=(np.floor(s/TOP*22+.35*np.sin(s*37))+.5)/22*TOP;L=(.095+.055*rng.random()**1.2)*(.72+.28*e)*(.70 if rng.random()<.16 else 1);lift=.0025+.011*layer;tan=unit(crest(min(TOP,s+.01))-crest(max(0,s-.01)));d0=np.array([0,.55,.0])+[0,0,1.0+.5*rng.random()]-tan*rng.uniform(.0,.35)
        ln=drape(root,d0,L*(1.08 if layer>.8 else 1),lift,11,(-.16+rng.uniform(-.1,.1)+.9*(m-s)/L*rng.uniform(.4,1),-1,.05),.62,rng.normal()*.05);u=rng.random()*.75;w=rng.uniform(.011,.021);card(ln,w,tan,rng.random(),lift,u,u+w/.075,twist=rng.normal()*.25)
    # loose short hairs that stand off the parting
    # A few at a time, thin, and combed the way the mane lies.
    for i in range(170):
        s=TOP*(.03+.95*rng.random());c=crest(s);root=near(np.array([[c[0],c[1]+.004,rng.uniform(-.016,.006)]]))[0][0];tan=unit(crest(min(TOP,s+.01))-crest(max(0,s-.01)))
        ln=drape(root,[rng.normal()*.25,.75,rng.uniform(.15,1.2)],rng.uniform(.022,.055),.008,6,(-.2,-.8,.6),.80);u=rng.random()*.9;card(ln,rng.uniform(.0022,.0042),tan,rng.random(),.01,u,u+.035,free=.5)
mane()
def brow(count,lo,hi,wide,seg,mat,lift_,curl):
    """The forelock grows between the ears and falls to a point: most of it to one side, a thinner wisp to the
    other with the parting between them, and a few long hairs go their own way across the eye."""
    for i in range(count):
        z=(rng.random()+rng.random()-1)*.026;u_=abs(z)/.026;x0=1.125+rng.uniform(-.016,.022);root=near(np.array([[x0,2.12,z]]))[0][0];lone=i%10==4;over=(-1 if i%20==4 else 1) if lone else 1 if rng.random()<.68 else -1
        aim=over*rng.uniform(.062,.095) if lone else rng.uniform(.010,.026) if over>0 else -rng.uniform(.018,.032)
        L=(lo+(hi-lo)*rng.random()**.8)*(1-.36*u_)*(1 if over>0 or lone else .82)*(rng.uniform(.6,.8) if rng.random()<.22 else 1)
        ln=drape(root,[1.0,.45,z*9+rng.normal()*.1],L,.003+lift_*rng.random(),seg,(.42,-1,1.15*(aim-z)/L+rng.normal()*.06),.60,rng.normal()*curl);u=rng.random()*.75;w=rng.uniform(*wide)*(.45 if lone else 1);card(ln,w,[0,0,1],rng.random(),.01,u,u+w/.080,mat=mat,twist=rng.normal()*.3)
def forelock():brow(88,.145,.255,(.010,.019),13,'forelock',.012,.04)
forelock()
# ---- button plaits
def braid(path,nrm,r,mat,w,tone,turns):
    """Three strands woven along the path."""
    path=np.asarray(path);n=len(path);t=unit(np.gradient(path,axis=0));nn=unit(nrm-t*(nrm*t).sum(1)[:,None]);b=np.cross(t,nn);s=np.linspace(0,1,n);r=np.broadcast_to(r,(n,))
    for k in range(3):
        a=2*np.pi*(turns*s+k/3);x=path+b*(np.sin(a)*r*.98)[:,None]+nn*(np.sin(2*a)*r*.52)[:,None];tube(x,r*.74,mat,False,8,w,smooth_=False,shade=1.)
        q_=parts[mat][-1];q_['c'][:,0]=tone+.12*(k-1);q_['c'][:,1]=.3;q_['c'][:,3]=0;q_['uv']=np.stack([np.tile(np.linspace(0,1,9)*.55+.3*k,n),np.repeat(s*2,9)],1)
def button(c,tan,nup,right,size,mat='plaits',only=NECK):
    w=weights(c[None],only)[0];a=np.linspace(0,2*np.pi*1.42,46);R0=np.interp(a,[0,2.2,a[-1]],[.016,.0135,.0085])*size;ctr=c+nup*.011*size+right*.017*size
    # rolled under: out over the crest, down, and back beneath itself
    ph=2.35-a;path=ctr+nup[None]*(np.sin(ph)*R0)[:,None]+right[None]*(-np.cos(ph)*R0*-1)[:,None]*1.0+tan[None]*(np.linspace(-.0035,.0035,46)*size)[:,None];nr=unit(path-ctr);braid(path,nr,np.interp(a,[0,.6,a[-1]],[.0062,.0070,.0052])*size,mat,w,.45+.3*rng.random(),4.2)
    # thread sewn round the middle
    ring(ctr+right*.004,tan,.0195*size,.0016,'thread',None,1.,w,24)
    # hair drawn from both sides of the parting into the knot
    for i in range(12):
        f_=(i+.5)/12*2-1;rt=c+tan*f_*.0265*size-right*rng.uniform(.004,.020);rt=near(rt[None]+nup*.01)[0][0];e=ctr+nup*.006*size+tan*f_*.007-right*.006;m=(rt+e)/2;q_=near(m[None])[0][0];m=q_+unit(m-q_+nup*.002)*.0058;ln=spline([rt,m,e],9);card(ln,.0105*size,tan,.35+.4*rng.random(),.004,rng.random()*.8,rng.random()*.1+.9,mat,free=0.);k=parts[mat][-1];k['uv'][:,1]*=.35;k['w'][:]=w
def tuck():
    """The forelock, plaited down the forehead with hair taken in from both sides and rolled under at the end."""
    x0=np.linspace(1.128,1.226,60);mid=near(np.c_[x0,np.interp(x0,[1.10,1.15,1.20,1.25],[2.084,2.078,2.06,2.02])+.004,0*x0]);path=mid[0]*[1,1,0];nr=unit(mid[1]*[1,1,0]);k=np.linspace(0,1,60);r=np.interp(k,[0,.15,1],[.0062,.0092,.0066]);path=path+nr*(r*.55)[:,None];w=weights(path[30][None],HEAD)[0]
    braid(path,nr,r,'plaits',w,.55,3.4)
    for sd in (-1,1):
        for i in range(15):
            a=(i+.5)/15;j=int(min(59,8+a*44));e=path[j]+nr[j]*.002;rt=near(np.array([[path[j][0]-.030+.012*a,path[j][1]+.026-.008*a,sd*(.030-.012*a+rng.uniform(-.003,.003))]]))[0][0];m=near(((rt+e)/2)[None]);m=m[0][0]+m[1][0]*.0052;ln=spline([rt,m,e],10);card(ln,.0098,unit(np.array([.7,-.7,0])),.35+.4*rng.random(),.004,rng.random()*.8,rng.random()*.1+.9,'plaits',free=0.);q_=parts['plaits'][-1];q_['uv'][:,1]*=.35;q_['w'][:]=w
    # the end goes back under itself and is sewn
    c=path[-1];tn=np.array([0,0,1.]);up=nr[-1];fw=unit(path[-1]-path[-4]);a=np.linspace(0,2*np.pi*1.25,40);R0=np.interp(a,[0,a[-1]],[.0112,.0070]);ctr=c+fw*.008+up*.003;pp=ctr+up*(np.cos(a)*R0)[:,None]+fw*(np.sin(a)*R0)[:,None]+tn*(np.linspace(-.003,.003,40))[:,None];braid(pp,unit(pp-ctr),np.interp(a,[0,a[-1]],[.0062,.0050]),'plaits',w,.5,3.4);ring(ctr+up*.002,tn,.0165,.0014,'thread',None,1.,w,24)
WHISKERS=[(17,1.425,1.475,.045,(.018,.022,.020),.042,(.35,-.25,.5)),(6,1.400,1.530,.060,(.016,.016,.010),.030,(.3,.1,.6)),
 (15,1.345,1.442,.030,(.028,.012,.020),.044,(.1,-.9,.25)),(4,1.330,1.500,.055,(.012,.008,.008),.036,(.2,-.4,.7)),
 (5,1.272,1.800,.130,(.015,.008,.010),.042,(.3,-.4,.8)),(3,1.262,1.884,.125,(.014,.006,.010),.034,(.3,.6,.7))]
def whiskers():
    """Feelers on the lips, the chin and round the eye."""
    eye=np.array([body.EYE['at']])
    def one(root,n,lean,L,r0,mat='whiskers',droop=.25):
        d=unit(n+lean);k=np.linspace(0,1,5);ln=root-n*.001+d*(k*L)[:,None]+np.array([0,-1,0])*(k**2*L*droop)[:,None];tube(ln,np.interp(k,[0,1],[r0,r0*.22]),mat,False,3,weights(root[None],None)[0],smooth_=False,shade=1.);q_=parts[mat][-1];q_['c'][:,0]=rng.random();q_['c'][:,3]=np.repeat(np.interp(k,[0,1],[r0,r0*.22]),4)/.0006
    def sow(n,centre,spread,L,r0,lean,keep=lambda c,n:True):
        got=0
        while got<n:
            c,nn,_=near((np.array(centre)+rng.normal(size=3)*spread)[None]);c,nn=c[0],nn[0]
            if not keep(c,nn):continue
            one(c,nn,np.array(lean)+rng.normal(size=3)*.35,L*rng.uniform(.45,1.25),r0*rng.uniform(.8,1.2));got+=1
    for sd in (-1,1):
        for (n,x,y,z,sp,L,lean) in WHISKERS:sow(n,(x,y,z*sd),np.array(sp),L,.00026,(lean[0],lean[1],lean[2]*sd))
def plaits():
    n=17
    for i in range(n):
        s=TOP*(.035+.90*(i+.5)/n);c=crest(s);tan=unit(crest(s+.008)-crest(s-.008));right=np.array([0,0,1.]);nup=unit(np.cross(right,tan));nup*=np.sign(nup[1]);button(c,tan,nup,right,1.12-.14*i/n)
    GROUP[0]=1;tuck();GROUP[0]=0
plaits();whiskers()
# plaits.py sews better ones and grows the feelers. These only keep the dice in step.
for k in ('plaits','thread','whiskers'):parts.pop(k)
# ---- a full mane, left to grow, and the forelock that goes with it
def long():
    count=430
    for i in range(count):
        s=TOP*.022+(TOP*.962)*(i+rng.random())/count;layer=rng.random();c=crest(s);e=np.sin(np.pi*np.clip(s/TOP,0,1))**.45;z=rng.uniform(-.017,.011);root=near(np.array([[c[0],c[1]+.004,z]]))[0][0]
        L=(.27+.11*rng.random())*(.60+.40*e)*(1-.30*(rng.random()<.22));lift=.003+.017*layer;tan=unit(crest(min(TOP,s+.01))-crest(max(0,s-.01)));d0=np.array([0,.55,.0])+[0,0,1.0+.5*rng.random()]-tan*rng.uniform(.0,.35)
        ln=drape(root,d0,L,lift,19,(-.20+rng.uniform(-.14,.10)+.05*np.sin(s*23.),-1,.05),.66,rng.normal()*.09);u=rng.random()*.72;w=rng.uniform(.017,.030);card(ln,w,tan,rng.random(),lift,u,u+w/.085,mat='long',twist=rng.normal()*.35)
    # some of it falls on the near side of the withers
    for i in range(34):
        s=TOP*rng.uniform(.02,.16);c=crest(s);root=near(np.array([[c[0],c[1]+.004,-.010]]))[0][0];tan=unit(crest(min(TOP,s+.01))-crest(max(0,s-.01)));ln=drape(root,np.array([0,.5,-1.])-tan*.2,rng.uniform(.12,.20),.006,13,(-.2,-1,-.05),.62,rng.normal()*.06);u=rng.random()*.72;w=rng.uniform(.015,.024);card(ln,w,tan,rng.random(),.01,u,u+w/.085,mat='long')
    brow(104,.21,.36,(.011,.021),17,'lock',.015,.06)
# ---- a mane shaved to a brush that stands up along the crest
def hogged():
    for i in range(1500):
        s=TOP*.02+(TOP*.965)*(i+rng.random())/1500;c=crest(s);e=np.sin(np.pi*np.clip(s/TOP,0,1))**.5;z=rng.uniform(-.0135,.0135);tan=unit(crest(min(TOP,s+.01))-crest(max(0,s-.01)));root=near(np.array([[c[0],c[1]+.004,z]]))[0][0]-[0,.002,0]
        up=np.cross([0,0,1.],tan);up=up*np.sign(up[1]);h=(.021+.011*e)*(1-.30*(z/.0135)**2)*rng.uniform(.93,1.05);d_=unit(up+np.array([0,0,z*16])+tan*rng.normal()*.10);k=np.linspace(0,1,4)[:,None];ln=root+d_*h*k+np.array([0,0,1.])*(z*.25*k**2);across=unit(np.cross(d_,[0,0,1.])) if rng.random()<.6 else np.array([0,0,1.]);u=rng.random()*.86;w=rng.uniform(.007,.013)
        b=across;n_=unit(np.cross(b,d_));n_=n_*np.sign((n_@np.array([0,.2,z*60+rng.normal()*.2])) or 1);P2=np.stack([ln-b*w/2,ln,ln+b*w/2],1).reshape(-1,3);uv=np.stack([np.repeat([[u,u+.5*w/.075,u+w/.075]],4,0),np.repeat(k*.52,3,1)],-1).reshape(-1,2);col=np.stack([np.full(12,rng.random()),np.repeat(k[:,0]*.8,3),np.repeat(.45+.55*k[:,0],3),np.zeros(12)],1)
        nn=unit(np.array([0,.55,0])+np.array([0,0,np.clip(z/.0135,-1,1)*.75])+n_*.12);add('hogged',P2,grid(4,3),uv,col,weights(np.repeat(root[None],12,0),NECK),n=np.repeat(nn[None],12,0))
# Their own dice, so that everything else stays as it was cut.
kept,rng=rng,np.random.default_rng(401)
long();hogged()
rng=kept
order=['mane','forelock','long','lock','hogged'];res=collect(order,choices=[[{'mane','forelock'},{'long','lock'},{'hogged'}]])
np.savez('hair.npz',p=np.vstack([P]+[res[k]['p'] for k in order]).astype('f'),f=np.vstack([F]+[res[k]['f']+len(P)+sum(len(res[j]['p']) for j in order[:i]) for i,k in enumerate(order) if k in sys.argv[3:]]).astype('i4'),c=np.vstack([np.tile([.52,.40,.33],(len(P),1))]+[np.tile(c,(len(res[k]['p']),1)) for k,c in zip(order,[[.1,.09,.08],[.12,.1,.08],[.1,.09,.08],[.12,.1,.08],[.1,.09,.08]])]).astype('f'))
export.pack(out+'/hair.glb',res)
# ---- strands: tone, cover, height across the fibre
def strands(W=512,H=512,n=190):
    ss=4;tone=np.zeros((H,W*ss));cov=np.zeros((H,W*ss));hgt=np.zeros((H,W*ss));z=np.full((H,W*ss),-1.);v=np.linspace(0,1,H)
    for i in range(n):
        x0=rng.random()*W;end=1-abs(rng.normal())*.20 if rng.random()<.8 else rng.uniform(.4,.9);amp=rng.uniform(.5,5);f_=rng.uniform(1.5,6);ph=rng.random()*6.3;w=rng.uniform(1.1,2.6);tn=np.clip(rng.normal(.5,.19),0,1);zz=rng.random();lock=np.sin(x0/W*2*np.pi*7+1.3)*6
        x=x0+amp*np.sin(f_*v+ph)*v*2+lock*v**2;r=w*np.clip((end-v)/.18,0,1)**.55*np.interp(v,[0,.05,1],[.9,1,.85])
        for j in range(H):
            if r[j]<=.12:continue
            a=int((x[j]-r[j])*ss);b=int((x[j]+r[j])*ss)+1;idx=np.arange(a,b);u=(idx/ss-x[j])/r[j];k=abs(u)<1;idx=idx[k]%(W*ss);u=u[k];hh=np.sqrt(1-u*u);m=zz+.15*hh>z[j,idx];q_=idx[m];z[j,q_]=zz+.15*hh[m];tone[j,q_]=tn+.10*hh[m];cov[j,q_]=1;hgt[j,q_]=.5+.5*u[m]
    # undercoat close to the root so the parting does not open
    dn=lambda a:a.reshape(H,W,ss).mean(2);c=dn(cov);T=dn(tone)/np.maximum(c,1e-3);X=dn(hgt)/np.maximum(c,1e-3);T=np.where(c<.02,.4,T);return np.dstack([T,c,np.where(c<.02,.5,X)])
im=strands();Image.fromarray((np.clip(im[::-1],0,1)*255+.5).astype('u1')).save(out+'/strands.webp',quality=94,method=6);print('strands',os.path.getsize(out+'/strands.webp')//1024,'KB',im[...,1].mean())

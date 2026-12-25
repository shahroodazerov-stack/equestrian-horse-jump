"""python3 tools/assets/yard/hand-poses.py WORK web/people/hand-own-poses.ts [shape,shape]

Closes the hand of hand-own.py round the real things of the yard until the skin
touches them, and writes down what the joints then do. A joint has the freedom that
a hand has and no more, and the end joint follows the middle one, as tendons will have it.
Frame of the hand, in metres. The middle of the palm lies at PALM.
"""
import os,sys,json,importlib.util
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
WORK,OUT=sys.argv[1:3];ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
sys.argv=['','x',WORK,'x','none'];spec=importlib.util.spec_from_file_location('own',os.path.join(os.path.dirname(os.path.abspath(__file__)),'hand-own.py'));H=importlib.util.module_from_spec(spec);spec.loader.exec_module(H)
P,q=H.form(2);P=H.bones(H.own(P));fs=H.S['fs2'];F=H.tri(q)[:,::-1] if H.flip else H.tri(q);N=H.normals(P,F);W=H.weights(P,q,fs,F)
PALM=np.array([.058,-.024,.004]);unit=H.unit;I=H.names.index
part={}
for k in H.FINGERS:
    for j in '123':part[k+j]=np.where(W[:,I(k+j)]>.55)[0]
    if k!='thumb':a_,b_=H.J[k][0],H.J[k][1];i=part[k+'1'];part[k+'1']=i[(P[i]-a_)@unit(b_-a_)>.012]
nailed=np.unique(q[np.isin(fs,[67,71,75,79,83])])
def carry(mats,ids):
    T=np.einsum('vb,bij->vij',W[ids],np.array(mats));return np.einsum('vij,vj->vi',T[:,:3,:3],P[ids])+T[:,:3,3],unit(np.einsum('vij,vj->vi',T[:,:3,:3],N[ids]))
soft=lambda d,k=.0012:-k*np.log(np.mean(np.sort(d)[:12] *0+np.exp(-(np.sort(d)[:12]-d.min())/k)))+d.min()

# Things: how far a point is from their skin, less than nothing inside.
SEAT=lambda r:float(np.interp(r,[.006,.012,.022,.035,.06,.08],[.082,.084,.086,.088,.090,.090]))   # a thick thing lies nearer to the knuckles, so that the thumb gets past it
def mid(r):return np.array([SEAT(r),PALM[1]-r+.0025])
def bar(r,at=None):
    c=mid(r) if at is None else np.array(at);return lambda p:np.hypot(p[:,0]-c[0],p[:,1]-c[1])-r
def plane(y):return lambda p:p[:,1]-y
def box(cx,top,hx,hy,r=.007,hz=.1):
    def f(p):
        d=np.stack([abs(p[:,0]-cx)-hx+r,abs(p[:,1]-top+hy)-hy+r,abs(p[:,2])-hz+r],1);return np.linalg.norm(np.maximum(d,0),axis=1)+np.minimum(d.max(1),0)-r
    return f

def slant(f,cx,s,z0=.004):
    """The same thing lying aslant in the hand, as everybody holds it: nearer to the heel on the side of the little finger."""
    c,n=np.cos(np.radians(s)),np.sin(np.radians(s));return lambda p:f(np.stack([cx+(p[:,0]-cx)*c+(p[:,2]-z0)*n,p[:,1],z0-(p[:,0]-cx)*n+(p[:,2]-z0)*c],1))
def finger(row,k,thing,want=(1.,1.6,3.),ease_=(.62,3.),start=None,press=.0010,least=-14):
    """Close one finger. want: how much each of its three bones wants to touch."""
    a=H.ROW.index(k+'1');vary=dict(index=-2.,middle=1.,ring=2.5,little=-1.)[k]
    def miss(x):
        r=list(row);r[a:a+3]=x;m=H.pose(H.turns(r));out=[]
        for j,w in zip('123',want):
            p,_=carry(m,part[k+j]);d=soft(thing(p))+press;out.append((w*d if d>0 else (1.5 if j=='1' and k=='little' else 9)*d)*900)
        # The end follows the middle, and no joint does it all alone.
        return out+[(x[2]-ease_[0]*x[1]-vary)*.10*ease_[1]/3,(x[0]-.75*x[1])*.012]
    best=None
    for s in ([start] if start else [(20,30,18),(50,60,35),(70,85,48)]):
        s=least_squares(miss,np.maximum(s,[least+1,0,4 if not start else 0]),bounds=([least,-1,-2 if start else 3],[92,110,72]),diff_step=1e-2,max_nfev=60);best=s if best is None or s.cost<best.cost else best
    row[a:a+3]=[float(v) for v in best.x];m=H.pose(H.turns(row));return [round(float(thing(carry(m,part[k+j])[0]).min()*1e3),1) for j in '123']
def thumb(row,thing,near,start,face=None,hold=1.,rows=None,free=.8):
    """Lay the pad of the thumb on the thing at a place, its nail looking away from it."""
    a=0;ids=np.concatenate([part['thumb2'],part['thumb3']]);tip=np.setdiff1d(part['thumb3'],nailed);n0=H.Bones[I('thumb3')]['axes'][:,1];pad=tip[(N[tip]@n0<-.75)]
    m0=H.pose(H.turns(row));others=np.concatenate([part[k+j] for k in ('index','middle','ring') for j in '123']+[np.where(W[:,I('hand')]>.8)[0]]);op,on=carry(m0,others);tree=cKDTree(op)
    near=np.array(near,float);start=np.array(start,float)
    def miss(x):
        r=list(row);r[a:a+5]=x;m=H.pose(H.turns(r));p,_=carry(m,ids);c,cn=carry(m,pad);c0=c.mean(0);cn=unit(cn.mean(0));d=soft(thing(p));e,i=tree.query(p[::3]);s=((p[::3]-op[i])*on[i]).sum(1);inside=np.where((e<.012)&(s<0),-s,0).max()
        dp=soft(thing(c))+.0008
        out=[*(hold*(c0-near)*260),(900*dp if hold>0 else 0) if dp>0 else 2500*dp,min(d+.0012,0)*5000,inside*4000]
        if face is not None:out+=list((cn-unit(np.array(face,float)))*1.2)
        return out+list((x-start)*np.array([.030,.030,.024,.026,.020])*free)
    b=([-28,-10,-22,-38,-60],[46,58,70,52,46]);s=None
    for off in ([0,0,0,0,0],[8,10,0,12,-12],[-10,0,8,-12,12],[0,20,10,20,0]):
        t=least_squares(miss,np.clip(start+off,np.add(b[0],1),np.subtract(b[1],1)),bounds=b,diff_step=1e-2,max_nfev=70);s=t if s is None or t.cost<s.cost else s;row[a:a+5]=[float(v) for v in s.x]
    m=H.pose(H.turns(row));c,cn=carry(m,pad);row[a:a+5]=[float(v) for v in s.x];return dict(x=s.x.round().tolist(),pad=(c.mean(0)*1e3).round().tolist(),looks=unit(cn.mean(0)).round(2).tolist(),far=round(float(thing(c).min()*1e3),1),cost=round(float(s.cost),2))
def row(out=(0,2,0,-2,-6),cup=0,roll=(0,0,0,0)):
    r=[0.]*len(H.ROW)
    out=[float(o) for o in out];cup=float(cup)
    for k,o in zip(H.FINGERS,out):r[H.ROW.index(k+'Out')]=o
    for k,o in zip(H.FINGERS[1:],roll):r[H.ROW.index(k+'Roll')]=o
    r[H.ROW.index('cup')]=cup;return r

def seated(R,x,y,z=.004,skew=0.):
    """Last in a row: where the thing touches the palm, in millimetres, and how far it lies aslant."""
    return R+[x*1e3,y*1e3,z*1e3,skew]
def rope(r):return fist(r,(0,-1,0,2,3),14,0.,(.25,-.85,-.55),(22,30,26,20,-4),at=(.092,-.010),skew=7,least=(30,14),want=(.8,1.6,2.6),free=.25)
def wrapped(r):
    if r<.010:return rope(r)
    t=float(np.clip((r-.008)/.05,0,1));R=row((0,-1+7*t,0,2-6*t,3-14*t),13-9*t);c=mid(r);skew=float(np.interp(r,[.008,.03,.08],[17,15,8]));B=slant(bar(r),c[0],skew);say=[]
    low=float(np.interp(r,[.008,.03,.06,.08],[44,24,12,4]))
    for k in H.FINGERS[1:]:say.append(finger(R,k,B,want=(1.,1.4,2.6) if k!='little' else (.2,1.,2.4),least=low if k=='little' else -14))
    # The thumb goes round the other way and lies a little further up than the first finger.
    a=np.radians(np.interp(r,[.008,.014,.022,.03,.04,.055,.08],[285,262,240,224,200,160,122]));q_=c+np.array([np.cos(a),np.sin(a)])*(r+.001);z=float(np.interp(r,[.008,.03,.04,.055,.08],[-.020,-.036,-.046,-.066,-.076]))
    say.append(thumb(R,B,[q_[0],q_[1],z],(14,14,10,26,-8) if r<.05 else (-8,8,6,8,8),face=[c[0]-q_[0],c[1]-q_[1],.25*r]));return seated(R,c[0],PALM[1],skew=skew),say
def flat(round_=None):
    y=PALM[1]-.0015;R=row((0,7,1,-5,-13),-2);T=plane(y) if round_ is None else bar(round_,(PALM[0]+.01,y-round_));say=[]
    for k in H.FINGERS[1:]:say.append(finger(R,k,T,want=(.35,1.2,3.),ease_=(.5,2.),start=(4,8,4)))
    say.append(thumb(R,T,[.101,y-(0 if round_ is None else .0015),-.066],(-6,4,6,-14,14),face=[.1,-1,.30],free=.7));return seated(R,PALM[0],PALM[1]),say
def brush():
    B=slant(box(.088,-.0265,.0305,.015),.088,10,0);R=row((0,4,0,-3,-9),4);say=[]
    for k in H.FINGERS[1:]:say.append(finger(R,k,B,want=(.4,1.,3.),least=20 if k=='little' else -14))
    say.append(thumb(R,B,[.057,-.043,-.040],(6,14,8,14,-6),face=[1,.05,.25]));return seated(R,.088,-.0265,0,10),say
def strap():
    # Under the strap of the body brush: the hand lies along it and the tips go over the front end.
    B=box(.053,-.0255,.0975,.0115,.006,.045);R=row((0,3,0,-2,-6),2);say=[]
    for k in H.FINGERS[1:]:say.append(finger(R,k,B,want=(.6,1.2,3.),ease_=(.62,.2),start=(5,6,40)))
    say.append(thumb(R,B,[.086,-.036,-.048],(4,8,6,4,0),face=[0.,-.2,1.]));return seated(R,.053,-.0255,0),say
def clip():
    r=.0215;R=row((0,3,0,-1,-3),8);c=mid(r);B=slant(bar(r),c[0],20);say=[]
    for k in H.FINGERS[1:]:say.append(finger(R,k,B,want=(1.,1.4,2.6) if k!='little' else (.2,1.,2.4),least=30 if k=='little' else -14))
    # The thumb lies along the side and points to the blades.
    say.append(thumb(R,B,[c[0]-r+.016,c[1]-.001,-.062],(-6,6,4,4,0),face=[1.,.1,.1]));return seated(R,c[0],PALM[1],skew=20),say
def fist(r,out,cup,over,toward,start,at=(.080,0),skew=17,least=(58,52),want=(.3,1.2,2.6),free=.6,under=0.):
    """A thin thing in the closed hand. at: how far from the wrist it lies and how deep below the skin of the palm, skew: how much aslant.
    A rope does not lie in the palm but in the bend of the fingers, or the last two never reach it."""
    y=PALM[1]+at[1];c=np.array([at[0],y-r+.0025]);R=row(out,cup);B=slant(bar(r,c),c[0],skew);say=[]
    for k in H.FINGERS[1:]:say.append(finger(R,k,B,want=want if k!='little' or at[1] else (.05,.8,2.4),least=dict(ring=least[0],little=least[1]).get(k,-14),ease_=(.62,1. if at[1] else 3.)))
    m=H.pose(H.turns(R));p,n=carry(m,np.concatenate([part[k+j] for k in('index','middle') for j in '123']));t=cKDTree(p)
    def on(x):
        e,i=t.query(x);s=((x-p[i])*n[i]).sum(1);return np.minimum(s-under,B(x)) if at[1] else s
    # The thumb lies over the middle bone of the first finger, or between it and the second one.
    a=np.array([m[I(k+'2')]@np.append((H.J[k][1]+H.J[k][2])/2,1) for k in('index','middle')])[:,:3];g=a[0]*(1-over)+a[1]*over;toward=unit(np.array(toward,float));e,b=t.query(g+toward*.03);g=g+toward*((p[b]-g)@toward)
    say.append(thumb(R,on,g,start,face=-toward,free=free));return seated(R,c[0],y,skew=skew),say
def rein():
    """The rein comes from his mouth between ring and little finger, runs up through the hand and out over the first finger, and the thumb holds it there."""
    return fist(.0050,(0,-1,0,3,-6),12,0.,(.25,-.85,-.55),(22,30,26,20,-4),at=(.092,-.010),skew=7,least=(30,22),want=(.8,1.6,2.6),free=.25,under=.0025)
def curve(r,out,cup,want,start,near,face):
    c=(.074,PALM[1]-r+.003);B=bar(r,c);R=row(out,cup);say=[]
    for k in H.FINGERS[1:]:say.append(finger(R,k,B,want=want,start=(16,20,12)))
    say.append(thumb(R,B,near,start,face=face));return seated(R,c[0],PALM[1]),say

ROUND=[.008,.014,.022,.030,.040,.055,.080];BENT=[.10,.18,.35]
jobs={'flat':lambda:flat(),'brush':brush,'strap':strap,'clip':clip,
 'pick':lambda:fist(.0125,(0,-1,0,3,5),13,.35,(-.35,-1,-.1),(20,26,14,24,10)),
 'rope':lambda:rope(.0085),
 'rein':lambda:rein(),
 'under':lambda:curve(.066,(0,5,0,-4,-10),6,(.5,1.,2.4),(-6,8,6,6,6),[.045,-.031,-.076],[.35,-1,.3])}
jobs|={f'wrap{r}':(lambda r=r:wrapped(r)) for r in ROUND};jobs|={f'flat{r}':(lambda r=r:flat(r)) for r in BENT}
def run(k):
    if k not in jobs:return k,None
    R,say=jobs[k]();return k,([round(float(v),1) for v in R],say)
if __name__=='__main__':
    from multiprocessing import Pool
    os.environ['OPENBLAS_NUM_THREADS']='1';keep=WORK+'/poses.json';old=json.load(open(keep)) if os.path.exists(keep) else {}
    with Pool(3) as pool:
        for k,r in pool.imap_unordered(run,[k for k in jobs if not ONLY or any(k.startswith(o) for o in ONLY)]):old[k]=r[0];print(k,r[1],r[0])
    json.dump(old,open(keep,'w'))
    name=lambda k:json.dumps(k)
    with open(OUT,'w') as f:
        f.write('// Written by tools/assets/yard/hand-poses.py: the hand closed round the things of the yard until its skin touched them.\n// In the order of `joints` in hand-own-shapes.ts, in degrees. Change the script and not this file.\n')
        f.write('export const solved:Record<string,readonly number[]>={\n'+',\n'.join(f" '{k}':{json.dumps(old[k],separators=(',',':'))}" for k in jobs if k in old)+'\n}\n')
        f.write(f'export const wrapRounds={json.dumps(ROUND)} as const,flatRounds={json.dumps(BENT)} as const\n')

"""Lets the coat of a rider fall as cloth: python3 coat_fall.py DATA men|women

The coat is a net of four millimetres with the weight, the stiffness and the thickness of
wool for a jacket, a little longer and wider than the smooth coat of the model, which lies on a body of springs. It falls while he stands,
goes with him into the canter (elbows low, then bent) and over a fence, and each time it comes to rest it is kept: DATA/WHO-state-NAME.npz.
DATA holds the poses of coat_pose.ts. coat_bake.py makes the pictures of the game from them. Two minutes for each.
Needs numpy, scipy, numba, libigl and pymeshlab."""
import sys,json,time,numpy as np,pymeshlab as ml,igl,scipy.sparse as sp
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro,Slerp
from numba import njit
import os
# Who is measured, how much longer and wider the sleeve is cut than it is worn, how much wider the trunk, how far each cuff is turned with
# the hand in degrees, and the number the first tremble of the threads comes from.
who,(LG,WD,TR),TURN,seed=dict(men=('1',(1.075,1.09,.05),(34,-26),3),women=('0',(1.115,1.13,.055),(-42,34),4))[sys.argv[2]];edge=.0042;os.chdir(sys.argv[1])
def load(n):
 v=np.fromfile(f'{who}-{n}.v',np.float32).reshape(-1,28).astype(float);t=np.fromfile(f'{who}-{n}.t',np.uint32).reshape(-1,3).astype(int);d=json.load(open(f'{who}-{n}.json'));return v,t,d
v,t,d=load('canter-2');names=d['bones'];fit=d['fit'];k=v[:,18].astype(int);out=(k==0)&(v[:,12]<.25);f=t[out[t].all(1)]
u,inv=np.unique(np.round(v[:,15:18]*2e4).astype(int),axis=0,return_inverse=True);inv=inv.ravel();first=np.zeros(len(u),int);first[inv[::-1]]=np.arange(len(v))[::-1]
F0=inv[f];F0=F0[(F0[:,0]!=F0[:,1])&(F0[:,1]!=F0[:,2])&(F0[:,0]!=F0[:,2])];us=np.unique(F0);m=np.full(len(u),-1);m[us]=np.arange(len(us));F0=m[F0];V0=v[first[us]]
bind=V0[:,15:18];J=V0[:,20:24].astype(int);W=V0[:,24:28];W/=W.sum(1,keepdims=True)
# ---- an even net over the coat as it was bound ----
s=ml.MeshSet();s.add_mesh(ml.Mesh(bind,F0));s.apply_coord_laplacian_smoothing(stepsmoothnum=2,boundary=False)
s.meshing_isotropic_explicit_remeshing(iterations=12,targetlen=ml.PureValue(edge),featuredeg=180,checksurfdist=False);q=s.current_mesh();P0=q.vertex_matrix();F=q.face_matrix().astype(int)
_,fi,cp=igl.point_mesh_squared_distance(P0,bind,F0);A,B,C=(bind[F0[fi,i]] for i in range(3))
def bary(p,a,b,c):
 v0,v1,v2=b-a,c-a,p-a;d00,d01,d11,d20,d21=(v0*v0).sum(1),(v0*v1).sum(1),(v1*v1).sum(1),(v2*v0).sum(1),(v2*v1).sum(1);D=d00*d11-d01*d01;D=np.where(D<1e-18,1,D);y=(d11*d20-d01*d21)/D;z=(d00*d21-d01*d20)/D;r=np.stack([1-y-z,y,z],1).clip(0,1);return r/r.sum(1,keepdims=True)
bc=bary(cp,A,B,C);tri=F0[fi];n=len(P0)
near=tri[np.arange(n),bc.argmax(1)]
mix=lambda a:(a[tri]*bc[:,:,None]).sum(1)
rest=mix(V0[:,6:9]);trim=mix(V0[:,9:13]);arm=(trim[:,1]-.2)*.8
sleeve_=(V0[:,10]-.2)*.8>.03
# Round the arm: an angle does not mix over the seam, so its sine and cosine do.
tu=(V0[:,13]-3.)*22.5;cs=mix(np.stack([np.cos(tu),np.sin(tu)],1));turn=np.arctan2(cs[:,1],cs[:,0]);side=np.where(rest[:,2]<0,-1,1)
E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);E.sort(1);E,ec=np.unique(E,axis=0,return_counts=True)
adj=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr();deg=np.asarray(adj.sum(1)).ravel()
rim=np.zeros(n,bool);rim[E[ec==1].ravel()]=True
def smooth(X,it):
 for i in range(it):
  L=adj@X/deg[:,None]-X;L[rim]=0;X=X+(.55 if i%2==0 else -.57)*L
 return X
def iron(X,it):
 for i in range(it):L=adj@X/deg[:,None]-X;L[rim]*=0;X=X+.5*L
 return X
Jb=J;Wd=np.zeros((len(V0),len(names)));np.add.at(Wd,(np.repeat(np.arange(len(V0)),4),J.ravel()),W.ravel());WN=(Wd[tri]*bc[:,:,None]).sum(1)
# Bones change over a few centimetres and not from one corner to the next.
for i in range(int(round((.010/edge)**2*6))):WN=WN+.5*(adj@WN/deg[:,None]-WN)
WN/=WN.sum(1,keepdims=True);P1=smooth(P0,20)
# Round the elbow the shares go by the place along the bend, and not from corner to corner: those of the model make a thorn when the arm is stretched.
_u=lambda a:np.asarray(a)/np.linalg.norm(a);_sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for S,sg in (('L',-1),('R',1)):
 sh,el,wr=(np.array(fit[q+S]) for q in ('shoulder','elbow','wrist'));al=_u(_u(el-sh)+_u(wr-el));q=(P1-el)@al;j=(side==sg)&(arm>.06);to=np.zeros((n,len(names)));to[:,names.index('Fore'+S)]=_sm(q,0,.055);to[:,names.index('Arm'+S)]=1-_sm(q,-.055,0);to[:,names.index('Elbow'+S)]=1-to.sum(1)
 z=((1-_sm(np.abs(arm-fit['upper']),.07,.12))*j)[:,None];WN=WN*(1-z)+to*z
def skin(M):
 H=np.c_[P1,np.ones(n)];X=np.zeros((n,3))
 for b in np.nonzero(WN.max(0)>1e-4)[0]:X+=WN[:,b:b+1]*(H@M[b].T)[:,:3]
 return X
def normals(X):
 N=np.zeros((n,3));c=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]])
 for i in range(3):np.add.at(N,F[:,i],c)
 return N/np.linalg.norm(N,axis=1,keepdims=True).clip(1e-15)
mats=lambda n_:np.array(json.load(open(f'{who}-{n_}.json'))['mats']).reshape(-1,4,4).transpose(0,2,1)
at=names.index;unit=lambda a:a/np.linalg.norm(a)
def turned(c,R):M=np.eye(4);M[:3,:3]=R;M[:3,3]=c-R@c;return M
def onto(a,b):
 a,b=unit(a),unit(b);x=np.cross(a,b);w=1+a@b;return Ro.from_quat(unit(np.r_[x,w])).as_matrix()
def neutral():
 """Somebody who stands: arms down and a little forward, elbows nearly straight."""
 M=mats('halt-0').copy();h=lambda b,p:(M[at(b)]@np.r_[p,1])[:3]
 for S,sg in (('L',-1),('R',1)):
  sh,el,wr=h('Arm'+S,fit['shoulder'+S]),h('Arm'+S,fit['elbow'+S]),h('Fore'+S,fit['wrist'+S]);up=unit(M[at('Thorax')][:3,1]);ah=unit(np.cross(up,[0,0,-1])*-1);ah=ah if ah[0]>0 else -ah
  to=unit(-up+.10*ah+.16*sg*np.array([0,0,1]));R=onto(el-sh,to);T=turned(sh,R);H=turned(sh,Ro.from_rotvec(Ro.from_matrix(R).as_rotvec()*.5).as_matrix())
  el2=(T@np.r_[el,1])[:3];fw=R@unit(wr-el);want=unit(to*np.cos(.35)+unit(ah-to*(ah@to))*np.sin(.35));R2=onto(fw,want);T2=turned(el2,R2);H2=turned(el2,Ro.from_rotvec(Ro.from_matrix(R2).as_rotvec()*.5).as_matrix())
  M[at('Cap'+S)]=H@M[at('Cap'+S)];M[at('Arm'+S)]=T@M[at('Arm'+S)];M[at('Elbow'+S)]=H2@T@M[at('Elbow'+S)]
  for b in ('Fore','Twist','Hand'):M[at(b+S)]=T2@T@M[at(b+S)]
 return M
def between(A,B,t):
 out=[]
 for a,b in zip(A,B):
  # about a point that both share as well as they can: the bone's own places
  s=Slerp([0,1],Ro.from_matrix(np.array([a[:3,:3],b[:3,:3]])))(t).as_matrix();M=np.eye(4);M[:3,:3]=s;out.append(M)
 return out
def path(A,B,t):
 """Bones on their way: the turn on its arc, and the joint it hangs on straight on."""
 piv={b:fit['wrist'+b[-1]] if b[:-1] in('Hand',) else fit['elbow'+b[-1]] if b[:-1] in('Fore','Twist','Elbow') else fit['shoulder'+b[-1]] if b[:-1] in ('Arm','Cap','Clav') else fit['neck'] if b in('Neck','Head') else [0.05,.2,0] if b=='Thorax' else [0,0,0] for b in names}
 R=between(A,B,t);out=[]
 for i,b in enumerate(names):
  p=np.r_[piv[b],1];c=(1-t)*(A[i]@p)[:3]+t*(B[i]@p)[:3];M=R[i].copy();M[:3,3]=c-M[:3,:3]@p[:3];out.append(M)
 return np.array(out)
base=lambda M:iron(smooth(skin(M),10),int(round((.004/edge)**2*10)))
N0=neutral();X0=base(N0)
# ---- how long every thread is ----
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
len0=np.linalg.norm(X0[E[:,0]]-X0[E[:,1]],axis=1)
ar=(arm[E[:,0]]+arm[E[:,1]])/2;y=(rest[E[:,0],1]+rest[E[:,1],1])/2
# The sleeve is a tube that was cut nearly straight. Where a corner lies on it: how far down from the shoulder, and how far round it from the crook.
def tube(R,arm,sg):
 m=(arm>.09)&(arm<.52)&(np.sign(R[:,2])==sg);A=np.c_[np.ones(m.sum()),arm[m]];c=np.linalg.lstsq(A,R[m],rcond=None)[0];d=c[1]/np.linalg.norm(c[1]);o=c[0]+d*np.median((R[m]-c[0])@d-arm[m])
 s=(R[m]-o)@d;q=R[m]-o-s[:,None]*d;g=np.arange(.10,.50,.01);C=[]
 for b in g:
  z=np.abs(s-b)<.012;C.append((q[z].max(0)+q[z].min(0))/2 if z.sum()>12 else np.full(3,np.nan))
 C=np.array(C);ok=~np.isnan(C[:,0]);A=np.c_[np.ones(ok.sum()),g[ok],g[ok]**2];co=np.linalg.lstsq(A,C[ok],rcond=None)[0]
 e=co[2]-d*(co[2]@d);e/=np.linalg.norm(e)
 return dict(o=o,d=d,c=co,e=e,f=np.cross(d,e)*sg,k=np.linalg.norm(co[2]))
def onsleeve(R,T):
 s=(R-T['o'])@T['d'];u=np.clip(s,.08,.50);q=R-T['o']-s[:,None]*T['d']-np.c_[np.ones(len(u)),u,u*u]@T['c'];return s,np.arctan2(q@T['f'],q@T['e']),np.hypot(q@T['f'],q@T['e'])
XC=base(mats('canter-2'));S_=arm.copy();TU=np.zeros(n);T_={};ON_=np.zeros(n)
R0=smooth(rest,int(round((.005/edge)**2*10)))
for sg in (-1,1):
 T=T_[sg]=tube(V0[:,6:9],(V0[:,10]-.2)*.8,sg);j=(side==sg)&(arm>.03);s_i,t_i,r_i=onsleeve(R0[j],T);S_[j]=s_i;TU[j]=t_i;ON_[j]=sm(np.minimum(s_i,arm[j]),.13,.19)*(1-sm(r_i,.066,.076)*(s_i<.20));q=s_i>.1;print('sleeve',sg,'bend',round(T['k'],3),'o',T['o'].round(3),'d',T['d'].round(3),'e',T['e'].round(3),'round, mm',np.percentile(r_i[q]*1000,[2,50,98]).round(1),'s-arm',np.median(s_i[q]-arm[j][q]).round(4))

CS=np.stack([np.cos(TU),np.sin(TU)],1);jj=(S_>.16)&(arm>.13)&~rim
for i in range(int(round((.005/edge)**2*40))):
 S_=S_+.5*jj*(adj@S_/deg-S_);CS=CS+.5*jj[:,None]*(adj@CS/deg[:,None]-CS);CS/=np.linalg.norm(CS,axis=1,keepdims=True)+1e-9
TU=np.arctan2(CS[:,1],CS[:,0]);cen,wid=[],[]
for b in np.arange(.10,.50,.01):
 for sg in (-1,1):
  z=(np.abs(S_-b)<.010)&(side==sg)
  if z.sum()>20:cen.append(b);wid.append(np.linalg.norm(XC[z]-XC[z].mean(0),axis=1).mean())
pf=np.polyfit(cen,wid,2);WIDE=np.polyval(pf,np.clip(S_,.08,.51))
lt=np.hypot((S_[E[:,0]]-S_[E[:,1]])*LG,(WIDE[E[:,0]]+WIDE[E[:,1]])/2*np.angle(np.exp(1j*(TU[E[:,0]]-TU[E[:,1]])))*WD)
for i in range(int(round((.005/edge)**2*20))):ON_=np.minimum(ON_,.5*ON_+.5*(adj@ON_/deg))
wt=np.minimum(ON_[E[:,0]],ON_[E[:,1]]);lt=np.clip(lt,.5*len0,2*len0);L0=(1-wt)*len0*(1+TR*np.where(ar>.05,1,sm(y,.40,.30)))+wt*lt  # across the shoulders it fits, below them it has room
lc=np.linalg.norm(XC[E[:,0]]-XC[E[:,1]],axis=1);zz=ar>.15;print('how wide the sleeve is, mm',(np.polyval(pf,[.1,.25,.4,.5])*1000).round(1),'cut against worn',np.percentile((lt/lc)[zz],[5,25,50,75,95]).round(2),'against stretched',np.percentile((lt/len0)[zz],[5,50,95]).round(2))
print('n',n,'tri',len(F),'edges',len(E),flush=True)
# ---- bending: four corners round each inner edge ----
ef={};
key=lambda a,b:(np.minimum(a,b).astype(np.int64)*n+np.maximum(a,b))
allk=np.concatenate([key(F[:,0],F[:,1]),key(F[:,1],F[:,2]),key(F[:,2],F[:,0])]);opp=np.concatenate([F[:,2],F[:,0],F[:,1]]);o=np.argsort(allk,kind='stable');ks,os_=allk[o],opp[o];pair=np.nonzero(ks[1:]==ks[:-1])[0]
a_=(ks[pair]//n).astype(int);b_=(ks[pair]%n).astype(int);H=np.stack([a_,b_,os_[pair],os_[pair+1]],1)
ek={};order=np.argsort(E[:,0].astype(np.int64)*n+E[:,1]);ekey=(E[:,0].astype(np.int64)*n+E[:,1])[order];Lof=lambda a,b:L0[order[np.searchsorted(ekey,key(a,b))]]
l01,l02,l12,l03,l13=Lof(H[:,0],H[:,1]),Lof(H[:,0],H[:,2]),Lof(H[:,1],H[:,2]),Lof(H[:,0],H[:,3]),Lof(H[:,1],H[:,3])
def area(a,b,c):s=(a+b+c)/2;return np.sqrt(np.maximum(s*(s-a)*(s-b)*(s-c),1e-14))
A0,A1=area(l01,l02,l12),area(l01,l03,l13);cot=lambda b2,c2,a2,A:(b2+c2-a2)/(4*A)
c01=cot(l01**2,l02**2,l12**2,A0);c02=cot(l01**2,l12**2,l02**2,A0);c03=cot(l01**2,l03**2,l13**2,A1);c04=cot(l01**2,l13**2,l03**2,A1)
c01,c02,c03,c04=(np.clip(c,-.6,3) for c in (c01,c02,c03,c04))
K=np.stack([c02+c04,c01+c03,-(c01+c02),-(c03+c04)],1)
ta=np.zeros(n);fa=area(np.linalg.norm(X0[F[:,0]]-X0[F[:,1]],axis=1),np.linalg.norm(X0[F[:,1]]-X0[F[:,2]],axis=1),np.linalg.norm(X0[F[:,2]]-X0[F[:,0]],axis=1))
for i in range(3):np.add.at(ta,F[:,i],fa/3)
RHO=.42;mass=RHO*np.full(n,ta.mean());w=1/mass
Bend=2.6e-5;kb=3*Bend/(A0+A1);ks_=np.full(len(E),800.)
rng=np.random.default_rng(seed);pe,ph=rng.permutation(len(E)),rng.permutation(len(H))
# in blocks, so that neighbours in the list lie apart but the store is read in order
Eo,Lo=E[pe],L0[pe];Ho,Ko,kbo=H[ph],K[ph],kb[ph]
# ---- what holds it ----
yy=rest[:,1];pin=np.zeros(n)
hem=cKDTree(P1[rim]);dr,ir=hem.query(P1);rimrest=rest[rim][ir]
neck=(rimrest[:,1]>.40)&(np.abs(rimrest[:,2])<.12);cuff=np.abs(rimrest[:,2])>.40;isneck=neck&(dr<.05)&(arm<.02)
pin=np.where(isneck,1-sm(dr,.012,.05),0);pin=np.maximum(pin,np.where(cuff&(dr<.012)&(arm>.2),.999*(1-sm(dr,.004,.018)),0))
front=(rest[:,0]>.02)&(np.abs(rest[:,2])<.05)&(yy>fit['front'][0]-.01)&(yy<fit['front'][1])
pin=np.maximum(pin,np.where(front,.9*(1-sm(np.abs(rest[:,2]),.012,.04)),0))
inner=.5-.5*np.cos(turn)
ease=np.where(arm>.06,np.interp(arm,[.06,.12,.30,.42,.48,.54],[.004,.009,.009,.007,.0015,.001]),np.interp(yy,[-.17,0,.10,.15,.25,.36,.44,.6],[.001,.001,.002,.010,.008,.005,.0015,.001]))
s_=arm-fit['upper'];ease=ease+np.where(arm>.06,.010*inner*np.exp(-(s_/.05)**2),0)
CLING=.25
@njit(fastmath=True)
def run(x,p,vel,Eo,Lo,ks_,Ho,Ko,kbo,w,X,Xp,Nn,ease,near,pin,pairs,sub,h,damp,thick,g):
 n=len(x);le=np.zeros(len(Eo));lb=np.zeros((len(Ho),3))
 for it in range(sub):
  for i in range(n):
   for c in range(3):
    vel[i,c]=vel[i,c]*damp;p[i,c]=x[i,c]
   vel[i,1]-=g*h
   for c in range(3):x[i,c]+=h*vel[i,c]
  for e in range(len(Eo)):
   i,j=Eo[e,0],Eo[e,1];a=x[i,0]-x[j,0];b=x[i,1]-x[j,1];c=x[i,2]-x[j,2];l=np.sqrt(a*a+b*b+c*c)+1e-12;al=1./(ks_[e]*h*h);s=-(l-Lo[e])/(w[i]+w[j]+al)/l
   u=s*w[i];v=s*w[j];x[i,0]+=u*a;x[i,1]+=u*b;x[i,2]+=u*c;x[j,0]-=v*a;x[j,1]-=v*b;x[j,2]-=v*c
  for e in range(len(Ho)):
   i,j,k,l=Ho[e,0],Ho[e,1],Ho[e,2],Ho[e,3];ki,kj,kk,kl=Ko[e,0],Ko[e,1],Ko[e,2],Ko[e,3];al=1./(kbo[e]*h*h);D=w[i]*ki*ki+w[j]*kj*kj+w[k]*kk*kk+w[l]*kl*kl+al
   for c in range(3):
    s=-(ki*x[i,c]+kj*x[j,c]+kk*x[k,c]+kl*x[l,c])/D
    x[i,c]+=s*w[i]*ki;x[j,c]+=s*w[j]*kj;x[k,c]+=s*w[k]*kk;x[l,c]+=s*w[l]*kl
  for e in range(len(pairs)):
   i,j=pairs[e,0],pairs[e,1];a=x[i,0]-x[j,0];b=x[i,1]-x[j,1];c=x[i,2]-x[j,2];l=np.sqrt(a*a+b*b+c*c)+1e-12
   if l<thick:
    s=.5*(thick-l)/l;x[i,0]+=s*a;x[i,1]+=s*b;x[i,2]+=s*c;x[j,0]-=s*a;x[j,1]-=s*b;x[j,2]-=s*c
  for i in range(n):
   k=near[i];a=Nn[k,0];b=Nn[k,1];c=Nn[k,2];dd=(x[i,0]-X[k,0])*a+(x[i,1]-X[k,1])*b+(x[i,2]-X[k,2])*c+ease[k]
   if dd<0:
    x[i,0]-=dd*a;x[i,1]-=dd*b;x[i,2]-=dd*c
    # it clings to what it lies on
    u=x[i,0]-p[i,0];v=x[i,1]-p[i,1];z=x[i,2]-p[i,2];q=u*a+v*b+z*c;u-=q*a;v-=q*b;z-=q*c;m=np.sqrt(u*u+v*v+z*z);f=min(1.,CLING*(-dd)/(m+1e-12));x[i,0]-=f*u;x[i,1]-=f*v;x[i,2]-=f*z
   if pin[i]>0:
    s=pin[i]*.05 if pin[i]<1 else 1.
    x[i,0]+=s*(Xp[i,0]-x[i,0]);x[i,1]+=s*(Xp[i,1]-x[i,1]);x[i,2]+=s*(Xp[i,2]-x[i,2])
   for c in range(3):vel[i,c]=(x[i,c]-p[i,c])/h
   m=np.sqrt(vel[i,0]**2+vel[i,1]**2+vel[i,2]**2)
   if m>3.:
    for c in range(3):vel[i,c]*=3./m
THICK=min(.0042,edge*1.0);h=.0004
x=X0.copy()+rng.normal(0,.0002,(n,3));vel=np.zeros((n,3));p=x.copy();rx=X0
ind,ptr=adj.indices,adj.indptr
# A hand on the rein stands upright, and the sleeve was sewn for an arm that hangs: its cuff is turned with the hand, and the cloth is wrung a little.
TWIST=[0.]
def wrung(X,much):
 Y=X.copy()
 if not much:return Y
 for sg,deg in ((-1,TURN[0]),(1,TURN[1])):
  j=(side==sg)&(arm>.2)&(dr<.03)&cuff;c=X[j].mean(0);k=(side==sg)&(arm>.2)&(dr>.05)&(dr<.09);a=X[j].mean(0)-X[k&(arm>.35)].mean(0);a/=np.linalg.norm(a);Y[j]=c+Ro.from_rotvec(a*np.radians(deg)*much).apply(X[j]-c)
 return Y
def phase(M0,M1,steps,rest_steps,sub=20,turn_=(1,1)):
 global x,vel
 old=base(M0);last=time.time()
 for i in range(steps+rest_steps):
  TWIST[0]=turn_[0]+(turn_[1]-turn_[0])*float(sm(np.array((i+1)/max(1,steps)),0,1))
  if i<steps:
   t=sm(np.array((i+1)/steps),0,1);X=base(path(M0,M1,float(t)));x=x+(X-old);Nn=normals(X);tree=cKDTree(X);old=X
  _,nr=tree.query(x,workers=2);
  if i%2==0 or i<steps:
   pr=cKDTree(x).query_pairs(THICK*1.35,output_type='ndarray');far=np.linalg.norm(rx[pr[:,0]]-rx[pr[:,1]],axis=1)>THICK*2.2;pr=pr[far].astype(np.int64)
  run(x,p,vel,Eo,Lo,ks_,Ho,Ko,kbo,w,X,wrung(X,TWIST[0]),Nn,ease,nr.astype(np.int64),pin,pr,sub,h,.9985 if i<steps+rest_steps*.6 else .994,THICK,9.81)
 st=np.linalg.norm(x[E[:,0]]-x[E[:,1]],axis=1)/L0
 print('  %.0f s  stretch 5/50/95 %s  off the smooth coat, mm 5/50/95 %s  speed %.3f  pairs %d'%(time.time()-last,np.percentile(st,[5,50,95]).round(3),(np.percentile(((x-X)*Nn).sum(1),[5,50,95])*1000).round(1),np.linalg.norm(vel,axis=1).mean(),len(pr)),flush=True)
 return X
def keep(name,X):np.savez_compressed(f'{who}-state-{name}.npz',x=x,X=X,N=normals(X),F=F,rest=rest,trim=trim,arm=arm,turn=turn,side=side,rim=dr,s=S_,t=TU,T=json.dumps({str(k):{q:np.asarray(w).tolist() for q,w in v.items()} for k,v in T_.items()}))
if __name__ == '__main__':
 X=phase(N0,N0,1,20,turn_=(0,0));keep('stand',X)
 C2,C0,J2=mats('canter-2'),mats('canter-0'),mats('jump-2')
 X=phase(N0,C2,30,50,turn_=(0,1));keep('low',X)
 X=phase(C2,C0,20,50);keep('canter',X)
 X=phase(C0,J2,25,50);keep('jump',X)

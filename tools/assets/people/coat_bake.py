"""How the cloth lies, as pictures for the game: python3 coat_bake.py DATA men|women OUT.webp, after coat_fall.py

One below the other: the trunk in the canter and over a fence, the sleeves with the elbow low, bent, and over a fence, the left sleeve below
the right one. On the left red is how steep it is round the body, green how steep along it, blue how far the cloth lies from the smooth coat.
On the right, how open each place is to the sky between the folds beside it. web/costume/falls.ts reads them. Needs trimesh and embreex."""
import sys,os,numpy as np,trimesh
from numba import njit
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
SIDE=512;HIGH=.030;ROUND_,ALONG=.075,1.25   # half of the range: metres a radian, metres a metre
TRUNK=dict(lo=-.18,span=.80,x=.03,rx=.13,rz=.20);ARM=dict(lo=.03,span=.52)
@njit(cache=True)
def fill(U,V,H,F,out,w,hi):
 S=out.shape[1]
 for f in range(len(F)):
  a,b,c=F[f];u=np.array([U[a],U[b],U[c]]);v=np.array([V[a],V[b],V[c]])
  for k in (1,2):
   if u[k]-u[0]>.5:u[k]-=1.
   if u[k]-u[0]<-.5:u[k]+=1.
  if max(abs(u[1]-u[0]),abs(u[2]-u[0]),abs(u[1]-u[2]))>.12:continue
  x=u*S;y=v*hi;ar=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
  if abs(ar)<1e-12:continue
  for j in range(int(np.floor(y.min()-.5)),int(np.ceil(y.max()+.5))+1):
   if j<0 or j>=hi:continue
   for i in range(int(np.floor(x.min()-.5)),int(np.ceil(x.max()+.5))+1):
    px,py=i+.5,j+.5;s=((px-x[0])*(y[2]-y[0])-(x[2]-x[0])*(py-y[0]))/ar;t=((x[1]-x[0])*(py-y[0])-(px-x[0])*(y[1]-y[0]))/ar
    if s<-1e-6 or t<-1e-6 or s+t>1+1e-6:continue
    k=i%S;out[j,k]+=H[a]*(1-s-t)+H[b]*s+H[c]*t;w[j,k]+=1
rp=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def height(d):
 x,X,N,F,rest=(d[k] for k in ('x','X','N','F','rest'));m=trimesh.Trimesh(x,F,process=False);ray=trimesh.ray.ray_pyembree.RayMeshIntersector(m)
 n=len(X);h=np.full(n,np.nan);o=X+N*.028;loc,ri,ti=ray.intersects_location(o,-N,multiple_hits=True);t=.028-np.linalg.norm(loc-o[ri],axis=1);fn=m.face_normals[ti];mr=rest[F[ti]].mean(1)
 ok=(t>-.026)&((fn*N[ri]).sum(1)>.05)&(np.linalg.norm(mr-rest[ri],axis=1)<.055);best=np.full(n,-1e9);np.maximum.at(best,ri[ok],t[ok]);h=np.where(best>-1,best,np.nan)
 return h
def even(h,F,n,it):
 import scipy.sparse as sp
 E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr();g=np.asarray(A.sum(1)).ravel()
 bad=np.isnan(h);k=(~bad).astype(float);v=np.where(bad,0,h)
 for i in range(60):
  if not bad.any():break
  c=A@k;fillv=(A@(v*k))/np.maximum(c,1e-9);new=bad&(c>0);v[new]=fillv[new];k[new]=1;bad&=~new
 for i in range(it):v=v+.5*(A@v/g-v)
 return v
def layers(w,name):
 d=np.load(f'{w}-state-{name}.npz');F,arm,s,t,rest,side,rim=(d[k] for k in ('F','arm','s','t','rest','side','rim'));n=len(arm);raw=height(d);h=even(raw,F,n,2)
 print(w,name,'no cloth found for %.1f %%'%(np.isnan(raw).mean()*100),'height mm',np.percentile(h*1000,[1,25,50,75,99]).round(1))
 h=np.where(np.abs(h)>.010,np.sign(h)*(.010+.008*np.tanh((np.abs(h)-.010)/.008)),h);out=[];X=d['X']
 import scipy.sparse as sp
 E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr();g=np.asarray(A.sum(1)).ravel()
 real=np.linalg.norm(np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]),axis=1)
 def sound(U,V,mu,mv,sel):
  # Where the pattern folds over itself or is pulled out of all measure, the coat stays as it is.
  a,b,c=F[sel].T;w=lambda q:(q+.5)%1-.5;ar=(w(U[b]-U[a])*(V[c]-V[a])-w(U[c]-U[a])*(V[b]-V[a]))*mu*mv/np.maximum(real[sel],1e-9);sg=np.sign(np.median(ar));bad=(ar*sg<.10)|(ar*sg>7);m=np.ones(n);
  for k in (a,b,c):m[k[bad]]=0
  o=np.zeros(n,bool);o[np.unique(F[sel])]=True;m[~o]=0
  return m
 def picture(U,V,FF,hi,m,keep=1.):
  a=np.zeros((hi,SIDE));c=np.zeros((hi,SIDE));fill(U,V,h,FF,a,c,hi);o=c>0;a[o]/=c[o];ab=np.zeros((hi,SIDE));cb=np.zeros((hi,SIDE));fill(U,V,1-m,FF,ab,cb,hi);ab[cb>0]/=cb[cb>0];ab=(gaussian_filter((ab>.3).astype(float),1.5,mode=('nearest','wrap'))>.5)
  e=np.pad(a,((0,0),(SIDE//4,)*2),mode='wrap');oo=np.pad(o,((0,0),(SIDE//4,)*2),mode='wrap');ix=distance_transform_edt(~oo,return_distances=False,return_indices=True);e=e[tuple(ix)]
  sm=gaussian_filter(e,1.2);e=np.where(oo,e,sm);oo[:max(1,int(hi*.30))]=True;q=np.pad(ab,((0,0),(SIDE//4,)*2),mode='wrap');away=distance_transform_edt(~q)-3 if q.any() else np.full(e.shape,99.);g7=gaussian_filter(e,7,mode='nearest');k2=np.clip(1-(np.minimum(away,distance_transform_edt(oo)) if hi==SIDE else away)/46,0,1)[...] if q.any() else 0.;e=e*(1-k2)+g7*k2;k=np.clip((away-2)/30,0,1);k=k*k*(3-2*k);e=e*gaussian_filter(k,7)*(keep if np.ndim(keep)==0 else np.pad(keep,((0,0),(SIDE//4,)*2),mode='wrap'));return gaussian_filter(e,.6),oo
 cut=lambda e:e[:,SIDE//4:SIDE//4+SIDE]
 # the trunk
 z=TRUNK;U=(np.arctan2(rest[:,2]/z['rz'],(rest[:,0]-z['x'])/z['rx'])/(2*np.pi))%1;V=(rest[:,1]-z['lo'])/z['span'];FF=F[(arm[F]<.055).all(1)&(rest[F,1]<.47).all(1)];e,oo=picture(U,V,FF,SIDE,sound(U,V,1.04,z['span'],(arm[F]<.055).all(1)&(rest[F,1]<.47).all(1)))
 y=(np.arange(SIDE)+.5)/SIDE*z['span']+z['lo'];fade=1-np.clip((y-.40)/.05,0,1)[:,None]**1.;fade=fade*fade*(3-2*fade);e=e*fade
 # At the shoulder, where the arm is cut out, there is nothing to take, and in front the skirts lie on his lap as the model has them.
 th=(np.arange(SIDE)+.5)/SIDE*2*np.pi;up=rp(y,.20,.28)[:,None];ow=np.pad(oo[:,SIDE//4:SIDE//4+SIDE],((0,0),(SIDE//4,)*2),mode='wrap');near_=np.clip((distance_transform_edt(ow)-4)/34,0,1);near_=gaussian_filter(near_*near_*(3-2*near_),7)
 lap=np.pad(rp(np.cos(th),.1,.5),(SIDE//4,)*2,mode='wrap')[None]*(1-rp(y,.02,.09))[:,None];crest=np.pad(sum(np.exp(-((np.degrees(np.angle(np.exp(1j*(th-q))))/24)**4)) for q in (np.radians(38),-np.radians(38))),(SIDE//4,)*2,mode='wrap')[None]*np.exp(-((y-.405)/.055)**4)[:,None]   # the crest lies flat on the chest
 e=gaussian_filter(e*(1-up+up*near_)*(1-.85*lap)*(1-crest),.6)
 out.append((cut(e),cut(np.gradient(e,axis=1))*SIDE/(2*np.pi),cut(np.gradient(e,axis=0))*SIDE/z['span'],cut(oo)))
 # both sleeves, the left one below
 es,hs,us,vs=[],[],[],[];S2=(np.arange(SIDE//2)+.5)/(SIDE//2)*ARM['span']+ARM['lo'];tt=(np.arange(SIDE)+.5)/SIDE*2*np.pi;body=rp(-np.sin(tt),-.3,.4)[None];KEEP=rp(S2[:,None],.05+.11*body,.10+.12*body)
 for sg in (-1,1):
  U=(t/(2*np.pi))%1;V=(s-ARM['lo'])/ARM['span'];FF=F[(arm[F]>.02).all(1)&(side[F]==sg).all(1)];e,oo=picture(U,V,FF,SIDE//2,sound(U,V,.28,ARM['span'],(arm[F]>.02).all(1)&(side[F]==sg).all(1)),KEEP)
  es.append(e)
 # Where one sleeve lies calm the other one often does not: each lends the other its folds there.
 calm=[1-rp(gaussian_filter(np.hypot(np.gradient(e,axis=1)*SIDE/(2*np.pi)/.04,np.gradient(e,axis=0)*(SIDE//2)/ARM['span']),9),.10,.42) for e in es]
 fine=[e-gaussian_filter(e,(16,24)) for e in es]
 for e,q in ((es[0]+1.3*calm[0]*fine[1],0),(es[1]+1.3*calm[1]*fine[0],1)):
  e=gaussian_filter(e,.6);hs.append(cut(e));us.append(cut(np.gradient(e,axis=1))*SIDE/(2*np.pi));vs.append(cut(np.gradient(e,axis=0))*(SIDE//2)/ARM['span'])
 out.append((np.vstack(hs),np.vstack(us),np.vstack(vs),None))
 return out
def hidden(h,step,far=.036):
 # How much of the sky over a place its neighbours take away: the horizon in sixteen directions.
 hi,wi=h.shape;o=np.zeros_like(h);e=gaussian_filter(h,.8,mode=('nearest','wrap'));J=np.arange(hi)
 for k in range(16):
  a=2*np.pi*(k+.5)/16;top=np.zeros_like(h)
  for r in np.linspace(.004,far,9):
   dj,di=np.sin(a)*r/step[1],np.cos(a)*r/step[0];i0=int(np.floor(di));f=di-i0;q=e[np.clip(J+int(round(dj)),0,hi-1)];q=np.roll(q,-i0,1)*(1-f)+np.roll(q,-i0-1,1)*f;top=np.maximum(top,(q-e)/r)
  o+=top*top/(1+top*top)
 return gaussian_filter(o/16,.8,mode=('nearest','wrap'))
code=lambda v,r:np.clip(np.round((v/r*.5+.5)*255),0,255).astype(np.uint8)
ORDER=('trunk-canter','trunk-jump','sleeve-low','sleeve-bent','sleeve-jump')
def write(w,to):
 got={n:layers(w,n) for n in ('low','canter','jump')};all_=dict(zip(ORDER,(got['canter'][0],got['jump'][0],got['low'][1],got['canter'][1],got['jump'][1])))
 out=[]
 for k in ORDER:
  h,u,v,_=all_[k];o=hidden(h,(.97/SIDE,TRUNK['span']/SIDE)) if k[0]=='t' else np.vstack([hidden(q,(.283/SIDE,ARM['span']*2/SIDE)) for q in np.split(h,2)])
  print(k,'hidden at most %.2f, 95 of 100 below %.2f'%(o.max(),np.percentile(o,95)));g=np.clip(np.round(255*(1-o)),0,255).astype(np.uint8);out.append(np.hstack([np.dstack([code(u,ROUND_),code(v,ALONG),code(h,HIGH)]),np.dstack([g]*3)])[::-1])
 out=np.vstack(out);Image.fromarray(out).save(to,quality=95,method=6)
if __name__=='__main__':to=os.path.abspath(sys.argv[3]);os.chdir(sys.argv[1]);write(dict(men='1',women='0')[sys.argv[2]],to)

"""python3 maps.py WORK OUT [size]
Bake the sculpt's relief, occlusion and the lay of the coat, then paint the
pigment masks. One half of the body is stored. The other half mirrors it.
relief.webp : normal x, normal y (hair frame), sky visibility
pigment.webp: dark points, pale points, strand tone"""
import os,sys,numpy as np,trimesh,numba as nb
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import body,export
from body import ease
import folds
S=int(sys.argv[3]) if len(sys.argv)>3 else 2048
os.chdir(sys.argv[1]);out=sys.argv[2]
d=np.load('body.npz');p,f0,q=d['p'],d['f'],d['q'];d=np.load('atlas.npz');m,tri,uv=d['m'],d['i'],d['uv'];P=p[m]
n0=export.normals(p,f0);t0=export.lay(p,n0);N,T=n0[m],t0[m]
@nb.njit(cache=True)
def raster(uv,tri,S,pad):
    ids=np.full((S,S),-1,np.int32);w=np.zeros((S,S,3),np.float32);best=np.full((S,S),1e9,np.float32)
    for k in range(len(tri)):
        a,b,c=uv[tri[k,0]],uv[tri[k,1]],uv[tri[k,2]];den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(den)<1e-14:continue
        x0=max(0,int(min(a[0],b[0],c[0])*S-pad));x1=min(S-1,int(max(a[0],b[0],c[0])*S+pad));y0=max(0,int(min(a[1],b[1],c[1])*S-pad));y1=min(S-1,int(max(a[1],b[1],c[1])*S+pad))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                u,v=(x+.5)/S,(y+.5)/S;s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/den;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/den;r=1-s-t
                o=max(-s,-t,-r,0.)
                if o>0:
                    # how far outside, in texels
                    ss,tt=min(max(s,0.),1.),min(max(t,0.),1.);e=ss+tt
                    if e>1:ss/=e;tt/=e
                    px=a[0]+ss*(b[0]-a[0])+tt*(c[0]-a[0]);py=a[1]+ss*(b[1]-a[1])+tt*(c[1]-a[1]);o=np.hypot(px-u,py-v)*S
                    if o>pad:continue
                    s,t,r=ss,tt,1-ss-tt
                if o<best[y,x]:best[y,x]=o;ids[y,x]=k;w[y,x,0]=r;w[y,x,1]=s;w[y,x,2]=t
    return ids,w
ids,w=raster(uv,tri,S,5.);on=ids>=0;print('texels',on.sum()/S/S)
tv=tri[ids[on]];ww=w[on][...,None]
def at(a):return (a[tv]*(ww if a.ndim>1 else ww[...,0])).sum(1)
unit=export.unit
X,Nl=at(P),unit(at(N));Tl=at(T);Tl=unit(Tl-Nl*(Tl*Nl).sum(1)[:,None]);Bl=np.cross(Nl,Tl)
h=np.load('clean.npz');hp,hf=h['p'].astype(float),h['f'];hn=export.normals(hp,hf);k=hp[:,2]<.03
# sky visibility on the sculpt itself, within half a metre
if not os.path.exists('sky.npz'):
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    small=trimesh.Trimesh(np.vstack([p,p*[1,1,-1]]),np.vstack([f0,f0[:,::-1]+len(p)]),process=False);R=RayMeshIntersector(small)
    hid=np.where(k)[0];rng=np.random.default_rng(3);acc=np.zeros(len(hid));near=np.zeros(len(hid));n_=96
    for i in range(n_):
        u=(i+rng.random(len(hid)))/n_;a=rng.random(len(hid))*2*np.pi;r=np.sqrt(u);l=np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-u)],1)
        nn=hn[hid];t=unit(np.cross(nn,np.where(abs(nn[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]])));b=np.cross(nn,t);dr=t*l[:,:1]+b*l[:,1:2]+nn*l[:,2:]
        o=hp[hid]+nn*.004;loc,ray,_=R.intersects_location(o,dr,multiple_hits=False);dist=np.full(len(hid),9.);dist[ray]=np.linalg.norm(loc-o[ray],axis=1)
        acc+=np.clip(dist/.45,0,1)**.6;near+=np.clip(dist/.035,0,1)
    np.savez('sky.npz',id=hid,sky=acc/n_,near=near/n_)
c=np.load('sky.npz');tree=cKDTree(hp[c['id']]);dd,ii=tree.query(X,k=4,workers=-1);wt=1/(dd+4e-4)**2;wt/=wt.sum(1,keepdims=True)
Nh=unit((hn[c['id']][ii]*wt[...,None]).sum(1));sky=(c['sky'][ii]*wt).sum(1);near=(c['near'][ii]*wt).sum(1)
nx,ny=(Nh*Tl).sum(1),(Nh*Bl).sum(1);nz=np.maximum((Nh*Nl).sum(1),.25);nx/=nz;ny/=nz
# coat direction in texture space
e1,e2=P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]];u1,u2=uv[tri[:,1]]-uv[tri[:,0]],uv[tri[:,2]]-uv[tri[:,0]]
def project(V,ti):
    a,b=e1[ti],e2[ti];aa,ab,bb=(a*a).sum(1),(a*b).sum(1),(b*b).sum(1);va,vb=(V*a).sum(1),(V*b).sum(1);D=np.maximum(aa*bb-ab*ab,1e-18);s=(bb*va-ab*vb)/D;t=(aa*vb-ab*va)/D;return u1[ti]*s[:,None]+u2[ti]*t[:,None]
flow=np.zeros((S,S,2),np.float32);side=np.zeros((S,S,2),np.float32);flow[on]=project(Tl,ids[on])*S/1000;side[on]=project(Bl,ids[on])*S/1000 # texels per millimetre
@nb.njit(parallel=True,cache=True)
def comb(noise,flow,on,mm,step,taper):
    S=on.shape[0];M=noise.shape[0];o=np.zeros((S,S),np.float32);n=int(mm/step)
    for y in nb.prange(S):
        for x in range(S):
            if not on[y,x]:continue
            acc=0.;tot=0.
            for sgn in (-1,1):
                px,py=x+.5,y+.5
                for i in range(n):
                    ix,iy=int(px),int(py)
                    if ix<0 or iy<0 or ix>=S or iy>=S or not on[iy,ix]:break
                    g=1-(i/n)**2 if sgn>0 else (1-i/n)**taper
                    fx,fy=px-.5,py-.5;x0,y0=int(np.floor(fx)),int(np.floor(fy));a,b=fx-x0,fy-y0
                    v=(noise[y0%M,x0%M]*(1-a)+noise[y0%M,(x0+1)%M]*a)*(1-b)+(noise[(y0+1)%M,x0%M]*(1-a)+noise[(y0+1)%M,(x0+1)%M]*a)*b
                    acc+=v*g;tot+=g;px+=sgn*flow[iy,ix,0]*step;py+=sgn*flow[iy,ix,1]*step
            o[y,x]=acc/max(tot,1e-6)
    return o
rng=np.random.default_rng(11)
def norm(a):v=a[on];return (a-v.mean())/v.std()
white=rng.standard_normal((S,S)).astype('f')
fine=norm(comb(white,flow,on,9,.4,1.5));lock=norm(comb(gaussian_filter(white[::-1],1.6,mode='wrap'),flow,on,22,.6,1.2));tuft=norm(comb(gaussian_filter(white[:,::-1],4.5,mode='wrap'),flow,on,46,1.,1.))
hair=.62*fine+.5*lock+.25*tuft
# value noise in the source frame for pigment edges
def cloud(X,scale,seed):
    r=np.random.default_rng(seed).random((32,32,32));u=X*scale;i=np.floor(u).astype(int);t=u-i;t=t*t*(3-2*t);o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):o=o+r[(i[:,0]+a)%32,(i[:,1]+b)%32,(i[:,2]+c)%32]*(t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2])
    return o-.5
x,y,z=X.T;fz=cloud(X,9,1)+.6*cloud(X,23,2)+.35*cloud(X,61,3);fb=cloud(X,3.1,4)+.5*cloud(X,7.3,5);st=fine[on]*.5+lock[on]*.6
fore=(x>1.2);bone=ease(.30,-.35,Nl[:,2]*0+Nl[:,0]*-1) # front of the limb
level=np.where(fore,.66+.09*np.clip(Nl[:,0],-1,1),.70+.10*np.clip(Nl[:,0],-1,1))
dark=np.where(y<1.05,ease(.16,-.10,y-level+.05*fz+.012*st),0)
muz=ease(2.595,2.735,x+.10*(1.72-y)+.035*fz);muz=np.maximum(muz,ease(.052,.026,np.linalg.norm((X-[2.764,1.726,-.066])/[1,1,1],axis=1)))
lips=np.clip((x-2.62)/.03,0,1)*ease(.010,.004,abs((x-2.640)*.058+(y-1.700)*.095)/.1113+.002*fz)*(z<0)
ls,lv,lu=body.lids(X);eye=ease(-.0125,-.0035,ls+.0012*fz)*(np.linalg.norm(X-body.EYE['at'],axis=1)<.05)
ea=np.array([2.385,2.205,-.095]);ax=unit(np.array([.075,.140,-.032]));s=(X-ea)@ax;ear=ease(.015,.05,s)*(y>2.12)*(z<-.03)*(x>2.3)
rim=ear*(ease(.085,.155,s)*.8+.55*ease(.7,.3,near))
top=(y>1.5)*ease(.055,.008,abs(z)+.008*fz)*(Nl[:,1]>.3)*(x<2.36);mane=ease(1.50,1.62,x)*top
dock=ease(.20,.02,np.hypot(x-.33,y-1.62))*ease(.10,.03,abs(z))
points=np.clip(np.maximum.reduce([dark,.96*muz,lips,.92*eye,rim,.42*top,.9*mane,.8*dock]),0,1)
belly=ease(.25,-.75,Nl[:,1]+.22*fz)*ease(.9,1.05,y)*ease(2.06,1.82,x)
flank=np.exp(-((x-.80)/.17)**2-((y-1.19)/.13)**2)*(z<-.08);elbow=np.exp(-((x-1.56)/.09)**2-((y-1.06)/.10)**2)*(z<-.08);groin=ease(-.10,.55,Nl[:,2])*ease(1.25,1.0,y)*ease(.55,.8,y)
mealy=np.exp(-((x+.35*(1.75-y)-2.60)/.055)**2)*ease(2.03,1.86,y)*ease(1.53,1.58,y)*.55;socket=np.exp(-(((x-2.545)/.055)**2+((y-1.985)/.03)**2))*ease(-.05,-.085,z)*(y>1.8)*.4
pale=np.clip(np.maximum.reduce([.75*belly,.7*flank,.65*elbow,.8*groin,mealy,socket])*(.85+.35*fb),0,1)*(1-points)
tone=np.clip(.5+.115*(hair[on])+.10*fb+.05*fz-.10*(1-near),0,1)
# relief of the strands. Horn and bare skin stay smooth.
H=np.zeros((S,S),np.float32);H[on]=hair[on];gy,gx=np.gradient(H);Gx,Gy=gx[on],gy[on];sd=side[on];fl=flow[on]
horn=ease(.104,.092,y-.30*(x-np.where(fore,1.60,.605)));smooth=np.clip(np.maximum.reduce([horn,.75*muz,eye,.9*ear*ease(.8,.4,near)]),0,1)
amp=.052*(1-smooth);nx=nx*1.12-amp*.35*(Gx*fl[:,0]+Gy*fl[:,1]);ny=ny*1.12-amp*(Gx*sd[:,0]+Gy*sd[:,1])
# veins, wrinkles and folds stand on top of the sculpt
k_=p[:,2]<-.004;tr_=cKDTree(p[k_][:,:2]);qz=p[k_][:,2]
def skin(l):
    d_,i_=tr_.query(l,k=48);z_=qz[i_];o_=z_<z_.min(1,keepdims=True)+.02;w_=o_*np.exp(-(d_/.004)**2)+1e-9*o_;return gaussian_filter((z_*w_).sum(1)/w_.sum(1),14,mode='nearest')
e_=.0006;lift=lambda D:(folds.height(X+D*e_,skin)-folds.height(X-D*e_,skin))/(2*e_);nx=nx-lift(Tl);ny=ny-lift(Bl);crease=np.clip(-folds.height(X,skin)/.0012,0,1)
# growth rings and tubules of the horn
ring=np.sin((y-.30*(x-np.where(fore,1.60,.605)))*2*np.pi/.0072+2.5*cloud(X,30,8))*horn;nx+=.05*np.gradient(ring)*0+.045*np.cos((y-.30*(x-np.where(fore,1.60,.605)))*2*np.pi/.0072+2.5*cloud(X,30,8))*horn
L=np.sqrt(nx*nx+ny*ny+1);img=np.zeros((S,S,3));img[...,:2]=.5;img[...,2]=1
vis=np.clip(sky*1.12,0,1)*(.55+.45*near)*(1-.38*crease);img[on]=np.stack([.5+.5*nx/L,.5+.5*ny/L,vis],1)
# Carry the edge of every chart outwards so that small mips do not bleed.
from scipy.ndimage import distance_transform_edt
spread=distance_transform_edt(~on,return_distances=False,return_indices=True)
def save(name,a,qual):
    a=a[spread[0],spread[1]]
    im=Image.fromarray((np.clip(a[::-1],0,1)*255+.5).astype('u1'));im.save(f'{out}/{name}.webp',quality=qual,method=6);im.resize((900,900)).save(name+'.png');print(name,os.path.getsize(f'{out}/{name}.webp')//1024,'KB')
save('relief',img,97);pg=np.zeros((S,S,3));pg[...,2]=.5;pg[on]=np.stack([points,pale,tone],1);save('pigment',pg,93)

# from heights to a solid: beds, joints and flutes, then triangles
import sys,time;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from where import WORK,SOURCES
import numpy as np
from numba import njit,prange
from scipy import ndimage as nd
from sculpt import X0,Y0,d
Z=np.load(WORK+'h.npz');H,G,rock,C1,C2,C3,rim=(Z[k] for k in ('H','G','rock','C1','C2','C3','rim'))
SD=(nd.distance_transform_edt(rock)-nd.distance_transform_edt(~rock))*d
SD=np.where(SD>0,SD-d/2,SD+d/2)
Hx=H.copy()                       # carry the heights a little beyond the edge so that a bed may stand out
i=nd.distance_transform_edt(~rock,return_distances=False,return_indices=True);Hx=np.where(rock,H,H[i[0],i[1]])
s=nd.gaussian_filter(SD,2.2);gx,gy=np.gradient(s,d);l=np.hypot(gx,gy)+1e-6;NX,NY=-gx/l,-gy/l   # outwards
rng=np.random.default_rng(11)
def noise(shape,step,wave,seed):
    r=np.random.default_rng(seed);n=[max(4,int(np.ceil(a*step/w))+3) for a,w in zip(shape,wave)];c=r.random(n).astype('f4')-.5
    g=np.meshgrid(*[np.arange(a)*step/w for a,w in zip(shape,wave)],indexing='ij',sparse=True)
    return nd.map_coordinates(c,np.broadcast_arrays(*g),order=1,mode='nearest').astype('f4')
@njit(cache=True)
def nets(f):
    A,B,C=f.shape;idx=-np.ones((A,B,C),np.int32);V=[];Q=[]
    for i in range(A-1):
        for j in range(B-1):
            for k in range(C-1):
                n=0;x=y=z=0.
                for e in range(12):
                    ax=e//4;b=e&1;c=(e>>1)&1
                    if ax==0:p=(i,j+b,k+c);q=(i+1,j+b,k+c)
                    elif ax==1:p=(i+b,j,k+c);q=(i+b,j+1,k+c)
                    else:p=(i+b,j+c,k);q=(i+b,j+c,k+1)
                    u=f[p];v=f[q]
                    if (u>0)!=(v>0):
                        t=u/(u-v);n+=1;x+=p[0]+t*(q[0]-p[0]);y+=p[1]+t*(q[1]-p[1]);z+=p[2]+t*(q[2]-p[2])
                if n:idx[i,j,k]=len(V);V.append((x/n,y/n,z/n))
    for i in range(1,A-1):
        for j in range(1,B-1):
            for k in range(1,C-1):
                u=f[i,j,k]>0
                if u!=(f[i+1,j,k]>0):
                    q=(idx[i,j-1,k-1],idx[i,j,k-1],idx[i,j,k],idx[i,j-1,k]);Q.append(q if u else q[::-1])
                if u!=(f[i,j+1,k]>0):
                    q=(idx[i-1,j,k-1],idx[i-1,j,k],idx[i,j,k],idx[i,j,k-1]);Q.append(q if u else q[::-1])
                if u!=(f[i,j,k+1]>0):
                    q=(idx[i-1,j-1,k],idx[i,j-1,k],idx[i,j,k],idx[i-1,j,k]);Q.append(q if u else q[::-1])
    return V,Q
@njit(cache=True)
def _hash(a,b,c,s,n,o):
    for i in range(n):
        h=(a*73856093)^(b*19349663)^(c*83492791)^((s*8+i)*2654435761);h=(h^(h>>13))*1274126177;h&=0xffffffff;o[i]=((h^(h>>16))&0xffffff)/16777215.
@njit(cache=True)
def facets(X,Y,Zg,cw,ch,ang,seed,tilt,jump):
    # broken faces: every piece of the wall is a plane of its own, with an edge to the next
    A,B=X.shape;C=Zg.shape[2];o=np.zeros((A,B,C),np.float32);c,s=np.cos(ang),np.sin(ang);q=np.zeros(8);cw2=cw*.72
    for i in range(A):
        for j in range(B):
            u=(X[i,j]*c+Y[i,j]*s)/cw;v=(-X[i,j]*s+Y[i,j]*c)/cw2;a0=int(np.floor(u));b0=int(np.floor(v))
            for k in range(C):
                w=Zg[i,j,k]/ch;c0=int(np.floor(w));best=9.;r=0.
                for da in range(-1,2):
                    for db in range(-1,2):
                        for dc in range(-1,2):
                            _hash(a0+da,b0+db,c0+dc,seed,7,q);x=u-(a0+da+.1+.8*q[0]);y=v-(b0+db+.1+.8*q[1]);z=w-(c0+dc+.1+.8*q[2])
                            e=max(abs(x),abs(y))*.7+.3*(x*x+y*y)**.5;e=max(e,abs(z)*.95)+.12*abs(z)
                            if e<best:best=e;r=(q[3]-.5)*2*jump+(x*(q[4]-.5)*cw+y*(q[5]-.5)*cw2)*2*tilt+z*(q[6]-.5)*2*ch*tilt*.6
                o[i,j,k]=r
    return o
HL=np.where(rock,H,0);HL=nd.gaussian_filter(nd.grey_dilation(HL,size=(13,13)),5)
HL2=lambda f:f(HL)
def solid(x0,x1,y0,y1,step,seed,bed=1.,flute=1.,talus=1.,low=-3.,inset=1.):
    xs=np.arange(x0,x1+.01,step);ys=np.arange(y0,y1+.01,step);u,v=np.meshgrid((xs-X0)/d,(ys-Y0)/d,indexing='ij')
    at=lambda a,du=0,dv=0,o=1:nd.map_coordinates(a,[np.clip(u[...,None]+du,0,a.shape[0]-1),np.clip(v[...,None]+dv,0,a.shape[1]-1)],order=o)
    f2=lambda a:nd.map_coordinates(a,[u,v],order=1,mode='nearest')
    h2,g2,nx2,ny2,sd2=f2(Hx),f2(G),f2(NX),f2(NY),f2(SD);top=h2[sd2>-3].max()+4;zs=np.arange(low,top,step);S=(len(xs),len(ys),len(zs))
    zz=zs[None,None,:]+3*noise((S[0],S[1],1),step,(90,90,1),seed+1)+ .02*(xs[:,None,None]+ys[None,:,None])
    r=np.random.default_rng(seed)
    def line(w,sd):
        c=np.random.default_rng(sd).random(400)-.5;q=np.clip((zz+20)/w,0,398);a=q.astype(int);f=q-a;f=np.clip((f-.5)*2.2+.5,0,1);return (c[a]*(1-f)+c[a+1]*f).astype('f4')
    rel=np.clip(zs[None,None,:]/np.maximum(h2[...,None],6),0,1.2)
    up=np.clip((rel-.50+.5*noise((S[0],S[1],1),step,(70,70,1),seed+2))/.22,0,1)      # thin beds in the upper part, one massive bed below
    disp=bed*((line(6.5,seed+3)*2.0+line(2.9,seed+4)*1.6)*(.30+1.1*up)+line(19,seed+5)*1.3)
    # joints: narrow and deep, nearly upright, every few metres; between them the face is plain
    ridge=lambda n,w:-np.clip(1-np.abs(n)/w,0,1)
    ZZ=np.ascontiguousarray(np.broadcast_to(zz,S)).astype('f8');XX,YY=np.meshgrid(xs,ys,indexing='ij');wx,wy=5*noise((S[0],S[1],1),step,(30,30,1),seed+30)[...,0],5*noise((S[0],S[1],1),step,(30,30,1),seed+31)[...,0]
    disp=disp*.75+flute*(facets(XX+wx,YY+wy,ZZ,15.,34.,1.08,seed+40,.34,2.3)+facets(XX+wx,YY+wy,ZZ,6.4,13.,.75,seed+41,.36,1.0)*(.8+.5*up)+2.6*ridge(noise(S,step,(12,12,120),seed+6),.07))
    # the relief of a real wall, 533 m long (sheet.py), laid on in metres just as the game lays its picture on
    W_=np.load(WORK+'wall-r.npy');n0,n1=W_.shape;tv=np.clip((zs[None,None,:]-g2[...,None])/np.maximum(HL2(f2)[...,None]-g2[...,None],8),0,1)
    side=lambda s:nd.map_coordinates(W_,np.broadcast_arrays((1-tv)*(n0-1),(s[...,None]/533*n1)%n1),order=1,mode='wrap')
    k=nx2[...,None]**2;k=np.clip((k-.5)*4+.5,0,1);disp=disp+(side(YY+.25*XX)*k+side(XX+.25*YY)*(1-k))*1.15*np.clip(tv*8,0,1)
    disp=disp.astype('f4')
    du,dv=-nx2[...,None]*disp/d,-ny2[...,None]*disp/d
    h=at(Hx,du,dv);sd=at(SD,du,dv)
    ins=inset*(1.0+12.*np.clip(rel,0,1)**1.05)
    a,b=h-zs[None,None,:],(sd-ins)*2.2;m=np.minimum(a,b);g=m-np.log1p(np.exp(-np.abs(a-b)*1.1))/1.1
    # joints open towards the top, so every block becomes a column with a round head
    k=(.35+.65*f2(rim))[...,None];up_=lambda a,b:np.clip((rel-a)/(b-a),0,1.15)
    for C_,a_,w_,p_ in ((C1,.15,1.6,1.),(C2,.45,.7,1.),):g=np.minimum(g,(at(C_,du*.6,dv*.6)-inset*w_*k*up_(a_,1.)**p_)*2.4)
    # broken rock lies at the foot
    n1=noise((S[0],S[1],1),step,(26,26,1),seed+10)[...,0]+.5;n2=noise((S[0],S[1],1),step,(6,6,1),seed+12)[...,0]
    ap=talus*(2.5+15*np.clip(n1,0,1)**1.4)*np.clip(h2/70,.25,1.2);foot=g2-.5+np.clip(ap-.60*np.maximum(-sd2,0)+1.6*n2*(ap>1),-6,40)*np.clip((ap+8+sd2*.6)/6,0,1)
    foot=np.where(-sd2>ap/.60+6,g2-2.5,foot)
    g=np.maximum(g,(foot[...,None]-zs[None,None,:])*1.)
    g[...,0]=np.where(g[...,0]>0,g[...,0],g[...,0])
    # closed at the sides of the box
    V,Q=nets(np.ascontiguousarray(g.astype('f4')));V=np.array(V,'f4');Q=np.array(Q,'i4');Q=Q[(Q>=0).all(1)]
    grad=np.stack(np.gradient(g,step),-1);nm=-np.stack([nd.map_coordinates(grad[...,k],V.T,order=1) for k in range(3)],-1);nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-6
    P=V*step+np.array([x0,y0,low]);roof=np.where(g>0,zs[None,None,:],-99).max(2);return P,Q,nm,(x0,y0,step,roof,np.where(g[...,1]>0,foot,-99))
if __name__=='__main__':
    t=time.time();out=[]
    for q in ((-560,-170,-330,60,1.6,3),(-206,-130,60,132,1,5),(-618,-300,90,390,2,7),(-140,-70,135,210,1,9)):
        P,Q,N,_=solid(*q,**(dict(inset=.18,talus=.5,flute=.55,bed=.7) if q[4]==1 else {}));out.append((P,Q,N));print(q,P.shape,Q.shape,round(time.time()-t,1))
    n=np.cumsum([0]+[len(o[0]) for o in out]);np.savez(WORK+'test.npz',P=np.concatenate([o[0] for o in out]),N=np.concatenate([o[2] for o in out]),Q=np.concatenate([o[1]+k for o,k in zip(out,n)]))

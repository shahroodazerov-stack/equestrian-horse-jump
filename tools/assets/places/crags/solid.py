# Rock as it breaks: pillars between joints, with flat sides, a head that weathers back in ledges, and the relief of a real wall on it.
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from where import WORK,SOURCES
import numpy as np,cv2
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,LineString
from sculpt import X0,Y0,d
from mesh import nets,noise
Z=np.load(WORK+'h.npz');G,rock,PL,lab=(Z[k] for k in ('G','rock','PL','lab'))
WALL=np.load(WORK+'wall-r.npy')
def sd_poly(polys,xs,ys):
    # signed distance to straight-sided outlines, inside positive
    st=xs[1]-xs[0];im=np.zeros((len(ys),len(xs)),np.uint8);S=16
    q=[np.int32(np.round((np.array(p)-[xs[0],ys[0]])/st*S)) for p in polys];cv2.fillPoly(im,q,255,cv2.LINE_8,4)
    e=np.full(im.shape,255,np.uint8);cv2.polylines(e,q,True,0,1,cv2.LINE_8,4);f=cv2.distanceTransform(e,cv2.DIST_L2,5)*st;return np.where(im>0,f,-f).T
def outline(x0,x1,y0,y1,tol,drop=(),least=300):
    i0,i1,j0,j1=(int((v-o)/d) for v,o in ((x0,X0),(x1,X0),(y0,Y0),(y1,Y0)));m=np.zeros_like(rock);m[max(i0,0):i1,max(j0,0):j1]=rock[max(i0,0):i1,max(j0,0):j1]
    for x,y,r in drop:X,Y=np.ogrid[:m.shape[0],:m.shape[1]];m&=~(np.hypot(X*d+X0-x,Y*d+Y0-y)<r)
    m=nd.gaussian_filter(m.astype('f4'),2.4)>.5;c,_=cv2.findContours(np.uint8(m.T),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);o=[]
    for q in c:
        q=q[:,0]*d+[X0,Y0]
        if len(q)<9:continue
        p=Polygon(q).simplify(tol)
        if p.area>least and p.geom_type=='Polygon':o.append(np.array(p.exterior.coords)[:-1])
    return o
def cells(X,Y,cx,cy,ang,seed,j=.62):
    # which pillar a place belongs to, how far it is from the joint, and the middle of the pillar
    r=np.random.default_rng(seed);c,s=np.cos(ang),np.sin(ang);u=(X*c+Y*s)/cx;v=(-X*s+Y*c)/cy;a,b=np.meshgrid(np.arange(np.floor(u.min())-2,u.max()+3),np.arange(np.floor(v.min())-2,v.max()+3),indexing='ij')
    b=b+.5*(np.round(a)%2);S=np.stack([a.ravel(),b.ravel()],-1)+(r.random((a.size,2))-.5)*j;k=cKDTree(S);P=np.stack([u.ravel(),v.ravel()],-1);D,I=k.query(P,k=7);n=S[I[:,1:]]-S[I[:,:1]];l=np.linalg.norm(n,axis=-1)
    e=((D[:,1:]**2-D[:,:1]**2)/(2*l)*np.hypot(n[...,0]*cy,n[...,1]*cx)/l).min(1);M=S*[cx,cy];return I[:,0].reshape(X.shape),e.reshape(X.shape).astype('f4'),np.stack([M[:,0]*c-M[:,1]*s,M[:,0]*s+M[:,1]*c],-1)
def solid(x0,x1,y0,y1,step,seed,cell=(34,22),small=(12,8),ang=1.08,crown=.62,back=10.,drop=(),tol=3.2,towers=(),vary=.12,talus=1.,gap=1.6,apart=.4,relief=1.,blocks=(),top=None,least=0,own=True,low=-3.):
    """crown: from which part of its height a pillar weathers back; back: by how many metres. towers: polygon, height, height where it starts to lean, metres it leans in, gap."""
    r=np.random.default_rng(seed);xs=np.arange(x0,x1+.01,step);ys=np.arange(y0,y1+.01,step);X,Y=np.meshgrid(xs,ys,indexing='ij');S0=X.shape;f2=lambda a,o=1:nd.map_coordinates(a,[(X-X0)/d,(Y-Y0)/d],order=o,mode='nearest')
    n2=lambda w,s:noise((S0[0],S0[1],1),step,(w,w,1),s)[...,0]
    g2=f2(G);wx,wy=X+5*n2(46,seed+1)+1.6*n2(11,seed+2),Y+5*n2(46,seed+3)+1.6*n2(11,seed+4)
    sd=sd_poly(outline(x0-20,x1+20,y0-20,y1+20,tol,drop),xs,ys) if own else np.full(S0,-99.,'f4');sd=sd+1.3*n2(9,seed+5)
    I,e,M=cells(wx,wy,*cell,ang,seed);J,e2,M2=cells(wx,wy,*small,ang-.35,seed+50)
    H=nd.map_coordinates(PL,[(M[:,0]-X0)/d,(M[:,1]-Y0)/d],order=1,mode='nearest');H=np.maximum(H,least)*(1+vary*2*(r.random(len(M))-.5));
    if top:H=np.minimum(H,top(M)+8*(r.random(len(M))-.5))
    H=H+0;h=H[I];h2=(r.random(len(M2))-.5)[J]
    # how thick the beds are, and which of them stand out
    zs=np.arange(low,max(h[sd>0].max() if (sd>0).any() else 0,max([t[1] for t in towers],default=0),max([t[1] for t in blocks],default=0))+4,step);zz=zs[None,None,:]
    b=[];z_=-6.
    while z_<140:b.append((z_,r.random()));z_+=r.choice([2.2,3.1,4.4,6.5,9.],p=[.25,.27,.23,.15,.1])
    b=np.array(b);dip=(.018*X+.03*Y)*0+1.6*n2(120,seed+6);q=zz+dip[...,None];bi=np.clip(np.searchsorted(b[:,0],q.ravel())-1,0,len(b)-1);bed=(b[bi,1]-.5).reshape(q.shape).astype('f4')
    k_=np.clip((q-b[bi,0].reshape(q.shape))/1.,0,1);bed=bed*(.55+.45*k_)                                     # a bed starts with a notch
    fr=lambda z,h:np.clip((z-crown*h)/((1-crown)*h),0,1.2)
    def lean(h,amount):t=fr(zz,h[...,None]);return amount*(.75*t**2.1+.25*t**6)*(1+.0*bed)+.022*zz
    A=lean(h,back)+bed*(1.1+2.6*fr(zz,h[...,None]))
    g=np.minimum(sd[...,None]-A,e[...,None]*1.-gap*.5*np.clip(zz/h[...,None]*1.5-.25,-.6,1)-.55*np.maximum(A-.022*zz,0)*0-back*apart*fr(zz,h[...,None])**2.6-bed*1.3*fr(zz,h[...,None])*min(1,apart*3))
    g=np.minimum(g,(h[...,None]+2.2*h2[...,None]+1.2*n2(7,seed+7)[...,None]-zz))
    # what stands alone, and the towers: each of one piece, or split once
    for poly,ht,t0,ln,gp in towers:
        s=sd_poly([np.array(poly,'f8')],xs,ys);s=s+1.1*n2(8,seed+8)*min(1.,s.max()/11);
        if s.max()<0:continue
        t=np.clip((zz-t0)/(ht-t0),0,1.2);w=np.clip((s+3)/3,0,1)[...,None]
        th=min(1.,s.max()/11);a=ln*(.62*t+.38*t**5)+bed*(1.2+1.4*t)*th;q_=np.minimum(s[...,None]-a,ht+1.6*h2[...,None]+1.2*n2(7,seed+7)[...,None]-zz)
        g=np.maximum(np.where((s[...,None]>-gp)&(zz>t0*.35),np.minimum(g,q_+(0)),g),q_)
    # joints within a pillar are grooves
    depth=2.6*np.clip(1-e2/.9,0,1)[...,None]*(.4+.6*np.clip(zz/40,0,1))
    # the relief of the real wall, laid on just as the game lays its picture on
    HL=np.where(sd>-2,h,0).astype('f4')
    for poly,ht,*_ in towers:s=sd_poly([np.array(poly,'f8')],xs,ys);HL=np.where(s>-2,ht,HL)
    HL=nd.gaussian_filter(nd.grey_dilation(HL,size=(2*int(6/step)+1,)*2),4/step);n0,n1=WALL.shape;tv=np.clip((zz-g2[...,None])/np.maximum(HL-g2,8)[...,None],0,1)
    gs=nd.gaussian_filter(np.where(g[...,::4]>0,1.,0).mean(2),1.5/step*1.);gx,gy=np.gradient(gs);k=gx**2/(gx**2+gy**2+1e-9);k=np.clip((k-.5)*4+.5,0,1)[...,None]
    side=lambda s:nd.map_coordinates(WALL,np.broadcast_arrays((1-tv)*(n0-1),(s[...,None]/533*n1)%n1),order=1,mode='wrap')
    g=g-depth+relief*.62*(side(Y+.25*X)*k+side(X+.25*Y)*(1-k))*np.clip(tv*8,0,1)*np.clip((1-tv)*6,.3,1)
    g=g.astype('f4')
    # broken rock at the foot
    so=np.where(g[...,int((12-low)/step)]>0,1.,0);out=nd.distance_transform_edt(so<.5)*step;n1_=n2(30,seed+10)+.5;n3=n2(7,seed+12);n4=n2(3.2,seed+13)
    ap=talus*(2.+13*np.clip(n1_,0,1)**1.4);foot=g2-.6+np.clip(ap-.58*out+(1.5*n3+1.1*n4)*(ap>1),-6,40);foot=np.where(out>ap/.58+5,g2-2.6,foot);g=np.maximum(g,foot[...,None]-zz)
    V,Q=nets(np.ascontiguousarray(g.astype('f4')));V=np.array(V,'f4');Q=np.array(Q,'i4');Q=Q[(Q>=0).all(1)]
    grad=np.stack(np.gradient(g,step),-1);nm=-np.stack([nd.map_coordinates(grad[...,k],V.T,order=1) for k in range(3)],-1);nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-6
    return V*step+np.array([x0,y0,low]),Q,nm,dict(at=(x0,y0,step),roof=np.where(g>0,zz,-99).max(2).astype('f4'),foot=foot.astype('f4'),high=HL)

def dome(x0,x1,y0,y1,step,seed,ridge,tol=2.4,low=-3.,shelf=.60,back=17.,foot_=1.,wide=60.,drop=()):
    """One rock without joints, as the wind has left it. ridge: x, y, height along its back. Up to `shelf` of its height the face is
    nearly upright and fluted, over that it goes back in beds, each with a ledge and a notch under it."""
    r=np.random.default_rng(seed);xs=np.arange(x0,x1+.01,step);ys=np.arange(y0,y1+.01,step);X,Y=np.meshgrid(xs,ys,indexing='ij');S0=X.shape;f2=lambda a,o=1:nd.map_coordinates(a,[(X-X0)/d,(Y-Y0)/d],order=o,mode='nearest')
    n2=lambda w,s:noise((S0[0],S0[1],1),step,(w,w,1),s)[...,0];g2=f2(G);sd=sd_poly(outline(x0-20,x1+20,y0-20,y1+20,tol,drop,120),xs,ys)
    # height of the back over every place: the nearest point of the ridge, falling a little to both sides
    R_=np.array(ridge,'f8');best=np.full(S0,1e9);h=np.zeros(S0)
    for a,b in zip(R_[:-1],R_[1:]):
        v=b[:2]-a[:2];t=np.clip(((X-a[0])*v[0]+(Y-a[1])*v[1])/(v@v),0,1);q=np.hypot(X-a[0]-t*v[0],Y-a[1]-t*v[1]);n=q<best;best=np.where(n,q,best);h=np.where(n,a[2]+t*(b[2]-a[2]),h)
    h=nd.gaussian_filter(h,3./step)*(1-.16*np.clip(best/wide,0,1)**2)+3.4*n2(34,seed+1)+1.6*n2(12,seed+2)
    zs=np.arange(low,h[sd>0].max()+3,step);zz=zs[None,None,:];H=np.maximum(h,6)[...,None]
    b=[];z_=-6.
    while z_<140:b.append((z_,r.random()));z_+=r.choice([1.7,2.6,3.8,6.,9.],p=[.27,.29,.24,.13,.07])
    b=np.array(b);q=zz+(.014*X+.006*Y+2.2*n2(110,seed+3))[...,None];bi=np.clip(np.searchsorted(b[:,0],q.ravel())-1,0,len(b)-1).reshape(q.shape);z0,z1=b[bi,0],b[np.minimum(bi+1,len(b)-1),0];hard=(b[bi,1]-.5).astype('f4');k=np.clip((q-z0)/np.maximum(z1-z0,1),0,1)
    t=np.clip(zz/H,0,1.1);ts=np.clip(((z0+z1)*.5-(q-zz))/H,0,1.1)               # the same height, and that of the middle of its bed
    up=np.clip((t-shelf+.10*n2(60,seed+4)[...,None]*2)/.10,0,1);w=np.clip((ts-shelf)/(1-shelf),0,1.1)
    A=.085*zz+back*(.35*w+.65*w**2.2)*up+hard*(1.0+2.4*up)-1.3*up*np.clip(1-abs(k-.72)/.3,0,1)+1.5*up*np.clip(1-k/.22,0,1)
    # flutes: grooves that run down the face, close together, none on the beds above
    # Here and there a slab has come off: the face stands a metre or two further back, down to a straight edge.
    fl=np.abs(n2(3.4,seed+5))*2.2+np.abs(n2(8.5,seed+6))*3.4;bow=6.4*n2(52,seed+7)+4.*n2(21,seed+8);bow=bow[...,None]-1.7*np.clip((noise((S0[0],S0[1],len(zs)),step,(26,26,22),seed+14)-.06)*14,0,1)-1.2*np.clip((noise((S0[0],S0[1],len(zs)),step,(11,11,8),seed+15)-.10)*14,0,1);g=sd[...,None]-A+bow-fl[...,None]*(.95-.6*up)*np.clip(zz/8,.2,1)
    # hollows where the wind turns, low on the face and under the first ledge
    hol=noise((S0[0],S0[1],len(zs)),step,(17,17,7),seed+9);g=g-7.*np.clip(hol-.27,0,1)*np.clip(1-abs(t-.16)/.14,0,1)*3-5.*np.clip(noise((S0[0],S0[1],len(zs)),step,(6,6,3),seed+10)-.2,0,1)*up
    g=np.minimum(g,(h[...,None]+1.*n2(6,seed+11)[...,None]-zz));HL=np.where(sd>-2,h,0).astype('f4');HL=nd.gaussian_filter(nd.grey_dilation(HL,size=(2*int(6/step)+1,)*2),4/step)
    n0,n1=WALL.shape;tv=np.clip((zz-g2[...,None])/np.maximum(HL-g2,8)[...,None],0,1);gs=nd.gaussian_filter(np.where(g[...,::4]>0,1.,0).mean(2),1.5/step);gx,gy=np.gradient(gs);kk=gx**2/(gx**2+gy**2+1e-9);kk=np.clip((kk-.5)*4+.5,0,1)[...,None]
    side=lambda s:nd.map_coordinates(WALL,np.broadcast_arrays((1-tv)*(n0-1),(s[...,None]/533*n1)%n1),order=1,mode='wrap');g=g+.30*(side(Y+.25*X)*kk+side(X+.25*Y)*(1-kk))*np.clip(tv*8,0,1)*np.clip((1-tv)*6,.3,1);g=g.astype('f4')
    so=np.where(g[...,int((9-low)/step)]>0,1.,0);out=nd.distance_transform_edt(so<.5)*step;m_=n2(30,seed+12)+.5;ap=foot_*(.6+4.5*np.clip(m_,0,1)**1.6);foot=g2-.6+np.clip(ap-.5*out+1.1*n2(5,seed+13)*(ap>1),-6,40);foot=np.where(out>ap/.5+4,g2-2.6,foot);g=np.maximum(g,foot[...,None]-zz)
    V,Q=nets(np.ascontiguousarray(g.astype('f4')));V=np.array(V,'f4');Q=np.array(Q,'i4');Q=Q[(Q>=0).all(1)]
    grad=np.stack(np.gradient(g,step),-1);nm=-np.stack([nd.map_coordinates(grad[...,k],V.T,order=1) for k in range(3)],-1);nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-6
    return V*step+np.array([x0,y0,low]),Q,nm,dict(at=(x0,y0,step),roof=np.where(g>0,zz,-99).max(2).astype('f4'),foot=foot.astype('f4'),high=HL)

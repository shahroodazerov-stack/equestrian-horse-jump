"""python3 tools/assets/yard/props.py public/stable/yard.glb
Everything a hand meets in the yard: headcollar, box front with its door and
latch, manger, bucket, brushes, hoof pick and the hand itself. Metres, Y up.
The headcollar lies on the head of the body in its bind pose, +X to the nose.
The box front stands on X, and the yard side looks along +Z."""
import os,sys,numpy as np,trimesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bench import *
from bench import add,unit,grid
from mathutils.bvhtree import BVHTree
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..');M=np.array([1,1,-1.])
# ---------------------------------------------------------------- the headcollar
j,acc=read(HERE+'/public/horse/body.glb');at=j['meshes'][0]['primitives'][0];P=acc(at['attributes']['POSITION']).astype(float);F=acc(at['indices']).reshape(-1,3).astype(int)
head=(P[:,0]>.93)&(P[:,1]>1.35);F=F[head[F].all(1)];BODY=trimesh.Trimesh(P,F,process=False);BODY.remove_unreferenced_vertices();SN=normals(np.asarray(BODY.vertices),np.asarray(BODY.faces))
TREE=BVHTree.FromPolygons(np.asarray(BODY.vertices).tolist(),np.asarray(BODY.faces).tolist())
def near(x):
    r=[TREE.find_nearest(v) for v in np.asarray(x).tolist()];c=np.array([q[0][:] for q in r]);t=np.array([q[2] for q in r]);b=trimesh.triangles.points_to_barycentric(BODY.triangles[t],c);n=unit((SN[BODY.faces[t]]*b[...,None]).sum(1));return c,n,((x-c)*n).sum(1)
def mirror(pts):a=np.array(pts,float);return np.vstack([a,a[-2::-1]*M])
def strap(pts,width,thick=.0042,lift=.0015,closed=False,step=.006,taut=90,slack=0.,shade_=.5,group='collar'):
    x=spline(pts,step,closed);roll=lambda a,k:np.roll(a,k,0) if closed else np.vstack([a[:1],a[:-1]] if k>0 else [a[1:],a[-1:]])
    for _ in range(4):
        c,n,s=near(x);x=c+n*lift;mid=(roll(x,1)+roll(x,-1))/2
        if closed:x+=.5*(mid-x)
        else:x[1:-1]+=.5*(mid-x)[1:-1]
    c,n,s=near(x);x=c+n*lift;mode='wrap' if closed else 'nearest';n=unit(gaussian_filter1d(n,3,axis=0,mode=mode));h=np.zeros(len(x))
    for _ in range(taut):
        y=x+n*h[:,None];g=(((roll(y,1)+roll(y,-1))/2-y)*n).sum(1)
        if not closed:g[[0,-1]]=0
        h=np.clip(h+.9*g,0,.05)
    x=x+n*(h+slack)[:,None];nu=len(x);t=unit(np.roll(x,-1,0)-np.roll(x,1,0)) if closed else unit(np.gradient(x,axis=0));n=unit(n-t*(n*t).sum(1)[:,None]);b=np.cross(t,n)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];top=np.linspace(-1,1,7);bev=.0013;V=np.r_[-1,-1,top*(1-bev/(width/2)),1,1];H=np.r_[-.0002,thick-bev,np.full(7,thick)+.0006*(1-top**2),thick-bev,-.0002]
    pos=x[:,None]+b[:,None]*(V[None,:,None]*width/2)+n[:,None]*H[None,:,None]
    # Where the skin comes up at one edge, the leather gives way.
    c,cn,sd=near(pos.reshape(-1,3));push=np.clip(.0012+H[None]*.9-sd.reshape(nu,-1),0,.02);pos=pos+n[:,None]*gaussian_filter1d(push,2,axis=0,mode=mode)[...,None]
    g=grid(nu,len(V),closed)
    if np.cross(pos[1,4]-pos[0,4],pos[0,6]-pos[0,4])@n[0]<0:g=g[:,::-1]
    uv=np.stack([np.repeat(s[:,None],len(V),1),V[None]*np.full((nu,1),width/2)],-1).reshape(-1,2);col=np.stack([np.clip(width/2*(1-abs(V))[None].repeat(nu,0)/.1,0,1),np.ones((nu,len(V))),np.ones((nu,len(V))),np.full((nu,len(V)),shade_)],-1).reshape(-1,4)
    add('leather',pos.reshape(-1,3),g,uv,col,group=group);return x,n,t,b
def at_(r,s):
    x,n,t,b=r;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))];i=min(int(np.searchsorted(L,s*L[-1])),len(x)-1);return x[i],n[i],t[i],b[i]
def buckle(r,s,width,group='collar'):
    x,n,t,b=at_(r,s);h=width/2+.0045;l=.011;o=x+n*.0072;c=[o+b*h+t*l,o-b*h+t*l,o-b*h-t*l,o+b*h-t*l];pts=[]
    for i in range(4):A,B=c[i],c[(i+1)%4];pts+=[A+(B-A)*k for k in (.10,.3,.5,.7,.90)]
    tube(pts,.0021,'brass',True,9,.003,group=group);tube([o+t*l,o+n*.0012,o-t*l*1.08],.0015,'brass',False,7,.003,group=group)
    for off in (-.024,-.044):
        a=x+t*off;w=width/2+.001;k=np.array([a-b*w+n*.0005,a-b*w+n*.0072,a-b*w*.9+n*.0086,a+n*.0090,a+b*w*.9+n*.0086,a+b*w+n*.0072,a+b*w+n*.0005]);q=np.stack([k-t*.005,k-t*.0048+n*.0010,k+t*.0048+n*.0010,k+t*.005],1);g=grid(len(k),4);q_=q.reshape(-1,3)
        if np.cross(q[4,1]-q[3,1],q[3,2]-q[3,1])@n<0:g=g[:,::-1]
        add('leather',q_,g,np.tile([0,0.],(len(q_),1)),np.tile([.05,0,1,.42],(len(q_),1)),group=group)
def ring(c,axis,r,t,group='collar',flat=1.,up=(0,1,0),mat='brass'):
    axis=unit(np.asarray(axis,float));a=unit(np.cross(up,axis));b=np.cross(axis,a);th=np.linspace(0,2*np.pi,40,endpoint=False)[:,None];tube(np.asarray(c)+r*(a*np.cos(th)*flat+b*np.sin(th)),t,mat,True,10,smooth=False,group=group)
def headcollar():
    up=np.array([-.021,.028,0]);nose=np.array([[1.196,1.622,0],[1.206,1.628,-.040],[1.232,1.645,-.074],[1.285,1.682,-.080],[1.335,1.716,-.060],[1.362,1.731,-.030],[1.368,1.735,0]])
    z=strap(mirror(nose)[:-1],.027,.0048,.0022,True,slack=.0025)
    side=[[1.258,1.672,-.082],[1.232,1.760,-.112],[1.204,1.84,-.133],[1.172,1.915,-.133],[1.138,1.970,-.125],[1.103,2.026,-.10],[1.081,2.068,-.06],[1.072,2.088,0]]
    c=strap(mirror(side),.025,.0048,.0022,slack=.0012)
    th=strap(mirror([[1.176,1.905,-.134],[1.128,1.880,-.128],[1.084,1.842,-.112],[1.056,1.800,-.080],[1.044,1.770,-.040],[1.040,1.762,0]]),.022,.0044,.0022,slack=.003,shade_=.46)
    strap([[1.040,1.762,0],[1.085,1.712,0],[1.140,1.662,0],[1.190,1.622,0]],.022,.0044,.0030,slack=.003,shade_=.46)
    buckle(c,.80,.025);buckle(c,.20,.025);buckle(z,.60,.027)
    for s in (1,-1):
        x,n,_=near(np.array([[1.262,1.668,-.082*s]]));ring(x[0]+n[0]*.0085,n[0],.0185,.0031)
        x,n,_=near(np.array([[1.174,1.905,-.134*s]]));ring(x[0]+n[0]*.0085,n[0],.0165,.0028)
    # The ring under the chin, where the rope goes.
    x,n,_=near(np.array([[1.196,1.600,0.]]));o=x[0]+n[0]*.022;ring(o,[0,0,1],.0205,.0033);print('chin',np.round(o+n[0]*.018,4).tolist());ring(near(np.array([[1.040,1.755,0.]]))[0][0]+[-.010,-.012,0],[0,0,1],.0155,.0027)
headcollar();shade(['collar'],.05,40,False,extra=[(np.asarray(BODY.vertices),np.asarray(BODY.faces))])
# ------------------------------------------------------------------ the box
W,TOP=.60,1.215
def gnaw(p,n):
    """Years of teeth on the inner edge of the top rail."""
    top=np.clip((p[:,1]-.012)/.03,0,1);inner=np.clip(-(p[:,2]-.022)/.05,0,1);q=np.stack([p[:,0]*17,p[:,2]*20,0*p[:,0]],1);bite=np.clip(noise(q,3)*1.5-.45,0,1)+.35*noise(q*3.1,4);p=p.copy();p[:,1]-=.026*bite*top*inner*np.exp(-(p[:,0]/.42)**4);p[:,2]+=.012*bite*top*inner;return p
def door(g='door'):
    n=8;w=(2*W-.02)/n
    for i in range(n):board((w-.0025,TOP-.115,.030),(-W+.01+w*(i+.5),.055+(TOP-.115)/2,0),bevel=.0035,group=g,wear=.2,dent=.0007)
    board((2*W-.02,.088,.052),(0,TOP-.030,.002),along=0,cut=.011,bevel=.008,wear=.9,chew=gnaw,group=g,dent=.0015)
    # Ledges and the brace behind the boards, seen over the top.
    for y in (.20,1.02):board((2*W-.06,.115,.026),(0,y,-.029),along=0,bevel=.004,group=g,wear=.35)
    a=np.arctan2(.70,1.04);board((1.22,.10,.026),(0,.61,-.029),turn=rotz(a),along=0,bevel=.004,group=g,wear=.3)
    # Strap hinges on the right, forged to a point, each with four square bolts.
    for y in (.215,1.035):
        x=np.linspace(W+.015,-.02,40);hw=np.interp(x,[-.02,.02,.3,W],[.004,.013,.021,.026]);pos=np.stack([np.stack([x,y+s*hw,np.full(40,z)],1) for s,z in ((-1,.0152),(-.94,.0212),(-.5,.0218),(.5,.0218),(.94,.0212),(1,.0152))],1);q=pos.reshape(-1,3);f=grid(40,6)
        if normals(q,f)[8,2]<0:f=f[:,::-1]
        add('iron',q,f,q[:,:2],np.tile([.04,.5,1,.5],(len(q),1)),group=g)
        for b in (.08,.24,.40,.54):lathe([[.0001,.0075],[.006,.0068],[.0098,.0035],[.0105,0]],'iron',14,(b,y,.0215),rotx(np.pi/2),g,.6)
        lathe([[.0001,.034],[.012,.033],[.013,.03],[.013,-.03],[.012,-.033],[.0001,-.034]],'iron',18,(W+.022,y,.014),None,g,.5)
    # Sliding bolt on the left with a round handle that lies in a slot.
    y=.99;tube([[-W-.055,y,.034],[-W+.20,y,.034]],.0085,'iron',group=g,sides=14,wear=.95)
    for x in (-W+.045,-W+.165):
        board((.026,.060,.008),(x,y,.019),bevel=.0015,group=g,mat='iron',dent=.0003);tube([[x,y-.015,.022],[x,y-.013,.040],[x,y,.0465],[x,y+.013,.040],[x,y+.015,.022]],.0042,'iron',group=g,sides=9,wear=.7)
        for s in (-1,1):lathe([[.0001,.0055],[.004,.005],[.0062,.0025],[.0068,0]],'iron',12,(x,y+s*.023,.0232),rotx(np.pi/2),g,.7)
    tube([[-W+.105,y,.034],[-W+.105,y-.004,.052],[-W+.105,y-.030,.060],[-W+.105,y-.062,.060]],.0065,'iron',group=g,sides=12,wear=1.);lathe([[.0001,.011],[.006,.0095],[.0095,.004],[.0095,-.004],[.006,-.0095],[.0001,-.011]],'iron',16,(-W+.105,y-.068,.060),None,g,1.)
def front(g='front'):
    for s in (-1,1):
        board((.125,2.36,.125),(s*(W+.078),1.18,-.005),bevel=.009,cut=.04,group=g,wear=.45,dent=.0016)
        # Boards below, bars above.
        n=8;w=1.18/n
        for i in range(n):board((w-.0025,1.20,.032),(s*(W+.142+w*(i+.5)),.055+.60,-.004),bevel=.0035,group=g,wear=.15)
        x0=s*(W+.142+.59);board((1.18,.075,.060),(x0,1.292,-.004),along=0,cut=.03,bevel=.007,group=g,wear=.6);board((1.18,.060,.050),(x0,2.13,-.004),along=0,bevel=.006,group=g,wear=.2);board((1.18,.10,.05),(x0,.10,.004),along=0,bevel=.006,group=g,wear=.1)
        for i in range(15):
            x=s*(W+.142+.045+i*.0778);tube([[x,1.325,-.004],[x,2.105,-.004]],.0098,'iron',group=g,sides=12,step=.05,wear=.6,caps=False)
        board((.125,2.36,.125),(s*(W+.142+1.18+.062),1.18,-.005),bevel=.009,cut=.05,group=g,wear=.3,dent=.0016)
    board((4.1,.15,.13),(0,2.435,-.005),along=0,cut=.06,bevel=.009,group=g,wear=.1,dent=.0016)
    # The keep of the bolt and a hook for the headcollar.
    board((.05,.066,.007),(-W-.050,.99,.0615),bevel=.0015,group=g,mat='iron',dent=.0003);tube([[-W-.050,.99-.017,.064],[-W-.050,.99-.014,.0465+.030],[-W-.050,.99,.0535+.030],[-W-.050,.99+.014,.0465+.030],[-W-.050,.99+.017,.064]],.0045,'iron',group=g,sides=9,wear=.8)
    x=W+.078;board((.035,.09,.006),(x,1.62,.0605),bevel=.0015,group=g,mat='iron',dent=.0003);tube([[x,1.645,.063],[x,1.640,.090],[x,1.60,.112],[x,1.575,.118],[x,1.570,.135],[x,1.59,.146],[x,1.605,.147]],.0058,'iron',group=g,sides=10,wear=.7)
def room(g='room'):
    d=3.35;hw=2.02
    for s in (-1,1):
        for i in range(9):board((.030,.142,d),(s*(hw+.0),.10+.147*i,-d/2-.06),along=2,cut=.25,bevel=.004,group=g,wear=.2)
        for i in range(22):z=-.14-i*.148;tube([[s*hw,1.40,z],[s*hw,2.2,z]],.0095,'iron',group=g,sides=6,step=.4,wear=.4,caps=False)
        board((.06,.07,d),(s*hw,1.39,-d/2-.06),along=2,cut=.3,bevel=.006,group=g,wear=.3)
    n=int(2*hw/.150)
    for i in range(n):board((.147,3.1,.03),(-hw+.150*(i+.5),1.55,-d-.07),cut=.25,bevel=.004,group=g,wear=.15)
    # Straw, deep at the walls and trodden in the middle.
    nx,nz=70,60;X,Z=np.meshgrid(np.linspace(-hw,hw,nx),np.linspace(-.07,-d-.05,nz),indexing='ij');e=np.minimum(np.minimum(X+hw,hw-X),Z+d+.05);q=np.stack([X.ravel(),0*X.ravel(),Z.ravel()],1);h=.05+.16*np.exp(-np.maximum(e.ravel(),0)/.22)+.05*noise(q*[3,1,3],8)+.03*noise(q*[9,1,9],9);q[:,1]=h*np.clip((-.05-q[:,2])/.25+.25,.2,1);f=grid(nx,nz)
    if normals(q,f)[200,1]<0:f=f[:,::-1]
    add('straw',q,f,q[:,[0,2]],np.tile([1,.5,1,0],(len(q),1)),group=g)
    board((4.2,.05,3.6),(0,2.95,-1.75),along=0,cut=.6,bevel=.004,group=g)
door();front();room()
# The box is dark for the eye because little sky gets in. Shade all three together.
own=[(g,a) for g in ('door','front','room') for k,v in parts.items() if k[0]==g for a in v];allp=[(a['p'],a['f']) for _,a in own]
for g in ('door','front','room'):shade([g],2.2 if g=='room' else .55,56,True,extra=[(np.vstack([p for (h,_),(p,_f) in zip(own,allp) if h!=g]),np.vstack([f_+o for (f_,o) in (lambda L:[(f,o) for f,o in zip([y for (h,_),(_p,y) in zip(own,allp) if h!=g],np.cumsum([0]+[len(p) for (h,_),(p,_f) in zip(own,allp) if h!=g][:-1]))])(0)]))])
# --------------------------------------------------------- manger and bucket
def manger(g='manger'):
    # A trough of oak on two trestles. The rim is chewed and worn.
    L,B,H,Y=1.10,.46,.27,.62;sl=.16
    for s in (-1,1):
        def rim(p,n,s=s):
            top=np.clip((p[:,1]-H/2+.05)/.05,0,1);b=np.clip(noise(np.stack([p[:,0]*15,p[:,2]*9,0*p[:,0]],1),12+s)*1.5-.5,0,1);p=p.copy();p[:,1]-=.018*b*top;return p
        board((L,H,.032),(0,Y+H/2,s*(B/2-.02+sl*H/2*.6)),turn=rotx(s*sl),along=0,cut=.018,bevel=.007,chew=rim,wear=.85,group=g,dent=.0014);board((.034,H-.01,B+.03),(s*(L/2-.03),Y+H/2,0),along=2,cut=.03,bevel=.006,wear=.5,group=g)
        for z in (-.17,.17):board((.075,Y+.04,.075),(s*(L/2-.16),(Y+.04)/2,z),turn=None,cut=.05,bevel=.007,wear=.3,group=g,dent=.0014)
        board((.06,.085,.44),(s*(L/2-.16),Y-.035,0),along=2,bevel=.006,group=g,wear=.3);board((.05,.07,.38),(s*(L/2-.16),.17,0),along=2,bevel=.006,group=g,wear=.3)
    board((L-.05,.03,B-.02),(0,Y+.012,0),along=0,cut=.05,bevel=.004,group=g,wear=.7);board((L-.3,.06,.05),(0,.17,0),along=0,bevel=.006,group=g,wear=.2)
manger();shade(['manger'],.35,48,True)
def bucket(g='bucket'):
    lathe([[.0001,.006],[.098,.006],[.104,.0],[.108,.003],[.112,.03],[.138,.225],[.141,.243],[.146,.247],[.149,.243],[.147,.237],[.1435,.238],[.1405,.240],[.1355,.226],[.109,.032],[.102,.014],[.0001,.012]],'zinc',56,group=g,wear=.4)
    for y in (.075,.155):lathe([[.112+.026*(y-.03)/.195-.0002,y-.007],[.112+.026*(y-.03)/.195+.0032,y-.003],[.112+.026*(y-.03)/.195+.0036,y+.003],[.112+.026*(y-.03)/.195+.0004,y+.008]],'zinc',56,group=g,wear=.6)
    a=np.linspace(0,np.pi,30);tube(np.stack([.147*np.cos(a),.222+.150*np.sin(a)*.35,.150*np.sin(a)*.93],1),.0032,'iron',group=g,sides=8,wear=.8)
bucket();shade(['bucket'],.2,48,True)
# ---------------------------------------------------------------- the brushes
def oblong(L,B,y,k=64,power=2.5):
    a=np.linspace(0,2*np.pi,k,endpoint=False);c,s=np.cos(a),np.sin(a);return np.stack([L/2*np.sign(c)*abs(c)**(2/power),np.full(k,y),B/2*np.sign(s)*abs(s)**(2/power)],1)
def back(L,B,T_,mat,g,power=2.6,waist=.0,crown=.004):
    """Wooden back, rounded where the hand goes. The bristles look down."""
    prof=[(.93,0),(.985,.0012),(1,.004),(1.,T_*.42),(.985,T_*.55),(.955,T_*.62),(.955,T_*.70),(.97,T_*.78),(.94,T_*.92),(.86,T_*.985),(.6,T_+crown*.6),(.3,T_+crown*.9),(.001,T_+crown)];R=[]
    for s,y in prof:
        o=oblong(L*s if s>.8 else L*s,B*s,y,64,power);o[:,2]*=1-waist*np.exp(-(o[:,0]/(L*.22))**2);R.append(o)
    R=np.array(R);q=R.reshape(-1,3);f=grid(len(R),64);f=np.vstack([f,np.array([[i*64+63,(i+1)*64+63,(i+1)*64] for i in range(len(R)-1)]),np.array([[i*64+63,(i+1)*64,i*64] for i in range(len(R)-1)])])
    n=normals(q,f)
    if n[64*11,1]<0:f=f[:,::-1];n=-n
    add(mat,q,f,np.stack([.06+q[:,2]*.9/1.5+.09,q[:,0]/1.5+.3],1),np.stack([np.repeat([min(1,y/.05) for s,y in prof],64),np.full(len(q),.55),np.ones(len(q)),np.full(len(q),.75)],1),n,group=g)
def bristles(L,B,rows,cols,length,g,hairs,spread,r=.00034,power=2.6,waist=0.,soft=0.):
    q=np.random.default_rng(9);V=[];N=[];C=[];U=[]
    for i in range(cols):
        for k in range(rows):
            x=(i+.5)/cols*2-1;z=(k+.5)/rows*2-1+(.5/rows if i%2 else -.5/rows)*.6
            if abs(x)**power+abs(z)**power>.93:continue
            w=1-waist*np.exp(-(x/.44)**2);c=np.array([x*L/2*.95,.0015,z*B/2*.92*w]);lean=np.array([x*spread,0,z*spread*1.1]);tone=q.random()
            for h in range(hairs):
                a,b=q.random(2);o=c+np.array([np.cos(a*6.283),0,np.sin(a*6.283)])*np.sqrt(b)*.0021;e=lean+q.normal(0,.055,3)*[1,0,1];l=length*(1+q.normal(0,.03));p=[o];d=unit(np.array([e[0],-1,e[2]]))
                bend=q.normal(0,.10+soft,3)*[1,0,1]
                for s in range(1,4):p.append(p[-1]+unit(d+bend*(s/3)**2+[0,0,0])*l/3)
                t=unit(np.cross(d,[np.cos(a*9),0,np.sin(a*9)]));sh=.55+.45*q.random()
                for s in range(3):
                    w0,w1=r*(1-.12*s),r*(1-.12*(s+1));A,B_,C_,D=p[s]-t*w0,p[s]+t*w0,p[s+1]+t*w1,p[s+1]-t*w1;V+=[A,B_,C_,A,C_,D];nn=unit(np.cross(t,d)+lean*.6);N+=[nn]*6;u0,u1=s/3,(s+1)/3;C+=[[u0,tone,.45+.55*u0,sh],[u0,tone,.45+.55*u0,sh],[u1,tone,.35+.65*u1,sh],[u0,tone,.45+.55*u0,sh],[u1,tone,.35+.65*u1,sh],[u1,tone,.35+.65*u1,sh]]
    V=np.array(V);add('bristle',V,np.arange(len(V)).reshape(-1,3),V[:,[0,2]],np.array(C),np.array(N),group=g)
back(.205,.064,.026,'beech','dandy',3.2,.10);bristles(.205,.064,6,21,.048,'dandy',26,.40,.00056,3.2,.10)
back(.195,.090,.017,'beech','body',2.3,0,.006);bristles(.195,.090,11,24,.021,'body',16,.10,.00030,2.3,0,.05)
# The hand strap of the body brush: webbing with a leather edge.
a=np.linspace(-.047,.047,26);top=.017+.040*(1-(a/.047)**4);pos=np.stack([np.stack([np.full(26,s*.026),top+o,a],1) for s,o in ((-1,0),(-.97,.0018),(0,.0024),(.97,.0018),(1,0))],1);q=pos.reshape(-1,3);f=grid(26,5)
if normals(q,f)[13*5+2,1]<0:f=f[:,::-1]
add('leather',q,f,np.stack([np.repeat(a,5),np.tile([-.026,-.025,0,.025,.026],26)],1),np.tile([[0,1,1,.4],[.01,1,1,.4],[.26,1,1,.4],[.01,1,1,.4],[0,1,1,.4]],(26,1)),group='body')
for g in ('dandy','body'):shade([g],.03,32,False)
# ---------------------------------------------------------------- the hoof pick
lathe([[.0001,-.052],[.008,-.050],[.0112,-.042],[.0122,-.022],[.0108,.008],[.0118,.034],[.0105,.046],[.0085,.052],[.0001,.053]],'beech',28,group='pick',wear=.8);lathe([[.0088,.046],[.0094,.048],[.0094,.057],[.0088,.059],[.004,.060]],'brass',24,group='pick')
tube([[0,.055,0],[0,.085,0],[.002,.105,0],[.010,.121,0],[.024,.128,0],[.037,.124,0]],.0038,'iron',group='pick',sides=10,wear=1.);shade(['pick'],.03,32,False)
# ------------------------------------------------------------- the barn door
def gate(g='gate'):
    """The way out: posts, a lintel, and one wide leaf that rolls to the left on
    an iron rail. It stands on X, the inside of the barn looks along +Z."""
    o,h=1.5,3.05
    for s in (-1,1):board((.20,h+.02,.17),(s*(o+.10),(h+.02)/2,.085),bevel=.010,cut=.14,group=g,wear=.35,dent=.0022)
    board((2*o+.62,.23,.19),(0,h+.125,.095),along=0,bevel=.011,cut=.16,group=g,wear=.15,dent=.0022)
    # A stone sill would ring. Here it is an oak beam, trodden hollow.
    def trodden(p,n):p=p.copy();p[:,1]-=.016*np.clip((p[:,1]-0)/.02,0,1)*np.exp(-(p[:,0]/.8)**2);return p
    board((2*o,.05,.17),(0,.012,.085),along=0,bevel=.008,cut=.09,group=g,wear=.95,chew=trodden,dent=.0018)
    y=h+.40;L0,L1=-3.42-o,o+.25;board((L1-L0,.055,.010),((L0+L1)/2,y,.235),along=0,bevel=.002,cut=.6,mat='iron',group=g,wear=.6,dent=.0004)
    for x in np.linspace(L0+.12,L1-.12,8):
        board((.05,.16,.012),(x,y+.02,.105),bevel=.002,cut=.2,mat='iron',group=g,dent=.0004);board((.045,.012,.13),(x,y+.06,.17),bevel=.002,cut=.2,mat='iron',group=g,dent=.0004)
    # The leaf, 3.2 metres wide.
    n=16;w=3.2/n;x0=-1.72-3.2
    for i in range(n):board((w-.004,h+.06,.032),(x0+w*(i+.5),(h+.06)/2+.05,.285),bevel=.004,cut=.24,group=g,wear=.12)
    for yy in (.28,1.58,h-.12):board((3.16,.15,.034),(x0+1.6,yy,.319),along=0,bevel=.006,cut=.24,group=g,wear=.25)
    for a,b in ((.355,1.505),(1.655,h-.195)):
        t=np.arctan2(b-a,2.9);board((np.hypot(b-a,2.9),.13,.032),(x0+1.6,(a+b)/2,.318),turn=rotz(t),along=0,bevel=.005,cut=.24,group=g,wear=.2)
    for x in (x0+.35,x0+2.85):
        lathe([[.0001,.013],[.052,.013],[.060,.010],[.060,.004],[.050,.003],[.050,-.003],[.060,-.004],[.060,-.010],[.052,-.013],[.0001,-.013]],'iron',30,(x,y+.085,.235),rotx(np.pi/2),g,.7)
        board((.055,.50,.009),(x,y-.13,.262),bevel=.0015,cut=.2,mat='iron',group=g,wear=.4,dent=.0004)
        for yy in (h-.06,h-.20):lathe([[.0001,.010],[.010,.008],[.015,.004],[.016,0]],'iron',14,(x,yy,.3355),rotx(np.pi/2),g,.7)
    # A handle worn bright, at the height of a hand.
    x=x0+3.2-.16;tube([[x,1.02,.335],[x,1.03,.375],[x,1.09,.392],[x,1.19,.392],[x,1.25,.375],[x,1.26,.335]],.0085,'iron',group=g,sides=12,wear=1.)
gate();shade(['gate'],.5,40,True)
# ------------------------------------------------------------- the snap of the rope
# It hangs from the ring at the origin. The rope starts at its lower eye.
tube([[0,.004,0],[.0085,-.001,0],[.0115,-.012,0],[.0105,-.026,0],[.0045,-.034,0]],.0027,'brass',group='snap',sides=10,wear=.9);tube([[-.0040,-.034,0],[-.0095,-.026,0],[-.0098,-.012,0],[-.0060,-.001,0],[0,.004,0]],.0021,'brass',group='snap',sides=10,wear=.9)
lathe([[.0001,-.032],[.0062,-.033],[.0070,-.036],[.0070,-.050],[.0060,-.053],[.0042,-.055],[.0042,-.060],[.0066,-.061],[.0066,-.066],[.0001,-.067]],'brass',24,group='snap',wear=.7);tube([[.0055,-.042,0],[.0105,-.041,0]],.0019,'brass',group='snap',sides=8)
a=np.linspace(0,2*np.pi,24,endpoint=False);tube(np.stack([.0105*np.cos(a),-.0775+.0115*np.sin(a),0*a],1),.0026,'brass',True,9,smooth=False,group='snap');shade(['snap'],.03,32,False)
# ---------------------------------------------------------------- feed
def stalks(n,place,long,wide,g,seed,curl=.25,lift=0.):
    """Loose hay: flat stalks and blades, thrown and pressed by their own weight."""
    q=np.random.default_rng(seed);p0,side=place(q,n);L=long*(.45+.75*q.random(n));a=q.random(n)*2*np.pi;up=q.normal(lift,.20,n);d=np.stack([np.cos(a),up,np.sin(a)],1)+side*.35;d=unit(d);b=q.normal(0,curl,(n,3))*[1,.5,1];w=wide*(.4+1.1*q.random(n)**2);tone=q.random(n);k=5;t=np.linspace(-.5,.5,k)
    x=p0[:,None]+d[:,None]*(t*1)[None,:,None]*L[:,None,None]+b[:,None]*((t**2)[None,:,None]*4-.3)*L[:,None,None]*.5;x[:,:,1]-=.35*L[:,None]*t[None]**2;tg=unit(np.gradient(x,axis=1));s=unit(np.cross(tg,np.stack([q.normal(0,.45,n),np.ones(n),q.normal(0,.45,n)],1)[:,None]));taper=np.array([.55,1,1,.9,.35]);l=x-s*(w[:,None]*taper)[...,None];r=x+s*(w[:,None]*taper)[...,None];nn=unit(np.cross(s,tg));nn=np.where(nn[...,1:2]<0,-nn,nn)
    v=np.stack([l,r],2).reshape(n,-1,3);N=np.repeat(nn[:,:,None],2,2).reshape(n,-1,3);f=[]
    for i in range(k-1):f+=[[2*i,2*i+1,2*i+3],[2*i,2*i+3,2*i+2]]
    f=(np.array(f)[None]+(np.arange(n)*2*k)[:,None,None]).reshape(-1,3);v=v.reshape(-1,3);m=len(v);uv=np.stack([np.tile(np.repeat(t+.5,2),n),np.tile([0.,1.],n*k)],1)
    add('hay',v,f,uv,np.stack([np.repeat(q.random(n),2*k),np.repeat(tone,2*k),np.ones(m),np.repeat(q.random(n),2*k)],1),N.reshape(-1,3),group=g)
def heap(L,B,H):
    """Points in a heap in a trough, thicker at the skin than inside."""
    def place(q,n):
        x=q.uniform(-1,1,n);z=q.uniform(-1,1,n);top=H*np.clip(1-.55*x**4-.35*z**4,.1,1)*(1+.0*x);u=1-.55*q.random(n)**2;return np.stack([x*L/2,top*u+.022*q.normal(0,1,n),z*B/2],1),np.stack([x,0*x,z],1)*0
    return place
stalks(2300,heap(.92,.36,.20),.20,.0016,'hay',3,.30);stalks(260,heap(.98,.44,.23),.26,.0011,'hay',4,.45,.25)
shade(['hay'],.09,20,False)
def tuft(q,n):
    a=q.normal(0,1,(n,3));return a*[.010,.012,.026],np.tile([0.,0,2.6],(n,1))*np.sign(q.random((n,1))-.5)
stalks(95,tuft,.19,.0014,'wisp',6,.35)
def grains(n,R,dome,size,g,mat,seed,round_=False):
    q=np.random.default_rng(seed);r=R*np.sqrt(q.random(n));a=q.random(n)*2*np.pi;h=dome*(1-(r/R)**2)+q.normal(0,size[1]*.5,n);c=np.stack([r*np.cos(a),h,r*np.sin(a)],1);yaw=q.random(n)*2*np.pi;tip=q.normal(0,.35,n);d=np.stack([np.cos(yaw)*np.cos(tip),np.sin(tip),np.sin(yaw)*np.cos(tip)],1);s=unit(np.cross(d,[0,1.,0]));u=np.cross(s,d);sc=(.85+.3*q.random(n))[:,None,None]
    if round_:prof=[(-1,.0),(-1,.95),(1,.95),(1,0.)]
    else:prof=[(-1,.0),(-.70,.66),(-.05,1.),(.62,.60),(1,0.)]
    m=5 if not round_ else 6;V=[];N=[]
    for t,w in prof:
        for k in range(m):
            b=2*np.pi*k/m;o=s*np.cos(b)*size[1]*w+u*np.sin(b)*size[1]*w*(1 if round_ else .72);V.append(c+d*size[0]*t*sc[:,0]+o*sc[:,0]);N.append(unit(s*np.cos(b)+u*np.sin(b)+d*(.9*t if abs(t)>.5 else .2*t)))
    v=np.stack(V,1);nn=np.stack(N,1);f=[]
    for i in range(len(prof)-1):
        for k in range(m):A,B=i*m+k,i*m+(k+1)%m;f+=[[A,B,B+m],[A,B+m,A+m]]
    f=np.array(f);e=np.cross(v[0][f[m,1]]-v[0][f[m,0]],v[0][f[m,2]]-v[0][f[m,0]])
    if e@nn[0][f[m,0]]<0:f=f[:,::-1]
    k=len(prof)*m;ff=(f[None]+(np.arange(n)*k)[:,None,None]).reshape(-1,3);t=np.repeat(q.random(n),k);groove=np.tile(np.array([.5+.5*np.cos(3*2*np.pi*j/m) for _ in prof for j in range(m)]),n)
    add(mat,v.reshape(-1,3),ff,np.stack([np.tile(np.repeat(np.linspace(0,1,len(prof)),m),n),groove],1),np.stack([groove,t,np.ones(n*k),np.repeat(q.random(n),k)],1),nn.reshape(-1,3),group=g)
grains(1250,.128,.020,(.0052,.0016),'oats','grain',11);grains(430,.092,.012,(.0056,.0027),'pellets','pellet',12,True)
for g in ('oats','pellets'):shade([g],.012,20,False)
# Something from the pocket: a carrot and a small apple. UV carries the way
# from the root to the tip, the channels are those of everything else.
y=np.linspace(0,1,34);rr=.0145*(1-y)**.55*(1+.05*np.sin(y*60)+.04*np.sin(y*23+1))+.0012;rr[0]=.0001;rr[1]=.0085;rr[-1]=.0001;lathe(np.stack([rr,-.075+.15*y],1),'carrot',22,(0,.013,0),rotz(np.pi/2)@roty(.3),'carrot',.5)
t=np.linspace(0,np.pi,26);lathe(np.stack([.0335*np.sin(t)*(1+.10*np.sin(t)**2),-.031*np.cos(t)-.011*np.exp(-((t-np.pi)/.42)**2)+.007*np.exp(-(t/.42)**2)],1),'apple',30,(0,.028,0),rotx(.35),'apple',.5);tube([[0,.045,.012],[.001,.057,.018],[.004,.066,.021]],.0012,'beech',group='apple',sides=6)
for g in ('carrot','apple'):shade([g],.03,24,False)
# A scoop of beech with a turned handle. It lies along +X, open to the top.
x=np.linspace(0,.185,22);th=np.linspace(0,np.pi,18);cut=np.interp(x,[0,.12,.185],[0,.0,.62]);P0=[]
for o in (0,.0032):
    r=.052-o;P0.append(np.stack([np.stack([np.full(18,xx),-r*np.sin(cc+(np.pi-2*cc)*th/np.pi),r*np.cos(cc+(np.pi-2*cc)*th/np.pi)],1) for xx,cc in zip(x,cut)]))
for k,q_ in enumerate(P0):
    q=q_.reshape(-1,3);f=grid(22,18);n=normals(q,f);want=np.stack([0*q[:,0],q[:,1],q[:,2]],1)*(1 if k==0 else -1)
    if (n*want).sum()<0:f=f[:,::-1];n=-n
    add('beech',q,f,np.stack([.10+q[:,2]*.4,q[:,0]/1.5+.2],1),np.tile([.6,.5,1,.6],(len(q),1)),n,group='scoop')
rim=np.vstack([P0[0][:,0],P0[0][-1,1:-1],P0[0][::-1,-1]]);tube(rim,.0021,'beech',False,8,.006,group='scoop',wear=.9)
a=np.linspace(0,np.pi,18);bk=np.vstack([[[0,0,0]],np.stack([0*a,-.052*np.sin(a),.052*np.cos(a)],1)]);add('beech',bk,np.array([[0,i+1,i+2] for i in range(17)]+[[0,i+2,i+1] for i in range(17)]),np.stack([.10+bk[:,2]*.4,.2+bk[:,1]*.3],1),np.tile([.3,.5,1,.5],(19,1)),np.tile([-1.,0,0],(19,1)),group='scoop')
lathe([[.0001,.0],[.012,.002],[.0135,.010],[.0115,.022],[.0125,.055],[.0140,.085],[.0120,.105],[.0060,.113],[.0001,.114]],'beech',28,(-.001,-.020,0),rotz(np.pi/2),'scoop',.9);shade(['scoop'],.06,32,False)
# A low bench of planks, where the buckets stand while the feed is measured.
for z in (-.105,.105):board((1.02,.034,.20),(0,.50,z),along=0,cut=.08,bevel=.006,wear=.7,group='bench')
for s_ in (-1,1):
    for z in (-.15,.15):board((.062,.485,.062),(s_*.42,.2425,z),cut=.08,bevel=.007,wear=.3,group='bench')
    board((.05,.09,.36),(s_*.42,.44,0),along=2,bevel=.005,wear=.3,group='bench')
board((.80,.06,.035),(0,.16,0),along=0,cut=.1,bevel=.005,group='bench',wear=.3);shade(['bench'],.35,40,True)
# ---------------------------------------------------------------- an open hand
def flat_hand(g='palm'):
    """A glove held flat, thumb laid alongside, as a treat is given. Fingers
    along +X, the palm looks up along +Y, the thumb is on the side of -Z."""
    mb=bpy.data.metaballs.new('palm');mb.resolution=mb.render_resolution=.0024;mb.threshold=.35;ob=bpy.data.objects.new('palm',mb);bpy.context.scene.collection.objects.link(ob)
    def ball(p,r):e=mb.elements.new(type='BALL');e.co=p;e.radius=r*1.62;e.stiffness=2.2
    def finger(pts,rs):
        x=spline(pts,.0040);s=np.linspace(0,1,len(x))
        for p,r in zip(x,np.interp(s,np.linspace(0,1,len(rs)),rs)):ball(p,r)
    for z,l,x0,r in ((-.0315,.073,.044,.0096),(-.0105,.081,.047,.0100),(.0105,.075,.045,.0096),(.0300,.058,.037,.0086)):
        finger([[x0-.02,-.001,z*.96],[x0+l*.35,-.004,z*1.04],[x0+l*.7,-.0035,z*1.06],[x0+l,.0005,z*1.05]],[r*1.02,r*1.05,r*.98,r*.90])
    for x in np.arange(-.046,.040,.0075):
        for z in np.linspace(-1,1,9):
            w=np.interp(x,[-.05,-.02,.04],[.0255,.034,.036]);ball([x,-.004-.003*np.cos(z*1.5)+(.0022*abs(z)**2),z*w],.0118)
    finger([[-.036,.002,-.024],[-.014,.003,-.040],[.010,.001,-.0455],[.030,-.001,-.0465]],[.0145,.0125,.0105,.0095])
    for x in np.arange(-.115,-.040,.007):
        for z in (-1,-.4,.4,1):ball([x,-.004,z*np.interp(x,[-.115,-.05],[.0175,.020])],.0135)
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));me.calc_loop_triangles();v=np.array([w.co[:] for w in me.vertices]);f=np.array([t.vertices[:] for t in me.loop_triangles]);n=normals(v,f)
    if (n*(v-v.mean(0))).sum()<0:f=f[:,::-1];n=-n
    print('palm',len(v),v.min(0).round(3),v.max(0).round(3));keep=(v[f][:,:,0]>-.106).all(1);f=f[keep]
    # Creases where the leather folds, and seams along the sides of the fingers.
    p=v;d=.0009*np.exp(-((p[:,0]-.038)/.0022)**2)*(p[:,1]>-.004)+.0008*np.exp(-((p[:,0]-.070)/.0018)**2)*(p[:,1]>-.004)+.0010*np.exp(-((p[:,0]+.004+.35*(p[:,2]+.02))/.0022)**2)*(p[:,1]>0);v=v-n*(d+.0005*noise(p*260,2)+.0008*noise(p*70,3))[:,None];n=normals(v,f)
    add('glove',v,f,np.stack([v[:,0]/.35,v[:,2]/.35+.3*(v[:,1]>-.004)],1),np.tile([.5,.5,1,.5],(len(v),1)),n,group=g)
flat_hand();shade(['palm'],.03,40,False)
# ------------------------------------------- the hand, from the rider's own glove
j,acc=read(HERE+'/public/rider/marta-suit.glb')
for me,p in [(m_,q) for m_ in j['meshes'] for q in m_['primitives']]:
    if (p.get('extras') or me.get('extras') or {}).get('part')!='hide':continue
    b=p['attributes'];V=acc(b['POSITION']).astype(float);JI=acc(b['JOINTS_0']).astype(int);WW=acc(b['WEIGHTS_0']);T=acc(p['indices']).reshape(-1,3).astype(int);m=(WW*((JI==26)|(JI==25))).sum(1)>.5;T=T[m[T].all(1)];ids,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);V=V[ids];UV=acc(b['TEXCOORD_0']).astype(float)[ids];N_=acc(b['NORMAL']).astype(float)[ids][:,:3];C=acc(b['COLOR_0']).astype(float)[ids]
    # The palm at the origin, fingers along +X, the thumb towards +Z before it is placed.
    o=np.array([.3973,.0717,.1866]);V=V-o;T=T[(V[T][:,:,0]>-.103).any(1)];V[:,0]=np.maximum(V[:,0],-.103);print('hand',V.min(0).round(3),V.max(0).round(3));add('glove',V,T,UV,np.stack([C[:,0],C[:,1],C[:,2],C[:,3] if C.shape[1]>3 else C[:,0]],1),unit(N_),group='hand')
write(sys.argv[1])

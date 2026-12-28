# heights of the rocks on a grid of 1.5 m: H(x,y) above the sand of the ring, ground G, inside distance D
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from where import WORK,SOURCES
from frame import *
from scipy import ndimage as nd
rng=np.random.default_rng(5)
X0,X1,Y0,Y1,d=-620,460,-760,900,1.5
X,Y=grid(X0,X1,Y0,Y1,d);nx,ny=X.shape
m=np.load(WORK+'mask.npz');rock=m['rock'].copy();dark=m['dark'];lum=m['lum']
def ix(x,y):return (np.asarray(x)-X0)/d,(np.asarray(y)-Y0)/d
def pt(u,v):return X0+1.5*u,900-1.5*v   # pixel of top.jpg
from PIL import ImageDraw
def poly(pts,world=False):
    im=Image.new('1',(nx,ny));p=[pt(*q) if not world else q for q in pts];ImageDraw.Draw(im).polygon([tuple(ix(*q)) for q in p],fill=1);return np.array(im).T
# what the colours took for rock and is none, and the other way round
rock&=~poly([(470,1110),(721,900),(721,1110)]);rock&=~poly([(548,905),(580,890),(640,940),(640,985),(548,985)]);rock&=~poly([(515,940),(560,940),(560,985),(515,985)])
rock&=~poly([(360,460),(425,460),(425,505),(360,505)]);rock&=~poly([(430,555),(475,555),(475,590),(430,590)]);rock&=~poly([(0,1050),(60,1050),(60,1100),(0,1100)])
rock&=~poly([(120,610),(205,610),(205,650),(120,650)])
S1=(-172,95);r1=(-92,189);r1b=(-100,166)
rock&=~poly([(270,505),(330,505),(330,560),(270,560)])
rock|=poly([(246,632),(262,604),(279,600),(287,612),(284,640),(262,650)])          # the head of the tower over its own shadow
rock=nd.binary_opening(rock,iterations=1)
# sand: the measured ground without the rocks, smooth, flat round the ring
dem=np.load(WORK+'dem14.npy');u,v=(X+620)/12,(Y+760)/12;sh=(24,12)      # the survey lies 25 m off to the left
dem_=nd.map_coordinates(dem,[u-sh[0]/12*0+0,v],order=1,mode='nearest')
far=nd.distance_transform_edt(~rock)*d
w=np.clip((far-25)/30,0,1)+1e-4
G=nd.gaussian_filter(dem_*w,14)/nd.gaussian_filter(w,14);rr=np.hypot(np.maximum(np.abs(X-20)-75,0),np.maximum(np.abs(Y)-105,0));G=(G-1.5)*np.clip(rr/130,0,1)**1.5;G=np.where(G>0,24*(1-np.exp(-G/24)),G)
from ground import low;G=low(X,Y,G)
# plateau: what the survey rounds off at the edge is as high there as further in
P=nd.grey_dilation(dem_,size=(53,53));P=nd.gaussian_filter(np.where(rock,P,P*.9),13)*1.12
D=nd.distance_transform_edt(rock)*d
# relief out of light and shade: the sun of the picture stood in the east-south-east
L=np.clip(lum,30,190);L=(L-nd.gaussian_filter(np.where(rock,L,100),16))*rock;R=np.zeros_like(L);k=np.zeros(nx)
for j in range(1,ny):R[:,j]=R[:,j-1]*.955+L[:,j]*.045     # it falls to the west where it is dark
R=-R if False else R;R=nd.gaussian_filter(R,1.1)-nd.gaussian_filter(R,14);R/=R[rock].std()
# joints run from left-behind to right-ahead; blocks between them stand at heights of their own
def vor(cx,cy,ang,seed,j=.8):
    r=np.random.default_rng(seed);c,s=np.cos(ang),np.sin(ang);a=(X*c+Y*s)/cx;b=(-X*s+Y*c)/cy;ia,ib=np.floor(a).astype(int),np.floor(b).astype(int);T=r.random((3,512,512));f1=np.full(X.shape,9.);f2=f1.copy();v=f1*0
    for i in(-1,0,1):
        for k in(-1,0,1):
            p,q=(ia+i)%512,(ib+k)%512;e=np.hypot(ia+i+.5+j*(T[0,p,q]-.5)-a,ib+k+.5+j*(T[1,p,q]-.5)-b);n=e<f1;f2=np.where(n,f1,np.minimum(f2,e));v=np.where(n,T[2,p,q],v);f1=np.minimum(f1,e)
    return v,f2-f1
def fbm(s,seed,o=4):
    r=np.random.default_rng(seed);out=0;a=1.;t=0
    for i in range(o):
        n=nd.zoom(r.random((int(nx*d/s)+6,int(ny*d/s)+6)),(s/d,s/d),order=3)[:nx,:ny];out=out+a*(n-.5);t+=a;a*=.5;s/=2.03
        if s<4:break
    return out/t*2
if __name__=='__main__':
    ang=np.radians(62)
    lab,n=nd.label(rock)
    def near(x,y):
        u,v=ix(x,y);w=lab[int(u)-6:int(u)+7,int(v)-6:int(v)+7];return np.bincount(w[w>0]).argmax()
    want={near(-350,-200):(104,'A'),near(-470,300):(88,'B'),near(80,-370):(77,'C'),near(270,-390):(66,'D'),near(-330,760):(96,'W')}
    for q,(h,n_) in want.items():
        s=lab==q;P[s]*=h/np.percentile(P[s],70);print(n_,q,s.sum()*2.25)
    # the finger that points at the ring stands as high as the rest of its rock, and falls towards its tip
    P=np.where(rock,np.maximum(P,38),P)
    front=(lab==near(-350,-200))&((Y<-80)|((X>-238)&(Y<-46)));P=np.where((lab==near(-350,-200))&(Y>-48)&(X>-330),np.minimum(P,52),P);P=np.where(front,np.minimum(P,70+.42*np.maximum(D-6,0)+4*fbm(50,21)),P)
    PL=P.copy()
    warp=6*fbm(40,11);X_=X+warp;Y_=Y+6*fbm(40,12)
    keepX,keepY=X,Y
    def cells(cx,cy,a,seed):
        global X,Y
        X,Y=X_,Y_;o=vor(cx,cy,a,seed);X,Y=keepX,keepY;return o
    v1,e1=cells(46,20,ang,1);v2,e2=cells(22,13,ang-.3,2);v3,e3=cells(9,7,ang+.3,4)
    rim=np.exp(-(D/42)**2)
    # those to the east are backs of one piece, worn round, those to the south are split into pillars
    split=np.ones_like(H_:=P*0);
    for x,y,k in ((80,-370,.10),(270,-390,.12),(-330,760,.35),(-470,300,.75),(-350,-200,.62)):split[lab==near(x,y)]=k
    split=np.where(rock,split,0);whole_=np.where(rock&(split<.2),1.,0.)
    P=P*(1-whole_*.62*np.exp(-D/(13+9*fbm(60,31))))
    H=P*(1+.16*fbm(120,3)+.10*fbm(34,4)) + 5.5*R + split*((v1-.5)*(16+16*rim)+(v2-.5)*(6+9*rim)+(v3-.5)*(2+2*rim))
    A_=lab==near(-350,-200);H=np.where(A_&(Y<-80),np.minimum(H,76+.10*np.maximum(D-5,0)+5*fbm(26,22)),H)
    # single towers, seen on photographs: x, y, height, half width of the head, fall towards the foot, reach
    def tower(x,y,h,r,s,far,sq=2.6):
        global H
        q=((np.abs(X-x)**sq+np.abs(Y-y)**sq)**(1/sq))*(1+.10*fbm(18,int(abs(x*3+y))));z=h-s*np.maximum(q-r,0)-.10*np.minimum(q,r)**1.6+.10*(H-P);w=np.clip((far-q)/5,0,1);H=H*(1-w)+z*w
    for q in ((-240,-104,74,14,1.6,18),(-262,-66,97,14,2.4,22),(-248,-75,98,9.5,4.,14),(-247,-58,99.5,9.5,4.,14),(-222,-29.5,88,5,2.45,24)):tower(*q)
    rock|=np.hypot(X+508,Y-22)<13;tower(-508,22,50,4,3.2,13)
    C1=e1*9;C2=e2*6;C3=e3*3
    # the tower and the double head behind it are each of one piece
    for x,y,r in ((-221,-29,24),(-250,-66,19),(-508,22,14)):
        q=np.exp(-(np.hypot(X-x,Y-y)/r)**6);C1=C1+9*q;C2=C2+4*q
    H=H-split*((8+24*rim)*np.exp(-C1/1.5)+(3+7*rim)*np.exp(-C2/1.)+(1+2*rim)*np.exp(-C3/.8));C1=C1+12*(1-split);C2=C2+8*(1-split);C3=C3+4*(1-split)
    H=.4*H+.6*nd.grey_opening(H,size=(4,4));H=nd.gaussian_filter(H,.5)
    H=np.maximum(H,8)
    H=np.where(rock,H,0)
    # what stands alone on the sand: x, y, height, half widths, turn, how square
    def blob(x,y,h,a,b,t=0,p=3.2):
        global H,rock
        c,s=np.cos(t),np.sin(t);u=(X-x)*c+(Y-y)*s;v=-(X-x)*s+(Y-y)*c;q=np.hypot(u/a,v/b)*(1+.16*fbm(14,int(abs(x*7+y*3+h))));z=h*np.clip(1-q**p,0,1)**.42
        H=np.maximum(H,z);rock=rock|(z>.4)
    for q in ((-171,96,37,9.5,13.5,.1,4),(-170,90,48,6.6,6.2,.2,5),(-172.5,102,46,6.2,5.6,.1,5),(-170,111,27,6.5,5,.4,4),(-177,96,33,8,10,.3,4),(-166,97,15,14,15,.2,2.2),(-160,88,9,7,5,.8,3),(-184,112,8,8,6,0,3),
              (-91,188,23,9.5,10.5,.5,4.2),(-99,184,14,6,7,0,3),(-112,164,17,9,9.5,.4,3.6),(-114,152,16,8,8,.2,3.6),(-104,158,9,8,9,0,2.6),(-122,160,7,7,8,.5,3)):blob(*q)
    D=nd.distance_transform_edt(rock)*d
    np.savez_compressed(WORK+'h.npz',PL=PL.astype('f4'),lab=lab.astype('i2'),H=np.asarray(H,'f4'),G=G.astype('f4'),D=D.astype('f4'),rock=rock,R=R.astype('f4'),C1=C1.astype('f4'),C2=C2.astype('f4'),C3=C3.astype('f4'),rim=rim.astype('f4'))
    im=np.uint8(np.clip(np.where(rock,H,G)/130*255,0,255));Image.fromarray(im.T[::-1]).save(WORK+'h.png')
    print(H[rock].min(),np.percentile(H[rock],[5,25,50,75,95]),H.max(),G.min(),G.max())

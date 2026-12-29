# one long wall of real sandstone, laid flat: colour, relief and the depth it stands out
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from where import WORK,SOURCES
import numpy as np,cv2
from scipy import ndimage as nd
a=cv2.imread(SOURCES+'sk/w21.png').astype('f4')[...,::-1]/255;z=np.load(SOURCES+'sk/w21.npy')
w=lambda p:(np.array(p,'f8')*[10/3,10/3]+[200,150])
top=w([(290,40),(660,38),(1000,18),(1400,-6),(1700,-10),(1990,8)]);base=w([(290,338),(850,330),(1000,322),(1200,303),(1500,286),(1990,238)])
x0,x1=1200,6750;W,H=4096+170,768
xs=np.linspace(x0,x1,W);t=np.interp(xs,top[:,0],top[:,1]);b=np.interp(xs,base[:,0],base[:,1]);v=np.linspace(0,1,H)[:,None];my=(t+(b-t)*v).astype('f4');mx=np.broadcast_to(xs,my.shape).astype('f4')
k=(x1-x0)/W;A=cv2.GaussianBlur(a,(0,0),.5)
C=cv2.remap(A,mx,my,cv2.INTER_AREA if 0 else cv2.INTER_CUBIC);D=cv2.remap(np.where(z<1e7,z,-260).astype('f4'),mx,my,cv2.INTER_LINEAR)
# through the arch one sees the far side: orange and bright there
lin=np.clip(C,0,1)**2.2;hole=(lin[...,0]>.30)&(lin[...,0]>2.4*lin[...,2])|(D>-215);hole=nd.binary_dilation(hole,iterations=9)
print('hole',hole.mean())
sm=cv2.GaussianBlur(np.where(hole,-262,D),(0,0),70);D=np.where(hole,sm,D)
C8=cv2.inpaint(np.uint8(np.clip(C,0,1)*255),np.uint8(hole),6,cv2.INPAINT_TELEA).astype('f4')/255
# where the hole was: a piece of wall from further left, softly set in
n,lab=cv2.connectedComponents(np.uint8(hole))
for i in range(1,n):
    q=np.argwhere(lab==i)
    if len(q)<200:continue
    y0,xx0=q.min(0);y1,xx1=q.max(0);s=xx1-xx0+60;m=cv2.GaussianBlur((lab==i).astype('f4'),(0,0),6)[...,None];sh=np.roll(C8,s+90,1);C8=C8*(1-m)+sh*m;print('patched',y0,y1,xx0,xx1)
lin=np.clip(C8,0,1)**2.2
# even the light: the wall gets darker to the left and to the foot
L=lin@np.array([.3,.6,.1],'f4');lo=cv2.GaussianBlur(L,(0,0),260);lin*=(L.mean()/lo)[...,None]**.8
# from the violet of a shaded red wall to the brown of the rocks round the ring; pale layers stay pale, but yellow
L=(lin@np.array([.3,.6,.1],'f4'))[...,None];m=lin.reshape(-1,3).mean(0);h=lin/np.maximum(L,1e-3);h=h/(m/(m@np.array([.3,.6,.1])));h=1+(h-1)*.8
tint=np.array([1.42,.90,.55]);l=L/L.mean();l=np.where(l>1.6,1.6+(l-1.6)*.45,l);l=l**1.12;out=l*tint*h*.235
print('mean',out.reshape(-1,3).mean(0))
d=sm*0+cv2.GaussianBlur(D,(0,0),55)-0;R=-(D-d);R=np.clip(R,-4.5,4.5);R=cv2.GaussianBlur(R,(0,0),1.2)        # metres towards the eye
def loop(q,n=170):
    q=q.copy();w=np.linspace(0,1,n)[None,:] if q.ndim==2 else np.linspace(0,1,n)[None,:,None];q[:,:n]=q[:,:n]*w+q[:,-n:]*(1-w);return q[:,:-n]
out=loop(out);R=loop(R);l=loop(l[...,0])
# relief: the big forms from the measured depth, the small ones from light and dark
mpp=(x1-x0)/10/W;hi=np.log(np.maximum(l,.05));hi=hi-cv2.GaussianBlur(hi,(0,0),9);hh=R*.9+np.clip(hi,-1,.6)*.30
hw=np.pad(hh,((0,0),(8,8)),'wrap');gx=np.gradient(hw,mpp,axis=1)[:,8:-8];gy=np.gradient(hh,90/H,axis=0);n=np.stack([-gx,gy,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
cv2.imwrite('wall.png',np.uint8(np.clip(out,0,1)**(1/2.2)*255+.5)[...,::-1]);cv2.imwrite('wall-n.png',np.uint8(n*127.5+127.5)[...,::-1]);np.save('wall-r.npy',R.astype('f4'));print(out.shape,R.std(),mpp)
cv2.imwrite('wall.jpg',np.vstack([cv2.resize(cv2.imread('wall.png'),(1900,356)),cv2.resize(cv2.imread('wall-n.png'),(1900,356)),cv2.cvtColor(cv2.resize(np.uint8(np.clip(R*28+128,0,255)),(1900,356)),cv2.COLOR_GRAY2BGR),cv2.resize(cv2.imread('wall.png')[:,1200:2300],(1900,1326))]))

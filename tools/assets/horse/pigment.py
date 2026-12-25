"""python3 pigment.py [OUT]
Where the colour lies, painted on the finished body.
pigment.webp: dark points, shade of the coat, tone of the strands.

The middle of the second channel is the plain colour of the coat. Above it
the hair pales, as in the flank, at the elbow and under the belly. Below it
the hair darkens, as along the back. The head and the strands come from the
picture that is there already (maps.py cut them from the sculpt)."""
import os,sys,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound,photo
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
path=(sys.argv[1] if len(sys.argv)>1 else os.path.join(bound.HERE,'../../../public/horse'))+'/pigment.webp'
old=np.asarray(Image.open(path).convert('RGB')).astype(float)/255;S=len(old);b=bound.load();q=bound.Texels(b,S);old=old[::-1][q.on]
# A first run finds the pale parts above nothing instead of above the middle.
shade=old[:,1]*2-1 if np.median(old[:,1])>.3 else old[:,1]
x,y,z=q.X.T;nx,ny,nz=q.N.T;tone=(old[:,2]-.5)*2
def cloud(scale,seed,warp=(1,1,1)):
    r=np.random.default_rng(seed).random((32,32,32));u=q.X*np.array(warp)*scale;i=np.floor(u).astype(int);t=u-i;t=t*t*(3-2*t);o=0
    for a in (0,1):
        for c in (0,1):
            for d in (0,1):o=o+r[(i[:,0]+a)%32,(i[:,1]+c)%32,(i[:,2]+d)%32]*(t[:,0] if a else 1-t[:,0])*(t[:,1] if c else 1-t[:,1])*(t[:,2] if d else 1-t[:,2])
    return o-.5
big=cloud(3.7,4)+.5*cloud(8.1,5);mid=cloud(11,1)+.6*cloud(27,2);long_=cloud(26,7,(1,.22,1))+.6*cloud(60,8,(1,.2,1));near=lambda c,r,p=(x,y):np.exp(-((p[0]-c[0])/r[0])**2-((p[1]-c[1])/r[1])**2)
head=ease(.96,1.06,x)*ease(1.36,1.46,y+.5*(x-1.2));fore=x>.1
# Points. Black to above the knee and the hock, then thinning out over the
# breadth of a hand, further up on the front of the limb and down the tendon.
front=np.clip(nx,-1,1);out=np.clip(-nz,-1,1)
top=np.where(fore,.735+.060*front-.035*out,.745+.075*np.abs(front)-.050*out)
leg=ease(.185,-.175,y-top+.085*long_+.045*mid)*(y<1.06)
dock=ease(.13,.03,np.hypot(x+.83,y-1.54))*ease(.07,.02,abs(z))*ease(-.780,-.812,x);crest=ease(.023,.005,abs(z)+.007*mid)*ease(.30,.44,x)*(ny>.25)*(x<1.13)
dark=np.maximum.reduce([leg,.85*dock,.9*crest,old[:,0]*head])
# The shade changes slowly. With clouds of a hand's breadth in it a clipped horse was suede.
# Pale and thin-haired: flank, elbow, groin, inside of the limbs, under the belly.
under=ease(.15,-.75,ny+.04*mid)*ease(.80,.93,y)*ease(.95,.70,x)
fold=.85*near((-.425,1.13),(.075,.16))+.55*near((-.40,1.36),(.12,.12));elbow=.8*near((.375,1.05),(.055,.10));groin=ease(-.05,.6,nz)*ease(.72,.92,y)*ease(1.28,1.05,y);breast=.45*near((.80,1.02),(.06,.10))
seat=.55*near((-.955,1.22),(.05,.24))*ease(-.1,-.6,nx);gaskin=.35*near((-.62,.93),(.09,.10));throat=.45*near((1.0,1.70),(.07,.12))
pale=np.clip(np.maximum.reduce([.62*under,fold,elbow,.9*groin,breast,seat,gaskin,throat])*(.95+.10*big),0,1)
pale=pale*(1-head)+np.maximum(shade,0)*head
# The back is darker, most along the spine and over the withers, less on the loins and the barrel.
m=(abs(b.p[:,2])<.012)&(b.n[:,1]>.2)&(b.p[:,0]<1.2);bins=np.linspace(-.98,1.16,60);line=np.array([b.p[m&(abs(b.p[:,0]-c)<.03),1].max(initial=0) for c in bins]);line=np.interp(bins,bins[line>0],line[line>0])
height=y-np.interp(x,bins,line)
topline=ease(-.36,.0,height+.03*big)*(.5+.5*ease(.10,.80,ny))
rump=.30*near((-.62,1.50),(.30,.17));neck=.35*near((.70,1.62),(.22,.14));blade=.22*near((.60,1.34),(.17,.13))
sooty=np.clip(np.maximum(topline,np.maximum(rump,np.maximum(neck,blade))*(.9+.12*big)),0,1)*(1-pale)**2
# On the head it runs out. It begins to do so in the middle of the neck: with a step at x 1.0 there was a line across it behind the ears.
on_=ease(.76,1.08,x);sooty*=(1-.25*on_)*(1-on_+on_*ease(1.30,1.02,x+.4*(1.95-y)))
sh=np.clip(pale-.9*sooty,-1,1)*(1-.0*dark)
# Where a bay in soft light was photographed from the side, his colours lie on ours: plum over croup and shoulder, orange in
# flank, elbow and at the back of the thigh, with borders no brush of ours has (photo.py). They are changes of the coat's own
# colour, so every horse wears them in his. The third channel is the grain on it: dapples, creases, rubbed and dusty places.
P=photo.Sheet(b);seen=photo.seen(P,q.X,q.N);grain=.5+(old[:,2]-.5)*(1-.45*(1-head)*ease(.80,.98,y));muzzle=ease(1.36,1.44,x+.12*(1.52-y))
for name,at_ in (('bay-profile-b',1-head),('bay-head-close',head*(1-muzzle))):
    c_,d_,far,near_=photo.tone(P,name);k=photo.pick(P,near_,q.X)*seen*at_;k2=photo.pick(P,far,q.X)*seen*at_*ease(.80,.98,y)
    sh=sh*(1-k2)+k2*np.clip(.92*photo.pick(P,c_,q.X)+.12*sh,-1,1);grain=grain*(1-k)+k*(.5+.20*photo.pick(P,d_,q.X))
# From behind a lens saw the thigh, which the side photographs show at a flat angle only: its grain, and of its colour a share.
for L in P.others():
    c_,d_,far,near_=photo.tone(L,L.name);on=L.seen(q.X,q.N)*(1-ease(.35,.75,-nz));k=L.pick(near_,q.X)*on;k2=L.pick(far,q.X)*on*ease(.85,1.05,y)*.5
    sh=sh*(1-k2)+k2*np.clip(.6*L.pick(c_,q.X),-1,1);grain=grain*(1-k)+k*(.5+.16*L.pick(d_,q.X))
# The face from ahead and three quarters: hair, creases and vessels of photo-head.py.
face=__import__('photo-head').Face(b)(q.X,q.N);grain=grain*(1-face[3])+face[3]*(.5+.30*face[2])
im=q.image(np.clip(dark,0,1),.5+.5*sh,grain)
Image.fromarray((im*255+.5).astype('u1')).save(path,quality=93,method=6);print('pigment',os.path.getsize(path)//1024,'KB')
Image.fromarray((im*255+.5).astype('u1')).resize((900,900)).save('/tmp/pig.png')

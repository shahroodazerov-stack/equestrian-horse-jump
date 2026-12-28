# Two tiles of 48 metres for the faces of the sandstone at AlUla, drawn after photographs of the rocks round the ring, nothing taken
# from them. flute: rain has cut grooves a good metre apart down the face, thin joints run across. comb: the beds above, thick and thin,
# with a notch under each and rows of holes that wind and salt have made. Red and green lean, blue is how light it is (half is one).
#   python3 tools/assets/places/crags/skin.py public/crags
import sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
N,S=1024,48.;px=S/N;r=np.random.default_rng(27);y,x=np.meshgrid((np.arange(N)+.5)*px,(np.arange(N)+.5)*px,indexing='ij')      # y runs down
fx=np.fft.fftfreq(N,px);FX,FY=np.meshgrid(fx,fx);clip=np.clip
def cloud(wx,wy=None):
    # smooth noise without an edge, spots wx metres wide and wy high, -1 to 1 for most of it
    wy=wy or wx;q=np.fft.ifft2(np.fft.fft2(r.standard_normal((N,N)))*np.exp(-2*((FX*wx)**2+(FY*wy)**2)*1.2)).real;return q/q.std()/2
wrap=lambda d:(d+S/2)%S-S/2
blur=lambda a,m:nd.gaussian_filter(a,m/px,mode='wrap')
def shade(h,deep,wide):
    # what lies lower than its surroundings sees less sky
    o=np.zeros_like(h)
    for w,k in wide:o+=k*np.minimum(h-blur(h,w),0)/deep
    return np.exp(o)
def save(name,h,light,steep):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px);gy=-(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px)
    lean=lambda g:.5+.5*clip(-g*steep,-1,1)
    Image.fromarray(np.uint8(np.round(clip(np.stack([lean(gx),lean(gy),light/light.mean()*.5],-1),0,1)*255))).save(f'{sys.argv[1]}/{name}.webp',quality=92,method=6);print(name,h.min().round(2),h.max().round(2),np.percentile(light/light.mean(),[2,25,50,75,98]).round(2),np.abs(gx).mean().round(2),np.abs(gy).mean().round(2))
grain=.055*cloud(.35)+.035*cloud(.16)+.10*cloud(1.1)
# Nothing in stone is round or straight: every line is drawn on a grid that is a little out of true.
wx=.20*cloud(1.5)+.10*cloud(.55)+.05*cloud(.25);wy=.17*cloud(1.4)+.09*cloud(.5)+.04*cloud(.22)
# --- flutes ---
h=np.zeros((N,N));bend=.45*cloud(11,8);X=x+bend+.45*wx;c=0.
some=clip(cloud(13,22)*1.6+1.05,0,1)                                                  # here the face is fluted, there it is smooth
while c<S-.5:
    w=r.uniform(.17,.36);d=w*r.uniform(1.,1.8);l=r.uniform(8,46);t=r.uniform(0,S);reach=clip((l/2-np.abs(wrap(y-t+2.*bend)))/5.,0,1)
    h-=d*reach*np.exp(-np.abs(wrap(X-c)/w)**1.6);c+=r.choice([.62,.85,1.1,1.5],p=[.25,.35,.27,.13])
h*=some*(.6+.4*clip(cloud(1.6,3)+.6,0,1.4))
joint=np.zeros((N,N));q=1.
while q<S-1:
    line=wrap(y+wy*.8-q+.45*cloud(12));gate=clip(cloud(5,30)*2.4+.1,0,1);w=r.uniform(.05,.13);joint=np.maximum(joint,gate*np.exp(-(line/w)**2));h+=.12*gate*np.tanh(line/.2)*np.exp(-np.abs(line)/1.8);q+=r.choice([1.7,2.8,4.5,7.])
h-=.22*joint
scar=clip((cloud(4.5,3.2)-.55)*6,0,1);h-=.16*scar+.10*scar*cloud(.9);h+=.12*cloud(2.2,1.4)+.075*cloud(.8,.5)+.05*cloud(.3)+.035*cloud(.15)
light=shade(h,1.,((.3,2.4),(1.,1.2)))*(1+.10*cloud(1.4,14))*(1+.08*cloud(5))*(1+.07*cloud(.3))*(1-.30*joint);save('flute',h,light,.62)
# --- beds with holes ---
edges=[0.]
while edges[-1]<S-3.2:edges.append(edges[-1]+r.choice([.7,1.1,1.6,2.3,3.4],p=[.20,.27,.26,.18,.09]))
edges.append(S);Y=(y+.6*cloud(17,11)+.2*cloud(5,3)+wy)%S;X=(x+wx)%S;h=np.zeros((N,N));notch=np.zeros((N,N));holes=np.zeros((N,N));wide=clip(cloud(8,3)*1.5+.55,0,1)
for a,b in zip(edges[:-1],edges[1:]):
    t=b-a;inside=(Y>=a)&(Y<b);k=clip((Y-a)/t,0,1);out=r.uniform(-.55,.55)*min(1,t)      # k: 0 at the head of a bed, 1 at its foot
    gate=clip(cloud(7,4)*1.8+.55,0,1);h=np.where(inside,out*(.25+.75*gate)+.20*min(t,1.6)*(1-(2*k-.8)**2),h);notch=np.maximum(notch,inside*gate*np.exp(-((1-k)*t/.17)**2))
    # Cells side by side with thin walls between them, in some stretches of a bed. Beds that are thick have two rows, not quite level.
    rows=1 if t<1.7 else 2 if t<3 else 3;where=np.clip(cloud(6)[0]*2.2+r.uniform(-.35,.55),0,1)
    for m in range(rows):
        c=r.uniform(0,.8);ht=t/rows
        while c<S-.2:
            w=ht*r.uniform(.16,.36)+r.uniform(.06,.16);deep=where[int(c/px)%N]*r.uniform(.45,1.)
            if deep>.12:
                yc=a+ht*(m+.52)+r.uniform(-.12,.12)*ht;v=ht*r.uniform(.24,.46);box=np.ix_(np.arange(int((yc-3.4)/px),int((yc+3.4)/px))%N,np.arange(int((c-w-.9)/px),int((c+w+.9)/px))%N)
                u=wrap(X[box]-c)/w;z=wrap(Y[box]-yc)/v;e=1-(np.abs(u)**2.6+np.abs(z)**2.2)**.42;holes[box]=np.maximum(holes[box],clip(e*2.0,0,1)**.8*deep)
            c+=w*2+r.uniform(.06,.22)+(r.exponential(1.2) if r.random()<.2 else 0)
h=blur(h,.06)-.36*notch-.62*holes+.13*cloud(2.,1.)+.08*cloud(.8,.45)+.05*cloud(.3)+.035*cloud(.15)
light=shade(h,1.,((.3,1.9),(1.,1.1)))*(1-.42*holes)*(1-.30*notch)*(1+.12*cloud(6,1.2))*(1+.07*cloud(.3));save('comb',h,light,.50)

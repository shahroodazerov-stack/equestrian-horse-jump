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
# Rills a hand to a pace apart run down the whole face, some for three metres and some for twenty. Water has left each of them another
# shade, pale salt beside brown crust. Beds cross them, and at some of those the rills are nicked.
bend=.30*cloud(9,14)+.10*cloud(2.2,5);X=(x+bend+.35*wx)%S;some=clip(cloud(6,13)*1.4+1.05,.15,1)*(.75+.25*cloud(1.6,3))
lanes=[0.]
while lanes[-1]<S-.9:lanes.append(lanes[-1]+r.choice([.26,.40,.58,.85],p=[.30,.34,.24,.12]))
lanes.append(S);lanes=np.array(lanes);n=len(lanes)-1;wide=np.diff(lanes);i=clip(np.searchsorted(lanes,X,side='right')-1,0,n-1);u=(X-lanes[i])/wide[i]
long_=nd.gaussian_filter1d(r.standard_normal((N,n)),2.6/px,axis=0,mode='wrap');long_/=long_.std();deep=clip(.55+.5*long_,0,1.4)     # how deep each is cut, from height to height
ink=nd.gaussian_filter1d(r.standard_normal((N,n)),4.5/px,axis=0,mode='wrap');ink/=ink.std()
take=np.arange(N)[:,None];d=deep[take,i];h=some*d*wide[i]*.78*(np.sqrt(clip(1-(2*u-1)**2,0,1))-1)
stain=.55*ink[take,i]+.55*cloud(.17,7)*2+.45*cloud(.5,11)*2
joint=np.zeros((N,N));nick=np.zeros((N,N));q=.6
while q<S-.5:
    line=wrap(y+1.3*wy-q+.75*cloud(9));gate=clip(cloud(2.2,30)*2.0+r.choice([-.6,-.2,.5],p=[.45,.4,.15]),0,1);w=r.uniform(.03,.075)
    joint=np.maximum(joint,gate*np.exp(-(line/w)**2));nick=np.maximum(nick,np.exp(-(line/.16)**2)*clip(cloud(.5,30)*2,0,1));h+=.09*gate*np.tanh(line/.12)*np.exp(-np.abs(line)/1.1);q+=r.choice([.6,1.1,1.9,3.2],p=[.3,.3,.25,.15])
h=blur(h,.03)-.13*joint-.12*nick*some
scar=clip((cloud(4.5,3.2)-.66)*6,0,1);h=h*(1-.6*scar)-.13*scar
h+=.10*cloud(3.,1.6)+.040*cloud(.7,.5)+.030*cloud(.25,.3)+.022*cloud(.13)
light=shade(h,1.,((.12,3.),(.35,1.6),(1.1,.7)))*np.exp(.27*stain*(.35+.65*some)+.10*cloud(.35,3.5)*2)*(1+.08*cloud(5))*(1+.05*cloud(.3))*(1+.05*cloud(.13))*(1-.30*joint);save('flute',h,light,.62)
# --- beds with holes ---
# Ledges from half a metre to two metres thick, broken off here and there. Wind and salt have eaten each from its head down into tall
# narrow cells with thin walls between them, crowded in some stretches and missing in others.
edges=[0.]
while edges[-1]<S-2.6:edges.append(edges[-1]+r.choice([.45,.7,1.1,1.6,2.3],p=[.16,.24,.28,.21,.11]))
edges.append(S);Y=(y+.7*cloud(15,10)+.28*cloud(4,3)+1.2*wy)%S;h=np.zeros((N,N));notch=np.zeros((N,N));cells=np.zeros((N,N));eaten=clip(cloud(5.5,4)*1.9+.75,0,1)
for a,b in zip(edges[:-1],edges[1:]):
    t=b-a;m=(Y>=a)&(Y<b);k=clip((Y-a)/t,0,1);gate=clip(cloud(3.2,6)*1.9+.5,0,1);out=r.uniform(-.42,.42)*min(1,t)
    h=np.where(m,out*(.2+.8*gate)+.16*min(t,1.6)*(1-(2*k-.8)**2),h);notch=np.maximum(notch,m*gate*np.exp(-((1-k)*t/r.uniform(.05,.14))**2))
    c=[0.]
    while c[-1]<S-.8:c.append(c[-1]+r.choice([.17,.26,.38,.55,.8],p=[.2,.3,.27,.16,.07]))
    c.append(S);c=np.array(c);n=len(c)-1;X=(x+wx+.25*cloud(2.,1.2)+r.uniform(0,S))%S;i=clip(np.searchsorted(c,X,side='right')-1,0,n-1);u=2*(X-c[i])/np.diff(c)[i]-1
    top=r.uniform(-.1,.45,n)[i];foot=np.minimum(1.1,top+r.uniform(.25,1.,n)[i]);z=clip((k-top)/np.maximum(foot-top,.05),0,1)
    cells=np.where(m,clip(1.25-np.abs(u)**2.2*1.35,0,1)*clip(4*z,0,1)**.6*clip(2.2*(1-z),0,1)*r.uniform(.15,1.,n)[i]*(r.random(n)>.18)[i]*eaten,cells)
cells=blur(cells,.03);h=blur(h,.04)-.26*notch-.42*cells+.13*cloud(2.,1.)+.08*cloud(.7,.4)+.05*cloud(.28)+.035*cloud(.14)
light=shade(h,1.,((.14,2.4),(.4,1.4),(1.,.7)))*(1-.35*cells)*(1-.30*notch)*np.exp(-.30*eaten+.16*cloud(3.5,1.)*2)*(1+.08*cloud(.3))*(1+.06*cloud(.13));save('comb',h,light,.50)

# The face of the two rocks behind the gate at AlUla, a hundred and sixty metres of it, drawn after photographs of them, nothing taken
# from them. Height is measured from the ledge that runs along both: thirty metres of wall below, fifty of beds above. Red and green lean,
# blue is how light it is (half is one).
#   python3 tools/assets/places/crags/face.py public/crags
import sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
W,H,S,T=2048,1024,160.,80.;px=S/W;r=np.random.default_rng(61);clip=np.clip
up=(50-(np.arange(H)+.5)*px)[:,None]*np.ones((1,W));x=(np.arange(W)+.5)[None]*px*np.ones((H,1))
FX,FY=np.meshgrid(np.fft.fftfreq(W,px),np.fft.fftfreq(H,px))
def cloud(wx,wy=None):
    # smooth noise, spots wx metres wide and wy high, -1 to 1 for most of it
    wy=wy or wx;q=np.fft.ifft2(np.fft.fft2(r.standard_normal((H,W)))*np.exp(-2.4*((FX*wx)**2+(FY*wy)**2))).real;return q/q.std()/2
blur=lambda a,m:nd.gaussian_filter(a,m/px,mode=('nearest','wrap'))
ramp=lambda v,a,b:(lambda t:t*t*(3-2*t))(clip((v-a)/(b-a),0,1))
near=lambda c,P=None:((x if P is None else x[P])-c+S/2)%S-S/2
# Every line is drawn on a grid that is a little out of true.
wx=.30*cloud(2.4)+.14*cloud(.8)+.07*cloud(.3);wy=.34*cloud(3,1.6)+.15*cloud(.9,.6)+.07*cloud(.35)
sag=.9*cloud(38,60)+.45*cloud(15,40)                                              # how the beds rise and fall along the face
Y=up+sag+wy;X=x+wx;h=np.zeros((H,W));dark=np.zeros((H,W));cap=ramp(Y,-.4,.5)
# --- the wall: a few open beds, and rills in bundles that start under one of them and run out at another ---
joints=[(0,.9,.16),(-3.4,.25,.05),(-7.8,.55,.07),(-13.,.35,.05),(-16.6,.75,.09),(-21.4,.5,.07),(-25.2,.8,.12)]
for y,much,w in joints[1:]:
    gate=clip(cloud(7,40)*1.8+much*1.6-.7,0,1);line=Y-y+.5*cloud(20,40);o=np.exp(-(line/w)**2)*gate;h+=.20*gate*np.tanh(line/.22)*np.exp(-np.abs(line)/1.9)-.10*o;dark=np.maximum(dark,.35*o*ramp(cloud(1.6,30),-.3,.6))
rill=np.zeros((H,W));tops=[-.8,-3.6,-8.,-13.2,-17.,-21.6];c=0.
while c<S:
    wide=r.uniform(5,17);k=int(r.choice(6,p=[.34,.16,.18,.12,.12,.08]));y0=tops[k]-r.uniform(0,1.2);long_=r.uniform(7,22);strong=r.uniform(.45,1.);q=c
    while q<c+wide:
        gap=r.choice([.5,.75,1.05,1.5],p=[.20,.36,.30,.14]);l=long_*r.uniform(.45,1.1);a=y0-r.exponential(.9);b=max(-29.,a-l);w=gap*r.uniform(.22,.40);b0,b1,b2=r.uniform(2.5,6),r.uniform(0,6),r.uniform(-.012,.012)
        i=np.arange(int((q-2)/px),int((q+2)/px));j=slice(max(0,int((50-a-2.5)/px)),min(H,int((50-b+2.5)/px)));ii=i%W;P=np.ix_(np.arange(H)[j],ii)
        d=near(q,P)-.10*np.sin(up[P]/b0+b1)-b2*(up[P]-a)+.35*wx[P];ends=ramp(Y[P],a+.5,a-.5)*ramp(Y[P],b,b+.4*l);beat=.72+.40*np.sin(up[P]*r.uniform(.8,2.2)+r.uniform(0,6))*r.uniform(.3,1.)
        rill[P]=np.maximum(rill[P],strong*ends*clip(beat,.15,1.2)*np.exp(-np.abs(d/w)**1.7)*min(1,.45+gap*.7));q+=gap*r.uniform(.8,1.2)
    c+=wide*r.uniform(.22,.62)
smooth=ramp(cloud(9,6),.25,.75);rill*=(1-.55*smooth)*(1-cap);h-=.40*rill
# Between and through them the whole wall is fluted, half a metre from groove to groove, dead upright and metres long, sharp where
# the water ran last. Bundles of them climb over the ledge into the blocks. Where there are none, thin beds stand out like shingles.
def grooves(wx_,wy_,sharp):
    q=cloud(wx_,wy_);return ramp(q,.02,sharp)
where=ramp(cloud(11,13)+.35*cloud(3,9),-.55,.15);over=np.maximum(1-cap,ramp(cloud(8,22)+.3*cloud(2,8),.0,.45)*.85)
flute=np.maximum(grooves(.42,11,.55),.75*grooves(.26,7,.6))*where*over*(.55+.45*ramp(cloud(1.2,3.5),-.6,.3));h-=.34*flute
shingle=(1-where)*(1-cap);q=cloud(2.6,.42);g_=cloud(.9,.26);leaf=ramp(q+.35*g_,.05,.5);h-=.20*leaf*shingle;dark=np.maximum(dark,.30*ramp(q+.35*g_,.35,.8)*shingle)
# Slabs have come off: the wall stands back there, down to a clean edge.
for _ in range(10):
    cx,cy,a,b=r.uniform(0,S),r.uniform(-27,-3),r.uniform(2,8),r.uniform(1.5,6);d=np.maximum(np.abs(near(cx)+.5*wx*3+r.uniform(-.4,.4)*(up-cy))/a,np.abs(Y-cy)/b);h-=r.uniform(.10,.24)*ramp(d+.16*cloud(2.2)+.07*cloud(.7),1.06,.94)*(1-cap)
# Hollows that wind has blown out low on the wall.
hollow=np.zeros((H,W))
for _ in range(9):
    cx,cy,a,b=r.uniform(0,S),r.uniform(-27.5,-22),r.uniform(2.5,7),r.uniform(.6,1.6);d=np.hypot((near(cx)+2*wx)/a,(Y-cy+.6*cloud(2.5,1.2))/b);hollow=np.maximum(hollow,ramp(d,1.1,.45))
h-=.95*hollow
# Long joints that lean.
for _ in range(6):
    cx,cy,l,t=r.uniform(0,S),r.uniform(-24,14),r.uniform(5,15),r.uniform(-1.1,1.1);u=(near(cx)+.4*wx)*np.sin(t)+(Y-cy)*np.cos(t);v=(near(cx)*np.cos(t)-(Y-cy)*np.sin(t))/l;o=np.exp(-(u/.07)**2)*ramp(np.abs(v),1,.7);h+=-.07*o+.10*np.tanh(u/.16)*np.exp(-np.abs(u)/1.2)*ramp(np.abs(v),1,.6);dark=np.maximum(dark,.25*o)
# --- the ledge, and a row of thick rounded blocks on it ---
o=np.exp(-((Y+.05)/.20)**2)*clip(cloud(8,60)*1.7+.75,0,1);h-=.34*o;dark=np.maximum(dark,.7*o)
def blocks(y0,y1,lo,hi,out,round_,gate,vary):
    global h,dark
    e=[0.]
    while e[-1]<S-hi:e.append(e[-1]+r.uniform(lo,hi)*(1 if r.random()<.8 else .5))
    e=np.array(e+[S]);n=len(e)-1;Xs=(X+r.uniform(-.25,.25)*(Y-y0))%S;i=clip(np.searchsorted(e,Xs,side='right')-1,0,n-1);w=np.diff(e)[i];u=(Xs-e[i]);v=(Y-y0)/(y1-y0);m=ramp(Y,y0-.05,y0+.05)*ramp(Y,y1+.05,y1-.05)
    edge=np.minimum(np.minimum(u,w-u),np.minimum(Y-y0,y1-Y)*1.2);top=(r.uniform(-1,1,n)*vary)[i]+out;b=top-round_*np.exp(-clip(edge,0,9)/(round_*.55))
    crack=np.exp(-(np.minimum(u,w-u)/.10)**2)*(r.random(n)<.36)[i]*ramp(cloud(1.2,2.5),-.7,.3);h=h+m*gate*(b-.14*crack);dark=np.maximum(dark,m*gate*crack*.45)
blocks(.1,3.9,5,14,.62,.45,clip(cloud(14,50)*1.6+.8,.15,1),.35)
# --- beds above, thinner towards the top, broken, each with a notch under it ---
y=4.;cells=np.zeros((H,W))
while y<52:
    t=r.choice([.7,1.1,1.7,2.6,3.6],p=[.22,.27,.26,.16,.09])*(1. if y<24 else .7);out=r.uniform(-.55,.75);gate=clip(cloud(9,30)*1.7+.78,0,1);lo,hi=(1.2,4.5) if t<1.8 else (2.5,9)
    blocks(y,y+t,lo,hi,out,min(.42,t*.24),gate,.34);n_=np.exp(-((Y-y)/r.uniform(.07,.26))**2)*gate*ramp(cloud(5,3)+.5*cloud(1.6,2),-.15,.55);h-=.30*n_;dark=np.maximum(dark,r.uniform(.10,.6)*n_)
    # Wind and salt eat tall cells into the thicker beds, one beside the other, and leave thin walls between them.
    if t>1 and r.random()<.75:
        crowd=clip(cloud(8,20)*2.0+(.75 if y<24 else .05),0,1);q=0.
        while q<S-.4:
            g=r.choice([.45,.7,1.05,1.5],p=[.25,.35,.27,.13]);a=y+t*r.uniform(.72,1.0);l=min(t*r.uniform(.35,.95),a-y-.1);w=g*r.uniform(.26,.42)
            if r.random()<.8 and l>.2:
                i=np.arange(int((q-1.5)/px),int((q+1.5)/px))%W;j=slice(max(0,int((50-a-3)/px)),max(1,min(H,int((50-a+l+3)/px))));P=np.ix_(np.arange(H)[j],i)
                if P[0].size:d=np.abs((near(q,P)+.8*wx[P])/w)**2.6+np.abs((Y[P]-a+l/2)/(l/2))**3.2;cells[P]=np.maximum(cells[P],ramp(d,1.25,.35)*crowd[P]*r.uniform(.4,1.))
            q+=g*r.uniform(.85,1.2)
    y+=t
# Small holes by the hundred, close together like in a sponge, in some beds and not in others.
q=cloud(.40,.50);holes=ramp(q+.25*cloud(.2),.30,.62)*ramp(cloud(9,2.2)+.4*cloud(2.5,1.2),.05,.55)*cap;cells=np.maximum(cells,.8*holes)
h=blur(h,.04)-.46*blur(cells,.04)
# Two long joints lean across the wall, and the stone beside them stands a hand deeper.
for cx,cy,l,t in((31.,-9.,13.,.95),(108.,-12.,11.,-1.05)):
    u=(near(cx)+.5*wx)*np.sin(t)+(Y-cy)*np.cos(t);v=(near(cx)*np.cos(t)-(Y-cy)*np.sin(t))/l;o=np.exp(-(u/.09)**2)*ramp(np.abs(v),1,.85);h+=-.16*o+.26*ramp(u,-.10,.10)*np.exp(-np.maximum(u,0)/2.6)*ramp(np.abs(v),1,.7);dark=np.maximum(dark,.5*o)
# --- grain, the light that the hollows lose, and the colour of the crust ---
rough=.45+.55*cap;h+=.30*cloud(3.2,1.7)*(.35+cap)+.16*cloud(1.7,.8)*cap+.45*cloud(9,5)*(.4+cap)+.22*np.abs(cloud(1.4,2.6))*cap+.13*cloud(1.1,.7)*rough+.085*cloud(.45,.36)*rough+.045*cloud(.22)*rough
def shade(wide):
    o=np.zeros((H,W))
    for w,k in wide:o+=k*np.minimum(h-blur(h,w),0)
    return np.exp(o)
# What hangs over a place keeps the high sun off it: look up along the wall.
cast=np.zeros((H,W))
for k in range(1,34):
    s=k*px;q=np.roll(np.roll(h,k,0),-int(k*.55),1);q[:k]=h[:k];cast=np.maximum(cast,ramp((q-h)/s,.75,1.25))
light=shade(((.12,2.6),(.4,1.3),(1.4,.6)))*(1-.42*blur(cast,.05))*(1-.34*dark)*(1-.30*cells)*(1-.22*rill)*(1-.25*hollow)
crust=ramp(cloud(16,7)+.55*cloud(4,2.2)+.35*cloud(1.3,.9),-.35,.75);runs=cloud(.55,8)*.6+cloud(1.6,14)*.6
light*=np.where(cap>.5,1.,1+.10*runs*(1-cap))*(1-cap*(.02+.30*crust))*(1-(1-cap)*.16*ramp(cloud(12,9)+.4*cloud(3,3),.2,.9))*(1+.06*cloud(.5))*(1+.05*cloud(.2))
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px);gy=-(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px);gy[0]=gy[-1]=0;lean=lambda g:.5+.5*clip(-g*.55,-1,1)
a=np.stack([lean(gx),lean(gy),light/light.mean()*.5],-1);Image.fromarray(np.uint8(np.round(clip(a,0,1)*255))).save(sys.argv[1]+'/face.webp',quality=93,method=6)
print('face',h.min().round(2),h.max().round(2),np.percentile(light/light.mean(),[2,25,50,75,98]).round(2))

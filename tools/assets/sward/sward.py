# Show grass as the shader wants it (web/nature/show-turf.ts).
#   g++ -O2 -o /tmp/sward tools/assets/sward/sward.cpp && /tmp/sward /tmp/sward.raw 2048 1.6 7
#   python3 tools/assets/sward/sward.py /tmp/sward.raw public/footing
# sward.webp        1.6 m of lawn: R tone of the leaf on top, G its hue (0 blue-green, 1 straw), B its height over 60 mm
# sward-lean.webp   the same piece: R and G which way that leaf leans, B how much of the sky it sees
# sward-wide.webp   51 m of lawn: R lighter and darker, G where it has gone dry or thin, B clover and coarse grasses
import sys
import numpy as np
from PIL import Image
raw,to=sys.argv[1],sys.argv[2]
a=np.fromfile(raw,'<f4');n=int(round((a.size/8)**.5));a=a.reshape(n,n,8)
half=lambda q:(q[::2,::2]+q[1::2,::2]+q[::2,1::2]+q[1::2,1::2])/4
save=lambda name,*c:Image.fromarray((np.clip(np.stack(c,-1),0,1)*255+.5).astype('u1')).save(f'{to}/{name}.webp',lossless=name!='sward-wide',quality=92,method=6)
b=half(a);save('sward',b[...,0]*.62,b[...,1],b[...,2]/.06);save('sward-lean',.5+.5*b[...,4],.5+.5*b[...,5],b[...,3])
# Without loss: a photograph's way of saving would blur the three channels into one another.
# Noise from waves with chance phases: it repeats at the edges and has no grid of its own.
r=np.random.default_rng(11);N=512
f=np.fft.fftfreq(N,1/N);k=np.hypot(*np.meshgrid(f,f))
def cloud(lo,hi,slope):
    w=np.where((k>=lo)&(k<=hi),1/np.maximum(k,1)**slope,0);q=np.real(np.fft.ifft2(w*np.exp(2j*np.pi*r.random((N,N)))));return (q-q.mean())/q.std()
def moved(q,by):
    x,y=np.meshgrid(np.arange(N),np.arange(N));u=(x+by*cloud(2,14,1.4)).astype(int)%N;v=(y+by*cloud(2,14,1.4)).astype(int)%N;return q[v,u]
step=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1))
light=moved(cloud(1,90,1.35),9)*.8+cloud(30,250,.6)*.45
# Dry ground: a few broad places, in them many small ones, and small ones everywhere: a dropped sod, a hoof of last week.
broad=step(-.1,2.7,moved(cloud(2,20,1.3),14));spots=step(1.15,2.3,cloud(26,120,.35));fine=step(1.6,2.7,cloud(70,250,.1))
dry=np.clip(broad*(.45+.55*step(-.3,1.1,cloud(20,160,.7)))+spots*(.35+.65*broad)+fine*.55,0,1)
clover=step(.9,1.7,moved(cloud(9,60,.8),6))*step(-.6,.8,cloud(3,16,1))*(.6+.4*step(-1,1,cloud(60,250,.3)))
save('sward-wide',.5+light*.17,dry,clover)
for name in('sward','sward-lean','sward-wide'):
    q=np.asarray(Image.open(f'{to}/{name}.webp').convert('RGB'))/255;print(name,q.shape,q.reshape(-1,3).mean(0).round(4),q.reshape(-1,3).std(0).round(4))

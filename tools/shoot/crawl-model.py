# The gathering of web/broadcast.ts (settleShader) on a made-up picture, in a minute and without
# a browser: rails, posts and slanted ribs before a far, detailed wall. For choosing what is worth
# a run of edges.mjs with crawl.py, it does not replace one.
#   python3 tools/shoot/crawl-model.py
# crawl: how much the error of an edge changes from one picture to the next. error: how far it is
# from 64 samples a pixel. Both of 255. hard: slope of the edges, 1 is the truth.
# game is the shader as it was before 'A': every pixel followed its own depth. A: the pixels at the
# edge of something near follow that. C: a wider clip of the past. D: less of the present.
import numpy as np
from scipy.ndimage import map_coordinates as mc, gaussian_filter
H,W=120,200
rng=np.random.default_rng(3); tex=gaussian_filter(rng.random((400,1200)),1.1); tex=(tex-tex.min())/(tex.max()-tex.min())*.5+.1
shakes=[[0,-1/6],[-1/4,1/6],[1/4,-7/18],[-3/8,-1/18],[1/8,5/18],[-1/8,-5/18],[3/8,1/18],[-7/16,7/18]]
ms=np.array([[-.125,-.375],[.375,-.125],[-.375,.125],[.125,.375]])
def scene(x,y,t,vb,vr):
    # colour and depth of points at time t: wall moves with vb, rails with vr
    c=mc(tex,[y+40-vb[1]*t,(x+300-vb[0]*t)],order=1,mode='wrap'); z=np.full(x.shape,100.)
    X=x-vr[0]*t; Y=y-vr[1]*t
    for y0,h,v in ((20.3,2.2,.95),(28.7,1.1,.02),(50.1,3.4,.9),(57.6,.7,.95)):
        m=(np.mod(Y-y0+300,60)<h); c=np.where(m,v,c); z=np.where(m,10.,z)
    m=np.mod(X+.31*Y,37.3)<1.6; c=np.where(m,.03,c); z=np.where(m,10.,z)
    return c,z
yy,xx=np.mgrid[0:H,0:W].astype(float)
def truth(t,vb,vr):
    s=0
    for i in range(8):
        for j in range(8): s=s+scene(xx+(i+.5)/8-.5,yy+(j+.5)/8-.5,t,vb,vr)[0]
    return s/64
nb=lambda a:np.stack([np.roll(np.roll(a,-j,0),-i,1) for j in (-1,0,1) for i in (-1,0,1)])
off=[(i,j) for j in (-1,0,1) for i in (-1,0,1)]
def run(vb,vr,mode='',sig=1.35,sh=(.07,.13),bad=.22,n=40):
    old=None; errs=[]; outs=[]; ts=[]
    for t in range(n):
        sx,sy=shakes[t%8]
        cs=[scene(xx+o[0]-sx,yy+o[1]-sy,t,vb,vr) for o in ms]; c=sum(q[0] for q in cs)/4; z=cs[0][1]
        N=nb(c); Z=nb(z); w=np.array([np.exp(-2.3*((i-sx)**2+(j-sy)**2)) for i,j in off])
        now=np.tensordot(w,N,1)/w.sum(); mean=N.mean(0); sd=np.sqrt(np.maximum((N*N).mean(0)-mean**2,0)); lo,hi=N.min(0),N.max(0)
        zz=z
        if 'A' in mode: zz=np.where(z>Z.min(0)*1.06+.05,Z.min(0),z)
        near=zz<50; mx=np.where(near,vr[0],vb[0]); my=np.where(near,vr[1],vb[1])
        if old is None: old=now
        h=mc(old,[yy-my,xx-mx],order=3,mode='nearest')
        a=np.maximum(lo,mean-sig*sd); b=np.minimum(hi,mean+sig*sd); ce=.5*(a+b); ha=.5*(b-a)+.0008
        be=abs(h-ce)/ha; h=np.where(be>1,ce+(h-ce)/np.maximum(be,1),h)
        mv=np.hypot(mx,my); S=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
        k=sh[0]+(sh[1]-sh[0])*S(1,14,mv); k=k+(bad-k)*S(1.2,4,be)
        old=h+(now-h)*k
        if t>=n-9: outs.append(old); ts.append(truth(t,vb,vr))
    I=(slice(12,-12),slice(24,-24)); cr=[]; er=[]; sharp=[]
    for i in range(1,len(outs)):
        e0,e1=outs[i-1]-ts[i-1],outs[i]-ts[i]; gy,gx=np.gradient(ts[i]); ed=np.hypot(gx,gy)>.05
        zt=scene(xx,yy,n-9+i,vb,vr)[1]; near=nb(zt).min(0)<50; mx=np.where(near,vr[0],vb[0]); my=np.where(near,vr[1],vb[1])
        d=abs(e1-mc(e0,[yy-my,xx-mx],order=1,mode='nearest')); cr.append(d[I][ed[I]].mean()); er.append(abs(e1)[I][ed[I]].mean())
        g=np.hypot(*np.gradient(outs[i])); sharp.append(g[I][ed[I]].mean()/np.hypot(gx,gy)[I][ed[I]].mean())
    return 255*np.mean(cr),255*np.mean(er),np.mean(sharp)
cases={'still':((0,0),(0,0)),'slow':((.13,.03),(.4,.21)),'canter':((.3,.1),(2.3,.77)),'turn':((9.4,.2),(11.7,.9))}
tries={'game':{},'A':dict(mode='A'),'C 1.8':dict(sig=1.8),'A+C':dict(mode='A',sig=1.8),'D':dict(sh=(.05,.08),bad=.13),'A+C+D':dict(mode='A',sig=1.8,sh=(.05,.08),bad=.13),'A+D':dict(mode='A',sh=(.05,.08),bad=.13)}
for k,o in tries.items(): print(f'{k:7}',' | '.join(f'{c}: crawl {a:4.1f} error {b:4.1f} hard {s:.2f}' for c,(a,b,s) in ((c,run(*v,**o)) for c,v in cases.items())))

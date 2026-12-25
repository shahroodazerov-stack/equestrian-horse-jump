# What a slow machine sees: the gathering of web/broadcast.ts fills a picture of full size from a
# scene with fewer points (`part` in web/budget.ts). The same made-up rails and ribs as in
# crawl-model.py, two minutes, no browser.
#   python3 tools/shoot/fewer-model.py
# small: as it was before, everything with fewer points and blown up at the end.
import os,re
import numpy as np
from scipy.ndimage import map_coordinates as mc
here=os.path.dirname(os.path.abspath(__file__));src=open(here+'/crawl-model.py').read()
exec(src[:src.index("nb=lambda")]);nb=lambda a:np.stack([np.roll(np.roll(a,-j,0),-i,1) for j in (-1,0,1) for i in (-1,0,1)])
off=[(i,j) for j in (-1,0,1) for i in (-1,0,1)]
S=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
def hal(i,b):
    f,r=1/b,0
    while i: r+=i%b*f; i//=b; f/=b
    return r
wanders=[[hal(i+1,2)-.5,hal(i+1,3)-.5] for i in range(24)]
# out: points of the picture for one of the scene (1/part). gather at the size of the picture or of the scene.
def run(vb,vr,part=1,full=True,k_=3.2,lo_=.2,hi_=2.6,sharp=1,sig=1.35,n=60):
    h,w=int(round(H*part)),int(round(W*part)); jit=wanders if part<1 and full else shakes
    gy,gx=np.mgrid[0:h,0:w].astype(float); oy,ox=(yy,xx) if full else (gy,gx)
    # Where a point of the picture lies among those of the scene.
    sy_,sx_=((oy+.5)*h/H-.5,(ox+.5)*w/W-.5) if full else (oy,ox); by,bx=np.floor(sy_+.5).astype(int).clip(0,h-1),np.floor(sx_+.5).astype(int).clip(0,w-1); fy,fx=by-sy_,bx-sx_
    zoom=part if full else 1; old=None; outs=[]; ts=[]; up=1 if full else part
    for t in range(n):
        sx,sy=jit[t%len(jit)]
        px=lambda o:((gx+.5+o[0]-sx)*W/w-.5,(gy+.5+o[1]-sy)*H/h-.5)
        cs=[scene(*px(o),t,vb,vr) for o in ms]; c=sum(q[0] for q in cs)/4; z=cs[0][1]
        N=nb(c)[:,by,bx]; Z=nb(z)[:,by,bx]
        e=1 if old is None else sharp/(zoom*zoom)
        wt=np.array([np.exp(-2.3*e*((fx+i-sx)**2+(fy+j-sy)**2)) for i,j in off]); close=wt.max(0)
        now=(wt*N).sum(0)/wt.sum(0); mean=N.mean(0); sd=np.sqrt(np.maximum((N*N).mean(0)-mean**2,0)); lo,hi=N.min(0),N.max(0)
        zz=Z[4]; zz=np.where(zz>Z.min(0)*1.06+.05,Z.min(0),zz); near=zz<50; mx=np.where(near,vr[0],vb[0])*up; my=np.where(near,vr[1],vb[1])*up
        if old is None: old=now
        ho=mc(old,[oy-my,ox-mx],order=3,mode='nearest')
        a=np.maximum(lo,mean-sig*sd); b=np.minimum(hi,mean+sig*sd); ce=.5*(a+b); ha=.5*(b-a)+.0008
        be=abs(ho-ce)/ha; ho=np.where(be>1,ce+(ho-ce)/np.maximum(be,1),ho)
        k=.07+.06*S(1,14,np.hypot(mx,my)*zoom)
        if zoom<1: k=k*np.clip(close*k_,lo_,hi_)
        k=k+(np.maximum(k,.22)-k)*S(1.2,4,be) if zoom==1 else k+(np.maximum(k,.22*np.clip(close*k_,lo_,1))-k)*S(1.2,4,be) if CLOSE else k+(np.maximum(k,.22)-k)*S(1.2,4,be)
        old=ho+(now-ho)*k
        if t>=n-9:
            outs.append(old if full else mc(old,[(yy+.5)*h/H-.5,(xx+.5)*w/W-.5],order=1,mode='nearest')); ts.append(truth(t,vb,vr))
    I=(slice(12,-12),slice(24,-24)); cr=[]; er=[]; ha=[]
    for i in range(1,len(outs)):
        e0,e1=outs[i-1]-ts[i-1],outs[i]-ts[i]; gy_,gx_=np.gradient(ts[i]); ed=np.hypot(gx_,gy_)>.05
        zt=scene(xx,yy,n-9+i,vb,vr)[1]; near=nb(zt).min(0)<50; mx=np.where(near,vr[0],vb[0]); my=np.where(near,vr[1],vb[1])
        cr.append(abs(e1-mc(e0,[yy-my,xx-mx],order=1,mode='nearest'))[I][ed[I]].mean()); er.append(abs(e1)[I][ed[I]].mean())
        ha.append(np.hypot(*np.gradient(outs[i]))[I][ed[I]].mean()/np.hypot(gx_,gy_)[I][ed[I]].mean())
    return 255*np.mean(cr),255*np.mean(er),np.mean(ha)
CLOSE=False
if __name__=='__main__':
    cases={'still':((0,0),(0,0)),'slow':((.13,.03),(.4,.21)),'canter':((.3,.1),(2.3,.77)),'turn':((9.4,.2),(11.7,.9))}
    tries={'whole':{},**{f'{p} {n}':dict(part=p,full=n=='filled') for p in (.76,.64,.58) for n in ('small','filled')}}
    for k,o in tries.items(): print(f'{k:12}',' | '.join(f'{c}: crawl {a:4.1f} error {b:4.1f} hard {s:.2f}' for c,(a,b,s) in ((c,run(*v,**o)) for c,v in cases.items())),flush=True)

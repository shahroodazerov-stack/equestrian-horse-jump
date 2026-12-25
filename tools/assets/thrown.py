"""Pictures of what a hoof throws up: sheets and drops of water, sand, soil.

  python3 -I tools/assets/thrown.py public/footing/thrown.webp

Sixteen cells of 256 pixels. Red is a height. The game cuts it at a level
that rises with age, so a sheet tears to a net, the net to strands and the
strands to drops, and every drop shrinks before it goes. Green and blue
hold the slope for the light. The pictures are drawn here from random numbers.

  0-3 sheet   4-7 drops   8-11 grains   12 mist   13 clod   14 torn grass   15 one drop
"""
import sys
import numpy as np
from PIL import Image
N,M=256,3                                   # drawn M times larger
W=N*M
v_,u_=np.mgrid[0:W,0:W];U=(u_+.5)/W*2-1;V=1-(v_+.5)/W    # V=0 at the foot
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def noise(r,fx,fy,wrap=False):
    g=r.random((int(fy)+2,int(fx)+2));x=(U*.5+.5)*fx;y=V*fy
    i=np.floor(x).astype(int);j=np.floor(y).astype(int);p=x-i;q=y-j;p=p*p*(3-2*p);q=q*q*(3-2*q)
    return (g[j,i]*(1-p)+g[j,i+1]*p)*(1-q)+(g[j+1,i]*(1-p)+g[j+1,i+1]*p)*q
def warp(field,dx,dy):
    x=np.clip(u_+dx*W,0,W-1).astype(int);y=np.clip(v_+dy*W,0,W-1).astype(int);return field[y,x]
def drops(r,out,n,small,large,power,where,stretch=1.):
    """Rounded beads. Many are tiny and a few are large."""
    for _ in range(n):
        x,y,k,a=where();R=(small+(large-small)*r.random()**power)*k*W/2
        cx=(x*.5+.5)*W;cy=(1-y)*W;L=R*(1+(stretch-1)*r.random()**2)
        e=int(max(L,R)*1.05)+2;x0,x1=max(0,int(cx)-e),min(W,int(cx)+e);y0,y1=max(0,int(cy)-e),min(W,int(cy)+e)
        if x0>=x1 or y0>=y1:continue
        Y,X=np.mgrid[y0:y1,x0:x1];X=X+.5-cx;Y=Y+.5-cy;c,s=np.cos(a),np.sin(a)
        d=((X*c+Y*s)/R)**2+((Y*c-X*s)/L)**2
        out[y0:y1,x0:x1]=np.maximum(out[y0:y1,x0:x1],np.sqrt(np.clip(1-d,0,1))*(.45+.55*r.random()))
def sheet(k):
    r=np.random.default_rng(410+k)
    # The fan opens upwards and ends in fingers.
    wide=.34+.52*V**.8;edge=.60+.30*noise(r,7,1)+.13*noise(r,17,1)-.10*np.abs(U)
    side=np.abs(U+.10*(noise(r,2,5)-.5))/wide*(.8+.5*noise(r,3,9));env=smooth(1.05,.25,side)*smooth(edge,edge-.42,V)*smooth(-.02,.16+.2*noise(r,9,1),V)
    bend=.05*(noise(r,5,4)-.5)+.022*(noise(r,13,9)-.5)
    ridge=lambda a,b,p:(1-np.abs(2*warp(noise(r,a,b),bend,bend*.6)-1))**p
    web=.34*ridge(12,3,2.4)+.36*ridge(27,7,2.2)+.40*ridge(56,15,2.)
    thin=.62+.5*noise(r,6,5)-.34*V
    h=env*np.clip(.10+1.12*web*thin,0,1)
    d=np.zeros((W,W))
    def rim():
        x=r.normal(0,.44);y=.35+.62*r.random()
        return x*(.4+.7*y),y,1.,x*.7+r.normal(0,.3)
    drops(r,d,700,.0045,.028,5.,rim,2.8)
    return np.maximum(h,d*.95)
def cluster(k):
    r=np.random.default_rng(910+k);d=np.zeros((W,W))
    way=r.uniform(-.5,.5)
    def at():
        a=r.random()*6.283;q=abs(r.normal(0,.42));x=q*np.cos(a);y=q*np.sin(a)*1.05
        return x+.2*y*way,.5+y*.5,1.-.35*min(1,q*1.4),way+r.normal(0,.35)
    drops(r,d,1100,.0045,.040,6.,at,2.6)
    # A few strands still join them.
    bend=.06*(noise(r,4,4)-.5);web=(1-np.abs(2*warp(noise(r,9,5),bend,bend)-1))**7
    core=np.exp(-((U-.2*way*(V-.5))**2+(2*V-1)**2)/.16)
    return np.maximum(d,web*core*.5)
def grains(k):
    # A handful in the air: grains too small to count, thick here and torn there, with a few crumbs in it.
    r=np.random.default_rng(1510+k);d=np.zeros((W,W));q=np.hypot(U,2*V-1);lean=r.uniform(-.5,.5)
    field=.50*noise(r,3,3)+.32*noise(r,7,7)+.18*noise(r,17,17);thick=np.clip((field-.30)*2.6,0,1)**1.3*smooth(1.,.10,q*(1+.25*lean*U))
    x,y=r.integers(0,W,(2,190000));keep=np.nonzero(r.random(190000)<thick[y,x])[0][:30000];tall=.22+.78*r.random(len(keep))**1.4;big=1.0+2.1*r.random(len(keep))**4
    for i,t,R in zip(keep,tall,big):
        cx,cy=x[i],y[i];e=int(R)+1
        if cx<e or cy<e or cx>=W-e-1 or cy>=W-e-1:continue
        Y,X=np.mgrid[-e:e+1,-e:e+1];np.maximum(d[cy-e:cy+e+1,cx-e:cx+e+1],np.clip(1.25-(X*X+Y*Y)/(R*R)*.6,0,1)*t,out=d[cy-e:cy+e+1,cx-e:cx+e+1])
    c=np.zeros((W,W))
    def at():
        x,y=r.normal(0,.36,2);return x,.5+.5*y,1,r.random()*6
    drops(r,c,34,.010,.040,2.,at,1.5)
    return np.maximum(d,np.clip(c*(.72+.5*(noise(r,60,60)-.5)+.4*(noise(r,110,110)-.5))*1.2,0,1))
def mist():
    r=np.random.default_rng(7);q=np.hypot(U,2*V-1)
    f=.5*noise(r,4,4)+.3*noise(r,9,9)+.2*noise(r,21,21)
    return smooth(1.,.0,q)*(.25+1.1*np.clip(f-.12,0,1))
def clod():
    r=np.random.default_rng(23);a=np.arctan2(2*V-1,U)
    q=np.hypot(U,2*V-1)/(.62+.42*(.6*noise(r,5,5)+.4*noise(r,12,12)-.4))
    return np.sqrt(np.clip(1-q*q,0,1))*(.62+.55*noise(r,34,34)*.6+.25*noise(r,80,80))
def torn():
    r=np.random.default_rng(31);d=np.zeros((W,W))
    for _ in range(15):
        a=r.normal(0,.75);x0,y0=r.normal(0,.16),r.normal(-.1,.16);L=.45+.5*r.random();b=r.normal(0,.5);w=.018+.018*r.random()
        X=U-x0;Y=(2*V-1)-y0;s=X*np.sin(a)+Y*np.cos(a);t=X*np.cos(a)-Y*np.sin(a)-b*s*s
        w=w*np.clip(1-(s/L)**2,0,1);d=np.maximum(d,np.where(w>0,np.sqrt(np.clip(1-(t/np.maximum(w,1e-6))**2,0,1)),0)*(.6+.4*r.random()))
    return d
def one():
    q=np.hypot(U,2*V-1)/.92;return np.sqrt(np.clip(1-q*q,0,1))
cells=[sheet(k) for k in range(4)]+[cluster(k) for k in range(4)]+[grains(k) for k in range(4)]+[mist(),clod(),torn(),one()]
out=np.zeros((4*N,4*N,3),np.uint8)
for i,h in enumerate(cells):
    m=np.minimum(smooth(0,.05,1-np.abs(U)),smooth(0,.05,np.minimum(V,1-V)*2)) if i>3 else smooth(0,.05,1-np.abs(U))*smooth(0,.05,2-2*V)
    h=np.clip(h*m,0,1)
    gy,gx=np.gradient(h);k=.35*W/8 if i!=12 else 60
    n=np.stack([-gx*k*.22,gy*k*.22],-1);n/=np.maximum(1,np.linalg.norm(n,axis=-1,keepdims=True)/.98)
    pic=np.concatenate([h[...,None],n*.5+.5],-1).reshape(N,M,N,M,3).mean((1,3))
    y,x=i//4*N,i%4*N;out[y:y+N,x:x+N]=np.round(pic*255)
Image.fromarray(out).save(sys.argv[1],quality=88,method=6)

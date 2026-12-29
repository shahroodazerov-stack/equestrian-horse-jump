"""What the teeth of a drag leave in the sand of a ring: five metres of thirty-two furrows that repeat.

In photographs taken from the ground no furrow is a smooth wave. The teeth turn the sand up in crumbs, and the crumbs lie in
rows: big ones on the back, small ones that have rolled down, a dark slot between two rows, and here and there a row that has
fallen in. (London, Stockholm and the desert rings, seen from a camera on the sand.)

  python3 tools/assets/rows.py public/footing/sand-rows.webp      ten seconds

2048 texels run along the furrows, 1024 across, two and a half millimetres each. Red is the height, 128 the mean and 127 steps
thirty millimetres, green how much of the spot is a lump. web/nature/sand-rows.ts reads it. Needs numpy, scipy, numba, Pillow.
"""
import sys
import numpy as np
from PIL import Image
from numba import njit
from scipy import ndimage as nd
W,H,TX,GAP=2048,1024,.0025,.08
def noise(cx,cy,seed):
    r=np.random.default_rng(seed).random((cy,cx),np.float32);x=np.arange(W,dtype=np.float32)*cx/W;y=np.arange(H,dtype=np.float32)*cy/H
    i=x.astype(int);j=y.astype(int);f=x-i;g=(y-j)[:,None];f=f*f*(3-2*f);g=g*g*(3-2*g);I=(i+1)%cx;J=(j+1)%cy
    return (r[j][:,i]*(1-f)+r[j][:,I]*f)*(1-g)+(r[J][:,i]*(1-f)+r[J][:,I]*f)*g-.5
@njit(fastmath=True,cache=True)
def clods(h,base,own,wx,wy,xs,ys,rs,tall,sq,an,shade):
    n,m=h.shape
    for k in range(len(xs)):
        r=rs[k];R=int(r/TX*1.5)+1;cx=int(xs[k]/TX);cy=int(ys[k]/TX);c=np.cos(an[k]);s=np.sin(an[k]);o=k*7919%n
        for jj in range(cy-R,cy+R+1):
            for ii in range(cx-R,cx+R+1):
                j=jj%n;i=ii%m;f=r*1.6
                dx=(ii+.5)*TX-xs[k]+wx[(j+o)%n,i]*f;dy=(jj+.5)*TX-ys[k]+wy[j,(i+o)%m]*f
                u=dx*c+dy*s;v=(-dx*s+dy*c)*sq[k];q=(u*u+v*v)/(r*r)
                if q<1.:
                    h[j,i]=max(h[j,i],base[j,i]+.45*(h[j,i]-base[j,i])+r*tall[k]*(1-q)**.42);own[j,i]=max(own[j,i],shade[k]*min(1.,(1-q)*r/TX*.8+.15))
def rows(seed=5):
    r=np.random.default_rng(seed);n=lambda a,b,s:noise(a,b,seed*100+s);wide,long=W*TX,H*TX;teeth=round(long/GAP)
    y=(np.arange(H,dtype=np.float32)+.5)[:,None]*TX
    # No tooth runs dead straight, and none cuts equally deep all the way.
    bend=.009*n(9,5,1)+.010*n(31,11,2)+.013*n(83,teeth,13);phase=(y+bend)/GAP;deep=np.clip(1.05+1.5*n(23,teeth,3)+.9*n(71,teeth,4),.12,1.7)
    wave=.5-.5*np.cos(2*np.pi*phase);h=.0105*deep*(wave**.8-.55)+.006*n(13,7,5)+.005*n(61,31,6)+.0022*n(331,167,7)+.0009*n(787,397,8)
    h=h.astype(np.float32);lx=(n(1201,601,9)*1.2+.6*n(2001,1001,10)).astype(np.float32);ly=(n(1201,601,11)*1.2+.6*n(2001,1001,12)).astype(np.float32)
    # The crumbs of the rows: along the back, more where the tooth bit deep.
    m=21000;X=r.uniform(0,wide,m);tooth=r.integers(0,teeth,m);off=r.normal(0,.0145,m);Y=(tooth+.5)*GAP+off
    R=np.clip(.0062*(1-r.random(m))**(-1/2.6),0,.0215)*np.exp(-(off/.034)**2)
    b=bend[(np.floor(Y/TX).astype(int))%H,np.floor(X/TX).astype(int)%W];d=deep[(np.floor(Y/TX).astype(int))%H,np.floor(X/TX).astype(int)%W];Y=Y-b
    keep=r.random(m)<np.clip(.25+.7*d,0,1);X,Y,R=X[keep],Y[keep],R[keep]
    # Small ones lie everywhere, in the slots too.
    s=26000;X=np.r_[X,r.uniform(0,wide,s)];Y=np.r_[Y,r.uniform(0,long,s)];R=np.r_[R,np.clip(.0036*(1-r.random(s))**(-1/2.5),0,.014)]
    o=np.argsort(-R);X,Y,R=X[o]%wide,Y[o]%long,R[o].astype(np.float32);k=len(R);own=np.zeros_like(h)
    clods(h,h.copy(),own,lx,ly,X,Y,R,r.uniform(.55,1.1,k),r.uniform(1,1.8,k),r.uniform(0,3.14,k),r.uniform(.3,1,k)**1.5)
    h=nd.gaussian_filter(h,.8,mode='wrap');return h-h.mean(),own
if __name__=='__main__':
    h,own=rows();a=np.zeros((H,W,3),np.uint8);a[...,0]=np.clip(np.round(h*127/.03+128),0,255);a[...,1]=np.round(own*7)*36
    Image.fromarray(a).save(sys.argv[1],lossless=True,method=6);print(round(h.std()*1000,2),'mm',h.min(),h.max())

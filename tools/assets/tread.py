"""The trodden sand of a ring, ten metres of it that repeat: what forty horses leave between two drags.

No single hoof can be read in it, as in the photographs: a print is shoved about by the next one and its edge runs back.
What the eye sees is what lies on top, the lumps that the last horses threw up, from a grain to an egg, in swarms behind the
places where they were torn out, and calm firm sand in between.

  python3 tools/assets/tread.py public/footing/sand-bed.webp      a quarter of a minute

Red is the height: 128 is the mean, 127 steps are thirty millimetres. Green is how much of the spot is a lump, and how dark that
one is, for damp sand from below and threads of felt are darker than what lies in the light. web/nature/arena-sand.ts reads it. Needs numpy, scipy, numba, Pillow.
"""
import sys
import numpy as np
from PIL import Image
from numba import njit
from scipy import ndimage as nd
def noise(size,cells,seed):
    r=np.random.default_rng(seed).random((cells,cells),np.float32);t=np.arange(size,dtype=np.float32)*cells/size
    i=t.astype(int);f=t-i;f=f*f*(3-2*f);j=(i+1)%cells;i%=cells
    a=r[i][:,i]*(1-f)+r[i][:,j]*f;b=r[j][:,i]*(1-f)+r[j][:,j]*f
    return a*(1-f[:,None])+b*f[:,None]
@njit(fastmath=True,cache=True)
def scoop(h,wx,wy,tx,x,y,c,s,a,b,deep,heap,off):
    """A foot that has shoved the sand aside: a crooked hollow, and what was in it lies in a heap behind and to one side."""
    n=h.shape[0];R=int((b*2.6)/tx)+2;cx=int(x/tx);cy=int(y/tx)
    for jj in range(cy-R,cy+R+1):
        for ii in range(cx-R,cx+R+1):
            j=jj%n;i=ii%n;dx=ii*tx-x+wx[j,i];dy=jj*tx-y+wy[j,i]
            u=(dx*c+dy*s)/b;v=(-dx*s+dy*c)/a;q=u*u+v*v
            if q<1.: h[j,i]-=deep*(1-q)**.7
            u2=u+1.05;v2=v-off;q=(u2*u2)/.55+(v2*v2)/1.5
            if q<1.: h[j,i]+=heap*(1-q)
@njit(fastmath=True,cache=True)
def slump(h,steep,rounds,tx):
    n=h.shape[0];lim0=steep*tx
    for k in range(rounds):
        for jj in range(n):
            j=jj if k&1 else n-1-jj
            for ii in range(n):
                i=ii if k&2 else n-1-ii;a=h[j,i]
                for q in range(8):
                    dj=(0,0,1,-1,1,1,-1,-1)[q];di=(1,-1,0,0,1,-1,1,-1)[q];far=lim0*(1. if q<4 else 1.4142);J=(j+dj)%n;I=(i+di)%n;d=a-h[J,I]
                    if d>far:
                        t=(d-far)*.2;a-=t;h[J,I]+=t
                h[j,i]=a
@njit(fastmath=True,cache=True)
def clods(h,base,own,wx,wy,tx,xs,ys,rs,tall,sq,an,shade):
    """Crumbs, one after the other: crooked lumps that lie on what is there."""
    n=h.shape[0]
    for k in range(len(xs)):
        r=rs[k];R=int(r/tx*1.5)+1;cx=int(xs[k]/tx);cy=int(ys[k]/tx);c=np.cos(an[k]);s=np.sin(an[k]);o=k*7919%n
        for jj in range(cy-R,cy+R+1):
            for ii in range(cx-R,cx+R+1):
                j=jj%n;i=ii%n;f=r*1.5
                dx=(ii+.5)*tx-xs[k]+wx[(j+o)%n,i]*f;dy=(jj+.5)*tx-ys[k]+wy[j,(i+o)%n]*f
                u=dx*c+dy*s;v=(-dx*s+dy*c)*sq[k];q=(u*u+v*v)/(r*r)
                if q<1.:
                    h[j,i]=max(h[j,i],base[j,i]+.35*(h[j,i]-base[j,i])+r*tall[k]*(1-q)**.45);own[j,i]=max(own[j,i],shade[k]*min(1.,(1-q)*r/tx*1.2+.15))
def tread(size=2048,tx=.005,seed=11,prints=3300,throws=900,strewn=60000):
    r=np.random.default_rng(seed);span=size*tx;n=lambda c,s:noise(size,c,seed*100+s)-.5
    wx=(.055*n(97,1)+.030*n(211,2)+.012*n(503,3)).astype(np.float32);wy=(.055*n(97,4)+.030*n(211,5)+.012*n(503,6)).astype(np.float32)
    h=(.012*n(7,7)+.010*n(17,8)+.006*n(41,9)).astype(np.float32);thrown=[]
    for k in range(prints):
        a=r.uniform(0,6.283);w=r.uniform(.035,.075);l=w*r.uniform(1.1,2.3);d=r.uniform(.001,.006)*(w/.05);x,y=r.uniform(0,span,2)
        scoop(h,wx,wy,tx,x,y,np.cos(a),np.sin(a),w,l,d,d*r.uniform(.2,.9),r.uniform(-.9,.9))
        # The next horses and the drag have run over most of them: only the last ones still have an edge.
        if k<prints-throws: 
            if k%650==649: h=nd.gaussian_filter(h,3.2,mode='wrap');h=h-nd.gaussian_filter(h,70,mode='wrap')*.6
        else: thrown.append((x,y,a,w))
    h+=(.0030*n(331,10)+.0022*n(787,11)).astype(np.float32);slump(h,.6,3,tx)
    # What a hoof throws up lies behind it in lumps: many together where it tore the ground, single ones further off, small ones the most.
    X=[r.uniform(0,span,strewn)];Y=[r.uniform(0,span,strewn)];R=[np.clip(.0036*(1-r.random(strewn))**(-1/2.6),0,.018)]
    for x,y,a,w in thrown:
        m=int(np.exp(r.normal(3.7,.9)));far=r.exponential(.17,m)*r.uniform(.5,2.2);b=a+3.14+r.normal(0,.55,m)
        X.append(x+np.cos(b)*far+r.normal(0,.045,m));Y.append(y+np.sin(b)*far+r.normal(0,.045,m));R.append(np.clip(.0052*(1-r.random(m))**(-1/2.3)*np.exp(-far*.5),.004,.027))
    X=np.concatenate(X)%span;Y=np.concatenate(Y)%span;R=np.concatenate(R);o=np.argsort(-R);X,Y,R=X[o],Y[o],R[o];k=len(R)
    own=np.zeros_like(h);lx=(n(641,15)+.6*n(1201,16)).astype(np.float32);ly=(n(641,17)+.6*n(1201,18)).astype(np.float32);clods(h,h.copy(),own,lx,ly,tx,X,Y,R.astype(np.float32),r.uniform(.4,.9,k),r.uniform(1,1.9,k),r.uniform(0,6.28,k),r.uniform(.3,1.,k))
    slump(h,1.7,1,tx);h-=h.mean();return h,own
if __name__ == '__main__':
    h,own = tread(); a = np.zeros(h.shape + (3,), np.uint8); a[..., 0] = np.clip(np.round(h * 127 / .03 + 128), 0, 255); a[..., 1] = np.round(own * 15) * 17
    Image.fromarray(a).save(sys.argv[1], lossless=True, method=6); print(round(h.std() * 1000, 2), 'mm')

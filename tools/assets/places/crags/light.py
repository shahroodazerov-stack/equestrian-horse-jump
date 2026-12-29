# How much of the sky a face of rock sees, and whether the sun reaches it. F: heights on a grid that starts at x0, y0 with a step of d metres.
import numpy as np
from numba import njit,prange
@njit(parallel=True,cache=True)
def sky(P,N,F,x0,y0,d,na,reach):
    o=np.zeros(len(P),np.float32)
    for q in prange(len(P)):
        s=0.
        for a in range(na):
            t=(a+.5)/na*6.2831853;cx,cy=np.cos(t),np.sin(t);best=0.
            px,py,pz=P[q,0]+N[q,0]*1.6,P[q,1]+N[q,1]*1.6,P[q,2]+N[q,2]*1.6+.4;r=2.
            while r<reach:
                i=int((px+cx*r-x0)/d+.5);j=int((py+cy*r-y0)/d+.5)
                if i<0 or j<0 or i>=F.shape[0] or j>=F.shape[1]:break
                e=(F[i,j]-pz)/r
                if e>best:best=e
                r*=1.12;r+=.5
            # what this slice of the sky gives a face that leans like this one
            nh=N[q,0]*cx+N[q,1]*cy;nz=N[q,2];th=np.arctan(best);c=np.cos(th);s_=np.sin(th)
            s+=max(0.,nz*(c*c)*.5+nh*.5*(1.5707963-th-s_*c))
        o[q]=s/na*2
    return o
@njit(parallel=True,cache=True)
def sun(P,N,F,x0,y0,d,cx,cy,tanel):
    o=np.zeros(len(P),np.float32)
    for q in prange(len(P)):
        px,py,pz=P[q,0]+N[q,0]*2.2,P[q,1]+N[q,1]*2.2,P[q,2]+N[q,2]*2.2+.3;r=2.5;m=1.
        while r<700:
            i=int((px+cx*r-x0)/d+.5);j=int((py+cy*r-y0)/d+.5)
            if i<0 or j<0 or i>=F.shape[0] or j>=F.shape[1]:break
            k=(pz+r*tanel-F[i,j])/(r*.03+1.2)
            if k<m:m=k
            if m<-1:break
            r+=1.5+r*.006
        o[q]=min(1.,max(0.,m*.5+.5))
    return o

# A solid given as numbers on a grid, positive inside, turned into corners and faces of four.
import numpy as np
from numba import njit
@njit(cache=True)
def nets(f):
    A,B,C=f.shape;idx=-np.ones((A,B,C),np.int32);V=[];Q=[]
    for i in range(A-1):
        for j in range(B-1):
            for k in range(C-1):
                n=0;x=y=z=0.
                for e in range(12):
                    ax=e//4;b=e&1;c=(e>>1)&1
                    if ax==0:p=(i,j+b,k+c);q=(i+1,j+b,k+c)
                    elif ax==1:p=(i+b,j,k+c);q=(i+b,j+1,k+c)
                    else:p=(i+b,j+c,k);q=(i+b,j+c,k+1)
                    u=f[p];v=f[q]
                    if (u>0)!=(v>0):
                        t=u/(u-v);n+=1;x+=p[0]+t*(q[0]-p[0]);y+=p[1]+t*(q[1]-p[1]);z+=p[2]+t*(q[2]-p[2])
                if n:idx[i,j,k]=len(V);V.append((x/n,y/n,z/n))
    for i in range(1,A-1):
        for j in range(1,B-1):
            for k in range(1,C-1):
                u=f[i,j,k]>0
                if u!=(f[i+1,j,k]>0):
                    q=(idx[i,j-1,k-1],idx[i,j,k-1],idx[i,j,k],idx[i,j-1,k]);Q.append(q if u else q[::-1])
                if u!=(f[i,j+1,k]>0):
                    q=(idx[i-1,j,k-1],idx[i-1,j,k],idx[i,j,k],idx[i,j,k-1]);Q.append(q if u else q[::-1])
                if u!=(f[i,j,k+1]>0):
                    q=(idx[i-1,j-1,k],idx[i,j-1,k],idx[i,j,k],idx[i-1,j,k]);Q.append(q if u else q[::-1])
    return V,Q

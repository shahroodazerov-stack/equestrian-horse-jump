# local frame of the ring at AlUla: x right (north), y forward (west), metres
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from where import WORK,SOURCES
import math,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
B=math.radians(280.9);F=(math.sin(B),math.cos(B));R=(math.cos(B),-math.sin(B)) # (E,N) of forward and right
C=(894.7,407.1);M=1.06729   # ring centre in alub.png
def en(x,y):return x*R[0]+y*F[0],x*R[1]+y*F[1]
def grid(x0,x1,y0,y1,d):
    xs=np.arange(x0,x1+d/2,d);ys=np.arange(y0,y1+d/2,d);return np.meshgrid(xs,ys,indexing='ij')
def sat(X,Y,img=SOURCES+'t/alub.png',c=C,m=M):
    a=np.asarray(Image.open(img).convert('RGB'),'f4');E,N=en(X,Y);r=[c[1]-N/m,c[0]+E/m]
    return np.stack([map_coordinates(a[...,k],r,order=1,mode='nearest') for k in range(3)],-1)

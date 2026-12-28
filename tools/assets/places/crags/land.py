# the ground without its rocks on the grid of the survey, and how high the rocks stand (for the shadows on the sand)
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from where import WORK,SOURCES
import numpy as np
from scipy import ndimage as nd
from PIL import Image
z=np.load(WORK+'h.npz');G=z['G'];full=np.load(WORK+'full.npy');X0,Y0,d=-620,-760,1.5
dem=np.load(WORK+'dem14.npy');print(dem.shape)
q=np.linspace(-700,700,97);x,zz=np.meshgrid(q,q);y=-zz
mc=lambda a,x,y,o=1:nd.map_coordinates(a,[(x-X0)/d,(y-Y0)/d],order=o,mode='nearest')
g=mc(nd.gaussian_filter(G,3),x,y);print(g.min(),g.max())
p=(np.arange(1024)+.5)*1400/1024-700;x,zz=np.meshgrid(p,p);y=-zz;ins=(x>X0)&(x<460)&(y>Y0)&(y<900);r=np.where(ins,np.maximum(mc(full-G,x,y),0),0);r[r<.4]=0
np.savez_compressed(WORK+'alula-land.npz',ground=np.round(g*10).astype('i2'),rock=np.round(r*2).clip(0,255).astype('u1'));print(r.max(),(r>0).mean())

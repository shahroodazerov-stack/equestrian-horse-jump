import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from where import WORK,SOURCES
from frame import *
from scipy import ndimage as nd
X,Y=grid(-620,460,-760,900,1.5);S=gaussian_filter(sat(X,Y),(.7,.7,0));r,g,b=S[...,0],S[...,1],S[...,2]
lum=S@np.array([.3,.6,.1]);sat_=(r-b)/np.maximum(r,1)
dark=lum<52;rock=(sat_<.40)&(lum<150)&~dark
# the green field and trees are no rock
green=(g>r*1.06);rock&=~green
rock=nd.binary_opening(rock,iterations=2);both=nd.binary_closing(rock|dark,iterations=2)
lab,n=nd.label(rock);sz=nd.sum(rock,lab,range(1,n+1));keep=np.isin(lab,1+np.flatnonzero(sz>120));rock=keep
rock=nd.binary_closing(rock,iterations=6);rock=nd.binary_fill_holes(rock)
np.savez_compressed(WORK+'mask.npz',rock=rock,dark=dark,lum=lum.astype('f4'))
o=np.uint8(np.clip(S,0,255));e=rock^nd.binary_erosion(rock);o[e]=(255,0,0)
Image.fromarray(o.transpose(1,0,2)[::-1]).save(WORK+'mask.jpg',quality=88)

# The wooded hill of Barcelona, church and mast on it stand where web/arena/barcelona.ts puts them.
import maquis
from maquis import *
SUNS=[sunward(128,36),sunward(277,15)]
MESH=[(190,34)]
top=cam(1.5,600);mast=cam(9.4,640)
def heights(x,z):
 g=lambda cx,cz,rx,rz,h,p=2.:h*np.exp(-np.hypot((x-cx)/rx,(z-cz)/rz)**p);n=ripple(x*.009+2,z*.009);q=ripple(x*.032,z*.032)
 return np.maximum.reduce([g(*top,150,120,128,1.6),g(mast[0],mast[1]-10,140,120,104,1.8),g(-420,-560,260,150,104),g(-250,-600,190,140,88),g(300,-760,210,140,74)])*(.8+.32*n)+13*(q-.5)-7-60*fade(450,330,np.hypot(x,z))
def main(name,shrink=1):return maquis.main(name,shrink,lambda:worn(heights,-800,620,-960,-250,[(*top,24),(*mast,16)]),(-64,52),(-.004,.262),592,(320,1060),.045,SUNS,6.)

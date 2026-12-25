"""python3 tools/assets/yard/mint.py public/stable/mint.glb
Three peppermints as they come from the tin, for the open hand. Metres.
+X the fingers, +Y up out of the palm, +Z the thumb."""
import os,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bench import lathe,shade,write
OUT=sys.argv[1]
def turn(axis,a):
    a=np.radians(a);k=np.asarray(axis,float);k=k/np.linalg.norm(k);K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
# Pressed and white, with a rim and a hollow in the middle.
n=64;prof=np.array([[0,.0036],[.0040,.0036],[.0062,.0037],[.0070,.0042],[.0088,.0042],[.0098,.0036],[.0103,.0024],[.0104,0],[.0103,-.0024],[.0098,-.0036],[.0088,-.0040],[0,-.0040]])
for c,a in (((0,.0045,-.013),(.10,.3)),((.018,.0050,.010),(-.06,1.1)),((-.016,.0048,.012),(.05,2.))):
    t=turn([1,0,0],np.degrees(a[0]))@turn([0,1,0],np.degrees(a[1]));lathe(prof,'mint',n,c,t,'peppermint',.2)
shade(['peppermint'],.02,32,False);write(OUT)

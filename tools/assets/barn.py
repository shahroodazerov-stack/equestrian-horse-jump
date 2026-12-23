"""python3 -I barn.py HDR OUT.webp
Encode the photographed barn that stands round the pair in the stable.

Source: Poly Haven "Hayloft" by Adrian Kubasa, CC0. The panorama keeps its
own orientation. Radiance is scaled so that the floor is a mid grey, then
stored as (c/(c+1))^(1/2.2) in eight bits, like the skies.
"""
import cv2,numpy as np,sys,os
src,out=sys.argv[1:3]
W,H=6144,3072
a=cv2.imread(src,cv2.IMREAD_UNCHANGED).astype(np.float32)
a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
a*=2.1
x=(a/(a+1))**(1/2.2)*255
x+=np.random.default_rng(3).random((H,W,1))-.5
cv2.imwrite(out,np.clip(np.round(x),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
print(os.path.getsize(out)//1024,'KB')

"""python3 -I tools/assets/yard/field.py lilienstein_4k.hdr public/stable/field.webp
The field behind the barn door, seen through the doorway.

Source: Poly Haven "Lilienstein" by Andreas Mischok, CC0. A meadow with a wood
and a low sun. Stored as (c/(c+1))^(1/2.2) in eight bits, like the barn. Only
the band that a doorway can show is kept: from 55 degrees below the horizon to
35 above it."""
import cv2,numpy as np,sys,os
src,out=sys.argv[1:3]
a=cv2.imread(src,cv2.IMREAD_UNCHANGED).astype(np.float32);H,W=a.shape[:2]
a=a[round(H*(90-35)/180):round(H*(90+55)/180)]*2.2
x=(a/(a+1))**(1/2.2)*255
x+=np.random.default_rng(3).random((*x.shape[:2],1))-.5
cv2.imwrite(out,np.clip(np.round(x),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
print(x.shape,os.path.getsize(out)//1024,'KB')

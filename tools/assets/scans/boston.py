#!/usr/bin/env python3
# Two fronds of a Boston fern on one cell of public/arena/greens.webp, side by side, each made straight and as wide as
# its half: web/arena/fence-plants.ts gives them their true width again.
#
#   python3 -I tools/assets/scans/boston.py DIFF ALPHA      then: node tools/assets/compress-sets.mjs arena/greens
#
# DIFF and ALPHA are fern_02_diff_2k.jpg and fern_02_alpha_2k.png of https://polyhaven.com/a/fern_02 (CC0).
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,str(Path(__file__).resolve().parent))
from paste import root,place,image,small,bleed,lin,srgb
# Box of each frond on the scan, as shares of its side: left, top, right, bottom.
fronds=[(.535,.022,.662,.478),(.715,.105,.842,.80)]
def main():
 colour=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)/255;H,W=colour.shape[:2]
 a=np.asarray(Image.open(sys.argv[2])).astype(np.float32);a=a/a.max();a=a if a.ndim==2 else a[...,0]
 path=root/'public/arena/greens.webp';sheet=np.asarray(Image.open(path).convert('RGBA')).astype(np.float32)/255
 X,Y,S=place('boston');cell=np.zeros((S,S,4),np.float32);half=S//2
 for k,(x0,y0,x1,y1) in enumerate(fronds):
  x0,x1,y0,y1=int(x0*W),int(x1*W),int(y0*H),int(y1*H);m=a[y0:y1,x0:x1].copy();c=colour[y0:y1,x0:x1]
  l,n=nd.label(nd.binary_closing(m>.5,iterations=2));m*=l==1+int(np.argmax(nd.sum(m>.5,l,range(1,n+1))))
  h,w=m.shape;xs=np.arange(w);full=m.sum(1);mid=np.where(full>2,(m*xs).sum(1)/np.maximum(full,1),np.nan);ys=np.arange(h);ok=~np.isnan(mid)
  # The rib as a smooth bow: the middle of the leaves to both sides.
  rib=np.polyval(np.polyfit(ys[ok],mid[ok],5),ys);R=int(np.nanpercentile(full,99)*.62)
  yy,xx=np.mgrid[0:h,-R:R];src=[yy,rib[:,None]+xx];M=nd.map_coordinates(m,src,order=1);C=np.stack([nd.map_coordinates(c[...,i],src,order=1) for i in range(3)],2)
  # Of the picture its light is taken: over the green lie rust-brown spots of the bare parts beside it.
  g=lin(C)@[.21,.72,.07];g=g/np.median(g[M>.5]);shade=nd.gaussian_filter(np.where(M>.5,g,1),h/14);g=np.clip(g/shade**.7,.35,1.9)
  green=lin(np.array([0x44,0x6a,0x34])/255.)/1.3;t=np.clip(1-ys/h,0,1)[:,None]
  young=np.clip((t-.72)/.28,0,1)[...,None]*[.55,.34,.10];rib_=np.exp(-(xx/(R*.035))**2)[...,None]*[.35,.12,.10]
  out=np.concatenate([srgb(np.clip(green*g[...,None]*(1+young+rib_),0,1)),M[...,None]],2).astype(np.float32)
  y,_=np.nonzero(M>.5);out=out[y.min():y.max()+1];cell[2:S-1,k*half+3:(k+1)*half-3]=small(image(out),(half-6,S-3))
 # Thin leaves must not fade in the smaller copies.
 cell[...,3]=np.clip(cell[...,3]*1.15,0,1);sheet[Y:Y+S,X:X+S]=bleed(cell);image(sheet).save(path,quality=92,method=5,exact=True)
if __name__=='__main__':main()

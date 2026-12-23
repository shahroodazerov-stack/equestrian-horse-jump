# The three surfaces of the interface: bridle leather, brushed brass and paper.
# Leather is lit from public/cloth/hide.webp (ambientCG, CC0), the other two are drawn.
#   python3 tools/interface/materials.py     from the root of the repository
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d
R,OUT='public/cloth/','web/interface/material/'
a=np.asarray(Image.open(R+'hide.webp').convert('RGB')).astype(np.float32)/255
nx,ny,h=(a[...,0]-.5)*2,(a[...,1]-.5)*2,a[...,2]
d=1+ (-nx*.75+ny*.75)*3.2 + (h-.5)*.7
d-=gaussian_filter(d,40,mode='wrap')-1
base=np.array([38,25,18],np.float32)          # havana, nearly black
spec=np.clip((-nx*.6+ny*.8)*2.4,0,1)[...,None]*np.array([46,34,26])
img=np.clip(base*np.clip(d,.35,2)[...,None]+spec,0,255).astype(np.uint8)
Image.fromarray(img).save(OUT+'hide.webp',quality=80)
rng=np.random.default_rng(4)
# brushed brass, tiles sideways
n=rng.normal(size=(64,512)).astype(np.float32)
n=gaussian_filter1d(n,26,axis=1,mode='wrap');n/=n.std()
b=np.array([201,163,88],np.float32)*(1+n[...,None]*.055)
Image.fromarray(np.clip(b,0,255).astype(np.uint8)).save(OUT+'brass.webp',quality=82)
# paper
p=rng.normal(size=(512,512)).astype(np.float32)
f=gaussian_filter(p,1.1,mode='wrap');f/=f.std();g=gaussian_filter(p,60,mode='wrap');g/=g.std()
pp=np.array([241,234,216],np.float32)*(1+f[...,None]*.008+g[...,None]*.006)
Image.fromarray(np.clip(pp,0,255).astype(np.uint8)).save(OUT+'paper.webp',quality=80)

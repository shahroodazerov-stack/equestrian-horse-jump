"""python3 -I detail.py SCANS OUT
Pack ambientCG leather and cloth scans (CC0) into tiling detail maps:
normal x, normal y, and in blue the local colour or height variation."""
import sys,os,numpy as np
from PIL import Image
src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
def load(a,k,n):
    p=f'{src}/{a}/{a}_1K-JPG_{k}.jpg';return np.asarray(Image.open(p).convert('RGB').resize((n,n),Image.LANCZOS)).astype(float)/255 if os.path.exists(p) else None
for name,a,n,third in (('leather','Leather026',512,'Roughness'),('hide','Leather030',512,'Roughness'),('wool','Fabric061',512,'Color'),('knit','Fabric062',512,'Displacement'),('twill','Fabric063',512,'Color'),('plush','Fabric019',512,'Displacement'),('linen','Fabric036',512,'Color')):
    nrm=load(a,'NormalGL',n);t=load(a,third,n).mean(2);t=(t-t.mean())/max(1e-3,3*t.std());o=np.dstack([nrm[...,:2],np.clip(.5+.5*t,0,1)]);v=nrm[...,:2]-.5;print(name,a,'relief',v.std(axis=(0,1)).round(3))
    Image.fromarray((o*255+.5).astype('u1')).save(f'{out}/{name}.webp',quality=92,method=6);print(os.path.getsize(f'{out}/{name}.webp')//1024,'KB')

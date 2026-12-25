"""python3 relief.py [OUT]
Takes the lines drawn by hand out of relief.webp: the even pleats before the shoulder, which two strangers called
curtains, cords on neck and belly, and most of the tree of veins on the cheek. What is finer than a finger is hair and
stays, and so do the lids, the nostril, the mouth and the horn. The folds and vessels of a living horse are in form.webp
(photo.py). maps.py made the picture out of the sculpt, which is not in the repository. A second run changes next to nothing."""
import os,sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
path=(sys.argv[1] if len(sys.argv)>1 else os.path.join(bound.HERE,'../../../public/horse'))+'/relief.webp'
old=np.asarray(Image.open(path).convert('RGB')).astype(float)[::-1]/255;q=bound.Texels(bound.load(),len(old));x,y,z=q.X.T
head=ease(1.00,1.06,x)*ease(1.36,1.44,y+.5*(x-1.2));near=lambda c,r:np.exp(-((x-c[0])/r)**4-((y-c[1])/r)**4)
keep=np.maximum.reduce([near((1.265,1.848),.050),near((1.425,1.515),.050),near((1.345,1.475),.062),ease(1.98,2.03,y)*ease(1.05,1.09,x),ease(-.07,-.04,z)*ease(1.30,1.36,x)])
off=np.where(head>.5,.70,1.)*(1-keep*head)*ease(.16,.30,y)
W=q.on.astype(float);blur=lambda v,r:gaussian_filter(np.where(q.on,v,0.),r)/np.maximum(gaussian_filter(W,r),1e-3)
O=np.zeros(q.on.shape);O[q.on]=off;v=[old[...,c]-.5 for c in (0,1)];v=[a-O*blur(a,2.6) for a in v]
# A cord is steeper than the hair beside it. It is drawn flat until it is no steeper.
steep=blur(np.hypot(*v),2.2);usual=blur(steep,26.);flat=1-O*np.clip(1-1.05*usual/np.maximum(steep,1e-4),0,.9);made=[.5+(a*flat)[q.on] for a in v]
im=q.image(*made,old[...,2][q.on]);Image.fromarray((im*255+.5).astype('u1')).save(path,quality=95,method=6);print('relief',os.path.getsize(path)//1024,'KB')

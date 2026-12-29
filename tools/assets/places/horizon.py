"""Draw a photographed sky down to the horizon where its maker painted out the hills.

A "pure sky" has the ground taken out by a filter that smears what is left, and along the old line of hills and trees it
leaves curls. Here the clean part of the photograph is drawn down over that strip: nothing is painted, clouds just above the
hills only become taller. `clean` says for places around the picture (0 to 1, from the sun) how far down it is clean, as a part of the lowest third.

    python3 horizon.py PLATE        (public/sky/PLATE.webp and its fine picture, once: both are overwritten)
"""
import cv2,numpy as np,sys,os
clean={67:('quarry_02',.06,[(0,.68),(.04,.67),(.10,.67),(.125,.76),(.15,.80),(.24,.81),(.28,.86),(.46,.86),(.51,.78),(.55,.66),(.58,.58),(.73,.58),(.76,.60),(.80,.70),(.82,.76),(.86,.80),(.90,.84),(.96,.84),(.985,.75)]),
 69:('golden_gate_hills',.20,[(0,.80),(.16,.80),(.17,.72),(.21,.72),(.25,.78),(.34,.83),(.48,.83),(.52,.79),(.57,.79),(.61,.83),(.76,.84),(.80,.80),(.84,.78),(.87,.79),(.98,.80)])}
n=int(sys.argv[1]);name,top,line=clean[n]
def drawn(path,rows,quality):
    a=cv2.imread(path);H,W,_=a.shape;h=round(H*rows);low=a[H-h:].astype(np.float32);x=np.array([p[0] for p in line]);y=np.array([p[1] for p in line])
    u=(np.arange(W)+.5)/W;B=np.interp(u,np.r_[x[-1]-1,x,x[0]+1],np.r_[y[-1],y,y[0]]);B=cv2.GaussianBlur(np.tile(B,3)[None],(0,0),W/160)[0,W:2*W]
    v=(np.arange(h)+.5)/h;t=np.clip((v-top)/(1-top),0,1)[:,None];s=(B-top)/(1-top)          # as it was at the top of the strip, and ever more drawn out below
    f=t*(1-(1-s)*t**.22);y_=np.where(v[:,None]<top,v[:,None],top+(1-top)*f)*h-.5
    m=cv2.remap(np.concatenate([low[:,-2:],low,low[:,:2]],1),np.tile(np.arange(W)+2,(h,1)).astype(np.float32),y_.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    a[H-h:]=np.clip(np.round(m+np.random.default_rng(2).random((h,W,1))-.5),0,255).astype(np.uint8);cv2.imwrite(path,a,[cv2.IMWRITE_WEBP_QUALITY,quality]);print(path,os.path.getsize(path)//1024,'KB')
drawn(f'public/sky/{n}.webp',33.75/90,92);drawn(f'public/sky/fine/{name}.webp',1.,92)

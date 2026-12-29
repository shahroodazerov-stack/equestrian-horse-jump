"""How much light a crown lets in, changed after it was grown: python3 relight.py SRC DST GAMMA GAIN EVEN names...

SRC is a folder that grow.py has filled, DST gets the light sheet of the pictures and the built tree again. What reaches a leaf
(T, 0 to 1) becomes T^GAMMA, as if the leaves took GAMMA times as much away, and the pictures are GAIN bright where it is 1.
EVEN is the value `even` the species was grown with. The cypresses of Rome: 1.55 2.7 1.75, but the light sheets of cypress4 to cypress6 1.2 2.25 1.75: from afar their hollows were too dark. The umbrella pines stand as they were grown."""
import sys,json,os
import numpy as np
from PIL import Image
S,D,G,K,E,*N=sys.argv[1:];G,K,E=float(G),float(K),float(E);os.makedirs(D+'/near',exist_ok=True);near=json.load(open(S+'/near/near.json'))
for n in N:
    L=(np.asarray(Image.open(f'{S}/{n}-light.webp').convert('RGB'),'f4')/255)**2;T=np.clip(L/E,0,1)**(1/1.15);s=np.clip(K*T**(G*1.15),0,1)
    Image.fromarray(np.clip(np.round(np.sqrt(s)*255),0,255).astype('u1')).save(f'{D}/{n}-light.webp',quality=80,method=4)
    b=near[n];raw=bytearray(open(f'{S}/near/{n}.bin','rb').read());at=b['at'];w,m=b['wood'],b['sprays']      # the blocks of near() in grow.py: light at the wood, at the foot and at the end of each spray
    for block,count,k in ((2,w,4),(3,w,1),(8,m,4),(9,m,1),(12,m,4),(13,m,1)):
        a=np.frombuffer(raw,'u1',count*4,at[block]).reshape(-1,4).copy();a[:,:k]=np.clip(np.round((a[:,:k]/255.)**G*255),0,255);raw[at[block]:at[block]+count*4]=a.tobytes()
    open(f'{D}/near/{n}.bin','wb').write(raw);print(n,m,'sprays')

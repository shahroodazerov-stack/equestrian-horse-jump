# The parts of bake.py by groups, sixteen bytes a corner, for pack.mjs.
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from where import WORK,SOURCES
import numpy as np,json
B=np.array
def join(q,i,lo,s,lod):
    z=np.load(WORK+f'pair{lod}-new.npz');v=z['v'];p=np.r_[q[:,:6].copy().view('<u2')*s+lo,v[:,:3]];lo=p.min(0);s=float((p.max(0)-lo).max())/65535;o=np.zeros((len(p),16),'u1');o[:len(q)]=q
    o[:,:6]=np.round((p-lo)/s).astype('<u2').view('u1').reshape(-1,6);n=len(q);o[n:,8:11]=np.round(v[:,3:6]*127).clip(-127,127).astype('i1').view('u1');o[n:,[6,7,12,13,14]]=np.round(np.clip(v[:,6:11],0,1)*255).astype('u1');return o,np.r_[i,(z['f']+n).astype('u4')],lo,s
if __name__=='__main__':
 for lod in (0,1):
    z=np.load(WORK+f'out{lod}.npz');V,N,F=z['V'],z['N'],z['F'];o=open(WORK+f'raw{lod}.bin','wb');head=[]
    groups=[[0,1],[2,5,6],[3,4]]
    part=z['part']
    for g in groups:
        f=F[np.isin(part,g)];u,i=np.unique(f,return_inverse=True);i=i.reshape(f.shape).astype('u4');v=V[u];p=np.stack([v[:,0],v[:,2],-v[:,1]],-1);n=N[u];n=np.stack([n[:,0],n[:,2],-n[:,1]],-1)
        lo=p.min(0);s=float((p.max(0)-lo).max())/65535
        # x right, y up, z towards the gate: the same hand as before, so the corners keep their order
        q=np.zeros((len(u),16),'u1');q[:,:6]=np.round((p-lo)/s).astype('<u2').view('u1').reshape(-1,6);q[:,8:11]=np.round(n*127).clip(-127,127).astype('i1').view('u1');b=lambda a:np.round(np.clip(a[u],0,1)*255).astype('u1')
        q[:,6]=b(z['v']);q[:,7]=b(z['ta']);q[:,12]=b(z['ao']);q[:,13]=b(z['s0']);q[:,14]=b(z['s1'])
        # The two bare domes have no joints: how high their cap begins, in quarters of a metre. 0 for all others.
        if g==[3,4]:own=np.zeros(len(V));own[np.unique(F[part==3])]=32*4;own[np.unique(F[part==4])]=24*4;q[:,15]=own[u].astype('u1')
        # The two round rocks (pair.py) go with the towers across the canyon: x, y, z, normal, share of the height, scree, sky, two suns.
        if g[0]==2:q,i,lo,s=join(q,i,lo,s,lod)
        head.append(dict(n=len(q),t=len(i),at=[round(float(a),3) for a in lo],s=s));o.write(q.tobytes());o.write(i.tobytes())
    json.dump(head,open(WORK+f'raw{lod}.json','w'));print(head)

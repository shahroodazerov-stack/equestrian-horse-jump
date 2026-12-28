# People at work, out of recordings of real ones: how somebody who sweeps or rakes moves hips, back, head, hands and feet. Of each recording the
# stretch that comes back best to where it began, so that it can go round for ever without a foot that slides at the seam.
#
#   python3 -I tools/assets/people/tasks.py FOLDER_WITH_FBX > web/people/crowd-tasks-data.ts
#
# The recordings and their licence are those of restless.py.
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from fbx6 import world
FPS=24;OUT=12
d=lambda a,b:(a*b).sum(-1)
def smooth(x,s):
    n=int(3*s)+1;g=np.exp(-.5*(np.arange(-n,n+1)/s)**2);g/=g.sum();return np.stack([np.convolve(np.pad(c,(n,n),'edge'),g,'valid') for c in x.T],1)
def read(path):
    _,_,_,W=world(path);T={k:v[1][0]/100 for k,v in W.items()};P={k:v[1][1:]/100 for k,v in W.items()};R={k:v[0] for k,v in W.items()};up=np.array([0,1.,0])
    hip=(P['lThigh']+P['rThigh'])/2;floor=np.percentile(np.minimum(P['lFoot'][:,1],P['rFoot'][:,1]),10);tall=((T['lThigh']+T['rThigh'])/2-(T['lFoot']+T['rFoot'])/2)[1]
    return P,T,R,hip,floor,tall
flat=lambda v:v*np.array([1,0,1.])
def channels(path,a,b):
    P,T,R,hip,floor,tall=read(path);s=slice(a,b);unit=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
    side=unit(flat(P['rThigh']-P['lThigh']))[s];right=unit(side.mean(0));ahead=np.cross([0,1.,0],right);o=flat(hip[s].mean(0))+np.array([0,floor,0])
    to=lambda v:np.stack([d(v-o,ahead),v[...,1]-o[1],d(v-o,right)],1)/tall
    yaw=lambda v:np.arctan2(d(v,ahead),d(v,right))                              # of what goes from left to right: turned to the right is more than nothing
    chest=P['neck'][s]-hip[s];rest=T['neck']-(T['lThigh']+T['rThigh'])/2
    h=side;f=np.cross(np.broadcast_to([0,1.,0],h.shape),h);sh=unit(flat(P['rShldr']-P['lShldr']))[s]
    lean=np.arctan2(d(chest,f),chest[:,1])-np.arctan2(rest[2],rest[1]);sway=np.arctan2(d(chest,h),chest[:,1])
    hy=-yaw(h);sy=np.unwrap(-yaw(sh))-hy
    def turned(k):
        rest_=R[k][0];q=R[k][1:][s];fwd=np.einsum('fij,j->fi',q,rest_.T@np.array([0,0,1.]));return np.arcsin(np.clip(fwd[:,1],-1,1)),np.arctan2(d(fwd,right),d(fwd,ahead))
    hp,hh=turned('head');C=[to(hip[s])-[0,((T['lThigh']+T['rThigh'])/2)[1]/tall-T['lFoot'][1]/tall,0]]
    C+=[np.stack([lean,sway,np.unwrap(sy),np.unwrap(hy),hp,np.unwrap(hh)],1)]
    for k in 'lr':C.append(to(.45*P[k+'Hand'][s]+.55*P[k+'Mid1'][s]))
    for k in 'lr':
        p,y=turned(k+'Foot');q=to(P[k+'Foot'][s]);C.append(np.concatenate([q,np.stack([np.unwrap(y),-p],1)],1))
    return np.concatenate(C,1),tall
# The seam: where two moments of the recording are alike, in place and in speed.
def loop(path,least,most,span):
    P,_,_,hip,_,_=read(path);X=np.concatenate([P[k] for k in ('lHand','rHand','lFoot','rFoot','neck')]+[hip],1);w=np.array([1]*6+[3]*6+[1]*3+[2]*3);V=np.gradient(X,axis=0)*FPS;best=(9e9,)
    for a in range(span[0],min(len(X),span[1])-least,2):
        for b in range(a+least,min(a+most,len(X),span[1]),2):
            m=np.sqrt((((X[a]-X[b])*w)**2).sum())+.25*np.sqrt((((V[a]-V[b])*w)**2).sum())
            if m<best[0]:best=(m,a,b)
    return best
def closed(path,a,b):
    # Half a second before the end it goes over into what came before the beginning.
    n=b-a;k=12;X,_=channels(path,a-k if a>=k else a,b);
    if a>=k:
        lead,X=X[:k],X[k:];e=np.linspace(0,1,k+2)[1:-1,None];e=e*e*(3-2*e);X=X.copy();X[-k:]=X[-k:]*(1-e)+lead*e
    X[:,:9]=smooth(np.concatenate([X[-9:],X,X[:9]]),1.2)[9:-9][:,:9];return X
# Which recording, and between which pictures to look.
TASKS={'rakes':[('14_15',(330,914))],'sweeps':[('14_16',(100,1150)),('13_24',(330,806))]}
if __name__=='__main__':
    import base64
    out=[];
    for task,l in TASKS.items():
        for f,span in l:
            p=f'{sys.argv[1]}/{f}.fbx';m,a,b=loop(p,7*FPS,15*FPS,span);X=closed(p,a,b);n=round(len(X)*OUT/FPS);t=np.arange(n)*len(X)/n;i=t.astype(int);u=(t-i)[:,None];X=X[i]*(1-u)+X[(i+1)%len(X)]*u
            out.append((task,f,X));print(task,f,'from',a,'to',b,'seam',round(m,3),'hands',X[:,9:15].min(0).round(2),X[:,9:15].max(0).round(2),'hip',X[:,:3].min(0).round(2),X[:,:3].max(0).round(2),'lean',X[:,3].min().round(2),X[:,3].max().round(2),file=sys.stderr)
    b=np.round(np.concatenate([X.ravel() for *_,X in out])*8192).astype('<i2')
    print('// Written by tools/assets/people/tasks.py, which says where it comes from. Of each: hips forward, up and to the right, back forward, to the side and\n// turned, hips turned, head up and turned, both hands, and of both feet the ankle, turned and tipped. Lengths in legs, everything 1/8192.')
    print(f"export const tasksRate={OUT},taskSignals={out[0][2].shape[1]},takes:[string,number][]=[{','.join(f'[{chr(39)}{t}{chr(39)},{len(X)}]' for t,_,X in out)}]");print(f"export const data='{base64.b64encode(b.tobytes()).decode()}'")

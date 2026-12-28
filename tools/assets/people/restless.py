# How people stand and sit while nothing happens, out of recordings of real ones: where the weight is, how the trunk leans, turns and
# tips, and what the head does. No bones and no poses, only these seven numbers over time, so they fit on any figure and any pose.
#
#   python3 -I tools/assets/people/restless.py FOLDER_WITH_FBX > web/people/crowd-recorded.ts
#
# The recordings: Carnegie Mellon University Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, made with funding from NSF EIA-0196217.
# Licence: "You may include this data in commercially-sold products, but you may not resell this data directly, even in converted form."
# Taken as FBX from archive.org/details/Huge_FBX_Mocap_Library, converted by B. Hahn and W. Dewaele.
# These files play at 24 pictures a second: the jumps in 13_11 to 13_42 then fall at 9.8 m/s2.
import os,sys,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from fbx6 import world
FPS,RATE=24,12
STAND=['137_28','137_19','137_41','137_37','137_23','137_03','137_39','141_20','141_27','143_23']
SIT=['13_02','13_03','13_04','13_05','13_06','14_27','14_28','14_29','14_30','14_31','14_32','143_18']
NAMES=['over','lean','sway','turn','yaw','pitch','tip']
def smooth(x,s):
    k=np.exp(-.5*(np.arange(-3*s,3*s+1)/s)**2);k/=k.sum();return np.stack([np.convolve(np.pad(c,3*s,'edge'),k,'valid') for c in x.T],1)
unit=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
def signals(path,sits):
    _,_,_,W=world(path);P={k:v[1][1:]/100 for k,v in W.items()};up=np.array([0,1.,0])
    side=unit((P['lThigh']-P['rThigh'])*[1,0,1]);side=unit(smooth(side,24));ahead=np.cross(side,up)
    hip,feet=(P['lThigh']+P['rThigh'])/2,(P['lFoot']+P['rFoot'])/2
    d=lambda a,b:(a*b).sum(-1)
    trunk=P['neck']-hip;own=unit((P['lShldr']-P['rShldr'])*[1,0,1]);skull=P['head']-P['neck'];eyes=unit(P['leftEye']-P['rightEye'])
    H=W['head'][0][1:];rest=W['head'][0][0];look=np.einsum('fij,j->fi',H,rest.T@np.array([0,0,1.]))          # ahead in the first pose, where he stands like a T
    s=lambda v:np.arctan2(d(v,ahead),d(v,side))
    yaw=np.arctan2(d(look,side),d(look,ahead));turn=np.arctan2(d(own,ahead),d(own,side))
    q=np.stack([d(hip-feet,side),np.arctan2(d(trunk,ahead),trunk[:,1]),np.arctan2(d(trunk,side),trunk[:,1]),-turn,yaw-turn,np.arcsin(np.clip(look[:,1],-1,1)),np.arcsin(np.clip(eyes[:,1],-1,1))],1)
    height=hip[:,1]/np.median(P['head'][:,1]-P['lFoot'][:,1]);still=lambda p:np.linalg.norm(np.gradient(smooth(p,2),axis=0),axis=1)*FPS
    calm=(still(P['lFoot'])<.12)&(still(P['rFoot'])<.12)&(np.abs(q[:,1])<.45)&(np.abs(q[:,2])<.3)
    seat=hip[:,1]-feet[:,1];tall=np.percentile(seat,97)
    calm&=(seat<.80*tall)&(still(hip)<.10) if sits else seat>.93*tall
    return q,calm
def windows(ok,least):
    out,a=[],None
    for i,v in enumerate(list(ok)+[False]):
        if v and a is None:a=i
        if not v and a is not None:
            if i-a>=least:out.append((a,i))
            a=None
    return out
def loop(folder,files,sits):
    parts=[]
    for f in files:
        q,ok=signals(f'{folder}/{f}.fbx',sits)
        for a,b in windows(ok,36):
            x=smooth(q[a:b],1);x=x[::FPS//RATE];x=x-np.median(x,0);parts.append(x);print(f,a,b,np.std(x,0).round(3),file=sys.stderr)
    # One after the other, each let go of while the next begins: half a second.
    n=6;all_=parts[0]
    for x in parts[1:]+[parts[0][:n]]:
        w=np.linspace(0,1,n+2)[1:-1,None];w=w*w*(3-2*w);all_=np.concatenate([all_[:-n],all_[-n:]*(1-w)+x[:n]*w,x[n:]])
    return all_[n:]
if __name__=='__main__':
    out=[]
    for name,files,sits in(('stands',STAND,False),('sits',SIT,True)):
        x=loop(sys.argv[1],files,sits);most=np.percentile(np.abs(x),99.5,axis=0);b=np.clip(np.round(x/most*127),-127,127).astype(np.int8)
        print(name,len(x)/RATE,'s, most',most.round(3),file=sys.stderr)
        out.append(f"export const {name}={{most:[{','.join(f'{m:.4f}'.lstrip('0') for m in most)}],data:'{base64.b64encode(b.tobytes()).decode()}'}}")
    print('// Written by tools/assets/people/restless.py, which says where it comes from. '+', '.join(NAMES)+f': {RATE} times a second, whole numbers, 127 is `most`.');print(f'export const rate={RATE},signals={len(NAMES)}');print('\n'.join(out))

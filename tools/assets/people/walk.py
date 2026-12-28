# How people walk, out of recordings of real ones: each walker as a handful of numbers, his joints through two steps as a mean and five waves.
# Left and right apart, because nobody walks evenly.
#
#   python3 -I tools/assets/people/walk.py FOLDER_WITH_FBX > web/people/crowd-walks.ts
#
# The recordings and their licence are those of restless.py.
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from fbx6 import world
FPS,WAVES=24,5
unit=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
d=lambda a,b:(a*b).sum(-1)
def base(u):return np.concatenate([np.ones((len(u),1))]+[np.stack([np.cos(k*u),np.sin(k*u)],1) for k in range(1,WAVES+1)],1)
def fit(path,long=False):
    _,_,_,W=world(path);T={k:v[1][0] for k,v in W.items()};P={k:v[1][1:]/100 for k,v in W.items()};up=np.array([0,1.,0]);hip=(P['lThigh']+P['rThigh'])/2;n=len(hip);best=None
    for a in range(0,n-40,4):
        for b in range(a+40,min(n,a+100)+1,6):
            way=(hip[b-1]-hip[a])*[1,0,1];far=np.linalg.norm(way);speed=far/(b-1-a)*FPS
            if not .8<speed<(2 if long else 1.75):continue
            ahead=way/far;side=np.cross(up,ahead);p={k:v[a:b] for k,v in P.items()};h=hip[a:b];t=np.arange(b-a)/FPS
            f=lambda v:np.arctan2(d(v,ahead),-v[:,1])                       # of what hangs: how far it is swung forward
            y=lambda v:np.arctan2(d(v,ahead),d(v,side))                      # of what goes from right to left: turned to the left is less
            C=[]
            for s in 'lr':
                # Against how he stands for the first picture, with straight knees.
                own=lambda a,b:np.arctan2(T[s+a][2]-T[s+b][2],T[s+b][1]-T[s+a][1])
                th,sh=f(p[s+'Shin']-p[s+'Thigh'])-own('Shin','Thigh'),f(p[s+'Foot']-p[s+'Shin'])-own('Foot','Shin');R,rest=W[s+'Foot'][0][1:][a:b],W[s+'Foot'][0][0]
                toe=np.einsum('fij,j->fi',R,rest.T@np.array([0,0,1.]));pitch=np.arcsin(np.clip(toe[:,1],-1,1))
                ar,fo=f(p[s+'ForeArm']-p[s+'Shldr']),f(p[s+'Hand']-p[s+'ForeArm']);C+=[th,th-sh,pitch,ar,np.unwrap(fo)-ar]
            line=np.polyfit(t,d(h,side),1);trunk=p['neck']-h
            C+=[-y(p['lThigh']-p['rThigh']),-y(p['lShldr']-p['rShldr']),np.arctan2(d(trunk,side),trunk[:,1]),d(h,side)-np.polyval(line,t),np.arctan2(d(trunk,ahead),trunk[:,1]),np.arcsin(np.clip((p['lThigh']-p['rThigh'])[:,1]/np.linalg.norm(p['lThigh']-p['rThigh'],axis=1),-1,1))]
            C=np.stack(C,1);apart=C[:,0]-C[:,5]
            for w in np.arange(.65,1.25,.01)*2*np.pi:                        # two steps a second, more or less
                if (b-a)/FPS*w<2*np.pi*1.5:continue
                B=base(w*t);X,*_=np.linalg.lstsq(B,C,rcond=None);r=C-B@X;miss=np.sqrt((r[:,:10]**2).mean())+.002*(100-(b-a))/10*.5
                if best is None or miss<best[0]:best=(miss,w,X,speed,(a,b),np.sqrt((r**2).mean(0)))
    miss,w,X,speed,ab,r=best;turn=np.arctan2(X[2,0]-X[2,5],X[1,0]-X[1,5])     # the left leg is ahead at the start
    for k in range(1,WAVES+1):
        c,s=X[2*k-1].copy(),X[2*k].copy();X[2*k-1]=c*np.cos(k*turn)+s*np.sin(k*turn);X[2*k]=s*np.cos(k*turn)-c*np.sin(k*turn)
    tall=np.median(P['head'][:,1]-np.minimum(P['lFoot'][:,1],P['rFoot'][:,1]))
    return dict(miss=miss,speed=speed,stride=speed*2*np.pi/w,ab=ab,X=X,r=r,tall=tall,leg=np.linalg.norm(P['lThigh']-P['lShin'],axis=1).mean()+np.linalg.norm(P['lShin']-P['lFoot'],axis=1).mean())
# The people of the stands: thigh, shin, and the sole under the ankle from the heel to the ball. How far the hips sink so that the lower foot
# is always on the ground, and how far he comes in two steps when that foot stays where it is.
L1,L2,HEEL,BALL,SOLE=.346,.392,-.05,.13,.075
def ground(X,n=360):
    u=np.linspace(0,2*np.pi,n,endpoint=False);Y=base(u)@X;P=[]
    for j in (0,5):
        th,kn,pi=Y[:,j],np.maximum(.02,Y[:,j+1]),Y[:,j+2];sh=th-kn;ax,ay=L1*np.sin(th)+L2*np.sin(sh),-L1*np.cos(th)-L2*np.cos(sh)
        P+=[(ax+x*np.cos(pi)+SOLE*np.sin(pi),ay+x*np.sin(pi)-SOLE*np.cos(pi)) for x in (HEEL,BALL)]
    P=np.array(P);low=P[:,1].argmin(0);i=np.arange(n);goes=-(P[low,0,(i+1)%n]-P[low,0,i])*n
    return u,-P[:,1].min(0)-(L1+L2+SOLE),np.median(goes)
# The recording says it to a centimetre or two, and our legs are not his. While a foot carries, it is put where it has to be, and the leg is
# bent anew to reach it. In the air it goes back to its own way.
def planted(X,far,n=360):
    X=X.copy()
    for turn in range(4):
        u=np.linspace(0,2*np.pi,n,endpoint=False);Y=base(u)@X;all_=[]
        for j in (0,5):
            th,kn,pi=Y[:,j],np.maximum(.02,Y[:,j+1]),Y[:,j+2];sh=th-kn;ax,ay=L1*np.sin(th)+L2*np.sin(sh),-L1*np.cos(th)-L2*np.cos(sh)
            all_.append((ax,ay,np.array([(ax+x*np.cos(pi)+SOLE*np.sin(pi),ay+x*np.sin(pi)-SOLE*np.cos(pi)) for x in (HEEL,BALL)])))
        least=np.minimum(all_[0][2][:,1].min(0),all_[1][2][:,1].min(0))
        for (ax,ay,P),j in zip(all_,(0,5)):
            low=P[:,1].argmin(0);i=np.arange(n);carries=P[low,1,i]<least+.004;go=P[low,0,(i+1)%n]-P[low,0,i]+far/n
            # The longest time that it carries, and not where the toes brush the ground on their way.
            runs=[];k=0;c=np.concatenate([carries]*3)
            while k<3*n:
                if c[k]:
                    e=k
                    while e<3*n and c[e:e+6].any():e+=1
                    runs.append((e-k,k));k=e
                k+=1
            m,a=max(q for q in runs if q[1]>=n//2);m=min(m,int(.72*n));o=(a+i)%n
            off=np.zeros(n);own=-np.concatenate([[0],np.cumsum(go[o[:m-1]])]);own-=own.mean();off[o[:m]]=own;w=np.linspace(0,1,n-m+2)[1:-1];w=w*w*(3-2*w);off[o[m:]]=own[-1]*(1-w)+own[0]*w
            x=ax+off
            # A foot in the air clears the ground by two fingers.
            want=np.zeros(n);v=np.sin(np.linspace(0,np.pi,n-m+2)[1:-1])**.5*.030;want[o[m:]]=np.maximum(0,least[o[m:]]+v-P[:,1].min(0)[o[m:]]);g=np.exp(-.5*(np.arange(-15,16)/6)**2);g/=g.sum()
            lift=np.convolve(np.concatenate([want[-15:],want,want[:15]]),g,'valid')*1.25;y=ay+lift*np.where(np.isin(i,o[:m]),0,1);r=np.minimum(np.hypot(x,y),(L1+L2)*.9995);k=np.pi-np.arccos(np.clip((L1*L1+L2*L2-r*r)/(2*L1*L2),-1,1));t=np.arctan2(x,-y)+np.arctan2(L2*np.sin(k),L1+L2*np.cos(k))
            C,*_=np.linalg.lstsq(base(u),np.stack([t,k],1),rcond=None);X[:,j:j+2]=C
    return X
WALKERS=['02_01','06_01','07_01','07_02','08_02','08_04','12_01','15_01','137_26']
# Two who take strides as long as they can. So does a rider who counts out a distance: four steps to one of the horse, .915 m each, which is this
# far for the legs above.
# Asked for the longest strides they have, both sink deep into the knees and throw their arms about, which nobody does between two fences. So they are
# taken together with an ordinary walker of the longest step.
COUNTING,COUNTED=['08_05','08_07'],1.72
if __name__=='__main__':
    import base64
    from multiprocessing import Pool
    from functools import partial
    out,far,plain=[],[],None
    for f,q in zip(WALKERS+COUNTING,Pool(3).starmap(fit,[(f'{sys.argv[1]}/{f}.fbx',f in COUNTING) for f in WALKERS+COUNTING],1)):
        X=q['X'][:,:13].copy();steps=COUNTED if f in COUNTING else ground(X)[2]
        plain=X if f=='08_02' else plain
        if f in COUNTING:
            w=.30 if f==COUNTING[0] else .22;X=(1-w)*plain+w*X;X[1:,[3,4,8,9]]*=.8
        X=planted(X,steps);u,sinks,_=ground(X);X[0,3]=X[0,8]=0;X[0,4]=X[0,9]=.22;X[0,10]=X[0,11]=X[0,12]=0      # the arms hang as the card has them, whose knees are not quite straight
        S,*_=np.linalg.lstsq(base(u),sinks,rcond=None);S[0]-=.009;out.append(np.concatenate([X,S[:,None]],1).T);far.append(steps)
        print(f,'recorded',round(q['stride']*(L1+L2)/q['leg'],2),'from the foot on the ground',round(steps,2),'sinks',sinks.min().round(3),sinks.max().round(3),file=sys.stderr)
    b=np.round(np.array(out)*8192).astype('<i2');print(np.abs(b).max(),file=sys.stderr)
    print('// Written by tools/assets/people/walk.py, which says where it comes from. Of each walker: thigh, knee, foot, upper arm and elbow on the left and\n// on the right, hips and shoulders turned to the left, the trunk tipped to the left, how far the hips sink. Each a mean and five waves, 1/8192.')
    print(f"export const waves={WAVES},joints={b.shape[1]},usual={len(WALKERS)},far=[{','.join(f'{v:.3f}' for v in far)}]");print(f"export const data='{base64.b64encode(b.tobytes()).decode()}'")

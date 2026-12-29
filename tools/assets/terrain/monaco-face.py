# Monaco's hills after panorama.py: the survey ends where the first houses hide the ground, and below that edge every column of the picture was one stretched dot.
# Here the ground goes on with pieces of the real slope, and the Tete de Chien gets the face it has on the photographs of the show (0058): buttresses, cracks,
# hanging streaks, scrub on the ledges, pale outcrops down the slope. All of it is drawn from noise; no photograph goes in.
#
#   python3 tools/assets/terrain/monaco-face.py SURVEY OUT        SURVEY.webp and SURVEY-form.webp in, OUT.webp and OUT-form.webp out
from PIL import Image
import numpy as np,os,sys
from scipy.ndimage import gaussian_filter,gaussian_filter1d,uniform_filter,map_coordinates
survey,out_name=sys.argv[1:3]
im=Image.open(survey+'.webp').convert('RGBA');A=np.array(im);al=A[...,3].copy();a=A[...,:3].astype(np.float32);H,W,_=a.shape;h=H//2
edges=[];rng=np.random.default_rng(6);out=a.copy();xs=np.arange(W)
for half in (0,1):
    s=a[half*h:(half+1)*h];o=out[half*h:(half+1)*h];q=al[half*h:(half+1)*h]>128
    diff=np.abs(np.diff(s,axis=0)).sum(2);diff=np.vstack([diff,diff[-1:]])*q
    live=(uniform_filter((diff>6).astype(np.float32),(11,25))>.3)&q
    top=np.where(q.any(0),q.argmax(0),h);b=np.zeros(W);ok=np.zeros(W,bool)
    for x in range(W):
        if top[x]>=h:continue
        l=np.nonzero(live[:,x])[0]
        # The survey's own ground runs down from the ridge; the first long gap in it is its lower edge.
        l=l[l>=top[x]]
        if len(l)<6:b[x]=top[x]+3;ok[x]=1;continue
        g=np.nonzero(np.diff(l)>14)[0];b[x]=l[-1] if half or not len(g) or g[-1]<len(l)-9 else l[g[-1]];ok[x]=1
    if not ok.any():continue
    bi=np.interp(xs,xs[ok],b[ok]);low=np.array([bi[max(0,x-20):x+21].min() for x in xs]);bi=gaussian_filter1d(low,10)-5
    edges.append(bi.copy());yy=np.arange(h)[:,None];need=(yy>bi[None])&q
    # a bank of real slope: windows that lie wholly in the survey's ground
    ch,cw=26,64;good=(live&(yy<bi[None]-3)&(yy>top[None]+5)).astype(np.float32)
    lum=s.mean(2);good[(lum>112)|(lum<34)]=0
    full=uniform_filter(good,(2*ch,2*cw))>.93
    ys_,xs_=np.nonzero(full);
    acc=np.zeros_like(s);wt=np.zeros((h,W,1),np.float32)
    ky=np.arange(-ch,ch)[:,None];kx=np.arange(-cw,cw)[None]
    for j,cy in enumerate(range(0,h+ch,ch)):
        for cx in range((j%2)*cw//2,W+cw,cw):
            jy,jx=cy+rng.integers(-7,8),cx+rng.integers(-18,19)
            y0,x0=jy-ch,jx-cw;y1,x1=max(0,y0),max(0,x0);y2,x2=min(h,y0+2*ch),min(W,x0+2*cw)
            if y2<=y1 or x2<=x1 or not need[y1:y2,x1:x2].any():continue
            # from the slope nearby, so that light and tint go on
            for t in range(40):
                k=rng.integers(len(ys_))
                if abs(xs_[k]-jx)<900 or t>30:break
            sy,sx=ys_[k],xs_[k]
            wob=(gaussian_filter(rng.standard_normal((2*ch,2*cw)),5)*9)
            r=np.sqrt((ky/ch)**2+(kx/cw)**2)+wob*.35
            w=np.clip(1.05-r,0,1)**3*rng.uniform(.6,1.4)
            px=s[np.clip(sy+ky,0,h-1),np.clip(sx+kx*(1 if rng.random()<.5 else -1),0,W-1)]
            sl=(slice(y1-y0,y2-y0),slice(x1-x0,x2-x0));acc[y1:y2,x1:x2]+=px[sl]*w[sl][...,None];wt[y1:y2,x1:x2]+=w[sl][...,None]
    fill=acc/np.maximum(wt,1e-4)
    # keep the broad light of the slope above
    broad=np.array([s[int(max(top[x]+2,bi[x]-40)):int(max(bi[x],top[x]+4)),x].mean(0) if ok[x] else [80,88,64] for x in xs]);broad=gaussian_filter1d(broad,120,axis=0)
    m=fill[need].mean(0);fill=fill*(1+.55*((broad.mean(1)/m.mean())-1))[None,:,None]
    e=np.clip((yy-bi[None])/7,0,1)[...,None]*((wt>1e-4)&q[...,None])
    o[:]=s*(1-e)+fill*e
r=np.dstack([np.clip(out,0,255).astype(np.uint8),al])


F=Image.open(survey+'-form.webp').convert('RGB');f=np.array(F).astype(np.float32);FH,FW,_=f.shape;fh=FH//2;g=f.copy()
for half in (0,1):
    s=f[half*fh:(half+1)*fh];bi=np.interp(np.arange(FW)*W/FW,np.arange(W),edges[half])*fh/h;yy=np.arange(fh)[:,None]
    # what the last real rows say, spread along the slope: no column stands out of its neighbours
    row=np.array([s[int(np.clip(bi[x]-9,0,fh-1)):int(np.clip(bi[x]-1,1,fh)),x].mean(0) if bi[x]>2 else [128,128,0] for x in range(FW)]);row=gaussian_filter1d(row,26,axis=0)
    e=np.clip((yy-bi[None]+3)/6,0,1)[...,None]
    qq=np.array(Image.fromarray(al[half*h:(half+1)*h]).resize((FW,fh)))>128
    e=e*qq[...,None];g[half*fh:(half+1)*fh]=s*(1-e)+row[None]*e
Image.fromarray(np.clip(g,0,255).astype(np.uint8)).save(out_name+'-form.webp',quality=82,method=6);

# ---------------------------------------------------------------- the face
im=Image.fromarray(r,'RGBA');A=np.array(im);al=A[...,3].copy();a=A[...,:3].astype(np.float32);H,W,_=a.shape;h=H//2
rng=np.random.default_rng(58)
def noise(sy,sx,shape=(h,W)):
    n=gaussian_filter(rng.standard_normal(shape),(sy,sx),mode=('reflect','wrap'));return n/n.std()
def ss(a_,b,x):t=np.clip((x-a_)/(b-a_),0,1);return t*t*(3-2*t)
F=np.clip(g,0,255).astype(np.float32);FH,FW,_=F.shape;fh=FH//2;dist=np.array(Image.fromarray(F[...,2].astype(np.uint8)).resize((W,H),Image.BILINEAR)).astype(np.float32)/255
far=200*500**dist
for half in (0,1):
    s=a[half*h:(half+1)*h];q=al[half*h:(half+1)*h]>128;d=far[half*h:(half+1)*h];lum=s.mean(2)
    top=np.where(q.any(0),q.argmax(0),h);yy=np.arange(h)[:,None]*1.;xx=np.arange(W)[None]*1.
    under=yy-top[None]
    cliff=np.zeros((h,W),bool)
    if half==1:
        px_=[3150,3158,3260,3345,3425,3480,3530,3650,3725,3785,3806];py_=[0,214,197,187,195,152,123,109,111,86,40]
        low=np.interp(np.arange(W),px_,py_,left=0,right=0)+3*gaussian_filter(rng.standard_normal(W),5)*3;cliff=(yy<low[None])&q&(xx>3150)&(xx<3806)
    c_=gaussian_filter(cliff.astype(np.float32),1.2)
    # one relief for both: buttresses, cracks, ledges
    but=noise(34,13);crack=noise(13,1.5);fine=noise(4,.9);led=noise(1.3,17);led2=noise(.8,7);tilt=(xx*.16)%h
    led=map_coordinates(led,[((yy+tilt)%h).repeat(1,0) if False else np.broadcast_to((yy+tilt)%h,(h,W)),np.broadcast_to(xx,(h,W))],order=1,mode='wrap')
    grain=noise(.8,.8)
    # every line of it is bent: read the noise through another noise
    wy=yy+5*noise(9,14);wx=xx+2.6*noise(7,9);R=lambda n:map_coordinates(n,[np.clip(wy,0,h-1),wx%W],order=1,mode='wrap')
    crack=R(noise(20,1.05));hair=R(noise(9,.75));big=R(noise(46,17));mid=R(noise(15,5));blot=noise(7,11)
    lit=.80+.15*big+.11*mid+.055*hair+.05*grain+.05*fine
    # a buttress has a side that looks at the harbour and one that does not
    lit-=.26*ss(.35,1.5,np.gradient(gaussian_filter(big,2),axis=1)*22)
    lit-=.40*ss(1.75,2.5,crack)*(.5+.5*ss(-.3,.8,blot))
    # Beds: the upper one leans back and is overgrown, below it an overhang throws a line of shade, and lower down two more that break off.
    for at_,wide,deep,gap in ((13,1.9,.40,-.9),(31,1.5,.36,-.1),(58,1.3,.30,.35),(84,1.4,.26,.3)):
        l=under-at_*(.8+.10*noise(60,60)[:1]*0+.16*gaussian_filter(rng.standard_normal(W),42)[None]*6)-2.6*gaussian_filter(rng.standard_normal(W),7)[None]*4-1.2*fine
        lit-=deep*np.exp(-(l/wide)**2)*ss(gap,gap+.5,blot+.5*mid);lit+=.12*np.exp(-((l+3.2)/2.2)**2)*ss(gap,gap+.5,blot)
    warm=ss(.4,1.7,.8*R(noise(24,8))+.45*big)*ss(18,50,under)
    streak=ss(1.2,2.2,R(noise(34,1.5)))*ss(26,40,under);lit*=1-.26*streak
    rock=np.stack([180+15*warm,177+1*warm,176-20*warm],2)*np.clip(lit,.20,1.18)[...,None]
    bush=np.stack([46+0*lum,56+0*lum,40+0*lum],2)*(.70+.30*np.clip(.5+.5*noise(1.1,1.3),0,1.6))[...,None]
    grow=np.clip(ss(.8,1.7,R(noise(2.0,7))+.5*blot+.5*grain+.3*fine)*ss(40,8,under)+ss(1.25,2.0,R(noise(2.0,3.6))+.35*blot+.5*grain)*.9+ss(8,2,under+2.6*noise(1.5,5))*.85,0,1)*(.72+.28*ss(-.6,.6,noise(9,30)))
    face=rock*(1-grow[...,None])+bush*grow[...,None]
    # the slope: outcrops in bands that run down to the left, thinner towards the town
    dx=(yy*1.9)%W;X=np.broadcast_to((xx+yy*2.3)%W,(h,W));Y=np.broadcast_to(yy,(h,W))
    band=noise(5,26);band=map_coordinates(band,[Y,X],order=1,mode='wrap');band2=map_coordinates(noise(2.2,9),[Y,X],order=1,mode='wrap');patch=noise(24,80)
    out_=ss(.34,.86,.72*band+.52*band2+.42*patch+.16*grain)*ss(700,1000,d)*q
    depth=np.clip(under/130,0,1);out_*=(1-.55*depth)
    if half==1:out_*=np.clip(.30+.9*np.exp(-((xx-3350)/620)**2),0,1)
    else:out_*=.42
    stone=np.stack([170+0*lum,167+0*lum,163+0*lum],2)*np.clip(.74+.10*mid+.16*fine+.12*grain-.34*ss(.6,1.5,-band2),.22,1.15)[...,None]
    # the wood itself: more light and shade in it than the satellite sees
    mott=np.clip(1+.16*noise(1.4,2.2)+.12*noise(4,9)-.22*ss(.7,1.6,noise(2.5,5)),.45,1.45);sd=ss(600,900,d)*q
    s2=s*(1+(mott-1)*sd)[...,None]*(1-.20*sd)[...,None]
    s2=s2*(1-out_[...,None]*.92)+stone*out_[...,None]*.92
    c3=c_[...,None]*(q[...,None]);s2=s2*(1-c3)+face*c3
    a[half*h:(half+1)*h]=s2
r=np.dstack([np.clip(a,0,255).astype(np.uint8),al]);n=Image.fromarray(r,'RGBA');n.save(out_name+'.webp',quality=78,method=6,alpha_quality=80);print(out_name,os.path.getsize(out_name+'.webp'),os.path.getsize(out_name+'-form.webp'))

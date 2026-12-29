"""Encode the photographed skies used at each venue.

Source: Poly Haven "pure sky" panoramas, CC0. python3 skies.py SRC_DIR public/sky
Each plate is the upper hemisphere of an equirectangular panorama with the sun
turned to the first column. The solar disc is removed because the game supplies
it as a separate shadowed light. Radiance is scaled so the plate delivers unit
irradiance on level ground, then stored as (c/(c+1))^(1/2.2) in eight bits.
"""
import cv2,numpy as np,sys,json,os
src,out=sys.argv[1:3]
plates={0:'pizzo_pernice',1:'kloofendal_48d_partly_cloudy',2:'rustig_koppie',3:'kloofendal_overcast',4:'table_mountain_1',
 5:'sunflowers',6:'kloofendal_43d_clear',7:'qwantani_dusk_2',9:'evening_road_01',10:'kloofendal_38d_partly_cloudy',11:'qwantani_night',12:'kloofendal_48d_partly_cloudy'}
W,H=4096,1024
# The later ones have their names in content/skies.json, a minus is a mirrored one: skies.py SRC_DIR public/sky 41
if len(sys.argv)>3:
    later=json.load(open('content/skies.json'));plates={int(i):later[i]['name'] for i in sys.argv[3:]}
info={}
for i,name in plates.items():
    if i==42: # 29 again. Round its low sun the sensor saw pure yellow, film goes over peach into white: give it back the blue it lost
        x=(cv2.imread(f'{out}/29.webp')[:,:,::-1]/255.)**2.2;c=x/(1-np.minimum(x,.9975));g=c[:,:,1]
        peach=(c@np.array([.2126,.7152,.0722]))[...,None]/.814*np.array([1,.78,.60]);k=np.clip((1.02*g-c[:,:,2])/np.maximum(g,1e-6)/.30-.25,0,1)
        c+=(peach-c)*cv2.GaussianBlur(k,(0,0),9)[...,None];rng=np.random.default_rng(i);x=(c/(c+1))**(1/2.2)*255+rng.random((H,W,1))-.5
        cv2.imwrite(f'{out}/42.webp',np.clip(np.round(x),0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]);continue
    a=cv2.imread(f'{src}/{name.lstrip("-")}_puresky.hdr',cv2.IMREAD_UNCHANGED)[:,::-1 if name[0]=='-' else 1,::-1].astype(np.float64)
    h,w,_=a.shape
    L=a@np.array([.2126,.7152,.0722])
    el=np.pi/2-(np.arange(h)+.5)/h*np.pi
    k=np.unravel_index(np.argmax(cv2.GaussianBlur(L,(0,0),3)),L.shape)
    if i==11:k=(int(h*.3),int(w*.6)) # the brightest patch at night is a town
    a=np.roll(a,-k[1],1);L=np.roll(L,-k[1],1)
    a,L=a[:h//2],L[:h//2];el=el[:h//2]
    sun=el[k[0]] if k[0]<h//2 else .3
    az=(np.arange(w)+.5)/w*2*np.pi
    c=np.sin(el)[:,None]*np.sin(sun)+np.cos(el)[:,None]*np.cos(sun)*np.cos(az)
    d=np.degrees(np.arccos(np.clip(c,-1,1)))
    # Roll the aureole off to the brightness of the sky a few degrees out.
    ring=np.median(L[(d>6)&(d<9)]) if i!=11 else 1e9
    limit=ring*(1+2.2*np.exp(-(d/4.5)**2))
    s=np.minimum(1,limit/np.maximum(L,1e-6))
    near=np.clip((14-d)/6,0,1);s=1+(s-1)*near
    # Outside the aureole only tame isolated spikes such as star flares.
    a*=s[...,None];L=a@np.array([.2126,.7152,.0722])
    if i==11: # stars stay, the glow of the town goes
        soft=cv2.GaussianBlur(a,(0,0),60);lift=soft@np.array([.2126,.7152,.0722])
        a*=(np.percentile(lift,20)/np.maximum(lift,1e-6))[...,None].clip(0,1)**.85
    dw=(np.pi/h)*(2*np.pi/w)*np.cos(el)
    E=((a@np.array([.2126,.7152,.0722]))*(np.sin(el)*dw)[:,None]).sum()
    a/=E
    a=cv2.resize(a.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)
    if i==62: # an evening over the Riviera is lilac: in the photographs of the show 168, 148, 190. The sensor in Belfast saw the same sky half as deep
        g=(a@np.array([.2126,.7152,.0722]))[...,None];warm=np.clip((a[:,:,:1]/np.maximum(a[:,:,2:],1e-6)-1.05)/.5,0,1)
        a=np.maximum(g+(a-g)*(1.85-.55*warm),g*.25)*(np.array([1.06,.94,1.09])*(1-warm)+np.array([1.03,.96,1.0])*warm)
    x=(a/(a+1))**(1/2.2)*255
    rng=np.random.default_rng(i);x+=rng.random((H,W,1))-.5
    x=np.clip(np.round(x),0,255).astype(np.uint8)
    cv2.imwrite(f'{out}/{i}.webp',x[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,90])
    rgb=(a*(np.sin(np.pi/2-(np.arange(H)+.5)/H*np.pi/2)*(np.pi/2/H)*(2*np.pi/W)*np.cos(np.pi/2-(np.arange(H)+.5)/H*np.pi/2))[:,None,None]).sum((0,1))
    info[i]=dict(name=name,elevation=round(float(np.degrees(sun)),1),irradiance=[round(float(v),3) for v in rgb])
    print(i,name,info[i],os.path.getsize(f'{out}/{i}.webp')//1024,'KB')

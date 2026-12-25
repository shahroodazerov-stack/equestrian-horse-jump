"""python3 photo-head.py BODY [OUT-DIR]     writes web/horse/head-mean.ts, and with OUT-DIR pictures of every step
The head out of photographs of living horses: its proportions, and the skin of its face.

The sculpt was a small pinched muzzle under a broad flat forehead, and no eye could say by how much. So every photograph
of PH has some twenty places marked (corners of eye and mouth, nostril, crest of the cheek) and the outline drawn beside
the background. solve() finds for all of them at once the lens, the turn of the head and ONE bend of our head, by least
squares: what is left in it is what our head has wrong against the mean of eleven horses. lattice() writes it down for
web/horse/build.ts, which bends every body by it.

With lens and turn known a photograph can also be looked at from the skin. Face() bends our head once more until it lies on
that one horse, and asks for each place of the skin which point of the picture shows it: form and light of the living face
(veins, crest, creases of the nostril, folds over the eye), for muscle.py, and the grain of its colour for pigment.py.
The photographs are not in git (sources.md beside them says who took them)."""
import base64,os,sys,numpy as np
from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import spline_filter,gaussian_filter,map_coordinates,distance_transform_edt
from PIL import Image,ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
SKINS_='/mnt/project-files/horse/skins/photos'
def SKINS(n):
    f=f'{os.environ.get("SKINS",SKINS_)}/{n}.jpg';return f if os.path.exists(f) else f'{SKINS_}/{n}.jpg'
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
C0=np.array([1.26,1.75,0.])
# The places on our own head, ahead and up as seen from the side, and how much each of them is to be trusted.
MAP=dict(eyeF=(1.2915,1.838),eyeB=(1.2390,1.853),nosT=(1.4200,1.5540),nosB=(1.3905,1.515),nosL=(1.4100,1.4790),nosF=(1.4400,1.5360),mouthC=(1.3040,1.522),lipU=(1.387,1.437,0),crest=(1.293,1.668),earO=(1.142,2.034))
W0=dict(eyeF=1.2,eyeB=1.,nosT=1.,nosB=.45,nosL=.7,nosF=.04,mouthC=.7,lipU=.8,crest=.12,earO=.4)
# side: which half is seen for a name without a mark; f: length of the lens over the long side, how sure (log); yaw: + shows his right side (z>0)
PH={
'chestnut-face-close':dict(f=(5,.7),yaw=22,pitch=35,side='R',pts=dict(eyeF_L=(998,878),nosT=(692,1630),nosB=(638,1710),nosL=(700,1850),nosF=(738,1655),mouthC=(532,1690),lipU=(800,1985),crest=(405,1215),nosT_L=(995,1650)),
  out=[[(1035,680),(1055,740),(1050,790)],[(985,900),(968,1000),(952,1100),(938,1200),(930,1300),(936,1400),(955,1500),(985,1570),(1005,1640),(1000,1720),(970,1800),(935,1880),(900,1960)],[(850,2012),(760,2022),(680,2005),(620,1980),(585,1890),(550,1790)],[(520,1670),(500,1640),(430,1550),(380,1480),(310,1430),(250,1390)]]),
'white-face-front':dict(f=(3,.7),yaw=-8,pitch=30,side='L',pts=dict(eyeF_R=(318,965),eyeB_R=(262,898),eyeF=(757,965),eyeB=(846,885),nosT_R=(400,1592),nosL_R=(438,1738),nosT=(690,1590),nosB=(722,1640),nosL=(700,1725),lipU=(556,1826),crest=(745,1245)),
  out=[[(290,740),(272,830),(262,880)],[(312,1000),(325,1060),(335,1120),(350,1180),(378,1240),(385,1300),(395,1400),(402,1440),(430,1480),(425,1530),(400,1575),(383,1640),(395,1690),(430,1745),(460,1780),(490,1820),(520,1840)],[(872,1180),(860,1240),(845,1280),(815,1315)],[(795,1360),(775,1420),(755,1480),(745,1520),(752,1590),(755,1630),(735,1700),(705,1760),(690,1800)]]),
'palomino-face':dict(f=(.78,.15),yaw=35,pitch=20,side='R',pts=dict(eyeF=(450,845),eyeB=(348,810),nosT=(745,1508),nosB=(663,1580),nosL=(800,1700),nosF=(800,1535),crest=(510,1180),earO=(325,545)),
  out=[[(840,740),(845,780),(820,850),(822,950),(835,1030),(860,1090),(900,1170),(930,1250),(960,1300),(1000,1360),(1040,1430),(1048,1500),(1040,1570),(1010,1650),(985,1720)],[(312,900),(315,1000),(322,1100),(350,1200),(390,1260)],[(500,1280),(540,1360),(590,1450),(615,1550),(640,1620),(680,1700)]]),
'bay-face-blaze':dict(f=(.78,.15),yaw=-28,pitch=35,side='L',pts=dict(eyeF=(925,935),eyeB=(1012,852),nosT=(735,1550),nosB=(757,1590),nosL=(705,1655),nosF=(700,1580),crest=(870,1190),earO=(1055,545)),
  out=[[(600,700),(572,750),(558,800),(565,840),(585,880),(600,950),(606,1050),(617,1130)],[(610,1200),(597,1300),(570,1400),(545,1440),(530,1475),(535,1530),(560,1590),(600,1630),(650,1665)],[(1057,800),(1058,900),(1050,1000),(1030,1080),(1000,1140),(950,1170)],[(920,1220),(880,1300),(840,1380),(822,1460),(815,1540),(795,1610)]]),
'dun-face':dict(f=(.75,.15),yaw=-45,pitch=15,side='L',pts=dict(eyeF=(755,835),eyeB=(908,752),nosT=(330,1485),nosB=(405,1560),nosL=(330,1655),nosF=(268,1550),mouthC=(570,1482)),
  out=[[(455,660),(447,700),(455,750),(462,800)],[(450,870),(410,950),(370,1030),(310,1120),(270,1200),(220,1280),(170,1350),(158,1420),(165,1480),(200,1560),(240,1630),(290,1690),(340,1705)],[(1075,750),(1055,900),(1035,1000),(1000,1120),(970,1200)],[(740,1240),(650,1350),(600,1420),(565,1500)],[(520,1580),(480,1650),(440,1695)]]),
'bay-face-bridle':dict(f=(.78,.2),yaw=70,pitch=22,side='R',pts=dict(eyeF=(942,884),eyeB=(800,842),nosT=(1150,1605),nosB=(1105,1632),crest=(835,1195)),
  out=[[(1155,250),(1185,350),(1200,450)],[(1220,660),(1215,720),(1225,800),(1235,900),(1245,1000),(1258,1060)],[(1280,1250),(1282,1350),(1270,1450),(1245,1550),(1210,1620),(1180,1650),(1120,1690),(1060,1695)],[(268,750),(290,870),(330,950),(400,1040),(480,1100),(560,1135),(640,1210)]]),
'bay-head-close':dict(f=(5,.7),yaw=65,pitch=7,side='R',pts=dict(eyeF=(957,641),eyeB=(878,603),nosT=(1180,1020),nosB=(1137,1068),nosL=(1195,1130),nosF=(1212,1055),mouthC=(1045,1115),lipU=(1175,1225)),
  out=[[(1195,830),(1230,900),(1262,960),(1290,1000),(1302,1050),(1290,1100),(1270,1160),(1240,1200),(1200,1215)],[(1180,1240),(1130,1262),(1090,1250),(1065,1200),(1050,1160)],[(640,850),(680,920),(740,970),(790,990),(850,1030)]]),
'dark-grey-head-door':dict(f=(2.5,.7),yaw=75,pitch=-10,side='R',pts=dict(eyeF=(650,785),eyeB=(545,757),nosT=(1085,1165),nosB=(1060,1210),nosL=(1112,1278),nosF=(1112,1190),mouthC=(895,1255),lipU=(1100,1395),crest=(700,1035)),
  out=[[(700,710),(750,760),(800,800),(900,900),(1000,1000),(1050,1060),(1100,1130),(1130,1200),(1145,1280),(1150,1340),(1130,1380),(1090,1395)],[(1080,1420),(1050,1435),(960,1435),(910,1400),(880,1350)],[(870,1345),(800,1320),(700,1300),(600,1260)]]),
'grey-face-close':dict(f=(5,.7),yaw=25,pitch=30,side='R',pts=dict(eyeF=(545,825),eyeB=(400,748),eyeF_L=(1002,850),nosT=(795,1648),nosB=(713,1700),nosL=(785,1855),nosF=(842,1690),mouthC=(622,1655),earO=(360,350)),
  out=[[(950,540),(1000,580),(1035,650),(1050,720)],[(995,900),(988,950),(985,1050),(980,1200),(990,1280),(1000,1350),(1025,1450),(1050,1550),(1080,1600),(1092,1650),(1090,1720),(1060,1830),(1020,1920)],[(950,1960),(850,1975),(760,1980),(700,1960),(660,1900),(640,1800)],[(205,950),(205,1050),(230,1200),(300,1300),(370,1345),(440,1375)],[(480,1430),(560,1550),(610,1635)]]),
'black-face':dict(f=(4,.7),yaw=12,pitch=30,side='R',pts=dict(eyeF_L=(1668,925),eyeB_L=(1722,820),nosT=(1360,1555),nosB=(1312,1610),nosT_L=(1622,1570),lipU=(1470,1868)),
  out=[[(1690,650),(1715,720),(1725,790)],[(1665,1000),(1657,1100),(1655,1170),(1640,1240),(1615,1290),(1610,1350),(1615,1420),(1640,1500),(1660,1550),(1668,1620),(1665,1700),(1650,1740),(1600,1790),(1570,1840),(1540,1870)],[(1500,1895),(1430,1905),(1350,1890),(1290,1850)]]),
'grey-fleabitten-profile':dict(f=(1.2,.6),yaw=-85,pitch=11,side='L',pts=dict(eyeF=(306,522),nosT=(231,680),nosB=(248,702),nosL=(246,727),mouthC=(290,702),lipU=(270,747),earO=(382,412)),
  out=[[(345,400),(325,440),(312,470)],[(300,500),(298,540),(285,575),(270,605),(250,640),(232,665),(223,680),(223,700),(232,725),(250,742)],[(280,752),(300,757),(320,745),(327,720)],[(350,695),(380,675),(400,660),(420,645),(440,628),(455,615),(470,608)]]),
}
def dense(poly,n=26):
    p=np.array(poly,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];k=max(3,int(round(s[-1]/n)));u=np.linspace(0,s[-1],k);q=np.stack([np.interp(u,s,p[:,i]) for i in (0,1)],1);t=unit(np.gradient(q,axis=0));return q,np.c_[-t[:,1],t[:,0]]
B0=np.array([[0,0,-1.],[0,-1,0],[-1,0,0]])   # right, down, forward for a lens before the horse
def R0(q):
    # yaw turns the horse about up, pitch nods him (nose towards the lens is less face seen): applied before the lens
    return B0@Ro.from_euler('y',np.radians(-q['yaw'])).as_matrix()@Ro.from_euler('z',np.radians(-q['pitch'])).as_matrix()
def basis(a):
    # smooth across the middle: half from each side
    s=np.array([1,1,-1.]);return ker(a),ker(a*s)
def move(a,co,Bs=None):
    k1,k2=basis(a) if Bs is None else Bs;c=co.reshape(M,3);return a+k1@c+(k2@c)*[1,1,-1]
def setup(body):
    """Our head, its places, and the photographs as the solver wants them."""
    global b,h,L,names,data,base,V,VN,nod,wide,M,ker,Kn,EYE_,VB
    import trimesh
    b=bound.load(body) if isinstance(body,str) else body;h=b.half;ray=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(b.p[:h],b.left,process=False));L={}
    for k,v in MAP.items():
        if len(v)==3:L[k]=np.array(v,float);continue
        at,_,_=ray.intersects_location(np.array([[v[0],v[1],-1.]]),[[0,0,1.]],multiple_hits=False);L[k]=at[0]
    names=list(PH);data=[]
    for n in names:
        q=PH[n];W,H=Image.open(SKINS(n)).size;q['size']=(W,H);X=[];Y=[];w=[];lab=[]
        for k,v in q['pts'].items():
            base,sd=(k.split('_')+[q['side']])[:2];p=L[base].copy()
            if sd=='R' and base!='lipU':p[2]=-p[2]
            X.append(p);Y.append(v);w.append(W0[base]*(.6 if '_' in k else 1));lab.append(base+('' if base=='lipU' else sd))
        head=np.array([v for v in q['pts'].values()]);size=np.ptp(np.vstack([head]+[np.array(o) for o in q['out']]),0).max()
        O=[dense(o,size/45) for o in q['out']];q['head']=size
        data.append(dict(X=np.array(X),Y=np.array(Y,float),w=np.array(w),lab=lab,o=np.vstack([a for a,_ in O]),on=np.vstack([a for _,a in O]),mid=(np.vstack([head]+[np.array(o) for o in q['out']]).mean(0)),W=W,H=H,f0=np.log(q['f'][0]*max(W,H)),fs=q['f'][1]))
    base=[R0(PH[n]) for n in names]
    # the skin that may make an outline: head without ears, bodies of the globes, inside of nostril and mouth
    p=b.p;n_=unit(b.n);ear=sum(b.w[:,b.joints.index(k)] for k in b.joints if 'Ear' in k) if any('Ear' in k for k in b.joints) else 0
    ok=(p[:,0]>1.02)&(p[:,1]>1.39)&(ear<.2)&~((p[:,0]<1.10)&(p[:,1]>1.98))&((p[:,0]-1.02)*.9+(p[:,1]-1.62)*.4>0)
    idx=np.where(ok)[0];rng=np.random.default_rng(1);idx=rng.permutation(idx)[:9000];V=p[idx];VN=n_[idx]
    # nodes of the bend: on the left half
    nod=[*L.values()];cand=V*[1,1,1];cand=cand[cand[:,2]<=1e-6];
    while len(nod)<72:
        d=np.min(np.linalg.norm(cand[:,None]-np.array(nod)[None],axis=2),1);nod.append(cand[d.argmax()])
    # finer ones where the shapes are small: nostrils, lips, chin, round the eye
    wide=[.085]*len(nod)
    for lim,k,r in (((cand[:,0]+.55*(1.5-cand[:,1])>1.335)&(cand[:,1]<1.60),34,.036),((np.hypot(cand[:,0]-1.262,cand[:,1]-1.85)<.075)&(cand[:,2]<-.07),8,.045)):
        c=cand[lim]
        for _ in range(k):d=np.min(np.linalg.norm(c[:,None]-np.array(nod)[None],axis=2),1);nod.append(c[d.argmax()]);wide.append(r)
    nod=np.array(nod);wide=np.array(wide);M=len(nod)
    ker=lambda a:(lambda d:np.exp(-d/(2*wide**2))+.35*np.exp(-d/(2*(wide*.45)**2)))(((a[:,None]-nod[None])**2).sum(2))
    Kn=ker(nod);
    # the lids lie on a ball: what is within 45 mm of its middle goes along as one piece
    Ec=np.array([1.2594,1.8473,-.1092]);en=b.p[:h][np.linalg.norm(b.p[:h]-Ec,axis=1)<.046];en=en[np.random.default_rng(5).permutation(len(en))[:60]]
    EYE_=(lambda a,c:np.kron((a[0]-c[0]),np.diag([1,1,1.])) + np.kron((a[1]-c[1]),np.diag([1,1,-1.])))(basis(en),basis(Ec[None]))/.0012
    # The wall between the two nostrils is drawn in evenly from the wing to the middle, or it is folded.
    wall=lambda c:np.array([[x,y,-c] for x,y in ((1.412,1.500),(1.424,1.514),(1.436,1.530),(1.424,1.490),(1.440,1.548),(1.430,1.478))])
    for c,k in ((.036,.60),(.024,.40),(.046,.78)):A,B_=basis(wall(c)),basis(wall(.060));EYE_=np.vstack([EYE_,np.kron((A[0]-k*B_[0])-(A[1]-k*B_[1]),np.diag([0,0,1.]))/.0010])
    VB=basis(V)
def unpack(x):
    return x[:7*len(names)].reshape(-1,7),x[7*len(names):]
def project(i,cam,X):
    Rm=Ro.from_rotvec(cam[:3]).as_matrix()@base[i];q=(X-C0)@Rm.T;f=np.exp(cam[6]);z=np.exp(cam[5]);q=q+np.array([cam[3],cam[4],z]);d=data[i];return np.c_[d['W']/2+f*q[:,0]/q[:,2],d['H']/2+f*q[:,1]/q[:,2]],q[:,2]/f,Rm
def start(i):
    d=data[i];f=np.exp(d['f0']);size=PH[names[i]]['head'];z=f*.62/size;m=d['mid']
    return np.array([0,0,0,(m[0]-d['W']/2)*z/f,(m[1]-d['H']/2)*z/f,np.log(z),d['f0']])
def outline(i,cam,co):
    """For every point of the drawn outline the place of our skin that makes the outline there."""
    Q=move(V,co,VB);uv,s,Rm=project(i,cam,Q);d=data[i];o=d['o'];c=uv.mean(0);on=d['on']*np.sign(((o-c)*d['on']).sum(1))[:,None];px=1/np.median(s)
    band=.007*px;use=np.zeros(len(o),bool);j=np.zeros(len(o),int)
    vz=(VN@Rm.T);vd=(np.c_[(uv-[d['W']/2,d['H']/2])/np.exp(cam[6]),np.ones(len(uv))]);edge=np.abs((vz*unit(vd)).sum(1))<.42
    for k in range(len(o)):
        r=uv-o[k];t=np.abs(r@np.array([-on[k,1],on[k,0]]));n=r@on[k];g=np.where((t<band)&edge&(np.abs(n)<.055*px)&(vz[:,:2]@on[k]>.3))[0]
        if len(g):j[k]=g[n[g].argmax()];use[k]=True
    return j,use,on
def solve(cams,co,loops,shape=True,lam=1.,only=None,log=True):
    n7=7*len(names);stiff=np.repeat(np.where(wide<.05,2.5,1.),3);reg=np.vstack([np.kron(Kn,np.eye(3))*lam/.016,np.diag(stiff)*lam/.011,EYE_]) if shape else np.zeros((0,3*M))
    for it in range(loops):
        corr=[outline(i,cams[i],co) for i in range(len(names))];mu=1e-3
        LB=[basis(d['X']) for d in data];OB=[(VB[0][j[u]],VB[1][j[u]]) for j,u,_ in corr]
        def one(i,cam,c,jac):
            d=data[i];j,u,on=corr[i];X=np.vstack([d['X'],V[j[u]]]);B=[np.vstack([a,b_]) for a,b_ in zip(LB[i],OB[i])];Q=move(X,c,B);k=len(d['X'])
            def r(cam,Q):
                uv,s,Rm=project(i,cam,Q);e=((uv[:k]-d['Y'])*s[:k,None]*1e3)/5*d['w'][:,None];g=((uv[k:]-d['o'][u])*on[u]).sum(1)*s[k:]*1e3/5*.45;return np.concatenate([e.ravel(),g,[(cam[6]-d['f0'])/d['fs']*2,*((cam[:3])/PH[names[i]].get('turn',.6))]])
            r0=r(cam,Q)
            if not jac:return r0,None,None
            J=np.zeros((len(r0),7))
            for q in range(7):h_=1e-5;c2=cam.copy();c2[q]+=h_;J[:,q]=(r(c2,Q)-r0)/h_
            if not shape:return r0,J,None
            Jp=np.zeros((len(r0),3,1));S=np.zeros((len(r0),3*M));row=np.r_[np.repeat(np.arange(k),2),np.arange(k,k+u.sum())]
            for a in range(3):
                Q2=Q.copy();Q2[:,a]+=1e-5;D=((r(cam,Q2)-r0)/1e-5)[:len(row)];sg=-1. if a==2 else 1.;S[:len(row),a::3]=D[:,None]*(B[0][row]+sg*B[1][row])
            return r0,J,S
        rob=lambda r:np.concatenate([1/np.sqrt(np.sqrt(1+r[:-4]**2)),np.ones(4)])
        val=lambda cs,c:sum((2*(np.sqrt(1+r[:-4]**2)-1)).sum()+(r[-4:]**2).sum() for r in (one(i,cs[i],c,False)[0] for i in range(len(names))))+(((reg@c)**2).sum() if shape else 0)
        now=val(cams,co)
        for step in range(12):
            H=np.zeros((n7+3*M,)*2) if shape else np.zeros((n7,n7));g=np.zeros(len(H))
            for i in range(len(names)):
                r,J,S=one(i,cams[i],co,True);w=rob(r);s_=slice(7*i,7*i+7);J=J*w[:,None];r=r*w;H[s_,s_]+=J.T@J;g[s_]+=J.T@r
                if shape:S=S*w[:,None];H[s_,n7:]+=J.T@S;H[n7:,s_]+=S.T@J;H[n7:,n7:]+=S.T@S;g[n7:]+=S.T@r
            if shape:H[n7:,n7:]+=reg.T@reg;g[n7:]+=reg.T@(reg@co)
            for _ in range(8):
                dx=np.linalg.solve(H+mu*np.diag(np.diag(H)+1e-9),-g);c2=cams+dx[:n7].reshape(-1,7);o2=co+dx[n7:] if shape else co;v=val(c2,o2)
                if v<now:break
                mu*=6
            else:break
            gain=now-v;cams,co,now=c2,o2,v;mu=max(mu/8,1e-7)
            if gain<1e-3*now:break
        if log:print(it,'cost',round(now,1),'used',[int(u.sum()) for _,u,_ in corr],flush=True)
    return cams,co
def report(cams,co):
    for i,n in enumerate(names):
        d=data[i];uv,s,Rm=project(i,cams[i],move(d['X'],co));e=(uv-d['Y'])*s[:,None]*1e3;j,u,on=outline(i,cams[i],co);uo,so,_=project(i,cams[i],move(V[j[u]],co));eo=((uo-d['o'][u])*on[u]).sum(1)*so*1e3
        fwd=Rm.T@np.array([0,0,1.]);print(f"{n:26s} f/long {np.exp(cams[i][6])/max(d['W'],d['H']):.2f} far {np.exp(cams[i][5]):.2f} m, from {np.degrees(np.arctan2(-fwd[2],-fwd[0])):5.0f} deg, points rms {np.sqrt((e**2).sum(1).mean()):.1f} mm, outline rms {np.sqrt((eo**2).mean()):.1f} mean {eo.mean():+.1f}")
def fitted(body,keep=None):
    """Lenses and the one bend, solved once and kept in a file of the working folder."""
    setup(body);f=keep and os.path.join(keep,'photo-head.npz')
    if f and os.path.exists(f):
        z=np.load(f)
        if z['co'].size==3*M and np.allclose(z['of'],b.p[:h:997]):return z['cams'],z['co']
    from scipy.optimize import least_squares
    cams=np.array([start(i) for i in range(len(names))])
    for i,d in enumerate(data):
        r=lambda x:np.concatenate([(lambda q:((q[0]-d['Y'])*q[1][:,None]*1e3/8*d['w'][:,None]).ravel())(project(i,x,d['X'])),[(x[6]-d['f0'])/d['fs']*2],x[:3]/.6]);tries=[]
        for dy in (-20,0,20):
            x=cams[i].copy();x[:3]=Ro.from_matrix(base[i]@Ro.from_euler('y',np.radians(dy)).as_matrix()@base[i].T).as_rotvec();tries.append(least_squares(r,x,loss='soft_l1',x_scale=[.1,.1,.1,.1,.1,.1,.3],max_nfev=60))
        cams[i]=min(tries,key=lambda q:q.cost).x
    co=np.zeros(3*M);cams,co=solve(cams,co,3,False,log=False);cams,co=solve(cams,co,5)
    if f:np.savez(f,cams=cams,co=co,of=b.p[:h:997])
    return cams,co
def lattice(cams,co):
    """The bend as a small grid, without what is only size and turn of the whole head."""
    A=V[(V[:,0]>1.10)&(V[:,1]<2.05)];G=move(A,co);a0,g0=A.mean(0),G.mean(0);U,S_,Vt=np.linalg.svd((G-g0).T@(A-a0));Rq=(U@np.diag([1,1,np.sign(np.linalg.det(U@Vt))])@Vt).T;sc=S_.sum()/((G-g0)**2).sum()
    field=lambda q:(move(q,co)-g0)@Rq.T*sc+a0-q
    print('by how much our head goes there, millimetres: down the face, off it, out')
    for k,v in L.items():g=field(v[None])[0]*1e3;print(f"  {k:7s} {g[0]*.64-g[1]*.768:+5.1f} {g[0]*.768+g[1]*.64:+5.1f} {-g[2]:+5.1f}")
    from scipy.sparse import coo_matrix,identity
    from scipy.sparse.linalg import splu
    O=np.array([.98,1.36,-.054]);STEP=.036;N=np.array([16,23,7]);r=np.random.default_rng(3);src=b.p[:h];src=src[(src[:,0]>1.0)&(src[:,1]>1.38)];src=src[r.permutation(len(src))[:26000]]
    S=np.vstack([src+r.normal(size=src.shape)*q for q in (0,.012,.022)]);S[:,2]=-np.abs(S[:,2]);S=np.vstack([S,S[S[:,2]>-.05]*[1,1,-1]]);D=field(S)*[1,1,-1];A=S*[1,1,-1]
    ok=np.all((A>O+STEP*.5)&(A<O+STEP*(N-1.5)),1);A,D=A[ok],D[ok];u=(A-O)/STEP;i=np.clip(np.round(u).astype(int),1,N-2);f=u-i;w=np.stack([.5*(.5-f)**2,.75-f*f,.5*(.5+f)**2],2);r,c,v=[],[],[]
    for a in range(3):
        for b_ in range(3):
            for d in range(3):j=i+[a-1,b_-1,d-1];c.append((j[:,0]*N[1]+j[:,1])*N[2]+j[:,2]);v.append(w[:,0,a]*w[:,1,b_]*w[:,2,d]);r.append(np.arange(len(A)))
    Q=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),(len(A),N.prod())).tocsr();C=splu((Q.T@Q+.05*identity(N.prod())).tocsc()).solve(Q.T@D);print('  the grid misses that by',(1e3*np.sqrt(((Q@C-D)**2).sum(1).mean())).round(2),'mm')
    s=base64.b64encode(np.clip(np.round(C*4e3),-127,127).astype('i1').tobytes()).decode();way=os.path.join(bound.HERE,'../../../web/horse/head-mean.ts');t=open(way).read();i=t.index("atob('")+6;open(way,'w').write(t[:i]+s+t[t.index("'",i):])

# What of which photograph is laid on the skin. keep: a line round the horse and nothing else. drop: hair, straps, white marks, eyes, holes.
# spots: flies. light: where it comes from on the picture, right and up. where: middle ahead, up, out and half axes on our head, weight.
SKIN={
 'chestnut-face-close':dict(light=(-.25,1.),gain=.80,where=[((1.40,1.52,.05),(.12,.13,.12),1.),((1.27,1.68,.08),(.11,.13,.10),.9)],
  keep=[(470,1010),(500,960),(560,905),(620,765),(720,690),(760,640),(880,600),(985,640),(1040,690),(1000,790),(985,900),(965,1000),(950,1100),(936,1200),(928,1300),(934,1400),(953,1500),(983,1570),(1003,1640),(998,1720),(968,1800),(933,1880),(898,1960),(850,2005),(760,2015),(680,2000),(620,1975),(585,1890),(550,1790),(530,1690),(500,1640),(430,1550),(380,1480),(330,1430),(330,1330),(400,1235),(440,1120)],
  drop=[[(720,630),(775,630),(860,870),(880,1000),(878,1150),(858,1300),(826,1300),(785,1200),(735,1000),(708,850),(695,700)],[(650,1640),(690,1608),(742,1640),(735,1700),(724,1800),(700,1850),(665,1790),(642,1710)],[(980,1630),(1015,1630),(1015,1735),(980,1725)],[(660,1945),(880,1975),(840,2000),(700,1990)],[(535,1370),(585,1375),(606,1430),(614,1510),(600,1545),(560,1530),(540,1450)]],
  spots=[(390,1240),(393,1266),(690,1338),(872,1215),(600,1512),(610,1555),(617,1540),(585,1615),(588,1640),(540,1640),(680,1822),(700,1870),(765,1850),(805,1835),(760,1965),(585,1910),(545,1650)]),
 'white-face-front':dict(light=(0,1.),gain=.85,where=[((1.30,1.82,.0),(.16,.22,.085),1.1),((1.37,1.64,.0),(.10,.12,.06),.9)],
  keep=[(330,740),(450,655),(560,595),(620,605),(700,700),(770,790),(850,810),(855,860),(840,950),(862,1050),(865,1180),(852,1240),(838,1280),(810,1315),(786,1360),(766,1420),(746,1480),(735,1520),(742,1590),(745,1630),(728,1700),(700,1760),(680,1790),(560,1810),(500,1800),(462,1770),(437,1740),(402,1690),(390,1640),(405,1580),(430,1530),(436,1480),(409,1440),(400,1400),(392,1300),(385,1240),(357,1180),(342,1120),(332,1060),(319,1000),(302,960),(272,900),(287,820)],
  drop=[[(250,875),(305,870),(340,935),(340,985),(305,970),(262,930)],[(745,975),(785,895),(840,860),(860,890),(825,950),(770,1000)],[(385,1585),(415,1575),(440,1600),(435,1665),(410,1690),(385,1650)],[(650,1595),(700,1575),(726,1600),(720,1655),(690,1680),(660,1640)]],spots=[]),
 'bay-face-bridle':dict(light=(.5,1.),gain=.62,where=[((1.28,1.775,.10),(.12,.125,.09),1.3),((1.36,1.62,.07),(.09,.12,.07),.55)],
  keep=[(705,420),(860,370),(1000,330),(1100,300),(1175,340),(1200,450),(1235,540),(1230,600),(1215,660),(1210,720),(1220,800),(1230,900),(1240,1000),(1245,1090),(1278,1230),(1276,1350),(1262,1450),(1238,1550),(1200,1605),(1150,1595),(1090,1615),(1060,1560),(1030,1480),(990,1400),(930,1340),(850,1260),(800,1130),(770,1000),(740,880),(712,700),(692,600)],
  drop=[[(772,785),(965,810),(965,905),(795,900)],[(880,330),(1060,240),(1130,380),(1090,560),(1010,490),(950,430)],[(1100,370),(1190,370),(1222,720),(1256,1000),(1270,1110),(1205,1170),(1188,900),(1140,730),(1095,650),(1105,500)],[(1210,1190),(1310,1190),(1300,1400),(1250,1560),(1180,1660),(1192,1560),(1212,1400)],[(840,1250),(1000,1225),(1180,1165),(1290,1080),(1300,1200),(1190,1260),(1000,1325),(860,1330)],[(820,1360),(960,1390),(1040,1480),(1050,1560),(900,1560)],[(690,400),(720,400),(745,880),(800,1100),(850,1260),(760,1260),(690,900)]],spots=[]),
 'palomino-face':dict(light=(0,1.),gain=.62,where=[((1.38,1.60,.08),(.13,.17,.10),.5),((1.25,1.70,.10),(.10,.15,.10),.45)],
  keep=[(335,770),(470,740),(560,760),(700,830),(790,980),(850,1090),(890,1170),(920,1250),(950,1300),(985,1360),(990,1400),(945,1400),(930,1500),(920,1560),(870,1600),(850,1660),(800,1715),(720,1735),(665,1650),(625,1550),(612,1450),(550,1350),(510,1280),(400,1250),(350,1150),(332,1000),(330,880)],
  drop=[[(335,770),(470,770),(490,880),(420,900),(335,880)],[(650,1495),(760,1485),(850,1555),(865,1700),(800,1730),(700,1665),(655,1600)]],spots=[(645,1262,30),(675,1272,30)])}
GRID=np.array([1.02,1.36,-.20]),.010
class Face:
    """The skin of the head as the photographs show it, asked by places on the left half."""
    def __init__(s,body,keep=None):
        s.cams,s.co=fitted(body,keep);s.pictures=[s.lay(n) for n in SKIN]
    def alone(s,i):
        """Our head laid on this one horse: the common bend and what he has of his own."""
        co=s.co;d=data[i];cam=s.cams[i]
        for _ in range(4):
            j,u,on=outline(i,cam,co);X=np.vstack([d['X'],V[j[u]]]);B=basis(X);k=len(d['X']);r=np.r_[np.repeat(np.arange(k),2),np.arange(k,k+u.sum())]
            def e(Q):uv,t,_=project(i,cam,Q);return np.r_[((uv[:k]-d['Y'])*t[:k,None]*1e3/1.6*np.minimum(1,2*d['w'])[:,None]).ravel(),((uv[k:]-d['o'][u])*on[u]).sum(1)*t[k:]*1e3/2.2]
            Q=move(X,co,B);e0=e(Q);J=np.zeros((len(e0),3*M))
            for a in range(3):Q2=Q.copy();Q2[:,a]+=1e-5;J[:,a::3]=((e(Q2)-e0)/1e-5)[:,None]*(B[0][r]+(-1. if a==2 else 1.)*B[1][r])
            w=1/np.sqrt(np.sqrt(1+(e0/4)**2));J*=w[:,None];e0=e0*w;P=np.vstack([np.kron(Kn,np.eye(3))/.010,np.eye(3*M)/.006]);own=co-s.co;co=co-np.linalg.solve(J.T@J+P.T@P,J.T@e0+P.T@(P@own))
        return co
    def lay(s,n):
        """Light of the photograph as a hill, in the plane of the picture, at 1.2 mm a point and finer."""
        q=SKIN[n];i=names.index(n);cam=s.cams[i];co=s.alone(i);im=Image.open(SKINS(n)).convert('RGB');uv,t,Rm=project(i,cam,move(V,co));px=1/np.median(t)/1e3   # points of the picture a millimetre
        k=1.6/px;size=(int(im.width*k),int(im.height*k));m=Image.new('L',im.size,0);D=ImageDraw.Draw(m);D.polygon(q['keep'],fill=255);[D.polygon(o,fill=0) for o in q['drop']];[D.ellipse((o[0]-r,o[1]-r,o[0]+r,o[1]+r),fill=0) for o in q['spots'] for r in ((o[2] if len(o)>2 else 21),)]
        rgb=(np.asarray(im.resize(size,Image.LANCZOS),np.float32)/255)**2.2;w=ease(1.,36.,distance_transform_edt(np.asarray(m.resize(size))>127)).astype(np.float32);l=np.log(np.maximum(rgb@[.35,.5,.15],.004)).astype(np.float32)
        blur=lambda v,mm:gaussian_filter(v*w,mm*1.6)/np.maximum(gaussian_filter(w,mm*1.6),2e-3)
        # What is wider than two fingers is the colour of the face and the turn of its side to the light: our own head has that.
        big=l-blur(l,22.);b1,b2=gaussian_filter(big*w,.8*1.6),gaussian_filter(big*w,2.4*1.6);a=b2+.95*(b1-b2)+.45*(big*w-b1);a=.55*np.tanh(a/.55)*w
        z,gx,gy=hill(a,q['light'],.6);grain=(l-blur(l,9.))*w;grain=np.tanh(grain/(2.2*np.sqrt((grain[w>.9]**2).mean())))
        # Depth, so that only the skin that the lens saw takes part.
        Q=move(b.p,co);uv,t,Rm=project(i,cam,Q);from_=Rm.T@np.array([0,0,1.]);f=b.f[(b.p[b.f][:,:,0].min(1)>1.0)&(b.p[b.f][:,:,1].min(1)>1.38)];zb=depth(uv*k/2,t*np.exp(cam[6]),f,size[0]//2+1,size[1]//2+1)
        axes=[np.arange(int(np.ceil((e-a)/GRID[1]))+1)*GRID[1]+a for a,e in zip(GRID[0],(1.52,2.12,.20))];g=np.stack(np.meshgrid(*axes,indexing='ij'),-1).reshape(-1,3);B=np.empty_like(g)
        for c in range(0,len(g),20000):B[c:c+20000]=move(g[c:c+20000],co)-g[c:c+20000]
        B=np.stack([spline_filter(B[:,c].reshape([len(a) for a in axes]),3) for c in range(3)],-1)
        return dict(bend=B,name=n,q=q,i=i,cam=cam,co=co,k=k,maps=np.stack([gx,gy,a/q['gain'],grain]).astype(np.float32),w=w,zb=zb,Rm=Rm,rgb=rgb)
    def __call__(s,X,N):
        """Slope as a vector, light, grain, and how far they can be trusted."""
        G=np.zeros_like(X);l=np.zeros(len(X));g=l.copy();T=l.copy();on=np.where((X[:,0]>1.06)&(X[:,1]>1.38))[0];x,n=X[on],N[on]
        for p in s.pictures:
            q=p['q'];side=1. if PH[p['name']]['side']=='R' else -1.
            for mirror in (1.,-1.):
                S=np.array([1,1,mirror]);Y=x*S;M_=n*S;u=((Y-GRID[0])/GRID[1]).T;Q=Y+np.stack([map_coordinates(p['bend'][...,c],u,order=3,prefilter=False,mode='nearest') for c in range(3)],1)
                uv,t,Rm=project(p['i'],p['cam'],Q);far=t*np.exp(p['cam'][6]);d=data[p['i']];ray=unit(np.c_[(uv-[d['W']/2,d['H']/2])/np.exp(p['cam'][6]),np.ones(len(uv))])@Rm;face=-(M_*ray).sum(1);at=(uv*p['k'])[:,::-1].T-.5
                see=map_coordinates(p['zb'],at/2,order=1,mode='nearest',cval=0);w=map_coordinates(p['w'],at,order=1,cval=0)*ease(.25,.60,face)*ease(.012,.004,far-see)*np.maximum.reduce([v*ease(1.25,.70,np.sqrt((((x*[1,1,-1]-c)/r)**2).sum(1))) for c,r,v in q['where']])
                if w.max()<=0:continue
                gx,gy,li,gr=(map_coordinates(m,at,order=1,mode='nearest') for m in p['maps']);v=(gx[:,None]*Rm[0]-gy[:,None]*Rm[1])*q['gain'];v=(v-M_*(v*M_).sum(1)[:,None])*S;G[on]+=v*w[:,None];l[on]+=li*q['gain']*w;g[on]+=gr*w;T[on]+=w
        u=np.maximum(T,1e-3);return G/u[:,None],l/u,g/u,ease(.02,.85,T)
def hill(I,light,beta):
    """As slopes() in photo.py, for 1.6 points a millimetre: the hill whose light and shade this is."""
    K=1600.;h_,w_=I.shape;P=96;I=np.pad(I,P);F=np.fft.rfft2(I);fy=np.fft.fftfreq(I.shape[0],1/K)[:,None];fx=np.fft.rfftfreq(I.shape[1],1/K)[None];f=np.hypot(fx,fy);f[0,0]=1
    l=np.array(light,float);l/=np.hypot(*l);c=(fx*l[0]-fy*l[1])/f;Z=F/(2*np.pi*f*(beta-1j*c));Z[0,0]=0;back=lambda q:np.fft.irfft2(q,I.shape)[P:P+h_,P:P+w_];return back(Z),back(2j*np.pi*fx*Z),-back(2j*np.pi*fy*Z)
def depth(uv,far,f,W,H):
    import numba as nb
    @nb.njit(cache=True)
    def run(P,z,F,W,H):
        o=np.full((H,W),1e9,np.float32)
        for k in range(len(F)):
            a,b,c=P[F[k,0]],P[F[k,1]],P[F[k,2]];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            if abs(d)<1e-9:continue
            for y in range(max(0,int(min(a[1],b[1],c[1]))),min(H-1,int(max(a[1],b[1],c[1]))+1)+1):
                for x in range(max(0,int(min(a[0],b[0],c[0]))),min(W-1,int(max(a[0],b[0],c[0]))+1)+1):
                    s=((x+.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y+.5-a[1]))/d;t=((b[0]-a[0])*(y+.5-a[1])-(x+.5-a[0])*(b[1]-a[1]))/d
                    if s<-.02 or t<-.02 or s+t>1.02:continue
                    q=z[F[k,0]]*(1-s-t)+z[F[k,1]]*s+z[F[k,2]]*t
                    if q<o[y,x]:o[y,x]=q
        return o
    return run(uv.astype(np.float64),far.astype(np.float64),f,W,H)
if __name__=='__main__':
    body=sys.argv[1] if len(sys.argv)>1 else bound.BODY;out=sys.argv[2] if len(sys.argv)>2 else None
    if out:os.makedirs(out,exist_ok=True)
    cams,co=fitted(body,out);report(cams,co);lattice(cams,co)

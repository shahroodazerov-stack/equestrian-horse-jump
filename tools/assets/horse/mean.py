"""python3 mean.py [OUT-DIR]          lays all photographs on our horse and writes mean.png; OUT-DIR gets pictures of every step
What eleven horses have in common.

One photograph (photo.py) holds the anatomy of its horse and also the dirt, the light and the hair of that day; made
stronger it came out ragged. So eleven horses from the side are laid on ours by their outlines (OUR, HORSES) and by
up to nine places inside (INNER, FOUND: elbow, end of the triceps, front of the blade, flank, the furrows of the thigh), turned
into relief one by one, made equally strong, moved into place by a dense matching of at most 14 mm, and averaged. What
they share is anatomy, what one alone has is dirt and has no vote (agree). The result is small and lies in git as
mean.png: a relief of 2 mm a point, blurred to a finger's breadth.

It gives two things. bellies(): the broad part, for the points of body.glb. BORDERS: where the mean has a valley, a line runs
along its floor, with a firm side and a soft one, and it is as strong at every place as the horses agree there. flesh.py lays
both in the mesh as far as its points can hold them, muscle.py paints the rest into form.webp and work.webp."""
import os,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
HERE=os.path.dirname(os.path.abspath(__file__));STEP=.002;X0,Y1=-1.08,2.28;W,H=1320,1150
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
# Places on the outline of our standing horse, metres ahead and up, and where each horse has them in his photograph.
OUR=dict(T=(-0.8,1.577),C=(-0.56,1.621),L=(-0.33,1.592),B=(0,1.565),W1=(0.2,1.616),W=(0.38,1.673),N1=(0.6,1.826),N2=(0.84,1.988),P=(1.06,2.082),b1=(-0.955,1.4),b2=(-0.985,1.28),b3=(-0.955,1.11),b4=(-0.905,0.995),b5=(-0.862,0.88),g1=(-0.858,0.76),h1=(-0.931,0.56),h2=(-0.9,0.46),f1=(-0.779,0.54),f2=(-0.68,0.7),f3=(-0.62,0.8),f4=(-0.56,0.865),f5=(-0.49,0.93),f6=(-0.45,1.03),m1=(-0.29,0.938),m2=(-0.13,0.882),m3=(0.085,0.867),m4=(0.27,0.882),m5=(0.39,0.895),e1=(0.412,0.905),k1=(0.48,0.75),k2=(0.53,0.6),k3=(0.56,0.48),q1=(0.664,0.93),q2=(0.661,0.8),q3=(0.672,0.62),q4=(0.68,0.5),r1=(0.76,0.952),r2=(0.812,1.035),r3=(0.836,1.14),r4=(0.834,1.25),r5=(0.85,1.365),r6=(0.888,1.47),r7=(0.93,1.555),r8=(1.01,1.738))
# light: where it comes from, ahead and up; short: a flash or a sky all round, that shows hills and no sides. drop: mane, straps, sun spots, a wound.
HORSES={
 'chestnut-profile':dict(light=(0.35, 1.0),at=dict(T=(1328,295),C=(1226,230),L=(1121,252),B=(1053,265),W1=(998,242),W=(955,226),N1=(835,193),N2=(672,186),P=(563,188),b1=(1344,360),b2=(1343,412),b3=(1319,473),b4=(1313,521),b5=(1310,555),g1=(1308,578),h1=(1313,597),h2=(1308,643),f1=(1281,616),f2=(1276,560),f3=(1270,528),f4=(1260,497),f5=(1251,472),f6=(1226,434),m1=(1168,485),m2=(1100,516),m3=(1032,524),m4=(985,528),m5=(944,532),e1=(941,541),k1=(927,602),k2=(910,718),q1=(868,541),q2=(872,616),q3=(874,718),r1=(839,526),r2=(815,500),r3=(800,466),r4=(784,426),r5=(771,405),r6=(740,378),r7=(699,347),r8=(618,332)),
  drop=[[(1090,370),(1150,380),(1150,440),(1090,440)],[(540,130),(700,150),(830,180),(1000,205),(1000,236),(900,217),(800,197),(680,194),(600,215),(565,265),(540,280)]]),
 'dark-bay-stallion':dict(light=(0.0, 0.35),at=dict(T=(337,488),C=(556,415),L=(688,444),B=(835,460),W1=(944,449),W=(1035,417),N1=(1150,380),N2=(1309,330),P=(1501,307),b1=(297,554),b2=(294,618),b3=(318,737),b4=(341,828),b5=(341,901),g1=(332,947),h1=(321,1001),h2=(337,1084),f1=(413,1029),f2=(437,956),f3=(453,910),f4=(469,865),f5=(492,828),f6=(556,746),m1=(643,787),m2=(761,830),m3=(889,842),m4=(981,848),m5=(1035,857),e1=(1043,883),k1=(1035,974),k2=(1033,1011),k3=(1013,1129),q1=(1182,874),q2=(1140,947),q3=(1113,1029),q4=(1086,1102),r1=(1195,848),r2=(1241,819),r3=(1262,764),r4=(1291,686),r5=(1314,654),r6=(1360,613),r7=(1396,572),r8=(1437,531)),
  drop=[[(420,400),(700,430),(700,500),(420,490)],[(320,550),(400,570),(350,680),(320,660)],[(960,430),(1070,430),(1070,500),(960,510)],[(1020,400),(1250,300),(1510,280),(1510,330),(1300,370),(1150,430),(1040,460)]]),
 'bay-thin-ribs':dict(light=(0.5, 0.8),at=dict(T=(1664,402),C=(1457,252),L=(1342,250),B=(1149,261),W1=(1052,241),W=(973,224),N1=(858,220),N2=(770,195),P=(713,173),b1=(1672,437),b2=(1668,490),b3=(1646,551),b4=(1615,639),b5=(1599,718),g1=(1596,806),h1=(1626,886),h2=(1615,965),f1=(1549,903),f2=(1527,798),f3=(1510,762),f4=(1488,727),f5=(1470,657),f6=(1439,569),m1=(1325,674),m2=(1237,701),m3=(1149,711),m4=(1087,711),m5=(1043,708),e1=(1030,718),k1=(1030,824),k2=(1033,930),k3=(1026,1009),q1=(946,754),q2=(960,824),q3=(968,938),r1=(894,727),r2=(850,692),r3=(814,630),r4=(788,520),r6=(744,459),r7=(713,410),r8=(691,384)),
  drop=[[(1330,230),(1460,230),(1720,420),(1670,640),(1560,600),(1490,450),(1360,440),(1390,340),(1340,300)],[(690,150),(910,190),(910,340),(700,240)]]),
 'bay-body-shade':dict(light=(0.0, 1.0),at=dict(C=(305,276),L=(511,325),B=(855,408),W1=(988,391),W=(1107,362),N1=(1385,316),N2=(1650,256),f6=(371,799),m1=(497,859),m2=(630,916),m3=(776,932),m4=(921,916),m5=(1041,916),e1=(1074,945),k1=(1057,1078),k2=(1051,1197),q1=(1226,932),q2=(1167,1078),q3=(1133,1197),r1=(1259,901),r2=(1319,852),r3=(1359,806),r4=(1399,753),r6=(1498,673),r7=(1571,627),r8=(1650,581)),
  drop=[[(480,300),(900,390),(1110,440),(1020,650),(760,660),(560,560),(480,430)],[(60,250),(520,320),(520,430),(60,360)],[(0,0),(170,0),(170,1536),(0,1536)],[(150,800),(400,800),(400,1536),(150,1536)],[(1080,330),(1230,520),(1370,680),(1500,650),(1700,560),(1700,250),(1400,300)]]),
 'grey-profile':dict(light=(0.2, 1.0),at=dict(T=(407,398),C=(587,330),L=(708,343),B=(883,366),W1=(981,346),W=(1049,315),N1=(1205,239),N2=(1351,145),P=(1487,88),b1=(372,458),b2=(368,517),b3=(389,614),b4=(426,702),b5=(455,775),g1=(455,828),h1=(441,906),h2=(465,964),f1=(521,916),f2=(538,857),f3=(548,809),f4=(562,755),f5=(577,711),f6=(606,663),m1=(708,711),m2=(825,748),m3=(922,754),m4=(1020,752),m5=(1090,755),e1=(1102,779),k1=(1102,857),k2=(1096,964),k3=(1090,1062),q1=(1219,770),q2=(1190,848),q3=(1161,935),q4=(1141,1003),r1=(1226,745),r2=(1283,706),r3=(1312,633),r4=(1321,556),r5=(1351,517),r6=(1414,439),r7=(1448,371),r8=(1482,327)),
  drop=[[(730,590),(940,590),(940,760),(730,740)],[(500,620),(595,620),(580,790),(500,790)]]),
 'grey-fleabitten-profile':dict(light=(0.0, 1.0),at=dict(T=(1638,525),C=(1480,496),L=(1338,533),B=(1148,554),W1=(1043,525),W=(958,501),N1=(811,467),N2=(674,425),P=(411,373),b1=(1722,636),b2=(1733,699),b3=(1722,805),b4=(1701,878),b5=(1690,952),g1=(1701,1026),h1=(1733,1089),h2=(1722,1173),f1=(1659,1152),f2=(1638,1089),f3=(1617,1026),f4=(1590,973),f5=(1554,920),f6=(1490,843),m1=(1390,910),m2=(1253,973),m3=(1106,981),m4=(1022,981),m5=(974,984),e1=(960,1005),k1=(974,1120),k2=(985,1247),q1=(848,994),q2=(885,1099),q3=(922,1257),r1=(832,968),r2=(758,926),r3=(732,878),r4=(721,826),r5=(695,778),r6=(621,715),r7=(558,657),r8=(484,610)),
  drop=[[(400,340),(720,420),(620,690),(400,690)]]),
 'grey-neck':dict(light=(0.0, 1.0),at=dict(W=(1724,516),W1=(1891,562),B=(2040,562),N1=(1440,498),N2=(1130,490),P=(830,505),r8=(729,905),r7=(849,929),r6=(969,971),r5=(1077,1025),r4=(1137,1133),r3=(1209,1247),q1=(1300,1345),e1=(1604,1345)),
  drop=[[(300,480),(600,480),(760,700),(740,960),(300,960)],[(1430,470),(1770,470),(1770,640),(1600,600)]])}
FIRST=['chestnut-body-close','chestnut-stable','bay-profile-b','bay-grazing']      # these four have their points in photo.py
TRUST={'chestnut-body-close':1.2,'chestnut-stable':.8,'bay-profile-b':.9,'bay-grazing':1.3,'chestnut-profile':1.3,'dark-bay-stallion':1.,'bay-thin-ribs':.7,'bay-body-shade':.8,'grey-profile':1.1,'grey-fleabitten-profile':.7,'grey-neck':.9}
# Places inside: the band under the triceps in the middle and at its front end, the triceps behind, the blade in front, point of the shoulder,
# the front of the thigh, tensor against biceps, biceps against semitendinosus, the furrow along the spine of the blade.
INNER=dict(elbow=(.50,1.030),arm=(.625,1.085),triceps=(.395,1.15),blade=(.625,1.40),point=(.765,1.24),flank=(-.46,1.20),tensor=(-.56,1.25),half=(-.875,1.17),spine=(.60,1.33))
FOUND={'chestnut-body-close':dict(elbow=(.50,1.010),arm=(.62,1.07),triceps=(.43,1.15),flank=(-.435,1.20),tensor=(-.54,1.25),half=(-.865,1.17)),
 'chestnut-stable':dict(triceps=(.325,1.15),blade=(.645,1.40)),'bay-profile-b':dict(elbow=(.50,1.035),arm=(.63,1.07),triceps=(.40,1.14),flank=(-.46,1.20),half=(-.92,1.15)),
 'bay-grazing':dict(elbow=(.50,1.030),arm=(.62,1.085),triceps=(.372,1.13),flank=(-.512,1.20)),
 'chestnut-profile':dict(triceps=(.262,1.15),spine=(.59,1.35),flank=(-.485,1.20),tensor=(-.60,1.25)),
 'dark-bay-stallion':dict(elbow=(.50,1.035),arm=(.62,1.065),triceps=(.337,1.15),flank=(-.45,1.20),tensor=(-.53,1.30)),
 'bay-thin-ribs':dict(triceps=(.295,1.13),blade=(.592,1.40),point=(.75,1.22),flank=(-.475,1.20)),
 'bay-body-shade':dict(elbow=(.50,1.022),arm=(.66,1.07),triceps=(.362,1.17),blade=(.62,1.40),point=(.747,1.24),flank=(-.455,1.18)),
 'grey-profile':dict(elbow=(.50,1.025),arm=(.64,1.05),triceps=(.34,1.17),spine=(.585,1.35),flank=(-.47,1.22),tensor=(-.56,1.28),half=(-.91,1.15)),
 'grey-fleabitten-profile':dict(elbow=(.50,1.075),arm=(.62,1.12),triceps=(.275,1.15),point=(.785,1.22),flank=(-.485,1.20),tensor=(-.60,1.18),half=(-.87,1.17)),
 'grey-neck':dict(point=(.79,1.22))}
# The borders, traced along the valleys of the mean. As in flesh.py: name, seen from, line, then in millimetres how high the side
# stands that lies on top, how deep the groove at its foot, how wide the one runs out, how wide the groove is, how firm the edge, and
# which side is on top (1 the one ahead of a line that runs down, -1 the one behind it; 9 and -9 above and below a line that runs back).
BORDERS=[
 ('triceps, back','side',[(.432,1.300),(.412,1.225),(.396,1.150),(.382,1.085),(.374,1.035)],3.6,3.4,46,17,9,1),
 ('triceps, below','side',[(.668,1.092),(.615,1.076),(.560,1.048),(.500,1.018),(.440,.975)],3.0,4.2,36,15,8,9),
 ('two heads of the triceps','side',[(.490,1.330),(.532,1.255),(.578,1.180),(.620,1.120)],2.0,1.8,46,24,18,1),
 ('behind the spine of the blade','side',[(.545,1.490),(.605,1.420),(.672,1.350),(.742,1.282),(.782,1.205)],3.2,2.4,52,27,19,1),
 ('before the blade','side',[(.655,1.620),(.700,1.535),(.752,1.460),(.786,1.385)],2.6,3.2,40,20,13,-1),
 ('jugular groove','side',[(.955,1.795),(.912,1.700),(.872,1.605),(.842,1.520),(.822,1.440)],2.4,4.0,32,14,9,-1),
 ('half-tendinous','side',[(-.905,1.290),(-.890,1.215),(-.868,1.140),(-.832,1.078),(-.790,1.020),(-.765,.950)],3.2,4.2,40,16,9,1),
 ('tensor and biceps','side',[(-.618,1.405),(-.604,1.310),(-.590,1.220),(-.577,1.140),(-.566,1.050)],3.0,3.2,50,23,15,-1),
 ('flank','side',[(-.452,1.330),(-.452,1.235),(-.466,1.145),(-.486,1.065)],3.4,4.0,40,18,10,-1),
 ('gaskin, above','side',[(-.615,.945),(-.675,.930),(-.735,.922),(-.798,.940)],2.2,2.0,36,20,14,9),
 ('extensors of the gaskin','side',[(-.735,.885),(-.775,.805),(-.795,.735),(-.792,.665)],1.8,2.6,24,11,7,1)]
# Vessels of the thinnest skin of them all (chestnut-body-close), each one line: height and hollow beside it, half breadths of the two, in millimetres.
# The vein along the chest with its branch, the net from the thigh over the stifle into the gaskin, the ones on shoulder and forearm.
VESSELS=[('chest','side',[(.330,1.022),(.250,1.020),(.170,1.007),(.090,.997),(.030,.992),(-.050,.963),(-.130,.956),(-.210,.976),(-.290,1.001),(-.345,1.004)],3.4,1.3,5.2,4.5),
 ('chest, branch','side',[(.050,1.000),(.085,1.022),(.125,1.040),(.165,1.072),(.180,1.115)],2.4,.9,3.9,3.6),('chest, second branch','side',[(-.100,.957),(-.135,.990),(-.150,1.035),(-.190,1.075)],2.0,.8,3.4,3.3),
 ('thigh','side',[(-.800,1.075),(-.752,1.034),(-.715,.996),(-.688,.972),(-.652,.962),(-.612,.944),(-.585,.915)],3.0,1.1,4.6,4.2),
 ('thigh, second','side',[(-.700,.980),(-.698,.940),(-.672,.905),(-.640,.880),(-.622,.846),(-.640,.800)],2.4,1.,4.,4.),
 ('gaskin','side',[(-.680,.800),(-.712,.752),(-.752,.692),(-.790,.630)],2.6,1.,4.2,4.),('stifle','side',[(-.612,1.108),(-.585,1.083),(-.556,1.060),(-.535,1.018)],2.2,.9,3.8,3.6),
 ('shoulder','side',[(.742,1.185),(.735,1.120),(.722,1.060),(.690,.985)],2.8,1.1,4.6,4.2),
 ('forearm','side',[(.575,1.000),(.596,.930),(.600,.860),(.612,.785),(.630,.705)],2.0,.7,5.2,5.),
 ('flank','side',[(-.352,1.170),(-.318,1.200),(-.290,1.242),(-.262,1.262)],2.2,.9,3.8,3.6),('flank, branch','side',[(-.326,1.193),(-.342,1.228),(-.368,1.262)],1.8,.7,3.2,3.2)]
# ---- from mean.png ----
def G(a,s):
    """A blur of s millimetres on the sheet, quick for broad ones."""
    import cv2
    a=np.asarray(a,np.float32);s=s/(STEP*1e3);k=int(s//4)
    if k<2:return cv2.GaussianBlur(a,(0,0),s)
    b=cv2.resize(a,(a.shape[1]//k,a.shape[0]//k),interpolation=cv2.INTER_AREA);return cv2.resize(cv2.GaussianBlur(b,(0,0),s/k),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
class Mean:
    """The broad relief of the eleven, and its borders."""
    TALL=3.9e-3      # metres for one step of the mean
    def __init__(s,R):
        import cv2
        im=cv2.imread(HERE+'/mean.png',cv2.IMREAD_COLOR).astype(np.float32);im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC);s.z=G((im[...,2]-128)/42,9.);s.w=np.clip(im[...,1]/255,0,1);s.light=G((im[...,0]-128)/64,2.5)*np.clip(s.w*1.35,0,1);s.r=R
        s.h=s.z*s.w*s.TALL;gy,gx=np.gradient(s.h,STEP);s.gx,s.gy=gx,-gy
    def pick(s,v,x,y):
        from scipy.ndimage import map_coordinates
        return map_coordinates(v,[(Y1-y)/STEP-.5,(x-X0)/STEP-.5],order=1,mode='nearest')
    def much(s,name,l):
        """How strong a border is along its line: as deep as the valley of the mean is there, and never even."""
        from scipy.ndimage import gaussian_filter1d
        v=np.clip(-s.pick(s.z,l[:,0],l[:,1])/.85,0,1.35)*np.clip(s.pick(s.w,l[:,0],l[:,1])*1.4,0,1);return .30+.75*gaussian_filter1d(v,14,mode='nearest')
    def __call__(s,X,N,mesh):
        """As flesh.Relief: height in metres, slope as a vector, how hollow."""
        import flesh
        f=ease(.05,.42,-N[:,2])*flesh.free(X);h=s.pick(s.h,X[:,0],X[:,1])*f;g=np.c_[s.pick(s.gx,X[:,0],X[:,1]),s.pick(s.gy,X[:,0],X[:,1]),0*h]*f[:,None];g-=N*(g*N).sum(1)[:,None]
        h2,g2,k=s.r(X,N,mesh,BORDERS,s.much);return h+1.45*h2,g+1.45*g2,1.25*k-.26*s.pick(s.z*s.w,X[:,0],X[:,1])*f
    def vessels(s,X,N):
        """Slope and light of the vessels: round, thinner at the end, never the same strength for a finger's breadth."""
        import flesh
        return s.r(X,N,False,VESSELS,lambda name,l:np.clip(1+.4*flesh.wander(l,len(name)*7+3,55.),.35,1.5))[1:]
    def trust(s,x,y):return np.clip(s.pick(s.w,x,y)*1.3,0,1)
# ---- how mean.png is made ----
def lay(S,photo):
    """Every photograph on the sheet of photo.py: light, trust, where the light came from."""
    import cv2
    from PIL import Image,ImageDraw
    from scipy.interpolate import RBFInterpolator
    from scipy.ndimage import distance_transform_edt,map_coordinates
    inner=ease(4,18,distance_transform_edt(S.on))*S.on;L={};sm=lambda a:cv2.resize(np.asarray(a,np.float32),(W,H),interpolation=cv2.INTER_AREA)
    for n in FIRST:o,w,_=S.lay(n);L[n]=sm(o),sm(np.minimum(w/np.maximum(S.square,1e-3),1)*inner),photo.PHOTOS[n]['light'];S.laid.clear()
    for n,q in HORSES.items():
        im=Image.open(f'{photo.SKINS}/{n}.jpg').convert('RGB');a=np.array([q['at'][k] for k in q['at']],float);b=np.array([OUR[k] for k in q['at']],float);bend=RBFInterpolator(b,a,kernel='thin_plate_spline',smoothing=2e-4);st=20
        gx,gy=np.meshgrid(np.arange(0,photo.W+st,st),np.arange(0,photo.H+st,st));t=bend(np.c_[X0+gx.ravel()/1e3,Y1-gy.ravel()/1e3]).reshape(*gx.shape,2);i=(np.mgrid[0:photo.H,0:photo.W]+.5)/st;to=np.stack([map_coordinates(t[...,j],i,order=1) for j in (0,1)]).astype(np.float32)-.5
        m=Image.new('L',im.size,255);D=ImageDraw.Draw(m);[D.polygon(d,fill=0) for d in q['drop']];m=np.asarray(m,np.float32)/255;m[:4]=0;m[-4:]=0;m[:,:4]=0;m[:,-4:]=0
        L[n]=sm(cv2.remap((np.asarray(im,np.float32)/255)**2.2,to[0],to[1],cv2.INTER_LINEAR)),sm(cv2.remap(m,to[0],to[1],cv2.INTER_LINEAR,borderValue=0)*inner),q['light']
    return L
def make(out=None):
    import cv2,bound,photo
    from scipy.fft import rfft2,irfft2
    from scipy.interpolate import RBFInterpolator
    from scipy.ndimage import distance_transform_edt
    K=1/STEP;mm=STEP*1e3;S=photo.Sheet(bound.load());sm=lambda a:cv2.resize(np.asarray(a,np.float32),(W,H),interpolation=cv2.INTER_AREA);x,y,on=sm(S.x),sm(S.y),sm(S.on.astype(np.float32));n3=np.stack([sm(S.n[...,i]) for i in range(3)],-1);L=lay(S,photo)
    if out:
        o=[cv2.resize((np.clip(v,0,1)**(1/2.2)*(.25+.75*w[...,None])*255).astype(np.uint8)[...,::-1],(660,575)) for v,w,_ in L.values()];[cv2.putText(q,n,(6,18),0,.5,(0,255,255),1) for q,n in zip(o,L)];o+=[o[0]*0]*(-len(o)%3);cv2.imwrite(out+'/laid.jpg',np.vstack([np.hstack(o[i:i+3]) for i in range(0,len(o),3)]))
    head=ease(.98,1.06,x+.35*(y-1.8))*(y>1.5);norm=lambda v,w,s:G(v*w,s)/np.maximum(G(w,s),1e-3)
    def calm(I,w,r,eps):
        """Keeps an edge and evens out what is small on either side of it (guided filter)."""
        m=norm(I,w,r);v=norm(I*I,w,r)-m*m;a=v/(v+eps);return norm(a,w,r)*I+norm(m*(1-a),w,r)
    def hill(I,light,beta=.7):
        """photo.slopes, only the height, and for a light that came from the lens the hills alone."""
        P=96;q=np.pad(I,P);F=rfft2(q);fy=np.fft.fftfreq(q.shape[0],1/K)[:,None];fx=np.fft.rfftfreq(q.shape[1],1/K)[None];f=np.hypot(fx,fy);f[0,0]=1;l=np.array(light,float);k=min(1,np.hypot(*l));l/=np.hypot(*l)
        Z=F/(2*np.pi*f*(beta-1j*k*(fx*l[0]-fy*l[1])/f));Z[0,0]=0;return irfft2(Z,q.shape)[P:P+H,P:P+W].astype(np.float32)
    Z={};V={};J={}
    for n,(o,w,light) in L.items():
        w=w*(1-head);w[0]=0;w=np.clip((G(np.minimum(w,cv2.erode((w>.9).astype(np.float32),np.ones((9,9)))),14)-.55)/.42,0,1).astype(np.float32);I=np.log(np.maximum(o@np.array([.35,.5,.15],np.float32),.004)).astype(np.float32)
        # What his round body does to the light goes first, and then every horse is made equally strong.
        fit=w>.8;A=lambda m:np.stack([np.ones(m.sum()),n3[m][:,1],n3[m][:,1]**2,n3[m][:,0]],1);k=np.linalg.lstsq(A(fit),I[fit],rcond=None)[0];a=on>.5;I[a]-=A(a)@k;I[~a]=0;e=w+1e-5;I=I-norm(I,e,85);sd=np.sqrt(norm(I*I,e,130));print(n,'light and dark of a hand, as a logarithm',np.median(sd[fit]).round(2));I=2.2*np.tanh(I/np.maximum(sd,.35*np.median(sd[fit]))/2.2)
        for r,eps in ((5,.10),(8,.06)):I=calm(I,e,r,eps)
        z=hill(I*w,light);z=z-norm(z,e,26);z/=np.sqrt(np.median(z[fit]**2)/.4549);Z[n]=np.clip(z,-3,3);V[n]=w*TRUST[n];J[n]=I
    names=list(Z);gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32));warp=lambda a,f:cv2.remap(a,gx+f[...,0],gy+f[...,1],cv2.INTER_LINEAR);wmean=lambda z,w:(z*w).sum(0)/np.maximum(w.sum(0),.4)
    def start(n):
        a=list(OUR.values());b=[(0,0)]*len(a)
        for k,q in FOUND[n].items():a.append(INNER[k]);b.append((q[0]-INNER[k][0],q[1]-INNER[k][1]))
        r=RBFInterpolator(np.array(a,float),np.array(b,float),kernel='thin_plate_spline',smoothing=1e-5);v,u=np.mgrid[0:H:23,0:W:24];q=r(np.c_[X0+u.ravel()*STEP,Y1-v.ravel()*STEP]).reshape(*u.shape,2);q*=np.minimum(1,.13/np.maximum(np.hypot(q[...,0],q[...,1]),1e-6))[...,None];return cv2.resize((q*[K,-K]).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    F0={n:start(n) for n in names};F={n:F0[n].copy() for n in names};flow=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);flow.setFinestScale(2);flow.setVariationalRefinementAlpha(60);u8=lambda a:np.clip(128+38*a,0,255).astype(np.uint8)
    both=lambda:(np.stack([warp(Z[n],F[n]) for n in names]),np.stack([warp(V[n],F[n]) for n in names]))
    for blur,reg,most in ((14,70,8),(10,55,12),(8,45,14)):
        for i,n in enumerate(names):
            z,w=both();o=np.arange(len(names))!=i;ref=G(wmean(z[o],w[o]),blur);k=np.minimum(w[o].sum(0),1)*np.minimum(w[i],1);f=flow.calc(u8(ref*1.8*k),u8(G(z[i],blur)*1.8*k),None);k=k*ease(.05,.5,np.abs(ref))+1e-4
            f=np.stack([G(f[...,j]*k,reg)/np.maximum(G(k,reg),.05) for j in (0,1)],-1);t=F[n]-F0[n]+.7*f;F[n]=F0[n]+t*np.minimum(1,most/np.maximum(np.hypot(t[...,0],t[...,1])*mm,1e-3))[...,None]
        # What all of them do together is no match but a drift.
        k=np.stack([warp(V[n],F[n]) for n in names])[...,None]+1e-3;d=(np.stack([F[n]-F0[n] for n in names])*k).sum(0)/k.sum(0);d=np.stack([G(d[...,j],30) for j in (0,1)],-1)
        for n in names:F[n]=F[n]-d
    z,w=both();T=w.sum(0);m=wmean(z,w);o=np.argsort(z,0);zs,ws=np.take_along_axis(z,o,0),np.take_along_axis(w,o,0);c=(np.cumsum(ws,0)-ws/2)/np.maximum(T,1e-3);c=np.maximum(0,1-np.abs(c-.5)/.36)*ws+1e-6;med=(zs*c).sum(0)/c.sum(0)
    # The light itself, moved the same way: what lies bright on every horse under an open sky, and what lies dark.
    lit=np.stack([warp(J[n],F[n]) for n in names]);o=np.argsort(lit,0);ls,ws=np.take_along_axis(lit,o,0),np.take_along_axis(w,o,0);c=(np.cumsum(ws,0)-ws/2)/np.maximum(T,1e-3);c=np.maximum(0,1-np.abs(c-.5)/.40)*ws+1e-6;light=.5*(ls*c).sum(0)/c.sum(0)+.5*wmean(lit,w)
    zb=np.stack([G(q,8) for q in z]);mb=wmean(zb,w);sd=np.sqrt((w*(zb-mb)**2).sum(0)/np.maximum(T,.4)+.02);agree=ease(.5,1.9,G(np.abs(mb)*np.sqrt(np.maximum(T,.01))/sd,12))
    # Only as far as the outline of nobody comes in, on a leg closer; and less on the barrel, whose ribs and dapples are every horse's own.
    far=distance_transform_edt(on>.5)*mm;leg=np.clip(ease(1.,.92,y)*ease(.40,.44,x)+ease(.95,.86,y)*ease(-.40,-.44,x),0,1);rib=ease(.33,.25,x)*ease(-.40,-.31,x);v=ease(16,52,far)*(1-leg)+ease(12,30,far)*leg;v=v*np.clip(T/1.6,0,1)**.7*(1-.6*rib)*(.25+.75*agree)
    im=np.stack([128+64*G(light,3),255*v,128+42*G(.5*m+.5*med,8)],-1);cv2.imwrite(HERE+'/mean.png',np.clip(cv2.resize(im.astype(np.float32),(W//2,H//2),interpolation=cv2.INTER_AREA)+.5,0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9]);print('mean.png',os.path.getsize(HERE+'/mean.png')//1024,'KB from',len(names),'horses')
def clay(out):
    """Our horse in clay before and with the mean, the whole and the borders alone."""
    import cv2,bound,photo,flesh
    b=bound.load();S=photo.Sheet(b);c=lambda a:np.asarray(a)[::2,::2];on,n3=c(S.on),c(S.n);X=np.stack([c(S.x),c(S.y),c(S.z)],-1)[on];N=n3[on];M=Mean(flesh.Relief(b));l=np.array([.15,.85,-.55]);l/=np.linalg.norm(l);o=[]
    for part in (None,False,True):
        im=np.zeros(on.shape);g=M(X,N,part)[1] if part is not None else 0*N;q=bound.unit(N-g);im[on]=np.clip(q@l,0,1)**.9*255;o.append(im[50:1000].astype(np.uint8))
    z=np.clip(128+70*M.z*M.w,0,255).astype(np.uint8)[50:1000];o=[cv2.resize(q,(1000,720),interpolation=cv2.INTER_AREA) for q in o[:1]+o[1:2]+[np.clip(128+90*M.light,0,255).astype(np.uint8)[50:1000],np.clip(im*np.exp(.45*M.light),0,255).astype(np.uint8)[50:1000]]];cv2.imwrite(out+'/clay.jpg',np.vstack([np.hstack(o[:2]),np.hstack(o[2:])]))
if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else None
    if out:os.makedirs(out,exist_ok=True)
    if 'only' not in sys.argv:make(out)
    if out:clay(out)

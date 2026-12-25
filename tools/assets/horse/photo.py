"""python3 photo.py OUT-DIR [BODY]          pictures of every step, to look at
Form and colour of the coat out of photographs of living horses.

Lines drawn by hand on shoulder and thigh were seen as invented by every stranger, and the more of them, the surer
they were. So the skin comes from life. A photograph of a horse from the side is laid on ours by pairs of points
(PHOTOS), bent by a thin plate, and looked at on a sheet of one millimetre that shows our horse from his right side.

Form: hair of one colour is as bright as its skin leans to the light, and a hill is a little brighter than a valley.
Both together can be turned round exactly (slopes()), wave by wave: what comes out is the hill whose light and shade are
those of the photograph. Lit from above, as every show ground is, our horse then shows what the photograph shows.
Colour: what is left after the light is taken out: darker, redder, dusty.

form(X,N) and tone(X,N) give it for places on the left half of the body, with how far they can be trusted.
muscle.py writes the first into form.webp and work.webp, pigment.py the second into pigment.webp.
The photographs are not in git (skins/sources.md says who took them), what is made of them is."""
import os,sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt,zoom
from scipy.interpolate import RBFInterpolator
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
SKINS=os.environ.get('SKINS','/mnt/project-files/horse/skins/photos')
X0,Y1,K,W,H=-1.08,2.28,1000.,2640,2300          # the sheet: metres ahead and up to its points
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
# pairs: a point of the photograph, the same point of our standing horse (ahead, up). keep: what of the photograph is
# horse and nothing else. drop: hair, straps, marks. light: where it comes from, ahead and up. how: weight for the form by place.
PHOTOS={
 # A stallion under thin skin, sun from above. Trunk, quarter, foreleg, hock.
 'chestnut-body-close':dict(light=(-.25,1.),gain=.62,pairs=[
  # back and croup
  ((444,172),(-.780,1.580)),((501,147),(-.730,1.592)),((601,119),(-.640,1.610)),((687,94),(-.560,1.621)),((801,84),(-.430,1.612)),((900,80),(-.330,1.592)),((1050,79),(-.190,1.576)),((1193,82),(-.050,1.566)),((1336,84),(.090,1.580)),((1450,75),(.200,1.616)),((1550,63),(.300,1.640)),((1636,43),(.380,1.673)),
  # buttock, back of the thigh, cord of the hock
  ((401,250),(-.905,1.465)),((372,290),(-.955,1.400)),((359,397),(-.987,1.275)),((369,469),(-.974,1.190)),((394,583),(-.944,1.090)),((423,697),(-.905,.995)),((448,783),(-.870,.905)),((451,840),(-.854,.820)),((441,897),(-.860,.755)),((423,961),(-.874,.695)),((398,1040),(-.908,.612)),((384,1090),(-.931,.560)),((398,1154),(-.909,.500)),((405,1226),(-.895,.450)),((412,1297),(-.877,.400)),
  # point of the hip, front of the thigh, knee-cap, front of the leg
  ((845,190),(-.418,1.490)),((797,300),(-.436,1.385)),((792,390),(-.446,1.290)),((770,470),(-.460,1.195)),((766,560),(-.470,1.095)),((760,615),(-.468,1.000)),((740,660),(-.490,.930)),((701,697),(-.535,.885)),((644,811),(-.615,.800)),((616,876),(-.640,.750)),((576,976),(-.695,.683)),((551,1040),(-.732,.625)),((548,1097),(-.752,.595)),((523,1161),(-.779,.540)),((505,1211),(-.784,.490)),((505,1297),(-.786,.400)),
  # belly
  ((795,606),(-.440,1.030)),((894,722),(-.370,.972)),((994,765),(-.260,.925)),((1116,801),(-.130,.882)),((1250,814),(.010,.866)),((1321,809),(.085,.867)),((1450,786),(.220,.876)),((1575,761),(.355,.893)),
  # last rib, crease behind the elbow, elbow, lower edge of the shoulder
  ((960,350),(-.300,1.310)),((1607,557),(.388,1.085)),((1600,420),(.385,1.225)),((1675,572),(.448,1.050)),((1764,625),(.560,1.040)),((1850,607),(.655,1.105)),
  # breast, blade
  ((1850,789),(.670,.894)),((1950,754),(.752,.945)),((1764,193),(.540,1.480)),((1907,357),(.692,1.325)),((1968,486),(.765,1.240)),
  # foreleg: front edge, back edge
  ((1871,650),(.664,1.030)),((1857,757),(.660,.905)),((1829,864),(.661,.800)),((1807,950),(.662,.715)),((1793,1029),(.670,.640)),((1779,1114),(.679,.560)),((1764,1179),(.678,.490)),
  ((1661,757),(.412,.905)),((1663,857),(.456,.808)),((1663,979),(.508,.688)),((1660,1043),(.529,.615)),((1654,1079),(.535,.560)),((1664,1157),(.556,.500)),((1663,1214),(.566,.455))],
  keep=[(440,176),(601,121),(801,87),(1050,83),(1336,88),(1550,67),(1660,45),(1690,120),(1800,140),(1880,190),(1935,250),(1900,340),(1965,470),(1990,560),(1960,640),(1950,750),(1850,787),(1830,860),(1805,950),(1790,1030),(1775,1115),(1768,1160),(1668,1160),(1657,1080),(1664,980),(1664,860),(1662,760),(1575,757),(1450,782),(1321,805),(1250,810),(1116,797),(994,761),(900,716),(820,620),(795,602),(762,615),(738,657),(698,697),(641,811),(613,876),(573,976),(549,1040),(545,1097),(520,1161),(502,1211),(502,1330),(415,1330),(408,1226),(401,1154),(388,1090),(402,1040),(427,961),(445,897),(455,840),(452,783),(427,697),(398,583),(373,469),(363,397),(376,290),(405,252)],
  # the shade of a tree lies over the belly: what is in it is compared only with itself
  shade=[[(860,520),(960,506),(1010,512),(1060,560),(1130,590),(1160,640),(1260,680),(1330,695),(1450,690),(1560,665),(1610,660),(1640,840),(860,840)]],
  # locks of the mane, the end of a branch, the soft ground of the picture in front
  drop=[[(1640,20),(1700,20),(1790,120),(1850,150),(1960,260),(1990,300),(1935,340),(1885,385),(1868,378),(1925,300),(1880,200),(1800,150),(1740,110),(1690,95),(1650,60)],[(1690,1190),(1800,1100),(2048,1000),(2048,1365),(1600,1365)]]),
 # A chestnut before a white wall in the light of a door: the neck without a mane over it.
 'chestnut-stable':dict(light=(.75,.65),gain=.9,pairs=[
  ((593,179),(1.060,2.082)),((683,216),(.945,2.048)),((777,263),(.840,1.988)),((862,337),(.715,1.905)),((946,384),(.600,1.826)),((1040,442),(.455,1.718)),((1114,465),(.340,1.660)),((1283,442),(.100,1.580)),
  ((554,479),(1.010,1.738)),((598,542),(.975,1.655)),((635,600),(.930,1.555)),((672,674),(.888,1.470)),((688,753),(.850,1.365)),((704,816),(.834,1.250)),((730,868),(.836,1.140)),((756,905),(.812,1.035)),
  ((825,921),(.664,1.000)),((835,1047),(.661,.820)),((840,1153),(.664,.690)),((956,953),(.412,.905)),((930,1079),(.480,.750)),((914,1205),(.533,.600)),((967,879),(.395,1.040)),((1100,945),(.220,.876)),((1250,945),(.050,.866))],
  keep=[(600,190),(690,230),(780,275),(862,350),(950,398),(1040,452),(1114,474),(1283,452),(1250,935),(1100,935),(960,940),(930,1000),(915,1130),(850,1130),(832,930),(770,900),(745,870),(714,816),(698,753),(682,674),(645,600),(608,542),(566,482),(556,430),(570,330),(580,240)],
  drop=[]),
 # A bay under a grey sky: nearly pure colour.
 'bay-profile-b':dict(light=(0.,1.),gain=.5,pairs=[
  ((353,450),(-.800,1.577)),((400,426),(-.740,1.590)),((500,397),(-.620,1.614)),((600,392),(-.500,1.624)),((753,427),(-.330,1.592)),((880,472),(-.130,1.571)),((960,488),(0.,1.565)),((1035,475),(.110,1.583)),((1110,447),(.330,1.655)),
  ((290,497),(-.900,1.475)),((267,587),(-.985,1.310)),((272,640),(-.984,1.240)),((307,693),(-.962,1.140)),((360,800),(-.915,1.020)),((430,913),(-.862,.880)),((440,980),(-.854,.790)),((447,1060),(-.880,.680)),((465,1127),(-.908,.610)),
  ((620,520),(-.420,1.490)),((625,640),(-.418,1.340)),((617,768),(-.452,1.130)),((595,802),(-.470,1.010)),((553,913),(-.560,.865)),((543,980),(-.622,.790)),((533,1060),(-.690,.690)),((540,1127),(-.745,.605)),((543,1187),(-.776,.550)),
  ((645,800),(-.430,1.000)),((680,847),(-.370,.972)),((747,887),(-.290,.938)),((807,920),(-.190,.900)),((880,940),(-.080,.873)),((967,947),(.060,.866)),((1100,940),(.275,.882)),((1172,938),(.385,.897)),
  ((1170,850),(.390,1.060)),((1200,903),(.425,1.000)),((1307,893),(.645,1.055)),((1425,700),(.833,1.250)),((1425,745),(.836,1.140)),((1400,823),(.806,1.025)),((1373,877),(.760,.952)),((1343,903),(.690,.905)),
  ((1467,677),(.880,1.440)),((1500,637),(.930,1.555)),((1537,607),(1.000,1.700)),
  ((1340,950),(.662,.880)),((1307,1050),(.661,.750)),((1293,1117),(.668,.650)),((1288,1197),(.680,.540)),((1283,1263),(.665,.450)),((1203,963),(.440,.850)),((1212,1030),(.480,.750)),((1218,1100),(.516,.660)),((1217,1150),(.535,.585)),((1215,1230),(.560,.480)),((1230,1317),(.572,.380))],
  keep=[(358,456),(400,434),(500,404),(600,399),(753,434),(880,478),(960,494),(1040,480),(1130,470),(1150,510),(1200,560),(1290,610),(1370,600),(1420,625),(1470,660),(1430,700),(1430,745),(1398,822),(1370,872),(1340,905),(1335,950),(1303,1050),(1289,1117),(1284,1197),(1279,1263),(1234,1310),(1219,1230),(1221,1150),(1222,1100),(1216,1030),(1207,963),(1180,925),(1100,934),(967,941),(880,934),(807,914),(747,881),(680,841),(645,793),(617,780),(592,802),(549,913),(539,980),(529,1060),(500,1180),(470,1100),(451,1050),(445,980),(434,913),(364,800),(311,693),(277,640),(272,587),(294,502)],
  drop=[]),
 # The head of a bay in the shade of a tree, half turned to us. Halter, blaze, eye and nostril are left out.
 'bay-head-close':dict(light=(.25,1.),gain=.55,pairs=[
  ((880,605),(1.240,1.853)),((913,595),(1.265,1.868)),((920,637),(1.270,1.826)),((970,645),(1.296,1.838)),
  ((600,833),(1.020,1.738)),((637,875),(1.040,1.705)),((700,953),(1.090,1.642)),((767,990),(1.145,1.605)),((853,1055),(1.205,1.545)),((947,1085),(1.255,1.500)),((1060,1207),(1.283,1.462)),((1107,1258),(1.303,1.428)),((1187,1247),(1.360,1.420)),
  ((1047,1120),(1.310,1.517)),((1173,1227),(1.378,1.443)),((1233,1207),(1.402,1.442)),
  ((1300,1053),(1.466,1.540)),((1273,985),(1.452,1.592)),((1240,950),(1.428,1.632)),((1187,860),(1.390,1.690)),((1140,773),(1.352,1.760)),((1112,700),(1.330,1.820)),
  ((1157,1060),(1.400,1.520)),((1195,1015),(1.430,1.556)),((1215,1130),(1.420,1.474)),((1223,1080),(1.438,1.510)),
  ((840,280),(1.198,2.058)),((703,273),(1.094,2.070)),((747,316),(1.145,2.030)),((612,420),(1.010,1.965)),((605,620),(.998,1.860)),((1000,440),(1.285,1.950))],
  keep=[(640,340),(700,318),(745,330),(850,300),(895,335),(905,420),(985,480),(1025,560),(1060,650),(1090,690),(1105,745),(1100,800),(1120,850),(1165,960),(1210,1010),(1235,1070),(1245,1120),(1238,1190),(1180,1215),(1100,1240),(1062,1190),(1020,1130),(950,1070),(860,1040),(770,975),(705,935),(650,870),(638,800),(632,600),(625,450)],
  drop=[[(590,280),(735,300),(690,660),(590,660)],[(718,315),(756,315),(744,500),(728,625),(670,625),(680,500)],[(648,622),(744,622),(744,706),(648,706)],[(648,668),(710,680),(684,790),(676,945),(626,912),(622,800)],[(685,690),(735,666),(803,762),(916,868),(932,918),(882,926),(757,812)],[(870,850),(952,848),(1172,768),(1196,836),(1000,914),(990,964),(925,992),(868,964)],[(884,930),(943,965),(894,1100),(830,1110),(832,1036)],
   [(1092,680),(1120,790),(1108,830),(1140,900),(1165,960),(1215,1010),(1225,1060),(1248,1130),(1330,1130),(1330,850),(1200,680)],[(862,592),(900,572),(950,585),(1000,650),(935,668),(878,640)],[(1140,1010),(1190,992),(1240,1035),(1240,1155),(1190,1150),(1145,1085)],[(900,330),(960,330),(1010,480),(960,470),(930,520),(912,450)],[(1000,1075),(1065,1085),(1200,1190),(1200,1270),(1050,1270)]])}
# Which photograph speaks where for the form: middle, half axes, weight. Beside them each has a small share everywhere.
def soft(x,y,q):return np.maximum.reduce([w*ease(1.25,.75,np.hypot((x-c[0])/r[0],(y-c[1])/r[1])) for c,r,w in q])
FORM={
 'chestnut-body-close':[((-.60,1.10),(.62,.70),1.),((.10,1.25),(.80,.55),1.),((.60,.80),(.30,.55),1.)],
 'chestnut-stable':[((.88,1.72),(.42,.42),1.6),((.78,1.40),(.13,.26),1.4)],
 'bay-profile-b':[((-.05,.93),(.40,.10),1.2)],
 'bay-head-close':[((1.24,1.76),(.30,.42),1.5)]}
class Sheet:
    """Our horse from the side on a sheet of one millimetre, and the photographs laid on him."""
    def __init__(s,b):
        import numba as nb
        @nb.njit(cache=True)
        def draw(P,F,V,W,H):
            zb=np.full((H,W),-1e9);im=np.zeros((H,W,V.shape[1]))
            for k in range(len(F)):
                a,b,c=P[F[k,0]],P[F[k,1]],P[F[k,2]];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
                if abs(d)<1e-9:continue
                for y in range(max(0,int(min(a[1],b[1],c[1]))),min(H-1,int(max(a[1],b[1],c[1])))+1):
                    for x in range(max(0,int(min(a[0],b[0],c[0]))),min(W-1,int(max(a[0],b[0],c[0])))+1):
                        t=((x+.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y+.5-a[1]))/d;u=((b[0]-a[0])*(y+.5-a[1])-(x+.5-a[0])*(b[1]-a[1]))/d
                        if t<0 or u<0 or t+u>1:continue
                        z=a[2]+t*(b[2]-a[2])+u*(c[2]-a[2])
                        if z>zb[y,x]:
                            zb[y,x]=z
                            for q in range(V.shape[1]):im[y,x,q]=V[F[k,0],q]*(1-t-u)+V[F[k,1],q]*t+V[F[k,2],q]*u
            return im,zb
        h=b.half;im,z=draw(np.c_[(b.p[:h,0]-X0)*K,(Y1-b.p[:h,1])*K,-b.p[:h,2]*K],b.left,b.n[:h],W,H)
        s.on=z>-1e8;s.n=unit(im);s.z=np.where(s.on,-z/K,9.);yy,xx=np.mgrid[0:H,0:W];s.x,s.y=X0+(xx+.5)/K,Y1-(yy+.5)/K
        # how squarely the skin faces the lens, and nothing at the very edge
        s.square=ease(.18,.50,-s.n[...,2])*s.on*ease(1,9,distance_transform_edt(s.on));s.laid={}
    def lay(s,name):
        """The photograph on the sheet, in light and not in numbers of the file, and where it may be trusted."""
        if name in s.laid:return s.laid[name]
        q=PHOTOS[name];im=Image.open(f'{SKINS}/{name}.jpg').convert('RGB');a=np.array([p[0] for p in q['pairs']],float);b=np.array([p[1] for p in q['pairs']],float)
        bend=RBFInterpolator(b,a,kernel='thin_plate_spline',smoothing=2e-5*len(a)*0+1e-6);st=20;gx,gy=np.meshgrid(np.arange(0,W+st,st),np.arange(0,H+st,st));G=bend(np.c_[X0+gx.ravel()/K,Y1-gy.ravel()/K]).reshape(*gx.shape,2)
        i=(np.mgrid[0:H,0:W]+.5)/st;to=np.stack([map_coordinates(G[...,k],i,order=1) for k in (0,1)])
        m=Image.new('L',im.size,0);D=ImageDraw.Draw(m);D.polygon(q['keep'],fill=255);[D.polygon(d,fill=0) for d in q['drop']]
        dark=Image.new('L',im.size,0);[ImageDraw.Draw(dark).polygon(d,fill=255) for d in q.get('shade',[])];dark=gaussian_filter(np.asarray(dark,np.float32)/255,5)
        m=ease(2,13,distance_transform_edt(np.asarray(m)>0));rgb=(np.asarray(im,np.float32)/255)**2.2;at=to[::-1]-.5
        o=np.stack([map_coordinates(rgb[...,k],at,order=1,mode='nearest') for k in range(3)],-1);w=map_coordinates(m,at,order=1,cval=0)
        s.laid[name]=o,w*s.square,map_coordinates(dark,at,order=1,cval=0);return s.laid[name]
def within(v,w,r):
    """A blur that takes nothing from where the weight is nothing."""
    return gaussian_filter(v*w,r)/np.maximum(gaussian_filter(w,r),1e-3)
def slopes(I,light,beta):
    """The hill whose picture this is. I: brightness as a logarithm, nothing where nothing is known. A wave that runs
    towards the light is bright on its side before it, one that runs across it on its back (beta says how much)."""
    h,w=I.shape;P=128;I=np.pad(I,P);F=np.fft.rfft2(I);fy=np.fft.fftfreq(I.shape[0],1/K)[:,None];fx=np.fft.rfftfreq(I.shape[1],1/K)[None];f=np.hypot(fx,fy);f[0,0]=1
    l=np.array(light,float);l/=np.hypot(*l);c=(fx*l[0]-fy*l[1])/f      # rows run down, the world runs up
    Z=F/(2*np.pi*f*(beta-1j*c));Z[0,0]=0;back=lambda q:np.fft.irfft2(q,I.shape)[P:P+h,P:P+w]
    return back(Z),back(2j*np.pi*fx*Z),-back(2j*np.pi*fy*Z)
# Places where the same light means less of a slope: the croup, where most of it was the sky; the knots of vessels in the thigh,
# which are pits from behind; the folds of a neck that turns to the camera. Middle, half axes, how much is taken off.
QUIET=[((-.62,1.50),(.36,.17),.45),((-.72,.96),(.15,.16),.45),((.87,1.62),(.12,.22),.40)]
def light(S,name,wide):
    """How much brighter a place is than what lies round it: the light on the hills, as a logarithm."""
    rgb,w,dark=S.lay(name);L=np.log(np.maximum(rgb@[.35,.5,.15],.004))
    # In the shade of a tree the skin is compared with other skin in that shade, and the edge between the two belongs to neither.
    edge=1-.93*(4*dark*(1-dark))**.5;lit=within(L,w*edge*(1-dark)+1e-6,wide*K);dim=within(L,w*edge*dark+1e-6,wide*K);return (L-lit*(1-dark)-dim*dark)*edge,w
def form(S,wide=.075,beta=.6,hard=False):
    """Height in metres, slope ahead and up, the light itself, and trust, on the sheet. hard: a horse at work, whose vessels stand up."""
    G=0;T=0
    for name,places in FORM.items():
        q=PHOTOS[name];L,w=light(S,name,wide)
        # The grain of the hair and of the film is no form. A vein is five to nine millimetres wide and stays, what is a hand wide stays whole.
        small=.55 if name=='bay-head-close' else 1.;a,b,c=(gaussian_filter(L,r*small) for r in (1.6,4.,9.));L=c+(1. if hard else .8)*(b-c)+(.75 if hard else .5)*(a-b);L=.60*np.tanh(L/.60)*w*(1-soft(S.x,S.y,QUIET))
        z,gx,gy=slopes(L,q['light'],beta);v=(soft(S.x,S.y,places)+1e-4)*w;G=G+np.stack([z,gx,gy,L/q['gain']])*q['gain']*v;T=T+v
    return G/np.maximum(T,1e-3),np.clip(T,0,1)*ease(0,.25,T)
def pick(S,v,X):return map_coordinates(v,[(Y1-X[:,1])*K-.5,(X[:,0]-X0)*K-.5],order=1,mode='nearest')
def seen(S,X,N):
    """1 for skin that the lens saw, 0 for what lies behind it: the inside of a leg, the belly behind the stifle."""
    return ease(.030,.012,np.abs(X[:,2]-pick(S,S.z,X)))*ease(-.10,-.35,N[:,2])
def on_skin(S,X,N,made):
    """Slope as a vector on the skin, height, light and trust at places of the left half."""
    G,T=made;t=pick(S,T,X)*seen(S,X,N);z,gx,gy,l=(pick(S,q,X) for q in G);g=np.c_[gx,gy,0*gx];return g-N*(g*N).sum(1)[:,None],z,l,t
def tone(S,name='bay-profile-b'):
    """The colour of the coat without the light: -1 plum and dark, 0 the plain coat, 1 orange and thin; the grain on it
    (dapples, creases, dust); and how far each of the two can be trusted."""
    # On the head the shine of the sky is all over the nasal bone and round the eye, and the light has more to do with bone than with the way up.
    rgb,w,_=S.lay(name);L=np.log(np.maximum(rgb@[.35,.5,.15],.002));C=np.log(np.maximum(rgb[...,0],.002)/np.maximum(rgb[...,2],.002));fit=(w>.8)&(S.y>1.0)
    # The sky lights the back more than the belly. What of the brightness goes with the slope of our own body is light and goes away.
    n=S.n[...,1];A=np.stack([np.ones(fit.sum()),n[fit],n[fit]**2,C[fit],C[fit]**2],1);k=np.linalg.lstsq(A,L[fit],rcond=None)[0];L=L-np.clip(k[1]*n+k[2]*n*n,-.8,.8)
    big=[within(v,w+1e-6,8.) for v in (L,C)];mid=[np.median(v[fit]) for v in big];t=.85*(big[1]-mid[1])/np.std(big[1][fit])+.45*(big[0]-mid[0])/np.std(big[0][fit])
    # The dark belt under the triceps is shade and no colour.
    t=np.tanh(.62*t);belt=soft(S.x,S.y,[((.55,1.03),(.17,.06),1.)]);t=t*(1-belt)+np.maximum(t,-.30)*belt;grain=gaussian_filter(L,.8)-within(L,w+1e-6,12.)
    # A patch goes on under a strap and under the end of a lock: what lies within two fingers of skin that was seen is guessed from it.
    round_=ease(.12,.55,gaussian_filter(w,16.))*S.on;t=t*w+(1-w)*within(t,w+1e-6,20.);return t,np.tanh(grain/.30)*w,np.maximum(w,.9*round_*ease(.10,.40,-S.n[...,2])),w
def shade(gx,gy,n=None,light=(.0,.8,.6)):
    N=np.stack([-gx,-gy,np.ones_like(gx)],-1) if n is None else n*[1,1,-1]+np.stack([-gx,-gy,0*gx],-1);l=unit(np.array(light));return np.clip(unit(N)@l,0,1)
if __name__=='__main__':
    out=sys.argv[1];b=bound.load(sys.argv[2] if len(sys.argv)>2 else bound.BODY);S=Sheet(b);os.makedirs(out,exist_ok=True)
    save=lambda n,a:Image.fromarray((np.clip(a,0,1)*255).astype('u1')).resize((W*3//5,H*3//5),Image.LANCZOS).save(f'{out}/{n}.jpg',quality=88)
    clay=shade(0*S.x,0*S.x,S.n)
    for n in os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else PHOTOS:
        rgb,w,_=S.lay(n);save('laid-'+n,(rgb**(1/2.2))*(.35+.65*w[...,None])*S.on[...,None]+(~S.on[...,None])*clay[...,None]*0+(.35*(1-w)*S.on*clay)[...,None])
    for n in ('bay-profile-b','bay-head-close'):c,d,_,w=tone(S,n);save('tone-'+n,(.5+.5*c)*w);save('grain-'+n,(.5+.5*d)*w)
    g,t=form(S);save('slope',.5+.9*(shade(g[1]*t,g[2]*t)-.8));save('clay-before',clay*S.on);save('clay-after',shade(g[1]*t,g[2]*t,S.n)*S.on);print('slope',np.percentile(np.hypot(g[1],g[2])[t>.5],[50,90,99,99.9]).round(3),'height mm',np.percentile(g[0][t>.5]*1e3,[1,10,50,90,99]).round(2))

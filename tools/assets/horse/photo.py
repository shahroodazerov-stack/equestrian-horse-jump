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
 # A sport horse with his head in the grass under an even sky: the second pattern of colour, and the clean borders of shoulder and arm.
 'bay-grazing':dict(light=(0.,1.),gain=.95,pairs=[
  ((445,288),(-.780,1.585)),((500,262),(-.700,1.603)),((600,235),(-.530,1.622)),((700,235),(-.360,1.600)),((800,248),(-.200,1.576)),((900,256),(-.040,1.566)),((1000,252),(.100,1.580)),((1080,235),(.200,1.616)),((1150,218),(.300,1.645)),((1200,216),(.360,1.668)),
  ((372,380),(-.930,1.430)),((352,465),(-.985,1.310)),((360,530),(-.985,1.220)),((380,620),(-.955,1.110)),((400,700),(-.910,1.000)),
  ((690,290),(-.418,1.490)),((640,590),(-.440,1.060)),((590,620),(-.490,1.020)),((540,660),(-.530,.920)),((520,700),(-.570,.870)),((495,750),(-.620,.800)),((465,800),(-.660,.730)),
  ((670,620),(-.400,1.000)),((700,648),(-.360,.968)),((750,678),(-.280,.935)),((800,695),(-.190,.900)),((900,708),(-.030,.870)),((1000,702),(.130,.868)),((1080,702),(.270,.882)),
  ((1090,715),(.405,.900)),((1100,800),(.480,.748)),((1098,835),(.508,.688)),((1098,910),(.534,.580)),((1107,953),(.568,.450)),((1102,1016),(.574,.335)),((1087,1096),(.555,.168)),((1125,1163),(.600,.112)),
  ((1205,710),(.660,.905)),((1185,780),(.661,.800)),((1170,860),(.671,.634)),((1169,921),(.681,.530)),((1156,957),(.661,.440)),((1151,1016),(.645,.320)),((1156,1089),(.663,.200)),((1177,1126),(.691,.120)),((1201,1147),(.724,.086)),
  ((1310,580),(.800,1.250)),((1330,653),(.800,1.090)),((1300,665),(.770,.990)),((1065,510),(.390,1.220)),((1090,650),(.420,1.010)),((1170,635),(.550,1.045)),((1200,610),(.620,1.085))],
  keep=[(430,296),(500,268),(600,241),(700,241),(800,254),(900,262),(1000,258),(1080,241),(1150,224),(1200,230),(1275,345),(1365,450),(1410,570),(1370,640),(1320,650),(1290,655),(1200,700),(1180,780),(1165,860),(1165,921),(1152,957),(1147,1016),(1152,1089),(1173,1127),(1194,1145),(1128,1159),(1108,1130),(1092,1100),(1097,1070),(1106,1016),(1111,953),(1103,912),(1103,870),(1105,800),(1095,715),(1080,697),(1000,697),(900,702),(800,690),(750,672),(700,642),(675,615),(640,585),(600,600),(590,612),(540,655),(515,700),(490,750),(462,795),(440,780),(410,700),(387,620),(366,530),(358,465),(378,385),(400,380)],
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
 'bay-grazing':[((-.05,1.24),(1.00,.46),2.2),((.55,1.25),(.34,.40),2.2),((.62,.33),(.20,.34),4.)],
 'chestnut-body-close':[((-.62,.72),(.42,.40),2.6),((.58,.70),(.30,.42),2.6),((.10,1.25),(.80,.55),.25)],
 'chestnut-stable':[((.90,1.74),(.40,.42),2.),((.80,1.50),(.12,.18),.8)],
 'bay-profile-b':[((-.05,.93),(.40,.10),.8)],
 'bay-head-close':[((1.24,1.76),(.30,.42),1.5)]}
VESSELS='chestnut-body-close'     # the thinnest skin of them all: its vessels lie under the coat of every photograph
def cut(im,q,to):
    """What the photograph shows at these places of it, in light and not in numbers of the file, how far it is horse, and what lies in a shade."""
    m=Image.new('L',im.size,0);D=ImageDraw.Draw(m);D.polygon(q['keep'],fill=255);[D.polygon(d,fill=0) for d in q.get('drop',[])]
    dark=Image.new('L',im.size,0);[ImageDraw.Draw(dark).polygon(d,fill=255) for d in q.get('shade',[])];dark=gaussian_filter(np.asarray(dark,np.float32)/255,5)
    m=ease(2,13,distance_transform_edt(np.asarray(m)>0));rgb=(np.asarray(im,np.float32)/255)**2.2;at=to[::-1]-.5
    # What lies on the skin but does not hide much of it, a stroke of chalk or a leaf, is filled from round about: a hole had a dark rectangle for an edge.
    if q.get('mend'):
        o=Image.new('L',im.size,0);[ImageDraw.Draw(o).polygon(d,fill=255) for d in q['mend']];o=np.clip(1.6*gaussian_filter((np.asarray(o)>0).astype(np.float32),2),0,1);bare=(o<.02).astype(np.float32)
        k=np.maximum(gaussian_filter(bare,16),1e-3);rgb=np.stack([rgb[...,c]*(1-o)+gaussian_filter(rgb[...,c]*bare,16)/k*o for c in range(3)],-1)
    return np.stack([map_coordinates(rgb[...,k],at,order=1,mode='nearest') for k in range(3)],-1),map_coordinates(m,at,order=1,cval=0),map_coordinates(dark,at,order=1,cval=0)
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
        s.b=b;s.hard=False;s.lenses=None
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
        o,w,dark=cut(im,q,to);s.laid[name]=o,w*s.square,dark;return s.laid[name]
    def others(s):
        if s.lenses is None:s.lenses=[Lens(s.b,n) for n in LENS];[print(L.report) for L in s.lenses]
        return s.lenses
    def pick(s,v,X):return pick(s,v,X)
    def seen(s,X,N):return seen(s,X,N)

# From any other side. eye, to, turn, zoom: where the photographer stood and looked, guessed; pairs: a point of the photograph,
# the same point in the picture of our horse from there (python3 photo.py OUT draws it, "guess-NAME", with the numbers on it).
# The lens is then fitted to the pairs, and a thin plate bends what is left. mirror: he shows his right side.
LENS={
 # Another one three quarters from behind under a soft sky: quarter, the groove behind the biceps, stifle, gaskin.
 'bay-quarters-behind':dict(eye=(-4.75,1.5,4.05),to=(-.15,.85,.2),zoom=4700,mirror=1,faces=(.25,.60),light=(0.,1.),gain=.8,places=[((-.68,1.15),(.40,.62),1.),((-.80,.42),(.22,.36),1.)],pairs=[
  ((790,35),(738,72)),((699,62),(630,80)),((595,104),(535,108)),((903,48),(850,100)),((999,69),(908,118)),((995,140),(916,182)),((1000,185),(924,218)),
  ((657,285),(583,300)),((653,369),(581,375)),((668,446),(588,470)),((699,523),(605,550)),((945,492),(886,490)),((911,569),(870,600)),((880,623),(830,665)),((841,692),(770,720)),((822,769),(760,780)),((795,831),(725,840)),((780,885),(684,890)),
  ((761,1000),(675,1010)),((795,1138),(662,1100)),((822,1230),(665,1200)),((653,562),(545,625)),((692,669),(570,690)),((695,715),(585,740)),((680,792),(590,810)),((649,869),(560,920)),((645,904),(552,965)),((668,985),(580,1030)),((699,1085),(602,1100)),((722,1200),(606,1200)),((749,1300),(614,1310)),
  ((888,612),(890,635)),((1022,669),(1000,652))],
  keep=[(625,108),(705,72),(800,45),(903,58),(995,80),(992,140),(994,230),(985,346),(945,430),(938,500),(904,569),(873,623),(834,692),(815,769),(788,831),(773,885),(754,962),(754,1023),(788,1138),(812,1225),(756,1290),(729,1200),(706,1085),(675,985),(652,904),(656,869),(687,792),(702,715),(699,669),(660,562),(640,500),(615,420),(592,330),(590,250),(598,180)],
  mend=[[(932,104),(972,104),(972,124),(932,124)],[(835,505),(880,505),(885,600),(850,600)]]),
 # A bay with thin skin right from behind, the tail blown aside: gaskin, cord of the hock, cannon. Of his thigh the picture kept only grain.
 'bay-from-behind':dict(eye=(-8.78,1.6,-1.68),to=(-.9,1.04,-.29),zoom=6020,faces=(.62,.90),light=(0.,1.),gain=.62,wide=.055,fine=1.7,places=[((-.86,.58),(.22,.40),1.)],pairs=[
  ((970,824),(984,712)),((968,905),(992,810)),((967,997),(987,950)),((952,1058),(966,1028)),((940,604),(942,587)),((860,608),(850,592)),((814,628),(810,609)),((779,662),(757,647)),((752,689),(724,681)),
  ((735,801),(706,800)),((739,901),(722,900)),((745,1001),(725,1000)),((748,1101),(750,1095)),((761,1201),(792,1200)),((779,1301),(826,1300)),((779,1374),(820,1372)),((783,1428),(815,1420)),((791,1500),(831,1485)),((779,1597),(832,1580)),((752,1674),(811,1640)),((750,1720),(808,1672)),
  ((921,1097),(950,1085)),((891,1131),(938,1135)),((871,1151),(930,1160)),((855,1201),(915,1207)),((846,1251),(905,1262)),((846,1301),(900,1320)),((856,1366),(902,1350)),((860,1389),(901,1372)),((856,1443),(878,1420)),((833,1497),(868,1465)),((818,1558),(866,1545)),((810,1635),(870,1610)),((811,1697),(880,1650)),((802,1828),(875,1765)),((714,1820),(780,1760)),
  ((829,1370),(872,1360)),((825,1251),(872,1250)),((1129,712),(1160,705)),((1148,905),(1165,900)),((1151,1058),(1147,1050))],
  keep=[(757,700),(742,800),(746,900),(752,1000),(755,1100),(768,1200),(786,1300),(786,1374),(790,1428),(798,1500),(786,1597),(760,1674),(757,1700),(805,1697),(804,1635),(812,1558),(826,1497),(849,1443),(852,1389),(849,1366),(839,1301),(839,1251),(848,1201),(864,1151),(884,1125),(914,1092),(944,1050),(955,997),(950,905),(940,850),(938,790),(920,740),(860,700)]),
 # A chestnut from ahead, a step to his right side: the two breast muscles with the groove between them, the fold before the forearm.
 # The collar, a stroke of chalk and a dark spot on the leg are cut out.
 'chestnut-front':dict(eye=(3.45,1.58,1.05),to=(.85,1.62,.08),zoom=2900,mirror=1,faces=(.25,.60),light=(0.,1.),gain=.62,places=[((.93,1.12),(.20,.34),1.),((.78,.70),(.16,.20),.8)],pairs=[
  ((628,1500),(753,1500)),((630,1560),(748,1560)),((622,1640),(733,1640)),((597,1738),(708,1728)),((230,1400),(355,1400)),((240,1500),(360,1500)),((265,1600),(398,1610)),((275,1700),(400,1700)),((280,1800),(420,1790)),((300,1900),(455,1900)),((312,2000),(478,2000)),
  ((428,1805),(593,1716)),((425,1900),(565,1900)),((420,2000),(560,2000)),((640,1830),(740,1840)),((645,1900),(755,1900)),((812,1400),(922,1430)),((812,1500),(912,1520)),((812,1600),(876,1605)),((810,1700),(878,1700)),((805,1800),(870,1800)),
  ((500,1793),(640,1735)),((418,1690),(545,1655)),((445,1632),(500,1610))],
  keep=[(245,1400),(300,1395),(440,1412),(520,1392),(636,1392),(650,1440),(650,1650),(612,1725),(560,1748),(500,1780),(436,1795),(416,1840),(412,2000),(322,2000),(310,1900),(292,1800),(287,1700),(276,1600),(252,1500)],
  mend=[[(498,1452),(560,1447),(606,1424),(626,1424),(626,1452),(566,1472),(498,1476)],[(280,1735),(345,1735),(345,1870),(280,1870)]],drop=[[(625,1340),(705,1340),(705,1430),(625,1430)]])}
class Lens:
    """Our horse as the lens of one photograph saw him, a millimetre a point, with the photograph laid on. It has what a Sheet has."""
    def __init__(s,b,name,guess=False):
        import numba as nb
        from scipy.optimize import least_squares
        @nb.njit(cache=True)
        def draw(P,F,V,W,H):
            zb=np.full((H,W),1e9);im=np.zeros((H,W,V.shape[1]))
            for k in range(len(F)):
                a,b,c=P[F[k,0]],P[F[k,1]],P[F[k,2]];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
                if abs(d)<1e-9:continue
                for y in range(max(0,int(min(a[1],b[1],c[1]))),min(H-1,int(max(a[1],b[1],c[1])))+1):
                    for x in range(max(0,int(min(a[0],b[0],c[0]))),min(W-1,int(max(a[0],b[0],c[0])))+1):
                        t=((x+.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y+.5-a[1]))/d;u=((b[0]-a[0])*(y+.5-a[1])-(x+.5-a[0])*(b[1]-a[1]))/d
                        if t<0 or u<0 or t+u>1:continue
                        z=a[2]+t*(b[2]-a[2])+u*(c[2]-a[2])
                        if z<zb[y,x]:
                            zb[y,x]=z
                            for q in range(V.shape[1]):im[y,x,q]=V[F[k,0],q]*(1-t-u)+V[F[k,1],q]*t+V[F[k,2],q]*u
            return im,zb
        q=s.q=LENS[name];s.name=name;s.im=Image.open(f'{SKINS}/{name}.jpg').convert('RGB');w,h=s.im.size;s.flip=np.array([1,1,-1. if q.get('mirror') else 1.])
        p,n=b.p*s.flip,b.n*s.flip;e,t=np.array(q['eye'],float),np.array(q['to'],float);D=np.linalg.norm(t-e);d=(t-e)/D
        cam=np.r_[np.arctan2(d[2],d[0]),np.arcsin(d[1]),np.radians(q.get('turn',0)),e,np.log(q['zoom'])];s.mid=np.array([w/2,h/2])
        im,z=draw(s.see(cam,p),b.f,np.c_[p,n],w,h);on=z<1e8;s.guess=im,on
        if guess:return
        uv=np.array([k[0] for k in q['pairs']],float);at=np.array([k[1] for k in q['pairs']],float)
        near=distance_transform_edt(~on,return_distances=False,return_indices=True);i=np.clip(np.round(at).astype(int),0,[w-1,h-1]);j=near[:,i[:,1],i[:,0]];X=im[j[0],j[1],:3]
        far=lambda c:np.r_[((s.see(c,X)[:,:2]-uv)/6.).ravel(),(c-cam)/[.6,.3,.15,1.5,.6,1.5,.35]*.5]
        c=least_squares(far,cam,loss='soft_l1').x;s.cam=c;left=s.see(c,X)[:,:2]-uv;D=np.linalg.norm(t-c[3:6]);s.k=1e3*D/np.exp(c[6])
        s.report=f'{name}: lens at {c[3:6].round(2)} m, {np.exp(c[6]):.0f} points, off by {np.median(np.hypot(*left.T)):.1f} in the middle and {np.hypot(*left.T).max():.1f} at most, 1 point is {s.k:.2f} mm'
        # the sheet: the part of the photograph with the horse in it, at a millimetre a point
        keep=np.array(q['keep'],float);s.o=np.maximum(keep.min(0)-20,0);s.W,s.H=(np.ceil((np.minimum(keep.max(0)+20,[w,h])-s.o)*s.k)).astype(int)
        S_=s.see(c,p);S_[:,:2]=(S_[:,:2]-s.o)*s.k;im,z=draw(S_,b.f,np.c_[p,n],s.W,s.H);s.on=z<1e8;s.n=unit(im[...,3:]);s.z=np.where(s.on,z,99.);s.x,s.y,s.across=im[...,0],im[...,1],im[...,2]
        r,u,d=s.axes(c);s.r,s.u,s.d=r,u,d;to=im[...,:3]-c[3:6];s.square=ease(.16,.46,-(s.n*unit(to)).sum(-1))*s.on*ease(1,9,distance_transform_edt(s.on))
        # Only the painted half counts, and nothing beyond the middle of him.
        s.square=s.square*ease(-.004,.012,-s.across*s.flip[2]);s.bend=RBFInterpolator((s.see(c,X)[:,:2]-s.o)*s.k,uv,kernel='thin_plate_spline',smoothing=q.get('soft',30.));s.laid={}
    def axes(s,c):
        d=np.array([np.cos(c[1])*np.cos(c[0]),np.sin(c[1]),np.cos(c[1])*np.sin(c[0])]);r=unit(np.cross(d,[0,1,0]));u=np.cross(r,d);a,b=np.cos(c[2]),np.sin(c[2]);return a*r+b*u,a*u-b*r,d
    def see(s,c,X):
        r,u,d=s.axes(c);v=X-c[3:6];z=np.maximum(v@d,.05);f=np.exp(c[6]);return np.c_[s.mid[0]+f*(v@r)/z,s.mid[1]-f*(v@u)/z,z]
    def lay(s,name=None):
        if s.laid:return s.laid[s.name]
        q=s.q;st=20;gx,gy=np.meshgrid(np.arange(0,s.W+st,st),np.arange(0,s.H+st,st));G=s.bend(np.c_[gx.ravel(),gy.ravel()]).reshape(*gx.shape,2);i=(np.mgrid[0:s.H,0:s.W]+.5)/st
        to=np.stack([map_coordinates(G[...,k],i,order=1) for k in (0,1)]);o,w,dark=cut(s.im,q,to);s.laid[s.name]=o,w*s.square,dark;return s.laid[s.name]
    def at(s,X):
        v=s.see(s.cam,X*s.flip);v[:,:2]=(v[:,:2]-s.o)*s.k;return v
    def pick(s,v,X):q=s.at(X);return map_coordinates(v,[q[:,1]-.5,q[:,0]-.5],order=1,mode='constant',cval=0.)
    def seen(s,X,N):
        q=s.at(X);z=map_coordinates(s.z,[q[:,1]-.5,q[:,0]-.5],order=1,mode='constant',cval=-99.);return ease(.030,.012,np.abs(q[:,2]-z))*ease(.10,.40,-(N*s.flip*unit(X*s.flip-s.cam[3:6])).sum(1))
    def on_skin(s,X,N,made):
        G,T=made;t=s.pick(T,X)*s.seen(X,N);z,gx,gy,l=(s.pick(q,X) for q in G);g=(gx[:,None]*s.r+gy[:,None]*s.u)*s.flip;return g-N*(g*N).sum(1)[:,None],z,l,t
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
def form(S,wide=.075,beta=.6,hard=False,shared=None):
    """Height in metres, slope ahead and up, the light itself, and trust, on the sheet. hard: a horse at work, whose vessels stand up.
    shared: where the mean of eleven horses (mean.py) gives the broad form. There this one keeps his vessels and folds and little of his patches."""
    G=0;T=0;V=0;S.hard=hard;S.shared=shared;own_=1-(0 if shared is None else shared(S.x,S.y).reshape(S.x.shape))
    for name,places in ({S.name:S.q['places']} if isinstance(S,Lens) else FORM).items():
        q=S.q if isinstance(S,Lens) else PHOTOS[name];L,w=light(S,name,q.get('wide',wide))
        # The grain of the hair and of the film is no form. A vein is five to nine millimetres wide and stays, what is a hand wide stays whole.
        small=.55 if name=='bay-head-close' else q.get('fine',1.);a,b,c=(gaussian_filter(L,r*small) for r in (1.6,4.,9.));calm=w*(1-soft(S.x,S.y,QUIET))
        if name==VESSELS:vein=slopes(.5*np.tanh((1.1 if hard else .8)*(b-c)/.5)*calm,q['light'],beta)
        # A broad bright place is mostly the sky in his coat and no hill. Taken as one it came back as a pale patch with a torn edge.
        broad=np.where(c>0,.17*np.tanh(c/.17),c)
        L=broad*(.35+.65*own_)+(1. if hard else .8)*(.75+.25*own_)*(b-c)+(.75 if hard else .5)*(a-b);L=.60*np.tanh(L/.60)*w*(1-soft(S.x,S.y,QUIET))
        z,gx,gy=slopes(L,q['light'],beta);v=(soft(S.x,S.y,places)+1e-4)*w
        if name==VESSELS:V=np.stack([*vein,.8*(b-c)*calm/q['gain']])*q['gain'];own=v
        G=G+np.stack([z,gx,gy,L/q['gain']])*q['gain']*v;T=T+v
    # Where another photograph gives the form the vessels come on top of it.
    return G/np.maximum(T,1e-3)+(V*(1-own/np.maximum(T,1e-3)) if VESSELS in S.laid else 0),np.clip(T,0,1)*ease(0,.25,T)
def pick(S,v,X):return map_coordinates(v,[(Y1-X[:,1])*K-.5,(X[:,0]-X0)*K-.5],order=1,mode='nearest')
def seen(S,X,N):
    """1 for skin that the lens saw, 0 for what lies behind it: the inside of a leg, the belly behind the stifle."""
    return ease(.030,.012,np.abs(X[:,2]-pick(S,S.z,X)))*ease(-.10,-.35,N[:,2])
def on_skin(S,X,N,made):
    """Slope as a vector on the skin, height, light and trust at places of the left half: from the side first, and
    where another lens looked at the skin more squarely, that one."""
    g,z,l,t=from_side(S,X,N,made);t=t*ease(.05,.40,-N[:,2])
    for L in S.others():
        g2,z2,l2,k=L.on_skin(X,N,form(L,hard=S.hard,shared=S.shared));k=ease(.05,.75,k)*ease(*L.q['faces'],-(N*L.flip*L.d).sum(1))*(1-.9*ease(.50,.80,-N[:,2]));n=k+(1-k)*t;m=np.maximum(n,1e-6);mix=lambda a,b:((b.T*k+a.T*(1-k)*t)/m).T
        g,l,z,t=mix(g,g2),mix(l,l2),mix(z,z2),n
    return g,z,l,t
def from_side(S,X,N,made):
    G,T=made;t=pick(S,T,X)*seen(S,X,N);z,gx,gy,l=(pick(S,q,X) for q in G);g=np.c_[gx,gy,0*gx];return g-N*(g*N).sum(1)[:,None],z,l,t
def tone(S,name='bay-profile-b'):
    """The colour of the coat without the light: -1 plum and dark, 0 the plain coat, 1 orange and thin; the grain on it
    (dapples, creases, dust); and how far each of the two can be trusted."""
    # On the head the shine of the sky is all over the nasal bone and round the eye, and the light has more to do with bone than with the way up.
    rgb,w,_=S.lay(name);L=np.log(np.maximum(rgb@[.35,.5,.15],.002));C=np.log(np.maximum(rgb[...,0],.002)/np.maximum(rgb[...,2],.002));fit=(w>.8)&(S.y>1.0)
    # The sky lights the back more than the belly. What of the brightness goes with the slope of our own body is light and goes away.
    n=S.n[...,1];A=np.stack([np.ones(fit.sum()),n[fit],n[fit]**2,C[fit],C[fit]**2],1);k=np.linalg.lstsq(A,L[fit],rcond=None)[0];L=L-np.clip(k[1]*n+k[2]*n*n,-.8,.8)
    big=[within(v,w+1e-6,8.) for v in (L,C)];mid=[np.median(v[fit]) for v in big];t=.95*(big[1]-mid[1])/np.std(big[1][fit])+.10*(big[0]-mid[0])/np.std(big[0][fit])  # how orange, and hardly how bright: that is light, and laid into the coat it was a stain
    # The dark belt under the triceps is shade and no colour.
    t=np.tanh(.62*t);belt=soft(S.x,S.y,[((.55,1.03),(.17,.06),1.)]);t=t*(1-belt)+np.maximum(t,-.30)*belt;grain=gaussian_filter(L,.8)-within(L,w+1e-6,12.)
    # A patch goes on under a strap and under the end of a lock: what lies within two fingers of skin that was seen is guessed from it.
    round_=ease(.12,.55,gaussian_filter(w,16.))*S.on;t=t*w+(1-w)*within(t,w+1e-6,20.);return t,np.tanh(grain/.30)*w,np.maximum(w,.9*round_*(ease(.10,.40,-S.n[...,2]) if isinstance(S,Sheet) else S.square)),w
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

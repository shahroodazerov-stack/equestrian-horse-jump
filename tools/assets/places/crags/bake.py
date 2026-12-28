# all rocks: solid, fewer triangles where nobody looks, light of the sky and shadow of the sun
import sys,time;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from where import WORK,SOURCES
import numpy as np,pymeshlab
from numba import njit,prange
from scipy import ndimage as nd
from solid import solid,dome,G,rock,X0,Y0,d
import json
from multiprocessing import Pool
AZ,EL=json.load(open(WORK+'suns.json')) if False else ((220,33),(243,14))
full=G.astype('f4').copy();HL=full.copy()
@njit(parallel=True,cache=True)
def sky(P,N,F,x0,y0,d,na,reach):
    o=np.zeros(len(P),np.float32)
    for q in prange(len(P)):
        s=0.
        for a in range(na):
            t=(a+.5)/na*6.2831853;cx,cy=np.cos(t),np.sin(t);best=0.
            px,py,pz=P[q,0]+N[q,0]*1.6,P[q,1]+N[q,1]*1.6,P[q,2]+N[q,2]*1.6+.4;r=2.
            while r<reach:
                i=int((px+cx*r-x0)/d+.5);j=int((py+cy*r-y0)/d+.5)
                if i<0 or j<0 or i>=F.shape[0] or j>=F.shape[1]:break
                e=(F[i,j]-pz)/r
                if e>best:best=e
                r*=1.12;r+=.5
            # what this slice of the sky gives a face that leans like this one
            nh=N[q,0]*cx+N[q,1]*cy;nz=N[q,2];th=np.arctan(best);c=np.cos(th);s_=np.sin(th)
            s+=max(0.,nz*(c*c)*.5+nh*.5*(1.5707963-th-s_*c))
        o[q]=s/na*2
    return o
@njit(parallel=True,cache=True)
def sun(P,N,F,x0,y0,d,cx,cy,tanel):
    o=np.zeros(len(P),np.float32)
    for q in prange(len(P)):
        px,py,pz=P[q,0]+N[q,0]*2.2,P[q,1]+N[q,1]*2.2,P[q,2]+N[q,2]*2.2+.3;r=2.5;m=1.
        while r<700:
            i=int((px+cx*r-x0)/d+.5);j=int((py+cy*r-y0)/d+.5)
            if i<0 or j<0 or i>=F.shape[0] or j>=F.shape[1]:break
            k=(pz+r*tanel-F[i,j])/(r*.03+1.2)
            if k<m:m=k
            if m<-1:break
            r+=1.5+r*.006
        o[q]=min(1.,max(0.,m*.5+.5))
    return o
r_=np.random.default_rng(4)
def block(y0,y1,x0,x1,cut=.24):
    # a block with broken corners, seen from above; sides as the photograph shows them
    a,b=x1-x0,y1-y0;c=lambda:cut*(.5+r_.random());return [(x0+a*c(),y0),(x1-a*c(),y0+.06*b*r_.random()),(x1,y0+b*c()),(x1-.05*a*r_.random(),y1-b*c()),(x1-a*c(),y1),(x0+a*c(),y1-.05*b*r_.random()),(x0,y1-b*c()),(x0+.05*a,y0+b*c())]
Tw=lambda y0,y1,x0,x1,h,t0,lean,gap=.9,cut=.24:(block(y0,y1,x0,x1,cut),h,t0,lean,gap)
SOUTH=[Tw(-109,-44,-278,-226,66,8,15,1.),Tw(-56,-1,-248,-199,33,10,9,1.2),Tw(-45,-27,-236,-210,53,30,3.5,1.),Tw(-50,-3,-250,-203,84.5,6,18,1.2),Tw(-91,-71,-266,-236,99.5,66,5,.8),Tw(-78,-47,-270,-231,101,58,7.5,1.1),Tw(16.5,27.5,-514,-502,50,20,3.5,.5)]
ROCK=dict(of='hollow',span=(-.42,.655),foot=((-.35,-1.2),(.65,.75)),keep=lambda P:(P[:,0]>-.62)&(P[:,0]<.72)&(P[:,1]>-1.42)&(P[:,1]<.92))
ramp=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def two(P):
    # the smaller of the two heads is as high as its neighbour here
    g=(P[:,2]>.24)&(P[:,0]>-.085)&(P[:,0]<-.03);P[:,2]+=.09*ramp(P[:,0],-.03,-.085)*ramp(P[:,2],.05,.42);P[g,2]=-9;return P
def one_head(P):
    # and there it is no more than a shoulder
    P[:,2]-=.24*ramp(P[:,0],.10,-.06)*ramp(P[:,2],.0,.45);return P
OVER=[dict(ROCK,at=(-228,-26,-1),yaw=np.pi/2,size=(47,25,78),high=83,bend=((0,.5,1),(1.05,.88,.86)),flip=-1,shape=one_head,clefts=[(((-29.5,74),(-31,52),(-32.5,30)),(.5,.2),4.),(((-22.5,70),(-26,46)),(.3,.1),2.5)]),
 dict(ROCK,at=(-252,-63,-1),yaw=np.pi/2,size=(54,24,95),high=101,bend=((0,.5,1),(1.,1.02,1.1)),shape=two,clefts=[(((-72.5,104),(-71,88),(-67,62),(-62,38)),(1.1,.6),6.),(((-52,74),(-50,46)),(.3,.1),2.5)]),
 dict(ROCK,at=(-219,-28,-1),yaw=np.pi/2,size=(52,16,34),high=33,flip=-1),
 dict(ROCK,at=(-258,-97,-1),yaw=np.pi,size=(36,40,62),high=64)]
# The hand beside the gap: three fingers on a thick fist, on beds of rock that come out of the sand. Its outline is taken from a photograph.
FIST=[Tw(56,126,-199,-146,3.6,.5,3,.1,.3),Tw(63,122,-195,-151,6.4,2.5,2.6,.1,.3)]
HAND=[dict(x=-172,high=48.6,body=28,rough=.6,sides=((-3,88,110.5,9.5),(3,87.5,111,9.5),(6.8,86.7,111.2,9.4),(11.6,84.9,111.4,9.6),(15.5,83.2,110.8,9.8),(19.5,84.3,109.7,9.4),(24.3,86.8,107.8,8.6),(27.5,87.4,105.6,7.8)),
  heads=((88.7,2.4,44.9,4.8),(94.8,2.9,48.6,5.2),(101.4,3.1,45.8,5.)),clefts=[(((91.6,49),(91.5,38),(91.7,25)),(.34,.10),6.),(((98.1,49),(97.8,36),(98.3,24),(99.4,7)),(.42,.34),7.)],notches=((27.6,.6,.4),(37,.35,.3),(21,.5,.5),(6.4,.9,1.))),
 dict(x=-184,high=20.6,body=12,sides=((-3,113.4,131,9),(5,112.8,130.6,9),(9,114.2,130,8.4),(14,114.6,129,8)),heads=((121.6,7.4,20.6,8.4),),notches=((12.4,.7,.8),(16.6,.5,.6),(5,.8,1.2)))]
TWO=[Tw(170,204,-108,-77,3.6,1,3,.2),Tw(145,178,-129,-98,3.,1,2.5,.2)]
PAIR=[dict(x=-93,high=22.6,body=13,sides=((-3,175.4,203,9.4),(5,175.8,202,9),(9,177.2,200.6,8.4),(14,178,200,8)),heads=((183.8,5.8,22.6,7.6),(194.4,5.2,20.2,7)),clefts=[(((189.6,22),(189,8)),(.6,.2),4.)],notches=((13,.9,1.2),(5.4,.9,1.2))),
 dict(x=-113,high=17.4,body=10,sides=((-3,148.6,174,8.8),(4,149,173.2,8.4),(8,150.4,172.4,7.8),(11,151,171.6,7.4)),heads=((157,5.6,17.4,7),(166.6,4.8,14.8,6.6)),notches=((10,.8,1.1),(4.4,.8,1.1)))]
def near(M):
    # beside the towers the rest of the rock stays low, so they stand free
    o=np.full(len(M),200.)
    for x,y,r,h in ((-222,-26,34,28),(-260,-22,42,34),(-250,-64,27,40),(-226,-70,20,34),(-508,22,20,12)):o=np.where(np.hypot(M[:,0]-x,M[:,1]-y)<r,np.minimum(o,h),o)
    o=np.where((M[:,0]>-278)&(M[:,1]>-93),np.minimum(o,30),o);o=np.where((M[:,0]>-226)&(M[:,1]>-110),np.minimum(o,11),o)
    return o
# The wall behind the hand comes down towards the gap, pillar by pillar.
fall=lambda M:np.interp(M[:,1],[84,92,100,108,116,126,140,148,166,234,293,400],[14,18,38,52,58,62,66,76,80,90,98,100])-3
TONGUE=[(176,-284,6),(170,-288,8.5),(164,-292,10.2),(158,-296,12),(152,-300,14),(148,-302.4,16.5),(145,-304.2,21),(141.4,-306.7,25.6),(138,-308.8,29.5),(136.4,-309.8,40.5),(133.5,-311.5,43),(128.7,-314.5,48),(124.5,-317.1,52),(118,-321,55.5),(110,-326,58),(97,-332,59),(91,-336,60.5),(84,-339,66),(78,-342,68),(72,-346,68),(66,-350,66.5),(56,-358,66),(45,-369,66),(34,-380,69),(0,-408,78),(-40,-440,80),(-80,-480,75),(-120,-540,71),(-200,-600,58)]
BEAK=[(198,-373,4),(218,-371,6),(226,-370,16),(229,-369,46),(236,-365,46),(249,-358,44.5),(262,-352,46),(277,-351,50),(290,-350,52),(297,-350,48),(308,-350,44.5),(330,-351,45),(341,-352,43),(347,-352,37),(356,-352,33),(369,-352,31),(392,-352,33),(410,-352,28)]
DOWN=[Tw(150,184,-655,-597,74,26,9,1.),Tw(172,214,-720,-650,82,34,10,1.),Tw(186,236,-800,-716,86,40,9,1.),Tw(194,228,-934,-904,78,24,9,.8,.3),Tw(203,242,-976,-934,85,40,9,1.),Tw(200,238,-1036,-986,84,30,11,1.,.3),
 Tw(182,202,-1022,-984,57,22,8,1.),Tw(170,192,-1030,-986,46,16,8,1.),Tw(160,167.5,-1000,-990,44,6,3.2,.6,.32),Tw(60,92,-1046,-992,38,14,5,1.,.2),Tw(84,104,-1040,-1000,42,18,4,1.,.2),Tw(98,130,-1046,-990,46,20,5,1.,.2),Tw(122,146,-1040,-996,40,16,5,1.,.2),Tw(140,164,-1044,-1000,35,12,6,1.,.2)]
CORNER=[Tw(137,161,-416,-386,77,34,8,1.,.3),Tw(113,137,-436,-398,62,26,8,1.,.3),Tw(119,142,-476,-440,60,28,9,1.,.3)]
# What closes the view beyond the far end, half a mile off: broad buttresses that stand forward from a wall, with hollows between them that
# lie in shade, none as wide or as high as the next, each drawing back as it rises. So the walls of this valley look in the photographs
# from its floor.
FAR=[Tw(566,628,-216,-158,40,4,15,1.,.3),Tw(550,634,-280,-204,68,4,21,1.,.3),Tw(584,644,-308,-264,49,4,12,1.,.3),Tw(588,680,-368,-288,86,4,27,1.,.28),Tw(626,686,-388,-346,60,4,11,1.,.3),Tw(612,710,-450,-370,76,4,24,1.,.3),
 Tw(668,736,-462,-416,56,4,12,1.,.3),Tw(690,788,-538,-442,101,6,30,1.,.28),Tw(738,808,-560,-518,72,6,11,1.,.3),Tw(744,840,-614,-532,90,6,24,1.,.28),Tw(638,718,-240,-178,63,6,18,1.,.3),Tw(714,792,-228,-158,78,6,21,1.,.3)]
# The wall behind them goes in and out of sight over their heads.
back_=lambda M:np.interp(M[:,0],[-610,-560,-500,-440,-400,-350,-300,-250,-200,-160],[70,84,78,82,64,66,72,54,60,46])
PARTS=[('A',(-618,-170,-575,62),1.75,3,dict(beds=.5,heads=9.,cell=(40,26),small=(13,9),crown=.68,back=9,apart=.14,towers=SOUTH[6:],away=SOUTH[:6],top=near,vary=.09,least=58),(66000,14000)),
 # The three that stand over the ring are one real rock of the same stone, seen from its two ends, pulled to their height and width.
 ('T',(-304,-184,-124,46),.7,3,dict(own=False,scans=OVER,talus=1.,relief=.22),(74000,12500)),
 ('B',(-618,-300,88,392),1.75,7,dict(beds=.42,heads=3.5,top=fall,cell=(38,24),small=(10,8),crown=.80,back=5,vary=.05,gap=1.1,apart=.15,least=62,towers=CORNER),(26000,7000)),
 # Heights of the back of both from two photographs whose cameras were solved: a tongue that rises from its tip, first as a low bare back, then in one step of a cap that
 # hangs over the wall, to a head of 78 m, and
 # a long low one behind it that ends in a beak.
 ('C',(-262,190,-702,-262),1.15,9,dict(ridge=TONGUE,foot_=.35,ledge=27.5,jut=.3,shelf=.5,back=22,step_=4.2,soft=1.6,lean=.12),(34000,7000)),
 ('D',(168,420,-480,-308),1.15,11,dict(ridge=BEAK,back=13,ledge=24.,jut=.3,shelf=.5,step_=4.2,soft=1.2,drop=((178,-392,30),(170,-352,24),(203,-372,22))),(12000,2800)),
 ('S1',(-206,-140,50,138),.6,5,dict(own=False,towers=FIST,hands=HAND,talus=.22,relief=.25,small=(16,12)),(26000,5200)),
 ('r1',(-134,-70,140,210),.65,13,dict(own=False,towers=TWO,hands=PAIR,talus=.2,relief=.25,small=(12,9)),(16000,3200)),
 # Down the canyon its right side goes on in towers that stand one behind the other. Where they are is measured on the aerial picture, how
 # high from the photograph of the ring; the last five stand for what is farther off, a mile and more, as high
 # as they look from the ring: from there on the ground has the rocks in it.
 ('E',(-1062,-590,54,300),1.9,17,dict(own=False,towers=DOWN,talus=.8,relief=.5,small=(12,9)),(20000,5000)),
 ('W',(-618,-140,540,898),1.8,15,dict(beds=2.3,heads=9.,cell=(46,30),small=(15,9),crown=.6,back=13,vary=.2,gap=1.8,apart=.2,least=36,relief=.8,talus=.55,top=back_,towers=FAR),(44000,6500))]
def seen(P,N):
    # how much of the ring sees a face: towards any of these places, near counts more
    w=np.zeros(len(P))
    for e in ((-20,-58,3),(20,58,3),(-20,58,3),(24,-50,6),(24,20,6),(0,0,14)):
        v=np.array(e)-P;r=np.linalg.norm(v,axis=1);w=np.maximum(w,np.clip((v*N).sum(1)/r+.25,0,1)*np.clip(300/r,.25,1.5))
    return w
def one(i):
    n,box,step,seed,o,want=PARTS[i];t=time.time();P,Q,N,roof=(dome if 'ridge' in o else solid)(*box,step,seed,**o)
    x0,x1,y0,y1=box
    T=np.r_[Q[:,[0,1,2]],Q[:,[0,2,3]]];b=np.empty(len(P));
    # nothing that lies under the sand
    from scipy.ndimage import map_coordinates
    g=map_coordinates(G,[(P[:,0]-X0)/d,(P[:,1]-Y0)/d],order=1);under=P[:,2]<g-1.4;T=T[~under[T].all(1)]
    w=seen(P,N);out=[]
    for k in want:
        ms=pymeshlab.MeshSet();ms.add_mesh(pymeshlab.Mesh(P.astype('f8'),T.astype('i4'),v_normals_matrix=N.astype('f8'),v_scalar_array=(.04+w)))
        ms.meshing_remove_unreferenced_vertices();ms.meshing_decimation_quadric_edge_collapse(targetfacenum=k,qualityweight=True,preservenormal=True,optimalplacement=True,planarquadric=True,preserveboundary=True)
        m=ms.current_mesh();V=m.vertex_matrix();F=m.face_matrix()
        from scipy.spatial import cKDTree
        n_=N[cKDTree(P).query(V,k=3)[1]].mean(1);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);vn=np.zeros_like(V);[np.add.at(vn,F[:,i],fn) for i in range(3)];vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9;n_=n_*.7+vn*.3;n_/=np.linalg.norm(n_,axis=1,keepdims=True)+1e-9
        out.append((V.astype('f4'),F.astype('i4'),n_.astype('f4')))
    print(n,len(T),[len(o[1]) for o in out],round(time.time()-t,1),flush=True);return out,roof
if __name__=='__main__':
    t=time.time();M=320;pad=lambda a,v=None:np.pad(a,((M,0),(0,0)),mode='edge') if v is None else np.pad(a,((M,0),(0,0)),constant_values=v)      # room for what lies down the canyon
    with Pool(4) as p:R=p.map(one,range(len(PARTS)),chunksize=1)
    X0-=M*d;G=pad(G);full=G.astype('f4').copy();HL=full.copy()
    FT=np.full_like(full,-99)
    for _,q_ in R:
        x0,y0,s=q_['at'];r,ft=q_['roof'],q_['foot']
        i,j=np.meshgrid((np.arange(full.shape[0])*d+X0-x0)/s,(np.arange(full.shape[1])*d+Y0-y0)/s,indexing='ij');q=nd.map_coordinates(r,[i,j],order=0,mode='constant',cval=-99);full[:]=np.maximum(full,q);FT[:]=np.maximum(FT,nd.map_coordinates(ft,[i,j],order=1,mode='constant',cval=-99));HL[:]=np.maximum(HL,nd.map_coordinates(q_['high'],[i,j],order=1,mode='constant',cval=-99))
    np.save(WORK+'full.npy',full[M:]);low_=nd.grey_erosion(full,size=(3,3));R=[r[0] for r in R]
    B=np.radians(280.9)
    for lod in (0,1):
        V=np.concatenate([r[lod][0] for r in R]);N=np.concatenate([r[lod][2] for r in R]);k=np.cumsum([0]+[len(r[lod][0]) for r in R]);F=np.concatenate([r[lod][1]+q for r,q in zip(R,k)])
        ao=sky(V,N,low_,X0,Y0,d,24,160.);suns=[]
        for az,el in (AZ,EL):
            a=np.radians(az);e,n=np.sin(a),np.cos(a);cx=np.cos(B)*e-np.sin(B)*n;cy=np.sin(B)*e+np.cos(B)*n;suns.append(sun(V,N,low_,X0,Y0,d,cx,cy,np.tan(np.radians(el))))
        at=lambda a:nd.map_coordinates(a,[(V[:,0]-X0)/d,(V[:,1]-Y0)/d],order=1,mode='nearest')
        gg=at(G);v=np.clip((V[:,2]-gg)/np.maximum(at(HL)-gg,8),0,1);ta=np.clip((at(FT)-V[:,2]+1.6)/1.6,0,1)*(at(FT)>-50)
        np.savez(WORK+f'out{lod}.npz',part=np.concatenate([np.full(len(r[lod][1]),i) for i,r in enumerate(R)]),v=v,ta=ta,V=V,N=N,F=F,ao=ao,s0=suns[0],s1=suns[1]);print(lod,V.shape,F.shape,ao.mean(),suns[0].mean(),suns[1].mean(),round(time.time()-t,1))

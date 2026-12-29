# The mountain beyond the far end of the ring at AlUla, half a mile off. It is no wall of towers like the canyon: broken stone lies on
# it in one long slope, dark with age, with gullies in it, and a band of cliff runs along under its rim. Its plan is that of the
# terrain tiles; its rim is as high as in the photograph of the ring whose camera was solved, so many degrees over every direction.
#   python3 mesa.py && node pack.mjs $CRAGS_WORK/mesa0 public/crags/alula.bin 3, and mesa1 for alula-small.bin
import sys,json;sys.path[:0]=[(h:=__import__('os').path.dirname(__import__('os').path.abspath(__file__))),h+'/../../terrain']
from where import WORK,SOURCES
import math,numpy as np,pymeshlab
from scipy import ndimage as nd
from panorama import mosaic
from light import sky,sun
LA,LO,B=26.67057,37.99757,math.radians(280.9)
A,(c,r,k,_)=mosaic(SOURCES+'tiles','dem',14,LA,LO,2000)
def terrain(x,f):e,n=x*math.cos(B)+f*math.sin(B),-x*math.sin(B)+f*math.cos(B);return nd.map_coordinates(A,[r-n*k,c+e*k],order=1,mode='nearest')
# x right, f ahead, h up, metres; the same hand as in bake.py
X0,X1,F0,F1,d=-1120.,-20.,470.,1420.,3.
xs,fs=np.arange(X0,X1,d),np.arange(F0,F1,d);X,F=np.meshgrid(xs,fs,indexing='ij')
z=np.load(h+'/alula.npz')['ground']/10.;q=np.linspace(-700,700,97);step=q[1]-q[0]
G=nd.map_coordinates(z,[(700-np.clip(F,None,700))/step,(np.clip(X,-700,None)+700)/step],order=1)
D=nd.gaussian_filter(terrain(X,F),4)-float(terrain(np.zeros(1),np.zeros(1))[0])

def noise(w,seed):
    n=[int(s*d/w)+4 for s in X.shape];g=np.random.default_rng(seed).random(n)-.5;return nd.map_coordinates(g,[(X-X0)/w+1,(F-F0)/w+1],order=3,mode='nearest').astype('f8')
# Down the slope: gullies are a noise smeared the way water runs.
gx,gf=np.gradient(nd.gaussian_filter(D,8),d);l=np.hypot(gx,gf)+1e-6;ux,uf=gx/l,gf/l
def smear(a,far):
    o=np.zeros_like(a);p=[np.arange(a.shape[0])[:,None]*np.ones_like(a),np.arange(a.shape[1])[None]*np.ones_like(a)]
    for way in (1,-1):
        i,j=p[0].copy(),p[1].copy()
        for _ in range(far):
            o+=nd.map_coordinates(a,[i,j],order=1,mode='nearest');v=nd.map_coordinates(ux,[i,j],order=1,mode='nearest'),nd.map_coordinates(uf,[i,j],order=1,mode='nearest');i+=way*v[0];j+=way*v[1]
    o/=far*2;return o/o.std()
steep=np.clip((l-.10)/.25,0,1)
wide,fine=smear(noise(34,1),22),smear(noise(11,2),14)
# How high the rim stands as seen from the camera of the photograph: degrees right of ahead, degrees up.
EYE=(21.68,-25.92,3.02);RIM=json.load(open(h+'/mesa.json'))
az=np.degrees(np.arctan2(X-EYE[0],F-EYE[1]));far=np.hypot(X-EYE[0],F-EYE[1]);want=np.interp(az,*zip(*RIM))
def rim(H):
    # the highest angle in every direction, from the camera
    a=np.degrees(np.arctan2(H-EYE[2],far));b=np.round((az+75)*4).astype(int);m=np.full(400,-9.);np.maximum.at(m,b.ravel().clip(0,399),a.ravel());m=nd.gaussian_filter1d(np.where(m>-9,m,0),2.);return np.interp(az,np.arange(400)/4-75,m)
H=np.maximum(D-6,G*.3)
for _ in range(4):
    top=rim(H);f=np.tan(np.radians(want))/np.tan(np.radians(np.maximum(top,.4)));f=np.clip(f,.3,2.2);rise=np.maximum(H-G,0);H=G+rise*f+np.minimum(H-G,0)
# Under the rim the slope steepens to a cliff of fifteen metres, and halfway up a ledge crops out here and there.
crest=EYE[2]+np.tan(np.radians(want))*far;t=np.clip((H-G)/np.maximum(crest-G,20),0,1.3)
edge=lambda t,a,w:np.clip((t-a)/w,0,1)
cap=.80+.05*noise(130,7)+.02*noise(28,8);mid=.44+.10*noise(170,9)
t2=t+(.15*(edge(t,cap,.025)-edge(t,cap-.17,.17)))+.05*np.clip(noise(90,10)*4+.3,0,1)*(edge(t,mid,.02)-edge(t,mid-.09,.09))
cliff=np.exp(-((t-cap-.012)/.03)**2)
H=G+t2*np.maximum(crest-G,20)
H+=steep*np.clip(t*4,0,1)*(5.2*wide*(1-.5*edge(t,cap-.1,.1))+1.9*fine)*np.clip(1.3-t,.2,1)+1.5*noise(24,11)*np.clip(t*5,0,1)+.9*noise(8,12)*np.clip(t*5,0,1)
# joints in the cliff
H-=cliff*(5*np.abs(noise(13,13))+3*np.abs(noise(7,14)))
# It comes out of the sand.
sink=np.clip((D-10)/14,0,1)*np.clip((H-G-1)/6,0,1)
# only the mountain: no low heap of its colour on the sand before it
lab,_=nd.label(sink>.3);big=np.bincount(lab.ravel())[1:].argmax()+1;sink*=nd.binary_dilation(lab==big,iterations=3);H=G-3+(H-G+3)*sink
print('rim',[(a,round(float(np.interp(a,az[:,-1][np.argsort(az[:,-1])],rim(H)[:,-1][np.argsort(az[:,-1])])),1),round(float(np.interp(a,*zip(*RIM))),1)) for a in (-41,-38,-35,-32,-29,-26,-23,-20,-16,-12)])
np.save(WORK+'mesa-h.npy',H)
nx,nf=np.gradient(H,d);N=np.stack([-nx,-nf,np.ones_like(H)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
P=np.stack([X,F,H],-1).reshape(-1,3);N=N.reshape(-1,3)
# only what the ring can see, by a stride more
seen=np.zeros(H.shape,bool)
for e in ((-24,-58,6),(24,-58,3),(24,58,6),(-24,58,3),(0,0,14)):
    v=P-e;R=np.linalg.norm(v[:,:2],axis=1);t_=np.linspace(.35,.995,240);ok=np.ones(len(P),bool);a=(P[:,2]+2.5-e[2])/R
    for u in t_:
        i=np.round((e[0]+v[:,0]*u-X0)/d).astype(int);j=np.round((e[1]+v[:,1]*u-F0)/d).astype(int);m=(i>=0)&(j>=0)&(i<H.shape[0])&(j<H.shape[1]);ok[m]&=H[i[m],j[m]]<=e[2]+a[m]*R[m]*u+.01
    seen|=ok.reshape(H.shape)
seen=nd.binary_dilation(seen,iterations=3)&(H>G-2.9);seen=nd.binary_dilation(seen,iterations=1)
n=H.shape;I=np.arange(n[0]*n[1]).reshape(n);a,b_,c_,e_=I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:];s=(seen[:-1,:-1]&seen[1:,:-1]&seen[1:,1:]&seen[:-1,1:]);T=np.r_[np.stack([a[s],b_[s],c_[s]],-1),np.stack([a[s],c_[s],e_[s]],-1)]
print('faces',len(T))
SUNS=((-61,33),(-38,14))
for lod,many in ((0,40000),(1,6000)):
    ms=pymeshlab.MeshSet();ms.add_mesh(pymeshlab.Mesh(P.astype('f8'),T.astype('i4'),v_normals_matrix=N.astype('f8')));ms.meshing_remove_unreferenced_vertices()
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=many,preservenormal=True,optimalplacement=True,planarquadric=True,preserveboundary=True);m=ms.current_mesh();V,Q=m.vertex_matrix(),m.face_matrix()
    at=lambda a,o=1:nd.map_coordinates(a,[(V[:,0]-X0)/d,(V[:,1]-F0)/d],order=o,mode='nearest')
    n_=np.stack([at(N.reshape(*n,3)[...,k]) for k in range(3)],-1);n_/=np.linalg.norm(n_,axis=1,keepdims=True);W=nd.minimum_filter(H,3).astype('f4')
    ao=sky(V,n_,W,X0,F0,d,24,240.);suns=[sun(V,n_,W,X0,F0,d,math.sin(math.radians(a)),math.cos(math.radians(a)),math.tan(math.radians(e))) for a,e in SUNS]
    # Between two gullies the slope catches the sky, in them it does not.
    ao=.74*ao*np.clip(1+.34*at(wide)*at(steep)+.16*at(fine)*at(steep),.35,1.6)*np.clip(1.08-.45*at(cliff),.5,1.1)
    suns[1]*=np.clip((at(t)-.97)/.05,.12,1)      # with the sun low behind it the whole slope lies in shade (the photograph), however gently it runs out
    up=np.clip(at(t),0,1);loose=np.clip(1-at(cliff)*1.4,0,1)*np.clip(1.15-at(steep)*.5,0,1)
    p=np.stack([V[:,0],V[:,2],-V[:,1]],-1);w=np.stack([n_[:,0],n_[:,2],-n_[:,1]],-1);lo=p.min(0);s_=float((p.max(0)-lo).max())/65535;byte=lambda a:np.round(np.clip(a,0,1)*255).astype('u1')
    o=np.zeros((len(p),16),'u1');o[:,:6]=np.round((p-lo)/s_).astype('<u2').view('u1').reshape(-1,6);o[:,8:11]=np.round(w*127).clip(-127,127).astype('i1').view('u1');o[:,6],o[:,7],o[:,12],o[:,13],o[:,14]=byte(up),byte(loose),byte(ao),byte(suns[0]),byte(suns[1])
    open(WORK+f'mesa{lod}.bin','wb').write(o.tobytes()+Q.astype('<u4').tobytes());json.dump([dict(n=len(p),t=len(Q),at=[round(float(a),3) for a in lo],s=s_)],open(WORK+f'mesa{lod}.json','w'));print(lod,len(p),len(Q),ao.mean().round(2),[x.mean().round(2) for x in suns])

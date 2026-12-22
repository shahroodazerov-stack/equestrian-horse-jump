"""Veins, wrinkles and folds that the sculpt is too coarse to hold, as a
height over the skin in the source frame (metres, one half of the body)."""
import numpy as np
from body import lids,EYE,ease

# x and y along each vein with its height and width in millimetres, tapering.
VEINS=[
 ([(2.468,1.772),(2.497,1.808),(2.520,1.848),(2.538,1.893),(2.547,1.932),(2.556,1.963)],1.9,3.6,1.5,3.0),  # facial
 ([(2.556,1.963),(2.566,1.986),(2.573,2.004)],1.4,2.7,.6,2.0),                                              # to the corner of the eye
 ([(2.547,1.932),(2.576,1.944),(2.608,1.938),(2.638,1.917),(2.662,1.888),(2.676,1.868)],1.5,2.8,.5,2.0),    # dorsal nasal
 ([(2.541,1.902),(2.572,1.905),(2.603,1.887),(2.637,1.853),(2.668,1.822),(2.694,1.797)],1.6,2.9,.6,2.1),    # lateral nasal
 ([(2.526,1.862),(2.556,1.853),(2.592,1.827),(2.628,1.788),(2.660,1.752),(2.688,1.722)],1.5,2.8,.6,2.0),    # upper lip
 ([(2.603,1.887),(2.614,1.861),(2.612,1.832),(2.628,1.788)],1.0,2.2,1.0,2.2),
 ([(2.637,1.853),(2.650,1.838),(2.652,1.812),(2.668,1.786),(2.690,1.768)],.9,2.0,.5,1.8),
 ([(2.497,1.808),(2.530,1.788),(2.566,1.756),(2.596,1.722),(2.622,1.690)],1.3,2.6,.6,2.0),                  # lower lip
 ([(2.300,1.990),(2.340,1.998),(2.385,1.994),(2.425,1.986),(2.462,1.966),(2.497,1.942),(2.538,1.925)],1.3,2.7,1.0,2.3), # across the cheek
 ([(2.385,1.994),(2.398,1.965),(2.392,1.930),(2.408,1.895),(2.404,1.862)],.8,2.1,.35,1.7),
 ([(2.340,1.998),(2.348,1.962),(2.338,1.928),(2.352,1.898)],.7,2.0,.3,1.7),
 ([(2.462,1.966),(2.468,1.930),(2.455,1.892),(2.470,1.858),(2.462,1.828)],.8,2.0,.35,1.7),
 # Along the chest and belly, and over the shoulder and gaskin of a fit horse.
 ([(1.500,1.080),(1.420,1.046),(1.330,1.030),(1.230,1.034),(1.120,1.052),(1.010,1.085),(.930,1.120)],2.0,4.4,.8,3.2),
 ([(1.330,1.030),(1.300,1.085),(1.240,1.120),(1.190,1.170)],1.0,3.0,.4,2.4),
 ([(1.120,1.052),(1.080,1.105),(1.030,1.150),(1.000,1.210)],1.0,3.0,.4,2.4),
 ([(1.230,1.034),(1.205,1.000),(1.160,.985)],.9,3.0,.4,2.4)]
# Creases, given the same way. Skin folds at the throat and at the corner of the mouth.
CREASES=[
 ([(2.268,1.868),(2.252,1.905),(2.247,1.950),(2.258,2.000),(2.282,2.045)],2.2,3.2,.8,2.6),
 ([(2.236,1.850),(2.222,1.895),(2.219,1.945),(2.231,2.000),(2.254,2.050)],1.8,3.4,.6,2.8),
 ([(2.200,1.832),(2.190,1.880),(2.190,1.935),(2.203,1.990)],1.3,3.6,.4,3.0),
 ([(2.625,1.706),(2.612,1.716),(2.603,1.731)],1.0,1.7,.3,1.5),([(2.622,1.701),(2.606,1.706),(2.593,1.716)],1.0,1.7,.3,1.5),([(2.624,1.696),(2.607,1.694),(2.592,1.698)],.9,1.7,.3,1.5),
 ([(2.690,1.655),(2.700,1.672),(2.706,1.692)],.7,1.6,.2,1.5),([(2.672,1.668),(2.680,1.684),(2.684,1.702)],.7,1.6,.2,1.5),([(2.655,1.681),(2.661,1.696),(2.662,1.712)],.6,1.6,.2,1.5)]

def wander(x,seed,scale):
    r=np.random.default_rng(seed);o=0
    for _ in range(5):k=r.normal(size=3);k*=scale*r.uniform(.6,1.7)/np.linalg.norm(k);o=o+np.sin(x@k+r.random()*6.3)
    return o/2.2
def smooth(pts,m=26):
    p=np.asarray(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(p)-2):
        a,b,c,d=p[i-1:i+3];t=np.linspace(0,1,m,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+[p[-2:-1]])
def ridge(X,line,h0,w0,h1,w1,skin,crease=False):
    """Height of one vein or crease at every point near it."""
    from scipy.spatial import cKDTree
    l=smooth(line);l=l+.0017*np.stack([wander(np.c_[l,l[:,:1]],7+len(line),120.),wander(np.c_[l,l[:,:1]],9+len(line),110.)],1)
    p=np.c_[l,np.zeros(len(l))];p[:,2]=skin(l);t=np.linspace(0,1,len(p));tr=cKDTree(p);k=np.where((X[:,0]>l[:,0].min()-.02)&(X[:,0]<l[:,0].max()+.02)&(X[:,1]>l[:,1].min()-.02)&(X[:,1]<l[:,1].max()+.02))[0]
    d,i=tr.query(X[k],k=2);a,b=p[i[:,0]],p[i[:,1]];e=b-a;s=np.clip(((X[k]-a)*e).sum(1)/np.maximum((e*e).sum(1),1e-12),0,1);d=X[k]-a-e*s[:,None];d[:,2]=np.sign(d[:,2])*np.maximum(0,np.abs(d[:,2])-.0025);d=np.linalg.norm(d,axis=1);u=t[i[:,0]]*(1-s)+t[i[:,1]]*s
    h=(h0+(h1-h0)*u)*.88e-3;w=(w0+(w1-w0)*u)*1e-3;end=ease(0,.06,u)*ease(1,.90,u) if crease else ease(1.0,.93,u);o=np.zeros(len(X));z=d/w
    o[k]=h*end*(np.exp(-z**2*.9)-(.0 if crease else .16*np.exp(-(z-1.9)**2*2.2)));return -o if crease else o
def height(X,skin):
    o=np.zeros(len(X))
    for v in VEINS:o=np.maximum(o,ridge(X,*v,skin))+np.minimum(0,ridge(X,*v,skin))*.5
    for c in CREASES:o+=ridge(X,*c,skin,True)
    # Lids fold in layers over the globe and more softly beneath it.
    s,v,u=lids(X);n=np.linalg.norm(X-EYE['at'],axis=1);wob=.0012*wander(X,3,300.)
    for off,h,w,up in ((-.0075,.9,.0014,1),(-.0135,1.0,.0018,1),(-.0215,.8,.0024,1),(-.0085,.7,.0016,-1),(-.0160,.6,.0022,-1)):
        o-=h*1e-3*np.exp(-((s-off+wob)/w)**2)*ease(-.12,.10,u)*ease(1.15,.92,u)*(np.sign(v)==up)*ease(.062,.045,n)
    # Rings behind the nostril, deepest where it opens.
    q=(X[:,:2]-[2.752,1.7215])@np.array([[.90,-.44],[.44,.90]]).T/[1,1.32];r=np.linalg.norm(q,axis=1);a=np.arctan2(q[:,1],-q[:,0]);side=ease(-.02,-.035,X[:,2])
    for off,h,w,lo,hi in ((.0345,.9,.0016,-1.0,1.35),(.0425,.8,.0018,-.75,1.15),(.0515,.6,.0021,-.5,.9),(.0615,.4,.0025,-.3,.7)):
        o-=h*1e-3*np.exp(-((r-off+1.3*wob)/w)**2)*ease(lo,lo+.4,a)*ease(hi,hi-.4,a)*side
    # The chin and the lower lip pucker in small lumps.
    c=np.exp(-((X[:,0]-2.655)/.040)**2-((X[:,1]-1.640)/.028)**2);o+=.0005*c*wander(X,5,330.)+.0003*c*wander(X,6,620.)
    return o

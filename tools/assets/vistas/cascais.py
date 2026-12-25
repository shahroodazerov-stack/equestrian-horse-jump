# The ridge above Cascais, wet from the sea and green to the top. The palace stands where
# web/arena/cascais.ts puts it.
import maquis
from maquis import *
SUNS=[sunward(52,50),sunward(235,17)]
MESH=[(200,30)]
crest=cam(35,720)
def heights(x,z):
 n=ripple(x*.008+5,z*.008);q=ripple(x*.03,z*.03);e=ripple(x*.09,z*.09);g=lambda c,w,h,p=2.:h*np.exp(-np.abs((x-crest[0]-c)/w)**p)
 back=np.maximum.reduce([g(-20,150,104,2.4),g(-210,190,86),g(-420,170,100),g(-700,220,80),g(84,88,50)])+g(0,62,24,3.);t=(z-crest[1])/np.where(z>crest[1],165.,200.)
 return back*np.maximum(0,1-np.abs(t)**1.7)*(.78+.42*n)+(22*(q-.5)+8*(e-.5))*np.maximum(0,1-np.abs(t))-6-50*fade(470,350,np.hypot(x,z))
def main(name,shrink=1):return maquis.main(name,shrink,lambda:worn(heights,-560,1100,-760,-330,[(*crest,34)]),(-46,72),(-.004,.232),528,(340,1300),.10,SUNS,6.)

# Farmland under wooded hills, for every place in the green north that needs something behind it.
from hills import *
from downs import vale

SUNS=[sunward(150,46),sunward(262,16)]
AIR=3.6
POWER=(1.5,.45)
MESH=[(200,26),(130,7)]
def press(d):return d
def ground(X,Z):
 d=np.hypot(X,Z);s=np.arctan2(X,-Z)*760.;n=lambda k,o,q:noise_map(X,Z,k,o,q);l=noise_map(s,d*.4,.0046,3,140)
 a=fade(560,820,d)*(34+92*fade(.25,.78,l));b=fade(545,610,d)*fade(760,660,d)*34*fade(.45,.75,n(.0075,3,141));h=np.maximum(a,b)+.35*np.minimum(a,b)+11*(n(.011,4,142)-.5)*fade(545,640,d)+1.4*(n(.06,3,143)-.5)
 h-=np.maximum(0,d-840)*.12;h=h*fade(61,48,np.abs(np.degrees(np.arctan2(X,-Z))))+2;return np.where(d>540,h,-2).astype(np.float32),s,d
def main(name,shrink=1):
 W=4096//shrink;x0,x1,z0,z1=-1020,1020,-1010,-250;X,Z=grid(x0,x1,z0,z1);h,s,d=ground(X,Z);f=Field(blur(h,.7),x0,z0,1.);st=np.hypot(f.g[...,0],f.g[...,1]);n1=noise_map(X,Z,.0095,4,151);n2=noise_map(X,Z,.045,3,152);n3=noise_map(X,Z,.25,2,153)
 C=np.zeros((*h.shape,3),np.float32);over(C,(.086+.03*n1+.03*(n3-.5),.128+.02*n1+.03*(n3-.5),.036+.01*n2),1.);i,e,u,v=fields(X,Z,104,66,-17,161)
 crops(C,i,u,v,[(.20,(.092,.134,.036),-.35,21),(.15,(.200,.184,.080),-.30,24),(.13,(.200,.190,.088),.16,6),(.04,(.215,.170,.120),.10,4),(.48,(.078,.122,.033),0.,9)],161)
 over(C,(.150,.146,.068),.35*fade(.5,.8,n1)*fade(.2,.4,st))
 wood=np.clip((n1*.66+n2*.20+.34*np.clip(st-.12,0,.5)+.0014*(h-40)-.545)/.03,0,1)*(h>1);share=(wood*.92).astype(np.float32);over(C,(.022,.034,.012),blur(share,2.)*.8)
 ways=[[(-380,-560),(-330,-640),(-370,-720),(-300,-800)],[(180,-545),(260,-600),(240,-680),(330,-740),(320,-820)]];tr=tracks(h,X,Z,ways,2,x0,z0);over(C,(.26,.225,.165),np.clip(tr,0,.8));box=(x0+5,x1-5,z0+5,z1-5);free=(1-wood)*(h>0)*(tr<.1)
 T=[grow(f,share,box,5.0,tree(OAK,1),5),grow(f,(e*free*.93).astype(np.float32),box,1.15,tree(HEDGE,1),7),grow(f,(e*free*.06).astype(np.float32),box,1.3,tree(OAK,1),8),grow(f,(free*.0016).astype(np.float32),box,2.,tree(OAK,1),9)]
 F=(.36,.17,.11);R=(.22,.10,.06);G=(.40,.385,.34);S=(.13,.125,.12);B=(.11,.095,.075);homes=[(-352,-618,.5,14,8,5.6,4,G,R,2),(-332,-606,1.9,24,9,3.8,4.8,B,R),(-374,-604,.4,12,7,3,3.4,B,S),(214,-590,-.4,16,8,5.6,4.2,F,R,2),(238,-584,1.0,22,9,3.6,4.6,B,S),(610,-560,.9,14,8,5.6,4,G,S,2),(-720,-500,.2,20,9,4,4.8,B,R)]
 a=strip(f,C,T,W,400//shrink,(-59,59),(-.004,.176),(545,1010),SUNS,.24,homes);print('high',h.max());return [a,vale(W,shrink,181,SUNS)]

# A wood in the tropics as one sees it across a valley, at half a kilometre to a kilometre and a half. No two crowns
# are alike there: flat umbrellas on bare stems stand over domes and over broken old trees that let the dark through,
# cecropias hold up a few silver discs, here and there a palm. Every crown is a crowd of clumps of leaves,
# bright on top and dark between them, and pale stems show where a gap opens.
from land import *
DOME,UMBRELLA,BROKEN,CECROPIA,PALM=0,1,2,3,4
@fast
def clump(x,y,s):
 # The nearest clump: how far, which way from its middle, and what it drew by lot.
 a=math.floor(x);b=math.floor(y);d0=9.;ox=0.;oy=0.;l=0.
 for j in range(b-1,b+2):
  for i in range(a-1,a+2):
   u=x-i-.15-.7*h2(i,j,s);v=y-j-.15-.7*h2(i,j,s+1);d=u*u+v*v
   if d<d0:d0=d;ox=u;oy=v;l=h2(i,j,s+2)
 return math.sqrt(d0),ox,oy,l
@fast
def dot(A,F,S,D,j,i,d,cov,r,g,b,nx,ny,s,s2):
 dd=D[j,i]
 if cov<=.02 or (dd>0 and dd<d-3.):return
 A[j,i,0]=mix(A[j,i,0],r,cov);A[j,i,1]=mix(A[j,i,1],g,cov);A[j,i,2]=mix(A[j,i,2],b,cov);A[j,i,3]=max(A[j,i,3],cov)
 F[j,i,0]=mix(F[j,i,0],max(-.92,min(.92,nx)),cov);F[j,i,1]=mix(F[j,i,1],max(-.35,min(.95,ny)),cov);S[j,i,0]=mix(S[j,i,0],s,cov);S[j,i,1]=mix(S[j,i,1],s2,cov)
 if dd<=0 or cov>.5:D[j,i]=d
@fast
def wood(A,F,S,D,trees,a0,a1,e0,e1,lit,lit2,h,x0,z0,cell):
 # trees: x, z, height, red, green, blue, kind, half the width of the crown as a part of the height. Farthest first.
 H,W=D.shape;up=(e1-e0)/H;ac=(a1-a0)/W
 for q in range(len(trees)):
  x,z,t,r,g,b,k,fat=trees[q];d=math.hypot(x,z);c=(math.atan2(x,-z)-a0)/ac
  if c<2 or c>W-3:continue
  J=int(min(h.shape[0]-1,max(0,(z-z0)/cell)));I=int(min(h.shape[1]-1,max(0,(x-x0)/cell)));base=((look(h,(x-x0)/cell,(z-z0)/cell)-EYE)/d-e0)/up;px=1/d/up;tall=t*px;sx=up/ac;half=tall*fat*sx
  if base+tall<0 or base>H:continue
  s=lit[J,I];s2=lit2[J,I];lean=(h2(q,3,5)-.5)*.2*tall*sx
  low=.10 if k==0 else .42 if k==1 else .16 if k==2 else .46 if k==3 else .72
  # The stem, as pale as the bark there is.
  pale=.24 if k==3 else .05+.20*h2(q,9,5)**2;w=max(.42,.016*tall*sx)
  for j in range(max(0,int(base-1)),min(H,int(base+tall*(low+.18)))):
   v=(j+.5-base)/tall;m=c+lean*v
   for i in range(max(0,int(m-w)),min(W-1,int(m+w))+1):dot(A,F,S,D,j,i,d,min(1.,min(i+1.,m+w)-max(float(i),m-w))*.9,pale*1.02,pale*.95,pale*.80,.5*(i+.5-m)/w,.15,s*(.4+.6*v),s2*(.4+.6*v))
  cx=c+lean;cy=base+tall*(low+(1-low)*.46);rx=max(.7,half);ry=max(.7,tall*(1-low)*.55)
  if k==4:
   # Fronds from one point, the lower ones hang.
   for m in range(11):
    a=(m+.6*h2(q,m,61))/11*6.283;fx=math.cos(a);fy=math.sin(a)*.75;L=tall*.30*(.8+.4*h2(q,m,62));n=int(L*1.6)+2
    for e in range(n):
     f=e/n;X=c+lean+fx*L*f*sx;Y=base+tall*.9+(fy*f+.35*f-.85*f*f)*L;i=int(X);j=int(Y)
     if 0<=i<W and 0<=j<H:dot(A,F,S,D,j,i,d,.85-.3*f,r*(.7+.6*f),g*(.7+.6*f),b*(.7+.6*f),.6*fx,.5+.4*fy,s*(.5+.5*max(0.,fy+.4)),s2*(.5+.5*max(0.,fy+.4)))
   continue
  turn=(h2(q,7,5)-.5)*1.6;co=math.cos(turn);si=math.sin(turn);size=max(2.3,(1.5+1.3*h2(q,8,5) if k!=3 else 2.6)*px);hole=.05 if k==0 else .10 if k==1 else .26 if k==2 else .52
  for j in range(max(0,int(cy-ry*1.35)),min(H,int(cy+ry*1.35+2))):
   for i in range(max(0,int(cx-rx*1.35)),min(W-1,int(cx+rx*1.35+1))+1):
    f=(i+.5-cx)/rx;e=(j+.5-cy)/ry;e_=e*1.7 if e<-.2 else e
    rr=f*f+e_*e_+1.0*(vn((i+.5-cx)/rx*1.7+q*7.,e*1.7,46)-.5)+.45*(vn(i*.5+q*3.,j*.5,48)-.5)
    if rr>1.15:continue
    # Sideways the clumps are wider than high.
    X=i/(size*sx);Y=j/(size*.78);X,Y=X*co-Y*si+1.1*vn(X*.6,Y*.6,49)+q*5.3,X*si+Y*co+1.1*vn(X*.6+9,Y*.6,50)+q*1.7;o,ox,oy,l=clump(X,Y,71);ox,oy=ox*co+oy*si,oy*co-ox*si
    if l<hole and rr>.12:continue
    cov=min(1.,max(0.,(1.04-rr)*ry*.5+.1))*min(1.,max(0.,(.98-o)*size*.9)) if (l<hole*1.8 or rr>.55) else min(1.,max(0.,(1.04-rr)*ry*.5+.1))
    n=h2(i,j,47);vv=min(1.,max(0.,.5+.42*e+.25*(1-rr)));gap=ease(.92,.42,o)
    tone=(.26+.74*vv)*(.62+.62*l)*(.30+.70*gap)*(.86+.42*oy)*(.74+.52*n);tone=1.75*tone**1.45;tint=.86+.28*l
    lift=min(1.,max(0.,.22+.52*vv+.62*oy))*(.25+.75*gap)
    dot(A,F,S,D,j,i,d,cov,r*tone*tint,g*tone,b*tone*(2-tint),.42*f+.75*ox,.34+.55*oy+.18*e,s*(.22+.78*lift),s2*(.22+.78*lift))

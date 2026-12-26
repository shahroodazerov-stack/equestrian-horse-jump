// The figures of the great fences and the owls, worked as a carver works them:
// one body from beak to tail, feathers cut in rows that lap over each other, a
// face hollowed with the gouge, toes that hold what they stand on. x runs
// outwards from the flag and z towards the rider. d as in great-fences.ts.
import {Kit,L,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {H,form} from './crafted'
import {round_} from './wings'
import {limb,mix3,tone} from './place-kit'

const {sin,cos,PI,max,min,abs,floor,exp,hypot,atan2,sqrt}=Math,tau=2*PI
const of=<X>(d:number,...v:readonly [X,X,X])=>v[d]
const clip=(v:number)=>max(0,min(1,v)),ease=(a:number,b:number,v:number)=>{const t=clip((v-a)/(b-a));return t*t*(3-2*t)},fract=(v:number)=>v-floor(v)
// A line through its points, and the value of column j on it.
export const along=(a:readonly (readonly number[])[],u:number,j:number)=>{const n=a.length-1,x=min(n-1e-6,max(0,u*n)),i=floor(x),f=x-i,[p,q,r,s]=[-1,0,1,2].map(o=>a[max(0,min(n,i+o))][j]);return q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*q-p-3*r+s)))}
// A body along a curve in the plane of x and y: [x, y, half height, half width]. a = 0 is the side the
// curve leaves on its left: the breast of a bird that is drawn from tail to head.
export const loft=(k:Kit,nu:number,nv:number,rows:readonly (readonly [number,number,number,number])[],l:number,t:C|((a:number,v:number,p:P)=>C),push:(a:number,v:number,x:number,y:number)=>number=()=>0,z=0)=>form(k,nu,nv,(u,v)=>{
 const a=u*tau,x=along(rows,v,0),y=along(rows,v,1),h=max(0,along(rows,v,2)),w=max(0,along(rows,v,3)),dx=along(rows,min(1,v+.01),0)-along(rows,max(0,v-.01),0),dy=along(rows,min(1,v+.01),1)-along(rows,max(0,v-.01),1),m=hypot(dx,dy)||1,o=h+w<1e-3?0:push(a,v,x,y)
 return [x-dy/m*(h+o)*cos(a),y+dx/m*(h+o)*cos(a),z+(w+o)*sin(a)]},l,typeof t==='function'?(u,v,p)=>t(u*tau,v,p):t)
// Feathers in rows: across and down in feathers. How far each stands out (0 to 1) — most at its tip, then it drops to the next.
export const lap=(x:number,y:number)=>{const f=fract(x+.5*(floor(y)%2))-.5;return fract(y-1.5*f*f+.37)}
// The foot of a trunk that has been left to stand: buttresses that run out into the ground, bark in long plates.
export const stump=(k:Kit,d:number,r:number,h:number,t:C,seed:number,flare=1,deep=1.4,arms=6)=>{
 const nu=of(d,10,30,64),nv=of(d,4,12,26),R=(a:number,y:number)=>{const arm=max(0,cos(arms*a/2+.9*sin(a+seed)+seed))**2.2,out=exp(-max(0,y+.25)*2.1/r*.8);return r*(1+.05*noise(cos(a)*2+seed,sin(a)*2+y*.6)+flare*out*(.16+.78*arm))+.05*(noise(a*5.5+seed+20,y*1.1+seed)-.5)*(d?1:0)}
 form(k,nu,nv,(u,v)=>{const y=-deep+(h+deep)*v,a=u*tau;return [R(a,y)*sin(a),y,R(a,y)*cos(a)]},H.bark,(u,v)=>tone(t,.62+.75*noise(cos(u*tau)*6+seed,sin(u*tau)*6+v*3)))
 for(let i=0;i<nu;i++){const a=i/nu*tau,b=(i+1)/nu*tau,q=(a:number):P=>[R(a,h)*sin(a),h,R(a,h)*cos(a)],e=(p:P)=>[p[0]*.8,p[2]*.8];k.tri([0,h+.01,0],q(a),q(b),L.cut,[.40,.29,.165],[0,0],e(q(a)),e(q(b)))}
}
const toe=(k:Kit,d:number,p:readonly P[],r:number,skin:C,claw:C,l:number=H.wood)=>{limb(k,p,r,r*.72,of(d,4,7,11),skin,.10,l);if(!d)return;const a=p.at(-2)!,b=p.at(-1)!,v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=hypot(...v)||1;limb(k,[b,[b[0]+v[0]/w*r*1.2,b[1]+v[1]/w*r*1.2-r*.35,b[2]+v[2]/w*r*1.2],[b[0]+v[0]/w*r*1.8,b[1]+v[1]/w*r*1.8-r*1.5,b[2]+v[2]/w*r*1.8]],r*.60,r*.08,of(d,3,6,8),claw,.02,H.horn)}

// —— An owl on its stump, 3.5 units tall. `barn` has a heart for a face and black eyes, the other horns and a frown ——
export const owl=(k:Kit,d:number,e:number,{back=[.33,.205,.095],breast=[.52,.42,.285],face=[.60,.50,.35],bark=[.155,.115,.080],barn=true,turn=0,seed=0}:{back?:C,breast?:C,face?:C,bark?:C,barn?:boolean,turn?:number,seed?:number}={})=>{
 const from=k.p.length;stump(k,d,.80,.94,bark,2.1+seed,.8,.9/e);const own=k.p.length
 const rows=[[.86,.20,.20,.24],[1.02,.46,.46,.46],[1.30,.63,.63,.56],[1.72,.755,.745,.655],[2.15,.735,.70,.64],[2.52,.645,.585,.585],[2.78,.665,.585,.605],[3.05,.655,.555,.60],[3.30,.52,.43,.49],[3.46,.29,.25,.29],[3.52,0,0,0]] as const
 const heart=(X:number,Y:number)=>{const s=atan2(Y,X),up=abs(s-PI/2),dn=min(abs(s+PI/2),abs(s-PI*1.5));return hypot(X*.96,Y)/(barn?.52*(1-.24*exp(-((up/.36)**2))+.07*exp(-((dn/.5)**2))):.50*(1-.05*exp(-((up/.5)**2))))}
 const head=(y:number)=>ease(2.50,2.72,y),fine=d>0
 const shape=(a0:number,y0:number)=>{
  const a=a0>PI?a0-tau:a0,s=abs(a),v=(y0-.86)/(3.52-.86);let i=0;while(i<rows.length-2&&rows[i+1][0]<y0)i++;const f=clip((y0-rows[i][0])/(rows[i+1][0]-rows[i][0])),g=(j:number)=>{const [p,q,r,z]=[-1,0,1,2].map(o=>rows[max(0,min(rows.length-1,i+o))][j]);return q+.5*f*(r-p+f*(2*p-5*q+4*r-z+f*(3*q-p-3*r+z)))}
  const rx=max(0,g(1)),rz=max(0,cos(a)>0?g(2):g(3));let X=rx*sin(a),Z=rz*cos(a),shade=1,col:C=back;const Y=y0-2.94
  // The wing: raised from the side, its front edge swings back towards the tail.
  const t=(2.52-y0)/1.62,edge=1.02+.85*clip(t)**1.3,top=2.46-.34*((s-1.55)/.75)**2,w=ease(edge-.03,edge+.07,s)*ease(-.02,.05,top-y0)*ease(.90,1.05,y0);let push=.085*w
  if(fine){if(w>.5){if(t<.52){const q=lap(a/.25,t*9.4);push+=.055*q-.02;shade=.66+.46*q}else{const q=fract((s-edge)/.16);push+=.050*(1-q);shade=.62+.50*(1-q)-(sin(y0*17+s*2)>.45?.16:0)}}
   else if(y0<2.6&&y0>1.02){const q=lap(a/.20,(2.62-y0)/.165),on=ease(2.64,2.45,y0);push+=.026*q*on;shade=.80+.30*q;const cx=fract(a/.20+.5*(floor((2.62-y0)/.165+.37)%2))-.5,cy=fract((2.62-y0)/.165+.37)-.55;if(cx*cx+cy*cy*.7<.018&&s<edge)shade*=.42}
   else if(y0>=2.6){const q=lap(a/.17,(3.6-y0)/.13);push+=.020*q;shade=.76+.34*q}}
  col=w>.5?back:mix3(breast,back,ease(1.0,1.5,s)*.9+.0);if(y0>2.55)col=mix3(col,back,ease(.8,1.2,s)*head(y0));
  X+=push*sin(a);Z+=push*cos(a);
  // The face, hollowed out with a wide gouge until the pale wood came, with a rim of short stiff feathers round it.
  if(cos(a)>.05&&y0>2.3){const q=heart(X,Y),in_=ease(1.04,.90,q),eye=exp(-(((abs(X)-.205)/.15)**2+((Y-.05)/.17)**2)),bridge=exp(-((X/.075)**2))*ease(.42,.22,Y)*ease(-.36,-.12,Y);
   const flat=(barn?.47:.50)-.10*(X*X+Y*Y)/.25-.12*eye+.145*bridge;Z=Z+(flat-Z)*in_+.060*exp(-(((q-1.02)/.085)**2));if(fine&&in_>.3)Z+=.010*sin(atan2(Y,abs(X)-.2)*26)*in_
   if(!barn)Z+=.10*exp(-(((Y-.20-.62*abs(X))/.075)**2))*ease(.60,.42,abs(X))
   const rim=exp(-(((q-1.03)/.07)**2)),c1=mix3(mix3(face,[.30,.17,.085],.75*exp(-(((abs(X)-.14)/.10)**2+((Y+.04)/.13)**2))),[.10,.06,.035],barn?0:.55*exp(-(((abs(X)-.205)/.19)**2+((Y-.05)/.19)**2)));col=mix3(col,c1,in_);if(in_>.4)shade=.95+.08*sin(atan2(Y,abs(X)-.2)*26);if(rim>.35)col=mix3(col,[.135,.075,.040],.75*rim)}
  return {p:[X,y0,Z] as P,c:tone(col,shade),v}}
 const nu=of(d,14,40,68),nv=of(d,14,50,96),Yof=(v:number)=>.86+2.66*(1-(1-v)**1.12)
 form(k,nu,nv,(u,v)=>shape(u*tau,Yof(v)).p,H.wood,(u,v)=>shape(u*tau,Yof(v)).c)
 for(const f of [-1,1]){const X=f*.205,Y=2.985,Z=shape(atan2(X,.44),Y).p[2]
  // The eye lies deep, a dark stone polished once and set in, with a lid cut above it.
  round_(k,X,Y,Z-.015,.092,.105,.070,H.glass,barn?[.010,.007,.005]:[.21,.105,.012],of(d,7,12,18),of(d,5,8,12));if(!barn)round_(k,X,Y,Z+.028,.055,.062,.036,H.glass,[.004,.004,.004],of(d,6,10,14),of(d,4,6,9))
  if(d)limb(k,[[X-f*.120,Y+.030,Z+.03],[X-f*.02,Y+.098,Z+.058],[X+f*.125,Y+.088,Z+.000]],.030,.020,of(d,4,5,8),tone(face,.72),.06,H.wood)
  if(!barn){form(k,of(d,5,9,14),of(d,2,6,10),(u,v)=>{const a=u*tau,r=.17*(1-v)**.8;return [f*(.33+.20*v)+r*cos(a),3.16+.56*v,.16-.10*v+r*.62*sin(a)*-1]},H.wood,(_u,v)=>tone(back,1.05-.45*v))}
  for(let i=-1;i<2;i++)toe(k,d,[[f*.24+i*.05,1.02,.40],[f*.27+i*.125,1.04,.62],[f*.28+i*.155,.985,.80]],.075,tone(breast,.62),[.045,.038,.030])}
 // The beak comes out of the bridge between the eyes and bends under itself.
 loft(k,of(d,6,10,16),of(d,3,7,12),[[0,2.93,0,0],[0,2.90,.045,.055],[0,2.80,.055,.055],[0,2.68,.035,.036],[0,2.585,0,0]],H.horn,[.40,.335,.22],()=>0);{const n=6*of(d,6,10,16)*of(d,3,7,12);for(let i=k.p.length/3-n;i<k.p.length/3;i++){const y=k.p[3*i+1],u=clip((2.93-y)/.345);k.p[3*i+2]+=.60+.115*sin(u*PI*.62)}}
 // The tail reaches down behind over the edge of the stump: five long feathers.
 if(d)for(let i=-2;i<3;i++)limb(k,[[i*.075,1.25,-.50],[i*.10,.86,-.76],[i*.125,.42-.05*abs(i),-.95]],.085,.060,of(d,4,6,10),tone(back,i%2?.70:.95),.05,H.wood)
 const c=cos(turn),s=sin(turn);for(const v of [k.p,k.n])for(let i=own;i<v.length;i+=3){const X=v[i],Z=v[i+2];v[i]=X*c+Z*s;v[i+2]=-X*s+Z*c}
 for(let i=from;i<k.p.length;i++)k.p[i]*=e
}

// —— The toucan of Deodoro ——
export const toucan=(k:Kit,d:number,y:number)=>{
 const ink:C=[.020,.021,.025],bib:C=[.62,.55,.38],nu=of(d,14,36,64),nv=of(d,12,48,96)
 // One body from the tail to the brow. Paint over cut wood, the bib runs into the black in points like a row of feathers.
 const rows=[[1.42,y+.10,0,0],[1.28,y+.16,.17,.20],[1.02,y+.33,.36,.40],[.66,y+.66,.56,.58],[.32,y+1.14,.655,.655],[.06,y+1.62,.615,.62],[-.13,y+2.02,.47,.50],[-.29,y+2.32,.42,.455],[-.47,y+2.56,.40,.42],[-.66,y+2.68,.31,.32],[-.80,y+2.70,.16,.20],[-.86,y+2.70,0,0]] as const
 loft(k,nu,nv,rows,H.paint,(a,v)=>{const s=abs(a>PI?a-tau:a),q=lap(a/.26,v*21),e=v+.012*q,m=clip((.845-e)/.30),front=1.32*sqrt(max(0,1-m**2.6));if(e>.545&&e<.845&&s<front+.09*q)return tone(e<.572+.02*s*s?[.50,.070,.028]:e<.598+.03*s*s?[.62,.38,.07]:bib,.80+.25*q);if(e<.17&&s<1.9)return tone(e<.085?[.60,.055,.028]:[.62,.60,.55],.8+.25*q);return tone(ink,.70+.75*q)},(a,v)=>d?.030*lap(a/.26,v*21)*ease(.99,.9,v):0)
 // The wing: small feathers lap over the shoulder, long ones lie side by side to the tip.
 for(const f of [-1,1]){const S:P=[-.02,y+1.78,f*.50],E:P=[1.30,y+.20,f*.30];form(k,of(d,4,16,30),of(d,5,24,50),(u,v)=>{const w=.40*sin(PI*min(1,.10+v*.93)**.80)**.72,a=u*tau,x=cos(a),o=max(0,sin(a)),c=.5,ux=(E[1]-S[1])/2.06,uy=-(E[0]-S[0])/2.06,q=v<.46?lap(x*2.4,v*11):1-fract((x+1)*2.6+v*.9),r=d&&o>.2?.050*q-.02:0,b=.24*sin(PI*min(1,v*.86+.10))+c*.0;return [S[0]+(E[0]-S[0])*v-ux*w*x*-1,S[1]+(E[1]-S[1])*v-uy*w*x*-1,S[2]+(E[2]-S[2])*v+f*(b*(.30+o)*.62+r+.02)*(f>0?1:1)]},H.paint,(u,v)=>{const x=cos(u*tau),q=v<.46?lap(x*2.4,v*11):1-fract((x+1)*2.6+v*.9);return tone([.030,.031,.036],.55+1.0*q)})}
 // The tail: seven long boards, one laid over the other.
 for(let i=-3;i<4;i++)if(d||i%2===0){const z=i*.085,j=3-abs(i);limb(k,[[1.02,y+.40-.02*abs(i),z*.8],[1.55,y-.18-.02*abs(i),z*1.25],[2.02+.05*j,y-.86-.07*j,z*1.7]],.095,.080,of(d,4,6,10),tone([.026,.026,.030],i%2?.75:1.35),.05,H.paint)}
 // The bill: a ridge along the top, the line where it opens, cut teeth, a black tip and a black band at its root.
 loft(k,of(d,10,30,52),of(d,9,34,72),[[-.70,y+2.58,.30,.20],[-.90,y+2.63,.345,.215],[-1.25,y+2.67,.330,.200],[-1.68,y+2.60,.285,.172],[-2.08,y+2.40,.220,.135],[-2.38,y+2.08,.135,.090],[-2.50,y+1.80,.060,.045],[-2.52,y+1.68,0,0]],H.paint,(a,v)=>{const s=abs(a>PI?a-tau:a),top=s/PI;if(v<.035)return [.016,.015,.016];if(v>.80+.05*cos(a)+.012*sin(a*5))return [.015,.014,.016];const f=.90+.20*noise(v*16,a*1.4);if(abs(s-1.42)<.055)return [.16,.055,.012];return tone(mix3(mix3([.60,.115,.014],[.66,.33,.030],ease(.46,.70,top)),[.62,.070,.018],max(ease(.93,1,top)*.8,ease(.45,.80,v)*.65)),f)},(a,v)=>{const s=abs(a>PI?a-tau:a);return (d?-.030*exp(-(((s-1.42)/.05)**2))+.045*exp(-(((s-PI)/.16)**2))*(1-v)-(s>1.42&&s<1.62&&v>.16&&v<.78?.012*(fract(v*26)<.25?1:0):0):0)-.05*sin(s)**2*0})
 for(const f of [-1,1]){const X=-.60,Y=y+2.70,z=f*.375;round_(k,X,Y-.01,z*.92,.185,.165,.075,H.paint,[.58,.23,.030],of(d,8,14,22),of(d,5,8,12));round_(k,X-.01,Y,z*.99,.098,.095,.062,H.paint,[.030,.10,.24],of(d,8,12,20),of(d,5,8,10));round_(k,X-.015,Y,z*1.065,.062,.062,.045,H.glass,[.006,.005,.005],of(d,6,12,18),of(d,4,8,10))
  for(const i of [-1,1])toe(k,d,[[.42+i*.05,y+.42,f*.30],[.36+i*.10,y+.16,f*.35],[.22+i*.13,y-.03,f*.46]],.075,[.075,.105,.135],[.03,.03,.032],H.paint)}
}

// —— The folded crane of Karuizawa ——
// One sheet of waxed paper as large as a sail. Every face gives a little between its folds.
export const crane=(k:Kit,d:number,s:number,paper:C,print:C,seal:C,poles=false)=>{
 const p=(x:number,y:number,z:number):P=>[x*s,y*s,z*s],mid=(a:P,b:P):P=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]
 // `sag` in units of the sheet: how far the middle of a face hangs out of its plane.
 const put=(a:P,b:P,c:P,t:C,shade:number,l:number=H.fold,sag=.02,thick=true)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],w=hypot(...m)||1,N=m.map(e=>e/w) as unknown as P,n=of(d,1,3,6),low=-abs(N[1])*.0
  const at=(i:number,j:number):[P,number,number,P]=>{const x=i/n,y=j/n,z=1-x-y,o=(27*x*y*z*sag+low)*s*(N[1]>0?-1:1),g=27*sag*s*(N[1]>0?-1:1)/sqrt(w);return [[a[0]*z+b[0]*x+c[0]*y+N[0]*o,a[1]*z+b[1]*x+c[1]*y+N[1]*o,a[2]*z+b[2]*x+c[2]*y+N[2]*o],x,y,[N[0]-g*((y*z-x*y)*u[0]+(x*z-x*y)*v[0])/sqrt(w),N[1]-g*((y*z-x*y)*u[1]+(x*z-x*y)*v[1])/sqrt(w),N[2]-g*((y*z-x*y)*u[2]+(x*z-x*y)*v[2])/sqrt(w)]]}
  const one=(...q:[P,number,number,P][])=>{for(const [e,x,y,o] of q){const h=hypot(...o)||1;k.p.push(...e);k.n.push(o[0]/h,o[1]/h,o[2]/h);k.m.push(x,y,l);k.c.push(t[0]*shade,t[1]*shade,t[2]*shade)}}
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){one(at(i,j),at(i+1,j),at(i,j+1));if(i+j<n-1)one(at(i+1,j),at(i+1,j+1),at(i,j+1))}
  // The cut edge of the sheet is as thick as a finger.
  if(d&&thick)for(const [e,f] of [[a,b],[b,c],[c,a]] as const)k.beam(e,f,.022*s,L.plain,tone(t,shade*.86),.022*s)}
 const nose=p(-1.0,1.45,0),tail=p(1.0,1.45,0),keel=p(0,.62,0),top=p(0,2.02,0)
 for(const e of [-1,1]){const h=p(0,1.20,e*.42);put(nose,keel,h,paper,.86);put(keel,tail,h,paper,.82);put(nose,h,top,paper,1);put(h,tail,top,paper,.95)
  // Neck and tail: two layers, the outer one folded over the inner and standing a finger off it.
  const n0=p(-.62,1.18,e*.20),n1=p(-1.05,1.42,0),n2=p(-1.98,3.15,e*.015),n3=p(-.58,1.62,0);put(n0,n1,n2,paper,.98);put(n0,n2,n3,paper,.90);put(p(-.70,1.24,e*.225),p(-1.02,1.60,e*.10),p(-1.62,2.55,e*.035),print,1,H.print,.01)
  put(n2,p(-1.80,2.80,e*.055),p(-2.62,2.70,0),seal,1,H.fold,.01);const t0=p(.62,1.18,e*.20),t1=p(2.32,3.02,e*.012);put(t0,t1,p(1.05,1.40,0),paper,.97);put(t0,p(.58,1.62,0),t1,paper,.90)
  // The wing: two leaves that meet in one crease, the leading edge turned over so that the print of the back shows.
  const A=p(-1.02,1.60,e*.10),B=p(1.05,1.60,e*.10),M=p(0,1.90,e*.20),T0=p(.22,3.50,e*3.05),c1=p(.06,2.50,e*1.42),l1=p(-.70,2.42,e*1.44),l2=p(.76,2.34,e*1.52);put(A,M,c1,paper,1.02,H.fold,.035);put(A,c1,l1,paper,1,H.fold,.03);put(M,B,c1,paper,.95,H.fold,.035);put(B,l2,c1,paper,.93,H.fold,.03);put(l1,c1,T0,paper,1.03,H.fold,.035);put(c1,l2,T0,paper,.95,H.fold,.035)
  const up=(q:P,o:number):P=>[q[0],q[1]+o*s,q[2]],w=(a:P,b:P,u:number):P=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];for(const o of [.052,-.052]){const a=up(A,o),b=up(l1,o),c=up(T0,o*.4),q=up(w(A,M,.42),o),r=up(w(l1,c1,.46),o);put(a,b,r,print,1,H.print,.008,o>0);put(a,r,q,print,1,H.print,.008,o>0);put(b,c,r,print,1,H.print,.008,o>0)}
  // Lines where the sheet was folded once before and laid open again.
  if(d>1)for(const [a,b] of [[mid(A,M),mid(l1,c1)],[mid(M,B),mid(c1,l2)],[M,mid(B,l2)]] as const)k.beam(up(a,.012),up(b,.012),.010*s,L.plain,tone(paper,1.12),.006*s)}
 // It is held by three posts of split bamboo, tied with black cord.
 if(poles)for(const [x,z,t] of [[-.36,.10,.04],[.34,-.12,-.05],[.02,.22,.10]] as const){limb(k,[[(x+t)*s,-1.6,z*2.2*s],[(x+t*.5)*s,.1,z*1.5*s],[x*s*.8,1.30*s,z*.4*s]],.062,.050,of(d,4,7,11),[.30,.27,.125],.03,H.wood);if(d)for(const h of [.25,.62,1.02])k.beam([(x+t*.5)*s,h*s*.62,z*1.55*s],[(x+t*.5)*s,h*s*.62+.05,z*1.55*s],.15,L.plain,[.13,.12,.06])}
}
export {clip,ease,fract}

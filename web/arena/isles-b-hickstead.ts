// Hickstead. Where the chalk for the great bank was dug a hundred years ago the pit has grown over:
// a white face with its bands of flint, a flint wall, a kissing gate, and an oak with a swing.
// In the far half a dew pond as the shepherds puddled them, and the hut where they kept dry.
import {iron,M,painted,type Craft,type Mat,type P3} from './fences-craft'
import type {Isle} from './isle'
import {C,cobbles,dice,earthwork,ease,fallen,fringe,lower,moved,near,onto,patch,round_,steps,sward,thicket,year,type Form} from './isles-b-ground'
import {limb} from './planters-trees'
import {manned} from './ring-life'
import {line} from './gate-things'
const {PI,sin,cos,abs,min,max,sqrt,hypot,round,floor}=Math
const oak=M('oak',0x9a8a72,{rough:.85,wear:.85}),split=M('wood',0xa89a80,{rough:.9,wear:.7}),white=painted(0xefede2,{wear:.95,rough:.6}),dark=iron(0x22272a,{wear:.6}),mortar=M('plaster',0xcfc8b4,{rough:.95,wear:.7}),brick=M('brick',0x9c5640,{rough:.9,wear:.6}),flint=M('stone',0xffffff,{rough:.55,wear:.1}),hazel=M('bark',0x8a7458,{wear:.1}),rope=M('reed',0xc9b88e,{rough:1,wear:.2})
// A flint is black glass where the knapper struck it and bone white where he did not.
const stoneOf=(i:number)=>{const t=dice(i,41);return C(t<.34?0x3c4246:t<.56?0x5d6467:t<.80?0x9aa09c:t<.93?0xd3cfc2:0x8a7a62).multiplyScalar(.8+.4*dice(i,42))}

// ---- the pit ----
const half=(x:number)=>x<-3.75?.70*sqrt(max(.05,3.36**2-(x+3.75)**2)):2.35-1.55*ease(-1.5,1.0,x)
const deep=(x:number)=>1.02+1.0*ease(1.35,.55,abs(x+3.55+.1*sin(x*5)))+.12*sin(x*2.7+1)+.05*Math.sign(sin(x*4.3+.6))*abs(sin(x*4.3+.6))**.35
const pit:Form={xs:[-7.05,-6.8,...steps(-6.5,-1,24),...steps(-.7,1.6,6)],half,
 h(x,z){
  const d=half(x)-abs(z),top=2.75*ease(-7.1,-5.5,x)*(1-.86*ease(-1.4,1.5,x))+.10*sin(x*1.3),q=deep(x)*(.4+.6*ease(-6.8,-5.9,x))
  if(z<=0)return max(0,top*ease(-.05,1.55,d)**.9)
  const scree=.62*ease(0,q-.12,d)*ease(-7,-6,x),cliff=(top-.55)*(.56*ease(q-.16,q+.03,d)+.44*ease(q+.09+.05*sin(x*3),q+.24+.05*sin(x*3),d)),y=min(top,scree+cliff)
  return max(0,lower(y,top,.12)+.035*sin(x*9+z*6)*ease(.2,.6,y)*ease(top-.1,top-.5,y))
 },
 bare(x,z){if(z<=.05)return .9*ease(.35,.1,abs(z+1.25+.25*sin(x*2)))*ease(-6.6,-5.8,x)*.45;const q=deep(x)*(.4+.6*ease(-6.8,-5.9,x)),d=half(x)-abs(z);return x>-.3||x<-6.5?0:ease(.12,.42,d+.25*(patch(x*2,z)-.5))*ease(q+.42,q+.20,d+.1*sin(x*7))}
}
const pitwork=near(g=>{
 const {k,l}=g
 earthwork(g,pit,{nz:30,green:0x466030,dry:0x6f7640,soil:0xcbc4b0,bed:'plaster',stain:(x,y,z,c)=>{const wash=ease(.55,1,dice(floor(x*7),3))*ease(1.0,2.6,y);c.lerp(C(0x8c7a58),.40*wash+.35*ease(.5,.05,y));const bed=.5+.5*sin(y*19+.9*sin(x*1.1)+.5*sin(x*5));c.multiplyScalar(.80+.20*bed**.5);c.lerp(C(0x7f8a5a),.30*ease(.6,.85,patch(x*1.3+4,y*2))*ease(1.9,.6,y));void z}});sward(g,pit,1900,{h:.20,tint:0xaec088})
 // Two bands of flint run through the face, as the sea laid them down.
 const on=(x:number,y:number):P3|undefined=>{for(let z=half(x)-.02;z>0;z-=.03)if(pit.h(x,z)>=y)return [x,y,z+.01];return}
 cobbles(k,flint,k.low?30:210,i=>{const b=i%7<4?0:i%7<6?1:2,x=-6.1+5.0*dice(i,44);if(dice(floor(x*2.3)+b*9,45)<.32)return;const p=on(x,[.98,1.66,2.2][b]+.13*sin(x*.9+b*2)-.045*(x+3.5)+.16*(dice(i,1)-.5)**3*8*.5);return p&&{p,n:[.1,.15,.98],u:[1,0,0],s:.06+.20*dice(i,2)**1.8,c:stoneOf(i*3)}})
 cobbles(k,flint,k.low?14:80,i=>{const x=-6.2+5.4*dice(i,3),z=half(x)-.9*dice(i,4)**1.4;return {p:onto(pit,x,z,.01),n:[0,1,0],u:[1,0,0],s:.07+.11*dice(i,5),c:i%3?C(0xe4e0d2).multiplyScalar(.75+.3*dice(i,6)):stoneOf(i)}})
 // Turf hangs over the edge on its own roots.
 for(let i=0,n=k.low?22:88;i<n;i++){const x=-6.3+5.3*(i+.5)/n,z=half(x)-deep(x)*(.4+.6*ease(-6.8,-5.9,x))-.06,t=.75+.4*dice(i,7);l.card('grass',x,pit.h(x,z-.16)+.03,z+.02,.34,.36+.22*dice(i,8),{yaw:(dice(i,9)-.5)*.9,pitch:1.7+.7*dice(i,10),sway:.2,ao:.8,n:[0,.6,.8],tint:C(0xaab97e).multiplyScalar(t)})}
 for(let i=0;i<(k.low?3:11);i++){const x=-5.9+4.6*dice(i,11),p=on(x,1.9+.3*dice(i,12));if(p)limb(k,hazel,[[p[0],p[1]+.35,p[2]-.1],[p[0]+.03,p[1]+.1,p[2]+.05],[p[0]+.12*sin(i*2),p[1]-.35-.4*dice(i,13),p[2]+.05]],.018,.005,4)}
 // The hedge along the top: thorn, dog rose and elder in June.
 thicket(g,0,0,[[-5.55,.55,-.75,.95,.75,.62],[-4.35,.72,-.95,.85,.95,.60],[-3.35,.50,-1.05,.80,.70,.52]],'ivy','roses',[0xf2c9cf,0xf7e6e4,0xe7a3b1],{y:2.35,size:.22,head:.13,leaf:24,bloom:7,shade:.4,stems:2,tint:0xd4e6ac})
 thicket(g,0,0,[[-2.15,.95,-.85,.90,1.15,.72],[-1.35,.45,-.95,.65,.75,.60]],'broad','parsley',[0xf4efda,0xe9e4c6],{y:1.7,size:.26,head:.30,leaf:16,bloom:4.5,shade:.4,stems:3,tint:0xb8d090})
 // The oak has one arm that was made for a swing.
 const bark=M('bark',0x75675a,{wear:.05}),ox=.55,oz=-1.15;limb(k,bark,[[ox,3.7,oz],[ox+.45,4.35,oz+.75],[ox+1.0,4.62,oz+1.75],[ox+1.55,4.60,oz+2.55],[ox+2.3,4.85,oz+3.2]],.25,.07,k.low?6:10,{dark:.1})
 for(let i=0;i<(k.low?3:7);i++){const a=i*.9+.2,L=.9+.7*dice(i,14),p=(t:number,u:number):P3=>{const x=ox+L*t*cos(a+.3*sin(t*4+i)),z=oz+L*t*sin(a+.3*sin(t*4+i));return [x,(x<1.6&&abs(z)<half(x)?pit.h(x,z):0)+u,z]};limb(k,bark,[p(.1,.36),p(.4,.12),p(.7,.04),p(1,-.05)],.18,.05,k.low?4:7,{dark:.2})}
 // The seat: a gate plank on two ropes, one of them knotted shorter by somebody's father.
 const sx=1.42,sz=.92,sy=.56,A:P3=[1.42,4.535,.35],B:P3=[1.93,4.61,1.15];line(k,rope,[[A[0]-.02,A[1]-.17,A[2]],[sx-.36,2.4,sz-.24],[sx-.40,sy+.03,sz-.20]],.017,5);line(k,rope,[[B[0]+.02,B[1]-.14,B[2]],[sx+.44,2.5,sz+.26],[sx+.38,sy+.05,sz+.24]],.017,5);k.box(oak,sx,sy,sz,1.02,.045,.26,{ry:-.52,rz:.025,b:.01});for(const [x,z] of [[sx-.40,sz-.20],[sx+.38,sz+.24]]){k.ball(rope,x,sy-.05,z,.045,7);k.ball(rope,x,sy+.16,z,.032,6)}for(const [i,p] of [A,B].entries())k.in(p[0],p[1],p[2],()=>{const q=i?.134:.190;for(let j=0;j<4;j++)k.turn(rope,[[q-.006,-.045+j*.030],[q+.020,-.030+j*.030],[q-.006,-.015+j*.030]],0,0,0,{n:12,rx:PI/2-(i?0:.2)+.05*(j%2)})},{ry:.56})
 k.turn(M('soil',0x8a7554,{wear:0}),[[.85,.0],[.5,.016],[0,.022]],sx,0,sz+.05,{n:18,s:[1.15,1,.72]})
 // ---- the wall ----
 const X0=2.55,X1=7.0,zw=(x:number)=>-.55+.10*sin(x*.8),H=(x:number)=>1.52+.05*sin(x*2.3)-.95*ease(6.25,7.0,x),gate=(x:number)=>x>4.02&&x<5.14,W=.38
 for(const [a,b] of [[X0,4.02],[5.14,X1]]){const n=k.low?3:8;k.skin(mortar,n,3,(u,v)=>{const x=a+(b-a)*u;return [x,H(x)*v,zw(x)+W/2]},{t:.002,back:false,scale:[b-a,1.5]});k.skin(mortar,n,3,(u,v)=>{const x=b-(b-a)*u;return [x,H(x)*v,zw(x)-W/2]},{t:.002,back:false,scale:[b-a,1.5]})
  // Coped with half bricks on edge, one in ten gone.
  for(let i=0,m=round((b-a)/(k.low?.24:.115));i<m;i++){const x=a+(i+.5)*(b-a)/m;if(dice(i,a)<.07||x>6.45)continue;k.box(brick,x,H(x)+.055,zw(x),(b-a)/m-.012,.13,W+.07,{rz:.05*(dice(i,a+1)-.5),rx:.03*(dice(i,a+2)-.5),b:.02})}}
 for(const [x,s] of [[X0+.08,1],[3.92,1],[5.24,1]] as const)for(let j=0;j<(k.low?6:20);j++){const h=k.low?.25:.076;if((j+1)*h>H(x)+.02)break;k.box(brick,x+(j%2?.05:0)*(x<4&&x>3?-1:1),(j+.5)*h,zw(x),(j%2?.34:.23)*s,h-.010,W+.045,{b:.01})}
 for(const e of [1,-1])cobbles(k,flint,k.low?90:760,i=>{const x=X0+.2+(X1-X0-.22)*((i*.754877+.1)%1),y=.05+1.44*((i*.569840+.3)%1);if(gate(x)||abs(x-3.92)<.2||abs(x-5.24)<.2||y>H(x)-.05||abs(y-.80)<.05)return;return {p:[x,y,zw(x)+e*(W/2+.002)],n:[0,.05,e],u:[e,0,0],s:(k.low?.30:.125)*(.75+.5*dice(i,20)),c:stoneOf(i*7+e)}})
 for(const [a,b] of [[X0+.28,3.76],[5.42,6.5]])if(!k.low)for(let i=0,m=round((b-a)/.225);i<m;i++){const x=a+(i+.5)*(b-a)/m;k.box(brick,x,.80,zw(x),(b-a)/m-.012,.068,W+.018,{b:.008})}
 // Where the end fell the stones lie as they came down.
 cobbles(k,flint,k.low?8:46,i=>{const a=dice(i,21)*6.3,q=.2+.75*dice(i,22);return {p:[6.75+q*cos(a)*.6,.04+.18*max(0,1-q)*dice(i,23),zw(6.8)+.15+q*sin(a)],n:[0,1,0],u:[cos(a),0,sin(a)],s:.12+.14*dice(i,24),c:stoneOf(i*5+2)}})
 // ---- the kissing gate ----
 const gx=4.02,gz=zw(4.5),post=(x:number,z:number,h:number,t=.13)=>{k.box(oak,x,h/2,z,t,h,t,{b:.015,rz:.02*(dice(x,z)-.5)});k.box(oak,x,h+.02,z,t*.72,.05,t*.72,{b:.02})}
 post(gx+.12,gz+.05,1.42);post(gx+1.02,gz+.05,1.34);const pen=([[gx+.05,gz-.35],[gx+.0,gz-1.35],[gx+1.15,gz-1.42],[gx+1.12,gz-.35]] as const);for(const [x,z] of pen)post(x,z,1.22,.11);for(const [i,j] of [[0,1],[1,2],[2,3]])for(const y of [.38,.72,1.06])k.rod(split,[pen[i][0],y+.02*sin(i+y*9),pen[i][1]],[pen[j][0],y-.015,pen[j][1]],.034,.030,6)
 k.in(gx+.18,0,gz+.02,()=>{for(const y of [.22,.46,.70,.94,1.12])k.box(split,.46,y,0,.90,.062,.028,{b:.006,rz:.006*sin(y*20)});for(const x of [.03,.88])k.box(split,x,.68,0,.06,1.08,.045,{b:.008});k.beam(split,[.06,.2],[.86,1.1],.022,.055,.022);for(const y of [.30,1.04])k.box(dark,.10,y,.026,.30,.035,.008);k.rod(dark,[.88,1.0,.03],[.98,.86,.05],.006,.006,4)},{ry:.62})
 // ---- the finger post ----
 k.in(6.05,0,1.55,()=>{k.box(white,0,1.28,0,.125,2.62,.125,{b:.012});k.box(painted(0x24282a,{wear:.8}),0,.22,0,.14,.46,.14,{b:.012});k.turn(white,[[.10,2.58],[.11,2.62],[.05,2.68],[.075,2.75],[.04,2.82],[0,2.84]],0,0,0,{n:12})
  const arm=(y:number,ry:number,text:string,L:number)=>k.in(0,y,0,()=>{k.cut(white,[[.05,-.095],[L-.13,-.095],[L,0],[L-.13,.095],[.05,.095]],0,.032,{b:.005});for(const e of [0,1])k.in(e?L-.08:0,0,0,()=>year(k,painted(0x1c2022,{wear:.5}),text,L/2-.03,-.052,.019,.104,.15),{ry:e*PI})},{ry});arm(2.36,.10,'SEA 11',1.02);arm(2.10,PI-.42,'WEALD 2',1.10)
 },{rz:-.045,rx:.025})
 // Two hurdles from the lambing lie against the wall, one on the other.
 for(const [x,a,t] of [[2.95,.0,.30],[3.28,.06,.42]] as const)k.in(x,.02,zw(3)+.30+t*.35,()=>{for(let i=0;i<6;i++)k.rod(split,[-.72,.12+i*.165,0],[.72,.125+i*.165+.01*sin(i*3),0],.017,.015,5);for(const u of [-.70,.70])k.rod(split,[u,-.0,0],[u+.02,1.14,0],.024,.019,6);for(const s of [-1,1])k.rod(split,[s*.66,.10,.022],[0,1.0,.022],.014,.013,5);k.rod(split,[0,.08,.02],[0,1.0,.02],.014,.013,5)},{rx:-t*.62,rz:a})
 // What grows where it likes: poppies on the spoil, foxgloves in the lee, valerian in the joints.
 for(let i=0;i<(k.low?10:54);i++){const x=-6.3+6.6*dice(i,25),z=half(x)-.45*dice(i,26);l.tuft(i%4===1?'daisies':'poppies',x,pit.h(x,z)-.02,z,.24,.26+.16*dice(i,27),2,{bloom:true,tint:C(i%4===1?0xcfccbd:0xc23a26),sway:.5})}
 for(const [x,z] of [[-.75,.85],[-.45,.98],[-.95,1.05],[2.35,-.2],[2.2,-.35],[5.75,-.22]])l.tuft('foxgloves',x,.0,z,.34,.95+.3*dice(x,z),3,{bloom:true,tint:C(0xa880a6),sway:.45});for(let i=0;i<(k.low?3:12);i++){const x=X0+.3+4*dice(i,28);if(!gate(x)&&x<6.4)l.dome('thrift',[x,H(x)*(.45+.6*dice(i,29)),zw(x)+.22],[.13,.12,.07],7,.13,{bloom:true,tint:C(0xc8475f),from:-.4})}
 l.skin('ivy',k.low?40:170,.15,(a,b)=>{const x=5.35+.95*a,y=1.62*b**1.3*(1-.5*abs(a-.4));return {p:[x,y,zw(x)+W/2+.04+.03*dice(a*99,b)],n:[(a-.5)*.4,.25,1]}})
 fringe(g,[...round_(-3.75,0,3.32,2.34,11,PI/2,PI*1.5)],{h:.36,tint:0xacbd80,flower:['daisies',0xcfccbd,.12]});fringe(g,[[-3.7,-2.34],[-1.5,-2.34],[1,-.85],[2.5,-.8],[4,-.85]],{h:.42,tint:0xacbd80});fringe(g,[[4.0,-.30],[2.6,-.32]].reverse() as [number,number][],{h:.36,tint:0xacbd80,out:.05});fringe(g,[[7.1,-.2],[5.25,-.3]],{h:.36,tint:0xacbd80,out:-.18,flower:['parsley',0xf2eedc,.2]});fringe(g,round_(6.05,1.55,.13,.13,7),{h:.34,gap:.07,tint:0xacbd80});fringe(g,[[-6.6,1.25],[-3.75,2.36],[-1.4,2.2],[-.2,1.2],[.9,.8]],{h:.30,gap:.2,tint:0xb3c085})
 fallen(g,'broad',50,(a,b)=>[.2+3*a,.0,-1.8+4*b],.12,[0x7d7238,0x5f6a2e])
})
const pitted=manned(pitwork,[1.36,.88,.62,8,.10])

// ---- the dew pond ----
const pond:Form={xs:steps(-3.35,3.35,26),half:x=>sqrt(max(.03,3.36**2-x*x)),h(x,z){const q=hypot(x*1.0,z)/3.36+.03*sin(Math.atan2(z,x)*3+1);return .30*ease(1,.80,q)-.62*ease(.80,.52,q)+.02*sin(x*5+z*3)*ease(1,.8,q)},bare(x,z){const q=hypot(x,z)/3.36+.03*sin(Math.atan2(z,x)*3+1),a=Math.atan2(z,x);return min(1,ease(.93,.80,q+.05*sin(a*7))*(.22+.78*ease(-.25,.45,sin(a*1.0+2.4)+.45*sin(a*3+1)))+.7*ease(.30,.08,abs(a-1.9))*ease(.7,.9,q))}}
// Straw laid a foot thick on battens. It has sunk between the rafters, and the cap was renewed last.
function thatch(k:Craft,x0:number,x1:number,yr:number,ye:number,run:number,t:number,m:Mat,cap:Mat){
 const L=x1-x0;for(const s of [1,-1])k.in((x0+x1)/2,0,0,()=>{
  k.skin(m,14,7,(u,v)=>{const x=(u-.5)*L,b=1-v,w=b*run,sag=.06*sin(PI*u)*(1-b)+.035*sin(u*17+s)*sin(PI*b);return [x+.03*sin(b*9)*(u-.5),yr-(yr-ye)*b**1.08-sag+.10*sin(PI*b)*.6,w]},{t:.03,scale:[L,run*1.3]});
  k.skin(m,14,2,(u,v)=>{const x=(u-.5)*L;return [x,ye-t*(1-v)*.86+.02*sin(u*23)-.035*sin(u*17+s)*0,run-.02-.13*(1-v)]},{t:.002,back:false,scale:[L,t]});
  // Cap: scalloped below, pinned with hazel laid crosswise.
  k.skin(cap,28,3,(u,v)=>{const x=(u-.5)*(L+.05),d=(.46+.13*abs(sin(u*PI*5)))*(1-v);return [x,yr+.075-(yr-ye)/run*d*.96+.03*sin(PI*(1-v)),d+.0]},{t:.05,scale:[L,.6]});if(!k.low)for(const d of [.10,.34]){for(let i=0;i<12;i++){const a=(i/12-.5)*L,b=((i+1)/12-.5)*L,q=(e:number)=>yr+.115-(yr-ye)/run*e*.96;k.rod(hazel,[a,q(d),d+.01],[b,q(d),d+.01],.010,.010,4);if(d<.2){k.rod(hazel,[a,q(.10),.115],[b,q(.34),.355],.008,.008,4);k.rod(hazel,[b,q(.10),.115],[a,q(.34),.355],.008,.008,4)}}}
 },{ry:s>0?0:PI});
}
// Sheep have stood under that roof for a hundred summers.
const trod:Form={xs:steps(-2.15,2.15,14),half:x=>sqrt(max(.02,1-abs(x/2.15)**2.6))*(1.55+.16*sin(x*2.3+1)+.09*sin(x*5.1)),h(x,z){const d=trod.half(x)-abs(z);return .045*ease(0,.30,d)*(1-.5*ease(.5,1.1,d))+.006*sin(x*9+z*7)*ease(.2,.5,d)},bare:(x,z)=>ease(.10,.42,trod.half(x)-abs(z)+.22*(patch(x*2.2,z*2.2)-.5))}
const dew=near(g=>{
 const {k,l}=g
 moved(g,-1.55,0,.35,()=>{earthwork(g,pond,{nz:22,green:0x466030,dry:0x6f7640,soil:0xaea386});k.turn(M('glaze',0x27382f,{rough:.028,wear:0}),[[2.72,.035],[0,.036]],0,0,0,{n:k.low?20:34});sward(g,pond,360,{h:.18,tint:0xaec088})})
 fringe(g,round_(-1.55,.35,3.25,3.2,22,.5,PI*2-.6),{h:.30,tint:0xacbd80,flower:['daisies',0xcfccbd,.15]})
 for(let i=0;i<(k.low?7:20);i++){const a=2.6+1.9*dice(i,1),q=2.25+.35*dice(i,2);l.tuft(i%3?'reed':'strap',-1.55+q*cos(a),-.05,.35-q*sin(a)*.98,.55,.95+.65*dice(i,3),3,{sway:.7})}for(const [a,q] of [[.6,1.5],[1.1,1.75],[.2,1.1],[5.2,1.4],[4.6,1.8],[3.9,1.3]])for(let j=0;j<3;j++)l.card('pad',-1.55+q*cos(a)+.28*cos(j*2.2),.045,.35+q*sin(a)+.28*sin(j*2.2),.30,.30,{pitch:-PI/2,yaw:a+j,sway:0,n:[0,1,0]});l.dome('lotus',[-1.0,.05,1.35],[.12,.06,.12],3,.20,{bloom:true,tint:C(0xf6efe2),from:.3})
 // The hut: chestnut poles, weatherboard on the wind side, open to the water.
 moved(g,3.05,0,-.75,()=>{
  earthwork(g,trod,{nz:14,green:0x466030,dry:0x6f7640,soil:0x8d7c60});sward(g,trod,90,{h:.13,tint:0xaec088})
  const w=1.55,d=1.02,tarred=M('wood',0x3b3631,{rough:.85,wear:.7}),straw=M('reed',0x8d7a58,{rough:1,wear:.35}),fresh=M('reed',0xb59a63,{rough:1,wear:.1});for(const x of [-w,-.05,w])for(const z of [-d,d]){if(x===-.05&&z===d)continue;k.rod(split,[x,0,z],[x+.03*sin(x*5+z),2.0,z],.075,.062,8);k.ball(M('stone',0x9b9a92),x,.03,z,[.17,.09,.15],8)}
  for(const z of [-d,d])k.rod(split,[-w-.25,2.02,z],[w+.25,2.0,z],.065,.055,7);k.rod(split,[-w-.3,3.32,0],[w+.3,3.30,0],.05,.05,6);for(let i=0;i<5;i++){const x=-w+i*w/2;for(const s of [-1,1])k.rod(split,[x,1.92,s*(d+.22)],[x,3.30,0],.032,.028,5)}for(const s of [-1,1])k.rod(split,[-w,1.25,s*-d],[-w+.62,2.0,s*-d],.035,.035,6)
  for(let j=0;j<11;j++){k.box(tarred,0,.16+j*.175,-d-.07,2*w+.16,.19,.022,{rx:.10,rz:.006*sin(j*5)});if(j!==6)k.box(tarred,w+.07,.16+j*.175,-.1,.022,.19,2*d-.05,{rz:-.10,rx:.006*sin(j*3)})}for(let j=0;j<6;j++){const y=2.10+j*.185,q=(d+.10)*(1-(y-2.0)/1.36);for(const s of j===3?[1]:[-1,1])k.box(tarred,s*(w+.04),y,.01*sin(j*5),.022,.19,2*q,{b:0,rx:.008*sin(j*7+s),rz:-s*.08})}
  thatch(k,-w-.42,w+.42,3.62,2.02,d+.52,.34,straw,fresh);for(const s of [-1,1])k.skin(straw,8,3,(u,v)=>{const z=(u-.5)*2*(d+.44),y=3.58-1.60*(abs(z)/(d+.5))**1.08;return [s*(w+.41-.12*(1-v)),y-.34*(1-v),s*-z]},{t:.002,back:false,scale:[3,.4]})
  // In it: a hay rack, a bench cut from one trunk, a crook, a coat on the nail.
  k.box(split,.1,.42,-d+.30,2.2,.07,.34,{b:.03});for(const x of [-.8,1.0])k.box(split,x,.20,-d+.30,.13,.40,.26,{b:.02});k.rod(hazel,[-1.38,.02,.82],[-1.20,1.72,.92],.014,.012,6);k.bar(hazel,[[-1.20,1.70],[-1.19,1.83],[-1.12,1.90],[-1.05,1.86],[-1.05,1.77]],.92,.024,0);for(let i=0;i<9;i++)k.rod(split,[w-.32,.78,-.75+i*.17],[w-.05,1.32,-.75+i*.17],.010,.010,4);for(const [x,y] of [[w-.32,.78],[w-.06,1.32]])k.rod(split,[x,y,-.82],[x,y,.68],.020,.020,6);l.skin('dune',k.low?14:60,.34,(a,b)=>({p:[w-.22+.12*a,.86+.42*a,-.72+1.34*b],n:[-.8,.6,0]}),{tint:C(0xd8c78e)})
 },{ry:-.62})
 fringe(g,[[5.0,-1.2],[3.6,-2.6],[1.9,-2.45]],{h:.42,tint:0xacbd80,flower:['parsley',0xf2eedc,.3]});for(const [x,z] of [[5.05,.05],[4.85,.3],[1.55,-2.2]])l.tuft('foxgloves',x,0,z,.34,1.05,3,{bloom:true,tint:C(0xa880a6)})
 // A pollard, headed every ten years for hurdles. The fist it has made is older than the hut.
 const px=-.05,pz=-2.85,bark=M('bark',0x6f6353,{wear:.05});limb(k,bark,[[px,0,pz],[px-.06,.8,pz+.05],[px+.10,1.6,pz],[px+.04,2.25,pz+.03]],.40,.36,k.low?7:12,{roots:.5,dark:.05});for(let i=0;i<(k.low?3:7);i++){const a=i*2.4;k.ball(bark,px+.24*cos(a),2.18+.16*((i*.618)%1),pz+.24*sin(a),[.24,.22,.24],8)}k.ball(M('bark',0x2a241e,{wear:0}),px+.10,1.05,pz+.36,[.10,.24,.07],8)
 for(let i=0,n=k.low?26:78;i<n;i++){const a=i*2.39996,q=((i+.5)/n)**.5,L=1.7+1.0*dice(i,30)-.5*q,e:P3=[px+(.22+1.45*q)*cos(a),2.3+L*(1-.35*q),pz+(.22+1.45*q)*sin(a)],f:P3=[px+.24*q*cos(a),2.25,pz+.24*q*sin(a)],m:P3=[f[0]*.55+e[0]*.45,2.25+(e[1]-2.25)*.62,f[2]*.55+e[2]*.45];if(!k.low||i%3===0)limb(k,M('bark',0x8f8a55,{wear:0}),[f,m,e],.018,.004,3);for(let j=0;j<(k.low?3:9);j++){const t=.28+.75*(j+.5)/(k.low?3:9),p=t<.5?f.map((v,c)=>v+(m[c]-v)*t*2):m.map((v,c)=>v+(e[c]-v)*(t*2-1));const s=.86+.35*dice(i*9+j,31);l.twig(j%2?'oliveT':'oliveS',p[0],p[1],p[2],[cos(a+j*2)*.8,.55,sin(a+j*2)*.8],(k.low?1.7:1.15)*(.8+.4*dice(j,i)),j*1.9,{ao:.55+.45*t,sway:.5*t,n:[cos(a)*.7,.5,sin(a)*.7],tint:C(0xffffff).setRGB(1.05*s,1.18*s,.78*s)})}}
})
export const hickstead:readonly Isle[]=[
 {name:'The old chalk pit',feet:[[-3.75,0,3.4,4.2],[0,0,3.3,4.2],[3.9,0,3.4,4.2]],build:pitted,grown:[[.55,-1.15,16.5,13,'oak2+']]},
 {name:'The dew pond',feet:[[-1.55,.2,3.35,2],[2.95,-.75,2.35,4.2],[0,-2.7,1.65,4.8]],build:dew}
]

// Hamburg. The first bank of the derby is older than the great one behind the rail and half as high:
// a school for young horses, held by sleepers of the harbour railway, with an oak that was there before it.
// In the far half the rhododendrons of the park have closed round an anchor that a shipowner once gave.
import {arc,M,painted,type P3} from './fences-craft'
import type {Isle} from './isle'
import {C,dice,earthwork,ease,fallen,fringe,lower,near,onto,pennant,round_,steps,strip,sward,thicket,year,type Form} from './isles-b-ground'
import {limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,min,max,sqrt}=Math
const tar=M('wood',0x54463a,{rough:.85,wear:.8}),old=M('wood',0x8b7e6c,{rough:.9,wear:.9}),white=painted(0xeeebe0,{wear:.95,rough:.6}),fresh=M('wood',0xb59d78,{rough:.85,wear:.35}),steel=M('zinc',0x8d9496,{rough:.5,metal:.5,wear:.7}),rust=M('rust',0x6d4a36,{rough:.9,wear:.5}),lime=M('plaster',0xf1efe6,{rough:.95,wear:.35})
const top=3
const half=(x:number)=>.70*sqrt(max(.05,3.36**2-max(0,abs(x)-3.75)**2))*(1+.03*sin(x*2.3))
const bank:Form={
 xs:[-7.1,-6.8,...steps(-6.5,-6.32,1),...steps(-6.1,-5.3,2),...steps(-5.12,-4.98,1),...steps(-4.7,-4.0,2),...steps(-3.8,-3.64,1),...steps(-3.4,3.2,14),...steps(3.45,6.2,16),6.6,7.1],half,
 h(x,z){
  // Three steps up on one side, the slide down on the other, a wall of turf between.
  const up=x<-6.4?.03:.98*ease(-6.52,-6.36,x)+.98*ease(-5.14,-5.0,x)+1.04*ease(-3.82,-3.66,x),t=(x-3.3)/2.75,down=x<3.3?top:top*(1-.98*ease(-.10,1.04,t))+.04,d=half(x)-abs(z),face=z>0&&x>-3.9&&x<3.5?(d<.20?0:1.05+1.95*ease(.18,1.30,d)):top*ease(-.05,1.32,d)**.92
  const rut=x>3.1?.075*sin(z*8.5+.6*sin(x*2.2))*ease(1.25,.9,abs(z))*ease(3.2,3.9,x)*ease(6.3,5.4,x):0,y=lower(min(up,down),face,x<-3.6||x>3.4?.16:.22)
  return max(0,y+(.045*sin(x*1.9+z*2.3)+.03*sin(x*4.7-z*3.1))*ease(.3,1.2,y)-.07*ease(.7,.1,abs(z+.1*sin(x)))*ease(2.7,2.9,y)+rut-(y<.12?.02:0))
 },
 bare(x,z){
  const mid=abs(z+.12*sin(x*1.3)),slide=x>3.05?ease(1.28,.86,mid+.18*sin(x*3.1+z*2))*ease(3.0,3.5,x):0,lane=x<3.2&&x>-6.9?.95*ease(.62,.16,mid)*(.55+.45*sin(x*2.1+1)**2):0,tread=x<-3.9?.9*ease(1.05,.5,abs(z)):0,slip=.8*ease(.55,.1,Math.hypot(x+.9,(z-1.62)*1.3))+.85*ease(.6,.1,Math.hypot(x-2.3,(z+1.75)*1.1));return min(1,max(slide,lane,tread,slip))
 }
}
const derby=near(g=>{
 const {k,l}=g
 earthwork(g,bank,{nz:26,green:0x3f5a29,dry:0x65703a,soil:0x6d5941});sward(g,bank,3600,{h:.15,flat:.7,w:.30,tint:0xa3b57e,mown:.80})
 // Sleepers on end along the front, sawn off by eye, with an old rail bolted across them.
 for(let i=0,x=-3.72;x<3.36;i++){const w=.19+.085*dice(i,1),y=.98+.30*dice(i,2)**2+.10*sin(x*1.7)+(i===9?.30:i===16?.18:0),z=half(x)-.13+.035*dice(i,6);if(i!==21)k.box(tar,x+w/2,y/2-.05,z,w-.012,y+.1,.15,{rx:-.055+.03*(dice(i,3)-.5),rz:.03*(dice(i,4)-.5),b:.012});else k.box(fresh,x+w/2,y/2-.08,z,w-.012,y,.15,{rx:-.05,b:.012});if(i%3===1)k.turn(steel,[[.034,0],[.030,.022],[0,.03]],x+w/2,.72,z+.105,{n:7,rx:PI/2});x+=w}
 k.box(rust,-.18,.72,half(0)-.035,7.0,.075,.05,{rx:-.05});k.box(rust,-.18,.68,half(0)-.02,7.0,.016,.11,{rx:-.05});year(k,M('plaster',0xb9b3a2,{rough:.95,wear:.9}),'1920',-1.52,.90,half(-1.5)-.005,.15,.13)
 // The steps: four sleepers high, kept by stakes, worn hollow where every horse puts his foot.
 for(const [x,y] of [[-6.42,0],[-5.05,.98],[-3.72,1.96]] as const)for(let j=0;j<4;j++){const L=2*min(1.45,half(x)-.25)+.2*dice(j,x);k.box(j===3&&y===0?old:tar,x-.03+.02*j,y+.12+j*.245,.05*sin(j*3+y),.17,.235,L,{b:.014,ry:.012*sin(j*5+x)});if(j===0)for(const s of [-1,1])k.rod(old,[x-.14,y-.25,s*(L/2-.28)],[x-.11,y+1.06+.08*dice(j,s+x),s*(L/2-.30)],.055,.05,7)}
 // White rails, mended once with what was at hand.
 const post=(x:number,z:number,H=1.18,m=white)=>{const y=bank.h(x,z);k.box(m,x,y+H/2-.12,z,.10,H+.24,.10,{rz:.05*(dice(x*7,z)-.5),rx:.05*(dice(x*3,z)-.5),b:.01});return y},rail=(xs:number[],z:number,odd:number)=>xs.forEach((x,i)=>{const y=post(x,z,1.18+.05*dice(i,z));if(!i)return;const a=xs[i-1],b=bank.h(a,z);for(const [q,t] of [[.52,.018],[1.04,-.012]] as const)k.in(0,0,z+(z>0?.065:-.065),()=>k.beam(i===odd&&q>1?fresh:white,[a-.07,b+q+t*sin(i*3)],[x+.07,y+q],0,.115,.035))})
 rail([-3.35,-1.72,-.35,1.38,2.95],1.02,3);rail([-3.25,-2.05,-.2,1.6,3.0],-1.06,9)
 // The lip is limed every morning. By noon the middle of it is gone.
 strip(g,bank,lime,steps(-1.32,1.32,k.low?6:16).map(z=>[3.30+.03*sin(z*5),z]),.27,.034,(t,s)=>abs(t-.52+.1*s)<.17||dice(t*50,s)<.12)
 for(const [z,c] of [[1.30,0xb3212b],[-1.34,0xf4f1e6]] as const){const y=bank.h(3.12,z);k.rod(white,[3.12,y-.2,z],[3.14,y+2.15,z],.026,.020,8);pennant(k,M('canvas',c,{rough:.85,wear:.25}),3.14,y+1.95,z,.62,.40,-.5,.55)}
 // The oak stands in it to the knees. Its roots hold the back of the bank together.
 const bark=M('bark',0x7a6a58,{wear:.05}),ox=-4.55,oz=-1.45;for(let i=0;i<(k.low?4:8);i++){const a=i*.83+.3+.4*dice(i,8),L=1.0+1.1*dice(i,5),p=(t:number,u:number):P3=>{const x=ox+L*t*cos(a+.35*sin(t*4+i)),z=oz+L*t*sin(a+.35*sin(t*4+i)),y=Math.hypot(x,0)<7&&abs(z)<half(x)?bank.h(x,z):0;return [x,y+u,z]};limb(k,bark,[p(.14,.10),p(.36,.05),p(.68,.0),p(1,-.08)],.15,.05,k.low?4:7,{dark:.2})}
 fallen(g,'broad',60,(a,b)=>{const x=-6.8+5.2*a,z=-2+3.8*b;return abs(z)<half(x)?onto(bank,x,z,.02):[x,.01,z]},.13,[0x7d6a38,0x8d7a3e,0x5d5a2c])
 // Today's work: turves to patch the slip, a barrow, the lime in its bucket, a rake across the landing.
 k.in(4.45,0,2.52,()=>{for(let i=0;i<8;i++){const y=.08+.115*(i>>1)*(i===7?0:1);k.in(i===7?.86:-.32+.45*(i%2)+.10*dice(i,1),y-.02,i===7?.22:.12*(dice(i,2)-.5),()=>{k.box(M('soil',0x5b4836,{wear:0}),0,-.02,0,.44,.06,.34,{b:.01});k.box(M('moss',0x5f7438,{rough:1,wear:0}),0,.025,0,.45,.045,.35,{b:.012})},{ry:.45*(dice(i,3)-.5),rz:.14*(dice(i,4)-.5),rx:i===7?.35:.08*(dice(i,5)-.5)})}},{ry:-.35})
 k.in(3.75,0,2.68,()=>{k.turn(steel,[[.115,0],[.12,.01],[.155,.28],[.162,.285],[.15,.29],[.14,.22],[0,.215]],0,0,0,{n:18});k.turn(lime,[[.142,.225],[0,.23]],0,0,0,{n:14});k.rod(old,[.02,.2,.02],[.17,.52,.06],.014,.012,6);k.bar(steel,arc(0,.28,.155,.18,.2,PI-.2,9),0,.007,0)},{ry:.6})
 k.rod(fresh,[5.35,.05,1.78],[6.62,.30,.55],.016,.014,7);k.in(5.32,.06,1.82,()=>{k.box(fresh,0,0,0,.72,.045,.05);for(let i=0;i<9;i++)k.rod(fresh,[-.32+i*.08,0,0],[-.32+i*.08,-.06,.03],.008,.005,4)},{ry:.75})
 for(let i=0;i<4;i++)k.rod(old,[3.95+i*.12,.03,2.42+.10*i],[4.02+.16*i,1.45+.1*dice(i,9),1.62+.04*i],.016,.014,6)
 const rim=[...round_(3.75,0,3.3,2.34,12,-PI/2,PI/2),...round_(-3.75,0,3.3,2.34,12,PI/2,PI*1.5),[3.75,-2.34] as [number,number]];fringe(g,rim,{h:.34,tint:0xaabd7c,flower:['daisies',0xcfccbd,.10]})
 fringe(g,[[-3.7,half(3.7)-.30],[-1.5,half(1.5)-.30],[1,half(1)-.30],[3.3,half(3.3)-.30]],{h:.30,y:1.08,gap:.11,out:.02,tint:0xa9bd80})
 if(!k.low)for(const x of [-6.9,-2.6,2.2,6.4])l.tuft('fern',x,.02,-half(x)-.05,.8,.62,5,{tint:C(0xb8cf90)})
},)
const groundsman=manned(derby,[6.2,1.25,-2.0,27],[4.5,2.55,-.3,9])

// Admiralty pattern, as long as a man and a half, tarred each spring by the fire brigade of the harbour.
const garden=near(g=>{
 const {k,l}=g,m=painted(0xcfcabd,{wear:1,rough:.6}),old_=M('rust',0x6a4633,{rough:.9,wear:.6}),gr=M('granite',0xa49f96,{wear:.75,rough:.9})
 thicket(g,-2.35,-1.0,[[0,2.35,0,1.75,2.05,1.55],[-.85,1.45,.75,1.15,1.35,1.10],[.75,3.05,-.45,1.25,1.35,1.10],[.9,1.35,.80,1.0,1.15,.85]],'rhodo','rhodos',[0x8d1426,0xa81c33,0x6f0f1e],{bloom:4.2})
 thicket(g,2.25,-1.15,[[0,1.95,0,1.65,1.75,1.45],[1.05,1.25,.55,1.05,1.15,1.05],[-.55,2.75,-.25,1.05,1.05,.95]],'rhodo','rhodos',[0x6a3f97,0x7f55ab,0x573083],{bloom:4.6})
 thicket(g,-.1,-2.25,[[0,2.1,0,1.45,1.95,1.0],[.5,3.35,-.1,.9,.9,.75]],'rhodo','rhodos',[0xd8c2d8,0xe9dbe6,0xc39bc0],{bloom:3.2})
 // Nothing grows under them but what they drop.
 const floor:Form={xs:steps(-3.95,3.95,18),half:x=>2.15*sqrt(max(.02,1-(x/4)**2)),h:(x,z)=>.075+.03*sin(x*2+z*3)-.09*ease(.75,1,Math.hypot(x/4,z/2.15)),bare:(x,z)=>ease(.97,.8,Math.hypot(x/4,z/2.15)+.06*sin(x*4+z*3))}
 k.in(0,0,-.75,()=>earthwork(g,floor,{nz:10,green:0x4a5a2e,dry:0x6a6a3c,soil:0x4a3a2c}))
 // The block came with it, rough at the back, dressed at the front, sunk on one side.
 k.in(.10,-.05,.75,()=>{k.box(gr,0,.42,0,1.75,.92,1.15,{b:.035});k.box(gr,-.02,.94,-.03,1.60,.16,1.02,{b:.03});k.box(gr,.95,.10,.34,.55,.26,.42,{b:.05,ry:.5,rz:.1});year(k,M('granite',0x5f5b55,{wear:0}),'1869',-.02,.42,.582,.20,.12)
  k.in(.0,1.0,-.05,()=>k.in(0,0,0,()=>{
   k.box(m,0,1.32,0,.20,2.7,.15,{b:.03});for(const s of [-1,1]){k.bar(m,arc(0,.62,1.02,.72,s>0?-PI/2:-PI/2,s>0?-.12:-PI+.12,10),0,.21,.15);k.cut(m,[[s*.74,.42],[s*1.20,.58],[s*1.02,1.12],[s*.90,.80]],0,.40,{b:.02});k.ball(old_,0,2.42,s*1.02,.095,10)}
   k.rod(m,[0,2.42,-1.02],[0,2.42,1.02],.062,.062,10);k.box(old_,0,2.42,0,.26,.24,.24,{b:.03});k.box(old_,.0,.06,0,.24,.14,.19,{b:.03});k.bar(m,arc(0,2.86,.21,.21,0,2*PI,20).slice(0,-1),0,.065,.065,true)
  },{rz:.30}),{rx:-.10,ry:.16})
  // Its chain runs over the edge and ends in the grass.
  const links:[number,number,number][]=[];for(let i=0;i<19;i++){const t=i/18;links.push([-.62-.55*t-.10*sin(t*9),t<.32?2.96-3.4*t-(t>.2?.1:0):max(.09,1.86-(t-.32)*5.6),.10+.62*t])}links.forEach(([x,y,z],i)=>k.in(x,y,z,()=>k.bar(i%5===2?m:old_,arc(0,0,.085,.13,0,2*PI,10).slice(0,-1),0,.036,0,true),{ry:i%2?PI/2:.2,rz:.5*sin(i)}))
 },{rz:.022,ry:-.12})
 fallen(g,'rhodos',90,(a,b)=>{const x=(a-.5)*6.8,z=.1+1.9*b*b;return [x,.075,z]},.13,[0x9b2138,0x7d4fa2,0xb69ab8],true);fallen(g,'bigleaf',110,(a,b)=>[(a-.5)*7,.07,-1.2+2.7*b],.15,[0x6e5a34,0x7d6038,0x574a2c])
 const edge=[...round_(0,-.55,3.75,2.55,26,.12,PI-.12)];fringe(g,edge,{h:.36,tint:0xaabd7c});fringe(g,[[-.85,1.42],[1.05,1.36],[1.3,.6]],{h:.28,gap:.10,tint:0xaabd7c});if(!k.low)for(const [x,z,s] of [[-3.2,1.05,.75],[-1.35,1.25,.6],[1.75,.95,.7],[3.35,.55,.6],[-3.6,-1.9,.7],[3.2,-2.0,.7]])for(let i=0;i<11;i++)l.frond('fern',x,0,z,s*(.85+.3*g.r()),s*.60,i*2.4,.95-.35*i/11,1.5,{ao:.8})
})
export const hamburg:readonly Isle[]=[
 {name:'The first bank',feet:[[-3.9,0,3.35,4.3],[0,0,3.3,4.3],[3.9,0,3.35,4.3]],build:groundsman,grown:[[-4.55,-1.45,15.5,11,'oak0+']]},
 {name:'The anchor in the rhododendrons',feet:[[-1.9,-.6,2.4,4.8],[1.9,-.6,2.4,4.8],[0,-2,1.65,4.8],[0,.75,1.75,4.8]],build:garden}
]

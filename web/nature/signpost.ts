// The board that shows the longer way, as the people of each land would make it: planks on two rough posts, set by hand
// and never quite level, with a coat of paint that has worn off the ends and an arrow drawn with a brush. What a rider
// reads at forty metres stays as large and as dark as it was; only what he sees at four has been made.
import {L,type C,type Kit,type P} from '../wild-houses'
import {limb} from './place-kit'

type Board={
 // How many planks, how high each, and how far they stand apart.
 planks:number,high:number,gap:number
 // Raw wood of the planks, the paint on them (none: the wood is only oiled) and what the arrow is drawn with.
 wood:C,paint?:C,ink:C
 post:C,foot:number,kind:'pole'|'hewn'|'split'
 // A roof of two boards over it, a cord round the posts, a rail along the top.
 roof?:boolean,cord?:boolean,rail?:boolean
}
const boards:Record<string,Board>={
 // Larch slabs from the estate's own saw, tar on whitewash.
 heather:{planks:4,high:.265,gap:.012,wood:[.30,.275,.235],paint:[.72,.71,.655],ink:[.022,.021,.021],post:[.25,.215,.17],foot:.080,kind:'split'},
 // Estate green and cream, posts of cleft oak with a rail to keep the rain out of the ends.
 autumn:{planks:3,high:.350,gap:.006,wood:[.23,.17,.11],paint:[.030,.074,.047],ink:[.80,.745,.58],post:[.27,.215,.145],foot:.085,kind:'hewn',rail:true},
 // Four planks as every fence of the county has them: black, the arrow in fence white.
 bluegrass:{planks:4,high:.262,gap:.020,wood:[.14,.125,.105],paint:[.024,.024,.026],ink:[.80,.79,.75],post:[.045,.043,.042],foot:.080,kind:'hewn'},
 // Lodgepole with the bark drawn off, brown stain and a routed arrow, like the signs of the parks.
 alps:{planks:3,high:.350,gap:.010,wood:[.30,.20,.11],paint:[.105,.050,.024],ink:[.82,.76,.60],post:[.42,.29,.16],foot:.095,kind:'pole'},
 jungle:{planks:4,high:.262,gap:.014,wood:[.33,.25,.16],paint:[.76,.70,.54],ink:[.018,.075,.040],post:[.34,.25,.165],foot:.070,kind:'pole',cord:true},
 // Boards the sea has brought, lashed to two old groyne posts.
 shore:{planks:5,high:.205,gap:.018,wood:[.40,.375,.33],paint:[.76,.75,.71],ink:[.030,.032,.036],post:[.20,.18,.15],foot:.100,kind:'split',cord:true},
 // One pale board under a small roof, the arrow in a single stroke of ink.
 blossom:{planks:2,high:.500,gap:.002,wood:[.62,.47,.29],ink:[.020,.018,.018],post:[.30,.215,.135],foot:.070,kind:'hewn',roof:true},
 // Chestnut and limewash, the arrow in the red of the earth.
 lavender:{planks:3,high:.350,gap:.012,wood:[.33,.24,.15],paint:[.80,.745,.60],ink:[.30,.060,.026],post:[.29,.205,.13],foot:.085,kind:'pole'}
}
const chance=(a:number,b:number)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
// Foot at 0, face towards +z. `side`: 1 points to the right.
export function arrowBoard(k:Kit,land:string,side:number,seed:number,low:boolean){
 const o=boards[land]??boards.autumn,q=(i:number)=>chance(seed,i),W=2.24,H=o.planks*(o.high+o.gap)-o.gap,mid=1.98,tilt=(q(1)-.5)*.030,s=[-.84,.84]
 const at=(x:number,y:number,z:number):P=>[x-tilt*(y-mid),y+tilt*x,z]
 // Posts: each leans a little its own way and ends where the saw left it.
 for(const [i,x] of s.entries()){const lean=(q(3+i)-.5)*.10,back=(q(5+i)-.5)*.06,top=mid+H/2+.10+.20*q(7+i),z=-.10,p=(y:number,e=0):P=>[x+lean*(y/2-1)+e*.012*Math.sin(y*3.1+i*2),y,z+back*(y/2-1)]
  if(o.kind==='hewn'){k.beam(p(-.5),p(top),.135,L.boards,o.post,.125);if(!low){const c=p(top);k.box(c[0],c[1]+.012,c[2],.175,.030,.165,L.boards,[o.post[0]*.8,o.post[1]*.8,o.post[2]*.8],.0)}}
  else limb(k,Array.from({length:low?3:8},(_,j,n=low?2:7)=>p(-.5+(top+.5)*j/n,1)),o.foot*1.12,o.foot*.90,low?6:o.kind==='split'?7:12,o.post,o.kind==='split'?.30:.10,L.boards)
 }
 // Paint is a film a hair's breadth over the wood. Its edge follows the brush: rows of their own length.
 const film=(x0:(y:number)=>number,x1:(y:number)=>number,y0:number,y1:number,z:number,t:C,rows:number,lay:(x:number,y:number,z:number)=>P,shade=1)=>{
  for(let j=0;j<rows;j++){const a=y0+(y1-y0)*j/rows,b=y0+(y1-y0)*(j+1)/rows,A=x0(a),B=x1(a),C_=x1(b),D=x0(b);if(B<=A&&C_<=D)continue
   k.tri(lay(A,a,z),lay(B,a,z),lay(C_,b,z),L.timber,t,[a+3,A+seed],[a+3,B+seed],[b+3,C_+seed],shade);k.tri(lay(A,a,z),lay(C_,b,z),lay(D,b,z),L.timber,t,[a+3,A+seed],[b+3,C_+seed],[b+3,D+seed],shade)}}
 // The arrow about the middle of the board: a shaft and a head, its lines drawn free.
 const brush=!o.paint,wob=(i:number,y:number)=>.011*Math.sin(y*23+i*2.1+seed)+.007*Math.sin(y*61+i),tail=-.86,neck=.17,tip=.86,thin=.140,wide=.40
 const left=(y:number)=>{const e=Math.abs(y)<=thin;return e?tail+(brush?.10*chance(Math.round(y*60),3):0)+wob(1,y):neck-(Math.abs(y)-thin)*.10+wob(2,y)},right=(y:number)=>tip-(tip-neck)*Math.min(1,Math.abs(y)/wide)+wob(3,y)*.5
 for(let i=0;i<o.planks;i++){
  const y=mid-H/2+o.high/2+i*(o.high+o.gap),e0=(q(20+i)-.5)*.07,e1=(q(30+i)-.5)*.07,turn=(q(40+i)-.5)*.011,z=.008+.010*q(50+i),x0=-W/2+e0,x1=W/2+e1,w=.034,v=.86+.24*q(60+i)
  const lay=(x:number,b:number,c:number):P=>at(x-turn*b,y+b+turn*x,c),wood:C=[o.wood[0]*v,o.wood[1]*v,o.wood[2]*v]
  k.beam(lay(x0,0,z),lay(x1,0,z),o.high-.004,L.boards,wood,w)
  const front=z+w/2+.006;let face=front
  if(o.paint){const g=.92+.14*q(70+i),t:C=[o.paint[0]*g,o.paint[1]*g,o.paint[2]*g],n=low?1:6,edge=(e:number)=>(b:number)=>e<0?x0+.018+.030*chance(i*7+Math.round((b+1)*40),1):x1-.018-.030*chance(i*7+Math.round((b+1)*40),2);film(edge(-1),edge(1),-o.high/2+.006,o.high/2-.006,front,t,n,lay);face+=.005}
  // What of the arrow falls on this plank, cut where shaft and head meet.
  const cuts=[y-mid-o.high/2+.004,y-mid+o.high/2-.004,...[-wide,-thin,thin,wide,0]].filter(a=>a>=y-mid-o.high/2+.003&&a<=y-mid+o.high/2-.003&&Math.abs(a)<=wide+1e-6).sort((a,b)=>a-b)
  for(let j=0;j+1<cuts.length;j++){const a=cuts[j],b=cuts[j+1];if(b-a<1e-4)continue;const e=1e-5,inside=Math.abs((a+b)/2)<=thin,l=(h:number)=>inside?left(Math.max(-thin+e,Math.min(thin-e,h))):left(Math.abs(h)<=thin?Math.sign(a+b)*(thin+e):h),L_=(c:number)=>l(c+y-mid),R=(c:number)=>right(c+y-mid)
   film(side>0?L_:c=>-R(c),side>0?R:c=>-L_(c),a-(y-mid),b-(y-mid),face,o.ink,low?1:Math.max(1,Math.round((b-a)/.035)),lay)}
  if(!low)for(const x of s)for(const b of [-.27,.27]){const c=lay(x+.02*Math.sin(i*3+b*9),b*o.high,face+.004),r=.011;for(let a=0;a<6;a++){const A=a/6*Math.PI*2,B=(a+1)/6*Math.PI*2;k.tri(c,[c[0]+r*Math.cos(A),c[1]+r*Math.sin(A),c[2]],[c[0]+r*Math.cos(B),c[1]+r*Math.sin(B),c[2]],L.plain,[.055,.036,.026])}}
 }
 const top=mid+H/2
 if(o.rail)k.beam(at(-W/2-.07,top+.035,.0),at(W/2+.07,top+.035,.0),.15,L.boards,o.post,.055)
 if(o.roof){const bark:C=[.17,.125,.085],X=W/2+.17,ridge=top+.33,eave=top+.13,t=.026
  for(const e of [-1,1]){const p=(x:number,u:number,d:number)=>at(x*X*e,ridge+(eave-ridge)*u-d,e*.32*u-.02);k.face(p(-1,1,0),p(1,1,0),p(1,0,0),p(-1,0,0),L.shingle,bark);k.face(p(1,1,t),p(-1,1,t),p(-1,0,t),p(1,0,t),L.boards,o.wood,.7);k.face(p(-1,1,t),p(1,1,t),p(1,1,0),p(-1,1,0),L.boards,o.wood,.9);for(const x of [-1,1])k.beam(p(x*.985,1,.028),p(x*.985,0,.028),.035,L.boards,o.wood,.055)
   for(const x of s)k.beam(at(x,eave-.10,-.05),at(x,eave+.03,e*.24-.02),.045,L.boards,o.post)}
  k.beam(at(-X-.03,ridge+.012,-.02),at(X+.03,ridge+.012,-.02),.10,L.boards,bark,.05)}
 // A lashing: five turns of cord round post and plank.
 if(o.cord&&!low)for(const x of s)for(const y of [mid-H*.36,mid+H*.36])for(let j=0;j<4;j++){const h=y+(j-1.5)*.021,z=.055,b=o.foot*1.2;limb(k,[[x-b,h-.01,-.10],[x-b*.9,h,z-.006],[x-b*.3,h+.004,z+.004],[x+b*.3,h+.006,z+.004],[x+b*.9,h+.008,z-.006],[x+b,h+.018,-.10]].map(p=>at(...p as P)),.0095,.0095,5,[.42,.35,.24],.05,L.plain)}
}

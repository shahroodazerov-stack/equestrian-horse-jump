// What stands on the sand of Shanghai among the fences, as at the show of May 2025: a dark saloon in a bed of red flowers with
// white troughs round it, and a clock on a blue pyramid. Neither carries a maker's name. Both stand where the photographs have
// them, or as near to it as the course of the day lets them.
import type {Course} from '../../content/courses'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {room} from './ring-plan'
import type {Stage} from './real/stage'
import {vehicles} from './real/vehicles'
import {boxes,middle,rim_} from './shanghai-bowl'
import type {Boards} from './shanghai-boards'
import {paint,settle} from './surfaces'

const {PI,sin,cos,hypot,sqrt}=Math
type Spot={x:number,z:number,yaw:number,r:number,h:number}
const wish=[{x:6,z:31,yaw:1.93,r:3.2,h:1.6},{x:-6.7,z:25.6,yaw:.22,r:1.5,h:3.1}] as const
const known=new WeakMap<Course,(Spot|undefined)[]>()
export function spots(c:Course){
 const was=known.get(c);if(was)return was
 const free=room(c),out:(Spot|undefined)[]=[]
 for(const w of wish){let at:Spot|undefined;for(let i=0;i<9000&&!at;i++){const r=.6*sqrt(i),a=i*2.39996,x=w.x+r*cos(a),z=w.z+r*sin(a);if(Math.abs(x)>25.5||z>44||z<-26||out.some(o=>o&&hypot(o.x-x,o.z-z)<9)||free.free({x,z,r:w.r,h:w.h})<.3)continue;at={...w,x,z}}out.push(at)}
 known.set(c,out);return out
}
// Half the length and the width of the bed, and the troughs along its sides: middle, half length, turned across or not.
const L=2.78,W=1.36,troughs:readonly (readonly [number,number,number,boolean])[]=[...[-1,1].flatMap(s=>[-1.85,0,1.85].map(u=>[u,s*W,.88,false] as const)),...[-1,1].flatMap(s=>[-.66,.66].map(v=>[s*L,v,.62,true] as const))]
const placed=(o:Spot,u:number,v:number):readonly [number,number]=>[o.x+u*cos(o.yaw)+v*sin(o.yaw),o.z-u*sin(o.yaw)+v*cos(o.yaw)]
// The flowers in the troughs and round the foot of the clock, for pots.ts: role, x, z, size.
export function bedding(c:Course){
 const [car,clock]=spots(c),out:(readonly ['low'|'filler'|'mass'|'shrub',number,number,number,number?,number?,number?,number?])[]=[]
 if(car)for(const [u,v,l,across] of troughs)for(let k=0,n=across?5:7;k<n;k++){const t=(k+.5)/n*2-1,a=across?u:u+t*l*.94,b=across?v+t*l*.94:v,s=sin(a*7.3+b*3.1);out.push([k%4===1&&s>.3?'filler':'low',...placed(car,a+.03*s,b-.03*s),1.12+.2*s] as const)}
 if(clock)for(let k=0;k<8;k++){const a=k*PI/4+.3,r=.98+.05*sin(k*5);out.push([k%2?'low':'filler',clock.x+r*cos(a),clock.z+r*sin(a),.80+.12*sin(k*3)] as const)}
 // The boxes on the rails of the guests' side: height and which way they lie.
 // Violet ones and white ones by turns.
 boxes(rim_(!!c.night||c.circuit?.hour==='evening')).forEach(([x,z,y,yaw],i)=>{out.push(['mass',x,z,.86+.14*sin(i*2.7),undefined,y+.10,yaw,(i>>1)%2] as const)})
 // Green in tubs beside the steps of the terraces.
 for(const [x,j] of [[.76,3],[.72,4],[-13.2,2],[-1.56,5],[17.75,4],[-17.7,5]] as const)out.push(['shrub',30.34+1.7*j+.75,middle+x,1.25+.2*sin(j*3.1),undefined,1.42+.93*j] as const)
 return out
}
const dial=(c:CanvasRenderingContext2D,w:number,h:number)=>{
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b2a55');g.addColorStop(1,'#16234a');c.fillStyle=g;c.fillRect(0,0,w,h)
 const x=w/2,y=h*.44,R=w*.43;c.fillStyle='#8f989f';c.beginPath();c.arc(x,y,R,0,2*PI);c.fill();c.fillStyle='#e9ebe8';c.beginPath();c.arc(x,y,R*.92,0,2*PI);c.fill()
 c.strokeStyle='#23304f';c.lineCap='butt';for(let i=0;i<60;i++){const a=i*PI/30,big=i%5===0;c.lineWidth=big?w*.016:w*.005;c.beginPath();c.moveTo(x+R*(big?.72:.84)*sin(a),y-R*(big?.72:.84)*cos(a));c.lineTo(x+R*.89*sin(a),y-R*.89*cos(a));c.stroke()}
 for(const [a,l,t] of [[(1+38/60)*PI/6,.50,.030],[38*PI/30,.78,.020]] as const){c.lineWidth=w*t;c.beginPath();c.moveTo(x-R*.12*sin(a),y+R*.12*cos(a));c.lineTo(x+R*l*sin(a),y-R*l*cos(a));c.stroke()}
 c.fillStyle='#23304f';c.beginPath();c.arc(x,y,R*.05,0,2*PI);c.fill();c.fillStyle='#dfe5ef';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${h*.055}px "Barlow Condensed",sans-serif`;c.fillText('SHANGHAI',x,h*.93)
}
const slope=(c:CanvasRenderingContext2D,w:number,h:number)=>{
 c.fillStyle='#1c2d5e';c.fillRect(0,0,w,h);c.strokeStyle='rgba(214,224,240,.75)';for(let i=0;i<5;i++){const y=h*(.90-i*.15);c.lineWidth=h*.022;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y-h*.05,w*.6,y+h*.045,w,y-h*.012);c.stroke()}
}
export function onSand(s:Stage,q:Boards){
 const [car,clock]=spots(s.c),{low}=s,b=new Body(),root=group(s.root),things:{x:number,z:number,r:number,h:number}[]=[];root.name='On the sand'
 if(car){
  const at=(u:number,y:number,v:number):P3=>{const [x,z]=placed(car,u,v);return [x,y,z]},white=paint('fibre',0xeeeeea),floor=paint('canvas',0x2a2c31)
  b.quad(floor,at(-L,.05,W),at(L,.05,W),at(L,.05,-W),at(-L,.05,-W))
  // White boards on edge, open at the top: the plants stand between them and hang over.
  for(const [u,v,l,across] of troughs){const e=l-.02;for(const o of [-.25,.25])b.bar(white,across?at(u+o,.09,v-e):at(u-e,.09,v+o),across?at(u+o,.09,v+e):at(u+e,.09,v+o),.03,.18);for(const o of [-e,e])b.bar(white,across?at(u-.25,.09,v+o):at(u+o,.09,v-.25),across?at(u+.25,.09,v+o):at(u+o,.09,v+.25),.03,.18)}
  vehicles(group(s.root),[{kind:'Saloon',x:car.x,y:.05,z:car.z,yaw:car.yaw+PI/2,paint:0x161a33,dust:0}],{low});things.push({x:car.x,z:car.z,r:3.1,h:1.6})
 }
 if(clock){
  const c=cos(clock.yaw),n=sin(clock.yaw),at=(u:number,y:number,v:number):P3=>[clock.x+u*c+v*n,y,clock.z-u*n+v*c],R=.74,y0=.12,y1=1.32,steel=paint('zinc',0x9aa2a8),navy=paint('steel',0x18254c),edge=paint('steel',0xe4e8ee)
  b.quad(navy,at(-R-.06,y0,R+.06),at(R+.06,y0,R+.06),at(R+.06,y0,-R-.06),at(-R-.06,y0,-R-.06));for(let i=0;i<4;i++){
   const a=i*PI/2,p=(u:number,v:number,y:number)=>at(u*cos(a)+v*sin(a),y,-u*sin(a)+v*cos(a)),t=.05;b.quad(navy,p(-R-.06,R+.06,.01),p(R+.06,R+.06,.01),p(R+.06,R+.06,y0),p(-R-.06,R+.06,y0))
   // A pyramid with its top cut off: the print runs across all four sides, a white edge between them.
   const face=q.one('slope',220,190,slope);q.print.quad(p(-R,R,y0),p(R,R,y0),p(t,t,y1),p(-t,t,y1),face);b.pipe(edge,[p(R,R,y0),p(t,t,y1)],.022,low?3:5)}
  b.pipe(steel,[at(0,y1-.02,0),at(0,1.72,0)],.045,low?5:9)
  const w=.48,h0=1.68,h1=2.98,d=.13,board=q.one('dial',250,340,dial)
  for(const e of [1,-1]){q.print.quad(at(-w*e,h0,(d+.004)*e),at(w*e,h0,(d+.004)*e),at(w*e,h1,(d+.004)*e),at(-w*e,h1,(d+.004)*e),board);b.quad(navy,at(w*e,h0,d*e),at(w*e,h0,-d*e),at(w*e,h1,-d*e),at(w*e,h1,d*e))}
  b.quad(navy,at(-w,h1,d),at(w,h1,d),at(w,h1,-d),at(-w,h1,-d));b.quad(navy,at(-w,h0,-d),at(w,h0,-d),at(w,h0,d),at(-w,h0,d));things.push({x:clock.x,z:clock.z,r:1.3,h:3})
 }
 b.into(root);settle(root);return things
}

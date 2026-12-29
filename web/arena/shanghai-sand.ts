// What stands on the sand of Shanghai among the fences, as at the show of May 2025: a dark saloon in a bed of red flowers with
// white troughs round it, and the clock of the show (shanghai-clock.ts). Neither carries a maker's name. Both stand where the photographs have
// them, or as near to it as the course of the day lets them.
import type {Course} from '../../content/courses'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {room} from './ring-plan'
import type {Stage} from './real/stage'
import {vehicles} from './real/vehicles'
import {boxes,middle,rim_} from './shanghai-bowl'
import {clock as clockwork,tall,troughs as foot} from './shanghai-clock'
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
 // White petunias from the white boards' load, close enough to hang over the rim.
 if(clock)for(const [u,v,l,across] of foot)for(let k=0;k<5;k++){const t=((k+.5)/2.5-1)*l*.88,s=sin(k*5.1+u*7+v*3),o=.05*sin(k*3.7+v*5);out.push(['low',...placed(clock,across?u+o:u+t,across?v+t:v+o),.84+.14*s,undefined,.17+.02*s,undefined,1] as const)}
 // The boxes on the rails of the guests' side: height and which way they lie.
 // Violet ones and white ones by turns.
 boxes(rim_(!!c.night||c.circuit?.hour==='evening')).forEach(([x,z,y,yaw],i)=>{out.push(['mass',x,z,.86+.14*sin(i*2.7),undefined,y+.10,yaw,(i>>1)%2] as const)})
 // Green in tubs beside the steps of the terraces.
 for(const [x,j] of [[.76,3],[.72,4],[-13.2,2],[-1.56,5],[17.75,4],[-17.7,5]] as const)out.push(['shrub',30.34+1.7*j+.75,middle+x,1.25+.2*sin(j*3.1),undefined,1.42+.93*j] as const)
 return out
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
 if(clock){clockwork(b,q,clock,low);things.push({x:clock.x,z:clock.z,r:1.4,h:tall})}
 b.into(root);settle(root);return things
}

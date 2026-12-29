// Who works in the lane behind the rail, along the two long sides. The same six people at
// the same six posts at every show of the year are furniture, so every place has its own
// table: how many pairs of the ring crew there are and where they wait, where the
// photographers have put themselves down (some come alone, some in a bunch, and at many
// places one side has none), and who has stopped for a word. All of it from the number of
// the stop, never from the ride.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {flank,floorAt,floorOf,inside,roomAt,type Floor} from '../../content/small'
import {stature} from './crowd-bodies'
import {atGate,ownersPlace} from './cast-gate'
import {closed,railSpot,shut} from './rail-room'
import type {Guest} from './crowd-parties'

const {abs,floor,min,sin,PI}=Math
type Spot={x:number,z:number}
// The rail stands a metre outside the ground that a horse can reach. The crew waits between the two. In a ring with a shape of
// its own the rail is somewhere else at every height of it, and nobody waits where it bends round to the ends.
const behind=(f:Floor,p:Spot)=>f.outline?-inside(f,p.x,p.z):abs(p.x)-f.half-1
// Where along the long side somebody may stand: the ends belong to the gate and to the corners.
const along=(f:Floor,off:number,t:number)=>off-f.north+(f.north+f.south-2*off)*t
const dice=(site:number,k:number)=>{let s=Math.imul(site+3,73856093)^Math.imul(k+7,19349663);return ()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return ((s^s>>>14)>>>0)/4294967296}}
// Two of the ring crew. `z` is where the first stands, `step` how far down the second, `turn`
// how far they face each other.
export type Post={x:number,z:number,step:number,turn:number}
export const crewWho=[27,28]
export const crewColour=(site?:number)=>stops[site??0].hall?0x161618:site===15?0x5d1f27:[6,18,28,29,30,31].includes(site??0)&&stops[site??0].crew?.top||stops[site??0].trim
// In a hall they are part of the picture for every camera, and wear one uniform: a cream vest over a dark
// red shirt. In a hall that is built as it is they wear black. Four figures play them (`JOBS` in tools/assets/people/crowd_near.py).
export const uniformed=(site?:number)=>['glass','hall'].includes(stops[site??0].scene)&&!stops[site??0].hall
export const uniform=(site:number|undefined,k:number)=>uniformed(site)?{figure:'job'+(4+k%4),cloth:site===8?0xb9bdc4:0xd2c7ab}:{figure:'standing'+crewWho[k%2],cloth:crewColour(site)}
// Their shirts were drawn in one red. The red goes, whatever its light was, and the colour of the
// place comes: no skin has that much more red than green.
export const crewShirt=`
vec3 crewShirt(vec3 c,vec3 own){float l=dot(c,vec3(.2126,.7152,.0722)),k=smoothstep(2.9,4.1,c.r/max(.002,c.g));return mix(c,own*min(1.9,l/.070),k);}
`
// They stand inside the rail, where they are at a fence in a few steps, and away from the way of the horse.
export function crewPosts(site:number,keep:readonly Spot[]=[],f=floorAt(site),way?:Course):Post[]{
 const r=dice(site,1),n=2+floor(r()*2.6),first=r()<.5?-1:1,out:Post[]=[],clear=(x:number,z:number)=>!way||way.route.every((p,i)=>{
  if(!i)return true;const a=way.route[i-1],dx=p[0]-a[0],dz=a[1]-p[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z+a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z+a[1]-t*dz)>2.2})
 for(let k=0;k<n;k++){
  // Two on one side and one on the other as often as two and two.
  const side=k===0?first:k===1?-first:r()<.5?first:-first,inner=-.52+.12*r(),step=.72+1.5*r(),turn=r()<.55?.5+.7*r():0
  let x:number|undefined,z=0;for(let t=0;t<40;t++){
   z=along(f,13,r())-step/2;const a=flank(f,side,z,inner),b=flank(f,side,z+step,inner)
   x=a===undefined||b===undefined?undefined:side*min(a*side,b*side);if(x===undefined||f.isles&&min(roomAt(f,x,z),roomAt(f,x,z+step))<.3){x=undefined;continue}
   if(clear(x,z)&&clear(x,z+step)&&!shut(site,side,z,z+step)&&out.every(o=>o.x*side<0||abs(o.z-z)>16)&&keep.every(o=>o.x*side<0||abs(o.z-z-step/2)>2.2+step/2))break}
  if(x!==undefined)out.push({x,z,step,turn})
 }
 return out
}
// Where the long lenses stand.
export function pressPlaces(site:number,f=floorAt(site)):Spot[]{
 const r=dice(site,2),posts=crewPosts(site,[],f),out:Spot[]=[],first=r()<.5?-1:1,groups=[1+floor(r()*2.7),floor(r()*2.7)]
 for(const [k,n] of groups.entries())for(let i=0;i<n;i++){
  const own=k?-first:first,side=closed(site,own)?-own:own,q=r(),many=q<.40?1:q<.70?2:q<.90?3:4
  let z=0,ok=false;for(let t=0;t<40&&!ok;t++){z=along(f,16,r());ok=railSpot(site,f,side,z,1.6)!==undefined&&railSpot(site,f,side,z+(many-1)*1.3,1.6)!==undefined&&posts.every(o=>o.x*side<0||z+many*1.5<o.z-.4||z>o.z+o.step+.4)&&out.every(o=>o.x*side<0||o.z+1.6<z||o.z>z+many*1.5+1.6)}
  if(!ok)continue
  for(let j=0;j<many;j++){const x=railSpot(site,f,side,z,1.24+.72*r());if(x!==undefined)out.push({x,z});z+=.98+.48*r()}
 }
 return out
}
// Whoever has stopped for a word: a steward with a guest, or two guests over a coffee. At
// a third of the places the lane is left to those who work there.
export function passing(c:Course|undefined,sold=1):Guest[]{
 if(!c?.circuit||c.mode!==0&&c.mode!==3)return []
 const site=c.circuit.site,f=floorOf(c),r=dice(site,3),out:Guest[]=[];if(r()<.34)return out
 const busy=[...crewPosts(site,[],f).flatMap(p=>[{x:p.x,z:p.z},{x:p.x,z:p.z+p.step}]),...pressPlaces(site,f),...starsAt(c)]
 for(let k=0,n=1+floor(r()*2.2*sold);k<n;k++){
  const side=r()<.5?-1:1;let z=0,ok=false;for(let t=0;t<30&&!ok;t++){z=along(f,11,r());ok=railSpot(site,f,side,z,1.5,.6,.34)!==undefined&&[...busy,...out].every(o=>o.x*side<0||abs(o.z-z)>2.4)}
  if(!ok)continue
  const x=railSpot(site,f,side,z,1.35+.3*r(),.6,.34);if(x===undefined)continue
  const a=r()*2*PI,steward=r()<.6,ring=-side*PI/2
  for(const e of [0,1]){
   const px=x+(e?1:-1)*.34*sin(a),pz=z+(e?1:-1)*.52,to=Math.atan2(x-px,z-pz)
   // They face each other and are half turned to the ring.
   const yaw=to+Math.atan2(sin(ring-to),Math.cos(ring-to))*.32,talks=steward&&!e
   out.push({x:px,y:0,z:pz,yaw,size:stature(r()),phase:r()*6.283,shade:.95,stand:true,who:talks?24+floor(r()*3):[6,7,9,10,12,17,18][floor(r()*7)],follow:talks?.5:.6,
    sheet:talks?'standing':'rail',cloth:talks?0xcfccc3:[0x3a4a5c,0x6b5a45,0x7d3b36,0x4d5a44,0xb9ae98,0x2c3138][floor(r()*6)],mirror:false,tilt:0,packed:.1,sky:1})
  }
 }
 return out
}
// The people of the story who stand at a rail down the side.
export function starsAt(c:Course,things:readonly {x:number,z:number,r:number}[]=[]):Spot[]{
 if(!c.g.length||!c.spawn)return []
 const own=ownersPlace(c,things);return [...atGate(c,things).filter(p=>p.z<58&&behind(floorOf(c),p)>0),...own?[own]:[]].map(({x,z})=>({x,z}))
}
export const inLane=(p:Spot,f=floorAt())=>{const d=behind(f,p);return d>.2&&d<3}
// The way of who rides in: from the gate as far back as a round of a great class begins (web/show/ride-in.ts). Whoever waits there waits beside it.
export const inWay=(p:Spot,f:ReturnType<typeof floorAt>)=>!!f.outline&&Math.abs(p.x-f.gate)<1.4&&p.z>60.6&&p.z<97

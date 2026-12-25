// Who works in the lane behind the rail, along the two long sides. The same six people at
// the same six posts at every show of the year are furniture, so every place has its own
// table: how many pairs of the ring crew there are and where they wait, where the
// photographers have put themselves down (some come alone, some in a bunch, and at many
// places one side has none), and who has stopped for a word. All of it from the number of
// the stop, never from the ride.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {floorAt,floorOf,type Floor} from '../../content/small'
import {atGate,ownersPlace} from './cast-gate'
import type {Guest} from './crowd-parties'

const {abs,floor,sin,sign,PI}=Math
type Spot={x:number,z:number}
const dice=(site:number,k:number)=>{let s=Math.imul(site+3,73856093)^Math.imul(k+7,19349663);return ()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return ((s^s>>>14)>>>0)/4294967296}}
// A place along the side, so far from its two ends.
const along=(f:Floor,off:number,t:number)=>off-f.north+(f.north+f.south-2*off)*t
// Two of the ring crew. `z` is where the first stands, `step` how far down the second, `turn`
// how far they face each other.
export type Post={x:number,z:number,step:number,turn:number}
export const crewWho=[27,28]
export const crewColour=(site?:number)=>stops[site??0].trim
// Their shirts were drawn in one red. The red goes, whatever its light was, and the colour of the
// place comes: no skin has that much more red than green.
export const crewShirt=`
vec3 crewShirt(vec3 c,vec3 own){float l=dot(c,vec3(.2126,.7152,.0722)),k=smoothstep(2.9,4.1,c.r/max(.002,c.g));return mix(c,own*min(1.9,l/.070),k);}
`
export function crewPosts(site:number,keep:readonly Spot[]=[],f=floorAt(site)):Post[]{
 const r=dice(site,1),n=2+floor(r()*2.6),first=r()<.5?-1:1,out:Post[]=[]
 for(let k=0;k<n;k++){
  // Two on one side and one on the other as often as two and two.
  const side=k===0?first:k===1?-first:r()<.5?first:-first,x=side*(f.half+2.05+.5*r()),step=.72+1.5*r(),turn=r()<.55?.5+.7*r():0
  let z=0;for(let t=0;t<40;t++){z=along(f,13,r())-step/2;if(out.every(o=>o.x*x<0||abs(o.z-z)>16)&&keep.every(o=>o.x*x<0||abs(o.z-z-step/2)>2.2+step/2))break}
  out.push({x,z,step,turn})
 }
 return out
}
// Where the long lenses stand.
export function pressPlaces(site:number,f=floorAt(site)):Spot[]{
 const r=dice(site,2),posts=crewPosts(site,[],f),out:Spot[]=[],first=r()<.5?-1:1,groups=[1+floor(r()*2.7),floor(r()*2.7)]
 for(const [k,n] of groups.entries())for(let i=0;i<n;i++){
  const side=k?-first:first,q=r(),many=q<.40?1:q<.70?2:q<.90?3:4
  let z=0,ok=false;for(let t=0;t<40&&!ok;t++){z=along(f,16,r());ok=posts.every(o=>o.x*side<0||z+many*1.5<o.z-.9||z>o.z+o.step+.9)&&out.every(o=>o.x*side<0||o.z+1.6<z||o.z>z+many*1.5+1.6)}
  if(!ok)continue
  for(let j=0;j<many;j++){out.push({x:side*(f.half+2.24+.72*r()),z});z+=.98+.48*r()}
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
  const side=r()<.5?-1:1;let z=0,ok=false;for(let t=0;t<30&&!ok;t++){z=along(f,11,r());ok=[...busy,...out].every(o=>o.x*side<0||abs(o.z-z)>2.4)}
  if(!ok)continue
  const x=side*(f.half+2.35+.3*r()),a=r()*2*PI,steward=r()<.6,ring=-side*PI/2
  for(const e of [0,1]){
   const px=x+(e?1:-1)*.34*sin(a),pz=z+(e?1:-1)*.52,to=Math.atan2(x-px,z-pz)
   // They face each other and are half turned to the ring.
   const yaw=to+Math.atan2(sin(ring-to),Math.cos(ring-to))*.32,talks=steward&&!e
   out.push({x:px,y:0,z:pz,yaw,size:.95+.1*r(),phase:r()*6.283,shade:.95,stand:true,who:talks?24+floor(r()*3):[6,7,9,10,12,17,18][floor(r()*7)],follow:talks?.5:.6,
    sheet:talks?'standing':'rail',cloth:talks?0xcfccc3:[0x3a4a5c,0x6b5a45,0x7d3b36,0x4d5a44,0xb9ae98,0x2c3138][floor(r()*6)],mirror:false,tilt:0,packed:.1,sky:1})
  }
 }
 return out
}
// The people of the story who stand at a rail down the side.
export function starsAt(c:Course,things:readonly {x:number,z:number,r:number}[]=[]):Spot[]{
 if(!c.g.length||!c.spawn)return []
 const own=ownersPlace(c,things);return [...atGate(c,things).filter(p=>abs(p.x)>floorOf(c).half+1),...own?[own]:[]].map(({x,z})=>({x,z}))
}
export const inLane=(p:Spot,f=floorAt())=>abs(p.x)>f.half+1.2&&abs(p.x)<f.half+4&&sign(p.x)!==0

// Beds that lie in a real ring between its fences, as the gardeners of the show set them out: never two alike, never
// in a row, where no line and no turn of the day's course goes. What grows in them is what stands at the fences too.
// They cost no draw of their own: the plants go into the same two meshes (arena/fence-plants.ts).
import type {Course,Gate} from '../../../content/courses'
import {floorOf,inside} from '../../../content/small'
import {rand} from '../../mesh'
import {half,reach,type Foot,type Plant,type Role} from '../fence-feet'
import {room,type Disc} from '../ring-plan'
import {realCourse} from './stage'

const {abs,cos,hypot,max,min,PI,sin,sqrt}=Math
// Half its length and half its depth in metres, and what it is made of from the middle outwards.
type Bed={l:number,d:number,heart:readonly Role[],rim:readonly Role[],flag?:boolean}
const fern:readonly Role[]=['filler','filler','filler','stems','filler','filler','low']
const beds:Partial<Record<number,{many:number,list:readonly Bed[]}>>={
 // Versailles, 2024: hills of bright fern with the lime-white heads of hydrangeas on top, a ball of box here and there, one
 // colour in each; and three beds of geraniums in red and white with green behind them.
 11:{many:15,list:[
  {l:2.5,d:1.15,heart:['bush','shrub','bush'],rim:fern},{l:1.5,d:1.0,heart:['tall','shrub'],rim:fern},{l:2.5,d:1.35,heart:['bush','ball','shrub'],rim:fern,flag:true},{l:2.0,d:1.0,heart:['shrub','bush'],rim:fern},
  {l:3.0,d:1.35,heart:['bush','tall','shrub','bush'],rim:fern},{l:1.5,d:.95,heart:['ball','stems'],rim:fern},{l:1.3,d:1.1,heart:['ball','tall','shrub'],rim:fern},{l:2.2,d:.95,heart:['shrub','ball','bush'],rim:fern}]},
 // Chantilly: white tubs pushed together to a clump, a young tree in the middle, geraniums round it.
 12:{many:7,list:[
  {l:1.7,d:1.15,heart:['tall','shrub','stems','tall'],rim:['shrub','ball','stems','shrub']},{l:1.2,d:.9,heart:['shrub','ball'],rim:['stems','shrub','ball']},
  {l:2.3,d:1.1,heart:['tall','ball','shrub','stems'],rim:['stems','shrub','stems','ball']},{l:1.4,d:1.0,heart:['tall','stems'],rim:['shrub','shrub','ball']}]}
}
export type Island={x:number,z:number,ry:number,bed:Bed,foot:Foot}
const known=new WeakMap<Course,readonly Island[]>()
const smooth=(v:number)=>v*v*(3-2*v)
export function islandsOf(c:Course):readonly Island[]{
 const was=known.get(c);if(was)return was
 const own=c.circuit&&realCourse(c)?beds[c.circuit.site]:undefined,out:Island[]=[];known.set(c,out);if(!own)return out
 const at=room(c),floor=floorOf(c),r=rand(c.id.split('').reduce((a,q)=>a*31+q.charCodeAt(0)|0,7)>>>1)
 for(let n=0;n<own.many;n++){
  const bed=own.list[n%own.list.length],items:Disc[]=[-1,0,1].map(s=>({x:s*(bed.l-bed.d),z:0,r:bed.d+.15,h:.6}));let best=-1e9,spot:{x:number,z:number,ry:number}|undefined
  for(let k=0;k<420;k++){
   const x=(2*r()-1)*(floor.half-3),z=-floor.north+3+(floor.north+floor.south-6)*r(),ry=PI*r();if(at.free({x,z,r:bed.d,h:.6})<.15)continue
   const a=cos(ry),b=sin(ry);if(items.some(d=>at.free({x:x+d.x*a,z:z-d.x*b,r:d.r,h:.6})<.1||inside(floor,x+d.x*a,z-d.x*b)<d.r+1.6))continue
   let gap=22;for(const o of out)gap=min(gap,hypot(o.x-x,o.z-z)-o.bed.l-bed.l);if(gap<3.5)continue
   const s=gap*.6+5*r();if(s>best){best=s;spot={x,z,ry}}
  }
  if(!spot)continue
  const {x,z,ry}=spot,a=cos(ry),b=sin(ry),v=-z,g={p:[x,v],d:[-sin(ry),cos(ry)],w:0,l:0,k:0,num:0,part:0} as unknown as Gate,plants:Plant[]=[],wave=r()*6
  // From the middle outwards: whatever comes later fills what is still bare.
  const put=(role:Role,u:number,w:number,size:number,along=false)=>{
   const R=reach[role]*size*.62,H=half[role]*size*.8;if(plants.some(p=>hypot(p.out-u,p.z-w)<(reach[p.role]*p.size*.62+R)+.25*(H+half[p.role]*p.size)))return false
   plants.push({g,side:1,role,x:x+u*a+w*b,v:-(z-u*b+w*a),yaw:H?ry+(r()-.5)*(along?.24:.7):r()*6.283,size,tone:r(),out:u,z:w});return true
  }
  // Its edge is no ellipse: it bulges and draws in.
  const edge=(t:number)=>.86+.16*sin(2*t+wave)+.08*sin(5*t+2*wave)
  bed.heart.forEach((role,i)=>{const t=(i+.5)/bed.heart.length*2-1;for(let q=0;q<6;q++)if(put(role,(t*.62+(r()-.5)*.3)*bed.l,(r()-.5)*.55*bed.d,1.02+.34*r()))break})
  for(let i=0,left=Math.round(PI*bed.l*bed.d*5.2);i<left;i++){
   const t=6.283*r(),q=sqrt(.12+.88*r()),e=edge(t),u=bed.l*q*e*cos(t),w=bed.d*q*e*sin(t),role=bed.flag?w>.05*bed.d?'spill':w>-.42*bed.d?'mass':'filler':bed.rim[Math.floor(r()*bed.rim.length)]
   put(q>.8&&role==='stems'?'filler':role,u,w,(role==='low'?1:1.04)+.26*r()*smooth(1-q*.6),bed.flag&&role!=='filler')
  }
  out.push({x,z,ry,bed,foot:{g,side:1,x,v,plants}})
 }
 return out
}
// The ground they cover, for whoever walks there.
export const islandDiscs=(c:Course)=>islandsOf(c).flatMap(o=>[-1,0,1].map(s=>{const u=s*max(0,o.bed.l-o.bed.d);return {x:o.x+u*cos(o.ry),z:o.z-u*sin(o.ry),r:min(o.bed.d,abs(o.bed.l))}}))

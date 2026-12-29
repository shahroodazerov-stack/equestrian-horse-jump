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
type Bed={l:number,d:number,heart:readonly Role[],rim:readonly Role[],flag?:boolean,
 // A pool in a blue skin, half as long and half as wide as this, with everything the florists had on the lorry pushed together round it, and
 // the first of the extra loads of the nursery (see `lorry` in fence-plants.ts). `near`: where it lies in the photographs, if the course leaves it free.
 pool?:{l:number,d:number,from:number,near:readonly [x:number,z:number]}}
const fern:readonly Role[]=['filler','filler','filler','stems','filler','filler','low']
const beds:Partial<Record<number,{many:number,list:readonly Bed[]}>>={
 // Versailles, 2024: hills of bright fern with the lime-white heads of hydrangeas on top, a ball of box here and there, one
 // colour in each; and three beds of geraniums in red and white with green behind them.
 11:{many:15,list:[
  {l:1.6,d:.85,heart:['bush','shrub'],rim:fern},{l:1.2,d:.8,heart:['tall','shrub'],rim:fern},{l:2.3,d:1.35,heart:['bush','ball','shrub'],rim:fern,flag:true},{l:1.5,d:.8,heart:['shrub','stems'],rim:fern},
  {l:2.1,d:1.0,heart:['bush','tall','shrub'],rim:fern},{l:1.2,d:.75,heart:['ball','stems'],rim:fern},{l:1.3,d:.9,heart:['tall','bush'],rim:fern},{l:1.8,d:.8,heart:['shrub','ball','bush'],rim:fern}]},
 // Chantilly: white tubs pushed together to a clump, a young tree in the middle, geraniums round it.
 12:{many:8,list:[
  // The pool that has lain on this lawn every year: seen from the stand of 2023 it is a hedge of flowers nine metres long, and from above blue.
  {l:4.6,d:2.25,heart:[],rim:[],pool:{l:3.35,d:1.12,from:3,near:[-27,-38]}},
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
   const s=gap*.6+5*r()+(bed.pool?4*abs(b)-.35*hypot(x-bed.pool.near[0],z-bed.pool.near[1]):0);if(s>best){best=s;spot={x,z,ry}}
  }
  if(!spot)continue
  const {x,z,ry}=spot,a=cos(ry),b=sin(ry),v=-z,g={p:[x,v],d:[-sin(ry),cos(ry)],w:0,l:0,k:0,num:0,part:0} as unknown as Gate,plants:Plant[]=[],wave=r()*6
  // From the middle outwards: whatever comes later fills what is still bare.
  const put=(role:Role,u:number,w:number,size:number,along=false,load?:number)=>{
   const R=reach[role]*size*.62,H=half[role]*size*.8;if(plants.some(p=>hypot(p.out-u,p.z-w)<((reach[p.role]*p.size*.62+R)+.25*(H+half[p.role]*p.size))*(bed.pool?.76:1)))return false
   plants.push({g,side:1,role,x:x+u*a+w*b,v:-(z-u*b+w*a),yaw:H?ry+(r()-.5)*(along?.24:.7):r()*6.283,size,tone:r(),out:u,z:w,...load===undefined?{}:{load}});return true
  }
  // Its edge is no ellipse: it bulges and draws in.
  const edge=(t:number)=>.86+.16*sin(2*t+wave)+.08*sin(5*t+2*wave)
  if(bed.pool){
   // Four or five of a kind stand together, high ones at the water, what hangs or lies outside; at one end it is a man's chest high, at the other one sees the blue.
   const kinds:readonly (readonly [inner:Role,outer:Role,load:number])[]=[['shrub','spill',0],['bush','filler',1],['stems','low',0],['tall','filler',1],['shrub','stems',2],['bush','low',2],['mass','filler',0],['shrub','low',1],['tall','spill',2],['stems','filler',2]],{l:L,d:D,from}=bed.pool
   const n=11,cuts=Array.from({length:n},(_,i)=>(i+.8*(r()-.5))/n),start=Math.floor(r()*kinds.length)
   for(const row of [0,1,2])for(let i=0,m=[52,56,44][row];i<m;i++){
    const t=(i+.6*r())/m,k=cuts.filter(q=>q<=t).length,[inner,outer,load]=kinds[(start+k*3)%kinds.length],T_=t*2*PI
    // Round the corners of the pool, not on an ellipse: a box with its corners taken off.
    const cu=Math.sign(cos(T_))*abs(cos(T_))**.62,cw=Math.sign(sin(T_))*abs(sin(T_))**.62,f=[.10,.50,.86][row]+.16*(r()-.5)
    if(row===0&&r()<.16)continue
    put(row===0?inner:row===1?(r()<.45?inner==='tall'?'shrub':inner:outer):r()<.5?outer:'filler',(L+f*(bed.l-L))*cu,(D+f*(bed.d-D))*cw,([1.42,1.20,1.04][row])*(.9+.24*r()),true,from+load)
   }
  }
  bed.heart.forEach((role,i)=>{const t=(i+.5)/bed.heart.length*2-1;for(let q=0;q<6;q++)if(put(role,(t*.62+(r()-.5)*.3)*bed.l,(r()-.5)*.55*bed.d,1.02+.34*r()))break})
  for(let i=0,left=bed.pool?0:Math.round(PI*bed.l*bed.d*5.2);i<left;i++){
   const t=6.283*r(),q=sqrt(.12+.88*r()),e=edge(t),u=bed.l*q*e*cos(t),w=bed.d*q*e*sin(t),role=bed.flag?w>.05*bed.d?'spill':w>-.42*bed.d?'mass':'filler':bed.rim[Math.floor(r()*bed.rim.length)]
   put(q>.8&&role==='stems'&&bed.rim===fern?'filler':role,u,w,(role==='low'?1:1.04)+.26*r()*smooth(1-q*.6),bed.flag&&role!=='filler')
  }
  out.push({x,z,ry,bed,foot:{g,side:1,x,v,plants}})
 }
 return out
}
// The ground they cover, for whoever walks there.
export const islandDiscs=(c:Course)=>islandsOf(c).flatMap(o=>[-1,0,1].map(s=>{const u=s*max(0,o.bed.l-o.bed.d);return {x:o.x+u*cos(o.ry),z:o.z-u*sin(o.ry),r:min(o.bed.d,abs(o.bed.l))}}))

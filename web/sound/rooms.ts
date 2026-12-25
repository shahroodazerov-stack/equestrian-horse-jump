// What stands close beside the way across the country, for the ear. In a wood the wind stays outside and the hooves
// come back from the trunks, in a sunken lane they come back from both banks at once, and a single tree or a wall goes by
// with a short breath of its own: at a gallop that is how one hears how fast he goes. The countryside keeps the list
// of these places (web/nature/rooms.ts). Here are plain numbers, nature.ts and audio.ts play them.
import type {Course} from '../../content/courses'

// The part of a room of web/nature/rooms.ts that can be heard.
export type Place={kind:'wood'|'hollow'|'screen'|'open',from:number,to:number,sides?:readonly (-1|1)[],near?:number
 lone?:readonly (readonly [m:number,off:number,name:string,h:number,wide:number])[]
 line?:readonly (readonly [what:string,side:-1|0|1,off:number,from?:number,to?:number])[]
 creek?:{side:-1|1,wide:number,stones:number,steps?:number}}
// How far he is inside, 0 to 1, how much comes back from the left and from the right, and from how far away.
// `water` is a stream beside the way as a share of the river itself, `bank` the side on which it runs.
export type Close={wood:number,lane:number,left:number,right:number,off:number,water:number,bank:number}
export const free:Close={wood:0,lane:0,left:0,right:0,off:9,water:0,bank:0}
const smooth=(a:number,b:number,v:number)=>{const x=Math.max(0,Math.min(1,(v-a)/(b-a)));return x*x*(3-2*x)}
// The mouth of a wood is a few strides deep.
const inside=(p:{from:number,to:number},m:number,edge:number)=>smooth(p.from-edge*.4,p.from+edge,m)*(1-smooth(p.to-edge,p.to+edge*.4,m))
// What runs along beside the way and is dense enough to send something back.
const solid:Record<string,number>={dry:.75,hedge:.32,bamboo:.3}
export function closeOf(places:readonly Place[],m:number):Close{
 let wood=0,lane=0,left=0,right=0,off=9,water=0,bank=0
 for(const p of places){
  if(m<p.from-14||m>p.to+14)continue
  const near=p.near??9,sides=p.sides??[-1,1]
  const add=(side:number,v:number,at:number)=>{if(v<=0)return;if(side<=0)left=Math.max(left,v);if(side>=0)right=Math.max(right,v);if(v>.2)off=Math.min(off,at)}
  if(p.kind!=='open'){
   const v=inside(p,m,p.kind==='hollow'?9:14)
   if(p.kind==='wood')wood=Math.max(wood,v);if(p.kind==='hollow')lane=Math.max(lane,v)
   for(const s of sides)add(s,v*(p.kind==='hollow'?1:p.kind==='wood'?.7:.45),near)
  }
  // Water that falls over steps is loud for its size, water that runs round stones murmurs, and a creek at low tide is still.
  if(p.creek){const {side,wide,stones,steps}=p.creek,v=(steps?.2*wide:Math.min(.2,.012*stones))*inside(p,m,14);if(v>water){water=v;bank=side}}
  // A trunk is beside him for three strides.
  for(const [at,side] of p.lone??[])add(Math.sign(side),.6*(1-smooth(1.5,6,Math.abs(m-at))),Math.abs(side))
  for(const [what,side,at,from=p.from,to=p.to] of p.line??[]){const v=solid[what];if(v)add(side,v*inside({from,to},m,3),at)}
 }
 return {wood,lane,left,right,off,water,bank}
}
// What the wind loses in there, in decibels: a wood holds back the wind of the day, a lane that of the pace as well.
export const shelter=(q:Close)=>-7*q.wood-8*q.lane
// Leaves are above and beside him instead of far away.
export const leafy=(q:Close)=>7*q.wood+1.5*q.lane
// The breath of one thing that goes by, as a share of the wind of his pace.
export const brush=(q:Close,speed:number)=>Math.max(0,Math.max(q.left,q.right)-.7*Math.max(q.wood,q.lane))*Math.min(1,speed/13)**2

// How many metres of the course he has behind him. A fence he goes back to changes nothing, a jump in time is looked for anew.
export class Along{
 private course?:Course
 private metres=new Float32Array(0)
 private k=0
 at(c:Course,x:number,v:number){
  const R=c.route
  if(this.course!==c){this.course=c;this.k=0;const m=this.metres=new Float32Array(R.length);for(let i=1;i<R.length;i++)m[i]=m[i-1]+Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1])}
  const look=(a:number,b:number)=>{let d=1e9;for(let i=Math.max(0,a);i<Math.min(R.length,b);i++){const e=(R[i][0]-x)**2+(R[i][1]-v)**2;if(e<d){d=e;this.k=i}}return d}
  if(look(this.k-40,this.k+60)>900)look(0,R.length)
  return this.metres[this.k]
 }
}

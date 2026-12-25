// The film of a stored ride: one pass from the first tick to the last, with the
// moments of the reader and the way of the body and of each hoof. Everything a
// replay draws, cuts and says is measured on it. The run that is being shown is
// never touched, and nothing here writes to the ride.
import type {Course} from '../../../content/courses'
import {Happens as H} from '../../../content/ride-events'
import {empty,type RideEvent} from '../../sim'
import {Reader,type Jump,type Moment} from '../moments'
// A point of the picture: to the right, up, and towards the viewer, as in the scene.
export type At=[number,number,number]
// The middle of the body stands this high over the ground in canter.
const core=1.24,wide=17
export type Touch={tick:number,limb:number,plane:number,depth:number,down:boolean}
// One effort: a jump, or a fence at which the horse stopped. `down` is the first
// forefoot on the ground behind it, or the moment it stands.
export type Effort={gate:number,lift:number,down:number,jump?:Jump,stop?:Moment,touches:Touch[],print?:At}
type Rideable={finished:boolean,s:Float32Array,course:Course,step:(cmd:never,cb:(e:RideEvent)=>void)=>void,rec:{ticks:number,events?:readonly RideEvent[]}}
export class Stock{
 readonly reader:Reader
 readonly efforts:Effort[]=[]
 // The last tick there is a picture of.
 ticks=0
 private k:Float32Array
 private now?:Effort
 // With `live` the film is not made of a stored ride. It grows with the one that is being
 // ridden, and whoever has it tells it every event and every tick.
 constructor(run:Rideable,readonly course=run.course,live=false){
  const n=run.rec.ticks;this.reader=new Reader(run.course);this.k=new Float32Array((live?Math.ceil(course.limit||90)*150:n+1)*wide)
  this.put(run.s)
  while(!live&&!run.finished&&run.s[0]<n){
   const at=run.s[0]
   run.step(empty() as never,e=>this.event(e,run))
   if(run.s[0]===at){this.reader.step(run.s);break}
   this.step(run.s)
  }
 }
 private put(s:Float32Array){
  const o=s[0]*wide,a=Math.sin(s[3]),b=Math.cos(s[3])
  if(o+wide>this.k.length){const all=new Float32Array(this.k.length*2);all.set(this.k);this.k=all}
  const k=this.k;this.ticks=s[0]
  k[o]=s[1];k[o+1]=s[33]+core+s[17];k[o+2]=-s[2];k[o+3]=s[3];k[o+16]=s[24]
  for(let j=0;j<4;j++){const f=48+j*4,q=o+4+j*3;k[q]=s[1]+s[f]*a+s[f+2]*b;k[q+1]=s[33]+s[f+1];k[q+2]=-(s[2]+s[f]*b-s[f+2]*a)}
 }
 step(s:Float32Array){this.reader.step(s);this.put(s)}
 event(e:RideEvent,run:Rideable){
  const s=run.s,r=this.reader,now=this.now;r.event(e,s)
  if(e.type===H.TakeOff){
   this.efforts.push(this.now={gate:e.index,lift:s[0],down:s[0]+110,jump:r.jumps.at(-1),touches:[]})
   // The hind feet that still push are where the horse took off.
   const feet=[0,2].filter(j=>s[15]&1<<j).map(j=>this.of(s,j))
   if(feet.length)this.now.print=[0,1,2].map(i=>feet.reduce((q,f)=>q+f[i],0)/feet.length) as At
  }
  else if(e.type===H.Rattle&&now)now.touches.push({tick:s[0],limb:e.limb,plane:e.plane,depth:e.value,down:s[64+e.index]===(e.plane?e.tick:-e.tick)})
  else if(e.type===H.Rail){
   // From version 26 on a touch does not know yet what becomes of the pole.
   const hit=this.efforts.filter(q=>q.gate===e.index&&!q.stop).at(-1)?.touches??[]
   if(!hit.some(t=>t.down)){const t=hit.filter(t=>t.limb===e.limb).at(-1)??hit.at(-1);if(t)t.down=true}
  }
  else if(e.type===H.Landing&&now)now.down=s[0]
  else if(e.type===H.Refusal){
   // Why it stopped was noted in the live ride and is kept with it.
   const why=run.rec.events?.find(q=>q.type===e.type&&q.tick===s[0])?.decision
   this.now=undefined;this.efforts.push({gate:e.index,lift:s[0],down:s[0],stop:{...r.moments.at(-1)!,...(why?{why}:{})},touches:[]})
  }
 }
 private of(s:Float32Array,j:number):At{
  const f=48+j*4,a=Math.sin(s[3]),b=Math.cos(s[3])
  return [s[1]+s[f]*a+s[f+2]*b,s[33],-(s[2]+s[f]*b-s[f+2]*a)]
 }
 private get(tick:number,o:number):At{
  // Between two ticks lies the straight way from one to the other.
  const t=Math.max(0,Math.min(this.ticks,tick)),i=Math.floor(t)*wide+o,u=t%1,k=this.k,n=u?i+wide:i
  return [k[i]+(k[n]-k[i])*u,k[i+1]+(k[n+1]-k[i+1])*u,k[i+2]+(k[n+2]-k[i+2])*u]
 }
 body(tick:number){return this.get(tick,0)}
 hoof(tick:number,limb:number){return this.get(tick,4+limb*3)}
 // The fence that the ride asks for in that tick, by its place in the course.
 next(tick:number){return this.k[Math.floor(Math.max(0,Math.min(this.ticks,tick)))*wide+16]}
 yaw(tick:number){return this.k[Math.floor(Math.max(0,Math.min(this.ticks,tick)))*wide+3]}
}

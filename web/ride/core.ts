// The riding simulation from version 22 on, wrapped for the page and for the
// scripts. sim/ride34.cpp is the ride itself, sim/tuning.h its numbers.
// Version 22 is finished and lies in sim/old.
import {hash,type Controls,type RideEvent} from '../sim'
import {fordsOf,type Course} from '../../content/courses'
import {inWater} from '../../content/country'
import {bed} from '../../content/going'
import {boxed,floorOf,rimOf} from '../../content/small'
import {calls,causes,stateSize,type Jump} from '../../content/ride-events'
import {floorsOf,gatesOf,gateWords} from '../physics/over'
import {neutral,type Traits,type Training} from '../../content/horse'

// The first version that this wrapper rides. The module says itself which one it is.
export const coreVersion=22
export const realAids=25 // leg, two reins and weight are in the player's hands
export const ownBody=26  // and push on a horse of 590 kg, sim/world/horse.h: two legs, and reins and seat set while riding
export const solidGround=30 // and a fence whose casks, boxes, crossed poles and ground lines stop a hoof
// 0 to 1: hold of the ground, and how deep it is, the same all the way round.
// With `wet` (0 dry, 1 can take no more) or `passes` (horses that went round
// before) every hoof meets the ground of its own place, see content/going.ts, and
// grip and deep do not count.
export type Ground={grip:number,deep:number,wet?:number,passes?:number}
export const surfaces=['turf','track','sand','fibre','strand','gravel','water','mud'] as const
// What the simulation reads of a horse. A Mount fits, and a script may leave out
// what work has taught him.
export type Ridden=Traits&{trust:number}&Partial<Training>
// What stands in the ring beside the fences, from version 24 on: across, up the
// ring and the reach in metres. The horse goes round it.
export type Things=[number,number,number][]
// What the rider has chosen before he mounts, from version 26 on: the bit from -1 mild to 1
// sharp, the leathers from -1 long to 1 short, spurs and studs from 0 to 2.
export type Tack={bit:number,leathers:number,spurs:number,studs:number}
export const plainTack:Tack={bit:0,leathers:0,spurs:0,studs:1}
export type Setup={traits?:Ridden,fatigue?:number,start?:number,ground?:Ground,seed?:number,things?:Things,tack?:Tack,built?:number[][],floor?:number[][],nature?:number,taught?:number[],known?:number[]}
export type Knob={name:string,unit:string,feel:string,value:number}
// Values that only the scripts need, behind those of events.ts.
export const Dev={
 Spot:144,  // metres from the front rail to the best spot, measured at the middle of the body
 Off:145,   // how far from it he left the ground
 Can:146,   // speed upwards he could give at the last take-off
 Need:147,  // and what he thought he needed
 Will:148,Doubt:149,
 Under:150, // what the aid was worth
 Push:151,  // seconds on the hind feet
 Surface:152,Depth:153, // of the last hoof, an index of surfaces. -1 where one ground goes for the whole round
 Slid:154,Slider:155 // while a hoof slips: metres it has slid over the ground so far, and which one (0 to 3). -1 when none does
} as const

// The water behind a fence in the country: its number, and where it begins and
// ends in metres after the fence.
function pools(c:Course){
 if(c.mode!==2)return []
 return fordsOf(c).slice(0,2).flatMap(num=>{
  const g=c.g.find(g=>g.num===num&&g.k&&!g.alt)
  if(!g)return [0,0,0]
  if(!c.land)return [num,0,14]
  const wet=Array.from({length:60},(_,k)=>k*.5-2).filter(d=>inWater(c,g.p[0]+d*g.d[0],g.p[1]+d*g.d[1]))
  return wet.length?[num,wet[0],wet[wet.length-1]]:[0,0,0]
 })
}
// The simulation knows eight things about a horse. What work has taught him
// lifts or lowers the ones it shows in: a strong horse pushes harder and lasts
// longer, a schooled one keeps his head and minds his legs.
const share=(n:number)=>Math.min(1,Math.max(0,n/100))
export function felt(h:Ridden){
 const over=(k:keyof Training)=>(h[k]??50)-50,strong=over('strength'),supple=over('suppleness'),kind=over('rideability'),taught=over('technique')
 return [h.power+.24*strong,h.scope+.12*taught+.12*supple,h.care+.16*taught,h.courage,h.temper-.2*kind,h.stamina+.24*strong,h.stride+.1*supple,h.trust+.12*kind].map(share)
}
const wordsPerEvent=12
const reader=new TextDecoder()
// Where start and finish of a ride lie that has none, metres away from every ring.
export const nowhere=900
export class Core{
 version:number
 state:Float32Array
 knobs:Knob[]
 private words:number // of a report
 private mark:number  // of the course as it stood when he rode in
 private a:any;private mem:ArrayBuffer
 private input:Float32Array;private buttons:Uint32Array;private events:Float32Array;private reports:Float32Array;private values:Float32Array
 constructor(wasm:WebAssembly.Module,public course:Course,public setup:Setup={}){
  const a:any=this.a=new WebAssembly.Instance(wasm,{}).exports;a._initialize();this.mem=a.memory.buffer
  this.mark=hash(course);this.version=a.sim_create()
  if(!(this.version>=coreVersion))throw Error('Incompatible riding module')
  this.state=new Float32Array(this.mem,a.sim_get_state(),stateSize)
  this.input=new Float32Array(this.mem,a.sim_input(),this.version>=26?11:9)
  this.buttons=new Uint32Array(this.mem,a.sim_input(),9)
  this.events=new Float32Array(this.mem,a.sim_read_events(),24*wordsPerEvent)
  this.words=this.version>=25?20:18
  this.reports=new Float32Array(this.mem,a.sim_reports(),2*this.words)
  this.values=new Float32Array(this.mem,a.sim_knobs(),a.sim_knob_count())
  const bytes=new Uint8Array(this.mem),from=a.sim_knob_text()
  const text=reader.decode(bytes.slice(from,bytes.indexOf(0,from)))
  this.knobs=text.trim().split('\n').map((l,i)=>{const [name,unit,feel]=l.split('|');return {name,unit,feel,value:this.values[i]}})
  this.load()
 }
 // Back to the start. The knobs keep what tune() gave them.
 load(){
  const {course:c,setup:o}=this,t=o.traits??neutral,g=o.ground??{grip:1,deep:0}
  const settings=new Float32Array(this.mem,this.a.sim_config(),this.version>=26?48:32)
  settings.fill(0)
  const placed=this.version>=23&&!!(g.wet||g.passes)
  if(placed){
   const b=bed(c),kind=(k:string)=>surfaces.indexOf(k as 'turf'),head=[kind(b.base),kind(b.path),b.bare,+b.hilly,b.strand,b.route.length,b.gates.length,b.water.length,b.pools.length]
   const all=[...head,...b.route,...b.gates,...b.water,...b.pools],room=this.a.sim_bed_room()
   if(all.length>room)throw Error('Course too long for its ground')
   new Float64Array(this.mem,this.a.sim_bed(),room).set(all)
   settings.set([g.wet??0,g.passes??0],27)
  }
  settings.set([...c.spawn,c.yaw,o.start??3,c.mode,c.limit,0,o.fatigue??0,this.mark,this.version,...felt(t),g.grip,g.deep,o.seed??0,...pools(c)])
  if(this.version>=26){const k=o.tack??plainTack;settings.set([k.bit,k.leathers,k.spurs,k.studs],32)}
  if(this.version>=30&&o.nature)settings[36]=o.nature
  // What his riders have taught him, from -1 to 1 each: pace, leg, hand and turn, and fifth, 0 to 1, whether he expects to be kicked. See `Taught` in sim/ride34.cpp.
  if(this.version>=34&&o.taught)settings.set(o.taught,37)
  let rim:Things=[]
  // Where the rail stands, and posts along it where the ring is no rectangle. Only a course that was drawn for the small ring is ridden in it:
  // in an older one the fences would stand outside. The lap of honour has its start and finish nowhere, and
  // in a ring in its real size it goes along the true rail. No rail across lies nearer to the middle than 20 m for the
   // simulation; the ring of Kralingen ends before that, and there its corners hold him (posts in content/small.ts).
  if(this.version>=30&&(c.mode===0||c.mode===3)){
   const f=floorOf(c);if(c.g.every(g=>f.outline&&g.p[1]>=nowhere||Math.abs(g.p[0])<f.half&&g.p[1]<f.north&&g.p[1]>-f.south)){settings.set([boxed(f.half),Math.max(20,boxed(f.north))],30);if(this.version>=34)rim=rimOf(f)}
  }
  const things=this.version>=24?[...o.things??[],...rim]:[]
  if(things.length){
   const room=this.a.sim_things_room();if(things.length>room)throw Error('Too much stands in the ring')
   new Float32Array(this.mem,this.a.sim_things(),things.length*4).set(things.flatMap(t=>[...t,0]));settings[29]=things.length
  }
  new Float32Array(this.mem,this.a.sim_course(),c.g.length*12).set(c.g.flatMap(g=>[...g.p,...g.d,g.w,g.h,g.l,g.k,g.num,g.part,g.alt,g.style]))
  if(this.version>=24)new Float32Array(this.mem,this.a.sim_corners(),64).fill(0).set(c.g.map(g=>g.corner??0))
  // What he remembers of each fence with this rider, from -1 to 1, in the order of the course. See `known` in sim/ride34.cpp.
  if(this.version>=34)new Float32Array(this.mem,this.a.sim_known(),64).fill(0).set(o.known??[])
  const steps=this.version>=25?c.steps??[]:[]
  if(steps.length){
   if(steps.length>this.a.sim_rises_room())throw Error('Too many steps in the ground')
   new Float32Array(this.mem,this.a.sim_rises(),steps.length*9).set(steps.flatMap(q=>[...q.p,...q.d,q.w,q.h,q.l,q.flat,q.back]));settings[6]=steps.length
  }
  if(this.version>=ownBody)new Uint8Array(this.mem).set(new Uint8Array(this.version>=solidGround?gatesOf(c,o.built,o.floor??floorsOf(c),gateWords):gatesOf(c,o.built)),this.a.sim_posts())
  if(!this.a.sim_load_course(c.g.length,this.version))throw Error('Invalid course data')
 }
 // A fence was built in another way while the ride goes on, see setFence in run.ts. The
 // course is read again and the horse put back into the same instant: he has not moved.
 rebuilt(built?:number[][]){const at=this.snapshot();if(built)this.setup={...this.setup,built};this.load();this.restore(at)}
 step(c:Controls,cb:(e:RideEvent)=>void){
  this.input[0]=this.state[0]+1;for(let i=1;i<this.input.length;i++)this.input[i]=c[i-1]??0;this.buttons[6]=c[5];this.buttons[7]=c[6]
  const n=this.a.sim_step(),e=this.events
  if(n<0)throw Error('Invalid input sequence')
  for(let j=0;j<n*wordsPerEvent;j+=wordsPerEvent){
   const m:RideEvent={tick:e[j],type:e[j+1],index:e[j+2],value:e[j+3],limb:e[j+4],plane:e[j+5],u:e[j+6],v:e[j+7]}
   if(e[j+8])m.cause=e[j+8]
   if(e[j+9])m.side=e[j+9]
   if(e[j+10]>=0)m.jump=this.report(e[j+10])
   cb(m)
  }
 }
 private report(slot:number):Jump{
  const r=this.reports.subarray(slot*this.words)
  return {index:r[0],call:calls[r[1]],off:r[2],cause:causes[r[3]],forward:r[4],up:r[5],takeOff:r[6],landing:r[7],peak:r[8],top:r[9],fore:r[10],hind:r[11],impulsion:r[12],balance:r[13],landed:r[14],aid:r[15]<-8?null:r[15],strides:r[16],saved:!!r[17],...(this.version>=25?{fold:r[18],mouth:r[19]}:{})}
 }
 // Surface, grip and depth at one place, for the test. Only after a load with wet or passes.
 groundAt(u:number,v:number,wet:number,passes:number){
  const f=new Float64Array(this.mem,this.a.sim_going(u,v,wet,passes),3)
  return {surface:surfaces[f[0]],grip:f[1],depth:f[2]}
 }
 // The things that he minded so far. With these alone the same ride comes out again.
 get minded():Things{
  const all=this.setup.things??[];if(this.version<24||!all.length)return []
  const f=new Float32Array(this.mem,this.a.sim_things(),all.length*4);return all.filter((_,i)=>f[i*4+3])
 }
 snapshot(){const n=this.a.sim_snapshot();return new Uint8Array(this.mem,this.a.sim_buffer(),n).slice()}
 restore(b:Uint8Array){
  if(b.length!==this.a.sim_snapshot())throw Error('Incompatible ride (Snapshot length)')
  new Uint8Array(this.mem,this.a.sim_buffer(),b.length).set(b)
  if(!this.a.sim_restore(b.length))throw Error('Incompatible ride')
 }
 // For the test scripts only. Holds for this Core until it is changed again.
 tune(values:Record<string,number>){
  for(const [name,x] of Object.entries(values)){
   const i=this.knobs.findIndex(k=>k.name===name)
   if(i<0)throw Error('No knob '+name)
   this.values[i]=x
  }
 }
}
// Names, units, meaning and shipped values of all knobs.
export const knobs=(wasm:WebAssembly.Module,c:Course)=>new Core(wasm,c).knobs

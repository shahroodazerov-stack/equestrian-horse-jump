// The riding simulation from version 22 on, wrapped for the page and for the
// scripts. sim/ride36.cpp is the ride itself, sim/tuning.h its numbers.
// Version 22 is finished and lies in sim/old.
import {hash,type Controls,type RideEvent} from '../sim'
import {fordsOf,type Course} from '../../content/courses'
import {inWater} from '../../content/country'
import {bed} from '../../content/going'
import {boxed,floorOf,rimOf} from '../../content/small'
import {calls,causes,stateSize,type Jump} from '../../content/ride-events'
import {floorsOf,gatesOf,gateWords} from '../physics/over'
import type {Knock} from '../physics/world'
import {potMost,potsOf,potWords} from '../arena/fence-pots'
import {hangsOf} from '../nature/fence-names'
import {stateWords,type Footing} from './footing'
import {neutral,type Traits,type Training} from '../../content/horse'

// The first version that this wrapper rides. The module says itself which one it is.
export const coreVersion=22
export const realAids=25 // leg, two reins and weight are in the player's hands
export const ownBody=26  // and push on a horse of 590 kg, sim/world/horse.h: two legs, and reins and seat set while riding
export const solidGround=30 // and a fence whose casks, boxes, crossed poles and ground lines stop a hoof
export const ownFeet=37 // and a horse who finds his feet after a stumble, or does not
export const engineFences=36 // and fences from engine/physics, which he and the page have in common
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
export type Things=[number,number,number,...number[]][]
// What the rider has chosen before he mounts, from version 26 on: the bit from -1 mild to 1
// sharp, the leathers from -1 long to 1 short, spurs and studs from 0 to 2.
export type Tack={bit:number,leathers:number,spurs:number,studs:number}
export const plainTack:Tack={bit:0,leathers:0,spurs:0,studs:1}
export type Setup={traits?:Ridden,fatigue?:number,start?:number,ground?:Ground,seed?:number,things?:Things,tack?:Tack,built?:number[][],floor?:number[][],nature?:number,taught?:number[],known?:number[],pots?:number[][],hangs?:number[][]}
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
// A fence that he is at, as the engine has it after a tick: `Shown` in engine/physics/fence/course.h. x to the right of the
// jump, y up, z the way he goes. `frames` seven numbers for each rail, `wings` seven for each: how far
// its foot has slid, and how it is turned from standing. The pots beside the fence follow the four wings.
export type Shown={gate:number,ticks:number,moves:boolean,frames:Float32Array,wings:Float32Array,knocks:Knock[]}
const shownRails=12,shownWings=4,places=2
const EMPTY_F32=new Float32Array(0)
const EMPTY_KNOCKS:Knock[]=[]
const reader=new TextDecoder()
// The part of a long list of things that he has before him, in the memory of the ride. Which ones these are hangs on nothing
// but the square of ground that he is on and the way he looks. So it is the same after a jump in time, and the same in a
// replay. Recorded rides rest on every number here: another choice needs another version of the riding.
class Surroundings{
 static readonly cell=8;static readonly square=1.5;static readonly reach=18 // metres. He looks at most 16 ahead
 static readonly most=32 // the ride looks at no more at a time
 private cells=new Map<number,number[]>();private held:number[]=[];private at_=-1;private been=new Set<number>();private minded=new Set<number>()
 constructor(private things:Things,private room:Float32Array){
  things.forEach(([x,v],i)=>{const k=this.key(Math.floor(x/8),Math.floor(v/8)),l=this.cells.get(k);l?l.push(i):this.cells.set(k,[i])})
 }
 private key(i:number,j:number){return (i+2048)*4096+j+2048}
 private note(){this.held.forEach((i,k)=>{if(this.room[4*k+3])this.minded.add(i)})}
 // Everything within reach of a square, what matters most to him first. `left` are the ones that found no room.
 private from(place:number){
  const {square,cell,reach,most}=Surroundings,look=place%8,v=(Math.floor(place/8)%8192-4095.5)*square,u=(Math.floor(place/65536)-4095.5)*square
  const du=[0,.7071,1,.7071,0,-.7071,-1,-.7071][look],dv=[1,.7071,0,-.7071,-1,-.7071,0,.7071][look],all:[number,number][]=[],t=this.things
  for(let i=Math.floor((u-reach-1)/cell);i<=Math.floor((u+reach+1)/cell);i++)for(let j=Math.floor((v-reach-1)/cell);j<=Math.floor((v+reach+1)/cell);j++)for(const k of this.cells.get(this.key(i,j))??[]){
   const x=t[k][0]-u,y=t[k][1]-v,d=Math.sqrt(x*x+y*y)-t[k][2];if(d<reach&&t[k].indexOf(place,3)<0)all.push([k,d-.5*(x*du+y*dv)])
  }
  const order=(a:number,b:number)=>t[a][0]-t[b][0]||t[a][1]-t[b][1]||t[a][2]-t[b][2]
  all.sort((a,b)=>a[1]-b[1]||order(a[0],b[0]));const list=all.map(a=>a[0]);return {held:list.slice(0,most).sort(order),left:list.slice(most)}
 }
 at(u:number,v:number,yaw:number){
  const q=Surroundings.square,place=((Math.floor(u/q)+4096)*8192+Math.floor(v/q)+4096)*8+((Math.round(yaw/(Math.PI/4))%8)+8)%8
  if(place===this.at_)return
  this.note();this.at_=place;this.been.add(place);this.held=this.from(place).held
  for(let i=0;i<Surroundings.most;i++){const t=this.held[i]===undefined?undefined:this.things[this.held[i]];this.room[4*i]=t?t[0]:1e5;this.room[4*i+1]=t?t[1]:1e5;this.room[4*i+2]=t?t[2]:.1;this.room[4*i+3]=0}
 }
 // The ones that he minded. Behind the three numbers stand the places where there was no room for it.
 all():Things{
  this.note();const left=new Map<number,number[]>()
  for(const place of this.been)for(const k of this.from(place).left)if(this.minded.has(k)){const l=left.get(k);l?l.push(place):left.set(k,[place])}
  return this.things.filter((_,i)=>this.minded.has(i)).map(t=>{const own=left.get(this.things.indexOf(t));return own?[...t,...own] as Things[number]:t})
 }
}
// Where start and finish of a ride lie that has none, metres away from every ring.
export const nowhere=900
export class Core{
 version:number
 state:Float32Array
 knobs:Knob[]
 private words:number // of a report
 private mark:number  // of the course as it stood when he rode in
 private a:any;private mem:ArrayBuffer
 private memF32:Float32Array;private memI32:Int32Array;private memU8:Uint8Array
 private snapSrc?:Uint8Array;private snapSrcPtr=-1;private snapSrcLen=-1
 private readonly shownOut:Shown[]=[]
 private readonly shownSlots:Shown[]=Array.from({length:places},()=>({gate:-1,ticks:0,moves:false,frames:EMPTY_F32,wings:EMPTY_F32,knocks:EMPTY_KNOCKS}))
 private readonly lastWings:(Float32Array|null)[]=Array.from({length:places},()=>null)
 private readonly footingA:Footing={seen:0,fell:false,yaw:0,floor:0,state:new Float32Array(stateWords)}
 private readonly footingB:Footing={seen:0,fell:false,yaw:0,floor:0,state:new Float32Array(stateWords)}
 private footingFlip=0
 private input:Float32Array;private buttons:Uint32Array;private events:Float32Array;private reports:Float32Array;private values:Float32Array
 constructor(private wasm:WebAssembly.Module,public course:Course,public setup:Setup={}){
  const a:any=this.a=new WebAssembly.Instance(wasm,{}).exports;a._initialize();this.mem=a.memory.buffer
  this.memF32=new Float32Array(this.mem);this.memI32=new Int32Array(this.mem);this.memU8=new Uint8Array(this.mem)
  this.mark=hash(course);this.version=a.sim_create()
  if(!(this.version>=coreVersion))throw Error('Incompatible riding module')
  this.state=new Float32Array(this.mem,a.sim_get_state(),stateSize)
  this.input=new Float32Array(this.mem,a.sim_input(),this.version>=26?11:9)
  this.buttons=new Uint32Array(this.mem,a.sim_input(),9)
  this.events=new Float32Array(this.mem,a.sim_read_events(),24*wordsPerEvent)
  this.words=this.version>=25?20:18
  this.reports=new Float32Array(this.mem,a.sim_reports(),2*this.words)
  this.values=new Float32Array(this.mem,a.sim_knobs(),a.sim_knob_count())
  const bytes=this.memU8,from=a.sim_knob_text()
  const text=reader.decode(bytes.slice(from,bytes.indexOf(0,from)))
  this.knobs=text.trim().split('\n').map((l,i)=>{const [name,unit,feel]=l.split('|');return {name,unit,feel,value:this.values[i]}})
  this.load()
 }
 private syncMem(){
  const b=this.a.memory.buffer
  if(this.mem!==b){
   this.mem=b
   this.memF32=new Float32Array(b);this.memI32=new Int32Array(b);this.memU8=new Uint8Array(b)
   this.snapSrc=undefined
  }
 }
 // Back to the start. The knobs keep what tune() gave them.
 load(){
  this.syncMem();this.lastWings.fill(null)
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
  // What his riders have taught him, from -1 to 1 each: pace, leg, hand and turn, and fifth, 0 to 1, whether he expects to be kicked. See `Taught` in sim/ride36.cpp.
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
  this.around=undefined
  if(things.length&&c.mode===2){
   // A country has thousands of them, and the ride has room for some hundred. It gets those around him, always in the
   // order of the whole list: then a ride that knows only the ones he minded comes out the same.
   settings[29]=Surroundings.most;this.around=new Surroundings(things,new Float32Array(this.mem,this.a.sim_things(),Surroundings.most*4))
   this.around.at(c.spawn[0],c.spawn[1],c.yaw)
  }else if(things.length){
   const room=this.a.sim_things_room();if(things.length>room)throw Error('Too much stands in the ring')
   new Float32Array(this.mem,this.a.sim_things(),things.length*4).set(things.flatMap(t=>[t[0],t[1],t[2],0]));settings[29]=things.length
  }
  new Float32Array(this.mem,this.a.sim_course(),c.g.length*12).set(c.g.flatMap(g=>[...g.p,...g.d,g.w,g.h,g.l,g.k,g.num,g.part,g.alt,g.style]))
  if(this.version>=24)new Float32Array(this.mem,this.a.sim_corners(),64).fill(0).set(c.g.map(g=>g.corner??0))
  // What he remembers of each fence with this rider, from -1 to 1, in the order of the course. See `known` in sim/ride36.cpp.
  if(this.version>=34)new Float32Array(this.mem,this.a.sim_known(),64).fill(0).set(o.known??[])
  const steps=this.version>=25?c.steps??[]:[]
  if(steps.length){
   if(steps.length>this.a.sim_rises_room())throw Error('Too many steps in the ground')
   new Float32Array(this.mem,this.a.sim_rises(),steps.length*9).set(steps.flatMap(q=>[...q.p,...q.d,q.w,q.h,q.l,q.flat,q.back]));settings[6]=steps.length
  }
  if(this.version>=ownBody)this.memU8.set(new Uint8Array(this.version>=solidGround?gatesOf(c,o.built,o.floor??floorsOf(c),gateWords):gatesOf(c,o.built)),this.a.sim_posts())
  if(!this.a.sim_load_course(c.g.length,this.version))throw Error('Invalid course data')
  // The pots and boxes of the florist: what falls comes to lie on them.
  if(this.version>=engineFences&&c.mode!==1)(o.pots??potsOf(c)).forEach((row,i)=>{
   if(!row.length)return
   new Int16Array(this.mem,this.a.sim_pots(),potMost*potWords).set(row);this.a.sim_set_pots(i,row.length/potWords)
  })
  if(this.version>=engineFences&&c.mode===2){const to=new Int16Array(this.mem,this.a.sim_hangs(),4*64);(o.hangs??hangsOf(c)).forEach((row,i)=>to.set(row,4*i))}
 }
 // A fence was built in another way while the ride goes on, see setFence in run.ts. The
 // course is read again and the horse put back into the same instant: he has not moved.
 rebuilt(built?:number[][]){const at=this.snapshot();if(built)this.setup={...this.setup,built};this.load();this.restore(at)}
 private around?:Surroundings
 step(c:Controls,cb:(e:RideEvent)=>void){
  this.around?.at(this.state[1],this.state[2],this.state[3])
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
 // The fences that he is at after this tick. Undefined for a riding whose fences the page works out itself.
 shown():Shown[]|undefined{
  if(this.version<engineFences)return
  this.syncMem()
  const all=this.shownOut,f=this.memF32,n=this.memI32
  all.length=0
  for(let k=0;k<places;k++){
   const a=this.a.sim_shown(k)>>>2,gate=n[a];if(gate<0)continue
   const ticks=n[a+1],rails=n[a+2],moves=n[a+3]!==0,knocks=n[a+4],pots=n[a+5]
   const slot=this.shownSlots[k]
   slot.gate=gate;slot.ticks=ticks;slot.moves=moves
   if(!moves){
    slot.frames=EMPTY_F32;slot.wings=EMPTY_F32;slot.knocks=EMPTY_KNOCKS
    all.push(slot);continue
   }
   const w=a+6+7*shownRails,m=w+7*(shownWings+potMost)
   slot.frames=f.slice(a+6,a+6+7*rails)
   const wLen=7*(shownWings+pots)
   let wings=this.lastWings[k]
   if(!wings||wings.length!==wLen){
    wings=this.lastWings[k]=f.slice(w,w+wLen)
   }else{
    let same=true
    for(let i=0;i<wLen;i++)if(wings[i]!==f[w+i]){same=false;break}
    if(!same)wings=this.lastWings[k]=f.slice(w,w+wLen)
   }
   slot.wings=wings
   if(knocks===0){
    slot.knocks=EMPTY_KNOCKS
   }else{
    const ks:Knock[]=new Array(knocks)
    for(let i=0;i<knocks;i++){const b=m+6*i;ks[i]={x:f[b],z:f[b+1],speed:f[b+2],mass:f[b+3],what:n[b+4],with:n[b+5]}}
    slot.knocks=ks
   }
   all.push(slot)
  }
  return all
 }
 // The horse who looks for his feet just now, `Shown` in sim/world/saves.h. Undefined as long as nothing is the matter.
 footing():Footing|undefined{
  if(this.version<ownFeet)return
  const a=this.a.sim_footing();if(!a)return
  this.syncMem()
  const o=a>>>2,f=this.memF32
  this.footingFlip^=1
  const out=this.footingFlip?this.footingA:this.footingB
  out.seen=f[o];out.fell=f[o+1]>0;out.yaw=f[o+2];out.floor=f[o+3]
  const dst=out.state
  for(let i=0;i<stateWords;i++)dst[i]=f[o+4+i]
  return out
 }
 // Another one in the same instant, for its fences alone: ride/crash.ts.
 twin(){const t=new Core(this.wasm,this.course,this.setup);t.restore(this.snapshot());return t}
 alone(){this.a.sim_alone()}
 // Nineteen numbers for each piece of a fence, `Piece` in engine/physics/fence/course.h. The first one is made a number of the others.
 pieces(gate:number):number[][]{
  this.syncMem()
  const at=this.a.sim_pieces(gate)>>>2,f=this.memF32,n=this.memI32
  return Array.from({length:this.a.sim_found()},(_,i)=>{const a=at+19*i;return [n[a],...f.subarray(a+1,a+19)]})
 }
 shove(gate:number,what:number,at:{toArray():number[]},push:{toArray():number[]}){new Float32Array(this.mem,this.a.sim_shoved(),6).set([...at.toArray(),...push.toArray()]);this.a.sim_shove(gate,what)}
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
  if(this.around)return this.around.all()
  const f=new Float32Array(this.mem,this.a.sim_things(),all.length*4);return all.filter((_,i)=>f[i*4+3])
 }
 snapshotSize():number{return this.a.sim_snapshot()}
 snapshotCopy(dst:Uint8Array,n:number){
  this.syncMem()
  const ptr=this.a.sim_buffer()
  if(!this.snapSrc||this.snapSrcPtr!==ptr||this.snapSrcLen!==n){
   this.snapSrcPtr=ptr;this.snapSrcLen=n
   this.snapSrc=this.memU8.subarray(ptr,ptr+n)
  }
  dst.set(this.snapSrc)
 }
 snapshot(){this.syncMem();const n=this.a.sim_snapshot(),ptr=this.a.sim_buffer();return this.memU8.slice(ptr,ptr+n)}
 restore(b:Uint8Array){
  this.syncMem();this.lastWings.fill(null)
  // With the engine's fences a snapshot is as long as what lies about just then.
  if(this.version<engineFences&&b.length!==this.a.sim_snapshot())throw Error('Incompatible ride (Snapshot length)')
  this.memU8.set(b,this.a.sim_buffer())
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

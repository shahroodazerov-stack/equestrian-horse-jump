import type {Course} from '../content/courses'
import {polesOf} from './arena/fence-style'
import {Feet} from './physics/feet'
import {Met,World,type Knock} from './physics/world'
import {worldModule} from './physics/module'
import {planOf,type FencePlan} from './physics/plan'

// What the poles of a course do while a ride goes on. The feet of the horse are the
// input, sim/world works out the rest. The ride itself has said whether a rail counts
// as down (state 64 and up). Until it does, no pole can leave its cups, only rock in
// them. From then on nothing holds them but their weight.
//
// From version 26 on nothing is called down: the ride works out the same poles with the
// same feet, and what falls there falls here. `free` stands for those rides, and `built` is
// what they say of the poles that hung there on the day. From 30 on `floor` is what stood
// and lay under them.
//
// Every tick is worked out once and kept. So a replay that jumps back, a slow motion
// and a still show the same pole at the same moment, in whatever order they ask.
const {abs,hypot,max,min}=Math
// flat: a plank or a gate comes down there and no pole. mass in kg.
type Sound={age:number,across:number,advance:number,speed:number,rolls?:boolean,flat?:boolean,mass?:number}
type Part={start:number,down:number,rail:number,frames:Float32Array[],wings:(readonly number[])[],sounds:Sound[],knocks:{tick:number,k:Knock}[],still:boolean}
export type Pose={x:number,y:number,z:number,q:[number,number,number,number],moving:boolean}
export type Motion={sounds:Sound[],duration:number}
// Half as thick as a pole of ten centimetres. One that has rolled so far across the
// ring has turned about its own length by as much.
const radius=.05
const rolled=(p:Float32Array,far:number)=>{
 const h=far/radius/2,s=Math.sin(h),c=Math.cos(h),[x,y,z,i,j,k,w]=p
 return [x,y,z+far,c*i+s*w,c*j-s*k,c*k+s*j,c*w-s*i]
}
export class Rails{
 private world?:World
 private plans=new Map<number,FencePlan>()
 // For each fence the pieces of its story. A piece without frames: built up again.
 private told=new Map<number,Part[]>()
 private last=0
 private busy=new Set<number>()
 private by=new Set<number>() // the fences he is close to
 private called=new Map<number,number>()
 private feet:Feet
 constructor(private c:Course,private free=false,private built?:number[][],private floor?:number[][]){this.feet=new Feet(c)}
 private plan(i:number){let p=this.plans.get(i);if(!p){p=planOf(this.c,this.c.g[i],this.built?polesOf(this.built[i]):undefined,this.floor?.[i]);this.plans.set(i,p)}return p}
 private begin(){const w=new World(worldModule()!);if(this.free)w.gates(this.c,this.built,this.floor);return w}
 // A fence as it was built.
 private build(world:World,i:number){if(this.free)world.build(i);else world.set(i,this.plan(i))}
 step(s:Float32Array){
  const module=worldModule(),tick=s[0]
  if(!module||tick<=this.last||this.c.mode===1)return
  // A gap means that somebody has put the ride at another moment. Feet do not jump.
  const joined=tick===this.last+1;this.last=tick
  const {c,free}=this,own=free?this.world??=this.begin():undefined
  own?.look(s)
  for(let i=0;i<c.g.length;i++){
   const g=c.g[i];if(g.k!==1)continue
   const near=own?own.near(i):this.feet.near(i,s)
   const sign=s[64+i],was=this.called.get(i)??0,parts=this.told.get(i)
   const comes=near&&!this.by.has(i);if(near)this.by.add(i);else this.by.delete(i)
   if(!near&&!this.busy.has(i)&&sign===was)continue
   const world=this.world??=this.begin(),plan=this.plan(i)
   // He comes to it a second time. The ride has it built anew by then, so a pole that lay a
   // millimetre beside its place after the first time lies in it again, there and here.
   if(free&&comes&&parts?.length&&!sign&&!was&&!this.busy.has(i)){this.build(world,i);if(parts.at(-1)!.frames.length)parts.push({start:tick,down:0,rail:-1,frames:[],wings:[],sounds:[],knocks:[],still:true})}
   if(!parts||was&&!sign){
    // New, or put up again for another try.
    this.build(world,i);this.called.set(i,0)
    if(parts)parts.push({start:tick,down:0,rail:-1,frames:[],wings:[],sounds:[],knocks:[],still:true});else this.told.set(i,[])
    this.busy.delete(i)
   }
   const all=this.told.get(i)!
   for(let k=0;k<4;k++){
    if(!near||!joined)world.noLeg(i,k)
    if(near&&!free)this.feet.put(world,i,k,s)
   }
   if(near&&free)world.feet(i)
   let part=all.at(-1)
   const begin=()=>{if(!part||part.still||!part.frames.length)all.push(part={start:tick,down:0,rail:-1,frames:[],wings:[],sounds:[],knocks:[],still:false});return part}
   if(sign&&sign!==this.called.get(i)){
    this.called.set(i,sign);world.hold(i,false)
    const p=begin();p.down=sign;p.rail=plan.rails.findIndex(r=>r.plane===(sign>0?1:0))
   }
   // The ride's word holds for rides whose own rule decided: a rail that was called
   // down and still sits in its cups after a quarter of a second loses them, and so does one that is caught on the rim.
   if(sign){
    const rail=plan.rails.findIndex(r=>r.plane===(sign>0?1:0)),age=tick-abs(sign)
    if(age===30&&world.resting(i,rail)===2||!free&&age===110&&world.pose(i,rail+1)[7*rail+1]>plan.rails[rail].y-.06)world.open(i,rail)
   }
   // Called down and yet it lies on the wall under it: the coping is round and lets
   // nothing lie, so it rolls over the nearer edge.
   if(sign&&!free&&plan.wall){
    const rail=plan.rails.findIndex(r=>r.plane===(sign>0?1:0)),age=tick-abs(sign),o=7*rail,p=world.pose(i,rail+1).slice(o),z=p[2]-plan.wallZ
    if(age>40&&hypot(z)<plan.wallDeep/2+.02&&abs(p[1]-plan.wall-radius)<.012&&abs(p[0])<plan.width/2)world.lay(i,rail,rolled(p,(z<0?-1:1)*min(.0045,(age-40)*.0001)))
   }
   const awake=world.step(i)
   if(!awake){if(part)part.still=true;this.busy.delete(i);continue}
   part=begin()
   this.busy.add(i);part.frames.push(world.pose(i,plan.rails.length));part.wings.push(world.wings(i))
   for(const k of world.knocks(i)){
    part.knocks.push({tick,k})
    const down=[...all].reverse().find(p=>p.down)
    if(k.with!==Met.ground||k.speed<.65||!down||down.sounds.at(-1)?.rolls)continue
    const age=tick-abs(down.down),had=down.sounds.at(-1)
    if(had&&age-had.age<=3){if(k.speed>had.speed)had.speed=k.speed;continue}
    down.sounds.push({age,across:k.x,advance:k.z-(down.down>0?this.c.g[i].l:0),speed:k.speed,flat:!!plan.rails[k.what]?.flat,mass:plan.rails[k.what]?.mass})
   }
   // Nothing hits the ground any more: from here it rolls out. The ear hears that once.
   const down=[...all].reverse().find(p=>p.down),had=down?.sounds.at(-1)
   if(down&&had&&!had.rolls){const age=tick-abs(down.down);if(age-had.age===12||age===238)down.sounds.push({...had,age,speed:.65,rolls:true})}
  }
 }
 // Where a pole of fence i is at a tick, also between two of them. Undefined: where it
 // was built. The poles count from the top down, first the front plane, then the back.
 at(i:number,rail:number,tick:number):Pose|undefined{
  const parts=this.told.get(i);if(!parts)return
  let j=parts.length-1;while(j>=0&&parts[j].start>tick+1e-6)j--
  const part=parts[j];if(!part)return
  if(!part.frames.length)return
  const t=max(0,tick-part.start),n=min(Math.floor(t),part.frames.length-1),w=min(1,t-n),a=part.frames[n],b=part.frames[min(n+1,part.frames.length-1)],o=7*rail
  if(o>=a.length)return
  const mix=(k:number)=>a[o+k]+(b[o+k]-a[o+k])*w,near=a[o+3]*b[o+3]+a[o+4]*b[o+4]+a[o+5]*b[o+5]+a[o+6]*b[o+6]<0?-1:1
  const q=[3,4,5,6].map(k=>a[o+k]+(near*b[o+k]-a[o+k])*w),l=hypot(...q)
  return {x:mix(0),y:mix(1),z:mix(2),q:q.map(v=>v/l) as Pose['q'],moving:t<part.frames.length-1}
 }
 // How far a wing leans the way the horse goes, radians. 0 left and 1 right of the front,
 // 2 and 3 of the back plane.
 wing(i:number,which:number,tick:number){
  const parts=this.told.get(i);if(!parts)return 0
  let j=parts.length-1;while(j>=0&&parts[j].start>tick)j--
  const w=parts[j]?.wings,t=tick-(parts[j]?.start??0),n=Math.floor(t);if(!w||n+1>=w.length)return 0
  return w[n][which]+(w[n+1][which]-w[n][which])*(t-n)
 }
 // The ride is taken up again at this tick and goes another way from here. What came
 // after it is forgotten. A pole that was in the air just then falls on from there.
 back(tick:number){
  this.last=min(this.last,tick)
  for(const [i,parts] of this.told){
   if(!parts.some(p=>p.start>tick||p.start+p.frames.length-1>tick))continue
   const kept=parts.filter(p=>p.start<=tick),p=kept.at(-1),world=this.world!
   if(p&&p.start+p.frames.length-1>tick){p.frames.length=p.wings.length=tick-p.start+1;p.still=true}
   if(p&&abs(p.down)>tick){p.down=0;p.sounds=[]}
   for(const q of kept){q.knocks=q.knocks.filter(k=>k.tick<=tick);if(q.down)q.sounds=q.sounds.filter(h=>abs(q.down)+h.age<=tick)}
   this.build(world,i);this.busy.delete(i)
   let called=0;for(const q of kept)called=q.frames.length||q.down?q.down||called:0
   this.called.set(i,called);world.hold(i,!called&&!this.free)
   if(p?.frames.length){world.put(i,p.frames[p.frames.length-1]);this.busy.add(i)}
   if(kept.length)this.told.set(i,kept);else this.told.delete(i)
  }
 }
 // Somebody has set fence i to another height while nothing of it moved. What came before
 // stays as it was, and from here on it stands and falls at the new one.
 renew(i:number){
  this.plans.delete(i);const w=this.world;if(!w)return
  if(this.free)w.gates(this.c)
  const parts=this.told.get(i);if(!parts)return
  this.build(w,i);this.called.set(i,0);this.busy.delete(i);parts.push({start:this.last,down:0,rail:-1,frames:[],wings:[],sounds:[],knocks:[],still:true})
 }
 // Whether a pole of it still moves.
 moves(i:number){return this.busy.has(i)}
 // Everything that met something at this fence in one tick, for the ear and for the
 // riders of a class who find the ground as it is.
 knocks(i:number,tick:number){return (this.told.get(i)??[]).flatMap(p=>p.knocks.filter(k=>k.tick===tick).map(k=>k.k))}
 // Whether this pole lies on the ground or on another one.
 fallen(i:number,rail:number,tick:number){const p=this.at(i,rail,tick);return !!p&&p.y<this.plan(i).rails[rail].y-.06}
 // Whether this ride has been worked out at all, or the plain fall has to do.
 get history(){return !!this.world}
 poles(i:number){return this.plan(i).rails}
 // How many ticks and knocks are kept in all.
 get kept(){let n=0;for(const parts of this.told.values())for(const p of parts)n+=1+p.frames.length+p.knocks.length+p.sounds.length;return n}
 // By the tick at which the ride called it down.
 get(tick:number):Motion|undefined{
  if(tick)for(const parts of this.told.values())for(const p of parts)if(p.down===tick)return {sounds:p.sounds,duration:p.frames.length/120}
 }
}

import {inTray} from './arena/fence-floor'
import type {Course} from '../content/courses'
import {polesOf} from './arena/fence-style'
import {Feet} from './physics/feet'
import {Met,World,type Knock} from './physics/world'
import type {Shown} from './ride/core'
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
// From 36 on the page works out nothing: the ride has the fences of the engine in it and shows
// them after every tick, see `shown` in ride/core.ts. Here they are only written down.
//
// Every tick is worked out once and kept. So a replay that jumps back, a slow motion
// and a still show the same pole at the same moment, in whatever order they ask.
const {abs,hypot,max,min}=Math
// flat: a plank or a gate comes down there and no pole. wet: into a tray of water. mass in kg.
type Sound={age:number,across:number,advance:number,speed:number,rolls?:boolean,flat?:boolean,mass?:number,wet?:boolean}
type Part={start:number,down:number,rail:number,frames:Float32Array[],wings:ArrayLike<number>[],sounds:Sound[],knocks:{tick:number,k:Knock}[],still:boolean}
export type Pose={x:number,y:number,z:number,q:[number,number,number,number],moving:boolean}
export type Motion={sounds:Sound[],duration:number}
// A pole that is given a blow: by a leg, by its cup as it drops back into it, or, once it is
// out, by a wall or another pole on its way down. `speed` is what the blow did to it, in m/s,
// and `side` the end that took more of it, -1 to 1.
export type Jolt={fence:number,plane:number,by:'leg'|'cup'|'wall'|'wood',speed:number,side:number,flat:boolean}
// Less than this and nobody hears it, and so long after a blow all of it is still the same one.
const heard=.07,same=3
// How suddenly one end of a pole changes its way at frame k. Flying and rolling are smooth.
function sudden(f:Float32Array[],k:number,o:number,half:number,side:number){
 if(k<2||k>=f.length)return 0
 const y=(p:Float32Array)=>p[o+1]+side*half*2*(p[o+3]*p[o+4]+p[o+6]*p[o+5]),z=(p:Float32Array)=>p[o+2]+side*half*2*(p[o+3]*p[o+5]-p[o+6]*p[o+4])
 const a=f[k-2],b=f[k-1],c=f[k],v=y(c)-2*y(b)+y(a),w=z(c)-2*z(b)+z(a)
 return min(hypot(v,w),hypot(v+9.81/14400,w))*120
}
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
 constructor(private c:Course,readonly free=false,private built?:number[][],private floor?:number[][],readonly pots?:number[][],private hangs?:number[][]){this.feet=new Feet(c)}
 private plan(i:number){let p=this.plans.get(i);if(!p){p=planOf(this.c,this.c.g[i],this.built?polesOf(this.built[i]):undefined,this.floor?.[i])
  // The log of a cross-country fence that hangs on clips, web/nature/fence-names.ts, is the one thing there that can come down.
  const [thick,wide,high,deep]=(this.hangs?.[i]??[]).map(v=>v/100);if(thick)p={...p,rails:[{y:high-thick/2,z:deep,half:wide/2,mass:wide*Math.PI/4*thick*thick*650,cup:0,plane:0}]}
  this.plans.set(i,p)}return p}
 private begin(){const w=new World(worldModule()!);if(this.free)w.gates(this.c,this.built,this.floor);return w}
 // A fence as it was built.
 private build(world:World,i:number){if(this.free)world.build(i);else world.set(i,this.plan(i))}
 step(s:Float32Array,shown?:Shown[]){
  if(shown)return this.write(s,shown)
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
   this.listen(i,all,part,world.knocks(i),tick)
  }
 }
 // What met what at fence i in this tick, and what of it is to be heard as it falls.
 private listen(i:number,all:Part[],part:Part,knocks:Knock[],tick:number){
  const {rails}=this.plan(i),down=[...all].reverse().find(p=>p.down)
  for(const k of knocks){
   part.knocks.push({tick,k})
   const wet=(k.with===Met.ground||k.with===Met.wall)&&inTray(this.c,i,k.x,k.z)
   if(k.with!==Met.ground&&!wet||k.speed<.65||!down||down.sounds.at(-1)?.rolls)continue
   const age=tick-abs(down.down),had=down.sounds.at(-1)
   if(had&&age-had.age<=3){if(k.speed>had.speed)had.speed=k.speed;continue}
   down.sounds.push({age,across:k.x,advance:k.z-(down.down>0?this.c.g[i].l:0),speed:k.speed,flat:!!rails[k.what]?.flat,mass:rails[k.what]?.mass,...(wet?{wet}:{})})
  }
  // Nothing hits the ground any more: from here it rolls out. The ear hears that once.
  const had=down?.sounds.at(-1)
  if(down&&had&&!had.rolls){const age=tick-abs(down.down);if(age-had.age===12||age===238)down.sounds.push({...had,age,speed:.65,rolls:true})}
 }
 private written=false
 // Where they are under a rider who has come down on them, ride/crash.ts.
 lies(s:Float32Array,shown:Shown[]){this.write(s,shown)}
 turned=0 // how often the ride was taken up again
 // The same story, told by the ride.
 private write(s:Float32Array,shown:Shown[]){
  const tick=s[0];if(tick<=this.last)return
  this.last=tick;this.written=true
  const fresh=():Part=>({start:tick,down:0,rail:-1,frames:[],wings:[],sounds:[],knocks:[],still:true})
  // Put up again for another try, or he comes to it once more and it stands as it was built.
  for(const [i,parts] of this.told){
   const own=shown.find(q=>q.gate===i),again=!!this.called.get(i)&&!s[64+i];if(!own)this.busy.delete(i)
   if((again||own?.ticks===1)&&(parts.at(-1)?.frames.length||parts.at(-1)?.down))parts.push(fresh())
   if(again)this.called.set(i,0)
  }
  for(const q of shown){
   const i=q.gate,sign=s[64+i];let all=this.told.get(i),part=all?.at(-1);if(!all)this.told.set(i,all=[])
   const begin=()=>{if(!part||part.still||!part.frames.length&&part.start!==tick)all.push(part={...fresh(),still:false});part.still=false;return part}
   if(sign&&sign!==this.called.get(i)){
    this.called.set(i,sign);const p=begin();p.down=sign;p.rail=this.plan(i).rails.findIndex(r=>r.plane===(sign>0?1:0))
   }
   if(!q.moves){if(part)part.still=true;this.busy.delete(i);continue}
   part=begin();this.busy.add(i);part.frames.push(q.frames);
   // Most of the time no wing and no pot has moved. Then one list serves for all these ticks.
   const last=part.wings.at(-1);part.wings.push(last&&q.wings.every((v,k)=>v===last[k])?last:q.wings);this.listen(i,all,part,q.knocks,tick)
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
 // What there is to hear at a tick of the poles that hang in their cups or have just left
 // them. A blow is over in three ticks, so it is told two ticks after it began.
 jolts(tick:number):Jolt[]{
  const list:Jolt[]=[]
  for(const [fence,parts] of this.told){
   const part=parts.filter(p=>p.start<=tick&&p.frames.length).at(-1),k=tick-(part?.start??0)-2
   if(!part||k<1||k+2>=part.frames.length)continue
   const {rails}=this.plan(fence),f=part.frames,at=part.start+k
   rails.forEach((r,n)=>{
    const o=7*n,{half}=r,end=(i:number,side:number)=>sudden(f,i,o,half,side),most=(i:number)=>max(end(i,-1),end(i,1))
    const met=part.knocks.filter(q=>q.k.what===n&&q.tick>=at-1&&q.tick<=at+2),own={fence,plane:r.plane,flat:!!r.flat}
    if(f[k+2][o+1]<r.y-.08){
     // On its way down. The ground has sounds of its own, see step.
     const q=met.find(q=>q.tick===at&&q.k.speed>.5&&(q.k.with===Met.wall||q.k.with<rails.length))
     if(q&&!part.knocks.some(b=>b.k.what===n&&b.k.with===q.k.with&&b.tick<at&&b.tick>at-8))list.push({...own,by:q.k.with===Met.wall?'wall':'wood',speed:q.k.speed,side:0})
     return
    }
    if(most(k)<heard)return
    for(let i=1;i<=same;i++)if(most(k-i)>=heard)return
    // A pole that lies on the ground settles there as the horse comes near, without a sound.
    const by=met.some(q=>q.k.with>=Met.leg)?'leg':'cup'
    if(by==='cup'&&(met.some(q=>q.k.with===Met.ground)||!part.knocks.some(q=>q.k.with>=Met.leg&&q.tick<=at)))return
    // As it slips out it may scrape the rim of its cup once more. That is the sound with which it goes over, and no drop into it.
    if(by==='cup'&&parts.some(p=>p.rail===n&&p.down&&at>=abs(p.down)&&at<abs(p.down)+22))return
    const left=end(k,-1)+end(k+1,-1)+end(k+2,-1),right=end(k,1)+end(k+1,1)+end(k+2,1)
    list.push({...own,by,speed:max(left,right),side:(right-left)/(right+left)})
   })
  }
  return list
 }
 // From riding 36 on: how far wing `which` has slid from where it was put, and how it is turned from standing. Seven numbers,
 // or none where it was never touched. From 4 on they are the pots beside the fence, in the order of arena/fence-pots.ts.
 stand(i:number,which:number,tick:number):number[]|undefined{
  const parts=this.written?this.told.get(i):undefined;if(!parts)return
  let j=parts.length-1;while(j>=0&&parts[j].start>tick+1e-6)j--
  const w=parts[j]?.wings;if(!w?.length)return
  const t=max(0,tick-parts[j].start),n=min(Math.floor(t),w.length-1),a=w[n],b=w[min(n+1,w.length-1)],k=min(1,t-n),o=7*which;if(o>=a.length)return
  return Array.from({length:7},(_,m)=>a[o+m]+(b[o+m]-a[o+m])*k)
 }
 // How far a wing leans the way the horse goes, radians. 0 left and 1 right of the front,
 // 2 and 3 of the back plane. Up to riding 35.
 wing(i:number,which:number,tick:number){
  if(this.written)return 0
  const parts=this.told.get(i);if(!parts)return 0
  let j=parts.length-1;while(j>=0&&parts[j].start>tick)j--
  const w=parts[j]?.wings,t=tick-(parts[j]?.start??0),n=Math.floor(t);if(!w||n+1>=w.length)return 0
  return w[n][which]+(w[n+1][which]-w[n][which])*(t-n)
 }
 // The ride is taken up again at this tick and goes another way from here. What came
 // after it is forgotten. A pole that was in the air just then falls on from there.
 back(tick:number){
  this.turned++
  this.last=min(this.last,tick)
  for(const [i,parts] of this.told){
   if(!parts.some(p=>p.start>tick||p.start+p.frames.length-1>tick))continue
   const kept=parts.filter(p=>p.start<=tick),p=kept.at(-1),world=this.world
   if(p&&p.start+p.frames.length-1>tick){p.frames.length=p.wings.length=tick-p.start+1;p.still=true}
   if(p&&abs(p.down)>tick){p.down=0;p.sounds=[]}
   for(const q of kept){q.knocks=q.knocks.filter(k=>k.tick<=tick);if(q.down)q.sounds=q.sounds.filter(h=>abs(q.down)+h.age<=tick)}
   if(world)this.build(world,i)
   this.busy.delete(i)
   let called=0;for(const q of kept)called=q.frames.length||q.down?q.down||called:0
   this.called.set(i,called);world?.hold(i,!called&&!this.free)
   if(world&&p?.frames.length){world.put(i,p.frames[p.frames.length-1]);this.busy.add(i)}
   if(kept.length)this.told.set(i,kept);else this.told.delete(i)
  }
 }
 // Somebody has set fence i to another height while nothing of it moved. What came before
 // stays as it was, and from here on it stands and falls at the new one.
 renew(i:number){
  this.plans.delete(i);const w=this.world;if(!w&&!this.written)return
  if(w&&this.free)w.gates(this.c)
  const parts=this.told.get(i);if(!parts)return
  if(w)this.build(w,i)
  this.called.set(i,0);this.busy.delete(i);parts.push({start:this.last,down:0,rail:-1,frames:[],wings:[],sounds:[],knocks:[],still:true})
 }
 // Whether a pole of it still moves.
 moves(i:number){return this.busy.has(i)}
 // Everything that met something at this fence in one tick, for the ear and for the
 // riders of a class who find the ground as it is.
 knocks(i:number,tick:number){return (this.told.get(i)??[]).flatMap(p=>p.knocks.filter(k=>k.tick===tick).map(k=>k.k))}
 // Whether this pole lies on the ground or on another one.
 fallen(i:number,rail:number,tick:number){const p=this.at(i,rail,tick);return !!p&&p.y<this.plan(i).rails[rail].y-.06}
 // Whether this ride has been worked out at all, or the plain fall has to do.
 get history(){return !!this.world||this.written}
 poles(i:number){return this.plan(i).rails}
 // How many ticks and knocks are kept in all.
 get kept(){let n=0;for(const parts of this.told.values())for(const p of parts)n+=1+p.frames.length+p.knocks.length+p.sounds.length;return n}
 // By the tick at which the ride called it down.
 get(tick:number):Motion|undefined{
  if(tick)for(const parts of this.told.values())for(const p of parts)if(p.down===tick)return {sounds:p.sounds,duration:p.frames.length/120}
 }
}

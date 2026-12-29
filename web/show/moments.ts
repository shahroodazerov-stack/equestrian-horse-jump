// What happened in a ride, in the words of someone watching it: the bell, the
// turn to a fence, the spot, a rub, a rail, time running out. The crowd, the
// commentary and the replay all read this one list, so they never disagree.
//
// A Reader follows a ride tick by tick and only ever says what is already
// known. Used live and on a stored ride, it gives the same list.
import type {Course,Gate} from '../../content/courses'
import {Happens,St,causes,type Cause,type Detail,type Jump as Leap} from '../../content/ride-events'
import {nearest,type RideEvent} from '../sim'
import {label,len} from '../../content/courses'
import {takeOff} from '../stride'

// start     the start line is crossed and the clock runs
// approach  the horse has seen the fence, about four strides away
// takeoff   he leaves the ground
// rub       a hoof touches and the rail stays up
// knock     a hoof dislodges the rail: the instant of the blow
// rail      the judge's flag for that rail, a third of a second later
// splash    a foot in the open water, or in a ditch
// clear     he has landed with nothing down
// land      he has landed after a fault at this fence
// stop      a refusal
// clock     the time is getting short, said once
// home      the last fence is next
// finish    the finish is crossed
// out       eliminated, retired or stopped by the time limit
// The rest come with the ride events from revision 22 on. Older rides never
// send them.
// look      he has seen something at the fence, value = how hard
// spook     he jumps aside, side
// chip      a short stride put in at the base, value = metres too close
// long      a stride left out, value = metres too far
// runout    he begins to duck out, side
// stumble   a foot fails, slip a foot slides in a turn
// stirrup   an iron is lost, side, and found again
// unseated  the rider is thrown about and stays on
// fall      the rider leaves the saddle
// buck      after a fence
// judged    one stride after a fence: what that jump was worth and why
// empty     the horse has little left
// broke     he has fallen out of canter, counted from the start line on
export type Kind='start'|'approach'|'takeoff'|'rub'|'knock'|'rail'|'splash'|'clear'|'land'|'stop'|'clock'|'home'|'finish'|'out'
 |'look'|'spook'|'chip'|'long'|'runout'|'stumble'|'slip'|'stirrup'|'found'|'unseated'|'fall'|'buck'|'judged'|'empty'|'broke'
const H=Happens
const later:Record<number,Kind>={[H.Look]:'look',[H.Spook]:'spook',[H.Chip]:'chip',[H.LongSpot]:'long',[H.RunOut]:'runout',[H.Stumble]:'stumble',[H.Slip]:'slip',[H.StirrupLost]:'stirrup',[H.StirrupFound]:'found',[H.Unseated]:'unseated',[H.RiderFall]:'fall',[H.Buck]:'buck',[H.Jumped]:'judged',[H.Empty]:'empty'}
export type {Cause}
// The report that comes with take-off and with `judged`.
export type Report=Omit<Leap,'index'>
type Told=RideEvent&Detail
export type FenceKind='vertical'|'oxer'|'water'|'timber'|'bank'|'brush'|'ditch'
export type Jump={
 gate:number,label:string,kind:FenceKind,height:number,spread:number
 // 1 to 3 for A to C of a combination, otherwise 0, and how many parts it has.
 part:number,parts:number
 last:boolean
 // Distance from the previous landing to this take-off, in metres and in
 // strides, and the number of strides a course walker would have counted.
 // `related` is set when the two fences belong to one line.
 room:number,strides:number,walked:number,related:boolean
 // Degrees turned since the last landing, to the right positive, the smallest
 // radius on the way in metres, and metres ridden straight before the fence.
 turn:number,radius:number,straight:number
 // At take-off: metres a second, balance 0 to 1, how much of the aid was left
 // (.86 is a full one, less came too soon), the simulation's own measure of
 // trouble from 0 to .78, metres off the ideal spot (negative is deep), metres
 // off the middle to the right, and degrees off square.
 lift:number,speed:number,balance:number,aid:number,danger:number,spot:number,offset:number,angle:number
 from:[number,number]
 // At landing. The least air between a hoof and the rail is negative when it
 // touched. `leg` is that hoof: 0 left hind, 1 left fore, 2 right hind, 3 right
 // fore, `plane` 1 for the back rail of an oxer, `at` metres right of the middle.
 land:number,to:[number,number],peak:number,air:number,leg:number,plane:number,at:number
 touched:boolean,down:boolean,wet:boolean
 // From version 26 on a pole is down when it has rolled out of its cups, and that can be
 // half a second after the landing. `fell` is that tick, `rocks` says that
 // it was not decided at the touch. Whoever reads a stored ride knows `down` too early.
 fell?:number,rocks?:boolean
 // He jumped it out of a trot.
 trot?:boolean
 // Rides from revision 22 on say more, and `good` is what the jump was worth.
 report?:Partial<Report>,good?:number
}
export type Moment={
 tick:number,kind:Kind,gate:number,value:number
 // Where the ride stands: faults so far, the clock, and seconds behind (+) or
 // ahead (−) of an even pace that would finish exactly on the time allowed.
 faults:number,clock:number,pace:number
 // How many jumps are behind him, how many are left, stops so far.
 done:number,left:number,stops:number
 jump?:Jump
 // Metres a second at that moment, and with `approach` the metres to the take-off.
 speed?:number,room?:number
 // Of a landing: who the round is against now, as the display says it, and seconds behind him (+)
 // or ahead (−) where they are compared. `level` is with the same faults, `turned` somebody new.
 against?:{name:string,faults:number,level:boolean,by?:number,turned?:boolean}
 // Of a landing, while another horse is in the ring: seconds behind it (+) or ahead (−) at this fence, how much of that is
 // new since the fence before, and whether the two are next to each other.
 beside?:{by:number,swing:number,near:boolean}
 // Of a stop: why. Of an end: the status of the result. Of the later kinds:
 // −1 for the left side and 1 for the right, the leg, and the cause.
 why?:string,status?:number,side?:number,limb?:number,cause?:Cause
}
const kinds:FenceKind[]=['vertical','vertical','water','timber','bank','brush','ditch']
export const fenceKind=(g:Gate):FenceKind=>g.k===1&&g.l>.01?'oxer':kinds[g.k]
// Strides between two fences as they are walked: half a stride to land, half
// to take off, and 3.65 metres each.
export const walk=(metres:number)=>Math.max(0,Math.round((metres-3.6)/3.65))
const deg=180/Math.PI,seen=4.2,rolls=120*6

export class Reader{
 readonly jumps:Jump[]=[]
 readonly moments:Moment[]=[]
 private fresh:Moment[]=[]
 private jump?:Jump
 private told=-1
 private warned=false
 private homeward=false
 private faults=0
 private stops=0
 private over=false
 private start=-1
 private landed=-1
 private from?:[number,number]
 private room=0
 private strides=0
 private turn=0
 private radius=Infinity
 private straight=0
 private x=0;private z=0;private yaw=0;private aid=0
 private j=0
 private readonly station:Float64Array
 private feet=new Float32Array(16)
 private ready=false
 private slow=0;private cantered=false;private halts=0
 private readonly efforts:number[]
 constructor(readonly c:Course){
  this.efforts=c.g.flatMap((g,i)=>g.k&&!g.alt?[i]:[])
  const a=this.station=new Float64Array(c.route.length)
  for(let k=1;k<a.length;k++)a[k]=a[k-1]+len(c.route[k-1],c.route[k])
  const near=(i:number)=>nearest(c.route,...c.g[i].p,0,c.route.length)
  this.first=a[near(0)];this.whole=Math.max(1,a[near(c.g.length-1)]-this.first)
 }
 private readonly first:number
 private readonly whole:number
 // Everything new since the last call.
 take(){const list=this.fresh;this.fresh=[];return list}
 private say(kind:Kind,s:Float32Array,gate:number,o:Partial<Moment>={}){
  const clock=s[25]<0?0:s[26],next=Math.min(s[24]||1,this.c.g.length-1)
  const m:Moment={tick:s[0],kind,gate,value:0,faults:this.faults,clock,pace:this.behind(s),done:s[30],left:this.efforts.filter(i=>i>=next).length,stops:this.stops,speed:s[4],...(this.jump?{jump:this.jump}:{}),...o}
  this.moments.push(m);this.fresh.push(m)
 }
 // Seconds behind an even pace round the measured track.
 private behind(s:Float32Array){
  if(s[25]<0||!this.station.length)return 0
  return s[26]-this.c.limit*Math.min(1,Math.max(0,(this.station[this.j]-this.first)/this.whole))
 }
 // Call for each event of a tick, after the simulation has stepped.
 event(e:Told,s:Float32Array){
  const g=this.c.g[e.index]
  switch(e.type){
   case H.Start:if(this.start<0){this.start=e.value;this.say('start',s,0)}break
   case H.TakeOff:{
    const align=Math.max(.5,Math.sin(s[3])*g.d[0]+Math.cos(s[3])*g.d[1]),prev=this.jumps.at(-1)
    const part=g.part,parts=part?this.c.g.filter(q=>q.num===g.num&&!q.alt&&q.k).length:1
    const flown=this.from?len(this.from,[s[1],s[2]]):0
    const related=!!prev&&prev.land>0&&Math.abs(this.turn)*deg<28&&flown<31&&prev.gate<e.index
    this.jump={gate:e.index,label:label(g),kind:fenceKind(g),height:g.h,spread:g.l,part,parts,last:e.index===this.efforts.at(-1),
     room:this.from?this.room:0,strides:this.from?Math.round(this.strides):0,walked:prev?walk(len(this.c.g[prev.gate].p,g.p)-this.c.g[prev.gate].l):0,related,
     turn:this.turn*deg,radius:this.radius,straight:this.straight,
     lift:s[0],speed:s[4],balance:s[11],aid:this.aid,danger:s[44],spot:e.value-takeOff(g,s[4],align),offset:s[22],angle:Math.acos(Math.min(1,align))*deg,
     ...(s[6]<3?{trot:true}:{}),...(e.jump?{report:e.jump}:{}),from:[s[1],s[2]],land:0,to:[s[1],s[2]],peak:0,air:Infinity,leg:-1,plane:0,at:0,touched:false,down:false,wet:false}
    this.jumps.push(this.jump);this.told=e.index;this.say('takeoff',s,e.index);break
   }
   case H.Rattle:{
    const down=s[64+e.index]===(e.plane?e.tick:-e.tick)
    if(this.jump){this.jump.touched=true;if(down){this.jump.down=true;this.jump.fell=s[0]}else if(s[St.Aids]>1)this.jump.rocks=true}
    this.say(down?'knock':'rub',s,e.index,{value:e.value});break
   }
   case H.Rail:{
    this.faults+=e.value
    // A pole may roll for seconds. Later than that it was not that jump: somebody who has lost his way has ridden into a fence behind him.
    const jump=this.jumps.filter(j=>j.gate===e.index&&(!j.land||s[0]-j.land<rolls)).at(-1)
    if(jump&&!jump.down){
     jump.down=jump.touched=true;jump.fell=s[0]
     if(e.limb>=0){jump.leg=e.limb;jump.plane=Math.max(0,e.plane)}
     this.say('knock',s,e.index,{value:e.value,jump})
    }
    this.say('rail',s,e.index,{value:e.value,jump});break
   }
   case H.Water:this.faults+=e.value;if(this.jump)this.jump.wet=true;this.say('splash',s,e.index,{value:e.value});break
   case H.Refusal:this.stops++;this.faults+=e.value;this.jump=undefined;this.told=-1;this.say('stop',s,e.index,{value:e.value,...(e.side===undefined?{}:{side:e.side}),...(e.cause===undefined?{}:{cause:causes[e.cause]??'none'}),...(e.decision?{why:e.decision}:{})});this.again(s);break
   case H.Landing:{
    const j=this.jump;if(!j)break
    this.halts=this.stops;j.land=s[0];j.to=[s[1],s[2]]
    this.say(j.down||j.wet?'land':'clear',s,e.index)
    this.again(s);break
   }
   case H.TimeFaults:case H.WrongWay:this.faults+=e.value;break
   case H.Finish:this.over=true;this.say('finish',s,e.index,{value:e.value,clock:e.elapsed??s[26],status:1});break
   case H.Eliminated:case H.Retired:case H.Withdrawn:if(!this.over){this.over=true;this.say('out',s,e.index,{value:e.value,clock:e.elapsed??s[26],status:e.status??s[29]})}break
   default:{
    const kind=later[e.type];if(!kind)break
    const jump=this.jumps.filter(j=>j.gate===e.index).at(-1)
    if(kind==='judged'&&jump){jump.good=e.value;jump.report={...jump.report,...e.jump}}
    this.say(kind,s,e.index,{value:e.value,...(jump?{jump}:{}),...(e.side===undefined?{}:{side:e.side}),...(e.limb<0?{}:{limb:e.limb}),...(e.cause===undefined?{}:{cause:causes[e.cause]??'none'})})
   }
  }
 }
 private again(s:Float32Array){
  this.landed=s[0];this.from=[s[1],s[2]];this.room=this.strides=this.turn=this.straight=0;this.radius=Infinity
 }
 // Call once after every tick.
 step(s:Float32Array){
  const c=this.c
  if(this.ready){
   const d=Math.hypot(s[1]-this.x,s[2]-this.z),a=Math.atan2(Math.sin(s[3]-this.yaw),Math.cos(s[3]-this.yaw))
   if(s[19]<0){
    this.room+=d;this.turn+=a
    const r=Math.abs(a)>1e-6?d/Math.abs(a):Infinity
    if(d>.01&&r<60)this.straight=0;else this.straight+=d
    if(d>.02&&r<this.radius)this.radius=r
    // Canter strides by the length of each, so that a pair is not cut short by
    // the phase in which the horse landed.
    if(s[6]>=3)this.strides+=d/Math.max(1,s[9])
   }else if(this.jump)this.measure(s)
  }
  this.x=s[1];this.z=s[2];this.yaw=s[3];this.aid=s[23]
  if(c.route.length)this.j=nearest(c.route,s[1],s[2],this.j)
  for(let i=0;i<16;i++)this.feet[i]=s[48+i]
  this.ready=true
  if(this.over||s[25]<0)return
  const i=s[20]
  if(i>0&&i!==this.told&&s[19]<0&&i===s[24]&&s[21]-takeOff(c.g[i],Math.max(3,s[4]))<seen*Math.max(1.5,s[9])){
   this.told=i;this.jump=undefined
   this.say('approach',s,i,{room:Math.max(0,s[21]-takeOff(c.g[i],Math.max(3,s[4])))})
  }
  // A third of a second without canter. After a stop he may trot until he has jumped, out in
  // the country he always may, and nobody who has fallen off is told that the horse trots.
  this.slow=s[19]>=0||s[6]>=3?0:this.slow+1
  if(s[19]<0&&s[6]>=3)this.cantered=true
  if(this.slow===40&&this.cantered&&this.stops===this.halts&&!c.land&&!s[St.Down]){this.cantered=false;this.say('broke',s,s[24],{...(s[St.Tank]&&s[St.Tank]<.3?{cause:'tired'}:{})})}
  if(!this.homeward&&s[24]===this.efforts.at(-1)&&s[19]<0){this.homeward=true;this.jump=undefined;this.say('home',s,s[24])}
  // Past half way, and an even pace from here no longer reaches the time.
  if(!this.warned&&s[19]<0&&s[30]>=this.efforts.length*.5&&this.behind(s)>.6){this.warned=true;this.say('clock',s,s[24],{value:this.behind(s)})}
 }
 // The path of each hoof over each rail, from its place before and after the tick.
 private measure(s:Float32Array){
  const j=this.jump!,g=this.c.g[j.gate]
  j.peak=Math.max(j.peak,s[17])
  if(g.k===2||g.k===6)return
  const place=(u:number,v:number,a:number,f:Float32Array,k:number)=>{
   const x=u+f[k]*Math.sin(a)+f[k+2]*Math.cos(a)-g.p[0],z=v+f[k]*Math.cos(a)-f[k+2]*Math.sin(a)-g.p[1]
   return [x*g.d[0]+z*g.d[1],f[k+1],x*g.d[1]-z*g.d[0]]
  }
  for(let leg=0;leg<4;leg++)for(let plane=0;plane<(g.l>.01?2:1);plane++){
   const at=plane?g.l:0,a=place(this.x,this.z,this.yaw,this.feet,leg*4),b=place(s[1],s[2],s[3],s,48+leg*4)
   if(a[0]>=at||b[0]<at)continue
   const t=(at-a[0])/(b[0]-a[0]),air=a[1]+t*(b[1]-a[1])-(g.h-(!plane&&g.l>.01?.11:0))-.046
   if(air<j.air){j.air=air;j.leg=leg;j.plane=plane;j.at=a[2]+t*(b[2]-a[2])}
  }
 }
}

type Rideable={finished:boolean,s:Float32Array,course:Course,step:(cmd:never,cb:(e:RideEvent)=>void)=>void,rec:{ticks:number}}
// Reads a stored ride from its first tick to its last.
export function read(run:Rideable,idle:()=>unknown){
 const r=new Reader(run.course)
 while(!run.finished&&run.s[0]<run.rec.ticks){run.step(idle() as never,e=>r.event(e,run.s));r.step(run.s)}
 return r
}

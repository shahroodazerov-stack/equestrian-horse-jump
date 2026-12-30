import {Rails} from './rail-motion'
import {stuckAt} from './interface/idle-hand'
import {Ground as Footing} from './physics/ground'
import {Water} from './physics/water'
import {Brush} from './physics/brush'
import {belongs} from './nature/run-of'
import {newPlant,plantStep,type Plant,type Shoes,type Touch} from './plant'
import {aim,newSight,trackSight,type Sight} from './sight'
import {newRegard,regard,regardOf,type Regard} from './people/ride-look'
import type {Impression} from './footing'
import {Course,suggested,type P,terrain} from '../content/courses'
import {Happens,unpackAssists,St} from '../content/ride-events'
import {neutral,type Mount} from '../content/horse'
import {asLaid,drawnFor} from '../content/small'
import {builtOf,floorsOf} from './physics/over'
import {potsOf} from './arena/fence-pots'
import {hangsOf} from './nature/fence-names'
import {Crash} from './ride/crash'
import type {Footed} from './ride/footing'
import type {Landed,LandedKept} from './horse/landed'
import type {Felt} from './horse/felt'
import {Core,coreVersion,ownBody,plainTack,solidGround,engineFences,type Tack,type Things} from './ride/core'
import {court,followTest} from './ride/court'
import {LATER} from './jump/landing'
import {SharedTurn} from './ride/shared-turn'
import {Steady,steady} from './ride/steady'
import {Straight} from './ride/straight'
import {roomToTurn,roundAgain,skirt,wheelAway} from './ride/round-again'
import {ratedVersion} from './riding-core'
import {Sim,Controls,RideEvent,empty,hash,nearest,followLine,seedOf} from './sim'
import {Judge,judging,judgingOf} from './dressage'
import type {Ground,Ride} from './vault'
import {clip} from './mesh'
import {since as landings} from './jump/landing'
import {furrows,type Slide} from './jump/stop'
import {eventKey,reduceSheet} from './judging'
// `wasm` is the module of the ride's own revision, see coreOf in riding-core.ts.
// Without a version it is the rated riding, which stills and studies use.
// What a ride of revision 22 and up needs beside the course. All of it is saved
// with the ride, so a replay does not ask how the horse is today.
export type Day={version?:number,mount?:Mount,ground?:Ground,things?:Things,tack?:Tack,built?:number[][],floor?:number[][],nature?:0|1,taught?:number[],known?:number[],pots?:number[][],hangs?:number[][]}
type JudgeSnap={
 marks:Judge['marks'],id:string,revision:number,j:number,index:number,hold:number,start:number,errors:number,lastStep:number,
 beat:number,changes:number,progress:number,sum:[number,number,number,number],n:number,coverage:number,prev:number,total:number,
 lastAngle:number,travel:number,samples:number,own:number,saluteTick:number,close:boolean,astray:number,last:number,round:number,turned:number,clean:number
}
export type Snapshot={
 state:Uint8Array,move:number,flat:Float64Array,judge?:JudgeSnap,landed?:LandedKept,
 _buf?:Uint8Array,_landed?:LandedKept
}
const REGARD_LEN=newRegard().length,TURN_CAP=10,PLANT_F64=16*4+5+4*(1+TURN_CAP)+13+29+4,SLOT_F64=PLANT_F64+7+5+REGARD_LEN
const SHOE_LEFT=6
function packFlat(dst:Float64Array,p:Plant,travel:number,advance:number,prepared:number,demand:number,tilt:number,prevTilt:number,stands:number,sight:Sight,reg:Regard){
 let o=0
 for(let i=0;i<4;i++)dst[o++]=p.angle[i]
 for(let i=0;i<4;i++)dst[o++]=p.before[i]
 for(let i=0;i<4;i++)dst[o++]=p.release[i]
 for(let i=0;i<4;i++)dst[o++]=p.stood[i]
 const xl=p.x.length;dst[o++]=xl
 for(let i=0;i<4;i++)dst[o++]=i<xl?p.x[i]:0
 for(let i=0;i<4;i++)dst[o++]=p.v[i]
 for(let i=0;i<4;i++){
  const t=p.turns[i],tl=Math.min(TURN_CAP,t.length);dst[o++]=tl
  for(let k=0;k<TURN_CAP;k++)dst[o++]=k<tl?t[k]:0
 }
 for(let i=0;i<4;i++)dst[o++]=p.on[i]
 for(let i=0;i<4;i++)dst[o++]=p.last[i]
 dst[o++]=p.down
 for(let i=0;i<4;i++)dst[o++]=p.high[i]
 for(let i=0;i<4;i++)dst[o++]=p.way[i]
 const pl=p.past.length;dst[o++]=pl
 for(let i=0;i<4;i++){
  const q=i<pl?p.past[i]:undefined
  if(q){dst[o++]=1;dst[o++]=q.x;dst[o++]=q.high}else{dst[o++]=0;dst[o++]=0;dst[o++]=0}
 }
 const tl=p.touch.length;dst[o++]=tl
 for(let i=0;i<4;i++){
  const q=i<tl?p.touch[i]:undefined
  if(q){dst[o++]=1;dst[o++]=q.gone;dst[o++]=q.before;dst[o++]=q.near.x;dst[o++]=q.near.high;dst[o++]=q.far.x;dst[o++]=q.far.high}
  else{dst[o++]=0;dst[o++]=0;dst[o++]=0;dst[o++]=0;dst[o++]=0;dst[o++]=0;dst[o++]=0}
 }
 for(let i=0;i<4;i++)dst[o++]=p.up[i]
 for(let i=0;i<4;i++)dst[o++]=p.upped[i]
 for(let i=0;i<4;i++)dst[o++]=p.pace[i]
 for(let i=0;i<4;i++)dst[o++]=p.off[i]
 for(let i=0;i<4;i++)dst[o++]=p.left[i]
 dst[o++]=p.gait;dst[o++]=p.since
 let bits=0;for(let i=0;i<4;i++){if(p.stands[i])bits|=1<<i;if(p.aloft[i])bits|=1<<(i+4)}
 dst[o++]=bits
 for(let i=0;i<4;i++)dst[o++]=p.held[i]
 for(let i=0;i<4;i++)dst[o++]=p.was[i]
 dst[o++]=travel;dst[o++]=advance;dst[o++]=prepared;dst[o++]=demand;dst[o++]=tilt;dst[o++]=prevTilt;dst[o++]=stands
 for(let i=0;i<5;i++)dst[o++]=sight[i]
 for(let i=0;i<REGARD_LEN;i++)dst[o++]=reg[i]
}
function unpackPlant(src:Float64Array,p:Plant){
 let o=0
 for(let i=0;i<4;i++)p.angle[i]=src[o++]
 for(let i=0;i<4;i++)p.before[i]=src[o++]
 for(let i=0;i<4;i++)p.release[i]=src[o++]
 for(let i=0;i<4;i++)p.stood[i]=src[o++]
 const xl=src[o++];p.x.length=xl
 for(let i=0;i<4;i++){const v=src[o++];if(i<xl)p.x[i]=v}
 for(let i=0;i<4;i++)p.v[i]=src[o++]
 for(let i=0;i<4;i++){
  const tl=src[o++],t=p.turns[i];t.length=tl
  for(let k=0;k<TURN_CAP;k++){const v=src[o++];if(k<tl)t[k]=v}
 }
 for(let i=0;i<4;i++)p.on[i]=src[o++]
 for(let i=0;i<4;i++)p.last[i]=src[o++]
 p.down=src[o++]
 for(let i=0;i<4;i++)p.high[i]=src[o++]
 for(let i=0;i<4;i++)p.way[i]=src[o++]
 const pl=src[o++];p.past.length=pl
 for(let i=0;i<4;i++){
  const has=src[o++],x=src[o++],high=src[o++]
  if(i<pl)p.past[i]=has?{x,high}:undefined!
 }
 const tl=src[o++];p.touch.length=tl
 for(let i=0;i<4;i++){
  const has=src[o++],gone=src[o++],before=src[o++],nx=src[o++],nh=src[o++],fx=src[o++],fh=src[o++]
  if(i<tl)p.touch[i]=has?{gone,before,near:{x:nx,high:nh},far:{x:fx,high:fh}}:undefined
 }
 for(let i=0;i<4;i++)p.up[i]=src[o++]
 for(let i=0;i<4;i++)p.upped[i]=src[o++]
 for(let i=0;i<4;i++)p.pace[i]=src[o++]
 for(let i=0;i<4;i++)p.off[i]=src[o++]
 for(let i=0;i<4;i++)p.left[i]=src[o++]
 p.gait=src[o++];p.since=src[o++]
 const bits=src[o++]
 for(let i=0;i<4;i++){p.stands[i]=!!(bits&(1<<i));p.aloft[i]=!!(bits&(1<<(i+4)))}
 for(let i=0;i<4;i++)p.held[i]=src[o++]
 for(let i=0;i<4;i++)p.was[i]=src[o++]
 return o
}
function copyJudge(j:Judge):JudgeSnap{
 return {
  marks:j.marks.slice(),id:j.id,revision:j.revision,j:j.j,index:j.index,hold:j.hold,start:j.start,errors:j.errors,lastStep:j.lastStep,
  beat:j.beat,changes:j.changes,progress:j.progress,sum:[j.sum[0],j.sum[1],j.sum[2],j.sum[3]],n:j.n,coverage:j.coverage,prev:j.prev,total:j.total,
  lastAngle:j.lastAngle,travel:j.travel,samples:j.samples,own:j.own,saluteTick:j.saluteTick,close:j.close,astray:j.astray,last:j.last,round:j.round,turned:j.turned,clean:j.clean
 }
}
function restoreJudge(j:Judge,s:JudgeSnap){
 j.marks=s.marks.slice();j.id=s.id;j.revision=s.revision;j.j=s.j;j.index=s.index;j.hold=s.hold;j.start=s.start;j.errors=s.errors;j.lastStep=s.lastStep
 j.beat=s.beat;j.changes=s.changes;j.progress=s.progress;j.sum=[s.sum[0],s.sum[1],s.sum[2],s.sum[3]];j.n=s.n;j.coverage=s.coverage;j.prev=s.prev;j.total=s.total
 j.lastAngle=s.lastAngle;j.travel=s.travel;j.samples=s.samples;j.own=s.own;j.saluteTick=s.saluteTick;j.close=s.close;j.astray=s.astray;j.last=s.last;j.round=s.round;j.turned=s.turned;j.clean=s.clean
}
function makeShoes():Shoes{
 return Object.assign([0,0,0,0],{stood:[0,0,0,0],on:[0,0,0,0],touch:[] as (Touch|undefined)[],up:[0,0,0,0],left:[0,0,0,0]})
}
// Takes a finished ride up again at one moment and hands over the reins. The
// horse, the ground and everything before are the same. What comes after is
// practice: `from` says so, and it counts for no record.
export function again(wasm:WebAssembly.Module,ride:Ride,tick:number,ring?:Things){
 // The ride kept only the things that he minded. All the others are put back,
 // unless the ring is dressed in another way now and it would have gone otherwise.
 if(ring?.length){
  const own=ride.things??[],same=new Set(own.map(o=>o.slice(0,3).join())),all=[...own.map(o=>o.slice(0,3) as Things[number]),...ring.filter(t=>!same.has(t.join()))]
  const full=upTo(wasm,ride,tick,all),plain=upTo(wasm,ride,tick,own)
  return full.s.every((n,i)=>Object.is(n,plain.s[i]))?full:plain
 }
 return upTo(wasm,ride,tick,ride.things)
}
function upTo(wasm:WebAssembly.Module,ride:Ride,tick:number,things?:Things){
 const {c,horse,help,version,mount,ground,tack}=ride,run=new Run(wasm,c,horse,help,ride.fatigue,ride.start,undefined,{version,mount,ground,things,tack,built:ride.built,floor:ride.floor,nature:ride.nature??0,taught:ride.taught,known:ride.known,pots:ride.pots,hangs:ride.hangs})
 let k=0,input=empty()
 run.follow=false
 if(ride.wide)run.rec.wide=true
 while(run.s[0]<tick&&!run.finished){
  if(ride.steps[k]?.tick===run.s[0]+1)input=ride.steps[k++].input
  run.step([...input] as Controls)
 }
 run.rec.follow=run.follow=ride.follow;run.from=run.s[0]
 return run
}
const closed=(log:readonly RideEvent[])=>{const last=log.at(-1);return !!last&&(last.type===Happens.Finish||last.type===Happens.Eliminated)}
// Metres, as APART in web/jump/landing.ts.
const apart=.20
export class Run{
 from=0
 line?:[number,number][];sim:Sim|Core;judge?:Judge;rec:Ride;j=0;snaps:Snapshot[]=[];cursor=0;active:Controls=empty();replaying=false;follow=false;steadies=false;straight=0;hand=0;gives=false;starts=false;private wished=-1e4;private steady=new Steady();private seat=new Straight();quiet=0 // how much less pace than the rider asks for
 // The turns are asked of him while the line is lent to him.
 shares?:SharedTurn
 readonly version:number;attempt=0
 private snapPool:Snapshot[]=[]
 // The boards, where the ring is as small as the real one.
 private get hall(){const {id}=this.course;return asLaid(id)?drawnFor(id):undefined}
 constructor(wasm:WebAssembly.Module,public course:Course,horse:number,help:number,fatigue=0,start=0,ride?:Ride,day:Day={}){
  this.version=ride?.version??day.version??ratedVersion
  const mount=ride?ride.mount:day.mount??neutral,ground=ride?ride.ground:day.ground??{grip:1,deep:0,seed:seedOf(course,this.version)},things=ride?ride.things:day.things
  const tack=this.version<ownBody?undefined:ride?ride.tack:{...plainTack,...day.tack},built=this.version<ownBody?undefined:ride?.built??day.built??builtOf(course),floor=this.version<solidGround?undefined:ride?.floor??day.floor??floorsOf(course)
  // Whether the horse shows his nature, see `Nature` in sim/ride30.cpp. A ride from before says nothing.
  const nature=this.version<solidGround||course.mode===1?undefined:ride?ride.nature:day.nature??(this.version<32?undefined:1)
  const known=this.version<34||course.mode===1?undefined:ride?ride.known:day.known
  const taught=this.version<34||course.mode===1?undefined:ride?ride.taught:day.taught
  const pots=this.version<engineFences||course.mode===1?undefined:ride?.pots??day.pots??potsOf(course),hangs=this.version<engineFences||course.mode!==2?undefined:ride?.hangs??day.hangs??hangsOf(course)
  this.rails=new Rails(course,this.version>=ownBody&&course.mode!==1,built,floor,pots,hangs)
  this.ground=new Footing(course,ground);this.water=new Water(course);this.brush=new Brush(course);belongs(this.rails,this)
  this.sim=this.version<coreVersion?new Sim(wasm,course,horse,start,fatigue,this.version):new Core(wasm,course,{traits:mount,ground,seed:ground?.seed,fatigue,start,things,tack,built,floor,nature,taught,known,pots,hangs})
  if(course.mode===1)this.judge=new Judge(course.id,ride?ride.choreography??1:judgingOf(this.version))
  if(this.version>=coreVersion&&(this.sim as Core).version!==this.version)throw Error('The module is another riding')
  this.follow=(this.version<22?help===0:unpackAssists(help).eye===2)&&!this.judge
  this.rec=ride||{id:Date.now().toString(36),c:course,horse,help,version:this.version,choreography:course.mode===1?judgingOf(this.version):judging,hash:hash(course),fatigue,start,steps:[],marks:[],events:[],result:{time:0,score:0,status:0},time:Date.now(),ticks:0,follow:this.follow,...(this.version<coreVersion?{}:{mount:{...mount!},ground:{...ground!}}),...(tack?{tack,built,...(floor?{floor}:{}),...(pots?{pots}:{}),...(hangs?{hangs}:{}),...(nature?{nature}:{}),...(taught?.some(v=>v)?{taught:[...taught]}:{}),...(known?.some(v=>v)?{known:[...known]}:{})}:{})}
  this.replaying=!!ride;this.checkpoint()
 }
 // Nobody looks at this one: only the ride itself, without poles, ground, water and the look of
 // the rider, for who counts a finished round. It cannot be wound back.
 bare=false
 // Transient view data. Replaying from a checkpoint may visit a tick
 // many times. Keep one ordered contact stream outside the score file.
 // How much of the rider’s preparation actually happened on the ground.
 // A late button press can trigger takeoff with no preceding gather.
 // Carry that fraction into flight and store it with the seek checkpoint.
 prepared=0
 // Two short responses at the 120 Hz simulation cadence. The horse's
 // lean follows the turn without changing the actual path or foot anchors.
 // Save both stages and the prior output so seeking can also interpolate.
 readonly rails:Rails
 // How he comes down in a fence.
 crash?:Crash
 // He has stumbled or slipped and looks for his feet: horse/falls.ts draws it.
 private footed?:Footed
 private readonly footedA:Footed={tick:-1,now:undefined!,was:undefined,x:0,y:0,v:0,yaw:0}
 private readonly footedB:Footed={tick:-1,now:undefined!,was:undefined,x:0,y:0,v:0,yaw:0}
 private footedFlip=0
 get footing():Footed|undefined{
  const s=this.s;if(this.footed?.tick===s[0])return this.footed
  const now=this.sim instanceof Core?this.sim.footing():undefined
  if(!now)return this.footed=undefined
  const prev=this.footed
  this.footedFlip^=1
  const slot=this.footedFlip?this.footedA:this.footedB
  slot.tick=s[0];slot.now=now;slot.was=prev?.tick===s[0]-1?prev.now:undefined
  slot.x=s[1];slot.y=s[33];slot.v=s[2];slot.yaw=s[3]
  return this.footed=slot
 }
 // The landing by his own weight, for the picture alone. Who draws the ride puts it here: horse/feature.ts.
 landed?:Landed
 // What the rider has of him in every tick. From the same place.
 felt?:Felt
 // What the hoofs have done to the ground so far, see physics/ground.ts.
 readonly ground:Footing
 // The water around the horse, see physics/water.ts.
 readonly water:Water
 // What went through the green of a brush fence.
 readonly brush:Brush
 private plant=newPlant()
 private readonly shoesOut=makeShoes()
 private fillShoes(s:Float32Array,o:Shoes):Shoes{
  const p=this.plant,lag=clip(this.s[0]-s[0])
  const stood=o.stood!,on=o.on!,touch=o.touch!,up=o.up!,left=o.left!
  for(let i=0;i<4;i++){
   const a=p.angle[i];o[i]=a+(p.before[i]-a)*lag
   const st=p.stood[i];stood[i]=st>=0?st-lag:p.off[i]>0&&p.off[i]<SHOE_LEFT?99:st
   const onV=p.on[i]+p.held[i];on[i]=onV+(p.last[i]+p.was[i]-onV)*lag
   const u=p.up[i];up[i]=u+(p.upped[i]-u)*lag
   const lf=p.left[i]-lag;left[i]=lf>0?lf:0
  }
  const tl=p.touch.length;touch.length=tl
  for(let i=0;i<tl;i++)touch[i]=p.touch[i]
  return o
 }
 shoesAt(s=this.s,out?:Shoes){return this.fillShoes(s,out??makeShoes())}
 shoesInto(s=this.s){return this.fillShoes(s,this.shoesOut)}
 private demand=0
 private tilt=0
 private stands=30 // ticks since he came down, for the lean
 private previousTilt=0
 leanAt(s=this.s){
  const lag=clip(this.s[0]-s[0])
  return this.tilt+(this.previousTilt-this.tilt)*lag
 }
 // Signed travel for the tracking shot on the arena screen. Leave the
 // competition state and saved ride format alone. Rebuild on replay.
 private travel=0
 private advance=0
 travelAt(s=this.s){
  return this.travel-clip(this.s[0]-s[0])*this.advance
 }
 private sight=newSight()
 private regard=newRegard() // where the rider looks and turns, see people/ride-look.ts
 private readonly lookOut={eye:0,head:0,rider:undefined as unknown as ReturnType<typeof regardOf>}
 lookAt(s=this.s,out?:{eye:number,head:number,rider:ReturnType<typeof regardOf>}){
  const lag=clip(this.s[0]-s[0]),a=this.sight
  const eye=a[0]+lag*(a[3]-a[0]),head=a[2]+lag*(a[4]-a[2]),rider=regardOf(this.regard,lag)
  if(out){out.eye=eye;out.head=head;out.rider=rider;return out}
  return {eye,head,rider}
 }
 lookInto(s=this.s){return this.lookAt(s,this.lookOut)}
 private collected=0
 private sliding?:Slide&{told?:boolean}
 private contacts:Impression[]=[]
 private planted:(Impression|undefined)[]=[]
 restoreFooting(press:(m:Impression)=>void){
  for(const m of this.contacts){
   if(m.tick>this.s[0])break
   press(m)
  }
 }
 get s(){return this.sim.state}
 // Use the event record so a seek into a recovery looks the same
 // as a continuous pass over the fence, even at fractional ticks.
 landingAt(s=this.s){
  return s[19]<0?this.sinceTouchdown(s):Infinity
 }
 // From how long he is in the air follows how fast he goes up and comes down.
 private weighs(){return Math.max(0,Math.min(1,(4.905*this.s[43]-1.9)/1.9))}
 // An unprepared second takeoff may interrupt the previous recovery.
 // Keep that clock for the rider only. A replay can already contain
 // the next contact event, even when displaying the last airborne tick.
 sinceTouchdown(s=this.s){
  if(s[43]>0){
   const events=this.rec.events
   for(let i=events.length-1;i>=0;i--){
    const e=events[i]
    if(e.type===12&&s[0]>=e.tick-(s[19]<0?1:0))return Math.max(0,(s[0]-e.tick)/120)
   }
  }
  return Infinity
 }
 get finished(){return !!(this.s[29]||this.judge?.done)}
 get score(){return this.judge?this.judge.score:this.s[27]}
 // The way around and back to a fence after a stop. Whoever rides with help is
 // taken along it as long as he leaves the reins alone. What the help does is
 // saved with the ride like the hands of the rider.
 round?:P[]
 private back=0                     // since when he steps back to have room for it, 0 before the rider wants to go on
 private fence=0
 private nose=0                     // for how long he has stood there after he had gone on
 private stood=0                    // the fence that he stopped at, which need not be the one he goes back to
 private get guided(){return !this.judge&&this.version>=23&&this.rec.help%3>0}
 // From the first wish to go on: a few steps back, then around.
 private comeAgain(cmd:Controls){
  const s=this.s,g=this.course.g[this.fence]
  // In the air over the wrong fence the way back has only begun.
  if(s[19]>=0&&(this.version<30||this.j>12)||this.j>=this.round!.length-3)return this.rejoin()
  // He walked up to the fence again instead of round, and stands with his nose at it. Then he goes back once more.
  this.nose=this.back<0&&s[4]<.3&&s[19]<0&&this.j<12?this.nose+1:0
  if(this.nose>120)this.back=this.nose=0
  if(this.back<0){
   // Whoever has lent the line comes back in a quiet canter: at a gallop the bend is too wide for him.
   if((this.course.mode===2||this.follow)&&this.version>=30&&Math.abs(cmd[0])<.05&&this.j<this.round!.length-30&&s[4]>6){cmd[1]=Math.min(cmd[1],-.6);cmd[2]=0;cmd[3]=Math.max(cmd[3],.6);cmd[5]&=~1}
   return
  }
  if(Math.abs(cmd[0])>.05||cmd[5]&64)return this.rejoin()
  // A leg is a wish to go on like any other. Whoever has the legs himself gives nothing else, and once he pushed
  // his horse into the fence with them until the time was up.
  if(!this.back){if(!(cmd[5]&1)&&cmd[1]<.05&&!cmd[8]&&!cmd[9])return;this.back=s[0]}
  // He needs the room in front of the fence that he stands at. Where his own is another one, this one
  // may have stopped him from either side.
  // If he ran past close beside it before he stopped, steps back would take him into its wing.
  const at=this.course.g[this.stood],ahead=(at.p[0]-s[1])*at.d[0]+(at.p[1]-s[2])*at.d[1],beside=Math.abs((at.p[0]-s[1])*at.d[1]-(at.p[1]-s[2])*at.d[0]),far=this.stood!==this.fence?Math.abs(ahead):ahead<0&&beside<3?roomToTurn:ahead
  if(far<roomToTurn&&s[0]-this.back<480){cmd[1]=cmd[2]=cmd[8]=cmd[9]=0;cmd[5]=cmd[5]&~1|64;return}
  const field=this.course.mode===2?this.course.g:undefined
  this.back=-1;cmd[5]|=1;this.round=this.stood===this.fence?roundAgain([s[1],s[2]],g,field,false,undefined,undefined,8,false,field?undefined:this.course.g,this.hall):wheelAway([s[1],s[2]],s[3],at,g,field,this.course.g,this.hall);this.j=0
 }
 private tours:number[]=[] // ways back that the lent line has shown him, for each fence
 // Whoever rode past his fence, or over another one, is shown the way back to it at
 // once, before the fence after it is the wrong one. He is moving, so he need not step back first.
 // Across the country only the lent line turns back: who steers himself finds his own way.
 private rodePast(wrong=false){
  const s=this.s,at=Math.round(s[24]),g=this.course.g[at]
  const field=this.course.mode===2,ring=this.course.mode===0||this.follow&&this.course.mode===3
  if(!this.guided||this.version<30||!ring&&!(field&&this.follow)||!g?.k||s[25]<0||s[29])return
  // The fence that he jumped may stand on the same line, and then his own is right ahead.
  if(wrong){
   const dx=g.d[0],dy=g.d[1],x=s[1]-g.p[0],y=s[2]-g.p[1],before=-x*dx-y*dy
   if(before>9&&before<30&&Math.abs(x*dy-y*dx)<2&&Math.sin(s[3])*dx+Math.cos(s[3])*dy>.9)return
  }
  if(!wrong){
   // A horse that keeps to the line for his rider may have found it only behind the fence, and then
   // he has to go back from farther away. Not to a fence that the line leaves out.
   const dx=g.d[0],dy=g.d[1],x=s[1]-g.p[0],y=s[2]-g.p[1],past=x*dx+y*dy,most=this.follow?60:14,aside=this.follow?45:16
   if(s[19]>=0||s[4]<2.5||past<5||past>most||Math.abs(x*dy-y*dx)>aside||Math.sin(s[3])*dx+Math.cos(s[3])*dy<.5||this.j<=nearest(this.path,g.p[0],g.p[1],0,this.path.length))return
   // Last, because it walks the whole line: he has hardly ever ridden past.
   if(this.follow&&!this.path.some(([u,v])=>Math.hypot(u-g.p[0],v-g.p[1])<2))return
  }
  // Twice is enough: after that he rides on, instead of round one fence until the time is up.
  if(!wrong&&this.follow){
   this.tours[at]=(this.tours[at]??0)+1
   if(this.tours[at]!>2)return
  }
  this.fence=at;this.back=-1;const way=roundAgain([s[1],s[2]],g,field?this.course.g:undefined,true,s[3],this.course.g,s[4]>5.8&&!this.hall?11:8,false,this.hall?this.course.g:undefined,this.hall)
  this.round=field||this.hall?way:skirt(way,g,this.course.g);this.j=0
 }
 // Of a hundred poles that somebody new has down, ninety-nine lie on spreads that he met half a metre too close, in a canter
 // too slow to reach over them. An upright forgives both. So the same help lets him come to a spread a little
 // more forward, and in the strides that are left it asks for longer or shorter ones, as far as they can still change anything.
 private fits(cmd:Controls){
  const s=this.s,g=this.course.g[Math.round(s[24])];if(!g||!(g.l>.3))return
  let pace=cmd[1]+.5*clip((6.6-s[4])/.5,-1,1);const left=s[St.Left]
  if(left>.6&&left<8){const t=.4*left,reach=.7*left*(1-(1-Math.exp(-t))/t);pace+=.4*(s[St.Miss]-.12)/Math.max(.25,reach)}
  cmd[1]=Math.round(clip(pace,-1,1)*64)/64
 }
 // The line goes over the fence, and he stands before it with his nose at the wing: he stepped back himself and went on
 // straight at it. The lent line would push him into it until the time is up, so it begins once more like after a stop.
 private pushes(){
  const s=this.s,at=Math.round(s[24]),g=this.course.g[at]
  if(!this.follow||!this.guided||this.version<30||this.round||!stuckAt(s,g)){this.nose=0;return}
  if(++this.nose<120)return
  this.nose=0;this.stood=this.fence=at;this.back=0;this.round=roundAgain([s[1],s[2]],g,this.course.mode===2?this.course.g:undefined);this.j=0
 }
 private rejoin(){
  this.round=undefined
  const g=this.course.g[Math.max(0,Math.round(this.s[24]))]
  this.j=nearest(this.path,...(g?g.p:[this.s[1],this.s[2]] as P),0,this.path.length)
 }
 get path(){return this.round||this.line||this.judge?.m?.path||suggested(this.course,!!this.rec.wide)}
 private allocSnapSlot(k:number,byteLen:number):Snapshot{
  const pool=this.snapPool
  if(k>=pool.length){
   const chunk=pool.length===0&&k===0?1:Math.max(64,pool.length,k+1-pool.length)
   const slotBytes=pool.length===0&&k===0?Math.max(4096,byteLen):Math.max(8192,byteLen)
   const flatSlab=new Float64Array(chunk*SLOT_F64)
   const byteSlab=new Uint8Array(chunk*slotBytes)
   for(let i=0;i<chunk;i++){
    const buf=byteSlab.subarray(i*slotBytes,(i+1)*slotBytes)
    pool.push({state:buf.subarray(0,0),move:0,flat:flatSlab.subarray(i*SLOT_F64,(i+1)*SLOT_F64),_buf:buf})
   }
  }
  const slot=pool[k]
  if(slot._buf&&slot._buf.byteLength>=byteLen){
   if(slot.state.buffer!==slot._buf.buffer||slot.state.byteOffset!==slot._buf.byteOffset||slot.state.byteLength!==byteLen)slot.state=slot._buf.subarray(0,byteLen)
  }else{
   const buf=slot._buf=new Uint8Array(Math.max(byteLen,8192))
   slot.state=buf.subarray(0,byteLen)
  }
  return slot
 }
 checkpoint(){
  const k=this.s[0]/240,move=this.replaying?this.cursor:this.rec.steps.length
  let slot:Snapshot
  if(this.sim instanceof Core){
   const n=this.sim.snapshotSize()
   slot=this.allocSnapSlot(k,n)
   this.sim.snapshotCopy(slot.state,n)
  }else{
   const raw=this.sim.snapshot()
   slot=this.allocSnapSlot(k,raw.length)
   slot.state.set(raw)
  }
  slot.move=move
  slot.judge=this.judge?copyJudge(this.judge):undefined
  slot.landed=this.landed?(slot._landed=this.landed.keepInto(slot._landed)):undefined
  packFlat(slot.flat,this.plant,this.travel,this.advance,this.prepared,this.demand,this.tilt,this.previousTilt,this.stands,this.sight,this.regard)
  this.snaps[k]=slot
 }
 // A replay that nobody drew until now, and that stands in the middle of a landing perhaps: the last seconds once more, with it. No jump
 // and its landing together last as long as two checkpoints. What was kept for later knows nothing of a landing either.
 relives(){
  const now=this.s[0];if(!this.replaying||!now)return
  this.snaps.length=Math.max(1,Math.floor(now/240)-1);this.seek(now)
 }
 seek(tick:number){
  tick=clip(Math.round(tick),0,this.rec.ticks)
  let k=Math.floor(tick/240);while(!this.snaps[k]&&k>0)k--
  const item=this.snaps[k],f=item.flat
  let o=unpackPlant(f,this.plant)
  this.travel=f[o++];this.advance=f[o++];this.prepared=f[o++]
  this.demand=f[o++];this.tilt=f[o++];this.previousTilt=f[o++];this.stands=f[o++]
  for(let i=0;i<5;i++)this.sight[i]=f[o++]
  for(let i=0;i<REGARD_LEN;i++)this.regard[i]=f[o++]
  this.footed=undefined
  this.sim.restore(item.state);this.cursor=item.move
  this.landed?.back(item.landed);this.felt?.back()
  if(this.judge&&item.judge)restoreJudge(this.judge,item.judge)
  this.active=this.rec.steps[this.cursor-1]?.input||empty()
  while(this.s[0]<tick&&!this.finished)this.step(empty())
 }
 private stepOnEvent?:(e:RideEvent)=>void
 private readonly onSimEvent=(e:RideEvent)=>{
  const s=this.s,judge=this.judge,rec=this.rec
  if(e.type===1){
   judge?.onStep(e.limb,e.tick,s[10])
   if(e.tick>this.collected){
    const landing=!judge&&!!(e.limb%2)&&(s[19]>.69||this.landingAt()<.16)
    // The leading forefoot of a landing is drawn a little farther on and later (web/jump/landing.ts):
    // its print, its sound and the sand it throws belong under it.
    const second=landing&&this.rec.version>=25&&(e.limb-2)*s[8]>0
    if(second){e.u+=apart*Math.sin(s[3]);e.v+=apart*Math.cos(s[3])}
    const m:Impression={x:e.u,v:e.v,dir:s[3],tick:e.tick,limb:e.limb,speed:e.value}
    if(second)m.late=LATER
    if(!judge){
     m.landing=landing
     // The hind feet come down a third of a second later, with less.
     const after=this.landingAt();if(m.landing||after<.5)m.hard=(m.landing?1:.6)*this.weighs()
     this.planted[e.limb]=m
    }
    // While he stops in front of a fence his hooves slide: jump/stop.ts.
    const slide=this.sliding;if(slide&&e.tick>=slide.tick&&e.tick<slide.tick+90){m.furrows=[...slide.told?[]:furrows(slide),...e.limb%2?furrows(slide,m):[]];slide.told=true}
    this.contacts.push(m);e.impression=m
   }else{
    for(let j=this.contacts.length-1;j>=0&&this.contacts[j].tick>=e.tick;j--){
     const m=this.contacts[j]
     if(m.tick===e.tick&&m.limb===e.limb){e.impression=m;e.u=m.x;e.v=m.v;break}
    }
   }
  }
  if(judge&&e.type===13)judge.onChange(e.value)
  if(e.type===7)this.sliding=!judge&&!e.side&&this.version>=landings&&this.course.mode!==2?{tick:e.tick,x:s[1],v:s[2],dir:s[3],from:s[4],far:s[21]}:undefined
  if(!this.replaying&&e.type!==1){
   if(e.type===3||e.type===7)this.attempt++
   if(e.type===7&&!e.side&&this.guided&&s[29]===0){const g=this.course.g,next=Math.round(s[24]);this.stood=e.index;this.fence=this.version<30||g[e.index].num===g[next]?.num?e.index:next;this.back=0;this.round=roundAgain([s[1],s[2]],g[this.fence],this.course.mode===2?this.course.g:undefined,false,undefined,undefined,8,false,this.hall?this.course.g:undefined,this.hall);this.j=0}
   if(!this.round&&(e.type===15||e.type===7&&e.side&&this.course.mode===2))this.rodePast(true)
   e.id=eventKey(e);e.attempt=this.attempt
   if(e.type===9||e.type===11){e.elapsed=s[26];e.status=s[29]}
   if(e.type===3||e.type===7){
    e.approach=[s[4],s[11],s[21],s[22],s[44],s[8],s[9]]
    // From 22 on the horse gives his own reason, in `cause`.
    if(e.type===7&&this.version<coreVersion){
     const g=this.course.g[e.index]
     e.decision=s[4]<(g.k===2?5.25:4.03)?'pace':Math.abs(s[22])>g.w*.5-.17?'line':Math.cos(s[3])*g.d[1]+Math.sin(s[3])*g.d[0]<.775?'angle':'request'
    }
   }
   if(e.type===4&&this.course.mode===2)e.workload=s[12]
   // Where the horse was when the rider left it: place, heading, speed, height, stride, lead.
   if(e.type===30)e.approach=[s[1],s[2],s[3],s[4],s[33],s[7],s[8]]
   // He can slip or lose a stirrup in the very step in which the judge ends the round. That is
   // seen and heard, but the sheet is closed by then.
   if(!closed(rec.events))rec.events.push(e)
  }
  this.stepOnEvent?.(e)
 }
 step(cmd:Controls,onEvent?:(e:RideEvent)=>void){
  if(this.finished)return
  const s=this.s,judge=this.judge,rec=this.rec
  if(this.replaying){
   if(rec.steps[this.cursor]?.tick===s[0]+1)this.active=rec.steps[this.cursor++].input
   cmd=this.active
  }else{
   this.hand=cmd[0] // what the rider steers himself, before any help adds to it
   // The way back to a fence crosses itself, and where he drifts wide its beginning can lie nearer than its end.
   if(!judge)this.j=nearest(this.path,s[1],s[2],this.j,54,this.round?4:54)
   if(this.round)this.comeAgain(cmd);else{this.rodePast();this.pushes()}
   if(this.follow&&this.shares&&!judge&&!this.round&&this.path.length>1&&(s[19]<0||Math.abs(cmd[0])<.05)){
    cmd[0]=Math.round((s[19]<0?this.shares.hand(cmd[0],followLine(s,this.path,this.j),this.j):followLine(s,this.path,this.j))*1000)/1000
    if(this.version>=26&&cmd[6]<24)cmd[6]+=24
   }
   else if((this.follow||this.round&&this.back<0)&&Math.abs(cmd[0])<.05&&this.path.length>1){
    cmd[0]=Math.round((judge?.m&&this.version>=court?followTest(s,judge.m,judge.j):followLine(s,this.path,judge?judge.j:this.j))*1000)/1000
    // The line is ridden with the weight and the outer leg too: the reins alone turn him in a circle of thirty metres.
    if(!judge&&this.version>=30&&cmd[6]<24)cmd[6]+=24
   }
   else if(this.steadies&&this.version>=26&&this.course.mode!==1&&!this.round&&s[19]<0&&s[6]>=3&&this.path.length>1){
    const p=this.path[this.j]
    cmd[0]=Math.round(this.steady.hand(cmd[0],followLine(s,this.path,this.j),Math.hypot(p[0]-s[1],p[1]-s[2]),this.course.mode===2?steady.land:steady.share)*64)/64
   }
   // At a gallop letting go means straight on. Near the fence, and in doubt, the horse has his own way.
   if(this.straight&&this.version>=30&&this.course.mode===2&&!this.follow&&!this.round&&s[19]<0&&s[6]>=3)
    cmd[0]=Math.round(this.seat.hand(cmd[0],s[3],s[32],s[4],this.straight*clip(1-2*s[St.Wavers],0,1),s[21])*64)/64
   else this.seat.clear()
   if(this.quiet)cmd[1]=Math.max(-1,cmd[1]-this.quiet)
   // Who has the line ridden for him says once that he wants to go, and the help goes on asking, every
   // half second, until the horse canters. From then on every leg is his own.
   if(this.starts&&this.version>=30&&this.course.mode!==1&&this.course.mode!==2){
    if(s[6]>=3||s[28]&&this.back>=0||cmd[3]>.3||cmd[5]&64)this.wished=-1e4
    else{
     if(cmd[8]||cmd[9])this.wished=s[0]
     if(s[0]-this.wished<3*120)cmd[8]=cmd[9]=s[0]%60<30?1:0
    }
   }
   // With all the help on somebody new holds on to the reins until he is over the fence, and that costs
   // him a pole. The help gives them for him in the last strides. What he meant with it was said before.
   if(this.gives&&this.version>=30&&this.course.mode!==1&&this.course.mode!==2&&(s[19]>=0||s[St.Left]>=0&&s[St.Left]<4))cmd[3]=0
   if(this.gives&&this.version>=30&&this.course.mode!==1&&this.course.mode!==2&&s[19]<0&&s[6]>=3)this.fits(cmd)
   const prev=rec.steps.length?rec.steps[rec.steps.length-1]:undefined
   let changed=!prev
   if(prev){const pi=prev.input;for(let j=0;j<cmd.length;j++)if(cmd[j]!==pi[j]){changed=true;break}}
   if(changed)rec.steps.push({tick:s[0]+1,input:[...cmd]})
   if(this.follow)rec.follow=true
  }
  const x=s[1],v=s[2],mask=s[15],heading=s[3]
  this.stepOnEvent=onEvent
  this.sim.step(cmd,this.onSimEvent)
  this.stepOnEvent=undefined
  if(this.bare&&!judge)return
  // The poles and the ground answer to where the feet are now.
  if(s[St.Down]>0&&this.sim instanceof Core&&this.version>=engineFences){
   if(!this.crash?.holds(s))this.crash=new Crash(this.sim,this.rails,this.course,s,(x,v)=>this.course.mode===2?terrain(x,v):0)
   this.crash.note(s)
  }else this.crash=this.crash&&s[0]<this.crash.tick?this.crash:undefined
  void this.footing;this.landed?.step(s,this.rec.events);this.felt?.step(s,this.landed,this.footing)
  if(!this.crash?.leads||s[0]<this.crash.tick)this.rails.step(s,this.sim instanceof Core?this.sim.shown():undefined)
  this.ground.step(s);this.water.step(s);this.brush.step(s)
  plantStep(this.plant,mask,s[15],s[3]-heading,s)
  this.advance=(s[1]-x)*Math.sin(s[3])+(s[2]-v)*Math.cos(s[3])
  this.travel+=this.advance
  trackSight(this.sight,aim(this.course,s))
  regard(this.regard,this.course,s,suggested(this.course,!!rec.wide),cmd)
  this.previousTilt=this.tilt
  // The core keeps his last turn all the way over a fence. There is nothing up there to lean against: he comes upright in a third of
  // a second, lands so and goes into the next turn from there in a quarter of one. He came down with the lean of the turn before
  // the fence, and his croup went 5 cm out and back at once.
  const flies=this.rec.version>=landings&&s[19]>=0;this.stands=flies?0:Math.min(30,this.stands+1)
  // From 26 on he leans over as fast as half a ton can, a fifteenth of a second behind the turn: where he runs past a fence or refuses
  // it in a turn, the turn goes the other way from one tick to the next. There it takes him a third of a second.
  const own=this.rec.version<26,rate=own?.38:.22,most=own?9:.045
  this.demand+=flies?-.07*this.demand:Math.max(-most,Math.min(most,rate*(own?1:Math.min(1,.03+.034*this.stands))*(s[32]-this.demand)))
  this.tilt+=rate*(this.demand-this.tilt)
  if(s[19]<0)this.prepared=Math.max(this.prepared-.08,Math.min(this.prepared+.08,s[36]))
  if(s[0]>this.collected){
   if(!judge)for(let i=0;i<4;i++){
    const m=this.planted[i]
    if(m&&!(s[15]&(1<<i))){
     m.off=s[0];m.releaseDir=s[3];if(!(i%2)&&s[19]>=0&&s[19]<.3)m.push=this.weighs();this.planted[i]=undefined
    }
   }
   this.collected=s[0]
  }
  if(judge)judge.update(s,!!(cmd[5]&8),!!(cmd[5]&128),cmd[6])
  if(s[0]%240===0)this.checkpoint()
 }
 // Fence i at another height from this tick on, for the horse, for the poles and for the
 // picture, which all read the same course. Only for a ride that nobody keeps: a replay
 // knows one height for each fence.
 setFence(i:number,h:number){
  const g=this.course.g[i];if(g.h===h||!(this.sim instanceof Core))return
  g.h=h;const built=this.rec.built&&builtOf(this.course);if(built)this.rec.built=built
  this.sim.rebuilt(built);this.rails.renew(i)
 }
 finish(status=0){
  const r=this.rec
  if(this.replaying||r.result.status)return r
  const minded=this.sim instanceof Core?this.sim.minded:[];if(minded.length)r.things=minded
  r.ticks=this.s[0];r.marks=this.judge?.marks||[]
  if(status||this.judge?.done){
   const end:RideEvent={type:status===6?17:status===7?18:19,index:-1,limb:-1,plane:-1,u:this.s[1],v:this.s[2],tick:r.ticks,value:this.score,elapsed:this.s[26],status:status||1}
   end.id=eventKey(end);r.events.push(end)
  }
  const sheet=reduceSheet(r.events,r.marks,!!this.judge)
  r.result=sheet.result
  return r
 }
}

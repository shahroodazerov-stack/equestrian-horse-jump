// Somebody else's horse in the ring at home. Before the start line the two go beside each
// other, and the guest does what you do a moment later. From the line on it is the round
// that was ridden before (web/career/home/guest.ts). After it the guest canters on, comes
// back to a walk and stands there until you are home as well. And one hears that horse:
// the hoofs, the poles, and close by the breath, each from where it is.
import type {Course,P} from '../../../content/courses'
import {Happens} from '../../../content/ride-events'
import {busOf,type ArenaAudio} from '../../audio'
import {Ghost} from '../../field'
import {Impacts,RideClock,type Hit} from '../../impacts'
import {shows} from '../../nature/run-of'
import type {Run} from '../../run'
import {empty,type RideEvent} from '../../sim'
import {lungsOf,type Lungs} from '../../sound/lungs'
import {treadOf,type Tread} from '../../sound/tread'
import {from} from '../../sound/yard'
import type {Ride} from '../../vault'
import {free} from '../ground'
import {RideOut,wayOut} from '../way-out'
const {sin,cos,hypot,min,max,abs,atan2,round}=Math
const around=(a:number)=>atan2(sin(a),cos(a))
// The guest is this many ticks behind you before the start. The guest halts so many
// seconds after the finish.
const late=26,halts=8.2
// Ticks of a stride in a canter.
const stride=66
// The first ticks of the round: in which gait, which part of the stride, and where.
type First={gait:number,phase:number,x:number,y:number}
export class Visitor extends Ghost{
 // The poles that fell under the guest so far, and the seconds of the round.
 readonly rails:number[]=[]
 clock=-1
 private ear=new Impacts();private when=new RideClock()
 private past:Float32Array[]=[];private n=0
 private steps:{e:RideEvent,at:number}[]=[]
 private first:First[]=[];private joined=false;private lean=0
 // Ticks that the guest is behind the clock, and what of it is made good in this one.
 private behind=0;private more=0;private since=0;private slip=[0,0,0]
 private out?:RideOut;private pose?:Float32Array
 // Beside your own horse goes another one, and one hears that too.
 private lungs:Lungs;private tread:Tread
 // Called when a pole has come down under the guest.
 fell=()=>{}
 constructor(core:WebAssembly.Module,record:Ride,private course:Course){
  super(core,record,true);this.lungs=lungsOf(record.horse+3,record.c.id);this.tread=treadOf(record.horse+3,record.c.id)
  const {run,first}=this,s=run.s,at=round(this.start),step=()=>run.step(empty())
  while(s[0]<at&&!run.finished)step()
  for(let i=0;i<2*stride&&!run.finished;i++){first.push({gait:s[6],phase:s[7],x:s[1],y:s[2]});step()}
  run.seek(at)
 }
 at(){return this.pose}
 leanAt(){return this.joined?this.run.leanAt():this.lean}
 // A foot of yours is one of theirs a moment later.
 foot(e:RideEvent,tick:number){if(!this.joined)this.steps.push({e,at:tick+late})}
 // One tick of yours.
 step(you:Run){
  const s=you.s,c=this.course,p=this.pose??=new Float32Array(s.length)
  if(!this.joined)this.follows(you)
  if(this.clock<0&&s[25]<0)return
  this.clock=max(0,this.clock)+1/120
  if(!this.joined&&!this.joins())return
  const r=this.run,e=(e:RideEvent)=>{this.ear.event(e,c,r.s);if(e.type===Happens.Rail){this.rails.push(e.index);this.fell()}}
  // A little quicker than it was, until the round is where the clock says.
  this.more+=min(.08,this.behind);let n=1;if(this.more>=1&&this.behind>=1){n=2;this.more-=1;this.behind-=1}
  for(;n>0;n--){
   if(!r.finished&&!this.out)r.step(empty(),e);else(this.out??=new RideOut(r,c,this.aside(),halts)).tick(e)
   this.ear.step(c,r.s,r.rails)
  }
  const k=max(0,1-(this.clock-this.since)/1.2),soft=k*k*(3-2*k);p.set(r.s);shows(r,p)
  p[1]+=this.slip[0]*soft;p[2]+=this.slip[1]*soft;p[3]+=this.slip[2]*soft
 }
 // --- Before the line -----------------------------------------------------------------
 private follows(you:Run){
  const s=you.s,many=late+2;(this.past[this.n%many]??=new Float32Array(s.length)).set(s);this.n++
  const q=this.past[(this.n-1-min(late,this.n-1))%many];this.pose!.set(q);shows(you,this.pose!);this.lean=you.leanAt(q)
  for(;this.steps[0]?.at<=s[0];this.steps.shift())this.ear.event({...this.steps[0].e,tick:s[0]},this.course,this.pose!)
 }
 // The guest has come over the line behind you. The round of its own begins where its legs
 // are in the same part of the stride and it is next to the same place, so nobody sees it.
 private joins(){
  const p=this.pose!,t=round(this.clock*120);let best=-1,least=1.9
  for(let i=0;i<min(t,this.first.length);i++){
   const q=this.first[i];if(q.gait!==p[6]||abs((q.phase-p[7]+1.5)%1-.5)>.02)continue
   const d=hypot(q.x-p[1],q.y-p[2]);if(d<least){least=d;best=i}
  }
  if(best<0){if(t<2*stride)return false;best=min(t,this.first.length)-1}
  const r=this.run,s=r.s;for(let i=0;i<best;i++)r.step(empty())
  this.joined=true;this.since=this.clock;this.steps=[];this.behind=t-best
  this.slip=[p[1]-s[1],p[2]-s[2],around(p[3]-s[3])];if(hypot(this.slip[0],this.slip[1])>5)this.slip=[0,0,0]
  return true
 }
 // --- After it ------------------------------------------------------------------------
 // The same way as yours, a horse's width further from the lens that films the two of you.
 private aside():P[]{
  const s=this.run.s,{path,shot}=wayOut(this.course,s[1],s[2],s[3]),mid=path[min(40,path.length-2)],on=path[min(41,path.length-1)],x=on[0]-mid[0],y=on[1]-mid[1]
  const eye=shot?[shot.at[0],-shot.at[2]]:[0,0],side=(eye[0]-mid[0])*y-(eye[1]-mid[1])*x>0?-1:1
  return path.map((p,i):P=>{
   const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[1]-a[1])/l*side,v=-(b[0]-a[0])/l*side
   let by=1.7*min(1,i/24);while(by>0&&free(this.course,p[0]+u*by,p[1]+v*by)<.8)by-=.2
   return [p[0]+u*max(0,by),p[1]+v*max(0,by)]
  })
 }
 // --- What is heard --------------------------------------------------------------------
 // Your own horse is under you, and you ride by his beat. So the other one is quieter even
 // beside you, and further off one hears wood long after one has stopped hearing sand.
 flush(audio:ArenaAudio,you:ArrayLike<number>,tick:number){
  const list=this.ear.hits,p=this.pose,a=audio.a;this.ear.answers.list.length=0
  if(!a||a.state!=='running'||!p||!list.length){list.length=0;return}
  const {d,pan}=from(you,p[1],-p[2]),near:Hit[]=[]
  for(const h of list){
   const wood=h.kind==='pole'||h.kind==='wood'||h.kind==='cup',own=busOf(h.kind)==='horse';if(own&&d>12)continue
   near.push({...h,...(own?{lungs:this.lungs}:{}),tread:this.tread,pan,level:h.level*(wood?.9*min(1,15/d):.55*min(1,4.5/d)*(own?1-d/12:1)),cut:min(h.cut??2e4,max(1800,11000-190*d))})
  }
  if(near.length)audio.schedule(near,()=>this.when.times(near,tick,a.currentTime))
  list.length=0
 }
}

// One lesson while it is being ridden. It listens to the ride, chooses what
// Hanneke says, sees whether the goal of the lesson is met, and when something
// goes wrong it says what happened and asks for the fence again. It draws
// nothing and touches no page, so the tests ride through it as a player does.
import type {Course,P} from '../../content/courses'
import {Happens,St,packAssists,presets,unpackAssists,type Assists} from '../../content/ride-events'
import type {Run} from '../run'
import {angle,type RideEvent} from '../sim'
import {approach} from '../stride'
import {Eye} from '../ride/cue'
import {ownBody} from '../ride/core'
import {schoolVersion} from '../riding-core'
import {placeBefore,rideFrom} from './lesson-again'
import {afterStop,counted,noLeg,noRein,pulled,straightOn,eased,goals,heavy,heavyRound,lent,lines,offMiddle,powerless,waits,wrong,type View} from './lesson-words'
import {judge,liftOf,type Judged,type Why} from './verdict'
type Reason=Why|'past'|'order'|'lost'
// What a lesson looks for beyond a fence that stays up. `first` is the fence
// from which it comes again. Nothing said means the goal is met there.
type Plan={of:number,counts?:(i:number)=>boolean,first?:(i:number)=>number,check?:(j:Judged,l:Lesson)=>{say:string,why:Reason}|undefined,line?:boolean}
const asked:Record<number,number>={2:6,4:7,6:5}
// As he comes they are six, or five for who comes on. Shorter is seven or more, longer is five or four.
const off=(n:number,i:number)=>i===2?n<5||n>7:i===4?n<7:n>5
export const enough={power:.5,balance:.66,fold:.42,mouth:.45,beats:3}
// Without a leg he still jumps what a beginner jumps, but he brings nothing with him.
const empty=(j:Judged,at:number[])=>at.includes(j.index)&&(j.impulsion??1)<enough.power*.92?{say:powerless(),why:'impulsion' as const}:undefined
const plans:Plan[]=[
 {of:7,line:true},
 {of:3,check:j=>Math.abs(j.side??0)>.8?{say:offMiddle(j),why:'line'}:undefined},
 {of:4,counts:i=>i>1,check:j=>j.index>1&&(j.impulsion??1)<enough.power?{say:powerless(),why:'impulsion'}:undefined},
 {of:3,counts:i=>i>1,check:(j,l)=>{const say=j.index>1?l.round.fault(j.index>2):'';return say?{say,why:'turn'}:Math.abs(j.side??0)>1.1?{say:offMiddle(j),why:'line'}:undefined}},
 {of:4,check:(j,l)=>(j.impulsion??1)<enough.power*.72?{say:powerless(),why:'impulsion'}:(j.balance??1)<enough.balance||l.leant>.5?{say:heavy(l.leant>.5),why:'balance'}:undefined},
 {of:3,line:true,counts:i=>i%2===0,first:i=>i-1+i%2,check:(j,l)=>j.index>2&&asked[j.index]&&l.trotted?{say:waits(l.horse),why:'impulsion'}:asked[j.index]&&l.ridden&&off(l.ridden,j.index)?{say:counted(l.ridden,asked[j.index]),why:l.ridden>asked[j.index]?'deep':'long'}:undefined},
 // Over a small fence the horse carries along who does nothing. Here he is asked to go himself.
 {of:4,line:true,check:(j,l)=>{const why=j.fold===undefined?'none':j.fold<-enough.fold||!l.went?'behind':j.fold>enough.fold?'ahead':(j.mouth??0)>enough.mouth?'mouth':'none';return why==='none'?undefined:{say:wrong(j,why,j.fence,''),why}}},
 {of:2,counts:i=>i===3||i===5,first:i=>i===3||i===5?i-1:i,check:j=>empty(j,[2,4])},
 {of:7,check:j=>empty(j,[2,3,5,7])}
]
// What is in the rider's hands in each lesson. One thing is new, and what is not
// about it yet the horse and the seat do by themselves. The turns are helped in all of them.
// In the fourth, which is about them, he keeps straight alone and the turn itself is the rider's.
const taught:Assists[]=([
 {eye:2,takeOff:false,balance:true,seat:true},
 {eye:2,takeOff:true,balance:true,seat:true},
 {eye:2,takeOff:false,balance:true,seat:true},
 {eye:2,takeOff:false,balance:true,seat:true},
 {eye:2,takeOff:false,balance:false,seat:true},
 {eye:0,takeOff:false,balance:false,seat:true},
 {eye:2,takeOff:true,balance:true,seat:false},
 presets.club,presets.club // which have the help for turns
] as Assists[]).map(a=>({...a,turn:true}))
// As one number for the ride. `ask` is the horse that does all of it by himself, `turning` a
// turn that nobody helps with.
export const helpOf=(number:number,ask:boolean,turning=false)=>packAssists(ask?presets.guided:{...taught[number],turn:!turning},schoolVersion)
// How much the horse does in a lesson: everything but the pace, a hand after
// the second mistake, or only what he is asked.
export type Ease='all'|'some'|'none'
// How much less pace he takes than he likes, where he does it for the rider.
const calm=.15
export const honest=8 // In the last lesson nobody takes the rider back.
const readable=(text:string)=>.5+.22*text.replace(/\{\w+\}/g,'x').split(/\s+/).length
// What legs and hands did in the last turn, to the side of the turn.
export class Round{
 to=-1;way:-1|1=1
 leg=0;both=0;rein=0;pull=0 // strides with the inside leg alone and with both, seconds of the outside rein and of the inside one
 private on=false
 feel(to:number,way:-1|1,c:readonly number[],dt:number){
  if(this.to!==to){this.to=to;this.way=way;this.leg=this.both=this.rein=this.pull=0;this.on=false}
  const [left,right]=[c[8]??0,c[9]??0],inside=way>0?right:left,outside=way>0?left:right,on=inside>.5,more=way*(c[2]??0),outer=(c[3]??0)-more/2
  if(on&&!this.on)outside>.3?this.both++:this.leg++
  this.on=on
  if(outer>.25&&more<0)this.rein+=dt;else if(more>.3)this.pull+=dt
 }
 // In the first turn the leg is enough, from the second on the rein belongs to it.
 fault(rein:boolean){return this.pull>.7&&this.pull>this.rein?pulled(this.way):this.leg<2?this.both>1?straightOn(this.way):noLeg(this.way):rein&&this.rein<.5?noRein(this.way):''}
 // How much of the turn is ridden, 0 to 1.
 done(rein:boolean){const leg=Math.min(1,this.leg/2),hand=Math.min(1,this.rein/.5);return this.pull>.7&&this.pull>this.rein?0:rein?.5*leg+.5*hand:leg}
}
export class Lesson{
 count=0                    // canter strides since the last landing
 private eye=new Eye()
 lean=0;leant=0                     // how much he leant on the hand since the last landing
 private beats=0;private last=9;private asked=0;private struck=0;private missed=0;private took=0;private gave=9;private tick=0
 round=new Round()
 went=false                 // his weight went forward as the horse left the ground
 ridden=0                   // and between the last landing and the last take-off, 0 if he came in halfway
 trotted=false              // he fell out of the canter on the way there
 private whole=true;private slow=false
 met=new Set<number>()      // what is done of the goal
 mistakes:{tick:number,why:Reason,said:string}[]=[]
 hold=0                     // seconds the ride waits, so that a sentence can be read
 back=0                     // how often it went back
 private words='';private since=-9;private next='';private asking=-9
 private note?:{text:string,until:number}
 private due?:{at:number,lift?:RideEvent,stop?:RideEvent}
 private away?:{at:number,tick:number,first:number,index:number,text:string,why:Reason}
 private turning=false
 private tries=new Map<number,number>();private helped?:{index:number,line:boolean,ask:boolean}
 private beaten=0          // how often in a row the horse failed where he did it alone
 private gait=0;private fell=false;private from=0;private landing=-999;private progress=0;private moved=0;private own=false
 private bends:{at:number,to:number,way:-1|1}[];private far:number[]
 constructor(public run:Run,public course:Course,public number:number,public horse='Orion',private look:()=>string=()=>'',private lend:(ask:boolean,turning?:boolean)=>void=()=>{},public ease:Ease='some'){
  this.plan=plans[number];run.follow=this.own=this.line
  this.far=[0];for(let i=1;i<course.route.length;i++)this.far.push(this.far[i-1]+Math.hypot(course.route[i][0]-course.route[i-1][0],course.route[i][1]-course.route[i-1][1]))
  this.bends=bendsOf(course.route,this.far)
  if(ease==='all'){lend(true);run.quiet=calm}
 }
 // Who keeps to the line when nothing is lent. A rein always comes first: he only goes back to it by himself.
 private get line(){return this.ease==='all'||!!this.plan.line}
 // More help or less, from this stride on. Says what is different now.
 help(ease:Ease):string{
  const said=eased[ease](this.horse)
  if(ease!==this.ease){
   this.ease=ease;this.helped=undefined;this.run.follow=this.own=this.line
   this.lend(ease==='all');this.run.quiet=ease==='all'?calm:0
   this.note={text:said,until:this.t+3.2};this.words=said;this.since=this.t
  }
  return said
 }
 private plan:Plan
 get t(){return this.run.s[0]/120}
 // What the rider does with leg and hands, once a frame. A leg that met the stride
 // counts, and one between two strides breaks the row.
 private feel(){
  const s=this.run.s,dt=Math.max(0,Math.min(.2,(s[0]-this.tick)/120));this.tick=s[0]
  const leg=s[St.Leg];this.last+=dt;this.missed=Math.max(0,this.missed-dt);this.gave+=dt
  if(leg>.9&&this.struck<=.9){const met=s[St.Beat]>.5;this.last=0;this.asked++;if(met){this.beats++;this.missed=0}else this.missed=1.8;if(this.number===0&&this.beats>=enough.beats)this.met.add(-4)}
  this.struck=leg
  const input=this.run.rec.steps.at(-1)?.input,held=(input?.[3]??0)>.3
  if(s[19]>=0&&s[19]<.35&&(input?.[4]??0)>.3)this.went=true
  if(held){this.took+=dt;this.gave=9}else if(this.took){this.gave=this.took>.12?0:9;this.took=0}
  this.lean=Math.max(this.lean,s[St.Against])
  const at=this.far[this.run.j]??0,bend=this.bends.find(b=>b.to>at+2.5)
  const round=!!bend&&at>bend.at-3
  if(round)this.round.feel(bend.to,bend.way,input??[],dt)
  if(this.number===3&&!this.helped&&this.ease!=='all'&&round!==this.turning)this.lend(false,this.turning=round)
 }
 // Every event of the ride, in the middle of a step: only write down.
 event(e:RideEvent){
  const s=this.run.s
  if(e.type===Happens.Step&&s[6]>=3&&s[19]<0&&e.limb===(s[8]>0?0:2))this.count++
  // One stride after the landing the horse has told how it was.
  if(e.type===Happens.Landing){this.count=0;this.slow=false;this.landing=this.t;this.due={at:s[0]+130,lift:liftOf(this.run.rec.events,e)}}
  if(e.type===Happens.Jumped&&this.due)this.due.at=s[0]+1
  if(e.type===Happens.TakeOff){this.went=false;this.trotted=this.whole&&this.slow;this.ridden=this.whole&&!this.slow?this.count:0;this.whole=true;this.leant=this.lean;this.lean=0}
  if(e.type===Happens.Refusal)this.due={at:s[0]+4,stop:e}
 }
 // After every step or every picture, when the simulation stands still. True
 // when the ride has gone back and the picture has to follow.
 frame():boolean{
  const {run,course:c}=this,s=run.s,t=this.t
  if(run.finished)return false
  this.feel()
  if(s[6]<3&&s[19]<0)this.slow=true
  if(s[5]!==this.gait){if(this.gait>=3)this.fell=true;this.gait=s[5];this.from=t;this.asked=0}
  if(this.number===0){if(s[6]>0&&s[4]>.6)this.met.add(-1);if(s[6]===2)this.met.add(-2);if(s[6]>=3){this.met.add(-1);this.met.add(-2);this.met.add(-3)}}
  if(this.away){
   if(s[0]>=this.away.at)return this.again()
   return false
  }
  if(this.due&&s[0]>=this.due.at){
   const {lift,stop}=this.due;this.due=undefined
   if(lift||stop)this.weigh(judge(run.rec,c,(stop??lift)!))
   return false
  }
  if(s[25]>=0&&s[19]<0&&s[4]>2)this.stray();else this.moved=t
  return false
 }
 // One fence is behind the pair, or in front of it and not jumped.
 private weigh(j:Judged){
  const {plan}=this,bad=!!j.fault
  const lack=bad||this.helped||this.ease==='all'?undefined:plan.check?.(j,this)
  if(!bad&&!lack){
   if(this.ease==='all')this.run.quiet=calm
   // Whoever leaves everything to the horse is not sent back for how it looked.
   if(this.helped&&j.index>=this.helped.index){this.beaten=0;this.release()}
   // What the horse did alone lets the lesson go on, and is not the rider's.
   if((this.number===0||(plan.counts?.(j.index)??true))&&!plan.check?.(j,this))this.met.add(j.index)
   return
  }
  // In the lesson about the turn nobody has taken and given yet: what helps there is the outer rein.
  const round=this.number===3&&['turn','balance','landing'].includes(j.why)?this.round.fault(j.index>2)||heavyRound(this.round.way,j.fence):''
  this.fail(j.index,j.fence,(lack?.why??j.why) as Reason,lack?.say??(round||wrong(j,j.why,j.fence,this.horse)),j.lift?.tick??j.tick,bad&&!j.lift?100:70)
 }
 private fail(index:number,fence:string,why:Reason,text:string,tick:number,wait:number){
  const n=(this.tries.get(index)??0)+1;this.tries.set(index,n)
  this.beaten=this.helped?.line&&this.helped.ask?this.beaten+1:0;this.release()
  this.mistakes.push({tick:this.run.s[0],why,said:text})
  this.note={text,until:this.t+readable(text)+.6};this.words=text;this.since=this.t
  if(this.number===honest)return
  this.away={at:this.run.s[0]+wait,tick,first:this.plan.first?.(index)??index,index,text,why}
 }
 // Past the fence, to the wrong fence, or nowhere at all.
 private stray(){
  const {run,course:c}=this,s=run.s,i=s[24],g=c.g[i];if(!g)return
  const x=s[1]-g.p[0],y=s[2]-g.p[1],along=x*g.d[0]+y*g.d[1],across=Math.abs(x*g.d[1]-y*g.d[0])
  const far=this.far[run.j]??0;if(far>this.progress+.5){this.progress=far;this.moved=this.t}
  const other=approach(c,s),name=String(g.num)
  const why:Reason|undefined=g.k&&along>1.4&&along<7&&across<16&&this.headed(g.d)?'past':other&&other.index!==i&&other.index>0&&other.strides<1.8&&c.g[other.index].k?'order':this.t-this.moved>9?'lost':undefined
  if(!why)return
  this.moved=this.t
  // On which side the run at the fence begins, seen from the saddle.
  const way=(g.p[0]-12*g.d[0]-s[1])*Math.cos(s[3])-(g.p[1]-12*g.d[1]-s[2])*Math.sin(s[3])<0?-1:1
  if(this.number===honest){if(g.k)this.note={text:wrong(undefined,why,name,this.horse,way),until:this.t+3};return}
  this.fail(i,name,why,wrong(undefined,why,name,this.horse,way),s[0],why==='order'?1:40)
 }
 private headed=(d:P)=>Math.sin(this.run.s[3])*d[0]+Math.cos(this.run.s[3])*d[1]>.3
 // Radians that he looks away from the line a few metres on, above 0 to the right of it.
 private off(at:number){
  const p=this.course.route,j=this.run.j;let k=j+1;while(k<p.length-1&&this.far[k]<at+4)k++
  return p[k]&&p[j]?angle(this.run.s[3]-Math.atan2(p[k][0]-p[j][0],p[k][1]-p[j][1])):0
 }
 private again(){
  const {tick,first,index,text,why}=this.away!,{run}=this;this.away=this.due=undefined
  // Riding past costs a turn, so it comes again from before the turn.
  const turned=['past','lost','line','angle','turn','order'].includes(why)
  // Every further try begins earlier: the last place may have been where it was already lost.
  // Whoever has been taken back five times in one lesson has worked enough: from there on the
  // horse helps at once.
  const tried=this.tries.get(index)??1,n=tried+(this.back>4?2:0)
  // Where even the horse alone does not get out of it twice, the place is lost: it begins at the start.
  const start=this.beaten>1;rideFrom(run,start?0:placeBefore(run,tick,first,(turned?8:5)+3*Math.max(0,n-2)))
  this.back++;this.count=0;this.whole=false;this.round=new Round();if(this.turning)this.lend(this.ease==='all',this.turning=false);this.landing=this.t-9;this.gait=run.s[5];this.from=this.t-9;this.asked=0;this.progress=this.far[run.j]??0;this.moved=this.t
  // Whatever went wrong while the horse did it, he does it quieter this time, and not the same again.
  run.quiet=this.ease==='all'?calm*(1+Math.min(4,tried)):0
  let help=''
  if(n>=2&&this.ease==='some'){
   const line=turned||n>3,ask=!turned||n>3
   this.own=run.follow
   this.helped={index,line,ask}
   if(line)run.follow=true
   if(ask){this.lend(true);run.quiet=calm*Math.min(4,tried-1)}
   help=(line&&ask?lent.all:line?lent.line:lent.ask)(this.horse)
  }
  this.hold=Math.max(1.5,Math.min(4.2,readable(help||text)-(help?0:.6)))
  this.note={text:help||text,until:this.t+(help?2.6:.4)};this.words=this.note.text;this.since=this.t
  return true
 }
 private release(){if(this.helped){this.helped=undefined;this.run.quiet=this.ease==='all'?calm:0;this.lend(this.ease==='all');this.run.follow=this.own}}
 // The horse does it alone this time.
 get alone(){return !!this.helped?.line||this.line}
 view():View{
  const {run,course:c}=this,s=run.s,i=s[24],near=approach(c,s),mine=near&&near.index===i?near:undefined,at=this.far[run.j]??0
  const bend=this.bends.find(b=>b.to>at+2.5),far=bend?bend.at-at:999
  const next=c.g[i]?.k?i:c.g.length-1,fences=c.g.filter(g=>g.k).length
  const held=this.run.rec.steps.at(-1)?.input??[],help=unpackAssists(held[6]??run.rec.help)
  return {horse:this.horse,look:this.look(),back:this.back,legs:run.version>=ownBody&&!help.takeOff,fell:this.fell,gait:s[5],canter:s[5]>=3,in:this.t-this.from,started:s[25]>=0,next:s[25]<0?1:next,last:fences,
   round:bend&&this.round.to===bend.to?this.round:undefined,rest:bend?bend.to-at:0,over:bend?bend.way*this.off(at):0,both:i>2,turned:this.round.to>0&&at>this.round.to-7&&at<this.round.to+14&&!this.round.fault(i>2),ahead:bend?.way??0,strides:mine&&s[25]>=0?mine.strides:Infinity,landed:this.t-this.landing,turn:bend&&far<3.5?bend.way:0,far,
   fit:this.eye.look(s,Math.sign((held[4]??0)-.6*(held[3]??0)),this.number<7?0:help.eye),
   beats:this.beats,idle:this.last,asked:this.asked,missed:this.missed>0,power:s[St.Impulsion],balance:s[11],against:s[St.Against],took:this.took,gave:this.gave}
 }
 // The line on the screen now.
 say():string{
  const s=this.run.s,t=this.t
  if(this.run.finished)return ''
  if(this.note){if(t<this.note.until)return this.words=this.note.text;this.note=undefined}
  if(s[28]&&s[5]<3&&s[4]<1.2&&this.number===honest)return this.words=afterStop()
  const l=lines[this.number](this.view()),text=typeof l==='string'?l:'now' in l?l.now:l.stay
  if(s[19]>=0)return this.words=typeof l!=='string'&&'stay' in l?text:''
  if(text===this.words){this.asking=t;this.next=text;return text}
  if(text!==this.next){this.next=text;this.asking=t}
  // No flicker, and nothing goes before it can be read.
  const stood=!this.words||t-this.since>Math.min(3,.6*readable(this.words))
  if(typeof l!=='string'&&'now' in l||stood&&t-this.asking>=.12){this.words=text;this.since=t}
  return this.words
 }
 // The goal at the edge of the picture, with a number or a level that lives.
 goal():{text:string,of:number,done:number,number?:string,level?:number,enough?:number}{
  const s=this.run.s,base={text:goals[this.number],of:this.plan.of,done:Math.min(this.plan.of,this.met.size)}
  if(this.number===5&&s[24]%2===0&&s[25]>=0&&this.run.course.g[s[24]]?.k)return {...base,number:this.count?String(this.count):''}
  if(this.number===2)return {...base,level:Math.min(1,s[St.Impulsion]*1.35),enough:enough.power*1.35}
  if(this.number===3&&this.round.to>0&&(this.far[this.run.j]??0)<this.round.to+14)return {...base,level:this.round.done(s[24]>2),enough:1}
  if(this.number===4)return {...base,level:Math.min(1,s[11]),enough:enough.balance}
  return base
 }
 get done(){return this.run.s[29]===1&&!this.run.s[27]}
}


// Where the line bends, from and to, in metres along it. A gentle curve counts
// as one bend.
function bendsOf(route:P[],far:number[]){
 const all:{at:number,to:number,way:-1|1}[]=[]
 for(let i=1;i<route.length-1;i++){
  const [a,b,d]=[route[i-1],route[i],route[i+1]],cross=(b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]),size=Math.hypot(b[0]-a[0],b[1]-a[1])*Math.hypot(d[0]-b[0],d[1]-b[1])
  if(!size||Math.abs(cross)/size<.012)continue
  const way=cross<0?1:-1,last=all.at(-1)
  if(last&&last.way===way&&far[i]-last.to<4)last.to=far[i];else all.push({at:far[i],to:far[i],way})
 }
 return all
}

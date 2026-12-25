// The free ride at home, between the page and the simulation. The ride counts jumps,
// ends after two refusals and wants the fences in an order. At home nobody rings a
// bell. So after every tick the few numbers that make a round of it are set back in
// the state of the ride: faults, refusals, the fence that has to come next. The horse
// feels nothing of it. No ride at home is ever kept, so no replay has to know.
import {arc,line,type Course,type Entry,type P} from '../../content/courses'
import {freeRide,rising,standing} from '../../content/home'
import {Ends,Happens,St} from '../../content/ride-events'
import type {Run} from '../run'
import type {RideEvent} from '../sim'
import {trusted} from './care'
import {learned,teach} from './growth'
import {beginAt,met,near,type Hole,type Went} from './hole'
import {ageOf,write,type Life,type Moment} from './life'
import {day} from './training'

// --- Who may, and what stays --------------------------------------------------------------
// Grown and backed, sound, and not tired out. The career counts how fresh it is.
export const rideFrom=35
export const mayRide=(l:Life,at:Moment,h:{fresh?:number,hurt?:unknown}={})=>ageOf(l,at)>=4&&learned(l,'back')&&(h.fresh??100)>=rideFrom&&!h.hurt&&l.body.legs>=50&&!(l.body.hurt&&l.body.hurt[1]>at)
export const rodeBit=8,enough=60,hack=8
export const rode=(l:Life,at:Moment)=>l.did?.[0]===at&&!!(l.did[1]&rodeBit)
// Once a week a ride of a minute or more is an easy day for this horse, and it likes
// you a little better. Every other ride is for joy. Nothing comes back if nothing stays.
export function ridden(was:Life,at:Moment,seconds:number,jumps:number):Life|undefined{
 if(seconds<enough||rode(was,at))return
 const l=structuredClone(was);day(l,hack,at);trusted(l,.8,88);l.did=[at,(l.did?.[0]===at?l.did[1]:0)|rodeBit];return write(l,at,'rode',jumps)
}
// The first time somebody sits on a horse that was born here. A minute of it is the lesson:
// it stands in the diary and in the years, and the horse trusts you more. Less than that
// leaves nothing behind, neither good nor bad.
export const firstRide=(was:Life,at:Moment,seconds:number):Life|undefined=>seconds<enough||learned(was,'back')?undefined:teach(was,'back',.95,at).life
// How warm he comes home, 0 to 1. A quarter of his strength gone is a wet neck and girth.
export const warmth=(seconds:number,tank:number)=>seconds<20?0:min(.62,.10+seconds/900+.5*(1-tank))

const {abs,cos,hypot,min,max,PI,sin}=Math
// --- The ride -----------------------------------------------------------------------------
// He stands inside the gate and looks into the ring.
export const mounted=(entry?:Entry,spawn:P=[-30,-51.5],high?:number):Course=>({...freeRide(high),spawn,...(entry?{entry}:{})})
// Where he goes when nobody steers and the help holds the line: over everything that
// stands there, and round again. It ends where it begins.
export function round():P[]{
 const w:P[]=[[-30,-42]]
 line(w,[-29,-10]);line(w,[-29,30]);arc(w,-13.5,30,15.5,PI,0);line(w,[2,-36]);arc(w,13,-36,11,PI,2*PI);line(w,[24,-13]);line(w,[27,3]);line(w,[27,34]);arc(w,9,34,18,0,PI);line(w,[-9,-42]);arc(w,-19.5,-42,10.5,0,-PI)
 return w
}
// Once he has met the fence that goes up, the help brings him back to it: twenty seconds
// from one jump to the next, a turn at each end and twenty metres straight.
export function lap():P[]{
 const w:P[]=[[-29,-12]];line(w,[-29,24]);arc(w,-18,24,11,PI,0);line(w,[-7,-12]);arc(w,-18,-12,11,0,-PI);return w
}
// The way of a first ride: round the outside, past everything and over nothing.
export function outside():P[]{
 const w:P[]=[[-37,-40]];line(w,[-37,38]);arc(w,-23,38,14,PI,PI/2);line(w,[23,52]);arc(w,23,38,14,PI/2,0);line(w,[37,-38]);arc(w,23,-38,14,0,-PI/2);line(w,[-23,-52]);arc(w,-23,-38,14,-PI/2,-PI);return w
}
// What one jump two holes above what he is ready for costs: strength at once, breath that no
// walk gives back today, and how far down he may go.
export const worth={jump:.055,breath:.035,keeps:.035}
const St_={next:24,start:25,faults:27,refused:28,status:29,rails:64} as const
export class HomeRide{
 ticks=0;jumps=0;rails=0;stops=0;falls=0
 private readonly all:ReturnType<typeof standing>
 private trust:number
 private tank:number
 private look=0
 // The fence that goes up, and how far the last jump at it has been judged.
 hole?:Hole
 private over=false;private fell=false
 // Called when somebody has put the pole up.
 raised?:(cm:number)=>void
 // Called when a jump at it is judged and the height stays: the pole lies in its cups again
 // for another try, or it stays there for the day.
 stays?:(cm:number,again:boolean,went:Went)=>void
 // The rider says that it is high enough. It stays there, and he may jump it once more.
 keep(){if(this.hole)this.hole={...this.hole,shut:true}}
 constructor(readonly run:Run,grade=0,done=0){
  if(grade){this.hole=beginAt(grade,done);run.setFence(rising,this.hole.cm/100)}
  this.all=standing(run.course).filter(q=>q.g.k===1);this.trust=run.s[St.Trust];this.tank=run.s[St.Tank];this.settle()
 }
 get seconds(){return this.ticks/120}
 event(e:RideEvent){
  const pole=(this.run.course.g[e.index]?.h??0)<.4
  if(this.hole&&e.index===rising){
   if(e.type===Happens.Landing)this.over=true
   else if(e.type===Happens.Rail)this.fell=true
   else if(e.type===Happens.Refusal)this.judge('stop')
  }
  if(e.type===Happens.Cleared&&!pole){this.jumps++;this.run.s[St.Trust]=min(this.trust,this.run.s[St.Trust]+.02)}
  else if(e.type===Happens.Rail&&!pole)this.rails++
  else if(e.type===Happens.Refusal)this.stops++
  else if(e.type===Happens.RiderFall)this.falls++
 }
 // After every tick.
 step(){
  const {run}=this,s=run.s;if(s[St_.status])return
  if(s[4]>.2)this.ticks++
  // He may have a breather at the walk, and nobody rides him here until he has nothing left.
  if(s[6]<3&&s[19]<0)this.spare(min(this.tank,s[St.Tank]+(s[6]<2?.012:.005)/120));else if(s[St.Tank]<this.least)this.spare(min(this.tank,this.least))
  this.settle();this.rise();this.way()
 }
 private judge(went:Went){
  const q=this.hole!;this.over=this.fell=false;this.hole=met(q,went)
  // Near the end of what he can he has to give more, and what went wrong stays with him.
  const n=near(q);this.tank-=worth.breath*n;this.spare(max(this.least,this.run.s[St.Tank]-worth.jump*n));if(went!=='clear'){this.run.s[St.Trust]=max(.05,this.run.s[St.Trust]-.03);this.trust=min(this.trust,this.run.s[St.Trust]+.02)}
  if(this.hole.shut?!q.shut:went==='rail')this.stays?.(q.cm,!this.hole.shut,went)
 }
 // He has gone by, the poles lie still and the fence is behind him: now it is known how it
 // went, and somebody puts the pole where it belongs. Nobody sees it move.
 private rise(){
  const {run,hole}=this,s=run.s;if(!hole||!this.over||s[19]>=0)return
  const g=run.course.g[rising],x=g.p[0]-s[1],y=g.p[1]-s[2],d=hypot(x,y);if(d<14.5||x*sin(s[3])+y*cos(s[3])>-.5*d&&d<45||run.rails.moves(rising))return
  this.judge(this.fell||s[St_.rails+rising]?'rail':'clear')
  if(this.hole!.cm!==hole.cm){run.setFence(rising,this.hole!.cm/100);this.raised?.(this.hole!.cm)}
 }
 // What he has left at the least. High fences near his limit take from that too.
 private get least(){return max(.23,.4-worth.keeps*(this.hole?.asked??0))}
 private spare(n:number){const s=this.run.s;s[St.Tank]=n;s[12]=1-n}
 private settle(){
  const s=this.run.s,fx=sin(s[3]),fy=cos(s[3])
  s[St_.faults]=0
  // One stop is as good as the first. It is remembered as long as he stands there, because the page asks.
  if(s[St_.refused]>=1)s[St_.refused]=.5;else if(s[St_.refused]&&(s[20]<0||s[21]>6))s[St_.refused]=0
  // From behind he does not jump, and it is not the end of a round either: he stops.
  let back=false
  for(const {g} of this.all){const x=s[1]-g.p[0],y=s[2]-g.p[1],near=x*g.d[0]+y*g.d[1];if(fx*g.d[0]+fy*g.d[1]<-.2&&near>g.l-.2&&near<g.l+1.4&&abs(x*g.d[1]-y*g.d[0])<g.w/2+.6)back=true}
  s[St_.start]=back?-1:0
  if(s[19]>=0)return
  // The one that he is going to is always the next one.
  if(s[20]>0)s[St_.next]=s[20]
  else if(s[0]-this.look>=20||s[St_.next]>this.all.at(-1)!.i){
   this.look=s[0];let best=1e9
   for(const {g,i} of this.all){const x=g.p[0]-s[1],y=g.p[1]-s[2],d=max(.1,hypot(x,y)),n=d-26*(x*fx+y*fy)/d-9*(g.d[0]*fx+g.d[1]*fy);if(n<best){best=n;s[St_.next]=i}}
  }
  // A fence stands again when he is well past it and does not see it.
  for(const {g,i} of this.all)if(s[St_.rails+i]&&i<s[St_.next]){const x=g.p[0]-s[1],y=g.p[1]-s[2],d=hypot(x,y);if(d>14&&(x*fx+y*fy<0||d>40))s[St_.next]=i}
 }
 // The line goes round in a ring, and he takes it up where he is.
 private way(){
  const {run}=this,s=run.s,w=run.path;if(run.round||!run.line)return
  // After the first jump at the fence that goes up the help comes back to it.
  if(this.hole?.tries&&!this.short){this.short=true;run.line=lap();run.j=nearestWay(run.line,s);return}
  if(run.j>=w.length-3){run.j=0;return}
  const hand=abs(run.rec.steps.at(-1)?.input[0]??0)>.05
  if(hand&&s[0]%30)return
  if(!hand&&!this.led){this.led=true}else if(hand)this.led=false;else return
  run.j=nearestWay(w,s)
 }
 private led=false;private short=false
 // The state was put back to the first tick, or to another one.
 again(){this.look=0;this.over=this.fell=false;this.led=false;this.settle()}
 // Whether the simulation is through with it, and why.
 get ended(){return this.run.s[St_.status]===Ends.Fell||this.run.s[St_.status]===Ends.Unsafe?'fell':this.run.finished?'over':''}
}
// The nearest place on the way that goes in his direction.
export function nearestWay(w:readonly P[],s:Float32Array):number{
 const fx=sin(s[3]),fy=cos(s[3]);let j=0,best=1e9
 for(let i=0;i<w.length-4;i+=2){const a=w[i],b=w[i+3],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,x=a[0]-s[1],y=a[1]-s[2],d=hypot(x,y),n=d+16*(1-(dx*fx+dy*fy)/l)+(d>3?8*(1-(x*fx+y*fy)/d):0);if(n<best){best=n;j=i}}
 return j
}

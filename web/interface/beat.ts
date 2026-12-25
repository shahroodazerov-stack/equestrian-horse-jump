// The beat of the canter, to be seen by whoever is still looking for it. Two bars beside the
// horse close in on each other, and where they meet the leg belongs. A leg stops them where
// they are: apart is too soon, together is right, past each other is too late. With eight of
// the last ten right the bars go, and with three of ten they come back. They come back too when
// the canter dies away because no leg comes at all: he had the beat, and thought that was that. No page in here.
import {St} from '../../content/ride-events'
import {tr} from '../../content/text'
import {meets,middle} from './legs'
export type Hit='met'|'soon'|'late'
// What the page shows: how far the bars are apart, 1 at the most, below 0 past each other,
// and what the last leg was. `still` while they stand for it: not for long, because the next
// beat is already on its way. The word stays until then.
// `runs`: he runs on by himself, and every leg makes it worse. `pulls`: and it is because he leans on the rein that
// is held against him. Whoever goes on holding makes him stronger, and a key that is down doesn't tell that to a finger.
// `own`: three legs in a row have met him, so the horse gives the beat, his back and his breath, and no sign on the page.
export type Bars={apart:number,hit?:Hit,still?:boolean,runs?:boolean,pulls?:boolean,own?:boolean}
// A leg begins a little before its middle, and the bars are over it for a moment.
const lead=.07,past=.22,wide=.68,stands=.2,told={met:.3,soon:.62,late:.62}
export const has=8,lost=3,of=10
const trusts=3 // legs in a row on the beat, and the bars leave him alone until one is off it or none comes
const idle=2,slow=4.8 // seconds without a leg, and metres a second
// A hot horse runs on after a fence. A leg on the beat is still one too many there: a rider who gave
// them all was clear on Sienna in 3 of 30 rounds, and in 16 when he left them out. In the last
// stride before a fence the leg is for the jump, and that he may have.
export class Runs{
 private on=false
 // leans: he is against a rein that is or was just held, and that has words of its own.
 look(s:ArrayLike<number>,leans=false){
  const hot=s[St.Heat]>.5,mood=s[St.Mood],against=leans?0:s[St.Against]
  this.on=s[6]>=3&&s[19]<0&&!s[28]&&!s[29]&&(this.on?hot&&mood>.3||against>.3:hot&&mood>.6||against>.5)
  return this.on&&!(s[St.Left]>=0&&s[St.Left]<1.3)
 }
}
// He leans on a rein that is taken and not given back. A good rider takes and gives within a stride, and hears
// nothing of it. The words stay until he has let go, and long enough to be read.
export class Pulls{
 private from=-1;private until=0
 // Since he began to lean, until he has forgotten it after the rein was given.
 get leans(){return this.from>=0||this.after}
 private after=false
 look(s:ArrayLike<number>,takes:number){
  const t=s[0],can=s[6]>=2&&s[19]<0&&!s[28]&&!s[29]
  if(!can||takes<=.3||s[St.Against]<=(this.from<0?.3:.12))this.from=-1;else if(this.from<0||this.from>t)this.from=t
  if(this.from>=0&&t-this.from>42)this.until=t+(takes>.3?36:0)
  if(this.from>=0)this.after=true;else if(s[St.Against]<.2)this.after=false
  return can&&t<this.until
 }
}
export const pulls=(horse:string)=>tr`${horse} pulls. Let go.`
export const runsOn=(horse:string)=>tr`${horse} runs on. Don’t squeeze.`
export class Beat{
 private readonly runs=new Runs
 private readonly pulls=new Pulls
 private was=0;private given=0;private going=false;private row=0;private stop?:{apart:number,hit:Hit,from:number}
 private readonly last:boolean[]=[]
 private readonly at:number
 constructor(version:number,public known:boolean){this.at=middle(version)-lead}
 // How far it is to the beat, as a share of a stride, below 0 behind it.
 private to(phase:number){const d=((this.at-phase)%1+1)%1;return d>1-past?d-1:d}
 // takes: how much the rider holds both reins at this moment.
 look(s:Float32Array,takes=0):Bars|undefined{
  const t=s[0]/120,leg=s[St.Leg],canters=s[5]>=3&&s[6]>=3&&s[19]<0&&!s[28]&&!s[29]
  if(this.pulls.look(s,takes)){this.was=leg;this.given=t;this.stop=undefined;return {apart:1,runs:true,pulls:true}}
  if(this.runs.look(s,this.pulls.leans)){this.was=leg;this.given=t;this.stop=undefined;return {apart:1,runs:true}}
  const d=this.to(s[7]%1),apart=d<0?d/past:Math.min(1,d/wide)
  if(leg>.9&&this.was<=.9&&canters){
   // More than half a stride before the next one is still the last one, and late.
   const met=s[St.Beat]>=meets,behind=d<0||d>.5,hit:Hit=met?'met':behind?'late':'soon'
   this.stop={apart:met?0:d>.5?-1:apart,hit,from:t}
   this.row=met?this.row+1:0;this.last.push(met);if(this.last.length>of)this.last.shift()
   const n=this.last.filter(Boolean).length
   if(this.last.length===of)if(n>=has&&!this.known){this.known=true;this.last.length=0}else if(n<=lost&&this.known){this.known=false;this.last.length=0}
  }
  // Falling into a trot in the middle of a course is the same thing, a stride later.
  const quiet=t-this.given,dies=this.going&&s[6]<3&&s[19]<0&&!s[28]&&!s[29]&&quiet>idle/2
  if(this.known&&(dies||canters&&quiet>idle&&s[4]<slow)){this.known=false;this.last.length=0}
  if(leg>.5||s[19]>=0)this.given=t
  if(quiet>idle||!canters&&s[19]<0)this.row=0
  this.going=s[6]>=3
  this.was=leg
  if(!canters){this.stop=undefined;return}
  // The last of the three is still shown before they go.
  const own=this.row>trusts||this.row===trusts&&!(this.stop&&t-this.stop.from<stands)?{own:true}:{}
  const q=this.stop,since=q?t-q.from:-1
  if(q&&since>=0&&since<told[q.hit])return since<stands?{apart:q.apart,hit:q.hit,still:true,...own}:{apart,hit:q.hit,...own}
  this.stop=undefined
  return {apart,...own}
 }
}

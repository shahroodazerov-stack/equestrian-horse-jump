// The pair behind the page with the result: he comes back to a walk and goes on through the ring on
// a long rein for as long as somebody reads, and never through a fence. The ride itself is over,
// counted and saved: nothing of this is written into it. web/interface/cooldown.ts draws it.
import type {P} from '../../../content/courses'
import type {Run} from '../../run'
import {empty,type RideEvent} from '../../sim'
import {free} from '../ground'
import {step,ways,type Wish} from '../plan'
import {led,told} from '../way-out'
const {atan2,cos,floor,round,sin}=Math
// So many points of his way are known, for a picture that he does not walk out of.
export const sees=34
// At the walk he can turn in less than half the room of a canter. He looks much further ahead
// than he then goes, or he walks into a corner between two fences that has no way out.
const calm:Wish={long:24,tight:()=>1/4.2,like:2.6,least:1.1,sharp:7.4/4.2,within:8},goes=round(9/step)
// Somebody who has gone on to the page at once still canters.
const quick:Wish={...calm,tight:d=>d<12?1/8.4:1/4.2}
// Points of his way that still hold when he comes to a walk. The rest of it was looked for at a canter,
// and may end before the boards.
const holds=8
// Whose round has ended at a fence stands right before it. He takes a breath and steps back,
// for so many seconds at most, until there is a way that keeps so many metres from everything.
const rests=2.6,steps=6,clears=1
export class Stroll{
 at=0
 private down:number
 private looking=false
 private back:boolean
 private fast:boolean
 over=false
 constructor(readonly run:Run){
  this.down=run.s[5]>=3?1.4:3.2
  // The way round to the fence that he has refused is not asked for any more.
  run.round=undefined;this.back=!run.s[5];this.fast=true
  if(!run.line||run.line.length-run.j<4){run.line=[];run.j=0}
 }
 get path():readonly P[]{return this.run.line!.slice(this.run.j)}
 // The next metres are looked for before the last ones are ridden.
 further(){
  this.looking=false;if(this.over)return
  const {run}=this,line=run.line as P[],a=line.at(-3),b=line.at(-1),s=run.s
  line.push(...this.look(a&&b?[b[0],b[1],atan2(b[0]-a[0],b[1]-a[1])]:[s[1],s[2],s[3]]).path.slice(1,goes+1))
 }
 private look(from:[number,number,number]){return ways((x,y)=>free(this.run.course,x,y),...from,this.run.s[5]>1?quick:calm)[0]}
 // `later` puts the search between two pictures.
 tick(heard:(e:RideEvent)=>void,later:(f:()=>void)=>void=f=>f()){
  const {run}=this,s=run.s,c=empty(),t=this.at;this.at+=1/120
  if(this.fast&&s[5]<2){this.fast=false;run.line=run.line!.slice(0,run.j+holds)}
  if(this.back){
   if(t>rests)c[5]=64
   if(t>rests+steps||t>rests&&!(floor(s[0])%40)&&(free(run.course,s[1]-2.4*sin(s[3]),s[2]-2.4*cos(s[3]))<.8||this.look([s[1],s[2],s[3]]).room>clears)){this.back=false;c[5]=0;run.line=[];run.j=0}
  }
  if(run.line!.length-run.j<sees&&!this.looking){this.looking=true;if(run.line!.length)later(()=>this.further());else this.further()}
  c[6]=led(run.version,run.rec.help)
  // Down through the gaits, one aid at a time, or off at a walk from the halt.
  if(s[5]>1&&t>=this.down){c[5]=2;this.down=t+2.6}
  else if(!this.back&&!s[5]&&t>rests&&floor(s[0])%60===0)c[5]=1
  const time=s[26],faults=s[27]
  s[29]=0;run.step(c,e=>{told(run,e);heard(e)});s[29]=1;s[26]=time;s[27]=faults
 }
}

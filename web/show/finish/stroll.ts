// The pair behind the page with the result: he comes back to a walk and goes on through the ring on
// a long rein for as long as somebody reads, and never through a fence. The ride itself is over,
// counted and saved: nothing of this is written into it. web/interface/cooldown.ts draws it.
import type {P} from '../../../content/courses'
import {packAssists,unpackAssists} from '../../../content/ride-events'
import type {Run} from '../../run'
import {empty,followLine,type RideEvent} from '../../sim'
import {free} from '../ground'
import {step,ways,type Wish} from '../plan'
import {led,told} from '../way-out'
const {atan2,cos,floor,hypot,max,min,round,sin}=Math
// So many points of his way are known, for a picture that he does not walk out of.
export const sees=34
// At the walk he can turn in less than half the room of a canter. He looks much further ahead
// than he then goes, or he walks into a corner between two fences that has no way out.
const calm:Wish={long:24,tight:()=>1/4.2,like:2.6,least:1.1,sharp:7.4/4.2,within:8},goes=round(9/step)
// Somebody who has gone on to the page at once still canters.
const quick:Wish={...calm,tight:d=>d<12?1/8.4:1/4.2}
// From the halt before a fence he turns in three metres, and every way is worth a look.
const away:Wish={...calm,tight:d=>d<9?1/3:1/4.2,sharp:7.4/3,within:30}
// Points of his way that still hold when he comes to a walk. The rest of it was looked for at a canter,
// and may end before the boards.
const holds=8
// Whose round has ended at a fence stands right before it. He takes a breath and steps back,
// for so many seconds at most, until there is a way that keeps so many metres from everything.
const rests=2.6,steps=6,leaves=1.3
// And less than this is no way on.
const clears=1
// If something has made him stand for so long all the same, he does that once more, without the breath.
const waits=1.5,strays=2.2
// The riding turns him in eight metres at a walk, and a horse needs less than four. What is missing
// to his way is turned for him, up to so many radians in a second, or he brushes what he walks round.
const most=.5,full=1.21
export class Stroll{
 at=0
 private down:number
 private looking=false
 private back:boolean
 private fast:boolean
 private turns=0
 private stood=0
 private since=0
 private readonly help:number
 over=false
 constructor(readonly run:Run){
  this.down=run.s[5]>=3?1.4:3.2
  // The way round to the fence that he has refused is not asked for any more, and the help that
  // shows a beginner the way back to it is over with the round.
  const {rec,version}=run;this.help=led(version,rec.help)
  if(version>=23)run.rec={...rec,help:packAssists({...unpackAssists(rec.help),eye:0},version)}
  run.round=undefined;this.back=!run.s[5];this.fast=true
  if(!run.line||run.line.length-run.j<4){run.line=[];run.j=0}
 }
 get path():readonly P[]{return this.run.line!.slice(this.run.j)}
 // The next metres are looked for before the last ones are ridden, one search between two pictures.
 private further(later:(f:()=>void)=>void){
  const {run}=this,line=run.line as P[],s=run.s
  const on=(ends:number,wish?:Wish)=>{
   const a=line[ends-3],b=line[ends-1],{path,room}=this.look(a&&b?[b[0],b[1],atan2(b[0]-a[0],b[1]-a[1])]:[s[1],s[2],s[3]],wish)
   return {ends,path,room:min(room,...line.slice(run.j,ends).map(q=>free(run.course,...q)))}
  }
  let way=on(line.length)
  // There may be no good way on from where this one ends, or on this one itself. Then it ends sooner,
  // and at the walk he turns as tightly as he can.
  const others=(s[5]>1?[quick]:[calm,away]).flatMap(wish=>[3,2,1].map(k=>({ends:run.j+k*holds,wish}))).filter(q=>q.ends<line.length)
  const go=()=>{
   if(this.over||run.line!==line){this.looking=false;return}
   const q=way.room<clears?others.shift():undefined
   if(q){const other=on(q.ends,q.wish);if(other.room>way.room)way=other;later(go);return}
   line.length=way.ends;line.push(...way.path.slice(1,goes+1));this.looking=false
  }
  go()
 }
 private look(from:[number,number,number],wish=this.run.s[5]>1?quick:calm){return ways((x,y)=>free(this.run.course,x,y),...from,wish)[0]}
 // `later` puts the search between two pictures.
 tick(heard:(e:RideEvent)=>void,later:(f:()=>void)=>void=f=>f()){
  const {run}=this,s=run.s,c=empty(),t=this.at;this.at+=1/120
  if(this.fast&&s[5]<2){this.fast=false;run.line=run.line!.slice(0,run.j+holds)}
  // Something may have pushed him off it, too, and the way back to it goes through a fence.
  const to=run.line![run.j];if(to&&!this.back&&s[5]<3&&hypot(to[0]-s[1],to[1]-s[2])>strays){run.line=[];run.j=0}
  this.stood=this.back||t<rests?0:max(0,this.stood+(s[4]<.4?1:-1)/120)
  if(this.stood>waits){this.back=true;this.since=t-rests;this.stood=0}
  if(this.back){
   const now=t-this.since,here=[s[1],s[2],s[3]] as [number,number,number]
   if(now>rests)c[5]=64
   if(now>rests&&!(floor(s[0])%40)){
    const way=this.look(here,away)
    if(way.room>leaves||now>rests+steps||free(run.course,s[1]-2.4*sin(s[3]),s[2]-2.4*cos(s[3]))<.5){this.back=false;c[5]=0;run.line=way.path;run.j=0}
   }
  }
  if(run.line!.length-run.j<sees&&!this.looking){this.looking=true;if(run.line!.length)later(()=>this.further(later));else this.further(f=>f())}
  c[6]=this.help
  // Down through the gaits, one aid at a time, or off at a walk from the halt.
  if(s[5]>1&&t>=this.down){c[5]=2;this.down=t+2.6}
  else if(!this.back&&!s[5]&&t>rests&&floor(s[0])%60===0)c[5]=1
  const time=s[26],faults=s[27]
  s[29]=0;run.step(c,e=>{told(run,e);heard(e)});s[29]=1;s[26]=time;s[27]=faults
  const lacks=s[5]&&s[5]<3&&run.line!.length-run.j>2?followLine(s,run.line as P[],run.j)*full-s[32]:0
  this.turns+=(max(-most,min(most,lacks))-this.turns)/40;s[3]+=this.turns/120
 }
}

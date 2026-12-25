import {Mark,test,track,pct,stationary,scoreMark} from '../content/tests'
import {len} from '../content/courses'
import {unpackAssists} from '../content/ride-events'
import {angle,nearest} from './sim'
import {clip} from './mesh'
import {court} from './ride/court'
import {figure} from './ride/figures'
// The judging that new tests are ridden under. A saved test keeps its own: 2
// brought the full circles, 3 a judge who goes on when a movement is missed, and 4 one
// who sees a horse that does all of it with his own legs, from version 28 of the riding on.
// 5 also asks how much of it the rider rode: the same test is worth a sixth less when the help did all.
export const judging=3
export const newestJudging=5
export const judgingOf=(version:number)=>version>=court?newestJudging:judging
// What each help takes off the rider. In dressage that is most of all the pattern and its figures.
export function ownShare(help:number){
 const a=unpackAssists(help)
 return 1-(a.eye===2?.5:a.eye?.05:0)-(a.turn?.1:0)-(a.balance?.2:0)-(a.seat?.05:0)-(a.takeOff?.15:0)
}
export class Judge{
 moves;marks:Mark[]=[];id:string;j=0;index=0;hold=0;start=0;errors=0;lastStep=0;beat=1;changes=0;progress=0;sum=[0,0,0,0];n=0;coverage=0;prev=0;total=0
 lastAngle=0;travel=0;samples=0;own=0;saluteTick=-1
 close=false;astray=0;last=0
 round=0;turned=0;clean=1 // radians of a pirouette, and how clean the changes of lead were
 constructor(id:string,public revision=judging){this.moves=test(id,revision);this.id=id}
 get holdGoal(){return this.revision>=2&&this.m?.special===1?720:360}
 get m(){return this.moves[this.index]}
 get done(){return !this.m}
 get score(){return pct(this.marks)}
 get still(){return stationary(this.m)}
 // A change of the canter lead. From 28 on `crossed` says that he changed in front and not behind.
 onChange(crossed=0){this.changes++;if(this.revision>=4)this.clean=Math.min(this.clean,1-.6*crossed)}
 onStep(limb:number,tick:number,rate:number){
  if(limb!==0||!rate)return
  if(this.lastStep)this.beat=1-clip(Math.abs((tick-this.lastStep)*rate/120-1)*2)
  this.lastStep=tick
 }
 // `help` is the help of this very tick, as the controls carry it.
 update(s:Float32Array,press:boolean,omit=false,help=0){
  if(this.done||s[25]<0)return
  const [tick,u,v,yaw,speed]=s,m=this.m,p=m.path,still=this.still
  let j=nearest(p,u,v,this.j,8),dist=len(p[j],[u,v]),final=len(p.at(-1)!,[u,v])
  const circle=this.revision>=2&&m.name.includes('20 m circle')
  if(circle){
   const theta=Math.atan2(v-30,u),r=Math.hypot(u,v-30)+(this.revision<4?0:10-track)
   if(this.samples&&r>6.6&&r<13.4)this.travel+=angle(theta-this.lastAngle)
   this.lastAngle=theta;this.samples++
   dist=Math.max(dist,Math.abs(r-10))
  }
  const right=s[6]===m.gait,spec=m.special,ending=j>=p.length-3
  let q=m.lead&&s[8]!==m.lead?.24:1
  if(this.revision>=4)q=figure(s,m,j,p)
  else{
  if(spec===6)q=j>p.length-10?1-Math.max(0,s[37]):clip(.19+s[37])
  if(spec===7)q*=.27+.73*s[13]
  if(Math.abs(spec)===5||spec===4)q=clip(s[39]*Math.sign(spec))
  if(spec>=1&&spec<=3)q*=s[45]===spec?1:.1
  }
  // A pirouette is over when he has gone round. It is judged by where it began, not along a line.
  const round=this.revision>=4&&spec===3
  if(round){if(this.total)this.round+=angle(yaw-this.turned)*m.lead;this.turned=yaw;dist=Math.max(0,len(p[0],[u,v])-1.9)}
  if(!this.start)this.start=tick
  this.j=j
  if(still){
    // Where he stands is what the line is worth. From 5 on it is counted wherever it is, for a rider who has stopped has done what he can.
    let stable=(spec===1?s[45]===1:speed<.05)&&(this.revision>=5||dist<(this.revision<4?1.8:spec===1?9:5))
    this.hold=stable?this.hold+1:0
    this.progress=clip(this.hold/this.holdGoal)
  }else{
    let goal=p[Math.min(j+1,p.length-1)]
    let target=Math.atan2(goal[0]-p[j][0],goal[1]-p[j][1])
    if(dist<1.72&&j>this.prev){this.coverage+=Math.min(1,j-this.prev);this.prev=j}
    // Sideways he does not look where he goes. Then it is his way that has to be straight.
    const heads=this.revision>=4?yaw+Math.atan2(s[39],Math.max(1.2,speed)):yaw
    if(!ending&&!round)dist+=.51*Math.abs(angle(heads-target))
    this.progress=round?clip(this.round/(2*Math.PI)):j/(p.length-1)
  }
  const transition=tick-this.start<160
  if(!transition&&!right)this.errors++
  this.total++;this.own+=ownShare(help)
  if(!transition||right){
   this.n++
   this.sum[0]+=1-clip(dist/(still?1.65:2.7))
   this.sum[1]+=right?(still&&spec!==1?1:.3+.7*this.beat):0
   this.sum[2]+=q
   this.sum[3]+=s[11]
  }
  // Whoever stops for the halt a few steps too soon has come to it.
  const stops=this.revision>=5&&!still&&speed<.05&&final<6&&this.moves[this.index+1]?.gait===0
  // Whoever comes past the letter beside it has ridden the figure, and its line is worth what it was: the
  // next one begins. To wait for the very spot once cost him that one and the six behind it.
  const [e,f]=[p.at(-1)!,p.at(-3)??p[0]!],past=this.revision>=5&&!still&&!round&&ending&&final<7&&(!circle||this.travel>1.9*Math.PI)&&(u-e[0])*(e[0]-f[0])+(v-e[1])*(e[1]-f[1])>0
  const finished=stops||past||(still?this.hold>=this.holdGoal&&(press||spec===1):round?this.round>=6.1:ending&&final<1.82&&(!circle||this.travel>1.9*Math.PI))
  // A movement that can't come any more scores nothing, and the test goes on:
  // past the place of a halt, half a minute without one, or far off the line.
  if(this.revision>=3&&!finished&&!omit){
   this.close||=dist<2.5
   const five=this.revision>=5
   // Past a halt he has the way to stop in, and longer than half a minute nobody waits: not for a figure
   // that does not come, and from 5 on not for a horse that stands either.
   const away=still?!this.hold&&(this.close&&dist>(five?16:5)||(five||speed>.05)&&tick-this.start>3600):dist>9||j===this.last&&(five||speed>.5)
   this.astray=away?this.astray+1:0;this.last=j
   omit=this.astray>=(still?30:dist>9?480:speed>.5?1200:3600)
  }
  if(!finished&&!omit)return
  if(finished&&!omit&&still&&spec!==1&&press)this.saluteTick=tick
  const metrics=this.sum.map(v=>v/Math.max(1,this.n))
  if(!still)metrics[0]*=round?1:clip(this.coverage/Math.max(1,p.length-3))
  if(spec===8)metrics[2]=clip(this.changes/4)*this.clean
  const beat=s[26]/.625
  const musical=this.revision===1?1-2*Math.abs(tick%75/75-.5):1-2*Math.abs(beat-Math.round(beat))
  metrics.push(1-clip(this.errors/Math.max(1,this.total)*1.4),musical)
  // A halt is no figure, there is nothing in it that the help could ride for him.
  if(this.revision>=5)metrics.push(still&&spec!==1?1:this.own/Math.max(1,this.total))
  this.marks.push(scoreMark(m,metrics,tick,omit,this.id==='music'))
  this.round=this.turned=0;this.clean=1
  this.travel=this.samples=this.lastAngle=0
  this.index++;this.n=this.j=this.start=this.progress=this.errors=this.hold=this.changes=this.prev=this.coverage=this.total=this.own=0
  this.sum=[0,0,0,0];this.lastStep=0;this.beat=1;this.close=false;this.astray=this.last=0
 }
}

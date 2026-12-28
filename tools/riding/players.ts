// Riders for the test bench. Each one sees what a player sees, a moment late
// and not quite right, and rides with the eight controls a player has. None may
// read a number that the game neither shows nor lets you feel: no traits, no
// doubt, no spread that the horse will add. What they read is listed in `seen`.
import {dice,type Dice} from '../../content/people'
import {St,packAssists,presets,type Assists} from '../../content/ride-events'
import {asLaid,drawnFor} from '../../content/small'
import {empty,followLine,nearest,ahead,angle,type Controls} from '../../web/sim'
import {len,type Course,type P} from '../../content/courses'
import {approach} from '../../web/stride'
import {Eye,asksLeg,cueOf,type Taught} from '../../web/ride/cue'
import {roomToTurn,roundAgain} from '../../web/ride/round-again'
import {walk,type Stop,type Walk} from './walk'
import {Hands,Keys,type Timing} from './hands'
import {Thumbs} from './thumbs'
import {Horseman} from './horseman'

export type Skill={
 name:string
 help:Assists,line:boolean // the switches, and whether the page steers
 react:number     // seconds from seeing to doing
 half:number      // share of fences where he sees the distance wrong by half a stride
 see:number       // otherwise the spread of what he sees, in strides
 clock:number     // spread of the aid in seconds
 wander:number    // metres off the line he means to ride
 feel:number      // spread of what he feels of impulsion and balance, 0 to 1
 forget:number    // share of fences where he leaves out one thing: filling, sitting up or the leg
 pace?:number     // holds this much leg and does nothing else
 hold?:number     // and this much hand
 legs?:boolean    // gives a leg before a big fence when the page asks for it, with everything else ridden for him
 knows?:number    // seconds that his own fingers take, and that he has learned to steer ahead by
 late?:number     // begins everything this many strides later
 dull?:boolean    // does not look for a distance at all
 think:number     // seconds between two decisions with leg and hand
 body?:Timing     // how well he times a tap of the leg and his fold over a fence
 keys?:boolean    // has a keyboard and the prompts of the page (web/ride/cue.ts), and knows nothing else
 taught?:Taught   // in a lesson: what the page asks of him so far
 deaf?:(keyof Taught)[] // and the prompts he takes no notice of
}
export const skills:Record<'pace'|'beginner'|'prompted'|'good'|'near'|'keyboard',Skill>={
 pace:{name:'pace only',help:presets.guided,line:true,react:.25,half:0,see:0,clock:0,wander:0,feel:0,forget:0,think:1,pace:.25},
 beginner:{name:'beginner',help:presets.guided,line:true,react:.45,half:0,see:0,clock:.2,wander:0,feel:.2,forget:.25,late:2,dull:true,think:.8,legs:true},
 // Somebody new who steers and does what the page says, and it says one thing: the leg before a big fence.
 prompted:{name:'prompted',help:presets.guided,line:true,react:.32,half:0,see:0,clock:.12,wander:.12,feel:.05,forget:.1,think:1,pace:0,legs:true},
 good:{name:'good',help:presets.club,line:false,react:.25,half:.2,see:.07,clock:.08,wander:.22,feel:.08,forget:.05,think:.4,body:{beat:.035,fold:.06}},
 near:{name:'near-perfect',help:presets.expert,line:false,react:.12,half:.02,see:.007,clock:.008,wander:.022,feel:.008,forget:.005,think:.2,body:{beat:.012,fold:.015}},
 keyboard:{name:'keyboard',help:presets.club,line:false,react:.25,half:.22,see:.09,clock:.1,wander:.25,feel:.11,forget:.06,think:.4,body:{beat:.042,fold:.07,keys:true}}
}
// Everything a rider reads from the state. The gauges of impulsion and heat,
// the marks for strides and miss, and what the seat tells him.
const seen=[1,2,3,4,5,6,7,8,9,10,11,14,19,20,21,22,24,25,26,29,32,31,St.Impulsion,St.Heat,St.Seat,St.LookAt,St.LookHow,St.Left,St.Miss,St.Tank,St.Hand]
const slowest=4.6,quickest=7.8,gain=1.2,quick=.1,rate=1.85 // what he rides at the most to mend a miss, how much of it at once, how fast at a fence, his strides a second
const HAND=180 // where he remembers his own hands
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const bell=(r:Dice)=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())

// How a fence wants to be met: metres a second at take-off, and how full.
// A tall upright asks for a short, round canter, a spread for more forward.
export type Plan={speed:number,fill:number}
export function plan(q:Stop,fast=0):Plan{
 const {h,l,k}=q.g
 if(k===2)return {speed:6.4+fast,fill:.85}
 const tall=clip((h-1)/.6)
 return {speed:5.8+(l?.2:0)+fast,fill:clip(.68+.36*tall+(l?.05:0),0,.99)}
}

// Across the country: how fast he comes to a fence, and how full. A table or a hedge is jumped
// out of the gallop. What is narrow, a corner, a step or a drop wants a horse that has come back.
export function field(q:Stop,close:number):Plan{
 const {h,w,k,corner}=q.g,hard=(w<2.4?1:0)+(corner?.8:0)+(k===7?1.3:0)+(k===6?.4:0)+close
 return {speed:Math.max(6.4,8.9-1.1*hard-(k===7&&!h?.5:0)),fill:Math.min(.95,.55+.18*hard)}
}

export class Rider{
 private walk:Walk
 private r:Dice
 private past:Float32Array[]=[]
 private j=0
 private drift=0                 // how far off his line he sits just now
 private next=-1                 // the fence he has his eye on
 private eye=0;private late=0    // his error for this fence: distance in strides, aid in seconds
 longer=0                        // notches of longer reins that he rides with, from version 26 on
 private skip=''                 // what he will leave out
 private asked=-1;private askAt=0
 private counted=0;private beat=0 // strides since the last landing, with a part of one
 private landed=-1e9;private air=false
 private way?:{path:P[],j:number}// around again after a stop
 private stopped=0;private back=-1
 private hands=[0,0,0]           // leg, stride and hand as he holds them now
 private mean=[0,0,0]            // and as he has decided to
 private decided=-1e9
 private trim=0                  // what this horse needs more or less than others
 // For trials: makes a mistake on purpose at this fence.
 slip?:(i:number)=>{eye?:number,late?:number,skip?:string}|undefined
 // The strides that he was told to ride between two fences, for the trainer's exercise.
 told?:(i:number)=>number|undefined
 private body?:Hands;private fingers?:Keys|Thumbs;private own:Dice
 // From version 26 on he sits on a horse that his aids push on. He feels it when he gets on.
 private pushed=false;private stuck=0;private bends=0;private man?:Horseman;private pace=6;private trend=0;private soon=6;private idea={turn:0,speed:6,gather:.4,still:false}
 constructor(public c:Course,public skill:Skill,seed:string|number,public fast=0){
  this.walk=walk(c);this.tight=asLaid(c.id);this.r=dice('rider',skill.name,c.id,seed)
  this.own=dice('body',skill.name,c.id,seed)
 }
 private new(i:number){
  const {half,see,clock,forget}=this.skill,r=this.r
  this.next=i;this.asked=-1
  this.eye=r()<half?(r()<.5?-.5:.5):see*bell(r)
  this.late=clock*bell(r)
  const things=['fill','sit','leg'];const which=things[Math.floor(r()*things.length)]
  this.skip=r()<forget?which:''
  const x=this.slip?.(i);if(x){this.eye=x.eye??this.eye;this.late=x.late??this.late;this.skip=x.skip??this.skip}
 }
 private tight=false
 // Where the hands go for a horse here, on a line that is `off` metres to the side.
 private steer(u:number,v:number,yaw:number,speed:number,path:P[],j:number,off:number){
  const d=Math.max(2.4,speed*.85),p=ahead(path,j,d),q=ahead(path,j,d+1)
  const dir=Math.atan2(q[0]-p[0],q[1]-p[1]),x=p[0]+off*Math.cos(dir)-u,y=p[1]-off*Math.sin(dir)-v
  const bend=2*Math.sin(angle(Math.atan2(x,y)-yaw))/Math.max(d,Math.hypot(x,y))
  return clip(bend*speed/Math.min(1.21,5.95/Math.max(1,speed)),-1,1)
 }
 // A way of few points has none within the metre: then the next one says where it goes, not the north.
 // How fast he wants to turn on a horse with a body, who follows a third of a second late: the
 // bend of the way there, his nose against the way, and how far beside it he is.
 private round=0
 private along(path:P[],s:Float32Array,j:number,span:number){
  let best=j,d=Infinity
  for(let i=Math.max(0,j-4);i<Math.min(path.length-1,j+span+1);i++){
   const [x,y]=path[i],[u,v]=path[i+1],l=Math.hypot(u-x,v-y)||1,wrong=1-((u-x)*Math.sin(s[3])+(v-y)*Math.cos(s[3]))/l,n=Math.hypot(x-s[1],y-s[2])+3*wrong
   if(n<d){d=n;best=i}
  }
  return best
 }
 private lead(s:Float32Array,o:Float32Array,path:P[],j:number,off:number){
  const v=Math.max(2,o[4]),late=(s[0]-o[0])/120+.28+(this.skill.knows??0),yaw=o[3]+this.bends*late,go=v*late,u=o[1]+Math.sin(yaw)*go,w=o[2]+Math.cos(yaw)*go
  const k=this.tight&&!this.way?this.along(path,Float32Array.of(0,u,w,yaw),j,14):nearest(path,u,w,j,20),at=(d:number)=>{const p=ahead(path,k,d);let q=ahead(path,k,d+1.2);if(q===p)q=path[path.indexOf(p)+1]??p;return Math.atan2(q[0]-p[0],q[1]-p[1])}
  const here=at(0),far=v*(this.tight&&!this.way?.6:.45),bend=angle(at(far)-here)/Math.max(.1,far),p=path[k],beside=(u-p[0])*Math.cos(here)-(w-p[1])*Math.sin(here)-off
  // At a gallop he looks a second ahead and rides there, and what pulls him off his line all the
  // time he learns to lean against.
  if(this.c.mode===2&&!this.way){
   const straight=Math.abs(bend)<.05&&!this.air&&Math.abs(angle(here-yaw))<.12,most=.24-.62*Math.max(0,this.skill.react-.12)
   this.leans=clip(straight?this.leans-.10*clip(beside,-1,1)/120:this.leans*(1-(this.air?6:1.5)/120),-most,most)
   const d=Math.max(5,((this.idea.gather>.3?.75:1.05)+3*Math.max(0,this.skill.react-.12))*v),p=ahead(path,k,d),q=ahead(path,k,d+1),dir=Math.atan2(q[0]-p[0],q[1]-p[1]),x=p[0]+off*Math.cos(dir)-u,y=p[1]-off*Math.sin(dir)-w
   return clip(2*Math.sin(clip(angle(Math.atan2(x,y)-yaw),-1.5,1.5))/Math.max(d,Math.hypot(x,y))*v+this.leans,-1.1,1.1)
  }
  // Turned right round, left and right are equally far: he goes on the way he has begun.
  let wrong=angle(here-yaw);if(Math.abs(wrong)>2.2)wrong=Math.abs(wrong)*(this.round||=wrong<0?-1:1);else this.round=0
  return clip(v*bend+1.5*wrong-.30*v/5*clip(beside,-1.6,1.6),-1.1,1.1)
 }
 ride(s:Float32Array):Controls{
  const {skill,walk:w,c}=this,m=empty(),tick=s[0],hall=this.tight?drawnFor(c.id):undefined
  // From version 25 on leg, hand and seat are his own.
  this.pushed=s[St.Aids]>1
  if(this.pushed&&skill.body&&!this.man){this.man=new Horseman(skill.help,skill.body,()=>bell(this.own));if(skill.body.keys)this.fingers=new Keys(skill.help);else if(skill.body.stick)this.fingers=new Thumbs(skill.help,()=>bell(this.own))}
  if(!this.pushed&&s[St.Aids]&&skill.body&&!this.body){this.body=new Hands(skill.help,skill.body,()=>bell(this.own));if(skill.body.keys)this.fingers=new Keys(skill.help);else if(skill.body.stick)this.fingers=new Thumbs(skill.help,()=>bell(this.own))}
  m[6]=packAssists(skill.help,this.pushed?26:25)
  // Keep what he saw. He answers to the picture of a moment ago.
  const shot=new Float32Array(192);for(const k of seen)shot[k]=s[k];shot[0]=tick;shot.set(this.hands,HAND)
  this.past.push(shot);if(this.past.length>90)this.past.shift()
  const o=this.past[Math.max(0,this.past.length-1-Math.round(skill.react*120))]
  if(s[24]!==this.next)this.new(s[24])
  const q=w.stops[Math.min(s[24],w.stops.length-1)]
  // Down on the ground again
  if(this.air&&s[19]<0)this.landed=tick
  this.air=s[19]>=0
  if(this.air)this.counted=0;else if(s[7]<this.beat-.4)this.counted+=1
  this.beat=s[7]
  // Stopped: around again
  if(s[28]!==this.stopped){this.stopped=s[28];this.back=tick;this.new(s[24])}
  // On his way round he can find himself with his nose against another fence.
  if(c.mode===2&&this.back<0&&this.way&&s[4]<.5&&s[21]<2){if(++this.stuck>120){this.stuck=0;this.back=tick}}else this.stuck=0
  if(this.back>=0){
   // First he steps back until there is room to turn.
   const {p,d}=q.g
   if(c.mode===2&&tick-this.back<70)return m
   if(((p[0]-s[1])*d[0]+(p[1]-s[2])*d[1]<roomToTurn||c.mode===2&&s[21]<roomToTurn)&&tick-this.back<600&&!(c.mode===2&&s[4]>1.5)){if(tick-this.back>120)m[5]=64;return m}
   this.back=-1;this.way={path:roundAgain([s[1],s[2]],q.g,c.mode===2?c.g:undefined,s[4]>2.5,undefined,undefined,8,false,hall?c.g:undefined,hall),j:0}
  }
  // Across the country nobody rings a bell: who sees that he went past it turns round by himself. In a
  // full hall he has to as well, or the next fence on his way is the wrong one.
  if(!this.way&&(c.mode===2||this.tight)&&!this.air&&q.i<w.stops.length-1&&(s[1]-q.g.p[0])*q.g.d[0]+(s[2]-q.g.p[1])*q.g.d[1]>5&&this.j>q.j+6)this.way={path:roundAgain([s[1],s[2]],q.g,c.g,s[4]>2.5,s[3],hall?c.g:undefined,8,false,hall?c.g:undefined,hall),j:0}
  const free=!this.way
  // In a full hall the way crosses itself every few metres. He knows which part of the course he is on.
  this.j=this.tight?this.along(w.path,s,this.j,free?16:0):nearest(w.path,s[1],s[2],this.j,free?54:0)
  if(this.way){
   this.way.j=nearest(this.way.path,s[1],s[2],this.way.j,14)
   const at=this.way.path[this.way.j]
   // He lost his way back altogether, so he takes a new one from where he is.
   if(c.mode===2&&Math.hypot(at[0]-s[1],at[1]-s[2])>18){
    // The turn that comes first can pull against his own heading, and then he rides straight on for ever. So the second time
    // he goes the short way back.
    this.way={path:roundAgain([s[1],s[2]],q.g,c.g,true,this.astray++?undefined:s[3]),j:0}
   }
   if(this.air||this.way.j>=this.way.path.length-3){this.way=undefined;this.astray=0;this.j=nearest(w.path,s[1],s[2],q.j,60)}
  }
  if((s[5]<3||c.mode===2&&skill.help.takeOff&&s[5]<4)&&tick%8===0&&(this.stopped===0||s[4]<4))m[5]=1
  // The line. He leads the picture by his own delay, as anybody does on a horse.
  const wander=skill.wander
  this.drift+=-this.drift/180+wander*Math.sqrt(2/180)*bell(this.r)
  if(this.way||!skill.line){
   // A horse with a body turns a third of a second after he is asked to, in the steps of his forehand.
   this.bends+=(o[32]-this.bends)*.045
   const t=(tick-o[0])/120+(this.pushed?.30:0),yaw=o[3]+(this.pushed?this.bends:o[32])*t,path=this.way?.path??w.path,j=this.way?.j??this.j
   m[0]=this.steer(o[1]+Math.sin(yaw)*o[4]*t,o[2]+Math.cos(yaw)*o[4]*t,yaw,Math.max(2,o[4]),path,j,this.drift)
   m[0]=Math.round(m[0]*64)/64
  }else m[0]=Math.round(followLine(s,w.path,this.j)*1000)/1000
  if(skill.legs&&c.mode!==2){
   while(m.length<10)m.push(0)
   if(asksLeg(o,q.g)&&this.skip!=='leg')m[8]=m[9]=1
  }
  if(skill.pace!==undefined){m[1]=skill.pace;m[3]=skill.hold??0;return m}
  if(skill.keys)return this.keyboard(s,m)
  if(this.man){
   // Within a stride he pushes and holds: what counts is the canter over a whole one, and whether it grows.
   const was=this.pace;this.pace+=(o[4]-was)*3.5/120;this.trend+=((this.pace-was)*120-this.trend)*4/120
   this.soon=this.pace+clip(this.trend*.6,-.8,.8)
   if(tick-this.decided>=skill.think*60){this.decided=tick;this.think(s,o,q)}
   const path=this.way?.path??w.path
   // Near a fence he takes care where he goes, also when he comes to it a second time.
   this.idea.turn=this.lead(s,o,path,nearest(path,s[1],s[2],this.way?.j??this.j,this.way?14:20),this.drift*(c.mode===2?clip((this.way?Math.hypot(q.g.p[0]-s[1],q.g.p[1]-s[2]):Math.abs(q.at-w.at[this.j]))/30,.4):1))
   this.man.ride(s,m,this.idea,this.soon)
   // Longer reins once he is under way: more ground in every stride, and less of the horse in the turns.
   // Who has been told five strides or seven sets them on the way to the line, the long ones when
   // the turn is behind him.
   const told=this.told?.(s[24])??this.told?.(s[24]+1),round=[4,10,16].some(k=>Math.abs(w.turn[Math.min(this.j+k,w.turn.length-1)]||0)>.05),reins=c.mode===2?this.reins:told?told<6&&!round?-2:told>6?1:0:-this.longer
   if(c.mode===2&&s[19]<0&&tick%30===15&&s[St.Perch]!==this.seat)m[5]|=s[St.Perch]<this.seat?1024:2048
   if((this.landed>0||c.mode===2)&&s[19]<0&&tick%30===0)m[5]|=s[St.Rein]>reins?512:(told||c.mode===2)&&s[St.Rein]<reins?256:0
   this.fingers?.through(s,m,c.mode===2)
   return m
  }
  // He makes up his mind a few times a second, and hands and legs take a moment.
  if(tick-this.decided>=skill.think*120){this.decided=tick;this.mean=this.canter(s,o,q)}
  this.hands=this.hands.map((v,k)=>v+clip(this.mean[k]-v,-5/120,5/120))
  for(const k of [0,1,2])m[k+1]=Math.round(this.hands[k]*32)/32
  this.aid(s,o,q,m)
  const left=s[St.Left]
  this.body?.ride(s,m,[m[1],m[2],m[3]],left>=0&&left<1.25)
  this.fingers?.through(s,m,c.mode===2)
  return m
 }
 // The canter he wants on a horse that his aids push on: so fast, and so well gathered.
 private think(s:Float32Array,o:Float32Array,q:Stop){
  if(this.c.mode===2)return this.gallop(s,o,q)
  const {skill,c,walk:w}=this,want=plan(q,this.fast),stride=Math.max(2.4,o[9]||3.6),away=this.way?20:(q.at-w.at[this.j])/stride-.6
  const cruise=clip(c.len/c.limit*1.16,6.2,7)+this.fast,near=away<6
  const bend=Math.max(...[2,8,14].map(k=>Math.abs(w.turn[Math.min(this.j+k,w.turn.length-1)]||0)))
  let speed=near?want.speed+quick:cruise,gather=near?want.fill*.9:.5
  if(bend>.08)speed=Math.min(speed,6+(Math.max(0,.5*this.fast)))
  // In a hall one turns on eight metres and less. Nobody canters round there at six metres a second.
  if(this.tight&&!skill.dull){const k=Math.max(...[0,4,9,14,20,26].map(n=>Math.abs(w.turn[Math.min(this.j+n,w.turn.length-1)]||0)));if(k>.095){speed=Math.min(speed,Math.max(4.6,.56/k-.2));gather=Math.max(gather,.72)}}
  if(near&&this.skip==='fill')gather=.2
  // What he saw is a moment old, and he knows it.
  const strides=o[St.Left]<0?-1:Math.max(0,o[St.Left]-skill.react*o[10])
  let still=false
  if(!skill.dull&&strides>=0&&strides<=6.5&&s[19]<0&&o[20]===q.i&&o[0]>=this.landed){
   // If he is getting quicker already, the strides to come are longer than this one.
   const told=this.told?.(q.i),n=Math.max(.9,strides-.3)
   // Told how many it shall be, he counts, and does not take the spot that is nearest.
   const seen=told?clip((o[St.Left]-Math.max(.5,told-this.counted))*stride,-6,6):this.sight(o)
   const miss=(seen-(this.soon-this.pace)/Math.max(1,o[10])*n*.7)/stride
   speed=clip(this.soon*(1+gain*miss/n),slowest,quickest)
   if(told&&strides>1.2)gather=clip(gather-.22*miss,0,1)
   // From too far off he sits still and waits for one more.
   if(strides<1.35)still=this.sight(o)>(q.g.k===2?.6:.9)
  }else if(q.bend<25&&q.gap<31&&s[19]<0&&!skill.dull){
   const ground=q.gap-5.5,n=this.told?.(q.i)??Math.max(1,Math.round(ground/3.45+.4))
   speed=clip(ground/(n-.4)*rate,5,7.4)
  }
  this.idea={...this.idea,speed,gather,still:still||this.skip==='leg'&&strides>=0&&strides<1.35}
 }
 // Between the fences he stands in the stirrups and lets him run. Seven strides out he sits down,
 // takes up the reins and has him back by the time he looks for his distance.
 private astray=0;seat=0;reins=0;private leans=0
 private gallop(s:Float32Array,o:Float32Array,q:Stop){
  const {skill,walk:w}=this,stride=Math.max(3,o[9]||5),far=this.way?60:q.at-w.at[this.j],after=w.stops.find(x=>x.i>q.i&&!x.g.alt),near=!!after&&after.gap<22&&after.i<w.stops.length-1,close=near?after!.g.w<2.4?1.7:.9:q.g.part>0?.9:0
  const want=field(q,close),away=far/stride-.6,last=q.i>=w.stops.length-1
  // As fast as the bends in front of him let him: he sees them coming.
  let bends=99;for(let d=0;d<45;d+=5){let k=this.j;while(k<w.at.length-1&&w.at[k]<w.at[this.j]+d)k++;const r=Math.abs(w.turn[k]||0);if(r>.004)bends=Math.min(bends,Math.sqrt(3.9/r+2*2.2*d))}
  let speed=Math.min(bends,last?11:Math.min(11.2+this.fast,Math.sqrt(want.speed**2+2*1.3*Math.max(0,far-6*stride)))),gather=away<9?want.fill*.95:.15,still=false
  const strides=o[St.Left]<0?-1:Math.max(0,o[St.Left]-skill.react*o[10])
  if(!skill.dull&&strides>=0&&strides<=5.5&&s[19]<0&&o[20]===q.i&&o[0]>=this.landed){
   const n=Math.max(.9,strides-.3),miss=(this.sight(o)-(this.soon-this.pace)/Math.max(1,o[10])*n*.7)/stride
   speed=Math.min(bends,clip(this.soon*(1+gain*miss/n),want.speed-1.4,want.speed+.7))
   if(strides<1.35)still=this.sight(o)>.9
  }
  if(this.way){speed=6.4;gather=.6}
  this.seat=this.way?1:last||away>9?3:q.g.k===7&&!q.g.h?0:1;this.reins=!this.way&&(last||away>9)?-1:0
  this.idea={...this.idea,speed,gather,still:still||this.skip==='leg'&&strides>=0&&strides<1.35}
 }
 // Leg, hand and stride. Everything about the canter.
 private canter(s:Float32Array,o:Float32Array,q:Stop){
  const {skill,c,walk:w}=this,want=plan(q,this.fast),since=(s[0]-this.landed)/120
  const left=q.at-w.at[this.j],stride=Math.max(2.4,o[9]||3.6),away=this.way?20:left/stride-.6
  const felt=(x:number,k:number)=>clip(x+skill.feel*Math.sin(s[0]*.013+k+q.i*2.3)*1.4)
  // Whose canter is ridden for him gives power with the leg, when the page asks, and not with pace.
  const imp=skill.legs?1:felt(o[St.Impulsion],1),bal=felt(o[11],2),heat=o[St.Heat]
  // The clock: what the course allows, and a little in hand.
  const cruise=clip(c.len/c.limit*1.07,5.7,6.6)+this.fast
  const near=away<7-(skill.late??0),bend=Math.abs(o[14])>.3||Math.abs(w.turn[Math.min(this.j+8,w.turn.length-1)])>.05
  let speed=near?want.speed:cruise,fill=0
  if(near&&this.skip!=='fill')fill=clip((want.fill-imp)*4+.12)*(heat>.7?.6:1)
  if(bend&&!near)fill=Math.max(fill,.3)
  let hand=0
  // Sit up after a fence until he carries himself, sooner if the next one is close.
  const linked=q.bend<25&&q.gap<20
  if(since<1.3&&bal<.85&&this.skip!=='sit'&&since>skill.react+(skill.late??0)*.15){hand=(linked?.15:.6)*clip((.9-bal)*4);fill=Math.max(fill,.35)}
  const open=skill.dull?0:this.distance(s,o,q,stride)
  // He knows how much leg makes which pace and corrects slowly. Chasing every
  // change of speed would only rock the horse to and fro. Longer steps are
  // quicker over the ground, and he lets that happen.
  if(s[19]<0&&s[5]===3&&s[4]>4.5)this.trim=clip(this.trim+(speed*(1+.06*o[HAND+1])-o[4])*.22*skill.think,-.35,.35)
  const push=clip((speed/6-1)/.435+this.trim,-.6,.6)
  const leg=clip(.75*fill+push+(this.skip==='leg'&&near?-.25:0),-1,1),rein=clip(.75*fill-push+hand)
  // He looks at the fence: a good rider answers with the leg.
  if(o[St.LookAt]===q.i&&o[St.LookHow]>.25&&this.skip!=='leg')return [clip(leg+.5,-1,1),open,rein*.6]
  return [leg,open,rein]
 }
 // Metres too far (above 0) or too close, as he sees it. A wrong eye rights
 // itself from three and a half strides on, when half of the room is gone.
 private sight(o:Float32Array){
  const stride=Math.max(2.4,o[9]||3.6),miss=o[St.Miss]/stride+this.eye*clip((o[St.Left]-1.2)/2.3,.15)
  return (miss-Math.round(miss))*stride
 }
 // Seeing a distance, six strides out: how much to lengthen or shorten.
 private distance(s:Float32Array,o:Float32Array,q:Stop,stride:number){
  const strides=o[St.Left]
  if(strides<0||strides>6.5||s[19]>=0||o[20]!==q.i||o[0]<this.landed){
   // Between two fences on one line he has walked the strides and starts from there.
   if(q.bend>25||q.gap>31)return 0
   // Five and a half metres go to landing and take-off, and the first and the
   // last stride are short, together by two fifths of one.
   const ground=q.gap-5.5,n=this.told?.(q.i)??Math.max(1,Math.round(ground/3.45+.4))
   return clip((ground/(n-.4)/3.45-1)/.12,-1,1)
  }
  const miss=this.sight(o)/stride
  // The marks speak of the canter as it is. So: change it until they say zero, then keep it.
  return clip(o[HAND+1]+miss/(Math.max(.8,strides-.4)*(this.body&&!this.skill.help.balance?.19:.12)),-1,1)
 }
 // The aid that says: this one. It goes with the rhythm of the canter, so his
 // reaction does not make it late. His timing does.
 private aid(s:Float32Array,o:Float32Array,q:Stop,m:Controls){
  const left=s[St.Left]
  if(this.skill.dull||left<0||left>1.5||this.asked===q.i&&s[0]-this.askAt<60)return
  if(left/Math.max(1.2,s[10])>=(this.body?.2:.26)+this.late)return
  // From too far off he keeps still and waits for one more. Nearer than that
  // no other stride fits, so he had better go with him.
  const {h,l,k}=q.g
  if(o[St.Left]>=0&&this.sight(o)>(k===2?.6:.9-.15*clip((h-1)/.6)-(l?.15:0)))return
  m[5]|=8;this.asked=q.i;this.askAt=s[0]
 }
 // Keys go down and up. What they do is in Input.read of web/controls.ts: a rein
 // grows while it is held, and W is only a leg after a third of a second.
 private held=new Map<string,number>();private wish=new Set<string>();private turns:[number,string,boolean][]=[]
 private owed=0;private jumpAt=-1;private eyes=new Eye()
 private want(k:string,on:boolean,t:number,react:number){
  if(this.wish.has(k)===on)return
  if(on)this.wish.add(k);else this.wish.delete(k)
  this.turns.push([t+120*Math.max(.12,react*(1+.25*bell(this.r))),k,on])
 }
 private keyboard(s:Float32Array,m:Controls){
  const t=s[0],{skill,held}=this,down=(k:string)=>held.has(k)?1:0,{ask:cue,way:open,side}=cueOf(this.c,s,approach(this.c,s),s[25]<0?0:s[24],this.eyes.look(s,down('E')-down('Q'),skill.help.eye),held.has('W')&&held.has('Shift'),skill.taught),deaf=(k:keyof Taught)=>!!skill.deaf?.includes(k),long=(k:string)=>held.has(k)&&t-held.get(k)!>38?1:0
  // The prompt names one or two keys. It takes longer to find them than to let go.
  const forgets=this.skip==='fill'?'power':this.skip==='sit'?'collect':''
  const way=deaf('stretch')?0:open
  this.want('W',cue==='forward'||cue==='power'&&forgets!==cue&&!deaf(cue),t,skill.react+.1)
  this.want('Shift',(cue==='power'||cue==='collect')&&forgets!==cue&&!deaf(cue),t,skill.react+.1)
  this.want('E',way>0,t,skill.react+.1);this.want('Q',way<0,t,skill.react+.1)
  // He has seen the mark come and is ready for it, but not to the hundredth.
  if(cue==='jump'&&this.asked!==s[24]){this.asked=s[24];this.jumpAt=t+Math.round(120*Math.max(.07,.8*skill.react+this.late+(this.skip==='leg'?.25:0)))}
  if(t===this.jumpAt)m[5]|=8
  // A and D: he gives as much rein in pulses as the bend asks for.
  const aim=side?.7*side:m[0],rein=(k:string)=>held.has(k)?.45+.55*clip((t-held.get(k)!)/23):0
  this.owed=clip(this.owed+(aim-rein('D')+rein('A'))/120,-.25,.25)
  for(const [k,f] of [['D',1],['A',-1]] as const){
   if(!held.has(k)&&this.owed*f>.045)held.set(k,t)
   else if(held.has(k)&&this.owed*f<0&&t-held.get(k)!>7)held.delete(k)
  }
  this.turns=this.turns.filter(([at,k,on])=>{if(at>t)return true;if(on)held.set(k,t);else held.delete(k);return false})
  m[0]=Math.round((rein('D')-rein('A'))*64)/64
  m[1]=.68*long('W');m[2]=down('E')-down('Q');m[3]=down('Shift')
  return m
 }
}

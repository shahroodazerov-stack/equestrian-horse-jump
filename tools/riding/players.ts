// Riders for the test bench. Each one sees what a player sees, a moment late
// and not quite right, and rides with the eight controls a player has. None may
// read a number that the game neither shows nor lets you feel: no traits, no
// doubt, no spread that the horse will add. What they read is listed in `seen`.
import {dice,type Dice} from '../../content/people'
import {St,packAssists,presets,type Assists} from '../../content/ride-events'
import {empty,followLine,nearest,ahead,angle,type Controls} from '../../web/sim'
import {len,type Course,type P} from '../../content/courses'
import {approach,power} from '../../web/stride'
import {walk,type Stop,type Walk} from './walk'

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
 late?:number     // begins everything this many strides later
 dull?:boolean    // does not look for a distance at all
 think:number     // seconds between two decisions with leg and hand
 keys?:boolean    // has a keyboard and the prompts of the page, and knows nothing else
 told?:boolean    // and the page has the prompts that notes-design.md asks for, see `cueOf` and `measure`
}
export const skills:Record<'pace'|'beginner'|'good'|'near'|'keyboard'|'told',Skill>={
 pace:{name:'pace only',help:presets.guided,line:true,react:.25,half:0,see:0,clock:0,wander:0,feel:0,forget:0,think:1,pace:.25},
 beginner:{name:'beginner',help:presets.guided,line:true,react:.45,half:0,see:0,clock:.2,wander:0,feel:.2,forget:.25,late:2,dull:true,think:.8},
 good:{name:'good',help:presets.club,line:false,react:.25,half:.2,see:.07,clock:.08,wander:.22,feel:.08,forget:.05,think:.4},
 near:{name:'near-perfect',help:presets.expert,line:false,react:.12,half:.02,see:.007,clock:.008,wander:.022,feel:.008,forget:.005,think:.2},
 keyboard:{name:'keyboard',help:presets.club,line:false,react:.25,half:0,see:0,clock:.06,wander:.3,feel:0,forget:.04,think:.2,keys:true},
 told:{name:'keyboard, page as wished',help:presets.club,line:false,react:.25,half:0,see:0,clock:.06,wander:.3,feel:0,forget:.04,think:.2,keys:true,told:true}
}
// What the page says to a player on Club, in the order of rideCue in
// web/app/ride/hud.ts. The keyboard rider reads this and nothing else. `wish`
// is the page as notes-design.md asks for it: forward to water, and the hand
// alone only when balance is really gone, because it costs pace and so distance.
export type Cue=''|'back'|'canter'|'left'|'right'|'forward'|'wait'|'jump'|'power'|'collect'
export function cueOf(c:Course,s:Float32Array,wish=false):Cue{
 const near=approach(c,s),g=c.g[s[25]<0?0:s[24]]
 if(!g||s[19]>=0||s[29])return ''
 if(s[28]&&s[5]===0&&s[21]<3.2)return 'back'
 if(s[5]<3)return 'canter'
 if(near?.last&&near.strides<3.4){
  const free=c.g[near.index].w*.5-.17
  if(Math.abs(s[22])>free*.8)return s[22]>0?'left':'right'
  if(s[4]<4.2)return 'forward'
 }
 if(near?.last&&near.left<near.zone+.16*s[4])return near.ready?'jump':'wait'
 if(near?.last&&near.strides<7&&power(g,s)<1)return 'power'
 if(wish&&g.k===2&&near?.last&&near.strides<7)return s[4]<6.5?'forward':''
 if(g.k&&s[11]<(wish?.6:.8)&&(s[20]===s[24]&&s[21]<22||Math.abs(s[32])>.3))return 'collect'
 return ''
}
// What the page could say about the distance and does not say yet: -1 shorten,
// 1 lengthen. From six strides out, and until the miss is small.
export function measure(s:Float32Array,held=0){
 const left=s[St.Left],miss=s[St.Miss]
 if(s[19]>=0||s[20]!==s[24]||left<1.2||left>6.5)return 0
 // Half a stride too far is half a stride too close. Whoever has begun goes on.
 if(held&&Math.abs(miss)>.3*s[9])return held
 return Math.abs(miss)>(held?.12:.3)?Math.sign(miss):0
}
// Everything a rider reads from the state. The gauges of impulsion and heat,
// the marks for strides and miss, and what the seat tells him.
const seen=[1,2,3,4,5,6,7,8,9,10,11,14,19,20,21,22,24,25,26,29,32,31,St.Impulsion,St.Heat,St.Seat,St.LookAt,St.LookHow,St.Left,St.Miss,St.Tank,St.Hand]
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

export class Rider{
 private walk:Walk
 private r:Dice
 private past:Float32Array[]=[]
 private j=0
 private drift=0                 // how far off his line he sits just now
 private next=-1                 // the fence he has his eye on
 private eye=0;private late=0    // his error for this fence: distance in strides, aid in seconds
 private skip=''                 // what he will leave out
 private asked=-1;private askAt=0
 private landed=-1e9;private air=false
 private way?:{path:P[],j:number}// around again after a stop
 private stopped=0
 private hands=[0,0,0]           // leg, stride and hand as he holds them now
 private mean=[0,0,0]            // and as he has decided to
 private decided=-1e9
 private trim=0                  // what this horse needs more or less than others
 // For trials: makes a mistake on purpose at this fence.
 slip?:(i:number)=>{eye?:number,late?:number,skip?:string}|undefined
 constructor(public c:Course,public skill:Skill,seed:string|number,public fast=0){
  this.walk=walk(c);this.r=dice('rider',skill.name,c.id,seed)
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
 // Where the hands go for a horse here, on a line that is `off` metres to the side.
 private steer(u:number,v:number,yaw:number,speed:number,path:P[],j:number,off:number){
  const d=Math.max(2.4,speed*.85),p=ahead(path,j,d),q=ahead(path,j,d+1)
  const dir=Math.atan2(q[0]-p[0],q[1]-p[1]),x=p[0]+off*Math.cos(dir)-u,y=p[1]-off*Math.sin(dir)-v
  const bend=2*Math.sin(angle(Math.atan2(x,y)-yaw))/Math.max(d,Math.hypot(x,y))
  return clip(bend*speed/Math.min(1.21,5.95/Math.max(1,speed)),-1,1)
 }
 // After a stop he rides a circle and comes again, from far enough to find a canter.
 private around(s:Float32Array,q:Stop):P[]{
  const [dx,dy]=q.g.d,[x,y]=[s[1],s[2]],side=(q.g.p[0]*dy-q.g.p[1]*dx)>0?-1:1,path:P[]=[]
  const nx=dy*side,ny=-dx*side,fit=([a,b]:P):P=>[clip(a,-41,41),clip(b,-56,56)],r=5.5
  const back=(x-q.g.p[0])*dx+(y-q.g.p[1])*dy,run=Math.max(2,17+back)
  const arc=(cx:number,cy:number,f:number)=>{for(let i=1;i<=24;i++){const t=Math.PI*i/24;path.push(fit([cx-r*Math.cos(t)*nx+f*r*Math.sin(t)*dx,cy-r*Math.cos(t)*ny+f*r*Math.sin(t)*dy]))}}
  // Half a circle away from the fence, a stretch back, half a circle on to the line.
  const lane=[x+2*r*nx,y+2*r*ny]
  path.push([x,y]);arc(x+r*nx,y+r*ny,back>-3&&back<0?-.35:1)
  for(let i=1;i<=24;i++)path.push(fit([lane[0]-dx*run*i/24,lane[1]-dy*run*i/24]))
  const from:P=[q.g.p[0]-dx*(run-back),q.g.p[1]-dy*(run-back)]
  const m:P=[(lane[0]-dx*run+from[0])/2,(lane[1]-dy*run+from[1])/2],e:P=[lane[0]-dx*run-m[0],lane[1]-dy*run-m[1]]
  for(let i=1;i<=24;i++){const t=Math.PI*i/24;path.push(fit([m[0]+e[0]*Math.cos(t)-dx*Math.hypot(...e)*Math.sin(t),m[1]+e[1]*Math.cos(t)-dy*Math.hypot(...e)*Math.sin(t)]))}
  const goal:P=[q.g.p[0]+4*dx,q.g.p[1]+4*dy],start=path.at(-1)!,n=Math.ceil(len(start,goal)/.5)
  for(let i=1;i<=n;i++)path.push([start[0]+(goal[0]-start[0])*i/n,start[1]+(goal[1]-start[1])*i/n])
  return path
 }
 ride(s:Float32Array):Controls{
  const {skill,walk:w,c}=this,m=empty(),tick=s[0]
  m[6]=packAssists(skill.help)
  // Keep what he saw. He answers to the picture of a moment ago.
  const shot=new Float32Array(192);for(const k of seen)shot[k]=s[k];shot[0]=tick;shot.set(this.hands,HAND)
  this.past.push(shot);if(this.past.length>90)this.past.shift()
  const o=this.past[Math.max(0,this.past.length-1-Math.round(skill.react*120))]
  if(s[24]!==this.next)this.new(s[24])
  const q=w.stops[Math.min(s[24],w.stops.length-1)]
  // Down on the ground again
  if(this.air&&s[19]<0)this.landed=tick
  this.air=s[19]>=0
  // Stopped: around again
  if(s[28]!==this.stopped){this.stopped=s[28];this.way={path:this.around(s,q),j:0};this.new(s[24])}
  const free=!this.way
  this.j=nearest(w.path,s[1],s[2],this.j,free?54:0)
  if(this.way){
   this.way.j=nearest(this.way.path,s[1],s[2],this.way.j,14)
   if(this.air||this.way.j>=this.way.path.length-3){this.way=undefined;this.j=nearest(w.path,s[1],s[2],q.j,60)}
  }
  if(s[5]<3&&tick%8===0&&(this.stopped===0||s[4]<4))m[5]=1
  // The line. He leads the picture by his own delay, as anybody does on a horse.
  const wander=skill.wander
  this.drift+=-this.drift/180+wander*Math.sqrt(2/180)*bell(this.r)
  if(this.way||!skill.line){
   const t=(tick-o[0])/120,yaw=o[3]+o[32]*t,path=this.way?.path??w.path,j=this.way?.j??this.j
   m[0]=this.steer(o[1]+Math.sin(yaw)*o[4]*t,o[2]+Math.cos(yaw)*o[4]*t,yaw,Math.max(2,o[4]),path,j,this.drift)
   m[0]=Math.round(m[0]*64)/64
  }else m[0]=Math.round(followLine(s,w.path,this.j)*1000)/1000
  if(skill.pace!==undefined){m[1]=skill.pace;m[3]=skill.hold??0;return m}
  if(skill.keys)return this.keyboard(s,m)
  // He makes up his mind a few times a second, and hands and legs take a moment.
  if(tick-this.decided>=skill.think*120){this.decided=tick;this.mean=this.canter(s,o,q)}
  this.hands=this.hands.map((v,k)=>v+clip(this.mean[k]-v,-5/120,5/120))
  for(const k of [0,1,2])m[k+1]=Math.round(this.hands[k]*32)/32
  this.aid(s,o,q,m)
  return m
 }
 // Leg, hand and stride. Everything about the canter.
 private canter(s:Float32Array,o:Float32Array,q:Stop){
  const {skill,c,walk:w}=this,want=plan(q,this.fast),since=(s[0]-this.landed)/120
  const left=q.at-w.at[this.j],stride=Math.max(2.4,o[9]||3.6),away=this.way?20:left/stride-.6
  const felt=(x:number,k:number)=>clip(x+skill.feel*Math.sin(s[0]*.013+k+q.i*2.3)*1.4)
  const imp=felt(o[St.Impulsion],1),bal=felt(o[11],2),heat=o[St.Heat]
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
   const ground=q.gap-5.5,n=Math.max(1,Math.round(ground/3.45+.4))
   return clip((ground/(n-.4)/3.45-1)/.12,-1,1)
  }
  const miss=this.sight(o)/stride
  // The marks speak of the canter as it is. So: change it until they say zero, then keep it.
  return clip(o[HAND+1]+miss/(Math.max(.8,strides-.4)*.12),-1,1)
 }
 // The aid that says: this one. It goes with the rhythm of the canter, so his
 // reaction does not make it late. His timing does.
 private aid(s:Float32Array,o:Float32Array,q:Stop,m:Controls){
  const left=s[St.Left]
  if(this.skill.dull||left<0||left>1.5||this.asked===q.i&&s[0]-this.askAt<60)return
  if(left/Math.max(1.2,s[10])>=.26+this.late)return
  // From too far off he keeps still and waits for one more. Nearer than that
  // no other stride fits, so he had better go with him.
  const {h,l,k}=q.g
  if(o[St.Left]>=0&&this.sight(o)>(k===2?.6:.9-.15*clip((h-1)/.6)-(l?.15:0)))return
  m[5]|=8;this.asked=q.i;this.askAt=s[0]
 }
 // Keys go down and up. What they do is in Input.read of web/controls.ts: a rein
 // grows while it is held, and W is only a leg after a third of a second.
 private held=new Map<string,number>();private wish=new Set<string>();private turns:[number,string,boolean][]=[]
 private owed=0;private jumpAt=-1
 private want(k:string,on:boolean,t:number,react:number){
  if(this.wish.has(k)===on)return
  if(on)this.wish.add(k);else this.wish.delete(k)
  this.turns.push([t+120*Math.max(.12,react*(1+.25*bell(this.r))),k,on])
 }
 private keyboard(s:Float32Array,m:Controls){
  const t=s[0],{skill,held}=this,cue=cueOf(this.c,s,skill.told),down=(k:string)=>held.has(k)?1:0,long=(k:string)=>held.has(k)&&t-held.get(k)!>38?1:0
  // The prompt names one or two keys. It takes longer to find them than to let go.
  const forgets=this.skip==='fill'?'power':this.skip==='sit'?'collect':''
  this.want('W',cue==='forward'||cue==='power'&&forgets!==cue,t,skill.react+.1)
  this.want('Shift',(cue==='power'||cue==='collect')&&forgets!==cue,t,skill.react+.1)
  const way=skill.told?measure(s,down('E')-down('Q')):0
  this.want('E',way>0,t,skill.react+.1);this.want('Q',way<0,t,skill.react+.1)
  // He has seen the mark come and is ready for it, but not to the hundredth.
  if(cue==='jump'&&this.asked!==s[24]){this.asked=s[24];this.jumpAt=t+Math.round(120*Math.max(.07,.8*skill.react+this.late+(this.skip==='leg'?.25:0)))}
  if(t===this.jumpAt)m[5]|=8
  // A and D: he gives as much rein in pulses as the bend asks for.
  const aim=cue==='left'?-.7:cue==='right'?.7:m[0],rein=(k:string)=>held.has(k)?.45+.55*clip((t-held.get(k)!)/23):0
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

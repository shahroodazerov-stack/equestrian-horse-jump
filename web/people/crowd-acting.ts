// What each person near the lens does, and how it looks on the way there. The
// ride decides what there is to feel (crowd-mood.ts), the temper of a person
// what comes of it: hands to the head, a look at the neighbour, on their feet
// at once or a little late. Temper follows from the place, and every pose is a
// function of the ride at one tick, so a replay finds the same people doing
// the same. Whatever a card would show is shown here too, only better.
import type {Guest} from './crowd-parties'
import {railKit,seatedKit} from './crowd-wardrobe'
import {gather,inTheWave,sitsUp,type Mood} from './crowd-mood'
import {roomFor} from './crowd-ways'
import {applauds,lay,poseOf,restCode,restMix} from './crowd-rest'

const {floor,min,max,sin,cos,exp,hypot,atan2,PI,abs}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},part=(x:number)=>x-floor(x)
// Up in `rise` seconds, away again in `fall` before the end.
const swell=(t:number,end:number,rise:number,fall:number)=>t<=0||t>=end?0:ease(t/rise)*ease((end-t)/fall)
const loop=(x:number,at:number)=>part(sin(x*12.9898+at*78.233)*43758.5453)

export const seatedActs=['lap','lap','fold','read','knees','knees','lap','lap','knees','lap','lap','cup','fold','lap','lap','read','cupleft','knees','fold','lap','lap','fold','lap','lap','fold','phone','lap','fold','flag','flag','flag','thighs','lap','lap','knees','phone','lap','knees','lap','read','lap']
export const standingActs=['fold','hang','behind','cup','pocket','phone','fold','hang','behind','pocket','read','cup','talk','fold','behind','fold','raise','raise','raise','raise','raise','lens','lens','lens','behind','hang','fold','hang','pocket','read','behind','fold']
export const railActs=['rail','rail','rail','rail','rail','rail','talk','cup','pocket','cup','fold','pocket','talk','phone','read','behind','fold','pocket','hang','behind','behind','cup','fold','behind']
export type Nature={guest:Guest,seated:boolean,act:string,fixed:boolean,child:boolean,
 a:number,b:number,c:number,h:number[],
 // Who sits or stands beside, towards the right (1) or the left (-1), and a number both share.
 side:number,pair:number,first:boolean,
 // Near enough to put an arm round them, with no empty seat between.
 close:boolean,
 mate?:Guest,       // who that is
 // How far it is to whoever is next on the left and on the right, in metres: raised arms have to pass there.
 room:[number,number],
 // Somebody sits in front. And: this one rides too, and knows what a lost stirrup means.
 behind:boolean,rides:boolean,
 // One in five has the telephone out half of the time. And: this one always claps too early.
 absent:boolean,hasty:boolean,
 // A grown-up beside a child, who explains what there is to see.
 shows:boolean,
 // Sits in one of the other ways (crowd-rest.ts).
 rest:boolean,
 // Field glasses and a start list, for forty years.
 glass:boolean,
 // In the rain: how far the umbrella in the right hand is open at a time, or the
 // programme over the head. crowd-rain.ts knows.
 holds?:(now:number)=>number,covers?:(now:number)=>number}
export type Bearing={count:number,pose:Int16Array,weight:Float32Array,
 lean:number,twist:number,lift:number,bounce:number,sway:number,
 look:number,yaw:number,pitch:number,// a place to look at other than the horse, and how much
 cheer:number,dismay:number,parted:number,tied:number,held:number,
 shout:number,      // the jaw down and the brows up. Over `cheer` it is joy, over `dismay` a scream
 // What the legs do while somebody stands, in metres: how far the knees give way, how far both feet are off the floor, how far
 // the weight has gone to the right (1) or the left leg (-1), and forwards or back. And how far the heels are up, in radians.
 dip:number,air:number,heel:number,shift:number,rock:number,
 // How far somebody is turned away from the ring, to a friend or a telephone.
 away:number,
 forth:number,face:Float32Array}// steps ahead of the place in metres, and the six movements of a face in cast.ts
export const bearing=():Bearing=>({count:0,pose:new Int16Array(10),weight:new Float32Array(10),lean:0,twist:0,lift:0,bounce:0,sway:0,look:0,yaw:0,pitch:0,cheer:0,dismay:0,parted:0,tied:0,held:0,shout:0,dip:0,air:0,heel:0,shift:0,rock:0,away:0,forth:0,face:new Float32Array(6)})

// Company within an arm's reach on the same level.
// From `alone` on they are at work and nobody talks to them.
export function natures(list:Guest[],acts:(string|undefined)[]=[],alone=list.length):Nature[]{
 const cells=new Map<string,number[]>(),key=(x:number,z:number)=>floor(x)+','+floor(z)
 list.forEach((p,i)=>{const k=key(p.x,p.z),l=cells.get(k);if(l)l.push(i);else cells.set(k,[i])})
 const all=list.map((g,i):Nature=>{
  const seated=g.sheet==='seated',who=g.who??0,act=acts[i]??(seated?seatedActs:g.sheet==='rail'?railActs:standingActs)[who]??'hang',p=g.phase
  return {guest:g,seated,act,fixed:act==='flag'||act==='lens',child:seated&&(seatedKit[who]??'').includes('K'),a:part(p*7.13),b:part(p*5.31),c:part(p*2.93),h:[0,1,2,3,4,5,6,7].map(k=>loop(p+g.x*.37+g.z*.61,k+1)),side:0,pair:i,first:true,close:false,room:[9,9],
   behind:!!g.behind,rides:g.sheet==='rail'?[0,4,8,9,19].includes(who):seated?!(seatedKit[who]??'').match(/[KG]/)&&loop(p+g.x*.37+g.z*.61,10)<.24:who===7||who===13,absent:(g.follow??1)<=1&&!(seated&&(seatedKit[who]??'').match(/[KG]/))&&act!=='rail'&&loop(p+g.x*.37+g.z*.61,11)<.20,hasty:loop(p+g.x*.37+g.z*.61,12)<.006,shows:false,rest:seated&&restCode(g)>0,glass:(seated?[2,10,14,18,19]:g.sheet==='rail'?[3,14,20]:[8,10,30]).includes(who)}
 })
 all.forEach((n,i)=>{
  if(n.side||i>=alone)return
  const g=n.guest,s=sin(g.yaw),c=cos(g.yaw);let best=-1,near=.98,way=0
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const j of cells.get(key(g.x+u,g.z+v))??[]){
   const q=list[j];if(j===i||j>=alone||all[j].side||q.sheet==='seated'!==n.seated||abs(q.y-g.y)>.15)continue
   const dx=q.x-g.x,dz=q.z-g.z,d=hypot(dx,dz),across=-dx*c+dz*s;if(d<near&&abs(across)>.72*d&&cos(q.yaw-g.yaw)>.4){near=d;best=j;way=across>0?1:-1}
  }
  if(best<0)return
  // Close enough for an arm around each other, and both of them square to it: whoever sits across the chair would reach past.
  const o=list[best],line=(q:Guest)=>abs((o.x-g.x)*sin(q.yaw)+(o.z-g.z)*cos(q.yaw))
  n.side=way;all[best].side=-way;n.close=all[best].close=near<.66&&max(line(g),line(o))<.14;n.mate=list[best];all[best].mate=g;all[best].pair=n.pair;all[best].first=false;n.shows=!n.child&&all[best].child;all[best].shows=n.child&&!all[best].child
 })
 // Whoever is within an arm of them on either side, whether they came together or not.
 for(const n of all){
  const g=n.guest,s=sin(g.yaw),c=cos(g.yaw)
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const j of cells.get(key(g.x+u,g.z+v))??[]){
   const q=list[j];if(q===g||abs(q.y-g.y)>.25)continue
   const dx=q.x-g.x,dz=q.z-g.z,across=-dx*c+dz*s,ahead=dx*s+dz*c;if(abs(ahead)<.46&&abs(across)>.2){const k=across>0?1:0;n.room[k]=min(n.room[k],abs(across))}
  }
 }
 return all
}
// Shared with the cards: how many more of the first row show it, how many of those
// behind somebody get up, and by how much a card rises for it.
export const headsHeld=.10,headsNear=.32,frontRow=.30,standsUp=.62,cardRise=.17
// After a clear round: who gets up, for how long at least, and how long everybody claps. At a
// schooling round half of them, at a Grand Prix nearly all and for as long as the pair is there.
export const risen=(stake:number)=>.52+.36*stake,staysUp=(stake:number)=>4.2+3.6*stake,lastsFor=(stake:number)=>8.6+3.4*stake
// A crowd is made of single people. One in eight gets up when the others have long been on their feet, so many seconds
// later, and after a great round one in seven is still standing when they sit down again. Those two talk about it. crowd.ts has the same.
export const lateBy=(phase:number)=>part(phase*8.3)<.13?1.3+2.6*part(phase*6.37):0,lingers=(phase:number,stake:number)=>part(phase*4.57)<.02+.14*stake?4.5+5.5*part(phase*9.73):0
// An ovation dies from the rim: the top rows and the ends of a stand sit down first, those who had the pair in front of
// them last, and nobody at the same moment as the one beside. From 0 at the ring to 1.
export const rim=(g:{x:number,y:number,z:number})=>clip(.5*(g.y-1)/7+.5*(hypot(g.x,g.z)-26)/42)
export const sitsBy=(stake:number,own:number,far:number)=>staysUp(stake)+5.2*own-3.4*far
// Of those who have no picture with the hands together on their feet no card keeps the arms in the air for ten seconds: it sits
// down sooner and claps there. A figure can do both.
const standsFor=(stake:number,g:Guest)=>g.near||g.figure||applauds(g.who??0)?sitsBy(stake,part(g.phase*2.93),rim(g)):2.2+2.4*part(g.phase*4.1)
// How far somebody has turned to the board, where the time is shown. crowd.ts has the same for the cards.
export const toBoard=(m:Mood,g:Guest)=>{const q=part(g.phase*8.71);return m.board.power>0&&q<.80?ease((m.board.age-.45-1.06*q)/.5)*(1-ease((m.board.age-2.8-1.1*part(g.phase*5.77))/.6)):0}
// The hands for a pair that rides in. Each begins and stops at about the moment at which the card does, and takes a third
// of a second or longer for it: a horse halts within one second, and seven hundred people do not drop their hands in a tenth.
const greeted=(c:NonNullable<Mood['comes']>,own_:number)=>{
 const own=own_+.035,full=c.all+c.more,q=own/full,late=clip((own-c.all)/c.more),again=own<c.few&&c.bows>0?ease((c.bows-1.6-.3*own/c.few)/.45):0
 return own>=full?again:max(again,ease((c.seen-.3-1.0*min(1,own/c.all))/.5)*(own<c.all?1:ease((c.known-.1-.8*late)/.5))*ease((c.going-.52*q)/.48))
}
// Applause that ebbs away. Each stops at the moment at which the card does, and takes half a second to lower the hands.
const ebbs=(f:{from:number,age:number,long:number},own:number)=>{const k=1-(own+.035)/f.from;return k<=0?0:1-ease((f.age-f.long*(.5-sin(Math.asin(max(-1,1-2*k))/3)))/.6+.5)}
// How far somebody still sits as they did over the fence. They let go of it one after the other, as the horse has landed.
export const holding=(m:Mood,own:number)=>m.air>=0?ease(m.air/.3):m.over>=0?1-ease((m.over-.05-.5*own)/.6):m.landed>=0?1-ease((m.landed-.15-.8*own)/.65):0
// The weight goes from one leg to the other every few seconds. Nobody who stands for an hour stands on both.
export const restless=(now:number,seed:number)=>{const span=5.5+7*loop(seed,31),u=now/span+9*loop(seed,32),k=floor(u),at=(q:number)=>(q&1?1:-1)*(.35+.65*loop(seed+q*.37,33));return at(k-1)+(at(k)-at(k-1))*ease((u-k)*span/1.2)}
// The mouth of somebody who speaks: syllables, and a breath now and then.
export const lips=(now:number,phase:number)=>.34*abs(sin(now*8.7+phase*5)*sin(now*3.1+phase*3))*ease(1.2+2*sin(now*1.7+phase*7))
// Joy goes through the knees. They give way, the heels come up, and with some both feet leave the floor (`high` 1).
export function hop(o:Bearing,beat:number,much:number,high:number){
 if(much<=.01)return
 const u=part(beat),v=(u-.58)/.42
 o.dip=max(o.dip,much*(.034+.050*high)*sin(PI*min(1,u/.58)));o.air=max(o.air,v>0?much*high*.30*v*(1-v):0);o.heel=max(o.heel,much*(.20+.32*high)*ease((u-.38)/.22)*(1-ease((u-.93)/.07)))
}
// For the winner they do not get up as one: a few at first, then more and more of them. `b` is a number of their own.
export const getsUp=(m:Mood,b:number)=>b<m.stands?ease((m.rose+m.lead-(m.spread||gather)*Math.sqrt(b))/1.1):0
// With the name the arms go up, for a few seconds. Then the hands find each other.
export const hurrah=(m:Mood,phase:number)=>{const u=m.stands>0&&m.claps>.01?m.rose-.15-.7*part(phase*2.93):-1;return u>0?ease(u/.35)*(1-ease((u-1.1-1.5*part(phase*7.13))/.6)):0}
// Late in a clear round nobody beside the fence can sit still: when it stays up the block he rides past is on its feet,
// arms up, for two seconds. It is down again before he looks at the next one. `answer` is what the ring makes of the fence.
export const springs=(answer:number,metres:number,b:number)=>b<min(.7,2.2*answer*exp(-metres*metres/484)),sprung=(t:number,c:number)=>ease((t-.05-.30*c)/.65)*(1-ease((t-1.30-.80*c)/.75))
export const answerOf=(m:Mood)=>m.stir.hands*(.55+(m.stir.left>0?m.stir.power/m.stir.left:0)*.8)
// How far somebody has joined those who clap, when `share` of all do.
export const joins=(share:number,own:number)=>ease((share-own)/.07)
// Behind a rope in the country nobody has a seat that holds them. As the horse gallops past they turn with their whole
// body and not only the head, one further than the other. `seen` is where he is, less than nothing on the left, and the
// same stands in crowd.ts for those who are pictures.
export const swings=(seen:number,gap:number,phase:number)=>Math.max(-1.5,Math.min(1.5,seen))*(1-ease((Math.abs(seen)-2.1)/.8))*(.42+.40*part(phase*3.37))*ease((70-gap)/42)
// Somebody comes in at the gate. Each notices it at a moment of their own, and those who are near before the others.
export const notices=(m:Mood,g:{x:number,z:number,phase:number})=>m.sees>9?1:ease((m.sees-.15-1.1*part(g.phase*6.91)-.006*hypot(m.eyes[0]-g.x,m.eyes[1]-g.z))/.55)
// On the lap of honour the stand answers him, and the answer goes along with him. The rows get up just before
// he comes past and sit down behind him: that is up to .5, on their feet. When he greets them it runs along
// the stand from where he is, faster than any horse: everybody in sight of him is up, and up to 1 their arms
// are as well. It is over when he may greet again. Whoever holds an umbrella stays where they are.
export const hails=(m:Mood,g:{x:number,z:number,phase:number,gear?:number,under?:unknown})=>{
 const w=m.waves;if(!(w.power>0)||g.gear||g.under)return 0
 const x=g.x-w.x,z=g.z-w.z,far=hypot(x,z),ahead=x*w.dx+z*w.dz,aside=abs(x*w.dz-z*w.dx),q=part(g.phase*2.93),r=part(g.phase*8.3),t=w.age-.15-.35*q
 const passes=r<.88?ease((14-5*q-ahead)/4)*ease((ahead+6+5*q)/4)*ease((30-8*q-aside)/8):0
 const greeted=t>0?ease((14+32*t-far)/7)*ease((4-.5*q-w.age)/.9)*ease((84-44*r-far)/8)*ease((ahead+12+6*q)/5):0
 return w.power*max(.5*passes,greeted)
}
// How far the arms go up for that. Three in ten do not wait to be greeted.
export const raises=(hail:number,phase:number)=>part(phase*6.3)<.3?ease(2*hail):ease(2*hail-1)
// Who got up for the winner sits down again for the lap, one after the other. Those who were up first stay
// on their feet, three in ten.
export const stayUp=.30
export const seatedAgain=(m:Mood,phase:number)=>m.sits<0||part(phase*5.31)<stayUp?1:1-ease((m.sits-.3-1.7*part(phase*2.93))/.9)
export type Names=Record<string,number>
export function actor(poses:string[]){
 const N:Names={};poses.forEach((p,i)=>N[p]=i)
 const near=(e:{x:number,z:number,power:number},reach:number,g:Guest)=>{const u=(e.x-g.x)/reach,v=(e.z-g.z)/reach;return e.power*exp(-u*u-v*v)}
 const since=(e:{x:number,z:number,age:number},slow:number,n:Nature)=>e.age<0?-1:e.age-.10-hypot(e.x-n.guest.x,e.z-n.guest.z)*.005-slow*part(n.guest.phase*3.3)
 const over=lay
 // Nobody goes up from a chair like a lift. In twenty recordings of people who get up from a stool the back goes forward first, by 30 to 50 degrees and
 // for nearly half a second, the hips leave the seat at the end of that, and both are straight again seven tenths of a second later. The way down is the same.
 const stands=(o:Bearing,up:number,own:number)=>{const v=ease((up-.14)/.86);over(o,N.rise,min(1,3.84*v*(1-v)));over(o,N.stand,v*v*(3-2*v));o.lean-=(.34+.26*own)*ease(up/.30)*(1-ease((up-.38)/.57))}
 // Hands that meet and part. They close fast and open slowly.
 // `high` is the share of it that somebody claps above the head.
 const claps=(o:Bearing,n:Nature,now:number,w:number,standing:boolean,high=0)=>{
  if(w<=.001)return
  clapping=max(clapping,w)
  const hit=(f:number)=>f<.30?1-ease((f+.32)/.40):ease((f-.30)/.22)*(1-ease((f-.68)/.40)),own=hit(part(now*(2.7+1.3*n.b)+n.guest.phase)),close=tact>0?own+(hit(part(time-.10+.09*(n.b-.5)))-own)*tact:own
  // Most clap from the wrist, and their palms are never a hand's breadth apart. Only some swing the arms.
  const small=(.22+.50*part(n.guest.phase*5.77))*(1-.8*tact),shut=small+(1-small)*close;over(o,standing?N.sclapA:N.clapA,w);over(o,standing?N.sclapB:N.clapB,w*shut)
  if(high>.01){over(o,N.highA,w*high);over(o,N.highB,w*high*close)}
 }
 // Applause begins in one corner and runs round from there.
 const lag=(g:Guest)=>clip(.5+(g.x-.7*g.z)/150)
 // While all clap as one, the claps since they began.
 let tact=0,time=0,clapping=0
 const mix=[0,0,0,0],studies=['read','lap','read','thighs','read']
 const idle:Record<string,string[]>={
  lap:['elbows','thighs','fold','cross','elbows','backrest','fold','slump','chin'],fold:['fold','slump','chin','four','watch'],read:['read','cross','thighs'],knees:['elbows','prop','fold','wide','elbows'],cup:['cup','drink','cross','watch'],cupleft:['lap','fold','watch'],phone:['thighs','lap','watch'],
  hang:['watch','sfold','watch','stand'],behind:['watch','stand','sfold'],pocket:['watch','stand','sfold'],talk:['watch','stand'],rail:['watch'],raise:['watch']}
 // On their feet people know other poses. One that a figure has not learned would leave nothing of it.
 const upright:Record<string,string[]>={fold:['watch','stand','watch'],read:['watch','sfold','watch'],cup:['sdrink','watch','stand'],phone:['watch','sphone','stand']}
 return (n:Nature,now:number,m:Mood,free:number,o:Bearing)=>{
  // Seven in ten shout when there is something to shout for, the others laugh or only smile. A third leave the floor.
  const {a,b,c,h,seated}=n,g=n.guest,loud=n.child||h[6]<.70?1:h[6]<.88?.55:h[0]<.65?.45:.12,leaps=n.child||h[7]<.32?.6+.4*h[4]:0;o.count=1;o.pose[0]=N.watch;o.weight[0]=1;o.lean=o.twist=o.lift=o.bounce=o.look=o.yaw=o.pitch=o.cheer=o.dismay=o.parted=o.tied=o.held=o.away=o.shout=o.dip=o.air=o.heel=o.rock=0;o.shift=restless(now,n.close?n.pair:g.phase);tact=ease((m.beat-.5*c)/.5);time=m.time;clapping=0
  o.sway=.012*sin(now*(.31+.2*h[0])+g.phase*5)*free
  if(n.fixed){o.sway=.006*sin(now*.7+g.phase*5);o.cheer=.5*swell(m.roar-.4*c,9,.4,2);const t=since(m.fall,.22,n);if(t>0){o.dismay=.8*ease(t/.2)*(1-ease((m.fall.age-sitsUp-.3)/.6));o.cheer=.45*swell(m.fall.age-sitsUp-.3,6,.7,1.5)}return o}
  // Over a fence everybody is quiet. What comes after it is up to each of them.
  const ahead=m.ahead<0?m.hush:m.ahead,holds=m.ahead<0?0:holding(m,h[4]),hush=ahead+(1-ahead)*holds
  // The way in which this person has settled, as on the card.
  if(seated&&n.rest){
   restMix(g.phase,now,ahead,g.rest![0],g.rest![1],mix,holds);let sum=mix[0]
   for(let r=1;r<4;r++)if(mix[r]>0){sum+=mix[r];over(o,N[poseOf(g.who??0,r)],mix[r]/sum)}
   o.away=mix[3]
  }
  const calm_=1-hush
  // Left alone, people settle anew every ten or twenty seconds, and talk.
  const span=9+13*h[1],u=now/span+h[2]*7,k=floor(u),f=(u-k)*span,choice=n.glass&&seated&&h[3]<.6?studies:!seated&&upright[n.act]||idle[n.act]||idle.hang
  const which=(q:number)=>{const r=loop(g.phase+q*.731,3);return r<(seated?.60:.38)?'watch':choice[floor(loop(g.phase-q*.417,5)*choice.length)]}
  const settle=ease(f/1.15),was=which(k-1),is=which(k)
  // 'watch' is here the way in which somebody sits anyway.
  if(was!=='watch')over(o,N[was],free*(is==='watch'?1-settle:1));if(is!=='watch')over(o,N[is],free*settle)
  if(n.side&&free>0){
   // Two people share the moments in which they talk. One speaks, the other listens.
   const talk=17+11*loop(n.pair,2),v=now/talk+loop(n.pair,4)*5,q=floor(v),s=(v-q)*talk,chatty=loop(n.pair+q*.37,6)<.46,w=chatty?swell(s-1.2-.3*h[3],talk*.62,.7,.9)*free*(loop(n.pair,9)<.12?1:ease((calm_-.25)/.4)):0
   if(w>0){
    const mine=(floor(s/3.4)&1)===(n.first?0:1),turn=part(s/3.4)*3.4,speak=mine?ease(turn/.4)*ease((3.4-turn)/.5):0
    o.look=w;o.yaw=n.side*(.85+.15*h[4]);o.pitch=-.03+.03*sin(now*2.3+g.phase*9)*speak;o.twist=n.side*.16*w;o.cheer=w*(.18+.22*speak*(.5+.5*sin(now*(8+3*h[5])))*1.);if(n.act!=='rail'&&h[6]<.62)over(o,n.shows&&h[7]<.7?seated?N.point:N.spoint:seated?N.talk:N.stalk,w*speak*(n.shows?.92:.55+.35*sin(now*2.1+g.phase)))
    // Whoever speaks moves the lips.
    o.shout=lips(now,g.phase)*speak*w
    // Who points looks where the finger goes, then back at the child.
    if(n.shows)o.look*=1-.8*speak
   }
  }
  // The approach: forward on the seat, hands together, phones up. Over the fence nobody moves.
  // For some of them the lips part: they hope along.
  const asks=ease((ahead-.45-.35*h[4])/.22),tense=(asks+(1-asks)*holds)*(m.stir.power>0?1-.85*m.stir.power*swell(since(m.stir,.35,n)-.1,2.1+.9*b,.6,.8):1),film=(g.films||h[3]<(n.glass?.22:.04))&&n.act!=='rail'&&!n.child
  o.lean-=(seated?.085:.035)*hush*(.5+h[5])+.03*m.breath*free+.05*m.nerve*h[1]*(m.over<0?1:holds);o.lift+=.5*m.breath*free;o.cheer*=calm_
  if(h[6]<.45)o.parted=(.14+.20*h[1])*tense
  if(film)over(o,seated?N.phone:N.sphone,g.films?.96*free:free*tense)
  else if(seated)over(o,h[5]<.04?N.clasp:h[5]<.12?N.knees:h[5]<.22?N.elbows:h[5]<.28?N.fold:h[5]<.32?N.mouth:h[5]<.355?N.chin:n.act==='read'||n.act==='phone'?N.thighs:undefined,free*tense)
  else if(n.act!=='rail'&&h[5]<.25)over(o,h[5]<.10?N.smouth:N.sfold,free*tense)
  // Late in a clear round it can be seen in the hands: they are folded, or lie on the mouth.
  if((m.nerve>0||m.hoped>0)&&!film&&h[5]>=.37&&n.act!=='rail'&&!n.child){const w=max(joins(.62*m.nerve,h[6]),m.hoped>0?joins(.62*m.hoped,h[6])*(1-ease((m.groan.age-.15-.5*h[2])/.7)):0)*free*(.35+.65*tense)*(m.over<0?1:holds);if(w>0)over(o,seated?h[7]<.20?N.clasp:h[7]<.45?N.knees:h[7]<.82?N.elbows:N.mouth:h[7]<.5?N.sfold:N.smouth,w)}
  // A message has come, and the horse has to wait.
  if(n.absent&&free>0){
   const span_=19+15*h[4],q=now/span_+h[6]*5,w=loop(g.phase+floor(q)*.613,13)<.5?swell(part(q)*span_,span_,.8,.7)*free*(h[7]<.6?1:1-tense):0
   if(w>0){over(o,seated?N.read:N.sphone,seated?w:.52*w);o.look=max(o.look,.92*w);o.yaw=o.yaw*(1-w)+.10*w*(h[0]-.5);o.pitch=o.pitch*(1-w)-.42*w;o.cheer*=1-w}
  }
  // Somebody rides in, or the prizes are given. Each joins at a moment of their own.
  if(m.claps>0||m.comes){
   const w=n.act==='flag'?0:(m.comes?greeted(m.comes,a):m.fade?ebbs(m.fade,a):joins(m.claps,a))*notices(m,g),hail=hails(m,g),won=hurrah(m,g.phase),stays=seated?getsUp(m,b)*seatedAgain(m,g.phase):0,wave=n.act==='flag'?0:inTheWave(m.ola,g)
   // Whose card has no hands together on their feet only gets up to raise the arms, and as a figure stays there.
   const arms=max(raises(hail,g.phase),seated?won*stays:won),up=seated?applauds(g.who??0)?max(stays,wave,ease(2*hail)):max(max(stays,ease(2*hail))*free,wave,arms):1
   if(w>0||up>0||a>.77){
    if(seated&&up>0){stands(o,up,a)}
    // Of those who would not clap some would rather have it on the telephone: one in twenty in a seat, and one in seven of those who stand at the rail.
    const films=a>.77&&h[2]<(seated?.22:.66)&&!n.child&&n.act!=='rail'&&!g.waves?free*notices(m,g)*ease(m.claps*4):0,hands=w*(1-films)
    claps(o,n,now,hands*(seated?1-up:n.act==='rail'?ease(m.rose/.8):1),!seated);if(seated)claps(o,n,now,hands*up,true)
    if(films>0){if(seated)over(o,N.phone,films*(1-up));over(o,N.sphone,films*(seated?up:1))}
    o.cheer=max(o.cheer,(.30+.30*ease(m.rose)+.12*sin(now*1.3+g.phase*4))*w);o.look*=1-w
    // The winner has a name, he rides by, or greets them. Those with a scarf hold it up, a few film it, and arms go up. Every other
    // one has hands together on the card and claps here, for as long as the card is near.
    if((hail>0||won>0)&&up>.3){
     const e=ease(up*2-.6),odd=seated?(g.who??0)%2===1:free>.5&&h[0]>.55
     if(g.waves==='phone')over(o,N.sphone,e*ease(2*hail))
     else if(g.waves==='scarf')over(o,N.raise_,e*arms)
     else if(arms>0&&(!odd||free>.5&&h[0]<.45)){
      if(!odd&&h[5]>.80)claps(o,n,now,e*arms,true,free)
      else{over(o,N.sclapA,ease(2.5*e*arms));over(o,h[0]<.24?N.pump:h[5]<.34?N.one:N.raise_,e*arms*(h[2]<.5?1:.62+.38*sin(now*3.1+g.phase*4)))}
     }
     o.cheer=max(o.cheer,(.55+.35*arms)*e*max(won,ease(2*hail)));o.shout=max(o.shout,loud*arms*e*(.75+.25*sin(now*5.1+g.phase*7)));hop(o,now*(1.7+.5*a)+g.phase,arms*e*(c<.7?1:.4),leaps*free);o.sway+=.05*arms*e*sin(now*4+g.phase*9)
    }
    // Arms go up with the wave, and come down with it.
    if(wave>0&&!n.child){over(o,N.raise_,wave*(seated?ease(up*1.4-.3):1));o.cheer=max(o.cheer,.8*wave);o.shout=max(o.shout,.9*loud*wave)}
    if(g.waves==='linen'&&m.time>0&&up>.5)over(o,N.raise_,ease((m.time-1-9*c)/2))
    if(m.beat>0&&up>.5)o.sway+=.022*m.beat*sin(PI*(m.time+.08*(b-.5)))
   }
  }
  // A touch: a sharp breath, a hand to the mouth.
  let t=since(m.gasp,.18,n);const r_=m.gasp.reach,shock=near(m.gasp,30*r_,g)
  if(t>0&&shock>.02){const e=swell(t,1.5+b,.12,.9);o.lean+=.12*shock*exp(-t*2.6)*ease(t/.1);o.lift+=1.2*shock*e;o.dismay=max(o.dismay,.75*e*clip(shock*2));o.shout=max(o.shout,(.25+.50*h[1])*clip(shock*2)*swell(t,.9+.6*b,.10,.6));if(c<.36*near(m.gasp,24*r_,g)){const w=swell(t,.7+.8*b,.17,.4);over(o,bad(n,free),w)}}
  // It was only a touch.
  t=since(m.relief,.4,n);if(t>0){const r=near(m.relief,17,g);o.cheer=max(o.cheer,.5*clip(r*2)*swell(t,2.2,.3,1));if(a<.30*r)claps(o,n,now,swell(t,1.2+.9*b,.36,.5),!seated)}
  // A fence that counts has stayed up. The air goes out of them and they sit back, most of them smile, one nods to
  // whoever is beside, one makes a fist, and some have time for three or four claps before the next fence comes.
  if(m.stir.power>0){
   t=since(m.stir,.35,n)-.15
   if(t>0){
    const w=clip(.62*m.stir.power+.55*near(m.stir,34,g)),e=w*swell(t,2.0+.9*b,.22,.9);o.lean+=(seated?.10:.045)*e*(.4+h[1]);o.lift-=.8*e*exp(-t*1.4)*free
    if(h[0]<.80)o.cheer=max(o.cheer,(.30+.35*h[1])*e)
    if(n.side&&h[4]<.34){const k=swell(t-.25-.4*h[3],1.5+.6*b,.32,.5)*joins(.95*w,h[4]*2.9);o.look=max(o.look*(1-k),.95*k);o.yaw=n.side*.8*k+o.yaw*(1-k);o.pitch=o.pitch*(1-k)-.09*k*(.5-.5*cos(t*7.5))}
    else{const k=e*(1-o.look);o.pitch-=.07*k*(.5-.5*cos(t*(6+2*c)))}
    const claps_=n.act==='rail'||n.act==='flag'?0:joins(m.stir.hands*(.55+clip(w/max(.05,m.stir.left))),a)*ease(1.4*m.stir.left);if(claps_>0)claps(o,n,now,claps_*swell(t,1.5+1.3*b,.38,.5),!seated)
    if(seated&&!n.child&&h[6]<.10)over(o,N.fist,.85*free*(1-claps_)*ease((.10*w-h[6])/.05)*swell(t,1.1+.4*b,.26,.45))
    const up=seated&&!g.gear&&!g.under&&springs(answerOf(m),hypot(m.stir.x-g.x,m.stir.z-g.z),b)?sprung(t,c)*ease(1.3*m.stir.left)*free:0
    if(up>0){stands(o,up,a);over(o,N.sclapA,ease(2.2*up-.3));over(o,h[0]<.34?N.raise_:h[0]<.62?N.one:N.pump,ease(1.8*up-.6));o.cheer=max(o.cheer,.85*up);o.shout=max(o.shout,loud*ease(1.6*up));hop(o,t*(1.8+.5*a),ease(up*2-1),leaps);o.look*=1-up}
   }
  }
  // In the country: the fence is behind him. The nearest start, and it runs out along the rope.
  if(m.clap.age>0){const d=hypot(m.clap.x-g.x,m.clap.z-g.z);t=m.clap.age-.30-d*.022-.8*c;if(t>0){const r=near(m.clap,26,g),w=a<.86*min(1,1.6*r)?swell(t,1.5+2.2*b,.3,.5):0;claps(o,n,now,w*(n.act==='rail'?0:1),!seated);o.cheer=max(o.cheer,clip(r*1.5)*.55*swell(t,3.2,.35,1.2))}}
  // And where there is no fence he comes past them. From three seconds before, talk stops and all look; a few have it on the
  // telephone, whoever has a child with them points, the child waves, and then hands: they begin as he is level and run along
  // the rope behind him. `t` are the seconds since he was level with this one, by the way he goes now.
  if(m.by&&m.by.v>3&&free>0&&!n.fixed){
   const b_=m.by,small=n.child||g.sheet==='rail'&&(railKit[g.who??0]??'').includes('K'),x=g.x-b_.x,z=g.z-b_.z,ahead=x*b_.dx+z*b_.dz,aside=abs(x*b_.dz-z*b_.dx),here=ease((19-aside)/7)*ease((b_.v-3)/3)*free;t=-ahead/b_.v
   if(here>0&&t>-6&&t<6){
    const heeds=here*swell(t+3.6+1.5*c,6.2+b,.8,1.2);o.look*=1-.92*heeds;o.lean-=.035*heeds*(.4+h[5]);o.lift+=.35*here*swell(t+1.1,1.8,.5,.7);o.cheer=max(o.cheer,.42*here*swell(t+1.5+.5*c,3.6+b,.7,1.2)*(.5+h[1]))
    if(n.act!=='rail'){
     if(n.shows)over(o,small?N.wave:N.spoint,.92*here*swell(t+2.9+.6*c,2.7+.6*b,.45,.6))
     else if(small)over(o,h[2]<.6?N.wave:N.raise_,.85*here*swell(t+1.6+.7*c,2.6+b,.35,.6))
     else if(h[3]<(n.glass?.40:.15))over(o,N.sphone,here*swell(t+4.4+1.2*c,5.6+1.6*b,.8,.9))
     else if(a<.46)claps(o,n,now,here*swell(t+.9*(1-c)-.1,2.1+2.3*b,.3,.6),!seated)
     else if(a>.95)over(o,h[0]<.5?N.one:N.pump,.9*here*swell(t+.4*c,1.2+.8*b,.25,.5))
    }
   }
  }
  if(n.hasty&&m.early>0)claps(o,n,now,ease((m.early-.12)/.42)*(1-ease((m.early-2.8)/.8)),!seated)
  // The rail falls.
  t=since(m.groan,.26,n)
  if(t>0&&m.groan.power>0){
   const close=near(m.groan,46,g),e=swell(t,2.1+1.6*b,.16,1.1);o.dismay=max(o.dismay,(.45+.55*h[0])*e*clip(.34*m.groan.power+close*1.4));o.cheer*=1-e
   // Most of them groan, and one can see it.
   o.shout=max(o.shout*(1-e),(h[1]<.7?.30+.45*h[2]:0)*clip(.34*m.groan.power+close*1.4)*swell(t,1.1+.7*b,.14,.6))
   // Nothing stands between the first row and the rail that fell. A third of those near it take their heads in their hands. As
   // many do something of their own: one falls back in the seat, one bends down and does not look, one slaps the thighs.
   const holds_=headsHeld*m.groan.power+close*(headsNear+(n.behind||!seated?0:frontRow*headsNear))
   if(c<holds_&&(free>.5||!seated||h[3]<.4)){over(o,bad(n,free),swell(t,1.2+1.7*b,.30,.60));o.lean+=.05*e}
   else{
    // Air out of the chest, then a look at whoever is beside.
    o.lean-=.10*e*(.4+h[1]);o.lift-=1.*e;o.pitch=-.32*h[2];
    // One couple in four has something to say about it, until the next fence comes close.
    const talks=n.side&&loop(n.pair,14)<.26,turn=swell(t-.25-.4*h[3],1.9+b+(talks?2.6+1.4*loop(n.pair,15):0),.35,.6)*(talks?1-ease((t-1.8)/.7)*(1-ease((calm_-.3)/.4)):1)
    if(talks||n.side&&h[4]<.55){o.look=max(o.look*(1-turn),turn);o.yaw=n.side*.9;o.pitch=-.04}else{o.look=.8*turn*h[5];o.yaw=.16*sin(t*6.5)}
    if(talks&&n.act!=='rail'){const says=turn*ease((t-1.1)/.5)*(n.first?.5+.5*sin(t*1.9+n.pair):.5-.5*sin(t*1.9+n.pair));if(n.first||h[6]<.5)over(o,seated?N.talk:N.stalk,(.35+.55*says)*turn*ease((t-1.1)/.5)*free);o.cheer=max(o.cheer,.10*says);o.shout=max(o.shout,lips(now,g.phase)*says)}
    if(seated&&h[6]<.22)over(o,N.fist,.8*swell(t,1.1,.26,.5))
    else if(seated&&!talks&&c<holds_+.36*close){
     const q=loop(g.phase,41),k=swell(t-.15*h[2],1.1+1.6*b,.34,.7)*free
     if(q<.34){over(o,N.slump,k);o.lean-=.10*k;o.pitch=o.pitch*(1-k)+.16*k}
     else if(q<.62&&n.behind){over(o,N.elbows,k);o.look*=1-k;o.pitch-=.42*k}
     else if(q<.80){over(o,N.thighs,k);o.lean+=.09*k*exp(-t*1.4);o.pitch-=.16*k}
     else over(o,n.behind&&q<.90?N.point:N.clasp,k)
    }
   }
  }
  // A foot looks for its iron. Those who ride lean forward and ride along.
  if(m.irons>0&&n.rides){const w=m.irons*heed(n,m)*free;o.lean-=.10*w;o.pitch-=.05*w;o.look*=1-w;o.dismay=max(o.dismay,.30*w);if(n.act!=='rail')over(o,seated?h[5]<.5?N.knees:N.clasp:N.sfold,w*ease(m.irons))}
  // Not clear, but a round that is over deserves its applause.
  t=m.polite-.45-.7*c-1.1*lag(g);if(m.polite>0&&t>0&&a<m.share){const w=swell(t,2.6+2.2*b,.35,.5);claps(o,n,now,w,!seated);o.cheer=max(o.cheer,.35*w)}
  // Clear.
  t=m.roar-.12-c*c-.45*lag(g)
  // The face is first. The mouth is open and the brows are up while the hands still lie in the lap.
  const sees=t+.12+.6*c*c
  if(m.roar>0&&sees>0){
   const joy=swell(sees,lastsFor(m.stake)+3*b+1.6,.28,2.4),long=1.5+2.3*h[1],every=2.1+1.7*h[0],again=floor(sees/every)
   o.cheer=max(o.cheer*(1-joy),joy*(loud>.6?.84+.16*max(0,sin(sees*2.4+g.phase*3)):.62+.30*max(0,sin(sees*2.4+g.phase*3)))*(sees<long+1?1:.76));o.dismay*=1-joy;o.look*=1-.7*joy
   // One long shout, and later on another one now and then.
   o.shout=max(o.shout*(1-joy),loud*max(swell(sees,long,.17,.6)*(.84+.16*sin(sees*8.3+g.phase*5)),again>0&&sees<staysUp(m.stake)+2&&loop(g.phase+again*.71,21)<.42?.72*swell(part(sees/every)*every,.95,.16,.4):0))
  }
  if(m.roar>0&&t>0){
   // Those who get up late clap in their seats until then. One in ten does not sit down with the others.
   const late=lateBy(g.phase),mine=lingers(g.phase,m.stake),stays=max(mine,n.mate&&seated?lingers(n.mate.phase,m.stake)*free:0),all=lastsFor(m.stake)+3*b,rises=b<risen(m.stake),sits=standsFor(m.stake,g),ends=sits+stays,on=a<.93?swell(t,all,.38,.8):0,first=1.1+2.3*h[1]
   const up=!seated?1:rises?ease((t-late)/.90)*(1-ease((t-ends)/1.3)):0
   claps(o,n,now,on*(seated?1-up:1),!seated);t-=late
   if(up>0){
    if(seated){stands(o,up,a)}
    const glad=up*(seated?1:swell(t,ends,.25,.7)*(rises?1:0))*(stays>0?1-ease((t+late-sits)/.8):1),burst=swell(t-.06,first+.7,.55,.6),after=ease((t-first)/.55)
    // Two who hold each other hop as one. They have to be about as tall.
    const holds_=n.close&&!!n.mate&&!n.child&&abs(n.mate.size-g.size)<.11&&loop(n.pair,8)<.60&&!late&&!lateBy(n.mate.phase)&&h[2]>=.12&&(!seated||part(n.mate.phase*5.31)<risen(m.stake)),with_=holds_?loop(n.pair,22):a,beat=(holds_?m.roar:t)*(1.75+.5*with_)+(holds_?n.pair*.37:0)
    // The first second belongs to the arms: both, or one, a fist, two hands round a mouth that calls something.
    // Then most clap, a few of them above their heads, some film, some fall into each other's.
    const high=h[3]<.17&&!n.child?free*swell(t-first+.3,4.5+4*b,.5,.9):0
    // They go up in front of the chest, where there is room, and come down there again. Up there nobody keeps them still.
    const high_=glad*burst;over(o,N.sclapA,ease(1.5*high_));over(o,h[0]<.23?N.raise_:h[0]<.37?N.one:h[0]<.65?N.pump:h[0]<.75?N.shout:free<.5?N.up:N.sclapA,ease(1.6*high_-.5)*(h[0]<.37?.92+.08*sin(2*PI*beat):h[0]<.65?.76+.24*sin(2*PI*beat+.6):1))
    // First on their feet, then off the ground.
    hop(o,beat,glad*(seated?ease((up-.7)/.3):1)*max(swell(t-.10,first+.8,.25,.9),holds_?.8*swell(t-first,3.6,.6,.9):0,a<.45?.32*after:0),t<first+.9||holds_?leaps:0)
    // Then they fall back on their heels, and breathe out.
    {const back=glad*swell(t-first-.15,1.5,.35,.8);o.rock-=.030*back;o.lean+=.05*back*(.4+h[4]);o.lift-=.7*back}
    if(h[2]<.12&&!n.child)over(o,N.sphone,glad*after)
    else if(holds_){
     // An arm goes round the other one's shoulders, from both sides at once, and they lean together.
     const w=glad*swell(m.roar-2.0-2.2*loop(n.pair,23),3.2+2.4*loop(n.pair,24),.6,.8);claps(o,n,now,glad*after*(1-w),true);over(o,N.hug,w);o.twist+=n.side*.16*w;o.sway+=n.side*(g.mirror?-1:1)*.075*w;o.look=max(o.look,.75*w);o.yaw=n.side*.8;o.cheer=max(o.cheer,.9*w);o.shout=max(o.shout,.35*w*loud*(.5+.5*sin(now*7+g.phase*5)))
    }
    else if(h[2]>.86){claps(o,n,now,glad*after,true);over(o,N.raise_,glad*after*ease(1.6*sin(t*1.7+g.phase*4)-.2))}
    else claps(o,n,now,glad*after,true,high)
    // The others have sat down. Those two still stand there and go through it once more.
    if(stays>0&&n.side){
     const w=ease((t+late-sits-.5)/.9)*(seated?ease(up*2-1):1)*free,speak=w*ease(.5+1.4*sin(now*1.3+n.pair*2)*(n.first?1:-1));o.look=max(o.look,.85*w);o.yaw=n.side*.85;over(o,N.stalk,speak*(.62+.30*sin(now*2.3+g.phase)));o.shout=max(o.shout,lips(now,g.phase)*speak)
    }
   }
  }
  // Whoever claps is glad. One in three laughs, most smile, and a few only clap. Every other couple looks at each other
  // now and then, for as long as one says 'did you see that?': at any moment that is one in five.
  // A look at each other while they clap needs two who do. Now that few greet him, the one beside often has the hands in the lap.
  const beside=n.mate?part(n.mate.phase*7.13):0,both=!n.mate?0:m.comes?greeted(m.comes,beside):m.fade?ebbs(m.fade,beside):m.claps>0?joins(m.claps,beside):1
  if(clapping>0&&!(m.fall.power>0&&m.fall.age>0)){
   o.cheer=max(o.cheer,clapping*(h[6]<.34?.80+.15*sin(now*1.7+g.phase*6):h[6]<.84?.34+.36*h[0]:.20))
   if(n.side&&free>0){
    const every=4.6+2.4*loop(n.pair,16),q=now/every+loop(n.pair,17)*5,w=loop(n.pair+floor(q)*.37,18)<.78?swell(part(q)*every-.35*h[3],1.9,.32,.45)*clapping*free*both*.92:0
    if(w>0){o.look=o.look*(1-w)+w;o.yaw=o.yaw*(1-w)+n.side*(.80+.15*h[4])*w;o.pitch=o.pitch*(1-w)-.03*w;o.twist+=n.side*.10*w;o.cheer=max(o.cheer,.62*w)}
   }
  }
  // The rider is on the ground. One breath in, and the talking stops. Hands go to
  // mouths and heads, and those who see only backs get up. Nobody claps. Then the
  // rider sits up, everybody breathes out, and the whole stand claps.
  t=since(m.fall,.22,n)
  if(m.fall.power>0&&t>0){
   const close=near(m.fall,60,g),after=m.fall.age-sitsUp-.12-.45*part(g.phase*3.3),shock=1-ease(after/.55),hold=ease(t/.17)*shock,still=ease(t/.3)
   o.shout=max(o.shout*(1-still),(h[1]<.6?.35+.5*h[1]:.15)*swell(t,1.5+.6*b,.13,.8));o.dip*=1-still;o.air*=1-still;o.heel*=1-still
   o.look*=1-still;o.twist*=1-still;o.pitch*=1-still;o.cheer*=1-still;o.bounce*=1-still
   o.lift+=1.5*swell(t,1.5,.11,1)*shock-1.2*swell(after,1.5,.3,.9);o.lean+=.13*exp(-t*3.2)*ease(t/.09)-(seated?.10:.05)*(.4+h[1])*ease((t-.35)/.7)*shock
   o.dismay=max(o.dismay*(1-ease(after/.7)),(.70+.30*h[0])*hold);o.cheer=max(o.cheer,.46*swell(after-.1,6.5,.7,1.6))
   const rises=seated&&n.behind&&!n.child&&b<standsUp,card=rises&&applauds(g.who??0),up=rises?ease((t-.45+(.15-.7*h[3])*free)/.85)*(1-ease((after-2.4-1.7*c)/1.2)):0,tall=up*free,hands=c<.30+.38*close
   // Whatever they had in mind before, they now sit upright and look.
   if(seated&&!hands)over(o,h[5]<.30?N.clasp:h[5]<.52?N.knees:h[5]<.70?N.thighs:N.watch,hold*free*.92);else if(!hands&&n.act!=='rail')over(o,N.sfold,hold*free*(h[5]<.4?1:0))
   if(hands)over(o,horror(n,free),hold*(1-(seated?ease(tall*1.6-.3):0)))
   if(tall>0){stands(o,tall,a);if(hands||h[5]<.35)over(o,h[7]<.62?N.smouth:N.shead,ease(tall*2.2-1.2)*hold)}
   if(card&&free<1){const w=up*(1-free);over(o,N.rise,min(1,3.4*w*(1-w)*1.2));over(o,N.stand,w*w*(3-2*w));over(o,N.up,w)}
   o.bounce+=card?0:cardRise*up*(1-free)
   const w=a<.92?swell(after-.12-.55*c,4.6+2*b,.32,.7):0,on=ease(tall*2-.5);if(seated)claps(o,n,now,w*(1-on),false);if(!seated||on>0)claps(o,n,now,w*(seated?on:1),true)
  }
  // The cards of those on their feet only stand, so near the edge the figures do too.
  if(!seated)over(o,N.watch,1-free)
  // Somebody wants to get past. One half gets up, the others draw in their knees and lean back.
  const past=seated?roomFor(g):0;if(past>.01){if(h[5]<.5){over(o,N.rise,.75*past);over(o,N.stand,.42*past)}else{over(o,N.lap,past);o.lean+=.13*past}o.look=max(o.look*(1-past),.35*past);o.pitch=.12*past}
  // One hand belongs to the umbrella. The rest of the body goes on living.
  if(n.holds){const w=n.holds(now);if(w>0){o.held=w*free;over(o,seated?N.cup:N.stand,o.held);over(o,seated?N.drink:N.sdrink,(seated?.46:.52)*o.held);o.bounce*=1-o.held}}
  if(n.covers)over(o,free<.5&&seated?N.bad:N.head,n.covers(now))
  // Nobody sits in front: there is a rail with a cloth, and hands beyond the knees would come through it.
  // Towards the edge to the cards the picture of it returns: a card is flat, and nothing of it comes through.
  // This is the row next to the lens, so they do not all lay their hands on their thighs.
  if(seated&&!n.behind&&free>0)for(let i=0,all=o.count,upright=N[['thighs','lap','fold','thighs','chin'][floor(h[6]*5)]];i<all;i++){
   const p=o.pose[i],q=p===N.knees||p===N.watch&&n.act==='knees'?upright:p===N.elbows?N.prop:p===N.point?N.talk:p;if(q===p)continue
   if(free<1&&o.count<o.pose.length){o.pose[o.count]=q;o.weight[o.count++]=o.weight[i]*free;o.weight[i]*=1-free}else if(free>.5)o.pose[i]=q
  }
  // On a full bench there is no room for an ankle on the other knee, or for knees wide apart. And of those who were scanned nobody has a start list: they looked into two empty hands.
  if(seated&&g.scan){const tight=min(n.room[0],n.room[1])<.85;for(let i=0;i<o.count;i++){const p=o.pose[i];if(p===N.read&&!n.absent)o.pose[i]=h[6]<.4?N.thighs:h[6]<.7?N.lap:N.fold;else if(tight&&p===N.four)o.pose[i]=N.cross;else if(tight&&p===N.wide)o.pose[i]=N.prop}}
  // With hands at the face the head goes where the shoulders go.
  for(let i=0;i<o.count;i++)if(tying.has(o.pose[i]))o.tied+=o.weight[i]
  return o
 }
 function heed(n:Nature,m:Mood){return ease((95-hypot(m.eyes[0]-n.guest.x,m.eyes[1]-n.guest.z))/60)}
 // Hands to the mouth more often than to the head: it is a person, not a rail.
 function horror(n:Nature,free:number){
  if(free<.5&&n.seated)return N.bad
  const q=n.h[7];return n.seated?(q<.50?N.mouth:q<.72?N.bad:q<.88?N.head:N.clasp):q<.62?N.smouth:N.shead
 }
 function bad(n:Nature,free:number){
  if(free<.5&&n.seated)return N.bad
  const q=n.h[7];return n.seated?(q<.27?N.bad:q<.47?N.head:q<.76?N.mouth:N.nape):n.act==='rail'?(q<.6?N.shead:N.smouth):q<.5?N.shead:N.smouth
 }
}
const tying=new Set<number>()
export function tie(poses:string[]){tying.clear();for(const p of ['prop','bad','head','shead','mouth','smouth','shout','phone','sphone','clasp','chin','nape'])if(poses.includes(p))tying.add(poses.indexOf(p))}

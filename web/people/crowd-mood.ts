// What the public feels, and how strongly. Everything is read from the state of
// the ride at one tick and from the events that this ride has kept, each with
// its own tick. So a replay, a rewind and a slow motion all find the same faces.
import type {Course} from '../../content/courses'
import {Happens as H,St} from '../../content/ride-events'
import {stops} from '../../content/circuit'
import {biggest} from '../sound/answers'
import {placeOf} from './crowd-wardrobe'
import type {RideEvent} from '../sim'

const {min,max,hypot,sin,cos,abs}=Math,clip=(x:number)=>max(0,min(1,x)),ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
export type Feeling='hush'|'breath'|'gasp'|'groan'|'relief'|'roar'|'polite'|'fall'
// Something that began `age` seconds ago at a place. Below 0 it has not happened.
export type Moment={x:number,z:number,age:number,power:number}
// Hush and breath are levels now.
export type Mood={hush:number,breath:number,roar:number,polite:number,gasp:Moment&{reach:number},groan:Moment,relief:Moment,
 clap:Moment,       // in the country: a fence is behind the horse, or the finish
 by?:{x:number,z:number,dx:number,dz:number,v:number},// in the country: where he is, which way he goes and how fast, for those he comes past
 // In the ring: a fence stayed up that counts, the share who clap for it, and how much of the joy is `left` as he comes to the next.
 stir:Moment&{hands:number,left:number},
 early:number,      // seconds in the air over the last fence. Somebody always starts too soon
 fall:Moment,       // the rider lies on the ground, and `sitsUp` seconds later sits up
 irons:number,      // how much of a lost stirrup those have understood who ride themselves
 air:number,landed:number,// seconds in the air and since the last landing, below 0 while there is none
 home:number,       // the second at which he was over the line, for those who go to meet him
 // What the next fence asks of them, before the breath they still hold from the last one and before the relief of it:
 // each lets go at a moment of their own (`holding` in crowd-acting.ts). Below 0 there is no such thing, and `hush` counts.
 ahead:number,
 over:number,       // seconds since the last fence is behind him, below 0 before
 hoped:number,      // what `nerve` was before the rail fell, for as long as somebody still sits with folded hands
 // Applause that ebbs away: how many clapped, since when it does, and in how many seconds.
 fade?:{from:number,age:number,long:number},
 // A pair rides in: how many clap for anybody, how many more once they know the name, for how long they have seen him and
 // known it, how fast he still is from 0 to 1, and the few who clap again as he takes up the reins.
 comes?:{all:number,more:number,seen:number,known:number,going:number,few:number,bows:number},
 halt:number,       // the second from which nobody walks about any more: the last fence comes
 stride:number,     // how far the horse is in this stride, 0 to 1
 stake:number,      // how much this class means to those who came: a schooling round little, a Grand Prix all
 nerve:number,      // how much hangs on the next fence. It grows with every one that stays up
 claps:number,      // the share who clap because a pair comes in, or because prizes are given
 stands:number,rose:number,// the share who get up for that, and the seconds since the winner has a name, below 0 before
 lead:number,spread:number,// the first gets up so long before that, and so many seconds later the last is up
 beat:number,time:number,// how far they clap as one, and the claps since they began to
 ola:number,        // how often the wave has gone round the ring on the lap of honour, below 0 where there is none
 waves:Moment&{dx:number,dz:number},// on the lap of honour: where he rides, which way, and how long ago he waved to the stand
 sits:number,       // seconds since the stand sat down again for the lap of honour, below 0 while nobody does
 sees:number,       // seconds since the pair came out of the lane into the light. Before that nobody looks there
 share:number,      // how many clap for a round that was not clear
 board:Moment,      // the time stands on the board, and `power` is the share who look there
 eyes:[number,number]}// where everybody looks: the horse, or the rider without one

// The ride that a state belongs to. feature.ts answers for the game, a study or a
// test may answer for itself. `at` is where the horse was at the tick of an event.
// `saluted` means that he has greeted the jury just before the ride began.
export type Told={events:readonly RideEvent[],version?:number,saluted?:boolean,at?:(e:RideEvent)=>readonly [number,number]|undefined}
// `scene` is what goes on around the ride, for a state that belongs to none: the pair comes
// in through the gate, or the prizes are given. `age` counts the seconds of it. `sees` is how
// long ago he came into the light, 0 while he is still in the lane, and `named` how long ago one
// has heard who it is, 0 if that is still to come. `bows` is how long he has stood before the jury. `lap` is how long the lap of honour goes on
// already, less than 0 while the names are called, `greeted` how long ago he waved to the stand on it, and
// `quiet` is the hymn: whoever stands stays on their feet, and no hand moves. `wins` are the seconds
// at which he begins to call the winner, and has said the name.
export type Scene={what:'arrives'|'prizes',age:number,sees?:number,named?:number,bows?:number,quiet?:boolean,lap?:number,claps?:number,greeted?:number,wins?:readonly [number,number]}
export const told={of:(_:Float32Array):Told|undefined=>undefined,scene:(_:Float32Array):Scene|undefined=>undefined}

// Nobody gets up as one: it takes so many seconds at least until the last is on their feet.
export const gather=2.2
// Seconds from the fall until the rider sits up, and until the stand is quiet again.
export const sitsUp=2.6,fallLasts=12
// How strong each event is from 0 to 1. `value` means something else for each, and
// something else again before riding 22, see content/ride-events.ts.
const own=(e:RideEvent)=>clip(e.value)
type Reaction={feeling:'gasp'|'groan',from:number,to:number,how:(e:RideEvent,version:number)=>number,
 // As a share of the usual reach. What a horse does on the flat is seen by those beside it.
 reach?:number}
export const reactions:Record<number,Reaction>={
 [H.Rattle]:{feeling:'gasp',from:.18,to:.5,how:(e,v)=>clip(e.value/(v<22?.09:.07))},
 [H.LongSpot]:{feeling:'gasp',from:.2,to:.8,how:e=>clip((e.value-.5)/.9)},[H.Chip]:{feeling:'gasp',from:.12,to:.5,how:e=>clip(e.value/1.1)},
 [H.RunOut]:{feeling:'gasp',from:.6,to:1,how:()=>1},[H.Solid]:{feeling:'gasp',from:.8,to:1,how:()=>1},
 [H.Unseated]:{feeling:'gasp',from:.4,to:1,how:own},[H.Stumble]:{feeling:'gasp',from:.25,to:.9,how:own},
 [H.Spook]:{feeling:'gasp',from:.25,to:.8,how:own,reach:.5},[H.Buck]:{feeling:'gasp',from:.25,to:.8,how:own,reach:.5},[H.Slip]:{feeling:'gasp',from:.1,to:.6,how:own,reach:.5},
 [H.Refusal]:{feeling:'groan',from:.9,to:.9,how:()=>1},[H.Water]:{feeling:'groan',from:.45,to:.45,how:()=>1}
}
// How long each is remembered. Over a rail some shake their heads long after the groan has died away.
export const lasting={gasp:2.2,groan:8,relief:2.4,clap:6,stir:4}
const none=():Moment=>({x:0,z:0,age:-1,power:0})
// A stand knows what it has come for. Height says it, and being a class of a show at all.
// In New York and Rio they shout for less than in Tokyo.
export const stakeOf=(c:Course|undefined)=>!c?.circuit||c.home?.2:clip((placeOf(c).heart??1)*(.30+.70*clip((max(1,...c.g.filter(g=>g.k===1).map(g=>g.h))-1.1)/.45)))
// The stand claps while the pair rides in, and so many seconds of the round that begins then.
export const greets=3
// And by how many. Somebody rides in every two minutes all afternoon: a few near the gate clap, some more when they hear the name, and even at a
// Grand Prix no more than one in three. In photographs of a horse on course hardly a hand is together.
export const greet=(stake:number)=>.16+.16*stake
// The share who clap once he has saluted. The rest wait for the bell.
const few=.12
// The prizes: the first names are called out to people in their seats. Who has won they know, they have seen
// it, so they get up while it comes to that: a few at first, then more and more, and with the winner's
// name all of them are on their feet. Where nobody calls a winner they get up for the salute. Then they clap
// in time through the lap of honour. The music of it (web/music/times.json) says when.
// `meets` is where in a beat the hands of a figure come together.
export const prizes={salute:8.4,lap:13,beat:1.7375/4,meets:.62}
// The wave goes round in twelve seconds, and each of them is on their feet for about one. crowd.ts has the same.
export const olaPace=1/12
export const inTheWave=(ola:number,g:{x:number,z:number,phase:number})=>{
 if(ola<0)return 0
 const at=ola-Math.atan2(g.z,g.x)/(2*Math.PI)+.016*((g.phase*2.93%1+1)%1-.5),d=at-Math.floor(at);return ease(d/.024)*(1-ease((d-.052)/.034))
}
export function feel(course:Course|undefined){
 const jumping=course&&(course.mode===0||course.mode===3),field=course?.mode===2,quiet=9
 const rolls=!!placeOf(course).ola,farewell=!!placeOf(course).linen,stake=stakeOf(course),welcomes=!!(jumping&&course.circuit&&!course.home),wall=course?.circuit&&!course.home?stops[course.circuit.site].screen:undefined,screen=typeof wall==='object'?wall:undefined
 // Which fences they answer. The sound of it is in web/sound/answers.ts, and both must choose the same: the first
 // combination that stays up, the biggest fence and a treble, and from the middle of a clear round on every one of
 // them, each time a little more. A jump-off is short, and they are with him from the second fence on.
 const efforts=course?course.g.flatMap((q,i)=>q.k&&!q.alt?[i]:[]):[],from=efforts.length<11?.15:.42,big=course&&jumping&&efforts.length?biggest(course):-1
 const parts=new Map(efforts.map(i=>[i,course!.g[i].part?efforts.filter(k=>course!.g[k].num===course!.g[i].num):[i]]))
 // How strongly the fence `i` is answered, and by how many hands. `up` tells what stood at that moment.
 const answer=(i:number,up:(k:number)=>boolean,stopped:boolean):[number,number]=>{
  const own=parts.get(i),done=(efforts.indexOf(i)+1)/efforts.length
  // Not between the parts of a combination: the next one is a stride away. The last fence is the cheer itself.
  if(!own||i!==own[own.length-1]||done>=1||!own.every(up))return [0,0]
  const late=!stopped&&done>from&&efforts.every(k=>k>i||up(k))?clip((done-from)/(.92-from)):-1
  const first=own.length>1&&!efforts.some(k=>k<own[0]&&course!.g[k].part===1&&parts.get(k)!.every(up))
  const power=max(late<0?0:.30+.70*late,first?.62:0,i===big?.55:0,own.length>2?.60:0)
  return [power*(.4+.6*stake),power?(first?.22:.05+.24*max(0,late)**2)*(.35+.65*stake):0]
 }
 return {
  read(s:Float32Array,touchdown=Infinity,ride=told.of(s)):Mood{
   const m:Mood={hush:0,breath:0,roar:0,polite:0,gasp:{...none(),reach:1},groan:none(),relief:none(),clap:none(),stir:{...none(),hands:0,left:1},early:0,fall:none(),irons:0,air:-1,landed:-1,home:Infinity,halt:Infinity,stride:0,eyes:[s[1],-s[2]],stake,nerve:0,claps:0,stands:0,rose:0,lead:0,spread:gather,beat:0,time:0,ola:-1,waves:{...none(),dx:0,dz:0},ahead:-1,over:-1,hoped:0,sits:-1,sees:Infinity,share:.78,board:none()}
   if(!course||!(jumping||field))return m
   const scene=told.scene(s)
   if(scene&&jumping){
    const t=scene.age
    if(scene.what==='arrives'){
     // While he comes down the lane the stand talks. Then one after the other sees him (`sees`), those who
     // have seen him begin to clap, and more do as soon as everybody knows who it is. They clap while
     // the horse moves. When it stands and the rider salutes, the stand is still, until the bell.
     const moves=ease((s[4]-.4)/1.9),known=scene.named===undefined?1:ease(scene.named/1.2),lane=scene.sees===0
     m.sees=scene.sees??Infinity;m.claps=welcomes&&!lane?(greet(stake)*(.55+.45*known))*ease((t-.3)/1.5)*moves:0;m.hush=.08+(.27+.35*(1-moves))*ease((scene.sees??9)/1.6)
     if(welcomes&&!lane)m.comes={all:.55*greet(stake),more:.45*greet(stake),seen:t,known:scene.named??Infinity,going:min(1,max(0,(s[4]-.4)/1.9)),few,bows:scene.bows??-1}
     // As he takes up the reins there are a few hands, and the sound of them (bow in web/audio.ts).
     if(welcomes&&scene.bows!==undefined)m.claps=max(m.claps,few*ease((scene.bows-1.6)/.4))
     return m
    }
    const lap=scene.lap??t-prizes.lap
    const [calls,name]=scene.wins??[Infinity,prizes.salute+.3],from=min(name,max(.9,calls-6))
    m.rose=t-name;m.lead=name-from;if(scene.wins)m.spread=max(gather,calls+1.5-from)
    m.claps=scene.quiet?.001:.72+.24*ease((m.rose-.1)/2);m.stands=.46+.51*stake
    // The hands one sees meet when one hears them (`claps`), and the first of them with the first.
    const heard=scene.claps,on=heard===undefined?lap:heard*prizes.beat
    m.beat=scene.quiet?0:ease(on/1.7);m.time=max(0,heard===undefined?lap/prizes.beat:heard+prizes.meets);m.hush=scene.quiet?.95:.55
    // For the lap they sit down again, and get up where he comes past (hails in crowd-acting.ts). In Mexico
    // and Rio a wave goes round as well. Only in Aachen all stay on their feet, to say goodbye.
    if(!scene.quiet&&!farewell&&lap>0)m.sits=lap
    if(rolls&&!scene.quiet&&lap>1.5)m.ola=(lap-1.5)*olaPace
    m.waves={x:s[1],z:-s[2],dx:sin(s[3]),dz:-cos(s[3]),age:scene.greeted??Infinity,power:scene.quiet?0:ease(lap/1.7)};return m
   }
   const now=s[0]/120,g=course.g,last=g.length-1,air=s[19]>=0,next=g[min(last,max(0,s[24]))],version=ride?.version??22
   const down=s.length>St.DownSide?s[St.Down]:0,irons=s.length>St.DownSide?s[St.Irons]:0
   // Where it happened. Without a record: where the horse was, had it kept its pace.
   const place=(e:RideEvent):readonly [number,number]=>{
    const f=g[e.index];if(f)return [f.p[0],-f.p[1]]
    const at=ride?.at?.(e);if(at)return [at[0],-at[1]]
    const back=s[4]*min(3,max(0,now-e.tick/120));return [s[1]-sin(s[3])*back,-(s[2]-cos(s[3])*back)]
   }
   m.air=air?s[19]:-1;m.stride=s[4]>2?s[7]:0
   if(field&&!(s[St.Down]>0))m.by={x:s[1],z:-s[2],dx:sin(s[3]),dz:-cos(s[3]),v:s[4]}
   let clear=true,down_=0,latest=-1
   for(let i=0;i<g.length;i++){
    const hit=abs(s[64+i]);if(!hit)continue;clear=false;if(hit<=s[0])down_++
    const age=(s[0]-hit)/120;if(age>=0&&age<lasting.groan&&(m.groan.age<0||age<m.groan.age)){latest=i;m.groan={x:g[i].p[0],z:-g[i].p[1],age,power:1}}
   }
   // The first rail of a clear round hurts, and the later it falls the more. The third is only a rail.
   if(latest>=0)m.groan.power=down_>2?.55:down_>1?.75:.85+.35*stake*ease(latest/max(1,last-1)*1.2-.2)
   m.share=max(.45,.84-.07*down_)
   let lost=-1,found=-1,fell:RideEvent|undefined
   const relieved=(e:RideEvent,after:number,power:number)=>{const age=now-e.tick/120-after;if(age>=0&&age<lasting.relief&&power>m.relief.power){const [x,z]=place(e);m.relief={x,z,age,power}}}
   const list=ride?.events??[]
   let shown=-1,passed=1,past=Infinity,answered=!jumping,stops_=s[28]
  if(field)for(let i=list.length-1;i>=max(0,list.length-30);i--)if(list[i].type===H.Finish){m.home=list[i].tick/120;break}
   for(let i=list.length-1;i>=0;i--){
    const e=list[i],age=now-e.tick/120;if(age>quiet+(down>0?down:0))break
    if(age<0)continue
    if(e.type===H.Landing&&!air&&m.landed<0)m.landed=age
    if(e.type===H.Finish&&shown<0)shown=age
    // What a fence that stayed up adds comes after it, and not while he is in the air.
    if(e.type===H.Cleared&&age<2.05)passed-=1-ease((age-.45)/1.6)
    if(e.type===H.Cleared&&e.index===last-1)past=min(past,age)
    if(e.type===H.Refusal)stops_--
    if(e.type===H.Cleared&&!answered){
     answered=true
     if(age<lasting.stir){
      const [power,hands]=answer(e.index,k=>{const hit=abs(s[64+k]);return !hit||hit>e.tick&&k!==e.index},stops_>0)
      // A rail or a refusal that comes after it takes the smile away.
      if(power>0){const [x,z]=place(e);m.stir={x,z,age,power:power*(m.groan.age>=0&&m.groan.age<age?1-ease(m.groan.age/.35):1),hands,left:1}}
     }
    }
    if(e.type===H.RiderFall)fell??=e
    else if(e.type===H.StirrupLost){if(lost<0)lost=age}
    else if(e.type===H.StirrupFound){if(found<0)found=age}
    // No loudspeaker calls the score in a field. Those who saw it clap, and then look for the next.
    if(field&&(e.type===H.Landing||e.type===H.Finish)&&m.clap.age<0&&age<lasting.clap){const [x,z]=place(e);m.clap={x,z,age,power:e.type===H.Finish?1.6:1}}
    const r=reactions[e.type];if(!r)continue
    const how=r.how(e,version),power=r.from+(r.to-r.from)*how
    if(age<lasting[r.feeling]&&(m[r.feeling].age<0||power>=m[r.feeling].power)){
     const [x,z]=place(e);if(r.feeling==='gasp')m.gasp={x,z,age,power,reach:r.reach??1};else m.groan={x,z,age,power}
    }
    // It was only a touch, and it stays up. He was nearly off, and he sits.
    if(e.type===H.Rattle&&!s[64+e.index])relieved(e,.9,.55+.45*how)
    if(e.type===H.Unseated&&how>.6&&!(down>0))relieved(e,1.7,how)
   }
   // Only somebody who rides sees that the foot is searching.
   m.irons=irons>0?lost<0?1:ease((lost-.25)/.8):found<0?0:1-ease((found-.2)/1.1)
   if(down>0){
    // Nothing else counts now. The horse goes on alone, and all eyes stay with the rider.
    const [x,z]=place(fell??{type:H.RiderFall,tick:s[0]-down*120,index:-1,value:1,limb:-1,plane:-1,u:0,v:0}),k=ease((down-.15)/.6)
    m.fall={x,z,age:down,power:1};m.eyes=[s[1]+(x-s[1])*k,-s[2]+(z+s[2])*k];m.relief=none();m.stir.power=m.stir.hands=0;m.irons=0
    m.hush=1-.6*ease((down-sitsUp-.4)/1.2);m.breath=1-ease((down-sitsUp-.1)/.5);return m
   }
   if(jumping&&last>0&&s[24]>=last){m.halt=now;for(let i=list.length-1;i>=0;i--)if(list[i].type===H.Landing&&list[i].index===last-1){m.halt=min(now,list[i].tick/120+.7);break}}
   const over=jumping&&!air&&s[24]===last&&Number.isFinite(touchdown)&&touchdown>=0
   const hopes=(far:number,riding:number)=>{
    const whole=stake*ease((far-.30)/.62)*riding,left=.30*stake*ease((far-.5)/.5)*riding,ago=m.groan.age
    m.nerve=down_>1?0:down_?left+(whole-left)*(ago<0?0:1-ease(ago/1.2)):whole;m.hoped=ago>=0&&ago<1.6?down_>1?left:down_?whole:0:0
   }
   if(over){
    if(clear)m.roar=touchdown;else m.polite=touchdown
    // The horse has landed. Nobody lets go of what they held in the same moment as everybody else.
    m.over=touchdown;m.ahead=0;m.hush=1-ease((touchdown-.05)/1.1);m.breath=1-ease(touchdown/.4);if(last>1&&down_<2)hopes(1,1)
    // Who began too soon goes on until all the others do.
    if(past<4)m.early=past+.12
    // Then the time comes up on the board, and for a moment that is what counts.
    if(screen&&shown>.35&&shown<4.6)m.board={x:screen.x,z:screen.z,age:shown,power:.74*ease((shown-.35)/.9)*(1-ease((shown-2.7)/1.5))}
    return m
   }
   // Voices drop from forty metres out, and nobody moves over the fence.
   const d=hypot(next.p[0]-s[1],next.p[1]-s[2]),riding=ease(s[4]/3)
   if(jumping&&air&&s[24]===last)m.early=min(s[19],past+.12)
   if(jumping&&last>1&&down_<2){
    hopes((s[24]-1+passed)/last,riding)
   }else if(down_===2)hopes((s[24]-1+passed)/last,riding)
   // Whoever rides in is greeted. It ebbs away before the first fence.
   if(welcomes&&now<greets&&!air&&m.landed<0){const f=ride?.saluted?{from:few,age:now-.5,long:1.6}:{from:greet(stake),age:now-.3,long:greets-.3};m.fade=f;m.claps=f.from*(1-ease(f.age/f.long))}
   m.hush=riding*(next.k===1?.30+.70*ease((46-d)/32):.45);m.breath=riding*.6*ease((9-d)/7);m.ahead=max(m.hush,.86*m.nerve);if(air){m.hush=max(m.hush,ease(s[19]/.2));m.breath=max(m.breath,ease(s[19]/.12))}
   // Behind the fence the breath goes out slowly. Nothing in a stand happens from one moment to the next.
   else if(m.landed>=0&&m.landed<1.8){m.hush=1+(m.hush-1)*ease((m.landed-.2)/1.6);m.breath=max(m.breath,1-ease(m.landed/.4))}
   // Nobody chats between the last fences of a clear round, and some forget to breathe.
   m.hush=max(m.hush,.86*m.nerve);m.breath=max(m.breath,.45*max(0,m.nerve-.35)/.65)
   // They let it out as soon as the fence is behind him, and hold it again as he comes to the next.
   if(m.stir.power>0){const w=ease((d-9)/9),free=w*m.stir.power*ease((m.stir.age-.35)/.95)*(1-ease((m.stir.age-1.5)/1.5));m.stir.left=w;m.stir.power*=w;m.hush*=1-.55*free;m.breath*=1-free}
   return m
  }
 }
}

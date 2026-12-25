// What the public feels, and how strongly. Everything is read from the state of
// the ride at one tick and from the events that this ride has kept, each with
// its own tick. So a replay, a rewind and a slow motion all find the same faces.
import type {Course} from '../../content/courses'
import {Happens as H,St} from '../../content/ride-events'
import type {RideEvent} from '../sim'

const {min,max,hypot,sin,cos,abs}=Math,clip=(x:number)=>max(0,min(1,x)),ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
export type Feeling='hush'|'breath'|'gasp'|'groan'|'relief'|'roar'|'polite'|'fall'
// Something that began `age` seconds ago at a place. Below 0 it has not happened.
export type Moment={x:number,z:number,age:number,power:number}
// Hush and breath are levels now.
export type Mood={hush:number,breath:number,roar:number,polite:number,gasp:Moment&{reach:number},groan:Moment,relief:Moment,
 clap:Moment,       // in the country: a fence is behind the horse, or the finish
 early:number,      // seconds in the air over the last fence. Somebody always starts too soon
 fall:Moment,       // the rider lies on the ground, and `sitsUp` seconds later sits up
 irons:number,      // how much of a lost stirrup those have understood who ride themselves
 air:number,landed:number,// seconds in the air and since the last landing, below 0 while there is none
 halt:number,       // the second from which nobody walks about any more: the last fence comes
 stride:number,     // how far the horse is in this stride, 0 to 1
 eyes:[number,number]}// where everybody looks: the horse, or the rider without one

// The ride that a state belongs to. feature.ts answers for the game, a study or a
// test may answer for itself. `at` is where the horse was at the tick of an event.
export type Told={events:readonly RideEvent[],version?:number,at?:(e:RideEvent)=>readonly [number,number]|undefined}
export const told={of:(_:Float32Array):Told|undefined=>undefined}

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
export const lasting={gasp:2.2,groan:3.4,relief:2.4,clap:6}
const none=():Moment=>({x:0,z:0,age:-1,power:0})
export function feel(course:Course|undefined){
 const jumping=course&&(course.mode===0||course.mode===3),field=course?.mode===2,quiet=9
 return {
  read(s:Float32Array,touchdown=Infinity,ride=told.of(s)):Mood{
   const m:Mood={hush:0,breath:0,roar:0,polite:0,gasp:{...none(),reach:1},groan:none(),relief:none(),clap:none(),early:0,fall:none(),irons:0,air:-1,landed:-1,halt:Infinity,stride:0,eyes:[s[1],-s[2]]}
   if(!course||!(jumping||field))return m
   const now=s[0]/120,g=course.g,last=g.length-1,air=s[19]>=0,next=g[min(last,max(0,s[24]))],version=ride?.version??22
   const down=s.length>St.DownSide?s[St.Down]:0,irons=s.length>St.DownSide?s[St.Irons]:0
   // Where it happened. Without a record: where the horse was, had it kept its pace.
   const place=(e:RideEvent):readonly [number,number]=>{
    const f=g[e.index];if(f)return [f.p[0],-f.p[1]]
    const at=ride?.at?.(e);if(at)return [at[0],-at[1]]
    const back=s[4]*min(3,max(0,now-e.tick/120));return [s[1]-sin(s[3])*back,-(s[2]-cos(s[3])*back)]
   }
   m.air=air?s[19]:-1;m.stride=s[4]>2?s[7]:0
   let clear=true
   for(let i=0;i<g.length;i++){
    const hit=abs(s[64+i]);if(!hit)continue;clear=false
    const age=(s[0]-hit)/120;if(age>=0&&age<lasting.groan&&(m.groan.age<0||age<m.groan.age))m.groan={x:g[i].p[0],z:-g[i].p[1],age,power:1}
   }
   let lost=-1,found=-1,fell:RideEvent|undefined
   const relieved=(e:RideEvent,after:number,power:number)=>{const age=now-e.tick/120-after;if(age>=0&&age<lasting.relief&&power>m.relief.power){const [x,z]=place(e);m.relief={x,z,age,power}}}
   const list=ride?.events??[]
   for(let i=list.length-1;i>=0;i--){
    const e=list[i],age=now-e.tick/120;if(age>quiet+(down>0?down:0))break
    if(age<0)continue
    if(e.type===H.Landing&&!air&&m.landed<0)m.landed=age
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
    m.fall={x,z,age:down,power:1};m.eyes=[s[1]+(x-s[1])*k,-s[2]+(z+s[2])*k];m.relief=none();m.irons=0
    m.hush=1-.6*ease((down-sitsUp-.4)/1.2);m.breath=1-ease((down-sitsUp-.1)/.5);return m
   }
   if(jumping&&last>0&&s[24]>=last){m.halt=now;for(let i=list.length-1;i>=0;i--)if(list[i].type===H.Landing&&list[i].index===last-1){m.halt=min(now,list[i].tick/120+.7);break}}
   const over=jumping&&!air&&s[24]===last&&Number.isFinite(touchdown)&&touchdown>=0
   if(over){if(clear)m.roar=touchdown;else m.polite=touchdown;return m}
   // Voices drop from forty metres out, and nobody moves over the fence.
   const d=hypot(next.p[0]-s[1],next.p[1]-s[2]),riding=ease(s[4]/3)
   if(jumping&&air&&s[24]===last)m.early=s[19]
   m.hush=riding*(next.k===1?.30+.70*ease((46-d)/32):.45);m.breath=air?1:riding*.6*ease((9-d)/7);if(air)m.hush=1
   // Behind the fence the breath goes out slowly. Nothing in a stand happens from one moment to the next.
   else if(m.landed>=0&&m.landed<1.8)m.hush=1+(m.hush-1)*ease((m.landed-.2)/1.6)
   return m
  }
 }
}

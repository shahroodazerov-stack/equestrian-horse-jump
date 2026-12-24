// What all the physics scripts share: a test track with fences where we want
// them, a simple hand that rides it, and tables.
import {readFileSync} from 'node:fs'
import {Core,Dev,type Setup} from '../../../web/ride/core'
import {Happens,St,type Jump} from '../../../content/ride-events'
import type {RideEvent} from '../../../web/sim'
import {neutral} from '../../../content/horse'
import type {Ridden as Traits} from '../../../web/ride/core'
import {gate,line,type Course,type Gate,type P} from '../../../content/courses'
import type {Controls} from '../../../web/sim'
export {Core,Dev,Happens,St,neutral}
export type {Jump,RideEvent,Traits}
export const module=()=>WebAssembly.compile(readFileSync(process.env.RIDE??'public/ride25.wasm'))
// Leg, hand and seat are ridden for these hands (no help with the distance), so that they
// hold them at a value. What a rider has to do for it is in tools/riding/hands.ts.
export const quiet=():Controls=>[0,0,0,0,0,0,21,0]

// A straight track of fences: distance from the start line, height, width.
export function straight(fences:[number,number,number?][],mode=0,kind=1):Course{
 const v0=-50,last=fences.at(-1)![0]
 const g:Gate[]=[gate([0,v0],[0,1]),...fences.map(([d,h,l=0],i)=>gate([0,v0+d],[0,1],i+1,h,l,0,0,kind)),gate([0,v0+last+20],[0,1],fences.length+1)]
 const route:P[]=[[0,v0]];line(route,[0,v0+last+20])
 return {id:'test',name:'test',mode,night:false,question:'',g,route,spawn:[0,v0-6],yaw:0,len:last,limit:300}
}
export type Try={off:number,h:number,l?:number,imp?:number,speed?:number,aid?:number|null,align?:number,traits?:Traits,setup?:Setup,tune?:Record<string,number>,say?:boolean,pace?:number,hand?:number,assist?:number}
export type Tried=Try&{jump?:Jump,events:RideEvent[],gap:number}
// One fence under set conditions. The horse is held at the pace and impulsion
// asked for, he never says no, and the fence is moved until he meets it at the
// wanted spot. With say:true he has his own opinion.
export function single(wasm:WebAssembly.Module,o:Try):Tried{
 let at=34,out:Tried={...o,events:[],gap:NaN}
 for(let round=0;round<12;round++){
  const turn=o.align?Math.acos(o.align):0
  const c=straight([[at,o.h,o.l??0]])
  const f=c.g[1];f.d=[Math.sin(turn),Math.cos(turn)]
  const sim=new Core(wasm,c,{traits:o.traits,...o.setup}),s=sim.state
  sim.tune({eyeOff:0,...o.say?{}:{tooDeep:o.off<0?2.4:1.1,tooLong:4,boldBase:6,shyOften:0},...o.tune})
  if(o.speed)sim.tune({canter:o.speed,quicken:9,steady:9})
  if(o.imp!==undefined)sim.tune({ownLow:o.imp,ownHigh:o.imp,fade:9})
  const events:RideEvent[]=[];let jump:Jump|undefined
  const start=sim.snapshot()
  // First without an aid to see when the last stride ends, then with it.
  let end=0
  const ride=(aid?:number)=>{
   sim.restore(start);events.length=0;jump=undefined;let phase=0
   for(let t=0;t<120*14&&!s[29];t++){
    const k=quiet();k[1]=o.pace??0;k[3]=o.hand??0;k[6]=o.assist??(o.aid===undefined?21:18)
    if(aid!==undefined&&s[0]+1===aid)k[5]=8
    const air=s[19]
    sim.step(k,e=>{events.push(e);if(e.type===Happens.TakeOff&&!end)end=e.tick;if(e.jump&&e.type===Happens.Jumped)jump=e.jump;if(e.type===Happens.TakeOff&&!jump)jump=e.jump})
    if(events.some(e=>e.type===Happens.Jumped||e.type===Happens.Refusal))break
   }
  }
  ride()
  const aid=o.aid===undefined?.2:o.aid
  if(aid!==null&&end)ride(end-Math.round(aid*120))
  out={...o,jump,events:[...events],gap:jump?Math.min(jump.fore,jump.hind):NaN}
  if(!jump){at+=.9;end=0;continue}
  const miss=jump.off-o.off
  const chip=events.some(e=>e.type===Happens.Chip&&jump!.off>-.44&&jump!.strides>2)&&o.off>-.4
  if(!chip&&Math.abs(miss)<.004)break
  at-=chip?1.1:miss;end=0
 }
 return out
}
export const cm=(x:number)=>Number.isFinite(x)?String(Math.round(x*100)).padStart(4):'   –'
export const row=(...c:(string|number)[])=>'| '+c.map(x=>typeof x==='number'?(Number.isFinite(x)?x.toFixed(2):'–'):x).join(' | ')+' |'
export const head=(...c:string[])=>row(...c)+'\n|'+' --- |'.repeat(c.length)
export const happened=(t:Tried)=>{
 const has=(k:number)=>t.events.some(e=>e.type===k)
 return has(Happens.Refusal)?'stop':has(Happens.Rail)||t.gap<-.034?'rail':has(Happens.Rattle)?'rub':'clear'
}

// A plain hand for whole rounds. It follows the line, holds a pace, mends the
// distance with Q and E when it can count, and asks in time.
import {followLine,nearest} from '../../../web/sim'
import {packAssists} from '../../../content/ride-events'
export type Hand={pace?:number,hand?:number,fill?:boolean,mend?:boolean,ask?:number|null,assist?:number}
export const helped=packAssists({eye:2,takeOff:true,balance:true,seat:true})
export function rider(c:Course,o:Hand={}){
 let j=0,asked=-1
 return (s:Float32Array):Controls=>{
  const k=quiet()
  j=nearest(c.route,s[1],s[2],j)
  k[0]=Math.round(followLine(s,c.route,j)*1000)/1000
  k[1]=o.pace??0;k[3]=o.hand??0;k[6]=o.assist??21
  const left=s[St.Left],miss=s[St.Miss],g=c.g[s[20]]
  if(o.fill){
   const turning=Math.abs(s[32])>.25
   k[3]=turning||left<0||left>1.3?1:.6
   k[1]=.75
  }
  if(o.mend&&g&&left>.6&&left<7)k[2]=Math.max(-1,Math.min(1,miss/(Math.max(1,left)*s[9]*.09)))
  if(o.ask!==null&&g&&s[19]<0&&left>=0){
   const time=left*s[9]/Math.max(1,s[4])
   if(time<=(o.ask??.2)&&time>0&&asked!==s[20]*10+s[28]){k[5]=8;asked=s[20]*10+s[28]}
  }
  return k
 }
}
export type Round={events:RideEvent[],jumps:Jump[],faults:number,time:number,status:number,ticks:number}
export function ride(core:Core,hand:(s:Float32Array)=>Controls,each?:(s:Float32Array,k:Controls)=>void):Round{
 const s=core.state,events:RideEvent[]=[],jumps:Jump[]=[]
 while(!s[29]&&s[0]<120*(core.course.mode===2?1200:400)){const k=hand(s);core.step(k,e=>{events.push(e);if(e.type===Happens.Jumped&&e.jump)jumps.push(e.jump)});each?.(s,k)}
 return {events,jumps,faults:s[27],time:s[26],status:s[29],ticks:s[0]}
}

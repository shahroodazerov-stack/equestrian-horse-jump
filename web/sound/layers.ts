import type {Hit} from '../impacts'
import {hoofTake} from '../impacts'
import {mix,type Takes} from './takes'
import type {Answer} from './answers'
// What a hit sounds like in recorded takes. `level` is the loudness in dB that a
// hit of level 1 has in the mix, whatever the take was recorded at. Hooves stay
// where the computed ones were. The rail stands well above them: a knock is
// 5 to 12 dB over a galloping hoof, a rub 3 to 6.
export type Layer={group:string,take:number,level:number,rate:number,after:number,cut?:number,pan?:number}
// A number from 0 to 1 that belongs to a moment, for what varies on its own.
const near=(at:number)=>(mix(at*3+11)>>>8)%1024/1023
const ratio=(v:number)=>20*Math.log10(Math.max(.001,v))
export function layers(h:Hit,takes:Takes):Layer[]{
 const at=h.tick*8+(h.limb&3)+(h.back?4:0),{kind,rate}=h,f=h.force??.5
 if(kind==='wood'){
  // The heavier the blow, the deeper into the group and the more of its edge.
  if(h.down)return [{group:'knock',take:takes.pick('knock',at,5,Math.round(11*f)),level:-8+3.5*f,rate,after:0,cut:2600+9000*f}]
  // A rubbed pole stays in its cups and rocks there until it has settled.
  // Those seconds are the suspense of the sport.
  return [{group:'rub',take:takes.pick('rub',at,12),level:-7,rate,after:0,cut:2800+6000*f},
   {group:'rattle',take:takes.pick('rattle',at,12),level:-6.5-4*(1-f),rate,after:.034}]
 }
 if(kind==='cup')return [{group:'loose',take:takes.pick('loose',at,10),level:-6.5+2.5*f,rate,after:.012}]
 if(kind==='pole'){
  const n=h.nth??0,soft=h.on==='sand',list:Layer[]=[]
  if(n)list.push(soft?{group:'hopsand',take:takes.pick('hopsand',at,8),level:-8,rate,after:0}:{group:'hopgrass',take:takes.pick('hopgrass',at,8),level:-6,rate,after:0})
  else{
   list.push(soft?{group:'fallsand',take:takes.pick('fallsand',at,10),level:-11,rate:rate*1.1,after:0}:{group:'fallgrass',take:takes.pick('fallgrass',at,12),level:-10,rate,after:0})
   // It came down on another pole as well: two timbers and the ground at once.
   if(h.met)list.push({group:'clash',take:takes.pick('clash',at,10),level:-12,rate,after:.004})
  }
  if(h.last)list.push({group:soft?'rollsand':'rollgrass',take:takes.pick(soft?'rollsand':'rollgrass',at,6),level:n?-9:-20,rate,after:.07})
  return list
 }
 if(kind==='breath'){
  if(h.how==='snort')return [{group:'snort',take:takes.pick('snort',at,6),level:-4,rate,after:0}]
  if(h.how==='grunt')return [{group:'grunt',take:takes.pick('grunt',at,6),level:-4,rate:.94+.12*near(at),after:.05},{group:'puff',take:takes.pick('puff',at,28),level:-10,rate:.9,after:.07,cut:3e3}]
  // Hard work opens the nostrils: brighter and longer. An easy canter is a soft huff.
  const work=h.work??.5
  return [{group:'puff',take:takes.pick('puff',at,28),level:-7+2.5*near(at),rate:(.9+.16*near(at+5))*(1.06-.1*work),after:0,cut:1900+5200*work}]
 }
 if(kind==='leather'){
  const list:Layer[]=[{group:'creak',take:takes.pick('creak',at,14),level:-3-7*near(at),rate:rate*(.92+.16*near(at+3)),after:.01,cut:h.landed?undefined:3600}]
  if(h.landed)list.push({group:'iron',take:takes.pick('iron',at,6),level:-5-5*near(at+1),rate:.94+.12*near(at+2),after:.045})
  return list
 }
 // Every ring lies differently each time, and on some strides hardly speaks.
 if(kind==='buckle')return [{group:'ring',take:takes.pick('ring',at,14),level:10-12*near(at)**2,rate:.9+.2*near(at+4),after:.012}]
 if(kind==='scuff'){
  const turf=h.turf||(h.grassMix??0)>.5
  return [{group:turf?'brush':'drag',take:takes.pick(turf?'brush':'drag',at,14),level:turf?-3:-5,rate:rate*(.95+.17*near(at)),after:0,cut:h.light?3400:5200}]
 }
 const foot=kind==='grass'||kind==='earth'||kind==='sand'||kind==='water'
 if(!foot)return []
 // The engine has its own order for the feet. It can only repeat itself across
 // a pause, a halt or a long flight.
 const take=takes.pick('hoof',at,16,0,hoofTake(h.tick,h.limb)),other=(m:number,k:number)=>(take*m+k)&15
 if(h.base==='bridge')return [{group:'wood',take,level:-10,rate:rate*1.03,after:0}]
 if(h.base==='road')return [{group:'road',take,level:-12,rate:rate*1.03,after:0}]
 if(kind==='water')return [{group:'water',take,level:-9.5,rate,after:0}]
 // A foot set down gently, or one that is just unloading, has no edge to it.
 const cut=h.light?3200:h.rolling?2400:undefined,w=h.wet??0,list:Layer[]=[]
 if(kind==='sand')list.push({group:'sand',take,level:-13.5-4*w,rate:rate*1.03,after:0,cut})
 else{
  // A packed track is turf without the grass, with a little loose grit on it.
  const bare=kind==='earth'?1-(h.grassMix??0):0
  list.push({group:'turf',take,level:-13.5-.6*bare-4*w,rate:rate*(1.04-.05*bare),after:0,cut:bare?Math.min(cut??9e3,7000-5200*bare):cut})
  if(bare)list.push({group:'sand',take:other(7,3),level:-21+ratio(bare),rate:rate*1.12,after:0,cut})
 }
 if(w>.02)list.push({group:'wet',take:other(5,6),level:-13.5+ratio(w),rate:rate*(kind==='sand'?1.08:1),after:.003,cut})
 return list
}
// The stand answers from both sides, with different people on each. The bigger
// it is the more takes, and behind a big one the mass of a stadium.
export function chorus(x:Answer,takes:Takes):Layer[]{
 const at=x.tick*8,groan=x.kind==='groan',r=(k:number)=>(Math.imul(x.tick+k*37,2654435761)>>>0)%1000/1000
 const level=-22+18*Math.log10(x.size)+(groan?ratio(.4+.6*x.force):-3+ratio(.55+.45*x.force))-(x.again?7:0),cut=5400-1500*x.size
 // An ooh comes from behind the whole ring at once, low, under everything else.
 if(x.kind==='ooh'){
  const o=takes.pick('ooh',at,8),soft=-33+16*Math.log10(x.size)+ratio(.5+.5*x.force)
  return [{group:'ooh',take:o,level:soft,rate:.95+.1*r(1),after:0,cut,pan:-.45},{group:'ooh',take:(o+3)%8,level:soft-1.5,rate:.92+.1*r(2),after:.05+.09*r(3),cut,pan:.5}]
 }
 // Never the same people on two sides of the ring.
 const first=takes.pick(x.kind,at,10)
 const one=(k:number,pan:number,less:number,after:number):Layer=>({group:x.kind,take:(first+3*k)%10,level:level-less,rate:.96+.08*r(k),after,cut,pan})
 const list=[one(0,-.5,2,0),one(1,.55,3,.03+.08*r(5))]
 if(x.size>.6)list.push(one(2,-.05,5,.06+.1*r(6)))
 if(groan&&x.size>.35)list.push({group:'mass',take:takes.pick('mass',at,5),level:level-9+8*x.size,rate:.97+.06*r(7),after:.05,cut,pan:.1})
 return list
}

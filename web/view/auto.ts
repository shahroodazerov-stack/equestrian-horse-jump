// THE BEST PICTURE THAT THIS COMPUTER CAN DO. Three things say how strong it is, each better than the one before:
// the name of the card, a quarter of a second of measuring at the very first start (probe.ts), and then every ride,
// where the card itself says how long it worked on the pictures. From that and from the size of the window
// fit.ts takes the richest of ten pictures, and as many points as are left over. A strong card gets everything there is.
//
// It changes between rides and never in one: there only the points give way for a moment (web/budget.ts).
// And it never does anything for somebody who chose a quality himself.
import {costs,filesFor,fit,rungs,type Window} from './fit'
import {probe,type Speed} from './probe'
import type {Preset} from './rows'
import type {Seen} from '../budget'
export type Step=0|1|2 // like Cinematic, Balanced, Performance
// From the published speed of these cards: about 2.5 teraflops for Cinematic and 1 for Balanced.
export function guess(gpu:string):Step{
 const is=(r:RegExp)=>r.test(gpu)
 if(is(/adreno.*x[12]-/i))return 1
 if(is(/adreno|mali|powervr|videocore|immortalis|xclipse/i))return 2
 if(is(/apple m\d/i))return is(/apple m[12](?! ?(pro|max|ultra))/i)?1:0
 if(is(/geforce/i)){
  if(is(/\bmx ?\d|\b(gtx )?(9[56]0m?|1050|1630|1650|750|760|770|860m|870m)\b/i))return 1
  return is(/\bgt[s ]|\b\d{3}mx?\b|\b(gtx )?[4-6]\d0\b/i)?2:0
 }
 if(is(/quadro (k|m|p)\d{3}\b|\bnvs\b/i))return 2
 if(is(/intel/i))return is(/arc.*\b[ab]\d{3}/i)?0:is(/iris.*xe|\barc\b|intel\(r\) graphics/i)?1:2
 // The part of a processor that draws has no number of its own, or one with an M.
 if(is(/radeon/i)){
  if(is(/vega (3|6)\b|\br[2-7] graphics|radeon hd/i))return 2
  if(is(/radeon(\(tm\)|™)? graphics|vega (7|8|9|10|11)\b|radeon(\(tm\)|™)? \d{3}m\b|rx (4[56]0|5[56]0)\b/i))return 1
 }
 return 0
}
const teraflops=[4,1.5,.45] as const
// Memory slows a card down before its sums do when it has less than so many gigabytes a second for each teraflop.
const each=45
export function strength(gpu:string,speed?:Speed){
 const named=teraflops[guess(gpu)];if(!speed)return named
 const own=Math.min(speed.sums,speed.memory/each)
 // A name that is known counts a little. A card that is much slower than its name is on a battery or very hot.
 return Math.min(60,Math.max(.1,/^something|unknown|^apple gpu/i.test(gpu)||own>named*8?own:own**.75*named**.25))
}
// What was measured and learnt. Forgotten after two weeks, for it may have been on its battery, and with another card.
type Learnt={v:2,gpu:string,power:number,day:number,easy:number,most?:number,rode?:boolean}
const key='auto-quality',today=()=>Math.floor(Date.now()/864e5)
const sight=():Window=>typeof innerWidth==='undefined'?{width:1920,height:1080,density:1}:{width:innerWidth,height:innerHeight,density:devicePixelRatio}
const gigabytes=()=>(globalThis.navigator as {deviceMemory?:number}|undefined)?.deviceMemory
let own:Learnt={v:2,gpu:'',power:4,day:0,easy:0},rung=1,scale=1,made=new Map<string,Preset>()
export const autoRung=()=>rung
export const autoStep=():Step=>rungs[rung].low?2:rungs[rung].name==='balanced'?1:0
// The same object for the same picture, or every ride would build its place again.
export function autoPreset(){
 const p=rungs[rung],pictures=filesFor(rung,gigabytes(),autoStep()>0)
 if(pictures===p.pictures)return p
 const name=rung+' '+pictures;let q=made.get(name);if(!q)made.set(name,q={...p,pictures});return q
}
const keep=()=>{try{localStorage.setItem(key,JSON.stringify({...own,day:today()}))}catch{}}
// Before the first ride it is only a guess, and a ride that begins with jerks is worse than one that begins a little plainer.
const best=(room=own.rode?13:11.5)=>fit(own.power,sight(),own.most??0,room)
// At the start. `measure` is only asked on a computer that is not known yet.
export function meet(gpu:string,measure:()=>Speed|undefined=()=>undefined){
 let q:Learnt|undefined
 try{q=JSON.parse(localStorage.getItem(key)??'null') as Learnt}catch{}
 if(q&&q.v===2&&q.gpu===gpu&&q.power>0&&today()-q.day<14)own=q
 else{const speed=measure();own={v:2,gpu,power:strength(gpu,speed),day:0,easy:0};if(speed)keep()}
 slow=0;({rung,scale}=best());return autoStep()
}
export {probe}
// Points for each point of the window. Another size of window may have changed what there is room for.
export function autoScale(){
 const w=sight(),p=rungs[rung],most=Math.min(p.scale[1],Math.max(p.scale[0],w.density)),f=fit(own.power,w,rung)!
 return scale=f.rung===rung?f.scale:Math.min(most,Math.max(.5,Math.min(p.scale[0],1700/w.width)))
}
// For a simpler picture the whole place is built anew, ten seconds on a slow computer. Whoever only
// goes once more or watches his ride does not wait for that. It comes with the next place or in
// the menu, and where he stays (`stands`) after the third slow ride.
let slow=0
export function mayRebuild(late:boolean,stands:boolean){
 if(late)slow++
 if(!slow||stands&&slow<3)return false
 slow=0;return true
}
const median=(l:number[])=>[...l].sort((a,b)=>a-b)[l.length>>1]
// After a ride: how strong is this computer, going by what it did?
export function learn(seen:readonly Seen[],late=false){
 if(seen.length<6)return
 const p=rungs[rung],w=sight(),told=seen.filter(s=>s.card!==undefined),part=median(seen.map(s=>s.part))
 if(told.length>=6){
  // Where it was quickly done it has slept in between, and only shows what it can do at the least.
  const powers=told.map(s=>costs(p,w,scale*s.part)/Math.max(1,s.card!)),busy=median(told.map(s=>s.card!))>6,power=median(powers)
  own.power=busy?own.rode?(own.power+power)/2:power:Math.max(own.power,Math.min(power,own.power*2))
  own.easy=0;own.rode=true
 }else if(late||part<.9)own={...own,power:Math.min(own.power,costs(p,w,scale*part)/(late?20:13)),easy:0,...late?{most:Math.min(rungs.length-1,rung+1)}:{}}
 // The browser does not say how long the card works. Two rides with every point and in time: a little more may fit.
 else if(++own.easy>=2){own.easy=0;own.power=Math.min(60,own.power*1.25)}
 keep()
}
// Before a ride. `stands`: its place is built already, and would have to be built again.
export function choose(late:boolean,stands:boolean){
 const next=best(),fewer=next.rung>rung
 if(late&&!fewer)return simpler(stands)
 if(next.rung===rung)return false
 if(stands&&(!fewer||!mayRebuild(late||next.rung>rung+1,true)))return false
 // Up only when it fits with something to spare, or it would go up and down with every ride.
 const to=fewer?next:best(11.5);if(to.rung===rung||!fewer&&to.rung>rung)return false
 ;({rung,scale}=to);return true
}
// It was slow with the fewest points, whatever the sums say.
function simpler(stands:boolean){
 if(!mayRebuild(true,stands)||rung===rungs.length-1)return false
 rung++;own.most=rung;own.power=Math.min(own.power,costs(rungs[rung],sight(),rungs[rung].scale[0])/(own.rode?13:11.5));keep()
 autoScale();return true
}

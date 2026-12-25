// WHAT AUTO STARTS WITH. Every card used to begin with the full picture, and a
// small laptop then rode Paris in a handful of blurred pictures a second: fewer
// pixels do not help a card that has too many triangles and effects. Now the
// name of the card gives a first guess, and a ride that stayed slow at the
// lowest resolution makes the next one simpler. Never during a ride, and never
// for somebody who chose a quality himself.
//
// The guesses come from the published speed of these cards, not from a
// measurement: about 2.5 teraflops for Cinematic and 1 for Balanced.
export type Step=0|1|2 // Cinematic, Balanced, Performance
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
// What the rides on this computer have taught. Forgotten after two weeks, for
// it may have been on its battery, and with another card.
type Learnt={gpu:string,step:Step,day:number}
const key='auto-quality',today=()=>Math.floor(Date.now()/864e5)
let card='',step:Step=0
export const autoStep=()=>step
export function meet(gpu:string){
 card=gpu;step=guess(gpu)
 try{
  const q=JSON.parse(localStorage.getItem(key)??'null') as Learnt|null
  if(q&&q.gpu===gpu&&q.step>step&&q.step<=2&&today()-q.day<14)step=q.step
 }catch{}
 return step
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
export function simpler(){
 if(step===2)return false
 step=step+1 as Step
 try{localStorage.setItem(key,JSON.stringify({gpu:card,step,day:today()} satisfies Learnt))}catch{}
 return true
}

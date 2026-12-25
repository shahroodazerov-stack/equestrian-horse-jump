// A horse goes the way it is ridden. Four habits, each with two ends, that it takes on from
// the hands and legs of whoever sits on it, round after round:
//
//   pace   waits -1 … runs 1            how fast he is ridden, and with how many legs
//   leg    dead to the leg -1 … sharp 1  whether a leg comes in the beat of the stride
//   hand   leans -1 … light 1            what he carries of the horse in his hands
//   turn   falls out -1 … stays up 1     whether the outside rein takes part in a turn
//
// Nothing here looks at faults. A clear round can teach a horse something bad, and a round
// with two rails something good. The reading of a ride is in read.ts. The habits stand on
// the horse, so they go with it: into the yard of whoever buys it, and back out of the
// market with whoever you buy. A habit whose aid is ridden by a help is left as it is.
import {dice} from '../../../content/people'
import type {Skill} from '../../../content/exercises'

export const habits=['pace','leg','hand','turn'] as const
export type Habit=typeof habits[number]
// What one round said. Nothing for a habit that the round could not tell.
export type Felt=Partial<Record<Habit,number>>
// `n` are the rounds that have said something, up to 99.
// `came` is what it brought along when you bought it, in the order of the list above.
export type Hand=Record<Habit,number>&{n:number,came?:number[]}

const cap=(x:number)=>Math.min(1,Math.max(-1,x)),cent=(x:number)=>Math.round(cap(x)*100)/100
export const plain=():Hand=>({pace:0,leg:0,hand:0,turn:0,n:0})
// How much of one round stays. A young horse learns quicker, the good and the bad.
export const share=(age:number)=>age<8?.16:age<13?.12:.08
export function learn(h:Hand|undefined,felt:Felt,age:number):Hand{
 const was=h??plain(),k=share(age),out={...was};let told=false
 for(const q of habits){const x=felt[q];if(x===undefined||!Number.isFinite(x))continue;out[q]=cent(was[q]+(cap(x)-was[q])*k);told=true}
 return told?{...out,n:Math.min(99,was.n+1)}:was
}
// A good ride at home on what it is bad at takes back what three rounds have done.
export const mended=.3
export const mend=(h:Hand|undefined,q:Habit,by=mended):Hand|undefined=>{
 if(!h)return h
 // To run and to wait are both too much of something. The other three only have one bad end.
 return {...h,[q]:q==='pace'?cent(h.pace-Math.sign(h.pace)*Math.min(by,Math.abs(h.pace))):cent(h[q]+by)}
}
// For the yard: the four numbers of a horse from -1 to 1, and work of a week that moves one
// of them by a step towards the good side. A horse that has learned nothing yet stays plain.
type Taught={hand?:Hand}
export const handOf=(h:Taught):Readonly<Record<Habit,number>>=>h.hand??plain()
export const worked=(h:Taught,q:Habit,by=mended)=>{if(h.hand)h.hand=mend(h.hand,q,by)}
// From here on it can be seen, and from here on nobody misses it.
export const seen=.35,strong=.7
export type Trait={k:Habit,z:number}
// What is worth a word, the strongest first.
export const traits=(h?:Hand):Trait[]=>h?habits.map(k=>({k,z:h[k]})).filter(q=>Math.abs(q.z)>=seen).sort((a,b)=>Math.abs(b.z)-Math.abs(a.z)):[]
// What is written into the memory after a round: a habit that is there now, and a bad one
// that has gone. `told` says what was written last about each, so nothing comes twice.
export type Turn={what:Habit,end:0|1,did:'came'|'went'}
const settled=.55,over=.2
export function turns(h:Hand,told:(k:Habit)=>Turn|undefined):Turn[]{
 return habits.flatMap((k):Turn[]=>{
  const z=h[k],was=told(k),there=was?.did==='came'?was:undefined,end=z<0?0:1
  if(there&&(Math.abs(z)<over||end!==there.end)&&bad(k,there.end))return [{what:k,end:there.end,did:'went'}]
  return !there&&Math.abs(z)>=settled?[{what:k,end,did:'came'}]:[]
 })
}
// To run and to wait are both bad once they are a habit. Of the others it is the left end.
export const bad=(k:Habit,end:number)=>k==='pace'||!end
// What a horse of the market has from the one who rode it before: one or two things, and
// one of them may be a bad one.
export function before(seed:number,...of:(string|number)[]):Hand{
 const r=dice(seed,'hand',...of),out=plain(),order=[...habits].map(k=>({k,z:r()})).sort((a,b)=>a.z-b.z).map(q=>q.k)
 for(const [i,k] of order.entries()){const x=r(),side=r()<.5?-1:1;out[k]=cent(side*(i===0?.45+.4*x:i===1?.2+.35*x:.2*x))}
 out.n=20+Math.floor(r()*40);return out
}
export const checkedHand=(h:unknown):boolean=>{const q=h as Hand|undefined;return !!q&&typeof q==='object'&&habits.every(k=>Number.isFinite(q[k])&&Math.abs(q[k])<=1)&&Number.isInteger(q.n)&&q.n>=0&&q.n<=99&&(q.came===undefined||Array.isArray(q.came)&&q.came.length===habits.length&&q.came.every(x=>Number.isFinite(x)&&Math.abs(x)<=1))}
// What it does to the price, up to a tenth: whoever tries a horse sits on it. To run or to
// wait is a matter of taste, and only the end of either costs something.
export const pricedBy=(h?:Hand)=>h?1+.1*(h.leg+h.hand+h.turn)/3-.05*Math.max(0,Math.abs(h.pace)-seen):1
// In the quality of the world list, for whoever rides it next.
export const suits=(h?:Hand)=>h?Math.round(3*(h.leg+h.hand+h.turn)/3):0
// Which ride at home is good for which of them. See content/exercises.ts for what they ask.
export const eases:Partial<Record<Skill,Habit>>={oxer:'leg',late:'pace',calm:'pace',distance:'hand',double:'hand',turn:'turn',line:'turn'}

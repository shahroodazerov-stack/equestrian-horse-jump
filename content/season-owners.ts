// The owners who ring when somebody rides better than his horse: who they are, what
// horse they have, what is wrong with it, what they want and until when. The words,
// and the numbers that make one owner different from another. The rules are in
// web/career/owners.ts.
import type {Traits} from './horse'
import {count,high,tongue,type Lang} from './season-weekend'
import {rivers} from './season-wishes'

type Say=Record<Lang,string>
type Trait=keyof Traits
export const patrons=['philippa','dekkers','deasy'] as const
export type Patron=typeof patrons[number]
// `ready` a horse that jumps so high by then, `top` so many places in the first five of
// a Grand Prix, `shows` so many shows with it before it is sold.
export const terms=['ready','top','shows'] as const
export type Term=typeof terms[number]
export type House={name:string,is:Say,wants:Term,
 // How much further the horse goes than your best one, how much more it is ready for
 // today, its years, and the weeks until the day that was named. One rung at a time:
 // the ladder from 1.50 to 1.65 m is climbed with results on each of them.
 more:readonly [number,number],step:number,age:readonly [number,number],weeks:number,
 // Its two good sides and the bad one. The bad one is told before you say yes.
 good:readonly Trait[],bad:readonly [Trait,number],names:readonly string[]}
export const houses:Record<Patron,House>={
 // Wants a young horse made and has time.
 philippa:{name:'Philippa Adeyemi',is:{en:'Suffolk',de:'Suffolk'},wants:'ready',more:[5,10],step:0,age:[8,9],weeks:52,good:['care','stamina'],bad:['courage',26],names:rivers},
 // Has lorries and wants to stand at the ring when the first five ride in.
 dekkers:{name:'Margriet Dekkers',is:{en:'haulage, Zwolle',de:'Spedition, Zwolle'},wants:'top',more:[5,5],step:5,age:[10,11],weeks:36,good:['courage','power'],bad:['temper',80],names:['Harderwijk','Kampen','Ommen','Hattem','Elburg','Staphorst']},
 // Breeds, and sells what people have seen.
 deasy:{name:'Cathal Deasy',is:{en:'breeder, Fermoy',de:'Züchter, Fermoy'},wants:'shows',more:[5,5],step:5,age:[8,9],weeks:26,good:['courage','stamina'],bad:['care',30],names:['Araglin','Funshion','Awbeg','Bride','Dalua','Owenboy']}}

const euros=(n:number,l:Lang)=>l==='de'?Math.round(n).toLocaleString('de-DE')+'\u00a0€':'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')
const traits:Partial<Record<Trait,{good:Say,bad:Say}>>={
 care:{good:{en:'Does not like to touch a pole',de:'Fasst keine Stange an'},bad:{en:'Leaves a rail behind when he is not asked in time',de:'Lässt eine Stange liegen, wenn die Hilfe zu spät kommt'}},
 courage:{good:{en:'Jumps what he has not seen before',de:'Springt, was er nicht kennt'},bad:{en:'Stops at water he does not know',de:'Bleibt vor fremdem Wasser stehen'}},
 stamina:{good:{en:'As fresh at the last fence as at the first',de:'Am letzten Sprung so frisch wie am ersten'},bad:{en:'Tires in the second round',de:'Wird im zweiten Umlauf müde'}},
 power:{good:{en:'Height costs him nothing',de:'Höhe kostet ihn nichts'},bad:{en:'Has to work for the height',de:'Muss für die Höhe arbeiten'}},
 temper:{good:{en:'Quiet',de:'Ruhig'},bad:{en:'Runs at the fences when the clock runs',de:'Stürmt gegen die Uhr auf die Sprünge zu'}}}
const her=(s:string,mare:boolean,l:Lang)=>!mare?s:l==='de'?s.replace(/\ber\b/g,'sie').replace(/\bihn\b/g,'sie'):s.replace(/\bhe\b/g,'she').replace(/\bhim\b/g,'her').replace(/\bhis\b/g,'her')
export const goodText=(k:Trait,mare:boolean,l:Lang=tongue())=>her(traits[k]?.good[l]??'',mare,l)
export const badText=(k:Trait,mare:boolean,l:Lang=tongue())=>her(traits[k]?.bad[l]??'',mare,l)

export type Words={horse:string,mare:boolean,n:number,week:number,season:number,tall?:number,level?:number,sum?:number}
const star=(n:number)=>n?n+'*':'national'
const by=(w:Words,l:Lang)=>l==='de'?`bis Woche ${w.week}, Saison ${w.season}`:`by week ${w.week} of season ${w.season}`
// What the owner has seen of you: your results, and where your best horse ends.
export const seenText=(o:{n:number,of:number,horse:string,scope:number},l:Lang=tongue())=>l==='de'?`${o.n} deiner letzten ${o.of} Prüfungen im ersten Viertel. ${o.horse} geht bis ${high(o.scope,l)}.`:`${o.n} of your last ${o.of} classes in the first quarter. ${o.horse} goes up to ${high(o.scope,l)}.`
export function wantText(k:Term,w:Words,l:Lang=tongue()):string{
 const de=l==='de',n=count(w.n,l)
 switch(k){
  case 'ready':return de?`${w.horse} bereit für ${high(w.tall!,l)} ${by(w,l)}`:`${w.horse} ready for ${high(w.tall!,l)} ${by(w,l)}`
  case 'top':return de?`${n} Mal unter die ersten fünf in einem Großen Preis, ${star(w.level!)} oder höher, ${by(w,l)}`:`In the first five of a Grand Prix ${n} times, ${star(w.level!)} or higher, ${by(w,l)}`
  case 'shows':return de?`${w.horse} auf ${n} Turnieren ${by(w,l)}. Dann wird verkauft`:`${w.horse} at ${n} shows ${by(w,l)}. Then ${w.mare?'she':'he'} is sold`
 }
}
// What it brings, and what happens if it doesn't come to that.
export function getText(k:Term,w:Words,l:Lang=tongue()):string{
 const de=l==='de',s=euros(w.sum??0,l)
 return k==='shows'?de?`Du kannst zuerst kaufen, für ${s}. Kauft jemand anders, bekommst du ein Zehntel`:`You may buy first, for ${s}. If somebody else does, a tenth is yours`
  :de?`${w.mare?'Sie':'Er'} bleibt bei dir, und du bekommst die Hälfte der Preisgelder statt einem Drittel`:`${w.mare?'She':'He'} stays with you, and half of the prizes is yours instead of a third`
}
export function loseText(who:Patron,w:Words,l:Lang=tongue()):string{
 const de=l==='de'
 switch(who){
  case 'philippa':return de?`Sonst fährt ${w.horse} in der Woche zurück nach Suffolk`:`Otherwise ${w.horse} goes back to Suffolk that week`
  case 'dekkers':return de?`Sonst reitet Valentin Thorau ${w.horse} ab der Woche danach`:`Otherwise Valentin Thorau rides ${w.horse} from the week after`
  case 'deasy':return de?`Sonst holt er ${w.horse} ab, und du bekommst nichts`:`Otherwise he collects ${w.horse} and you get nothing`
 }
}
export const paysText=(l:Lang=tongue())=>l==='de'?'Box, Futter und Schmied zahlt der Besitzer. Ein Drittel der Preisgelder gehört dir':'The owner pays box, feed and shoes. A third of the prizes is yours'
export const standText=(k:Term,at:number,w:Words,l:Lang=tongue())=>k==='ready'?l==='de'?`heute ${high(at,l)}`:`${high(at,l)} today`:l==='de'?`${at} von ${w.n}`:`${at} of ${w.n}`

// Said once, in the week after.
export type End='kept'|'lost'|'sold'|'bought'
export function newsText(who:Patron,end:End,w:Words,l:Lang=tongue()):string{
 const de=l==='de',h=w.horse,name=houses[who].name.split(' ')[1]
 switch(end){
  case 'kept':return de?`${name}: ${h} bleibt bei dir. Ab jetzt gehört dir die Hälfte der Preisgelder.`:`${name}: ${h} stays with you. Half of the prizes is yours from now on.`
  case 'lost':return who==='dekkers'?de?`Valentin Thorau reitet jetzt ${h}.`:`Valentin Thorau rides ${h} now.`:de?`${name} hat ${h} abgeholt.`:`${name} has collected ${h}.`
  case 'sold':return de?`${h} ist verkauft. Dein Zehntel: ${euros(w.sum??0,l)}.`:`${h} is sold. Your tenth: ${euros(w.sum??0,l)}.`
  case 'bought':return de?`${h} gehört dir. Bezahlt: ${euros(w.sum??0,l)}.`:`${h} is yours. Paid: ${euros(w.sum??0,l)}.`
 }
}
export const saleText=(w:Words,l:Lang=tongue())=>l==='de'?`${w.horse} wird in dieser Woche verkauft. Für dich ${euros(w.sum??0,l)}.`:`${w.horse} is sold this week. For you ${euros(w.sum??0,l)}.`

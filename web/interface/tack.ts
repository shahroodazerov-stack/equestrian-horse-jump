// What the rider chooses at the lorry: bit, stirrups, spurs, studs. Three steps each. It
// stays with the horse, in the save, and goes into a ride on riding 26 and later.
import {plainTack,ownBody,type Tack} from '../ride/core'
import {ridingOn} from '../app/ride/riding'
import {conditionsOf,wetAt} from '../light/conditions'
import type {Course} from '../../content/courses'
import {tr} from '../../content/text'
import {persist} from '../app/apply'
import {app} from '../app/state'
export type Part=keyof Tack
export const parts:Part[]=['bit','leathers','spurs','studs']
export const least:Tack={bit:-1,leathers:-1,spurs:0,studs:0}
// The horse of this ride: a show can bring one of its own, and in a career it is one of his,
// known by the career and its number there. A horse he only tries has none.
function horse(c:Course){
 if(!c.entry)return String(c.circuit?.mount??app.horse)
 const y=app.disk.career?.state,own=y?.horses.find(h=>h.name===c.entry!.horse)
 return y&&own?`${y.seed}-${own.id}`:undefined
}
export const tackOf=(c:Course):Tack=>({...plainTack,...app.disk.tack?.[horse(c)??'']})
export const isPlain=(t:Tack)=>parts.every(k=>t[k]===plainTack[k])
export function setTack(c:Course,t:Tack){
 const key=horse(c),all={...app.disk.tack};if(!key)return
 if(isPlain(t))delete all[key];else all[key]={...t}
 if(Object.keys(all).length)app.disk.tack=all;else delete app.disk.tack
 persist()
}
// A championship and the lessons bring their own tack.
export const chooses=(c:Course)=>!!horse(c)&&!app.round&&app.lessonAt<0&&ridingOn(c)>=ownBody
export const forRide=(c:Course,version:number)=>version>=ownBody&&chooses(c)?tackOf(c):undefined
// The ground of today in two words. It decides the studs.
export function groundWords(c:Course){
 const wet=wetAt(conditionsOf(c),30),sand=!!c.circuit?.sand
 return wet>.5?sand?tr`Wet sand`:tr`Wet grass`:wet>.2?sand?tr`Damp sand`:tr`Damp grass`:sand?tr`Firm sand`:tr`Firm grass`
}
export type Step={name:string,gives:string,costs:string}
// The figures come from tools/riding/tack.ts: the same aids, one thing changed.
export const about=():Record<Part,{name:string,steps:Step[]}>=>({
 bit:{name:tr`Bit`,steps:[
  {name:tr`Mild`,gives:tr`Calmer under a hard hand.`,costs:tr`14% less hold in tight turns.`},
  {name:tr`Standard`,gives:tr`Soft enough for a busy hand.`,costs:tr`14% less hold than sharp.`},
  {name:tr`Sharp`,gives:tr`14% more hold in tight turns.`,costs:tr`Against the hand that never gives.`}]},
 leathers:{name:tr`Stirrups`,steps:[
  {name:tr`Long`,gives:tr`Deeper seat between the fences.`,costs:tr`39% more seat lost over fences.`},
  {name:tr`Standard`,gives:tr`Steady over fences and between.`,costs:tr`Less secure over fences than short.`},
  {name:tr`Short`,gives:tr`18% less seat lost over fences.`,costs:tr`Weaker leg, looser between the fences.`}]},
 spurs:{name:tr`Spurs`,steps:[
  {name:tr`None`,gives:tr`The horse stays cool.`,costs:tr`More leg for the same canter.`},
  {name:tr`Small`,gives:tr`4% more canter from each leg.`,costs:tr`Heats up twice as fast.`},
  {name:tr`Long`,gives:tr`9% more canter against the hand.`,costs:tr`Heats up three times as fast.`}]},
 studs:{name:tr`Studs`,steps:[
  {name:tr`None`,gives:tr`Free feet on firm ground.`,costs:tr`16 slips a minute, wet, tight turns.`},
  {name:tr`Usual`,gives:tr`Some hold on wet grass.`,costs:tr`13 slips a minute, wet, tight turns.`},
  {name:tr`Long`,gives:tr`Half the slips on wet grass.`,costs:tr`Tires the horse on firm ground.`}]}
})

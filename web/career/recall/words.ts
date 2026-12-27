// What is said about a fence that a horse has in mind: before the round, with its number, so
// that the rider can be there with the leg, and after it, if something has changed.
import {language,tr} from '../../../content/text'
import {places} from '../../../content/season-plan'
import type {Course} from '../../../content/courses'
import {cityName} from '../../../content/season-wishes'
import {minds,things,type Recall,type Thing} from './rules'

const city=(place:string)=>cityName(places[place]?.city??place,language==='de'?'de':'en')
const one:Record<Thing,()=>string>={water:()=>tr`the water`,wall:()=>tr`the wall`,planks:()=>tr`the planks`,gate:()=>tr`the gate`,casks:()=>tr`the casks`,brush:()=>tr`the brush`,flowers:()=>tr`the flowers`,box:()=>tr`the box`,double:()=>tr`the combination`,spread:()=>tr`the wide oxer`}
export function before(r:Recall|undefined,c:Course,name:string):string{
 const q=minds(r,c);if(!q)return ''
 const what=one[q.thing](),n=q.num,where=q.bad&&city(q.bad.place),why=!q.bad||!where?tr`${name} does not trust ${what}.`:q.bad.what==='stop'?tr`${name} stopped at ${what} in ${where}.`:q.bad.what==='fall'?tr`You fell at ${what} in ${where}.`:tr`${name} hit ${what} in ${where}.`
 return `${why} ${tr`Number ${n} here is one too. Keep your leg on.`}`
}
// `was` is what he had in mind before the round.
export function after(was:Recall|undefined,now:Recall|undefined,name:string):string{
 for(const k of things){
  const a=was?.[k],z=now?.[k]?.z??0;if(!a||a.z>-.2||z<=a.z)continue
  const what=one[k](),where=a.bad&&city(a.bad.place)
  if(z>-.2)return where?tr`${name} jumped ${what} as if ${where} had never happened.`:tr`${name} is no longer afraid of ${what}.`
  return tr`${name} trusted you at ${what} today. A few more like that.`
 }
 return ''
}
// On the page of the horse, the worst first and then what he is glad to see.
export function lines(r:Recall|undefined,name:string):string{
 if(!r)return ''
 const all=things.flatMap(k=>r[k]?[{k,...r[k]!}]:[]),bad=all.filter(q=>q.z<=-.2).sort((a,b)=>a.z-b.z).slice(0,2),good=all.filter(q=>q.z>=.3).sort((a,b)=>b.z-a.z)[0]
 return [...bad.map(q=>q.bad?tr`${name} has not forgotten ${one[q.k]()} in ${city(q.bad.place)}.`:tr`${name} does not trust ${one[q.k]()}.`),...(bad.length?[tr`Every good jump there takes some of it back.`]:[]),...(good?[tr`${name} is glad to see ${one[good.k]()}.`]:[])].join(' ')
}

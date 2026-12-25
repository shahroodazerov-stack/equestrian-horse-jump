// What stands under the pictures on the way to a day somebody has ridden for. The days
// between are told as in the album (../album/words.ts); here are the first and the last.
import {counted,say,tr} from '../../../content/text'
import {places} from '../../../content/season-plan'
import {Ends} from '../../../content/ride-events'
import {people} from '../../../content/story/people'
import {read} from '../story'
import * as K from '../../career'
import {kinds} from '../../contest'
import {money} from '../../show'
import type {Leaf} from '../album/choose'
import {earnest,score,seasonOf} from '../memory'
import type {Memory,Spot} from '../facts'
import {dayOf} from '../album/words'
import {count,fate,type Way} from './rules'

export const dated=(at:number,day?:number)=>tr`${dayOf(at,day)}, season ${seasonOf(at)}`
const nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th'),spot=(s:Spot)=>s.n+(s.part?' ABC'[s.part]:'')
// One day as somebody tells it who was there: what happened and where, and then on whom. A
// page of the album has a figure there, which needs a second look, and here nobody has one.
export function told(m:Memory,d:Leaf):[big:string,small:string]{
 const c=d.result??d.round,q=d.result,r=d.round,city=d.place?places[d.place].city:'',name=d.h===undefined?'':m.horses[d.h]?.name??'',cls=c?say(kinds[c.cls])+(places[c.place].land?'':' '+K.metres(c.tall)):'',on=cls?tr`${cls} with ${name}`:name,pos=q?.pos?tr`${nth(q.pos)} of ${q.of}`:''
 const by=q?.with?.s!==undefined&&!q.with.f&&q.with.s?tr`${Math.abs(q.with.s).toFixed(2)} s`:'',plus=(...l:string[])=>l.filter(Boolean).join(', ')
 switch(d.key){
  case 'first':return [tr`First start, in ${city}`,plus(on,pos)]
  case 'cost':{const s=r!.rails![0];return [s.last?tr`The last rail fell in ${city}`:tr`One rail in the jump-off in ${city}`,plus(on,pos)]}
  case 'fell':return [r?.fell?tr`Fell off at ${spot(r.fell)} in ${city}`:tr`Fell off in ${city}`,on]
  case 'out':{const s=r?.stops?.at(-1);return [s?tr`Refused at ${spot(s)} in ${city}`:tr`Out in ${city}`,plus(on,r?.end===Ends.Retired?tr`retired`:tr`eliminated`)]}
  case 'hurt':return [d.weeks===1?tr`One week lame`:tr`${d.weeks??0} weeks lame`,name]
  case 'sold':return [tr`${name} sold`,d.trade?.price?money(d.trade.price):'']
  case 'left':return [tr`${name} went home`,tr`To the owner`]
  case 'retired':return [tr`${name}’s last day`,tr`Retired`]
  case 'team':return [q?.team?tr`${nth(q.team)} with the team in ${city}`:tr`In the team in ${city}`,on]
  case 'height':return [tr`First clear at ${K.metres(c!.tall)}`,plus(tr`${name} in ${city}`,pos)]
  case 'dublin':return [tr`Clear in ${city}`,on]
  case 'close':{const g=d.gap!,s=tr`${Math.abs(g.s).toFixed(2)} s`,who=people[g.who].name;return [g.s>0?tr`${s} ahead of ${who}`:tr`${s} behind ${who}`,plus(city,on)]}
 }
 if(q?.pos===1)return [tr`Won in ${city}`,plus(on,by&&tr`by ${by}`)]
 return [q?.pos?tr`${nth(q.pos)} in ${city}`:tr`${city}`,on]
}
// The very words the rider answered her with, whichever of them it was.
export function promised(m:Memory,w:Way):string{
 const s=w.said;if(!s||s.take===undefined||s.answer===undefined)return ''
 try{
  const line=read(m,{scene:s.scene,who:s.who,take:s.take,weight:0,found:{facts:[],...(s.h!==undefined?{h:s.h}:{})},moment:{where:'morning',at:s.at,seed:0,horses:[]}}).answers[s.answer]?.say??''
  return /[{}]/.test(line)?'':line
 }catch{return ''}
}
// The horse that was promised and did not do it: said as it was, and what became of it.
export function instead(m:Memory,w:Way):{h:number,at:number,big:string,small:string}|undefined{
 const f=fate(m,w);if(!f)return
 const name=m.horses[f.h].name,{gone,best}=f,high=best?tr`clear up to ${K.metres(best.tall)}`:''
 return {h:f.h,at:gone?.at??best?.at??w.from,big:tr`It wasn’t ${name} in the end`,small:!gone?high?tr`${name} went ${high}`:'':[gone.what==='sold'?tr`Sold`:gone.what==='retired'?tr`Retired`:tr`Back with the owner`,high].filter(Boolean).join(', ')}
}
export function heading(m:Memory,w:Way):string{
 const name=w.h===undefined?'':m.horses[w.h]?.name??''
 switch(w.k){
  case 'win':return w.id==='win'?tr`First win`:tr`Won in Aachen`
  case 'aachen':return tr`The big ring at Aachen`
  case 'own':return tr`${name}, clear at ${K.metres(w.round?.tall??150)}`
  case 'best':{const s=score(earnest(m,seasonOf(w.to)*52,w.to));return tr`${s.you}–${s.they} against ${people.halvard.name}`}
  case 'medal':return tr`A championship medal`
  case 'ten':return tr`The first ten in the world`
  case 'first':return tr`Number one in the world`
 }
}
// What it took. Nothing that did not happen is counted.
export function took(m:Memory,w:Way):string[]{
 const n=count(m,w),l=[counted(n.shows,'show','shows'),counted(n.rounds,'round','rounds'),n.rails?counted(n.rails,'rail','rails'):'',n.stops?counted(n.stops,'refusal','refusals'):'',n.falls?counted(n.falls,'fall','falls'):''].filter(Boolean)
 return [counted(n.weeks,'week','weeks'),l.join(', '),n.horses.length>4?tr`${n.horses.slice(0,3).join(', ')} and ${n.horses.length-3} more`:n.horses.join(', ')]
}
// One line in the list on the calendar.
export const listed=(m:Memory,w:Way)=>`${heading(m,w)}${w.place&&w.k!=='win'&&w.k!=='aachen'||w.id==='win'?', '+places[w.place!].city:''}, ${dated(w.to,(w.round??w.result)?.day)}`

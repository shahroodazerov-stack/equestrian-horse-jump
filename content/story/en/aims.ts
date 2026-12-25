// The three aims in English. Each names a horse, a place or a person.
import type {Aim} from '../../../web/career/aims'
import type {Memory} from '../../../web/career/facts'
import {ago,fence,inside,month,number,ordinal,place,seconds} from './words'
import {weekOf} from '../../../web/career/memory'
import {levels} from '../../season-plan'

const people={halvard:'Halvard',luana:'Luana',valentin:'Valentin'}
const metres=(cm:number)=>(cm/100).toFixed(2),up=(s:string)=>s[0].toUpperCase()+s.slice(1)
const over={water:'over the water',combination:'through the combination',oxer:'over the oxers',upright:'over the uprights',timber:'over the timber',brush:'over the brush',bank:'over the bank',ford:'through the water'}
export function aimsEn(m:Memory,a:Aim,now:number):string{
 const h='h' in a&&a.h!==undefined?m.horses[a.h]?.name??'':'',in_='place' in a&&a.place?inside(a.place):'',there='place' in a&&a.place?place(a.place):''
 switch(a.k){
  case 'over':return `${there}: ${h} clear ${over[a.kind]}.`
  case 'finish':return `${there}: leave the last fence up, with ${h}.`
  case 'back':return `${there}: get round with ${h}. Last time you did not finish.`
  case 'ahead':return `Beat ${people[a.who]} ${in_}.${a.s!==undefined?` Last time you were ${seconds(a.s)} behind.`:''}`
  case 'height':return `First clear round at ${metres(a.tall)} with ${h}, ${in_}.`
  case 'leave':return `${there}: no rails at the ${a.kind}s with ${h}.`
  case 'new':return `First start ${in_}, with ${h}.`
  case 'home':return `A week in the field for ${h}.`
  case 'start':return a.was?`${there} with ${h}. ${up(fence(a.was.spot))} came down ${a.was.place===a.place?'here':inside(a.was.place)} ${ago(a.was.at,now)}.`:a.row?`${h} has ${number(a.row)} clear rounds in a row. Next is ${there}.`:`Start ${in_} with ${h}.`
  case 'dublin':return a.tall?`${h} clear at ${metres(a.tall)} in Dublin by the end of August, or Philippa moves ${m.horses[a.h]?.sex?'him':'her'}.`:`${h} clear in Dublin by ${month(a.at)}, for Philippa.`
  case 'even':return `Out of the red by ${month(a.at)}. Philippa is waiting for it.`
  case 'licence':return `Three good rounds at 1.30 with ${h} for the international licence.`
  case 'level':return `${there} in ${month(a.at)} with ${h}, your first ${levels[a.level]} show.`
  case 'summer':return `${h} ready for ${metres(a.tall)} ${weekOf(now)>43?'next year':'before the winter'}.`
  case 'duel':return a.you===a.they?`Level with ${people[a.who]} this year, ${a.you}–${a.they}.`:a.you<a.they?`${people[a.who]} leads you ${a.they}–${a.you} this year.`:`You lead ${people[a.who]} ${a.you}–${a.they} this year.`
  case 'aachen':return `Aachen in July, the big ring.${a.left>0?` ${up(number(a.left))} ${a.left===1?'summer':'summers'} left.`:''}`
  case 'aachendone':return 'Aachen again, in July.'
  case 'own':return `${h}${a.years?`, ${number(a.years)} years old,`:''} clear at ${metres(a.tall)}.`
  case 'owndone':return `${h} has been clear at 1.50. Now the next one.`
  case 'bestdone':return `Beat Halvard again.${a.you+a.they?` This year it is ${a.you}–${a.they}.`:''}`
  case 'best':return `More wins than losses against Halvard in one year, three at least.${a.you+a.they?` It is ${a.you}–${a.they}.`:''}`
  case 'win':return a.done?'Win the Grand Prix in Aachen a second time.':`Win the Grand Prix in Aachen.${a.best?` Your best there is ${ordinal(a.best)}.`:''}`
  case 'medal':return `${a.done?'Another':'A'} championship medal with ${h}. ${a.best?`Your best is ${ordinal(a.best)}.`:`The next one is in ${place(a.place)}.`}`
  case 'rank':{const now_=a.rank?` Today you are ${a.rank===1?'first':ordinal(a.rank)}.`:'';return a.done?`${a.rank&&a.rank>a.to?'Back to':'Stay'} ${a.to===1?'number one':a.rank&&a.rank>10?'the first ten':'in the first ten'}, with ${h}.${now_}`:`${h} and you ${a.to===1?'at the top':'in the first ten'} of the world list.${now_}`}
  case 'opens':return `${there} in ${month(a.at)}, with ${h}.`
  case 'none':return h?`No show planned for ${h}.`:now?'No show planned. Ask Hanneke.':''
 }
}

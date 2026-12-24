// The three aims in English. Each names a horse, a place or a person.
import type {Aim} from '../../../web/career/aims'
import type {Memory} from '../../../web/career/facts'
import {ago,fence,inside,month,number,seconds} from './words'
import {levels} from '../../season-plan'

const people={halvard:'Halvard',luana:'Luana',valentin:'Valentin'}
const metres=(cm:number)=>(cm/100).toFixed(2)
const over={water:'over the water',combination:'through the combination',oxer:'over the oxers',upright:'over the uprights',timber:'over the timber',brush:'over the brush',bank:'over the bank',ford:'through the ford'}
export function aimsEn(m:Memory,a:Aim,now:number):string{
 const h='h' in a&&a.h!==undefined?m.horses[a.h]?.name??'':'',in_='place' in a&&a.place?inside(a.place):''
 switch(a.k){
  case 'over':return `Clear ${over[a.kind]} ${in_} with ${h}.`
  case 'finish':return `Ride ${h} to the finish ${in_}, and not to the last fence.`
  case 'back':return `See the finish ${in_} this time, with ${h}.`
  case 'ahead':return `${a.s!==undefined?seconds(a.s)[0].toUpperCase()+seconds(a.s).slice(1)+' faster than last time, and ':'Be '}${a.s!==undefined?`you are in front of ${people[a.who]}`:`in front of ${people[a.who]}`} ${in_}.`
  case 'height':return `The first clear round at ${metres(a.tall)} with ${h}, ${in_}.`
  case 'leave':return `${{combination:'Leave the combination',oxer:'Leave the oxers',upright:'Leave the uprights'}[a.kind as 'oxer']} standing ${in_}, with ${h}.`
  case 'new':return `${in_.replace(/^(in|at) /,'').replace(/^./,c=>c.toUpperCase())} for the first time, with ${h}.`
  case 'home':return `A week in the field for ${h}.`
  case 'start':{
   if(a.was){const f=a.was.spot.last?'the last fence':fence(a.was.spot).replace(/(, .*)$/,'$1,'),up=(s:string)=>s[0].toUpperCase()+s.slice(1);return a.was.place===a.place?`${up(in_)} ${f} fell ${ago(a.was.at,now)}. This time it stays up, with ${h}.`:`${up(f)} fell ${inside(a.was.place)}. ${up(in_)} everything stays up, with ${h}.`}
   return a.row?`${number(a.row)[0].toUpperCase()+number(a.row).slice(1)} clear rounds in a row with ${h}. The next one is ${in_}.`:`Home from ${in_.replace(/^(in|at) /,'')} with ${h}, and nothing for Tomek to write down but the hay.`
  }
  case 'dublin':if(a.tall)return `Clear at ${(a.tall/100).toFixed(2)} in Dublin with ${h}, by the end of August. There is another name in brackets.`;return `Clear in Dublin with ${h}, by ${month(a.at)}. Philippa has it in pencil.`
  case 'even':return `Out of the red by ${month(a.at)}. Philippa would like to see a nought.`
  case 'licence':return `Three good rounds at 1.30 with ${h}, and the gates abroad are open.`
  case 'level':return `With ${h} ${in_} in ${month(a.at)}, the first ${levels[a.level]} show.`
  case 'summer':return `${h} at ${metres(a.tall)} before the winter, without hurrying.`
  case 'duel':return `${a.you===a.they?`Settle it with ${people[a.who]}. It stands ${number(a.you)} all.`:a.you<a.they?`Catch ${people[a.who]}. It stands ${number(a.they)}–${number(a.you)}.`:`Stay in front of ${people[a.who]}. It stands ${number(a.you)}–${number(a.they)}${a.who==='luana'?', whatever she says':''}.`}`
  case 'aachen':return a.left>0?`The big ring at Aachen. ${a.left===1?'One summer':number(a.left)[0].toUpperCase()+number(a.left).slice(1)+' summers'} left on Hanneke’s calendar.`:'The big ring at Aachen. Hanneke has drawn the ring round July again.'
  case 'aachendone':return 'Aachen again. The first time was for looking.'
  case 'own':return `${h}${a.years?`, ${number(a.years)} years old,`:''} clear at ${metres(a.tall)}, and made by nobody but you.`
  case 'owndone':return `Another one, from the small fences up. ${h} is made.`
  case 'bestdone':return a.you+a.they?`In front of Halvard again. This year it stands ${number(a.you)}–${number(a.they)}, and he knows the number too.`:'In front of Halvard again. He has not forgotten the first year.'
  case 'best':return a.you+a.they?`Three times in front of Halvard in one year. So far ${number(a.you)}–${number(a.they)}.`:'Three times in front of Halvard Nesset in one year. He would have to see you first.'
  case 'none':if(h)return `No show in the calendar. Hanneke has put up a double behind the barn for ${h}.`;return now?'No plan yet. Hanneke has put the calendar on the table.':''
 }
}

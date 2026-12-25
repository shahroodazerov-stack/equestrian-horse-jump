// The class of a career as the two at the microphone know it: who has gone, what
// the board says, who you are and how your horse went last time.
import {nations} from '../../content/people'
import {stops} from '../../content/circuit'
import {places} from '../../content/season-plan'
import {nameOf,order,rankOf,sexes,teamOf,ticket,type Career} from '../career'
import {courseOf,type Kind} from '../contest'
import {landing} from './from-trail'
import {ending,shows} from '../career/last/when'
import type {Situation,Weather,Went} from './situation'

// What a round is. A class against the clock is settled at once, with a place for every
// clear round. Teams, phases and finals are worked out later.
const once:readonly Kind[]=['speed','clock','derby'],off:readonly Kind[]=['grandprix','jumpoff']
export function fromCareer(c:Career,weather?:Weather):Situation|undefined{
 const t=ticket(c),y=c.state,l=y?.visit?.live;if(!t||!y||!l)return
 const {show,cls,stage,horse}=t,wild=cls.kind==='ride'||cls.kind==='combined';if(cls.kind==='combined'&&!stage)return
 const kind=off.includes(cls.kind)?stage?'jumpoff':'first':wild||once.includes(cls.kind)?'only':'second'
 const at=places[show.place],stop=at.site===undefined?undefined:stops[at.site],list=order(y,cls,l,stage),pos=list.findIndex(q=>!q.id),season=y.visit!.season;if(pos<0)return
 const went=list.slice(0,pos).flatMap((q):Went[]=>{const r=q.r[stage];return r?[{name:nameOf(y,q.id),horse:q.h,nation:teamOf(y,q.id),faults:r[0],time:r[1],...(r[2]?{out:true}:{})}]:[]})
 // Results of yours at this show in this kind of class, and the last start of
 // the horse. Of a class with a jump-off only the first round is spoken of.
 const wins=y.log.filter(q=>q.p===show.place&&q.k===cls.kind&&q.n===1),last=y.log.filter(q=>q.o===horse.name).at(-1),rank=rankOf(c),mine=l.me[0]
 return {
  show:{...(at.land?landing(at.land):{venue:at.name,city:at.city}),country:nations[at.flag]?.country,nation:at.flag,level:show.level,indoor:at.indoor,sand:at.sand,light:stop?.scene==='crescent'?'night':'day',...(weather?{weather}:{})},
  class:{name:cls.name,kind:cls.kind,tall:cls.tall,stage:kind,purse:cls.purse,...(kind==='second'?{placed:false as const,part:stage+1}:{})},
  start:{pos:pos+1,of:list.length},went,
  // The career counts the rails of the whole field at once and not in order, so
  // nobody knows yet what had fallen before you came in. Nobody says it either.
  rider:{name:y.name,nation:y.team,country:nations[y.team]?.country,...(rank?{rank}:{}),wins:wins.length,champion:wins.some(q=>q.s===season-1),you:true,pronoun:'they'},
  horse:{name:horse.name,sex:sexes[horse.sex] as 'mare',age:horse.age,...(ending(c)?.id===horse.id?{farewell:shows(y,horse)+(y.log.some(q=>q.o===horse.name&&q.s===season&&q.w===y.week)?0:1)}:{}),...(last&&places[last.p]?{last:{city:places[last.p].city,faults:last.c?0:last.f,...(last.n?{place:last.n}:{out:true})}}:{})},
  ...(kind==='jumpoff'&&mine?{first:{time:mine[1],limit:courseOf(show,season,cls,0).limit}}:{})
 }
}

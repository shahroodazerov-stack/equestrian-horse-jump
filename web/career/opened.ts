// What a result opened, in one line: the licence, an invitation, the next stars, a height, a
// part of the way to one of them, or places in the world. Only the thing that weighs most is
// said. When nothing opened, the line says what is one result away. And the next meeting with
// somebody, for the last picture of a weekend. Nothing here is drawn.
//
//   settled(career)            a copy in which this week is over: the world list of Monday
//   stood(career)              how it stands, kept by the visit from the day of arrival
//   opened(career,was,on,o)    what came since then
//   meeting(on,show)           who is there, and how it stands between you
import {counted,tr} from '../../content/text'
import {calendar,dateOf,monthOf,places,showOf,type Show} from '../../content/season-plan'
import * as K from '../career'
import {classes} from '../contest'
import {doors,injured,newcomer,ranking,stamp} from '../rivals'
import {lastYear,onBoard} from './walls'

const nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
export type Stood=K.Stood
export const stood=K.stood
// The rest of the show passes without you in it, and everybody else rides their week.
export function settled(c:K.Career):K.Career{const on=structuredClone(c);if(on.state!.visit?.live)delete on.state!.visit.live;K.endWeek(on);return on}

export type Opened={text:string,
 // Something came of it. Else the text is what is missing.
 came:boolean}
const ordinary=(s:Show)=>!places[s.place].land&&!s.legs.some(l=>l.endsWith('Final')||l==='championship')
// The nearest show in time of these stars, this year or, late in it, the first of the next.
const nextOf=(c:K.Career,stars:number)=>calendar(c.season).find(s=>s.level===stars&&s.week>c.state!.week&&ordinary(s))??calendar(c.season+1).find(s=>s.level===stars&&ordinary(s))
const starsAt=(rank:number)=>rank?K.gates.reduce((n,g,i)=>i>1&&rank<=g?i:n,1):1
// Places in the world on Monday, and what they would be without these results.
export function rankWithout(on:K.Career,season:number,week:number,points?:number):number{
 const y=on.state!,at=stamp(season,week),mine=(p:number)=>Math.floor(p/10000)===at,one=points===undefined?-1:y.p.lastIndexOf(at*10000+Math.round(points*10)),p=y.p.filter((q,i)=>points===undefined?!mine(q):i!==one)
 return ranking(y.world,K.now(on),p).find(q=>!q.id&&q.points)?.place??0
}
export function opened(c:K.Career,was:Stood,on:K.Career,o:{rank?:number,invited?:readonly string[],horse?:number}={}):Opened|undefined{
 const y=c.state!,yes=(text:string):Opened=>({text,came:true}),lic=y.licence,rank=K.licensed(y)?K.rankOf(on):0,before=o.rank??was.r
 const at=(s:Show)=>tr`${places[s.place].city} in ${monthOf(s.week)}`
 if(lic>2&&was.l<3){const s=nextOf(c,1);return yes(s?tr`Licence 3 of 3, and ${places[s.place].city} in ${monthOf(s.week)} is open.`:tr`Licence 3 of 3.`)}
 const guest=y.invites.find(q=>!(o.invited??was.i??[]).includes(q.show)),call=guest&&showOf(c.season,guest.show);if(call)return yes(tr`Invited to ${at(call)}, ${call.level}*.`)
 const stars=starsAt(rank);if(rank&&stars>1&&stars>starsAt(before)){const s=nextOf(c,stars);if(s)return yes(tr`${places[s.place].city} in ${monthOf(s.week)} is open, ${nth(rank)} in the world.`)}
 const pairs=y.horses.flatMap(h=>{const w=was.h.find(q=>q[0]===h.id);return w?[{h,grade:w[1],good:w[2]}]:[]}),up=pairs.filter(q=>q.h.grade>q.grade).sort((a,b)=>b.h.grade-a.h.grade)[0]
 if(up){const open=calendar(c.season).some(s=>s.week>y.week&&s.level<=(K.licensed(y)?stars:0)&&ordinary(s)&&classes(s).some(k=>k.need===up.h.grade));return yes(open?tr`${K.metres(up.h.grade)} is open to ${up.h.name} now.`:tr`${up.h.name} is ready for ${K.metres(up.h.grade)}.`)}
 if(lic>was.l&&lic<3)return yes(tr`Licence ${lic} of 3.`)
 const climb=before-rank
 if(rank&&!before)return yes(tr`On the world list, ${nth(rank)}.`)
 if(rank&&climb>4)return yes(tr`${climb} places up in the world, ${nth(rank)}.`)
 const step=pairs.filter(q=>q.h.grade===q.grade&&q.h.good>q.good).sort((a,b)=>K.roundsFor(a.grade)-a.h.good-K.roundsFor(b.grade)+b.h.good)[0]
 if(step)return yes(tr`${step.h.name}: ${step.h.good} of ${K.roundsFor(step.grade)} good rounds for ${K.metres(step.grade+5)}.`)
 if(rank&&climb>0)return yes(tr`${counted(climb,'place')} up in the world, ${nth(rank)}.`)
 return missing(c,rank,o.horse)
}
// The nearest thing that is still shut, and what it takes. The horse that has just been ridden
// comes before the others.
function missing(c:K.Career,rank:number,ridden?:number):Opened|undefined{
 const y=c.state!,list:{text:string,z:number}[]=[]
 for(const h of y.horses)if(!h.lent&&h.grade<Math.min(h.scope,K.ripe(h.age))){const left=K.roundsFor(h.grade)-h.good;list.push({text:tr`${counted(left,'good round')} at ${K.metres(h.grade-10)} and ${h.name} is ready for ${K.metres(h.grade+5)}.`,z:left-(h.id===ridden?1.5:0)})}
 if(!K.licensed(y)&&y.horses.some(h=>h.grade>=130)){const left=3-y.licence;list.push({text:tr`${counted(left,'good round')} at 1.30 m to the licence.`,z:left-.5})}
 const stars=rank?[2,3,4,5].find(l=>rank>K.gates[l]):undefined;if(stars)list.push({text:tr`${counted(rank-K.gates[stars],'place')} to the ${stars}* shows.`,z:(rank-K.gates[stars])/8})
 const best=list.sort((a,b)=>a.z-b.z)[0];return best&&{text:best.text,came:false}
}

// --- The next meeting ------------------------------------------------------------------
// `day` is the one on which the first class is, 0 for Wednesday, `date` that day in the
// month. `score` is one sentence with one name in it, or nothing if nobody is known there.
export type Meeting={day:number,date:number,month:number,score:string}
export function meeting(on:K.Career,s:Show):Meeting{
 const y=on.state!,day=Math.min(...classes(s).map(k=>k.day)),{day:date,month}=dateOf(s.week,day+2),f=y.foe,q=f&&y.world.riders.find(p=>p.id===f.id),at=stamp(on.season,s.week)
 // The same doors that are asked when the start list is made.
 const comes=q&&!newcomer(q,at)&&!injured(q,at)&&!places[s.place].land&&!s.legs.some(l=>l.startsWith('nations')||l==='championship')&&(K.ranks(on).find(r=>r.id===q.id)?.place??400)<=doors[s.level]
 const out=(score:string):Meeting=>({day,date,month,score})
 if(q&&comes){
  const [you,they]=y.duels[q.id]??[0,0],name=q.cast?q.n.split(' ')[0]:q.n
  if(you+they)return out(you===they?tr`${you} all with ${name}.`:they>you?tr`${name} leads ${they} to ${you}.`:tr`You lead ${name} ${you} to ${they}.`)
  return out(tr`${name} rides there too.`)
 }
 const big=classes(s).find(onBoard),w=big&&lastYear(on,s,big);return out(w?tr`${w.n} won here last year.`:'')
}

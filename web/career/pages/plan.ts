// The plan of the year on one page: five chapters, the shows in them, the rests
// between, and what a change would cost. The trainer proposes it. Every line of
// it can be swapped or left out, and every rest can become a show.
import {counted,say,tr} from '../../../content/text'
import {calendar,dates,places,series,showOf,type Show} from '../../../content/season-plan'
import {aimText,because,chapterAt,chapters} from '../../../content/season-shape'
import {tongue} from '../../../content/season-weekend'
import * as K from '../../career'
import {classes} from '../../contest'
import {money} from '../../show'
import {btn} from '../../ui'
import type {Memory} from '../facts'
import {add,drop,price,rests,swap,type Cost,type Plan} from '../plan'
import {prospect} from '../prospect'
import {prospectLines} from './goals'
import {level,namesOf,truly} from '../week'

export type Open={k:'stop',show:string}|{k:'gap',from:number,to:number}|undefined
export type Draw={flag:(place:string)=>string,photo:(place:string)=>string,result:(week:number,place:string)=>string,
 // What you ride for and what others want of the year.
 more?:string}
const city=(id:string,season:number)=>places[showOf(season,id)!.place].city

// What a change costs, the most important first, two lines at most.
export function costText(c:K.Career,q:Cost):string[]{
 const out:string[]=[],horse=(id:number)=>c.state!.horses.find(h=>h.id===id)?.name??''
 if(q.broke)out.push(tr`You promised ${city(q.broke,c.season)}.`)
 if(q.shut)out.push(tr`Closed today: ${q.shut.why}.`)
 if(q.tired)out.push(tr`${horse(q.tired.h)} would start at ${Math.round(q.tired.fresh)} per cent in ${city(q.tired.show,c.season)}.`)
 if(q.tour)out.push(tr`${counted(q.tour.have,'result')} for the ${series[q.tour.tour].name} instead of ${q.tour.had}.`)
 if(q.water)out.push(tr`The water in ${city(q.water.show,c.season)} then comes at ${K.metres(q.water.high)} without practice.`)
 const sum=Math.round(q.money/100)*100;if(sum)out.push(sum<0?tr`About ${money(-sum)} less at the end of the year.`:tr`About ${money(sum)} more at the end of the year.`)
 return out.slice(0,3)
}
// Shows that could stand there: open to you, not next to another one of the plan.
function free(c:K.Career,p:Plan,from:number,to:number,instead?:string):Show[]{
 const y=c.state!,others=p.stops.filter(q=>q.show!==instead&&q.week>=y.week),near=(w:number)=>others.some(q=>Math.abs(q.week-w)<2)
 const top=Math.max(...y.horses.map(h=>h.grade)),z=(s:Show)=>s.level*2-K.trip(c,s,1).km/1400-(places[s.place].land?3:0)
 return calendar(c.season).filter(s=>s.week>=Math.max(y.week,from)&&s.week<=to&&s.id!==instead&&!near(s.week)&&K.admission(c,s).open&&classes(s).some(k=>k.need<=top)).sort((a,b)=>z(b)-z(a)).filter((s,i,l)=>l.findIndex(q=>q.place===s.place)===i).slice(0,6)
}
const option=(c:K.Career,s:Show,cost:string[],act:string,name:string,d:Draw)=>`<li><div><b>${d.flag(s.place)}${places[s.place].city}</b><small>${tr`Week ${s.week}`} · ${level(s)}</small>${cost.map(t=>`<p>${t}</p>`).join('')}</div>${btn(act,name,'secondary')}</li>`

export function planPage(c:K.Career,m:Memory,p:Plan,open:Open,d:Draw):string{
 const y=c.state!,l=tongue(),names=namesOf(c,m),off=rests(p),now=chapterAt(y.week),at=p.stops.find(q=>open?.k==='stop'&&q.show===open.show)
 const been=new Map(y.log.filter(q=>q.s===c.season).map(q=>[q.w,q.p])),gap=(from:number,to:number)=>`<tr class="weekoff to" data-act="c-gap${from*100+to}" tabindex="0" role="button"${open?.k==='gap'&&open.from===from?' aria-selected="true"':''}><td></td><td colspan="2">${tr`${counted(to-from+1,'week')} at home`}</td></tr>`
 // What was said about one show is not said about the next one again.
 const told=new Set<string>(),whyOf=(q:Plan['stops'][number])=>{const t=truly(c,p,q).map(w=>because(w,names,l)).find(t=>!told.has(t))??'';told.add(t);return t}
 const list=chapters.map(ch=>{
  const stops=p.stops.filter(q=>q.week>=ch.from&&q.week<=ch.to&&q.week>=y.week),done=[...been].filter(([w])=>w>=ch.from&&w<=ch.to&&!stops.some(q=>q.week===w)),aim=p.aims.find(a=>a.chapter===ch.id)
  if(!stops.length&&!done.length&&ch.to<y.week)return ''
  return `<tbody class="${ch.id===now.id?'now':ch.to<y.week?'past':''}"><tr class="chapter"><th colspan="3"><b>${ch.name[l]}</b>${aim&&ch.to>=y.week?`<small>${aimText(aim,names,l)}</small>`:''}</th></tr>
  ${done.map(([w,place])=>`<tr class="done"><td>${w}</td><td>${d.flag(place)}${places[place].city}</td><td>${d.result(w,place)}</td></tr>`).join('')}
  ${stops.map(q=>{const s=showOf(c.season,q.show)!,r=off.find(r=>r.before===q.show&&r.to>=y.week);return `${r?gap(Math.max(r.from,y.week),r.to):''}<tr class="to" data-act="c-stop${q.show}" tabindex="0" role="button"${at===q?' aria-selected="true"':''}><td>${q.week}</td><td>${d.flag(s.place)}<b>${places[s.place].city}</b><small>${level(s)}</small></td><td>${whyOf(q)||(q.mine?tr`Your own choice.`:'')}</td></tr>`}).join('')}</tbody>`}).join('')
 let side=''
 if(at){
  const s=showOf(c.season,at.show)!,t=K.trip(c,s,Math.max(1,at.h.length)),less=costText(c,price(c,p,drop(p,at.show))).slice(0,2),lead=[...y.horses].filter(h=>at.h.includes(h.id)).sort((a,b)=>b.grade-a.grade)[0],big=lead&&classes(s).filter(k=>K.fits(lead,k)&&!K.classOpen(c,s,k)).sort((a,b)=>b.points-a.points||b.tall-a.tall)[0],alt=free(c,p,at.week-1,at.week+1,at.show)
  side=`<img class="venue" alt="" src="./venues/${d.photo(s.place)}.webp"><h3>${places[s.place].city}</h3><p>${tr`Week ${at.week}, ${dates(at.week)}. ${level(s)}. ${at.h.map(names.horse).filter(Boolean).join(', ')}.`}</p>
  ${truly(c,p,at).map((w,i)=>`<p class="${i?'':'says'}">${because(w,names,l)}</p>`).join('')}${big?prospectLines(prospect(c,s,big,lead),say(big.name)+', '+K.metres(big.tall)):''}<p class="muted">${t.km<30?tr`At home.`:t.cost?tr`Getting there costs ${money(t.cost)}.`:tr`The way there is paid.`}</p>
  <div class="inline">${btn('c-show'+s.id,tr`Look at the show`,'secondary')}${btn('c-unplan'+s.id,tr`Leave it out`,'link')}</div>${less.length?`<p class="muted">${tr`Without it: ${less.join(' ')}`}</p>`:''}
  ${alt.length?`<span class="tag">${tr`Instead`}</span><ul class="steps insteads">${alt.slice(0,5).map(q=>option(c,q,costText(c,price(c,p,swap(c,p,at.show,q.id))),'c-swap'+q.id,tr`Swap`,d)).join('')}</ul>`:''}`
 }else if(open?.k==='gap'){
  const alt=free(c,p,open.from,open.to)
  side=`<h3>${tr`${counted(open.to-open.from+1,'week')} at home`}</h3><p>${tr`Weeks ${open.from} to ${open.to}. Horses get fresh again only here.`}</p>${alt.length?`<span class="tag">${tr`One more show`}</span><ul class="steps insteads">${alt.map(q=>option(c,q,costText(c,price(c,p,add(c,p,q.id))),'c-plan'+q.id,tr`Add`,d)).join('')}</ul>`:`<p>${tr`No show fits in here without taking the rest from another one.`}</p>`}`
 }else side=`<h3>${now.name[l]}</h3><p class="says">${now.about[l]}</p><p>${tr`Hanneke’s plan. Choose a show to change it, or weeks at home to add one.`}</p>${d.more??''}`
 return `<div class="duo yearplan"><section><table class="stopsofyear">${list}</table></section><section>${side}</section></div>`
}

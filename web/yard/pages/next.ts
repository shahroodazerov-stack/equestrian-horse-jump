// The next thing that will happen to a horse, with the number of days or weeks
// until then. There may be several, and only the nearest is said.
import {tr} from '../../../content/text'
import {foalIn,scanIn,showIn} from '../../../content/yard/board'
import {places,showOf} from '../../../content/season-plan'
import {fits,metres,type Career} from '../../career'
import {classes} from '../../contest'
import type {Kept} from '../record'
import {now,shelfOf} from '../shelf'
import {coming} from '../board'
import {rideFrom,rode} from '../homeride'
import {tallOf} from '../hole'
import {moment} from '../life'
import {lifeOf} from '../record'
import {atHome} from '../../../content/yard/hole'

type Next={days:number,text:string}
// The first class of the next show it is planned for, and the highest that is
// open to it. A page of the yard is always a Monday, and day 0 of a show a Wednesday.
export function showNext(c:Career|undefined,h:Kept):Next|undefined{
 const q=c?.state&&coming(c,h as never),y=c?.state;if(!c||!y||!q)return
 const stop=y.plan?.stops.filter(s=>s.week>=y.week&&s.h.includes(h.id)).sort((a,b)=>a.week-b.week)[0],s=stop&&showOf(c.season,stop.show);if(!s)return
 const open=classes(s).filter(k=>k.kind!=='ride'&&k.kind!=='combined'&&fits(h,k)),day=open[0]?.day??0,tall=Math.max(0,...open.map(k=>k.tall)),days=q.weeks*7+2+day
 return {days,text:showIn(places[s.place]?.city??q.city,days,tall?metres(tall):'')}
}
export function nextLine(c:Career|undefined,h:Kept):string{
 if(!c?.state)return ''
 const all=[showNext(c,h)],due=shelfOf(c.state).due.find(d=>d.mare===h.id)
 if(due){const left=48-(now(c)-due.c.at),scan=Math.max(1,3-(now(c)-due.c.at));all.push(due.seen?{days:left*7,text:foalIn(left)}:{days:scan*7,text:scanIn(scan)})}
 const text=all.filter(q=>!!q).sort((a,b)=>a.days-b.days)[0]?.text??'',at=moment(c.season,c.state.week),l=lifeOf(c.state,h as never,at),tall=tallOf(l)
 // Too tired to be ridden: the row has no RIDE then, and this is why.
 const fresh=(h as {fresh?:number}).fresh;if(fresh!==undefined&&fresh<rideFrom)return [tr`Freshness ${Math.round(fresh)}%`,text].filter(Boolean).join('. ')
 // How high it went at home stands there until it was ridden this week.
 return tall&&!rode(l,at)?[text,atHome(tall[0])].filter(Boolean).join('. '):text
}

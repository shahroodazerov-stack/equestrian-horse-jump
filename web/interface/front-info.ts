// What stands around the list of the main menu: who one is, at the upper right; where it goes on
// next, with its photograph, below the list; and the horse at the door, with what he has done, at
// the lower right. Each line is a fact out of the save, or it is not there.
import {tr,say,spelt} from '../../content/text'
import {coat} from '../../content/coats'
import {dayOf,today} from '../../content/today'
import {dateOf,places as grounds,showOf} from '../../content/season-plan'
import {stops} from '../../content/circuit'
import {classes} from '../contest'
import * as K from '../career'
import {weekOf} from '../career/memory'
import {lately} from '../career/notebook'
import {horseNamed} from '../../content/horses'
import {nextOf} from '../career/evening'
import {entrant,teamFlag} from '../app/format'
import {app} from '../app/state'
import {money,thousands} from '../show'
import {atDoor} from './barn-front'
import {dressed} from '../yard/pages/stalls'
import {horseAt} from './pictures'
import {rider} from './names'
import {todayLine} from './today-page'

const months=[tr`Jan`,tr`Feb`,tr`Mar`,tr`Apr`,tr`May`,tr`Jun`,tr`Jul`,tr`Aug`,tr`Sep`,tr`Oct`,tr`Nov`,tr`Dec`]
const mine=()=>app.disk.career?.state?app.disk.career:undefined
// Flag, name, and in a career the place in the world and the money.
export function whoHtml(){
 const c=mine(),p=c?{name:c.state!.name,team:c.state!.team}:entrant(),rank=c?K.placeOf(c):0
 return `<p class="pair">${teamFlag(p.team)}<b>${rider(p.name)}</b>${rank?`<span>${tr`World`} <b>${rank}</b></span>`:''}${c?`<span>${money(c.cash)}</span>`:''}</p>`
}
type Next={act:string,when:string,place:string,what:string,prize?:string,pic:string}
function next():Next|undefined{
 const c=mine()
 if(!c){const d=today(dayOf()),q=todayLine(true);return {act:'today',when:tr`Today`,place:spelt(stops[d.site].city),what:q.name+', '+(d.tall/100).toFixed(2)+' m',pic:String(d.site)}}
 const y=c.state!,t=K.ticket(c),show=K.visiting(c)
 if(show){const at=grounds[show.place],big=t?.cls??[...classes(show)].sort((a,b)=>b.purse-a.purse)[0];return {act:'career',when:tr`Now`,place:at.city,what:big?.name??'',...(big?.purse?{prize:money(big.purse)}:{}),pic:picOf(at)}}
 const n=y.memory&&nextOf(c,y.memory,y.week-1);if(!n)return
 const at=grounds[n.place],s=showOf(c.season,n.show),k=s&&classes(s).filter(q=>q.kind===n.cls&&q.tall===n.tall)[0],weeks=n.week-y.week
 return {act:'career',when:weeks<=0?tr`This week`:weeks===1?tr`Next week`:tr`In ${weeks} weeks`,place:at.city,what:k?.name??'',...(k?.purse?{prize:money(k.purse)}:{}),pic:picOf(at)}
}
const picOf=(at:{site?:number,land?:string})=>at.land?'land-'+at.land:String(at.site)
export function nextHtml(){
 const c=mine(),n=next();if(!n)return ''
 const own=c&&K.official(c).find(q=>!q.id)?.points
 return `<div class="soon">${c?`<p><b>${tr`Season ${c.season}`}</b><span>${tr`Week ${c.state!.week}`}</span>${own?`<span><b>${thousands(own)}</b> ${tr`points`}</span>`:''}</p>`:''}
 <button data-act="${n.act}" class="card"><img alt="" src="./venues/${n.pic}-small.webp" style="object-position:${100*horseAt(n.pic)}% 50%"><span><i>${n.when}</i><b>${n.place}</b><small>${n.what}</small>${n.prize?`<small>${n.prize}</small>`:''}</span></button></div>`
}
// Why one cares about this one: what Tomek wrote about him last, and before there is a career what a
// rider says who knows him.
function wrote(h?:K.Horse,name=''){
 const m=mine()?.state?.memory,p=h&&m&&lately(m,h.id)
 if(p){const d=dateOf(weekOf(p.at),6),x=p.line;return `<p class="wrote">${plain(typeof x==='string'?x:x.see)}<small>Tomek, ${tr`${d.day} ${months[d.month]}`}</small></p>`}
 const says=h?undefined:horseNamed(name)?.says;return says?`<p class="wrote">${say(says)}</p>`:''
}
const plain=(t:string)=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;')
// The horse at the door.
export function horseHtml(){
 const c=mine(),s=atDoor(),h=c?.state?.horses.find(q=>q.id===s.horse.id),form=(h?.form??'').split(' ').filter(Boolean).slice(-5)
 const skin=say(coat(dressed(s.horse).coat).label),facts=[h?tr`${skin}, ${say(K.sexes[h.sex])}, ${h.age}`:skin,h?`${tr`Fitness`} <b>${Math.round(h.fit)}</b>`:'',form.length?`${tr`Last rounds`} <span class="form">${form.map(q=>`<i${q==='0'?' class="clear"':''}>${q}</i>`).join('')}</span>`:'']
 return `<div class="his"><h2>${s.horse.name}</h2><p>${facts.filter(Boolean).map(t=>`<span>${t}</span>`).join('')}</p>${wrote(h,s.horse.name)}</div>`
}

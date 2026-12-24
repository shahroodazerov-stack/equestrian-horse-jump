// The prints on Monday and the pictures of a horse, as pages. Rules and money are here, the
// pages that show them stay where they are.
import {tr,say} from '../../../content/text'
import {dates,places} from '../../../content/season-plan'
import {days} from '../../contest'
import * as K from '../../career'
import {btn} from '../../ui'
import {money} from '../../show'
import {weekend} from '../monday'
import {results} from '../memory'
import type {Memory} from '../facts'
import {value} from './moments'
import {caption} from './words'
import {all,drop,keep,prints,urlOf,type Print} from './store'
import './photos.css'

// What one costs, by the stars of the show. The photographers of the big ones ask more.
export const price=(level:number)=>[25,30,35,40,50,60][level]??60
const ordinal=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
// How the class ended for him, once it is over.
const placed=(m:Memory,p:Print)=>results(m,{h:p.h,from:p.at,to:p.at}).filter(r=>r.cls===p.cls&&r.tall===p.tall).at(-1)
// Up to three from the show of the weekend, the best first, and no fence or kind twice if
// there is something else. Those of older shows that nobody bought are thrown away.
export function offered(c:K.Career,m:Memory):Print[]{
 const at=weekend(c),mine=all(c).filter(p=>!p.kept)
 if(!c.state?.visit)drop(mine.filter(p=>p.at!==at).map(p=>p.id))
 if(at===undefined||all(c).some(p=>p.kept&&p.at===at))return []
 const rest=mine.filter(p=>p.at===at&&urlOf(p)).map(p=>{const r=placed(m,p);return {p,n:value(p.shot,r?.pos,r?.of)}}).sort((a,b)=>b.n-a.n||a.p.made-b.p.made),out:Print[]=[]
 while(out.length<3&&rest.length){
  const like=(p:Print)=>out.filter(q=>q.shot.kind===p.shot.kind||q.cls===p.cls&&q.tall===p.tall&&q.stage===p.stage&&q.shot.gate===p.shot.gate).length
  rest.sort((a,b)=>like(a.p)-like(b.p)||b.n-a.n);out.push(rest.shift()!.p)
 }
 return out.sort((a,b)=>a.day-b.day||a.stage-b.stage||a.shot.tick-b.shot.tick)
}
// One is kept and paid, the others go. False where there is no money for it.
export function buy(c:K.Career,m:Memory,id:string):boolean{
 const p=offered(c,m).find(p=>p.id===id),n=p&&price(p.level);if(!p||!n||c.cash<n)return false
 const r=placed(m,p);c.cash-=n
 keep(p.id,{kept:n,...(r?.pos?{pos:r.pos,among:r.of}:{})});drop(all(c).filter(q=>!q.kept).map(q=>q.id));return true
}
const sheet=(p:Print,cls='')=>`<span class="print${cls}"><img alt="${caption(p.shot)}" src="${urlOf(p)}" width="960" height="640"><i>${p.nr}</i></span>`
export function monday(c:K.Career,m:Memory):string{
 const list=offered(c,m);if(!list.length)return ''
 const n=price(list[0].level),can=c.cash>=n
 return `<div class="prints"><span class="tag">${tr`Pictures, ${places[list[0].place].city}`}</span><div class="lot n${list.length}">${list.map(p=>can?`<button data-act="c-print${p.id}" aria-label="${tr`${caption(p.shot)}. Keep for ${money(n)}`}">${sheet(p)}<span class="says">${caption(p.shot)}</span><b>${tr`Keep, ${money(n)}`}</b></button>`:`<div>${sheet(p)}<span class="says">${caption(p.shot)}</span></div>`).join('')}</div></div>`
}
const classOf=(p:Print)=>`${say(p.name)}${p.tall?' '+K.metres(p.tall):''}`
// Every picture of one horse in the order of time. The last one is the large one, and a
// press on another puts it there.
export function album(c:K.Career,horse:number,open?:string):string{
 const list=prints(c,horse);if(!list.length)return `<p>${tr`No pictures yet.`}</p>`
 const at=list.find(p=>p.id===open)??list.at(-1)!
 return `<div class="album"><figure>${sheet(at)}<figcaption><b>${places[at.place].city}</b><span>${dates(at.week)}, ${tr`season ${at.season}`}</span><span>${classOf(at)}, ${say(days[at.day])}</span>${at.pos?`<span>${tr`${ordinal(at.pos)} of ${at.among??0}`}</span>`:''}<span>${caption(at.shot)}</span></figcaption></figure>
 <div class="strip" role="group" aria-label="${tr`Pictures`}">${list.map(p=>`<button data-act="c-albumat-${p.id}" aria-pressed="${p===at}">${sheet(p)}<small><b>${places[p.place].city}</b> ${tr`season ${p.season}, week ${p.week}`}</small></button>`).join('')}</div></div>`
}
// The horses that have pictures, those that were sold as well: whoever bought the picture
// keeps it.
export const sitters=(c:K.Career)=>[...new Map(prints(c).map(p=>[p.h,p.horse]))]
export const toPictures=(c:K.Career,horse:number)=>{const n=prints(c,horse).length;return n?btn('c-album'+horse,tr`Pictures, ${n}`,'secondary'):''}

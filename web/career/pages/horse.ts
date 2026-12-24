// A horse on its own page: what it is good at, what it has done with you, and
// the book that Tomek keeps about it. Nobody else writes in that book, and it
// opens where he wrote last.
import {tr} from '../../../content/text'
import {dateOf} from '../../../content/season-plan'
import {tongue} from '../../../content/season-weekend'
import {horseKeys,ratingAbout,ratingName,riderKeys,type HorseKey,type RiderKey} from '../../../content/season-ratings'
import type {Memory} from '../facts'
import {seasonOf,weekOf} from '../memory'
import {cover,pages} from '../notebook'

const months=[tr`Jan`,tr`Feb`,tr`Mar`,tr`Apr`,tr`May`,tr`Jun`,tr`Jul`,tr`Aug`,tr`Sep`,tr`Oct`,tr`Nov`,tr`Dec`]
const clean=(s:string)=>s.replace(/[<>&]/g,'')
// Numbers from 0 to 99, each with what it does on the course. `was` leaves the
// mark where the number stood before the last show.
export function rated<K extends RiderKey|HorseKey>(r:Record<K,number>&{all:number},keys:readonly K[],was?:{key:K,from:number}):string{
 const l=tongue()
 return `<div class="rated"><p class="overall"><b>${r.all}</b><span>${tr`Overall`}</span></p><dl>${keys.map(k=>`<div${was?.key===k?' class="moved"':''}><dt>${ratingName[k][l]}<small>${ratingAbout[k][l]}</small></dt><dd><b>${r[k]}</b><span class="gauge" style="--v:${r[k]}%">${was?.key===k?`<i style="left:${was.from}%"></i>`:''}</span></dd></div>`).join('')}</dl></div>`
}
export {horseKeys,riderKeys}

// One year of the book is one page. The years stand at its edge like tabs.
export function book(m:Memory,h:number,seed:number,leaf?:number):string{
 const l=tongue(),all=pages(m,h,l),name=cover(m,h,seed,l),years=[...new Set(all.map(p=>seasonOf(p.at)))],now=years.includes(leaf!)?leaf!:years.at(-1)
 const list=all.filter(p=>seasonOf(p.at)===now)
 return `<section class="book"><header><h3>${clean(name.name)}</h3><p>${name.means?`${clean(name.means)} `:''}${tr`Tomek’s book`}</p>${years.length>1?`<nav aria-label="${tr`Years`}">${years.map(y=>`<button data-act="c-leaf${y}" aria-pressed="${y===now}">${tr`Season ${y}`}</button>`).join('')}</nav>`:''}</header>
 ${list.length?`<ol>${list.map(p=>{const d=dateOf(weekOf(p.at),6),x=p.line;return `<li${p.star?' class="again"':''}><span>${tr`${d.day} ${months[d.month]}`}</span>${typeof x==='string'?`<p>${clean(x)}</p>`:`<p class="drawn">${clean(x.see)}</p>`}</li>`}).join('')}</ol>`:`<p class="blank">${tr`Nothing yet. He writes when there is something to write.`}</p>`}</section>`
}

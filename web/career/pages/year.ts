// The year in winter: a headline and a list of dates. Where its best day was,
// that is the picture beside it.
import {say,tr} from '../../../content/text'
import {places} from '../../../content/season-plan'
import {tongue} from '../../../content/season-weekend'
import {faces,people} from '../../../content/story/people'
import type {Memory} from '../facts'
import {year} from '../notebook'

const clean=(s:string)=>s.replace(/[<>&]/g,'')
export function yearStory(m:Memory,season:number,photo:(place:string)=>string):string{
 const q=year(m,season,tongue());if(!q)return ''
 const who=q.about.who,face=who&&faces[who]?.[0],place=q.about.place,where=place?places[place]:undefined
 const pic=face?`<figure><img alt="" src="./people/${who}-${face}.webp"><figcaption>${people[who!].name}</figcaption></figure>`:where?`<figure class="wide"><img alt="" src="./venues/${photo(place!)}.webp"><figcaption>${where.city}</figcaption></figure>`:''
 return `<article class="yearstory${pic?'':' bare'}">${pic}<div><h3>${clean(q.head)}</h3>${q.lines.map(l=>`<p>${clean(l.line)}</p>`).join('')}</div></article>`
}

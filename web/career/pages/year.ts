// The year in winter, told on one thread: a headline, and eight or nine
// sentences that belong together. Where a year was about somebody or somewhere,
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
 // Three sentences are a paragraph. One long block is not read.
 const parts:string[][]=[];q.lines.forEach((l,i)=>{if(i%3===0&&(q.lines.length-i>1||!i))parts.push([]);parts.at(-1)!.push(clean(l.line))})
 return `<article class="yearstory${pic?'':' bare'}">${pic}<div><h3>${clean(q.head)}</h3>${parts.map(p=>`<p>${p.join(' ')}</p>`).join('')}</div></article>`
}

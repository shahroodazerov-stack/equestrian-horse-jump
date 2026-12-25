// The year in winter: a headline and what happened, and where its best day was.
import {tongue} from '../../../content/season-weekend'
import type {Memory} from '../facts'
import {year} from '../notebook'

const clean=(s:string)=>s.replace(/[<>&]/g,'')
export function yearStory(m:Memory,season:number){
 const q=year(m,season,tongue());if(!q)return
 return {head:clean(q.head),lines:q.lines.map(l=>clean(l.line)),place:q.about.place}
}

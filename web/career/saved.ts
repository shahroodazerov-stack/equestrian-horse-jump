// The memory and the plan of a career as they come out of a save. What can't
// be read is left out: a career without its memory still rides on, and starts
// to remember again. Imports nothing of the rules, so web/career.ts can use it.
import {places,showOf} from '../../content/season-plan'
import {riders,type Memory} from './facts'
import type {Plan} from './plan'

type Any=Record<string,unknown>
const thing=(x:unknown):x is Any=>!!x&&typeof x==='object'&&!Array.isArray(x)
const kinds=['round','result','theirs','home','trade','raised','door','money','body','care','vow','kept','broke','said','year','warm','found','off','wish','drill','odd','ring','habit']
// Text in a save ends up on a page. Nothing that could be markup comes in.
const plain=(x:unknown,deep=0):boolean=>typeof x==='string'?x.length<=80&&!/[<>&"\0]/.test(x):typeof x==='number'?Number.isFinite(x):typeof x==='boolean'||x===undefined||deep<5&&!!x&&typeof x==='object'&&Object.entries(x).every(([k,v])=>k.length<30&&plain(v,deep+1))
export function checkedMemory(m:unknown):Memory|undefined{
 if(!thing(m)||m.v!==1||!thing(m.ids)||!thing(m.horses)||!Array.isArray(m.facts)||!Number.isInteger(m.next))return
 if(!riders.every(r=>{const id=(m.ids as Any)[r];return id===undefined||Number.isInteger(id)&&(id as number)>0}))return
 if(!Object.values(m.horses).every(h=>thing(h)&&typeof h.name==='string'&&plain(h)))return
 // One fact that a later version wrote differently does not cost the others.
 const facts=m.facts.filter(f=>thing(f)&&kinds.includes(f.k as string)&&Number.isInteger(f.at)&&plain(f)&&(f.place===undefined||!!places[f.place as string]))
 return {...m,facts} as unknown as Memory
}
// A show that has moved to another week, or is gone, leaves the plan.
export function checkedPlan(p:unknown,season:number):Plan|undefined{
 if(!thing(p)||p.v!==1||p.season!==season||!Number.isInteger(p.made)||!Array.isArray(p.stops)||!Array.isArray(p.aims)||!plain(p.aims))return
 const stops=p.stops.filter(q=>thing(q)&&typeof q.show==='string'&&showOf(season,q.show)?.week===q.week&&Array.isArray(q.h)&&q.h.every(Number.isInteger)&&Array.isArray(q.why)&&plain(q.why)&&(q.or===undefined||typeof q.or==='string'&&!!showOf(season,q.or)))
 return {...p,stops} as unknown as Plan
}

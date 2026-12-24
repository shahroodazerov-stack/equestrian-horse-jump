// What is at stake this season: the one thing that runs through it, and what
// those who pay for it want. Two wishes can stand against each other. Then they
// stand next to each other here, so nobody finds out in autumn.
import {tr} from '../../../content/text'
import type {Career} from '../../career'
import type {Memory} from '../facts'
import {wishes} from '../wishes'
import {owed} from '../owners'

export type Thread={title:string,stands:string,line:string}
export type Wish={id:string,who:string,wants:string,stands:string,reward:string,clash:string|null}
export type Stakes={thread:Thread|null,wishes:readonly Wish[]}
// The story and the season hand in what they have. A wish that nobody can fulfil
// any more is not worth a line. The thread of the season stays off the page until
// its words are plain: `thread(m,c.season,tongue())` of ../spine.ts goes here.
export const atStake=(c:Career,_m:Memory):Stakes=>({thread:null,wishes:[...owed(c),...wishes(c).filter(q=>q.state!=='void').map(q=>({...q,who:q.name}))]})

const clean=(s:string)=>s.replace(/[<>&]/g,'')
export const threadLine=(t:Thread|null)=>t?`<div class="thread"><h4>${clean(t.title)}<small>${clean(t.stands)}</small></h4><p class="says">${clean(t.line)}</p></div>`:''

const row=(w:Wish)=>`<div><dt>${clean(w.who)}</dt><dd>${clean(w.wants)}<small>${[w.stands,w.reward].filter(Boolean).map(clean).join(' · ')}</small></dd></div>`
// Each wish once. One that has an opposite takes it along.
export function wishList(all:readonly Wish[]):string{
 const seen=new Set<string>(),rows=all.flatMap(w=>{
  if(seen.has(w.id))return []
  const other=all.find(q=>q.id===w.clash&&!seen.has(q.id));seen.add(w.id);if(other)seen.add(other.id)
  return [other?`<div class="either" role="group" aria-label="${tr`Only one of the two`}">${row(w)}<i>${tr`or`}</i>${row(other)}</div>`:row(w)]
 })
 return rows.length?`<dl class="ridefor wishes">${rows.join('')}</dl>`:''
}

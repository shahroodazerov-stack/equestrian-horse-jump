// Which letter it is, without the page. All of it follows from the horse that
// was sold: who has it, what they saw, and how it went on. The save keeps that
// a letter came, never a word of it.
import {grown,grownOpens,opens,people,sad,told,year,type Hand} from '../../content/yard/letters'
import {dice,pickOf} from '../../content/people'
import type {Career} from '../career'
import {shelfOf,type Letter,type Sold} from './shelf'

const five=['calm','bold','careful','friendly','quick'] as const
export type Written={at:number,name:string,who:string,where:string,ends:string,hand:Hand,lines:string[],sad:boolean,letter:Letter}
export const buyer=(q:Sold)=>{const r=dice(q.seed,'buyer'),tall=q.of[0],fit=people.filter(p=>tall>=p.tall[0]&&tall<=p.tall[1]);return pickOf(r,fit.length?fit:people)}
// One in twelve.
export const unlucky=(q:Sold)=>dice(q.seed,'luck')()<.085
export function written(q:Sold,l:Letter):Written{
 const p=buyer(q),r=dice(q.seed,'words',l[1]),her=q.sex===0,say=(s:string)=>told(s,q.name,her),bad=l[1]==='grown'&&unlucky(q)
 let lines:string[]
 if(l[1]==='grown')lines=bad?[say(pickOf(r,sad))]:[say(pickOf(r,grownOpens)),say(pickOf(r,grown.find(g=>q.of[0]>=g[0])![1]))]
 else{const k=five.map((k,i)=>[k,q.of[i+1]-50] as const).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];lines=[say(pickOf(r,opens)),say(pickOf(r,year[k[0]][k[1]>=0?0:1]))]}
 return {at:l[0],name:q.name,who:p.who,where:p.where,ends:p.ends,hand:p.hand,lines,sad:bad,letter:l}
}
// The newest first. A letter about somebody who has fallen off the list is gone too.
export function letters(c:Career):Written[]{
 const s=shelfOf(c.state!);return [...s.post??[]].reverse().flatMap(l=>{const q=s.sold?.find(q=>q.id===l[3]);return q?[written(q,l)]:[]})
}
export const unread=(c:Career)=>letters(c).find(l=>!l.letter[4])

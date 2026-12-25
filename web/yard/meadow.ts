// Who is out there, and what can be done with whom, without the page.
import type {Career} from '../career'
import {monthOf} from '../../content/season-plan'
import {sentence} from '../../content/yard/diary'
import * as say from '../../content/yard/meadow'
import {unnamed} from '../../content/yard/breeding'
import {heightAt} from './growth'
import {ageOf,clamp,temper,weekOf,type Life} from './life'
import {nameOf} from './pedigree'
import {find,lesson,now,papers,shelfOf,valueOf,type Due,type Young} from './shelf'

export type Group='due'|'young'|'own'|'old'
export type Folk={id:number,group:Group,name:string,named:boolean,life:Life,about:string,line:string,young?:Young,due?:Due}
export const callOf=(c:Career,q:Young)=>q.name||unnamed(q.life.sex===0,nameOf(q.life.dam,papers(c.state!,c.season)))
// The last thing somebody saw, if it is not older than five weeks.
// Said for two weeks and then no more: whoever shies at the umbrella every week has shied at it
// since the first of them, and that is no news.
const told=['seen','learned','balked','backed','clip','loose','snow'],same=(a:Life['diary'][number],b:Life['diary'][number])=>a.slice(1).join()===b.slice(1).join()
export function lately(l:Life,name:string,at:number,id=0):string{
 const e=[...l.diary].reverse().find(e=>told.includes(e[1])&&at-e[0]<2&&!l.diary.some(b=>b[0]<=at-2&&at-b[0]<30&&same(b,e)));return e?sentence(e,name,id):''
}
const about=(l:Life,at:number)=>say.born(at-l.born)||say.years(ageOf(l,at),l.sex===0)
export function folk(c:Career):Folk[]{
 const y=c.state!,s=shelfOf(y),at=now(c),out:Folk[]=[]
 for(const d of s.due){const q=find(y,d.mare,at);if(!q)continue;const left=48-(at-d.c.at);out.push({id:q.id,group:'due',name:q.name,named:true,life:q.life,about:nameOf(d.c.sire,papers(y,c.season)),line:d.seen?say.due(Math.max(0,left)):say.waits(),due:d})}
 for(const q of [...s.young].sort((a,b)=>b.life.born-a.life.born)){const name=callOf(c,q);out.push({id:q.id,group:'young',name,named:!!q.name,life:q.life,about:about(q.life,at),line:lately(q.life,name,at,q.id),young:q})}
 for(const q of s.old)out.push({id:q.id,group:'old',name:q.name,named:true,life:q.life,about:say.years(ageOf(q.life,at),q.life.sex===0),line:lately(q.life,q.name,at,q.id)})
 return out
}
// How well each of the three ways suits this one for this lesson. The best is
// patient teaching, the second gets there, and the third is remembered.
export function suits(l:Life,what='halter'):Record<say.Manner3,number>{
 const pull=say.pulls[say.sorts[what]??'skin'],by=(['bold','quick','calm','friendly'] as const).map(k=>(temper(l,k)-50)/50),value=(k:say.Manner3)=>pull[k][0]+by.reduce((n,v,i)=>n+v*pull[k][i+1],0)
 const order=(Object.keys(pull) as say.Manner3[]).sort((a,b)=>value(b)-value(a))
 return Object.fromEntries(order.map((k,i)=>[k,clamp([.95,.6,.3][i]+(i&&value(order[0])-value(k)<.05?.3:0),0,.95)])) as Record<say.Manner3,number>
}
// The diary keeps which way it was, so that somebody can learn from it.
export function teachIt(c:Career,q:Young,what:string,way:say.Manner3){
 const r=lesson(c,q.id,what,suits(q.life,what)[way]);if('went' in r){const e=q.life.diary.at(-1);if(e&&['learned','balked'].includes(e[1]))e.push(way,r.went)}
 return r
}
export type Last={what:string,way:say.Manner3,went:'well'|'so'|'badly'}
export function lastLesson(l:Life):Last|undefined{
 const e=[...l.diary].reverse().find(e=>['learned','balked'].includes(e[1])&&typeof e[3]==='string'&&e[3] in say.manners&&['well','so','badly'].includes(String(e[4])));return e&&{what:String(e[2]),way:e[3] as say.Manner3,went:e[4] as Last['went']}
}
// The marks on the door post: how tall it was at birth and on each birthday.
export function marks(l:Life,at:number):{cm:number,what:string}[]{
 const w=at-l.born,out=[{cm:heightAt(l,l.born),what:say.post.birth()}]
 for(let y=1;y<5&&y*52<w-6;y++)out.push({cm:heightAt(l,l.born+52*y),what:say.post.at(y)})
 if(w>2)out.push({cm:heightAt(l,at),what:say.post.now()});return out
}
export const bids=(c:Career,q:Young)=>Math.round(valueOf(c.state!,q.life,c.season,now(c))*.85/100)*100
export const month=(at:number)=>monthOf(clamp(weekOf(at),3,49))

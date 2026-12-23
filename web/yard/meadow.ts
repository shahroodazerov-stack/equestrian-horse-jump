// Who is out there, and what can be done with whom, without the page.
import type {Career} from '../career'
import {monthOf} from '../../content/season-plan'
import {sentence} from '../../content/yard/diary'
import * as say from '../../content/yard/meadow'
import {unnamed} from '../../content/yard/breeding'
import {ageAt,heightAt} from './growth'
import {ageOf,clamp,temper,weekOf,type Life} from './life'
import {nameOf} from './pedigree'
import {find,lesson,now,papers,shelfOf,valueOf,type Young} from './shelf'

export type Group='due'|'young'|'old'
export type Folk={id:number,group:Group,name:string,named:boolean,life:Life,about:string,line:string,young?:Young}
export const callOf=(c:Career,q:Young)=>q.name||unnamed(q.life.sex===0,nameOf(q.life.dam,papers(c.state!,c.season)))
// The last thing somebody saw, if it is not older than five weeks.
export function lately(l:Life,name:string,at:number,id=0):string{const e=[...l.diary].reverse().find(e=>['seen','learned','balked','backed'].includes(e[1])&&at-e[0]<6);return e?sentence(e,name,id):''}
const about=(l:Life,at:number)=>say.born(at-l.born)||say.years(ageOf(l,at),l.sex===0)
export function folk(c:Career):Folk[]{
 const y=c.state!,s=shelfOf(y),at=now(c),out:Folk[]=[]
 for(const d of s.due){const q=find(y,d.mare,at);if(!q)continue;const left=48-(at-d.c.at);out.push({id:q.id,group:'due',name:q.name,named:true,life:q.life,about:nameOf(d.c.sire,papers(y,c.season)),line:d.seen?say.due(Math.max(0,left)):say.waits()})}
 for(const q of [...s.young].sort((a,b)=>b.life.born-a.life.born)){const name=callOf(c,q);out.push({id:q.id,group:'young',name,named:!!q.name,life:q.life,about:about(q.life,at),line:lately(q.life,name,at,q.id)||ageAt(q.life,at).says,young:q})}
 for(const q of s.old)out.push({id:q.id,group:'old',name:q.name,named:true,life:q.life,about:say.years(ageOf(q.life,at),q.life.sex===0),line:lately(q.life,q.name,at,q.id)||say.old(q.name)})
 return out
}
// How well each of the three ways suits it. The best is patient teaching, the
// second gets there, and the third one is remembered.
export function suits(l:Life):Record<say.Manner3,number>{
 const calm=temper(l,'calm')-50,bold=temper(l,'bold')-50,quick=temper(l,'quick')-50,friendly=temper(l,'friendly')-50
 const by={look:bold+quick*.6,friend:-bold+friendly*.4,again:-quick*.6-calm*.8},order=(Object.keys(by) as say.Manner3[]).sort((a,b)=>by[b]-by[a])
 return Object.fromEntries(order.map((k,i)=>[k,clamp([.95,.6,.3][i]+(i&&by[order[0]]-by[k]<9?.3:0),0,.95)])) as Record<say.Manner3,number>
}
export const teachIt=(c:Career,q:Young,what:string,way:say.Manner3)=>lesson(c,q.id,what,suits(q.life)[way])
// The marks on the door post: how tall it was at birth and on each birthday.
export function marks(l:Life,at:number):{cm:number,what:string}[]{
 const w=at-l.born,out=[{cm:heightAt(l,l.born),what:say.post.birth()}]
 for(let y=1;y<5&&y*52<w-6;y++)out.push({cm:heightAt(l,l.born+52*y),what:say.post.at(y)})
 if(w>6)out.push({cm:heightAt(l,at),what:say.post.now()});return out
}
export const bids=(c:Career,q:Young)=>Math.round(valueOf(c.state!,q.life,c.season,now(c))*.85/100)*100
export const month=(at:number)=>monthOf(clamp(weekOf(at),3,49))

// What a week means in the ring. Four such weeks are really gone through, in the
// head of the trainer, and what comes out is measured with the scale by which
// the career moves a horse up. Nothing is said that the rules do not keep.
import {rails,worth} from '../../content/yard/gains'
import {fatigueOf,ripe,type Career,type Horse} from '../career'
import type {Life,Moment} from './life'
import {ageOf,clamp} from './life'
import {jumpOf,heightOf,levelOf,within} from './growth'
import {freshest,train} from './training'

const cm=(skill:readonly number[])=>125+(jumpOf(skill)-levelOf(125))/1.1
export const railsAt=(tired:number)=>{let i=1;while(i<rails.length-1&&tired>rails[i][0])i++;const [a,b]=rails[i-1],[c,d]=rails[i];return b+(d-b)*clamp((tired-a)/(c-a),0,1)}
// `days` as they would really be done, `then` the horse on Sunday evening, `to`
// how many weeks away its next show is.
export function meaning(c:Career,h:Horse,l:Life,days:readonly number[],then:Life,at:Moment,to?:number):string[]{
 const out:string[]=[],home=[125,140,150][c.state!.works.school??0]??125,age=ageOf(l,at),top=cm(within(l,at)),was=cm(l.skill),limit=Math.min(h.scope,ripe(age))
 let q=then,month=0,soon=0
 for(let w=1;w<=12;w++){
  if(w>1){q=train(q,days,at+w-1);q.sour=Math.max(0,q.sour-(q.field===0?-4:q.field===1?3:5));if(at+w-q.body.shod>=8)q.body.shod=at+w}
  if(w===4)month=cm(q.skill)-was
  if(!soon&&heightOf(q.skill)>h.grade)soon=w
  if(w>=4&&(soon||month<.5))break
 }
 const by=Math.round(month),next=h.grade+5
 if(to===1){const down=railsAt(fatigueOf({fresh:freshest(then)} as Horse));out.push(down<.07?worth.rested():down>.85?worth.every():worth.some(Math.max(2,Math.round(1/down))))}
 if(by>0){out.push(worth.up(h.name,by));if(age>4)out.push(next>limit?h.grade>=h.scope?worth.born(h.name,h.scope):worth.age(h.name,h.grade):next>home?worth.home(home):soon?worth.soon(next,soon):'')}
 else if(by<0)out.push(worth.down(h.name,-by))
 else out.push(top-was<1&&h.grade>=limit?h.grade>=h.scope?worth.born(h.name,h.scope):worth.age(h.name,h.grade):worth.even(h.name))
 return out.filter(Boolean)
}

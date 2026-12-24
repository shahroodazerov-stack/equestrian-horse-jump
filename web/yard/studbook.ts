// What the page of the stud book has to know, without the page: who may be
// covered, what a stallion gives her, in which order he stands for her, and what
// may come out. A player gets what a breeder could know: his printed index, which
// may be wrong, and what can be seen of the mare. Never what is in the blood.
import {again,asked,status,type Asked} from '../../content/yard/studbook'
import {heredity} from '../../content/yard/stallions'
import {monthOf} from '../../content/season-plan'
import type {Career} from '../career'
import {carries,read,write} from './genes'
import {birth,cover,shown,type Way} from './foal'
import {heightOf} from './growth'
import {ageOf,clamp,weekOf,type Life} from './life'
import {dueOf,everybody,find,mayCover,now,outlook,papers,suitors,test,type Anyone,type Suitor} from './shelf'
import {keyOf,nameOf,shared} from './pedigree'
import {dice} from '../../content/people'

const at=Object.fromEntries(heredity.map((q,i)=>[q.key,i])) as Record<string,number>,of=(k:string)=>heredity[at[k]]
export const mares=(c:Career):Anyone[]=>everybody(c.state!,now(c)).filter(q=>q.life.sex===0&&ageOf(q.life,now(c))>=4)
// How far she stands from an ordinary mare, in steps of the breed.
export const standing=(l:Life):Record<Asked,number>=>{const s=shown(l);return Object.fromEntries(asked.map(k=>[k,(s[at[k]]-of(k).mean)/of(k).spread])) as Record<Asked,number>}
export function lacks(l:Life):{lacks:Asked[],has:Asked[]}{
 const z=standing(l),by=[...asked].sort((a,b)=>z[a]-z[b]),less=by.filter(k=>z[k]<-.2).slice(0,3)
 return {lacks:less.length?less:by.slice(0,2),has:[...by].reverse().filter(k=>z[k]>.5).slice(0,3)}
}
// What he gives, in the same steps, as far as anybody knows, and how sure it is.
export type Gives={sure:number,by:Record<Asked,number>,value:Record<string,number>}
export function gives(c:Career,s:Suitor,index?:{sure:number,value:Record<string,number>}):Gives{
 const l=s.own?find(c.state!,s.own,now(c))!.life:undefined,z=l?shown(l).map((v,i)=>(v-heredity[i].mean)/heredity[i].spread*Math.sqrt(heredity[i].herits)):undefined
 const value=index?.value??Object.fromEntries(heredity.map((q,i)=>[q.key,Math.round(100+20*z![i]*.6)]))
 return {sure:(index?.sure??35)/100,by:Object.fromEntries(asked.map(k=>[k,(value[k]-100)/20])) as Record<Asked,number>,value}
}
// 0 grown foals, 1 some dozens, 2 the first ones, 3 papers only.
export const proof=(sure:number)=>sure>=.9?0:sure>=.7?1:sure>=.5?2:3
export const level=(d:number)=>d>.95?0:d>.35?1:d>-.35?2:d>-.95?3:4

export type Leaf={s:Suitor,o:ReturnType<typeof outlook>,g:Gives,fit:number,why?:string}
export type Sorted='needs'|'jump'|'fee'
// What she has already: her foals by each stallion, how many, and what became of
// those that are old enough to say something. A foal that was sold still counts,
// because its papers stay. `gave` is what he put right in her, `not` what not.
export type Past={n:number,names:string[],gave:Asked[],not:Asked[]}
export function past(c:Career,id:number):Map<string,Past>{
 const y=c.state!,when=now(c),own=papers(y,c.season),out=new Map<string,Past>(),here=new Map(everybody(y,when).map(q=>[keyOf(q.id),q])),dam=find(y,id,when)!.life,{lacks:less}=lacks(dam),z=standing(dam)
 for(const [key,[name,sire,mother]] of Object.entries(own)){
  if(mother!==keyOf(id)||!sire)continue
  const p=out.get(sire)??{n:0,names:[],gave:[],not:[]},q=here.get(key);out.set(sire,p);p.n++;if(q?.name||name)p.names.push(q?.name||name)
  // Before two nobody can see it. From then on it stands in the field and shows it.
  if(q&&when-q.life.born>=90){const f=standing(q.life);for(const k of less){const by=f[k]-z[k];if(by>.45&&!p.gave.includes(k))p.gave.push(k);else if(by<.15&&!p.not.includes(k))p.not.push(k)}}
 }
 return out
}
// For her: what she lacks counts most, a jump always counts, and relatives and
// bad genes put him at the end.
export function leaves(c:Career,id:number,by:Sorted='needs'):Leaf[]{
 const life=find(c.state!,id,now(c))!.life,z=standing(life),had=past(c,id),many=[...had.values()].reduce((n,p)=>n+p.n,0),own=papers(c.state!,c.season),less=lacks(life).lacks,all=suitors(c).filter(s=>s.own!==id).map((s):Leaf=>{
  const o=outlook(c,id,s),g=gives(c,s,'index' in o?o.index:undefined)
  const fit=asked.reduce((n,k)=>n+g.by[k]*(clamp(.2-z[k],0,2)+(k==='technique'||k==='strength'?.45:k==='courage'||k==='careful'?.2:.05)),0)*(.55+.45*g.sure)-Math.max(0,o.risk.f-.03)*25-(o.risk.wffs||o.risk.frame?6:0)-(o.ask?.6:0)
  // A second one by the same is the same question twice. If the first has not
  // answered it, there is little reason to ask again, and one that has never
  // been asked is worth a page further in front.
  const p=had.get(s.key)
  const turn=p?-(p.not.length>p.gave.length?1.9:p.gave.length?.25:1.25)-.7*(p.n-1):many?.3:0
  return {s,o,g,fit:fit+turn,...(p?{why:again(p.n,p.names.at(-1)??'',p.gave,p.not)}:{})}
 })
 const jump=(l:Leaf)=>l.g.by.strength*.6+l.g.by.technique*.4+l.g.by.careful*.25
 return all.sort((a,b)=>by==='fee'?a.s.fee-b.s.fee:by==='jump'?jump(b)-jump(a):b.fit-a.fit)
}
// Two hundred foals of these two, bred on paper. His blood is taken from his
// index, hers from what she shows, and both are moved about by as much as nobody
// knows. So a young stallion has a wide range, as he should.
export function expect(c:Career,id:number,leaf:Leaf,n=160):{low:number,high:number,beyond:number}{
 const y=c.state!,when=now(c),dam=find(y,id,when)!.life,own=papers(y,c.season),r=dice(y.seed,'paper',id,leaf.s.key),frame={key:keyOf(id),frame:dam.frame},g0=read(dam.genes)!,s=shown(dam)
 // A stranger to both: relatives are warned of in words, not hidden in a number.
 const wide=(q:number)=>(r()+r()+r()-1.5)*2*q,all=Array.from({length:n},()=>{
  const his=heredity.map(q=>Math.round(clamp(q.mean+(leaf.g.value[q.key]-100)/20*q.spread*Math.sqrt(q.herits)+wide(Math.sqrt(1-leaf.g.sure)*q.spread*Math.sqrt(q.herits)),1,99))),hers=heredity.map((q,i)=>Math.round(clamp(q.mean+q.herits*(s[i]-q.mean)+wide(Math.sqrt(q.herits*(1-q.herits))*q.spread*.8),1,99)))
  const seed=Math.floor(r()*1e9);return heightOf(birth(cover({key:leaf.s.key,frame:0,genes:write({pairs:g0.pairs,shades:g0.shades,blood:his})},when,seed),{...frame,genes:write({...g0,blood:hers})},own).life.cap)
 }).sort((a,b)=>a-b)
 return {low:all[Math.floor(n*.2)],high:all[Math.floor(n*.8)],beyond:all.filter(v=>v>150).length/n}
}
// The two genes that nobody may overlook, as the catalogue prints them.
export const carrierOf=(genes:string)=>[carries(genes,'wffs')?status.wffs():status.free(),...(carries(genes,'frame')?[status.frame()]:[])].join(', ')
// Who stands on both sides, the nearest first, as breeders write it.
const roman=(v:number[])=>v.slice(0,3).join('/')
export const kin=(c:Career,id:number,s:Suitor)=>shared(s.key,keyOf(id),papers(c.state!,c.season)).slice(0,2).map(q=>({name:q.name,sire:roman(q.sire),dam:roman(q.dam)}))
export const month=(when:number)=>monthOf(clamp(weekOf(when),3,49))
export const dates=(from:number)=>({scan:from+2,stays:from+17,foal:from+48})
export {dueOf,mayCover,test,type Way}

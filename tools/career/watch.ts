// How many of the rounds of the others can be watched: every round that led when it was
// your turn, and every one of the rival, in simulated careers.
//
//   npx tsx tools/career/watch.ts [careers=fair:4:3,strong:7:4,weak:9:2] [rides=48] [every=1] [who=lead|rival] [version=26]
import {pathToFileURL} from 'node:url'
import * as K from '../../web/career'
import {phaseEnd} from '../../web/contest'
import type {Mount,Sheet} from '../../web/rivals'
import type {Course} from '../../content/courses'
import {groundOf} from '../../web/ride/ground'
import {versionFor} from '../../web/career/riding'
import {budget,find} from '../../web/career/watch/find'
import {mountOf} from '../../web/career/watch/pair'
import {coreAt} from './saddle'
import {play,type Level} from './play'

export type Case={who:'lead'|'rival',level:number,kind:string,stage:number,tall:number,course:Course,h:Mount,r:Sheet,from?:number,seed:string}
export function cases(level:Level,seed:number,seasons:number):Case[]{
 const out:Case[]=[]
 play({level,seed,seasons,on:{gate(at,t){
  const y=at.career.state!,l=y.visit!.live!,lead=K.chase(y,t.cls,l,t.stage),course=K.rideOf(at.career,t),foe=y.foe?.id
  const add=(who:Case['who'],id:number)=>{const row=l.rows.find(q=>q.id===id),r=row?.r[t.stage],q=y.world.riders.find(q=>q.id===id);if(!row||!r||!q||course.mode===1||course.mode===2)return;out.push({who,level:t.show.level,kind:t.cls.kind,stage:t.stage,tall:t.cls.tall,course:{...course,entry:undefined},h:q.h.find(h=>h[0]===row.h)??q.h[0],r,seed:[seed,at.career.season,y.week,t.cls.name,t.stage,id].join('/'),...(t.cls.kind==='phases'?{from:phaseEnd(t.course)}:{})})}
  if(lead)add('lead',lead.id);if(foe&&foe!==lead?.id)add('rival',foe)
 }}})
 return out
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),tries=+(o.rides??budget),every=+(o.every??1)
 let all=(o.careers??'fair:4:3,strong:7:4,weak:9:2').split(',').flatMap(s=>{const [l,seed,n]=s.split(':');return cases(l as Level,+seed,+n)});if(o.who)all=all.filter(c=>c.who===o.who)
 const version=+(o.version??versionFor(0)),rows=new Map<string,{n:number,found:number,off:number[],ms:number[],tries:number[]}>(),core=coreAt(version)
 all.forEach((c,i)=>{
  if(i%every)return
  const t0=performance.now(),want={faults:c.r[0],time:c.from===undefined?c.r[1]:c.r[3]!,status:c.r[2],...(c.from===undefined?{}:{from:c.from})},f=find(c.course,want,mountOf(c.h),undefined,c.seed,tries,{core,version,ground:groundOf(c.course,version)}),ms=performance.now()-t0
  const what=c.r[2]?'out':c.r[0]?c.r[0]%4?'time faults':c.r[0]>8?'12 and more':c.r[0]+' faults':'clear'
  for(const k of [c.who,`${c.who} ${c.stage?'later round':c.kind}`,`${c.who} level ${c.level}`,`${c.who} ${what}`]){const q=rows.get(k)??{n:0,found:0,off:[],ms:[],tries:[]};q.n++;q.ms.push(ms);if(f){q.found++;q.off.push(Math.abs(f.stretch-1)*100);q.tries.push(f.tries)}rows.set(k,q)}
  if(!f&&o.say)console.log('not found',c.who,c.level,c.kind,c.stage,c.tall,c.h[2],c.r.join('/'),'course',c.course.len.toFixed(0),(c.course.len/c.r[1]).toFixed(2))
 })
 const mid=(a:number[],p=.5)=>a.length?[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]:0
 console.log('| rounds | number | found | clock off, middle | nine of ten | rides | ms, middle | nine of ten |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
 for(const [k,q] of [...rows].sort((a,b)=>a[0]<b[0]?-1:1))console.log(`| ${k} | ${q.n} | ${Math.round(100*q.found/q.n)} % | ${mid(q.off).toFixed(2)} % | ${mid(q.off,.9).toFixed(2)} % | ${mid(q.tries)} | ${mid(q.ms).toFixed(0)} | ${mid(q.ms,.9).toFixed(0)} |`)
}

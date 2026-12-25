// The Sunday course and the jump-offs of the courses that are drawn. Lists every set of
// fences that makes a good shorter course, with what it asks: how many metres, how many
// new turns, where the next short way lies and how much ground it saves.
//   npx tsx tools/courses/cuts.ts masters105 [sunday] [how many] [out.svg]
import {writeFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {len,length,type Course} from '../../content/courses'
import {build,groups,shortWays} from '../../content/jumpoff'
import {small,sunday} from '../../content/sunday'
import {sheet} from './plan'

const [,,id,kind='jumpoff',many='4',file]=process.argv,site=Number(/\d+/.exec(id)![0])%100
const base=coursesAt(site).find(c=>c.id===id.replace(/(\d)s$/,(m,d)=>id.startsWith('masters')?d:m))!,c=/^masters\d+s$/.test(id)?sunday(base):base
const all=groups(c),n=all.length,list:{keep:number[],c:Course,z:number,note:string}[]=[],week=kind==='sunday'
const look=(keep:number[],efforts:number)=>{
 const [least,most]=week?[9,11]:[7,9]
 if(efforts>=least&&efforts<=most&&keep.length>=(week?7:6)){
  const b=week?small(c,keep):build(c,keep);if(b&&b.g.slice(1,-1).at(-1)!.l){
   const gaps=b.g.slice(1).map((g,i)=>len(g.p,b.g[i].p)),turns=keep.filter((k,i)=>i&&k>keep[i-1]+1).length,doubles=b.g.filter(g=>g.part===1).length,short=week?[]:shortWays(c,b)
   // Where the way takes longest without a fence.
   let k=0,was=0;const bare=Math.max(...b.g.slice(1).map(g=>{let q=k,m=Infinity;for(let j=k;j<b.route.length;j++){const d=len(b.route[j],g.p);if(d<m-1e-9){m=d;q=j}if(m<.3&&d>3)break}k=q;const at=length(b.route.slice(0,k+1)),d=at-was;was=at;return d}))
   const goal=week?400:275
   list.push({keep:[...keep],c:b,z:-Math.abs(b.len-goal)*.06-Math.max(0,bare-55)*.25+Math.min(turns,4)*1.2+(doubles===1?3:0)+Math.min(2,short.length)*2.5+Math.min(8,Math.max(0,...short.map(q=>q.metres)))*.25,note:`bare ${bare.toFixed(0)}, new turns ${turns}, `+short.map(q=>`${q.from}-${q.to} saves ${q.metres.toFixed(1)}`).join(', ')});void gaps}
 }
 if(efforts<most)for(let j=keep.at(-1)!+1;j<n&&j<keep.at(-1)!+(week?4:6);j++)if(efforts+all[j].g.length<=most&&(!week||all[j].g.length<3))look([...keep,j],efforts+all[j].g.length)
}
for(const k of [0,1,2])look([k],all[k].g.length)
list.sort((a,b)=>b.z-a.z);console.log(list.length,'ways')
for(const q of list.slice(0,+many))console.log(q.z.toFixed(1),JSON.stringify(q.keep),q.c.g.filter(g=>g.k).map(g=>g.num+['','a','b','c'][g.part]).join(' '),Math.round(q.c.len)+' m',q.note)
if(file)writeFileSync(file,sheet(list.slice(0,+many).map(q=>({c:q.c,site,note:JSON.stringify(q.keep)}))))

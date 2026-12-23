// What the courses really ask between two fences on one line, in strides.
// npx tsx tools/riding/lines.ts [height] [all]
import {coursesAt,stops} from '../../content/circuit'
import {raised} from '../../content/classes'
import type {Course,Gate} from '../../content/courses'
import {named,title,walk} from './walk'

// Metres from the back rail to where the first new stride begins, and from the
// last take-off to the front rail. Measured in rides, see runs of checks.ts.
export const land=(g:Gate)=>+(process.env.LAND??1.9)+.25*((g.k===2?1:g.h)-1.2)
export const take=(g:Gate)=>+(process.env.TAKE??1.9)+.25*((g.k===2?1:g.h)-1.2)
export type Line={course:Course,from:Gate,to:Gate,gap:number,strides:number,need:number,count:number}
const reach=.12,room=.3 // what he can do to a stride, and what doesn't matter at take-off
// How much each stride has to change for the best whole number of strides.
export function fit(ground:number,stride:number){
 let best={count:0,need:Infinity}
 for(const n of [Math.floor(ground/stride),Math.ceil(ground/stride)])if(n>0){
  const off=ground-n*stride,need=Math.sign(off)*Math.max(0,Math.abs(off)-room)/n/stride
  if(Math.abs(need)<Math.abs(best.need))best={count:n,need}
 }
 return best
}
export function related(c:Course,stride=3.6):Line[]{
 const w=walk(c),out:Line[]=[]
 for(let i=2;i<w.stops.length-1;i++){
  const a=w.stops[i-1],b=w.stops[i];if(b.bend>25||b.gap>31)continue
  const ground=b.gap-land(a.g)-take(b.g),f=fit(ground,stride)
  out.push({course:c,from:a.g,to:b.g,gap:b.gap,strides:ground/stride,...f})
 }
 return out
}
const [tall='140',all='']=process.argv.slice(2)
if(process.argv[1]?.endsWith('lines.ts')){
 const set=stops.flatMap((_,i)=>[0,1,2].map(k=>raised(coursesAt(i)[k],+tall))),kinds=['Grand Prix','jump-off','classic']
 for(const stride of [3.35,3.6,3.95]){
  const l=set.flatMap(c=>related(c,stride)),bad=l.filter(x=>Math.abs(x.need)>reach)
  console.log(`Stride ${stride}: ${l.length} related distances, ${bad.length} (${(100*bad.length/l.length).toFixed(0)} %) fit no number of strides`)
 }
 const l=set.flatMap(c=>related(c)),bins=new Map<string,[number,number,number]>()
 for(const x of l){const k=(Math.round(x.gap*2)/2).toFixed(1),b=bins.get(k)??[0,0,0];b[0]++;b[1]+=x.strides;b[2]=Math.max(b[2],Math.abs(x.need));bins.set(k,b)}
 console.log('\n| metres | how often | strides | change needed |\n| --- | --- | --- | --- |')
 for(const [k,[n,s,m]] of [...bins].sort((a,b)=>+a[0]-+b[0]))console.log(`| ${k} | ${n} | ${(s/n).toFixed(2)} | ${(100*m).toFixed(0)} % |`)
 const hard=l.filter(x=>Math.abs(x.need)>(all?0:reach)).sort((a,b)=>Math.abs(b.need)-Math.abs(a.need))
 console.log('\n| course | kind | line | metres | strides | nearest | each stride by |\n| --- | --- | --- | --- | --- | --- | --- |')
 for(const x of hard)console.log(`| ${x.course.name} (${x.course.id}) | ${kinds[set.indexOf(x.course)%3]} | ${title(x.from)} ${named(x.from)} to ${title(x.to)} ${named(x.to)} | ${x.gap.toFixed(1)} | ${x.strides.toFixed(2)} | ${x.count} | ${x.need>0?'+':''}${(100*x.need).toFixed(0)} % |`)
}

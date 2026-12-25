// The pictures behind the page after a ride: on a course of every place the pair walks for forty
// seconds. The lens changes, never too soon, and it sees him nearly all the time.
import assert from 'node:assert/strict'
import type {P} from '../../content/courses'
import {coursesAt,stops,visit} from '../../content/circuit'
import {next,program,seat,clear,type Name,type Place,type Shown} from '../../web/show/finish/walk'
import {free} from '../../web/show/ground'
import {ways} from '../../web/show/plan'
import {plant} from './planted'
const calm={long:16,tight:()=>1/7.4,like:2.2,least:.9},pace=1.6
let places=0,cuts=0,hidden=0,all=0,shortest=99;const names=new Set<Name>()
for(const site of stops.keys()){
 const c=visit(coursesAt(site)[1]??coursesAt(site)[0],site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c);places++
 const [a,b]=[c.route.at(-3)!,c.route.at(-1)!],line:P[]=[];let from:[number,number,number]=[b[0],b[1],Math.atan2(b[0]-a[0],b[1]-a[1])]
 while(line.length<170){const [w]=ways((x,y)=>free(c,x,y),...from,calm);line.push(...(w.path as P[]).slice(line.length?1:0));const p=line.at(-1)!,q=line.at(-3)!;from=[p[0],p[1],Math.atan2(p[0]-q[0],p[1]-q[1])]}
 let shown:Shown|undefined,since=0,here=0;const seen=new Set<Name>()
 let t=0
 for(;t<42;t+=.25){
  const i=Math.floor(t*pace/.5),p=line[i],q=line[i+1]
  // This simple line can end at the rail. In the game he turns before it (stroll.test.ts), so nobody looks further here.
  if(free(c,p[0],p[1])<0)break
  const at:Place=[p[0],p[1],Math.atan2(q[0]-p[0],q[1]-p[1])],lens=(s:Shown)=>s.at??seat(at,s.seat!)
  const cut=next(c,shown,since,at,shown&&lens(shown),()=>line.slice(i,i+34))
  if(cut){
   if(shown){cuts++;here++;shortest=Math.min(shortest,since);assert.ok(cut.view.name!==shown.view.name||String(cut.seat??cut.at)!==String(shown.seat??shown.at),`${c.id}: the same picture again`)}
   shown=cut;since=0;seen.add(cut.view.name)
  }
  since+=.25;all++;if(!clear(c,lens(shown!),at))hidden++
 }
 assert.ok(here>=Math.floor(t/14)&&here<=9&&(t<28||seen.size>=2),`${c.id}: ${here} cuts, ${[...seen]}`);for(const n of seen)names.add(n)
}
assert.equal(names.size,new Set(program.map(v=>v.name)).size,'Every picture is used somewhere')
assert.ok(shortest>=2.5,`${shortest} s`);assert.ok(hidden<all*.08,`${hidden} of ${all} moments behind something`)
console.log(`walk ok, ${places} places, ${cuts} cuts, the shortest picture ${shortest} s, ${(100*hidden/all).toFixed(1)}% behind something`)

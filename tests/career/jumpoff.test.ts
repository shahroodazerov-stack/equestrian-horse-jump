// Every jump-off that is cut from a first round: its fences stand where they
// stood, nothing is in the way, and all three kinds of horse go round it clear.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {courseAt,coursesAt,stops,visit} from '../../content/circuit'
import {length,len} from '../../content/courses'
import {raised} from '../../content/classes'
import {cut,shortened} from '../../content/jumpoff'
import {calendar,places} from '../../content/season-plan'
import {classes,courseOf,turned} from '../../web/contest'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),none:string[]=[]
let rode=0,share=0,n=0
for(const site of stops.keys())for(const c of [coursesAt(site)[0],coursesAt(site)[2]]){
 if(!shortened(c)){none.push(c.id);continue}
 const j=cut(c),jumps=j.g.slice(1,-1);n++;share+=j.len/c.len
 assert.ok(jumps.length>=6&&jumps.length<=9,c.id);assert.ok(j.len>200&&j.len<c.len*.82,c.id+' is shorter')
 assert.ok(jumps.every(g=>c.g.includes(g)),'The same fences, the same numbers');assert.deepEqual([...jumps].sort((a,b)=>c.g.indexOf(a)-c.g.indexOf(b)),jumps)
 assert.ok(jumps.every((g,i)=>g.part<2||jumps[i-1].num===g.num),'Combinations stay whole')
 assert.ok(j.route.every((p,i)=>!i||len(p,j.route[i-1])<1.1),c.id+' has a hole in the track');assert.ok(Math.abs(length(j.route)-j.len)<1e-6)
 for(const g of j.g){let times=0,inside=false;for(const p of j.route){const near=len(p,g.p)<g.w/2+3.6;if(near&&!inside)times++;inside=near}assert.equal(times,1,c.id+' passes fence '+g.num+' once')}
 for(const tall of [120,160])for(const x of [false,true]){const h=raised(j,tall,x);assert.equal(courseAt(site,h.id),h,'A stored ride finds it: '+h.id);visit(h,site,0,false)}
 for(const horse of [0,1,2]){
  const run=new Run(wasm,j,horse,0);for(let i=0;i<j.limit*170&&!run.finished;i++){const cmd=empty();cmd[6]=0;if(i<3)cmd[5]=1;run.step(cmd)}
  const r=run.finish().result;assert.deepEqual([r.status,r.score],[1,0],c.id+' with horse '+horse);rode++
 }
}
assert.ok(none.length<2,'Without one: '+none)
// In every show with a jump-off it is another course than each first round of
// that show, and it belongs to the round just ridden.
for(const s of calendar(1).filter(s=>!places[s.place].land)){
 const list=classes(s),first=list.map(k=>courseOf(s,1,k).id.replace(/h\d+/,''))
 for(const k of list.filter(k=>k.stages>1&&(k.kind==='grandprix'||k.kind==='jumpoff'))){
  const a=courseOf(s,1,k,0),b=courseOf(s,1,k,1);if(!b.id.includes('j')){assert.ok(none.some(id=>a.id.startsWith(id)));continue}
  assert.ok(!first.includes(b.id.replace(/h\d+/,'')));for(const g of b.g.slice(1,-1))assert.ok(a.g.some(q=>q.num===g.num&&q.part===g.part&&len(q.p,g.p)<1e-9),s.id+': fence '+g.num+' has not moved')
 }
 // A new rider has something to ride on Sunday at every national show.
 if(!s.level){const sunday=list.filter(k=>k.day===4&&k.need<=120);assert.equal(sunday.length,1);assert.notEqual(courseOf(s,1,sunday[0]).id,courseOf(s,1,list[1]).id);assert.equal(turned(s,1)?courseOf(s,1,sunday[0]).id.endsWith('x'):courseOf(s,1,sunday[0]).id.endsWith('x'),!turned(s,1))}
}
console.log(`${n} jump-offs, ${Math.round(share/n*100)}% of the first round on average, ${rode} rides clear`)

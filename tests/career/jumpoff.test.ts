// Every jump-off that is cut from a first round: its fences stand where they
// stood, nothing is in the way, and all three kinds of horse go round it clear.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {courseAt,coursesAt,stops,visit} from '../../content/circuit'
import {sundayOf} from '../../content/sunday'
import {neutral} from '../../content/horse'
import {ridden} from '../../tools/career/saddle'
import {length,len} from '../../content/courses'
import {raised} from '../../content/classes'
import {isDrawn} from '../../content/drawn'
import {asLaid} from '../../content/small'
import {drawnFor,floorAt} from '../../content/small'
import {cut,shortened} from '../../content/jumpoff'
import {newest} from '../../web/riding-core'
import {calendar,places} from '../../content/season-plan'
import {classes,courseOf,turned} from '../../web/contest'
import {faceOff,sameRing} from '../../web/interface/face-off'
import {skills} from '../../tools/riding/players'
import {clear,round} from '../../tools/riding/round'
import {measured} from '../../web/career/riding'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),none:string[]=[]
let rode=0,share=0,n=0
for(const site of stops.keys())for(const c of [coursesAt(site)[0],coursesAt(site)[2]]){
 if(!shortened(c)){none.push(c.id);continue}
 const j=cut(c),jumps=j.g.slice(1,-1);n++;share+=j.len/c.len
 assert.ok(jumps.length>=6&&jumps.length<=9,c.id);// Hamburg's finish stands six metres nearer than planned at first, for room to pull up: .825 of its 394 metres are ridden again.
 assert.ok(j.len>200&&j.len<c.len*.83,c.id+' is shorter')
 assert.ok(jumps.every(g=>c.g.includes(g)),'The same fences, the same numbers');assert.deepEqual([...jumps].sort((a,b)=>c.g.indexOf(a)-c.g.indexOf(b)),jumps)
 assert.ok(jumps.every((g,i)=>g.part<2||jumps[i-1].num===g.num),'Combinations stay whole')
 assert.ok(j.route.every((p,i)=>!i||len(p,j.route[i-1])<1.1),c.id+' has a hole in the track');assert.ok(Math.abs(length(j.route)-j.len)<1e-6)
  // On a real plan start and finish lie where the ring had room, and the way back can cross their line again. In a narrow
  // ring one rides past a wing at the length of an arm and a pole, as in the real one.
  for(const g of j.g.filter(g=>g.k||!isDrawn(c))){let times=0,inside=false;for(const p of j.route){const near=len(p,g.p)<g.w/2+(asLaid(c.id)?1.4:floorAt(site).tight?.5:isDrawn(c)?2.7:3.6);if(near&&!inside)times++;inside=near}assert.equal(times,1,c.id+' passes fence '+g.num+' once')}
 for(const tall of [120,160])for(const x of [false,true]){const h=raised(j,tall,x);assert.equal(courseAt(site,h.id),h,'A stored ride finds it: '+h.id);visit(h,site,0,false)}
 // A course that is drawn for its ring was never ridden on the first riding, so today's has the word.
 // On a quay forty metres wide one in four may come to grief.
 // One in four may stop once at open water, which stands in the jump-off of Aachen only.
 if(isDrawn(c)){const wet=j.g.some(g=>g.k===2),r=[1,2,3,4].map(seed=>round(visit(raised(j,110),site,0,stops[site].sand),skills.near,{seed}));const dry=r.filter(q=>!q.stops);const quay=!!floorAt(site).tight;assert.ok(r.filter(q=>q.status===1&&q.stops<=+wet).length>=(quay?3:4)&&dry.length>=(wet||quay?3:4)&&dry.every(q=>q.faults<=8)&&r.filter(clear).length>=2,c.id+': '+r.map(q=>q.faults));continue}
 for(const horse of [0,1,2]){
  const run=new Run(wasm,j,horse,0);for(let i=0;i<j.limit*170&&!run.finished;i++){const cmd=empty();cmd[6]=0;if(i<3)cmd[5]=1;run.step(cmd)}
  const r=run.finish().result;assert.deepEqual([r.status,r.score],[1,0],c.id+' with horse '+horse);rode++
 }
}
assert.ok(none.length<2,'Without one: '+none)
// The real rings came with today's riding, and nobody ever rode them on the one before.
const tried=new Set<string>(),day={version:22,mount:{...neutral,power:62,scope:66,care:58,courage:60},fatigue:0}
// The riding of that day stops the horse at the rail of a field, so a ring in its real size is ridden on today's.
// In every show with a jump-off it is another course than each first round of
// that show, and it belongs to the round just ridden.
for(const s of calendar(1).filter(s=>!places[s.place].land)){
 const list=classes(s),first=list.map(k=>courseOf(s,1,k).id.replace(/h\d+/,''))
 for(const k of list.filter(k=>k.stages>1&&(k.kind==='grandprix'||k.kind==='jumpoff'))){
  const a=courseOf(s,1,k,0),b=courseOf(s,1,k,1);if(!b.id.includes('j')){assert.ok(none.some(id=>a.id.startsWith(id)));continue}
  assert.ok(!first.includes(b.id.replace(/h\d+/,'')));for(const g of b.g.slice(1,-1))assert.ok(a.g.some(q=>q.num===g.num&&q.part===g.part&&len(q.p,g.p)<1e-9),s.id+': fence '+g.num+' has not moved')
 }
 // A new rider has something to ride on Sunday at every national show, and it is
 // not the ground plan of any other class there: a part of the big course, without
 // water and without a treble, with a jump-off of its own.
 if(!s.level){
  const small=list.filter(k=>k.day===4&&k.need<=120);assert.equal(small.length,1);const c=courseOf(s,1,small[0]),g=c.g.filter(g=>g.k)
  // The small course of a drawn venue may be short, where its question is a tight turn or a line of three.
  assert.ok(sundayOf(coursesAt(places[s.place].site!)),stops[places[s.place].site!].city+' has a small course');assert.equal(first.filter(id=>id===c.id.replace(/h\d+/,'')).length,1,'Nobody else rides it');assert.equal(c.id.endsWith('x'),turned(s,1))
  // In a ring of forty by eighty metres there is room for eight.
  const tight=(drawnFor(c.id)?.half??44)<30;assert.ok(g.every(g=>g.k===1&&g.part<3&&g.h<=1.2)&&g.length>(tight?7:8)&&g.length<14&&c.len>(tight?285:295)&&c.len<560,c.id);assert.deepEqual([...new Set(g.map(q=>q.num))],Array.from({length:new Set(g.map(q=>q.num)).size},(_,i)=>i+1),'Numbered from one')
  const off=courseOf(s,1,small[0],1);assert.ok(off.id.includes('sj')&&off.mode===3&&off.len<c.len*.85,off.id)
  for(const q of [c,off]){assert.equal(courseAt(places[s.place].site!,q.id),q,'A stored ride finds it: '+q.id);if(!tried.has(q.id)){tried.add(q.id);const at=places[s.place].site!,r=[1,2].map(seed=>(drawnFor(q.id)?.outline?ridden(visit(q,at,0,stops[at].sand),{...day,version:measured},'good',{seed}):ridden(visit(q,places[s.place].site!,0,stops[places[s.place].site!].sand),/^[a-z]+3\d\d/.test(q.id)?{...day,version:newest(0)}:day,'good',{seed})).result);const fine=(r:{status:number,score:number})=>r.status===1&&r.score<=8;/* a real hall is tighter: one of them may be sent out there */assert.ok(asLaid(q.id)?r.some(fine):r.every(fine),q.id+' is rideable: '+r.map(r=>r.status+'/'+r.score))}}
 }
}
console.log(`${n} jump-offs, ${Math.round(share/n*100)}% of the first round on average, ${rode} rides clear`)
// --- The page before it ----------------------------------------------------------------
// The ring of the first round still stands there, and the two meet in it for the first picture. So
// it has to be known as the same place, and there has to be room for both between its fences.
{
 let pairs=0
 for(const s of calendar(2)){const at=places[s.place];if(at.land)continue
  for(const k of classes(s))if(k.kind==='grandprix'||k.kind==='jumpoff'){
   const [a,b]=[0,1].map(i=>visit(courseOf(s,2,k,i),at.site!,0,at.sand,at.site===0&&k.kind==='grandprix'))
   assert.ok(sameRing(a,b),s.id+' '+k.id+': the jump-off is in the ring of its round')
   if(pairs++%12===0)assert.ok(faceOff(a,16/9,true)?.his,s.id+' '+k.id+': room for the two')
  }}
 assert.ok(pairs>100)
 const other=visit(coursesAt(1)[0],1,0,stops[1].sand);assert.ok(!sameRing(other,visit(coursesAt(2)[0],2,0,stops[2].sand)),'Another town is another ring')
}

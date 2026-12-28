// The courses that are drawn for the ring of a venue: they fit into it, every
// distance is the one that was meant, no way leads through a fence, and what was
// ridden there before is still found and still ends the same.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {courseAt,coursesAt,formerly,stops,visit} from '../../content/circuit'
import {raised,sixbars} from '../../content/classes'
import {len,length} from '../../content/courses'
import {whole} from '../../content/distances'
import {designs} from '../../content/designs'
import {dash,drawnAt,nightAt,stations} from '../../content/drawn'
import {cut,shortened,shortWays} from '../../content/jumpoff'
import {homeCourse} from '../../content/exercises'
import {atHome} from '../../content/home'
import {homeDash} from '../../content/home-dash'
import {asLaid,barsUp,floorOf,inside as within,planned} from '../../content/small'
import {sunday,sundayOf} from '../../content/sunday'
import {goldTime} from '../../content/pace'
import {Run} from '../../web/run'
import {empty,hash} from '../../web/sim'
import {checked,fresh} from '../../web/vault'

for(const site of Object.keys(designs).map(Number).filter(drawnAt)){
 const four=coursesAt(site),ring=planned[site],{half,north}=ring??{half:44,north:59},bare=ring?.outline?105:70;assert.equal(four.length,4)
 for(const c of [...four,sunday(four[0])]){
  const d=designs[site].find(q=>q.id===c.id)!,jumps=c.g.slice(1,-1);assert.equal(jumps.length,d.lines.flat().length)
  // No long stretch of bare sand. On a lawn as large as a real one the way from one end to the other is a gallop.
  let at=0,was=0
  for(const g of c.g){let b=at,m=Infinity;for(let i=at;i<c.route.length;i++){const q=len(c.route[i],g.p);if(q<m-1e-9){m=q;b=i}if(m<.3&&q>3)break}at=b;const go=length(c.route.slice(0,at+1));assert.ok(m<.3,c.id+' misses fence '+g.num);assert.ok(go-was<(asLaid(c.id)?86:bare),c.id+' has '+Math.round(go-was)+' m of sand before '+g.num);was=go}
  let k=0
  for(const row of d.lines){const s=stations(row);row.forEach((f,i)=>{if(i)assert.ok(Math.abs(len(jumps[k+i].p,jumps[k].p)-s[i])<1e-6&&Math.abs(s[i]-s[i-1]-(row[i-1].l??0)-(f.more??0)-whole[f.strides!-1])<1e-9)});k+=row.length}
  for(const q of [c,...shortened(c)?[cut(c)]:[]]){
   // One that is laid as it stood in a real ring goes closer to the boards, but never into them.
   const near_=asLaid(q.id)
   assert.ok(q.route.every(([x,y])=>near_?within(floorOf(q),x,-y)>1.7:ring?.outline?within(ring,x,-y)>1.7:Math.abs(x)<half-3&&y<north-3&&y>-56),q.id+' leaves the ring')
   assert.ok(q.route.every((p,i)=>!i||len(p,q.route[i-1])<1.1),q.id+' has a hole in the track');assert.ok(q.question)
   // Between the sea and the houses of a quay a horse passes the standard of a fence that he has jumped.
   for(const g of q.g)if(g.k){let n=0,inside=false;for(const p of q.route){const near=len(p,g.p)<(near_?2.9:ring?.tight?2.6:ring?.outline?2.9:4.4);if(near&&!inside)n++;inside=near}assert.equal(n,1,q.id+' passes fence '+g.num+' once')}
   for(const x of [false,true]){const h=raised(q,130,x);assert.equal(courseAt(site,h.id),h,h.id)}
  }
  // Whoever wants to win the jump-off has a turn to dare.
  if(shortened(c))assert.ok(shortWays(c,cut(c)).some(q=>q.metres>3),c.id+' offers no choice')
 }
 assert.ok(goldTime(four[3],0)>60)
 const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),rides=[]
 // The small course of a Sunday was the old plan that sundayOf picks: in Miami Beach the derby.
 const small=raised(sunday(sundayOf(formerly(site))!),120,true).id
 // A hall that has moved keeps what was ridden in the one before.
 const from=stops[site]?.was??site
 for(const id of ['masters'+from,'gp'+from+'mh130',small,'a']){
  const c=visit(courseAt(site,id)!,site,1,true),run=new Run(wasm,c,1,0);while(!run.finished&&run.s[0]<c.limit*132){const m=empty();m[6]=0;if(run.s[0]<3)m[5]=1;run.step(m)}
  rides.push(run.finish())
 }
 assert.ok(!four.some(c=>formerly(site).some(q=>q.id===c.id)))
 const save=checked({...fresh(),rides});save.rides.forEach((r,i)=>{assert.equal(hash(r.c),rides[i].hash);const shown=new Run(wasm,r.c,r.horse,0,0,0,r);shown.seek(r.ticks);assert.equal(shown.s[27],rides[i].result.score)})
}
// The short courses: found again by their names, inside their ring, two turns to dare.
for(const [site,quick] of [...Object.keys(designs).map(k=>[+k,dash(+k)] as const),[-1,homeDash(110)] as const]){
 if(!quick||site===99)continue
 const ring=site<0?{half:42,north:57}:planned[site]??{half:44,north:59}
 assert.ok(quick.len<(asLaid(quick.id)?350:260)&&shortWays(quick,quick).filter(q=>q.metres>3).length>1,quick.id+' has nothing to dare')
 const close=asLaid(quick.id)
 assert.ok(quick.route.every(([x,y])=>close?within(floorOf(quick),x,-y)>1.9:'outline' in ring&&ring.outline?within(ring,x,-y)>1.7:Math.abs(x)<ring.half-3&&y<ring.north-3&&y>-56),quick.id+' leaves the ring')
 for(const g of quick.g)if(g.k){let n=0,inside=false;for(const p of quick.route){const near=len(p,g.p)<(close?2.9:4.4);if(near&&!inside)n++;inside=near}assert.equal(n,1,quick.id+' passes fence '+g.num+' once')}
 if(site<0){assert.equal(homeCourse(quick.id),quick);assert.ok(atHome(quick)&&!homeCourse('dash-home-333'));continue}
 assert.equal(courseAt(site,quick.id),quick);assert.equal(courseAt(site,quick.id+'h120x'),raised(quick,120,true));assert.ok(!coursesAt(site).includes(quick))
}
// The first evening: eight fences, five in the jump-off, the widest last, all in the ring.
{
 const c=nightAt(5)!,j=cut(c),{half,north}=planned[5];assert.equal(c.g.length-2,8);assert.equal(j.g.length-2,5);assert.ok(c.g.at(-2)!.h===Math.max(...c.g.map(g=>g.h))&&c.g[1].h<c.g.at(-2)!.h-.2)
 for(const q of [c,j]){assert.ok(q.route.every(([x,y])=>Math.abs(x)<half-3&&y<north-3&&y>-56),q.id);for(const x of [false,true]){const h=raised(q,120,x);assert.equal(courseAt(5,h.id),h)}}
 assert.ok(!coursesAt(5).includes(c)&&c.len<300)
}
// The six bars stand inside a small ring too, with room to pull up behind the last. The ring in Bercy is too short
// for them, and no show there has the class.
for(const north of [undefined,...new Set(Object.values(planned).map(barsUp).filter(n=>n>30))]){
 const c=sixbars(165,north),last=c.g.at(-2)!.p[1]
 assert.equal(courseAt(5,c.id),c)
 if(north!==undefined)assert.ok(last<=north-14&&c.route.at(-1)![1]<=north-7&&c.spawn[1]>-59,c.id)
}
assert.equal(courseAt(5,'bars165n77'),undefined);assert.equal(sixbars(165).route[0][1],-47)
console.log('ok drawn courses')

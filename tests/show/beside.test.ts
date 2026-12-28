// Whoever rides past the next fence is not told that all is well. A ride on its line never
// counts as beside it, and one that is beside it hears one sentence about that and no praise.
import {strict as assert} from 'node:assert'
import {empty,nearest} from '../../web/sim'
import {field} from '../../web/show'
import {Beside} from '../../web/show/beside'
import {Booth} from '../../web/show/booth'
import {fromSingle} from '../../web/show/from-single'
import type {Gate} from '../../content/courses'
import {again,klass} from './rides'

// He stays where he is for that half a minute, so it has to be a place with some way to go: in front of a fence they are quiet.
const apart=(a:Gate,b:Gate)=>Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])>24
let heard=0,rides=0,found=0
for(const site of [0,1])for(const r of klass(site,1,2,site+3)){
 rides++
 const sit=fromSingle(r.c,0,{name:'Elena Vardis',team:'GRE',horse:'Thalia'},field(r.c,0,1),'first')!
 const run=again(r),booth=new Booth(r.c,sit,`beside${site}${rides}`),beside=new Beside(),away=new Beside(),s=run.s
 let j=0,fences=0,from=0,to=0,own=0,far=0
 while(!run.finished&&s[0]<r.ticks){
  run.step(empty(),e=>{booth.event(e,s);if(e.type===4)fences++;if(e.type===4&&fences===4)from=s[0]+60;if(e.type===3&&fences===6)to=s[0]})
  // In a live ride the ride itself knows this point.
  j=nearest(run.path,s[1],s[2],j)
  if(beside.look(s,run.path[j],r.c))own++
  // The same ride, as if the line lay twenty metres farther to the side.
  const p=run.path[j];if(p&&away.look(s,[p[0]+20,p[1]],{...r.c,g:r.c.g.map(g=>({...g,p:[g.p[0]+400,g.p[1]] as [number,number]}))}))far++
  booth.step(s,undefined,!!from&&!to)
 }
 assert.equal(own,0,'on his line');assert.ok(far>200,'and beside it')
 const said=booth.said.filter(q=>q.at>from+30&&q.at<to&&q.on!=='after')
 assert.ok(from&&to>from,'two fences');heard+=booth.said.filter(q=>q.group==='lost'&&q.at>from&&q.at<to).length
 assert.ok(booth.said.filter(q=>q.group==='lost').length<=1);assert.ok(said.every(q=>['lost','still','rail','rub','recap','later','wet','foot','deep','long','look','slip','stumble','spook','cost','rule'].includes(q.group)),said.map(q=>q.group+' '+q.text).join(' / '))
 // Whoever is lost for half a minute hears from them again, after ten seconds at the earliest, and nothing twice.
 {const booth=new Booth(r.c,sit,`gone${site}${rides}`),run=again(r),s=run.s;let since=0,alone=0
  while(!run.finished&&s[0]<r.ticks&&(!since||s[0]<since)){run.step(empty(),e=>{booth.event(e,s);if(e.type===4&&++alone>=2&&!since&&apart(r.c.g[e.index],r.c.g[e.index+1]))since=s[0]+60});booth.step(s)}
  const at=s.slice();for(;at[0]<since+36*120;at[0]++)booth.step(at,undefined,at[0]>since)
  const said=booth.said.filter(q=>q.at>since),still=said.filter(q=>q.group==='still');found+=+(still.length>0)
  assert.equal(new Set(said.map(q=>q.text)).size,said.length);for(const q of still)assert.ok(q.at-since>10*120,`${q.text} after ${(q.at-since)/120} s`)
  if(process.env.SAY)console.log(said.map(q=>`${((q.at-since)/120).toFixed(0)} s ${q.text}`).join(' | '))}
}
assert.equal(found,rides,`${found} of ${rides} are not left alone`)
assert.ok(heard===rides,`${heard} of ${rides}`);console.log(`beside ok, ${heard} of ${rides} rides beside the line heard of it`)

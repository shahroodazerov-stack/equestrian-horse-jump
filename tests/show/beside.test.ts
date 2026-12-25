// Whoever rides past the next fence is not told that all is well. A ride on its line never
// counts as beside it, and one that is beside it hears one sentence about that and no praise.
import {strict as assert} from 'node:assert'
import {empty,nearest} from '../../web/sim'
import {field} from '../../web/show'
import {Beside} from '../../web/show/beside'
import {Booth} from '../../web/show/booth'
import {fromSingle} from '../../web/show/from-single'
import {again,klass} from './rides'

let heard=0,rides=0
for(const site of [0,8])for(const r of klass(site,1,2,site+3)){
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
 assert.ok(booth.said.filter(q=>q.group==='lost').length<=1);assert.ok(said.every(q=>['lost','rail','rub','recap','later','wet','foot','deep','long','look','slip','stumble','spook','cost','rule'].includes(q.group)),said.map(q=>q.group+' '+q.text).join(' / '))
}
assert.ok(heard===rides,`${heard} of ${rides}`);console.log(`beside ok, ${heard} of ${rides} rides beside the line heard of it`)

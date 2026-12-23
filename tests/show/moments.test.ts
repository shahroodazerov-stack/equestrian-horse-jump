import {strict as assert} from 'node:assert'
import {read,Reader} from '../../web/show/moments'
import {empty} from '../../web/sim'
import {again,klass,describe} from './rides'

const tally:Record<string,number>={}
let rides=0,jumps=0
for(const [site,course] of [[0,0],[5,0],[20,2],[7,0]] as const)for(const rec of klass(site,course,process.env.FULL?40:10,3)){
 const run=again(rec),r=read(run,empty),kinds=r.moments.map(m=>m.kind),n=(k:string)=>kinds.filter(x=>x===k).length
 rides++;jumps+=r.jumps.length
 for(const k of kinds)tally[k]=(tally[k]??0)+1
 const count=(t:number)=>rec.events.filter(e=>e.type===t).length
 assert.equal(n('takeoff'),count(3));assert.equal(n('stop'),count(7));assert.equal(n('rail'),count(6));assert.equal(n('rub')+n('knock'),count(5));assert.equal(n('splash'),count(8))
 assert.ok(n('finish')+n('out')<=1&&n('start')<=1&&n('home')<=1&&n('clock')<=1)
 // Whoever lands has either jumped clear or left something behind.
 assert.equal(n('clear')+n('land'),count(12))
 for(const m of r.moments.filter(q=>q.kind==='clear'))assert.ok(!m.jump!.down&&!m.jump!.wet)
 for(let i=1;i<r.moments.length;i++)assert.ok(r.moments[i].tick>=r.moments[i-1].tick)
 const end=r.moments.at(-1)!
 if(rec.result.status===1){assert.equal(end.kind,'finish');assert.equal(+end.faults.toFixed(1),+rec.result.score.toFixed(1))}
 // Clean jumps have air, touched ones have none.
 for(const j of r.jumps)if(j.kind==='vertical'||j.kind==='oxer'){
  assert.ok(j.touched?j.air<=1e-4:j.air>=-1e-4,`${j.label} touched ${j.touched} air ${j.air}`)
  assert.ok(j.peak>.2&&j.peak<3&&j.land-j.lift>60)
 }
 // The approach is announced once for each effort, before the take-off.
 for(const j of r.jumps)assert.ok(r.moments.some(m=>m.kind==='approach'&&m.gate===j.gate&&m.tick<=j.lift)||j.part>1||j.room<16,`No approach to ${j.label}`)
 // Reading twice gives the same story, and taking it in pieces loses nothing.
 const live=new Reader(rec.c),copy=again(rec),parts=[]
 while(!copy.finished&&copy.s[0]<rec.ticks){copy.step(empty(),e=>live.event(e,copy.s));live.step(copy.s);parts.push(...live.take())}
 assert.deepEqual(parts,r.moments)
 if(process.env.SAY){
  console.log('\n'+rec.c.name,'horse',rec.horse,describe(rec))
  for(const m of r.moments)if(m.kind!=='takeoff')console.log(m.clock.toFixed(1).padStart(6),m.kind.padEnd(9),m.jump?.label??'',m.kind==='clear'||m.kind==='land'?`${m.jump!.kind} air ${(m.jump!.air*100).toFixed(1)}cm spot ${m.jump!.spot.toFixed(2)} aid ${m.jump!.aid.toFixed(2)} danger ${m.jump!.danger.toFixed(2)} bal ${m.jump!.balance.toFixed(2)} v ${m.jump!.speed.toFixed(1)} strides ${m.jump!.strides}/${m.jump!.walked}${m.jump!.related?' line':''} turn ${m.jump!.turn.toFixed(0)} r ${m.jump!.radius.toFixed(0)} straight ${m.jump!.straight.toFixed(0)}`:'','f',m.faults,'pace',m.pace.toFixed(1),m.why??'')
 }
}
console.log(rides,'rides,',jumps,'jumps',tally)

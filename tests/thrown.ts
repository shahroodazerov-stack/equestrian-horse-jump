import {strict as assert} from 'node:assert'
import * as T from 'three'
import {thrown,type Ground} from '../web/thrown'
import type {Impression} from '../web/footing'

// Every picture's flight is fixed when it leaves, so any order of frames
// and any seek must fill the buffers alike.
const step=(tick:number,limb=0,more:Partial<Impression>={}):Impression=>({x:3,v:-2,dir:.4,tick,limb,speed:6,...more})
const read=(o:ReturnType<typeof thrown>)=>{
 const g=o.mesh.geometry as T.InstancedBufferGeometry,n=g.instanceCount
 return ['home','push','trait','tone'].map(k=>Array.from(g.getAttribute(k).array.slice(0,4*n)))
}
for(const low of [false,true])for(const ground of ['water','sand','turf'] as Ground[]){
 const o=thrown(low,3,()=>({ground,y:.5}))
 const count=(m:Impression,tick:number)=>{o.clear();o.strike(m);o.draw(tick);return read(o)[0].length/4}
 const walk=count(step(100,0,{speed:1.6}),110),canter=count(step(100),110),landing=count(step(100,1,{landing:true}),110)
 assert.ok(walk<canter&&canter<landing,ground+' '+[walk,canter,landing])
 // The push-off adds its own once the foot has left.
 const m=step(100)
 o.clear();o.strike(m);o.draw(110);const before=read(o)
 m.off=124;m.releaseDir=.45;o.draw(120);assert.deepEqual(read(o),before)
 o.draw(126);const after=read(o)
 assert.ok(after[0].length>before[0].length)
 o.clear();o.strike({...m});o.draw(126);assert.deepEqual(read(o),after)
 const [home,push,trait,tone]=after,fall=(o.mesh.geometry as T.InstancedBufferGeometry).getAttribute('fall').array;let drips=0
 for(let i=0;i<home.length;i+=4){
  // Water also drips off the horse, later and further on, and falls to the ground there.
  if(fall[i/4]>0){
   drips++;const wait=(home[i+3]-100)/120,far=Math.hypot(home[i]-3,home[i+2]-2),high=home[i+1]-.5
   assert.ok(wait>.1&&wait<1.7&&Math.abs(far-6*wait)<1.05,'a drip leaves the horse where it will be: '+[wait,far])
   assert.ok(high>.2&&high<1.1&&Math.abs(high-fall[i/4])<1e-4&&trait[i+2]>=Math.sqrt(high/4.905),'a drip reaches the ground')
   assert.ok(push[i+3]>0&&trait[i]<.01&&Math.floor(trait[i+3])===15&&tone.slice(i,i+4).every(v=>v>=0&&v<=1.3));continue
  }
  assert.ok(Math.hypot(home[i]-3,home[i+2]-2)<.12&&home[i+1]>=.5&&home[i+1]<.6&&home[i+3]>=100)
  assert.ok(push[i+1]>0&&push[i+1]<9&&push[i+3]>0)
  assert.ok(trait[i]>0&&trait[i+1]<.7&&trait[i+2]>0&&trait[i+2]<2&&trait[i+3]<16)
  assert.ok(tone.slice(i,i+4).every(v=>v>=0&&v<=1.3))
 }
 assert.equal(drips>0,ground==='water');assert.ok(drips<=(low?15:31))
 // A full course never outgrows the buffer.
 o.clear()
 for(let i=0;i<400;i++){o.strike(step(200+i*12,i%4,{off:210+i*12}));o.draw(215+i*12)}
 const g=o.mesh.geometry as T.InstancedBufferGeometry
 assert.ok(g.instanceCount<=g.getAttribute('home').count)
 o.clear();assert.equal(g.instanceCount,0);assert.equal(o.mesh.visible,false)
 console.log({low,ground,walk,canter,landing,pushoff:after[0].length/4-before[0].length/4})
}

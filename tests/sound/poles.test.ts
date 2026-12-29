// A pole of the newest riding is heard as it moves. The leg that touches it is told once and
// as hard as it was, it sounds each time the pole drops back into its cups, and nothing
// sounds of one that hangs still. One that falls slips over the edge of its cups first.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {round} from '../../tools/sound/today'
import {Impacts,type Hit} from '../../web/impacts'
import {setWorld} from '../../web/physics/module'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'

setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
let stayed=0,fell=0,drops=0
const forces:number[]=[]
// Whoever touches a pole there today: the courses change, and with them who does. So it goes on from one
// ride to the next until enough of them have been touched.
const enough=()=>stayed>3&&fell>1&&drops>6
for(const [site,course,seed] of [[0,1,5],[2,0,6],[9,0,2],[6,0,5],[1,0,5],[3,0,2],[7,0,6],[8,0,8],[4,0,3],[5,0,4],[10,0,3],[11,0,6],[2,1,3],[4,1,5],[0,2,4]]){
 if(enough())break
 const ride=round(site,course,'near',seed),{c}=ride,core=new WebAssembly.Module(readFileSync('public/'+coreFile(ride.version!)))
 const go=()=>{
  const run=new Run(core,c,ride.horse,ride.help,ride.fatigue,ride.start,ride),fx=new Impacts(),touched:{tick:number,gate:number}[]=[]
  while(!run.finished&&run.s[0]<ride.ticks){
   run.step(empty(),e=>{fx.event(e,c,run.s);if(e.type===5&&!touched.some(t=>t.gate===e.index&&e.tick-t.tick<60))touched.push({tick:e.tick,gate:e.index})})
   fx.step(c,run.s,run.rails)
  }
  return {run,touched,hits:fx.hits.filter(h=>h.kind==='wood'||h.kind==='cup'),stand:fx.answers.list}
 }
 const {run,touched,hits,stand}=go()
 const within=(h:Hit,t:number,most:number)=>h.tick>=t&&h.tick<=t+most
 for(const h of hits)assert.ok(touched.some(t=>within(h,t.tick,200)),`${h.kind} ${h.how} at ${h.tick}: nobody has touched a pole`)
 for(const [i,t] of touched.entries()){
  // What is heard from the touch of the next fence on belongs to that one: in a combination it comes within the same second.
  const own=hits.filter(h=>within(h,t.tick,Math.min(200,(touched.slice(i).find(n=>n.gate!==t.gate)?.tick??Infinity)-t.tick-1))),blow=own.filter(h=>h.how==='hit'),down=Math.abs(run.s[64+t.gate]),over=own.filter(h=>h.how==='over'),back=own.filter(h=>h.how==='seat')
  assert.ok(blow.length>0&&blow[0].tick-t.tick<=5,'the leg is heard at once')
  forces.push(blow[0].force!);drops+=back.length
  // A hind leg can meet what is left of a fence whose pole lies in the grass already: that one was heard with the first touch.
  if(down&&down<t.tick&&touched.slice(0,i).some(n=>n.gate===t.gate))continue
  if(down){fell++;assert.equal(over.length,1);assert.ok(over[0].tick-down<=1)
   // The far pole of an oxer can be knocked by the one that falls or by a hind leg at any time, and drops back by itself.
   // A hind leg may still meet the pole below, or the one that falls does, a fifth of a second later at the soonest. That one drops back.
   // And the pole below may have been rocking in its cups since the blow: then it goes on doing so, a drop every seventh of a second or sooner.
   const rocks=(h:Hit):boolean=>back.some(b=>b.back===h.back&&b.tick<h.tick&&h.tick-b.tick<=18&&(b.tick<over[0].tick||rocks(b)))
   assert.ok(back.every(h=>h.back!==over[0].back||h.tick<=over[0].tick+2||h.tick>=over[0].tick+24||rocks(h)||blow.some(b=>b.tick>over[0].tick&&b.tick<h.tick)),'out of its cups it cannot drop into them')
  }
  else{
   stayed++;assert.equal(over.length,0)
   assert.ok(back.every(h=>h.tick-t.tick>3),'a drop comes after the blow')
   // The stand breathes in when a pole rocks, or claps when it was the last one and held.
   // Who gasped at the way he left the ground, less than a second before, does not do it twice.
   if(blow[0].force!>.3&&back.length)assert.ok(stand.some(a=>a.tick>t.tick-90&&a.tick<t.tick+70&&(a.kind==='cheer'||a.force>.3)),'the stand has seen it rock')
  }
  for(const h of own)for(const l of layers(h,new Takes()))assert.ok(l.group!=='rattle','no rattle from a tin')
 }
 // The same ride a second time sounds the same.
 assert.deepEqual(go().hits.map(h=>[h.tick,h.kind,h.how,h.force]),hits.map(h=>[h.tick,h.kind,h.how,h.force]))
}
assert.ok(enough(),`${stayed} stayed, ${fell} fell, ${drops} dropped back`);assert.ok(Math.max(...forces)-Math.min(...forces)>.2,`not all the same: ${forces}`)
console.log({stayed,fell,drops,forces:forces.map(f=>+f.toFixed(2))})

// The tail after a landing (web/jump/tail-calm.ts). It may stream up behind him while he falls, but it does not stand
// over the croup like a hook afterwards, it comes down with him, and it stays near the width of his quarters.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {Happens} from '../../content/ride-events'
import {follow} from '../../web/horse/life'
import {calm,fenceIn,most,soft} from '../../web/jump/tail-calm'
import {pair} from '../../web/pair'
import {setWorld} from '../../web/physics/module'
import {ridden} from '../../tools/shoot/scripted'
// ---- By itself ------------------------------------------------------------------
for(const limit of [most.up,most.side]){let last=soft(-1,limit);for(let x=-1;x<1;x+=.01){const y=soft(x,limit);assert(y>=last-1e-9&&y-last<=.0101&&Math.abs(y)<=limit[1]);last=y}assert.equal(soft(limit[0]*.9,limit),limit[0]*.9)}
const rope=(way:(j:number)=>number[])=>{const l=new Float32Array(36);for(let j=0,p=[0,1.4,0];j<12;j++){l.set(p,3*j);const d=way(j),n=Math.hypot(...d);p=p.map((x,i)=>x+.08*d[i]/n)}return l}
const steps=(l:Float32Array)=>Array.from({length:11},(_,j)=>Math.hypot(...[0,1,2].map(k=>l[3*j+3+k]-l[3*j+k])))
const hangs=rope(j=>[-1,-j*.4,.05]);assert.deepEqual(calm(hangs.slice(),1,12,7),hangs,'a tail that hangs is touched')
const hook=rope(j=>[-1,j*.6,.5]);assert.deepEqual(calm(hook.slice(),1,12,1),hook,'a horse that walks is touched')
assert(fenceIn(-.4,.85,0)===0&&fenceIn(0,.85,0)===1&&fenceIn(-1e-9,.85,0)>.99&&fenceIn(.45,.85,0)===1&&fenceIn(1.1,.85,0)===0&&fenceIn(Infinity,0,0)===0)
// In a short double the clock of the landing ends where that of the next flight begins, and so does the hold.
for(const flight of [.2,.35,.8]){assert.equal(fenceIn(.37,.8,.9),0);assert.equal(fenceIn(-flight,flight,1),0)}
const laid=calm(hook.slice(),1,12,7);assert(steps(laid).every((x,j)=>Math.abs(x-.08)<1e-4),'hair changes its length');assert(laid[34]<hook[34]-.3&&laid[34]<1.4+.2*.9&&Math.abs(laid[35])<=most.side[1]+1e-6)
// ---- On the horse ---------------------------------------------------------------
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const model=await mare(false),v=new Vector3(),croup=new Vector3()
// The nine ropes on the newest ridings. The lighter tail that phones show has no such limit yet: tail-rebound.ts and
// tail-challenge.ts ask that its ends fan out after the landing.
for(const [version,light] of [[25,false],[26,false]] as [number,boolean][]){
 const run=ridden({rider:'good',seed:1,site:5,tall:150,most:3000,version}),a=pair(model,0,run.course.mode,light,run.course),lands=run.rec.events.filter(e=>e.type===Happens.Landing).slice(0,4);assert(lands.length>2)
 let high=-9,wide=0,late=-9,leap=0
 for(const e of lands)for(let t=e.tick-120;t<=e.tick+60;t+=2){
  run.seek(t);const s=run.s;follow(a.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps},s)
  a.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt());if(t<e.tick)continue
  a.root.updateMatrixWorld(true);const m=a.root.matrixWorld.elements,k=a.horse.skeleton,p=k.bones.findIndex(b=>b.name==='Pelvis');croup.set(-.55,1.62,0).applyMatrix4(k.boneInverses[p]).applyMatrix4(k.bones[p].matrixWorld)
  let top=-9,aside=0;for(const x of a.tail.ends){v.copy(x).applyMatrix4(a.tail.mesh.matrixWorld).sub(croup);top=Math.max(top,v.y);aside+=(v.x*m[8]+v.y*m[9]+v.z*m[10])/a.tail.ends.length}
  high=Math.max(high,top);wide=Math.max(wide,Math.abs(aside));if(t>e.tick+42)late=Math.max(late,top)
 }
 // From the landing until the hold has let go no end of a lock leaps: 25 cm in one tick once, where a piece came past the plumb line.
 {const {tick}=lands[0];let last:Vector3[]=[];for(let t=tick-30;t<tick+145;t++){
  run.seek(t);const s=run.s;follow(a.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps},s);a.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt())
  a.tail.ends.forEach((x,i)=>{if(last[i])leap=Math.max(leap,last[i].distanceTo(x))});last=a.tail.ends.map(x=>x.clone())
 }}assert(leap<.13,`the tail leaps by ${(100*leap).toFixed(0)} cm in a tick`)
 console.log(`riding ${version}${light?', light':''}: the ends at most ${(100*high).toFixed(0)} cm over the croup, ${(100*wide).toFixed(0)} cm to the side, and ${(100*late).toFixed(0)} cm from .35 s on. ${(100*leap).toFixed(0)} cm in the fastest tick`)
 assert(high<(light?.32:.24),'the tail stands up after a landing');assert(wide<(light?.40:.25),'it flies to the side');assert(late<-.10,'it does not come down with him')
}

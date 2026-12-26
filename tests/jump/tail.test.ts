// The tail over a fence (web/horse/tail-flight.ts): thrown up behind him, higher over a big fence than over a small one, and
// after the landing (web/jump/tail-calm.ts): it may stream up behind him while he falls, but it does not stand
// over the croup like a hook afterwards, it comes down with him, and it stays near the width of his quarters.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {Happens} from '../../content/ride-events'
import {follow} from '../../web/horse/life'
import {calm,fenceIn,most,soft} from '../../web/jump/tail-calm'
import {flight as flown} from '../../web/horse/tail-flight'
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
// Over the fence: nothing of it in the tick before the take-off nor in the tick of it, and no step where the forefeet touch.
{const him={drive:1,carriage:1,flag:0,wet:0},at=(touch:number,flight=.87,prepare=0)=>flown(touch,flight,prepare,3,him)
 assert(!at(Infinity)&&!at(.9)&&at(.3,.87,1)!.on===0&&at(-.87)!.on===0&&at(-.35,.35)!.on===0)
 for(const f of [0,.3,.7,1])assert(Math.abs(at(-1e-9)!.at(f)-at(0)!.at(f))<1e-6);assert(Math.abs(at(-1e-9)!.open-at(0)!.open)<1e-6)
 assert(at(-.43)!.size>at(-.35,.70)!.size+.2,'a small fence throws him as high as a big one')}
// ---- On the horse ---------------------------------------------------------------
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const model=await mare(false),v=new Vector3(),croup=new Vector3()
// The nine ropes on the newest ridings, and on 26 also the lighter tail that phones show.
for(const [version,light] of [[25,false],[26,false],[26,true]] as const){
 const run=ridden({rider:'good',seed:1,site:5,tall:150,most:3000,version}),a=pair(model,0,run.course.mode,light,run.course),lands=run.rec.events.filter(e=>e.type===Happens.Landing).slice(0,4);assert(lands.length>2)
 let high=-9,wide=0,late=-9,leap=0
 for(const e of lands)for(let t=e.tick-120;t<=e.tick+60;t+=2){
  run.seek(t);const s=run.s;follow(a.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps},s)
  a.pose(s,s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt());if(t<e.tick)continue
  a.root.updateMatrixWorld(true);const m=a.root.matrixWorld.elements,k=a.horse.skeleton,p=k.bones.findIndex(b=>b.name==='Pelvis');croup.set(-.55,1.62,0).applyMatrix4(k.boneInverses[p]).applyMatrix4(k.bones[p].matrixWorld)
  let top=-9,aside=0;for(const x of a.tail.ends){v.copy(x).applyMatrix4(a.tail.mesh.matrixWorld).sub(croup);top=Math.max(top,v.y);aside+=(v.x*m[8]+v.y*m[9]+v.z*m[10])/a.tail.ends.length}
  high=Math.max(high,top);wide=Math.max(wide,Math.abs(aside));if(t>e.tick+42)late=Math.max(late,top)
 }
 // At the highest point the hair flies: the ends are out behind him and not under the dock, and some of it is above the dock.
 {const e=lands[2],F=(run.seek(e.tick-10),run.s[43]),top=Math.round(e.tick-.45*F*120),out:number[]=[],down:number[]=[]
  let last:Vector3[]=[],far=0
  for(let t=top-90;t<=e.tick;t++){
   run.seek(t);const s=run.s;follow(a.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps},s);a.pose(s,s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt())
   a.tail.ends.forEach((x,i)=>{if(last[i])far=Math.max(far,last[i].distanceTo(x))});last=a.tail.ends.map(x=>x.clone())
   if(t===top)for(const x of a.tail.ends){out.push(-.905-x.x);down.push(1.49-x.y)}
  }
  const mean=(l:number[])=>l.reduce((a,x)=>a+x,0)/l.length
  console.log(`riding ${version}${light?', light':''}: at the highest point the ends are ${(100*mean(out)).toFixed(0)} cm behind the dock and ${(100*mean(down)).toFixed(0)} cm below it, the highest ${(-100*Math.min(...down)).toFixed(0)} cm above. ${(100*far).toFixed(0)} cm in the fastest tick`)
  assert(mean(out)>.6&&mean(down)<.75,'over the fence the tail hangs like a broom');assert(mean(down)>.35&&Math.min(...down)>.05,'over the fence the tail stands up like a plume, and from the riding camera it hides the rider');assert(far<.10,`on the way over the fence the tail leaps by ${(100*far).toFixed(0)} cm in a tick`)}
 // From the landing until the hold has let go no end of a lock leaps: 25 cm in one tick once, where a piece came past the plumb line.
 {const {tick}=lands[0];let last:Vector3[]=[];for(let t=tick-30;t<tick+145;t++){
  run.seek(t);const s=run.s;follow(a.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps},s);a.pose(s,s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt())
  a.tail.ends.forEach((x,i)=>{if(last[i])leap=Math.max(leap,last[i].distanceTo(x))});last=a.tail.ends.map(x=>x.clone())
 }}assert(leap<.10,`the tail leaps by ${(100*leap).toFixed(0)} cm in a tick`)
 console.log(`riding ${version}${light?', light':''}: the ends at most ${(100*high).toFixed(0)} cm over the croup, ${(100*wide).toFixed(0)} cm to the side, and ${(100*late).toFixed(0)} cm from .35 s on. ${(100*leap).toFixed(0)} cm in the fastest tick`)
 assert(high<.02,'the tail stands up after a landing');assert(wide<(light?.40:.25),'it flies to the side');assert(late<-.10,'it does not come down with him')
}

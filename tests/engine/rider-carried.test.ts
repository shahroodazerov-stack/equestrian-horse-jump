// A real stumble, a real slip and a real fall of riding 37. The rider goes with his weight, and not by leaps: his head, the farthest from what holds
// him, is never braked as only a drawing can be. He stays with the horse, and the same ride shows him the same again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {Happens as H} from '../../content/ride-events'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
import {Engine,setEngine} from '../../web/engine/engine'
import {setWorld} from '../../web/physics/module'
import {aFall} from '../a-fall'
import {ridden} from '../../tools/shoot/scripted'
import type {Way} from '../../web/horse/reactions'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const model=await mare(false),version=37
for(const {name,type,...ask} of [{name:'stumble',type:H.Stumble,land:203,seed:1,horse:3},{name:'slip',type:H.Slip,land:202,seed:5,horse:4},{name:'fall',type:H.Stumble}]){
 const run=name==='fall'?aFall(version).run:ridden({rider:'good',version,...ask}),e=run.rec.events.findLast(e=>e.type===type)!,p=pair(model,0,run.course.mode,true,run.course),way=p.way as Way
 const to=name==='fall'?run.rec.ticks+24:e.tick+300
 const film=(from=e.tick-30)=>{
  const at:Vector3[]=[],seat:Vector3[]=[],body:number[]=[],fell:boolean[]=[]
  for(let t=from;t<=to;t+=2){
   const on=Math.min(t,run.rec.ticks);if(run.s[0]!==on)run.seek(on);way.footed=run.footing;follow(way,run.rec,run.s,t/120);p.pose(run.s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(run.s),undefined,version);p.root.updateMatrixWorld(true)
   // Who comes off is in the world already.
   const bones=(p.root.getObjectByName('Rider suit') as never as {skeleton:{bones:{name:string,matrix:{elements:number[]}}[]}}).skeleton.bones,m=bones.find(b=>b.name==='Head')!.matrix as never
   const h=new Vector3(.30,.70,0).applyMatrix4(m);at.push(way.fell?h:h.applyMatrix4(p.root.matrixWorld));seat.push(new Vector3(0,1.45,0).applyMatrix4((p.root.getObjectByName('Spine') as never as {matrix:never}).matrix).applyMatrix4(p.root.matrixWorld));body.push(way.body??0);fell.push(!!way.fell)
  }
  return {at,seat,body,fell}
 }
 const one=film(),two=film()
 one.at.forEach((v,i)=>assert.ok(v.distanceTo(two.at[i])<.02,`picture ${i} is another the second time, by ${v.distanceTo(two.at[i])} m`))
 // Metres a second a second, in the weight that things have. Three pictures make one number, and as soon as he has some weight the first of them must have it too. Without weight only what comes before it counts here: after it he rides on as drawn, over whatever comes next. While the picture goes over from the drawn horse to his own body the back itself is thrown about.
 const g=(l:Vector3[])=>l.slice(2).map((q,i)=>q.clone().addScaledVector(l[i+1],-2).add(l[i]).length()*3600/9.81),head=g(one.at),seat=g(one.seat),first=one.body.findIndex(b=>b>0),most=(l:number[],own:(b:number)=>boolean)=>Math.max(0,...l.filter((_,i)=>own(one.body[i+1])&&(one.body[i+1]>0||i<first)&&(!one.body[i+1]||one.body[i]>0)&&!one.fell[i+2]))
 console.log(`${name}: on a horse who looks for his feet his head is braked with ${most(head,b=>b===1).toFixed(1)} g at the most, the saddle with ${most(seat,b=>b===1).toFixed(1)}. On the way there ${most(head,b=>b>0&&b<1).toFixed(1)} and ${most(seat,b=>b>0&&b<1).toFixed(1)}, before it ${most(head,b=>!b).toFixed(1)}`)
 // How hard the horse hits the ground to stay on his feet is his affair: the rider's head gets what the saddle gets, and not much more.
 // Before that, in the tick in which he slips, the pair stays where the ride has it, and the rider does not leap to one side.
 assert.ok(most(head,b=>!b)<2*most(seat,b=>!b)+2);
 assert.equal(most(one.body,()=>true),1);for(const part of [(b:number)=>b===1,(b:number)=>b>0&&b<1])assert.ok(most(head,part)<2*most(seat,part)+2)
 // The ride ends in the tick in which this one goes down, and after that only the clock goes on.
 // Does the horse go down from there, he goes on as he was, and does not sit up first. Two pictures before it and three after.
 if(name==='fall'){const last=one.fell.indexOf(true);assert.ok(last>0&&last<one.fell.length-5,'this one ends in a fall');const [there,under]=[head,seat].map(l=>Math.max(...l.slice(last-3,last+3)));console.log(`into the fall: ${there.toFixed(1)} g, the saddle ${under.toFixed(1)}`);assert.ok(there<under+2)}
 // He stays in the saddle, and no farther off it than his legs let him. Also when somebody jumps to the middle of it.
 for(const {at,seat,fell} of [one,film(e.tick+90)])at.forEach((v,i)=>{const l=v.distanceTo(seat[i]);assert.ok(fell[i]||l>.3&&l<1.25,`his head is ${l.toFixed(2)} m from the saddle`)})
}

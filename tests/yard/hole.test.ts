// The fence at home that goes up a hole while the ride goes on. First the engine: nothing
// else changes when it does, the horse jumps the new height, and the pole falls from it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rising} from '../../content/home'
import {neutral,type Mount} from '../../content/horse'
import {Happens,St,packAssists,presets,type Jump} from '../../content/ride-events'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
import {empty,type Controls} from '../../web/sim'
import {HomeRide,lap,mounted,round} from '../../web/yard/homeride'

const print=process.env.PRINT==='1',V=26,h=packAssists(presets.guided,V)
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const wasm=new WebAssembly.Module(readFileSync(`public/ride${V}.wasm`))
function out(mount:Mount={...neutral}){
 const run=new Run(wasm,mounted(),0,h,0,0,undefined,{version:V,mount});run.line=round();run.follow=true
 const home=new HomeRide(run),jumps:{i:number,h:number,j:Partial<Jump>}[]=[],falls:{tick:number,i:number,h:number}[]=[]
 const tick=()=>{const c=empty(),s=run.s;c[6]=h;c[1]=.25;if(s[5]<3&&s[0]%60===4)c[5]=1;run.step(c as Controls,e=>{home.event(e);if(e.type===Happens.Jumped&&e.jump)jumps.push({i:e.index,h:run.course.g[e.index].h,j:e.jump});if(e.type===Happens.Rail)falls.push({tick:e.tick,i:e.index,h:run.course.g[e.index].h})});home.step()}
 return {run,s:run.s,tick,jumps,falls}
}
// --- Building the same course again every two seconds changes no bit of the ride.
{
 const a=out(),b=out();for(let t=0;t<120*40;t++){a.tick();b.tick();if(t%240===100)(b.run.sim as unknown as {rebuilt(q?:number[][]):void}).rebuilt(b.run.rec.built)
  for(let k=0;k<192;k++)if(!Object.is(a.s[k],b.s[k]))assert.fail(`tick ${t} number ${k}: ${a.s[k]} and ${b.s[k]}`)}
 assert.ok(a.jumps.length>1);console.log('Built again 20 times on the way: the same ride to the last bit,',a.jumps.length,'jumps')
}
// --- The same approach, and just before it the pole goes to another height.
const strong:Mount={...neutral,power:78,scope:78,care:70,courage:75}
const over=(cm:number,mount=strong)=>{const q=out(mount);for(let t=0;t<120*3;t++)q.tick();q.run.setFence(rising,cm/100);for(let t=0;t<120*30&&!q.jumps.some(j=>j.i===rising);t++)q.tick();return {...q,first:q.jumps.find(j=>j.i===rising)}}
{
 const [low,high]=[110,140].map(cm=>over(cm));if(print)console.log(low.first,high.first)
 assert.equal(low.first!.h,1.1);assert.equal(high.first!.h,1.4)
 assert.ok(high.first!.j.peak!>low.first!.j.peak!+.15,`He goes up ${low.first!.j.peak!.toFixed(2)} m and ${high.first!.j.peak!.toFixed(2)} m`)
 console.log('Body over 1.10 up by',low.first!.j.peak!.toFixed(2),'m, over 1.40 by',high.first!.j.peak!.toFixed(2),'m, upwards',low.first!.j.up!.toFixed(2),'and',high.first!.j.up!.toFixed(2),'m/s')
}
// --- A pole at 1.40 falls from 1.40. A horse at its limit goes round and round until one goes.
{
 for(const [cm,power] of [[110,24],[140,50]]){const q=out({...neutral,power,scope:power,care:10,courage:99,trust:99});for(let t=0;t<120*3;t++)q.tick()
  q.run.setFence(rising,cm/100);q.run.line=lap();q.run.j=0;for(let t=0;t<120*300&&!q.falls.some(f=>f.i===rising);t++)q.tick()
  const f=q.falls.find(f=>f.i===rising),{rails}=q.run,n=q.jumps.filter(j=>j.i===rising).length;assert.ok(f,`${cm} never falls in ${n} jumps`);for(let t=0;t<240;t++)q.tick()
  const ys=[-30,0,20,40,80,200].map(d=>rails.at(rising,0,f.tick+d)?.y??cm/100)
  assert.ok(Math.abs(ys[0]-cm/100)<.03&&ys.at(-1)!<.6,`${cm}: ${ys.map(y=>y.toFixed(2))}`);console.log('A pole at',(cm/100).toFixed(2),'m falls at jump',n+1,ys.map(y=>y.toFixed(2)).join(' '))
 }
}

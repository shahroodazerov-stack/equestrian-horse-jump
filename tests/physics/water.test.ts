// Water that is waded through: it stays still when nothing is in it, none is lost, a leg
// makes rings, a fast one a wedge, and the bank sends them back.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {setWorld} from '../../web/physics/module'
import {Water,cell,cells} from '../../web/physics/water'
import {groundAt,type Course} from '../../content/courses'
import {inWater,trails,waterAt} from '../../content/country'
import {coursesAt} from '../../content/circuit'
import {stateSize} from '../../content/ride-events'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const c=trails.find(t=>t.land==='autumn')!
// Somewhere on the way where the water reaches four metres each way.
const [x,v]=c.route.find(([x,v])=>[[0,0],[4,0],[-4,0],[0,4],[0,-4]].every(([a,b])=>inWater(c,x+a,v+b)))!
type Way={speed?:number,ticks?:number,from?:number,feet?:(t:number)=>number,legs?:number,x?:number,v?:number}
// Four legs that stand or move ahead together. `feet` is how high they are over the bed.
function wade(w:Water,{speed=0,ticks=120,from=0,feet=()=>0,legs=1,x:x0=x,v:v0=v}:Way,look?:(s:Float32Array)=>void){
 const s=new Float32Array(stateSize)
 for(let t=1;t<=ticks;t++){
  s[0]=from+t;s[1]=x0;s[2]=v0+speed*(t/120);s[4]=speed;s[33]=groundAt(c,s[1],s[2]);s[19]=-1
  for(let k=0;k<4;k++){s[49+4*k]=k<legs?feet(t):2;s[50+4*k]=k*.2}
  w.step(s);look?.(s)
 }
 return w
}
const wet=(w:Water)=>[...w.rest!].flatMap((r,k)=>r>0?[k]:[]),sum=(w:Water)=>wet(w).reduce((n,k)=>n+w.high![k],0)
// 1. Still water stays still, and lies where the river is.
{
 const w=wade(new Water(c),{legs:0,ticks:240});assert.ok(w.near&&wet(w).length>2000)
 assert.ok(wet(w).every(k=>w.high![k]===0&&w.foam![k]===0));assert.equal(w.splashes.length,0)
 const {i,j}=w.square;for(let a=8;a<120;a+=16)for(let b=8;b<120;b+=16){const X=(i+a+.5)*cell,V=(j+b+.5)*cell,deep=Math.max(0,waterAt(c,X,V)!-groundAt(c,X,V)),had=w.rest![((j+b)&127)*cells+((i+a)&127)];assert.ok(Math.abs(had-deep)<.03,`${had} for ${deep}`)}
}
// 2. One hoof comes down: a crown, rings that go out as fast as the depth lets them, and
// then peace. All the while it is the same water.
{
 const level=waterAt(c,x,v)!-groundAt(c,x,v),w=new Water(c),far:number[]=[];let foam=0,sound=0
 wade(w,{ticks:420,feet:t=>t<20?.6:t<30?.6-.06*(t-20):0},s=>{const h=Math.abs(w.height(x+1,v));far.push(h);foam=Math.max(foam,...w.foam!);if(s[0]===60)sound=Math.max(...w.high!)})
if(process.env.SAY)console.log(level,sound,foam,far.filter((_,i)=>i%15===0).map(h=>+(h*1000).toFixed(2)).join(' '))
 assert.ok(w.splashes.length>0&&w.splashes[0].litres>.02&&w.splashes[0].up>1);assert.ok(foam>.05&&sound>.001)
 const came=far.findIndex(h=>h>.0004)-26,should=1/Math.sqrt(9.81*level)*120;assert.ok(came>should*.5&&came<should*1.6,`rings came after ${came} ticks, ${should} expected`)
 assert.ok(Math.max(...w.high!)<.25*sound,'it calms down')
 assert.ok(Math.abs(sum(w))*cell*cell<.004,`${sum(w)*cell*cell} m³ more than before`)
}
// A foreleg with the whole horse behind it throws many times what a step does, and higher.
{
 const down=(fall:number)=>{const w=wade(new Water(c),{ticks:100,feet:t=>t<20?.9:Math.max(0,.9-fall/120*(t-20))}),q=w.splashes.reduce((a,b)=>b.litres>a.litres?b:a);return {litres:q.litres,up:q.up}}
 const step=down(1.8),leap=down(5);assert.ok(leap.litres>5*step.litres&&leap.litres<25&&leap.up>1.5*step.up,JSON.stringify({step,leap}))
}
// 3. A leg drawn along leaves its wake behind it, and the water holds it back: four
// times as much at twice the speed.
{
 const drag=(speed:number)=>{const w=wade(new Water(c),{speed,ticks:90,v:v-speed*.4});const y=v-speed*.4+speed*.75,back=Math.max(...Array.from({length:20},(_,k)=>Math.abs(w.height(x+.1*(k%5),y-.3-.05*k)))),ahead=Math.abs(w.height(x,y+1.2));assert.ok(back>3*ahead&&back>.004,`${back} behind, ${ahead} ahead`);return w.drag}
 const a=drag(2),b=drag(4);assert.ok(a>10&&b/a>2.5&&b/a<6,`${a} N and ${b} N`)
}
// 4. Whatever a gallop does to it, it stays water. And it is the same every time, also
// after a jump back.
{
 const gallop=(w:Water,from=0)=>wade(w,{speed:11,ticks:140,from,legs:4,v:v-5,feet:t=>Math.max(0,.45*Math.sin(t*.4))},()=>{if(w.high)for(const k of [0,777,8000,16383])assert.ok(Number.isFinite(w.high[k])&&Math.abs(w.high[k])<=.6)})
 const a=gallop(new Water(c)),want=Array.from(a.high!),n=a.splashes.length;assert.ok(n>4)
 assert.deepEqual(Array.from(gallop(new Water(c)).high!),want);gallop(a);assert.deepEqual(Array.from(a.high!),want);assert.equal(a.splashes.length,n)
}
// 5. The open water of a ring has it, a ring without one does not.
{
 const all=[0,1,2,3,4,5,6,7,8,9].flatMap(n=>coursesAt(n)),pool=all.find(c=>c.g.some(g=>g.k===2)),dry=all.find(c=>c.g.length&&c.mode===0)??all[0],none={...dry,g:dry.g.filter(g=>g.k!==2)} as Course
 if(pool){const g=pool.g.find(g=>g.k===2)!,w=wade(new Water(pool),{x:g.p[0]+g.d[0]*g.l/2,v:g.p[1]+g.d[1]*g.l/2,legs:0});assert.ok(w.near&&Math.max(...w.rest!)>.08)}
 assert.equal(wade(new Water(none),{legs:0}).near,false)
}
// 6. A bank that reaches into the river takes the water away where it stands, and a hole
// makes it deeper: the bed is the ground that the horse goes over.
{
 const step=(h:number)=>({...c,steps:[{p:[x,v-1],d:[0,1],w:6,h,l:.1,flat:3,back:.5}]}) as Course,bare={...c,steps:[]} as Course,level=waterAt(c,x,v)!-groundAt(bare,x,v)
 const at=(o:Course)=>{const w=wade(new Water(o),{legs:0}),i=Math.floor(x/cell),j=Math.floor(v/cell);return w.rest![(j&127)*cells+(i&127)]}
 assert.ok(Math.abs(at(bare)-level)<.03);assert.equal(at(step(1.5)),0);assert.ok(Math.abs(at(step(-.6))-level-.6)<.03,`${at(step(-.6))} m of water over a hole of 60 cm in ${level} m`)
}

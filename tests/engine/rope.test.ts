// The lead rope of the stable: engine/soft/rope.h by way of web/yard/barn/rope.ts. It is drawn as the older way in script draws it when it hangs
// still, swings on when the hand stops, has every place of it a real number, and does not follow a leap. SPEED=1 also says what it costs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {lay} from '../../web/yard/barn/rope'
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z),world=new T.Scene(),plain=lay(world)
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const heavy=lay(world),of=(r:typeof plain,name='position')=>r.mesh.geometry.getAttribute(name).array as Float32Array
type Led={x?:number,long?:number,spare?:readonly [T.Vector3,T.Vector3],t?:number}
const led=(r:typeof plain,{x=0,long=1.02,spare,t}:Led={})=>r.set(V(x,1.5,0),V(x+.9,1.2,.1),V(x+.9,1.11,.1),long,V(.05,0,.02),spare,t)
const row=(r:typeof plain,i:number)=>{const a=of(r),p=V(0,0,0);for(let j=0;j<12;j++)p.add(V(a[3*(13*i+j)],a[3*(13*i+j)+1],a[3*(13*i+j)+2]));return p.divideScalar(12)}
for(const spare of [undefined,[V(.5,1.05,.2),V(.5,.97,.2)] as const]){
 led(plain,{spare});led(heavy,{spare})
 let far=0;for(let i=0;i<=560;i+=4){let near=9;const p=row(heavy,i);for(let k=0;k<=560;k++)near=Math.min(near,p.distanceTo(row(plain,k)));far=Math.max(far,near)}
 assert.ok(far<.02,`The first picture is as before: ${(far*1000).toFixed(1)} mm away`)
 const mean=(r:typeof plain)=>of(r,'color').reduce((a,b)=>a+b)/of(r,'color').length;assert.ok(Math.abs(mean(heavy)/mean(plain)-1)<.02,`As light as before: ${mean(heavy)/mean(plain)}`)
}
let t=1,past=0;led(heavy,{t});for(let i=1;i<=40;i++)led(heavy,{x:.018*i,t:t+=1/60})
assert.ok(row(heavy,560).x<.72+.9-.03,'Its end trails behind the hand')
for(let i=0;i<60;i++){led(heavy,{x:.72,t:t+=1/60});past=Math.max(past,row(heavy,560).x-1.62)}
assert.ok(past>.02,'And swings on when that stops');for(const n of ['position','normal','color'])assert.ok(of(heavy,n).every(Number.isFinite))
led(heavy,{x:5,t:t+=1/60});led(heavy,{x:-5,t:t+3});assert.ok(row(heavy,560).distanceTo(V(-4.1,.49,.1))<.12,'After a gap it hangs where it belongs')
console.log(`Lead rope: as before when it hangs still, its end swings ${(past*100).toFixed(0)} cm past a hand that stops`)
if(process.env.SPEED)for(const [name,r] of [['script',plain],['engine',heavy]] as const){
 const all:number[]=[];for(let i=0;i<300;i++){const a=performance.now();led(r,{x:.1*Math.sin(i/9),t:20+i/60});of(r);all.push(performance.now()-a)}
 console.log(`${name}: ${all.sort((a,b)=>a-b)[150].toFixed(3)} ms`)
}
heavy.dispose();plain.dispose()

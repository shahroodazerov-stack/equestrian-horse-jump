// Pictures in blocks for the card: levels, turning, sheets one behind the other, and what is refused.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Engine,setEngine} from '../../web/engine/engine'
import {squeezeAll,squeezeThere} from '../../web/view/squeeze-there'
const e=new Engine(new WebAssembly.Module(readFileSync(new URL('../../public/engine.wasm',import.meta.url))));setEngine(e)
const painted=(w:number,h:number,f:(x:number,y:number)=>number[])=>{const d=new Uint8Array(4*w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)d.set(f(x,y).map(v=>Math.max(0,Math.min(255,Math.round(v)))),4*(y*w+x));return d}
const ask={light:true,turn:false,levels:true,layers:0}
test('every level down to one point, each a quarter of a byte row as wide',async()=>{
 const w=300,h=172,data=painted(w,h,(x,y)=>[40+x*.5,90+y*.7,200-x*.4,255]),a=(await squeezeThere({...ask,wide:w,high:h,data}))!
 assert.deepEqual(a.levels.map(l=>[l.width,l.height]),[[300,172],[150,86],[75,43],[37,21],[18,10],[9,5],[4,2],[2,1],[1,1]])
 for(const l of a.levels)assert.equal(l.data.length,Math.ceil(l.width/4)*Math.ceil(l.height/4)*16)
 assert.ok(a.colour>45&&a.cover>45)
 assert.equal((await squeezeThere({...ask,levels:false,wide:w,high:h,data}))!.levels.length,1)
})
test('a tall narrow picture, whose odd levels are halved in one piece',async()=>{
 const a=(await squeezeThere({...ask,wide:260,high:4096,data:painted(260,4096,(x,y)=>[40+x*.4,60+y*.03,150-x*.3,255])}))!
 assert.deepEqual(a.levels.slice(0,4).map(l=>[l.width,l.height]),[[260,4096],[130,2048],[65,1024],[32,512]]);assert.equal(a.levels.length,13)
})
test('turned over is the same as turned before',async()=>{
 const w=64,h=200,f=(x:number,y:number)=>[x*3,y,128+40*Math.sin(x*.2+y*.1),255]
 const a=await squeezeThere({...ask,turn:true,wide:w,high:h,data:painted(w,h,f)}),b=await squeezeThere({...ask,wide:w,high:h,data:painted(w,h,(x,y)=>f(x,h-1-y))})
 assert.deepEqual(a,b)
})
test('sheets lie one behind the other in every level',async()=>{
 const n=64,f=(k:number)=>(x:number,y:number)=>[60*k+x,120+y*.5,30*k+40,255],one=(k:number)=>squeezeAll(((d)=>(y:number,m:number)=>d.subarray(4*n*y,4*n*(y+m)))(painted(n,n,f(k))),n,n,true,true)!
 const all=(await squeezeThere({...ask,layers:3,wide:n,high:n,data:painted(n,3*n,(x,y)=>f(Math.floor(y/n))(x,y%n))}))!
 for(const [i,l] of all.levels.entries())for(let k=0;k<3;k++)assert.deepEqual(l.data.subarray(k*l.data.length/3,(k+1)*l.data.length/3),one(k).levels[i].data)
})
test('three channels that know nothing of each other are refused, and nothing stays in the engine',async()=>{
 let s=7;const r=()=>(s=Math.imul(s,1664525)+1013904223|0)>>>24,before=e.report().memory.find(m=>m[0]==='stream')![1]
 assert.equal(await squeezeThere({...ask,wide:512,high:512,data:painted(512,512,()=>[r(),r(),r(),255])}),undefined)
 assert.equal(e.report().memory.find(m=>m[0]==='stream')![1],before)
})

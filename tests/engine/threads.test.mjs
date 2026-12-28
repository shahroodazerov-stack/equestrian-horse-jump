// The engine on several cores, in a browser: it starts where the page may share
// memory, the flags come out as on one core, and the work really goes on beside
// script. Where the page may not, the engine for one core takes its place.
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {chromium} from 'playwright'
const vite=await createServer({logLevel:'error',cacheDir:'node_modules/.vite-engine',server:{host:'127.0.0.1',port:5391,strictPort:false,hmr:false,watch:null}})
await vite.listen()
const base='http://127.0.0.1:'+vite.httpServer.address().port+'/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox']})
try{
 const look=async(address,alone=true)=>{
  const p=await browser.newPage();const said=[];p.on('console',m=>said.push(m.text()));p.on('pageerror',e=>said.push('ERROR '+e.message))
  await p.route('**/engine-test.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>',headers:alone?{'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'}:{}}))
  await p.goto(base+address)
  const out=await p.evaluate(async()=>{
   Object.defineProperty(navigator,'hardwareConcurrency',{value:4})
   const {loadEngine}=await import('/web/engine/engine.ts'),{waving}=await import('/web/engine/stage.ts')
   const e=await loadEngine();if(!e)return
   const flags=Array.from({length:400},(_,i)=>({grip:{x:i,y:3,z:-i},phase:i*.37,s:Math.sin(i),c:Math.cos(i),span:.46,height:.3,width:14,rows:5,start:i*288})),n=400*288*3
   const position={array:new Float32Array(n)},normal={array:new Float32Array(n)},w=waving(e,flags,[],position,normal)
   const begin=[],whole=[];let sum=0
   for(let k=0;k<40;k++){
    flags.forEach((_,i)=>w.amplitude(i,.3+.001*i))
    const t=performance.now();w.wave(k*.31,0);begin.push(performance.now()-t)
    const p=position.array;whole.push(performance.now()-t)
    for(let i=0;i<n;i+=7)sum=Math.imul(sum,31)+new Int32Array(new Float32Array([p[i]]).buffer)[0]|0
   }
   // The memory grows while the work is on its way.
   w.wave(1,0);e.reserve(e.bytes);const after=Array.from(position.array.slice(0,9));w.wave(1,0);const again=Array.from(position.array.slice(0,9))
   const middle=a=>a.sort((x,y)=>x-y)[a.length>>1]
   // Whatever the engine for one core exports, this one has as well, however a module names it.
   const all=WebAssembly.Module.exports(await WebAssembly.compile(await (await fetch('/engine.wasm')).arrayBuffer())).filter(q=>q.kind==='function'&&/^(?!emscripten_)[a-z]/.test(q.name)).map(q=>q.name)
   const r={missing:all.filter(n=>typeof e.x[n]!=='function'),all:all.length,workers:e.workers,isolated:crossOriginIsolated,sum,begin:middle(begin),whole:middle(whole),same:after.every((v,i)=>v===again[i])&&after[0]!==0}
   w.free();return r
  })
  await p.close();return {...out,said}
 }
 const [several,one,shut]=[await look('engine-test.html'),await look('engine-test.html?engine=1'),await look('engine-test.html',false)]
 console.log('threads beside script',several.workers,`400 flags: script begins them in ${several.begin.toFixed(2)} ms and has them after ${several.whole.toFixed(2)} ms, on one core ${one.whole.toFixed(2)} ms`)
 for(const r of [several,one,shut]){assert.deepEqual(r.said.filter(t=>!/vite/.test(t)),[]);assert.ok(r.same);assert.ok(r.all>10);assert.deepEqual(r.missing,[]);assert.equal(r.sum,one.sum,'the same bits')}
 assert.equal(several.workers,2);assert.equal(one.workers,0);assert.equal(shut.workers,0);assert.equal(shut.isolated,false)
 assert.ok(several.begin<several.whole)
}finally{await browser.close();await vite.close()}

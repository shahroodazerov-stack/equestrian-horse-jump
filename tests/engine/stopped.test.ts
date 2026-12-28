// The engine stops for good: whoever still holds it gets nothing instead of a fault, what it wrote can be read, and the game
// goes on without it (web/app/mend.ts). And cores that never begin do not keep the engine away.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const file=readFileSync('public/engine.wasm'),page={location:{search:''},SharedArrayBuffer:globalThis.SharedArrayBuffer,fetch:async()=>new Response(file)}
Object.assign(globalThis,page);Object.defineProperty(globalThis,'navigator',{configurable:true,value:{hardwareConcurrency:8}})
// The script comes, and its workers never do.
const script={src:'',remove(){},onload:()=>{}};Object.assign(globalThis,{document:{createElement:()=>script,head:{append(){setTimeout(()=>script.onload())}}},equestrianEngine:()=>new Promise(()=>{})})
const {engine,engineStopped,engineWanted,loadEngine,retireEngine}=await import('../../web/engine/engine')
test('Cores that never begin: after some seconds one is enough',async()=>{
 const said:string[]=[],warn=console.warn,from=Date.now();console.warn=t=>said.push(String(t))
 const e=await loadEngine();console.warn=warn;assert.ok(e&&engine()===e);assert.equal(e.workers,0);assert.ok(Date.now()-from<12000);assert.match(said.join(),/did not begin/)
})
test('After a stop nobody gets the engine again, and nobody who holds it falls over it',async()=>{
 const e=engine()!,b=e.alloc(64,'core');b.f32[3]=7
 assert.ok(!engineStopped(Error('something else')));const stop=new WebAssembly.RuntimeError('unreachable');assert.ok(engineStopped(stop)&&engineStopped(Error('Engine: unreachable',{cause:stop})))
 retireEngine();assert.equal(engine(),undefined);assert.ok(!engineWanted());assert.equal(await loadEngine(),undefined);assert.ok(!engineStopped(stop),'it is given up once')
 assert.equal(b.f32[3],7);b.free();const late=e.errand();late.begun();late.end();late.free();assert.equal(e.run(x=>x.eq_workers()),0)
})

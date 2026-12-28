// Finished work goes into a file and comes out as it was, and what is not there is worked out.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {closeShelf,counted,kept,keptIn,keptShape,packed,read,shelf,written} from '../../web/engine/kept'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')));setEngine(e)
const memory=()=>e.report().memory.find(([p])=>p==='stream')![1]
test('numbers of every kind come back',()=>{
 const what={a:new Float32Array([1.5,-0,NaN]),b:[1,'zwei',new Uint8Array([1,2,3]),{c:new Float64Array([Math.PI])}],n:null,t:true}
 const back=read(written(what)) as typeof what
 assert.deepEqual(back,what);assert.ok(Object.is(back.a[1],-0));assert.deepEqual(read(written([])),[]);assert.throws(()=>written({a:new DataView(new ArrayBuffer(1))}))
})
test('what was kept is found and not worked out again',async()=>{
 e.reserve(1<<20);e.alloc(1<<20,'stream').free();const before=memory(),taken=new Map<string,Uint8Array>();(globalThis as {keeping?:unknown}).keeping=(n:string,b:Uint8Array)=>taken.set(n,b)
 const sheet=()=>Float32Array.from({length:9000},(_,i)=>Math.sin(i*.01)),ball=()=>new T.SphereGeometry(1,40,30),first=kept('sheet 9000',sheet),round=keptShape('ball 40',ball)
 const bent=new Float32Array(50),bend=()=>{for(let i=0;i<50;i++)bent[i]=i*i};keptIn('bent 50',[bent],bend)
 delete (globalThis as {keeping?:unknown}).keeping;assert.equal(taken.size,3)
 const file=packed(e,taken);assert.ok(file.length<.8*[...taken.values()].reduce((n,b)=>n+b.length,0))
 await shelf('test',Promise.resolve(file.buffer as ArrayBuffer));const no=()=>{throw Error('worked out again')}
 assert.deepEqual(kept('sheet 9000',no),first);const again=keptShape('ball 40',no)
 for(const k of ['position','normal','uv'])assert.deepEqual(again.attributes[k].array,round.attributes[k].array);assert.deepEqual(again.index!.array,round.index!.array)
 const flat=new Float32Array(50);keptIn('bent 50',[flat],no);assert.deepEqual(flat,bent)
 const made=counted.made;assert.equal(kept('something else',()=>7),7);assert.equal(counted.made,made+1)
 // Each has his own copy, and a file that is damaged is as if it were not there.
 const mine=kept('sheet 9000',no) as Float32Array;mine[0]=99;assert.equal((kept('sheet 9000',no) as Float32Array)[0],0)
 closeShelf('test');assert.equal(memory(),before);assert.throws(()=>kept('sheet 9000',no))
 await shelf('cut',Promise.resolve(file.slice(0,-9).buffer as ArrayBuffer));assert.equal(kept('sheet 9000',()=>5 as unknown),5);closeShelf('cut')
})

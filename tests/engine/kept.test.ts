// Finished work goes into a file and comes out as it was, and what is not there is worked out.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine} from '../../web/engine/engine'
import {closeShelf,counted,kept,keptIn,keptOn,keptShape,keyOf,packed,put,read,unpacked,written} from '../../web/engine/kept'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const memory=()=>e.report().memory.find(([p])=>p==='stream')![1]
test('numbers of every kind come back',()=>{
 const what={a:new Float32Array([1.5,-0,NaN]),b:[1,'zwei',new Uint8Array([1,2,3]),{c:new Float64Array([Math.PI])}],n:null,t:true}
 const back=read(written(what)) as typeof what
 assert.deepEqual(back,what);assert.ok(Object.is(back.a[1],-0));assert.deepEqual(read(written([])),[]);assert.throws(()=>written({a:new DataView(new ArrayBuffer(1))}))
 // A whole file comes back as one, and what JSON would empty without a word is refused.
 const file=read(written({one:new Uint8Array([7]),file:new Uint32Array([5,6]).buffer})) as {file:ArrayBuffer};assert.ok(file.file instanceof ArrayBuffer);assert.deepEqual([...new Uint32Array(file.file)],[5,6])
 assert.throws(()=>written(new Map([[1,2]])));assert.notEqual(keyOf(e,new Uint32Array([5,6]).buffer),keyOf(e,new Uint32Array([5,7]).buffer))
})
test('what was kept is found and not worked out again',()=>{
 // The engine keeps one empty piece of memory for whoever asks next, and it is there from the first time on.
 e.reserve(1<<20);e.alloc(1<<10,'stream').free();const before=memory(),taken=new Map<string,Uint8Array>();(globalThis as {keeping?:unknown}).keeping=(n:string,b:Uint8Array)=>taken.set(n,b)
 const sheet=()=>Float32Array.from({length:9000},(_,i)=>Math.sin(i*.01)),ball=()=>new T.SphereGeometry(1,40,30),first=kept('sheet 9000',sheet),round=keptShape('ball 40',ball)
 const bent=new Float32Array(50),bend=()=>{for(let i=0;i<50;i++)bent[i]=i*i};keptIn('bent 50',[bent],bend)
 delete (globalThis as {keeping?:unknown}).keeping;assert.equal(taken.size,3)
 const file=packed(e,taken);assert.ok(file.length<.8*[...taken.values()].reduce((n,b)=>n+b.length,0))
 put('test',unpacked(e,file));assert.equal(memory(),before);const no=()=>{throw Error('worked out again')}
 assert.deepEqual(kept('sheet 9000',no),first);const again=keptShape('ball 40',no)
 for(const k of ['position','normal','uv'])assert.deepEqual(again.attributes[k].array,round.attributes[k].array);assert.deepEqual(again.index!.array,round.index!.array)
 const flat=new Float32Array(50);keptIn('bent 50',[flat],no);assert.deepEqual(flat,bent)
 const made=counted.made;assert.equal(kept('something else',()=>7),7);assert.equal(counted.made,made+1)
 // Each has his own copy, and a file that is damaged is as if it were not there.
 const mine=kept('sheet 9000',no) as Float32Array;mine[0]=99;assert.equal((kept('sheet 9000',no) as Float32Array)[0],0)
 closeShelf('test');assert.throws(()=>kept('sheet 9000',no))
 assert.equal(unpacked(e,file.slice(0,-9)),undefined)
})
test('what was bent, pressed and cut in a file with numbers between each other comes back',()=>{
 const make=()=>{
  const all=new T.InterleavedBuffer(Float32Array.from({length:60},(_,i)=>i),6),g=new T.BufferGeometry();g.setAttribute('position',new T.InterleavedBufferAttribute(all,3,0));g.setAttribute('normal',new T.InterleavedBufferAttribute(all,3,3))
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(40).fill(9),4,true));g.setIndex([0,1,2,3,4,5]);return g
 },work=(g:T.BufferGeometry)=>()=>{g.attributes.position.setXYZ(3,-1,-2,-3);g.setAttribute('color',new T.BufferAttribute(new Float32Array(30).fill(.5),3));g.setAttribute('lie',new T.BufferAttribute(new Int8Array(10).fill(3),1));g.index!.setX(4,0)}
 const taken=new Map<string,Uint8Array>(),here=globalThis as {keeping?:unknown};here.keeping=(n:string,b:Uint8Array)=>taken.set(n,b);const a=make(),b=make();keptOn('bent',[a],work(a));delete here.keeping
 put('test',unpacked(e,packed(e,taken)));keptOn('bent',[b],()=>{throw Error('worked out again')});closeShelf('test')
 assert.deepEqual(Object.keys(b.attributes).sort(),Object.keys(a.attributes).sort());for(const k of Object.keys(a.attributes))for(let i=0;i<10;i++)for(let c=0;c<a.attributes[k].itemSize;c++)assert.equal(b.attributes[k].getComponent(i,c),a.attributes[k].getComponent(i,c),k+i)
 assert.deepEqual([...b.index!.array],[...a.index!.array]);assert.ok(b.attributes.position instanceof T.InterleavedBufferAttribute)
})

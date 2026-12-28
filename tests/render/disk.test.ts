// What stays on the player's disk: the same numbers come back, and never those of another question or a broken file.
import assert from 'node:assert/strict'
import {keyOf,read,written} from '../../web/engine/render/disk'
const answer={pieces:new Uint8Array([1,2,3,4,5]).buffer,index:new Uint16Array([7,8,9]),far:new Float32Array([1.5,-0,Infinity]),report:{ms:12.5,mean:[1,2,3]},nothing:undefined}
const file=await written(answer),back=await read(file) as typeof answer
assert.deepEqual(back,{pieces:answer.pieces,index:answer.index,far:answer.far,report:answer.report})
assert(Object.is(back.far[1],-0));assert(back.index instanceof Uint16Array&&back.pieces instanceof ArrayBuffer)
for(const at of [0,33,45,file.length-1]){const b=file.slice();b[at]^=1;assert.equal(await read(b),undefined,'a bit is wrong at '+at)}
for(const n of [0,20,41,file.length-1])assert.equal(await read(file.slice(0,n)),undefined,'cut off at '+n)
const shared=new Float32Array([1,2,3,4]),ask=(q:object,e='engine')=>keyOf(q,e),q={count:2,position:{array:shared,from:0},normal:{array:shared,from:2},prune:true},key=await ask(q)
assert.match(key,/^[0-9a-f]{64}$/);assert.equal(await ask({...q,position:{array:shared.slice(),from:0}}),key,'the same numbers in another array')
for(const other of [{...q,prune:false},{...q,normal:{array:shared,from:1}},{...q,position:{array:new Float32Array([1,2,3,5]),from:0}},{...q,position:{array:new Uint8Array(shared.buffer.slice(0)),from:0}}])assert.notEqual(await ask(other),key)
assert.notEqual(await ask(q,'another engine'),key)
console.log('Disk: '+file.length+' bytes there and back')

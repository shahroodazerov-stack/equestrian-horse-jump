// A shape that nobody has any more leaves the card with the next look, and is not read back first. Here the collector is the real
// one: the list of what was let go must not hold a shape itself, or a place would stay on the card while the next one comes.
import assert from 'node:assert/strict'
import {setFlagsFromString} from 'node:v8'
import {runInNewContext} from 'node:vm'
import * as T from 'three'
import {clean,count,letGo,watch} from '../../web/view/let-go'
setFlagsFromString('--expose-gc');const gc=runInNewContext('gc') as ()=>void
const alive=new Set<object>();let now:object|null=null,read=0
const gl={ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,UNIFORM_BUFFER:3,COPY_READ_BUFFER:4,ARRAY_BUFFER_BINDING:11,getParameter:()=>now,bindBuffer:(_:number,b:object|null)=>{now=b},bufferData(){alive.add(now!)},bufferSubData(){},getBufferSubData(){read++},deleteBuffer:(b:object)=>{alive.delete(b)}}
watch({getContext:()=>gl} as unknown as T.WebGLRenderer)
const kept:T.BufferAttribute[]=[]
function place(){for(let i=0;i<20;i++){const a=new T.BufferAttribute(new Float32Array(30000),3),b={};now=b;(gl.bufferData as (...a:unknown[])=>void)(1,a.array,0);now=null;assert.ok(letGo(a));gl.deleteBuffer(b);if(!i)kept.push(a)}}
place();assert.equal(alive.size,20)
await new Promise(r=>setTimeout(r,20));gc();await new Promise(r=>setTimeout(r,20))
clean();assert.equal(alive.size,1,'only what somebody has kept stays');assert.equal(read,0);assert.equal(count.bytes,120000)
assert.equal(kept[0].array.length,30000);assert.equal(read,1);clean();assert.equal(alive.size,0);assert.equal(count.bytes,0)
// Travelling on while the last shapes of a place are still being looked at: this one has left the card already, and keeps its numbers.
{const a=new T.BufferAttribute(new Float32Array(30000).fill(7),3),b={};now=b;(gl.bufferData as (...a:unknown[])=>void)(1,a.array,0);now=null;gl.deleteBuffer(b);assert.ok(!letGo(a),'nothing is on the card to read it back from');assert.equal(a.array[5],7);assert.equal(count.bytes,0)}
console.log('Nineteen of twenty shapes left the card, none was read back')

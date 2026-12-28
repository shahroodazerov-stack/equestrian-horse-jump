// The hall that an echo needs is at its desk before anybody rides, is given to one sound at a time, and rings out unheard.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {hallAt,readyEcho,reflections} from '../../web/reflections'
let split=0
const node=()=>{const to=new Set<unknown>();return {to,connect(o:unknown){to.add(o);return o},disconnect(o?:unknown){if(o)to.delete(o);else to.clear()},delayTime:{value:0},frequency:{value:0},Q:{value:0},gain:{value:0},pan:{value:0}}}
const convolver=()=>Object.defineProperty({...node(),normalize:true},'buffer',{set(){split++}})
const a={sampleRate:8000,currentTime:0,destination:node(),createDelay:node,createBiquadFilter:node,createGain:node,createStereoPanner:node,createConvolver:convolver,createBuffer:(_:number,n:number)=>{const d=[new Float32Array(n),new Float32Array(n)];return {getChannelData:(i:number)=>d[i]}}} as unknown as BaseAudioContext&{currentTime:number}
const paris=visit(coursesAt(5)[0],5,0,stops[5].sand),aachen=visit(coursesAt(1)[0],1,0,stops[1].sand)
readyEcho(a,aachen);assert.equal(split,0,'no hall under the open sky')
readyEcho(a,paris);readyEcho(a,paris);assert.equal(split,1)
const input=node(),out=node(),off=reflections(a,input as unknown as GainNode,out as unknown as AudioNode,paris);assert.equal(split,1,'the ride splits none')
const heard=(from:{to:Set<unknown>},seen=new Set<unknown>()):Set<unknown>=>{for(const o of from.to)if(!seen.has(o)){seen.add(o);heard(o as typeof from,seen)}return seen}
assert.ok(heard(input).has(out));off();assert.equal(input.to.size,0)
// It still rings, so whoever comes now gets another one. A few seconds later both are free.
a.currentTime=1;const second=hallAt(a,4.2);assert.equal(split,2);second.leave()
assert.ok(!heard(second.desk as unknown as typeof input).has(out),'what rings out is not heard')
a.currentTime=9;const third=hallAt(a,4.2),fourth=hallAt(a,4.2);assert.equal(split,2);assert.notEqual(third.desk,fourth.desk)
readyEcho(a,paris);assert.equal(split,3)
console.log('A hall is split before the ride, and not again')

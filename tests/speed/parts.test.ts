// A place that is built in parts is the same place, the choice of shapes does not leak
// into what the page does between two parts, and whoever asks in the middle gets it whole.
import assert from 'node:assert/strict'
import {withDetail} from '../../web/mesh'
import {bench,detailed,whole,type Parts} from '../../web/view/parts'
const did:string[]=[]
function* work(name:string,parts=3):Parts<string>{for(let i=0;i<parts;i++){did.push(name+i);if(i<parts-1)yield}return name}
assert.equal(whole(work('a')),'a');assert.deepEqual(did.splice(0),['a0','a1','a2'])
const b=bench()
assert.equal(b.open,false);b.step();b.finish()
b.begin(function*(){yield* work('b')}());b.step();assert.deepEqual(did.splice(0),['b0']);assert.ok(b.open)
b.finish();assert.deepEqual(did.splice(0),['b1','b2']);assert.equal(b.open,false)
// Somebody inside the work who asks for the whole of it does not start it again.
b.begin(function*():Parts<void>{b.finish();did.push('in');yield;did.push('out')}());b.finish();assert.deepEqual(did.splice(0),['in','out'])
// Work that fails is over, and says so once.
b.begin(function*():Parts<void>{yield;throw Error('no')}());b.step();assert.throws(()=>b.finish(),/no/);assert.equal(b.open,false);b.finish()
b.begin(function*():Parts<void>{yield;did.push('never')}());b.step();b.drop();b.finish();assert.deepEqual(did,[])
// Between two parts the shapes are those of whoever builds next.
import * as T from 'three'
import {rod,V} from '../../web/mesh'
const count=()=>{const g=new T.Group();rod(g,0xffffff,V(0,0,0),V(0,1,0),.1);return (g.children[0] as T.Mesh).geometry.attributes.position.count}
const many=count(),few=withDetail(true,count);assert.ok(few<many)
const seen:number[]=[],w=detailed(true,function*():Parts<void>{seen.push(count());yield;seen.push(count())}())
w.next();assert.equal(count(),many);w.next();assert.deepEqual(seen,[few,few])

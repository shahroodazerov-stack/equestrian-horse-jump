// From the saddle the lens is inside the rider's head. Whatever is drawn on that head hangs before
// it, so only the clothes and the sleeves may be left, and they know by themselves what is worn on
// the head. A mesh with a new name fails here until headless() knows it.
import assert from 'node:assert/strict'
import type {Material,Mesh} from 'three'
import {headless} from '../../web/saddle-view'
import {stage} from './jolt-kit'
const stays=['Rider suit','Saddle sleeve'],names=new Set<string>()
for(const low of [false,true])for(const who of low?[0]:[0,1,2,3,4,5]){
 const {rider}=(await stage(low,who,0,true)).actor
 const drawn=()=>{const list:string[]=[];rider.traverse(o=>{const m=(o as Mesh).material as Material|Material[]|undefined;if(m&&o.visible&&[m].flat().some(q=>q.colorWrite||q.depthWrite))list.push(o.name)});return list}
 headless(rider,false);const all=drawn();for(const n of all)names.add(n)
 headless(rider,true);assert.deepEqual(drawn().filter(n=>!stays.includes(n)),[],`Rider ${who}: before the lens in the saddle`)
 headless(rider,false);assert.deepEqual(drawn(),all,'From outside he has his head again')
}
for(const n of ['skin','eye','strand','hair','single hairs'])assert.ok(names.has('Rider '+n),'The riders have '+n)
console.log('Seen from the saddle: only',stays.join(' and '))

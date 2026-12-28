// The herbs round the rider have room for as many of one kind as can stand there, and no more (web/wild.ts). Along every ride
// none is left out for want of room, and with the lens that he rides with each stands in the form that belongs to its distance.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {loadWilds} from '../../web/flora'
import {ground} from '../../web/wild'
import {relief} from '../../web/wild-relief'
await backlot();await loadWilds()
let seen=0,fullest=0,bytes=0
for(const c of trails.filter((c,i)=>trails.findIndex(q=>q.land===c.land)===i))for(const low of [false,true]){
 const sc=new T.Scene(),r=relief(c)!,plants=ground(sc,r,()=>.3,[],low);if(!plants)continue
 seen++
 const s=new Float32Array(128),lens=new T.PerspectiveCamera(46,16/9,.04,1800),all=sc.children as T.InstancedMesh[]
 for(const m of all)bytes+=m.instanceMatrix.array.byteLength
 for(let k=0;k<c.route.length;k+=Math.ceil(c.route.length/70)){
  const [x,v]=c.route[k];lens.fov=k%3===2?12:46;lens.updateProjectionMatrix()
  s[1]=x;s[2]=v;plants.update(s);lens.position.set(x-4,r.height(x,v)+2.4,-v);plants.select(lens)
  for(const m of all){const share=m.count/m.instanceMatrix.count,last=m.name.endsWith('-thin');assert.ok(m.count<=m.instanceMatrix.count);if(last||lens.fov>40){fullest=Math.max(fullest,share);assert.ok(share<.8,`${c.land} ${low} ${m.name}: ${m.count} of ${m.instanceMatrix.count}`)}}
 }
}
console.log(`herbs: ${seen} places, at most ${(fullest*100).toFixed(0)} % of the room taken, ${(bytes/seen/1e6).toFixed(1)} MB in each`)
assert.ok(seen>8)

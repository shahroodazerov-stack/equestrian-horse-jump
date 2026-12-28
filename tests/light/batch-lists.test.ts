// A batch shows the same parts in the same order as three.js finds them (web/view/batch-lists.ts), for every lens in turns.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {before} from '../../web/view/batch-lists'
let seed=5;const dice=()=>(seed=seed*16807%2147483647)/2147483647
type Inner=T.BatchedMesh&{_multiDrawStarts:Int32Array,_multiDrawCounts:Int32Array,_multiDrawCount:number,_indirectTexture:T.DataTexture}
const batch=(n:number,most=n)=>{const o=new T.BatchedMesh(most,4000,9000,new T.MeshBasicMaterial()),ids=[new T.BoxGeometry(1,2,3),new T.SphereGeometry(2,9,7),new T.BoxGeometry(.2,9,.3).translate(4,0,0)].map(g=>o.addGeometry(g));for(let i=0;i<n;i++)o.addInstance(ids[i%3]);return {o:o as unknown as Inner,ids}}
const place=()=>new T.Matrix4().compose(new T.Vector3(dice()*160-80,dice()*8,dice()*160-80),new T.Quaternion().setFromEuler(new T.Euler(dice()*6,dice()*6,0)),new T.Vector3(1+dice(),1+dice(),1))
const told=(o:Inner)=>Array.from({length:o._multiDrawCount},(_,i)=>[o._multiDrawStarts[i],o._multiDrawCounts[i],(o._indirectTexture.image.data as unknown as Uint32Array)[i]])
const lenses=()=>{const eye=new T.PerspectiveCamera(50,1.7,.1,120),sun=new T.OrthographicCamera(-30,30,30,-30,1,90),far=new T.PerspectiveCamera(20,1,.1,300);return [eye,sun,far]}
for(const [sorts,clear] of [[false,false],[true,false],[true,true]])test(`The same parts as before, ${sorts?clear?'the farthest first':'the nearest first':'as they were put in'}`,()=>{
 const a=batch(90,120),b=batch(90,120),cams=lenses(),m=new T.MeshBasicMaterial({transparent:clear}),both=(f:(q:typeof a)=>void)=>{f(a);f(b)};both(q=>{q.o.sortObjects=sorts;q.o.position.set(3,0,-7);q.o.rotation.y=.4;q.o.updateMatrixWorld()})
 for(let i=0;i<90;i++){const p=place();both(q=>q.o.setMatrixAt(i,p))}
 let most=0
 for(let picture=0;picture<60;picture++){
  if(picture%4===1){const i=Math.floor(dice()*90),p=place(),on=dice()>.4,s=Math.floor(dice()*3);const o=(j:number)=>j%90===12?13:j%90;both(q=>{q.o.setMatrixAt(o(i),p);q.o.setVisibleAt(o(i+7),on);q.o.setGeometryIdAt(o(i+20),q.ids[s])})}
  if(picture===30)both(q=>{const id=q.o.addInstance(q.ids[1]);q.o.setMatrixAt(id,new T.Matrix4().setPosition(0,1,0))})
  if(picture===40)both(q=>{q.o.deleteInstance(12)})
  if(picture===50)both(q=>q.o.setInstanceCount(200))
  for(const c of cams){
   c.position.set(Math.sin(picture*.05)*20,3,Math.cos(picture*.05)*20);c.lookAt(0,1,0);c.updateMatrixWorld()
   ;(a.o.onBeforeRender as (...of:unknown[])=>void)(null,null,c,a.o.geometry,m);(before.ask as (...of:unknown[])=>void).call(b.o,null,null,c,b.o.geometry,m)
   assert.deepEqual(told(a.o),told(b.o));most=Math.max(most,a.o._multiDrawCount)
  }
 }
 assert.ok(most>20)
})
test('A list is sent when it has changed and not else, and each lens keeps its own',()=>{
 const {o}=batch(40),[eye,sun]=lenses(),m=new T.MeshBasicMaterial();for(let i=0;i<40;i++)o.setMatrixAt(i,place());o.updateMatrixWorld()
 const ask=(c:T.Camera)=>{c.position.set(0,3,30);c.lookAt(0,0,0);c.updateMatrixWorld();(o.onBeforeRender as (...of:unknown[])=>void)(null,null,c,o.geometry,m);return o._indirectTexture}
 const one=ask(eye),two=ask(sun);assert.notEqual(one,two);const was=[one.version,two.version];for(let i=0;i<5;i++){assert.equal(ask(eye),one);assert.equal(ask(sun),two)}assert.deepEqual([one.version,two.version],was)
 o.setVisibleAt((one.image.data as unknown as Uint32Array)[0],false);ask(eye);assert.equal(one.version,was[0]+1)
 let ended=0;one.addEventListener('dispose',()=>ended++);two.addEventListener('dispose',()=>ended++);o.dispose();assert.equal(ended,2)
})
test('A batch of one part has its list sent too',()=>{
 const {o}=batch(1),[eye]=lenses();o.position.set(0,0,0);o.updateMatrixWorld();eye.position.set(0,0,9);eye.updateMatrixWorld();(o.onBeforeRender as (...of:unknown[])=>void)(null,null,eye,o.geometry,o.material)
 assert.equal(o._multiDrawCount,1);assert.ok(o._indirectTexture.version>0)
})

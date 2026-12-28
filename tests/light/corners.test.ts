// Corners that are held once (web/view/corners.ts) draw the same triangles in the same order, to the bit.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {joinAlike,joinCorners,joinPlace} from '../../web/view/corners'
const loose=(g:T.BufferGeometry)=>{const q=g.toNonIndexed();q.clearGroups();q.setAttribute('matter',new T.BufferAttribute(Float32Array.from({length:q.attributes.position.count*3},(_,i)=>i%3===2?7:q.attributes.uv.array[Math.floor(i/3)*2+i%3]),3));return q}
const drawn=(g:T.BufferGeometry)=>{const n=g.index?.count??g.attributes.position.count,out:number[]=[];for(let i=0;i<n;i++){const j=g.index?g.index.getX(i):i;for(const k of Object.keys(g.attributes).sort()){const a=g.attributes[k] as T.BufferAttribute;for(let c=0;c<a.itemSize;c++)out.push(a.array[j*a.itemSize+c])}}return Float32Array.from(out)}
const bits=(a:Float32Array)=>new Uint32Array(a.buffer)
test('A box keeps its hard edges, a ball shares its corners',()=>{
 for(const [g,n] of [[new T.BoxGeometry(1,2,3),24],[new T.SphereGeometry(1,40,30),undefined]] as const){
  const q=loose(g),was=drawn(q),before=q.attributes.position.count;assert.ok(joinCorners(q));assert.deepEqual(bits(drawn(q)),bits(was))
  if(n)assert.equal(q.attributes.position.count,n);else assert.ok(q.attributes.position.count<before/4)
  assert.ok(q.index!.array instanceof Uint16Array)
 }
})
test('For the shadow only the place of a corner counts',()=>{
 const g=new T.BufferGeometry(),box=new T.BoxGeometry(1,1,1);g.setAttribute('position',box.attributes.position.clone());g.setIndex(box.index!.clone())
 const was=drawn(g);assert.ok(!joinCorners(g,true));assert.ok(joinCorners(g,true,true));assert.equal(g.attributes.position.count,8);assert.deepEqual(drawn(g),was)
})
test('What may be written again, is bent or gains nothing is left alone',()=>{
 const g=loose(new T.BoxGeometry(1,1,1));(g.attributes.position as T.BufferAttribute).setUsage(T.DynamicDrawUsage);assert.ok(!joinCorners(g,true))
 const m=loose(new T.BoxGeometry(1,1,1));m.morphAttributes.position=[m.attributes.position.clone() as T.BufferAttribute];assert.ok(!joinCorners(m,true))
 const own=new T.BufferGeometry();own.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:900},(_,i)=>i*.37),3));assert.ok(!joinCorners(own));assert.ok(joinCorners(own,true));assert.equal(own.attributes.position.count,300)
 const parts=[loose(new T.BoxGeometry(1,1,1)),new T.BoxGeometry(1,1,1)];joinAlike(parts);assert.equal(parts[0].index,null)
})
test('A place: only what is carved',()=>{
 const root=new T.Group(),carved=new T.Mesh(loose(new T.SphereGeometry(1,20,20))),flat=new T.Mesh(new T.PlaneGeometry(1,1,9,9).toNonIndexed()),sky=new T.Mesh(loose(new T.SphereGeometry(1,20,20)));sky.userData.horizon=true;root.add(carved,flat,sky)
 for(const _ of joinPlace(root));assert.ok(carved.geometry.index);assert.ok(!flat.geometry.index&&!sky.geometry.index)
})

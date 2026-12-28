// The shapes that let go of their numbers once they are on the card (web/view/let-go.ts). The card here is a list of byte
// strings, and the collector has always just been: a loose hold on numbers finds nothing, so all has to come from the card.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import '../../web/view/batch-lists'
const Real=globalThis.WeakRef
let swept=true
globalThis.WeakRef=class<V extends WeakKey>{constructor(private v:V){}deref(){return swept&&ArrayBuffer.isView(this.v)?undefined:this.v}} as unknown as typeof Real
const {clean,count,letGo,letGoPlace,letGoShape,moveOut,measure,readers,watch}=await import('../../web/view/let-go')

const alive=new Map<object,Uint8Array>(),bound=new Map<number,object|null>()
const gl={ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,UNIFORM_BUFFER:3,COPY_READ_BUFFER:4,ARRAY_BUFFER_BINDING:11,ELEMENT_ARRAY_BUFFER_BINDING:12,UNIFORM_BUFFER_BINDING:13,
 getParameter:(k:number)=>bound.get(k-10)??null,bindBuffer:(k:number,b:object|null)=>{bound.set(k,b)},
 bufferData(k:number,a:ArrayBufferView){alive.set(bound.get(k)!,new Uint8Array(a.buffer,a.byteOffset,a.byteLength).slice())},
 bufferSubData(k:number,at:number,a:ArrayBufferView){alive.get(bound.get(k)!)!.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at)},
 getBufferSubData(k:number,_:number,to:ArrayBufferView){const b=alive.get(bound.get(k)!);assert.ok(b,'read from what is gone');new Uint8Array(to.buffer,to.byteOffset,to.byteLength).set(b)},
 deleteBuffer:(b:object)=>{alive.delete(b)}}
watch({getContext:()=>gl} as unknown as T.WebGLRenderer)
const card=(a:T.BufferAttribute,k=1)=>{const b={};gl.bindBuffer(k,b);gl.bufferData(k,a.array as Float32Array);gl.bindBuffer(k,null);return b}
const numbers=(n=20000,f=1)=>new T.BufferAttribute(Float32Array.from({length:n*3},(_,i)=>Math.sin(i)*f),3)

test('What was let go comes back bit for bit, once',()=>{
 const a=numbers(),was=(a.array as Float32Array).slice(),before={...count};card(a)
 assert.ok(letGo(a));assert.equal(count.bytes-before.bytes,was.byteLength)
 assert.deepEqual(a.array,was);assert.equal(count.back-before.back,was.byteLength);assert.equal(count.bytes,before.bytes)
 assert.equal(a.array,a.array);assert.ok(!letGo(a),'whoever was asked once keeps them')
})
test('Numbers that somebody else still holds are those very ones',()=>{
 const a=numbers(),own=a.array,back=count.back;card(a);assert.ok(letGo(a));swept=false
 assert.equal(a.array,own);assert.equal(count.back,back);swept=true
})
test('What moves, what is small and what was never sent stays',()=>{
 const moving=numbers(),b=card(moving);gl.bindBuffer(1,b);gl.bufferSubData(1,0,moving.array as Float32Array);assert.ok(!letGo(moving))
 const small=numbers(100);card(small);assert.ok(!letGo(small));assert.ok(!letGo(numbers()))
 const dynamic=numbers();dynamic.setUsage(T.DynamicDrawUsage);card(dynamic);assert.ok(!letGo(dynamic))
})
test('New numbers take the place of those that were let go',()=>{
 const a=numbers(),next=numbers(20000,2).array;card(a);letGo(a);a.array=next;assert.equal(a.array,next)
})
test('A shape thrown away by three but kept by somebody gets its numbers before the card forgets them',()=>{
 const a=numbers(),was=(a.array as Float32Array).slice(),b=card(a);letGo(a);gl.deleteBuffer(b);assert.ok(alive.has(b))
 clean(performance.now());assert.ok(alive.has(b));clean(performance.now()+30000);assert.ok(alive.has(b))
 // Two of them, but one in a second: each waits for the card.
 const c=numbers(),d=card(c);letGo(c);gl.deleteBuffer(d);const late=performance.now()+130000;clean(late);clean(late+16);assert.equal(+alive.has(b)+ +alive.has(d),1)
 clean(late+1100);assert.ok(!alive.has(b)&&!alive.has(d));assert.deepEqual(a.array,was);void c
})
test('A place: held shapes, shapes with bones and what is drawn in part stay',()=>{
 const root=new T.Group(),shape=()=>{const g=new T.BufferGeometry();g.setAttribute('position',numbers());g.setIndex(new T.BufferAttribute(Uint32Array.from({length:30000},(_,i)=>i%20000),1));return g}
 const parts=[shape(),shape(),shape(),shape()],[plain,held,bent,picked]=parts;for(const g of parts){card(g.attributes.position as T.BufferAttribute);card(g.index!,2)}
 held.userData.held=true;root.add(new T.Mesh(plain),new T.Mesh(held),new T.SkinnedMesh(bent));const ground=new T.Mesh(picked);ground.userData.groundGrid=true;root.add(ground)
 const batch=new T.BatchedMesh(1,20000,30000),box=batch.addGeometry(shape());batch.addInstance(box);const lens0=new T.PerspectiveCamera();(batch.onBeforeRender as (...of:unknown[])=>void)(null,null,lens0,batch.geometry,batch.material);const all=batch.geometry;for(const a of Object.values(all.attributes))card(a as T.BufferAttribute);card(all.index!,2);root.add(batch)
 const gone=(a:unknown)=>!!Object.getOwnPropertyDescriptor(a,'array')?.get
 let busy=true;readers.add(()=>busy);const work=letGoPlace(root);for(let i=0;i<5;i++)assert.ok(!work.next().done);assert.ok(!gone(plain.attributes.position),'somebody still reads');busy=false
 while(!work.next().done);readers.clear()
 assert.ok(gone(plain.attributes.position)&&gone(plain.index));assert.ok(!gone(held.attributes.position)&&!gone(bent.attributes.position))
 assert.ok(gone(picked.attributes.position)&&!gone(picked.index));assert.ok(gone(all.attributes.position)&&gone(all.index))
 // What is asked in the picture: where the parts of a batch lie. Nothing is read back for it.
 const back=count.back,eye=new T.PerspectiveCamera(),ask=()=>(batch.onBeforeRender as (...of:unknown[])=>void)(null,null,eye,all,batch.material);assert.ok(batch.getBoundingSphereAt(box,new T.Sphere()));ask();assert.equal(count.back,back)
})
test('A part of a batch that shares its numbers reads them through the batch',async()=>{
 const whole=numbers(),part=new T.BufferAttribute(new Float32Array(30),3);Object.defineProperty(part,'array',{enumerable:true,configurable:true,get:()=>(whole.array as Float32Array).subarray(300,330)})
 const was=(whole.array as Float32Array).slice(300,330);card(whole);letGo(whole);assert.deepEqual(new Float32Array(part.array),was);letGoShape(new T.BufferGeometry())
})
test('The parts of a batch reach as far as three.js says, to the bit',()=>{
 for(const packed of [false,true]){const make=()=>{const o=new T.BatchedMesh(3,9000,30000);for(const g of [new T.TorusKnotGeometry(3,.7,90,9).translate(5,1,-2),new T.SphereGeometry(.31,17,9).rotateX(1.1),new T.BoxGeometry(1,9,.01)]){if(packed){const from=g.attributes.position;g.setAttribute('position',new T.BufferAttribute(Int16Array.from({length:from.count*3},(_,i)=>from.array[i]*2000),3,true))}o.addInstance(o.addGeometry(g))}return o},a=make(),b=make()
 for(const _ of measure(a));for(let i=0;i<3;i++){assert.deepEqual(a.getBoundingSphereAt(i,new T.Sphere()),b.getBoundingSphereAt(i,new T.Sphere()));assert.deepEqual(a.getBoundingBoxAt(i,new T.Box3()),b.getBoundingBoxAt(i,new T.Box3()))}}
})
test('Small lists leave the file that a place came in, and lists somebody writes to stay',()=>{
 const file=new ArrayBuffer(1<<20),view=(at:number,n:number)=>{const a=new Float32Array(file,at,n);for(let i=0;i<n;i++)a[i]=at+i;return a}
 const root=new T.Group(),g=new T.BufferGeometry(),shared=view(0,300),place=new T.BufferAttribute(shared,3),twin=new T.BufferAttribute(shared,3),live=new T.BufferAttribute(view(4096,300),3),moving=new T.BufferAttribute(view(8192,300),3).setUsage(T.DynamicDrawUsage)
 live.needsUpdate=true;g.setAttribute('position',place);g.setAttribute('normal',twin);g.setAttribute('live',live);g.setAttribute('moving',moving);root.add(new T.Mesh(g))
 for(const _ of moveOut(root,1<<19));assert.notEqual(place.array.buffer,file);assert.equal(place.array,twin.array);assert.deepEqual(place.array,shared);assert.equal(place.version,0)
 assert.equal(live.array.buffer,file);assert.equal(moving.array.buffer,file)
 // A file of which most is still wanted is not copied.
 const full=new T.BufferAttribute(new Float32Array(file,0,200000),3),h=new T.BufferGeometry();h.setAttribute('position',full);const other=new T.Group();other.add(new T.Mesh(h))
 for(const _ of moveOut(other,1<<19));assert.equal(full.array.buffer,file)
})
test('What a knock moves is there without asking the card',()=>{
 const gone=(a:unknown)=>!!Object.getOwnPropertyDescriptor(a,'array')?.get,shape=()=>{const g=new T.BufferGeometry();g.setAttribute('position',numbers());g.setAttribute('normal',numbers());for(const a of Object.values(g.attributes))card(a as T.BufferAttribute);return g}
 const root=new T.Group(),fence=new T.Group(),wing=shape(),border=shape(),wall=shape(),flowers=new T.Mesh(border);fence.userData.fence=true;fence.add(new T.Group().add(new T.Mesh(wing)));flowers.userData.wings=true;root.add(fence,flowers,new T.Mesh(wall))
 const work=letGoPlace(root);while(!work.next().done);assert.ok(!gone(wing.attributes.position)&&!gone(wing.attributes.normal));assert.ok(!gone(border.attributes.position)&&gone(border.attributes.normal));assert.ok(gone(wall.attributes.position))
})

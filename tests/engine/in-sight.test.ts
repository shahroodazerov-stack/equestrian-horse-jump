// What stands in sight is always drawn, also when the engine looks for it: the whole
// of tests/light/in-sight.test.ts once more with it, and then the trees.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {anySeen} from '../../web/forest'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')));setEngine(e)
let asked=0;const own=e.x.eq_rows_in_sight;e.x={...e.x,eq_rows_in_sight:(...a:Parameters<typeof own>)=>{asked++;return own(...a)}}
await import('../light/in-sight.test')
assert.ok(asked>500,'the engine was asked '+asked+' times')
// A wood of 300, seen by a camera that walks and looks about, and by one that looks the other way.
const n=300,place=new T.InstancedBufferAttribute(new Float32Array(4*n),4),shape=new T.InstancedBufferAttribute(new Float32Array(4*n),4),cone=new T.Frustum(),grid=new T.Matrix4(),ball=new T.Sphere(),lens=new T.PerspectiveCamera(30,1.6,.1,120),sun=new T.OrthographicCamera(-9,9,9,-9,1,60)
const plant=(turn:number)=>{for(let i=0;i<n;i++){place.setXYZW(i,60*Math.sin(i*1.7+turn)+40,.5,70*Math.cos(i*2.9+turn),0);shape.setXYZW(i,4+i%9,3+i%4,0,3)}place.needsUpdate=true}
const plain=(c:T.Camera,m:number)=>{cone.setFromProjectionMatrix(grid.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));for(let i=0;i<m;i++){const h=shape.getX(i);ball.center.set(place.getX(i),place.getY(i)+h*.5,place.getZ(i));ball.radius=.55*Math.hypot(h,Math.max(shape.getY(i),shape.getW(i)))+1.5;if(cone.intersectsSphere(ball))return true}return false}
let yes=0,no=0;plant(0)
for(let f=0;f<900;f++){
 if(f===500)plant(2)
 lens.position.set(-30+f*.1,2,f%200-100);lens.rotation.y=f*.031;sun.position.set(f%160-80,30,f*.37%200-100);sun.lookAt(sun.position.x+3,0,sun.position.z)
 for(const c of [lens,sun]){c.updateMatrixWorld();const m=f%3?n:25,seen=anySeen(c,place,shape,m);assert.equal(seen,plain(c,m),'look '+f);seen?yes++:no++}
}
console.log('trees in sight:',yes,'looks with a tree and',no,'without, all as three.js says');assert.ok(yes>200&&no>200)
// A plant with places for many of which a few are in use, after the memory of the engine has moved: the few are still seen.
{const {onlySeen}=await import('../../web/in-sight'),sc=new T.Scene(),key=new T.DirectionalLight(),eye=new T.PerspectiveCamera(47,16/9,.04,1800)
 sc.add(key,key.target);key.position.set(20,31,12)
 const bed=new T.InstancedMesh(new T.ConeGeometry(.6,1.4,5),new T.MeshBasicMaterial(),40);bed.name='Planting · bed0';bed.castShadow=true;bed.frustumCulled=false;bed.count=0;bed.visible=false;sc.add(bed)
 const seen=onlySeen(sc,key);seen.arrange(eye)
 const before=e.x.memory.buffer;e.x.memory.grow(1);assert.notEqual(e.x.memory.buffer,before)
 for(let i=0;i<5;i++)bed.setMatrixAt(i,new T.Matrix4().makeTranslation(12,0,498+i))
 bed.count=5;bed.visible=true;bed.instanceMatrix.needsUpdate=true
 eye.position.set(0,2,500);eye.lookAt(12,1,500);eye.updateMatrixWorld();seen.arrange(eye)
 assert.equal(seen.plants[0].own.front,5,'five beds before the lens are drawn')
 console.log('a few of many places, after the memory moved: drawn')}

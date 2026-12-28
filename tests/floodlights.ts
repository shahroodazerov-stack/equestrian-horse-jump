import * as T from 'three'
import assert from 'node:assert/strict'
import {bankAxis,spill,dish} from '../web/floodlights'
import {followSun} from '../web/sun'

let lo=Infinity,hi=0
for(let x=-45;x<=45;x++)for(let z=-60;z<=60;z++){
 const f=spill(x,z)
 assert.ok(Math.abs(f-spill(-x,z))<1e-12&&Math.abs(f-spill(x,-z))<1e-12)
 assert.ok(Math.abs(f-spill(x+.5,z))<.02)
 lo=Math.min(lo,f);hi=Math.max(hi,f)
}
assert.ok(lo>.87&&hi<1.4&&hi-lo>.50)
for(const x of [-1,1])for(const z of [-1,1]){
 const axis=bankAxis(x,z)
 const centre=new T.Vector3(x*50,21,z*57).sub(axis)
 assert.deepEqual(centre.toArray(),[19*x,0,25*z])
 const key=new T.DirectionalLight()
 const move=followSun(key,21,axis)
 for(let i=0;i<100;i++){
  move(Math.sin(i)*40,.5,Math.cos(i)*50)
  assert.ok(key.position.clone().sub(key.target.position).distanceTo(axis)<1e-10)
 }
}
console.log('Field multiplier',lo.toFixed(3),hi.toFixed(3),'four axes, two materials, opening clear')

// The reflector must have a single centre. Collapsed inner edges flicker
// as the small faces are minified over the approach.
for(const warm of [true,false]){
 const g=dish(warm,1)
 const {position:p,color:c}=g.attributes,ix=g.index!
 assert.ok(c.getX(0)>1&&c.getY(0)>1&&c.getZ(0)>1)
 assert.equal(p.getZ(0),0)
 const a=new T.Vector3(),b=a.clone(),d=a.clone()
 for(let i=0;i<ix.count;i+=3){
  a.fromBufferAttribute(p,ix.getX(i))
  b.fromBufferAttribute(p,ix.getX(i+1)).sub(a)
  d.fromBufferAttribute(p,ix.getX(i+2)).sub(a)
  assert.ok(b.cross(d).z>.001)
 }
 for(let j=1;j<p.count;j++){
  assert.ok(p.getZ(j)>0&&p.getZ(j)<.12)
  assert.ok(Math.abs(p.getX(j))<.4&&Math.abs(p.getY(j))<.36)
  if(p.getZ(j)>.1){
   assert.ok(c.getY(j)<1)
   assert.equal(c.getX(j)>c.getZ(j),warm)
  }
 }
 g.dispose()
}

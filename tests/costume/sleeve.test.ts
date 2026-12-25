// The sleeves one sees from the saddle: wherever the lens stands, no arm ends in the picture. After
// a landing the lens went back and two open tubes floated beside the neck.
//   npx tsx tests/costume/sleeve.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {past,readFolds,sleeves} from '../../web/costume/sleeve'
const file=readFileSync('public/rider/sleeve.bin'),folds=readFolds(file.buffer.slice(file.byteOffset,file.byteOffset+file.length) as ArrayBuffer)
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
for(const low of [false,true]){
 const both=sleeves(folds,{tone:new T.Color(.05,.08,.2),cloth:'wool'},low,.25)
 for(const m of both.root.children as T.Mesh[]){
  // The end is closed: the last ring is a point, more or less.
  const p=m.geometry.attributes.position,to=m.geometry.attributes.reaching;let far=0,x=0
  for(let i=0;i<p.count;i++)x=Math.max(x,p.getX(i))
  for(const q of [p,to])for(let i=0;i<q.count;i++)if(q.getX(i)>x-1e-4)far=Math.max(far,Math.hypot(q.getY(i),q.getZ(i)))
  assert(x>.55&&far<.003,`low ${low}: the sleeve is open at its end, ${(far*1000).toFixed(1)} mm`)
 }
 // The arms of a canter and of a leap, seen by lenses from half a metre too far back to over the hands.
 for(const [name,wrist,elbow,shoulder] of [['canter',V(.53,1.86,.15),V(.31,1.76,.27),V(.10,2.02,.19)],['leap',V(.72,2.02,.13),V(.50,2.06,.25),V(.29,2.24,.19)]] as const){
  for(const i of [0,1]){const side=i?1:-1,mirror=(v:T.Vector3)=>V(v.x,v.y,v.z*side);both.lay(i,mirror(wrist),mirror(elbow),mirror(shoulder),new T.Quaternion())}
  both.root.updateMatrixWorld(true)
  for(let x=-.95;x<.2;x+=.1)for(const up of [2.3,2.41,2.75])for(const z of [-.12,0,.12])for(const down of [.1,.262,.5]){
   const cam=new T.PerspectiveCamera(60,16/9,.2,100);cam.position.set(x,up,z);cam.lookAt(x+1,up-Math.tan(down),z);cam.updateMatrixWorld(true)
   for(const [i,m] of (both.root.children as T.Mesh[]).entries()){
    m.onBeforeRender(undefined as never,undefined as never,cam,m.geometry,m.material as T.Material,undefined as never)
    const end=both.end(i).applyMatrix4(cam.matrixWorldInverse)
    assert(end.z>past.behind-1e-3&&end.y< -past.below+1e-3&&end.x*(i?1:-1)>past.beside-1e-3,`${name}, lens at ${x.toFixed(2)} ${up} ${z}: arm ${i} ends in the picture, ${end.toArray().map(v=>v.toFixed(2))}`)
   }
  }
 }
}
console.log('Closed, and past the lens from 95 centimetres behind to 15 before the middle of the horse')

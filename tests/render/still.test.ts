// Two forests of objects, one kept by three.js itself and one by still.ts, through everything that the game does to objects. Every matrix has to
// be the same after every picture, to the last bit.
import assert from 'node:assert/strict'
import * as T from 'three'
import {still} from '../../web/engine/render/still'
let seed=7;const random=()=>(seed=(seed*48271)%2147483647)/2147483647,pick=(n:number)=>random()*n|0
const geometry=new T.BoxGeometry(1,2,3),count=600
function forest(){
 const root=new T.Scene(),all:T.Object3D[]=[root]
 for(let i=1;i<count;i++){const o=i%7===3?new T.Bone():new T.Mesh(geometry);all.push(o);all[(i*i*31+i)%i].add(o);o.position.set(i%13-6,i%5,i%17-8);if(i%11===5)o.matrixAutoUpdate=false;if(i%97===50)o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false}
 return all
}
const a=forest(),b=forest(),m=new T.Matrix4(),frustum=new T.Frustum(),camera=new T.PerspectiveCamera(60,1.6,.1,40)
const both=(f:(all:T.Object3D[])=>void)=>{still(false);f(a);still(true);f(b)}
let looked=0,inside=0
for(let picture=0;picture<400;picture++){
 for(let n=pick(6);n--;){
  const i=1+pick(count-1),j=pick(i),kind=pick(9),v=[random()*4-2,random()*4-2,random()*4-2] as const
  both(all=>{
   const o=all[i]
   if(kind===0)o.position.set(...v)
   else if(kind===1)o.rotation.set(...v)
   else if(kind===2)o.scale.setScalar(1.1+v[0]*.2)
   else if(kind===3)all[j].add(o)                                                    // hangs on something else, and has not moved itself
   else if(kind===4){if(!o.matrixAutoUpdate)o.matrix.copy(m.makeTranslation(...v))}  // by hand, and tells nobody
   else if(kind===5){if(!o.matrixWorldAutoUpdate)o.matrixWorld.copy(m.makeTranslation(...v))}
   else if(kind===6){o.position.y+=v[0];o.getWorldPosition(new T.Vector3())}         // asked for in the middle of a picture
   else if(kind===7){o.quaternion.set(v[0],v[1],v[2],1).normalize();o.updateMatrix()}
   else {o.position.x+=v[0];o.updateWorldMatrix(true,true)}
  })
 }
 if(picture%5)both(all=>all[0].updateMatrixWorld());else both(all=>all[pick(1)].updateMatrixWorld(picture%10===0))
 for(let i=0;i<count;i++)assert.deepEqual(b[i].matrixWorld.elements,a[i].matrixWorld.elements,`object ${i} in picture ${picture}`)
 camera.position.set(random()*20-10,3,random()*20-10);camera.rotation.y=random()*6;camera.updateMatrixWorld();frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const sees:boolean[][]=[];both(all=>sees.push(all.map(o=>o instanceof T.Mesh&&frustum.intersectsObject(o))));assert.deepEqual(sees[1],sees[0]);looked+=count;inside+=sees[0].filter(Boolean).length
}
assert(inside>looked*.02&&inside<looked*.9)
// Four thousand objects, of which one in twenty moves.
function timed(on:boolean){
 still(on);const root=new T.Scene(),all:T.Mesh[]=[];for(let i=0;i<4000;i++){const o=new T.Mesh(geometry);o.position.set(i%60,0,i/60);(i%10?all[i-i%10]:root).add(o);all.push(o)}
 let best=1e9;for(let k=0;k<150;k++){for(let i=0;i<4000;i+=20)all[i+1].position.y=k*.01;const t=performance.now();root.updateMatrixWorld();for(let s=0;s<3;s++)for(const o of all)frustum.intersectsObject(o);best=Math.min(best,performance.now()-t)}
 return best
}
const before=timed(false),after=timed(true)
console.log(`Still: 4000 objects in one picture and two shadow maps ${before.toFixed(2)} ms with three.js, ${after.toFixed(2)} ms now`)

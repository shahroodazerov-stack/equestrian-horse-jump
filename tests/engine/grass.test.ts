// The grass that the engine writes down beside the script that it comes from: the same
// roots in the same order, in every landscape, along a ride and as the head turns.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {Engine} from '../../web/engine/engine'
import {grassRoots} from '../../web/engine/stage'
import {endsOf,growths,inSight,pattern,rings,room} from '../../web/nature/grass-tufts'
import {relief,step} from '../../web/wild-relief'
await backlot()
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),see=new T.Matrix4(),lens=new T.PerspectiveCamera(50,16/9,.1,900),time=[0,0],p=lens.position
const held=()=>e.report().memory.find(m=>m[0]==='render')![1]
let far=0,first=0,roots=0,odd=0,looks=0
for(const c of trails.filter((c,i)=>trails.findIndex(q=>q.land===c.land)===i)){
 const r=relief(c)!
 for(const [k,ring] of rings(false,growths[c.land!]).entries()){
  const cells=pattern(ring,5101+k),quick=grassRoots(e,cells,endsOf(ring,cells),r,step,room(ring)),A=new Float32Array(4*room(ring)),B=A.slice()
  for(let i=0;i<40;i++){
   const fence=c.g[i<20?1:4].p;p.set(fence[0]+.09*i,0,-fence[1]+.12*i);p.y=r.height(p.x,-p.z)+2.4;lens.rotation.set(-.1,.1*i,0);lens.updateMatrixWorld();see.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
   const a0=performance.now(),a=inSight(ring,cells,r,see,p.x,p.z,A),a1=performance.now(),b=inSight(ring,cells,r,see,p.x,p.z,B,quick);time[0]+=a1-a0;time[1]+=performance.now()-a1
   roots+=a;looks++
   // One root right at the edge of the picture, of its reach or of the way may fall to the other side, for script counts with twice the digits.
   let q=0,h=0,only=0;const apart=(q:number,h:number)=>{let m=0;for(let k=0;k<4;k++){const d=Math.abs(A[4*q+k]-B[4*h+k]);if(!(k===3&&d>.999))m=Math.max(m,d)}return m}
   while(q<a&&h<b){const d=apart(q,h);if(d<3e-4){far=Math.max(far,d);q++;h++}else{only++;if(q+1<a&&apart(q+1,h)<3e-4)q++;else h++}}
   only+=a-q+b-h;odd+=only;assert.ok(only<=3,`${c.land} ${ring.name}: ${only} roots in one of the lists only`)
  }
  quick.free()
 }
 first||=held()
}
console.log(`grass: ${roots} roots in ${looks} looks, at most ${far.toExponential(1)} m apart, ${odd} in one of the lists only. ${(time[0]/looks).toFixed(3)} ms in script, ${(time[1]/looks).toFixed(3)} ms in the engine`)
assert.ok(odd<roots*2e-5)
assert.equal(held(),first,'every place gives its memory back')

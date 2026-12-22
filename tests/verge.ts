import * as T from 'three'
import assert from 'node:assert/strict'
import {xc,suggested,terrain} from '../content/courses'
import {singles,linked} from '../content/field'
import {backlot} from './rig-canvas'
import {margin,verge} from '../web/verge'

let paths=0
for(const c of [xc,...singles,...linked]){
 const room=margin(c)
 for(const [x,v] of [...c.route,...suggested(c,true)])assert.equal(room(x,v),0)
 for(const g of c.g){
  const water=g.num===11||g.num===26
  for(let j=-g.w/2;j<g.w/2;j+=.29)for(let k=0;k<(water?14:g.l+1);k+=.36){
   const [a,b]=g.d
   assert.equal(room(g.p[0]+j*b+k*a,g.p[1]-j*a+k*b),0)
  }
 }
 paths++
}
// The scanned herbs and grasses come in three levels of detail. Every one
// has to stand on the slope, off the track and close to the horse.
await backlot()
for(const low of [false,true]){
 const scene=new T.Scene(),plants=verge(scene,xc,low)
 assert(plants)
 const s=new Float32Array(128),matrix=new T.Matrix4(),lens=new T.PerspectiveCamera(46,16/9,.04,1800)
 const room=margin(xc),drawn=()=>scene.getObjectsByProperty('isInstancedMesh',true) as T.InstancedMesh[]
 const visit=(x:number,v:number)=>{s[1]=x;s[2]=v;plants.update(s);lens.position.set(x-5,terrain(x,v)+2.4,-v);plants.select(lens)}
 let checked=0,peak=0
 for(let k=0;k<xc.route.length;k+=200){
  const [x,v]=xc.route[k]
  visit(x,v)
  let n=0
  for(const mesh of drawn())for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);n++
   const [u,y,z]=matrix.elements.slice(12,15)
   assert(Number.isFinite(u+y+z)&&matrix.determinant()>0)
   assert(Math.abs(u-x)<43&&Math.abs(z+v)<43)
   assert(Math.abs(y-terrain(u,-z))<.16&&room(u,-z)>0)
   checked++
  }
  peak=Math.max(peak,n)
 }
 const shot=()=>drawn().map(m=>Array.from(m.instanceMatrix.array.subarray(0,16*m.count)))
 visit(...xc.route[400]);const first=shot()
 visit(xc.route[400][0]+190,xc.route[400][1]-130);visit(...xc.route[400])
 assert.deepEqual(shot(),first)
 assert(checked>20000)
 console.log({low,checked,paths,peak})
}

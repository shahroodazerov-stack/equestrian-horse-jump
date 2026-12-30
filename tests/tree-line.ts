import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from './rig-canvas'
import {xc,terrain,suggested} from '../content/courses'
import {linked,singles} from '../content/field'
import {copse,woodland} from '../web/woodland'

const cells=new Map<string,ReturnType<typeof copse>>()
function near(x:number,z:number){
 const i=Math.floor(x/64),j=Math.floor(z/64),id=i+','+j
 if(!cells.has(id))cells.set(id,copse(i,j))
 return cells.get(id)!
}
let close=Infinity,routes=0
for(const course of [xc,...linked,...singles]){
 for(const path of [course.route,suggested(course,true)]){
  for(let i=0;i<path.length;i+=4){
   const [x,v]=path[i]
   for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++)
    for(const p of near(x+64*u,-v+64*w))
     close=Math.min(close,Math.hypot(p.x-x,p.z+v)-p.w)
   routes++
  }
 }
}
console.log({routes,close})
assert(close>30)
// The three habitats of Attica all have to be there, on the ground.
const all=[...cells.values()].flat(),kinds=Object.groupBy(all,p=>p.kind)
for(const kind of ['pine','olive','cypress','scrub'])assert(kinds[kind as 'pine']!.length>60,kind)
for(const p of all){
 assert([p.x,p.y,p.z,p.w,p.h,p.yaw,p.tint].every(Number.isFinite)&&p.w>0&&p.h>0)
 assert(Math.abs(p.y+.05-terrain(p.x,-p.z))<1e-9)
}
assert.deepEqual(copse(3,-5),copse(3,-5))

await backlot()
for(const low of [true,false]){
 const sc=new T.Scene(),draw=woodland(sc,low)
 const shade=(sc.getObjectByName('Attica tree line shade') as T.Mesh).geometry,cast=shade.attributes.position
 const crowns:T.Mesh[]=[]
 sc.traverse(o=>{if(o instanceof T.Mesh&&o.userData.species)crowns.push(o)})
 assert(crowns.length>0&&crowns.reduce((n,m)=>n+String(m.userData.species).split(',').length,0)>=16)
 const state=new Float32Array(160)
 let most=0,least=Infinity,worst=0
 const visit=(num:number)=>{
  const g=xc.g.find(g=>g.num===num)!
  state[1]=g.p[0];state[2]=g.p[1]
  draw(state)
  let n=0
  for(const m of crowns){
   const g=m.geometry as T.InstancedBufferGeometry,place=g.attributes.place
   assert(g.instanceCount<=place.count,'A species ran out of room')
   if(!m.name.endsWith('from above'))n+=g.instanceCount
  }
  most=Math.max(most,n);least=Math.min(least,n)
  // The shade lies on the slope that receives it.
  for(let i=0;i<shade.drawRange.count/24*9;i++)worst=Math.max(worst,Math.abs(cast.getY(i)-terrain(cast.getX(i),-cast.getZ(i))-.035))
  return crowns.map(m=>{const g=m.geometry as T.InstancedBufferGeometry;return Array.from((g.attributes.place.array as Float32Array).subarray(0,4*g.instanceCount))})
 }
 const first=visit(1)
 for(let num=2;num<=35;num++)visit(num)
 assert.deepEqual(visit(1),first)
 console.log({low,most,least,worst})
 assert(least>150&&worst<1e-4)
}

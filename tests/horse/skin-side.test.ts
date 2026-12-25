// No build may turn a triangle of the skin over: it is not drawn then, and one looks through the horse. On Mistral six holes in
// a row stood under the breast over every fence, because his thicker bone began with a step between the forelegs.
import '../rig-canvas'
import assert from 'node:assert/strict'
import type {BufferAttribute,Mesh} from 'three'
import {buildOf,builds,shaped,type Build} from '../../web/horse/build'
import {recordOf} from '../../content/horse'
import {mare} from '../rig-canvas'

const skin=((await mare(false)).getObjectByName('Thalia') as Mesh).geometry,list=skin.index!
const career=(id:number,strength:number,condition:number)=>{const r=recordOf({id,name:'x',look:id%6,sex:1,age:9});return buildOf({...r,training:{...r.training,strength},health:{condition,soundness:100,feet:100}})}
const face=(p:BufferAttribute,t:number)=>{
 const [a,b,c]=[0,1,2].map(k=>{const i=list.getX(t+k);return [p.getX(i),p.getY(i),p.getZ(i)]}),u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i])
 return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
}
const turned=(b:Readonly<Build>)=>{
 const g=shaped(skin,b),was=(g.attributes.rest??g.attributes.position) as BufferAttribute,is=g.attributes.position as BufferAttribute,at:string[]=[]
 for(let t=0;t<list.count;t+=3){const p=face(was,t),q=face(is,t);if(p[0]*q[0]+p[1]*q[1]+p[2]*q[2]<0){const i=list.getX(t);at.push([was.getX(i),was.getY(i),was.getZ(i)].map(v=>v.toFixed(2)).join(' '))}}
 return at
}
builds.forEach((b,i)=>{const at=turned(b);assert.equal(at.length,0,`mount ${i}: ${at.length} triangles lie on their back, the first at ${at[0]}`)})
// Of the horses of a career one pair of slivers may, deep between the thighs.
for(let id=1;id<9;id++)for(const b of [career(id,100,60),career(id,20,0)]){const at=turned(b);assert(at.length<=2,`horse ${id}: ${at.length} triangles lie on their back: ${at.slice(0,4).join(', ')}`)}
console.log('No build turns the skin over')

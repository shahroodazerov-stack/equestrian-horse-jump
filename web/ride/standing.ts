// Nothing in the country is a ghost. The ride has long known how a horse goes round what stands in his way, pulls up where
// there is no way round, and is never inside of anything (`around` in sim/ride34.cpp). In the ring it was told what stands
// there. Here the country tells it as well: trunks, people, stalls, walls, wagons, casks, all of it, taken from what is drawn.
import * as T from 'three'
import {suggested,type Course} from '../../content/courses'
import {Stands,type Round} from '../engine/stands'
import {propsOf,sizeOf} from '../nature/props'
import {relief,step} from '../wild-relief'
import type {Things} from './core'
export const standing={
 far:45,   // metres from the way up to which walls and stalls are looked at. Trunks and people are taken everywhere
 way:1.35, // metres to both sides of the way in which nothing can stand, for the way was walked before the class
 flag:.7   // and beside the flags of a fence
}
// What is built or lies there and stops a horse. Leaves, ropes, grass, water and what flies are not.
const solid=/^(Landmark|Great|Longer way|Stall|Yew walk|White boards|Park|Post and rail|Farm gates|Gate|Beach huts|Haystacks|Stones|Dead wood|Fallen roof|Clipped hedges|Posts of|Trellis|Lodge|Trough|Viaduct|Dam and|Sea defence|Bare oak|Rock|Revetment|Granite|Railway)/,not=/afar|middle|shade|flags$|ground|reflection|Drops|smoke/i
type Tree={x:number,z:number,h:number,kind:string}
// Three corners for each triangle, one after the other, as nearly all of it is built.
function cornersOf(g:T.BufferGeometry){
 const p=g.getAttribute('position'),index=g.index;if(!index&&p instanceof T.BufferAttribute&&p.array instanceof Float32Array&&p.itemSize===3)return p.array
 const n=index?.count??p.count,out=new Float32Array(3*n);for(let i=0;i<n;i++){const k=index?index.getX(i):i;out[3*i]=p.getX(k);out[3*i+1]=p.getY(k);out[3*i+2]=p.getZ(k)}
 return out
}
export function* standingIn(root:T.Object3D,c:Course,trees:readonly Tree[],people:readonly {x:number,z:number}[]=[]):Generator<undefined,Things,void>{
 const r=relief(c),all=r&&Stands.make();if(!r||!all)return []
 const a=new T.Vector3(),m=new T.Matrix4(),near=(x:number,z:number)=>r.near(x,-z)<standing.far
 root.updateMatrixWorld(true);all.over({...r,cell:step,steps:(c.steps??[]).map(q=>[...q.p,...q.d,q.w,q.h,q.l,q.flat,q.back])});let spent=0
 for(const o of root.children){
  if(!(o instanceof T.Mesh)||(o as unknown as {isBatchedMesh?:boolean}).isBatchedMesh||!solid.test(o.name)||not.test(o.name)&&(o.userData.instead||!/afar|middle/.test(o.name)))continue
  const p=cornersOf(o.geometry),copies=o instanceof T.InstancedMesh?o.count:1
  for(let k=0;k<copies;k++){
   m.copy(o.matrixWorld);if(o instanceof T.InstancedMesh){const own=new T.Matrix4();o.getMatrixAt(k,own);m.multiply(own)}
   if(copies>1){a.setFromMatrixPosition(m);if(!near(a.x,a.z))continue}
   all.mesh(p,m.elements,standing.far);spent+=p.length;if(spent>1.2e6){spent=0;yield}
  }
 }
 const b=new T.Vector3(),props:Round[]=propsOf(root).flatMap(({name,m})=>{const s=sizeOf(name);if(!s)return [];a.setFromMatrixPosition(m);b.setFromMatrixScale(m);const foot=a.y-r.height(a.x,-a.z);return foot<1.9&&foot+s[1]*b.y>.5?[[a.x,a.z,Math.max(.15,.42*Math.min(s[0]*b.x,s[2]*b.z))] as Round]:[]})
 // A trunk is what the picture draws at the height of his breast. A shrub he brushes through.
 all.rounds([...trees.filter(t=>t.kind!=='scrub'&&t.h>2.5).map(t=>[t.x,t.z,.06+.0105*t.h] as Round),...people.map(p=>[p.x,p.z,.28] as Round),...props])
 const line=[...c.route,...suggested(c,true)]
 all.keepOpen([...line.filter((_,i)=>i%2===0).map(([x,v])=>[x,-v,standing.way] as Round),...c.g.filter(g=>g.k).flatMap(g=>Array.from({length:Math.ceil((g.l+3)/1.5)+1},(_,i)=>{const d=-1.5+1.5*i;return [g.p[0]+d*g.d[0],-(g.p[1]+d*g.d[1]),g.w/2+standing.flag] as Round}))])
 yield;return all.finish().map(([x,z,q])=>[x,-z,q].map(n=>Math.round(n*100)/100) as Things[number])
}

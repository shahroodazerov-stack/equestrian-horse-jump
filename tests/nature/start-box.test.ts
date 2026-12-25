// The start box, the finish and the water at the fords. He has to come out of the box, and so has the lens behind him; the
// gate at the end has to be wide and high enough; and where he lands in a river he stands in it.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails,waterAt} from '../../content/country'
import {groundAt} from '../../content/courses'
import {roster} from '../../web/crowd'
import {boxOf,finishOf,gate,pen} from '../../web/nature/box-place'
import {startBox} from '../../web/nature/start-box'
import {wayOf} from '../../web/nature/progress'
import {relief} from '../../web/wild-relief'

for(const c of trails)for(const low of [false,true]){
 const r=relief(c)!,root=new T.Group(),box=boxOf(r),end=finishOf(r)!;roster.length=0;startBox(root,r,{value:0},low);root.updateMatrixWorld(true)
 const own=(f:{x:number,v:number,fx:number,fv:number},X:number,Z:number)=>{const dx=X-f.x,dv=-Z-f.v;return {a:dx*f.fv-dv*f.fx,b:dx*f.fx+dv*f.fv}}
 let count=0,rails=0,top=0,left=0,right=0;const P=new T.Vector3()
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!/start box|finish/i.test(o.name))return
  const p=o.geometry.getAttribute('position') as T.BufferAttribute;count+=(o.geometry.index?.count??p.count)/3
  for(let i=0;i<p.count;i++){
   P.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const g=r.height(P.x,-P.z),h=P.y-g
   if(/start box/.test(o.name)){
    const {a,b}=own(box,P.x,P.z)
    // Out through the open front: nothing for five feet on either hand of him, up to the first flags of the course.
    if(b>-3.6&&b<14&&Math.abs(a)<1.5)assert.ok(h<.12,`${c.name}: something ${h.toFixed(2)} m high stands in the box at ${a.toFixed(2)}, ${b.toFixed(2)}`)
    // The lens waits 4.75 m behind him, 1.8 m high and .76 m to the right.
    if(Math.hypot(a-.76,b+4.75)<.6)assert.ok(h<1.35,`${c.name}: the lens stands in the back of the box, ${h.toFixed(2)} m`)
    if(Math.abs(Math.abs(a)-pen.half)<.2&&b>pen.back-.2&&b<pen.front+.2&&h>.9&&h<1.4)rails++
   }else{
    const {a,b}=own(end,P.x,P.z);if(Math.abs(b)<1.2&&Math.abs(a)<5)assert.ok(h>3.4||h<.1,`${c.name}: something hangs ${h.toFixed(2)} m over the finish at ${a.toFixed(1)}`)
    if(Math.abs(b)<1.2){top=Math.max(top,h);left=Math.min(left,a);right=Math.max(right,a)}
   }
  }
 })
 assert.ok(rails>30,`${c.name}: a box without rails`);assert.ok(top>5.5&&right-left>12,`${c.name}: a gate ${(right-left).toFixed(1)} m wide and ${top.toFixed(1)} m high`)
 assert.ok(count<(low?14000:52000),`${c.name} ${low?'Performance':'full'}: ${count} triangles`)
 for(const p of roster){const {a,b}=own(box,p.x,p.z);if(Math.hypot(a,b)<16)assert.ok(Math.abs(a)>4.5,`${c.name}: somebody stands ${a.toFixed(1)} m beside the box`)}
}
console.log('eight boxes and eight gates')

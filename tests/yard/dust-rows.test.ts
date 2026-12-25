// A stroke of the brush sends to the graphics card what it has changed, all of it and not much more.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {dusty} from '../../web/yard/barn/coat'
test('nothing a stroke has changed is left behind, and most of the picture stays where it is',()=>{
 const c=dusty({material:new T.MeshPhysicalMaterial()} as never,.8,3),data=c.map.image.data as Uint8Array,stroke=(x:number,y:number)=>c.stroke(new T.Vector3(x,y,-.2),'body',1,1,{x:-.8,y:-.6},{x:.6,y:-.8})
 // Before the card has the whole of it there are no rows to speak of.
 stroke(.5,1.5);assert.equal(c.map.updateRanges.length,0);c.map.onUpdate!(c.map)
 for(const at of [[.7,1.7],[.66,1.67],[-1.07,1.0],[1.6,2.2],[-.2,.02]]){
  const was=data.slice();c.map.clearUpdateRanges();stroke(at[0],at[1]);const sent=new Uint8Array(data.length);let n=0
  for(const r of c.map.updateRanges){assert.equal(Math.floor(r.start/3240),Math.floor((r.start+r.count-1)/3240),'one row each');sent.fill(1,r.start,r.start+r.count);n+=r.count}
  for(let i=0;i<data.length;i++)if(data[i]!==was[i])assert.ok(sent[i],at+' '+i)
  assert.ok(n<data.length/30,String(n))
 }
})

// THE GROUND COMES LAST. Three.js draws what is solid in the order in which its materials were made, and the ground was made
// first. So the dearest surface of the whole picture was worked out for every point, and then stand, fences, horse and grass were
// drawn over it. Now all of them come before it, and the card leaves out each point of the ground that something hides already.
// In front of the horse in Paris that is a quarter of the work for the whole scene.
//
// Everything else keeps its order: things with one shader stay together, because changing it costs the processor time.
import type * as T from 'three'
type Item={id:number,object:T.Object3D,material:T.Material&{id?:number},groupOrder:number,renderOrder:number,z:number}
const ground=/^(Competition surface|Countryside)$/
// The sky has 20 in the arenas and comes after the ground.
const last=19
// The land around the ring runs on beneath the ring's own surface, so that surface has to be there first.
const beneath=last+.02
// What leaves no depth behind lies flat on the ground, or shines in front of it, and would vanish under it.
export const turnOf=(o:T.Object3D,m:T.Material,order:number)=>order<0||order>=last?order:ground.test(o.name)&&o.userData.groundGrid&&m.depthWrite?last:o.name==='Surrounding ground'&&m.depthWrite?beneath:m.depthWrite&&m.depthTest?order:last+(order+1)/(last+2)
const turns=new WeakMap<T.Object3D,{material:T.Material,order:number,turn:number}>()
const turn=(i:Item)=>{
 const t=turns.get(i.object);if(t&&t.material===i.material&&t.order===i.renderOrder)return t.turn
 const n=turnOf(i.object,i.material,i.renderOrder);turns.set(i.object,{material:i.material,order:i.renderOrder,turn:n});return n
}
export const inOrder=(a:Item,b:Item)=>a.groupOrder-b.groupOrder||(a.renderOrder===b.renderOrder&&a.material===b.material?0:turn(a)-turn(b))||a.material.id!-b.material.id!||a.z-b.z||a.id-b.id

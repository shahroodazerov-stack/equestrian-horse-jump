// The tail of a newborn. It is a short brush: the dock is there already, and on it stands curled wool a finger long that
// ends in a soft point above the hocks. At liberty he got the tail of a grown horse at half its length, so a foal of one week had
// long straight hair that swung at its fetlocks. In the first months the long hair grows out of the wool.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import type {Loose,Wish} from '../loose'

// `young` is 1 for a foal just born and 0 for one of five months and more.
export const woolOf=(weeks:number)=>1-clip((weeks-3)/17)
// The weeks that belong to a body, by the share that its trunk has of the grown one in depth.
export const woolIn=(deep:number)=>clip((.80-deep)/.26)
const dock=V(-.917,1.506,0)
// `short` is how long it is, 1 for a grown one, whatever the page asks for: a foal of two weeks has long legs already, and got a longer tail for them.
export function woolly(l:Loose,young:number,short=.32){
 if(young<=.02)return
 const root=l.root,long=root.getObjectByName('Tail') as T.Mesh|undefined,fine=root.getObjectByName('Tail strands') as T.Mesh|undefined,rump=(long??fine)?.parent,r=rand(4407+l.who.seed)
 if(!rump)return
 if(fine){
  // Every hair has a bend of its own and stops somewhere else, and the ends are as pale as the sun has made the coat of a foal.
  const {shape,rootDye:a,tipDye:b}=fine.geometry.attributes
  for(let i=0;i<shape.count;i++){
   shape.setX(i,mix(shape.getX(i),.34+.62*r()**.8,young));const wild=.9+2.1*r();shape.setY(i,mix(shape.getY(i),wild,young));shape.setZ(i,shape.getZ(i)*mix(1,1.35,young))
   for(let k=0;k<3;k++)b.setComponent(i,k,mix(b.getComponent(i,k),a.getComponent(i,k)*[1.9,1.6,1.35][k]+[.010,.007,.004][k],.75*young))}
 }
 const pose=l.pose,by=V(),was=V(),e=new T.Euler()
 l.pose=(t:number,w:Wish={})=>{
  const p=pose(t,w);if(!w.wag)return p
  // It hangs where it hung, and is shorter and as wide as before. When he carries it, it stands out behind him, so it is short that way too.
  const s=rump.scale.x;e.copy(rump.rotation);was.copy(dock).multiplyScalar(s).applyEuler(e)
  rump.scale.set(mix(s,short*1.12,young),mix(s,short,young),mix(s,.64,young));by.copy(dock).multiply(rump.scale).applyEuler(e);rump.position.add(was).sub(by)
  return p}
}

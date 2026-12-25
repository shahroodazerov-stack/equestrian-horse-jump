// Pastern and hoof are two joints since the ride has a fetlock that springs (`web/horse/fetlock.ts`). A horse at liberty is
// drawn in to the measures of his age joint by joint, and the new one was not told: the pastern of a newborn foal lay
// where that of a grown horse is, a hand's breadth beside its hoof, and the skin between them was drawn out into four flat skis.
// Here it goes where its hoof goes. And a foal of a few weeks gets the legs of one: big knees and hocks on thin cannons, small steep
// hooves, and a fetlock that gives way, because its tendons are still soft.
import * as T from 'three'
import {landmarks} from '../anatomy'
import {coffin} from '../horse/fetlock'
import {PASTERN,legs} from '../horse/rig-bend'
import {V,clip} from '../mesh'

type Leg={foot:T.Bone,pastern:T.Bone,cannon?:T.Bone,knee?:T.Bone}
const known=new WeakMap<T.Object3D,Leg[]>()
// How much of a newborn there is in a body whose trunk has this share of the grown one: all of it up to six tenths, nothing from .86 on.
export const foalish=(thick:number)=>clip((.86-thick)/.22)
// Wider or narrower about the line of a bone, from joint a to joint c.
const about=(a:T.Vector3,c:T.Vector3,by:number)=>{const s=(c.x-a.x)/(c.y-a.y);return new T.Matrix4().set(by,(1-by)*s,0,(1-by)*(a.x-s*a.y),0,1,0,0,0,0,by,(1-by)*a.z,0,0,0,1)}
const round=(p:T.Vector3,x:number,y=x,z=x)=>new T.Matrix4().makeTranslation(p.x,p.y,p.z).scale(V(x,y,z)).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))
// What is done to each joint of a leg, in the horse as he stands, by how young he is.
export function young(i:number,u:number){
 const [,,B,C,D]=landmarks(i),fore=i%2===1,pivot=coffin(fore).setZ(D.z),toe=V(D.x,0,D.z)
 // The wall of the hoof leans back less, and the hoof is smaller than its leg.
 const steep=new T.Matrix4().set(1,.20*u,0,0,0,1,0,0,0,0,1,0,0,0,0,1),hoof=round(toe,1-.10*u,1,1-.12*u).multiply(steep)
 const lies=new T.Matrix4().makeTranslation(pivot.x+.20*u*pivot.y,pivot.y,pivot.z).multiply(new T.Matrix4().makeRotationZ(.17*u)).multiply(about(V(0,0,0),V(fore?-.060:-.056,.112,0),1-.10*u)).multiply(new T.Matrix4().makeTranslation(-pivot.x,-pivot.y,-pivot.z))
 return {foot:hoof,pastern:lies,cannon:about(B,C,1-.13*u),knee:round(B,1+.13*u,1+.02*u,1+.15*u)}
}
const kept=new Map<string,ReturnType<typeof young>>()
const madeFor=(i:number,u:number)=>{const k=Math.round(u*40),key=i+' '+k;let had=kept.get(key);if(!had)kept.set(key,had=young(i,k/40));return had}
// After all joints have their place. `any` is one of them, `thick` the share that the trunk has of a grown one.
export function pasterns(any:T.Object3D,thick:number){
 const all=any.parent;if(!all)return
 let list=known.get(all);if(!list){
  const at=new Map(all.children.map(b=>[b.name,b as T.Bone]))
  known.set(all,list=legs.flatMap((l,i)=>{const foot=at.get(l+'Foot'),pastern=at.get(l+PASTERN);return foot&&pastern?[{foot,pastern,cannon:at.get(l+'Cannon'),knee:at.get(l+(i%2?'Carpus':'Hock'))}]:[]}))
 }
 const u=foalish(thick)
 list.forEach(({foot,pastern,cannon,knee},i)=>{
  pastern.matrix.copy(foot.matrix);pastern.matrixWorldNeedsUpdate=true;if(!u)return
  const y=madeFor(i,u);pastern.matrix.multiply(y.pastern);foot.matrix.multiply(y.foot);cannon?.matrix.multiply(y.cannon);knee?.matrix.multiply(y.knee)
 })
}
